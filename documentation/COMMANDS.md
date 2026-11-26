# Commands

## Daily
```powershell
cd $HOME\Desktop\MOTION-STUDIO; claude                                  # start the studio
node scripts/studio.mjs new my-ad --category advertisements             # new project (landscape default)
node scripts/studio.mjs new my-reel --category social-media --resolution portrait
node scripts/studio.mjs new3d my-world --with-comp                       # 3D + AI project
node scripts/studio.mjs doctor                                          # is this PC still identical to the lock?
```

## 3D + AI
```powershell
claude mcp list                                     # blender, higgsfield, higgsfield-bridge, artlist
blender -b scene.blend -f 1                         # render one frame headless (test)
blender -b scene.blend -a -- --cycles-device OPTIX  # render the animation on an NVIDIA RTX GPU
ffmpeg -framerate 30 -i renders\shot01\%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 shot01.mp4
```
In Claude Code, type `/mcp` to see each server's login state.

## HyperFrames (inside a project folder)
```powershell
hyperframes check                                   # lint + runtime + layout + motion + contrast
hyperframes snapshot --at 0,2,4                     # PNG frames to look at
hyperframes preview --background                    # Studio preview; --status / --stop
hyperframes render -q draft -o ..\..\..\exports\previews\my-ad_draft_v01.mp4
hyperframes render -q delivery -o ..\..\..\exports\final\my-ad_v01.mp4
hyperframes catalog ; hyperframes add <block>       # registry blocks
hyperframes beats ; hyperframes audio               # music timing / audio analysis
hyperframes docs <topic>                            # data-attributes, gsap, compositions, rendering, troubleshooting
hyperframes doctor                                  # environment check
hyperframes telemetry status|disable
```

## Remotion
```powershell
cd $HOME\Desktop\MOTION-STUDIO\engines\remotion
npm run studio                                      # visual editor in the browser
npx remotion compositions src/index.ts
npx remotion render src/index.ts <CompId> ..\..\exports\previews\<name>.mp4
```

## FFmpeg / verification
```powershell
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt -show_entries format=duration -of default=nw=1 file.mp4
ffmpeg -v error -ss 2 -i file.mp4 -frames:v 1 frame_2s.png
```
More delivery recipes: `.claude/skills/video-editor/SKILL.md`.

## Updating
Versions only change through a new studio release (a new `studio.lock.json`). Install the new release next to the old one (see `SETUP.md` → Upgrading), then move your projects across. Existing projects carry their own `vendor/` and `fonts/`, so they keep rendering identically.
```bash
node scripts/studio.mjs fetch     # re-download anything missing or modified (checksums verified)
node scripts/studio.mjs doctor    # compare this computer with the lock
```

## Final check (Claude Code sees everything)
```powershell
cd $HOME\Desktop\MOTION-STUDIO
node scripts/studio.mjs doctor
claude plugin list
claude -p "List the skills available to you in this project, grouped as studio skills (.claude/skills) and plugin skills. Do not run anything else."
```
Expected: 10 studio skills + hyperframes skills + gsap skills; `claude mcp list` shows the MCP servers for your modules.
