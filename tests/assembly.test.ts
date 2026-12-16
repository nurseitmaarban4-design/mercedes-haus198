import { describe, expect, it } from 'vitest';
import { ASSEMBLY, poseAt, stepAt, STEP_COUNT, windowsFor } from '@/entities/engine/assembly';
import engine from '@/data/engine.json';

describe('M198 assembly timeline', () => {
  it('has 13 story steps and a caption for each', () => {
    expect(STEP_COUNT).toBe(13);
    expect(engine.steps).toHaveLength(13);
  });

  it('starts empty and ends with every part seated and every fastener torqued', () => {
    for (const p of ASSEMBLY) {
      expect(poseAt(p, 0).opacity).toBe(0);
      const end = poseAt(p, 1);
      expect(end.opacity).toBe(1);
      expect(end.bolts).toBe(1);
      end.offset.forEach((v) => expect(Math.abs(v)).toBeLessThan(1e-6));
    }
  });

  it('is reversible: a progress value always maps to the same pose', () => {
    const head = ASSEMBLY.find((p) => p.id === 'head')!;
    const a = [0.33, 0.35, 0.37].map((t) => poseAt(head, t));
    const b = [0.37, 0.35, 0.33].map((t) => poseAt(head, t)).reverse();
    expect(a).toEqual(b);
  });

  it('drives fasteners only after their part has landed', () => {
    for (const p of ASSEMBLY.filter((x) => x.fasteners)) {
      const w = windowsFor(p);
      expect(w.bolts[0]).toBeGreaterThanOrEqual(w.move[1] - 1e-9);
      expect(stepAt(w.bolts[1] - 1e-6)).toBe(p.installStep ?? p.step);
    }
  });

  it('puts pistons in after the crank and the head after the pistons', () => {
    const end = (id: string) => windowsFor(ASSEMBLY.find((p) => p.id === id)!).move[1];
    expect(end('crankshaft')).toBeLessThan(end('pistons'));
    expect(end('pistons')).toBeLessThan(end('head'));
    expect(end('head')).toBeLessThan(end('valve-cover'));
  });

  it('describes every hotspot', () => {
    const ids = new Set(engine.steps.flatMap((s) => s.hotspots));
    ids.forEach((id) => expect(Object.keys(engine.parts)).toContain(id));
  });
});
