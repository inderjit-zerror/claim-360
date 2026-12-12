// GLSL for the second version of the hero scene.

const HASH = /* glsl */ `
  float coinHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
`;

// --- sunken coins: patched into MeshLambertMaterial ---------------------------
// Every coin is the same mesh, drawn once per coin (instancing). What makes
// each one its own is worked out here from where it stands:
//
//   crest:  how high a point is on the coin, measured in the plane of its
//           face. 1 is the very top of the rim, -1 the very bottom. The gold
//           light sits along the top, and the mist takes the coin from below.
//   aCoin:  x: how much it has been lifted (0..1), y: a number of its own,
//           z: its waterline, the crest value where the mist begins.

export const coinVertexHead = /* glsl */ `
  attribute vec4 aCoin;
  varying vec3 vCoinLocal;
  varying float vCoinCrest;
  varying vec4 vCoin;
`;

export const coinVertexBody = /* glsl */ `
  #ifdef USE_INSTANCING
    mat4 coinMatrix = modelMatrix * instanceMatrix;
  #else
    mat4 coinMatrix = modelMatrix;
  #endif
  vec3 coinAxis = normalize(coinMatrix[2].xyz);
  // "up" as far as the face of the coin allows
  vec3 coinUp = vec3(0.0, 1.0, 0.0) - coinAxis * coinAxis.y;
  coinUp /= max(length(coinUp), 0.0001);
  vec3 coinOffset = (coinMatrix * vec4(transformed, 1.0)).xyz - coinMatrix[3].xyz;
  vCoinCrest = dot(coinOffset, coinUp) / length(coinMatrix[0].xyz);
  vCoinLocal = transformed;
  vCoin = aCoin;
`;

export const coinFragmentHead = /* glsl */ `
  varying vec3 vCoinLocal;
  varying float vCoinCrest;
  varying vec4 vCoin;
  uniform float uTime;
  uniform vec3 uCrestColor;
  uniform vec3 uCrest; // strength at rest, extra on a lifted coin, how far down the rim it reaches (as a crest value)
  uniform vec3 uGlintColor;
  uniform vec3 uGlint; // turns a second, brightness, length
  uniform vec3 uMistColor;
  uniform vec3 uMistGlow;
  uniform float uGrain;
  ${HASH}
`;

export const coinFragmentBody = /* glsl */ `
  float coinNoise = coinHash(floor(gl_FragCoord.xy));

  // the mist: below its waterline the coin darkens, breaks up and is gone
  float coinSunk = smoothstep(vCoin.z + 0.3, vCoin.z - 0.26, vCoinCrest);
  if (coinSunk - 0.42 > coinNoise * 0.58) discard;
  // and a coin far off in the fog breaks up the same way, rather than
  // standing in front of the backdrop as a black disc
  #ifdef USE_FOG
    float coinFar = smoothstep(fogNear, fogFar, vFogDepth);
    if (coinFar - 0.7 > coinNoise * 0.29) discard;
  #endif

  float coinRadius = length(vCoinLocal.xy);
  float coinRim = smoothstep(0.868, 0.9, coinRadius);

  // gold along the very top of the rim, with a little spilling onto the face below it
  float coinHigh = smoothstep(uCrest.z, 1.0, vCoinCrest);
  float coinGold = coinHigh * coinHigh * (coinRim + (1.0 - coinRim) * 0.1 * smoothstep(0.5, 0.88, coinRadius));
  coinGold *= 1.0 + vCoin.x * 0.3;
  outgoingLight = mix(outgoingLight, uCrestColor * (uCrest.x + uCrest.y * vCoin.x), min(coinGold, 1.0));

  // a bead of light that runs round the rim, each coin at its own pace
  float coinTurn = atan(vCoinLocal.y, vCoinLocal.x) / 6.2831853;
  float coinBead = abs(fract(coinTurn - uTime * uGlint.x * (0.55 + vCoin.y) - vCoin.y * 7.0) - 0.5);
  outgoingLight += uGlintColor * uGlint.y * coinRim * smoothstep(uGlint.z, 0.0, coinBead);

  outgoingLight = mix(outgoingLight, uMistColor, smoothstep(0.0, 0.85, coinSunk));
  // where it enters the mist it picks up a little of the mist's own light
  outgoingLight += uMistGlow * coinSunk * (1.0 - coinSunk) * 0.55;

  outgoingLight *= 1.0 + uGrain * (coinNoise - 0.62);
`;

// --- gold: patched into MeshStandardMaterial ---------------------------------
// Keeps a glint from burning out to white (its colour is kept, only its
// strength is capped) and adds a little of the print grain.

export const goldFragmentHead = /* glsl */ `
  uniform float uGrain;
  uniform float uPeak;
  ${HASH}
`;

export const goldFragmentBody = /* glsl */ `
  float goldTop = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
  outgoingLight *= min(1.0, uPeak / max(goldTop, 0.0001));
  outgoingLight *= 1.0 + uGrain * 0.4 * (coinHash(floor(gl_FragCoord.xy)) - 0.62);
`;

// --- gold dust ----------------------------------------------------------------
// Specks that rise slowly out of the mist. They fill a box that travels with
// the camera, so there is dust wherever the camera goes.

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
    p.y += uTime * 0.03 * (0.3 + aRand.z);
    p.x += sin(uTime * 0.19 + aRand.y * 6.2831) * 0.07;
    p.z += cos(uTime * 0.13 + aRand.y * 12.566) * 0.05;
    p = uBoxMin + mod(p - uBoxMin, uBoxSize);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.001);
    // specks close to the lens go soft and large, like out-of-focus dust
    float blur = smoothstep(2.4, 0.5, depth);
    float size = aRand.x * (1.0 + blur * 5.0) * uScale / depth;
    gl_PointSize = clamp(size, 1.0, 64.0);

    // fade near the walls of the box so nothing pops when it wraps
    vec3 edge = (p - uBoxMin) / uBoxSize;
    float wrap = smoothstep(0.0, 0.1, edge.x) * smoothstep(1.0, 0.9, edge.x)
      * smoothstep(0.0, 0.12, edge.y) * smoothstep(1.0, 0.8, edge.y)
      * smoothstep(0.0, 0.08, edge.z) * smoothstep(1.0, 0.92, edge.z);
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.5 + aRand.z) + aRand.y * 40.0);
    vAlpha = (0.55 * pow(1.0 - blur, 3.0) + 0.02) * wrap * twinkle * smoothstep(0.3, 1.2, depth);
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
    float alpha = disc * vAlpha * uOpacity;
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(mix(uCool, uWarm, vTint), alpha);
  }
`;
