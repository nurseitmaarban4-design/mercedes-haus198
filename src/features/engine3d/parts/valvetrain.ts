import * as THREE from 'three';
import { BLOCK_LEN, CAM_Y, CYL_X, HEAD_TOP, MAIN_X } from '../dims';
import { cyl, extrude, gearShape, group, rbox } from '../geo';
import type { EngineMaterials } from '../materials';

function lobeShape(): THREE.Shape {
  // base circle + nose: an egg-shaped cam lobe
  const s = new THREE.Shape();
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const lift = Math.max(0, Math.cos(a)) ** 3 * 0.9;
    const r = 1.55 + lift;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return s;
}

function spring(m: EngineMaterials, h: number): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const turns = 6.5, r = 0.85, n = 160;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, t * h, Math.sin(a) * r));
  }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.13, 6), m.blackOxide);
}

/** Single overhead camshaft (rotates about X); place the group at y = CAM_Y. */
export function buildCamshaft(m: EngineMaterials): THREE.Group {
  const shaft = new THREE.Group();
  shaft.add(cyl(1.0, BLOCK_LEN - 1, m.machined, 'x', 0, 0, 0, 24));
  MAIN_X.forEach((x) => shaft.add(cyl(1.6, 1.8, m.polished, 'x', x * 0.98, 0, 0, 32)));
  CYL_X.forEach((x, i) => {
    [-2.2, 2.2].forEach((dx, k) => {
      const lobe = extrude(lobeShape(), 1.2, m.polished, 'yz', 0.06, 8);
      lobe.position.x = x + dx;
      lobe.rotation.x = i * 2.09 + k * 1.6;
      shaft.add(lobe);
    });
  });
  const g = group('camshaft', shaft);
  g.userData.spin = shaft;
  return g;
}

/** Rocker shafts, twelve rockers, valve springs and retainers sitting on the head. */
export function buildValvetrain(m: EngineMaterials): THREE.Group {
  const parts: THREE.Object3D[] = [];
  const shaftY = CAM_Y + 1.2;
  [-3.4, 3.4].forEach((z) => parts.push(cyl(0.55, BLOCK_LEN - 4, m.machined, 'x', 0, shaftY, z, 20)));
  CYL_X.forEach((x) => {
    [-2.2, 2.2].forEach((dx) => {
      const side = dx < 0 ? -1 : 1;
      const vz = side * 5.6;
      // spring + retainer
      const sp = spring(m, CAM_Y - HEAD_TOP - 0.6);
      sp.position.set(x + dx, HEAD_TOP + 0.3, vz);
      parts.push(sp);
      parts.push(cyl(1.0, 0.35, m.machined, 'y', x + dx, CAM_Y - 0.2, vz, 24));
      parts.push(cyl(0.3, 0.8, m.polished, 'y', x + dx, CAM_Y + 0.25, vz, 12));
      // rocker arm: from the shaft over the lobe to the valve tip
      const arm = new THREE.Shape();
      arm.moveTo(-0.8, -0.6); arm.lineTo(2.9, -0.3); arm.quadraticCurveTo(3.4, 0.1, 2.9, 0.5);
      arm.lineTo(-0.6, 0.9); arm.quadraticCurveTo(-1.4, 0.2, -0.8, -0.6);
      const rocker = extrude(arm, 0.9, m.castIron, 'yz', 0.15, 8);
      rocker.position.set(x + dx, shaftY, side * 3.4);
      rocker.scale.z = side; // mirror for the exhaust/intake rows
      parts.push(rocker);
    });
  });
  return group('valvetrain', ...parts);
}

/** Duplex timing chain over the crank and cam sprockets with a curved tensioner rail. */
export function buildTiming(m: EngineMaterials, crankY: number): { group: THREE.Group; camSprocket: THREE.Object3D } {
  const x = BLOCK_LEN / 2 + 1.6;
  const rc = 3.3, rk = 6.5;
  const sprocket = extrude(gearShape(rk - 0.3, rk + 0.2, 36, 0), 1.2, m.machined, 'yz', 0.05, 4);
  const hub = cyl(2.2, 1.6, m.castIron, 'x', 0.2, 0, 0, 24);
  const lightening = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    return cyl(1.0, 1.4, m.blackOxide, 'x', 0.05, Math.cos(a) * 4, Math.sin(a) * 4, 20);
  });
  const camSprocket = group('cam-sprocket', sprocket, hub, ...lightening);
  camSprocket.position.set(x, CAM_Y, 0);

  // chain path: two tangent runs around the sprockets
  const top = new THREE.Vector2(CAM_Y, 0), bot = new THREE.Vector2(crankY, 0);
  const pts: THREE.Vector3[] = [];
  const N = 120;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    let y: number, z: number;
    if (t < 0.25) { const a = Math.PI * (t / 0.25); y = top.x + Math.sin(a) * (rk + 0.4); z = Math.cos(a) * (rk + 0.4); }
    else if (t < 0.5) { const u = (t - 0.25) / 0.25; y = top.x + (bot.x - top.x) * u; z = -(rk + 0.4) + (rk - rc) * u; }
    else if (t < 0.75) { const a = Math.PI * ((t - 0.5) / 0.25) + Math.PI; y = bot.x + Math.sin(a) * (rc + 0.4); z = Math.cos(a) * (rc + 0.4); }
    else { const u = (t - 0.75) / 0.25; y = bot.x + (top.x - bot.x) * u; z = rc + 0.4 + (rk - rc) * u; }
    pts.push(new THREE.Vector3(x, y, z));
  }
  const link = new THREE.BoxGeometry(1.6, 0.55, 0.95);
  const chain = new THREE.InstancedMesh(link, m.blackOxide, N);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  pts.forEach((p, i) => {
    const nxt = pts[(i + 1) % N];
    const dir = nxt.clone().sub(p).normalize();
    q.setFromUnitVectors(up, dir);
    mtx.compose(p, q, new THREE.Vector3(1, 1, 1));
    chain.setMatrixAt(i, mtx);
  });
  chain.castShadow = true;
  const rail = rbox(0.8, (CAM_Y - crankY) * 0.6, 1.2, 0.35, m.castIron, x - 0.2, (CAM_Y + crankY) / 2, rk + 1.4);
  return { group: group('timing-chain', camSprocket, chain, rail), camSprocket };
}
