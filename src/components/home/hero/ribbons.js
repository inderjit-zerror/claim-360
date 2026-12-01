import * as THREE from "three";

// Procedural geometry for the hero.
//
// Seven thin ribbons run side by side, each standing in its own vertical
// plane. They share one profile: flat along the floor, over a tall crest,
// down into a valley, over a low crest and then down past the camera. The
// camera sits just in front of the low crest and looks along the bundle, so
// the low crests read as arches and everything behind them sinks into fog.
// At the far end every ribbon rolls up into a coil around a shared axle.

const DEG = Math.PI / 180;
const STEP = 0.055; // centreline sampling distance, world units
const THICKNESS = 0.04;

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Shared profile as [z, y] cubic Béziers, starting at the end nearest the
// camera. z runs away from the camera, y is up.
const PROFILE = [
  [[-2.75, -3.9], [-2.5, -2.2], [-1.3, -1.0], [0.4, -1.0]], // up to the low crest
  [[0.4, -1.0], [2.5, -1.0], [3.3, -4.2], [4.4, -4.2]], // into the valley
  [[4.4, -4.2], [6.0, -4.2], [6.6, 1.2], [10.8, 1.2]], // up the tall crest
  [[10.8, 1.2], [13.2, 1.2], [15.4, -3.0], [18.6, -3.0]], // back to the floor
];
const FLOOR = -3.0;

// Axle the coils wrap around (it runs along x).
export const HUB = new THREE.Vector3(0.1, -2.2, 38.2);

// lane: the strip of x the ribbon occupies. raise: how far the whole ribbon
// sits above the shared profile. hover: whether it floats and lifts under
// the pointer (two stay still so the moving ones have something to part from).
export const RIBBONS = [
  { id: "a", lane: [0.16, 0.36], raise: 0.29, hover: true },
  { id: "b", lane: [0.05, 0.25], raise: 0, hover: false },
  { id: "c", lane: [-0.1, 0.0], raise: 0.34, hover: true },
  { id: "d", lane: [-0.37, -0.27], raise: 0.35, hover: true },
  { id: "e", lane: [0.29, 0.59], raise: 0, hover: true },
  { id: "f", lane: [-0.25, -0.05], raise: 0.23, hover: false },
  { id: "g", lane: [-0.22, -0.02], raise: 0.07, hover: true },
];

function bezier(seg, t, out) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  out[0] = a * seg[0][0] + b * seg[1][0] + c * seg[2][0] + d * seg[3][0];
  out[1] = a * seg[0][1] + b * seg[1][1] + c * seg[2][1] + d * seg[3][1];
  return out;
}

// Re-space a polyline so its points sit STEP apart.
function resample(points) {
  const out = [points[0].clone()];
  let carried = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = a.distanceTo(b);
    let at = STEP - carried;
    while (at <= length) {
      out.push(new THREE.Vector3().lerpVectors(a, b, at / length));
      at += STEP;
    }
    carried = length - (at - STEP);
  }
  return out;
}

// Full centreline of one ribbon, from the end by the camera to its coil.
export function buildCenterline(def) {
  const x = (def.lane[0] + def.lane[1]) / 2;
  const width = def.lane[1] - def.lane[0];
  const raw = [];
  const p = [0, 0];

  // 1. the shared profile
  PROFILE.forEach((seg, index) => {
    const n = 120;
    for (let i = index === 0 ? 0 : 1; i <= n; i++) {
      bezier(seg, i / n, p);
      raw.push(new THREE.Vector3(x, p[1] + def.raise, p[0]));
    }
  });

  // 2. flat run along the floor, then the coil: the ribbon meets the bottom
  // of its circle and winds inwards
  const radius = HUB.y - (FLOOR + def.raise);
  const pitch = THICKNESS + 0.05; // gap between turns
  const turns = 1.2 + (0.8 - radius) * 0.6;
  raw.push(new THREE.Vector3(x, FLOOR + def.raise, HUB.z));
  const sweep = Math.PI * 2 * turns;
  for (let a = 4 * DEG; a < sweep; a += 4 * DEG) {
    const r = radius - (pitch * a) / (Math.PI * 2);
    const theta = -Math.PI / 2 + a;
    raw.push(new THREE.Vector3(x, HUB.y + r * Math.sin(theta), HUB.z + r * Math.cos(theta)));
  }

  return finishLine(resample(raw), width, THICKNESS);
}

// A hoop around the hub axle. arc < 360 leaves a gap.
export function buildRingLine(radius, width, thickness, arc = 360) {
  const points = [];
  const closed = arc >= 360;
  const sweep = arc * DEG;
  const n = Math.max(24, Math.ceil((radius * sweep) / STEP));
  for (let i = 0; i <= n; i++) {
    const phi = (i / n) * sweep;
    points.push(new THREE.Vector3(0, radius * Math.cos(phi), radius * Math.sin(phi)));
  }
  return finishLine(points, width, thickness, closed);
}

// Arc lengths plus a twist-free frame (tangent, outward normal, width axis)
// carried along the curve by parallel transport. Every curve here lies in a
// plane of constant x, so the width axis starts out along -x.
function finishLine(points, width, thickness, closed = false) {
  const n = points.length;
  const lengths = new Float32Array(n);
  for (let i = 1; i < n; i++) lengths[i] = lengths[i - 1] + points[i].distanceTo(points[i - 1]);

  const tangents = [];
  for (let i = 0; i < n; i++) {
    let a = points[Math.max(i - 1, 0)];
    let b = points[Math.min(i + 1, n - 1)];
    if (closed && i === 0) a = points[n - 2];
    if (closed && i === n - 1) b = points[1];
    tangents.push(new THREE.Vector3().subVectors(b, a).normalize());
  }

  const sides = [];
  const normals = [];
  const side = new THREE.Vector3(-1, 0, 0);
  const axis = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = tangents[i];
    if (i > 0) {
      axis.crossVectors(tangents[i - 1], t);
      const sin = axis.length();
      if (sin > 1e-9) side.applyAxisAngle(axis.divideScalar(sin), Math.asin(Math.min(1, sin)));
    }
    side.addScaledVector(t, -side.dot(t)).normalize();
    sides.push(side.clone());
    normals.push(new THREE.Vector3().crossVectors(side, t).normalize());
  }

  return { points, tangents, normals, sides, lengths, width, thickness, total: lengths[n - 1], closed };
}

// Extrude a rectangular section along the line. Four flat faces, hard edges.
export function buildRibbonGeometry(line) {
  const n = line.points.length;
  const ringVerts = 8;
  const capVerts = line.closed ? 0 : 8;
  const position = new Float32Array((n * ringVerts + capVerts) * 3);
  const normal = new Float32Array((n * ringVerts + capVerts) * 3);
  const uv = new Float32Array((n * ringVerts + capVerts) * 2);
  const index = [];
  const corner = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const neg = new THREE.Vector3();
  const a = line.width / 2;
  const b = line.thickness / 2;
  let v = 0;

  const write = (p, nrm, u, w) => {
    position[v * 3] = p.x;
    position[v * 3 + 1] = p.y;
    position[v * 3 + 2] = p.z;
    normal[v * 3] = nrm.x;
    normal[v * 3 + 1] = nrm.y;
    normal[v * 3 + 2] = nrm.z;
    uv[v * 2] = u;
    uv[v * 2 + 1] = w;
    v++;
  };

  const corners = (i) => {
    const p = line.points[i];
    const N = line.normals[i];
    const S = line.sides[i];
    corner[0].copy(p).addScaledVector(N, b).addScaledVector(S, a);
    corner[1].copy(p).addScaledVector(N, b).addScaledVector(S, -a);
    corner[2].copy(p).addScaledVector(N, -b).addScaledVector(S, -a);
    corner[3].copy(p).addScaledVector(N, -b).addScaledVector(S, a);
  };

  for (let i = 0; i < n; i++) {
    corners(i);
    const N = line.normals[i];
    const S = line.sides[i];
    const along = line.lengths[i] / line.total;
    write(corner[1], N, 0, along); // outer face
    write(corner[0], N, 1, along);
    write(corner[0], S, 0, along); // wall
    write(corner[3], S, 1, along);
    neg.copy(N).negate();
    write(corner[3], neg, 0, along); // inner face
    write(corner[2], neg, 1, along);
    neg.copy(S).negate();
    write(corner[2], neg, 0, along); // other wall
    write(corner[1], neg, 1, along);
  }

  for (let i = 0; i < n - 1; i++) {
    for (let f = 0; f < 4; f++) {
      const i0 = i * ringVerts + f * 2;
      const i1 = i0 + 1;
      const i2 = i0 + ringVerts;
      const i3 = i1 + ringVerts;
      index.push(i0, i1, i2, i1, i3, i2);
    }
  }

  if (!line.closed) {
    const cap = (i, flip) => {
      corners(i);
      const base = v;
      neg.copy(line.tangents[i]).multiplyScalar(flip ? -1 : 1);
      for (let c = 0; c < 4; c++) write(corner[c], neg, c & 1, c >> 1);
      if (flip) index.push(base, base + 2, base + 3, base, base + 1, base + 2);
      else index.push(base, base + 3, base + 2, base, base + 2, base + 1);
    };
    cap(0, true);
    cap(n - 1, false);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

// A hairline strip down the middle of the outer face. It carries the pulses
// of light; uv.y runs from 0 at the camera end to 1 at the coil.
export function buildLightGeometry(line, seeds) {
  const n = line.points.length;
  const position = new Float32Array(n * 2 * 3);
  const uv = new Float32Array(n * 2 * 2);
  const seed = new Float32Array(n * 2 * 3);
  const index = [];
  const p = new THREE.Vector3();
  const half = 0.015;
  const lift = line.thickness / 2 + 0.004;

  for (let i = 0; i < n; i++) {
    for (let e = 0; e < 2; e++) {
      const v = i * 2 + e;
      p.copy(line.points[i])
        .addScaledVector(line.normals[i], lift)
        .addScaledVector(line.sides[i], e ? half : -half);
      position[v * 3] = p.x;
      position[v * 3 + 1] = p.y;
      position[v * 3 + 2] = p.z;
      uv[v * 2] = e;
      uv[v * 2 + 1] = line.lengths[i] / line.total;
      seed.set(seeds, v * 3);
    }
    if (i < n - 1) {
      const i0 = i * 2;
      index.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
  geometry.setIndex(index);
  return geometry;
}

// A coarse, invisible copy of the outer face of the first arch, used only for
// pointer picking. The full ribbon has thousands of triangles and most of it
// is lost in fog; testing the pointer against this instead costs almost nothing.
export function buildPickGeometry(line, maxZ = 4.6, stride = 3) {
  const rows = [];
  for (let i = 0; i < line.points.length; i += stride) {
    if (line.points[i].z > maxZ) break;
    rows.push(i);
  }
  const position = new Float32Array(rows.length * 2 * 3);
  const index = [];
  const p = new THREE.Vector3();
  const a = line.width / 2;
  const b = line.thickness / 2;
  rows.forEach((i, k) => {
    for (let e = 0; e < 2; e++) {
      p.copy(line.points[i])
        .addScaledVector(line.normals[i], b)
        .addScaledVector(line.sides[i], e ? a : -a);
      position[(k * 2 + e) * 3] = p.x;
      position[(k * 2 + e) * 3 + 1] = p.y;
      position[(k * 2 + e) * 3 + 2] = p.z;
    }
    if (k < rows.length - 1) index.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
