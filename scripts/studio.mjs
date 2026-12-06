#!/usr/bin/env node
// MOTION-STUDIO toolkit: one implementation for Windows and macOS.
// Usage:
//   node scripts/studio.mjs fetch                     pinned skills + vendor libraries (sha256-verified)
//   node scripts/studio.mjs configure --modules core,3d,higgsfield,research[,artlist] --agent claude|codex|both|none
//   node scripts/studio.mjs doctor [--render]         verify this PC against studio.lock.json, write the report
//   node scripts/studio.mjs new <name> [--category social-media] [--resolution portrait] [--research]
//   node scripts/studio.mjs new3d <name> [--with-comp] [--resolution landscape] [--research]
// Only Node built-ins plus the system's curl and tar (shipped with Windows 10+ and macOS).

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCK = JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.lock.json'), 'utf8'));
const CONFIG_FILE = path.join(ROOT, 'studio.config.json');
const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';

// ---------- helpers ----------
const log = (...a) => console.log(...a);
const die = (msg) => { console.log(`\n✖ ${msg}`); process.exit(1); };
const rel = (p) => path.relative(ROOT, p) || '.';
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function run(cmd, args = [], opts = {}) {
  // shell:true on Windows so .cmd shims (npm, npx, hyperframes, claude) resolve.
  // With shell:true (Windows) arguments are joined into one command line, so quote any with spaces or quotes.
  if (IS_WIN) args = args.map((x) => (/[\s"&|<>^]/.test(x) ? `"${String(x).replace(/"/g, '\\"')}"` : x));
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: IS_WIN, cwd: opts.cwd || ROOT, stdio: opts.inherit ? 'inherit' : 'pipe', env: { ...process.env, ...(opts.env || {}) } });
  return { ok: r.status === 0, code: r.status, out: ((r.stdout || '') + (r.stderr || '')).trim() };
}
const has = (cmd) => run(IS_WIN ? 'where' : 'which', [cmd]).ok;
const firstLine = (s) => (s || '').split(/\r?\n/)[0].trim();

function parseVer(s) { const m = String(s).match(/(\d+)\.(\d+)(?:\.(\d+))?/); return m ? [+m[1], +m[2], +(m[3] || 0)] : null; }
function cmpVer(a, b) { for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] - b[i]; } return 0; }
function inRange(ver, range) { // supports ">=x.y.z <a.b.c"
  const v = parseVer(ver); if (!v) return false;
  return range.split(/\s+/).every((c) => {
    const m = c.match(/^(>=|<=|>|<|=)?(.+)$/); const t = parseVer(m[2]); const d = cmpVer(v, t);
    return { '>=': d >= 0, '<=': d <= 0, '>': d > 0, '<': d < 0, '=': d === 0, undefined: d === 0 }[m[1]];
  });
}

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const n = argv[i + 1]; if (n && !n.startsWith('--')) { out[k] = n; i++; } else out[k] = true; }
    else out._.push(a);
  }
  return out;
}

function download(url, dest, soft = false) {
  const r = run('curl', ['-fsSL', '--retry', '5', '--retry-delay', '3', '-o', dest, url]);
  if (r.ok && fs.existsSync(dest)) return true;
  if (soft) return false;
  die(`Download failed: ${url}\n${r.out}\nCheck your internet connection (and proxy/VPN), then run the command again.`);
}

function gitCheckout(repo, commit, dest) { // fallback when the zip host is blocked: fetch exactly one commit
  if (!has('git')) return false;
  fs.mkdirSync(dest, { recursive: true });
  const env = { GIT_LFS_SKIP_SMUDGE: '1' };
  const steps = [['init', '-q'], ['fetch', '-q', '--depth', '1', repo, commit], ['checkout', '-q', 'FETCH_HEAD']];
  for (const st of steps) if (!run('git', st, { cwd: dest, env }).ok) return false;
  fs.rmSync(path.join(dest, '.git'), { recursive: true, force: true });
  return true;
}

function extract(archive, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const tries = [['tar', ['-xf', archive, '-C', destDir]], ['unzip', ['-q', archive, '-d', destDir]]];
  if (IS_WIN) tries.push(['powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${archive}' -DestinationPath '${destDir}' -Force`]]);
  for (const [c, a] of tries) { if (run(c, a).ok) return; }
  die(`Could not extract ${archive}`);
}

function extractMembers(archive, destDir, top, members) {
  fs.mkdirSync(destDir, { recursive: true });
  const tarArgs = ['-xf', archive, '-C', destDir, ...members.map((m) => `${top}/${m}`)];
  if (run('tar', tarArgs).ok && fs.existsSync(path.join(destDir, top))) return;
  if (IS_WIN) { // .NET zip reader: extracts only the wanted entries, no symlink or long-path surprises
    const ps = path.join(path.dirname(archive), 'extract.ps1');
    const list = members.map((m) => `'${top}/${m}'`).join(',');
    fs.writeFileSync(ps, [
      'Add-Type -AssemblyName System.IO.Compression.FileSystem',
      `$z = [IO.Compression.ZipFile]::OpenRead('${archive.replace(/'/g, "''")}')`,
      `$want = @(${list})`,
      'foreach ($e in $z.Entries) { foreach ($p in $want) {',
      '  if ($e.FullName -eq $p -or $e.FullName.StartsWith($p + "/")) {',
      `    $t = Join-Path '${destDir.replace(/'/g, "''")}' $e.FullName`,
      '    if ($e.FullName.EndsWith("/")) { New-Item -ItemType Directory -Force -Path $t | Out-Null }',
      '    else { New-Item -ItemType Directory -Force -Path (Split-Path $t) | Out-Null; [IO.Compression.ZipFileExtensions]::ExtractToFile($e, $t, $true) }',
      '  } } }',
      '$z.Dispose()',
    ].join('\r\n'));
    const r = run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps]);
    if (r.ok && fs.existsSync(path.join(destDir, top))) return;
    die(`Could not extract ${archive}\n${r.out}`);
  }
  if (run('unzip', ['-q', archive, ...members.flatMap((m) => [`${top}/${m}`, `${top}/${m}/*`]), '-d', destDir]).ok || fs.existsSync(path.join(destDir, top))) return;
  die(`Could not extract ${archive}`);
}

function copyDir(src, dst) { fs.cpSync(src, dst, { recursive: true }); }
function tmpDir(tag) { return fs.mkdtempSync(path.join(os.tmpdir(), `motion-studio-${tag}-`)); }

function readConfig() { try { return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')); } catch { return { modules: ['core'], agent: 'claude' }; } }

// ---------- fetch ----------
function fetchSkills() {
  for (const [name, s] of Object.entries(LOCK.skills)) {
    const dest = path.join(ROOT, s.dir);
    const stamp = path.join(dest, '.studio-commit');
    if (fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8').trim() === s.commit) { log(`  ✓ ${name} skills already at ${s.commit.slice(0, 7)}`); continue; }
    if (fs.existsSync(dest)) { const bak = `${dest}.old-${Date.now()}`; fs.renameSync(dest, bak); log(`  · kept the previous copy as ${rel(bak)}`); }
    const t = tmpDir(name); const zip = path.join(t, `${name}.zip`);
    log(`  ↓ ${name} @ ${s.tag || s.commit.slice(0, 7)} …`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    // Only the files the agent plugins need (the full repos contain symlinks and test data that break on Windows).
    let srcRoot = null;
    if (download(s.zip, zip, true)) {
      const repoName = s.repo.split('/').pop().replace(/\.git$/, '');
      const top = `${repoName}-${s.commit}`;
      extractMembers(zip, path.join(t, 'x'), top, s.include);
      srcRoot = path.join(t, 'x', top);
    } else if (gitCheckout(s.repo, s.commit, path.join(t, 'g'))) srcRoot = path.join(t, 'g');
    else die(`Could not download ${name} (zip or git). Check your internet connection, proxy or VPN, then run again.`);
    fs.mkdirSync(dest, { recursive: true });
    for (const inc of s.include) {
      const from = path.join(srcRoot, inc);
      if (!fs.existsSync(from)) die(`${name}: expected ${inc} in the download but it isn't there.`);
      fs.cpSync(from, path.join(dest, inc), { recursive: true, dereference: true });
    }
    fs.writeFileSync(stamp, s.commit + '\n');
    fs.rmSync(t, { recursive: true, force: true });
    log(`  ✓ ${name} skills pinned to ${s.commit.slice(0, 7)}`);
  }
}

function vendorOk() {
  const dir = path.join(ROOT, LOCK.vendor.dir);
  return LOCK.vendor.files.every((f) => { const p = path.join(dir, f.to); return fs.existsSync(p) && sha256(p) === f.sha256; });
}

function fetchVendor() {
  const dir = path.join(ROOT, LOCK.vendor.dir);
  if (vendorOk()) { log('  ✓ vendor libraries present and verified'); return; }
  const t = tmpDir('vendor');
  const pkgs = [...new Set(LOCK.vendor.files.map((f) => f.pkg))];
  const unpacked = {};
  for (const pkg of pkgs) {
    log(`  ↓ ${pkg} (npm) …`);
    const r = run('npm', ['pack', pkg, '--silent', '--pack-destination', t]);
    if (!r.ok) die(`npm pack ${pkg} failed:\n${r.out}`);
    const tgz = path.join(t, firstLine(r.out.split(/\r?\n/).filter((l) => l.endsWith('.tgz')).pop()));
    const x = path.join(t, pkg.replace(/[@/]/g, '_')); extract(tgz, x); unpacked[pkg] = path.join(x, 'package');
  }
  for (const f of LOCK.vendor.files) {
    const src = path.join(unpacked[f.pkg], f.from); const dst = path.join(dir, f.to);
    fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst);
    const got = sha256(dst);
    if (got !== f.sha256) die(`Checksum mismatch for ${f.to}\n  expected ${f.sha256}\n  got      ${got}\nThe package registry served different bytes. Don't continue; report this.`);
  }
  fs.rmSync(t, { recursive: true, force: true });
  log(`  ✓ ${LOCK.vendor.files.length} vendor files installed, all sha256-verified`);
}

function cmdFetch() {
  log('▶ Fetching pinned dependencies');
  fetchSkills(); fetchVendor();
}

// ---------- configure ----------
function mcpServers(modules) {
  const s = {};
  if (modules.includes('3d')) s.blender = { command: 'uvx', args: ['--python', LOCK.tools.python.blenderMcp, `${LOCK.blenderMcp.package}==${LOCK.blenderMcp.version}`], env: { DISABLE_TELEMETRY: 'true', UV_PYTHON_PREFERENCE: 'only-managed' } };
  for (const [name, m] of Object.entries(LOCK.mcp)) if (m.url && modules.includes(m.module)) s[name] = { type: 'http', url: m.url };
  return s;
}

function writeIfChanged(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); return true;
}

function cmdConfigure(a) {
  const modules = String(a.modules || 'core').split(',').map((s) => s.trim()).filter(Boolean);
  if (!modules.includes('core')) modules.unshift('core');
  const agent = a.agent || 'claude';
  if (!['claude', 'codex', 'both', 'none'].includes(agent)) die('--agent must be claude, codex, both or none');
  const known = ['core', '3d', 'higgsfield', 'artlist', 'research'];
  const bad = modules.filter((m) => !known.includes(m)); if (bad.length) die(`Unknown module(s): ${bad.join(', ')}. Use: ${known.join(', ')}`);
  if (modules.includes('higgsfield') && !modules.includes('3d')) log('  ! higgsfield without 3d: the MCP works, but the Blender add-on/Bridge needs the 3d module.');
  log(`▶ Configuring modules [${modules.join(', ')}] for agent: ${agent}`);

  for (const [k, v] of Object.entries(LOCK.npmConfig)) run('npm', ['config', 'set', k, v]);
  log('  ✓ npm network settings applied');

  const servers = mcpServers(modules);
  if (agent === 'claude' || agent === 'both') {
    if (writeIfChanged(path.join(ROOT, '.mcp.json'), JSON.stringify({ mcpServers: servers }, null, 2) + '\n')) log(`  ✓ .mcp.json written (${Object.keys(servers).join(', ') || 'no servers'})`);
    else log('  ✓ .mcp.json already up to date');
    if (has('claude')) {
      const list = run('claude', ['plugin', 'list']).out;
      const plug = [['hyperframes', LOCK.skills.hyperframes.dir, 'hyperframes@hyperframes'], ['gsap-skills', LOCK.skills['gsap-skills'].dir, 'gsap-skills@gsap-skills']];
      for (const [mk, dir, id] of plug) {
        if (list.includes(id)) { log(`  ✓ plugin ${id} already installed`); continue; }
        const add = run('claude', ['plugin', 'marketplace', 'add', path.join(ROOT, dir)]);
        const inst = run('claude', ['plugin', 'install', id]);
        log(inst.ok ? `  ✓ plugin ${id} installed` : `  ✖ plugin ${id} failed: ${firstLine(add.out)} ${firstLine(inst.out)}`);
      }
    } else log('  ! Claude Code not found on PATH, so the plugins were skipped. Install Claude Code, then run configure again.');
  }
  if (agent === 'codex' || agent === 'both') {
    let toml = '# Written by scripts/studio.mjs configure. Edit studio.lock.json, not this file.\n';
    for (const [n, s] of Object.entries(servers)) {
      toml += `\n[mcp_servers.${JSON.stringify(n)}]\n`;
      if (s.url) toml += `url = ${JSON.stringify(s.url)}\n`;
      else { toml += `command = ${JSON.stringify(s.command)}\nargs = ${JSON.stringify(s.args)}\n`; toml += `env = { ${Object.entries(s.env).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(', ')} }\n`; }
    }
    writeIfChanged(path.join(ROOT, '.codex', 'config.toml'), toml); log('  ✓ .codex/config.toml written');
    const dst = path.join(ROOT, '.agents', 'skills');
    for (const s of Object.values(LOCK.skills)) {
      const src = path.join(ROOT, s.dir, 'skills'); if (!fs.existsSync(src)) continue;
      for (const d of fs.readdirSync(src)) if (fs.statSync(path.join(src, d)).isDirectory()) copyDir(path.join(src, d), path.join(dst, d));
    }
    log('  ✓ plugin skills copied into .agents/skills for Codex');
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ modules, agent, configured: new Date().toISOString() }, null, 2) + '\n');
  log('  ✓ studio.config.json saved');
}

// ---------- doctor ----------
function findBlender() {
  const c = [];
  if (process.env.BLENDER_PATH) c.push(process.env.BLENDER_PATH);
  if (IS_MAC) c.push('/Applications/Blender.app/Contents/MacOS/Blender');
  if (IS_WIN) {
    const base = 'C:\\Program Files\\Blender Foundation';
    if (fs.existsSync(base)) for (const d of fs.readdirSync(base).sort().reverse()) c.push(path.join(base, d, 'blender.exe'));
  }
  for (const p of c) if (fs.existsSync(p)) return p;
  return has('blender') ? 'blender' : null;
}

function cmdDoctor(a) {
  const cfg = readConfig(); const mods = cfg.modules || ['core'];
  const rows = []; const add = (area, item, status, detail) => rows.push({ area, item, status, detail });
  const T = LOCK.tools;
  log('▶ Checking this computer against studio.lock.json');

  // core tools
  add('core', 'Node.js', inRange(process.versions.node, T.node.range) ? 'PASS' : 'FAIL', `${process.versions.node} (needs ${T.node.range})`);
  const ff = run('ffmpeg', ['-version']); const ffv = parseVer(firstLine(ff.out));
  add('core', 'FFmpeg', ff.ok && ffv && ffv[0] >= T.ffmpeg.minMajor ? 'PASS' : 'FAIL', ff.ok ? firstLine(ff.out).slice(0, 60) : 'not found');
  add('core', 'ffprobe', run('ffprobe', ['-version']).ok ? 'PASS' : 'FAIL', '');
  const hf = run('hyperframes', ['--version']);
  add('core', 'HyperFrames CLI', hf.ok && hf.out.includes(LOCK.hyperframes.cli) ? 'PASS' : 'FAIL', hf.ok ? `${firstLine(hf.out)} (lock ${LOCK.hyperframes.cli})` : 'not found');
  add('core', 'Vendor libraries (sha256)', vendorOk() ? 'PASS' : 'FAIL', `${LOCK.vendor.files.length} files`);
  const fontsBad = Object.entries(LOCK.fonts.sha256).filter(([f, h]) => { const p = path.join(ROOT, LOCK.fonts.dir, f); return !fs.existsSync(p) || sha256(p) !== h; }).map(([f]) => f);
  add('core', 'Font kit (sha256)', fontsBad.length ? 'FAIL' : 'PASS', fontsBad.join(', ') || `${Object.keys(LOCK.fonts.sha256).length} files`);
  for (const [n, s] of Object.entries(LOCK.skills)) {
    const st = path.join(ROOT, s.dir, '.studio-commit'); const got = fs.existsSync(st) ? fs.readFileSync(st, 'utf8').trim() : '';
    add('core', `${n} skills`, got === s.commit ? 'PASS' : 'FAIL', got ? got.slice(0, 7) : 'missing; run: node scripts/studio.mjs fetch');
  }
  const rp = path.join(ROOT, LOCK.remotion.dir, 'node_modules', 'remotion', 'package.json');
  const rv = fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')).version : null;
  add('core', 'Remotion engine', rv === LOCK.remotion.version ? 'PASS' : 'FAIL', rv ? rv : 'not installed; run npm ci in engines/remotion');
  const studioSkills = ['.claude/skills', '.agents/skills'].map((d) => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).length : 0);
  add('core', 'Studio skills (.claude / .agents)', studioSkills[0] >= 16 && studioSkills[1] >= 16 ? 'PASS' : 'FAIL', `${studioSkills[0]} / ${studioSkills[1]}`);
  const helpers = ['researcher.md', 'film-eye.md'].filter((f) => fs.existsSync(path.join(ROOT, '.claude', 'agents', f)));
  add('core', 'Creative helpers (.claude/agents)', helpers.length === 2 ? 'PASS' : 'FAIL', helpers.join(', ') || 'missing');
  add('core', 'Creative templates', ['VISION.md', 'RESEARCH.md', 'SOURCES.md', 'CLIENT-QUESTIONS.md', 'DIRECTIONS.md', 'STORY.md'].every((f) => fs.existsSync(path.join(ROOT, 'templates', 'creative', f))) ? 'PASS' : 'FAIL', 'templates/creative');
  if (cfg.agent === 'claude' || cfg.agent === 'both') {
    if (has('claude')) { const pl = run('claude', ['plugin', 'list']).out; const okp = ['hyperframes@hyperframes', 'gsap-skills@gsap-skills'].every((p) => pl.includes(p)); add('core', 'Claude Code plugins', okp ? 'PASS' : 'FAIL', okp ? 'hyperframes, gsap-skills' : 'run: node scripts/studio.mjs configure …'); }
    else add('core', 'Claude Code', 'FAIL', 'not found on PATH');
  }

  // 3d
  if (mods.includes('3d')) {
    const b = findBlender(); const bv = b ? run(b, ['--version']) : null; const v = bv && parseVer(firstLine(bv.out));
    add('3d', 'Blender', v && `${v[0]}.${v[1]}` === T.blender.series ? 'PASS' : 'FAIL', b ? `${firstLine(bv.out)} (needs ${T.blender.series} ${T.blender.channel})` : 'not found (set BLENDER_PATH if installed elsewhere)');
    const uv = run('uv', ['--version']); add('3d', 'uv', uv.ok && cmpVer(parseVer(uv.out), parseVer(T.uv.minVersion)) >= 0 ? 'PASS' : 'FAIL', uv.ok ? firstLine(uv.out) : 'not found');
    const mcpCfg = [path.join(ROOT, '.mcp.json'), path.join(ROOT, '.codex', 'config.toml')].filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    add('3d', `Blender MCP config (${LOCK.blenderMcp.package}==${LOCK.blenderMcp.version})`, mcpCfg.includes(`${LOCK.blenderMcp.package}==${LOCK.blenderMcp.version}`) ? 'PASS' : 'FAIL', '');
    add('3d', 'Blender add-on enabled + MCP server started', 'MANUAL', 'Blender → Preferences → Add-ons → MCP for Blender; N-panel → Start MCP Server. The agent confirms with a test cube.');
  }
  for (const [name, m] of Object.entries(LOCK.mcp)) if (m.url && mods.includes(m.module)) {
    const mcpCfg = [path.join(ROOT, '.mcp.json'), path.join(ROOT, '.codex', 'config.toml')].filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    add(m.module, `MCP ${name}`, mcpCfg.includes(m.url) ? 'PASS' : 'FAIL', `${m.url} (sign-in is manual: /mcp in Claude Code, or codex mcp login ${name}; Firecrawl: free plan, sign in through the browser)`);
  }
  if (mods.includes('higgsfield')) add('higgsfield', 'Higgsfield Blender add-on', 'MANUAL', 'higgsfield.ai/plugins/blender: drag the zip (keep it zipped) onto Blender and sign in');

  // optional render tests
  if (a.render) {
    const name = `doctor-test-${Date.now()}`;
    const tmpParent = tmpDir('doctor'); // test project lives outside the studio, so projects/ stays clean
    const proj = path.join(tmpParent, name);
    const out = path.join(ROOT, 'exports', 'previews', `${name}.mp4`);
    const okNew = cmdNew({ _: ['new', name], into: tmpParent, category: 'experimental', resolution: 'landscape', quiet: true });
    let detail = 'project creation failed';
    if (okNew) {
      run('hyperframes', ['browser', 'ensure'], { cwd: proj });
      const chk = run('hyperframes', ['check'], { cwd: proj });
      const ren = run('hyperframes', ['render', '-q', 'draft', '-o', out], { cwd: proj });
      const pr = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,nb_frames', '-of', 'csv=p=0', out]);
      detail = ren.ok && pr.ok ? `check ${chk.ok ? 'clean' : 'warnings'} · ffprobe ${pr.out}` : `render failed: ${firstLine(ren.out)}`;
      add('core', 'HyperFrames test render', ren.ok && pr.ok && pr.out.includes('1920,1080') ? 'PASS' : 'FAIL', detail);
    } else add('core', 'HyperFrames test render', 'FAIL', detail);
    if (rv) {
      const rr = run('npm', ['run', 'render:test'], { cwd: path.join(ROOT, LOCK.remotion.dir) });
      const pr = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_frames', '-of', 'csv=p=0', path.join(ROOT, 'exports', 'previews', 'remotion-test.mp4')]);
      add('core', 'Remotion test render', rr.ok && pr.out.includes('1920,1080,120') ? 'PASS' : 'FAIL', rr.ok ? `ffprobe ${pr.out}` : (rr.out.split(/\r?\n/).filter((l) => /error/i.test(l)).pop() || firstLine(rr.out)).slice(0, 160));
    }
  }

  // report
  const fails = rows.filter((r) => r.status === 'FAIL').length;
  const lockHash = sha256(path.join(ROOT, 'studio.lock.json')).slice(0, 12);
  let md = `# MOTION-STUDIO setup report\n\n- Studio version: **${LOCK.studio}** · lock \`${lockHash}\`\n- Date: ${new Date().toISOString()}\n- Computer: ${os.type()} ${os.release()} · ${os.arch()} · ${(os.totalmem() / 2 ** 30).toFixed(1)} GB RAM · ${os.cpus()[0]?.model || ''}\n- Modules: ${mods.join(', ')} · agent: ${cfg.agent}\n- Result: **${fails ? `${fails} FAIL` : 'ALL AUTOMATIC CHECKS PASS'}**\n\n| Area | Check | Status | Detail |\n|---|---|---|---|\n`;
  for (const r of rows) md += `| ${r.area} | ${r.item} | ${r.status} | ${String(r.detail).replace(/\|/g, '/')} |\n`;
  md += `\nTwo studios with the same lock hash and all PASS have identical engines, libraries, fonts and skills.\n`;
  fs.mkdirSync(path.join(ROOT, 'documentation'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'documentation', 'SETUP-REPORT.md'), md);
  for (const r of rows) log(`  ${r.status === 'PASS' ? '✓' : r.status === 'MANUAL' ? '🙋' : '✖'} [${r.area}] ${r.item}${r.detail ? ' · ' + r.detail : ''}`);
  log(`\n${fails ? `✖ ${fails} check(s) failed` : '✓ All automatic checks pass'} · report: documentation/SETUP-REPORT.md`);
  if (fails) process.exitCode = 2;
}

// ---------- new projects ----------
const CATS = ['advertisements', 'product-commercials', 'logo-animations', 'explainers', 'typography', '3d-motion', 'social-media', 'experimental'];
const RES = ['landscape', 'portrait', 'square', 'landscape-4k', 'portrait-4k', 'square-4k'];

// Creative layer: vision/ (every project) and research/ (--research). Templates live in templates/creative.
function makeCreativeFolders(dest, withResearch) {
  const tpl = path.join(ROOT, 'templates', 'creative');
  const put = (from, to) => { const f = path.join(tpl, from); const t = path.join(dest, to); if (fs.existsSync(f) && !fs.existsSync(t)) fs.copyFileSync(f, t); };
  for (const d of ['vision', 'vision/refs', 'vision/frames']) fs.mkdirSync(path.join(dest, d), { recursive: true });
  put('VISION.md', 'vision/VISION.md');
  if (withResearch) {
    for (const d of ['research', 'research/pages']) fs.mkdirSync(path.join(dest, d), { recursive: true });
    put('RESEARCH.md', 'research/RESEARCH.md'); put('SOURCES.md', 'research/SOURCES.md'); put('CLIENT-QUESTIONS.md', 'research/CLIENT-QUESTIONS.md');
  }
}

function cmdNew(a) {
  const name = a._[1]; const cat = a.category || 'experimental'; const res = a.resolution || 'landscape';
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name || '')) die('Name must be lowercase letters, numbers and dashes, e.g. coffee-launch');
  if (!CATS.includes(cat)) die(`Category must be one of: ${CATS.join(', ')}`);
  if (!RES.includes(res)) die(`Resolution must be one of: ${RES.join(', ')}`);
  if (!vendorOk()) die('Vendor libraries missing or modified. Run: node scripts/studio.mjs fetch');
  const parent = path.resolve(ROOT, a.into || path.join('projects', cat)); const dest = path.join(parent, name);
  if (fs.existsSync(dest)) die(`Project already exists: ${rel(dest)} (nothing changed)`);
  fs.mkdirSync(parent, { recursive: true });
  const init = run('hyperframes', ['init', name, '--non-interactive', '--skip-skills', '--resolution', res], { cwd: parent });
  if (!init.ok || !fs.existsSync(dest)) { if (a.quiet) return false; die(`hyperframes init failed:\n${init.out}`); }
  copyDir(path.join(ROOT, LOCK.vendor.dir), path.join(dest, 'vendor'));
  copyDir(path.join(ROOT, LOCK.fonts.dir), path.join(dest, 'fonts'));
  fs.mkdirSync(path.join(dest, 'assets'), { recursive: true });
  const html = path.join(dest, 'index.html');
  let t = fs.readFileSync(html, 'utf8');
  t = t.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"']+\/dist\/gsap\.min\.js/g, 'vendor/gsap.min.js');
  if (!t.includes('fonts/fonts.css')) t = t.replace('</head>', '  <link rel="stylesheet" href="fonts/fonts.css" />\n  </head>');
  fs.writeFileSync(html, t);
  const pj = path.join(dest, 'package.json');
  if (fs.existsSync(pj)) fs.writeFileSync(pj, fs.readFileSync(pj, 'utf8').replace(/npx --yes hyperframes@[0-9.]+/g, 'hyperframes'));
  if (!a.into || !String(a.into).includes('comp')) makeCreativeFolders(dest, a.research);
  fs.writeFileSync(path.join(dest, 'STORYBOARD.md'), `# ${name} - storyboard\n\nIntent:\nFormat: ${res}\n\n| # | Time | Shot / visual | Motion | Copy | Audio |\n|---|---|---|---|---|---|\n`);
  if (/cdn\.jsdelivr|unpkg\.com|cdnjs/.test(t)) log('  ! index.html still references a CDN. Check it before rendering.');
  if (!a.quiet) log(`✓ Created ${rel(dest)}\n  Next: cd "${dest}" && hyperframes check && hyperframes preview`);
  return true;
}

function cmdNew3d(a) {
  const name = a._[1]; const res = a.resolution || 'landscape';
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name || '')) die('Name must be lowercase letters, numbers and dashes');
  const dest = path.join(ROOT, 'projects', '3d-motion', name);
  if (fs.existsSync(dest)) die(`Project already exists: ${rel(dest)} (nothing changed)`);
  for (const d of ['brief/refs', 'blender', 'previs', 'ai/images', 'ai/video', 'ai/3d', 'renders', 'comp', 'audio/music', 'audio/sfx', 'audio/vo', 'exports']) fs.mkdirSync(path.join(dest, d), { recursive: true });
  fs.writeFileSync(path.join(dest, 'brief/BRIEF.md'), `# ${name} - brief\n- Goal / message:\n- Audience and platform:\n- Format and length: (${res})\n- Mood and references (images in refs/):\n- Must-haves / must-nots:\n- AI credit budget:\n`);
  fs.writeFileSync(path.join(dest, 'brief/SHOTLIST.md'), `# ${name} - shot list (approve before building)\n| Shot | Length | Layer (2D/2.5D/3D/AI) | World and characters | Camera move | AI method | Est. credits |\n|---|---|---|---|---|---|---|\n| 01 |  |  |  |  |  |  |\n`);
  fs.writeFileSync(path.join(dest, 'ai/LOG.md'), `# ${name} - AI generation log\n| Date | Service | Model | Prompt (short) | Inputs | Credits | Output file | Kept? |\n|---|---|---|---|---|---|---|---|\n`);
  fs.writeFileSync(path.join(dest, 'CREDITS.md'), `# ${name} - credits and licences\n`);
  makeCreativeFolders(dest, a.research);
  if (a['with-comp']) cmdNew({ _: ['new', 'hyperframes'], into: path.join('projects', '3d-motion', name, 'comp'), resolution: res, category: '3d-motion' });
  log(`✓ Created ${rel(dest)}`);
}

// ---------- main ----------
const a = args(process.argv.slice(2));
const cmd = a._[0];
const table = { fetch: cmdFetch, configure: cmdConfigure, doctor: cmdDoctor, new: cmdNew, new3d: cmdNew3d };
if (!table[cmd]) { log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 8).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 1 : 0); }
table[cmd](a);
