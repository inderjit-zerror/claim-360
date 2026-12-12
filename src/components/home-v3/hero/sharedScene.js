// One 3D scene for the whole home-v3 page (the third version of the hero).
//
// The hero and the footer both show the ribbon scene, but never at the same
// time. So there is a single scene with a single canvas, and whichever of the
// two is on screen asks for it: the canvas is simply carried from one pinned
// "stage" element to the other. That costs nothing, where a second scene
// would double the memory and the start-up work.
//
// A stage calls showSceneIn() when it comes near the screen and leaveScene()
// when its component goes away.

let scene = null; // the SilkScene, once it has loaded
let ready = false; // its first frame can be drawn
let loading = false;
let current = null; // the stage the canvas is in
let wanted = null; // the latest request: { stage, options }
const stages = new Set(); // every stage that has asked and not left

const tellStage = () => {
  if (ready && wanted && current === wanted.stage) wanted.options.onReady?.();
};

/**
 * Put the scene in `stage` (an element pinned to the viewport).
 *
 * options.scrollElement  element whose scroll progress drives the camera
 * options.frame          { zoom, x, y } for a magnified, off-centre view
 * options.always         true if the stage is behind a whole page: the scene
 *                        keeps drawing while scrollElement is off screen
 * options.onReady        called when the scene is showing in this stage
 */
export function showSceneIn(stage, options = {}) {
  stages.add(stage);
  wanted = { stage, options };

  if (scene) {
    if (current !== stage) {
      scene.attach(stage, options);
      current = stage;
    }
    tellStage();
    return;
  }

  if (loading) return; // it will go to whoever asked last
  loading = true;
  // three.js is only downloaded now, when a stage first needs it
  import("./SilkScene")
    .then(({ default: SilkScene }) => {
      loading = false;
      if (!wanted) return; // everyone left while it was loading
      current = wanted.stage;
      scene = new SilkScene(current, {
        scrollElement: wanted.options.scrollElement,
        frame: wanted.options.frame,
        always: wanted.options.always,
        onReady: () => {
          ready = true;
          tellStage();
        },
      });
      // someone else asked while the scene was being built
      if (wanted && wanted.stage !== current) {
        scene.attach(wanted.stage, wanted.options);
        current = wanted.stage;
      }
    })
    .catch((error) => {
      loading = false;
      console.warn("3D scene could not start:", error);
    });
}

/** The scene, but only if it is currently showing in `stage`. */
export function sceneIn(stage) {
  return scene && current === stage ? scene : null;
}

/** Call when a stage's component is removed. */
export function leaveScene(stage) {
  stages.delete(stage);
  if (wanted?.stage === stage) wanted = null;
  if (current === stage) current = null;
  // nobody left to show it: free the memory
  if (stages.size === 0 && scene) {
    scene.dispose();
    scene = null;
    ready = false;
  }
}
