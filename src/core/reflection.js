import * as THREE from 'three';

const BIAS = new THREE.Matrix4().set(
  0.5, 0.0, 0.0, 0.5,
  0.0, 0.5, 0.0, 0.5,
  0.0, 0.0, 0.5, 0.5,
  0.0, 0.0, 0.0, 1.0
);

/**
 * Planar mirror reflection for the wet street.
 * Renders the scene from a camera mirrored below the ground into a linear HDR target,
 * then the wet-ground shader samples it. Excluded objects (base, rain/FX, plinth) are
 * hidden during the mirror pass so the ground doesn't occlude itself.
 */
export class PlanarReflection {
  constructor(renderer, opts = {}) {
    this.renderer = renderer;
    this.planeY = opts.planeY ?? 0.10;
    this.rtHeight = opts.rtHeight ?? 720;
    this.rt = new THREE.WebGLRenderTarget(1024, 640, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      generateMipmaps: false,
    });
    this.rt.texture.colorSpace = THREE.NoColorSpace;
    this.rt.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.rt.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.mirrorCamera = new THREE.PerspectiveCamera();
    this.mirrorCamera.matrixAutoUpdate = true;
    this.matrix = new THREE.Matrix4();
    this.hidden = [];
    this._pos = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this._target = new THREE.Vector3();
    this._clear = new THREE.Color(0x060a14);
    this.enabled = true;
    this.frame = 0;
  }

  setHidden(list) {
    this.hidden = list.filter(Boolean);
  }

  setSize(cssW, cssH) {
    const h = this.rtHeight;
    const w = Math.max(360, Math.min(1440, Math.round(h * (cssW / Math.max(1, cssH)))));
    this.rt.setSize(w, h);
  }

  update(scene, camera) {
    if (!this.enabled) return;
    const renderer = this.renderer;
    camera.updateMatrixWorld();
    camera.getWorldPosition(this._pos);
    camera.getWorldDirection(this._dir);
    this._target.copy(this._pos).addScaledVector(this._dir, 12);

    const mc = this.mirrorCamera;
    const c = this.planeY;
    mc.position.set(this._pos.x, 2 * c - this._pos.y, this._pos.z);
    mc.up.set(0, -1, 0);
    mc.lookAt(this._target.x, 2 * c - this._target.y, this._target.z);
    mc.fov = camera.fov;
    mc.aspect = camera.aspect;
    mc.near = camera.near;
    mc.far = camera.far;
    mc.updateProjectionMatrix();
    mc.updateMatrixWorld(true);
    mc.matrixWorldInverse.copy(mc.matrixWorld).invert();

    this.matrix.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
    this.matrix.premultiply(BIAS);

    const prev = this.hidden.map((o) => o.visible);
    for (const o of this.hidden) o.visible = false;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = true;
    renderer.setRenderTarget(this.rt);
    renderer.setClearColor(this._clear, 1);
    renderer.clear();
    renderer.render(scene, mc);
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAutoClear;
    this.hidden.forEach((o, i) => { o.visible = prev[i]; });
    this.frame++;
  }
}
