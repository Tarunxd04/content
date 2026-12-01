// Gaming Intel example shots: One Graphics Setting That Cuts Your FPS in Half.
import * as THREE from 'three';
import { seg, eio, eob, lerp } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { arenaStage } from './core/sets.js';
import { fpsCounter, frameTimeGraph, settingCard } from './core/hud2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const A = arenaStage(E);
  const cam = camera(36);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);

  const LOOK = { bloom: 0.55, bloomThreshold: 0.7, aperture: 0.0018, maxblur: 0.005, vignette: 0.3, grain: 0.012, warm: 0.0 };

  {
    add({
      id: 'S01', at: 0, note: 'Arena intro + FPS drop counter',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        A.update(t, { state: 'neutral', fpsNorm: 0.9 - k * 0.45 });
        cam.position.copy(lerpV(V3(0, 2.0, 3.8), V3(0.5, 1.7, 3.1), k));
        cam.lookAt(0, 1.0, -0.3);
        E.render(A.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.0, 0)) });
        blit();
        fpsCounter(lerp(144, 72, k), 540, 360, k > 0.5 ? '#F43F5E' : '#00F0FF', eob(seg(lt, 0.1, 0.4)));
      },
    });
    cue(0.2, 'pop');
  }

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Ultra volumetric fog setting',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        A.update(t, { state: 'bad', fpsNorm: 0.4 });
        cam.position.copy(lerpV(V3(0.5, 1.7, 3.1), V3(-0.6, 1.6, 2.9), k));
        cam.lookAt(0, 1.0, -0.3);
        E.render(A.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.0, 0)) });
        blit();
        settingCard(540, 380, 820, 'VOLUMETRIC FOG', 'ULTRA', '#F43F5E', eob(seg(lt, 0.1, 0.4)));
        fpsCounter(68, 540, 560, '#F43F5E', eob(seg(lt, 0.25, 0.55)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam');
  }

  {
    const st = cut(2);
    const spiky = [0.25, 0.28, 0.85, 0.3, 0.92, 0.35, 0.78, 0.28, 0.88, 0.32];
    add({
      id: 'S03', at: st, note: 'Frame-time spikes graph',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        A.update(t, { state: 'bad', fpsNorm: 0.35 });
        cam.position.copy(lerpV(V3(-0.6, 1.6, 2.9), V3(0.0, 1.5, 2.7), k));
        cam.lookAt(0, 1.0, -0.3);
        E.render(A.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.0, 0)) });
        blit();
        frameTimeGraph(540, 440, 840, 320, spiky, 'FRAME TIME: STUTTER SPIKES', '#F43F5E');
      },
    });
    cue(st, 'whoosh');
  }

  {
    const st = cut(3);
    add({
      id: 'S04', at: st, note: 'Drop setting to Medium',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        A.update(t, { state: 'good', fpsNorm: 0.85 });
        cam.position.copy(lerpV(V3(0.0, 1.5, 2.7), V3(0.7, 1.7, 3.2), k));
        cam.lookAt(0, 1.0, -0.3);
        E.render(A.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.0, 0)) });
        blit();
        settingCard(540, 380, 820, 'VOLUMETRIC FOG', 'MEDIUM', '#22C55E', eob(seg(lt, 0.1, 0.4)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop');
  }

  {
    const st = cut(4);
    const smooth = [0.22, 0.23, 0.21, 0.22, 0.24, 0.22, 0.21, 0.23, 0.22, 0.22];
    add({
      id: 'S05', at: st, note: 'Smooth high FPS + flat frame time',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        A.update(t, { state: 'good', fpsNorm: 1.0 });
        cam.position.copy(lerpV(V3(0.7, 1.7, 3.2), V3(0, 1.85, 3.4), k));
        cam.lookAt(0, 1.0, -0.3);
        E.render(A.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.0, 0)) });
        blit();
        fpsCounter(lerp(95, 138, k), 540, 340, '#22C55E', 1);
        frameTimeGraph(540, 620, 840, 260, smooth, 'FRAME TIME: 7.2 MS LOCKED', '#22C55E');
      },
    });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 0.9 });
  }

  return { shots, cues };
}
