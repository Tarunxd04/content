// Plan B4 Emotional Voxel example shots.
import * as THREE from 'three';
import { eio } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { VoxelChar, storyStage } from './core/sets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const { scene } = storyStage(E, 'emotional-voxel');
  const hero = new VoxelChar({ hair: '#451A03', shirt: '#334155', pants: '#1E3A8A', expression: 'sad' });
  scene.add(hero.group);
  const cam = camera(34);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.32, bloomThreshold: 0.78, aperture: 0.0022, maxblur: 0.006, vignette: 0.3, grain: 0.015, warm: 0.05 };

  add({
    id: 'S01', at: 0, note: 'Sitting quietly in golden light',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      hero.pose({ sit: true, headPitch: 0.15, expression: 'sad' });
      cam.position.copy(lerpV(V3(0.9, 1.35, 2.3), V3(0.3, 1.15, 1.8), k));
      cam.lookAt(0, 0.95, 0);
      E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.95, 0)) });
      blit();
    },
  });

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Walking forward steadily',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.group.position.set(0, 0, -0.4 + k * 0.6);
        hero.pose({ walk: t * 3.8, expression: 'neutral' });
        cam.position.copy(lerpV(V3(-0.6, 1.3, 2.1), V3(0.2, 1.35, 1.75), k));
        cam.lookAt(0, 1.15, hero.group.position.z);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.15, hero.group.position.z)) });
        blit();
      },
    });
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Warm hopeful smile close-up',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.group.position.set(0, 0, 0.2);
        hero.pose({ walk: 0, headPitch: -0.05, expression: 'happy' });
        cam.position.copy(lerpV(V3(0.15, 1.35, 1.65), V3(0, 1.38, 1.35), k));
        cam.lookAt(0, 1.32, 0.2);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.32, 0.2)) });
        blit();
      },
    });
  }

  return { shots, cues };
}
