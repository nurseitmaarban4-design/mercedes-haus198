import { clamp, ease, range, settle } from '@/lib/math';

export const STEP_COUNT = 13;
export type Vec3 = [number, number, number];

/** How one part (with its fasteners) enters the assembly. Distances in centimetres. */
export interface PartPlan {
  id: string;
  /** Step in which the part appears. */
  step: number;
  /** Step in which it travels into place (defaults to `step`). */
  installStep?: number;
  /** Order within the step (0, 1, 2 …) — later parts wait for earlier ones. */
  order?: number;
  /** Offset it travels from when installed by scroll. */
  travel: Vec3;
  /** Offset in the Exploded View. */
  explode: Vec3;
  /** Does it have fasteners to drive after it seats? */
  fasteners?: boolean;
}

export interface PartWindows {
  appear: [number, number];
  move: [number, number];
  bolts: [number, number];
}

const g = (step: number, f: number) => (step - 1 + clamp(f)) / STEP_COUNT;

/** Global progress windows (0..1) of a part. Pure and deterministic, so scrolling back disassembles exactly. */
export function windowsFor(p: PartPlan): PartWindows {
  const k = p.order ?? 0;
  const s = p.step;
  const inst = p.installStep ?? s;
  if (inst !== s) {
    return { appear: [g(s, 0.1), g(s, 0.6)], move: [g(inst, 0.05), g(inst, 0.45)], bolts: [g(inst, 0.45), g(inst, 0.6)] };
  }
  const span = 0.62 / (1 + k * 0.6);
  const a0 = 0.04 + k * 0.26;
  const m0 = a0 + 0.08;
  const m1 = Math.min(0.78, m0 + span * 0.55 + 0.12);
  return { appear: [g(s, a0), g(s, a0 + 0.12)], move: [g(s, m0), g(s, m1)], bolts: [g(s, m1), g(s, Math.min(0.97, m1 + 0.2))] };
}

export interface PartPose {
  /** Offset from the assembled position. */
  offset: Vec3;
  opacity: number;
  /** 0..1 fastener progress. */
  bolts: number;
  /** Small damped dip when the part seats. */
  seat: number;
}

export function poseAt(p: PartPlan, progress: number, w: PartWindows = windowsFor(p)): PartPose {
  const a = ease.outCubic(range(progress, w.appear[0], w.appear[1]));
  const m = ease.inOutCubic(range(progress, w.move[0], w.move[1]));
  const k = 1 - m;
  const seat = settle(range(progress, w.move[1], w.move[1] + 0.01)) * 0.25;
  return {
    offset: [p.travel[0] * k, p.travel[1] * k - seat, p.travel[2] * k],
    opacity: a,
    bolts: p.fasteners ? range(progress, w.bolts[0], w.bolts[1]) : 1,
    seat,
  };
}

export const stepAt = (p: number) => clamp(Math.floor(p * STEP_COUNT) + 1, 1, STEP_COUNT);

/** The assembly order of the M198 as told on the site. */
export const ASSEMBLY: PartPlan[] = [
  { id: 'block', step: 1, travel: [0, -4, 0], explode: [0, 0, 0] },
  { id: 'crankshaft', step: 2, travel: [0, -26, 0], explode: [0, -34, 0] },
  { id: 'main-caps', step: 2, order: 1, travel: [0, -20, 0], explode: [0, -48, 0], fasteners: true },
  { id: 'flywheel', step: 2, order: 2, travel: [-22, 0, 0], explode: [-44, -24, 0], fasteners: true },
  { id: 'pistons', step: 3, installStep: 4, travel: [0, 34, 0], explode: [0, 46, 0] },
  { id: 'oil-pan', step: 4, order: 2, travel: [0, -18, 0], explode: [0, -64, 0], fasteners: true },
  { id: 'head-gasket', step: 5, travel: [0, 16, 0], explode: [0, 70, 0] },
  { id: 'head', step: 5, order: 1, travel: [0, 26, 0], explode: [0, 84, 0], fasteners: true },
  { id: 'camshaft', step: 6, travel: [0, 16, 0], explode: [0, 104, 0] },
  { id: 'valvetrain', step: 6, order: 1, travel: [0, 22, 0], explode: [0, 116, 0] },
  { id: 'timing-chain', step: 7, travel: [20, 0, 0], explode: [44, 4, 0] },
  { id: 'timing-cover', step: 7, order: 1, travel: [24, 0, 0], explode: [62, 4, 0], fasteners: true },
  { id: 'exhaust', step: 8, travel: [0, 0, 22], explode: [0, 2, 46] },
  { id: 'intake', step: 8, order: 1, travel: [0, 8, -24], explode: [0, 30, -48] },
  { id: 'injection-pump', step: 9, travel: [0, -6, -20], explode: [0, -26, -44], fasteners: true },
  { id: 'water-pump', step: 10, travel: [20, 0, 0], explode: [84, 12, 0], fasteners: true },
  { id: 'pulley', step: 10, order: 1, travel: [18, 0, 0], explode: [80, -10, 0] },
  { id: 'alternator', step: 10, order: 1, travel: [0, 0, 18], explode: [40, -22, 40], fasteners: true },
  { id: 'belt', step: 10, order: 2, travel: [14, 0, 0], explode: [96, 0, 0] },
  { id: 'ancillaries', step: 10, order: 2, travel: [0, -16, 0], explode: [-30, -40, 0], fasteners: true },
  { id: 'valve-cover', step: 11, travel: [0, 22, 0], explode: [0, 136, 0], fasteners: true },
  { id: 'ignition', step: 11, order: 1, travel: [0, 10, 8], explode: [24, 40, 40] },
];
