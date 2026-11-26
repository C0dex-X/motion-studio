# Architecture

```
            You ──▶ Claude Code or Codex (run in MOTION-STUDIO)
                       │  reads CLAUDE.md / AGENTS.md
                       │  studio skills ── creative roles & standards (10)
                       │  plugin skills (hyperframes, gsap-skills) ── official API knowledge
                       │  MCP: blender · higgsfield · higgsfield-bridge · artlist (optional)
                       ▼
   ┌──────────── engines ─────────────────────────────────────────────┐
   │ HyperFrames CLI 0.9.23 (global)                                    │
   │   HTML + CSS + GSAP timelines + Three.js frame sources             │
   │   → headless Chrome seeks each frame → FFmpeg encodes → MP4        │
   │ Remotion 4.0.541 (engines/remotion)                                │
   │   React + @remotion/three + R3F + drei → Chrome → FFmpeg → MP4     │
   │ FFmpeg 8.1 — conversion, social cuts, ProRes, audio, verification  │
   │ Blender 5.2 LTS ── Blender MCP (agent ↔ scene) + Higgsfield add-on │
   │   world, characters, cameras, sims → previs → Cycles/EEVEE renders │
   │ AI cloud ── Higgsfield (image/video/3D/motion control), Artlist    │
   │   cinematic pass, consistent characters, voice, music              │
   └────────────────────────────────────────────────────────────────────┘
                       ▼
            exports/previews → QC → exports/final → exports/social
```

## Why these choices
- **HyperFrames is the default engine.** Plain HTML is what agents write best; renders are deterministic (same input, same frames); no build step.
- **Three.js inside HyperFrames** uses the documented frame-source API (`window.__hyperframes.registerFrameSource`), so 3D shots share timing and sequencing with the 2D/typography layers.
- **Remotion is separate**, never a dependency of HyperFrames projects. Use it for React/data-driven/batch-personalised videos and R3F scenes.
- **Vendored libraries + local fonts.** Each project carries its own `vendor/` and `fonts/`: renders work offline, aren't broken by CDN outages (seen in testing), and old projects re-render identically after upgrades.
- **Pinned versions.** HyperFrames 0.9.23 globally; projects' npm scripts call the global `hyperframes`.

## Project anatomy (`projects/<category>/<name>/`)
```
index.html          root composition (data-composition-id="main", timeline on window.__timelines)
compositions/       sub-compositions (data-composition-src)
vendor/ fonts/      pinned libs + fonts (copied from engines/hyperframes)
assets/             project media
STORYBOARD.md       motion-director output
hyperframes.json meta.json package.json CLAUDE.md AGENTS.md (from hyperframes init)
```

## Skills layering
Studio skill (role, taste, standards, workflow) → defers to plugin skill (exact API) → verified by `hyperframes check` + ffprobe (truth).
