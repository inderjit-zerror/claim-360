// Every colour and tunable for the third version of the hero scene.
//
// The idea is the home page's: blue ribbons arching away from the camera, gold
// where they crest, and a gold coin at the end of a click-and-hold journey.
// What is ours is how it is made:
//
//  - the ribbons are two-tone silk: blue on one face, gold on the reverse,
//    with a gold edge and two fine gold threads, like the ribbon of a medal
//  - some of them turn over as they crest, which is what brings the gold up,
//    instead of a glow laid on the top of the arch
//  - they are never still: a slow wave runs along each one, and they swell
//    under the pointer like cloth with a hand beneath it
//  - the two halves of the bundle rise and fall out of step, so from the side
//    and from above they weave
//  - the journey goes under the tall arch, beneath its gold lining, and ends
//    at a lotus of ribbon petals holding the coin
//  - letting go draws a mist over the scene and lifts it again at the start

export const PALETTE = {
  background: "#03071a", // deep navy: canvas clear colour and mist
  glow: "#102a66", // soft light in the backdrop that the misted ribbons stand against
  ribbon: "#2247c6", // the blue face of the silk
  reverse: "#c98a2b", // its gold reverse, edges and threads
  rim: "#ffa52e", // the light the gold gives off
  sheen: "#bcd0ff", // the band of light that runs along the silk
  keyLight: "#c9d9ff", // main light, rakes in from the left
  areaLight: "#dfe8ff", // soft lights along the track
  gold: "#f6b443", // the coin in the lotus: its polished parts
  goldFrost: "#f9bd52", // its frosted parts (the rupee sign)
  studioRoom: "#48413a", // what the gold reflects: a dim room...
  studioWarm: "#fff0d6", // ...warm lamps...
  studioCool: "#3f6bff", // ...and one in the ribbon blue
  particleWarm: "#ffcf80",
  particleCool: "#7fa0ff",
  windLine: "#ffd9a0",
  accent: "#c9a44b", // brand gold: cursor progress ring and the dot grid highlights
};

export const SETTINGS = {
  // pointer parallax: the camera rig turns around the scene origin
  parallax: 0.025, // radians at the edge of the screen
  parallaxHold: 0.05, // stronger while travelling
  parallaxEase: 0.012,

  // the wave that runs along every ribbon
  wave: [0.03, 1.15, 0.55], // height, waves per unit of length, speed

  // the swell under the pointer
  swell: {
    lift: 0.13, // how high the silk rises
    reach: 0.17, // how wide the swell is, across the ribbons (it is longer along them)
    plane: -1.05, // the height at which the pointer is taken to touch the silk
    span: [-1.7, 1.5], // how near and how far along the ribbons it may go
    ease: 0.07,
  },

  // the silk itself
  trim: [0.78, 0.045, 0.9], // threads: how far out from the middle (0..1), half their width, strength
  glint: [0.8, 0.2, 0.42], // light given off by the gold edges, the gold reverse and the threads
  sheen: [0.3, 0.85, 0.5], // the travelling band of light: strength, bands per unit of length, speed

  // scroll: over the height of the hero the camera sinks and turns
  scrollDrop: 0.9,
  scrollShift: 0.06,
  scrollTurn: Math.PI * 0.04,
  scrollEase: 0.12,

  // the coin in the lotus
  coinSpin: 0.42, // radians a second
  coinBob: 0.02,
  goldPeak: 1.15, // brightest a glint on the gold may get, so none of them burns out

  // intro: the mist lifts while the camera glides in from a little further back
  introBack: 0.7,
  introDuration: 2.6,

  // click and hold journey
  holdDuration: 9, // seconds from the arches to the lotus
  mistIn: 0.75, // on release: seconds for the mist to close...
  mistOut: 1.5, // ...and to lift again at the start

  bloom: { strength: 0.26, radius: 0.3, threshold: 0.43 },
  grain: 0.18,
};

// --- the ribbons ---------------------------------------------------------------
// z runs away from the camera, y is up, x is across the bundle.

export const FLOOR = -3.2;
// Where the journey ends: the middle of the lotus, on the floor.
export const HUB = { x: 0.1, z: 38.2 };

// The line every ribbon follows, seen from the side.
export const SHAPE = {
  // the crest in front of the camera: where it is, how high, how far it reaches each way
  low: { at: 0.4, height: 2.2, reach: 3.0 },
  // the tall arch behind it. The two halves of the bundle take it differently.
  tall: [
    { at: 9.3, height: 4.1, reach: 5.6 },
    { at: 11.9, height: 2.9, reach: 5.2 },
  ],
  // the long run to the lotus: low waves, the two halves out of step
  track: { from: 17.2, to: 35.5, swell: 0.34, pace: 0.55, twists: [21.5, 28.5] },
  // seen from above the bundle snakes from side to side
  sweep: { size: 0.42, pace: 0.2, from: 1.8 },
  // where the lanes close up to run in under the lotus
  gather: [31, 37.4],
  // how much of the length a turn of the silk takes, at the two crests
  turn: { low: [-0.35, 1.5], tall: [-1.3, 1.3] },
};

// lane: the strip of x the ribbon occupies (no two overlap, so they can never
// run through each other). raise: how far the whole ribbon sits above the
// shared line. shift: how far along its crests are moved. half: which half of
// the bundle it belongs to. twist: 0 for a ribbon that keeps its blue face
// up, 1 or -1 for one that turns over at every crest, and which way.
export const RIBBONS = [
  { lane: [-0.5, -0.35], raise: 0.3, shift: -0.18, half: 0, twist: 1 },
  { lane: [-0.32, -0.09], raise: 0.04, shift: 0.24, half: 1, twist: 0 },
  { lane: [-0.06, 0.08], raise: 0.36, shift: -0.04, half: 0, twist: -1 },
  { lane: [0.11, 0.38], raise: 0, shift: 0.34, half: 1, twist: 1 },
  { lane: [0.41, 0.55], raise: 0.27, shift: 0.1, half: 0, twist: 0 },
  { lane: [0.58, 0.69], raise: 0.13, shift: -0.26, half: 1, twist: -1 },
];

// The lotus the ribbons run in under: two rows of petals cut from the same
// silk, gold side in, round the coin.
// start: how far from the middle a petal begins. length: along its curve.
// from, to: how steeply it climbs at its root and at its tip, in degrees.
// turn: how far the row is turned, in petals.
export const LOTUS = {
  float: 1.04, // how far above the floor the middle of the coin hangs
  rows: [
    { count: 9, start: 0.22, length: 1.28, from: 0, to: 64, width: 0.52, turn: 0 },
    { count: 9, start: 0.12, length: 0.98, from: 20, to: 82, width: 0.42, turn: 0.5 },
  ],
};

// --- the journey ---------------------------------------------------------------
// A tracking shot. The camera lifts over the first crest, drops down beside
// the bundle on its left, and runs low alongside it: past the tall arches,
// which it sees from below their tops (so their gold lining shows and the two
// halves of the bundle can be seen weaving), then along the track, and round
// to the lotus. The lens opens up for the run and closes again for the coin.
// [progress, camera position, point it looks at, which way is up, mist near/far, lens angle]
export const FLIGHT = [
  [0.0, [-0.9, 0.3, -3.6], [0.12, -0.7, 0.2], [0, 1, 0], [3.5, 5.4], 12],
  [0.1, [-1.0, 0.55, -1.9], [0.15, -1.1, 1.6], [0, 1, 0], [3.2, 6.5], 15],
  [0.22, [-1.7, -0.5, 1.2], [0.3, -1.6, 5.5], [0.1, 1, 0], [3, 9], 22],
  [0.36, [-2.3, -1.9, 4.6], [0.45, -0.9, 9.6], [0, 1, 0], [3, 10.5], 27],
  [0.5, [-2.0, -2.2, 9.5], [0.5, -1.2, 14.5], [-0.12, 1, 0], [3, 10.5], 27],
  [0.63, [-1.9, -1.7, 15.5], [0.05, -2.9, 21.5], [0, 1, 0], [3.2, 10.5], 26],
  [0.78, [-2.3, -1.2, 24.5], [-0.1, -3.0, 31], [0.1, 1, 0], [3.6, 11], 24],
  [0.9, [-3.4, -0.3, 31.2], [0.1, -2.6, 37.3], [0, 1, 0], [5, 12.5], 19],
  [1.0, [-6.3, -0.5, 33.6], [HUB.x, FLOOR + 0.78, HUB.z], [0, 1, 0], [5.6, 12], 14],
];

// How the scene is framed behind the footer on the home-v3 page: at its own
// size, with its centre pushed to the right, so the arches rise behind the
// links and the left side stays calm for the text. x and y are 0..1 across
// and down.
export const FOOTER_FRAME = { zoom: 1, x: 0.62, y: 0.44 };
