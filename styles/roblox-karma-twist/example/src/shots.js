// Plan B2 Karma Twist example shots.
import * as THREE from 'three';
import { eio, seg, eob } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { VoxelChar, storyStage } from './core/sets.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const { scene } = storyStage(E, 'karma-twist');
  const hero = new VoxelChar({ hair: '#1E293B', shirt: '#64748B', pants: '#0F172A', expression: 'happy' });
  const boss = new VoxelChar({ hair: '#94A3B8', shirt: '#1E293B', pants: '#0F172A', expression: 'smug' });
  hero.group.position.set(-0.55, 0, 0);
  boss.group.position.set(0.55, 0, -0.2);
  scene.add(hero.group, boss.group);

  const cam = camera(35);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.25, bloomThreshold: 0.82, aperture: 0.002, maxblur: 0.005, vignette: 0.28, grain: 0.015, warm: 0.02 };

  add({
    id: 'S01', at: 0, note: 'Boss smiling, promising promotion',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      boss.pose({ armL: -0.4, headYaw: -0.35, expression: 'smug' });
      hero.pose({ headYaw: 0.35, expression: 'happy' });
      cam.position.copy(lerpV(V3(0.4, 1.45, 2.5), V3(-0.1, 1.42, 2.0), k));
      cam.lookAt(0, 1.2, 0);
      E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.2, 0)) });
      blit();
    },
  });

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Accidental email notification',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.pose({ armR: -0.9, headPitch: 0.2, expression: 'worried' });
        cam.position.copy(lerpV(V3(-0.3, 1.45, 1.9), V3(-0.55, 1.38, 1.45), k));
        cam.lookAt(-0.55, 1.25, 0);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(-0.55, 1.25, 0)) });
        blit();
        pill('NEW EMAIL: HR_URGENT', 540, 340, eob(seg(lt, 0.2, 0.5)), '#EF4444');
      },
    });
    cue(st + 0.2, 'pop');
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Shock & betrayal close-up',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.pose({ headPitch: 0.05, expression: 'angry' });
        cam.position.copy(lerpV(V3(-0.55, 1.4, 1.5), V3(-0.55, 1.42, 1.15), k));
        cam.lookAt(-0.55, 1.35, 0);
        E.render(scene, cam, { ...LOOK, t, warm: -0.05, focus: cam.position.distanceTo(V3(-0.55, 1.35, 0)) });
        blit();
      },
    });
    cue(st, 'thud', { gain: 0.55 });
  }

  return { shots, cues };
}
