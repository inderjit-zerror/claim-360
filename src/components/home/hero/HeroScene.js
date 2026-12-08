import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import HalfBloomPass from "../shared/HalfBloomPass";
import { LoadWatch, isSoftwareRenderer, markLowTier, pickQuality, saveQuality } from "../shared/quality";
import { PALETTE, SETTINGS } from "./config";
import LensPass from "./LensPass";
import { MONEY, buildCoinBody, buildCoinRelief, buildGlow, buildInlayGeometry, buildPlinthGeometry, buildRingGeometry, buildStudio } from "./money";
import { HUB, PLINTH, RIBBONS, buildCenterline, buildRibbonGeometry, buildLightGeometry, buildPickGeometry, clamp01, smoothstep } from "./ribbons";
import { ribbonVertexHead, ribbonVertexBody, ribbonFragmentHead, ribbonFragmentBody, goldFragmentHead, goldFragmentBody, lightVertex, lightFragment, dustVertex, dustFragment } from "./shaders";

const lerp = (a, b, t) => a + (b - a) * t;
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);

// Camera path for the click-and-hold: lift off the arches, tip over to look
// straight down, skim the length of the track, then swing down beside the
// coin that floats at the far end.
// [progress, camera position, point it looks at, which way is up, fog near/far]
const FLIGHT = [
  [0.0, [-0.83, 0.17, -3.71], [0.18, -0.66, 0.07], [0, 1, 0], [3.5, 5]],
  [0.09, [-0.62, 1.75, -1.9], [0.1, -1.05, 0.9], [0, 1, 0], [3.5, 6]],
  [0.18, [-0.1, 1.25, 2.1], [0.12, -4.2, 3.3], [0.15, 0.3, 0.94], [3, 5.6]],
  [0.34, [-1.95, 5.2, 8.5], [0.25, 0.9, 9.3], [0.72, 0.42, 0.55], [3.6, 6.4]],
  [0.52, [0.22, 2.9, 20], [0.2, -3, 20.05], [0.25, 0, 0.97], [4.25, 6.6]],
  [0.7, [0.45, 3.7, 31], [0.2, -3, 31.05], [0, 0, 1], [4.4, 7.8]],
  [0.86, [-1.6, 5.2, 36.6], [0.05, -2.3, 38], [0.45, 0.1, 0.89], [6.4, 10.5]],
  [1.0, [-9.78, 2.74, 41.78], [0.1, -1.94, 38.2], [0, 1, 0], [11.8, 17]],
];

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

export default class HeroScene {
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

    // u: progress along the fly-through, uB: the same for the lens camera,
    // hold: 0..1 while the pointer is held (cancels the scroll offset)
    this.state = { u: 0, uB: 0, lens: 0, rate: 0, wind: 0, dust: 1, intro: 0, hold: 0 };
    this.holding = false;
    this.elapsed = 0;
    this.visible = true;
    this.scroll = 0;
    this.scrollTop = 0;
    this.scrollHeight = 1;
    this.pointer = { x: 0, y: 0, inside: false };
    this.look = { x: 0, y: 0 };
    this.hovered = null;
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
      matrix: new THREE.Matrix4(),
      hits: [],
      env: { fog: [0, 0], u: 0 },
    };

    this.initRenderer();
    this.initScene();
    this.initRibbons();
    this.initMoney();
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
  // that sink into the fog show up against it as dark silhouettes.
  makeBackdrop() {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(size * 0.36, size * 0.56, 0, size * 0.36, size * 0.56, size * 0.8);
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

    // The cameras hang off rigs that sit at the scene origin. Pointer, scroll
    // and the intro move the rig, the fly-through moves the camera inside it.
    this.camera = new THREE.PerspectiveCamera(SETTINGS.fov, 1, 0.05, 200);
    this.lensCamera = this.camera.clone();
    this.rig = new THREE.Group();
    this.lensRig = new THREE.Group();
    this.rig.add(this.camera);
    this.lensRig.add(this.lensCamera);
    this.scene.add(this.rig, this.lensRig);

    this.keys = FLIGHT.map(([u, position, target, up, fog]) => ({
      u,
      position: new THREE.Vector3(...position),
      target: new THREE.Vector3(...target),
      up: new THREE.Vector3(...up).normalize(),
      fog,
    }));

    // One hard light from the left picks out the walls of the ribbons. A dim
    // sky light and two small lamps (over the track and the coins) fill in the
    // rest. All of them are cheap to shade.
    this.keyLight = new THREE.DirectionalLight(PALETTE.keyLight, 6);
    this.keyLight.position.set(-87, 30, 20);
    const sky = new THREE.HemisphereLight(PALETTE.areaLight, PALETTE.background, 0.22);
    const track = new THREE.PointLight(PALETTE.areaLight, 46, 17, 2);
    track.position.set(0, 3.2, 26);
    const hub = new THREE.PointLight(PALETTE.areaLight, 7, 9, 2);
    hub.position.set(HUB.x - 0.7, HUB.y + 2.6, HUB.z + 0.3);
    this.lights = [this.keyLight, sky, track, hub];
    this.lightBase = this.lights.map((light) => light.intensity);
    this.scene.add(this.keyLight, sky, track, hub);
  }

  initRibbons() {
    this.ribbonUniforms = {
      uCrestColor: { value: new THREE.Color(PALETTE.rim) },
      uCrestGain: { value: 1 },
      uCrest: { value: new THREE.Vector4(0.68, 0.24, 10.8, 1.5) },
      uGrain: { value: SETTINGS.grain },
    };
    // Lambert shading: the ribbons are fully matte, so this looks the same as
    // a physically based material at a fraction of the cost.
    this.ribbonMaterial = new THREE.MeshLambertMaterial({ color: PALETTE.ribbon, side: THREE.DoubleSide });
    this.ribbonMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.ribbonUniforms);
      shader.vertexShader = ribbonVertexHead + shader.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\n${ribbonVertexBody}`);
      shader.fragmentShader = ribbonFragmentHead + shader.fragmentShader.replace("#include <opaque_fragment>", `${ribbonFragmentBody}\n#include <opaque_fragment>`);
    };

    this.lightMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(PALETTE.pulse) },
        uIntensity: { value: 0 },
        uSpeed: { value: 0.19 },
        uTravel: { value: 0.8 },
        uSize: { value: 0.025 },
        uSoft: { value: 0.015 },
        uMaxDepth: { value: 7.5 },
      },
      vertexShader: lightVertex,
      fragmentShader: lightFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });

    const pickMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const r = this.random;
    this.ribbons = RIBBONS.map((def) => {
      const line = buildCenterline(def);
      const holder = new THREE.Group();
      const mesh = new THREE.Mesh(buildRibbonGeometry(line), this.ribbonMaterial);
      const strip = new THREE.Mesh(buildLightGeometry(line, [r(), r(), r()]), this.lightMaterial);
      strip.renderOrder = 2;
      mesh.frustumCulled = false;
      strip.frustumCulled = false;
      holder.add(mesh, strip);
      this.scene.add(holder);
      return {
        def,
        holder,
        // never drawn and never added to the scene: it only answers "is the
        // pointer on this ribbon?", at its resting position
        pick: def.hover ? new THREE.Mesh(buildPickGeometry(line), pickMaterial) : null,
        lift: 0,
        phase: new THREE.Vector3(r(), r(), r()).multiplyScalar(Math.PI * 2),
        freq: new THREE.Vector3(0.8 + r() * 0.4, 0.8 + r() * 0.4, 0.8 + r() * 0.4),
      };
    });
    this.hoverRibbons = this.ribbons.filter((ribbon) => ribbon.def.hover);
    this.pickMaterial = pickMaterial;
    this.raycaster = new THREE.Raycaster();
  }

  // The far end of the track: a dark plinth the ribbons run into, and above it
  // one gold rupee coin with three fine rings turning around it (see money.js).
  initMoney() {
    const { coin, rings } = MONEY;
    this.money = new THREE.Group();
    this.money.position.copy(PLINTH);
    this.scene.add(this.money);

    // The camera's own axes where the fly-through ends: the coin is turned,
    // and its reflections are lit, for that view.
    const last = this.keys[this.keys.length - 1];
    const forward = new THREE.Vector3().subVectors(last.target, last.position).normalize();
    const right = new THREE.Vector3().crossVectors(forward, last.up).normalize();
    const upward = new THREE.Vector3().crossVectors(right, forward);
    const facing = forward.clone().negate();

    this.studio = buildStudio(this.renderer, Math.atan2(facing.x, facing.z), { room: PALETTE.studioRoom, warm: PALETTE.studioWarm, cool: PALETTE.studioCool });
    this.goldUniforms = { uGrain: this.ribbonUniforms.uGrain, uPeak: { value: SETTINGS.goldPeak } };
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
    const stone = metal({ color: PALETTE.plinth, metalness: 0.55, roughness: 0.32, envMapIntensity: 0.9 });
    const hairline = new THREE.MeshBasicMaterial({ color: PALETTE.hairline });
    const glow = buildGlow();
    const pool = new THREE.MeshBasicMaterial({ map: glow.texture, color: PALETTE.rim, opacity: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    this.moneyAssets = [polished, frosted, stone, hairline, pool, glow.texture, this.studio];

    this.money.add(new THREE.Mesh(buildPlinthGeometry(), stone), new THREE.Mesh(buildInlayGeometry(), hairline), new THREE.Mesh(glow.geometry, pool));

    // The coin faces the camera and turns about the line that is upright on
    // screen, so it shows both faces in turn.
    this.heroCoin = new THREE.Group();
    this.heroCoin.position.set(0, coin.float, 0);
    this.heroCoin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(upward, facing), upward, facing));
    this.heroSpin = new THREE.Group();
    // stand the two parts up: faces along z, sign upright along y
    this.heroSpin.add(new THREE.Mesh(buildCoinBody().rotateX(Math.PI / 2), polished), new THREE.Mesh(buildCoinRelief().rotateX(Math.PI / 2), frosted));
    this.heroCoin.add(this.heroSpin);

    // The rings tumble slowly, each at its own pace, around the coin.
    this.orbits = rings.map((def) => {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(buildRingGeometry(def), polished);
      pivot.add(mesh);
      this.heroCoin.add(pivot);
      return { def, pivot, mesh };
    });
    this.money.add(this.heroCoin);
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

  // Streaks along the track that only show during the fly-through.
  initWind() {
    const count = 240;
    const position = new Float32Array(count * 6);
    const color = new Float32Array(count * 6);
    const tint = new THREE.Color(PALETTE.windLine);
    const r = this.random;
    for (let i = 0; i < count; i++) {
      const x = lerp(-3.2, 3.4, r());
      const y = lerp(-2.6, 5.6, r());
      const z = lerp(0, 46, r());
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

    this.lensPass = new LensPass(this.scene, this.lensCamera, {
      rimColor: PALETTE.lensRim,
      before: () => this.applyEnvironment(this.applyView(this.state.uB, this.lensCamera)),
      after: () => this.applyEnvironment(this.applyView(this.state.u, this.camera)),
    });
    this.composer.addPass(this.lensPass);

    const { strength, radius, threshold } = SETTINGS.bloom;
    this.bloomPass = new HalfBloomPass(new THREE.Vector2(1, 1), strength, radius, threshold);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  addEvents() {
    this.onPointerMove = (event) => {
      // touch has no hover: a finger that scrolled past must not leave a ribbon raised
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
    this.applyEnvironment(this.applyView(0, this.camera));
    try {
      // compile for the off-screen target the scene is really drawn to
      this.renderer.setRenderTarget(this.composer.renderTarget1);
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      // older browsers: the shaders simply compile on the first frame instead
    }
    if (this.disposed) return;
    this.renderer.setRenderTarget(null);
    this.lensPass.warmUp(this.renderer);
    this.measureScroll();
    this.clock = performance.now();
    this.running = true;
    // gsap's ticker is the one loop the whole page shares (smooth scrolling
    // and the cursor run on it too), so everything moves on the same frame
    gsap.ticker.add(this.tick);
    if (this.reducedMotion) {
      this.state.intro = 1;
    } else {
      gsap.to(this.state, { intro: 1, duration: SETTINGS.introDuration, ease: "power4.out", delay: 0.2 });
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
   *                      the page is scrolled to, instead of only while
   *                      scrollElement is on screen.
   */
  attach(container, { scrollElement, frame, always } = {}) {
    if (this.disposed) return;

    // drop out of any fly-through, straight back to the arches
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,uB,lens,rate,wind,dust,hold");
    Object.assign(s, { u: 0, uB: 0, lens: 0, rate: 0, wind: 0, dust: 1, hold: 0 });
    if (this.lensPass.enabled) this.lensPass.end();
    this.hovered = null;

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
    this.scroll = this.touch ? 0 : clamp01((window.scrollY - this.scrollTop) / this.scrollHeight);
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

    // The lens is fixed on wide screens. On tall ones it opens up so the
    // arches are not cropped down to a sliver.
    const baseTan = Math.tan(THREE.MathUtils.degToRad(SETTINGS.fov / 2));
    const tan = Math.min(Math.max(baseTan, (baseTan * 1.25) / aspect), Math.tan(THREE.MathUtils.degToRad(13)));
    this.fov = THREE.MathUtils.radToDeg(Math.atan(tan)) * 2;
    this.fovScale = 1 / (2 * tan);

    this.camera.aspect = this.lensCamera.aspect = aspect;
    this.camera.fov = this.lensCamera.fov = this.fov;
    const frame = this.frame;
    for (const camera of [this.camera, this.lensCamera]) {
      if (frame) {
        // draw only a window of a picture `zoom` times larger than the screen
        camera.setViewOffset(width * frame.zoom, height * frame.zoom, width * (frame.zoom / 2 - frame.x), height * (frame.zoom / 2 - frame.y), width, height);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
    }
    this.applyQuality();
  }

  // Where the scroll section sits on the page. Measured when the layout
  // changes, so the loop itself never has to ask the browser for layout.
  measureScroll() {
    const rect = this.scrollElement.getBoundingClientRect();
    this.scrollTop = rect.top + window.scrollY;
    this.scrollHeight = Math.max(rect.height, 1);
  }

  // --- camera ---------------------------------------------------------------

  // Places a camera (inside its rig) at progress u along the fly-through and
  // returns the matching environment.
  applyView(u, camera) {
    const keys = this.keys;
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
    env.fog[0] = lerp(k1.fog[0], k2.fog[0], s);
    env.fog[1] = lerp(k1.fog[1], k2.fog[1], s);
    env.u = u;
    return env;
  }

  applyEnvironment(env) {
    const t = this.elapsed;
    const u = env.u;
    // the fog breathes a little, which keeps the still frame alive
    const breathe = Math.sin(t * 1.5 + 0.5) * 0.11 + Math.sin(t * 2.8 + 1.4) * 0.06 + Math.sin(t * 5.4 + 2.9) * 0.03;
    const sway = Math.sin(t * 1.5 + 0.25) * 0.11 + Math.sin(t * 3.1 + 0.8) * 0.06 + Math.sin(t * 4.8 + 3.2) * 0.03;
    const fog = this.scene.fog;
    fog.near = env.fog[0] + breathe;
    fog.far = Math.max(fog.near + 0.05, env.fog[1] + sway);

    // the key light swings round behind the camera as it travels
    this.keyLight.position.set(lerp(-87, -100, u), lerp(30, 17, u), lerp(20, 100, u));

    // at the arches the pulses stop where the fog takes over; in flight they run free
    this.lightMaterial.uniforms.uMaxDepth.value = lerp(7.5, 60, smoothstep(0.25, 0.55, u));
    // seen from above and out of the fog the crest glow would flood the frame
    this.ribbonUniforms.uCrestGain.value = lerp(1.45, 0.35, smoothstep(0, 0.07, u));
  }

  // --- interaction ----------------------------------------------------------

  press() {
    if (this.disposed || this.holding || !this.running) return;
    const s = this.state;
    gsap.killTweensOf(s, "u,uB,lens,rate,wind,dust,hold");
    if (this.lensPass.enabled) {
      // pressed again mid-transition: carry on from where the lens camera is
      s.u = s.uB;
      this.lensPass.end();
    }
    this.holding = true;
    this.hovered = null;
    gsap.to(s, { rate: 1, duration: 0.5, ease: "power2.in" });
    gsap.to(s, { hold: 1, duration: 2, ease: "power2.out" });
    gsap.to(s, { wind: 1, duration: 1.5, ease: "power2.inOut" });
    gsap.to(s, { dust: 0, duration: 6, ease: "power2.out" });
  }

  release() {
    if (this.disposed || !this.holding) return;
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,uB,lens,rate,wind,dust,hold");
    s.rate = 0;
    gsap.to(s, { wind: 0, duration: 1.5, ease: "power4.out" });
    gsap.to(s, { dust: 1, duration: 2, ease: "power2.inOut" });
    gsap.to(s, { hold: 0, duration: 1.75, delay: 0.3, ease: "power2.out" });

    if (s.u < 0.03) {
      gsap.to(s, { u: 0, duration: 1, ease: "power3.out" });
      return;
    }

    // drift back a little, then fall home through the lens
    const from = s.u;
    s.uB = from;
    s.lens = 0;
    gsap.to(s, { u: Math.max(0, from - SETTINGS.rewind), duration: 1.5, ease: "power4.out" });
    gsap.to(s, { uB: 0, duration: 3, ease: "power4.out" });
    gsap.to(s, {
      lens: 1,
      delay: 0.3,
      duration: 1.75,
      ease: "power2.out",
      onStart: () => this.lensPass.begin(),
      onComplete: () => {
        gsap.killTweensOf(s, "u,uB");
        s.u = s.uB;
        this.lensPass.end();
        gsap.to(s, { u: 0, duration: 1.2, ease: "power2.out" });
      },
    });
  }

  // How far along the pointer ray this ribbon's pick strip is, or -1 for a miss.
  hitDistance(ribbon) {
    const hits = this.tmp.hits;
    hits.length = 0;
    ribbon.pick.raycast(this.raycaster, hits);
    let nearest = -1;
    for (let i = 0; i < hits.length; i++) {
      if (nearest < 0 || hits[i].distance < nearest) nearest = hits[i].distance;
    }
    return nearest;
  }

  // Which ribbon is under the pointer. Each ribbon is tested where it is
  // currently drawn. The one already raised is also tested where it rests,
  // so rising out from under a still pointer does not make it drop again.
  updateHover() {
    if (!this.pointer.inside || this.holding || this.state.u > 0.002) {
      this.hovered = null;
      return;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const ray = this.raycaster.ray;
    const origin = this.tmp.origin.copy(ray.origin);
    let best = null;
    let bestDistance = Infinity;
    for (const ribbon of this.hoverRibbons) {
      // moving the ray back by the ribbon's offset is the same as moving the ribbon
      ray.origin.copy(origin).sub(ribbon.holder.position);
      let distance = this.hitDistance(ribbon);
      if (distance < 0 && ribbon === this.hovered) {
        ray.origin.copy(origin);
        distance = this.hitDistance(ribbon);
      }
      if (distance >= 0 && distance < bestDistance) {
        best = ribbon;
        bestDistance = distance;
      }
    }
    ray.origin.copy(origin);
    this.hovered = best;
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
    // the release transition draws the scene twice for a moment; do not judge by it
    if (this.probe && !this.lensPass.enabled) {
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

    // scroll: 0 at the top of the hero, 1 once its bottom edge reaches the
    // top of the screen. Touch screens skip it, the page just scrolls.
    const progress = this.touch ? 0 : clamp01((window.scrollY - this.scrollTop) / this.scrollHeight);
    this.scroll += (progress - this.scroll) * damp(SETTINGS.scrollEase, dt);
    const drift = this.scroll * (1 - s.hold) * motion;

    // pointer: eases in very slowly and fades out as the camera flies off
    const reach = Math.max(0.1, 1 - s.u) * lerp(SETTINGS.parallax, SETTINGS.parallaxHold, s.hold) * motion;
    const ease = damp(SETTINGS.parallaxEase, dt);
    this.look.x += (this.pointer.x * reach - this.look.x) * ease;
    this.look.y += (this.pointer.y * reach - this.look.y) * ease;

    const turn = this.look.x + drift * SETTINGS.scrollTurn;
    const shift = drift * SETTINGS.scrollShift;
    const drop = (1 - s.intro) * SETTINGS.introDrop - drift * SETTINGS.scrollDrop;
    this.rig.rotation.set(this.look.y, turn, 0);
    this.rig.position.set(shift, drop, 0);
    this.lensRig.rotation.set(this.look.y, turn, 0);
    this.lensRig.position.set(shift, drop, 0);

    // ribbons: a slow sideways drift, and the one under the pointer rises
    const amplitude = SETTINGS.floatAmplitude * motion;
    const ft = t * SETTINGS.floatSpeed;
    const easeIn = damp(SETTINGS.hoverEaseIn, dt);
    const easeOut = damp(SETTINGS.hoverEaseOut, dt);
    for (let i = 0; i < this.hoverRibbons.length; i++) {
      const ribbon = this.hoverRibbons[i];
      const hovered = ribbon === this.hovered;
      ribbon.lift += ((hovered ? SETTINGS.hoverLift : 0) - ribbon.lift) * (hovered ? easeIn : easeOut);
      if (!hovered && ribbon.lift < 1e-4) ribbon.lift = 0;
      ribbon.holder.position.set(Math.sin(ft * ribbon.freq.x + ribbon.phase.x) * amplitude, ribbon.lift, Math.sin(ft * ribbon.freq.z + ribbon.phase.z) * amplitude);
    }
    this.heroSpin.rotation.y += SETTINGS.coinSpin * dt * motion;
    this.heroCoin.position.y = MONEY.coin.float + Math.sin(t * 0.9) * SETTINGS.coinBob * motion;
    for (let i = 0; i < this.orbits.length; i++) {
      const { def, pivot, mesh } = this.orbits[i];
      pivot.rotation.set(def.tilt[0] + t * def.tumble[0] * motion, def.tilt[1] + t * def.tumble[1] * motion, 0);
      mesh.rotation.z = t * def.travel * motion;
    }

    // lights shimmer slightly out of phase with each other
    for (let i = 0; i < this.lights.length; i++) {
      const phase = i * 1.7;
      this.lights[i].intensity = this.lightBase[i] * (0.86 + 0.14 * Math.sin(t * 0.6 + phase) * Math.cos(t * 1.1 + phase * 0.5));
    }

    this.applyEnvironment(this.applyView(s.u, this.camera));
    this.updateHover();

    this.lightMaterial.uniforms.uTime.value = t;
    this.lightMaterial.uniforms.uIntensity.value = 2.6 * s.intro; // no pulses before the arches are revealed
    this.dustMaterial.uniforms.uTime.value = t;
    this.dustMaterial.uniforms.uOpacity.value = s.dust * s.intro;
    this.dustMaterial.uniforms.uScale.value = this.height * this.pixelRatio * this.fovScale * (this.frame ? this.frame.zoom : 1);
    this.dust.visible = s.dust > 0.002;
    this.windMaterial.opacity = s.wind * 0.5 * smoothstep(0.26, 0.38, s.u) * (1 - 0.7 * smoothstep(0.84, 1, s.u));
    this.wind.visible = this.windMaterial.opacity > 0.002;
    this.lensPass.radius = s.lens;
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
    this.hoverRibbons.forEach((ribbon) => ribbon.pick.geometry.dispose());
    [this.ribbonMaterial, this.lightMaterial, this.dustMaterial, this.windMaterial, this.pickMaterial, ...this.moneyAssets].forEach((asset) => asset.dispose());
    this.backdrop.dispose();
    this.lensPass.dispose();
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
