// Progressive word-by-word captions driven by Faster Whisper timestamps (T.words).
// Groups 3-6 words naturally, reveals each word at its exact spoken timestamp while keeping
// previously spoken words visible in stable pre-measured positions (no horizontal jumping).
import { ctx, seg, eo } from './lib.js';
import { T } from './timing.js';

export const CAP = {
  y: 1445,
  size: 54,
  weight: 600,
  maxW: 860,
  primary: '#F1F5F9',
  accent: '#38BDF8',
  active: '#FBBF24',
  pauseThreshold: 0.22,
};
let groups = [];

const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

export function buildCaptions(script) {
  groups = [];
  const lineHi = script.lines.map((ln) => {
    const s = new Set();
    if (ln.caps) {
      for (const tok of ln.caps.split(/[\s|]+/)) {
        if (tok.startsWith('*')) {
          const n = norm(tok);
          if (n) s.add(n);
        }
      }
    }
    return s;
  });

  const ws = T.words || [];
  let cur = [];
  const flush = (endT) => {
    if (!cur.length) return;
    groups.push({
      line: cur[0].line,
      s: cur[0].s,
      e: Math.min(T.dur, endT),
      words: cur,
    });
    cur = [];
  };

  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    const next = ws[i + 1];
    const hiSet = lineHi[w.line] || new Set();
    cur.push({
      txt: w.w,
      hi: hiSet.has(norm(w.w)),
      line: w.line,
      s: Math.max(0, w.s - 0.015),
      e: w.e,
    });

    const gapToNext = next ? next.s - w.e : Infinity;
    const isPause = gapToNext >= CAP.pauseThreshold;
    const isPunct = /[.?!,;]$/.test(w.w);
    const isLineEnd = !next || next.line !== w.line;
    const maxHit = cur.length >= 6 || (cur.length >= 4 && (isPunct || isLineEnd));

    if (isPause || maxHit || !next) {
      const endT = isPause ? w.e + 0.08 : Math.max(w.e, next ? next.s - 0.015 : w.e + 0.1);
      flush(endT);
    }
  }
  return groups;
}
export const captionList = () => groups;

export function drawCaption(t, styleOverride = null) {
  const g = groups.find((x) => t >= x.s && t < x.e);
  if (!g) return;
  const cfg = styleOverride ? { ...CAP, ...styleOverride } : CAP;

  ctx.save();
  ctx.font = `${cfg.weight} ${cfg.size}px Inter`;
  const sp = cfg.size * 0.28;

  // Pre-measure full group layout so earlier words never shift horizontally as new words appear
  const measured = g.words.map((w) => ({ ...w, wPx: ctx.measureText(w.txt).width }));
  const lineWidth = (arr) => arr.reduce((a, w) => a + w.wPx, 0) + sp * (arr.length - 1);

  let lines = [measured];
  if (lineWidth(measured) > cfg.maxW && measured.length > 1) {
    let best = null;
    for (let i = 1; i < measured.length; i++) {
      const a = measured.slice(0, i), b = measured.slice(i);
      const m = Math.max(lineWidth(a), lineWidth(b));
      if (!best || m < best.m) best = { m, l: [a, b] };
    }
    lines = best.l;
  }

  const lh = cfg.size * 1.32;
  const y0 = -(lines.length - 1) * lh / 2;

  ctx.translate(540, cfg.y);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  lines.forEach((ln, li) => {
    let x = -lineWidth(ln) / 2;
    const y = y0 + li * lh;
    for (const w of ln) {
      if (t >= w.s) {
        const wAlpha = eo(seg(t - w.s, 0, 0.06));
        const isCurrent = t <= w.e + 0.04;
        ctx.save();
        ctx.globalAlpha = wAlpha;
        ctx.fillStyle = w.hi ? cfg.accent : (isCurrent ? '#FFFFFF' : cfg.primary);
        if (isCurrent && w.hi) {
          ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
          ctx.shadowBlur = 18;
        }
        ctx.fillText(w.txt, x, y);
        ctx.restore();
      }
      x += w.wPx + sp;
    }
  });
  ctx.restore();
}
