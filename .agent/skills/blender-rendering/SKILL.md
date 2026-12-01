---
name: blender-rendering
description: Headless Blender 5.x (EEVEE/Cycles GPU) cinematic 3D rendering pipeline for Plan A technical explainers and detailed cutaways.
---

# Blender Rendering Skill

## Verification
- Run `scripts/py engines/rendering/blender/blender_runner.py --verify` to confirm Blender & GPU availability.
- Use `BLENDER_EEVEE_NEXT` (or `CYCLES` with `OPTIX`/`CUDA` on RTX 4060) at `1080x1920`, `30 FPS`.
- Always use registered PBR textures/HDRIs from `assets/LICENSES/asset-registry.json`.
- Composite rendered Blender scenes with Canvas/SVG progressive word-by-word captions and `mix.wav` via FFmpeg or Three.js/Canvas compositor.
