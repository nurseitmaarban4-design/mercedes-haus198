import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Rounded box centred at (x,y,z). */
export function rbox(w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 3): THREE.Mesh {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999), mat);
  m.position.set(x, y, z);
  return m;
}

/** Cylinder along an axis ('x' | 'y' | 'z'), centred at the given point. */
export function cyl(r: number, len: number, mat: THREE.Material, axis: 'x' | 'y' | 'z', x = 0, y = 0, z = 0, seg = 32, r2 = r, open = false): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r2, r, len, seg, 1, open);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

/** Lathe profile [radius, height] revolved around Y, then oriented to an axis. */
export function lathe(profile: [number, number][], mat: THREE.Material, axis: 'x' | 'y' | 'z' = 'y', seg = 40): THREE.Mesh {
  const g = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), seg);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return new THREE.Mesh(g, mat);
}

/** Extrude a 2D shape; `plane` picks which world plane the shape lies in, depth goes along the remaining axis (centred). */
export function extrude(shape: THREE.Shape, depth: number, mat: THREE.Material, plane: 'xy' | 'xz' | 'yz', bevel = 0.15, curveSegments = 24): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  if (plane === 'xz') g.rotateX(Math.PI / 2); // shape y -> world z, depth -> world -y
  if (plane === 'yz') g.rotateY(-Math.PI / 2); // shape x -> world z, depth -> world x
  return new THREE.Mesh(g, mat);
}

export function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0): THREE.Shape {
  const s = new THREE.Shape();
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function circlePath(r: number, cx = 0, cy = 0): THREE.Path {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
}

/** Spur gear / sprocket outline. */
export function gearShape(rRoot: number, rTip: number, teeth: number, bore = 0): THREE.Shape {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const phase = i % 4;
    const r = phase === 1 || phase === 2 ? rTip : rRoot;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  if (bore > 0) s.holes.push(circlePath(bore));
  return s;
}

export function tube(points: THREE.Vector3[], radius: number, mat: THREE.Material, closed = false, tubular = 64, radial = 14): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(curve, tubular, radius, radial, closed), mat);
}

export function group(name: string, ...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  children.forEach((c) => g.add(c));
  return g;
}

/** Canvas texture with engraved-looking text (used for cast lettering and the engine number pad). */
export function textTexture(text: string, w = 1024, h = 128, font = '700 78px Georgia, serif', fg = '#ffffff', bg = '#000000'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fg; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
