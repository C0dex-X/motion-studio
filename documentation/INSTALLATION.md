# Installation record — 2026-11-08 (reference machine)

> History of the first verified install. **To set up a new computer, use the installer in `install/`** (or let your AI agent follow `SETUP.md`). Versions now come from `studio.lock.json`.

Reference setup: Windows 10/11 (x64), 8 GB RAM. Everything below was actually run on the reference machine and verified. Your versions may be newer.

## 1. Pre-existing (detected, not reinstalled)
| Tool | Version |
|---|---|
| Node.js | 24.15.0 |
| Git | 2.54.0.windows.1 |
| FFmpeg / ffprobe | 8.1.1 full_build (gyan.dev) |
| Claude Code | 2.1.199 |
| winget | 1.29.380 |

## 2. Repairs
**Broken global npm.** `npm` crashed (`Cannot find module '../../package.json'`) because a corrupted npm copy in
`%APPDATA%\npm\node_modules\npm` shadowed Node's bundled npm. Fixed by renaming (not deleting):
```powershell
$p = "$env:APPDATA\npm"
Rename-Item "$p\node_modules\npm" "npm.broken"
foreach ($f in "npm","npm.cmd","npm.ps1","npx","npx.cmd","npx.ps1") { if (Test-Path "$p\$f") { Rename-Item "$p\$f" "$f.broken" } }
```
Result: npm 11.12.1 / npx 11.12.1 from `C:\Program Files\nodejs`. The `.broken` items can be deleted later.

**npm downloads dropping (`ECONNRESET`).** No proxy configured. Fixed by limiting parallel connections + retries:
```powershell
npm config set maxsockets 2
npm config set fetch-retries 5
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000
```

## 3. Claude Code plugins (shallow local clones — the GitHub marketplace add timed out / locked)
```powershell
cd $HOME\Desktop\MOTION-STUDIO\engines\hyperframes
$env:GIT_LFS_SKIP_SMUDGE = "1"
git clone --depth 1 https://github.com/heygen-com/hyperframes.git source
claude plugin marketplace add .\source
claude plugin install hyperframes@hyperframes          # 0.9.23, user scope
cd ..
git clone --depth 1 https://github.com/greensock/gsap-skills.git gsap-skills
claude plugin marketplace add .\gsap-skills
claude plugin install gsap-skills@gsap-skills          # 1.0.0, user scope
```
The "53 files that should have been pointers" message during clone is a Git LFS notice about test files; harmless.

## 4. HyperFrames CLI
```powershell
npm install -g hyperframes@0.9.23 --prefer-online
hyperframes browser ensure      # Chrome build used for rendering (cached)
```
Optional privacy: `hyperframes telemetry disable` (check with `hyperframes telemetry status`).

## 5. Remotion engine (engines/remotion)
Files supplied (tested in a clean environment first): package.json (pinned), package-lock.json, tsconfig.json, remotion.config.ts, src/.
```powershell
cd $HOME\Desktop\MOTION-STUDIO\engines\remotion
npm ci
```
Pinned: remotion / @remotion/cli / @remotion/three 4.0.541, react 19.2.0, three 0.187.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, typescript 5.9.3.
Licence: Remotion is free for individuals and companies up to 3 people; larger companies need a company licence (remotion.pro).

## 6. Studio files (written by Claude)
CLAUDE.md, .claude/settings.json, .claude/skills/* (9), scripts/new-project.ps1, engines/hyperframes/vendor + fonts, documentation/*.

## 7. Verification
| Test | Result |
|---|---|
| HyperFrames + GSAP composition renders | PASS — hf-test.mp4: h264 1920×1080 30fps 300 frames 10.000 s, frame inspected |
| Three.js scene with rotating object | PASS — in Remotion/R3F on this PC (remotion-test.mp4 h264 1920×1080 30fps 120 frames 4.000 s, frame inspected); in HyperFrames frame source on identical versions in the cloud test environment |
| MP4 verified with FFmpeg | PASS — ffprobe on both files |
| Claude Code plugins | PASS — both enabled in `claude plugin list` |
| Claude Code sees studio skills | See COMMANDS.md → "Final check" (run once in a new session) |
| Blender MCP | NOT INSTALLED (deferred by user) |

## Not installed (deliberately)
Blender, Blender MCP, uv, standalone `npx hyperframes skills` (the plugin already provides them — avoid duplicates).
