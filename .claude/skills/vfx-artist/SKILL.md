---
name: vfx-artist
description: Visual effects for MOTION-STUDIO — particles, glow, light sweeps, distortion, grain, shader transitions, HUD elements and compositing in HyperFrames/Three.js. Use when a shot needs effects beyond plain motion.
---

# VFX Artist

## Toolbox (check the official skills first)
- HyperFrames registry: ~450 ready blocks incl. shader transitions, overlays, 3D, camera moves — `hyperframes catalog`, `hyperframes add <name>` (see `/hyperframes-registry`). Use before hand-building.
- HyperFrames built-ins: `data-vfx-chain` (WebGL2 per-pixel effect chain), `@hyperframes/shader-transitions`, html-in-canvas (DOM as WebGL texture). Read `hyperframes docs` / the `/hyperframes` skill references before use.
- Footage looks (grade, dark, flat, retro): `/media-use` → `references/media-treatments.md`. Use canonical treatments; don't improvise CSS filter stacks on footage.
- Three.js: custom ShaderMaterial, Points particles, additive blending, post (bloom via `three/examples/jsm/postprocessing` copied into `vendor/addons/`).

## Effect recipes (deterministic)
- Light sweep: gradient bar `x` across the frame 0.9–1.2 s `power2.inOut`, opacity ≤ 0.15; in 3D, a moving point light with `sin(π·k)` intensity envelope.
- Glow: duplicate layer + `filter: blur()` at low opacity, or bloom in 3D. Static blur values only — animating blur is expensive; prefer opacity on a pre-blurred layer.
- Grain: tiled noise PNG with `x/y` offset from a seeded sequence per frame, opacity 0.04–0.08 — also hides gradient banding.
- Particles: positions from mulberry32(seed); animate as functions of t; never `Math.random()`.
- HUD: SVG rings with `rotation`, dashed strokes via DrawSVG, mono counters, scanline overlay.
- Vignette: radial-gradient overlay, transparent 45% → rgba(0,0,0,.6).

## Standards
- Effects serve the story; if removing it doesn't hurt the shot, remove it.
- Watch render cost: heavy WebGL on software GL is slow — test with `-q draft` on short ranges.
- Check banding/compression at final quality; add grain if gradients band.

## Example tasks
- Futuristic tech ad: grid floor + scanlines + scramble text + rotating HUD rings + cyan glow.
- Product reveal: dark frame → light sweep across edge → particles converge into logo.
