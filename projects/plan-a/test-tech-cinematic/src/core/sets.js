// Tech Cinematic 3D sets: Globe with network arcs, 3D Fiber-Optic Cutaway, and Server Rack.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const std = (c, r = 0.4, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });

export function techStage(E) {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  scene.environmentIntensity = 0.55;
  scene.background = new THREE.Color('#070D18');
  scene.fog = new THREE.Fog('#070D18', 6, 18);

  // 1. Globe group
  const globeGrp = new THREE.Group();
  const ocean = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 36), std('#0B3B75', 0.35, { metalness: 0.15 }));
  globeGrp.add(ocean);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.85 });
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.012, 8, 64), ringMat);
    arc.rotation.set(i * 0.55, i * 0.8, 0.3);
    globeGrp.add(arc);
  }
  globeGrp.position.y = 1.05;
  scene.add(globeGrp);

  // 2. Fiber-Optic Cutaway group
  const cableGrp = new THREE.Group();
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.0, 32), std('#1E293B', 0.45));
  jacket.rotation.z = Math.PI / 2; jacket.position.x = -0.35;
  const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 24), std('#94A3B8', 0.25, { metalness: 0.85 }));
  armor.rotation.z = Math.PI / 2; armor.position.x = -0.05;
  const coreMat = new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 0.9, roughness: 0.2 });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 24), coreMat);
  core.rotation.z = Math.PI / 2; core.position.x = 0.25;
  const pulseDot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), new THREE.MeshBasicMaterial({ color: '#F8FAFC' }));
  cableGrp.add(jacket, armor, core, pulseDot);
  cableGrp.position.y = 1.05;
  scene.add(cableGrp);

  // 3. Server Rack group
  const rackGrp = new THREE.Group();
  const rackBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 0.9), std('#0F172A', 0.4, { metalness: 0.6 }));
  rackBody.position.y = 1.05;
  rackGrp.add(rackBody);
  for (let i = 0; i < 8; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.04, 0.02),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#38BDF8' : '#10B981' })
    );
    led.position.set(0, 0.35 + i * 0.2, 0.46);
    rackGrp.add(led);
  }
  scene.add(rackGrp);

  lightRig(scene, { key: '#E0F2FE', keyI: 3.4, keyPos: [2.5, 4.2, 3.0], rimCol: '#38BDF8', rimI: 2.6, sky: '#1E293B', ground: '#070D18', hemiI: 0.8 });

  function update(t, { mode = 'globe' } = {}) {
    globeGrp.visible = mode === 'globe';
    cableGrp.visible = mode === 'cable';
    rackGrp.visible = mode === 'rack';
    globeGrp.rotation.y = t * 0.35;
    pulseDot.position.x = -0.9 + ((t * 1.4) % 1) * 2.2;
  }

  return { scene, update };
}
