import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

// Bloom is a blur, so it can run on a half-size image with no visible loss.
export default class HalfBloomPass extends UnrealBloomPass {
  setSize(width, height) {
    super.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
  }
}
