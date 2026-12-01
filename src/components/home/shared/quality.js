// How hard the site should work on this device.
//
// Two things live here:
//
// 1. The quality level of the 3D scenes. 0 is the best level and LEVELS - 1
//    the lightest. Each scene has its own table saying what a level means for
//    it (pixels drawn, anti-aliasing, bloom). The level is guessed once from
//    what the device reports, and a scene that finds itself too heavy for
//    the device lowers it for the rest of the session, so the next scene
//    starts light instead of finding out the hard way again.
//
// 2. A site-wide "low" tier for everything that is not 3D: on a weak device
//    the page switches off its costliest effects (frosted glass, blurred
//    slides, script-driven smooth scrolling). CSS reads it from
//    <html data-tier="low">.

export const LEVELS = 5;
const KEY = "hero-quality-v3";
const LOW_TIER_EVENT = "claim360:low-tier";

// --- remembering the level --------------------------------------------------

export function readQuality() {
  try {
    const saved = Number(sessionStorage.getItem(KEY));
    return saved > 0 && saved < LEVELS ? saved : -1;
  } catch {
    return -1; // storage can be blocked
  }
}

export function saveQuality(level) {
  try {
    sessionStorage.setItem(KEY, String(level));
  } catch {
    // not being able to remember it is fine
  }
}

// --- what the device says about itself --------------------------------------

function gpuName(renderer) {
  try {
    const gl = renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  } catch {
    return "";
  }
}

/** No graphics chip at all: the processor is drawing the 3D. */
export function isSoftwareRenderer(renderer) {
  return /swiftshader|llvmpipe|software|microsoft basic render/i.test(gpuName(renderer));
}

export function guessQuality(renderer, touch) {
  const gpu = gpuName(renderer);
  if (/swiftshader|llvmpipe|software|microsoft basic render/i.test(gpu)) return LEVELS - 1;
  // graphics built into the processor, and phone chips
  const weakChip = /intel|uhd|iris|hd graphics|mali|adreno|powervr|videocore|vega|radeon\(tm\) graphics|radeon graphics|radeon r\d|apple gpu/i.test(gpu);
  const fewCores = (navigator.hardwareConcurrency || 8) <= 4;
  const littleMemory = (navigator.deviceMemory || 8) <= 4;
  if (touch) return weakChip || fewCores || littleMemory ? 3 : 2;
  if (weakChip) return fewCores || littleMemory ? 3 : 2;
  return fewCores || littleMemory ? 1 : 0;
}

// Starting level: remembered from earlier in the session if there is one,
// otherwise the guess.
export function pickQuality(renderer, touch) {
  const saved = readQuality();
  return saved >= 0 ? saved : guessQuality(renderer, touch);
}

// --- the site-wide low tier -------------------------------------------------

/** A guess that needs no graphics context: very few cores, little memory, or data saver. */
export function looksLowEnd() {
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  return cores <= 2 || memory <= 2 || (cores <= 4 && memory <= 4) || navigator.connection?.saveData === true;
}

export const isLowTier = () => document.documentElement.dataset.tier === "low";

/** Switch the whole page to its light mode. Safe to call more than once. */
export function markLowTier() {
  if (isLowTier()) return;
  document.documentElement.dataset.tier = "low";
  window.dispatchEvent(new Event(LOW_TIER_EVENT));
}

/** Run `callback` when the page switches to its light mode. Returns a function that stops listening. */
export function onLowTier(callback) {
  window.addEventListener(LOW_TIER_EVENT, callback);
  return () => window.removeEventListener(LOW_TIER_EVENT, callback);
}

// --- noticing that a scene is too heavy -------------------------------------

const SLOW_FRAME = 21; // ms between frames, about 48 a second
const STALL = 100; // ms: a gap this long is a stall or a hidden tab, not a slow device
const PROBE_EVERY = 30; // slow frames between two measurements
const PROBES_NEEDED = 2; // heavy measurements in a row before acting

/**
 * Decides when a 3D scene should lower its quality.
 *
 * Slow frames alone prove nothing: a browser that caps a tab at 30 frames a
 * second (battery saver, a background window) looks exactly like a weak
 * graphics chip. So when frames are slow, the scene is asked to time one of
 * its own frames, waiting for the graphics chip to finish it. Only if that
 * frame really is expensive does the quality go down. On a healthy device
 * nothing is ever measured.
 *
 *   const probe = watch.frame(msSinceLastFrame);   // every frame
 *   ...draw...
 *   if (probe) drop = watch.cost(msThisFrameTook); // 0, 1 or 2 levels
 */
export class LoadWatch {
  constructor() {
    this.frameMs = 16;
    this.reset();
  }

  /** Start over, for instance after the quality changed. */
  reset() {
    this.streak = 0;
    this.heavy = 0;
    this.settle = 90; // frames to ignore while new buffers settle in
  }

  /** Returns true when the next drawn frame should be timed. */
  frame(ms) {
    if (ms > STALL) {
      this.streak = 0;
      return false;
    }
    this.frameMs += (ms - this.frameMs) * 0.1;
    if (this.settle > 0) {
      this.settle--;
      return false;
    }
    if (this.frameMs <= SLOW_FRAME) {
      this.streak = 0;
      this.heavy = 0;
      return false;
    }
    return ++this.streak % PROBE_EVERY === 0;
  }

  /** Takes the time one frame took to draw; returns how many levels to drop. */
  cost(ms) {
    // cheap frame, slow screen: something else is holding the frame rate
    // down, and lowering the quality would change nothing
    if (ms < 5 && ms < this.frameMs * 0.3) {
      this.heavy = 0;
      return 0;
    }
    if (++this.heavy < PROBES_NEEDED) return 0;
    this.heavy = 0;
    return ms > 28 ? 2 : 1;
  }
}
