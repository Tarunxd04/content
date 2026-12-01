// Cyber Visual component zoo: HUD grid, terminal, network graph, shields, alerts.
import { ctx, C, W, H, TAU, lerp, clamp, rr, circle, line, fillAll } from './lib.js';

export function hudBg(t = 0, accent = C.cyan) {
  fillAll(C.bg);
  const g = ctx.createRadialGradient(540, 620, 40, 540, 620, 740);
  g.addColorStop(0, accent + '20');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(-200, -200, W + 400, H + 400);

  ctx.strokeStyle = '#FFFFFF0B';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) line([[x, 0], [x, H]], '#FFFFFF09', 2);
  for (let y = 0; y <= H; y += 90) line([[0, y], [W, y]], '#FFFFFF09', 2);

  // Subtle scanline
  const sy = (t * 260) % H;
  ctx.fillStyle = accent + '18';
  ctx.fillRect(0, sy, W, 6);
}

export function chip(text, x, y, bg = C.panel, fg = C.cyan, sc = 1, size = 32) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.font = `800 ${size}px monospace`;
  const w = ctx.measureText(text).width + size * 1.5;
  const h = size * 1.9;
  rr(-w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = fg;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function terminal(x, y, w, h, title, lines = [], typedP = 1) {
  ctx.save();
  ctx.translate(x, y);
  rr(-w / 2, -h / 2, w, h, 22);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.border;
  ctx.stroke();

  rr(-w / 2, -h / 2, w, 58, [22, 22, 0, 0]);
  ctx.fillStyle = '#151E2E';
  ctx.fill();
  ctx.fillStyle = C.cyan;
  ctx.font = '700 26px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`> ${title}`, -w / 2 + 28, -h / 2 + 29);

  const totalChars = lines.reduce((a, s) => a + s.length, 0);
  let rem = Math.floor(totalChars * clamp(typedP));
  ctx.font = '600 28px monospace';
  lines.forEach((ln, i) => {
    const show = ln.slice(0, Math.max(0, rem));
    rem -= ln.length;
    const isWarn = ln.includes('WARN') || ln.includes('EXPOSED') || ln.includes('INTERCEPT');
    ctx.fillStyle = isWarn ? C.red : C.green;
    ctx.fillText(show, -w / 2 + 30, -h / 2 + 106 + i * 50);
  });
  ctx.restore();
}

export function networkGraph(cx, cy, nodes = [], links = [], t = 0, breachIdx = -1) {
  ctx.save();
  ctx.translate(cx, cy);
  links.forEach(([aIdx, bIdx, bad], i) => {
    const a = nodes[aIdx], b = nodes[bIdx];
    if (!a || !b) return;
    line([[a.x, a.y], [b.x, b.y]], bad ? C.red + '88' : C.border, 5);
    const p = (t * 0.85 + i * 0.31) % 1;
    circle(lerp(a.x, b.x, p), lerp(a.y, b.y, p), 10, bad ? C.red : C.cyan);
  });
  nodes.forEach((nd, i) => {
    const isBreach = i === breachIdx;
    const col = isBreach ? C.red : C.cyan;
    const r = nd.r || 62;
    circle(nd.x, nd.y, r + 12, col + '28');
    circle(nd.x, nd.y, r, C.panel);
    ctx.beginPath();
    ctx.arc(nd.x, nd.y, r, 0, TAU);
    ctx.lineWidth = 5;
    ctx.strokeStyle = col;
    ctx.stroke();
    ctx.fillStyle = C.white;
    ctx.font = '800 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nd.label, nd.x, nd.y);
  });
  ctx.restore();
}

export function shield(x, y, s = 1, state = 'secure') {
  const col = state === 'breach' ? C.red : state === 'warning' ? C.amber : C.green;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.lineTo(130, -95);
  ctx.quadraticCurveTo(130, 60, 0, 160);
  ctx.quadraticCurveTo(-130, 60, -130, -95);
  ctx.closePath();
  ctx.fillStyle = col + '28';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = col;
  ctx.stroke();

  // Inner symbol
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (state === 'secure') {
    ctx.beginPath();
    ctx.moveTo(-45, 5);
    ctx.lineTo(-10, 42);
    ctx.lineTo(52, -36);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-40, -40); ctx.lineTo(40, 40);
    ctx.moveTo(40, -40); ctx.lineTo(-40, 40);
    ctx.stroke();
  }
  ctx.restore();
}

export function lockIcon(x, y, s = 1, locked = true, color = C.green) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(locked ? 0 : 28, -50, 44, Math.PI, 0);
  ctx.stroke();
  rr(-64, -46, 128, 108, 22);
  ctx.fillStyle = color;
  ctx.fill();
  circle(0, 8, 14, C.ink);
  ctx.restore();
}

export function alertBanner(text, x, y, s = 1) {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  rr(-380, -56, 760, 112, 20);
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.fillStyle = C.white;
  ctx.font = '900 42px Inter';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}
