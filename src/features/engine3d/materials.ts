import * as THREE from 'three';

/** Deterministic fBm noise on a canvas: the cast-metal grain used as roughness and bump. */
function noiseTexture(size: number, octaves: number, seed: number, contrast = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const grids: number[][] = [];
  for (let o = 0; o < octaves; o++) {
    const n = 4 << o;
    grids.push(Array.from({ length: n * n }, rnd));
  }
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0, amp = 0.5, norm = 0;
      for (let o = 0; o < octaves; o++) {
        const n = 4 << o, g = grids[o];
        const fx = (x / size) * n, fy = (y / size) * n;
        const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0);
        const at = (i: number, j: number) => g[((j + n) % n) * n + ((i + n) % n)];
        const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
        const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
        v += (a + (b - a) * ty) * amp; norm += amp; amp *= 0.55;
      }
      const val = Math.max(0, Math.min(255, 128 + ((v / norm) - 0.5) * 255 * contrast));
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = val; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export interface EngineMaterials {
  castIron: THREE.MeshStandardMaterial;
  castAlu: THREE.MeshStandardMaterial;
  polished: THREE.MeshStandardMaterial;
  machined: THREE.MeshStandardMaterial;
  boreWall: THREE.MeshStandardMaterial;
  exhaust: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  gasket: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  zinc: THREE.MeshStandardMaterial;
  blackOxide: THREE.MeshStandardMaterial;
  paintBlack: THREE.MeshStandardMaterial;
  bakelite: THREE.MeshStandardMaterial;
  ceramic: THREE.MeshStandardMaterial;
  wire: THREE.MeshStandardMaterial;
}

export function createMaterials(): EngineMaterials {
  // Extruded parts carry UVs in centimetres, boxes and lathes 0..1 per face:
  // a low repeat keeps the grain at casting scale on the big surfaces and subtle elsewhere.
  const grain = noiseTexture(256, 6, 7, 1.6);
  grain.repeat.set(0.09, 0.09);
  const fine = noiseTexture(128, 5, 19, 1.2);
  fine.repeat.set(0.25, 0.25);
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  return {
    castIron: std({ color: 0x5d6064, metalness: 0.45, roughness: 0.78, bumpMap: grain, bumpScale: 0.6 }),
    castAlu: std({ color: 0x9a9c9a, metalness: 0.85, roughness: 0.42, bumpMap: fine, bumpScale: 0.18 }),
    polished: std({ color: 0xdfe1e3, metalness: 1, roughness: 0.12 }),
    machined: std({ color: 0xbfc2c5, metalness: 1, roughness: 0.26 }),
    boreWall: std({ color: 0x8d9094, metalness: 0.9, roughness: 0.35, side: THREE.BackSide }),
    exhaust: std({ color: 0x45403d, metalness: 0.55, roughness: 0.8, bumpMap: grain, bumpScale: 1.4 }),
    rubber: std({ color: 0x18181a, metalness: 0, roughness: 0.78 }),
    brass: std({ color: 0xc09348, metalness: 1, roughness: 0.3 }),
    gasket: std({ color: 0x5e5951, metalness: 0.25, roughness: 0.75, bumpMap: fine, bumpScale: 0.6 }),
    copper: std({ color: 0xb87349, metalness: 1, roughness: 0.32 }),
    zinc: std({ color: 0xcfcabc, metalness: 1, roughness: 0.3 }),
    blackOxide: std({ color: 0x2b2c2e, metalness: 0.85, roughness: 0.42 }),
    paintBlack: std({ color: 0x1d1e20, metalness: 0.35, roughness: 0.45 }),
    bakelite: std({ color: 0x5a2a1c, metalness: 0.1, roughness: 0.35 }),
    ceramic: std({ color: 0xe9e5dc, metalness: 0, roughness: 0.25 }),
    wire: std({ color: 0x7c1d1b, metalness: 0.05, roughness: 0.5 }),
  };
}
