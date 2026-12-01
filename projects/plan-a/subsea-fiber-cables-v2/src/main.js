// Hybrid Blender + Canvas Compositor: loads Blender-rendered 3D frames (frames/f_XXXX.jpg)
// and composites floating metric pills + progressive word-by-word subtitles on top.
import { W, H, FPS, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

const frameCache = new Map();
async function loadBlenderFrame(fIdx) {
  const key = String(fIdx).padStart(4, '0');
  if (frameCache.has(key)) return frameCache.get(key);
  const img = new Image();
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = () => rej(new Error(`Missing Blender frame: frames/f_${key}.jpg`));
    img.src = `frames/f_${key}.jpg`;
  });
  if (frameCache.size > 30) frameCache.clear();
  frameCache.set(key, img);
  return img;
}

async function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  const fIdx = Math.min(Math.floor(t * FPS), Math.max(0, Math.floor(T.dur * FPS) - 1));
  const bg = await loadBlenderFrame(fIdx);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';
  ctx.drawImage(bg, 0, 0, W, H);

  // Subtle bottom gradient scrim for mobile subtitle readability
  const gBot = ctx.createLinearGradient(0, 1200, 0, H);
  gBot.addColorStop(0, 'rgba(7, 12, 22, 0)');
  gBot.addColorStop(0.65, 'rgba(7, 12, 22, 0.55)');
  gBot.addColorStop(1, 'rgba(7, 12, 22, 0.78)');
  ctx.fillStyle = gBot;
  ctx.fillRect(0, 1200, W, H - 1200);

  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  ctx.save();
  sh.draw(lt, d, t);
  ctx.restore();

  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.4));
  if (fade < 1) {
    ctx.fillStyle = '#070C16';
    ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('600 52px Inter');
    await document.fonts.load('700 52px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots;
    OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = async (t, q = 0.92) => { await draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
