// PC Lab 3D sets: studio tech bench with 3D CPU, GPU (spinning fans + copper heatpipes), RAM, and Laptop rig.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const std = (color, rough = 0.45, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

function gridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#0F1521'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#1E293B'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  t.anisotropy = 8;
  return t;
}

export function benchStage(E) {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  scene.environmentIntensity = 0.55;
  scene.background = new THREE.Color('#0B101B');
  scene.fog = new THREE.Fog('#0B101B', 5, 16);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    std('#ffffff', 0.4, { map: gridTex(), metalness: 0.25 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const thermalMat = new THREE.MeshStandardMaterial({
    color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 0.8, roughness: 0.3,
  });

  // 1. CPU Package
  const cpu = new THREE.Group();
  const pcb = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.9), std('#0F3D2E', 0.5)));
  pcb.position.y = 0.02; cpu.add(pcb);
  const ihs = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.66), std('#CBD5E1', 0.25, { metalness: 0.85 })));
  ihs.position.y = 0.075; cpu.add(ihs);
  const dieGlow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.32), thermalMat);
  dieGlow.position.y = 0.112; cpu.add(dieGlow);
  scene.add(cpu);

  // 2. GPU Card (shroud, 2 spinning fans, copper heatpipes)
  const gpu = new THREE.Group();
  const gpuBody = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 0.65), std('#1E293B', 0.35, { metalness: 0.6 })));
  gpuBody.position.y = 0.22; gpu.add(gpuBody);
  const pipeMat = std('#D97736', 0.25, { metalness: 0.9 });
  for (const z of [-0.22, 0.22]) {
    const pipe = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.75, 16), pipeMat));
    pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 0.24, z); gpu.add(pipe);
  }
  const fans = [];
  for (const x of [-0.44, 0.44]) {
    const fg = new THREE.Group(); fg.position.set(x, 0.345, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), std('#94A3B8', 0.3, { metalness: 0.8 }));
    fg.add(hub);
    for (let b = 0; b < 7; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.055), std('#334155', 0.4));
      const a = (b / 7) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14);
      bl.rotation.y = -a + 0.35;
      fg.add(bl);
    }
    gpu.add(fg); fans.push(fg);
  }
  const rgbStrip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.025, 0.025), thermalMat);
  rgbStrip.position.set(0, 0.34, 0.32); gpu.add(rgbStrip);
  scene.add(gpu);

  // 3. Laptop Rig
  const laptop = new THREE.Group();
  const base = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.07, 1.05), std('#334155', 0.35, { metalness: 0.7 })));
  base.position.y = 0.035; laptop.add(base);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.01, 0.56), std('#0F172A', 0.7));
  kb.position.set(0, 0.072, -0.08); laptop.add(kb);
  const hotZone = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.24), thermalMat);
  hotZone.rotation.x = -Math.PI / 2; hotZone.position.set(0, 0.076, -0.32); laptop.add(hotZone);
  const lid = new THREE.Group(); lid.position.set(0, 0.07, -0.52); lid.rotation.x = -0.35;
  const lidPanel = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.04), std('#334155', 0.35, { metalness: 0.7 })));
  lidPanel.position.set(0, 0.5, 0); lid.add(lidPanel);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 0.86),
    new THREE.MeshBasicMaterial({ color: '#0F172A' })
  );
  screen.position.set(0, 0.5, 0.022); lid.add(screen);
  laptop.add(lid);
  scene.add(laptop);

  const L = lightRig(scene, {
    key: '#E2E8F0', keyI: 3.6, keyPos: [2.2, 4.0, 2.8],
    rimCol: '#38BDF8', rimI: 2.8, sky: '#1E293B', ground: '#0B101B', hemiI: 0.85, shadowBox: 3,
  });

  const cool = new THREE.Color('#38BDF8');
  const warm = new THREE.Color('#F59E0B');
  const hot = new THREE.Color('#EF4444');

  function update(t, { mode = 'laptop', heat = 0.2, fanRpm = 0.6 } = {}) {
    cpu.visible = mode === 'cpu';
    gpu.visible = mode === 'gpu';
    laptop.visible = mode === 'laptop';

    const col = heat < 0.5
      ? cool.clone().lerp(warm, heat * 2)
      : warm.clone().lerp(hot, (heat - 0.5) * 2);
    thermalMat.color.copy(col);
    thermalMat.emissive.copy(col);
    thermalMat.emissiveIntensity = 0.35 + heat * 0.75;

    fans.forEach((f) => { f.rotation.y = t * (3 + fanRpm * 18); });
  }

  return { scene, lights: L, cpu, gpu, laptop, update };
}
