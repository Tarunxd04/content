// Plan B1 Dark Mystery example shots using shared VoxelChar + storyStage.
import * as THREE from 'three';
import { eio } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { VoxelChar, storyStage } from './core/sets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const { scene } = storyStage(E, 'dark-mystery');
  const hero = new VoxelChar({ hair: '#EA580C', shirt: '#60A5FA', pants: '#1E293B', expression: 'worried' });
  const guard = new VoxelChar({ skin: '#CBD5E1', shirt: '#334155', pants: '#0F172A', visor: true });
  guard.group.position.set(1.2, 0, -0.8);
  scene.add(hero.group, guard.group);

  const cam = camera(36);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.35, bloomThreshold: 0.78, aperture: 0.002, maxblur: 0.006, vignette: 0.42, grain: 0.02, warm: -0.02 };

  add({
    id: 'S01', at: 0, note: 'Establishing: Hero looking around cautiously',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      hero.group.position.set(-0.2 + k * 0.25, 0, 0);
      hero.pose({ walk: t * 4, headYaw: Math.sin(t * 2) * 0.35, expression: 'worried' });
      guard.pose({ walk: 0, headYaw: -0.3 });
      cam.position.copy(lerpV(V3(-0.8, 1.8, 3.2), V3(0.2, 1.45, 2.2), k));
      cam.lookAt(0, 1.15, 0);
      E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.15, 0)) });
      blit();
    },
  });

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Guard marching past in silence',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        guard.group.position.set(1.2 - k * 1.8, 0, -0.5);
        guard.pose({ walk: t * 6.5 });
        hero.pose({ lean: -0.1, headYaw: 0.4, expression: 'worried' });
        cam.position.copy(lerpV(V3(0.6, 1.3, 2.3), V3(-0.3, 1.35, 1.9), k));
        cam.lookAt(guard.group.position.x, 1.1, -0.5);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(guard.group.position.x, 1.1, -0.5)) });
        blit();
      },
    });
    cue(st, 'alarm', { dur: 0.9, gain: 0.4 });
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Close-up shock revelation',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.pose({ armR: -0.5, headPitch: -0.08, expression: 'shock' });
        cam.position.copy(lerpV(V3(0.1, 1.35, 1.7), V3(0.05, 1.42, 1.25), k));
        cam.lookAt(hero.group.position.x, 1.38, 0);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(hero.group.position.x, 1.38, 0)) });
        blit();
      },
    });
    cue(st, 'thud', { gain: 0.6 });
  }

  return { shots, cues };
}
