// Look and feel of the third version of the backdrop behind the services
// section. The idea is the home page's: a glass sphere with something blue
// and gold inside it, whose glass lights up under the pointer. What is ours
// is how it is made:
//
//  - the glass is a globe: meridians and parallels, ten degrees apart (36
//    round, for the 360 in the name), turning slowly about a tilted axis,
//    with the far side showing faintly through the near side
//  - the pointer does not leave a trail of lit patches: it drops rings of
//    light that spread across the globe like ripples
//  - inside is a gyroscope instead of a stack of hoops: three rings cut from
//    the hero's silk (blue, rimmed and threaded with gold), each turning
//    inside the next about its own axle, with a gold rupee coin at the
//    centre. Scrolling the page turns it too.
//
// Sizes, the camera, the halo, the dust and the lamps are the home page's
// (see home/services/orbConfig.js), so the section it sits behind needs no
// change.

export const GYRO_PALETTE = {
  shell: "#8fb4e6", // rim of the glass
  grid: "#9db9e8", // the meridians and parallels
  lit: "#ffdca0", // the tiles of the globe a ripple passes over
  ring: "#1f4a9c", // the blue of the rings
  reverse: "#b9802a", // their gold rims, threads and the band on their backs
  ringLight: "#ffffff", // light falling on them
  ringGlow: "#e2a94e", // gold light from behind, and what the gold gives off
  coin: "#d99a2e", // the coin at the centre
};

export const GYRO_SETTINGS = {
  // the globe
  divide: [36, 18], // meridians round the globe, parallels from pole to pole
  major: 3, // every third line is drawn stronger
  tilt: 23.4, // how far its axis leans, in degrees
  spin: 0.04, // radians a second
  scrollSpin: 1.1, // extra radians over the section's trip through the screen
  glass: [0.05, 0.8, 0.075, 0.75], // strength of the haze, the rim line, the grid and the lit tiles
  farSide: 0.32, // how much of the grid shows through from the far side
  tile: [0.06, 0.2], // a lit tile: how far its frame glows inwards (in radians), and how bright its middle is

  // the ripples the pointer drops (sizes: 1 = the radius of the globe)
  rippleFrom: 0.05, // radius of a ring of light when it is dropped
  rippleTo: 0.55, // and when it has died away
  rippleBand: 0.07, // how thick the ring is

  // the gyroscope: radius and width of each flat ring (the home page's stack
  // of hoops was 0.7 at its widest; this fills the same space), how it is set
  // at rest, how fast it turns, and how much scrolling adds, in radians.
  // Each ring has to clear the inside of the one around it.
  rings: [
    { radius: 0.7, width: 0.13, rest: 2.9, speed: 0.17, scroll: 1.6 },
    { radius: 0.56, width: 0.115, rest: -2.0, speed: -0.24, scroll: -2.2 },
    { radius: 0.43, width: 0.1, rest: 3.4, speed: 0.33, scroll: 2.9 },
  ],
  lean: [0.32, -0.45, 0.18], // how the whole gyroscope is tilted, in radians
  trim: [0.74, 0.07, 0.9], // threads on the rings: how far out from the middle, half their width, strength
  inlay: [0.24, 0.9], // the gold band on the back of each ring: half its width (1 = the whole face), strength
  glint: [0.3, 0.12, 0.26], // light given off by the gold rims, the gold band and the threads
  lip: [0.3, 0.5], // gold light from behind: on a face, and extra along its rims
  coinSize: 0.68, // of the coin, against the hero's (which is 0.42 in radius)
  coinSpin: 0.5, // radians a second
  coinShine: 1.4, // how bright the highlight on it is
};
