# Rendering on a stronger PC

AI generation (Higgsfield, Artlist) runs in the cloud, so it doesn't need a strong PC. **Blender renders, simulations and big HyperFrames/Remotion renders do**, and they can run on a friend's PC with a good GPU.

## Blender
1. On your PC: **File → External Data → Pack Resources** (puts the textures inside the .blend), then **Save As** `<project>_render_v01.blend`. Bake simulation caches first (and copy `blender/cache/<project>/` along if any).
2. Copy the .blend (plus any cache folder) to the other PC (USB, Drive).
3. On that PC, install the **same Blender version** (check: Help → About), then render headless:
```powershell
# whole animation, NVIDIA RTX (OptiX); use CUDA for older NVIDIA, HIP for AMD
blender -b project_render_v01.blend -a -- --cycles-device OPTIX
# one frame to test first
blender -b project_render_v01.blend -f 1 -- --cycles-device OPTIX
```
4. Copy the image sequence back to `projects/3d-motion/<name>/renders/<shot>/`.
5. The output path and format come from the .blend's Output Properties. Set them **before** packing (relative paths, PNG or EXR sequence).

## HyperFrames / Remotion
Copy the project folder (it carries its own `vendor/` and `fonts/`). Install Node + the same `hyperframes` version on that PC (or `npm ci` in `engines/remotion`), then render. Faster CPUs and more RAM help most here. Remotion: raise `--concurrency`.

## Rules
- Test one frame before the full render. Check the frame count afterwards.
- Never install your accounts or API keys on someone else's PC. Rendering needs none.
