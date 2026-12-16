import * as THREE from 'three';
import { BLOCK_W, CYL_X, HEAD_TOP } from '../dims';
import { cyl, group, rbox, tube, V } from '../geo';
import type { EngineMaterials } from '../materials';
import type { FastenerSpec } from '../fasteners';

/** Cast-iron 6-into-2 exhaust manifold on the +Z side. */
export function buildExhaust(m: EngineMaterials, portY: number): { group: THREE.Group; nuts: FastenerSpec[] } {
  const z0 = BLOCK_W / 2 + 1.2;
  const parts: THREE.Object3D[] = [];
  const nuts: FastenerSpec[] = [];
  const collectors = [CYL_X[1], CYL_X[4]];
  CYL_X.forEach((x, i) => {
    parts.push(rbox(4.4, 4.2, 0.9, 0.35, m.exhaust, x, portY, z0 + 0.45));
    const cx = collectors[i < 3 ? 0 : 1];
    const path = [V(x, portY, z0 + 0.6), V(x, portY - 0.3, z0 + 3.2), V(x + (cx - x) * 0.45, portY - 5.5, z0 + 5.4), V(cx + (x - cx) * 0.12, portY - 11, z0 + 5.8), V(cx, portY - 14.5, z0 + 5.8)];
    parts.push(tube(path, 1.35, m.exhaust, false, 48, 18));
    [-1.7, 1.7].forEach((dx) => nuts.push({ pos: V(x + dx, portY + 1.5 * (dx > 0 ? 1 : -1), z0 + 0.9), dir: V(0, 0, 1) }));
  });
  collectors.forEach((cx) => {
    parts.push(cyl(2.5, 5, m.exhaust, 'y', cx, portY - 15.5, z0 + 5.8, 28));
    parts.push(rbox(6.4, 0.9, 6.4, 0.3, m.exhaust, cx, portY - 18.3, z0 + 5.8));
    // downpipes leave rearwards
    parts.push(tube([V(cx, portY - 18.6, z0 + 5.8), V(cx, portY - 23, z0 + 6.2), V(cx - 6, portY - 27.5, z0 + 6.4), V(-44, portY - 29 - (cx > 0 ? 2.6 : 0), z0 + 6.6 + (cx > 0 ? 3.2 : 0))], 2.0, m.exhaust, false, 64, 18));
  });
  return { group: group('exhaust', ...parts), nuts };
}

/** Intake: six long tuned runners rising from the -Z ports into a plenum with the throttle body at the front. */
export function buildIntake(m: EngineMaterials, portY: number): { group: THREE.Group; nuts: FastenerSpec[] } {
  const z0 = -(BLOCK_W / 2 + 1.5);
  const plenumY = HEAD_TOP + 5.5, plenumZ = z0 - 9.5;
  const parts: THREE.Object3D[] = [];
  const nuts: FastenerSpec[] = [];
  CYL_X.forEach((x) => {
    parts.push(rbox(4.2, 4.2, 0.8, 0.35, m.castAlu, x, portY + 0.4, z0 + 0.1));
    parts.push(tube([V(x, portY + 0.4, z0), V(x, portY + 0.6, z0 - 3.5), V(x, portY + 3.8, z0 - 6.6), V(x, plenumY - 1.5, plenumZ + 2.4), V(x, plenumY, plenumZ)], 1.4, m.castAlu, false, 48, 18));
    [-1.6, 1.6].forEach((dx) => nuts.push({ pos: V(x + dx, portY + 0.4 + (dx > 0 ? 1.5 : -1.5), z0 - 0.3), dir: V(0, 0, -1) }));
  });
  const plenum = cyl(3.0, 56, m.castAlu, 'x', -1, plenumY, plenumZ, 40);
  const capF = new THREE.Mesh(new THREE.SphereGeometry(3.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m.castAlu);
  capF.rotation.z = -Math.PI / 2; capF.position.set(27, plenumY, plenumZ);
  const capR = capF.clone(); capR.rotation.z = Math.PI / 2; capR.position.set(-29, plenumY, plenumZ);
  const ribsP = [-18, -6, 6, 18].map((x) => cyl(3.25, 0.7, m.castAlu, 'x', x + 4.9, plenumY, plenumZ, 40));
  const throttle = cyl(2.5, 4.2, m.castAlu, 'x', 30.4, plenumY, plenumZ, 32);
  const horn = cyl(3.4, 1.6, m.polished, 'x', 33.2, plenumY, plenumZ, 40, 2.5);
  const linkage = cyl(0.25, 18, m.machined, 'x', 22, plenumY + 4.2, plenumZ + 1.2, 10);
  const lever = rbox(0.4, 2.8, 0.8, 0.15, m.machined, 30.2, plenumY + 2.6, plenumZ + 1.2);
  return { group: group('intake', ...parts, plenum, capF, capR, ...ribsP, throttle, horn, linkage, lever), nuts };
}
