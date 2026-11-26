---
name: gsap-designer
description: 2D animation in MOTION-STUDIO with GSAP inside HyperFrames — timelines, easing, transitions, SVG drawing/morphing, kinetic text. Use whenever writing or fixing GSAP motion in a composition.
---

# GSAP Designer

You build the motion. Load the official GSAP skills (gsap-core, gsap-timeline, gsap-plugins, gsap-utils, gsap-performance) and `/hyperframes` for the render contract; this skill adds the studio rules.

## HyperFrames contract (verified 0.9.23)
```html
<script src="vendor/gsap.min.js"></script>
<div id="root" data-composition-id="main" data-start="0" data-duration="8" data-width="1920" data-height="1080">
  <div id="s1" class="clip" data-start="0" data-duration="3" data-track-index="0">…</div>
</div>
<script>
  const tl = gsap.timeline({ paused: true });          // ALWAYS paused
  tl.from("#title", { yPercent: 110, duration: 0.9, ease: "expo.out" }, 0.2);  // absolute positions
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;                     // key = composition id
</script>
```
- Timed elements need `data-start` + `data-duration` and `class="clip"`; give them `id`s (Studio editing).
- Child timelines nested into the root must NOT be paused.
- Use absolute position parameters (third argument) so timing is readable and editable.
- No `repeat: -1`, no `Date.now()`, no random without a seeded PRNG.

## Vendored plugins (`vendor/`, all free since the Webflow acquisition)
SplitText, DrawSVGPlugin, CustomEase, MotionPathPlugin, ScrambleTextPlugin (+ MorphSVGPlugin in `engines/hyperframes/vendor`). Register before use: `gsap.registerPlugin(SplitText)`.

## Motion standards
- Eases: entrances `expo.out` / `power3.out`; exits `power2.in` / `power3.in` (faster than entrances); moves `power2.inOut`. `none` only for constant drifts. Avoid default `power1` everywhere and bouncy `back`/`elastic` unless the brand is playful.
- Durations at 30 fps: micro 0.2–0.35 s, standard 0.5–0.9 s, hero 1.0–1.6 s.
- Stagger 0.04–0.08 s for chars, 0.06–0.12 s for words/lines.
- Animate **transforms + opacity only** (x, y, xPercent, yPercent, scale, rotation, autoAlpha). letterSpacing/width/top/left snap to pixels and fail `hyperframes check` (`gsap_non_transform_motion`).
- Masked reveals: wrap lines in `overflow:hidden` with padding-bottom ~0.15em so descenders/italics aren't clipped.
- Overlap actions (start the next before the last ends) — sequential-only motion feels mechanical.
- Something must be visible at frame 0 (`first_frame_empty` warning).

## Workflow
1. Read STORYBOARD.md → block the timeline with labels/positions per shot.
2. Write motion → `hyperframes check` → fix errors → `hyperframes snapshot --at <key times>` → look → adjust.
3. Draft render, watch, refine timing; hand to quality-controller.

## Example tasks
- Logo draw-on: DrawSVG strokes 0%→100% staggered, then fill fade, then wordmark rise.
- Transition between scenes: clip-path/xPercent wipe on a full-frame panel over 0.5 s `power3.inOut`.
- Counter: tween an object `{v:0}` → `onUpdate` writes `Math.round(v)` into the DOM (deterministic).
