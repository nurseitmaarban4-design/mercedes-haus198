import * as THREE from 'three';
import { BLOCK_LEN, BLOCK_W, BORE, CAM_Y, CYL_X, HEAD_H, HEAD_TOP, MAIN_X } from '../dims';
import { circlePath, cyl, extrude, group, rbox, roundedRect, V } from '../geo';
import type { EngineMaterials } from '../materials';
import type { FastenerSpec } from '../fasteners';
import { headBoltPositions } from './block';

export function buildGasket(m: EngineMaterials): THREE.Group {
  const s = roundedRect(BLOCK_LEN - 0.4, BLOCK_W - 0.4, 1.1);
  CYL_X.forEach((x) => s.holes.push(circlePath(BORE / 2 + 0.1, x, 0)));
  headBoltPositions().forEach(([x, z]) => s.holes.push(circlePath(0.6, x, z)));
  // coolant passages
  CYL_X.forEach((x) => [-1, 1].forEach((k) => s.holes.push(circlePath(0.45, x + 3.2, k * 7.2))));
  const plate = extrude(s, 0.3, m.gasket, 'xz', 0.04, 32);
  plate.position.y = 0.15;
  const rings = CYL_X.map((x) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(BORE / 2 + 0.25, 0.14, 8, 48), m.copper);
    t.rotation.x = Math.PI / 2; t.position.set(x, 0.32, 0);
    return t;
  });
  return group('head-gasket', plate, ...rings);
}

/** Cylinder head with ports both sides, cam towers, valve-cover rail and spark-plug bosses. */
export function buildHead(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[]; portY: number } {
  const y0 = 0.3, cy = y0 + HEAD_H / 2;
  const body = rbox(BLOCK_LEN - 0.4, HEAD_H, BLOCK_W, 0.7, m.castAlu, 0, cy, 0);
  const parts: THREE.Object3D[] = [body];
  const portY = y0 + 4.2;
  CYL_X.forEach((x) => {
    // exhaust ports (+Z): square-ish flanged openings
    parts.push(rbox(3.8, 3.4, 1.4, 0.4, m.castAlu, x, portY, BLOCK_W / 2 + 0.5));
    const exPort = rbox(2.6, 2.2, 0.2, 0.5, m.blackOxide, x, portY, BLOCK_W / 2 + 1.15);
    parts.push(exPort);
    // intake ports (-Z): round bosses
    parts.push(cyl(1.9, 1.6, m.castAlu, 'z', x, portY + 0.4, -(BLOCK_W / 2 + 0.6), 32));
    parts.push(cyl(1.35, 0.2, m.blackOxide, 'z', x, portY + 0.4, -(BLOCK_W / 2 + 1.42), 28));
    // spark plug bosses on the exhaust-side face, above the ports
    parts.push(cyl(1.25, 1.2, m.castAlu, 'z', x, HEAD_TOP - 1.6, BLOCK_W / 2 + 0.5, 24));
  });
  // valve-cover rail
  const railOuter = roundedRect(BLOCK_LEN - 2, BLOCK_W - 1.6, 2);
  railOuter.holes.push(roundedRect(BLOCK_LEN - 4.4, BLOCK_W - 4.2, 1.2) as unknown as THREE.Path);
  const rail = extrude(railOuter, 0.7, m.castAlu, 'xz', 0.12, 16);
  rail.position.y = HEAD_TOP + 0.35;
  parts.push(rail);
  // cam towers
  MAIN_X.forEach((x) => {
    parts.push(rbox(2.2, CAM_Y - HEAD_TOP + 0.4, 5.2, 0.3, m.castAlu, x * 0.98, (HEAD_TOP + CAM_Y) / 2, 0));
  });
  // valve guides / spring seats visible between towers
  CYL_X.forEach((x) => [-2.2, 2.2].forEach((dx) => [-5.6, 5.6].forEach((z) => {
    if ((dx < 0) !== (z < 0)) return;
    parts.push(cyl(0.9, 0.3, m.machined, 'y', x + dx, HEAD_TOP + 0.15, z, 20));
  })));
  const bolts = headBoltPositions().map(([x, z]) => ({ pos: V(x, HEAD_TOP, z), dir: V(0, 1, 0) }));
  return { group: group('head', ...parts), bolts, portY };
}

export { MAIN_X };
