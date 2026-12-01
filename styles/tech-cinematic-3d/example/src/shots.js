// Tech Cinematic 3D example shots.
import * as THREE from 'three';
import { seg, eio, eob } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { techStage } from './core/sets.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const S = techStage(E);
  const cam = camera(34);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.35, bloomThreshold: 0.78, aperture: 0.0018, maxblur: 0.005, vignette: 0.3, grain: 0.012, warm: 0.0 };

  add({
    id: 'S01', at: 0, note: 'Globe with submarine network arcs',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      S.update(t, { mode: 'globe' });
      cam.position.copy(lerpV(V3(0, 1.3, 3.6), V3(0.4, 1.2, 3.0), k));
      cam.lookAt(0, 1.05, 0);
      E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.05, 0)) });
      blit();
      pill('500+ SUBSEA CABLES', 540, 320, eob(seg(lt, 0.15, 0.45)), '#38BDF8');
    },
  });
  cue(0.2, 'pop');

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: '3D Fiber-optic cable cutaway + laser pulse',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'cable' });
        cam.position.copy(lerpV(V3(0.2, 1.35, 2.7), V3(-0.35, 1.25, 2.1), k));
        cam.lookAt(0, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.05, 0)) });
        blit();
        pill('CUTAWAY: GLASS CORE', 540, 320, eob(seg(lt, 0.1, 0.4)), '#38BDF8');
      },
    });
    cue(st, 'whoosh');
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Data center server rack',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'rack' });
        cam.position.copy(lerpV(V3(-0.7, 1.25, 3.1), V3(0.5, 1.35, 2.6), k));
        cam.lookAt(0, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.05, 0)) });
        blit();
        pill('DATA CENTER ROUTING', 540, 320, eob(seg(lt, 0.1, 0.4)), '#10B981');
      },
    });
    cue(st, 'whoosh');
  }

  return { shots, cues };
}
