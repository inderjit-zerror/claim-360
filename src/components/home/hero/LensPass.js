import * as THREE from "three";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { lensVertex, lensFragment } from "./shaders";

// Renders the scene a second time from another camera and reveals it through
// an expanding fisheye lens. Only used while the hold is being released, so
// its render target exists only for the length of that transition.
export default class LensPass extends Pass {
  constructor(scene, camera, { rimColor, before, after }) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.before = before;
    this.after = after;
    this.enabled = false;
    this.needsSwap = true;
    this.width = 1;
    this.height = 1;
    this.target = null;

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tNext: { value: null },
        uRadius: { value: 0 },
        uAspect: { value: 1 },
        uStrength: { value: 1 },
        uRim: { value: new THREE.Color(rimColor) },
      },
      vertexShader: lensVertex,
      fragmentShader: lensFragment,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.material);
  }

  set radius(value) {
    this.material.uniforms.uRadius.value = value;
  }

  // Compile the lens shader ahead of time so the first release does not hitch.
  warmUp(renderer) {
    const scratch = new THREE.WebGLRenderTarget(1, 1);
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(scratch);
    this.quad.render(renderer);
    renderer.setRenderTarget(previous);
    scratch.dispose();
  }

  begin() {
    if (!this.target) {
      this.target = new THREE.WebGLRenderTarget(this.width, this.height, { type: THREE.HalfFloatType });
      this.material.uniforms.tNext.value = this.target.texture;
    }
    this.enabled = true;
  }

  end() {
    this.enabled = false;
    this.material.uniforms.tNext.value = null;
    this.target?.dispose();
    this.target = null;
  }

  setSize(width, height) {
    this.width = width;
    this.height = height;
    this.target?.setSize(width, height);
    this.material.uniforms.uAspect.value = width / height;
  }

  render(renderer, writeBuffer, readBuffer) {
    if (!this.target) return;
    this.before?.();
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    this.after?.();

    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }

  dispose() {
    this.target?.dispose();
    this.material.dispose();
    this.quad.dispose();
  }
}
