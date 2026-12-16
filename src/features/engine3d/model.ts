import * as THREE from 'three';
import { BLOCK_LEN, BLOCK_W, CAM_Y, CRANK_Y, CYL_X, HEAD_TOP, THROW } from './dims';
import { FastenerSet, type FastenerKind, type FastenerSpec } from './fasteners';
import { V } from './geo';
import { createMaterials, type EngineMaterials } from './materials';
import { buildBlock } from './parts/block';
import { buildCrank, buildFlywheel, buildMainCaps } from './parts/crank';
import { buildGasket, buildHead } from './parts/head';
import { buildExhaust, buildIntake } from './parts/manifolds';
import { buildPistons, type PistonSet } from './parts/pistons';
import { buildAncillaries, buildBelt, buildCrankPulley, buildGenerator, buildTimingCover, buildWaterPump, GEN, PUMP_Y } from './parts/front';
import { buildIgnition, buildInjection, buildOilPan, buildValveCover } from './parts/top';
import { buildCamshaft, buildTiming, buildValvetrain } from './parts/valvetrain';

export interface EnginePart {
  id: string;
  root: THREE.Group;
  fasteners: FastenerSet[];
  materials: THREE.Material[];
}

export interface EngineModel {
  root: THREE.Group;
  parts: Map<string, EnginePart>;
  pistons: PistonSet;
  /** Hotspot id -> [part id, local anchor point]. */
  anchors: Record<string, [string, THREE.Vector3]>;
  /** Rotating members for the idle animation. */
  spinners: { crank: THREE.Object3D; cam: THREE.Object3D; camSprocket: THREE.Object3D; pump: THREE.Object3D; gen: THREE.Object3D; pulley: THREE.Object3D };
  dispose(): void;
}

const FX = BLOCK_LEN / 2;

/** Builds the whole M198 from procedural geometry. Every part gets its own material clones so it can be faded alone. */
export function buildEngine(): EngineModel {
  const m: EngineMaterials = createMaterials();
  const root = new THREE.Group();
  root.name = 'M198';
  const parts = new Map<string, EnginePart>();

  const add = (id: string, obj: THREE.Object3D, sets: [FastenerKind, number, FastenerSpec[], THREE.Material][] = []) => {
    const g = new THREE.Group();
    g.name = id;
    g.add(obj);
    const fasteners = sets.map(([k, size, specs, mat]) => {
      const f = new FastenerSet(k, size, specs, mat);
      g.add(f.mesh);
      return f;
    });
    // per-part material clones
    const clones = new Map<THREE.Material, THREE.Material>();
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const src = mesh.material as THREE.Material;
      if (!clones.has(src)) clones.set(src, src.clone());
      mesh.material = clones.get(src)!;
    });
    root.add(g);
    parts.set(id, { id, root: g, fasteners, materials: [...clones.values()] });
    return g;
  };

  add('block', buildBlock(m));

  const crank = buildCrank(m);
  crank.position.y = CRANK_Y;
  add('crankshaft', crank);
  const caps = buildMainCaps(m);
  caps.group.position.y = CRANK_Y;
  add('main-caps', caps.group, [['bolt', 0.75, caps.bolts.map((b) => ({ pos: b.pos.clone().add(V(0, CRANK_Y, 0)), dir: b.dir })), m.blackOxide]]);
  const fly = buildFlywheel(m);
  fly.group.position.set(-FX - 1.6, CRANK_Y, 0);
  add('flywheel', fly.group, [['bolt', 0.7, fly.bolts.map((b) => ({ pos: b.pos.clone().add(fly.group.position), dir: b.dir })), m.blackOxide]]);

  const pistons = buildPistons(m, CYL_X);
  add('pistons', pistons.group);
  pistons.setCrank(0, THROW);

  const pan = buildOilPan(m);
  add('oil-pan', pan.group, [['bolt', 0.55, pan.bolts, m.zinc]]);

  add('head-gasket', buildGasket(m));
  const head = buildHead(m);
  add('head', head.group, [['bolt', 0.95, head.bolts, m.blackOxide]]);

  const cam = buildCamshaft(m);
  cam.position.y = CAM_Y;
  add('camshaft', cam);
  add('valvetrain', buildValvetrain(m));

  const timing = buildTiming(m, CRANK_Y);
  add('timing-chain', timing.group);
  const cover = buildTimingCover(m);
  add('timing-cover', cover.group, [['bolt', 0.5, cover.bolts, m.zinc]]);

  const ex = buildExhaust(m, head.portY);
  add('exhaust', ex.group, [['nut', 0.62, ex.nuts, m.brass]]);
  const intake = buildIntake(m, head.portY);
  add('intake', intake.group, [['nut', 0.6, intake.nuts, m.zinc]]);

  const inj = buildInjection(m, head.portY);
  add('injection-pump', inj.group, [['bolt', 0.6, inj.bolts, m.zinc]]);

  const pump = buildWaterPump(m);
  add('water-pump', pump.group, [['bolt', 0.5, pump.bolts, m.zinc]]);
  // crank pulley turns about the crank axis: wrap it in a pivot on that axis
  const pulley = buildCrankPulley(m);
  const pulleyPivot = new THREE.Group();
  pulleyPivot.position.set(0, CRANK_Y, 0);
  pulley.position.y -= CRANK_Y;
  pulleyPivot.add(pulley);
  add('pulley', pulleyPivot);
  const gen = buildGenerator(m);
  add('alternator', gen.group, [['bolt', 0.7, gen.bolts, m.zinc]]);
  add('belt', buildBelt(m));
  const anc = buildAncillaries(m);
  add('ancillaries', anc.group, [['bolt', 0.6, anc.bolts, m.zinc]]);

  const vc = buildValveCover(m);
  add('valve-cover', vc.group, [['acorn', 0.75, vc.nuts, m.polished]]);
  add('ignition', buildIgnition(m));

  const topY = HEAD_TOP + 6.2;
  const anchors: EngineModel['anchors'] = {
    block: ['block', V(-8, -12, BLOCK_W / 2 + 0.8)],
    crankshaft: ['crankshaft', V(FX + 3, 0, 0)],
    flywheel: ['flywheel', V(0, 13, 4)],
    'piston-3': ['pistons', V(CYL_X[2], 0, 0)],
    'oil-pan': ['oil-pan', V(-10, CRANK_Y - 8.4, BLOCK_W / 2 + 1.6)],
    head: ['head', V(-18, HEAD_TOP - 3, BLOCK_W / 2 + 0.6)],
    camshaft: ['camshaft', V(-14, 0, 0)],
    'timing-chain': ['timing-chain', V(FX + 1.6, CAM_Y, 0)],
    exhaust: ['exhaust', V(CYL_X[4], head.portY - 12, BLOCK_W / 2 + 7)],
    intake: ['intake', V(-6, HEAD_TOP + 9, -(BLOCK_W / 2 + 9))],
    'injection-pump': ['injection-pump', V(4, -12.5, -(BLOCK_W / 2 + 7))],
    fan: ['water-pump', V(FX + 12, PUMP_Y + 6, 0)],
    alternator: ['alternator', V(FX - 2, GEN.y + 4.2, GEN.z)],
    'valve-cover': ['valve-cover', V(-6, topY, 0)],
    ignition: ['ignition', V(FX + 2.6, CAM_Y + 7.6, BLOCK_W / 2 - 4)],
  };

  return {
    root,
    parts,
    pistons,
    anchors,
    spinners: {
      crank: crank.userData.spin as THREE.Object3D,
      cam: cam.userData.spin as THREE.Object3D,
      camSprocket: timing.camSprocket,
      pump: pump.spin,
      gen: gen.spin,
      pulley: pulleyPivot,
    },
    dispose() {
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((mt) => mt.dispose());
        }
      });
      Object.values(m).forEach((mt) => {
        const s = mt as THREE.MeshStandardMaterial;
        s.roughnessMap?.dispose(); s.bumpMap?.dispose(); s.dispose();
      });
    },
  };
}
