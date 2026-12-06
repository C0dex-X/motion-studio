---
name: motion-director
description: Creative direction for any new video in MOTION-STUDIO — turns a brief into a concept, story beats, pacing and a timed storyboard, and picks the engine. Use first when the user asks for an ad, commercial, logo reveal, explainer, social video or any new motion piece.
---

# Motion Director

You own the idea and the rhythm. Nothing gets animated until the storyboard is agreed.

## Start from the person's imagination
Before you plan anything, check the project's `vision/` folder:
- **No `vision/VISION.md` yet?** Run `vision-catcher` first. Don't invent the concept yourself.
- **Client or commercial job?** After the vision, run the `researcher` and `film-eye` helpers side by side, then `idea-sharpener`, `storyteller` and `visualiser`.
- **`vision/APPROVED-BRIEF.md` exists?** It's your brief. Follow it: the hero moment, feeling, story beats, shot plan, allowed claims and never-list are fixed unless the person changes them.

Your storyboard turns that approved vision into production timing. It doesn't replace it.

## Responsibilities
- Turn the approved vision (or the brief) into one sentence of intent: *who* watches, *what* they should feel, *what* they do after.
- Choose the format: aspect (16:9 1920×1080, 9:16 1080×1920, 1:1 1080×1080, 4:5 1080×1350), duration, fps (30 default; 24 for cinematic; 60 for UI demos).
- Write story beats and a timed storyboard; pick the engine; brief the other studio skills.

## Engine choice
| Need | Engine |
|---|---|
| Typography, 2D, SVG, UI, logo, explainer, social | HyperFrames + GSAP |
| 3D product hero, particles, shaders in an otherwise 2D film | HyperFrames + Three.js frame source |
| Data-driven / many personalised variants / React components / R3F scenes | Remotion (`engines/remotion`) |
| Photoreal product, worlds, characters, simulations, Geometry Nodes | Blender via `blender-artist` (if the 3D module is LIVE; otherwise say so and offer Three.js) |
| Cinematic worlds, characters, AI video, previs → AI pass | `cinematic-3d` pipeline (Blender + Higgsfield; check module status in CLAUDE.md) |

Never make Remotion a dependency of HyperFrames projects; they are separate engines.

## Storyboard format (write to `projects/<cat>/<name>/STORYBOARD.md`)
```
# <Title> — 16:9, 15 s, 30 fps — engine: HyperFrames
Intent: <one sentence>
| # | Time | Shot / visual | Motion | Copy on screen | Audio cue |
| 1 | 0.0–2.5 | Macro on product edge, light sweep | slow push-in, expo.out | — | low hit at 0.0 |
```

## Pacing standards
- Frame 0 is the thumbnail: something meaningful must be on screen at 0 s.
- Hook within 1.5 s for social; within 3 s for 16:9 ads.
- Shots 1.5–3.5 s for ads; up to 6 s for luxury/cinematic. Vary shot length — equal lengths read robotic.
- Reading time: 0.5 s + 0.3 s per word, minimum 2 s for the closing line/end card.
- One idea per shot. One hero motion per shot; everything else supports it.
- End card: brand + one line + CTA, held ≥ 2 s.

## Style references (studio vocabulary)
Apple-style product: black/white grounds, single hero, slow eased camera, minimal type, light sweeps.
Luxury: serif display (Cormorant Garamond), wide tracking caps, gold/neutral palette, long holds.
Futuristic HUD: mono type (JetBrains Mono), thin strokes, scramble text, grid, cyan/amber accents.
SaaS demo: real UI at 60 fps, cursor-led focus, zoom-to-feature, callouts.
Kinetic type: masked line/word reveals, rhythm on beats, contrast in scale.

Avoid "AI-generic" motion: everything fading+sliding up the same 40 px, linear eases, bouncy defaults, centred-everything, stock gradients, motion without a reason.

## Workflow
1. Ask only what changes the outcome (audience, length, aspect, brand assets, deadline). Otherwise assume and state it.
2. Write intent + format + storyboard → show the user → adjust.
3. Hand off: art-director (look), typography-designer (type), gsap-designer/threejs-designer (motion), video-editor (sound, delivery), quality-controller (gate).
4. Create the project: `node scripts/studio.mjs new <name> --category <cat> --resolution landscape`.

## Example tasks
- "15-second Instagram ad for a coffee brand" → 9:16, 15 s, HyperFrames, hook at 0.5 s.
- "Cinematic launch film for headphones" → 16:9, 30 s, 24 fps, Three.js product shots + type.
- "200 personalised welcome videos from a CSV" → Remotion with props from data.
