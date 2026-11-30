import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

import { PALETTE, SETTINGS } from "./config";
import LensPass from "./LensPass";
import { HUB, RIBBONS, buildCenterline, buildRingLine, buildRibbonGeometry, buildLightGeometry, clamp01, smoothstep } from "./ribbons";
import { ribbonVertexHead, ribbonVertexBody, ribbonFragmentHead, ribbonFragmentBody, lightVertex, lightFragment, dustVertex, dustFragment } from "./shaders";

const lerp = (a, b, t) => a + (b - a) * t;
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);

// Camera path for the click-and-hold: lift off the arches, tip over to look
// straight down, skim the length of the track and stop above the hub.
// [progress, camera position, point it looks at, which way is up, fog near/far]
const FLIGHT = [
  [0.0, [-0.83, 0.17, -3.71], [0.18, -0.66, 0.07], [0, 1, 0], [3.5, 5]],
  [0.09, [-0.62, 1.75, -1.9], [0.1, -1.05, 0.9], [0, 1, 0], [3.5, 6]],
  [0.18, [-0.1, 1.25, 2.1], [0.12, -4.2, 3.3], [0.15, 0.3, 0.94], [3, 5.6]],
  [0.34, [-1.95, 5.2, 8.5], [0.25, 0.9, 9.3], [0.72, 0.42, 0.55], [3.6, 6.4]],
  [0.52, [0.22, 2.9, 20], [0.2, -3, 20.05], [0.25, 0, 0.97], [4.25, 6.6]],
  [0.7, [0.45, 3.7, 31], [0.2, -3, 31.05], [0, 0, 1], [4.4, 7.8]],
  [0.86, [-1.6, 5.2, 36.6], [0.05, -2.3, 38], [0.45, 0.1, 0.89], [6.4, 10.5]],
  [1.0, [-3.6, 5.4, 37.4], [0.1, -2.15, 38.2], [0.62, 0.2, 0.76], [8, 13]],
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

function catmull(p0, p1, p2, p3, t, out) {
  const t2 = t * t;
  const t3 = t2 * t;
  const f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
  return out.set(f(p0.x, p1.x, p2.x, p3.x), f(p0.y, p1.y, p2.y, p3.y), f(p0.z, p1.z, p2.z, p3.z));
}

export default class HeroScene {
  /**
   * @param container     element the canvas fills
   * @param scrollElement element whose scroll progress drives the camera
   */
  constructor(container, { scrollElement, onReady } = {}) {
    this.container = container;
    this.scrollElement = scrollElement || container;
    this.onReady = onReady;
    this.disposed = false;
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
    this.pointer = { x: 0, y: 0, inside: false };
    this.look = { x: 0, y: 0 };
    this.hovered = null;

    this.tmp = {
      position: new THREE.Vector3(),
      target: new THREE.Vector3(),
      up: new THREE.Vector3(),
      matrix: new THREE.Matrix4(),
      env: { fog: [0, 0], u: 0 },
    };

    this.initRenderer();
    this.initScene();
    this.initRibbons();
    this.initHub();
    this.initDust();
    this.initWind();
    this.initPost();
    this.addEvents();
    this.resize();

    // warm up the shaders, then start
    this.applyEnvironment(this.applyView(0, this.camera), this.camera);
    this.renderer.compile(this.scene, this.camera);
    this.clock = performance.now();
    this.frame = requestAnimationFrame(this.tick);
    this.start();
  }

  // --- setup ----------------------------------------------------------------

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.setClearColor(PALETTE.background, 1);
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, SETTINGS.maxPixelRatio);
    this.renderer.setPixelRatio(this.pixelRatio);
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

    // One hard light from the left picks out the walls of the ribbons, three
    // soft panels fill in the valley, the track and the hub.
    RectAreaLightUniformsLib.init();
    this.keyLight = new THREE.DirectionalLight(PALETTE.keyLight, 6);
    this.keyLight.position.set(-87, 30, 20);
    const valley = new THREE.RectAreaLight(PALETTE.areaLight, 4.4, 0.8, 1.5);
    valley.position.set(-0.27, -0.97, 5.63);
    valley.rotation.set(0.21, -2.46, -0.01);
    const track = new THREE.RectAreaLight(PALETTE.areaLight, 48, 1.7, 1);
    track.position.set(0, 0.94, 26);
    track.rotation.set(-1.5, 0, 0);
    const hub = new THREE.RectAreaLight(PALETTE.areaLight, 5, 2.4, 2.4);
    hub.position.set(HUB.x - 0.7, HUB.y + 2.4, HUB.z + 0.3);
    hub.lookAt(HUB);
    this.lights = [this.keyLight, valley, track, hub].map((light) => ({ light, base: light.intensity }));
    this.scene.add(this.keyLight, valley, track, hub);
  }

  initRibbons() {
    this.ribbonUniforms = {
      uCrestColor: { value: new THREE.Color(PALETTE.rim) },
      uCrestGain: { value: 1 },
      uCrest: { value: new THREE.Vector4(0.68, 0.24, 10.8, 1.5) },
      uGrain: { value: SETTINGS.grain },
    };
    this.ribbonMaterial = new THREE.MeshStandardMaterial({ color: PALETTE.ribbon, roughness: 1, metalness: 0, side: THREE.DoubleSide });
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

    const r = this.random;
    this.ribbons = RIBBONS.map((def) => {
      const line = buildCenterline(def);
      const holder = new THREE.Group();
      const mesh = new THREE.Mesh(buildRibbonGeometry(line), this.ribbonMaterial);
      const strip = new THREE.Mesh(buildLightGeometry(line, [r(), r(), r()]), this.lightMaterial);
      strip.renderOrder = 2;
      strip.frustumCulled = false;
      holder.add(mesh, strip);
      this.scene.add(holder);
      return {
        def,
        holder,
        mesh,
        lift: 0,
        phase: new THREE.Vector3(r(), r(), r()).multiplyScalar(Math.PI * 2),
        freq: new THREE.Vector3(0.8 + r() * 0.4, 0.8 + r() * 0.4, 0.8 + r() * 0.4),
      };
    });
    this.pickable = this.ribbons.filter((ribbon) => ribbon.def.hover).map((ribbon) => ribbon.mesh);
    this.raycaster = new THREE.Raycaster();
  }

  // The far end of the track: an axle through the coils and a few open hoops
  // that turn slowly around it.
  initHub() {
    this.hub = new THREE.Group();
    this.hub.position.copy(HUB);
    this.scene.add(this.hub);
    this.spinners = [];

    const add = (radius, width, x, arc = 360, speed = 0) => {
      const mesh = new THREE.Mesh(buildRibbonGeometry(buildRingLine(radius, width, 0.04, arc)), this.ribbonMaterial);
      mesh.position.x = x - HUB.x;
      mesh.rotation.x = this.random() * Math.PI * 2;
      this.hub.add(mesh);
      if (speed) this.spinners.push({ mesh, speed });
    };

    add(0.1, 1.3, 0.12); // axle
    add(0.24, 0.1, -0.52);
    add(0.2, 0.1, 0.72);
    add(0.95, 0.07, -0.5, 300, 0.22);
    add(1.06, 0.05, 0.7, 250, -0.18);
    add(0.6, 0.06, -0.52, 280, -0.34);
    add(0.5, 0.06, 0.72, 290, 0.4);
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
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.lensPass = new LensPass(this.scene, this.lensCamera, {
      rimColor: PALETTE.lensRim,
      before: () => this.applyEnvironment(this.applyView(this.state.uB, this.lensCamera), this.lensCamera),
      after: () => this.applyEnvironment(this.applyView(this.state.u, this.camera), this.camera),
    });
    this.composer.addPass(this.lensPass);

    const { strength, radius, threshold } = SETTINGS.bloom;
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), strength, radius, threshold);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  addEvents() {
    this.onPointerMove = (event) => {
      const rect = this.container.getBoundingClientRect();
      this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointer.inside = Math.abs(this.pointer.x) <= 1 && Math.abs(this.pointer.y) <= 1;
    };
    this.onPointerLeave = () => {
      this.pointer.inside = false;
    };
    this.onVisibility = () => {
      this.clock = performance.now();
    };
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
    document.addEventListener("visibilitychange", this.onVisibility);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
    });
    this.intersectionObserver.observe(this.scrollElement);
  }

  start() {
    if (this.reducedMotion) {
      this.state.intro = 1;
    } else {
      gsap.to(this.state, { intro: 1, duration: SETTINGS.introDuration, ease: "power4.out", delay: 0.2 });
    }
    this.onReady?.();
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

    for (const camera of [this.camera, this.lensCamera]) {
      camera.aspect = aspect;
      camera.fov = this.fov;
      camera.updateProjectionMatrix();
    }
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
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
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();

    const s = smoothstep(0, 1, t);
    env.fog[0] = lerp(k1.fog[0], k2.fog[0], s);
    env.fog[1] = lerp(k1.fog[1], k2.fog[1], s);
    env.u = u;
    return env;
  }

  applyEnvironment(env, camera) {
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
    if (this.disposed || this.holding) return;
    const s = this.state;
    gsap.killTweensOf(s, "u,uB,lens,rate,wind,dust,hold");
    if (this.lensPass.enabled) {
      // pressed again mid-transition: carry on from where the lens camera is
      s.u = s.uB;
      this.lensPass.enabled = false;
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
      onStart: () => {
        this.lensPass.enabled = true;
      },
      onComplete: () => {
        gsap.killTweensOf(s, "u,uB");
        s.u = s.uB;
        this.lensPass.enabled = false;
        gsap.to(s, { u: 0, duration: 1.2, ease: "power2.out" });
      },
    });
  }

  updateHover() {
    if (!this.pointer.inside || this.holding || this.state.u > 0.002) {
      this.hovered = null;
      return;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.pickable, false)[0];
    this.hovered = hit ? this.ribbons.find((ribbon) => ribbon.mesh === hit.object) : null;
  }

  // --- loop -----------------------------------------------------------------

  tick = (now) => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.clock) / 1000, 0.05);
    this.clock = now;
    if (!this.visible || document.hidden || dt <= 0) return;
    this.elapsed += dt;
    this.update(dt);
    this.composer.render(dt);
  };

  update(dt) {
    const s = this.state;
    const t = this.elapsed;
    const motion = this.reducedMotion ? 0 : 1;

    if (this.holding) s.u = Math.min(1, s.u + (dt * s.rate) / SETTINGS.holdDuration);

    // scroll: 0 at the top of the hero, 1 once its bottom edge reaches the
    // top of the screen. Touch screens skip it, the page just scrolls.
    const rect = this.scrollElement.getBoundingClientRect();
    const progress = this.touch ? 0 : clamp01(-rect.top / Math.max(rect.height, 1));
    this.scroll += (progress - this.scroll) * damp(SETTINGS.scrollEase, dt);
    const drift = this.scroll * (1 - s.hold) * motion;

    // pointer: eases in very slowly and fades out as the camera flies off
    const reach = Math.max(0.1, 1 - s.u) * lerp(SETTINGS.parallax, SETTINGS.parallaxHold, s.hold) * motion;
    const ease = damp(SETTINGS.parallaxEase, dt);
    this.look.x += (this.pointer.x * reach - this.look.x) * ease;
    this.look.y += (this.pointer.y * reach - this.look.y) * ease;

    for (const rig of [this.rig, this.lensRig]) {
      rig.rotation.set(this.look.y, this.look.x + drift * SETTINGS.scrollTurn, 0);
      rig.position.set(drift * SETTINGS.scrollShift, (1 - s.intro) * SETTINGS.introDrop - drift * SETTINGS.scrollDrop, 0);
    }

    // ribbons: idle float plus hover lift
    const amplitude = SETTINGS.floatAmplitude * motion;
    const ft = t * SETTINGS.floatSpeed;
    for (const ribbon of this.ribbons) {
      if (!ribbon.def.hover) continue;
      const hovered = ribbon === this.hovered;
      const goal = hovered ? SETTINGS.hoverLift : 0;
      ribbon.lift += (goal - ribbon.lift) * damp(hovered ? SETTINGS.hoverEaseIn : SETTINGS.hoverEaseOut, dt);
      if (Math.abs(ribbon.lift) < 1e-4 && !hovered) ribbon.lift = 0;
      ribbon.holder.position.set(
        Math.sin(ft * ribbon.freq.x + ribbon.phase.x) * amplitude,
        Math.sin(ft * ribbon.freq.y + ribbon.phase.y) * amplitude + ribbon.lift,
        Math.sin(ft * ribbon.freq.z + ribbon.phase.z) * amplitude
      );
    }
    for (const spinner of this.spinners) spinner.mesh.rotation.x += spinner.speed * dt * motion;

    // lights shimmer slightly out of phase with each other
    this.lights.forEach((entry, i) => {
      const phase = i * 1.7;
      entry.light.intensity = entry.base * (0.86 + 0.14 * Math.sin(t * 0.6 + phase) * Math.cos(t * 1.1 + phase * 0.5));
    });

    this.applyEnvironment(this.applyView(s.u, this.camera), this.camera);
    this.updateHover();

    this.lightMaterial.uniforms.uTime.value = t;
    this.lightMaterial.uniforms.uIntensity.value = 2.6 * s.intro; // no pulses before the arches are revealed
    this.dustMaterial.uniforms.uTime.value = t;
    this.dustMaterial.uniforms.uOpacity.value = s.dust * s.intro;
    this.dustMaterial.uniforms.uScale.value = (this.height * this.pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(this.fov / 2)));
    this.dust.visible = s.dust > 0.002;
    this.windMaterial.opacity = s.wind * 0.5 * smoothstep(0.26, 0.38, s.u) * (1 - 0.7 * smoothstep(0.84, 1, s.u));
    this.wind.visible = this.windMaterial.opacity > 0.002;
    this.lensPass.radius = s.lens;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    gsap.killTweensOf(this.state);
    window.removeEventListener("pointermove", this.onPointerMove);
    document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();

    this.scene.traverse((object) => {
      object.geometry?.dispose();
    });
    [this.ribbonMaterial, this.lightMaterial, this.dustMaterial, this.windMaterial].forEach((material) => material.dispose());
    this.backdrop.dispose();
    this.lensPass.dispose();
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
