# Troubleshooting (issues actually hit during setup first)

| Symptom | Cause | Fix |
|---|---|---|
| `npm` → `Cannot find module '../../package.json'` | corrupted global npm in `%APPDATA%\npm` shadows Node's npm | rename `node_modules\npm` + npm/npx shims to `.broken` (INSTALLATION.md §2) |
| `npm error code ECONNRESET` | network drops parallel downloads | `npm config set maxsockets 2` + retries; rerun |
| `npm warn cleanup … EPERM rmdir` | antivirus scanning files during a failed install | harmless; rerun the install |
| `claude plugin marketplace add heygen-com/hyperframes` hangs / `EBUSY` | large repo + locked half-cloned folder | shallow clone locally and add the path (INSTALLATION.md §3); stop stray git: `Get-Process git \| Stop-Process -Force` |
| Plugin "not found in marketplace" | marketplace not added / stale | `claude plugin marketplace list`, then add or `update` |
| Render: `sub_timeline_script_failure … gsap … ERR_…` | GSAP loaded from CDN failed | use `vendor/gsap.min.js` (`studio.mjs new` does this) |
| Render: `Chrome not found` | render browser missing | `hyperframes browser ensure` (or set `HYPERFRAMES_BROWSER_PATH` to a Chrome exe) |
| Render waits ~45 s then continues | root/host with no GSAP timeline lacks `data-no-timeline` | add `data-no-timeline` |
| check: `gsap_non_transform_motion` | animating letterSpacing/width/top/left | animate x/y/scale/opacity |
| check: `clipped_text` | mask too tight (italics/descenders) | padding-bottom ~0.15em on mask wrapper |
| check: `first_frame_empty` | nothing on screen at 0 s | show title/key image at frame 0 |
| check: `line_unread` | end text held < 2 s | extend duration / hold |
| check: `text_below_floor` | text < 28 px | raise size or `data-layout-ignore` on decorative text |
| Three.js: `PCFSoftShadowMap has been removed` | three r187 change | use `THREE.PCFShadowMap` |
| Remotion: no visible progress | first run bundles/downloads silently | `npx remotion browser ensure`; render with `--log=verbose` once |
| Remotion: `THREE.Clock deprecated` | R3F internal notice | harmless |
| Remotion render slow, "Available memory ~1 GB" | low free RAM | close apps; `--concurrency=1`; shorter draft ranges |
| 3D renders slow | software GL / no GPU | `-q draft`, short tests; HyperFrames auto-detects GPU (`--browser-gpu` to force) |
| Blender MCP tools missing | MCP loads at session start / server not running in Blender | start a **new** agent session; Blender N-panel → MCP for Blender → Start MCP Server |
| `uvx` picks the wrong Python (Anaconda) | conda on PATH | register with `-e UV_PYTHON_PREFERENCE=only-managed -- uvx --python 3.11 mcp-for-blender` |
| Higgsfield add-on won't install | the zip was extracted / Blender older than 5.1 | install the **zipped** file; update Blender to 5.1+ |
| "Authorization with the MCP server failed" | remote MCP login expired | `/mcp` → server → Authenticate (Claude Code) · reconnect the connector (claude.ai) · `codex mcp login <name>` |
| Generation charged but result unusable | AI variance | log it in `ai/LOG.md`; draft at low resolution first; lock character/style references |
| `Checksum mismatch for …` during install | the download isn't the pinned file (corrupted, proxy rewrite, or registry problem) | don't continue; run `node scripts/studio.mjs fetch` again on another network; if it persists, report it |
| doctor: Blender FAIL but it's installed | different version or non-standard location | the studio needs Blender 5.2 LTS; set `BLENDER_PATH` to its executable |
| Cycles render takes hours | no supported GPU (Intel HD) | EEVEE for previs; final on a GPU PC (`RENDER-ON-ANOTHER-PC.md`) |

## Restarting things
- HyperFrames preview stuck: `hyperframes preview --stop`, then `hyperframes preview --background`; check `hyperframes preview --status`.
- Claude Code not seeing new skills/plugins: exit and start a new `claude` session in MOTION-STUDIO.
- Environment check: `hyperframes doctor`.
