// Plan A v2 Overlay Shots: sleek glassmorphic editorial headings, cutaway callouts, & sound cues.
import { ctx, seg, eo } from './core/lib.js';
import { L } from './core/timing.js';

function header(text, lt, accent = '#38BDF8', y = 250) {
  const p = eo(seg(lt, 0.12, 0.36));
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(540, y + (1 - p) * 14);
  ctx.font = '700 34px Inter';
  ctx.letterSpacing = '1.6px';
  const tw = ctx.measureText(text).width;
  const padL = 56, padR = 32, h = 68, w = tw + padL + padR;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(10, 16, 28, 0.72)';
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Accent indicator dot
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-w / 2 + 28, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, -w / 2 + padL, 1);
  ctx.restore();
}

function callout(text, x, y, tx, ty, lt, delay = 0.2, accent = '#38BDF8') {
  const p = eo(seg(lt, delay, delay + 0.25));
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = p;
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(tx, ty, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '600 28px Inter';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(10, 16, 28, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 24, w, 48, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.05);

  add({ id: 'S01', at: 0, note: 'Earth + Satellite', draw(lt) { header('SATELLITES · < 0.4% TRAFFIC', lt, '#FBBF24'); } });
  cue(0.25, 'pop', { gain: 0.4 });

  add({ id: 'S02', at: cut(1), note: 'Ocean floor cable', draw(lt) { header('99%+ SUBSEA FIBER CABLES', lt, '#38BDF8'); } });
  cue(cut(1), 'whoosh', { gain: 0.35 });

  add({ id: 'S03', at: cut(2), note: 'Cable diameter', draw(lt) { header('DEEP-SEA DIAMETER · ≈ 1 INCH', lt, '#38BDF8'); } });
  cue(cut(2), 'whoosh', { gain: 0.35 });

  add({
    id: 'S04', at: cut(3), note: 'Multi-layer cutaway',
    draw(lt) {
      header('ARMORED CABLE CROSS-SECTION', lt, '#D97736');
      callout('Steel Armor', 310, 620, 340, 860, lt, 0.25, '#94A3B8');
      callout('Copper Tube', 560, 1180, 560, 1020, lt, 0.45, '#D97736');
      callout('6× Glass Fibers', 840, 650, 880, 945, lt, 0.65, '#38BDF8');
    },
  });

  add({ id: 'S05', at: cut(4), note: 'Laser pulses in glass core', draw(lt) { header('LASER PULSES · NEAR LIGHT SPEED', lt, '#38BDF8'); } });
  cue(cut(4), 'sparkle', { dur: 0.9, gain: 0.38 });

  add({ id: 'S07', at: cut(6), note: 'Seabed break hazard', draw(lt) { header('≈ 200 CABLE BREAKS / YEAR', lt, '#EF4444'); } });
  cue(cut(6), 'thud', { gain: 0.45 });

  add({ id: 'S08', at: cut(7), note: 'Global auto-reroute', draw(lt) { header('AUTO-REROUTED · ZERO DOWNTIME', lt, '#10B981'); } });
  cue(cut(7), 'pop', { gain: 0.4 });

  return { shots, cues };
}
