import * as THREE from 'three';
import { BLOCK_LEN, BLOCK_W, CAM_Y, CRANK_Y, CYL_X, HEAD_TOP } from '../dims';
import { cyl, extrude, group, lathe, rbox, roundedRect, textTexture, tube, V } from '../geo';
import type { EngineMaterials } from '../materials';
import type { FastenerSpec } from '../fasteners';

/** Bosch six-plunger injection pump on the -Z side of the block, with steel lines to the injectors. */
export function buildInjection(m: EngineMaterials, portY: number): { group: THREE.Group; bolts: FastenerSpec[] } {
  const px = 4, py = -12.5, pz = -(BLOCK_W / 2 + 4.2);
  const parts: THREE.Object3D[] = [];
  parts.push(rbox(22, 6, 5.6, 0.8, m.castAlu, px, py, pz));
  parts.push(rbox(20, 1.2, 6.2, 0.4, m.castAlu, px, py + 3.4, pz));
  parts.push(rbox(6.5, 7.5, 6.4, 1.2, m.castAlu, px + 13.5, py + 0.4, pz)); // governor housing
  parts.push(cyl(2.8, 4, m.castAlu, 'x', px + 18.5, py + 0.4, pz, 32)); // drive housing
  parts.push(cyl(1.3, 3, m.machined, 'x', px + 21.5, py + 0.4, pz, 24));
  parts.push(rbox(3.2, 3.6, 2.2, 0.6, m.castAlu, px - 9, py - 1, pz - 2.6)); // fuel feed
  const outlets: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) {
    const x = px - 8.5 + i * 3.1;
    const v = lathe([[0, 0], [0.95, 0], [0.95, 1.4], [0.7, 1.6], [0.7, 2.4], [0.45, 2.6], [0, 2.6]], m.brass, 'y', 24);
    v.position.set(x, py + 4, pz);
    parts.push(v);
    outlets.push(V(x, py + 6.6, pz));
  }
  // injectors threaded into the cylinder walls just below the head, intake side
  CYL_X.forEach((x, i) => {
    const iz = -(BLOCK_W / 2 + 0.3);
    const inj = lathe([[0, 0], [0.7, 0], [0.7, 1.6], [0.95, 1.6], [0.95, 2.4], [0.55, 2.6], [0.55, 3.4], [0, 3.4]], m.machined, 'z', 20);
    inj.rotation.y = Math.PI; // point outwards (-Z)
    inj.position.set(x + 2.6, -2.6, iz);
    parts.push(inj);
    const start = outlets[5 - i];
    const end = V(x + 2.6, -2.6, iz - 3.4);
    parts.push(tube([start, V(start.x, start.y + 2 + i * 0.35, start.z + 0.4), V((start.x + end.x) / 2, -4.5 - i * 0.25, end.z - 1.2 - i * 0.12), end], 0.22, m.machined, false, 40, 8));
  });
  const bolts = [-7, 0, 7].flatMap((dx) => [{ pos: V(px + dx, py - 3.1, pz + 2.6), dir: V(0, -1, 0) }]);
  void portY;
  return { group: group('injection-pump', ...parts), bolts };
}

/** Polished valve cover with longitudinal fins and cast lettering; acorn nuts on top. */
export function buildValveCover(m: EngineMaterials): { group: THREE.Group; nuts: FastenerSpec[] } {
  const L = BLOCK_LEN - 2.4, W = BLOCK_W - 2.2;
  const shell = extrude(roundedRect(L - 3, W - 3, 4), 5.2, m.polished, 'xz', 1.5, 36);
  // 'xz' extrusion goes downward; place so it sits on the rail
  shell.position.y = HEAD_TOP + 0.7 + 2.6;
  const flange = extrude(roundedRect(L, W, 2.2), 0.6, m.polished, 'xz', 0.15, 24);
  flange.position.y = HEAD_TOP + 1.0;
  const top = HEAD_TOP + 0.7 + 5.2;
  const fins = [-5, 0, 5].map((z) => rbox(L - 14, 0.7, 0.9, 0.3, m.polished, -2, top + 0.2, z));
  const tex = textTexture('MERCEDES-BENZ', 1024, 160, '600 110px Georgia, serif', '#ffffff', '#000000');
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.75), new THREE.MeshStandardMaterial({ color: 0xd8dadc, metalness: 1, roughness: 0.18, bumpMap: tex, bumpScale: 4 }));
  plate.rotation.x = -Math.PI / 2;
  plate.position.set(4, top + 0.02, -2.5);
  const filler = lathe([[0, 0], [2.3, 0], [2.3, 0.9], [2.0, 1.2], [1.2, 1.4], [0, 1.4]], m.polished, 'y', 40);
  filler.position.set(-21, top - 0.1, 3.5);
  const nuts = [-20, 0, 20].flatMap((x) => [{ pos: V(x, top - 0.6, 7.2), dir: V(0, 1, 0) }, { pos: V(x, top - 0.6, -7.2), dir: V(0, 1, 0) }]);
  return { group: group('valve-cover', shell, flange, ...fins, plate, filler), nuts };
}

/** Shallow dry-sump pan: oil lives in a separate tank, so the pan only collects and scavenges. */
export function buildOilPan(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[] } {
  const L = BLOCK_LEN - 0.6, W = BLOCK_W + 3.6;
  const yTop = CRANK_Y - 5.6;
  const flange = extrude(roundedRect(L, W, 1.4), 0.5, m.castAlu, 'xz', 0.12, 20);
  flange.position.y = yTop - 0.25;
  const pan = extrude(roundedRect(L - 2, W - 2.4, 2.2), 4.2, m.castAlu, 'xz', 1.2, 24);
  pan.position.y = yTop - 2.6;
  const ribs = [-14, -4, 6, 16].map((x) => rbox(0.8, 3.2, W - 3, 0.3, m.castAlu, x, yTop - 2.4, 0));
  const scavenge = tube([V(-24, yTop - 3.5, W / 2 - 1), V(-27, yTop - 3.5, W / 2 + 2.5), V(-30, yTop + 2, W / 2 + 4)], 0.8, m.rubber, false, 24, 10);
  const drain = cyl(0.9, 0.8, m.zinc, 'y', 12, yTop - 5.2, 0, 6);
  const bolts: FastenerSpec[] = [];
  for (let i = 0; i < 9; i++) {
    const x = -L / 2 + 3 + i * ((L - 6) / 8);
    bolts.push({ pos: V(x, yTop - 0.5, W / 2 - 0.7), dir: V(0, -1, 0) }, { pos: V(x, yTop - 0.5, -W / 2 + 0.7), dir: V(0, -1, 0) });
  }
  return { group: group('oil-pan', flange, pan, ...ribs, scavenge, drain), bolts };
}

/** Spark plugs with bakelite boots, ignition leads and the distributor at the front of the head. */
export function buildIgnition(m: EngineMaterials): THREE.Group {
  const parts: THREE.Object3D[] = [];
  const dist = V(BLOCK_LEN / 2 + 2.6, CAM_Y + 4.8, BLOCK_W / 2 - 4);
  parts.push(cyl(2.4, 5, m.castAlu, 'y', dist.x, dist.y - 3, dist.z, 32));
  const cap = lathe([[0, 0], [2.9, 0], [2.9, 1.6], [2.4, 3], [0, 3.4]], m.bakelite, 'y', 32);
  cap.position.set(dist.x, dist.y - 0.6, dist.z);
  parts.push(cap);
  CYL_X.forEach((x, i) => {
    const px = x, py = HEAD_TOP - 1.6, pz = BLOCK_W / 2 + 1.1;
    const boot = lathe([[0, 0], [0.85, 0], [0.85, 2.4], [0.55, 3.2], [0.55, 3.8], [0, 3.8]], m.bakelite, 'z', 20);
    boot.position.set(px, py, pz);
    parts.push(boot);
    const a = (i / 6) * Math.PI * 2;
    const tower = V(dist.x + Math.cos(a) * 1.6, dist.y + 2.6, dist.z + Math.sin(a) * 1.6);
    const loomY = HEAD_TOP + 1.8;
    parts.push(tube([V(px, py, pz + 3.7), V(px, py + 1.2, pz + 4.6), V(px + 1.5, loomY, BLOCK_W / 2 + 2.6), V(BLOCK_LEN / 2 - 2, loomY + 0.3 + i * 0.15, BLOCK_W / 2 + 2.4 - i * 0.12), tower], 0.3, m.wire, false, 64, 8));
  });
  return group('ignition', ...parts);
}

export { rbox };
