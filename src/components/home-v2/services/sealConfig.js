// Look and feel of the second version of the backdrop behind the services
// section: an engraved glass seal with a dial of coins round it.
//
// The idea: the fine wave patterns printed on bank notes and share
// certificates (guilloche), cut into a large disc of glass and marked off in
// degrees like a dial, all 360 of them. Twelve rupee coins stand round it and
// turn one after another. The engraving lights up gold where the pointer is,
// like a note held up to a lamp, and the whole dial turns as the page scrolls.

export const SEAL_PALETTE = {
  background: "#07101d",
  halo: "#072058", // soft glow behind the seal
  glass: "#8fb4e6", // edge of the glass
  line: "#86a8ea", // the engraving
  lit: "#ffd595", // the engraving under the pointer
  coin: "#1f4f9c", // the coins round the dial
  coinLight: "#ffffff", // light falling on them
  coinGlow: "#e2a94e", // gold edge light from behind
  dustCool: "#9fbaff",
  dustWarm: "#ffd9a0",
};

export const SEAL_SETTINGS = {
  fov: 45,
  distance: 10, // camera to the middle of the seal
  radius: 3.75, // of the seal, on wide screens
  fit: 1.02, // on narrow screens: radius as a share of half the screen width
  thickness: 0.09, // of the glass, as a share of its radius
  cameraReach: 3.6, // how far the pointer swings the camera to each side
  cameraEase: 0.012,
  scrollPush: 0.9, // how far the seal sinks back while the section scrolls by
  scrollTurn: 0.5, // and how far it turns meanwhile, in turns
  scrollEase: 0.05,
  drift: 0.006, // how fast the engraved bands creep round, in turns a second

  // the pointer's light on the engraving
  torch: 0.3, // its reach while the pointer moves (1 = the radius of the seal)
  torchRest: 0.62, // what it grows to under a resting pointer
  torchGrow: 0.5, // how fast it grows, per second
  torchEase: 0.12,

  // the coins
  coins: 12,
  coinRing: 0.8, // radius of the circle they stand on
  coinSize: 0.1, // radius of one coin
  coinLift: 0.07, // how far in front of the glass they stand
  coinTurn: 0.32, // radians a second
  coinTwist: 1.5, // how many half turns separate the first coin from the last
  coinHurry: 3.2, // extra radians a second for a coin in the pointer's light
  coinRelief: 0.9, // how much lighter the rupee sign and tick marks are than the face

  glass: [0.55, 0.9, 0.16, 1.0], // strength of the haze, the edge, the engraving and the lit engraving
  dust: 0.3, // how bright the drifting specks are
  bloom: { strength: 0.3, radius: 0.5, threshold: 0.34 },
};

// Lights on the coins. Positions are in units of the seal's radius, with the
// camera on +z: key is in front, up and to the right; side is front left;
// back is the gold lamp, above and behind, so it catches rims and the faces
// that have turned away; far is a distant light from the right.
export const SEAL_LAMPS = {
  key: [0.9, 0.9, 1.5],
  side: [-1.2, 0.06, 1.1],
  back: [0.3, 0.75, -0.8],
  far: [1.39, -0.5, 0.4],
  gain: [1.5, 0.2, 0.25, 1.0], // key, side, far, back
  fade: [0.7, 0.6, 0.2], // how fast key, side and back fade with distance
  lip: [0.4, 2.6, 0.05], // gold on a face, extra along its rim, and what the rim keeps at all times
};
