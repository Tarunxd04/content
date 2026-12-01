// Plan B3 Fictional World example shots.
import * as THREE from 'three';
import { eio } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { VoxelChar, storyStage } from './core/sets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const { scene } = storyStage(E, 'fictional-world');
  const hero = new VoxelChar({ hair: '#1E293B', shirt: '#3B82F6', pants: '#334155', expression: 'neutral' });
  scene.add(hero.group);
  const cam = camera(38);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.2, bloomThreshold: 0.85, aperture: 0.0015, maxblur: 0.004, vignette: 0.22, grain: 0.01, warm: 0.03 };

  add({
    id: 'S01', at: 0, note: 'Wide skyline establishing shot',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      hero.pose({ walk: t * 3, headPitch: -0.25, expression: 'neutral' });
      cam.position.copy(lerpV(V3(0, 1.5, 4.0), V3(0.6, 2.2, 3.2), k));
      cam.lookAt(0, 1.8, -2.0);
      E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.8, -2.0)) });
      blit();
    },
  });

  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Looking up at high towers',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        cam.position.copy(lerpV(V3(0.6, 2.2, 3.2), V3(-0.4, 3.5, 2.8), k));
        cam.lookAt(0, 4.0, -5.0);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 4.0, -5.0)) });
        blit();
      },
    });
  }

  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Hero below in tower shadow',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        hero.pose({ walk: 0, headPitch: -0.15, expression: 'worried' });
        cam.position.copy(lerpV(V3(-0.5, 1.5, 2.1), V3(0.2, 1.35, 1.55), k));
        cam.lookAt(0, 1.2, 0);
        E.render(scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.2, 0)) });
        blit();
      },
    });
  }

  return { shots, cues };
}
