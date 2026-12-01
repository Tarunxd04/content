// Tech Pulse component zoo: modern 2D motion-graphics UI, node graphs, code cards, benchmark bars.
import { ctx, C, W, H, TAU, lerp, clamp, rr, circle, line, fillAll } from './lib.js';

export function gridBg(t = 0, accent = C.indigo) {
  fillAll(C.bg);
  const g = ctx.createRadialGradient(540, 620, 40, 540, 620, 760);
  g.addColorStop(0, accent + '24');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(-200, -200, W + 400, H + 400);

  const step = 72;
  const off = (t * 18) % step;
  ctx.fillStyle = '#FFFFFF10';
  for (let x = -step; x < W + step * 2; x += step) {
    for (let y = -step + off; y < H + step * 2; y += step) {
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }
}

export function chip(text, x, y, bg = C.indigo, fg = C.white, sc = 1, size = 34) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.font = `800 ${size}px Inter`;
  const w = ctx.measureText(text).width + size * 1.4;
  const h = size * 1.85;
  rr(-w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export const pill = (text, x, y, size = 40, bg = C.surfaceHi, fg = C.white, sc = 1) => chip(text, x, y, bg, fg, sc, size);

export function card(x, y, w, h, title, lines = [], accent = C.cyan, sc = 1) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  rr(-w / 2, -h / 2, w, h, 32);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.border;
  ctx.stroke();

  rr(-w / 2, -h / 2, w, 12, [32, 32, 0, 0]);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = '800 32px Inter';
  ctx.fillText(title.toUpperCase(), -w / 2 + 40, -h / 2 + 56);

  ctx.fillStyle = C.white;
  ctx.font = '700 42px Inter';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, -w / 2 + 40, -h / 2 + 125 + idx * 58);
  });
  ctx.restore();
}

export function codeBlock(x, y, w, h, lines = [], hiIdx = -1, sc = 1) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  rr(-w / 2, -h / 2, w, h, 28);
  ctx.fillStyle = '#090D16';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.border;
  ctx.stroke();

  // Window dots
  ['#EF4444', '#F59E0B', '#10B981'].forEach((col, i) => {
    circle(-w / 2 + 38 + i * 28, -h / 2 + 34, 9, col);
  });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '600 30px monospace';
  lines.forEach((ln, i) => {
    const ly = -h / 2 + 94 + i * 52;
    if (i === hiIdx) {
      rr(-w / 2 + 20, ly - 22, w - 40, 44, 10);
      ctx.fillStyle = C.indigo + '38';
      ctx.fill();
    }
    ctx.fillStyle = i === hiIdx ? C.cyan : C.white;
    ctx.fillText(ln, -w / 2 + 36, ly);
  });
  ctx.restore();
}

export function nodeGraph(cx, cy, nodes = [], edges = [], t = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  edges.forEach(([aIdx, bIdx], ei) => {
    const a = nodes[aIdx], b = nodes[bIdx];
    if (!a || !b) return;
    line([[a.x, a.y], [b.x, b.y]], C.border, 6);
    const p = (t * 0.9 + ei * 0.27) % 1;
    const px = lerp(a.x, b.x, p), py = lerp(a.y, b.y, p);
    circle(px, py, 10, C.cyan);
  });
  nodes.forEach((nd) => {
    const r = nd.r || 64;
    circle(nd.x, nd.y, r + 8, nd.active ? C.cyan + '33' : 'transparent');
    circle(nd.x, nd.y, r, C.surfaceHi);
    ctx.beginPath();
    ctx.arc(nd.x, nd.y, r, 0, TAU);
    ctx.lineWidth = 5;
    ctx.strokeStyle = nd.active ? C.cyan : C.indigo;
    ctx.stroke();
    ctx.fillStyle = C.white;
    ctx.font = '800 28px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nd.label, nd.x, nd.y);
  });
  ctx.restore();
}

export function barCompare(x, y, w, h, items = [], p = 1) {
  ctx.save();
  ctx.translate(x, y);
  rr(-w / 2, -h / 2, w, h, 30);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.border;
  ctx.stroke();

  const rowH = (h - 70) / Math.max(1, items.length);
  const barW = w - 100;
  items.forEach((it, i) => {
    const ry = -h / 2 + 55 + i * rowH;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.white;
    ctx.font = '800 32px Inter';
    ctx.fillText(it.label, -w / 2 + 50, ry);

    const frac = clamp((it.val / (it.max || 100)) * p);
    rr(-w / 2 + 50, ry + 26, barW, 34, 17);
    ctx.fillStyle = '#090D16';
    ctx.fill();

    rr(-w / 2 + 50, ry + 26, Math.max(34, barW * frac), 34, 17);
    ctx.fillStyle = it.color || C.cyan;
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.fillStyle = it.color || C.cyan;
    ctx.font = '800 30px Inter';
    ctx.fillText(`${Math.round(it.val * p)}${it.suffix || ''}`, w / 2 - 50, ry);
  });
  ctx.restore();
}

export function cursor(x, y, clickP = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (clickP > 0 && clickP < 1) {
    ctx.beginPath();
    ctx.arc(0, 0, 18 + clickP * 48, 0, TAU);
    ctx.strokeStyle = C.cyan;
    ctx.globalAlpha = 1 - clickP;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 56);
  ctx.lineTo(16, 42);
  ctx.lineTo(30, 66);
  ctx.lineTo(40, 60);
  ctx.lineTo(26, 36);
  ctx.lineTo(46, 34);
  ctx.closePath();
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  ctx.restore();
}

export function burst(x, y, s = 1, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = a;
  ctx.strokeStyle = C.cyan;
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  for (let i = 0; i < 8; i++) {
    const an = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(an) * 28 * s, Math.sin(an) * 28 * s);
    ctx.lineTo(Math.cos(an) * 76 * s, Math.sin(an) * 76 * s);
    ctx.stroke();
  }
  ctx.restore();
}
