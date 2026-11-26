---
name: cinematic-3d
description: The MOTION-STUDIO 3D + AI master pipeline. Plans and runs shots that need a world, characters, real cameras or AI video, from idea through Blender world, previs and AI cinematic pass (Higgsfield, optionally Artlist) to compositing, sound and master. Use for any 3D scene, character shot, product world, simulation or AI-video job.
---

# Cinematic 3D: the master pipeline

**Blender controls the world. You orchestrate. Higgsfield helps build the world. AI video gives the cinematic finish. HyperFrames/GSAP/Remotion do the graphic layer.**
Check the module status in `CLAUDE.md` first, and use only what's LIVE.

## The pipeline (each ✋ is an approval gate: stop and show)
| # | Stage | What you produce | Tools |
|---|---|---|---|
| 1 | **Idea** | One-paragraph concept: the shot's job, mood, length, format | motion-director |
| 2 | **Reference** | A ref board: 6–12 images for world, light, camera, character, palette (`refs/`). Note what to take from each. | person's refs, web research |
| 3 | **Plan** ✋ | `SHOTLIST.md`: every shot with its layer (2D / 2.5D / 3D / AI), camera move, duration, the world's contents, and an **AI credit estimate** | this skill |
| 4 | **World** | Environment, architecture, props, foreground, secondary objects, lighting, atmosphere. Saved as `blender/<project>_world_v01.blend`. | Blender MCP; Higgsfield Scene Builder / 3D Model; Poly Haven (CC0) via Blender MCP |
| 5 | **Characters + objects** | Rigged characters that **belong** to the world: correct scale, contact shadows, interaction with surfaces and props | Higgsfield Character Animation / 3D Model; Blender rigging |
| 6 | **Camera + animation** | Purposeful camera moves (tracking, dolly, crane, orbit, macro, fly-through, focus pulls). Blocked timing. | Blender |
| 7 | **Previs** ✋ | A grey or simple-material Blender render (EEVEE) of every shot, with final timing, framing and motion. `previs/<shot>_v01.mp4` plus a contact sheet. | Blender (render on the strongest available PC) |
| 8 | **AI cinematic pass** ✋ (credits) | The look: realistic materials, lighting, detail, atmosphere. Use the method table below. | Higgsfield MCP / Bridge; Artlist (optional) |
| 9 | **Cinematic shot** | Selected takes, graded for consistency | review |
| 10 | **Graphic layer** | Titles, typography, UI, masks, graphic VFX, transitions | HyperFrames + GSAP / Remotion |
| 11 | **Compositing** | Shots + graphics + effects in one timeline | HyperFrames / FFmpeg |
| 12 | **Sound** | Music, SFX on every event, VO; −14 LUFS, −1 dBTP | video-editor, `/media-use`, Artlist catalog (if LIVE) |
| 13 | **Final master** ✋ | Delivery files + QC report | quality-controller |

## Turning a previs into AI video: be honest about the method
| Goal | Method | Notes |
|---|---|---|
| Keep **exact camera and layout**, add a realistic look | **Render it in Blender** (Cycles/EEVEE with good materials and light). Use AI only for elements (textures, a background plate, a hero image). | The most controllable option. Real 3D always holds its geometry. |
| A character performs like the previs | **Kling 3.0 Motion Control** (Higgsfield MCP): reference video = the previs (one clear subject, clean movement) + a character image | Transfers body movement, expressions and pacing. Camera transfer isn't documented; test it. |
| A cinematic shot from a frame of the previs | **Image-to-video** from a styled previs keyframe (Higgsfield or Artlist) | Describe the camera move in the prompt; expect drift; generate 2–3 takes. |
| Higgsfield render from the open scene | **Seedance render through the Higgsfield Blender Bridge / add-on** | Higgsfield says the Bridge can run Seedance renders from the scene. Test it on one shot before planning around it. |
| ~~Previs video → Artlist video-to-video~~ | **Not available** in the Artlist MCP (no video input yet) | Use image-to-video from keyframes instead. |

**Consistency:**
- Lock a character reference (a Higgsfield Soul character, or an Element/reference image) and a style reference before the first shot.
- Keep the same lighting description in every prompt.
- Generate the hero shot first, then match the others to it.
- Grade all shots together at the end.

## Credits discipline
- Put an estimate in `SHOTLIST.md` and get approval. Ask again before every generation with its credit cost (rule 7 in CLAUDE.md).
- Draft cheap first (lower resolution or shorter clips), then make the 1080p final only of approved takes.
- Log every generation in `ai/LOG.md`. Check the balance at the start and end of each session.

## Quality standard (never)
AI characters pasted onto a background · a mannequin in an empty scene · disconnected assets · generic AI-video look · an unplanned Blender scene.
**Always:** one coherent world (foreground, midground and background; atmosphere; contact shadows; consistent light direction and colour temperature; motivated camera moves; physics where it matters, such as cloth, smoke, fluids or rigid bodies, but only when it improves the shot).

## Project layout (`node scripts/studio.mjs new3d <name> --with-comp` creates it)
```
projects/3d-motion/<name>/
  brief/       BRIEF.md, SHOTLIST.md, refs/
  blender/     <name>_world_v01.blend … (versioned; never overwrite)
  previs/      shot renders + contact sheets
  ai/          generations (images, video, 3d) + LOG.md
  renders/     final Blender image sequences
  comp/        HyperFrames/Remotion compositing project
  audio/       music, sfx, vo, mix
  exports/     drafts and finals
  CREDITS.md
```
