import * as THREE from 'three';
import { BLOCK_LEN, CRANK_R, CRANK_Y, CYL_X, MAIN_X, THROW } from '../dims';
import { circlePath, cyl, extrude, gearShape, group, rbox } from '../geo';
import type { EngineMaterials } from '../materials';
import type { FastenerSpec } from '../fasteners';
import { V } from '../geo';

/** Counterweighted web: pin boss on the throw side, crescent counterweight opposite. */
function webShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, 4.6, Math.PI * 0.18 + Math.PI, -Math.PI * 0.18, false); // counterweight (bottom)
  s.lineTo(Math.cos(-Math.PI * 0.18) * 3, CRANK_R + 0.2);
  s.absarc(0, CRANK_R, 2.6, 0, Math.PI, false);
  s.lineTo(Math.cos(Math.PI * 1.18) * 4.6, Math.sin(Math.PI * 1.18) * 4.6);
  return s;
}

/** Crankshaft assembled at the origin, rotates about X. Place the group at y = CRANK_Y. */
export function buildCrank(m: EngineMaterials): THREE.Group {
  const shaft = new THREE.Group();
  MAIN_X.forEach((x) => shaft.add(cyl(2.9, 2.2, m.machined, 'x', x, 0, 0, 40)));
  CYL_X.forEach((x, i) => {
    const throwG = new THREE.Group();
    throwG.rotation.x = THROW[i];
    throwG.add(cyl(2.3, 2.6, m.machined, 'x', x, CRANK_R, 0, 36));
    for (const dx of [-1.85, 1.85]) {
      const web = extrude(webShape(), 1.1, m.castIron, 'yz', 0.12, 20);
      web.position.set(x + dx, 0, 0);
      throwG.add(web);
    }
    shaft.add(throwG);
  });
  // Nose with keyway collar and the timing sprocket; rear flange.
  shaft.add(cyl(2.1, 6, m.machined, 'x', BLOCK_LEN / 2 + 2.6, 0, 0, 32));
  const sprocket = extrude(gearShape(3.1, 3.6, 18, 0), 1.2, m.machined, 'yz', 0.05, 4);
  sprocket.position.x = BLOCK_LEN / 2 + 1.6;
  shaft.add(sprocket);
  shaft.add(cyl(4.6, 1.2, m.machined, 'x', -BLOCK_LEN / 2 + 0.2, 0, 0, 40));
  const g = group('crankshaft', shaft);
  g.userData.spin = shaft;
  return g;
}

export function buildMainCaps(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[] } {
  const caps = MAIN_X.map((x) => rbox(2.4, 3.2, 11, 0.4, m.castIron, x, -4.3, 0));
  const bolts = MAIN_X.flatMap((x) => [-3.8, 3.8].map((z) => ({ pos: V(x, -5.9, z), dir: V(0, -1, 0) })));
  return { group: group('main-caps', ...caps), bolts };
}

/** Flywheel with starter ring gear, bolted to the crank flange. */
export function buildFlywheel(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[] } {
  const ring = extrude(gearShape(14.4, 15, 120, 0), 1.6, m.machined, 'yz', 0.05, 2);
  const disc = new THREE.Shape();
  disc.absarc(0, 0, 14.2, 0, Math.PI * 2, false);
  disc.holes.push(circlePath(2.2));
  const plate = extrude(disc, 2.4, m.castIron, 'yz', 0.3, 48);
  const face = cyl(10, 0.3, m.machined, 'x', -1.3, 0, 0, 48);
  const g = group('flywheel', ring, plate, face);
  const bolts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i / 6) * Math.PI * 2;
    return { pos: V(-1.5, Math.cos(a) * 3.6, Math.sin(a) * 3.6), dir: V(-1, 0, 0) };
  });
  return { group: g, bolts };
}

export { CRANK_Y };
