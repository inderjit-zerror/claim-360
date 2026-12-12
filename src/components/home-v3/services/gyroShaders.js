// GLSL for the third version of the backdrop behind the services section:
// the glass globe and the gyroscope inside it. The halo and the dust use the
// home page's own shaders.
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

// --- the rings and the coin -------------------------------------------------------
// Matte, lit by three lamps and a far light, with a gold lamp behind. The
// lamps fade with distance, which gives the faces their soft gradients. The
// rings are cut from the hero's silk: blue, with gold rims and two fine gold
// threads, and a band of gold let into the back. The coin uses the same
// shader with everything gold and a highlight added.

export const ringVertex = /* glsl */ `
  attribute float aFace; // 0: the front of a ring, 1: its back, 2: an edge
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vAcross; // 0 at one edge of a face, 1 at the other
  varying float vFace;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vAcross = uv.x;
    vFace = aFace;
    vNormal = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const ringFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uGold;
  uniform vec3 uLight;
  uniform vec3 uGlow;
  uniform vec3 uOrigin; // centre of the gyroscope
  uniform float uSize; // its radius
  // lamp positions, in units of that radius
  uniform vec3 uKey;
  uniform vec3 uSide;
  uniform vec3 uBack;
  uniform vec3 uFar; // direction of the far light
  uniform vec4 uGain; // key, side, far, back
  uniform vec3 uFade; // how fast key, side and back fade with distance
  uniform vec2 uLip; // gold light from behind on a face, and how much hotter its edges are
  uniform vec3 uTrim; // threads: how far out from the middle, half their width, strength
  uniform vec2 uInlay; // the gold band on the back of a ring: half its width, strength
  uniform vec3 uGlint; // light given off by: the edges, the gold band, the threads
  uniform float uShine; // highlight (the coin only)
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vAcross;
  varying float vFace;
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

    float edge = step(1.5, vFace);
    float back = step(0.5, vFace) * (1.0 - edge);
    // (kept in range: seen edge-on, a face can be handed values from beyond its rim)
    float outward = min(abs(vAcross * 2.0 - 1.0), 1.0);
    float pixel = fwidth(vAcross) * 2.0;
    float thread = (1.0 - smoothstep(uTrim.y, uTrim.y + pixel, abs(outward - uTrim.x))) * (1.0 - edge) * uTrim.z;
    float inlay = (1.0 - smoothstep(uInlay.x, uInlay.x + pixel, outward)) * back * uInlay.y;
    vec3 base = mix(uColor, uGold, max(max(edge, inlay), thread));

    float key = lamp(n, p, uKey, uFade.x);
    float side = lamp(n, p, uSide, uFade.y);
    float far = max(dot(n, uFar), 0.0);
    float behind = lamp(n, p, uBack, uFade.z);

    vec3 color = base * uLight * (0.02 + key * uGain.x + side * uGain.y + far * uGain.z);
    // gold light from behind: a soft wash over the face, hotter along its edges
    float lip = pow(outward, 6.0);
    color += uGlow * behind * (uLip.x + lip * uLip.y) * uGain.w;
    // and the gold gives off a little light of its own
    color += uGlow * (edge * uGlint.x + inlay * uGlint.y + thread * uGlint.z);

    if (uShine > 0.0) {
      vec3 toEye = normalize(cameraPosition - vWorld);
      vec3 toKey = normalize(uOrigin + uKey * uSize - vWorld);
      color += uLight * pow(max(dot(n, normalize(toEye + toKey)), 0.0), 42.0) * uShine;
    }

    // fine grain, so the smooth gradients do not band
    color *= 1.0 + 0.1 * (hash21(floor(gl_FragCoord.xy)) - 0.5);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// --- the glass globe --------------------------------------------------------------
// A see-through shell: a bright rim, and the lines of a globe (meridians and
// parallels) which turn slowly with it. Both sides of the glass are drawn, so
// the far side shows faintly through the near one. Where the pointer has
// been, a ring of light spreads over the glass and the tiles between the
// lines light up as it passes: each tile is lit as a whole (worked out once
// at its middle), brightest along its frame.

export const GLOBE_HITS = 12;

export const globeVertex = /* glsl */ `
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

export const globeFragment = /* glsl */ `
  #define HITS ${GLOBE_HITS}
  uniform float uTime;
  uniform vec3 uRim;
  uniform vec3 uGrid;
  uniform vec3 uLit;
  uniform mat3 uSpin; // turns a direction in space into one on the turning globe
  uniform vec3 uDivide; // meridians round the globe, parallels pole to pole, every how many is a strong one
  uniform vec4 uHits[HITS]; // xyz: where a ripple was dropped, w: how much life it has left
  uniform vec4 uRest; // where the pointer is resting, w: strength
  uniform float uAlight; // 0 while nothing is lit, which skips that work entirely
  uniform vec3 uRipple; // radius of a ripple when dropped, when spent, and its thickness
  uniform float uRestReach;
  uniform vec2 uTile; // a lit tile: how far its frame glows inwards, and how bright its middle is
  uniform vec4 uLook; // strength of: haze, rim, grid, lit tiles
  uniform float uFarSide;
  varying vec3 vDir;
  varying vec3 vNormal;
  varying vec3 vView;
  ${HASH}

  const float PI = 3.14159265;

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

  // How strongly the pointer lights a point on the globe: rings that spread
  // from where it has been, and a patch that grows where it rests.
  float lightAt(vec3 point) {
    float glow = 0.0;
    for (int i = 0; i < HITS; i++) {
      float life = uHits[i].w;
      float radius = mix(uRipple.y, uRipple.x, life);
      float off = abs(length(point - uHits[i].xyz) - radius);
      glow = max(glow, life * (1.0 - smoothstep(0.0, uRipple.z, off)));
    }
    return max(glow, uRest.w * (1.0 - smoothstep(0.0, uRestReach, length(point - uRest.xyz))));
  }

  void main() {
    vec3 dir = normalize(vDir);
    float facing = clamp(abs(dot(normalize(vNormal), normalize(-vView))), 0.0, 1.0);
    float edge = 1.0 - facing;
    // measured out here: screen-space rates are not reliable inside a branch
    float pixel = length(fwidth(dir));

    // the same point on the turning globe, as longitude and latitude
    vec3 g = uSpin * dir;
    float latitude = asin(clamp(g.y, -1.0, 1.0));
    float longitude = atan(g.z, g.x);
    vec2 size = vec2(2.0 * PI / uDivide.x, PI / uDivide.y); // of one tile
    vec2 q = vec2(longitude, latitude) / size;
    vec2 tile = floor(q);
    vec2 f = q - tile;
    // meridians close up towards the poles
    float squeeze = cos(latitude);
    vec2 toLine = min(f, 1.0 - f) * size * vec2(squeeze, 1.0);

    // every few lines one is drawn stronger
    vec2 nearest = floor(q + 0.5);
    vec2 strong = mix(vec2(0.5), vec2(1.0), step(mod(nearest + uDivide.z * 60.0, uDivide.z), vec2(0.5)));
    float width = 0.0032;
    vec2 ink = (1.0 - smoothstep(width, width + pixel, toLine)) * strong;
    // lines thin out before they get finer than a pixel, and near the poles
    ink.x *= smoothstep(0.55, 0.18, pixel / max(size.x * squeeze, 0.0001));
    ink.y *= smoothstep(0.55, 0.18, pixel / size.y);
    float line = max(ink.x, ink.y);

    float lit = 0.0;
    if (uAlight > 0.5 && gl_FrontFacing) {
      // the middle of this tile, put back in space
      vec2 c = (tile + 0.5) * size;
      vec3 point = vec3(cos(c.y) * cos(c.x), sin(c.y), cos(c.y) * sin(c.x)) * uSpin;
      float random = hash21(tile + 7.0);
      float on = smoothstep(random * 0.5, random * 0.5 + 0.25, lightAt(point));
      float inner = min(toLine.x, toLine.y);
      float body = smoothstep(width * 2.5, width * 2.5 + max(pixel, 0.004), inner);
      float frame = 1.0 - smoothstep(0.0, uTile.x, inner);
      lit = on * body * mix(uTile.y, 1.0, frame * frame) * (0.55 + 0.45 * hash21(tile.yx + 3.0));
    }

    // the rim breathes and slow bands of light drift across the glass
    float breathe = noise(dir * 3.3 + vec3(0.0, uTime * 0.57, uTime * 0.19));
    float flow = noise(dir * 2.4 + vec3(uTime * 0.36, 0.0, -uTime * 0.21));
    float haze = pow(edge, 2.9) * mix(1.0, breathe * 2.0, 0.4);
    float rim = pow(edge, 11.0);

    vec3 color;
    if (gl_FrontFacing) {
      color = uRim * (0.004 + haze * uLook.x + rim * uLook.y) * (1.0 + (flow - 0.5) * 0.68);
      color += uGrid * line * (0.35 + 0.65 * pow(edge, 1.6)) * uLook.z;
      color += uLit * lit * uLook.w;
    } else {
      // the far side, seen through the glass: only its lines, and fainter
      color = uGrid * line * (0.3 + 0.7 * facing) * uLook.z * uFarSide;
    }

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
