// Every colour and tunable for the hero scene lives here.
// Change the palette to re-skin the whole thing.

export const PALETTE = {
  background: "#03071a", // deep navy: canvas clear colour and fog
  glow: "#102a66", // soft light in the backdrop that the fogged ribbons stand against
  ribbon: "#234acb", // ribbon surface
  keyLight: "#c9d9ff", // main light, rakes in from the left
  areaLight: "#dfe8ff", // soft lights along the track
  rim: "#ffa52e", // gold rim on the crests
  gold: "#f6b443", // the coin at the end of the track: its polished parts
  goldFrost: "#f9bd52", // its frosted parts (the rupee sign)
  plinth: "#0a1740", // the base under it
  hairline: "#c9a44b", // lines inlaid in the base
  studioRoom: "#48413a", // what the gold reflects: a dim room...
  studioWarm: "#fff0d6", // ...warm lamps...
  studioCool: "#3f6bff", // ...and one in the ribbon blue
  pulse: "#ffe0a3", // lights running along the ribbons
  particleWarm: "#ffcf80",
  particleCool: "#7fa0ff",
  windLine: "#ffd9a0",
  lensRim: "#ffdc9c",
  accent: "#c9a44b", // brand gold: cursor progress ring and the dot grid highlights
};

export const SETTINGS = {
  fov: 11.13, // telephoto: flattens the ribbons into graphic bands

  // pointer parallax: the camera rig turns around the scene origin
  parallax: 0.025, // radians at the edge of the screen
  parallaxHold: 0.05, // stronger while flying
  parallaxEase: 0.01,

  // hover: the ribbon under the pointer rises
  hoverLift: 0.11,
  hoverEaseIn: 0.02,
  hoverEaseOut: 0.01,

  // idle float
  floatAmplitude: 0.02,
  floatSpeed: 1,

  // scroll: over the height of the hero the camera sinks and turns
  scrollDrop: 1,
  scrollShift: -0.05,
  scrollTurn: -Math.PI * 0.05,
  scrollEase: 0.12,

  // the coin at the end of the track
  coinSpin: 0.42, // radians a second
  coinBob: 0.02,
  goldPeak: 1.15, // brightest a glint on the gold may get, so none of them burns out

  // intro: the camera settles down into place
  introDrop: 1,
  introDuration: 2,

  // click and hold fly-through
  holdDuration: 8.75, // seconds from the arches to the coins
  rewind: 0.13, // how far the camera drifts back on release (0..1 of the path)

  bloom: { strength: 0.26, radius: 0.3, threshold: 0.43 },
  grain: 0.18,
  maxPixelRatio: 1.75,
};
