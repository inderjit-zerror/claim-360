// GLSL for the third version of the hero scene: the silk.
//
// These pieces are patched into three.js's matte (Lambert) material, so the
// silk is lit by the scene's lights and sinks into its mist like everything
// else. The dust and the gold of the coin use the home page's own shaders.

// --- vertex: the silk is never still ------------------------------------------
// A slow wave runs along every ribbon, each one at its own point in the wave,
// and the silk swells where the pointer is over it.

export const silkVertexHead = /* glsl */ `
  attribute float aFace; // 0: the blue face, 1: the gold reverse, 2: an edge
  attribute vec2 aBand; // where this piece is in its wave, and how much it moves
  uniform float uTime;
  uniform vec3 uWave; // height, waves per unit of length, speed
  uniform vec4 uSwell; // x and z of the pointer over the ribbons, how high the swell is, how wide
  varying vec2 vSilkUv;
  varying float vSilkFace;
  varying float vSilkRun;
`;

export const silkVertexBody = /* glsl */ `
  vSilkUv = uv;
  vSilkFace = aFace;
  vSilkRun = position.z;
  float silkAt = position.z * uWave.y + aBand.x;
  float silkWave = sin(silkAt - uTime * uWave.z) + 0.45 * sin(silkAt * 2.3 + uTime * uWave.z * 0.6);
  // the swell is much longer along the ribbons than it is across them
  vec2 silkAway = (position.xz - uSwell.xy) / vec2(uSwell.w, uSwell.w * 5.5);
  transformed.y += (silkWave * uWave.x + uSwell.z * exp(-dot(silkAway, silkAway))) * aBand.y;
`;

// --- fragment: two-tone silk ---------------------------------------------------
// Blue on one face, gold on the reverse and along the edges, and two fine
// gold threads set in from each edge of the blue face. The gold gives off a
// little light of its own, and a soft band of light runs along the silk.

export const silkFragmentHead = /* glsl */ `
  uniform float uTime;
  uniform vec3 uGold;
  uniform vec3 uGoldGlow;
  uniform vec3 uTrim; // threads: how far out from the middle, half their width, strength
  uniform vec3 uGlint; // light given off by: the edges, the reverse, the threads
  uniform float uGlintGain;
  uniform vec3 uSheen; // strength, bands per unit of length, speed
  uniform vec3 uSheenColor;
  uniform float uGrain;
  varying vec2 vSilkUv;
  varying float vSilkFace;
  varying float vSilkRun;

  float silkHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
`;

// goes in where the material has just worked out its base colour
export const silkFragmentColor = /* glsl */ `
  float silkEdge = step(1.5, vSilkFace);
  float silkBack = step(0.5, vSilkFace) * (1.0 - silkEdge);
  float silkOut = abs(vSilkUv.x * 2.0 - 1.0);
  float silkPixel = fwidth(vSilkUv.x) * 2.0;
  float silkThread = (1.0 - smoothstep(uTrim.y, uTrim.y + silkPixel, abs(silkOut - uTrim.x)))
    * (1.0 - silkEdge) * (1.0 - silkBack) * uTrim.z;
  diffuseColor.rgb = mix(diffuseColor.rgb, uGold, max(max(silkEdge, silkBack), silkThread));
`;

// goes in after the lighting, before the mist
export const silkFragmentLight = /* glsl */ `
  outgoingLight += uGoldGlow * (silkEdge * uGlint.x + silkBack * uGlint.y + silkThread * uGlint.z) * uGlintGain;
  float silkBand = sin(vSilkRun * uSheen.y - uTime * uSheen.z + vSilkUv.x * 1.4);
  outgoingLight += uSheenColor * pow(max(silkBand, 0.0), 30.0) * uSheen.x * (1.0 - silkEdge);
  outgoingLight *= 1.0 + uGrain * (silkHash(floor(gl_FragCoord.xy)) - 0.62);
`;
