import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Procedural geometry for the far end of the track: the money.
//
// The ribbons run into the side of a low, dark plinth. Above it floats one
// gold rupee coin, minted like a proof coin (a polished, slightly dished field
// with the rim and the sign raised from it), and three fine rings turn slowly
// around it. Everything is built from code, so there is no model file to
// download.

export const MONEY = {
  plinth: { radius: 0.85, height: 0.8, chamfer: 0.025, inlays: [0.78, 0.47] },
  // float: how far above the plinth the middle of the coin hangs
  coin: { radius: 0.42, thickness: 0.072, float: 0.82 },
  // tilt: where the ring starts, as turns about the screen's across and upright
  // lines. tumble: how fast it keeps turning about each. travel: how fast the
  // bead runs round the ring. All in radians (a second).
  rings: [
    { radius: 0.55, wire: 0.0055, tilt: [1.22, 0.25], tumble: [0.1, 0.17], travel: 0.5 },
    { radius: 0.645, wire: 0.0055, tilt: [0.45, -0.95], tumble: [-0.14, 0.08], travel: -0.36 },
    { radius: 0.74, wire: 0.0055, tilt: [-0.62, 0.55], tumble: [0.07, -0.12], travel: 0.27 },
  ],
};

// --- building blocks --------------------------------------------------------

// Spin outlines around the y axis. Each run is a list of [radius, height]
// points; a run is smooth along its length and meets the next run in a hard
// edge. Runs are drawn with the outside on their right-hand side.
export function lathe(runs, segments) {
  const position = [];
  const normal = [];
  const index = [];
  for (const run of runs) {
    const n = run.length;
    const slope = run.map((_, j) => {
      const a = run[Math.max(j - 1, 0)];
      const b = run[Math.min(j + 1, n - 1)];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
    });
    const base = position.length / 3;
    for (let i = 0; i <= segments; i++) {
      const phi = (i / segments) * Math.PI * 2;
      const c = Math.cos(phi);
      const s = Math.sin(phi);
      for (let j = 0; j < n; j++) {
        position.push(run[j][0] * c, run[j][1], run[j][0] * s);
        normal.push(slope[j][0] * c, slope[j][1], slope[j][0] * s);
      }
    }
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < n - 1; j++) {
        const a = base + i * n + j;
        index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
  }
  return finish(position, normal, index);
}

function finish(position, normal, index) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return geometry;
}

// The same outlines for the other face of the coin.
const mirrored = (runs) => runs.map((run) => run.map(([r, y]) => [r, -y]).reverse()).reverse();

// The milled edge of a coin. The wall itself is a plain cylinder; the grooves
// are in the way each narrow facet leans, which is all a reflection needs.
export function reededWall(radius, bottom, top, teeth) {
  const position = [];
  const normal = [];
  const index = [];
  const count = teeth * 2;
  for (let k = 0; k < count; k++) {
    const a0 = (k / count) * Math.PI * 2;
    const a1 = ((k + 1) / count) * Math.PI * 2;
    const lean = (a0 + a1) / 2 + (k % 2 ? 0.7 : -0.7);
    const base = position.length / 3;
    position.push(radius * Math.cos(a0), bottom, radius * Math.sin(a0), radius * Math.cos(a0), top, radius * Math.sin(a0));
    position.push(radius * Math.cos(a1), bottom, radius * Math.sin(a1), radius * Math.cos(a1), top, radius * Math.sin(a1));
    for (let v = 0; v < 4; v++) normal.push(Math.cos(lean), 0, Math.sin(lean));
    index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  return finish(position, normal, index);
}

// Merge parts that may or may not be indexed and may or may not carry uvs.
export function join(parts) {
  const plain = parts.map((part) => {
    const geometry = part.index ? part.toNonIndexed() : part;
    geometry.deleteAttribute("uv");
    return geometry;
  });
  const merged = mergeGeometries(plain);
  parts.forEach((part) => part.dispose());
  plain.forEach((part) => part.dispose());
  merged.computeBoundingSphere();
  return merged;
}

// --- the rupee sign ---------------------------------------------------------

// Outline of a line drawn with a flat pen: the points down one side, then back
// up the other. Corners are mitred, so a sharp turn comes to a point.
function strokeShape(points, width) {
  const half = width / 2;
  const n = points.length;
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const before = points[Math.max(i - 1, 0)];
    const after = points[Math.min(i + 1, n - 1)];
    const from = i > 0 ? p : after;
    const to = i < n - 1 ? p : before;
    // unit normals of the segment arriving and the segment leaving
    let ax = -(from[1] - before[1]);
    let ay = from[0] - before[0];
    let bx = -(after[1] - to[1]);
    let by = after[0] - to[0];
    const al = Math.hypot(ax, ay) || 1;
    const bl = Math.hypot(bx, by) || 1;
    ax /= al;
    ay /= al;
    bx /= bl;
    by /= bl;
    let mx = ax + bx;
    let my = ay + by;
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml;
    my /= ml;
    const reach = Math.min(half / Math.max(mx * ax + my * ay, 0.2), half * 3);
    left.push(new THREE.Vector2(p[0] + mx * reach, p[1] + my * reach));
    right.push(new THREE.Vector2(p[0] - mx * reach, p[1] - my * reach));
  }
  return new THREE.Shape(left.concat(right.reverse()));
}

// The rupee sign as three pen strokes, in a box about one unit tall: the two
// bars, then the bowl running on into the leg.
function rupeeStrokes() {
  const bowl = [[-0.12, 0.47]];
  for (let i = 0; i <= 24; i++) {
    const angle = Math.PI / 2 - (i / 24) * Math.PI;
    bowl.push([-0.05 + Math.cos(angle) * 0.245, 0.225 + Math.sin(angle) * 0.245]);
  }
  bowl.push([-0.31, -0.02], [0.17, -0.53]);
  return [
    [[-0.33, 0.47], [0.33, 0.47]],
    [[-0.33, 0.225], [0.33, 0.225]],
    bowl,
  ];
}

// The sign, raised by `depth`. It comes out lying in the x/z plane with its
// base at y = 0, reading correctly from above.
export function buildSymbol(size, depth) {
  const pen = 0.088 * size;
  const edge = depth * 0.22;
  const shapes = rupeeStrokes().map((stroke) =>
    strokeShape(
      stroke.map(([x, y]) => [x * size, (y + 0.03) * size]),
      pen
    )
  );
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: depth - edge,
    bevelEnabled: true,
    bevelThickness: edge,
    bevelSize: edge,
    bevelOffset: -edge,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

// --- the coin ---------------------------------------------------------------
// Both parts come out lying flat, faces along y.

// Heights of the coin's face, as shares of half its thickness.
const FIELD_MIDDLE = 0.28;
const FIELD_EDGE = 0.62;
const RELIEF = 0.9;

// The polished part: the dished field on both faces, the rim and the edge.
export function buildCoinBody() {
  const { radius, thickness } = MONEY.coin;
  const h = thickness / 2;
  const chamfer = h * 0.18;
  const inner = radius * 0.91; // where the rim ends
  const field = inner - h * 0.2;

  // the field is a shallow dish, so a reflection slides across it instead of
  // the whole face lighting up at once
  const dish = [];
  for (let i = 0; i <= 14; i++) {
    const r = field * (1 - i / 14);
    dish.push([r, h * (FIELD_MIDDLE + (FIELD_EDGE - FIELD_MIDDLE) * (r / field) ** 2)]);
  }
  const top = [
    [[radius, h - chamfer], [radius - chamfer, h]],
    [[radius - chamfer, h], [inner, h]],
    [[inner, h], [field, h * FIELD_EDGE]],
    dish,
  ];
  return join([lathe([...mirrored(top), ...top], 144), reededWall(radius, -(h - chamfer), h - chamfer, 150)]);
}

// The frosted part: a fine ring inside the rim and the rupee sign, on both faces.
export function buildCoinRelief() {
  const { radius, thickness } = MONEY.coin;
  const h = thickness / 2;
  const ring = radius * 0.8;
  const width = radius * 0.022;
  const slope = h * 0.12;
  const sunk = h * 0.4; // below the dish, so nothing floats
  const top = [
    [[ring + width + slope, sunk], [ring + width, h * RELIEF]],
    [[ring + width, h * RELIEF], [ring - width, h * RELIEF]],
    [[ring - width, h * RELIEF], [ring - width - slope, sunk]],
  ];
  const base = h * 0.2;
  const sign = buildSymbol(radius * 1.08, h * RELIEF - base);
  sign.translate(0, base, 0);
  // the other face: turned over so that it stands upright again once the coin
  // has spun half a turn about the sign's own upright
  const back = sign.clone().rotateZ(Math.PI);
  return join([lathe([...mirrored(top), ...top], 144), sign, back]);
}

// A fine ring with one bead riding on it. It lies in the x/y plane.
export function buildRingGeometry({ radius, wire }) {
  const ring = new THREE.TorusGeometry(radius, wire, 10, 220);
  const bead = new THREE.SphereGeometry(wire * 3.4, 24, 16);
  bead.translate(radius, 0, 0);
  return join([ring, bead]);
}

// --- the plinth -------------------------------------------------------------
// All three come out with the middle of the top face at the origin.

export function buildPlinthGeometry() {
  const { radius, height, chamfer } = MONEY.plinth;
  return lathe(
    [
      [[radius, -height], [radius, -chamfer]],
      [[radius, -chamfer], [radius - chamfer, 0]],
      [[radius - chamfer, 0], [0, 0]],
    ],
    128
  );
}

// Hairlines inlaid in the top.
export function buildInlayGeometry() {
  const lines = MONEY.plinth.inlays.map((r) => new THREE.RingGeometry(r - 0.004, r + 0.004, 160));
  const geometry = join(lines);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0.002, 0);
  return geometry;
}

// A soft pool of light under the coin.
export function buildGlow() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const fade = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, "rgba(255, 255, 255, 1)");
  fade.addColorStop(0.35, "rgba(255, 255, 255, 0.32)");
  fade.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  const geometry = new THREE.PlaneGeometry(MONEY.plinth.radius * 1.7, MONEY.plinth.radius * 1.7);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0.004, 0);
  return { geometry, texture };
}

// --- the studio -------------------------------------------------------------
// Polished gold shows nothing but its surroundings, so it needs some. This is
// a small photo studio (a dark room, soft boxes, a few strip lights) that is
// never drawn itself: it is rendered once into a reflection map for the gold.
//
// facing: the compass direction, seen from the coin, of the camera at the end
// of the fly-through. The lights are arranged around that view.
//
// Each lamp: [colour, power, width, height, degrees round from the camera,
// degrees above the horizon].
const LAMPS = [
  ["warm", 0.95, 10, 10, 14, 50], // key: above the camera's shoulder. Its lower edge crosses the coin's face
  ["warm", 0.5, 16, 16, 0, 86], // overhead soft box
  ["warm", 1.4, 1.3, 12, -58, 8], // strip lights, round the room
  ["warm", 1.0, 1.1, 12, 96, 6],
  ["warm", 1.3, 1.3, 12, 168, 10],
  ["cool", 1.6, 1.6, 12, -128, 4], // one in the brand blue
  ["cool", 0.6, 10, 5, 60, -38], // cool bounce from the floor
  ["warm", 0.25, 14, 14, 0, -86], // warm floor, so undersides are not black
];

export function buildStudio(renderer, facing, colors, lamps = LAMPS) {
  const scene = new THREE.Scene();
  const room = new THREE.Group();
  room.rotation.y = facing;
  scene.add(room);
  const made = [];

  const shell = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: colors.room, side: THREE.BackSide }));
  room.add(shell);
  made.push(shell);

  for (const [color, power, width, height, across, up] of lamps) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color(colors[color]).multiplyScalar(power), side: THREE.DoubleSide }));
    const a = THREE.MathUtils.degToRad(across);
    const e = THREE.MathUtils.degToRad(up);
    panel.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(12);
    panel.lookAt(0, 0, 0);
    room.add(panel);
    made.push(panel);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.035);
  pmrem.dispose();
  made.forEach((mesh) => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  return target;
}
