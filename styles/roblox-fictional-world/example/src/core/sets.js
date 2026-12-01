// Shared Plan B Voxel/Block Character & Cinematic Environment Engine.
// Supports consistent character rigs, expressive 2D-canvas faces, walking/sitting/talking poses,
// and 4 distinct cinematic profiles: dark-mystery, karma-twist, fictional-world, emotional-voxel.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const std = (c, r = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });

function makeFaceTex(expr = 'neutral', skin = '#F3C6A5', visor = false) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256);

  if (visor) {
    g.fillStyle = '#1E293B'; g.fillRect(28, 86, 200, 44);
    g.fillStyle = '#EF4444'; g.beginPath(); g.arc(128, 60, 16, 0, Math.PI * 2); g.fill();
  } else {
    // Eyes
    g.fillStyle = '#111827';
    const eyeY = 104;
    if (expr === 'happy') {
      g.lineWidth = 10; g.strokeStyle = '#111827'; g.lineCap = 'round';
      for (const ex of [82, 174]) { g.beginPath(); g.arc(ex, eyeY + 6, 16, Math.PI, 0); g.stroke(); }
    } else if (expr === 'sad') {
      for (const ex of [82, 174]) { g.beginPath(); g.arc(ex, eyeY, 13, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#38BDF8'; g.fillRect(74, eyeY + 18, 12, 26); g.fillRect(170, eyeY + 18, 12, 26);
    } else {
      const r = expr === 'shock' ? 18 : 13;
      for (const ex of [82, 174]) { g.beginPath(); g.arc(ex, eyeY, r, 0, Math.PI * 2); g.fill(); }
    }
    // Brows
    g.strokeStyle = '#111827'; g.lineWidth = 9; g.lineCap = 'round';
    if (expr === 'angry') {
      g.beginPath(); g.moveTo(60, 74); g.lineTo(104, 90); g.moveTo(196, 74); g.lineTo(152, 90); g.stroke();
    } else if (expr === 'worried' || expr === 'sad') {
      g.beginPath(); g.moveTo(60, 90); g.lineTo(104, 76); g.moveTo(196, 90); g.lineTo(152, 76); g.stroke();
    }
    // Mouth
    g.beginPath();
    if (expr === 'shock') { g.ellipse(128, 178, 22, 28, 0, 0, Math.PI * 2); g.fillStyle = '#111827'; g.fill(); }
    else if (expr === 'happy' || expr === 'smug') { g.arc(128, 164, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    else if (expr === 'sad' || expr === 'worried') { g.arc(128, 196, 26, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else { g.moveTo(96, 176); g.lineTo(160, 176); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class VoxelChar {
  constructor({ skin = '#F3C6A5', hair = '#D97706', shirt = '#60A5FA', pants = '#1E293B', visor = false, expression = 'neutral' } = {}) {
    this.skin = skin; this.visor = visor; this._expr = expression;
    this.group = new THREE.Group();
    this.hips = new THREE.Group(); this.hips.position.y = 0.72; this.group.add(this.hips);

    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.28), std(shirt, 0.7));
    this.torso.position.y = 0.33; this.torso.castShadow = true; this.hips.add(this.torso);

    this.headGrp = new THREE.Group(); this.headGrp.position.y = 0.72; this.hips.add(this.headGrp);
    this.faceMat = new THREE.MeshStandardMaterial({ map: makeFaceTex(expression, skin, visor), roughness: 0.5 });
    const skinMat = std(skin, 0.55);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), [skinMat, skinMat, skinMat, skinMat, this.faceMat, skinMat]);
    head.position.y = 0.23; head.castShadow = true; this.headGrp.add(head);

    if (!visor) {
      const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), std(hair, 0.75));
      hairTop.position.y = 0.48; this.headGrp.add(hairTop);
    }

    const mkLimb = (w, h, d, col, x, y) => {
      const piv = new THREE.Group(); piv.position.set(x, y, 0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(col, 0.7));
      m.position.y = -h / 2; m.castShadow = true; piv.add(m);
      this.hips.add(piv); return piv;
    };
    this.armL = mkLimb(0.2, 0.62, 0.22, shirt, -0.39, 0.62);
    this.armR = mkLimb(0.2, 0.62, 0.22, shirt, 0.39, 0.62);
    this.legL = mkLimb(0.24, 0.72, 0.26, pants, -0.14, 0);
    this.legR = mkLimb(0.24, 0.72, 0.26, pants, 0.14, 0);
  }

  setExpression(expr) {
    if (expr !== this._expr) {
      this._expr = expr;
      this.faceMat.map = makeFaceTex(expr, this.skin, this.visor);
      this.faceMat.needsUpdate = true;
    }
  }

  pose({ walk = 0, sit = false, armL = 0, armR = 0, headYaw = 0, headPitch = 0, lean = 0, expression } = {}) {
    if (expression) this.setExpression(expression);
    this.hips.position.y = sit ? 0.42 : 0.72 + Math.abs(Math.sin(walk)) * 0.04;
    this.hips.rotation.x = lean;
    this.headGrp.rotation.set(headPitch, headYaw, 0);
    const sw = Math.sin(walk) * 0.55;
    this.legL.rotation.x = sit ? -1.45 : sw;
    this.legR.rotation.x = sit ? -1.45 : -sw;
    this.armL.rotation.x = armL || (sit ? -0.3 : -sw * 0.7);
    this.armR.rotation.x = armR || (sit ? -0.3 : sw * 0.7);
  }
}

export function storyStage(E, profile = 'dark-mystery') {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  const cfgs = {
    'dark-mystery':    { bg: '#0B0F17', floor: '#1E293B', key: '#CBD5E1', keyI: 2.0, rim: '#EF4444', rimI: 3.2, fog: [4, 15] },
    'karma-twist':     { bg: '#1E242B', floor: '#CBD5E1', key: '#FFF7ED', keyI: 3.2, rim: '#38BDF8', rimI: 1.8, fog: [6, 18] },
    'fictional-world': { bg: '#38BDF8', floor: '#475569', key: '#FFFBEB', keyI: 3.8, rim: '#FBBF24', rimI: 1.6, fog: [10, 28] },
    'emotional-voxel': { bg: '#1E293B', floor: '#334155', key: '#FDE68A', keyI: 3.0, rim: '#F59E0B', rimI: 2.2, fog: [6, 20] },
  };
  const cfg = cfgs[profile] || cfgs['dark-mystery'];
  scene.background = new THREE.Color(cfg.bg);
  scene.fog = new THREE.Fog(cfg.bg, ...cfg.fog);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), std(cfg.floor, 0.75));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  if (profile === 'fictional-world') {
    for (const [x, z, h, c] of [[-2.4, -4, 5.5, '#E2E8F0'], [2.2, -5, 7.0, '#CBD5E1'], [0, -6.5, 8.5, '#94A3B8']]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 1.4), std(c, 0.6));
      b.position.set(x, h / 2, z); b.castShadow = true; scene.add(b);
    }
  } else {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 5, 0.3), std(profile === 'karma-twist' ? '#E2E8F0' : '#111827', 0.85));
    wall.position.set(0, 2.5, -2.5); wall.receiveShadow = true; scene.add(wall);
  }

  lightRig(scene, { key: cfg.key, keyI: cfg.keyI, keyPos: [2.2, 4.2, 3.0], rimCol: cfg.rim, rimI: cfg.rimI, sky: cfg.bg, ground: cfg.floor, hemiI: 0.75 });
  return { scene };
}
