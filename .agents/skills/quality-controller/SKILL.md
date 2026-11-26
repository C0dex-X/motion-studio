---
name: quality-controller
description: QA gate for MOTION-STUDIO — checks compositions and rendered files for lint/runtime errors, visual defects, timing, missing assets, frame rate and export specs before anything is called final. Use before every final render and delivery, and whenever a render looks wrong.
---

# Quality Controller

Nothing is "done" until this checklist passes with evidence. Report PASS/FAIL per item.

## 1. Composition gate
```powershell
hyperframes check                     # lint + runtime + layout + motion + contrast + craft + audio
```
- 0 errors required. Review every warning; fix or justify in writing.
- Common real failures seen in this studio: `gsap_non_transform_motion` (animating letterSpacing/width), `clipped_text` (mask too tight for italics/descenders), `first_frame_empty`, `line_unread` (end card held < 2 s), `text_below_floor` (< 28 px), CDN script failed to load (use vendor/).

## 2. Visual review
```powershell
hyperframes snapshot --at 0,1.5,3,6,<end-0.5>
```
Open and look at every snapshot: composition, safe areas, text clipping, overlaps, banding, aliasing, empty frames, consistency of palette/type. Judge each as a still.

## 3. Render verification (ffprobe — mandatory)
```powershell
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,pix_fmt -show_entries format=duration,size -of default=nw=1 <file>.mp4
```
Expected: codec h264 (or as specified), pix_fmt yuv420p, exact width/height, r_frame_rate as specified, nb_frames = duration × fps, duration matches `data-duration`, audio stream present if the film has sound.

## 4. Frame spot-check of the actual file
```powershell
ffmpeg -v error -ss 2 -i <file>.mp4 -frames:v 1 check_2s.png
```
Confirms the encoded file (not just the composition) looks right.

## 5. Audio
`hyperframes audio` — no clipping, no unintended silence; music ends with the picture; VO intelligible over music.

## 6. Delivery spec
Resolution/aspect per platform, duration limits, file size limits, `+faststart` for web, naming convention, files in the right `exports/` folder.

## 7. 3D and AI shots (cinematic-3d work)
- **World coherence:** Look at a frame from each shot. Is there one light direction and colour temperature, are there contact shadows, do the foreground, midground and background layers have depth? Characters must not look pasted on, and scenes must not look empty.
- **Consistency across shots:** the same character identity, wardrobe, palette and grade. Put the shots side by side on one contact sheet.
- **AI artefacts:** check hands, faces, text, logos, flicker, morphing objects and physics glitches. Reject or regenerate; never "hope nobody notices".
- **Previs match:** framing, timing and action match the approved previs (±3 frames on cuts).
- **Paper trail:** `ai/LOG.md` lists every generation with its credit cost, and `CREDITS.md` covers every asset, track and model used.
- **Blender:** the .blend files are versioned and the final renders are image sequences with the expected frame count (`ls | measure`).

## Report format
```
QC — <project> — <file>
[PASS] check: 0 errors, 2 warnings (justified: …)
[PASS] ffprobe: h264 1920x1080 30/1 270 frames 9.000 s yuv420p
[FAIL] frame 6.0 s: tagline overlaps product → returned to gsap-designer
```
Never mark PASS without having run the command and read its output.
