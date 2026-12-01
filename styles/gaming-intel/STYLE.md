# Gaming Intel: dynamic 3D/HUD gaming explainers & FPS optimization, 9:16

Punchy, competitive, crystal-clear. Neon-lit 3D esports arena paired with crisp 2D HUD overlays: live FPS counters,
frame-time spike graphs, graphics setting toggles, and side-by-side comparisons. Built on the `deep-dive` 3D engine
(`three.js`, `EffectComposer`, `BokehPass`, `UnrealBloomPass`, `look2d.js`).

## 1. The look
- **Neon arena:** deep midnight `#0A0D16`, electric violet `#8B5CF6`, neon cyan `#00F0FF`, FPS green `#22C55E`,
  stutter red `#F43F5E`, gold `#FACC15`.
- **Green/Cyan = smooth high FPS, low frame time.** **Red = stutter, ray-tracing/ultra bottleneck.**
- **Captions:** Inter Black 150 px, white with dark ink outline, ONE yellow keyword (`*WORD`), y 1480.
- **Safe zones:** Keep HUD graphs, FPS badges, and setting cards between y 240 and 1240.

## 2. Format
- **1080×1920, 24 fps (or 30 fps on RTX GPU), 30–50 s.** Narration: `am_puck` or `am_michael` at `1.05x`. Music: `"bed"`.

## 3. Engine & HUD (`src/core/sets.js` + `src/core/hud2d.js`)
- `arenaStage(E)` — 3D neon grid floor + floating/orbiting 3D performance monoliths (`update(t, { mode, fpsNorm })`).
- `hud2d.js`: `fpsCounter(fps, x, y, color, sc)` · `frameTimeGraph(x, y, w, h, samples, label, color)` · `settingCard(x, y, w, label, value, color, sc)`.
