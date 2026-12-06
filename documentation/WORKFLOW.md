# Production workflow

## Every creative project starts here (imagination first)
| Step | Role | Output |
|---|---|---|
| 1. Catch the idea | `vision-catcher` | `vision/VISION.md`, mood board |
| 2. Study and research, side by side | `film-eye` + `researcher` | `vision/SHOTS.md`, `vision/FILM-NOTES.md`, `research/RESEARCH.md` |
| 3. Sharpen | `idea-sharpener` | `vision/DIRECTIONS.md` → **you choose** → `vision/APPROVED-BRIEF.md` |
| 4. Story | `storyteller` | `vision/STORY.md` |
| 5. See it first | `visualiser` | `vision/frames/`, rough animatic → **you approve** |
| 6. Build | `motion-director` + the production team | the finished video |

Personal pieces can skip step 2's research. Start a project with research folders: `node scripts/studio.mjs new <name> --category <cat> --research`.

| Stage | Owner skill | Output | Tool |
|---|---|---|---|
| 1 Creative brief | motion-director | intent, audience, format, length | conversation |
| 2 Art direction | art-director + typography-designer | palette, type, look tokens, LOOK.md | `:root` CSS vars |
| 3 Storyboard | motion-director | STORYBOARD.md (timed shots, copy, audio cues) | — |
| 4 Assets | art-director / video-editor | fonts, images, audio, models in `assets/` | `/media-use`, registry |
| 5 Animation | gsap-designer / threejs-designer / (blender-artist) | compositions | HyperFrames, GSAP, Three.js, Remotion |
| 6 Compositing | vfx-artist / video-editor | scenes assembled, effects, audio | HyperFrames sub-compositions |
| 7 Preview | any | snapshots + draft MP4 in `exports/previews` | `hyperframes snapshot`, `render -q draft` |
| 8 Quality control | quality-controller | QC report PASS/FAIL | `hyperframes check`, ffprobe |
| 9 Final render | video-editor | master in `exports/final` | `render -q delivery` |
| 10 Delivery | video-editor | platform versions in `exports/social` | FFmpeg |

## A typical session
```powershell
cd $HOME\Desktop\MOTION-STUDIO
claude
```
> Plan a 20-second 16:9 product ad for "Aurel" perfume, luxury feel, dark gold palette.

Claude: motion-director storyboard → you approve → `node scripts/studio.mjs new aurel-launch --category product-commercials` → animate → `hyperframes check` → snapshots (it looks at them) → draft render → you review → fixes → QC → final → social cuts.

## Iteration rules
- Review drafts, not finals. Finals only after QC passes.
- Give feedback with timestamps ("at 3.2 s the headline is too late").
- Version outputs: `_draft_v01`, `_v01`, `_v02`. Never overwrite delivered files.

## 3D + AI jobs (cinematic-3d)
| Stage | Gate | Output |
|---|---|---|
| Idea → Reference → **Plan** | ✋ approve the shot list and credit estimate | `brief/SHOTLIST.md` |
| World → Characters → Camera + animation | — | versioned .blend files |
| **Previs** | ✋ approve | `previs/*.mp4` + contact sheet |
| **AI cinematic pass** | ✋ approve each generation's credits | `ai/` + `ai/LOG.md` |
| Graphic layer → Compositing → Sound | — | `comp/`, `audio/` |
| **Final master** | ✋ QC report | `exports/` |

Start: *"Use the cinematic-3d skill. New project `desert-runner`: a 20 s 9:16 shot of …"*. The agent runs `node scripts/studio.mjs new3d desert-runner --with-comp --resolution portrait`.
