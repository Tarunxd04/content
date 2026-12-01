# Cyber Visual: cinematic 2D HUD cybersecurity explainers, 9:16

Tense, tactical, crystal-clear. Dark obsidian HUD canvas, network topology graphs with live packet pulses, terminal logs,
encryption shields, and breach alerts. Built on the 2D `inside-out` engine (`timing.js`, `captions.js`, `main.js`, `tools/`).

## 1. The look
- **Obsidian HUD.** Deep obsidian `#05080D`, HUD panel `#0D1420`, border `#1E293B`.
- **Palette:** terminal green `#10B981` · cyber cyan `#06B6D4` · threat red `#EF4444` · warning amber `#F59E0B` ·
  yellow `#FFD43B` · crisp white `#F1F5F9` · muted slate `#94A3B8`.
- **Green/Cyan = encrypted / safe.** **Red = intercept / breach / malicious packet.** **Amber = warning / unencrypted.**
- **Captions:** Inter Black 150 px, white with dark ink outline, ONE yellow keyword (`*WORD`), centred at y 1400.
- **Safe zones:** Keep HUD panels, graphs, and alerts between y 240 and 1240.

## 2. Format
- **1080×1920, 30 fps, 30–50 s.** Lead 0.4 s, outro 0.9 s.
- **Narration:** `am_onyx` or `am_michael` at `1.0x`. Music: `"tension"`.

## 3. Component zoo (`src/core/kit.js`, `import * as K`)
- `K.hudBg(t, accent)` — tactical grid, corner brackets, subtle scanline.
- `K.terminal(x, y, w, h, title, lines, typedP)` — monospace terminal with typed-on progress `0..1`.
- `K.networkGraph(cx, cy, nodes, links, t, breachIdx)` — network topology with animated packets and optional red breach node.
- `K.shield(x, y, s, state)` — `'secure' | 'warning' | 'breach'` security shield.
- `K.lockIcon(x, y, s, locked, color)` — padlock icon.
- `K.alertBanner(text, x, y, s)` — red threat alert banner.
- `K.chip(text, x, y, bg, fg, sc)` — HUD status badge.
