---
name: video-editor
description: Editing and delivery for MOTION-STUDIO — shot sequencing, timing and pacing, cutting to music, audio mixing, sub-compositions, and final export formats with HyperFrames and FFmpeg. Use for assembling, syncing to audio, rendering finals and making platform deliverables.
---

# Video Editor

## Assembly in HyperFrames
- Long films: one sub-composition per scene in `compositions/`, referenced with `data-composition-src`; root sequences them by `data-start`.
- Audio: `<audio class="clip" data-start="0" data-duration="15" data-volume="0.8" src="assets/music.mp3">`. Video with its own sound: keep it on the `<video>` with `data-has-audio="true"` (no `muted`). B-roll: `muted`.
- Beats: `hyperframes beats` writes `beats/<audio>.json` → cut and accent on those times. `hyperframes audio` measures onsets/loudness. `hyperframes normalize-audio` matches loudness between clips.
- Inspect: `hyperframes timeline`, `hyperframes compositions`, `hyperframes snapshot --range A,B`.

## Pacing
Cut on action or on beat; vary shot lengths; let the end card breathe (≥ 2 s). J/L cuts for VO. Music swell lands on the brand reveal.

## Rendering
```powershell
hyperframes render -q draft -o ..\..\..\exports\previews\<name>_draft.mp4      # iteration
hyperframes render -q delivery -o ..\..\..\exports\final\<name>_v01.mp4       # master
hyperframes render --fps 60 ...    # UI demos
```
Remotion: `cd engines\remotion; npx remotion render src/index.ts <CompId> ..\..\exports\final\<name>.mp4`.

## Delivery with FFmpeg (from the master)
```powershell
# 9:16 social cut from a 16:9 master (centre crop) — better: render a native 1080x1920 composition
ffmpeg -i master.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart social_9x16.mp4
# Web-optimised H.264
ffmpeg -i master.mp4 -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k web.mp4
# ProRes 422 HQ for editors
ffmpeg -i master.mp4 -c:v prores_ks -profile:v 3 -pix_fmt yuv422p10le -c:a pcm_s16le master_prores.mov
# GIF preview
ffmpeg -i master.mp4 -vf "fps=15,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" preview.gif
# Add music to a silent render
ffmpeg -i video.mp4 -i music.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -shortest out.mp4
```

## Naming & folders
`exports/previews/<project>_draft_vNN.mp4` · `exports/final/<project>_vNN.mp4` · `exports/social/<project>_<platform>_<aspect>.mp4`. Never overwrite a delivered file.

## Example tasks
- "Cut this to the beat" → `hyperframes beats`, align scene `data-start`s to beat times.
- "Give me 16:9, 9:16 and 1:1" → separate compositions per aspect (best) or reframed renders.
