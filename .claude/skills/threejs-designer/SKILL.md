---
name: threejs-designer
description: Procedural 3D in MOTION-STUDIO — Three.js product scenes, particles, shaders and 3D type, rendered deterministically inside HyperFrames (frame sources) or in Remotion with React Three Fiber/drei. Use for any 3D or WebGL shot.
---

# Three.js Designer

## Path A — Three.js inside HyperFrames (verified on this PC)
Use `registerFrameSource`: HyperFrames calls `render(t)` for every frame; your scene must be a pure function of `t`.
```html
<div id="stage" class="clip" data-composition-id="product" data-start="0" data-duration="8" data-track-index="0" data-no-timeline></div>
<script type="importmap">{ "imports": { "three": "./vendor/three.module.js", "three/addons/": "./vendor/addons/" } }</script>
<script type="module">
  import * as THREE from "three";
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.getElementById("stage").appendChild(renderer.domElement);
  // … scene, camera, lights …
  function draw(t) { mesh.rotation.y = t * 0.9; renderer.render(scene, camera); }
  window.__hyperframes.registerFrameSource({
    element: document.getElementById("stage"),
    ready: Promise.resolve(),                    // resolve after textures/models load
    render(t, signal) { if (!signal.aborted) draw(t); },
    dispose() { renderer.dispose(); },
  });
  draw(0);
</script>
```
- Host and any root without a GSAP timeline need `data-no-timeline` (else 45 s wait per render).
- Registration must happen before runtime init completes; async loads go in `ready`.
- `preserveDrawingBuffer: true`, pixelRatio 1. No `requestAnimationFrame` loops, no `THREE.Clock`.
- Vendored addons: `addons/geometries/RoundedBoxGeometry.js`, `addons/environments/RoomEnvironment.js`. Copy more from `engines/remotion/node_modules/three/examples/jsm/` into `vendor/addons/` when needed.
- GSAP overlays (type) can share the composition: root keeps its GSAP timeline; the 3D host is `data-no-timeline`.

## Path B — React Three Fiber in Remotion (verified)
`engines/remotion/src/StudioTest3D.tsx` is the working reference. Use `<ThreeCanvas>` from `@remotion/three`; derive everything from `useCurrentFrame()` — **never** R3F `useFrame()` or clocks. drei helpers (RoundedBox, Text3D, Environment with local files) are available. Renders use `--gl=angle` (set in `remotion.config.ts`).

## Look standards
- Three-point lighting; ACES; environment reflections low (0.3–0.5) — the key light shapes the product.
- Hide the horizon: `scene.fog` matching the background, or a huge floor.
- Camera: eased dollies/orbits (cubic in-out), 30–40° FOV for products; never linear camera moves.
- Shadows: `PCFShadowMap` (PCFSoft was removed in r187), 2048 map, small negative bias.
- Particles: seeded positions (mulberry32), size attenuation, additive blending for glow.
- Performance: software GL (no GPU) renders slower — keep draft renders short, use `-q draft`.

## Example tasks
- Product hero: lathe/rounded geometry, clearcoat body, metal cap, light sweep via moving point light.
- Particle logo: sample points from text/SVG, tween from noise field to targets by `t`.
- 3D type: drei `Text3D` in Remotion with a local font JSON.
