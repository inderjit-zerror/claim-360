// GLSL for the hero scene.

// --- ribbon surface: patched into MeshStandardMaterial ----------------------
// Adds a warm glow along the crests and a fine print grain. Everything the
// camera sees of a ribbon faces almost straight up, so the glow is placed by
// position along the track rather than by which way the surface faces.

export const ribbonVertexHead = /* glsl */ `
  varying float vHeroZ;
`;

export const ribbonVertexBody = /* glsl */ `
  vHeroZ = (modelMatrix * vec4(transformed, 1.0)).z;
`;

export const ribbonFragmentHead = /* glsl */ `
  varying float vHeroZ;
  uniform vec3 uCrestColor;
  uniform float uCrestGain;
  uniform vec4 uCrest; // low crest: position, spread. tall crest: position, spread
  uniform float uGrain;

  float heroHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float heroBump(float at, float spread) {
    float d = (vHeroZ - at) / spread;
    return exp(-d * d);
  }
`;

export const ribbonFragmentBody = /* glsl */ `
  float heroCrest = heroBump(uCrest.x, uCrest.y) + 0.7 * heroBump(uCrest.z, uCrest.w);
  outgoingLight = mix(outgoingLight, uCrestColor * uCrestGain, min(heroCrest, 1.0));
  float heroGrain = heroHash(floor(gl_FragCoord.xy));
  outgoingLight *= 1.0 + uGrain * (heroGrain - 0.62);
`;

// --- gold: patched into MeshStandardMaterial ---------------------------------
// Keeps a glint from burning out to white (its colour is kept, only its
// strength is capped) and adds a little of the ribbons' print grain.

export const goldFragmentHead = /* glsl */ `
  uniform float uGrain;
  uniform float uPeak;

  float goldHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
`;

export const goldFragmentBody = /* glsl */ `
  float goldTop = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
  outgoingLight *= min(1.0, uPeak / max(goldTop, 0.0001));
  outgoingLight *= 1.0 + uGrain * 0.4 * (goldHash(floor(gl_FragCoord.xy)) - 0.62);
`;

// --- pulses of light that run along the middle of each ribbon ---------------
// Each strip keeps its own clock, cut into slots. One pulse is launched per
// slot, a random moment into it, and crosses the whole strip from the camera
// end to the plinth.

export const lightVertex = /* glsl */ `
  attribute vec3 aSeed; // strip id, slot length, clock offset
  varying vec2 vUv;
  varying vec3 vSeed;
  varying float vDepth;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const lightFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uSpeed;
  uniform float uTravel; // clock units a pulse needs to cross the strip
  uniform float uSize; // half length of a pulse, as a share of the strip
  uniform float uSoft;
  uniform float uMaxDepth; // pulses further than this are hidden, 0 = no limit
  varying vec2 vUv;
  varying vec3 vSeed;
  varying float vDepth;

  // sine-free hash: stays stable for the large slot numbers a long session reaches
  float hash(float n) {
    n = fract(n * 0.1031);
    n *= n + 33.33;
    n *= n + n;
    return fract(n);
  }

  float pulse(float slot, float clock, float slotLength, float id) {
    float launch = (slot + hash(slot + id) * 0.4) * slotLength;
    float along = clamp((clock - launch) / uTravel, 0.0, 1.0);
    float ends = smoothstep(0.0, uSize, along) * smoothstep(0.0, uSize, 1.0 - along);
    float d = vUv.y - along;
    return smoothstep(0.0, uSoft, d + uSize) * smoothstep(0.0, uSoft, uSize - d) * ends;
  }

  void main() {
    // The seeds are the same at every vertex of a strip, but interpolation
    // still leaves rounding noise in them. Snap them so every pixel of a
    // strip agrees on when its pulses launch.
    vec3 seed = floor(vSeed * 512.0 + 0.5) / 512.0;
    float id = floor(seed.x * 512.0);
    float slotLength = mix(0.45, 1.0, seed.y);
    float clock = uTime * uSpeed + seed.z * 7.0;
    float slot = floor(clock / slotLength);
    float glow = 0.0;
    for (int k = 0; k < 3; k++) {
      glow = max(glow, pulse(slot - float(k), clock, slotLength, id));
    }
    float near = uMaxDepth <= 0.0 ? 1.0 : 1.0 - smoothstep(uMaxDepth * 0.82, uMaxDepth, vDepth);
    float across = smoothstep(0.0, 0.3, 1.0 - abs(vUv.x * 2.0 - 1.0));
    float alpha = glow * near * across;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor * uIntensity, alpha);
  }
`;

// --- dust -------------------------------------------------------------------

export const dustVertex = /* glsl */ `
  attribute vec4 aRand; // size, phase, speed, tint
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uBoxMin;
  uniform vec3 uBoxSize;
  varying float vAlpha;
  varying float vTint;
  varying float vSoft;

  void main() {
    vec3 p = position;
    p.y += uTime * 0.012 * (0.35 + aRand.z);
    p.z -= uTime * 0.02 * (0.5 + aRand.z);
    p.x += sin(uTime * 0.17 + aRand.y * 6.2831) * 0.05;
    p = uBoxMin + mod(p - uBoxMin, uBoxSize);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.001);
    // specks close to the lens go soft and large, like out-of-focus dust
    float blur = smoothstep(2.6, 0.5, depth);
    float size = aRand.x * (1.0 + blur * 5.0) * uScale / depth;
    gl_PointSize = clamp(size, 1.0, 70.0);

    // fade near the walls of the box so nothing pops when it wraps
    vec3 edge = (p - uBoxMin) / uBoxSize;
    float wrap = smoothstep(0.0, 0.08, edge.y) * smoothstep(1.0, 0.92, edge.y)
      * smoothstep(0.0, 0.06, edge.z) * smoothstep(1.0, 0.94, edge.z);
    float twinkle = 0.6 + 0.4 * sin(uTime * (0.4 + aRand.z) + aRand.y * 40.0);
    vAlpha = (0.5 * pow(1.0 - blur, 3.0) + 0.018) * wrap * twinkle * smoothstep(0.3, 1.2, depth);
    vTint = aRand.w;
    vSoft = blur;
  }
`;

export const dustFragment = /* glsl */ `
  uniform vec3 uWarm;
  uniform vec3 uCool;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vTint;
  varying float vSoft;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float disc = smoothstep(1.0, mix(0.2, 0.8, vSoft), d);
    float ring = smoothstep(0.55, 0.9, d) * smoothstep(1.0, 0.9, d) * vSoft * 0.5;
    float alpha = (disc + ring) * vAlpha * uOpacity;
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(mix(uCool, uWarm, vTint), alpha);
  }
`;

// --- lens transition --------------------------------------------------------
// An expanding lens that shows the home view through a fisheye with colour
// fringing, used when the hold is released.

export const lensVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const lensFragment = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform sampler2D tNext;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uStrength;
  uniform vec3 uRim;
  varying vec2 vUv;

  vec2 toUv(vec2 p) {
    return clamp(p / vec2(uAspect, 1.0) + 0.5, 0.0, 1.0);
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = length(p);
    float reach = 0.5 * length(vec2(uAspect, 1.0)) * 1.1;
    float radius = max(uRadius * reach, 0.0001);
    float k = clamp(d / radius, 0.0, 1.0);
    float power = uStrength * (1.0 - uRadius);

    // inside: the next view, bulged in the middle and squeezed at the rim
    float zoom = mix(1.0 - 0.4 * power, 1.0 + 1.1 * power, k * k);
    float fringe = 0.07 * power * k * k + 0.003;
    vec3 next = vec3(
      texture2D(tNext, toUv(p * zoom * (1.0 + fringe))).r,
      texture2D(tNext, toUv(p * zoom)).g,
      texture2D(tNext, toUv(p * zoom * (1.0 - fringe))).b
    );

    // outside: the current view, nudged away from the rim
    float push = exp(-max(d - radius, 0.0) * 8.0) * 0.07 * power;
    vec3 current = vec3(
      texture2D(tDiffuse, toUv(p * (1.0 - push * 1.3))).r,
      texture2D(tDiffuse, toUv(p * (1.0 - push))).g,
      texture2D(tDiffuse, toUv(p * (1.0 - push * 0.7))).b
    );

    float feather = 0.004 + 0.014 * power;
    float inside = smoothstep(radius, radius - feather, d);
    vec3 color = mix(current, next, inside);

    float rim = smoothstep(0.012, 0.0, abs(d - radius)) * power;
    color += uRim * rim * 0.3;

    gl_FragColor = vec4(color, 1.0);
  }
`;
