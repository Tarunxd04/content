// Telugu History Illustrated example shots: Kakatiya Thousand Pillar Temple.
import { seg, eo, eob } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);

  add({
    id: 'S01', at: 0, cam: [540, 760], zoom: 0.05, note: 'Establishing: Temple on hills',
    draw(lt) {
      K.skyBackdrop(0);
      K.layeredHills(0);
      K.templeGopuram(540, 860, 1.15);
      K.goldRibbon('WARANGAL · TELANGANA', 540, 310, eob(seg(lt, 0.15, 0.45)));
    },
  });
  cue(0.2, 'pop');

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: '1163 CE Kakatiya era ribbon + figure',
      draw(lt) {
        K.skyBackdrop(0);
        K.layeredHills(0);
        K.templeGopuram(420, 880, 0.95);
        K.indianFigure(760, 960, 1.35, {});
        K.goldRibbon('1163 CE · KAKATIYA ERA', 540, 310, eob(seg(lt, 0.1, 0.4)));
      },
    });
    cue(st, 'whoosh');
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'Evening glow preservation',
      draw(lt) {
        K.skyBackdrop(1);
        K.layeredHills(1);
        K.templeGopuram(540, 860, 1.25);
        K.goldRibbon('HERITAGE MONUMENT', 540, 310, eo(seg(lt, 0.1, 0.4)));
      },
    });
    cue(st, 'whoosh');
  }

  return { shots, cues };
}
