# Tech Pulse: modern 2D motion graphics for AI, software & tech, 9:16

Sleek, crisp, high-retention. Dark slate UI canvas, elevated glass cards, animated node graphs, code/terminal blocks,
benchmark bars, and smooth cursor/focus transitions. Built on the 2D `inside-out` engine (`lib.js`, `timing.js`,
`captions.js`, `main.js`, `tools/`).

## 1. The look
- **Dark-first UI aesthetic.** Deep slate background `#0B0F19`, card surface `#131B2E`, subtle border `#24324F`.
- **Palette:** electric indigo `#4F7CFF` · neon cyan `#22D3EE` · mint `#10B981` · amber `#F59E0B` · danger red `#EF4444` ·
  crisp white `#F8FAFC` · muted slate `#94A3B8`.
- **Cyan/Indigo = active tech, AI nodes, data flow.** **Mint = speed/savings/success.** **Amber/Red = bottleneck or cost.**
- **Captions:** Inter Black 150 px, white with dark ink outline, ONE yellow/cyan keyword (`*WORD`), centred at y 1400.
- **Safe zones:** Keep all cards, graphs, and labels between y 240 and 1240 so captions (y 1250–1550) never overlap them.

## 2. Format
- **1080×1920, 30 fps, 30–50 s.** Lead 0.4 s, outro 0.9 s.
- **Narration:** `am_michael` or `af_heart` at `1.05x`. Music: `"bed"`.
- **Story shape:** bold hook → what changed / how it works (node graph or UI card) → benchmark / comparison bars →
  practical takeaway → punchy closing loop.

## 3. Component zoo (`src/core/kit.js`, `import * as K`)
- `K.gridBg(t, accent)` — dark slate background with animated dot grid and soft radial glow.
- `K.card(x, y, w, h, title, lines, accent, sc)` — elevated UI card with accent top bar and clean typography.
- `K.codeBlock(x, y, w, h, lines, hiIdx, sc)` — monospace code/prompt card with highlighted active line.
- `K.nodeGraph(cx, cy, nodes, edges, t)` — AI pipeline / workflow nodes (`{ x, y, label, active }`) with animated packets.
- `K.barCompare(x, y, w, h, items, p)` — animated horizontal comparison bars (`{ label, val, max, color, suffix }`).
- `K.chip(text, x, y, bg, fg, sc)` — status badge / pill.
- `K.cursor(x, y, clickP)` — pointer arrow with animated click ripple.
- `K.phoneFrame(x, y, w, h, drawInner)` — modern rounded smartphone frame.
- `K.pill`, `K.arrow`, `K.burst` — shared graphic helpers.

## 4. QA pitfalls
- Never place cards or bar labels below y 1240 (caption zone).
- Keep text inside cards short (<= 28 chars/line) so it never clips or overflows.
