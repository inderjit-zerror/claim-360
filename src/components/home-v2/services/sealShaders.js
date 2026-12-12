// GLSL for the engraved glass seal behind the services section (version 2).
//
// Every fragment shader ends with the tone mapping and colour space chunks,
// so the same shaders work whether the scene is drawn straight to the screen
// or through the bloom pipeline.

const HASH = /* glsl */ `
  float hash21(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
`;

// --- the glass and its engraving ---------------------------------------------
// A see-through disc. Its edge is bright, like the rim of the sphere it
// replaces, and both faces are engraved with the wave patterns of a bank note
// (guilloche). Nothing here is a texture: every line is worked out from the
// angle and the distance from the middle, so it stays sharp at any size.
//
// From the edge inwards: a scale of 360 degree marks, a woven band, a wider
// band of crossing waves, and a rosette in the middle. The bands creep round
// in opposite directions, and the back face runs the other way to the front,
// so the two shift against each other as the camera moves.

export const glassVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vFace;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vLocal = position;
    vFace = normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const glassFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uGlass;
  uniform vec3 uLine;
  uniform vec3 uLit;
  uniform float uDrift; // turns a second
  uniform vec4 uTorch; // xy: where the pointer's light falls, z: its reach, w: its strength
  uniform vec4 uLook; // strength of: haze, edge, engraving, lit engraving
  varying vec3 vLocal;
  varying vec3 vFace;
  varying vec3 vNormal;
  varying vec3 vView;
  ${HASH}

  const float TURN = 6.2831853;

  // A fine line. d: distance from its middle, w: half its width, px: the
  // size of a pixel, all in the same units. A line thinner than a pixel is
  // drawn a pixel wide and fainter instead, so it never breaks up.
  float stroke(float d, float w, float px) {
    float reach = max(w, px * 0.6);
    return (1.0 - smoothstep(reach, reach + px, abs(d))) * min(1.0, w / reach);
  }

  // Distance from a point (r, theta) to the wave "mid + swing * sin(count * theta + shift)".
  float wave(float r, float theta, float mid, float swing, float count, float shift) {
    float s = count * theta + shift;
    float slope = swing * count * cos(s) / max(r, 0.04);
    return (r - (mid + swing * sin(s))) / sqrt(1.0 + slope * slope);
  }

  // How much ink there is at point p of a face (the seal is 1 in radius).
  // side: 1 for the front face, -1 for the back.
  float engraving(vec2 p, float side, float r, float px) {
    float theta = atan(p.y, p.x);
    float creep = uTime * uDrift * TURN * side;
    float ink = 0.0;

    if (r > 0.9) {
      // the scale: a mark every degree, a longer one every ten
      float degree = theta / TURN * 360.0;
      float mark = floor(degree + 0.5);
      float tenth = 1.0 - step(0.5, mod(mark, 10.0));
      float from = mix(0.921, 0.906, tenth);
      float inside = step(from, r) * step(r, 0.95);
      float across = (degree - mark) * TURN / 360.0 * r; // distance to the mark, along the arc
      ink += inside * stroke(across, 0.0011 + 0.0007 * tenth, px) * (0.55 + 0.45 * tenth);
      ink += stroke(r - 0.962, 0.0016, px);
    } else if (r > 0.69) {
      // the woven band: four waves, a quarter of a step apart
      float t = theta + creep;
      for (int j = 0; j < 4; j++) {
        ink += stroke(wave(r, t, 0.792, 0.066, 30.0, float(j) * 1.5707963), 0.0013, px);
      }
      ink += stroke(r - 0.884, 0.0015, px) + stroke(r - 0.7, 0.0015, px);
    } else if (r > 0.4) {
      // the wide band: six slower waves that cross each other
      float t = theta - creep * 0.7;
      for (int j = 0; j < 6; j++) {
        ink += stroke(wave(r, t, 0.548, 0.098, 14.0, float(j) * 1.0471976), 0.0013, px);
      }
      ink += stroke(r - 0.676, 0.0013, px) + stroke(r - 0.42, 0.0013, px);
    } else {
      // the rosette in the middle
      float t = theta + creep * 0.5;
      for (int j = 0; j < 5; j++) {
        ink += stroke(wave(r, t, 0.215, 0.15, 7.0, float(j) * 1.2566371), 0.0013, px);
      }
      ink += stroke(r - 0.398, 0.0013, px);
    }
    return min(ink, 1.6);
  }

  void main() {
    vec2 p = vLocal.xy;
    float r = length(p);
    // measured out here: screen-space rates are not reliable inside a branch
    float px = length(fwidth(p)) * 0.7071;

    float facing = clamp(abs(dot(normalize(vNormal), normalize(-vView))), 0.0, 1.0);
    float edge = 1.0 - facing;
    // 1 on the two flat faces, 0 on the rounded edge between them
    float onFace = smoothstep(0.55, 0.9, abs(vFace.z));
    float side = vFace.z >= 0.0 ? 1.0 : -1.0;

    // the pointer's light
    float torch = uTorch.w * (1.0 - smoothstep(0.0, uTorch.z, length(p - uTorch.xy)));
    // the dial is cut into small segments (rings, and sectors of each ring),
    // and each one switches on a little before or after its neighbours
    float flicker = hash21(floor(vec2(r * 26.0, atan(p.y, p.x) / TURN * 96.0 + 48.0)));
    float lit = smoothstep(flicker * 0.3, flicker * 0.3 + 0.34, torch);

    float ink = onFace > 0.01 ? engraving(p, side, r, px) * onFace : 0.0;
    // the back face is seen through the glass: a little fainter
    ink *= side > 0.0 ? 1.0 : 0.6;

    // the rounded edge: a bright rim, milled like the edge of a coin
    float milled = 0.72 + 0.28 * sin(atan(p.y, p.x) * 240.0);
    float rim = (1.0 - onFace) * (0.35 + 0.65 * pow(edge, 1.5)) * milled;
    // the glass itself: clear in the middle, hazier towards the edge
    float haze = onFace * (0.02 + 0.22 * pow(r, 5.0)) * (0.5 + 0.5 * edge) + pow(edge, 2.6) * 0.5;

    vec3 color = uGlass * (haze * uLook.x * 0.08 + rim * uLook.y * 0.34);
    color += mix(uLine * uLook.z, uLit * uLook.w, lit) * ink * (0.7 + 0.6 * r);
    color += uLit * torch * onFace * 0.012;

    // fine grain, so the soft gradients do not band
    color *= 1.0 + 0.08 * (hash21(floor(gl_FragCoord.xy)) - 0.5);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// --- the coins round the dial ---------------------------------------------------
// Matte coins lit by three lamps and a far light, with a gold lamp behind
// that catches their rims and the faces that have turned away from the
// camera. The lamps fade with distance, which gives the faces their soft
// gradients. All of them are one mesh, drawn once per coin.

export const coinVertex = /* glsl */ `
  attribute float aHeat; // 0..1: how much of the pointer's light the coin is in
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;
  varying float vHeat;

  void main() {
    #ifdef USE_INSTANCING
      mat4 coinMatrix = modelMatrix * instanceMatrix;
    #else
      mat4 coinMatrix = modelMatrix;
    #endif
    vec4 world = coinMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vLocal = position;
    vHeat = aHeat;
    vNormal = mat3(coinMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const coinFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLight;
  uniform vec3 uGlow;
  uniform vec3 uOrigin; // middle of the seal
  uniform float uSize; // its radius
  // lamp positions, in units of that radius
  uniform vec3 uKey;
  uniform vec3 uSide;
  uniform vec3 uBack;
  uniform vec3 uFar; // direction of the far light
  uniform vec4 uGain; // key, side, far, back
  uniform vec3 uFade; // how fast key, side and back fade with distance
  uniform vec3 uLip; // gold on a face, extra along its rim, and what the rim always keeps
  uniform float uRelief; // how much lighter the raised details are
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;
  varying float vHeat;
  ${HASH}

  // light arriving at point p (facing n) from a lamp
  float lamp(vec3 n, vec3 p, vec3 at, float fade) {
    vec3 l = at - p;
    float d2 = dot(l, l);
    return max(dot(n, l) * inversesqrt(d2), 0.0) / (1.0 + fade * d2);
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 p = (vWorld - uOrigin) / uSize;

    float key = lamp(n, p, uKey, uFade.x);
    float side = lamp(n, p, uSide, uFade.y);
    float far = max(dot(n, uFar), 0.0);
    float back = lamp(n, p, uBack, uFade.z);

    vec3 color = uColor * uLight * (0.03 + key * uGain.x + side * uGain.y + far * uGain.z);
    float rim = smoothstep(0.86, 0.9, length(vLocal.xy));
    // what stands up from the face (the rupee sign, the tick marks, the fine
    // band) is a shade lighter, so it still reads when the coin is small
    float raised = smoothstep(0.0665, 0.073, abs(vLocal.z)) * (1.0 - rim);
    color *= 1.0 + raised * uRelief;
    // gold: a wash from the lamp behind, a hotter line where it meets the
    // rim, and more of both on a coin the pointer's light has found
    color += uGlow * back * (uLip.x + rim * uLip.y) * uGain.w;
    color += uGlow * rim * (uLip.z + vHeat * 0.9);
    color += uGlow * vHeat * 0.08;

    color *= 1.0 + 0.1 * (hash21(floor(gl_FragCoord.xy)) - 0.5);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// --- halo -------------------------------------------------------------------
// A soft glow painted on a card that always faces the camera, behind
// everything else.

export const haloVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const haloFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uEdge; // outline of the seal, as a share of the card
  varying vec2 vUv;
  ${HASH}

  void main() {
    float r = length(vUv);
    float d = r / uEdge;
    // brightest just inside the edge of the glass, falling away on both sides
    float outside = exp(-max(d - 1.0, 0.0) * 3.0) * 0.34;
    float inside = mix(0.07, 0.34, d * d);
    float glow = d > 1.0 ? outside : inside;
    glow *= smoothstep(1.0, 0.72, r); // nothing left by the edge of the card
    glow *= 1.0 - 0.3 * vUv.y; // a little stronger underneath
    glow += (hash21(floor(gl_FragCoord.xy)) - 0.5) * 0.004;

    gl_FragColor = vec4(uColor * max(glow, 0.0), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// --- dust -------------------------------------------------------------------

export const dustVertex = /* glsl */ `
  attribute vec4 aRand; // size, phase, speed, tint
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uBox;
  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 p = position;
    p.y += uTime * 0.03 * (0.4 + aRand.z);
    p.x += sin(uTime * 0.21 + aRand.y * 6.2831) * 0.12;
    p.z += cos(uTime * 0.17 + aRand.y * 12.566) * 0.12;
    p = mod(p + uBox * 0.5, uBox) - uBox * 0.5;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aRand.x * uScale / max(-mv.z, 0.001), 1.0, 10.0);

    // fade near the walls of the box so nothing pops when it wraps
    vec3 wall = abs(p) / (uBox * 0.5);
    float wrap = smoothstep(1.0, 0.8, wall.x) * smoothstep(1.0, 0.8, wall.y);
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.5 + aRand.z) + aRand.y * 40.0);
    vAlpha = wrap * twinkle;
    vTint = aRand.w;
  }
`;

export const dustFragment = /* glsl */ `
  uniform vec3 uCool;
  uniform vec3 uWarm;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vTint;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = smoothstep(1.0, 0.25, d) * vAlpha * uOpacity;
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(mix(uCool, uWarm, vTint), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
