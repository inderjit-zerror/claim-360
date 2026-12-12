import * as THREE from "three";
import { smoothstep } from "@/components/home/hero/ribbons";
import { FLOOR, HUB, SHAPE } from "./config";

// Procedural geometry for the third version of the hero: the silk.
//
// Six ribbons run side by side, each in its own lane. All of them follow the
// same kind of line (a crest in front of the camera, a tall arch behind it,
// then a long low track to the lotus), but each takes it a little earlier or
// later, and the two halves of the bundle take the arch and the track out of
// step with each other, so the bundle weaves. Seen from above it also snakes
// from side to side. Some ribbons turn over at every crest, which brings
// their gold reverse to the top.
//
// The lotus at the far end is cut from the same silk: short ribbons that
// widen and then come to a point, curling up round the coin.

const DEG = Math.PI / 180;
const STEP = 0.06; // centreline sampling distance, world units
const THICKNESS = 0.036;
const START = -2.9; // where a ribbon begins, out of sight below the camera
const lerp = (a, b, t) => a + (b - a) * t;

// A smooth hill: 1 at `at`, 0 from `reach` away on either side.
const hill = (z, at, reach) => 0.5 * (1 + Math.cos(Math.PI * Math.min(1, Math.abs(z - at) / reach)));

// Height of a ribbon's centreline at z.
function heightAt(def, z) {
  const { low, tall, track } = SHAPE;
  const arch = tall[def.half];
  let y = FLOOR;
  y += low.height * hill(z, low.at + def.shift, low.reach);
  y += arch.height * hill(z, arch.at + def.shift * 1.5, arch.reach);
  // the track: low waves, the two halves of the bundle out of step
  const run = smoothstep(track.from, track.from + 3, z) * (1 - smoothstep(track.to - 4, track.to, z));
  y += track.swell * Math.sin((z - track.from) * track.pace + def.half * Math.PI) * run;
  // every ribbon comes down onto the floor to run in under the lotus
  return y + def.raise * (1 - smoothstep(track.to - 3, track.to + 1.5, z));
}

// How far the lanes have closed up at z (0: side by side, 1: under the lotus).
const gatherAt = (z) => smoothstep(SHAPE.gather[0], SHAPE.gather[1], z);

// Where a ribbon's centreline is across the bundle at z.
function acrossAt(def, z) {
  const { sweep } = SHAPE;
  const lane = (def.lane[0] + def.lane[1]) / 2;
  const sway = sweep.size * Math.sin((z - sweep.from) * sweep.pace) * smoothstep(sweep.from, sweep.from + 5, z);
  return lerp(lane + sway, HUB.x + lane * 0.4, gatherAt(z));
}

// How far a ribbon has turned over by z, in radians.
function rollAt(def, z) {
  if (!def.twist) return 0;
  const { low, tall, track, turn } = SHAPE;
  const first = low.at + def.shift;
  const second = tall[def.half].at + def.shift * 1.5;
  let turns = smoothstep(first + turn.low[0], first + turn.low[1], z) + smoothstep(second + turn.tall[0], second + turn.tall[1], z);
  for (const at of track.twists) {
    const middle = at + def.shift * 2;
    turns += smoothstep(middle - 1.4, middle + 1.4, z);
  }
  return def.twist * Math.PI * turns;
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

// Arc lengths plus a frame (tangent, face normal, width axis) carried along
// the curve without twisting, and then turned about the curve by `rolls`.
function finishLine(points, widths, rolls) {
  const n = points.length;
  const lengths = new Float32Array(n);
  for (let i = 1; i < n; i++) lengths[i] = lengths[i - 1] + points[i].distanceTo(points[i - 1]);

  const tangents = points.map((_, i) => new THREE.Vector3().subVectors(points[Math.min(i + 1, n - 1)], points[Math.max(i - 1, 0)]).normalize());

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
    const turned = side.clone().applyAxisAngle(t, rolls ? rolls[i] : 0);
    sides.push(turned);
    normals.push(new THREE.Vector3().crossVectors(turned, t).normalize());
  }
  return { points, tangents, normals, sides, lengths, widths, total: lengths[n - 1] };
}

/** Full centreline of one ribbon, from the end by the camera to the lotus. */
export function buildRibbonLine(def) {
  const raw = [];
  const end = HUB.z - 0.3;
  for (let z = START; z < end; z += 0.03) raw.push(new THREE.Vector3(acrossAt(def, z), heightAt(def, z), z));
  raw.push(new THREE.Vector3(acrossAt(def, end), heightAt(def, end), end));
  const points = resample(raw);
  const width = def.lane[1] - def.lane[0];
  return finishLine(
    points,
    points.map((p) => width * lerp(1, 0.45, gatherAt(p.z))),
    points.map((p) => rollAt(def, p.z))
  );
}

/**
 * Centreline of one lotus petal, lying along z from the middle of the flower
 * and curling upwards. It widens and then comes to a point.
 */
export function buildPetalLine({ start, length, from, to, width }) {
  const n = Math.ceil(length / STEP);
  const points = [];
  const widths = [];
  let r = start;
  let y = 0;
  for (let i = 0; i <= n; i++) {
    const a = i / n;
    const climb = lerp(from, to, Math.pow(a, 0.8)) * DEG;
    if (i > 0) {
      r += Math.cos(climb) * (length / n);
      y += Math.sin(climb) * (length / n);
    }
    points.push(new THREE.Vector3(0, y, r));
    widths.push(Math.max(0.004, width * Math.pow(Math.sin(Math.PI * (0.14 + a * 0.86)), 0.8)));
  }
  return finishLine(points, widths);
}

/**
 * A flat hoop of silk standing in the plane x = 0, like the ring of a
 * gimbal: its two faces look along x, its edges are its inner and outer rim.
 * Used for the rings inside the glass globe (see ../services/GyroScene.js).
 */
export function buildHoopLine(radius, width) {
  const n = Math.max(48, Math.ceil((radius * Math.PI * 2) / STEP));
  const line = { points: [], tangents: [], normals: [], sides: [], widths: [], lengths: new Float32Array(n + 1), total: radius * Math.PI * 2, closed: true };
  // A circle needs no frame carried along it: the exact one is known, and
  // with it the last section lands precisely on the first, with no seam.
  for (let i = 0; i <= n; i++) {
    const phi = ((i % n) / n) * Math.PI * 2;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    line.points.push(new THREE.Vector3(0, radius * cos, radius * sin));
    line.tangents.push(new THREE.Vector3(0, -sin, cos));
    line.sides.push(new THREE.Vector3(0, cos, sin)); // the silk lies flat in the plane of the hoop
    line.normals.push(new THREE.Vector3(1, 0, 0));
    line.widths.push(width);
    line.lengths[i] = (i / n) * line.total;
  }
  return line;
}

/**
 * Extrude a thin rectangular section along a line: two faces and two edges.
 *
 * phase:  where this piece is in its wave (see the vertex shader)
 * sway:   how much it moves with the wave and the pointer, 0..1
 * goldUp: true to put the gold reverse on the upper face (the petals)
 *
 * Besides position, normal and uv (across, along) every vertex carries
 * aFace (0: the blue face, 1: the gold reverse, 2: an edge) and aBand
 * (phase, sway).
 */
export function buildSilkGeometry(line, { phase = 0, sway = 1, goldUp = false } = {}) {
  const n = line.points.length;
  const ringVerts = 8;
  const count = n * ringVerts + (line.closed ? 0 : 8);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const face = new Float32Array(count);
  const band = new Float32Array(count * 2);
  const index = [];
  const corner = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const neg = new THREE.Vector3();
  const b = THICKNESS / 2;
  const upper = goldUp ? 1 : 0;
  let v = 0;

  const write = (p, nrm, u, w, kind) => {
    position.set([p.x, p.y, p.z], v * 3);
    normal.set([nrm.x, nrm.y, nrm.z], v * 3);
    uv.set([u, w], v * 2);
    face[v] = kind;
    band.set([phase, sway], v * 2);
    v++;
  };

  const corners = (i) => {
    const p = line.points[i];
    const N = line.normals[i];
    const S = line.sides[i];
    const a = line.widths[i] / 2;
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
    write(corner[1], N, 0, along, upper); // upper face
    write(corner[0], N, 1, along, upper);
    write(corner[0], S, 0, along, 2); // edge
    write(corner[3], S, 1, along, 2);
    neg.copy(N).negate();
    write(corner[3], neg, 0, along, 1 - upper); // lower face
    write(corner[2], neg, 1, along, 1 - upper);
    neg.copy(S).negate();
    write(corner[2], neg, 0, along, 2); // other edge
    write(corner[1], neg, 1, along, 2);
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

  // close the two ends
  const cap = (i, flip) => {
    corners(i);
    const base = v;
    neg.copy(line.tangents[i]).multiplyScalar(flip ? -1 : 1);
    for (let c = 0; c < 4; c++) write(corner[c], neg, c & 1, c >> 1, 2);
    if (flip) index.push(base, base + 2, base + 3, base, base + 1, base + 2);
    else index.push(base, base + 3, base + 2, base, base + 2, base + 1);
  };
  // (a hoop has no ends)
  if (!line.closed) {
    cap(0, true);
    cap(n - 1, false);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("aFace", new THREE.BufferAttribute(face, 1));
  geometry.setAttribute("aBand", new THREE.BufferAttribute(band, 2));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
