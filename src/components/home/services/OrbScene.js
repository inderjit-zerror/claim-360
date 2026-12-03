import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import HalfBloomPass from "../shared/HalfBloomPass";
import { LoadWatch, isSoftwareRenderer, markLowTier, pickQuality, saveQuality } from "../shared/quality";
import { buildRingLine, buildRibbonGeometry, clamp01 } from "../hero/ribbons";
import { ORB_PALETTE as PALETTE, ORB_SETTINGS as SETTINGS, LAMPS, RINGS, RING_REACH, RING_WIDTH, RING_THICKNESS, RING_TILT } from "./orbConfig";
import { SHELL_HITS, ringVertex, ringFragment, shellVertex, shellFragment, haloVertex, haloFragment, dustVertex, dustFragment } from "./orbShaders";

const DEG = Math.PI / 180;
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);

// Render quality, best first (the levels are shared with the hero, see
// shared/quality.js). ratio: cap on the device pixel ratio. pixels: most
// pixels drawn per frame. samples: anti-aliasing samples.
const QUALITY = [
  { ratio: 1.5, pixels: 5.0e6, samples: 4, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 3.2e6, samples: 4, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 2.0e6, samples: 2, bloom: true, dust: 0.7 },
  { ratio: 1.25, pixels: 1.2e6, samples: 0, bloom: true, dust: 0.5 },
  { ratio: 1, pixels: 0.7e6, samples: 0, bloom: false, dust: 0.35 }, 
];
const HALO_SIZE = 2.1; // the glow card, as a multiple of the sphere's radius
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

/**
 * A glass sphere with a stack of hoops inside it, pinned behind a section.
 * The camera swings slowly with the pointer, the sphere sinks back as the
 * section scrolls by, and the cells of the glass light up where the pointer
 * passes over them.
 */
export default class OrbScene {
  /**
   * @param container     element the canvas fills (expected to be pinned to the viewport)
   * @param scrollElement element whose trip through the viewport drives the sphere
   * @param radius        size of the sphere on wide screens (default: the one in orbConfig.js)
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
    this.touching = false;
    this.tapped = false;
    this.hitIndex = 0;
    this.watch = new LoadWatch();
    this.gap = 0; // least time between two drawn frames, in ms (0: every frame)
    this.drawn = 0; // when the last frame was drawn
    this.probe = false; // time the next drawn frame

    // scratch objects, reused every frame so the loop allocates nothing
    this.tmp = { ray: new THREE.Vector3(), from: new THREE.Vector3(), point: new THREE.Vector3(), last: new THREE.Vector3(9, 9, 9) };

    this.initRenderer();
    this.initScene();
    this.initRings();
    this.initShell();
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

  initRings() {
    this.ringMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(PALETTE.ring) },
        uLight: { value: new THREE.Color(PALETTE.ringLight) },
        uGlow: { value: new THREE.Color(PALETTE.ringGlow) },
        uOrigin: { value: this.group.position },
        uSize: { value: 1 },
        uKey: { value: new THREE.Vector3(...LAMPS.key) },
        uSide: { value: new THREE.Vector3(...LAMPS.side) },
        uBack: { value: new THREE.Vector3(...LAMPS.back) },
        uFar: { value: new THREE.Vector3(...LAMPS.far).normalize() },
        uGain: { value: new THREE.Vector4(...LAMPS.gain) },
        uFade: { value: new THREE.Vector3(...LAMPS.fade) },
        uLip: { value: new THREE.Vector2(...LAMPS.lip) },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      side: THREE.DoubleSide,
    });

    this.core = new THREE.Group();
    this.core.rotation.set(...RING_TILT);
    for (const ring of RINGS) {
      const mesh = new THREE.Mesh(buildRibbonGeometry(buildRingLine(ring.radius, RING_WIDTH, RING_THICKNESS, ring.arc)), this.ringMaterial);
      mesh.position.x = ring.x;
      // the band is built with its gap at the end of the sweep; turn it to where it belongs
      mesh.rotation.x = (ring.turn - 180 - ring.arc / 2) * DEG;
      this.core.add(mesh);
    }
    this.group.add(this.core);
  }

  initShell() {
    this.hits = Array.from({ length: SHELL_HITS }, () => new THREE.Vector4(0, 0, 1, 0));
    this.rest = new THREE.Vector4(0, 0, 1, 0);
    this.shellMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRim: { value: new THREE.Color(PALETTE.shell) },
        uGrid: { value: new THREE.Color(PALETTE.grid) },
        uLit: { value: new THREE.Color(PALETTE.lit) },
        uCells: { value: SETTINGS.cells },
        uHits: { value: this.hits },
        uRest: { value: this.rest },
        uAlight: { value: 0 },
        uTrailReach: { value: SETTINGS.trailReach },
        uRestReach: { value: SETTINGS.restReach },
        uLook: { value: new THREE.Vector4(...SETTINGS.glass) },
      },
      vertexShader: shellVertex,
      fragmentShader: shellFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), this.shellMaterial);
    this.shell.renderOrder = 2;
    this.group.add(this.shell);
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
      // a finger has no hover: it lights the glass where it lands (below) and that is all
      if (event.pointerType === "touch") return;
      place(event);
      this.pointer.inside = true;
    };
    this.onPointerDown = (event) => {
      if (event.pointerType !== "touch") return;
      place(event);
      this.tapped = true;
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
    this.intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        // a late report about a section the scene has already left
        if (entry.target !== this.scrollElement) continue;
        this.visible = entry.isIntersecting;
        if (this.visible) this.clock = performance.now();
      }
    });
    this.intersectionObserver.observe(this.scrollElement);
  }

  // Compile every shader in the background first, so the page never freezes
  // while the scene warms up, then join the shared animation loop.
  async prepare() {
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
    this.fitSphere();
    this.applyQuality();
  }

  // The sphere is sized against the height of the screen. On narrow screens
  // it shrinks so it still fits across.
  fitSphere() {
    const halfWidth = Math.tan((SETTINGS.fov / 2) * DEG) * SETTINGS.distance * this.camera.aspect;
    this.radius = Math.min(this.fullRadius, halfWidth * SETTINGS.fit);
    this.shell.scale.setScalar(this.radius);
    this.core.scale.setScalar(this.radius * SETTINGS.core);
    this.ringMaterial.uniforms.uSize.value = this.radius * SETTINGS.core * RING_REACH;
    this.halo.scale.setScalar(this.radius * HALO_SIZE);
  }

  /**
   * Carry the scene to another pinned stage: the canvas moves there, and from
   * now on the sphere takes that stage's size and follows that stage's
   * section. Nothing is rebuilt, so this costs next to nothing (see
   * common/sharedOrb.js, which decides when to call it).
   */
  attach(container, { scrollElement, radius } = {}) {
    if (this.disposed) return;
    this.resizeObserver.unobserve(this.container);
    this.resizeObserver.unobserve(this.scrollElement);
    this.intersectionObserver.unobserve(this.scrollElement);

    this.container = container;
    this.scrollElement = scrollElement || container;
    this.fullRadius = radius || SETTINGS.radius;
    container.appendChild(this.renderer.domElement);
    this.visible = false; // until the observer below reports

    this.resize();
    this.fitSphere();
    this.measureScroll();
    // start where the scroll already is, with the glass dark
    this.scroll = this.scrollProgress();
    for (const hit of this.hits) hit.w = 0;
    this.rest.w = 0;

    this.resizeObserver.observe(this.container);
    this.resizeObserver.observe(this.scrollElement);
    this.intersectionObserver.observe(this.scrollElement);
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

  // Where the pointer's line of sight meets the glass, as a point on a
  // sphere of radius 1, or null when it misses.
  pick() {
    const { ray, from, point } = this.tmp;
    ray.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    from.copy(this.camera.position).sub(this.group.position);
    const b = from.dot(ray);
    const disc = b * b - (from.lengthSq() - this.radius * this.radius);
    if (disc <= 0) return null;
    const distance = -b - Math.sqrt(disc);
    if (distance <= 0) return null;
    return point.copy(from).addScaledVector(ray, distance).divideScalar(this.radius);
  }

  // Drop a patch of light on the glass. They live in a small ring of slots,
  // the newest replacing the oldest.
  stamp(point) {
    this.hits[this.hitIndex].set(point.x, point.y, point.z, 1);
    this.hitIndex = (this.hitIndex + 1) % this.hits.length;
    this.tmp.last.copy(point);
  }

  updateHover(dt) {
    const fade = Math.exp(-SETTINGS.trailFade * dt);
    let alight = 0;
    for (let i = 0; i < this.hits.length; i++) {
      const hit = this.hits[i];
      hit.w = hit.w < 0.004 ? 0 : hit.w * fade;
      alight += hit.w;
    }

    const rest = this.rest;
    const point = this.pointer.inside || this.tapped ? this.pick() : null;
    if (point && this.tapped) {
      this.stamp(point);
    } else if (point) {
      // a moving pointer leaves a trail of patches behind it
      if (!this.touching || point.distanceTo(this.tmp.last) > SETTINGS.trailStep) this.stamp(point);
      // under a pointer that stays put, the light spreads outwards
      rest.x = point.x;
      rest.y = point.y;
      rest.z = point.z;
      rest.w = this.pointer.moved ? rest.w * Math.pow(0.9, dt * 60) : Math.min(1, rest.w + SETTINGS.restGrow * dt);
    }
    if (!point || this.tapped) rest.w = rest.w < 0.004 ? 0 : rest.w * fade;

    // lets the shader skip all of this while the glass is dark
    this.shellMaterial.uniforms.uAlight.value = point || alight + rest.w > 0 ? 1 : 0;
    this.touching = !!point && !this.tapped;
    this.tapped = false;
    this.pointer.moved = false;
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

    // scroll: the sphere sinks back as the section passes
    this.scroll += (this.scrollProgress() - this.scroll) * damp(SETTINGS.scrollEase, dt);
    this.group.position.z = -this.scroll * SETTINGS.scrollPush * motion;

    // pointer: the camera swings round the sphere, very slowly, always facing it
    const ease = damp(SETTINGS.cameraEase, dt);
    const reach = this.pointer.inside ? SETTINGS.cameraReach * motion : 0;
    this.look.x += (this.pointer.x * reach - this.look.x) * ease;
    this.look.y += (this.pointer.y * reach - this.look.y) * ease;
    this.camera.position.set(this.look.x, this.look.y, SETTINGS.distance);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();

    // the glow card faces the camera and hugs the sphere's outline, which
    // grows a little as the sphere comes closer
    this.halo.quaternion.copy(this.camera.quaternion);
    const away = this.camera.position.distanceTo(this.group.position);
    this.haloMaterial.uniforms.uEdge.value = away / Math.sqrt(away * away - this.radius * this.radius) / HALO_SIZE;

    this.updateHover(dt);

    this.shellMaterial.uniforms.uTime.value = this.elapsed;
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
    [this.ringMaterial, this.shellMaterial, this.haloMaterial, this.dustMaterial].forEach((material) => material.dispose());
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
