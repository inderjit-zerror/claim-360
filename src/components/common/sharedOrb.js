// One glass sphere for the whole page.
//
// A page can show the sphere behind more than one section (the About page
// has it behind the hero and again behind the services), but those sections
// are a long way apart. So there is a single scene with a single canvas, and
// the canvas is carried to whichever section is on screen. A second scene
// would double the memory and the start-up work for nothing.
//
// Each pinned "stage" (see OrbBackdrop.jsx) joins, keeps saying how close its
// section is to the screen, and leaves when its component goes away. From
// that this file decides which stage has the sphere.

// How close a section is to the screen. A stage reports each of these on its
// own, so they add up: a section on screen is NEAR + CLOSE + SEEN.
export const NEAR = 1; // within a screen of it
export const CLOSE = 2; // within a quarter of a screen
export const SEEN = 4; // on screen

let scene = null; // the OrbScene, once it has loaded
let ready = false; // its first frame can be drawn
let loading = false;
let holder = null; // the stage the canvas is in
let asked = 0; // counts requests, to know which stage came near last
let parting = 0; // timer that frees the scene once every stage has gone
const stages = new Map(); // stage element -> { options, reach, since }

const show = (stage, shown) => stages.get(stage)?.options.onShow?.(shown);

// The stage that should have the sphere now.
function choose() {
  // it is never taken away from a section that is on screen
  if (stages.get(holder)?.reach >= SEEN) return holder;
  // otherwise it goes to the closest section, and between two that are as
  // close as each other, to the one that came closer last
  let best = null;
  for (const [stage, state] of stages) {
    if (!state.reach) continue;
    if (!best || state.reach > best.state.reach || (state.reach === best.state.reach && state.since > best.state.since)) best = { stage, state };
  }
  if (best) return best.stage;
  return stages.has(holder) ? holder : null;
}

function load() {
  if (loading) return;
  loading = true;
  // three.js is only downloaded now, when a stage first needs the sphere
  import("@/components/home/services/OrbScene")
    .then(({ default: OrbScene }) => {
      loading = false;
      const first = choose();
      if (!first) return; // everyone left while it was loading
      holder = first;
      const { options } = stages.get(first);
      scene = new OrbScene(first, {
        scrollElement: options.scrollElement,
        radius: options.radius,
        onReady: () => {
          ready = true;
          show(holder, true);
        },
        onQuality: (level) => stages.get(holder)?.options.onQuality?.(level),
      });
    })
    .catch((error) => {
      loading = false;
      console.warn("3D sphere could not start:", error);
    });
}

function update() {
  const next = choose();
  if (!next) return;
  if (!scene) {
    load();
    return;
  }
  if (next === holder) return;
  const previous = holder;
  const { options } = stages.get(next);
  holder = next;
  scene.attach(next, options);
  show(previous, false);
  if (ready) {
    show(next, true);
    options.onQuality?.(scene.level);
  }
}

/**
 * Register a stage (an element pinned to the viewport).
 *
 * options.scrollElement  the section behind which the sphere shows
 * options.radius         size of the sphere on wide screens
 * options.onShow         called with true when the sphere is showing in this
 *                        stage, and false when it has been carried elsewhere
 * options.onQuality      called with the scene's quality level
 */
export function joinOrb(stage, options = {}) {
  clearTimeout(parting);
  stages.set(stage, { options, reach: 0, since: 0 });
}

/**
 * The stage's section has come within one of the distances above (`flag` is
 * NEAR, CLOSE or SEEN), or has gone back out of it.
 */
export function setOrbReach(stage, flag, on) {
  const state = stages.get(stage);
  if (!state) return;
  const reach = on ? state.reach | flag : state.reach & ~flag;
  if (reach === state.reach) return;
  state.reach = reach;
  if (on) state.since = ++asked;
  update();
}

/** Call when a stage's component is removed. */
export function leaveOrb(stage) {
  stages.delete(stage);
  if (holder === stage) holder = null;
  if (stages.size) {
    update();
    return;
  }
  // Nobody left to show it. Wait a moment before freeing the memory: when the
  // visitor is only moving to another page that has the sphere, the scene is
  // simply carried over.
  clearTimeout(parting);
  parting = setTimeout(() => {
    if (stages.size || !scene) return;
    scene.dispose();
    scene = null;
    ready = false;
    holder = null;
  }, 1500);
}
