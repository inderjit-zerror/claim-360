import * as THREE from "three";
import { buildSymbol, join, lathe, reededWall } from "@/components/home/hero/money";

// Procedural geometry for the second version of the hero: the sunken coins.
//
// One coin is built, one unit in radius, and drawn many times at different
// sizes. It is a rupee coin read as a dial: a raised rim with a milled edge,
// a ring of tick marks inside it (one every five degrees, a longer one every
// thirty), a fine raised band and the rupee sign in the middle. Both faces
// are the same. Everything is built from code, so there is no model file to
// download.

export const COIN = {
  thickness: 0.17,
  chamfer: 0.016,
  rim: 0.895, // where the raised rim ends
  sunk: 0.02, // how far the field lies below the rim
  band: [0.7, 0.735], // the fine raised band
  ticks: 72,
  tick: [0.782, 0.856], // a tick mark, from and to
  longTick: 0.762, // where every sixth one starts instead
  sign: 1.04, // size of the rupee sign
  relief: 0.012, // height of the tick marks and the band
};

// The same outlines for the other face of the coin.
const mirrored = (runs) => runs.map((run) => run.map(([r, y]) => [r, -y]).reverse()).reverse();

// Tick marks for the upper face, lying flat.
function buildTicks(field) {
  const { ticks, tick, longTick, relief } = COIN;
  const parts = [];
  const root = 0.008; // how far each mark reaches down into the field, so none floats
  for (let k = 0; k < ticks; k++) {
    const from = k % 6 === 0 ? longTick : tick[0];
    const length = tick[1] - from;
    const mark = new THREE.BoxGeometry(length, relief + root, k % 6 === 0 ? 0.013 : 0.009);
    mark.translate(from + length / 2, field + (relief - root) / 2, 0);
    mark.rotateY((k / ticks) * Math.PI * 2);
    parts.push(mark);
  }
  return parts;
}

/**
 * The coin, standing up: its faces along z, the rupee sign upright along y.
 * One unit in radius.
 */
export function buildSunkenCoin() {
  const { thickness, chamfer, rim, sunk, band, relief, sign } = COIN;
  const h = thickness / 2;
  const field = h - sunk;
  const slope = 0.008;
  const top = [
    [[1, h - chamfer], [1 - chamfer, h]], // outer chamfer
    [[1 - chamfer, h], [rim, h]], // the rim
    [[rim, h], [rim - 0.012, field]], // down into the field
    [[rim - 0.012, field], [band[1] + slope, field]],
    [[band[1] + slope, field], [band[1], field + relief]], // the fine band
    [[band[1], field + relief], [band[0], field + relief]],
    [[band[0], field + relief], [band[0] - slope, field]],
    [[band[0] - slope, field], [0, field]],
  ];

  const marks = buildTicks(field);
  const symbol = buildSymbol(sign, relief + 0.012);
  symbol.translate(0, field - 0.006, 0);

  const geometry = join([
    lathe([...mirrored(top), ...top], 128),
    reededWall(1, -(h - chamfer), h - chamfer, 120),
    ...marks,
    // the other face: turned over, so each side reads correctly when seen
    ...marks.map((mark) => mark.clone().rotateZ(Math.PI)),
    symbol,
    symbol.clone().rotateZ(Math.PI),
  ]);
  geometry.rotateX(Math.PI / 2);
  geometry.computeBoundingSphere();
  return geometry;
}

// A fine ring lying flat, one unit in radius: the ripples of light under the
// recovered coin.
export function buildRippleGeometry() {
  const geometry = new THREE.TorusGeometry(1, 0.006, 6, 128);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}
