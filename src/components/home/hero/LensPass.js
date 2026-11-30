import * as THREE from "three";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { lensVertex, lensFragment } from "./shaders";

// Renders the scene a second time from another camera and reveals it through
// an expanding fisheye lens. Only enabled while the hold is being released.
export default class LensPass extends Pass {
  constructor(scene, camera, { rimColor, before, after }) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.before = before;
    this.after = after;
    this.enabled = false;
    this.needsSwap = true;

    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tNext: { value: this.target.texture },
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

  setSize(width, height) {
    this.target.setSize(width, height);
    this.material.uniforms.uAspect.value = width / height;
  }

  render(renderer, writeBuffer, readBuffer) {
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
    this.target.dispose();
    this.material.dispose();
    this.quad.dispose();
  }
}
