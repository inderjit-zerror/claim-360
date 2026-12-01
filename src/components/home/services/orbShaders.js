// GLSL for the glass sphere behind the services section.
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

// --- hoops ------------------------------------------------------------------
// Matte bands lit by three lamps and a far light, with a gold lamp behind and
// below that catches the faces turned away from the camera. The lamps fade
// with distance, which is what gives the bands their soft gradients. It is a
// handful of dot products per pixel, far cheaper than a physically based
// material.

export const ringVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vAcross; // 0 at one edge of a face, 1 at the other

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vAcross = uv.x;
    vNormal = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const ringFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLight;
  uniform vec3 uGlow;
  uniform vec3 uOrigin; // centre of the stack
  uniform float uSize; // its radius
  // lamp positions, in units of that radius
  uniform vec3 uKey;
  uniform vec3 uSide;
  uniform vec3 uBack;
  uniform vec3 uFar; // direction of the far light
  uniform vec4 uGain; // key, side, far, back
  uniform vec3 uFade; // how fast key, side and back fade with distance
  uniform vec2 uLip; // gold on the open face, and how much hotter its edges are
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vAcross;
  ${HASH}

  // light arriving at point p (facing n) from a lamp
  float lamp(vec3 n, vec3 p, vec3 at, float fade) {
    vec3 l = at - p;
    float d2 = dot(l, l);
    return max(dot(n, l) * inversesqrt(d2), 0.0) / (1.0 + fade * d2);
  }

  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n = -n;
    vec3 p = (vWorld - uOrigin) / uSize;

    float key = lamp(n, p, uKey, uFade.x);
    float side = lamp(n, p, uSide, uFade.y);
    float far = max(dot(n, uFar), 0.0);
    float back = lamp(n, p, uBack, uFade.z);

    vec3 color = uColor * uLight * (0.02 + key * uGain.x + side * uGain.y + far * uGain.z);
    // gold light from behind: a soft wash over the face, and a thin hot line
    // along its edges that the bloom turns into a glowing arc
    float lip = pow(abs(vAcross * 2.0 - 1.0), 6.0);
    color += uGlow * back * (uLip.x + lip * uLip.y) * uGain.w;

    // fine grain, so the smooth gradients do not band
    color *= 1.0 + 0.1 * (hash21(floor(gl_FragCoord.xy)) - 0.5);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// --- glass ------------------------------------------------------------------
// A see-through shell: a bright rim, a honeycomb that shows towards the edge,
// and triangular cells that light up where the pointer has been.
//
// The honeycomb is a flat triangle grid laid on the sphere from three sides
// (along x, y and z) and blended, so it never bunches up at a pole. A cell's
// light is worked out once at its centre, which makes whole cells switch on
// and off instead of a soft blob.

export const SHELL_HITS = 12;

export const shellVertex = /* glsl */ `
  varying vec3 vDir;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vDir = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const shellFragment = /* glsl */ `
  #define HITS ${SHELL_HITS}
  uniform float uTime;
  uniform vec3 uRim;
  uniform vec3 uGrid;
  uniform vec3 uLit;
  uniform float uCells;
  uniform vec4 uHits[HITS]; // xyz: a point on the sphere, w: strength
  uniform vec4 uRest; // where the pointer is resting, w: strength
  uniform float uAlight; // 0 while nothing is lit, which skips that work entirely
  uniform float uTrailReach;
  uniform float uRestReach;
  uniform vec4 uLook; // strength of: haze, rim, honeycomb, lit cells
  varying vec3 vDir;
  varying vec3 vNormal;
  varying vec3 vView;
  ${HASH}

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  // smooth 3D noise, 0..1
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = p - i;
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z
    );
  }

  // The triangle the point p falls in.
  // centre: its middle, toHex: distance to the honeycomb line it touches,
  // toEdge: distance to its own border, id: a number of its own
  void cellAt(vec2 p, out vec2 centre, out float toHex, out float toEdge, out vec2 id) {
    vec2 q = vec2(p.x - p.y * 0.57735027, p.y * 1.15470054);
    vec2 cell = floor(q);
    vec2 f = q - cell;
    float upper = step(1.0, f.x + f.y);
    vec3 bary = mix(vec3(1.0 - f.x - f.y, f.x, f.y), vec3(f.x + f.y - 1.0, 1.0 - f.y, 1.0 - f.x), upper);
    // one corner of every triangle is the middle of a hexagon; the side
    // facing it is a piece of the honeycomb
    float corner = mod(cell.x - cell.y, 3.0);
    float hub = corner < 0.5 ? bary.x : (corner < 1.5 ? bary.z : bary.y);
    toHex = hub * 0.8660254;
    toEdge = min(bary.x, min(bary.y, bary.z)) * 0.8660254;
    vec2 c = cell + mix(vec2(1.0 / 3.0), vec2(2.0 / 3.0), upper);
    centre = vec2(c.x + 0.5 * c.y, c.y * 0.8660254);
    id = floor(c * 3.0 + 0.5);
  }

  // How strongly the pointer lights a point on the sphere.
  float lightAt(vec3 point) {
    float glow = 0.0;
    for (int i = 0; i < HITS; i++) {
      vec3 d = point - uHits[i].xyz;
      glow = max(glow, uHits[i].w * (1.0 - smoothstep(0.0, uTrailReach, length(d))));
    }
    vec3 d = point - uRest.xyz;
    return max(glow, uRest.w * (1.0 - smoothstep(0.0, uRestReach, length(d))));
  }

  // One side of the grid. pixel: how much of a cell one screen pixel covers.
  // Returns (honeycomb line, lit cell).
  vec2 gridSide(vec2 side, float pixel, float depthSign, int axis) {
    vec2 p = side * uCells;
    vec2 centre;
    vec2 id;
    float toHex;
    float toEdge;
    cellAt(p, centre, toHex, toEdge, id);

    // lines thin out before they get finer than a pixel
    float line = (1.0 - smoothstep(0.02, 0.02 + pixel, toHex)) * smoothstep(0.75, 0.2, pixel);

    if (uAlight < 0.5) return vec2(line, 0.0);

    // put the cell's centre back on the sphere
    vec2 c = centre / uCells;
    float depth = depthSign * sqrt(max(1.0 - dot(c, c), 0.0));
    vec3 point = axis == 0 ? vec3(depth, c.x, c.y) : (axis == 1 ? vec3(c.y, depth, c.x) : vec3(c.x, c.y, depth));

    float glow = lightAt(point);
    float random = hash21(id + float(axis) * 17.0);
    float on = smoothstep(random * 0.6, random * 0.6 + 0.22, glow);
    float body = smoothstep(0.02, 0.02 + max(pixel, 0.05), toEdge);
    return vec2(line, on * body * (0.55 + 0.45 * hash21(id.yx + 3.0)));
  }

  void main() {
    vec3 dir = normalize(vDir);
    float facing = clamp(dot(normalize(vNormal), normalize(-vView)), 0.0, 1.0);
    float edge = 1.0 - facing;

    vec3 weight = pow(abs(dir), vec3(12.0));
    weight /= weight.x + weight.y + weight.z;
    vec2 grid = vec2(0.0);
    // measured out here: screen-space rates are not reliable inside a branch
    vec3 pixel = fwidth(dir) * uCells;
    if (weight.x > 0.004) grid += weight.x * gridSide(dir.yz, length(pixel.yz), sign(dir.x), 0);
    if (weight.y > 0.004) grid += weight.y * gridSide(dir.zx, length(pixel.zx), sign(dir.y), 1);
    if (weight.z > 0.004) grid += weight.z * gridSide(dir.xy, length(pixel.xy), sign(dir.z), 2);

    // the rim breathes and slow bands of light drift across the glass
    float breathe = noise(dir * 3.3 + vec3(0.0, uTime * 0.57, uTime * 0.19));
    float flow = noise(dir * 2.4 + vec3(uTime * 0.36, 0.0, -uTime * 0.21));
    float haze = pow(edge, 2.9) * mix(1.0, breathe * 2.0, 0.4);
    float rim = pow(edge, 11.0);

    vec3 color = uRim * (0.004 + haze * uLook.x + rim * uLook.y) * (1.0 + (flow - 0.5) * 0.68);
    color += uGrid * grid.x * (pow(edge, 3.2) + 0.004) * uLook.z;
    color += uLit * grid.y * uLook.w;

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
  uniform float uEdge; // outline of the sphere, as a share of the card
  varying vec2 vUv;
  ${HASH}

  void main() {
    float r = length(vUv);
    float d = r / uEdge;
    float outside = exp(-max(d - 1.0, 0.0) * 3.4) * 0.36;
    float inside = mix(0.05, 0.3, d * d * d);
    float glow = d > 1.0 ? outside : mix(inside, outside, smoothstep(0.92, 1.0, d));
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
