// Every colour and tunable for the second version of the hero scene.
//
// The idea: forgotten investments are large rupee coins lying half sunk in a
// dark mist. Each one catches a line of gold along the top of its rim. Hold
// the pointer down and the camera travels over the field, the coins ahead of
// it coming up out of the mist, to the one coin that has been recovered.

export const PALETTE = {
  background: "#03071a", // deep navy: canvas clear colour and fog
  glow: "#102a66", // soft light in the backdrop that the coins stand against
  coin: "#2449c4", // matte face of the sunken coins
  keyLight: "#c9d9ff", // main light, rakes across the faces
  skyLight: "#dfe8ff", // soft light from above
  rim: "#ffa52e", // gold along the crest of each rim
  glint: "#ffe6b0", // the bead of light that runs round a rim
  mist: "#050b24", // what a coin darkens to before it is lost in the mist
  mistGlow: "#3c63e6", // faint light on a coin where it enters the mist
  gold: "#f6b443", // the recovered coin: its polished parts
  goldFrost: "#f9bd52", // its frosted parts (the rupee sign)
  studioRoom: "#48413a", // what the gold reflects: a dim room...
  studioWarm: "#fff0d6", // ...warm lamps...
  studioCool: "#3f6bff", // ...and one in the coin blue
  warmth: "#ffb45e", // light the recovered coin throws on the ones around it
  ripple: "#ffc56a", // rings of light spreading under it
  dustWarm: "#ffcf80",
  dustCool: "#7fa0ff",
  streak: "#ffd9a0",
  accent: "#c9a44b", // brand gold: cursor progress ring and the dot grid highlights
};

export const SETTINGS = {
  // pointer parallax: the camera rig turns around the scene origin
  parallax: 0.022, // radians at the edge of the screen
  parallaxHold: 0.045, // stronger while flying
  parallaxEase: 0.012,

  // hover: the coin under the pointer comes up out of the mist
  hoverLift: 0.1,
  hoverEaseIn: 0.03,
  hoverEaseOut: 0.012,

  // idle: every coin bobs, rocks and slowly turns like a dial
  bob: 0.012,
  rock: 0.014, // radians
  spin: 0.045, // radians a second, about its own axle

  // scroll: over the height of the hero the camera sinks and turns
  scrollDrop: 0.85,
  scrollShift: 0.06,
  scrollTurn: Math.PI * 0.045,
  scrollEase: 0.12,

  // light on the coins
  keyLight: 3.0,
  keyFrom: [-40, 38, -60], // where the main light stands: to the right of the camera, above and behind it
  skyLight: 0.26,

  // the gold along the rims
  crestReach: 0.6, // how far down the rim it comes: 1 is only the very top, 0 half way down
  crestGain: 1.4, // at rest
  crestBoost: 0.45, // extra on a coin that has been lifted
  glint: [0.035, 1.5, 0.035], // bead on the rim: turns a second, brightness, length (share of the rim)

  // the recovered coin
  coinSpin: 0.42, // radians a second
  coinBob: 0.02,
  goldPeak: 1.15, // brightest a glint on the gold may get, so none of them burns out

  // intro: the coins come up out of the mist one after another
  introDuration: 2.6,
  introStagger: 0.9, // 0: all together. 1: each waits for the one before

  // click and hold
  holdDuration: 8.4, // seconds from the first coins to the recovered one
  surgeLift: 0.22, // how far the coins ahead of the camera rise, as a share of their radius

  bloom: { strength: 0.24, radius: 0.3, threshold: 0.45 },
  grain: 0.18,
};

// Height of the top of the mist. Coins fade and break up below it.
export const GROUND = -1;

// Where the recovered coin floats, at the far end of the field.
export const CLAIM = { x: 0.1, y: -0.08, z: 38.2, scale: 1.2 }; // scale: its size, as a multiple of the first version's coin

// Camera path for the click-and-hold: lift off, weave low over the field with
// the lens opening up, then swing down beside the recovered coin.
// [progress, camera position, point it looks at, which way is up, fog near/far, lens angle]
export const FLIGHT = [
  [0.0, [-0.55, 0.3, -5.2], [0.3, -0.5, 0], [0, 1, 0], [4.8, 10.4], 12],
  [0.1, [-0.35, 1.05, -2.6], [0.25, -0.7, 2.6], [0, 1, 0], [3.4, 8.5], 17],
  [0.24, [0.55, 0.95, 2.5], [-0.25, -0.55, 8], [-0.22, 1, 0], [3.2, 9.5], 24],
  [0.42, [-0.75, 0.85, 9.5], [0.35, -0.5, 15], [0.26, 1, 0], [3.2, 10], 27],
  [0.6, [0.7, 0.9, 17.5], [-0.2, -0.45, 23], [-0.24, 1, 0], [3.2, 10], 27],
  [0.77, [-0.45, 1.0, 25.5], [0.1, -0.4, 31], [0.18, 1, 0], [3.4, 10.5], 24],
  [0.9, [-1.9, 1.6, 31.2], [0.1, -0.4, 37], [0.08, 1, 0], [4.6, 12], 19],
  [1.0, [-5.26, 1.05, 33.86], [CLAIM.x, CLAIM.y - 0.04, CLAIM.z], [0, 1, 0], [7.4, 13.6], 15],
];

// The coins of the first screen, placed as the resting camera sees them.
//
// at:        where the middle of the coin appears. [0, 0] is the middle of the
//            screen, 1 its top edge and -1 its bottom edge; the sides are at
//            about 1.78 on a laptop. Positive across is to the right.
// size:      its radius on screen, in the same units
// depth:     distance from the camera (further coins are deeper in the fog)
// turn:      degrees it is turned away from facing the camera (about the upright)
// lean:      degrees it tips back (positive) or forward
// roll:      degrees it has rolled round, which turns the rupee sign
// waterline: how deep it sits in the mist. -1: clear of it, 0: half sunk, 1: gone
export const FRONT_COINS = [
  { at: [0.8, -1.22], size: 1.25, depth: 5.9, turn: -24, lean: 8, roll: 18, waterline: -0.05 },
  { at: [1.75, -0.95], size: 0.95, depth: 7.2, turn: 30, lean: 6, roll: -40, waterline: -0.1 },
  { at: [-0.42, -0.98], size: 0.7, depth: 7.0, turn: 32, lean: 10, roll: 60, waterline: -0.25 },
  { at: [-1.55, -1.3], size: 0.85, depth: 7.8, turn: -36, lean: 8, roll: 150, waterline: -0.2 },
  { at: [0.05, -0.52], size: 0.45, depth: 8.0, turn: -14, lean: 4, roll: -75, waterline: -0.3 },
];

// Tall coins standing beside the path, face on to it, that the camera passes
// between. z: how far along the field. side: 1 or -1. radius in world units.
export const GATE_COINS = [
  { z: 7.4, side: -1, radius: 1.25, away: 1.05, roll: 30 },
  { z: 11.8, side: 1, radius: 1.5, away: 1.2, roll: -65 },
  { z: 18.6, side: -1, radius: 1.35, away: 1.1, roll: 140 },
  { z: 24.4, side: 1, radius: 1.6, away: 1.3, roll: 10 },
  { z: 29.6, side: -1, radius: 1.2, away: 1.15, roll: -120 },
];

// The smaller coins scattered over the rest of the field.
export const FIELD = { from: 6, to: 31.5, step: [1.05, 1.75], radius: [0.36, 0.86], away: [0.2, 1.7] };

// The ring of coins that stands round the recovered one, all facing it.
export const CIRCLE = { count: 7, radius: [2.7, 3.4], size: [0.55, 0.95], from: -40, sweep: 250 };

// How the scene is framed behind the footer on the home-v2 page: the same
// view as the hero, moved down the screen, so only the lit tops of the coins
// rise along the bottom edge and the text above them stays on calm dark.
// zoom magnifies; x and y (0..1 across and down) say where the middle of the
// picture goes.
export const FOOTER_FRAME = { zoom: 1, x: 0.5, y: 0.68 };
