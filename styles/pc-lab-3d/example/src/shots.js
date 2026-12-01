// PC Lab 3D example shots: Why Your Laptop Drops FPS After Five Minutes.
import * as THREE from 'three';
import { C, seg, eio, eob } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { benchStage } from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const B = benchStage(E);
  const cam = camera(34);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const screen = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };

  const LOOK = { bloom: 0.28, bloomThreshold: 0.82, aperture: 0.0022, maxblur: 0.006, vignette: 0.3, grain: 0.015, warm: 0.0 };

  {
    add({
      id: 'S01', at: 0, note: 'Laptop heating up on bench',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        B.update(t, { mode: 'laptop', heat: 0.15 + k * 0.65, fanRpm: 0.4 + k * 0.4 });
        cam.position.copy(lerpV(V3(1.6, 1.35, 2.3), V3(0.9, 1.05, 1.85), k));
        cam.lookAt(0, 0.35, -0.1);
        E.render(B.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.35, -0.1)) });
        blit();
        pill('TEMP RISING', 540, 340, eob(seg(lt, 0.2, 0.5)), C.amber || '#F59E0B');
      },
    });
    cue(0.2, 'pop');
  }

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'CPU die at 95°C',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        B.update(t, { mode: 'cpu', heat: 0.85 + Math.sin(t * 8) * 0.1, fanRpm: 1.0 });
        cam.position.copy(lerpV(V3(0.85, 0.9, 1.05), V3(-0.4, 0.68, 0.95), k));
        cam.lookAt(0, 0.08, 0);
        E.render(B.scene, cam, { ...LOOK, t, bloom: 0.35, focus: cam.position.distanceTo(V3(0, 0.08, 0)) });
        blit();
        label('CPU DIE: 95°C', 740, 440, ...screen(V3(0, 0.12, 0)), eob(seg(lt, 0.15, 0.45)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.25, 'alarm', { dur: 1.0 });
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Thermal throttle warning',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        B.update(t, { mode: 'cpu', heat: 1.0, fanRpm: 1.0 });
        cam.position.copy(lerpV(V3(-0.5, 0.72, 1.0), V3(0.3, 0.85, 1.25), k));
        cam.lookAt(0, 0.08, 0);
        E.render(B.scene, cam, { ...LOOK, t, bloom: 0.38, focus: cam.position.distanceTo(V3(0, 0.08, 0)) });
        blit();
        warning(540, 420, eob(seg(lt, 0.1, 0.4)));
        pill('CLOCKS DROPPED -40%', 540, 620, eob(seg(lt, 0.3, 0.6)), C.red);
      },
    });
    cue(st, 'whoosh'); cue(st + 0.15, 'slam');
  }

  {
    const st = cut(3);
    add({
      id: 'S04', at: st, note: 'GPU/cooling fans spinning cleanly',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        B.update(t, { mode: 'gpu', heat: 0.55 - k * 0.35, fanRpm: 0.9 });
        cam.position.copy(lerpV(V3(1.2, 0.95, 1.65), V3(-0.9, 0.85, 1.5), k));
        cam.lookAt(0, 0.25, 0);
        E.render(B.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.25, 0)) });
        blit();
        label('AIRFLOW RESTORED', 720, 460, ...screen(V3(0.4, 0.35, 0)), eob(seg(lt, 0.2, 0.5)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  {
    const st = cut(4);
    add({
      id: 'S05', at: st, note: 'Cool laptop locked boost',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        B.update(t, { mode: 'laptop', heat: 0.08, fanRpm: 0.7 });
        cam.position.copy(lerpV(V3(-1.1, 1.0, 2.0), V3(0.0, 1.1, 1.85), k));
        cam.lookAt(0, 0.35, -0.1);
        E.render(B.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.35, -0.1)) });
        blit();
        pill('68°C · BOOST LOCKED', 540, 340, eob(seg(lt, 0.15, 0.45)), '#10B981');
      },
    });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 0.9 });
  }

  return { shots, cues };
}
