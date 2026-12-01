// Gaming Intel 2D HUD overlays: FPS counters, frame-time graphs, setting cards.
import { ctx, rr } from './lib.js';

export function fpsCounter(fps, x, y, color = '#22C55E', sc = 1) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  rr(-180, -78, 360, 156, 26);
  ctx.fillStyle = '#0F172AE6';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '800 26px Inter';
  ctx.fillText('AVG FRAME RATE', 0, -40);

  ctx.fillStyle = color;
  ctx.font = '900 72px Inter';
  ctx.fillText(`${Math.round(fps)} FPS`, 0, 20);
  ctx.restore();
}

export function frameTimeGraph(x, y, w, h, samples = [], label = 'FRAME TIME (MS)', color = '#00F0FF') {
  ctx.save();
  ctx.translate(x, y);
  rr(-w / 2, -h / 2, w, h, 24);
  ctx.fillStyle = '#0F172AE6';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = '800 28px Inter';
  ctx.fillText(label, -w / 2 + 28, -h / 2 + 34);

  if (samples.length > 1) {
    const gx = -w / 2 + 28, gy = h / 2 - 28, gw = w - 56, gh = h - 90;
    ctx.beginPath();
    samples.forEach((v, i) => {
      const px = gx + (i / (samples.length - 1)) * gw;
      const py = gy - Math.min(1, Math.max(0, v)) * gh;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function settingCard(x, y, w, label, value, color = '#F43F5E', sc = 1) {
  if (sc <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  rr(-w / 2, -52, w, 104, 22);
  ctx.fillStyle = '#0F172AE6';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 34px Inter';
  ctx.fillText(label, -w / 2 + 34, 2);

  ctx.textAlign = 'right';
  ctx.fillStyle = color;
  ctx.font = '900 34px Inter';
  ctx.fillText(value, w / 2 - 34, 2);
  ctx.restore();
}
