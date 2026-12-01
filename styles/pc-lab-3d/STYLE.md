# PC Lab 3D: 3D hardware visualizations, troubleshooting & benchmarks, 9:16

Studio-lit 3D hardware on an anodized tech bench: CPU dies, spinning GPU fans, copper heatpipes, RAM modules,
and laptop thermal cutaways. Built on the `deep-dive` 3D engine (`three.js`, `EffectComposer`, `BokehPass`, `UnrealBloomPass`, `look2d.js`).

## 1. The look
- **Dark studio tech bench:** anodized dark slate `#0E131D`, brushed aluminum `#94A3B8`, copper heatpipes `#D97736`,
  PCB dark emerald `#0F2922`, gold contacts `#F59E0B`.
- **Thermal color coding:** cool cyan `#38BDF8` → warm amber `#F59E0B` → throttle red `#EF4444` (emissive glow + bloom).
- **Camera always moves:** smooth 3D orbits, push-ins, and macro close-ups with shallow depth of field.
- **2D HUD overlays (`look2d.js`):** `label()` for hardware callouts, `pill()` for temps/clocks (`95°C THROTTLE`), `warning()` for danger.
- **Captions:** Inter Black 150 px, white with dark ink outline, ONE yellow keyword (`*WORD`), y 1480.

## 2. Format
- **1080×1920, 24 fps (or 30 fps on RTX GPU), 30–50 s.** Narration: `am_michael` at `1.05x`. Music: `"bed"` or `"tension"`.

## 3. Engine & 3D Sets (`src/core/sets.js`)
- `benchStage(E)` — studio tech bench with grid floor, cool/warm studio lights, and `{ cpu, gpu, ram, laptop, update(t, opts) }`:
  - `opts.mode`: `'laptop' | 'cpu' | 'gpu' | 'ram'` (switches or focuses the hero hardware piece on the bench)
  - `opts.heat`: `0..1` (drives thermal glow on CPU/heatpipes from cool cyan to red-hot)
  - `opts.fanRpm`: `0..1` (drives GPU/laptop fan spin speed)
