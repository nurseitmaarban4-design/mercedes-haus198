import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type FastenerKind = 'bolt' | 'nut' | 'acorn' | 'capscrew';

/** Head + washer (+ a little exposed thread for nuts), axis +Y, origin on the seating face. */
function fastenerGeometry(kind: FastenerKind, size: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const s = size;
  const washer = new THREE.CylinderGeometry(s * 0.95, s * 0.95, s * 0.16, 24);
  washer.translate(0, s * 0.08, 0);
  parts.push(washer);
  if (kind === 'capscrew') {
    const head = new THREE.CylinderGeometry(s * 0.62, s * 0.66, s * 0.9, 24);
    head.translate(0, s * 0.16 + s * 0.45, 0);
    parts.push(head);
  } else {
    const hex = new THREE.CylinderGeometry(s * 0.72, s * 0.72, s * 0.62, 6);
    hex.translate(0, s * 0.16 + s * 0.31, 0);
    parts.push(hex);
    // chamfer ring on top of the hex
    const cham = new THREE.CylinderGeometry(s * 0.56, s * 0.7, s * 0.1, 24);
    cham.translate(0, s * 0.16 + s * 0.67, 0);
    parts.push(cham);
    if (kind === 'acorn') {
      const dome = new THREE.SphereGeometry(s * 0.56, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.translate(0, s * 0.16 + s * 0.72, 0);
      parts.push(dome);
    } else if (kind === 'nut') {
      const stud = new THREE.CylinderGeometry(s * 0.34, s * 0.34, s * 0.5, 12);
      stud.translate(0, s * 0.16 + s * 0.72 + s * 0.2, 0);
      parts.push(stud);
    }
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;
}

export interface FastenerSpec {
  pos: THREE.Vector3;
  /** Outward axis: the fastener head points this way and it is driven in against it. */
  dir: THREE.Vector3;
}

/**
 * A set of identical fasteners drawn with one InstancedMesh.
 * `setProgress(t)` drives each one from backed-out (t=0, hidden) to torqued (t=1),
 * spinning about its own axis like a nut runner.
 */
export class FastenerSet {
  readonly mesh: THREE.InstancedMesh;
  private readonly specs: FastenerSpec[];
  private readonly q: THREE.Quaternion[];
  private readonly travel: number;
  private last = -1;

  constructor(kind: FastenerKind, size: number, specs: FastenerSpec[], material: THREE.Material, travel = size * 4) {
    this.specs = specs.map((s) => ({ pos: s.pos.clone(), dir: s.dir.clone().normalize() }));
    this.q = this.specs.map((s) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), s.dir));
    this.travel = travel;
    this.mesh = new THREE.InstancedMesh(fastenerGeometry(kind, size), material, specs.length);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.setProgress(1);
  }

  /** t in [0,1]; fasteners are staggered so they go in one after another. */
  setProgress(t: number) {
    if (Math.abs(t - this.last) < 1e-4) return;
    this.last = t;
    const m = new THREE.Matrix4();
    const spin = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const n = this.specs.length;
    const zero = new THREE.Vector3(0, 0, 0);
    this.specs.forEach((s, i) => {
      const local = Math.min(1, Math.max(0, t * (1 + n * 0.25) - i * 0.25));
      if (local <= 0) {
        m.compose(s.pos, this.q[i], zero);
      } else {
        const e = 1 - Math.pow(1 - local, 3);
        pos.copy(s.dir).multiplyScalar(this.travel * (1 - e)).add(s.pos);
        spin.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (1 - e) * Math.PI * 6);
        m.compose(pos, this.q[i].clone().multiply(spin), new THREE.Vector3(1, 1, 1));
      }
      this.mesh.setMatrixAt(i, m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
