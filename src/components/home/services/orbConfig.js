// Look and feel of the glass sphere behind the services section.

export const ORB_PALETTE = {
  background: "#07101d",
  halo: "#072058", // soft glow around the sphere
  shell: "#8fb4e6", // rim of the glass
  grid: "#9db9e8", // honeycomb lines in the glass
  lit: "#ffdca0", // cells that light up under the pointer
  ring: "#1c4a84", // the hoops inside
  ringLight: "#ffffff", // light falling on them
  ringGlow: "#e2a94e", // gold edge light from behind
  dustCool: "#9fbaff",
  dustWarm: "#ffd9a0",
};

export const ORB_SETTINGS = {
  fov: 45,
  distance: 10, // camera to the centre of the sphere
  radius: 3.75, // of the glass, on wide screens
  fit: 1.02, // on narrow screens: radius as a share of half the screen width
  core: 1.11, // size of the stack of hoops, as a multiple of the radius (the widest hoop is 0.7 across the middle)
  cameraReach: 4.877, // how far the pointer swings the camera to each side
  cameraEase: 0.01,
  scrollPush: 1, // how far the sphere sinks back while the section scrolls by
  scrollEase: 0.05,
  cells: 19, // triangles across the radius of the glass
  trailReach: 0.16, // size of the lit patch a moving pointer leaves (1 = the radius)
  trailStep: 0.075, // distance moved before the next patch is dropped
  trailFade: 2.6, // how fast a patch dies away, per second
  restReach: 0.34, // size the patch grows to under a resting pointer
  restGrow: 0.7, // how fast it grows, per second
  glass: [0.05, 0.8, 0.05, 0.75], // strength of the haze, the rim line, the honeycomb and the lit cells
  dust: 0.3, // how bright the drifting specks are
  bloom: { strength: 0.34, radius: 0.55, threshold: 0.32 },
};

// Lights on the hoops. Positions are in units of the stack's radius, with
// the camera on +z: key is in front, up and to the right; side is front left;
// back is the gold lamp, up and to the right behind the stack, so it only
// reaches the inside of the hoops on the near left; far is a distant light
// from the right.
export const LAMPS = {
  key: [0.9, 0.9, 1.4],
  side: [-1.2, 0.057, 1.086],
  back: [1.0, 0.9, -0.5],
  far: [1.39, -0.5, 0.4],
  gain: [1.5, 0.15, 0.25, 1.0], // key, side, far, back
  fade: [0.8, 0.6, 0.18], // how fast key, side and back fade with distance
  lip: [0.45, 3.0], // gold on the face of a hoop, and extra along its edges
};

// The hoops, measured along the axle they share: a stack of open bands whose
// radii follow a sphere. x: position on the axle, radius: of the band,
// arc: how much of the circle is there (the rest is a gap), turn: where the
// gap sits, in degrees.
export const RING_REACH = 0.7; // radius of the widest hoop
export const RING_WIDTH = 0.2;
export const RING_THICKNESS = 0.04;
export const RINGS = [
  { x: 0.191, radius: 0.575, arc: 360, turn: 44 },
  { x: 0.007, radius: 0.677, arc: 338, turn: -150 },
  { x: -0.555, radius: 0.145, arc: 338, turn: -164 },
  { x: 0.452, radius: 0.262, arc: 338, turn: -154 },
  { x: 0.525, radius: 0.11, arc: 290, turn: 129 },
  { x: -0.485, radius: 0.296, arc: 346, turn: -81 },
  { x: -0.185, radius: 0.578, arc: 338, turn: -76 },
  { x: -0.316, radius: 0.462, arc: 346, turn: 29 },
  { x: 0.366, radius: 0.487, arc: 360, turn: -44 },
];
// how the whole stack is tilted, in radians
export const RING_TILT = [0, -0.52, -1.0];
