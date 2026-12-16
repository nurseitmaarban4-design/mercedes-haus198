import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { car, SPEC_ROWS } from '@/entities/car';

const pub = (p: string) => fileURLToPath(new URL(`../public/assets/${p}`, import.meta.url));

describe('the car', () => {
  it('is the 300 SL Roadster', () => {
    expect(car.name).toBe('300 SL Roadster');
    expect(car.engine.code).toBe('M198');
    expect(car.production).toBe(1858);
  });

  it('references only images that exist', () => {
    const files = [car.image, ...car.gallery, ...car.chapters.map((c) => c.image), ...car.interior.map((c) => c.image), ...car.materials.map((c) => c.image)];
    files.forEach((f) => expect(existsSync(pub(f)), f).toBe(true));
  });

  it('has a complete spec table', () => {
    expect(SPEC_ROWS.length).toBeGreaterThan(8);
    SPEC_ROWS.forEach((r) => expect(r.value.length).toBeGreaterThan(0));
  });
});
