import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSky } from './core/sky.js';
import * as Brand from './graphics/brand.js';
import { PlanarReflection } from './core/reflection.js';
import { createPostFX } from './core/postfx.js';
import { setBaseReflection, buildBase } from './world/base.js';
import { buildStore } from './world/store.js';
import { buildInterior } from './world/interior.js';
import { buildStreet } from './world/props/street.js';
import { buildLot } from './world/props/lot.js';
import { buildFX } from './world/fx.js';

// ---------------------------------------------------------------------------
// Camera spec (per art direction):
//   PerspectiveCamera fov 33, near 0.1, far 160
//   initial position (20.7, 18.4, 31.0) → target (-1.0, 0.25, -0.4)
//   right-front high 3/4 view of the 24×24 collectible base
// ---------------------------------------------------------------------------
const CAMERA_SPEC = {
  fov: 33,
  near: 0.1,
  far: 160,
  position: [20.7, 18.4, 31.0],
  target: [-1.0, 0.25, -0.4],
};

const AUTO_RESUME_MS = 7500;
const FIT_K = 63.0; // horizontal base-fit constant for resize (see fitOnResize)

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
const DPR_CAP = 1.75;
let dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
renderer.setPixelRatio(dpr);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = false;
renderer.info.autoReset = false;

const scene = new THREE.Scene();
scene.background = null;
const sky = createSky();
scene.add(sky);

const camera = new THREE.PerspectiveCamera(CAMERA_SPEC.fov, window.innerWidth / window.innerHeight, CAMERA_SPEC.near, CAMERA_SPEC.far);

// --- lights: cool moon/key + soft sky fill; warm points come from store/interior/street props ---
const hemi = new THREE.HemisphereLight(0x8ea9ec, 0x2a2338, 0.62);
scene.add(hemi);
const ambient = new THREE.AmbientLight(0x3b4d7c, 0.42);
scene.add(ambient);
const moon = new THREE.DirectionalLight(0xb9d0ff, 1.42);
moon.position.set(7, 17, 12);
moon.target.position.set(0, 1.5, 0);
scene.add(moon);
scene.add(moon.target);
const backFill = new THREE.DirectionalLight(0x6f8ad6, 0.42);
backFill.position.set(-9, 9, -12);
backFill.target.position.set(0, 2, 0);
scene.add(backFill);
scene.add(backFill.target);

// --- reflection rig, world modules, post ---
const reflection = new PlanarReflection(renderer, { planeY: 0.10, rtHeight: 720 });
reflection.setSize(window.innerWidth, window.innerHeight);
setBaseReflection(reflection);

const world = new THREE.Group();
world.name = 'world';
scene.add(world);

const base = buildBase();
const store = buildStore();
const interior = buildInterior();
const street = buildStreet();
const lot = buildLot();
const fx = buildFX();
const parts = [base, store, interior, street, lot, fx];
for (const p of parts) {
  if (p.group) world.add(p.group);
  else if (p.isObject3D) world.add(p);
}
const updaters = parts.map((p) => p.update).filter((f) => typeof f === 'function');
reflection.setHidden([base.group, fx.group].filter(Boolean));

const post = createPostFX(renderer, scene, camera, { exposure: 1.1, bloomStrength: 0.42, bloomRadius: 0.55, bloomThreshold: 0.86, vignette: 0.46, grain: 0.022, saturation: 1.1 });

// ---------------------------------------------------------------------------
// Orbit controls — exact spec:
//   enableDamping true / dampingFactor .055 / enablePan false
//   minDistance 8 / maxDistance 52 / minPolar .22 / maxPolar π*.47
//   rotateSpeed .65 / zoomSpeed .75 / autoRotate true / autoRotateSpeed .22
// ---------------------------------------------------------------------------
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 52;
controls.minPolarAngle = 0.22;
controls.maxPolarAngle = Math.PI * 0.47;
controls.rotateSpeed = 0.65;
controls.zoomSpeed = 0.75;
controls.autoRotateSpeed = 0.22;
controls.autoRotate = false; // enabled after the initial framing update below
controls.zoomToCursor = false; // target must stay fixed at the base centre
controls.screenSpacePanning = false;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

controls.target.set(CAMERA_SPEC.target[0], CAMERA_SPEC.target[1], CAMERA_SPEC.target[2]);
camera.position.set(CAMERA_SPEC.position[0], CAMERA_SPEC.position[1], CAMERA_SPEC.position[2]);
controls.update(); // resolve exact initial framing before auto-rotation starts
controls.autoRotate = true;

// --- debug / showcase camera presets (not part of normal interaction; hidden API) ---
const VIEWS = {
  front: { pos: [20.7, 18.4, 31.0], target: [-1.0, 0.25, -0.4] },
  right: { pos: [39.6, 14.4, 8.9], target: [0.0, 1.2, 0.4] },
  left: { pos: [-39.0, 14.6, 13.1], target: [0.0, 1.2, 0.4] },
  back: { pos: [10.7, 15.5, -39.6], target: [0.0, 1.2, 0.4] },
  top: { pos: [0.0, 42.5, 10.0], target: [0.0, 0.8, 0.5] },
  corner: { pos: [22.0, 6.4, 15.8], target: [2.4, 2.0, 2.9] },
  interior: { pos: [2.6, 2.85, 10.8], target: [-0.9, 1.6, -2.4] },
  storefront: { pos: [8.6, 6.2, 16.2], target: [-0.6, 2.05, -0.7] },
  alley: { pos: [-15.8, 7.4, 3.2], target: [-7.0, 1.8, -2.0] },
  lot: { pos: [-14.8, 7.2, 13.6], target: [-5.0, 1.6, 3.2] },
};
const VIEW_TARGET = new THREE.Vector3(-1.0, 0.25, -0.4);

// --- auto-rotation idle state machine ---
// Any pointer-down or wheel input stops auto-rotation immediately. After the
// last interaction ends the camera stays still for 7.5 s, then slowly resumes.
let paused = false;
let isDragging = false;
let autoResumeTimer = null;
const activePointers = new Set();

function stopAutoRotate() {
  controls.autoRotate = false;
  if (autoResumeTimer !== null) {
    clearTimeout(autoResumeTimer);
    autoResumeTimer = null;
  }
}

function scheduleAutoRotate(delay = AUTO_RESUME_MS) {
  if (autoResumeTimer !== null) clearTimeout(autoResumeTimer);
  autoResumeTimer = setTimeout(() => {
    autoResumeTimer = null;
    if (!paused && !isDragging && activePointers.size === 0) {
      controls.autoRotate = true;
    }
  }, delay);
}

function onPointerDown(e) {
  activePointers.add(e.pointerId);
  isDragging = true;
  stopAutoRotate();
  canvas.classList.add('dragging');
}

function onPointerEnd(e) {
  if (e && e.pointerId !== undefined) activePointers.delete(e.pointerId);
  if (activePointers.size === 0) {
    isDragging = false;
    canvas.classList.remove('dragging');
    if (!paused) scheduleAutoRotate();
  }
}

canvas.addEventListener('pointerdown', onPointerDown);
// listen on both canvas and window so releases outside the window still finish cleanly
canvas.addEventListener('pointerup', onPointerEnd);
canvas.addEventListener('pointercancel', onPointerEnd);
window.addEventListener('pointerup', onPointerEnd);
window.addEventListener('pointercancel', onPointerEnd);
window.addEventListener('blur', () => {
  activePointers.clear();
  if (isDragging) {
    isDragging = false;
    canvas.classList.remove('dragging');
    if (!paused) scheduleAutoRotate();
  }
});

// wheel = dolly zoom; stop auto-rotation and restart the 7.5 s idle countdown
canvas.addEventListener('wheel', () => {
  stopAutoRotate();
  if (!paused && !isDragging && activePointers.size === 0) scheduleAutoRotate();
}, { passive: true });

// right-drag must never pan: OrbitControls has enablePan=false; also suppress the context menu
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// touch: keep the page itself from scrolling/zooming while orbiting / pinching
canvas.addEventListener('touchmove', (e) => { if (e.touches.length > 0) e.preventDefault(); }, { passive: false });

let t = 0;
const clock = new THREE.Clock();
let frames = 0;

window.__app = {
  ready: false,
  THREE, Brand, scene, camera, renderer, controls, world, reflection, post, sky, base, store, interior, street, lot, fx,
  CAMERA_SPEC,
  info() {
    return {
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      programs: renderer.info.programs?.length ?? 0,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      draw: { w: renderer.domElement.width, h: renderer.domElement.height },
      camera: {
        fov: camera.fov, near: camera.near, far: camera.far,
        position: camera.position.toArray().map((v) => +v.toFixed(3)),
        target: controls.target.toArray().map((v) => +v.toFixed(3)),
        distance: +camera.position.distanceTo(controls.target).toFixed(3),
      },
      autoRotate: controls.autoRotate,
      isDragging,
      paused,
    };
  },
  setView(v) {
    const spec = typeof v === 'string' ? VIEWS[v] : v;
    if (!spec) return false;
    if (spec.pos) camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    if (spec.target) controls.target.set(spec.target[0], spec.target[1], spec.target[2]);
    controls.update();
    return true;
  },
  setCamera(pos, target) {
    camera.position.set(pos[0], pos[1], pos[2]);
    if (target) controls.target.set(target[0], target[1], target[2]);
    controls.update();
  },
  /** debug: freeze scene + camera for deterministic QA shots */
  pause() { paused = true; stopAutoRotate(); },
  resume() { paused = false; if (!isDragging && activePointers.size === 0) controls.autoRotate = true; },
  /** debug: force auto-rotation off/on without waiting for idle timer */
  setAutoRotate(on) {
    if (on) {
      if (autoResumeTimer !== null) { clearTimeout(autoResumeTimer); autoResumeTimer = null; }
      if (!paused && !isDragging && activePointers.size === 0) controls.autoRotate = true;
    } else {
      stopAutoRotate();
    }
  },
  get time() { return t; },
  get paused() { return paused; },
  get isDragging() { return isDragging; },
  get autoRotating() { return controls.autoRotate; },
  get activePointerCount() { return activePointers.size; },
  setExposure(v) { post.setExposure(v); },
  setBloom(s, r, t2) { post.setBloom(s, r, t2); },
  setLights(h, a, m, b) { if (h !== undefined) hemi.intensity = h; if (a !== undefined) ambient.intensity = a; if (m !== undefined) moon.intensity = m; if (b !== undefined) backFill.intensity = b; },
};

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!paused) {
    t += dt;
    for (const u of updaters) u(t, dt);
  }
  // must run every frame for damping, inertia and auto-rotation
  controls.update(dt);
  renderer.info.reset();
  reflection.update(scene, camera);
  post.render(t);
  frames++;
  if (frames === 3) {
    window.__app.ready = true;
    document.getElementById('fade')?.classList.add('gone');
  }
}
tick();

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
  post.setSize(w, h);
  reflection.setSize(w, h);
  // Responsive composition: keep the base in frame when the window gets narrower.
  // The target and view angles stay untouched; only distance may grow, clamped to 8..52.
  const need = THREE.MathUtils.clamp(FIT_K / Math.max(0.2, camera.aspect), controls.minDistance, controls.maxDistance);
  const dir = camera.position.clone().sub(controls.target);
  const cur = dir.length();
  if (cur < need) {
    dir.setLength(need);
    camera.position.copy(controls.target).add(dir);
    controls.update();
  }
}
window.addEventListener('resize', onResize);
