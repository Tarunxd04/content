// Telugu History Illustrated Kit: warm parchment, layered hills, Indian temple gopuram, period figures, gold ribbons.
import { ctx, W, H, lerp, rr, circle } from './lib.js';

export function skyBackdrop(night = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (night > 0.5) {
    g.addColorStop(0, '#0F172A'); g.addColorStop(1, '#1E293B');
  } else {
    g.addColorStop(0, '#F5EFE2'); g.addColorStop(1, '#E6D7BE');
  }
  ctx.fillStyle = g;
  ctx.fillRect(-200, -200, W + 400, H + 400);
}

export function layeredHills(night = 0) {
  const cols = night > 0.5 ? ['#1E3A34', '#162C27', '#0F1F1B'] : ['#84A98C', '#52796F', '#354F52'];
  cols.forEach((col, i) => {
    const baseY = 920 + i * 160;
    ctx.beginPath();
    ctx.moveTo(-100, H + 100);
    ctx.lineTo(-100, baseY);
    for (let x = -100; x <= W + 150; x += 180) {
      ctx.quadraticCurveTo(x + 90, baseY - 70 - i * 18, x + 180, baseY + 12);
    }
    ctx.lineTo(W + 150, H + 100);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  });
}

export function templeGopuram(x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Base mandapam
  rr(-240, -110, 480, 140, 8); ctx.fillStyle = '#C8A97E'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#4A3520'; ctx.stroke();
  // Stepped tiers
  for (let i = 0; i < 4; i++) {
    const w = 320 - i * 58, ty = -170 - i * 55;
    rr(-w / 2, ty, w, 58, 6);
    ctx.fillStyle = i % 2 === 0 ? '#D9B98C' : '#B89262';
    ctx.fill(); ctx.stroke();
  }
  // Golden kalasam finial
  circle(0, -395, 22, '#F59E0B');
  ctx.stroke();
  // Entrance arch
  rr(-46, -78, 92, 108, [46, 46, 0, 0]);
  ctx.fillStyle = '#3B2818'; ctx.fill();
  ctx.restore();
}

export function goldRibbon(text, x, y, s = 1) {
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.font = '700 34px Inter';
  const w = ctx.measureText(text).width + 80;
  rr(-w / 2, -34, w, 68, 12);
  ctx.fillStyle = '#D97706'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#FEF3C7'; ctx.stroke();
  ctx.fillStyle = '#FFFBEB';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function indianFigure(x, y, s = 1, { dhoti = '#FAF5E8', angavastram = '#B91C1C' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Body / angavastram
  rr(-36, -90, 72, 100, 16); ctx.fillStyle = '#8D5524'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-32, -88); ctx.lineTo(32, 0); ctx.lineTo(14, 10); ctx.lineTo(-36, -64); ctx.closePath();
  ctx.fillStyle = angavastram; ctx.fill();
  // Dhoti
  rr(-34, 6, 68, 95, 10); ctx.fillStyle = dhoti; ctx.fill();
  // Head + tilak
  circle(0, -128, 34, '#8D5524');
  ctx.fillStyle = '#FEF3C7'; ctx.fillRect(-3, -142, 6, 16);
  ctx.restore();
}
