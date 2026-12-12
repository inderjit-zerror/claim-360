import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import HalfBloomPass from "@/components/home/shared/HalfBloomPass";
import { LoadWatch, isSoftwareRenderer, markLowTier, pickQuality, saveQuality } from "@/components/home/shared/quality";
import { buildSunkenCoin } from "../hero/coins";
import { SEAL_LAMPS as LAMPS, SEAL_PALETTE as PALETTE, SEAL_SETTINGS as SETTINGS } from "./sealConfig";
import { glassVertex, glassFragment, coinVertex, coinFragment, haloVertex, haloFragment, dustVertex, dustFragment } from "./sealShaders";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);

// Render quality, best first (the levels are shared with the hero, see
// home/shared/quality.js). ratio: cap on the device pixel ratio. pixels: most
// pixels drawn per frame. samples: anti-aliasing samples.
const QUALITY = [
  { ratio: 1.5, pixels: 5.0e6, samples: 4, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 3.2e6, samples: 4, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 2.0e6, samples: 2, bloom: true, dust: 0.7 },
  { ratio: 1.25, pixels: 1.2e6, samples: 0, bloom: true, dust: 0.5 },
  { ratio: 1, pixels: 0.7e6, samples: 0, bloom: false, dust: 0.35 },
];
const HALO_SIZE = 2.1; // the glow card, as a multiple of the seal's radius
const DUST_BOX = new THREE.Vector3(8.3, 7.2, 8);
const DUST_COUNT = 1000;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A disc of glass with a rounded edge, one unit in radius, facing along z.
function buildGlassGeometry(thickness) {
  const h = thickness / 2;
  const flat = 1 - h; // where the flat face ends and the rounded edge begins
  const outline = [new THREE.Vector2(0, -h)];
  for (let i = 0; i <= 10; i++) {
    const angle = (-90 + i * 18) * DEG;
    outline.push(new THREE.Vector2(flat + Math.cos(angle) * h, Math.sin(angle) * h));
  }
  outline.push(new THREE.Vector2(0, h));
  const geometry = new THREE.LatheGeometry(outline, 160);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

/**
 * Second version of the backdrop behind the services section: an engraved
 * glass seal with a dial of coins round it, pinned behind the section. The
 * camera swings slowly with the pointer, the engraving lights up gold where
 * the pointer is, and the seal turns and sinks back as the section scrolls by.
 * It is started and stopped the same way as the first version (OrbScene).
 */
export default class SealScene {
  /**
   * @param container     element the canvas fills (expected to be pinned to the viewport)
   * @param scrollElement element whose trip through the viewport drives the seal
   * @param radius        size of the seal on wide screens (default: the one in sealConfig.js)
   * @param onReady       called once the first frame can be drawn
   * @param onQuality     called with the quality level, at the start and whenever it drops
   */
  constructor(container, { scrollElement, radius, onReady, onQuality } = {}) {
    this.container = container;
    this.scrollElement = scrollElement || container;
    this.onReady = onReady;
    this.onQuality = onQuality;
    this.disposed = false;
    this.random = mulberry32(2026);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    this.elapsed = 0;
    this.visible = false;
    this.scroll = 0;
    this.scrollTop = 0;
    this.scrollHeight = 1;
    this.viewHeight = window.innerHeight;
    this.fullRadius = radius || SETTINGS.radius;
    this.radius = this.fullRadius;
    // x, y: -1..1 across the window. inside: there is a pointer to follow.
    this.pointer = { x: 0, y: 0, inside: false, moved: false };
    this.look = { x: 0, y: 0 };
    this.tapped = 0; // seconds a tap's light still has to live
    this.watch = new LoadWatch();
    this.gap = 0; // least time between two drawn frames, in ms (0: every frame)
    this.drawn = 0; // when the last frame was drawn
    this.probe = false; // time the next drawn frame

    // scratch objects, reused every frame so the loop allocates nothing
    this.tmp = { ray: new THREE.Vector3(), point: new THREE.Vector2(), dummy: new THREE.Object3D() };

    this.initRenderer();
    this.initScene();
    this.initGlass();
    this.initCoins();
    this.initDust();
    this.initPost();
    this.addEvents();
    this.level = Math.min(pickQuality(this.renderer, this.touch), QUALITY.length - 1);
    // no graphics chip: the processor is drawing this, so show it as a slow
    // slideshow rather than fight the rest of the page for the processor
    if (isSoftwareRenderer(this.renderer)) this.gap = 400;
    if (this.level >= 3) markLowTier();
    this.resize();
    this.prepare();
    // while developing: lets the scene be inspected and tuned from the console
    if (process.env.NODE_ENV !== "production") window.__sealScene = this;
  }

  // --- setup ----------------------------------------------------------------

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.setClearColor(PALETTE.background, 1);
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    this.pixelRatio = 1;
    const canvas = this.renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;";
    this.container.appendChild(canvas);
  }

  initScene() {
    this.scene = new THREE.Scene();
    // set on the scene (not only as the renderer's clear colour) so it is
    // converted correctly when drawn through the bloom pipeline
    this.scene.background = new THREE.Color(PALETTE.background);
    this.camera = new THREE.PerspectiveCamera(SETTINGS.fov, 1, 0.5, 60);
    this.camera.position.set(0, 0, SETTINGS.distance);
    // everything hangs off one group, which is what scrolling pushes back
    this.group = new THREE.Group();
    this.scene.add(this.group);
    // the glass and the coins: this is what scrolling turns
    this.seal = new THREE.Group();
    this.group.add(this.seal);

    this.haloMaterial = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(PALETTE.halo) }, uEdge: { value: 0.5 } },
      vertexShader: haloVertex,
      fragmentShader: haloFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.haloMaterial);
    this.halo.renderOrder = -1;
    this.group.add(this.halo);
  }

  initGlass() {
    // xy: where the pointer's light falls on the seal, z: its reach, w: its strength
    this.torch = new THREE.Vector4(0, 0, SETTINGS.torch, 0);
    this.glassMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGlass: { value: new THREE.Color(PALETTE.glass) },
        uLine: { value: new THREE.Color(PALETTE.line) },
        uLit: { value: new THREE.Color(PALETTE.lit) },
        uDrift: { value: SETTINGS.drift },
        uTorch: { value: this.torch },
        uLook: { value: new THREE.Vector4(...SETTINGS.glass) },
      },
      vertexShader: glassVertex,
      fragmentShader: glassFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.glass = new THREE.Mesh(buildGlassGeometry(SETTINGS.thickness), this.glassMaterial);
    this.glass.renderOrder = 2;
    this.seal.add(this.glass);
  }

  // Twelve coins standing round the dial like the hours on a clock.
  initCoins() {
    this.coinMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(PALETTE.coin) },
        uLight: { value: new THREE.Color(PALETTE.coinLight) },
        uGlow: { value: new THREE.Color(PALETTE.coinGlow) },
        uOrigin: { value: this.group.position },
        uSize: { value: 1 },
        uKey: { value: new THREE.Vector3(...LAMPS.key) },
        uSide: { value: new THREE.Vector3(...LAMPS.side) },
        uBack: { value: new THREE.Vector3(...LAMPS.back) },
        uFar: { value: new THREE.Vector3(...LAMPS.far).normalize() },
        uGain: { value: new THREE.Vector4(...LAMPS.gain) },
        uFade: { value: new THREE.Vector3(...LAMPS.fade) },
        uLip: { value: new THREE.Vector3(...LAMPS.lip) },
        uRelief: { value: SETTINGS.coinRelief },
      },
      vertexShader: coinVertex,
      fragmentShader: coinFragment,
    });

    const count = SETTINGS.coins;
    // the same coin as in the hero, so the two scenes belong together
    const geometry = buildSunkenCoin();
    this.coinHeat = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
    this.coinHeat.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aHeat", this.coinHeat);
    this.coinMesh = new THREE.InstancedMesh(geometry, this.coinMaterial, count);
    this.coinMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.coinMesh.frustumCulled = false;
    this.seal.add(this.coinMesh);

    this.coins = Array.from({ length: count }, (_, i) => {
      const angle = Math.PI / 2 - (i / count) * Math.PI * 2; // clockwise from the top
      return {
        x: Math.cos(angle) * SETTINGS.coinRing,
        y: Math.sin(angle) * SETTINGS.coinRing,
        turn: (i / count) * Math.PI * SETTINGS.coinTwist, // each one a little further round than the last
        heat: 0,
      };
    });
  }

  initDust() {
    const position = new Float32Array(DUST_COUNT * 3);
    const rand = new Float32Array(DUST_COUNT * 4);
    const r = this.random;
    for (let i = 0; i < DUST_COUNT; i++) {
      position.set([(r() - 0.5) * DUST_BOX.x, (r() - 0.5) * DUST_BOX.y, (r() - 0.5) * DUST_BOX.z], i * 3);
      rand.set([0.01 + r() * 0.016, r(), r(), r() > 0.7 ? 0.6 + r() * 0.4 : r() * 0.3], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    this.dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uOpacity: { value: SETTINGS.dust },
        uBox: { value: DUST_BOX },
        uCool: { value: new THREE.Color(PALETTE.dustCool) },
        uWarm: { value: new THREE.Color(PALETTE.dustWarm) },
      },
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    this.dust = new THREE.Points(geometry, this.dustMaterial);
    this.dust.frustumCulled = false;
    this.dust.renderOrder = 3;
    this.group.add(this.dust);
  }

  initPost() {
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const { strength, radius, threshold } = SETTINGS.bloom;
    this.bloomPass = new HalfBloomPass(new THREE.Vector2(1, 1), strength, radius, threshold);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  addEvents() {
    const place = (event) => {
      this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.pointer.moved = true;
    };
    this.onPointerMove = (event) => {
      // a finger has no hover: it lights the seal where it lands (below) and that is all
      if (event.pointerType === "touch") return;
      place(event);
      this.pointer.inside = true;
    };
    this.onPointerDown = (event) => {
      if (event.pointerType !== "touch") return;
      place(event);
      this.tapped = 1.4;
    };
    this.onPointerLeave = () => {
      this.pointer.inside = false;
    };
    this.onVisibility = () => {
      this.clock = performance.now();
    };
    this.onMeasure = () => this.measureScroll();
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    window.addEventListener("load", this.onMeasure);
    document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.measureScroll();
    });
    this.resizeObserver.observe(this.container);
    this.resizeObserver.observe(this.scrollElement);
    // the page above can grow (images, fonts), which moves this section
    this.resizeObserver.observe(document.body);
    // nothing is drawn while the section is off screen
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.clock = performance.now();
    });
    this.intersectionObserver.observe(this.scrollElement);
  }

  // Compile every shader in the background first, so the page never freezes
  // while the scene warms up, then join the shared animation loop.
  async prepare() {
    this.placeCoins(0, 0);
    try {
      // compile for the off-screen target the scene is really drawn to
      this.renderer.setRenderTarget(this.composer.renderTarget1);
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      // older browsers: the shaders simply compile on the first frame instead
    }
    if (this.disposed) return;
    this.renderer.setRenderTarget(null);
    this.measureScroll();
    // start where the scroll already is, rather than gliding there
    this.scroll = this.scrollProgress();
    this.clock = performance.now();
    // gsap's ticker is the one loop the whole page shares
    gsap.ticker.add(this.tick);
    this.onQuality?.(this.level);
    this.onReady?.();
  }

  // --- quality --------------------------------------------------------------

  setQuality(index) {
    this.level = Math.min(Math.max(index, 0), QUALITY.length - 1);
    this.watch.reset();
    if (this.level >= 3) markLowTier(); // a device this slow gets the light page too
    if (this.width) this.applyQuality();
    this.onQuality?.(this.level);
  }

  // Sizes the drawing buffers for the current level and screen.
  applyQuality() {
    const level = QUALITY[this.level];
    const fit = Math.sqrt(level.pixels / (this.width * this.height));
    this.pixelRatio = Math.max(0.5, Math.min(window.devicePixelRatio || 1, level.ratio, fit));
    // dense screens hide jagged edges on their own
    const samples = this.pixelRatio > 1.25 ? Math.min(level.samples, 2) : level.samples;
    if (this.composer.renderTarget1.samples !== samples) {
      this.composer.reset(new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples }));
    }
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.enabled = level.bloom;
    this.dust.geometry.setDrawRange(0, Math.floor(DUST_COUNT * level.dust));
    this.dustMaterial.uniforms.uScale.value = (this.height * this.pixelRatio) / (2 * Math.tan((SETTINGS.fov / 2) * DEG));
  }

  // Called with the time one frame really took (see LoadWatch in
  // shared/quality.js). Too heavy: step the quality down. Already at the
  // lightest level: draw the scene less often than the screen refreshes, so
  // the rest of the page keeps its frame rate.
  judge(ms) {
    const drop = this.watch.cost(ms);
    if (!drop) return;
    if (this.level < QUALITY.length - 1) {
      this.setQuality(this.level + drop);
      saveQuality(this.level);
    } else if (this.gap < 48) {
      this.gap = this.gap ? 48 : 30; // every second frame, then every third
      this.watch.reset();
    }
  }

  // --- sizing ---------------------------------------------------------------

  resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.viewHeight = window.innerHeight;
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.fitSeal();
    this.applyQuality();
  }

  // The seal is sized against the height of the screen. On narrow screens it
  // shrinks so it still fits across.
  fitSeal() {
    const halfWidth = Math.tan((SETTINGS.fov / 2) * DEG) * SETTINGS.distance * this.camera.aspect;
    this.radius = Math.min(this.fullRadius, halfWidth * SETTINGS.fit);
    this.seal.scale.setScalar(this.radius);
    this.coinMaterial.uniforms.uSize.value = this.radius;
    this.halo.scale.setScalar(this.radius * HALO_SIZE);
  }

  // Where the section sits on the page. Measured when the layout changes, so
  // the loop itself never has to ask the browser for layout.
  measureScroll() {
    const rect = this.scrollElement.getBoundingClientRect();
    this.scrollTop = rect.top + window.scrollY;
    this.scrollHeight = Math.max(rect.height, 1);
  }

  // 0 as the section's top edge enters the bottom of the screen, 1 once its
  // bottom edge has left through the top.
  scrollProgress() {
    return clamp01((window.scrollY + this.viewHeight - this.scrollTop) / (this.scrollHeight + this.viewHeight));
  }

  // --- interaction ----------------------------------------------------------

  // Where the pointer's line of sight meets the face of the seal, in the
  // seal's own units (1 = its radius) and allowing for how far it has turned.
  pick() {
    const { ray, point } = this.tmp;
    const from = this.camera.position;
    ray.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(from).normalize();
    if (ray.z > -1e-4) return null;
    const distance = (this.group.position.z - from.z) / ray.z;
    const x = (from.x + ray.x * distance - this.group.position.x) / this.radius;
    const y = (from.y + ray.y * distance - this.group.position.y) / this.radius;
    const turn = -this.seal.rotation.z;
    return point.set(x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn));
  }

  // The pointer's light: it follows the pointer over the seal, spreads while
  // the pointer rests and dies away when the pointer leaves.
  updateTorch(dt) {
    const torch = this.torch;
    if (this.tapped > 0) this.tapped -= dt;
    const point = this.pointer.inside || this.tapped > 0 ? this.pick() : null;
    const on = point && point.lengthSq() < 1.15;
    if (on) {
      const ease = torch.w < 0.02 ? 1 : damp(SETTINGS.torchEase, dt);
      torch.x += (point.x - torch.x) * ease;
      torch.y += (point.y - torch.y) * ease;
      const reach = this.pointer.moved ? SETTINGS.torch : SETTINGS.torchRest;
      torch.z += (reach - torch.z) * Math.min(1, SETTINGS.torchGrow * dt * (this.pointer.moved ? 6 : 1));
    }
    torch.w += ((on ? 1 : 0) - torch.w) * damp(on ? 0.08 : 0.03, dt);
    if (torch.w < 0.002) torch.w = 0;
    this.pointer.moved = false;
  }

  // The coins turn one after another, so a twist seems to travel round the
  // dial. One the pointer's light has found turns faster and glows.
  placeCoins(dt, motion) {
    const dummy = this.tmp.dummy;
    const torch = this.torch;
    const heat = this.coinHeat.array;
    // the dial turns with the page, but each coin stays upright on screen
    const upright = -this.seal.rotation.z;
    const base = this.elapsed * SETTINGS.coinTurn * motion;
    const reach = torch.z + SETTINGS.coinSize * 2;
    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i];
      const near = torch.w * (1 - clamp01(Math.hypot(coin.x - torch.x, coin.y - torch.y) / reach));
      coin.heat += (near - coin.heat) * damp(0.06, dt);
      coin.turn += coin.heat * SETTINGS.coinHurry * dt * motion;
      dummy.position.set(coin.x, coin.y, SETTINGS.coinLift);
      dummy.rotation.set(0, base + coin.turn, upright, "ZYX");
      dummy.scale.setScalar(SETTINGS.coinSize * (1 + coin.heat * 0.12));
      dummy.updateMatrix();
      this.coinMesh.setMatrixAt(i, dummy.matrix);
      heat[i] = coin.heat;
    }
    this.coinMesh.instanceMatrix.needsUpdate = true;
    this.coinHeat.needsUpdate = true;
  }

  // --- loop -----------------------------------------------------------------

  tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const ms = now - this.clock;
    this.clock = now;
    if (!this.visible || document.hidden || ms <= 0) return;
    if (this.watch.frame(ms)) this.probe = true;
    // on a struggling device the scene is drawn less often than the screen refreshes
    if (now - this.drawn < this.gap) return;
    const dt = Math.min((now - this.drawn) / 1000, 0.05);
    this.drawn = now;
    this.elapsed += dt;
    this.update(dt);
    this.composer.render(dt);
    if (this.probe) {
      this.probe = false;
      this.renderer.getContext().finish(); // wait until the frame is really drawn
      this.judge(performance.now() - now);
    }
  };

  update(dt) {
    const motion = this.reducedMotion ? 0 : 1;

    // scroll: the seal turns like a dial and sinks back as the section passes
    this.scroll += (this.scrollProgress() - this.scroll) * damp(SETTINGS.scrollEase, dt);
    this.group.position.z = -this.scroll * SETTINGS.scrollPush * motion;
    this.seal.rotation.z = -(this.scroll - 0.5) * SETTINGS.scrollTurn * Math.PI * 2 * motion;

    // pointer: the camera swings round the seal, very slowly, always facing it
    const ease = damp(SETTINGS.cameraEase, dt);
    const reach = this.pointer.inside ? SETTINGS.cameraReach * motion : 0;
    this.look.x += (this.pointer.x * reach - this.look.x) * ease;
    this.look.y += (this.pointer.y * reach - this.look.y) * ease;
    this.camera.position.set(this.look.x, this.look.y, SETTINGS.distance);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();

    // the glow card faces the camera
    this.halo.quaternion.copy(this.camera.quaternion);
    this.haloMaterial.uniforms.uEdge.value = 1 / HALO_SIZE;

    this.updateTorch(dt);
    this.placeCoins(dt, motion);

    this.glassMaterial.uniforms.uTime.value = this.elapsed * motion;
    this.dustMaterial.uniforms.uTime.value = this.elapsed * motion;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    gsap.ticker.remove(this.tick);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("load", this.onMeasure);
    document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();

    this.scene.traverse((object) => {
      object.geometry?.dispose();
    });
    [this.glassMaterial, this.coinMaterial, this.haloMaterial, this.dustMaterial].forEach((material) => material.dispose());
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    if (typeof window !== "undefined" && window.__sealScene === this) delete window.__sealScene;
  }
}
