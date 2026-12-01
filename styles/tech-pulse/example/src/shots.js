// Tech Pulse example shots: Why Local AI Models Are Taking Over.
import { C, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);

  // S01: Hook — Cloud vs Local chip + node graph
  {
    const st = 0;
    add({
      id: 'S01', at: st, cam: [540, 680], zoom: 0.08, note: 'Hook: Cloud vs Local AI',
      draw(lt, d, t) {
        K.gridBg(t, C.indigo);
        K.chip('AI SHIFT 2026', 540, 320, C.indigo, C.white, eob(seg(lt, 0.05, 0.35)));
        K.card(540, 640, 820, 340, 'LOCAL MODEL', ['4-bit Quantized', 'Runs Offline · 0ms Ping'], C.cyan, eob(seg(lt, 0.25, 0.6)));
        K.cursor(lerp(820, 620, eio(seg(lt, 0.6, 1.4))), lerp(960, 700, eio(seg(lt, 0.6, 1.4))), seg(lt, 1.4, 1.8));
      },
    });
    cue(0.25, 'pop');
  }

  // S02: Cloud request pipeline
  {
    const st = cut(1);
    const nodes = [
      { x: -280, y: 0, label: 'YOU', active: true },
      { x: 0, y: -150, label: 'ISP', active: false },
      { x: 280, y: 0, label: 'CLOUD', active: true },
    ];
    add({
      id: 'S02', at: st, cam: [540, 650], zoom: 0.06, note: 'Cloud hops',
      draw(lt, d, t) {
        K.gridBg(t, C.amber);
        K.chip('CLOUD PIPELINE', 540, 320, C.amber, C.ink, eob(seg(lt, 0.05, 0.3)));
        K.nodeGraph(540, 680, nodes, [[0, 1], [1, 2]], t * 1.4);
      },
    });
    cue(st, 'whoosh');
  }

  // S03: Queue & cost code/terminal block
  {
    const st = cut(2);
    add({
      id: 'S03', at: st, cam: [540, 680], zoom: 0.07, note: 'Queue + token billing',
      draw(lt, d, t) {
        K.gridBg(t, C.red);
        K.codeBlock(540, 660, 860, 420, [
          'POST /v1/chat/completions',
          'status: 429 rate_limit_wait',
          'latency: 1,420 ms',
          'cost: $0.03 / 1k tokens',
        ], Math.floor(lt * 2) % 4, eob(seg(lt, 0.05, 0.35)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  // S04: Local GPU execution
  {
    const st = cut(3);
    const nodes = [
      { x: -240, y: 0, label: 'PROMPT', active: true },
      { x: 240, y: 0, label: 'RTX GPU', active: true },
    ];
    add({
      id: 'S04', at: st, cam: [540, 660], zoom: 0.09, note: 'Local GPU direct path',
      draw(lt, d, t) {
        K.gridBg(t, C.cyan);
        K.chip('ON-DEVICE', 540, 320, C.cyan, C.ink, eob(seg(lt, 0.05, 0.3)));
        K.nodeGraph(540, 660, nodes, [[0, 1]], t * 2.2);
        K.burst(780, 660, 1.1, seg(lt, 0.5, 0.9) * (1 - seg(lt, 0.9, 1.4)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { dur: 0.8 });
  }

  // S05: Benchmark comparison bars
  {
    const st = cut(4);
    add({
      id: 'S05', at: st, cam: [540, 660], zoom: 0.06, note: 'Speed & cost comparison',
      draw(lt, d, t) {
        K.gridBg(t, C.mint);
        K.barCompare(540, 660, 860, 440, [
          { label: 'LOCAL GPU (TOKENS/S)', val: 92, max: 100, color: C.mint, suffix: ' t/s' },
          { label: 'CLOUD API (TOKENS/S)', val: 48, max: 100, color: C.amber, suffix: ' t/s' },
          { label: 'PRIVACY SCORE', val: 100, max: 100, color: C.cyan, suffix: '%' },
        ], eo(seg(lt, 0.1, 0.85)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop');
  }

  return { shots, cues };
}
