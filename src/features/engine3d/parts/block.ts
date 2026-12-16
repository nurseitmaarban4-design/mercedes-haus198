import * as THREE from 'three';
import { BLOCK_LEN, BLOCK_W, BORE, CRANK_Y, CYL_X, MAIN_X } from '../dims';
import { circlePath, cyl, extrude, group, rbox, roundedRect, textTexture } from '../geo';
import type { EngineMaterials } from '../materials';

export function headBoltPositions(): [number, number][] {
  return MAIN_X.flatMap((x) => [[x, 8.6], [x, -8.6]] as [number, number][]);
}

export function buildBlock(m: EngineMaterials): THREE.Group {
  const L = BLOCK_LEN, W = BLOCK_W;
  // Cylinder section: extruded deck outline with the six bores and the head-bolt holes cut through.
  const deck = roundedRect(L, W, 1.2);
  CYL_X.forEach((x) => deck.holes.push(circlePath(BORE / 2, x, 0)));
  headBoltPositions().forEach(([x, z]) => deck.holes.push(circlePath(0.55, x, z)));
  const barrel = extrude(deck, 14, m.castIron, 'xz', 0.25);
  barrel.position.y = -7;

  const bores = CYL_X.map((x) => cyl(BORE / 2 - 0.02, 13.9, m.boreWall, 'y', x, -7, 0, 40, BORE / 2 - 0.02, true));
  const boreFloor = rbox(L - 2, 0.4, W - 2, 0.1, m.blackOxide, 0, -13.6, 0);

  // Water jacket / crankcase walls, wider skirt below the crank centreline.
  const jacket = rbox(L, 10.5, W, 0.6, m.castIron, 0, -19, 0);
  const skirt = rbox(L, 6.4, W + 4, 0.8, m.castIron, 0, CRANK_Y - 2.4, 0);
  const shoulderL = rbox(L - 0.4, 2.2, W + 2.6, 0.8, m.castIron, 0, CRANK_Y + 1.6, 0);

  const ribs: THREE.Object3D[] = [];
  for (const side of [1, -1]) {
    // horizontal casting ribs
    ribs.push(rbox(L - 1, 0.7, 0.8, 0.3, m.castIron, 0, -2.2, side * (W / 2 + 0.25)));
    ribs.push(rbox(L - 1, 0.7, 0.8, 0.3, m.castIron, 0, -15.4, side * (W / 2 + 0.25)));
    // vertical webs at each main bearing
    MAIN_X.forEach((x) => ribs.push(rbox(1, 20, 0.9, 0.35, m.castIron, x, -14, side * (W / 2 + 0.3))));
    // core (freeze) plugs between webs
    [-1.5, 0.5, 2.5].forEach((k) => {
      const plug = cyl(1.5, 0.4, m.machined, 'z', k * 9.8, -9, side * (W / 2 + 0.2), 28);
      ribs.push(plug);
    });
  }
  // Front face bosses for the timing case, rear face for the bell housing
  const frontFace = rbox(1, 32, W + 3.2, 0.5, m.castIron, L / 2 - 0.4, -14.5, 0);
  const rearFace = rbox(1.4, 34, W + 5, 0.6, m.castIron, -L / 2 + 0.6, -15, 0);

  // Engine number pad on the intake side, stamped as on the real block.
  const padTex = textTexture('198 980 · 10 0042', 512, 96, '600 46px "IBM Plex Mono", monospace', '#dcdcdc', '#3c3f42');
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshStandardMaterial({ map: padTex, metalness: 0.7, roughness: 0.45 }));
  pad.position.set(18, -4.5, -(W / 2 + 0.81));
  pad.rotation.y = Math.PI;
  const padBase = rbox(10, 2.4, 0.6, 0.15, m.castIron, 18, -4.5, -(W / 2 + 0.5));

  // Injection pump mounting pad and oil gallery bosses
  const pumpPad = rbox(22, 3, 1.4, 0.4, m.castIron, 4, -11.5, -(W / 2 + 0.6));
  const galleries = [-20, 0, 20].map((x) => cyl(0.9, 1, m.castIron, 'z', x, -21, W / 2 + 2.4, 20));

  return group('block', barrel, ...bores, boreFloor, jacket, skirt, shoulderL, ...ribs, frontFace, rearFace, padBase, pad, pumpPad, ...galleries);
}
