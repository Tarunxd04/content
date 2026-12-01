// Gaming Intel 3D sets: neon esports arena with reflective grid floor and animated 3D performance monoliths.
import * as THREE from 'three';
import { lightRig } from './engine.js';

function neonGridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#090C15'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#1E1B4B'; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  t.anisotropy = 8;
  return t;
}

export function arenaStage(E) {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  scene.environmentIntensity = 0.5;
  scene.background = new THREE.Color('#0A0D16');
  scene.fog = new THREE.Fog('#0A0D16', 5, 17);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, metalness: 0.4, map: neonGridTex() })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const accentMat = new THREE.MeshStandardMaterial({
    color: '#00F0FF', emissive: '#00F0FF', emissiveIntensity: 1.1, roughness: 0.2,
  });

  // 3D performance pillars / bars in the arena
  const pillars = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    const x = (i - 3) * 0.55;
    const z = -1.2 - Math.abs(i - 3) * 0.35;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.4, 0.32),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.3, metalness: 0.7 })
    );
    body.castShadow = true; body.receiveShadow = true;
    body.position.y = 0.7;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.34), accentMat);
    cap.position.y = 1.42;
    g.add(body, cap);
    g.position.set(x, 0, z);
    scene.add(g);
    pillars.push({ g, baseX: x, i });
  }

  // Central floating core crystal
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    new THREE.MeshStandardMaterial({ color: '#8B5CF6', emissive: '#8B5CF6', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.6 })
  );
  core.position.set(0, 1.05, 0);
  core.castShadow = true;
  scene.add(core);

  const L = lightRig(scene, {
    key: '#E0F2FE', keyI: 3.2, keyPos: [2.5, 4.5, 3],
    rimCol: '#8B5CF6', rimI: 3.0, sky: '#1E1B4B', ground: '#090C15', hemiI: 0.9, shadowBox: 4,
  });

  const cGood = new THREE.Color('#22C55E');
  const cBad = new THREE.Color('#F43F5E');
  const cCyan = new THREE.Color('#00F0FF');

  function update(t, { state = 'neutral', fpsNorm = 0.8 } = {}) {
    const col = state === 'bad' ? cBad : state === 'good' ? cGood : cCyan;
    accentMat.color.copy(col);
    accentMat.emissive.copy(col);

    core.rotation.y = t * 1.1;
    core.rotation.x = Math.sin(t * 0.7) * 0.25;
    core.position.y = 1.05 + Math.sin(t * 2.2) * 0.08;

    pillars.forEach((p, idx) => {
      const wave = 0.55 + 0.45 * Math.sin(t * 2.4 + idx * 0.7);
      p.g.scale.y = 0.4 + fpsNorm * 0.8 * wave;
    });
  }

  return { scene, lights: L, core, pillars, update };
}
