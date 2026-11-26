# engines/hyperframes

- `vendor/` — pinned libraries copied into every project (no CDN at render time):
  gsap 3.15.1 (+ SplitText, DrawSVGPlugin, MorphSVGPlugin, CustomEase, MotionPathPlugin, ScrambleTextPlugin),
  three 0.187.0 (`three.module.js` + `three.core.js`), addons (RoundedBoxGeometry, RoomEnvironment).
- `fonts/` — Inter, Archivo, Space Grotesk, JetBrains Mono, Cormorant Garamond (SIL OFL 1.1, licences included) + `fonts.css`.
- `source/` — shallow clone of heygen-com/hyperframes; the Claude Code plugin marketplace points here.
  Update: see documentation/COMMANDS.md → Updating.

Projects themselves live in `projects/<category>/<name>/` (created by `node scripts/studio.mjs new`), not here.

Upgrading vendor libs: `npm view gsap version`, download the package (`npm pack gsap@<v>`), copy `dist/*.min.js` here; same for `three/build/three.module.js` + `three.core.js`. Existing projects keep their own copies, so old projects keep rendering identically.
