import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ASSEMBLY, poseAt, STEP_COUNT, windowsFor, type PartPlan, type PartWindows } from '@/entities/engine/assembly';
import { clamp, ease, lerp, range } from '@/lib/math';
import { THROW } from './dims';
import { buildEngine, type EngineModel } from './model';

export type Mode = 'scroll' | 'exploded' | 'assembled';

interface Shot { target: [number, number, number]; az: number; el: number; dist: number }

/** One camera shot per step: azimuth from +X towards +Z, elevation, distance (cm). */
const SHOTS: Shot[] = [
  { target: [0, -12, 0], az: 38, el: 20, dist: 112 },
  { target: [0, -20, 0], az: 28, el: -6, dist: 128 },
  { target: [0, 2, 0], az: 40, el: 24, dist: 150 },
  { target: [0, -8, 0], az: 48, el: 26, dist: 128 },
  { target: [0, 0, 0], az: 40, el: 24, dist: 138 },
  { target: [0, 8, 0], az: 30, el: 44, dist: 104 },
  { target: [24, -4, 0], az: 26, el: 18, dist: 150 },
  { target: [0, -2, 0], az: 72, el: 22, dist: 150 },
  { target: [2, -6, -8], az: -62, el: 16, dist: 128 },
  { target: [30, -8, 4], az: 22, el: 12, dist: 120 },
  { target: [0, 2, 0], az: 44, el: 28, dist: 148 },
  { target: [0, -4, 0], az: 34, el: 20, dist: 150 },
  { target: [0, -4, 0], az: 62, el: 18, dist: 150 },
];
const EXPLODED: Shot = { target: [10, 30, 0], az: 40, el: 14, dist: 340 };
const ASSEMBLED: Shot = { target: [4, -6, 0], az: 36, el: 20, dist: 215 };

function lerpShot(a: Shot, b: Shot, t: number): Shot {
  return {
    target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
    az: lerp(a.az, b.az, t),
    el: lerp(a.el, b.el, t),
    dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t)),
  };
}

export function shotAt(p: number): Shot {
  const f = p * STEP_COUNT;
  const i = Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(f)));
  const prev = SHOTS[Math.max(0, i - 1)];
  const t = ease.inOutCubic(range(f - i, 0, 0.5));
  const s = lerpShot(prev, SHOTS[i], t);
  // a slow drift keeps the camera alive inside a step
  s.az += (f - i) * 4;
  return s;
}

export interface FrameState {
  progress: number;
  mode: Mode;
  /** 0 = scroll story, 1 = static view (exploded/assembled), animated by the caller. */
  mix: number;
  selectedPart: string | null;
  /** Seconds, for the idle run. */
  time: number;
  /** Extra orbit from the user dragging in static views (radians). */
  orbit: { az: number; el: number };
}

export class EngineScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(28, 1, 1, 2000);
  readonly model: EngineModel;
  private plans: { plan: PartPlan; w: PartWindows }[];
  private key: THREE.DirectionalLight;
  private width = 1;
  private height = 1;
  private frameShift = { x: 0, y: 0 };
  handover = 0;
  private distScale = 1.4;
  private composer: EffectComposer | null = null;

  constructor(canvas: HTMLCanvasElement, lite: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = !lite;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    this.key = new THREE.DirectionalLight(0xfff1e0, 3.2);
    this.key.position.set(90, 140, 110);
    this.key.castShadow = !lite;
    this.key.shadow.mapSize.set(2048, 2048);
    Object.assign(this.key.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 420 });
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.6;
    const rim = new THREE.DirectionalLight(0xbfd2ff, 1.4);
    rim.position.set(-120, 60, -90);
    const fill = new THREE.HemisphereLight(0xfff6ea, 0x0b0c0e, 0.35);
    this.scene.add(this.key, this.key.target, rim, fill);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.ShadowMaterial({ opacity: 0.42 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -44;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Studio backdrop: a soft key-lit gradient instead of flat black.
    const bg = document.createElement('canvas');
    bg.width = bg.height = 512;
    const bctx = bg.getContext('2d')!;
    const grad = bctx.createRadialGradient(300, 230, 10, 280, 260, 420);
    grad.addColorStop(0, '#26282c'); grad.addColorStop(0.55, '#111214'); grad.addColorStop(1, '#08090a');
    bctx.fillStyle = grad; bctx.fillRect(0, 0, 512, 512);
    const bgTex = new THREE.CanvasTexture(bg);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = bgTex;

    this.model = buildEngine();
    this.scene.add(this.model.root);
    this.plans = ASSEMBLY.map((plan) => ({ plan, w: windowsFor(plan) }));

    if (!lite) {
      // Ambient occlusion grounds every part in its neighbours — the biggest single step towards a photographic look.
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      const ao = new GTAOPass(this.scene, this.camera, 1, 1);
      ao.updateGtaoMaterial({ radius: 3.2, distanceExponent: 1.4, thickness: 1.6, scale: 1.2, samples: 16 });
      ao.blendIntensity = 1;
      this.composer.addPass(ao);
      this.composer.addPass(new OutputPass());
    }
  }

  /** `shift` moves the engine on screen (fraction of the viewport), e.g. 0.17 pushes it right on desktop. */
  setSize(w: number, h: number, shift: { x: number; y: number }) {
    this.width = w; this.height = h; this.frameShift = shift;
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    // story shots were framed for a centred square-ish view; leave room for captions and narrow screens
    this.distScale = 1.42 * Math.min(1.3, Math.max(1, 1.35 / (w / h)));
    this.camera.setViewOffset(w, h, -shift.x * w, -shift.y * h, w, h);
    this.camera.updateProjectionMatrix();
  }

  update(s: FrameState) {
    const m = ease.inOutCubic(clamp(s.mix));
    const exploded = s.mode === 'exploded';
    const p = s.progress;

    // Parts
    for (const { plan, w } of this.plans) {
      const part = this.model.parts.get(plan.id);
      if (!part) continue;
      const pose = poseAt(plan, p, w);
      const target = exploded ? plan.explode : [0, 0, 0];
      const off = [lerp(pose.offset[0], target[0], m), lerp(pose.offset[1], target[1], m), lerp(pose.offset[2], target[2], m)];
      part.root.position.set(off[0], off[1], off[2]);
      let opacity = lerp(pose.opacity, 1, m);
      if (s.selectedPart && s.selectedPart !== plan.id) opacity *= 0.1;
      part.root.visible = opacity > 0.004;
      for (const mt of part.materials) {
        const transparent = opacity < 0.999;
        if (mt.transparent !== transparent) { mt.transparent = transparent; mt.needsUpdate = true; }
        mt.opacity = opacity;
        mt.depthWrite = opacity > 0.6;
      }
      const bolts = lerp(pose.bolts, 1, m);
      part.fasteners.forEach((f) => f.setProgress(bolts));
    }

    // Idle run once assembled
    const running = s.mode === 'assembled' ? 1 : s.mode === 'scroll' ? range(p, 11.2 / STEP_COUNT, 11.6 / STEP_COUNT) : 0;
    const angle = running > 0 ? s.time * 7.5 * running : 0;
    const sp = this.model.spinners;
    sp.crank.rotation.x = angle;
    sp.pulley.rotation.x = angle;
    sp.cam.rotation.x = angle / 2;
    sp.camSprocket.rotation.x = angle / 2;
    sp.pump.rotation.x = angle * 1.2;
    sp.gen.rotation.x = angle * 2;
    this.model.pistons.setCrank(angle, THROW);

    // Exposure: step 1 brings the block out of darkness
    const light = s.mode === 'scroll' ? ease.inOutSine(range(p, 0, 0.55 / STEP_COUNT)) : 1;
    this.renderer.toneMappingExposure = lerp(0.04 + 0.96 * light, 1, m);

    // Step 13: the engine tilts 50° to its installed angle and hands over to the photograph
    const tilt = s.mode === 'scroll' ? ease.inOutCubic(range(p, 12.05 / STEP_COUNT, 12.6 / STEP_COUNT)) : 0;
    this.model.root.rotation.x = -tilt * (50 * Math.PI) / 180 * (1 - m);
    this.handover = s.mode === 'scroll' ? ease.inOutCubic(range(p, 12.45 / STEP_COUNT, 12.95 / STEP_COUNT)) * (1 - m) : 0;

    // Camera
    const story = shotAt(p);
    story.dist *= this.distScale;
    const fixed = exploded ? EXPLODED : ASSEMBLED;
    const shot = m > 0 ? lerpShot(story, { ...fixed, dist: fixed.dist * this.distScale * (exploded ? 1.25 : 0.8) }, m) : story;
    const az = THREE.MathUtils.degToRad(shot.az) + s.orbit.az;
    const el = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(shot.el) + s.orbit.el, -0.4, 1.35);
    const t = new THREE.Vector3(...shot.target);
    const dist = shot.dist * (this.camera.aspect < 0.8 ? 1.45 : 1);
    this.camera.position.set(t.x + Math.cos(el) * Math.cos(az) * dist, t.y + Math.sin(el) * dist, t.z + Math.cos(el) * Math.sin(az) * dist);
    this.camera.lookAt(t);
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  /** Screen position (px) of a hotspot anchor, or null when its part is hidden. */
  anchorScreen(id: string): { x: number; y: number } | null {
    const a = this.model.anchors[id];
    if (!a) return null;
    const part = this.model.parts.get(a[0]);
    if (!part || !part.root.visible) return null;
    const v = a[1].clone();
    part.root.localToWorld(v);
    v.project(this.camera);
    if (v.z > 1) return null;
    return { x: (v.x * 0.5 + 0.5) * this.width, y: (-v.y * 0.5 + 0.5) * this.height };
  }

  partOpacity(id: string): number {
    const part = this.model.parts.get(id);
    return part && part.root.visible ? part.materials[0]?.opacity ?? 0 : 0;
  }

  dispose() {
    this.model.dispose();
    this.scene.environment?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }

  get shift() { return this.frameShift; }
}
