---
name: blender-artist
description: Hands-on Blender work for MOTION-STUDIO through Blender MCP and the Higgsfield add-on/Bridge. Covers worlds, modelling, materials, lighting, cameras, character placement, simulations, previs and Cycles/EEVEE renders. Use whenever a task touches Blender. Check the 3D status in CLAUDE.md first.
---

# Blender Artist

## Before anything
1. `CLAUDE.md` → Status: the **3D** module must be LIVE (and the **AI · Higgsfield** module for add-on or Bridge work).
2. Blender must be open with **MCP for Blender → Start MCP Server** running (the N-panel tab). If a Blender MCP call fails, ask the person to start it. Don't guess.
3. **Save first:** save the current .blend as a new version (`_v02`) before changing it. `execute_blender_code` runs arbitrary Python in the live scene.

## Connections
| Server | Use for |
|---|---|
| `blender` (Blender MCP, free) | Scene info, object info, viewport screenshots, running Python, Poly Haven CC0 assets (HDRIs, textures, models). Optional paid generators (Hyper3D, Hunyuan3D, Meshy, Tripo, Sketchfab) only if the person adds their keys. |
| `higgsfield-bridge` | Driving the Higgsfield add-on: blockouts, placing generated meshes, Seedance renders (**credits**) |
| `higgsfield` | Generating images/video/upscales outside Blender (**credits**) |

## Working method
- **Small steps:** one change → read the scene info → take a viewport screenshot → **look** → next. Never send one giant script.
- Everything gets a name (`env_floor`, `char_hero`, `cam_shot03`, `light_key`) and lives in collections (`ENV`, `CHAR`, `PROPS`, `LIGHTS`, `CAMS`, `FX`).
- Real-world scale (metric). Apply transforms before rigging or simulating.
- **Lighting:** an HDRI (Poly Haven) plus key, fill and rim area lights, or motivated practical lights. AgX view transform. One clear light direction per scene.
- **Cameras:**
  - 24–35 mm for worlds, 50–85 mm for people and products, 100 mm+ for macro.
  - Every move has a purpose. Use depth of field deliberately.
  - Ease the keyframes (no linear starts).
- **Higgsfield generated meshes:** check topology, normals, scale and UVs. Retopologise or decimate if needed. Rename everything.
- **Higgsfield rigs:** check the bone names and deformation on an extreme pose before animating.

## Previs (the approval stage)
- EEVEE, simple or grey materials, final framing, timing and motion. 1080p, at the project's fps.
- Render an image sequence to `previs/<shot>/####.png`, encode with FFmpeg to `previs/<shot>_v01.mp4`, and make a contact sheet. Show the person and wait for approval.

## Final renders
- **Cycles** for photoreal, **EEVEE** for stylised or fast.
- On a PC with integrated graphics (like an Intel HD), Cycles runs on the CPU only, so plan for overnight renders or a stronger PC. See `documentation/RENDER-ON-ANOTHER-PC.md`.
- Output is an image sequence (PNG, or EXR for compositing) in `renders/<shot>/`. Never render straight to MP4.
- Headless command: `blender -b scene.blend -a` (append `-- --cycles-device OPTIX` or `CUDA`/`HIP` on the right GPU).

## Simulation
Use it only when the physical behaviour improves the shot: cloth/fabric, smoke/fire, fluids, particles, rigid or soft bodies. Bake caches into `blender/cache/<project>/` before rendering.
