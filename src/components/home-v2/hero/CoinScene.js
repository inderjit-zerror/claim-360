import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import HalfBloomPass from "@/components/home/shared/HalfBloomPass";
import { LoadWatch, isSoftwareRenderer, markLowTier, pickQuality, saveQuality } from "@/components/home/shared/quality";
import { buildCoinBody, buildCoinRelief, buildGlow, buildStudio } from "@/components/home/hero/money";
import { CIRCLE, CLAIM, FIELD, FLIGHT, FRONT_COINS, GATE_COINS, GROUND, PALETTE, SETTINGS } from "./config";
import { COIN, buildRippleGeometry, buildSunkenCoin } from "./coins";
import { coinVertexHead, coinVertexBody, coinFragmentHead, coinFragmentBody, goldFragmentHead, goldFragmentBody, dustVertex, dustFragment } from "./shaders";

const DEG = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// frame-rate independent version of "value += (target - value) * ease" at 60fps
const damp = (ease, dt) => 1 - Math.pow(1 - ease, dt * 60);
const halfTan = (degrees) => Math.tan((degrees / 2) * DEG);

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

const DUST_COUNT = 800;
const DUST_BOX = new THREE.Vector3(6.5, 3.8, 13);
const DUST_AHEAD = 5.2; // the box of dust is centred this far in front of the camera
const STREAK_COUNT = 260;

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

// Roughly where the camera's path is, across the field, at a distance z along it.
function pathX(z) {
  const first = FLIGHT[0][1];
  if (z <= first[2]) return first[0];
  for (let i = 0; i < FLIGHT.length - 1; i++) {
    const a = FLIGHT[i][1];
    const b = FLIGHT[i + 1][1];
    if (z <= b[2]) return lerp(a[0], b[0], (z - a[2]) / (b[2] - a[2]));
  }
  return FLIGHT[FLIGHT.length - 1][1][0];
}

/**
 * Second version of the hero scene: a field of large rupee coins lying half
 * sunk in mist. It has the same controls as the first version (HeroScene),
 * so the hero and the footer drive either one the same way.
 */
export default class CoinScene {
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

    // u: progress along the journey. rise: how far the coins have come up out
    // of the mist. intro: the camera's glide into place. hold: 0..1 while the
    // pointer is held (cancels the scroll offset). surge: the coins ahead of a
    // travelling camera rise further. veil: the picture fades into the mist.
    this.state = { u: 0, rate: 0, streak: 0, rise: 0, intro: 0, hold: 0, surge: 0, veil: 0 };
    this.holding = false;
    this.elapsed = 0;
    this.visible = true;
    this.scroll = 0;
    this.scrollTop = 0;
    this.scrollHeight = 1;
    this.pointer = new THREE.Vector2();
    this.pointerInside = false;
    this.look = { x: 0, y: 0 };
    this.hovered = null;
    this.opacity = 1;
    this.lens = 0; // lens angle in use, in degrees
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
      matrix: new THREE.Matrix4(),
      eye: new THREE.Vector3(),
      gaze: new THREE.Vector3(),
      point: new THREE.Vector3(),
      dummy: new THREE.Object3D(),
      env: { fog: [0, 0], u: 0 },
    };

    this.initRenderer();
    this.initScene();
    this.initCoins();
    this.initClaim();
    this.initDust();
    this.initStreaks();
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
    if (process.env.NODE_ENV !== "production") window.__coinScene = this;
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

  // A soft glow painted once and used as the scene background. Coins deep in
  // the fog show up against it as dark discs.
  makeBackdrop() {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(size * 0.6, size * 0.6, 0, size * 0.6, size * 0.6, size * 0.78);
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

    // One hard light rakes across the faces of the coins and picks out the
    // rupee signs and the tick marks. A dim sky light fills in the rest.
    this.keyLight = new THREE.DirectionalLight(PALETTE.keyLight, SETTINGS.keyLight);
    this.keyLight.position.set(...SETTINGS.keyFrom);
    const sky = new THREE.HemisphereLight(PALETTE.skyLight, PALETTE.background, SETTINGS.skyLight);
    // the recovered coin throws its own warm light on the coins round it
    const warm = new THREE.PointLight(PALETTE.warmth, 10, 7.5, 2);
    warm.position.set(CLAIM.x, CLAIM.y + 0.35, CLAIM.z);
    this.lights = [this.keyLight, sky, warm];
    this.lightBase = this.lights.map((light) => light.intensity);
    this.scene.add(this.keyLight, sky, warm);
  }

  // Where every coin stands. Three groups: the coins of the first screen
  // (placed as the resting camera sees them), the field the camera travels
  // over, and the ring round the recovered coin.
  layoutCoins() {
    const r = this.random;
    const coins = [];
    const add = (coin) => {
      coins.push({
        hover: false,
        flat: false,
        still: false,
        ...coin,
        cos: Math.max(0.25, Math.abs(Math.cos(coin.lean))),
        spin: (r() > 0.5 ? 1 : -1) * (0.5 + r()) * SETTINGS.spin,
        freq: 0.5 + r() * 0.5,
        phase: r() * Math.PI * 2,
        id: r(),
        order: r(),
        lift: 0,
        centre: coin.position.clone(),
        axis: new THREE.Vector3(0, 0, 1),
      });
    };
    // too close to a coin that is already there?
    const crowded = (position, radius) => coins.some((coin) => coin.position.distanceTo(position) < (coin.radius + radius) * 0.72);

    // 1. the first screen
    const home = this.keys[0];
    const forward = new THREE.Vector3().subVectors(home.target, home.position).normalize();
    const right = new THREE.Vector3().crossVectors(forward, home.up).normalize();
    const upward = new THREE.Vector3().crossVectors(right, forward);
    const tan = halfTan(home.lens);
    const byDepth = [...FRONT_COINS].sort((a, b) => b.depth - a.depth);
    for (const def of FRONT_COINS) {
      const reach = def.depth * tan;
      const position = home.position
        .clone()
        .addScaledVector(forward, def.depth)
        .addScaledVector(right, def.at[0] * reach)
        .addScaledVector(upward, def.at[1] * reach);
      add({
        position,
        radius: def.size * reach,
        // facing the camera, then turned away from it
        yaw: Math.atan2(home.position.x - position.x, home.position.z - position.z) + def.turn * DEG,
        lean: -def.lean * DEG,
        roll: def.roll * DEG,
        waterline: def.waterline,
        hover: true,
      });
      // the furthest comes up first, the nearest last
      coins[coins.length - 1].order = byDepth.indexOf(def) / Math.max(1, FRONT_COINS.length - 1);
    }

    // 2. tall coins beside the path, face on to it
    for (const def of GATE_COINS) {
      const waterline = -0.45;
      add({
        position: new THREE.Vector3(pathX(def.z) + def.side * def.away, GROUND - waterline * def.radius, def.z),
        radius: def.radius,
        yaw: -def.side * (Math.PI / 2) + (r() - 0.5) * 0.5,
        lean: (r() - 0.5) * 0.12,
        roll: def.roll * DEG,
        waterline,
      });
    }

    // 3. the rest of the field: smaller coins at every angle
    for (let z = FIELD.from; z < FIELD.to; z += lerp(FIELD.step[0], FIELD.step[1], r())) {
      for (let attempt = 0; attempt < 4; attempt++) {
        const radius = lerp(FIELD.radius[0], FIELD.radius[1], r() * r());
        const lean = (r() - 0.5) * 0.55;
        const waterline = lerp(-0.5, 0.05, r());
        const side = r() > 0.5 ? 1 : -1;
        const position = new THREE.Vector3(pathX(z) + side * (radius * 0.5 + lerp(FIELD.away[0], FIELD.away[1], r())), GROUND - waterline * radius * Math.cos(lean), z + (r() - 0.5) * 0.6);
        if (crowded(position, radius)) continue;
        add({ position, radius, yaw: Math.PI + (r() - 0.5) * 1.9, lean, roll: r() * Math.PI * 2, waterline });
        break;
      }
    }

    // 4. the ring round the recovered coin, open on the side the camera arrives from
    const last = this.keys[this.keys.length - 1];
    const arrival = Math.atan2(last.position.x - CLAIM.x, last.position.z - CLAIM.z);
    for (let i = 0; i < CIRCLE.count; i++) {
      const angle = arrival + Math.PI + (i / (CIRCLE.count - 1) - 0.5) * CIRCLE.sweep * DEG;
      const radius = lerp(CIRCLE.size[0], CIRCLE.size[1], r());
      const away = lerp(CIRCLE.radius[0], CIRCLE.radius[1], r());
      const lean = -(0.14 + r() * 0.16);
      const waterline = lerp(-0.4, -0.15, r());
      add({
        position: new THREE.Vector3(CLAIM.x + Math.sin(angle) * away, GROUND - waterline * radius * Math.cos(lean), CLAIM.z + Math.cos(angle) * away),
        radius,
        yaw: angle + Math.PI + (r() - 0.5) * 0.3,
        lean,
        roll: r() * Math.PI * 2,
        waterline,
      });
    }

    // 5. one coin lying flat under the recovered one, turning like a dial
    add({ position: new THREE.Vector3(CLAIM.x, GROUND + 0.05, CLAIM.z), radius: 1.3, yaw: 0, lean: -Math.PI / 2, roll: 0, waterline: -2, flat: true, still: true });

    return coins;
  }

  initCoins() {
    this.coinUniforms = {
      uTime: { value: 0 },
      uCrestColor: { value: new THREE.Color(PALETTE.rim) },
      uCrest: { value: new THREE.Vector3(SETTINGS.crestGain, SETTINGS.crestBoost, SETTINGS.crestReach) },
      uGlintColor: { value: new THREE.Color(PALETTE.glint) },
      uGlint: { value: new THREE.Vector3(...SETTINGS.glint) },
      uMistColor: { value: new THREE.Color(PALETTE.mist) },
      uMistGlow: { value: new THREE.Color(PALETTE.mistGlow) },
      uGrain: { value: SETTINGS.grain },
    };
    // Lambert shading: the coins are fully matte, so this looks the same as a
    // physically based material at a fraction of the cost.
    this.coinMaterial = new THREE.MeshLambertMaterial({ color: PALETTE.coin });
    this.coinMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.coinUniforms);
      shader.vertexShader = coinVertexHead + shader.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\n${coinVertexBody}`);
      shader.fragmentShader = coinFragmentHead + shader.fragmentShader.replace("#include <opaque_fragment>", `${coinFragmentBody}\n#include <opaque_fragment>`);
    };

    this.coins = this.layoutCoins();
    this.hoverCoins = this.coins.filter((coin) => coin.hover);
    const geometry = buildSunkenCoin();
    this.coinData = new THREE.InstancedBufferAttribute(new Float32Array(this.coins.length * 4), 4);
    this.coinData.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("aCoin", this.coinData);
    // one mesh, drawn once for every coin
    this.coinMesh = new THREE.InstancedMesh(geometry, this.coinMaterial, this.coins.length);
    this.coinMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.coinMesh.frustumCulled = false;
    this.scene.add(this.coinMesh);
    this.ray = new THREE.Ray();
  }

  // The far end of the field: the one coin that has been recovered. It is
  // polished gold, floats over a coin lying flat in the mist, and rings of
  // light spread out under it like ripples.
  initClaim() {
    this.claim = new THREE.Group();
    this.claim.position.set(CLAIM.x, CLAIM.y, CLAIM.z);
    this.scene.add(this.claim);

    // The camera's own axes where the journey ends: the coin is turned, and
    // its reflections are lit, for that view.
    const last = this.keys[this.keys.length - 1];
    const forward = new THREE.Vector3().subVectors(last.target, last.position).normalize();
    const right = new THREE.Vector3().crossVectors(forward, last.up).normalize();
    const upward = new THREE.Vector3().crossVectors(right, forward);
    const facing = forward.clone().negate();

    this.studio = buildStudio(this.renderer, Math.atan2(facing.x, facing.z), { room: PALETTE.studioRoom, warm: PALETTE.studioWarm, cool: PALETTE.studioCool });
    this.goldUniforms = { uGrain: this.coinUniforms.uGrain, uPeak: { value: SETTINGS.goldPeak } };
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
    this.claimCoin = new THREE.Group();
    this.claimCoin.scale.setScalar(CLAIM.scale);
    this.claimCoin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(upward, facing), upward, facing));
    this.claimSpin = new THREE.Group();
    // stand the two parts up: faces along z, sign upright along y
    this.claimSpin.add(new THREE.Mesh(buildCoinBody().rotateX(Math.PI / 2), polished), new THREE.Mesh(buildCoinRelief().rotateX(Math.PI / 2), frosted));
    this.claimCoin.add(this.claimSpin);
    this.claim.add(this.claimCoin);

    // everything below lies on the top of the flat coin
    const top = GROUND + 0.05 + (COIN.thickness / 2) * 1.3 - CLAIM.y;
    const glow = buildGlow();
    const pool = new THREE.Mesh(glow.geometry, new THREE.MeshBasicMaterial({ map: glow.texture, color: PALETTE.rim, opacity: 0.22, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.y = top;
    this.claim.add(pool);

    const rippleGeometry = buildRippleGeometry();
    this.ripples = [0, 0.5].map((offset) => {
      const material = new THREE.MeshBasicMaterial({ color: PALETTE.ripple, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const mesh = new THREE.Mesh(rippleGeometry, material);
      mesh.position.y = top + 0.012;
      this.claim.add(mesh);
      return { mesh, material, offset };
    });

    this.claimAssets = [polished, frosted, pool.material, glow.texture, this.studio, ...this.ripples.map((ripple) => ripple.material)];
  }

  initDust() {
    const position = new Float32Array(DUST_COUNT * 3);
    const rand = new Float32Array(DUST_COUNT * 4);
    const r = this.random;
    for (let i = 0; i < DUST_COUNT; i++) {
      position.set([r() * DUST_BOX.x, r() * DUST_BOX.y, r() * DUST_BOX.z], i * 3);
      // mostly gold, a few cool ones
      rand.set([0.003 + r() * 0.006, r(), r(), r() > 0.3 ? 0.6 + r() * 0.4 : r() * 0.35], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    this.dustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uOpacity: { value: 1 },
        uBoxMin: { value: new THREE.Vector3() },
        uBoxSize: { value: DUST_BOX },
        uWarm: { value: new THREE.Color(PALETTE.dustWarm) },
        uCool: { value: new THREE.Color(PALETTE.dustCool) },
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

  // Streaks along the field that only show while the camera travels.
  initStreaks() {
    const position = new Float32Array(STREAK_COUNT * 6);
    const color = new Float32Array(STREAK_COUNT * 6);
    const tint = new THREE.Color(PALETTE.streak);
    const r = this.random;
    for (let i = 0; i < STREAK_COUNT; i++) {
      const x = lerp(-4.2, 4.2, r());
      const y = lerp(GROUND + 0.15, 3, r());
      const z = lerp(-2, 40, r());
      const length = 0.8 + r() * 1.8;
      position.set([x, y, z, x, y, z + length], i * 6);
      const strength = 0.25 + r() * 0.75;
      color.set([tint.r * strength, tint.g * strength, tint.b * strength, 0, 0, 0], i * 6);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(color, 3));
    this.streakMaterial = new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.streaks = new THREE.LineSegments(geometry, this.streakMaterial);
    this.streaks.frustumCulled = false;
    this.streaks.visible = false;
    this.scene.add(this.streaks);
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
      // touch has no hover: a finger that scrolled past must not leave a coin raised
      if (event.pointerType === "touch") {
        this.pointerInside = false;
        return;
      }
      this.pointer.x = (event.clientX / this.width) * 2 - 1;
      this.pointer.y = -(event.clientY / this.height) * 2 + 1;
      this.pointerInside = Math.abs(this.pointer.x) <= 1 && Math.abs(this.pointer.y) <= 1;
    };
    this.onPointerLeave = () => {
      this.pointerInside = false;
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
    this.placeCoins(0, 0);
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
      this.state.rise = 1;
    } else {
      gsap.to(this.state, { intro: 1, duration: SETTINGS.introDuration, ease: "power3.out", delay: 0.15 });
      gsap.to(this.state, { rise: 1, duration: SETTINGS.introDuration, ease: "power1.out", delay: 0.15 });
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

    // drop out of any journey, straight back to the first coins
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,rate,streak,hold,surge,veil");
    Object.assign(s, { u: 0, rate: 0, streak: 0, hold: 0, surge: 0, veil: 0 });
    if (this.running && s.rise < 1) gsap.to(s, { rise: 1, duration: 1.2, ease: "power2.out", overwrite: true });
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
    this.dust.geometry.setDrawRange(0, Math.floor(DUST_COUNT * level.dust));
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

    // The lens is as designed on wide screens. On tall ones it opens up, so
    // the coins are not cropped down to a sliver.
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

    // the lens opens up as the camera picks up speed
    const s = smoothstep(0, 1, t);
    const lens = Math.atan(halfTan(lerp(k1.lens, k2.lens, s)) * this.lensGain) * 2 * (180 / Math.PI);
    if (Math.abs(lens - this.lens) > 0.002) {
      this.lens = lens;
      camera.fov = lens;
      camera.updateProjectionMatrix();
    }
    camera.parent.updateMatrixWorld(true);

    env.fog[0] = lerp(k1.fog[0], k2.fog[0], s);
    env.fog[1] = lerp(k1.fog[1], k2.fog[1], s);
    env.u = u;
    return env;
  }

  applyEnvironment(env) {
    const t = this.elapsed;
    // the fog breathes a little, which keeps the still frame alive
    const breathe = Math.sin(t * 1.3 + 0.5) * 0.12 + Math.sin(t * 2.6 + 1.4) * 0.06 + Math.sin(t * 5.1 + 2.9) * 0.03;
    const sway = Math.sin(t * 1.4 + 0.25) * 0.14 + Math.sin(t * 2.9 + 0.8) * 0.07 + Math.sin(t * 4.6 + 3.2) * 0.03;
    const fog = this.scene.fog;
    fog.near = env.fog[0] + breathe;
    fog.far = Math.max(fog.near + 0.05, env.fog[1] + sway);
  }

  // --- interaction ----------------------------------------------------------

  press() {
    if (this.disposed || this.holding || !this.running) return;
    const s = this.state;
    // (this also stops a return to the first coins that is still under way:
    // the journey simply carries on from wherever the camera is)
    gsap.killTweensOf(s, "u,rate,streak,hold,surge,veil,rise");
    this.holding = true;
    this.hovered = null;
    gsap.to(s, { rate: 1, duration: 0.6, ease: "power2.in" });
    gsap.to(s, { hold: 1, duration: 2, ease: "power2.out" });
    gsap.to(s, { streak: 1, duration: 1.5, ease: "power2.inOut" });
    gsap.to(s, { surge: 1, duration: 1.2, ease: "power2.out" });
    gsap.to(s, { veil: 0, duration: 0.4, ease: "power2.out" });
    gsap.to(s, { rise: 1, duration: 0.9, ease: "power2.out" });
  }

  release() {
    if (this.disposed || !this.holding) return;
    this.holding = false;
    const s = this.state;
    gsap.killTweensOf(s, "u,rate,streak,hold,surge,veil,rise");
    s.rate = 0;
    gsap.to(s, { streak: 0, duration: 1.2, ease: "power4.out" });
    gsap.to(s, { surge: 0, duration: 1.6, ease: "power2.out" });

    if (s.u < 0.05) {
      gsap.to(s, { u: 0, duration: 1.1, ease: "power3.out" });
      gsap.to(s, { hold: 0, duration: 1.75, delay: 0.3, ease: "power2.out" });
      gsap.to(s, { rise: 1, duration: 0.6, ease: "power2.out" });
      return;
    }

    // The coins sink back and the mist closes over the picture. When it
    // clears, the camera is home and the first coins are coming up again.
    gsap.to(s, { u: Math.min(1, s.u + 0.012), duration: 0.9, ease: "power2.out" });
    gsap.to(s, { rise: 0, duration: 0.75, ease: "power2.in" });
    gsap.to(s, {
      veil: 1,
      duration: 0.75,
      ease: "power2.in",
      onComplete: () => {
        gsap.killTweensOf(s, "u,streak,hold,surge,rise");
        Object.assign(s, { u: 0, streak: 0, hold: 0, surge: 0, rise: 0 });
        this.scroll = this.scrollProgress();
        gsap.to(s, { veil: 0, duration: 1.1, ease: "power2.out" });
        gsap.to(s, { rise: 1, duration: SETTINGS.introDuration * 0.8, ease: "power1.out" });
      },
    });
  }

  // Which coin of the first screen is under the pointer: the nearest one
  // whose face, above the mist, the pointer's line of sight passes through.
  updateHover() {
    const s = this.state;
    if (!this.pointerInside || this.holding || s.u > 0.002 || s.veil > 0.01) {
      this.hovered = null;
      return;
    }
    const ray = this.ray;
    const point = this.tmp.point;
    ray.origin.setFromMatrixPosition(this.camera.matrixWorld);
    ray.direction.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(ray.origin).normalize();
    let best = null;
    let bestDistance = Infinity;
    for (const coin of this.hoverCoins) {
      const facing = ray.direction.dot(coin.axis);
      if (Math.abs(facing) < 1e-4) continue;
      const distance = point.subVectors(coin.centre, ray.origin).dot(coin.axis) / facing;
      if (distance <= 0 || distance >= bestDistance) continue;
      point.copy(ray.direction).multiplyScalar(distance).add(ray.origin).sub(coin.centre);
      if (point.lengthSq() > coin.radius * coin.radius) continue;
      // the part under the mist is not there to point at
      if (point.y / (coin.radius * coin.cos) < coin.waterline - 0.05) continue;
      best = coin;
      bestDistance = distance;
    }
    this.hovered = best;
  }

  // Puts every coin where it belongs this frame.
  placeCoins(dt, motion) {
    const s = this.state;
    const t = this.elapsed;
    const { dummy, eye } = this.tmp;
    const data = this.coinData.array;
    const easeIn = damp(SETTINGS.hoverEaseIn, dt);
    const easeOut = damp(SETTINGS.hoverEaseOut, dt);
    const cameraZ = eye.setFromMatrixPosition(this.camera.matrixWorld).z;
    const stagger = SETTINGS.introStagger;

    for (let i = 0; i < this.coins.length; i++) {
      const coin = this.coins[i];
      const hovered = coin === this.hovered;
      coin.lift += ((hovered ? 1 : 0) - coin.lift) * (hovered ? easeIn : easeOut);
      if (!hovered && coin.lift < 1e-4) coin.lift = 0;

      let height = 0;
      let glow = coin.lift;
      let waterline = coin.waterline;
      let lean = coin.lean;
      let yaw = coin.yaw;
      if (!coin.flat) {
        // out of the mist one after another
        const rise = 1 - Math.pow(1 - clamp01(s.rise * (1 + stagger) - coin.order * stagger), 3);
        // the coins ahead of a travelling camera come up a little further
        const ahead = s.surge * (1 - smoothstep(1.5, 9, Math.abs(coin.position.z - cameraZ - 3.5)));
        height = coin.lift * SETTINGS.hoverLift + ahead * SETTINGS.surgeLift * coin.radius - (1 - rise) * coin.radius * 1.3;
        glow = Math.min(1, coin.lift + ahead * 0.7);
        // the mist stays where it is: a coin that rises shows more of itself
        waterline -= height / (coin.radius * coin.cos);
      }
      if (!coin.still) {
        height += Math.sin(t * coin.freq + coin.phase) * SETTINGS.bob * motion;
        lean += Math.sin(t * coin.freq * 0.7 + coin.phase * 2) * SETTINGS.rock * motion;
        yaw += Math.cos(t * coin.freq * 0.5 + coin.phase) * SETTINGS.rock * motion;
      }

      dummy.position.set(coin.position.x, coin.position.y + height, coin.position.z);
      dummy.rotation.set(lean, yaw, coin.roll + t * coin.spin * motion, "YXZ");
      dummy.scale.setScalar(coin.radius);
      dummy.updateMatrix();
      this.coinMesh.setMatrixAt(i, dummy.matrix);
      const m = dummy.matrix.elements;
      coin.centre.copy(dummy.position);
      coin.axis.set(m[8], m[9], m[10]).normalize();

      data[i * 4] = glow;
      data[i * 4 + 1] = coin.id;
      data[i * 4 + 2] = waterline;
    }
    this.coinMesh.instanceMatrix.needsUpdate = true;
    this.coinData.needsUpdate = true;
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
    const back = (1 - s.intro) * 1.1;
    this.rig.rotation.set(this.look.y, this.look.x + drift * SETTINGS.scrollTurn, 0);
    this.rig.position.set(drift * SETTINGS.scrollShift, -drift * SETTINGS.scrollDrop, -back);

    this.applyEnvironment(this.applyView(s.u));
    this.updateHover();
    this.placeCoins(dt, motion);

    // the recovered coin turns and bobs, and ripples of light spread under it
    this.claimSpin.rotation.y += SETTINGS.coinSpin * dt * motion;
    this.claimCoin.position.y = Math.sin(t * 0.9) * SETTINGS.coinBob * motion;
    for (let i = 0; i < this.ripples.length; i++) {
      const { mesh, material, offset } = this.ripples[i];
      const life = (t * 0.22 * (motion || 1) + offset) % 1;
      mesh.scale.setScalar(lerp(0.5, 1.22, life));
      material.opacity = Math.sin(life * Math.PI) ** 2 * 0.75;
    }

    // lights shimmer slightly out of phase with each other
    for (let i = 0; i < this.lights.length; i++) {
      const phase = i * 1.7;
      this.lights[i].intensity = this.lightBase[i] * (0.88 + 0.12 * Math.sin(t * 0.6 + phase) * Math.cos(t * 1.1 + phase * 0.5));
    }

    // the dust keeps to a box in front of the camera
    const { eye, gaze } = this.tmp;
    eye.setFromMatrixPosition(this.camera.matrixWorld);
    this.camera.getWorldDirection(gaze);
    this.dustMaterial.uniforms.uBoxMin.value.set(eye.x + gaze.x * DUST_AHEAD - DUST_BOX.x / 2, GROUND - 0.5, eye.z + gaze.z * DUST_AHEAD - DUST_BOX.z / 2);
    this.dustMaterial.uniforms.uTime.value = t * motion;
    this.dustMaterial.uniforms.uOpacity.value = Math.min(1, s.rise * 1.5) * (1 - 0.45 * s.streak);
    this.dustMaterial.uniforms.uScale.value = ((this.height * this.pixelRatio) / (2 * halfTan(this.lens))) * (this.frame ? this.frame.zoom : 1);
    this.coinUniforms.uTime.value = t * motion;

    this.streakMaterial.opacity = s.streak * 0.45 * smoothstep(0.1, 0.24, s.u) * (1 - 0.8 * smoothstep(0.84, 1, s.u));
    this.streaks.visible = this.streakMaterial.opacity > 0.002;

    // the mist over the picture
    const opacity = 1 - s.veil;
    if (Math.abs(opacity - this.opacity) > 0.002 || (opacity === 1 && this.opacity !== 1)) {
      this.opacity = opacity;
      this.renderer.domElement.style.opacity = opacity === 1 ? "" : opacity.toFixed(3);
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
    [this.coinMaterial, this.dustMaterial, this.streakMaterial, ...this.claimAssets].forEach((asset) => asset.dispose());
    this.backdrop.dispose();
    this.bloomPass.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
