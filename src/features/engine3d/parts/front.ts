import * as THREE from 'three';
import { BLOCK_LEN, CAM_Y, CRANK_Y } from '../dims';
import { circlePath, cyl, extrude, group, lathe, rbox, tube, V } from '../geo';
import type { EngineMaterials } from '../materials';
import type { FastenerSpec } from '../fasteners';

const FX = BLOCK_LEN / 2;
export const PUMP_Y = CAM_Y - 9;
export const GEN = { y: CRANK_Y + 12, z: 13 };

/** Cast timing case: outline hugging both sprockets, crank seal boss and water-pump face. */
export function buildTimingCover(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[] } {
  const s = new THREE.Shape();
  s.absarc(0, CAM_Y, 8.4, 0, Math.PI, false);
  s.lineTo(-8.8, CRANK_Y + 2);
  s.absarc(0, CRANK_Y, 6.5, Math.PI, Math.PI * 2, false);
  s.lineTo(8.4, CAM_Y);
  const shape = new THREE.Shape(s.getPoints(64).map((p) => new THREE.Vector2(-p.x, p.y)));
  const cover = extrude(shape, 2.6, m.castAlu, 'yz', 0.9, 48);
  cover.position.x = FX + 3.5;
  const seal = cyl(3.4, 1.4, m.castAlu, 'x', FX + 4.6, CRANK_Y, 0, 40);
  const sealLip = cyl(2.3, 0.3, m.rubber, 'x', FX + 5.35, CRANK_Y, 0, 32);
  const pumpFace = cyl(4.4, 1.2, m.castAlu, 'x', FX + 4.5, PUMP_Y, 0, 40);
  const ribs = [-4, 4].map((z) => rbox(0.8, CAM_Y - CRANK_Y - 8, 1, 0.3, m.castAlu, FX + 4.3, (CAM_Y + CRANK_Y) / 2 - 1, z));
  const bolts: FastenerSpec[] = [];
  const outline = shape.getSpacedPoints(16);
  outline.slice(0, 16).forEach((p) => {
    const c = new THREE.Vector2((p.x) * 0.9, CRANK_Y + (p.y - CRANK_Y) * 0.97);
    bolts.push({ pos: V(FX + 4.2, c.y, c.x), dir: V(1, 0, 0) });
  });
  return { group: group('timing-cover', cover, seal, sealLip, pumpFace, ...ribs), bolts };
}

/** V-groove pulley profile revolved about X. */
function pulley(m: THREE.Material, r: number, w: number): THREE.Mesh {
  const prof: [number, number][] = [
    [0.8, 0], [r, 0], [r, w * 0.18], [r - 0.9, w * 0.5], [r, w * 0.82], [r, w], [0.8, w],
  ];
  return lathe(prof, m, 'x', 48);
}

export function buildWaterPump(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[]; spin: THREE.Group } {
  const housing = lathe([[0.5, 0], [4.2, 0], [4.0, 1.2], [2.6, 2.6], [1.4, 4.2], [0.5, 4.2]], m.castAlu, 'x', 40);
  housing.position.set(FX + 5.1, PUMP_Y, 0);
  const outlet = tube([V(FX + 6.5, PUMP_Y + 2, 0), V(FX + 6.5, PUMP_Y + 4.5, -1), V(FX + 5.5, PUMP_Y + 7.5, -3.5)], 1.1, m.castAlu, false, 24, 16);
  const hose = tube([V(FX + 5.5, PUMP_Y + 7.5, -3.5), V(FX + 3, PUMP_Y + 10.5, -7), V(FX - 4, PUMP_Y + 12, -9)], 1.15, m.rubber, false, 32, 16);
  const spin = new THREE.Group();
  spin.position.set(FX + 9.4, PUMP_Y, 0);
  const pl = pulley(m.machined, 4.2, 1.8);
  spin.add(pl);
  // fan: six pitched blades on a pressed hub
  spin.add(cyl(2.2, 0.8, m.paintBlack, 'x', 2.4, 0, 0, 32));
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Shape();
    blade.moveTo(1.6, -1.1); blade.lineTo(10.6, -2.2); blade.quadraticCurveTo(11.6, 0, 10.6, 2.2); blade.lineTo(1.6, 1.1);
    const b = extrude(blade, 0.18, m.paintBlack, 'yz', 0.05, 12);
    const holder = new THREE.Group();
    holder.rotation.x = (i / 6) * Math.PI * 2;
    b.rotation.y = 0.42; // blade pitch
    b.position.x = 2.4;
    holder.add(b);
    spin.add(holder);
  }
  const bolts = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    return { pos: V(FX + 5.1, PUMP_Y + Math.cos(a) * 3.4, Math.sin(a) * 3.4), dir: V(1, 0, 0) };
  });
  return { group: group('water-pump', housing, outlet, hose, spin), bolts, spin };
}

export function buildCrankPulley(m: EngineMaterials): THREE.Group {
  const p = pulley(m.machined, 5.2, 2.0);
  p.position.set(FX + 9.4, CRANK_Y, 0);
  const damper = cyl(4.6, 3.6, m.blackOxide, 'x', FX + 7.6, CRANK_Y, 0, 40);
  const bolt = cyl(1.0, 0.8, m.zinc, 'x', FX + 11.8, CRANK_Y, 0, 6);
  const g = group('pulley', p, damper, bolt);
  g.userData.spinAxis = new THREE.Vector3(FX, CRANK_Y, 0);
  return g;
}

/** Bosch DC generator on a swinging bracket, finned end cap, pulley in the belt plane. */
export function buildGenerator(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[]; spin: THREE.Group } {
  const x0 = FX + 9.2;
  const body = cyl(4.2, 15, m.paintBlack, 'x', x0 - 9.5, GEN.y, GEN.z, 40);
  const bands = [-3.5, 3.5].map((dx) => cyl(4.35, 0.6, m.machined, 'x', x0 - 9.5 + dx, GEN.y, GEN.z, 40));
  const endCap = cyl(3.8, 1.6, m.castAlu, 'x', x0 - 1.6, GEN.y, GEN.z, 40);
  const vents = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = (i / 8) * Math.PI * 2;
    return rbox(1.2, 0.5, 1.2, 0.15, m.blackOxide, x0 - 1.0, GEN.y + Math.cos(a) * 2.8, GEN.z + Math.sin(a) * 2.8);
  });
  const terminal = cyl(0.5, 1.2, m.brass, 'y', x0 - 12, GEN.y + 4.6, GEN.z, 12);
  const bracket = rbox(3, 6, 2, 0.4, m.castIron, x0 - 15, GEN.y - 3.5, GEN.z - 3.6);
  const spin = new THREE.Group();
  spin.position.set(x0 + 0.3, GEN.y, GEN.z);
  spin.add(pulley(m.machined, 2.6, 1.8));
  const bolts = [{ pos: V(x0 - 15, GEN.y - 3.5, GEN.z - 2.5), dir: V(0, 0, 1) }];
  return { group: group('alternator', body, ...bands, endCap, ...vents, terminal, bracket, spin), bolts, spin };
}

/** Closed V-belt around the crank, generator and water-pump pulleys (convex hull of the rims). */
export function buildBelt(m: EngineMaterials): THREE.Group {
  const x = FX + 10.4;
  const circles: [number, number, number][] = [[CRANK_Y, 0, 4.7], [GEN.y, GEN.z, 2.2], [PUMP_Y, 0, 3.8]];
  const pts: THREE.Vector2[] = [];
  circles.forEach(([y, z, r]) => { for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; pts.push(new THREE.Vector2(z + Math.cos(a) * r, y + Math.sin(a) * r)); } });
  // gift-wrapping hull
  const hull: THREE.Vector2[] = [];
  let start = pts.reduce((a, b) => (b.x < a.x ? b : a));
  let p = start;
  do {
    hull.push(p);
    let q = pts[0] === p ? pts[1] : pts[0];
    for (const r of pts) {
      const cross = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
      if (cross < 0) q = r;
    }
    p = q;
  } while (p !== start && hull.length < 400);
  const curvePts = hull.map((v) => V(x, v.y, v.x));
  const belt = tube(curvePts, 0.5, m.rubber, true, 220, 4);
  belt.scale.set(1, 1, 1);
  return group('belt', belt);
}

export { circlePath };

/** Starter on the intake side at the bell housing, oil filter on the exhaust side, rubber engine mounts. */
export function buildAncillaries(m: EngineMaterials): { group: THREE.Group; bolts: FastenerSpec[] } {
  const parts: THREE.Object3D[] = [];
  const sx = -BLOCK_LEN / 2 + 6, sy = CRANK_Y + 1, sz = -15.5;
  parts.push(cyl(3.6, 13, m.paintBlack, 'x', sx, sy, sz, 36));
  parts.push(cyl(2.2, 6, m.paintBlack, 'x', sx + 4, sy + 5, sz, 28)); // solenoid
  parts.push(cyl(3.7, 0.5, m.machined, 'x', sx + 6.6, sy, sz, 36));
  parts.push(cyl(3.7, 0.5, m.machined, 'x', sx - 6.6, sy, sz, 36));
  // oil filter canister
  parts.push(lathe([[0, 0], [3.6, 0], [3.8, 0.6], [3.8, 11], [3.4, 11.8], [0, 12]], m.paintBlack, 'y', 40));
  parts[parts.length - 1].position.set(-14, CRANK_Y - 6, 17.4);
  parts.push(rbox(7, 3.4, 4, 0.8, m.castIron, -14, CRANK_Y + 7.2, 14.2));
  // engine mounts
  for (const z of [-1, 1]) {
    parts.push(rbox(6, 3, 5, 0.8, m.castIron, 16, -17, z * (11 + 2.4)));
    parts.push(cyl(2.4, 2.6, m.rubber, 'y', 16, -20, z * (11 + 3.6), 28));
  }
  const bolts: FastenerSpec[] = [
    { pos: V(sx + 6.9, sy + 2.6, sz), dir: V(1, 0, 0) }, { pos: V(sx + 6.9, sy - 2.6, sz), dir: V(1, 0, 0) },
    ...[-1, 1].flatMap((z) => [{ pos: V(14, -15.5, z * 13.4), dir: V(0, 1, 0) }, { pos: V(18, -15.5, z * 13.4), dir: V(0, 1, 0) }]),
  ];
  return { group: group('ancillaries', ...parts), bolts };
}
