import * as THREE from 'three';
import { BORE, CRANK_R, CRANK_Y, PISTON_CH, ROD_LEN } from '../dims';
import { cyl, extrude, group, lathe } from '../geo';
import type { EngineMaterials } from '../materials';

/** Forged piston with three ring grooves and a slightly domed crown. Origin at the gudgeon pin. */
function piston(m: EngineMaterials): THREE.Group {
  const r = BORE / 2 - 0.05;
  const top = PISTON_CH;
  const prof: [number, number][] = [
    [0, top + 0.35], [r * 0.7, top + 0.3], [r - 0.15, top], [r, top - 0.15],
    [r, top - 0.7], [r - 0.18, top - 0.75], [r - 0.18, top - 1.0], [r, top - 1.05],
    [r, top - 1.45], [r - 0.18, top - 1.5], [r - 0.18, top - 1.75], [r, top - 1.8],
    [r, top - 2.2], [r - 0.2, top - 2.25], [r - 0.2, top - 2.6], [r, top - 2.65],
    [r, -3.2], [r - 0.3, -3.4], [r - 0.3, -3.2],
  ];
  const body = lathe(prof, m.machined, 'y', 48);
  const pin = cyl(1.1, BORE - 0.6, m.polished, 'z', 0, 0, 0, 24);
  return group('piston', body, pin);
}

/** I-beam connecting rod, small end at the origin, big end at -ROD_LEN on Y. Lies in the YZ plane. */
function rod(m: EngineMaterials): THREE.Group {
  const s = new THREE.Shape();
  s.moveTo(-1.0, -1.2);
  s.lineTo(-1.6, -ROD_LEN + 3.4);
  s.absarc(0, -ROD_LEN, 3.2, Math.PI * 0.75, Math.PI * 0.25, true);
  s.lineTo(1.0, -1.2);
  s.absarc(0, 0, 1.8, -Math.PI * 0.2, Math.PI * 1.2, false);
  const small = new THREE.Path(); small.absarc(0, 0, 1.15, 0, Math.PI * 2, true);
  const big = new THREE.Path(); big.absarc(0, -ROD_LEN, 2.35, 0, Math.PI * 2, true);
  s.holes.push(small, big);
  const beam = extrude(s, 2.1, m.machined, 'yz', 0.15, 28);
  const cap = new THREE.Shape();
  cap.absarc(0, -ROD_LEN, 3.4, Math.PI * 1.08, Math.PI * 1.92, false);
  cap.lineTo(3.4, -ROD_LEN + 0.2); cap.lineTo(-3.4, -ROD_LEN + 0.2);
  const capM = extrude(cap, 2.2, m.machined, 'yz', 0.12, 20);
  const bolts = [-2.75, 2.75].map((z) => cyl(0.42, 0.9, m.blackOxide, 'y', 0, -ROD_LEN - 2.6, z, 6));
  return group('rod', beam, capM, ...bolts);
}

export interface PistonSet {
  group: THREE.Group;
  /** Update to a crank angle (rad); pistons and rods follow the slider-crank kinematics. */
  setCrank(angle: number, throws: number[]): void;
  items: { piston: THREE.Group; rod: THREE.Group; x: number }[];
}

export function buildPistons(m: EngineMaterials, xs: number[]): PistonSet {
  const g = group('pistons');
  const items = xs.map((x) => {
    const p = piston(m); p.position.x = x;
    const r = rod(m); r.position.x = x;
    g.add(p, r);
    return { piston: p, rod: r, x };
  });
  const setCrank = (angle: number, throws: number[]) => {
    items.forEach((it, i) => {
      const th = angle + throws[i];
      const cy = CRANK_Y + CRANK_R * Math.cos(th);
      const cz = CRANK_R * Math.sin(th);
      const py = cy + Math.sqrt(ROD_LEN * ROD_LEN - cz * cz);
      it.piston.position.set(it.x, py, 0);
      it.rod.position.set(it.x, py, 0);
      // rod's local -Y points at the crank pin
      it.rod.rotation.x = Math.atan2(-cz, py - cy);
    });
  };
  setCrank(0, [0, 0, 0, 0, 0, 0]);
  return { group: g, setCrank, items };
}
