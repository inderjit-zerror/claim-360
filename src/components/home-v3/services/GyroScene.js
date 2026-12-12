import * as THREE from "three";

import { buildCoinBody, buildCoinRelief } from "@/components/home/hero/money";
import OrbScene from "@/components/home/services/OrbScene";
import { LAMPS, ORB_SETTINGS } from "@/components/home/services/orbConfig";
import { buildHoopLine, buildSilkGeometry } from "../hero/silk";
import { GYRO_PALETTE as PALETTE, GYRO_SETTINGS as SETTINGS } from "./gyroConfig";
import { GLOBE_HITS, globeVertex, globeFragment, ringVertex, ringFragment } from "./gyroShaders";

const DEG = Math.PI / 180;

/**
 * Third version of the backdrop behind the services section: a glass globe
 * with a gyroscope inside it.
 *
 * Everything that is not the picture itself is the home page's sphere scene
 * (home/services/OrbScene.js), which this builds on: the renderer and its
 * quality levels, sizing, the camera that swings with the pointer, the way
 * the sphere sinks back as the section scrolls by, where the pointer touches
 * the glass, the halo and the dust. What is replaced is what is inside the
 * sphere and what is drawn on its glass.
 *
 * Note: the base class builds the scene from inside its constructor, so
 * nothing here may be a class field: those are only set after it returns.
 */
export default class GyroScene extends OrbScene {
  constructor(container, options) {
    super(container, options);
    // while developing: lets the scene be inspected and tuned from the console
    if (process.env.NODE_ENV !== "production") window.__gyroScene = this;
  }

  // The gyroscope, in place of the stack of hoops: three rings cut from the
  // hero's silk, each hung inside the next on its own axle, and a coin at the
  // centre.
  initRings() {
    const lamps = {
      uLight: { value: new THREE.Color(PALETTE.ringLight) },
      uGlow: { value: new THREE.Color(PALETTE.ringGlow) },
      uOrigin: { value: this.group.position },
      uKey: { value: new THREE.Vector3(...LAMPS.key) },
      uSide: { value: new THREE.Vector3(...LAMPS.side) },
      uBack: { value: new THREE.Vector3(...LAMPS.back) },
      uFar: { value: new THREE.Vector3(...LAMPS.far).normalize() },
      uGain: { value: new THREE.Vector4(...LAMPS.gain) },
      uFade: { value: new THREE.Vector3(...LAMPS.fade) },
    };
    // the size of the gyroscope: both materials are told when it changes
    this.gyroSize = { value: 1 };

    this.ringMaterial = new THREE.ShaderMaterial({
      uniforms: {
        ...lamps,
        uSize: this.gyroSize,
        uColor: { value: new THREE.Color(PALETTE.ring) },
        uGold: { value: new THREE.Color(PALETTE.reverse) },
        uLip: { value: new THREE.Vector2(...SETTINGS.lip) },
        uTrim: { value: new THREE.Vector3(...SETTINGS.trim) },
        uInlay: { value: new THREE.Vector2(...SETTINGS.inlay) },
        uGlint: { value: new THREE.Vector3(...SETTINGS.glint) },
        uShine: { value: 0 },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      side: THREE.DoubleSide,
    });
    // the coin: the same lamps on plain gold, with a highlight
    this.coinMaterial = new THREE.ShaderMaterial({
      uniforms: {
        ...lamps,
        uSize: this.gyroSize,
        uColor: { value: new THREE.Color(PALETTE.coin) },
        uGold: { value: new THREE.Color(PALETTE.coin) },
        uLip: { value: new THREE.Vector2(SETTINGS.lip[0], 0) },
        uTrim: { value: new THREE.Vector3(2, 0, 0) },
        uInlay: { value: new THREE.Vector2(0, 0) },
        uGlint: { value: new THREE.Vector3(0, 0, 0) },
        uShine: { value: SETTINGS.coinShine },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
    });

    this.core = new THREE.Group();
    this.core.rotation.set(...SETTINGS.lean);
    this.group.add(this.core);

    // Each ring hangs inside the one before it and turns about an axle that
    // lies across that ring: upright for the first, then level, then upright.
    let parent = this.core;
    this.gimbals = SETTINGS.rings.map((ring, i) => {
      const pivot = new THREE.Group();
      pivot.add(new THREE.Mesh(buildSilkGeometry(buildHoopLine(ring.radius, ring.width)), this.ringMaterial));
      parent.add(pivot);
      parent = pivot;
      return { pivot, axis: i % 2 ? "z" : "y", ...ring };
    });

    // the coin stands upright in the innermost ring and turns on the spot
    this.coin = new THREE.Group();
    this.coin.scale.setScalar(SETTINGS.coinSize);
    this.coin.rotation.x = Math.PI / 2; // stand it up: faces along z
    this.coin.add(new THREE.Mesh(buildCoinBody(), this.coinMaterial), new THREE.Mesh(buildCoinRelief(), this.coinMaterial));
    this.coinTurn = new THREE.Group();
    this.coinTurn.add(this.coin);
    parent.add(this.coinTurn);

    this.turnGyro(0, 0);
  }

  // The globe, in place of the honeycomb glass.
  initShell() {
    this.hits = Array.from({ length: GLOBE_HITS }, () => new THREE.Vector4(0, 0, 1, 0));
    this.rest = new THREE.Vector4(0, 0, 1, 0);
    this.globeSpin = new THREE.Matrix3();
    this.shellMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRim: { value: new THREE.Color(PALETTE.shell) },
        uGrid: { value: new THREE.Color(PALETTE.grid) },
        uLit: { value: new THREE.Color(PALETTE.lit) },
        uSpin: { value: this.globeSpin },
        uDivide: { value: new THREE.Vector3(...SETTINGS.divide, SETTINGS.major) },
        uHits: { value: this.hits },
        uRest: { value: this.rest },
        uAlight: { value: 0 },
        uRipple: { value: new THREE.Vector3(SETTINGS.rippleFrom, SETTINGS.rippleTo, SETTINGS.rippleBand) },
        uRestReach: { value: ORB_SETTINGS.restReach },
        uTile: { value: new THREE.Vector2(...SETTINGS.tile) },
        uLook: { value: new THREE.Vector4(...SETTINGS.glass) },
        uFarSide: { value: SETTINGS.farSide },
      },
      vertexShader: globeVertex,
      fragmentShader: globeFragment,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide, // the far side shows through the near one
    });
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), this.shellMaterial);
    this.shell.renderOrder = 2;
    this.group.add(this.shell);
    this.turnGlobe(0, 0);
  }

  fitSphere() {
    super.fitSphere();
    // the base class sizes the lamps for its own material; ours share one value
    this.gyroSize.value = this.ringMaterial.uniforms.uSize.value;
  }

  // Sets every ring on its axle. time: seconds of turning so far.
  turnGyro(time, scroll) {
    for (const { pivot, axis, rest, speed, scroll: pull } of this.gimbals) {
      pivot.rotation[axis] = rest + time * speed + scroll * pull;
    }
    this.coinTurn.rotation.y = time * SETTINGS.coinSpin;
  }

  // Turns the globe about its leaning axis.
  turnGlobe(time, scroll) {
    const { tmp } = this;
    const lean = (tmp.lean ||= new THREE.Matrix4());
    const turn = (tmp.turn ||= new THREE.Matrix4());
    lean.makeRotationZ(SETTINGS.tilt * DEG);
    turn.makeRotationY(time * SETTINGS.spin + scroll * SETTINGS.scrollSpin);
    // lean * turn takes the globe into space; the shader needs the way back,
    // which for a rotation is the same matrix turned on its side
    this.globeSpin.setFromMatrix4(lean.multiply(turn)).transpose();
  }

  update(dt) {
    super.update(dt);
    const time = this.reducedMotion ? 0 : this.elapsed;
    // the page turns the gyroscope and the globe as the section scrolls by
    const scroll = this.reducedMotion ? 0 : this.scroll - 0.5;
    this.turnGyro(time, scroll);
    this.turnGlobe(time, scroll);
  }

  dispose() {
    if (this.disposed) return;
    super.dispose();
    this.coinMaterial.dispose();
    if (typeof window !== "undefined" && window.__gyroScene === this) delete window.__gyroScene;
  }
}
