# Changelog

## 2.1.0 · December 2026 · Creative layer: imagination first
- **Six new creative roles:**
  - `vision-catcher`: pulls the idea out of your head into `vision/VISION.md` plus a mood board
  - `film-eye`: cinematography: technique cards from films you love, and a shot plan
  - `storyteller`: story arc, beats, voice-over and on-screen words
  - `researcher`: brand, customers and competitors, every finding labelled fact, likely or guess, with sources
  - `idea-sharpener`: 2–3 directions, honest risks, your choice, then the approved brief
  - `visualiser`: see it before it's built (key frames, rough animatic); free tools first
- **Helpers that run side by side** in Claude Code: `researcher` and `film-eye` (`.claude/agents/`).
- **New `research` module:** Firecrawl Cloud (free plan, browser sign-in, no keys in files).
- Every new project gets a `vision/` folder. Add `--research` for a `research/` folder with templates.
- `motion-director` now starts from your approved vision instead of inventing the concept.

## 2.0.0 · November 2026
- **Same studio everywhere:** every version pinned in `studio.lock.json`; skills at fixed commits; GSAP/Three.js files verified by sha256; Remotion from its lockfile; Blender 5.2 LTS; mcp-for-blender 2.3.1.
- **Windows and macOS** installers (`install/`), one-line bootstraps, and one cross-platform toolkit (`scripts/studio.mjs`: fetch, configure, doctor, new, new3d).
- **3D + AI pipeline:** Blender + Blender MCP, Higgsfield (add-on, MCP, Bridge), Artlist (optional); new `cinematic-3d` skill; `blender-artist` live; rules for credits, previs-first, honest AI and rights.
- `doctor` writes a setup report with the studio version and lock hash.

## 1.x · November 2026
- First studio: HyperFrames + GSAP + Three.js + Remotion on Windows; 9 studio skills.
