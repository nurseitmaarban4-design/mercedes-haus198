import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

describe('engine assets', () => {
  it('ships still renders of the 3D engine for reduced motion and no-WebGL', () => {
    for (const f of ['engine-assembled.webp', 'engine-exploded.webp']) expect(existsSync(fileURLToPath(new URL(`../public/assets/engine/${f}`, import.meta.url)))).toBe(true);
  });

  it('ships .nojekyll for GitHub Pages', () => {
    expect(existsSync(fileURLToPath(new URL('../public/.nojekyll', import.meta.url)))).toBe(true);
  });

  it('index.html contains no absolute asset paths except the Vite entry', () => {
    const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
    const abs = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(abs).toEqual(['/src/main.tsx']);
  });
});
