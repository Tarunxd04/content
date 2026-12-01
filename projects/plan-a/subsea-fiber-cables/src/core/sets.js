// Plan A Subsea Fiber Cables 3D Sets: Globe+Satellite, Sandy Ocean Floor, Multi-Layer Cable Cutaway, Data Center Rack.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const std = (c, r = 0.4, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });

function sandTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#B8A88A'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) {
    g.fillStyle = y % 48 === 0 ? 'rgba(90,75,50,0.12)' : 'rgba(255,245,225,0.12)';
    g.fillRect(0, y, 512, 12);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

export function subseaStage(E) {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  scene.environmentIntensity = 0.55;
  scene.background = new THREE.Color('#071222');
  scene.fog = new THREE.Fog('#071222', 6, 19);

  // 1. Globe + Satellite + Subsea/Reroute Arcs
  const globeGrp = new THREE.Group();
  const ocean = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 36), std('#0C4A8A', 0.35, { metalness: 0.12 }));
  globeGrp.add(ocean);
  const arcMat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.9 });
  const arcs = [];
  for (let i = 0; i < 5; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.014, 8, 64), arcMat);
    a.rotation.set(i * 0.5, i * 0.85, 0.25);
    globeGrp.add(a); arcs.push(a);
  }
  const sat = new THREE.Group();
  sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.1), std('#E2E8F0', 0.3, { metalness: 0.8 })));
  sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.14), std('#1D4ED8', 0.2, { metalness: 0.5 })));
  globeGrp.add(sat);
  globeGrp.position.y = 1.05;
  scene.add(globeGrp);

  // 2. Ocean Floor + Subsea Cable + Break Hazard
  const seabedGrp = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), std('#ffffff', 0.85, { map: sandTex() }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  seabedGrp.add(floor);
  const longCableMat = std('#1E293B', 0.45);
  const longCable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 12, 20), longCableMat);
  longCable.rotation.x = Math.PI / 2; longCable.position.y = 0.06; longCable.castShadow = true;
  seabedGrp.add(longCable);
  const faultGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.03, 12, 32),
    new THREE.MeshBasicMaterial({ color: '#EF4444' })
  );
  faultGlow.rotation.x = Math.PI / 2; faultGlow.position.set(0, 0.09, 0.5);
  seabedGrp.add(faultGlow);
  scene.add(seabedGrp);

  // 3. Multi-Layer Cable Cutaway (Outer Jacket -> Steel Armor -> Copper Tube -> Glass Core + Laser Pulses)
  const cableGrp = new THREE.Group();
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 1.8, 32), std('#1E293B', 0.45));
  jacket.rotation.z = Math.PI / 2; jacket.position.x = -0.55;
  const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 2.0, 24), std('#94A3B8', 0.25, { metalness: 0.85 }));
  armor.rotation.z = Math.PI / 2; armor.position.x = -0.2;
  const copper = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 24), std('#D97736', 0.25, { metalness: 0.88 }));
  copper.rotation.z = Math.PI / 2; copper.position.x = 0.15;
  const coreMat = new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 0.65, roughness: 0.2 });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 24), coreMat);
  core.rotation.z = Math.PI / 2; core.position.x = 0.45;
  const pulses = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: '#F8FAFC' }));
    cableGrp.add(p); pulses.push(p);
  }
  cableGrp.add(jacket, armor, copper, core);
  cableGrp.position.y = 1.05;
  scene.add(cableGrp);

  // 4. Data Center Server Rack
  const rackGrp = new THREE.Group();
  const rackBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.9), std('#0F172A', 0.4, { metalness: 0.6 }));
  rackBody.position.y = 1.05;
  rackGrp.add(rackBody);
  for (let i = 0; i < 8; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.04, 0.02),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#10B981' : '#38BDF8' })
    );
    led.position.set(0, 0.35 + i * 0.2, 0.46);
    rackGrp.add(led);
  }
  scene.add(rackGrp);

  lightRig(scene, { key: '#E0F2FE', keyI: 3.4, keyPos: [2.5, 4.2, 3.0], rimCol: '#38BDF8', rimI: 2.5, sky: '#0F2942', ground: '#071222', hemiI: 0.85 });

  function update(t, { mode = 'globe', fault = false, reroute = false } = {}) {
    globeGrp.visible = mode === 'globe';
    seabedGrp.visible = mode === 'seabed';
    cableGrp.visible = mode === 'cable';
    rackGrp.visible = mode === 'rack';

    scene.background.set(mode === 'seabed' ? '#0C3654' : '#071222');
    scene.fog.color.copy(scene.background);

    globeGrp.rotation.y = t * 0.32;
    sat.position.set(Math.cos(t * 0.9) * 1.45, 0.35, Math.sin(t * 0.9) * 1.45);
    sat.lookAt(0, 0, 0);
    arcMat.color.set(reroute ? '#10B981' : '#38BDF8');

    faultGlow.visible = fault;
    faultGlow.scale.setScalar(1 + Math.sin(t * 6) * 0.12);

    pulses.forEach((p, idx) => {
      const u = (t * 1.2 + idx * 0.25) % 1;
      p.position.x = -0.85 + u * 2.55;
    });
  }

  return { scene, update };
}
