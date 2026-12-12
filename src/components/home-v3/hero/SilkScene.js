import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import HalfBloomPass from "@/components/home/shared/HalfBloomPass";
import { LoadWatch, isSoftwareRenderer, markLowTier, pickQuality, saveQuality } from "@/components/home/shared/quality";
import { MONEY, buildCoinBody, buildCoinRelief, buildGlow, buildStudio } from "@/components/home/hero/money";
import { clamp01, smoothstep } from "@/components/home/hero/ribbons";
import { goldFragmentHead, goldFragmentBody, dustVertex, dustFragment } from "@/components/home/hero/shaders";
import { FLIGHT, FLOOR, HUB, LOTUS, PALETTE, RIBBONS, SETTINGS } from "./config";
import { silkVertexHead, silkVertexBody, silkFragmentHead, silkFragmentColor, silkFragmentLight } from "./shaders";
import { buildPetalLine, buildRibbonLine, buildSilkGeometry } from "./silk";

const lerp = (a, b, t) => a + (b - a) * t;
const halfTan = (degrees) => Math.tan((degrees * Math.PI) / 360);
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);

// Render quality, best first. The scene starts on the level that suits the
// device and steps down by itself if frames start taking too long.
// ratio: cap on the device pixel ratio. pixels: most pixels drawn per frame,
// whatever the screen size. samples: anti-aliasing samples.
const QUALITY = [
  { ratio: 1.5, pixels: 5.0e6, samples: 4, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 3.2e6, samples: 2, bloom: true, dust: 1 },
  { ratio: 1.5, pixels: 2.0e6, samples: 0, bloom: true, dust: 0.7 },
  { ratio: 1.25, pixels: 1.2e6, samples: 0, bloom: true, dust: 0.5 },
  { ratio: 1, pixels: 0.7e6, samples: 0, bloom: false, dust: 0.35 },
];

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

const spline = (a, b, c, d, t, t2, t3) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
function catmull(p0, p1, p2, p3, t, out) {
  const t2 = t * t;
  const t3 = t2 * t;
  return out.set(spline(p0.x, p1.x, p2.x, p3.x, t, t2, t3), spline(p0.y, p1.y, p2.y, p3.y, t, t2, t3), spline(p0.z, p1.z, p2.z, p3.z, t, t2, t3));
}

/**
 * Third version of the hero's 3D scene: ribbons of two-tone silk that wave,
 * turn over at their crests and end in a lotus round a gold coin. It is
 * started, shared with the footer and stopped exactly like the first version
 * (home/hero/HeroScene.js), so the same Hero component drives it.
 */
export default class SilkScene {
  /**
   * @param container     element the canvas fills (expected to be pinned to the viewport)
   * @param scrollElement element whose scroll progress drives the camera
   * @param frame         optional: show a magnified, off-centre part of the view (see attach)
   * @param always        optional: keep drawing even while scrollElement is off screen (see attach)
   */
  constructor(container, { scrollElement, frame, always, onReady } = {}) {
    this.container = container;
    this.scrollElement = scrollElement || container;
    this.frame = frame || null;
    this.always = !!always;
    this.onReady = onReady;
    this.disposed = false;
    this.running = false;
    this.random = mulberry32(360);
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    // u: progress along the journey. hold: 0..1 while the pointer is held
    // (cancels the scroll offset). mist: 1 when the mist has closed over
    // everything, 0 when it has lifted.
    this.state = { u: 0, rate: 0, wind: 0, dust: 1, intro: 0, hold: 0, mist: 1 };
    this.holding = false;
    this.elapsed = 0;
    this.visible = true;
    this.scroll = 0;
    this.scrollTop = 0;
    this.scrollHeight = 1;
    this.pointer = { x: 0, y: 0, inside: false };
    this.look = { x: 0, y: 0 };
    this.veil = 0;
    this.lens = 0; // the lens angle in use, in degrees
    this.lensGain = 1; // how much a narrow screen opens the lens up
    this.watch = new LoadWatch();
    this.gap = 0; // least time between two drawn frames, in ms (0: every frame)
    this.drawn = 0; // when the last frame was drawn
    this.probe = false; // time the next drawn frame

    // scratch objects, reused every frame so the loop allocates nothing
    this.tmp = {
      position: new THREE.Vector3(),
      target: new THREE.Vector3(),
      up: new THREE.Vector3(),
      origin: new THREE.Vector3(),
      ray: new THREE.Vector3(),
      matrix: new THREE.Matrix4(),
      env: { fog: [0, 0], u: 0 },
    };

    this.initRenderer();
    this.initScene();
    this.initSilk();
    this.initLotus();
    this.initDust();
    this.initWind();
    this.initPost();
    this.addEvents();
    // remembered from earlier in the session, otherwise a guess from what the
    // device says about itself
    this.level = Math.min(pickQuality(this.renderer, this.touch), QUALITY.length - 1);
    // no graphics chip: the processor is drawing this, so show it as a slow
    // slideshow rather than fight the rest of the page for the processor
    if (isSoftwareRenderer(this.renderer)) this.gap = 400;
    if (this.level >= 3) markLowTier();
    this.resize();
    this.prepare();
    // while developing: lets the scene be inspected and tuned from the console
    if (process.env.NODE_ENV !== "production") window.__silkScene = this;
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

  // A soft glow painted once and used as the scene background. The ribbons
  // that sink into the mist show up against it as dark silhouettes.
  makeBackdrop() {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(size * 0.42, size * 0.58, 0, size * 0.42, size * 0.58, size * 0.8);
    glow.addColorStop(0, PALETTE.glow);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    // a little noise so the gradient does not band
    const image = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const n = (this.random() - 0.5) * 5;
      image.data[i] += n;
      image.data[i + 1] += n;
      image.data[i + 2] += n;
    }
    ctx.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.backdrop = this.makeBackdrop();
    this.scene.background = this.backdrop;
    this.scene.fog = new THREE.Fog(PALETTE.background, FLIGHT[0][4][0], FLIGHT[0][4][1]);

    // The camera hangs off a rig that sits at the scene origin. Pointer,
    // scroll and the intro move the rig, the journey moves the camera inside it.
    this.camera = new THREE.PerspectiveCamera(FLIGHT[0][5], 1, 0.05, 200);
    this.rig = new THREE.Group();
    this.rig.add(this.camera);
    this.scene.add(this.rig);

    this.keys = FLIGHT.map(([u, position, target, up, fog, lens]) => ({
      u,
      position: new THREE.Vector3(...position),
      target: new THREE.Vector3(...target),
      up: new THREE.Vector3(...up).normalize(),
      fog,
      lens,
    }));

    // One hard light from the left picks out the faces of the silk. A dim sky
    // light and three small lamps (over the track, over the lotus and low in
    // front of it, for the outside of its petals) fill in the rest. All of
    // them are cheap to shade.
    this.keyLight = new THREE.DirectionalLight(PALETTE.keyLight, 6);
    this.keyLight.position.set(-87, 30, 20);
    const sky = new THREE.HemisphereLight(PALETTE.areaLight, PALETTE.background, 0.24);
    const track = new THREE.PointLight(PALETTE.areaLight, 46, 17, 2);
    track.position.set(0, 3.2, 26);
    const hub = new THREE.PointLight(PALETTE.areaLight, 8, 9, 2);
    hub.position.set(HUB.x - 0.7, FLOOR + 3.6, HUB.z + 0.3);
    const petals = new THREE.PointLight(PALETTE.areaLight, 16, 8, 2);
    petals.position.set(HUB.x - 3.2, FLOOR + 1.3, HUB.z - 2.4);
    this.lights = [this.keyLight, sky, track, hub, petals];
    this.lightBase = this.lights.map((light) => light.intensity);
    this.scene.add(this.keyLight, sky, track, hub, petals);
  }

  initSilk() {
    this.silkUniforms = {
      uTime: { value: 0 },
      uWave: { value: new THREE.Vector3(...SETTINGS.wave) },
      uSwell: { value: new THREE.Vector4(0, 0, 0, SETTINGS.swell.reach) },
      uGold: { value: new THREE.Color(PALETTE.reverse) },
      uGoldGlow: { value: new THREE.Color(PALETTE.rim) },
      uTrim: { value: new THREE.Vector3(...SETTINGS.trim) },
      uGlint: { value: new THREE.Vector3(...SETTINGS.glint) },
      uGlintGain: { value: 1 },
      uSheen: { value: new THREE.Vector3(...SETTINGS.sheen) },
      uSheenColor: { value: new THREE.Color(PALETTE.sheen) },
      uGrain: { value: SETTINGS.grain },
    };
    // Matte shading: the silk is lit by the scene's lights at a fraction of
    // the cost of a physically based material.
    this.silkMaterial = new THREE.MeshLambertMaterial({ color: PALETTE.ribbon, side: THREE.DoubleSide });
    this.silkMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.silkUniforms);
      shader.vertexShader = silkVertexHead + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n${silkVertexBody}`);
      shader.fragmentShader =
        silkFragmentHead +
        shader.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>\n${silkFragmentColor}`)
          .replace("#include <opaque_fragment>", `${silkFragmentLight}\n#include <opaque_fragment>`);
    };

    const r = this.random;
    this.ribbons = RIBBONS.map((def) => {
      const mesh = new THREE.Mesh(buildSilkGeometry(buildRibbonLine(def), { phase: r() * Math.PI * 2 }), this.silkMaterial);
      mesh.frustumCulled = false; // the wave and the swell move it in the shader
      this.scene.add(mesh);
      return mesh;
    });
  }

  // The far end of the track: a lotus cut from the same silk, gold side in,
  // and floating in it one gold rupee coin.
  initLotus() {
    this.lotus = new THREE.Group();
    this.lotus.position.set(HUB.x, FLOOR, HUB.z);
    this.scene.add(this.lotus);

    const r = this.random;
    for (const row of LOTUS.rows) {
      const line = buildPetalLine(row);
      for (let k = 0; k < row.count; k++) {
        // each petal has its own geometry, so each can be at its own point in the wave
        const petal = new THREE.Mesh(buildSilkGeometry(line, { phase: r() * Math.PI * 2, sway: 0.3, goldUp: true }), this.silkMaterial);
        petal.rotation.y = ((k + row.turn) / row.count) * Math.PI * 2;
        petal.frustumCulled = false;
        this.lotus.add(petal);
      }
    }

    // The camera's own axes where the journey ends: the coin is turned, and
    // its reflections are lit, for that view.
    const last = this.keys[this.keys.length - 1];
    const forward = new THREE.Vector3().subVectors(last.target, last.position).normalize();
    const right = new THREE.Vector3().crossVectors(forward, last.up).normalize();
    const upward = new THREE.Vector3().crossVectors(right, forward);
    const facing = forward.clone().negate();

    this.studio = buildStudio(this.renderer, Math.atan2(facing.x, facing.z), { room: PALETTE.studioRoom, warm: PALETTE.studioWarm, cool: PALETTE.studioCool });
    this.goldUniforms = { uGrain: this.silkUniforms.uGrain, uPeak: { value: SETTINGS.goldPeak } };
    const metal = (options) => {
      const material = new THREE.MeshStandardMaterial({ metalness: 1, envMap: this.studio.texture, ...options });
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, this.goldUniforms);
        shader.fragmentShader = goldFragmentHead + shader.fragmentShader.replace("#include <opaque_fragment>", `${goldFragmentBody}\n#include <opaque_fragment>`);
      };
      return material;
    };
    const polished = metal({ color: PALETTE.gold, roughness: 0.16 });
    const frosted = metal({ color: PALETTE.goldFrost, roughness: 0.34 });

    // The coin faces the camera and turns about the line that is upright on
    // screen, so it shows both faces in turn.
    this.coin = new THREE.Group();
    this.coin.position.y = LOTUS.float;
    this.coin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(upward, facing), upward, facing));
    this.coinSpin = new THREE.Group();
    // stand the two parts up: faces along z, sign upright along y
    this.coinSpin.add(new THREE.Mesh(buildCoinBody().rotateX(Math.PI / 2), polished), new THREE.Mesh(buildCoinRelief().rotateX(Math.PI / 2), frosted));
    this.coin.add(this.coinSpin);
    this.lotus.add(this.coin);

    // a pool of warm light in the heart of the flower
    const glow = buildGlow();
    const pool = new THREE.Mesh(glow.geometry, new THREE.MeshBasicMaterial({ map: glow.texture, color: PALETTE.rim, opacity: 0.3, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.y = 0.06;
    this.lotus.add(pool);

    this.lotusAssets = [polished, frosted, pool.material, glow.texture, this.studio];
  }

  initDust() {
    const count = 700;
    const size = new THREE.Vector3(4.5, 3.4, 14.5);
    const min = new THREE.Vector3(0, -0.4, -1).addScaledVector(size, -0.5);
    const position = new Float32Array(count * 3);
    const rand = new Float32Array(count * 4);
    const r = this.random;
    for (let i = 0; i < count; i++) {
      position.set([min.x + r() * size.x, min.y + r() * size.y, min.z + r() * size.z], i * 3);
      rand.set([0.003 + r() * 0.006, r(), r(), r() > 0.45 ? r() * 0.4 : 0.6 + r() * 0.4], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    this.dustCount = count;
    this.dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uOpacity: { value: 1 },
        uBoxMin: { value: min },
        uBoxSize: { value: size },
        uWarm: { value: new THREE.Color(PALETTE.particleWarm) },
        uCool: { value: new THREE.Color(PALETTE.particleCool) },
      },
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    this.dust = new THREE.Points(geometry, this.dustMaterial);
    this.dust.frustumCulled = false;
    this.dust.renderOrder = 3;
    this.scene.add(this.dust);
  }

  // Streaks along the track that only show during the journey.
  initWind() {
    const count = 240;
    const position = new Float32Array(count * 6);
    const color = new Float32Array(count * 6);
    const tint = new THREE.Color(PALETTE.windLine);
    const r = this.random;
    for (let i = 0; i < count; i++) {
      const x = lerp(-3.4, 3.2, r());
      const y = lerp(-3.4, 3.4, r());
      const z = lerp(0, 44, r());
      const length = 1 + r() * 2;
      position.set([x, y, z, x, y, z + length], i * 6);
      const strength = 0.25 + r() * 0.75;
      color.set([tint.r * strength, tint.g * strength, tint.b * strength, 0, 0, 0], i * 6);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
    this.windMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    });
    this.wind = new THREE.LineSegments(geometry, this.windMaterial);
    this.wind.frustumCulled = false;
    this.wind.visible = false;
    this.scene.add(this.wind);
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
    this.onPointerMove = (event) => {
      // touch has no hover: a finger that scrolled past must not leave the silk raised
      if (event.pointerType === "touch") {
        this.pointer.inside = false;
        return;
      }
      this.pointer.x = (event.clientX / this.width) * 2 - 1;
      this.pointer.y = -(event.clientY / this.height) * 2 + 1;
      this.pointer.inside = Math.abs(this.pointer.x) <= 1 && Math.abs(this.pointer.y) <= 1;
    };
    this.onPointerLeave = () => {
      this.pointer.inside = false;
    };
    this.onVisibility = () => {
      this.clock = performance.now();
    };
    this.onMeasure = () => this.measureScroll();
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("load", this.onMeasure);
    document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.measureScroll();
    });
    this.resizeObserver.observe(this.container);
    this.resizeObserver.observe(this.scrollElement);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = this.always || entry.isIntersecting;
      if (this.visible) this.clock = performance.now();
    });
    this.intersectionObserver.observe(this.scrollElement);
  }

  // Compile every shader in the background first, so the page never freezes
  // while the scene warms up, then join the shared animation loop.
  async prepare() {
    this.applyEnvironment(this.applyView(0));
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
    this.clock = performance.now();
    this.running = true;
    // gsap's ticker is the one loop the whole page shares (smooth scrolling
    // and the cursor run on it too), so everything moves on the same frame
    gsap.ticker.add(this.tick);
    if (this.reducedMotion) {
      this.state.intro = 1;
      this.state.mist = 0;
    } else {
      // the mist lifts off the ribbons while the camera glides in
      gsap.to(this.state, { intro: 1, duration: SETTINGS.introDuration, ease: "power3.out", delay: 0.2 });
      gsap.to(this.state, { mist: 0, duration: SETTINGS.introDuration * 0.8, ease: "power2.out", delay: 0.2 });
    }
    this.onReady?.();
  }

  // --- moving house ----------------------------------------------------------

  /**
   * Move the whole scene into another pinned container. This is how the
   * footer shows the hero's scene: one scene, one canvas, carried to whichever
   * of the two is on screen, instead of a second copy using memory.
   *
   * @param container     the new element for the canvas to fill
   * @param scrollElement the element whose scroll progress now drives the camera
   * @param frame         { zoom, x, y }: magnify the picture `zoom` times and put
   *                      what was its centre at x, y of the screen (0..1 each).
   *                      Leave it out for the normal, centred view.
   * @param always        true when the container is behind a whole page rather
   *                      than one section: the scene then keeps drawing wherever
   *                      the page is scrolled to.
   */
  attach(container, { scrollElement, frame, always } = {}) {
    if (this.disposed) return;

    // drop out of any journey, straight back to the arches
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,rate,wind,dust,hold,mist");
    Object.assign(s, { u: 0, rate: 0, wind: 0, dust: 1, hold: 0 });
    if (this.running) gsap.to(s, { mist: 0, duration: 1, ease: "power2.out" });
    this.silkUniforms.uSwell.value.z = 0;

    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.container = container;
    this.scrollElement = scrollElement || container;
    this.frame = frame || null;
    this.always = !!always;
    container.appendChild(this.renderer.domElement);
    this.resizeObserver.observe(this.container);
    this.resizeObserver.observe(this.scrollElement);
    this.intersectionObserver.observe(this.scrollElement);

    this.width = 0; // so resize() runs even though the size is probably the same
    this.resize();
    this.measureScroll();
    // start where the scroll already is, rather than gliding there
    this.scroll = this.scrollProgress();
    this.visible = true;
    this.clock = performance.now();
  }

  // --- quality --------------------------------------------------------------

  setQuality(index) {
    this.level = Math.min(Math.max(index, 0), QUALITY.length - 1);
    this.watch.reset();
    if (this.level >= 3) markLowTier(); // a device this slow gets the light page too
    if (this.width) this.applyQuality();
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
    this.dust.geometry.setDrawRange(0, Math.floor(this.dustCount * level.dust));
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
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    const aspect = width / height;

    // The lens is as designed on wide screens. On tall ones it opens up so
    // the arches are not cropped down to a sliver.
    this.lensGain = Math.min(Math.max(1, 1.25 / aspect), 2.3);
    this.lens = 0; // work the lens angle out again on the next frame

    this.camera.aspect = aspect;
    const frame = this.frame;
    if (frame) {
      // draw only a window of a picture `zoom` times larger than the screen
      this.camera.setViewOffset(width * frame.zoom, height * frame.zoom, width * (frame.zoom / 2 - frame.x), height * (frame.zoom / 2 - frame.y), width, height);
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();
    this.applyQuality();
  }

  // Where the scroll section sits on the page. Measured when the layout
  // changes, so the loop itself never has to ask the browser for layout.
  measureScroll() {
    const rect = this.scrollElement.getBoundingClientRect();
    this.scrollTop = rect.top + window.scrollY;
    this.scrollHeight = Math.max(rect.height, 1);
  }

  // 0 at the top of the section, 1 once its bottom edge reaches the top of
  // the screen. Touch screens skip it, the page just scrolls.
  scrollProgress() {
    return this.touch ? 0 : clamp01((window.scrollY - this.scrollTop) / this.scrollHeight);
  }

  // --- camera ---------------------------------------------------------------

  // Places the camera (inside its rig) at progress u along the journey and
  // returns the matching environment.
  applyView(u) {
    const keys = this.keys;
    const camera = this.camera;
    const { position, target, up, matrix, env } = this.tmp;
    let i = 0;
    while (i < keys.length - 2 && u > keys[i + 1].u) i++;
    const k0 = keys[Math.max(i - 1, 0)];
    const k1 = keys[i];
    const k2 = keys[i + 1];
    const k3 = keys[Math.min(i + 2, keys.length - 1)];
    const t = clamp01((u - k1.u) / (k2.u - k1.u));

    catmull(k0.position, k1.position, k2.position, k3.position, t, position);
    catmull(k0.target, k1.target, k2.target, k3.target, t, target);
    catmull(k0.up, k1.up, k2.up, k3.up, t, up).normalize();

    camera.position.copy(position);
    camera.quaternion.setFromRotationMatrix(matrix.lookAt(position, target, up));
    camera.parent.updateMatrixWorld(true);

    const s = smoothstep(0, 1, t);
    // the lens: opened up on tall screens, see resize()
    const lens = Math.atan(halfTan(lerp(k1.lens, k2.lens, s)) * this.lensGain) * 2 * (180 / Math.PI);
    if (Math.abs(lens - this.lens) > 0.005) {
      this.lens = lens;
      camera.fov = lens;
      camera.updateProjectionMatrix();
    }
    env.fog[0] = lerp(k1.fog[0], k2.fog[0], s);
    env.fog[1] = lerp(k1.fog[1], k2.fog[1], s);
    env.u = u;
    return env;
  }

  applyEnvironment(env) {
    const t = this.elapsed;
    const u = env.u;
    const mist = this.state.mist;
    // the mist breathes a little, which keeps the still frame alive
    const breathe = Math.sin(t * 1.5 + 0.5) * 0.11 + Math.sin(t * 2.8 + 1.4) * 0.06 + Math.sin(t * 5.4 + 2.9) * 0.03;
    const sway = Math.sin(t * 1.5 + 0.25) * 0.11 + Math.sin(t * 3.1 + 0.8) * 0.06 + Math.sin(t * 4.8 + 3.2) * 0.03;
    const fog = this.scene.fog;
    // when the mist closes it comes right up to the lens
    fog.near = lerp(env.fog[0] + breathe, 0.02, mist);
    fog.far = lerp(Math.max(env.fog[0] + breathe + 0.05, env.fog[1] + sway), 1.1, mist);

    // the key light swings round behind the camera as it travels
    this.keyLight.position.set(lerp(-87, -100, u), lerp(30, 17, u), lerp(20, 100, u));
    // out of the mist and close to, the gold would flood the frame
    this.silkUniforms.uGlintGain.value = lerp(1, 0.62, smoothstep(0.02, 0.2, u));
  }

  // --- interaction ----------------------------------------------------------

  press() {
    if (this.disposed || this.holding || !this.running) return;
    const s = this.state;
    gsap.killTweensOf(s, "u,rate,wind,dust,hold,mist");
    this.holding = true;
    gsap.to(s, { rate: 1, duration: 0.5, ease: "power2.in" });
    gsap.to(s, { hold: 1, duration: 2, ease: "power2.out" });
    gsap.to(s, { wind: 1, duration: 1.5, ease: "power2.inOut" });
    gsap.to(s, { dust: 0, duration: 6, ease: "power2.out" });
    // pressed again while the mist of the last release is still about
    gsap.to(s, { mist: 0, duration: 0.8, ease: "power2.out" });
  }

  // Letting go: the mist closes over the scene, the camera is carried home
  // behind it, and the mist lifts again on the arches.
  release() {
    if (this.disposed || !this.holding) return;
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,rate,wind,dust,hold,mist");
    s.rate = 0;
    gsap.to(s, { wind: 0, duration: 1.2, ease: "power3.out" });
    gsap.to(s, { dust: 1, duration: 2.4, ease: "power2.inOut" });

    if (s.u < 0.03) {
      gsap.to(s, { u: 0, duration: 1, ease: "power3.out" });
      gsap.to(s, { hold: 0, mist: 0, duration: 1.5, ease: "power2.out" });
      return;
    }

    // the camera coasts on a little way as the mist comes in
    gsap.to(s, { u: Math.min(1, s.u + 0.012), duration: SETTINGS.mistIn, ease: "power1.out" });
    gsap.to(s, {
      mist: 1,
      duration: SETTINGS.mistIn,
      ease: "power2.in",
      onComplete: () => {
        gsap.killTweensOf(s, "u,hold");
        s.u = 0;
        s.hold = 0;
        gsap.to(s, { mist: 0, duration: SETTINGS.mistOut, ease: "power2.out" });
      },
    });
  }

  // The swell: where the pointer's line of sight meets the silk, the silk
  // rises. It follows the pointer and sinks back when the pointer leaves.
  updateSwell(dt) {
    const swell = this.silkUniforms.uSwell.value;
    const { lift, plane, span, ease } = SETTINGS.swell;
    let on = false;
    if (this.pointer.inside && !this.holding && this.state.u < 0.002 && !this.reducedMotion) {
      const { origin, ray } = this.tmp;
      this.camera.getWorldPosition(origin);
      ray.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(origin).normalize();
      // only a line of sight that comes down onto the ribbons can touch them
      if (ray.y < -0.02) {
        const reach = (plane - origin.y) / ray.y;
        const x = origin.x + ray.x * reach;
        const z = Math.min(Math.max(origin.z + ray.z * reach, span[0]), span[1]);
        const follow = swell.z < 0.003 ? 1 : damp(ease, dt); // a fresh swell starts under the pointer
        swell.x += (x - swell.x) * follow;
        swell.y += (z - swell.y) * follow;
        on = true;
      }
    }
    swell.z += ((on ? lift : 0) - swell.z) * damp(on ? 0.05 : 0.025, dt);
    if (!on && swell.z < 1e-4) swell.z = 0;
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
    const s = this.state;
    const t = this.elapsed;
    const motion = this.reducedMotion ? 0 : 1;

    if (this.holding) s.u = Math.min(1, s.u + (dt * s.rate) / SETTINGS.holdDuration);

    // scroll: the camera sinks and turns as the hero scrolls away
    this.scroll += (this.scrollProgress() - this.scroll) * damp(SETTINGS.scrollEase, dt);
    const drift = this.scroll * (1 - s.hold) * motion;

    // pointer: eases in very slowly and fades out as the camera travels off
    const reach = Math.max(0.1, 1 - s.u) * lerp(SETTINGS.parallax, SETTINGS.parallaxHold, s.hold) * motion;
    const ease = damp(SETTINGS.parallaxEase, dt);
    this.look.x += (this.pointer.x * reach - this.look.x) * ease;
    this.look.y += (this.pointer.y * reach - this.look.y) * ease;

    // intro: the camera glides in from a little further back
    this.rig.rotation.set(this.look.y, this.look.x + drift * SETTINGS.scrollTurn, 0);
    this.rig.position.set(drift * SETTINGS.scrollShift, -drift * SETTINGS.scrollDrop, -(1 - s.intro) * SETTINGS.introBack);

    this.applyEnvironment(this.applyView(s.u));
    this.updateSwell(dt);

    // the coin turns and bobs in the lotus
    this.coinSpin.rotation.y += SETTINGS.coinSpin * dt * motion;
    this.coin.position.y = LOTUS.float + Math.sin(t * 0.9) * SETTINGS.coinBob * motion;

    // lights shimmer slightly out of phase with each other
    for (let i = 0; i < this.lights.length; i++) {
      const phase = i * 1.7;
      this.lights[i].intensity = this.lightBase[i] * (0.86 + 0.14 * Math.sin(t * 0.6 + phase) * Math.cos(t * 1.1 + phase * 0.5));
    }

    this.silkUniforms.uTime.value = t * motion;
    this.dustMaterial.uniforms.uTime.value = t;
    this.dustMaterial.uniforms.uOpacity.value = s.dust * s.intro * (1 - s.mist);
    this.dustMaterial.uniforms.uScale.value = ((this.height * this.pixelRatio) / (2 * halfTan(this.lens))) * (this.frame ? this.frame.zoom : 1);
    this.dust.visible = this.dustMaterial.uniforms.uOpacity.value > 0.002;
    this.windMaterial.opacity = s.wind * 0.5 * smoothstep(0.14, 0.26, s.u) * (1 - 0.7 * smoothstep(0.86, 1, s.u)) * (1 - s.mist);
    this.wind.visible = this.windMaterial.opacity > 0.002;

    // at its thickest the mist hides the picture altogether (the page behind
    // the canvas is the same navy), which covers the camera's trip home
    const veil = this.running && s.intro >= 1 ? smoothstep(0.55, 1, s.mist) : 0;
    if (Math.abs(veil - this.veil) > 0.002 || (veil === 0 && this.veil !== 0)) {
      this.veil = veil;
      this.renderer.domElement.style.opacity = String(1 - veil);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    gsap.ticker.remove(this.tick);
    gsap.killTweensOf(this.state);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("load", this.onMeasure);
    document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();

    this.scene.traverse((object) => {
      object.geometry?.dispose();
    });
    [this.silkMaterial, this.dustMaterial, this.windMaterial, ...this.lotusAssets].forEach((asset) => asset.dispose());
    this.backdrop.dispose();
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    if (typeof window !== "undefined" && window.__silkScene === this) delete window.__silkScene;
  }
}
