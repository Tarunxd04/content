// Plan A: How Undersea Fiber Cables Carry 99% of the Internet (8 synchronized 3D shots).
import * as THREE from 'three';
import { seg, eio, eob } from './core/lib.js';
import { L } from './core/timing.js';
import { camera } from './core/engine.js';
import { subseaStage } from './core/sets.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);

export function buildShots(E) {
  const S = subseaStage(E);
  const cam = camera(34);
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);
  const LOOK = { bloom: 0.3, bloomThreshold: 0.8, aperture: 0.0018, maxblur: 0.005, vignette: 0.28, grain: 0.012, warm: 0.0 };

  // S01: Satellites in space myth
  add({
    id: 'S01', at: 0, note: 'Globe + orbiting satellite',
    draw(lt, d, t, blit) {
      const k = eio(lt / d);
      S.update(t, { mode: 'globe' });
      cam.position.copy(lerpV(V3(0.1, 1.35, 3.7), V3(-0.35, 1.25, 3.15), k));
      cam.lookAt(0, 1.05, 0);
      E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.05, 0)) });
      blit();
      pill('SATELLITES: < 0.4% TRAFFIC', 540, 310, eob(seg(lt, 0.2, 0.5)), '#FBBF24');
    },
  });
  cue(0.25, 'pop', { gain: 0.4 });

  // S02: 99% along ocean floor
  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'Ocean floor subsea cable',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'seabed', fault: false });
        cam.position.copy(lerpV(V3(0.45, 0.55, 2.6), V3(-0.25, 0.42, 1.4), k));
        cam.lookAt(0, 0.06, -0.5);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.06, 0)) });
        blit();
        pill('99%+ SUBSEA CABLES', 540, 310, eob(seg(lt, 0.15, 0.45)), '#38BDF8');
      },
    });
    cue(st, 'whoosh', { gain: 0.4 });
  }

  // S03: Garden hose diameter (~1 inch)
  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: 'Deep-water cable diameter',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'cable' });
        cam.position.copy(lerpV(V3(-0.8, 1.25, 2.7), V3(-0.35, 1.18, 2.2), k));
        cam.lookAt(-0.2, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(-0.2, 1.05, 0)) });
        blit();
        pill('DEEP-SEA DIAMETER ≈ 1 IN', 540, 310, eob(seg(lt, 0.15, 0.45)), '#38BDF8');
      },
    });
    cue(st, 'whoosh', { gain: 0.35 });
  }

  // S04: Copper layer, steel armor, glass strands cutaway
  {
    const st = cut(3);
    add({
      id: 'S04', at: st, note: 'Multi-layer cutaway',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'cable' });
        cam.position.copy(lerpV(V3(-0.35, 1.18, 2.2), V3(0.55, 1.32, 1.85), k));
        cam.lookAt(0.15, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0.15, 1.05, 0)) });
        blit();
        pill('ARMOR · COPPER · GLASS CORE', 540, 310, eob(seg(lt, 0.15, 0.45)), '#D97736');
      },
    });
  }

  // S05–S06: Laser pulses racing down glass fibers
  {
    const st = cut(4);
    add({
      id: 'S05', at: st, note: 'Laser pulses inside glass core',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'cable' });
        cam.position.copy(lerpV(V3(0.55, 1.22, 1.75), V3(0.85, 1.12, 1.55), k));
        cam.lookAt(0.55, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, bloom: 0.42, focus: cam.position.distanceTo(V3(0.55, 1.05, 0)) });
        blit();
        pill('LASER PULSES · NEAR LIGHT SPEED', 540, 310, eob(seg(lt, 0.15, 0.45)), '#38BDF8');
      },
    });
    cue(st, 'sparkle', { dur: 0.9, gain: 0.4 });
  }

  // S07: ~200 breaks per year on seabed
  {
    const st = cut(6);
    add({
      id: 'S07', at: st, note: 'Seabed cable break hazard',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'seabed', fault: true });
        cam.position.copy(lerpV(V3(-0.35, 0.75, 2.0), V3(0.2, 0.65, 1.45), k));
        cam.lookAt(0, 0.08, 0.4);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 0.08, 0.4)) });
        blit();
        pill('≈ 200 BREAKS / YEAR', 540, 310, eob(seg(lt, 0.15, 0.45)), '#EF4444');
      },
    });
    cue(st, 'thud', { gain: 0.5 });
  }

  // S08: Automated switches reroute around the globe
  {
    const st = cut(7);
    add({
      id: 'S08', at: st, note: 'Automated global rerouting',
      draw(lt, d, t, blit) {
        const k = eio(lt / d);
        S.update(t, { mode: 'globe', reroute: true });
        cam.position.copy(lerpV(V3(-0.3, 1.2, 3.2), V3(0.35, 1.35, 3.5), k));
        cam.lookAt(0, 1.05, 0);
        E.render(S.scene, cam, { ...LOOK, t, focus: cam.position.distanceTo(V3(0, 1.05, 0)) });
        blit();
        pill('AUTO-REROUTED · ZERO DOWNTIME', 540, 310, eob(seg(lt, 0.15, 0.45)), '#10B981');
      },
    });
    cue(st, 'pop', { gain: 0.45 });
  }

  return { shots, cues };
}
