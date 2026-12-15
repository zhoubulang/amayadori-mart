// Independent camera & controls acceptance test for 雨宿りマート (2026-12-16).
// Runs against the frozen root index.html (read-only); writes qa/camera-data.json,
// qa/camera-verify.txt and qa/camera-*.png.
// Usage: node tools/qa-review-camera.mjs [--only=desktop,touch]
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const qaDir = path.join(root, 'qa');
mkdirSync(qaDir, { recursive: true });
const args = process.argv.slice(2);
const onlyArg = (args.find((a) => a.startsWith('--only=')) || '--only=all').slice(7);
const only = new Set(onlyArg === 'all' ? ['desktop', 'touch'] : onlyArg.split(',').map((s) => s.trim()));
const dataPath = path.join(qaDir, 'camera-data.json');
const htmlPath = path.join(root, 'index.html');
const htmlBuf = readFileSync(htmlPath);
const sha256 = createHash('sha256').update(htmlBuf).digest('hex');
const url = pathToFileURL(htmlPath).href;
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
if (!edge) { console.error('No Edge/Chrome found'); process.exit(2); }

const SPEC = { pos: [20.7, 18.4, 31.0], target: [-1.0, 0.25, -0.4], fov: 33, near: 0.1, far: 160 };
const off = SPEC.pos.map((v, i) => v - SPEC.target[i]);
const specDist = Math.hypot(...off);
const specDir = off.map((v) => v / specDist);
const specAz = Math.atan2(off[0], off[2]);
const specPolar = Math.acos(off[1] / specDist);
const deg = (r) => +(r * 180 / Math.PI).toFixed(2);
const diff3 = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const maxPolar = Math.PI * 0.47;

const errors = { consoleErrors: [], pageErrors: [], consoleWarnings: [], failedRequests: [], externalRequests: [], requests: [] };
function wire(page) {
  page.on('console', (m) => { const t = m.type(); const text = m.text(); if (t === 'error') errors.consoleErrors.push(text); else if (t === 'warning') errors.consoleWarnings.push(text); });
  page.on('pageerror', (e) => errors.pageErrors.push(e.message));
  page.on('request', (r) => { errors.requests.push(r.url()); if (!r.url().startsWith('file:')) errors.externalRequests.push(r.url()); });
  page.on('requestfailed', (r) => errors.failedRequests.push(r.url() + ' :: ' + ((r.failure() && r.failure().errorText) || '')));
}

// Records the state at the very first frame where __app.ready is true (before any polling latency).
const READY_HOOK = () => {
  window.__qaReadyAt = null;
  const hook = () => {
    const a = window.__app;
    if (a && a.ready && !window.__qaReadyAt) {
      window.__qaReadyAt = {
        perf: +performance.now().toFixed(1),
        pos: a.camera.position.toArray(),
        target: a.controls.target.toArray(),
        az: +a.controls.getAzimuthalAngle().toFixed(5),
        polar: +a.controls.getPolarAngle().toFixed(5),
        autoRotate: a.controls.autoRotate,
        time: +a.time.toFixed(3),
        aspect: +a.camera.aspect.toFixed(5),
        canvas: [a.renderer.domElement.width, a.renderer.domElement.height],
      };
    }
    requestAnimationFrame(hook);
  };
  requestAnimationFrame(hook);
};

function installQA() {
  const a = window.__app;
  const basePts = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    basePts.push([sx * 12.1, 0.181, sz * 12.1], [sx * 12.1, 0.0, sz * 12.1], [sx * 12.1, -1.58, sz * 12.1], [sx * 11.15, -1.67, sz * 11.15]);
  }
  const tallPts = [[5.45, 9.0, 4.95], [-10.65, 8.8, 5.38], [4.95, 8.2, -10.35], [11.16, 7.2, -4.1], [3.02, 5.4, 1.1], [0, 5.4, -3], [-10.42, 2.9, 3.95], [-7.4, 2.0, 4.0], [3.24, 2.1, 0.5]];
  function project(p) {
    const v = new a.THREE.Vector3(p[0], p[1], p[2]).project(a.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, z: v.z };
  }
  function bounds(pts) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { const q = project(p); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    return { x0: +x0.toFixed(1), x1: +x1.toFixed(1), y0: +y0.toFixed(1), y1: +y1.toFixed(1), l: +x0.toFixed(1), t: +y0.toFixed(1), r: +(innerWidth - x1).toFixed(1), b: +(innerHeight - y1).toFixed(1), cropLeft: +Math.max(0, -x0).toFixed(1), cropRight: +Math.max(0, x1 - innerWidth).toFixed(1), cropTop: +Math.max(0, -y0).toFixed(1), cropBottom: +Math.max(0, y1 - innerHeight).toFixed(1), full: x0 >= 0 && x1 <= innerWidth && y0 >= 0 && y1 <= innerHeight };
  }
  const qa = {
    now() { return performance.now(); },
    state() {
      const c = a.camera, t = a.controls.target, cv = a.renderer.domElement;
      return {
        pos: c.position.toArray().map((v) => +v.toFixed(3)),
        target: t.toArray().map((v) => +v.toFixed(3)),
        dist: +c.position.distanceTo(t).toFixed(3),
        az: +a.controls.getAzimuthalAngle().toFixed(5),
        polar: +a.controls.getPolarAngle().toFixed(5),
        autoRotate: a.controls.autoRotate,
        isDragging: a.isDragging,
        pointers: a.activePointerCount,
        paused: a.paused,
        time: +a.time.toFixed(2),
        aspect: +c.aspect.toFixed(5),
        inner: [innerWidth, innerHeight],
        scrollY: window.scrollY,
        draggingClass: cv.classList.contains('dragging'),
      };
    },
    controls() {
      const c = a.controls;
      const mName = { 0: 'ROTATE', 1: 'DOLLY', 2: 'PAN' };
      const tName = { 0: 'ROTATE', 1: 'PAN', 2: 'DOLLY_PAN', 3: 'DOLLY_ROTATE' };
      return {
        enableDamping: c.enableDamping, dampingFactor: c.dampingFactor, enablePan: c.enablePan,
        minDistance: c.minDistance, maxDistance: c.maxDistance, minPolarAngle: c.minPolarAngle, maxPolarAngle: c.maxPolarAngle,
        rotateSpeed: c.rotateSpeed, zoomSpeed: c.zoomSpeed, autoRotate: c.autoRotate, autoRotateSpeed: c.autoRotateSpeed,
        enableRotate: c.enableRotate, enableZoom: c.enableZoom, zoomToCursor: c.zoomToCursor, screenSpacePanning: c.screenSpacePanning,
        minAzimuthAngle: c.minAzimuthAngle, maxAzimuthAngle: c.maxAzimuthAngle,
        mouseButtons: { raw: [c.mouseButtons.LEFT, c.mouseButtons.MIDDLE, c.mouseButtons.RIGHT], names: [mName[c.mouseButtons.LEFT], mName[c.mouseButtons.MIDDLE], mName[c.mouseButtons.RIGHT]] },
        touches: { raw: [c.touches.ONE, c.touches.TWO], names: [tName[c.touches.ONE], tName[c.touches.TWO]] },
        maxPolarExpected: +(Math.PI * 0.47).toFixed(6),
      };
    },
    proj() {
      const c = a.camera, m = c.projectionMatrix.elements, aspect = c.aspect;
      const m11Expected = 1 / Math.tan(c.fov * Math.PI / 360);
      return { aspect: +aspect.toFixed(5), m00: +m[0].toFixed(6), m11: +m[5].toFixed(6), m00xaspect: +(m[0] * aspect).toFixed(6), m11Expected: +m11Expected.toFixed(6), anisoErr: +Math.abs(m[0] * aspect - m[5]).toExponential(2), fovErr: +Math.abs(m[5] - m11Expected).toExponential(2), fov: c.fov, near: c.near, far: c.far, aspectErr: +Math.abs(aspect - innerWidth / innerHeight).toExponential(2) };
    },
    sizes() {
      const r = a.renderer, c = a.camera, p = a.post, refl = a.reflection, THREE = a.THREE;
      const rt1 = p.composer.renderTarget1, rt2 = p.composer.renderTarget2;
      const db = r.getDrawingBufferSize(new THREE.Vector2());
      const rs = r.getSize(new THREE.Vector2());
      const cv = r.domElement, rect = cv.getBoundingClientRect();
      return {
        inner: [innerWidth, innerHeight],
        dpr: +r.getPixelRatio().toFixed(3),
        rendererSize: [+rs.x.toFixed(1), +rs.y.toFixed(1)],
        buffer: [cv.width, cv.height],
        drawingBuffer: [+db.x.toFixed(0), +db.y.toFixed(0)],
        canvasCss: [cv.clientWidth, cv.clientHeight],
        canvasRect: [+rect.width.toFixed(1), +rect.height.toFixed(1)],
        cameraAspect: +c.aspect.toFixed(5),
        mirrorAspect: +refl.mirrorCamera.aspect.toFixed(5),
        composer: { width: p.composer._width, height: p.composer._height, pixelRatio: p.composer._pixelRatio, rt1: [rt1.width, rt1.height], rt2: [rt2.width, rt2.height] },
        bloom: { res: [p.bloom.resolution.x, p.bloom.resolution.y], bright: [p.bloom.renderTargetBright.width, p.bloom.renderTargetBright.height], h0: [p.bloom.renderTargetsHorizontal[0].width, p.bloom.renderTargetsHorizontal[0].height], v0: [p.bloom.renderTargetsVertical[0].width, p.bloom.renderTargetsVertical[0].height], invSize0: [+p.bloom.separableBlurMaterials[0].uniforms.invSize.value.x.toFixed(6), +p.bloom.separableBlurMaterials[0].uniforms.invSize.value.y.toFixed(6)], nMips: p.bloom.nMips },
        reflection: { rt: [refl.rt.width, refl.rt.height], rtHeight: refl.rtHeight },
        scrollY: window.scrollY,
      };
    },
    extents() {
      const b = bounds(basePts);
      const rim = project([12.1, 0.181, 12.1]);
      const low = project([12.1, -1.58, 12.1]);
      const tall = bounds(tallPts);
      return {
        base: b,
        nearRim: { x: +rim.x.toFixed(1), y: +rim.y.toFixed(1), inFrame: rim.y <= innerHeight && rim.x >= 0 && rim.x <= innerWidth },
        nearPlinthBottom: { x: +low.x.toFixed(1), y: +low.y.toFixed(1), pxPastBottom: +Math.max(0, low.y - innerHeight).toFixed(1) },
        tall,
        worldBottomY: -1.67, plinthBottomY: -1.58, groundTopY: 0.181,
      };
    },
    storeCheck() {
      const BB = a.THREE.Box3;
      const box = new BB().setFromObject(a.store.group);
      const p = a.camera.position;
      const inside = p.x >= box.min.x && p.x <= box.max.x && p.y >= box.min.y && p.y <= box.max.y && p.z >= box.min.z && p.z <= box.max.z;
      let dx = 0, dy = 0, dz = 0;
      if (p.x < box.min.x) dx = box.min.x - p.x; else if (p.x > box.max.x) dx = p.x - box.max.x;
      if (p.y < box.min.y) dy = box.min.y - p.y; else if (p.y > box.max.y) dy = p.y - box.max.y;
      if (p.z < box.min.z) dz = box.min.z - p.z; else if (p.z > box.max.z) dz = p.z - box.max.z;
      const insidePlinth = Math.abs(p.x) <= 12.1 && Math.abs(p.z) <= 12.1 && p.y >= -1.67 && p.y <= 0.181;
      return { storeBox: { min: box.min.toArray().map((v) => +v.toFixed(2)), max: box.max.toArray().map((v) => +v.toFixed(2)) }, cameraInsideStoreBBox: inside, cameraToStoreBBoxDist: +Math.hypot(dx, dy, dz).toFixed(2), cameraZminusStoreMaxZ: +(p.z - box.max.z).toFixed(2), insidePlinthVolume: insidePlinth };
    },
  };
  window.__qa = qa;
  window.__ev = []; window.__evBubble = [];
  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'wheel', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) {
    window.addEventListener(type, (e) => {
      window.__ev.push({ type, t: +performance.now().toFixed(1), target: (e.target && (e.target.id || e.target.tagName)) || '', pointerId: e.pointerId, pointerType: e.pointerType, button: e.button, touches: e.touches ? e.touches.length : undefined, deltaY: e.deltaY, defaultPrevented: e.defaultPrevented });
    }, true);
  }
  for (const type of ['contextmenu', 'touchmove']) {
    window.addEventListener(type, (e) => { window.__evBubble.push({ type, t: +performance.now().toFixed(1), defaultPrevented: e.defaultPrevented }); });
  }
  window.__resetEv = () => { window.__ev = []; window.__evBubble = []; };
  window.__mon = { active: false, perf0: 0, samples: [], raf: 0 };
  window.__startMon = () => {
    const m = window.__mon; m.active = true; m.perf0 = performance.now(); m.samples = [];
    const loop = () => {
      if (!m.active) return;
      const app = window.__app, c = app.camera, t = app.controls.target;
      m.samples.push({ t: +(performance.now() - m.perf0).toFixed(1), az: +app.controls.getAzimuthalAngle().toFixed(5), polar: +app.controls.getPolarAngle().toFixed(5), dist: +c.position.distanceTo(t).toFixed(3), pos: c.position.toArray().map((v) => +v.toFixed(2)), target: t.toArray().map((v) => +v.toFixed(3)), auto: app.controls.autoRotate, drag: app.isDragging, ptr: app.activePointerCount, paused: app.paused, scrollY: window.scrollY });
      if (m.samples.length > 4000) m.samples.shift();
      m.raf = requestAnimationFrame(loop);
    };
    m.raf = requestAnimationFrame(loop);
  };
  window.__stopMon = () => { const m = window.__mon; m.active = false; cancelAnimationFrame(m.raf); return { perf0: m.perf0, samples: m.samples, ev: window.__ev.slice(), evBubble: window.__evBubble.slice() }; };
}


async function newPage(browser, opts) {
  const { width, height, dpr = 1, hasTouch = false } = opts;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch, isMobile: false });
  await ctx.addInitScript(READY_HOOK);
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  wire(page);
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout: 120000 });
  await page.waitForFunction(() => window.__qaReadyAt !== null, null, { timeout: 5000 });
  await page.evaluate(installQA);
  return { ctx, page };
}

async function sleepUntil(page, targetPerf) {
  const now = await page.evaluate(() => performance.now());
  const wait = targetPerf - now;
  if (wait > 0) await page.waitForTimeout(Math.ceil(wait));
}

const snap = (page) => page.evaluate(() => ({ state: window.__qa.state(), controls: window.__qa.controls(), proj: window.__qa.proj(), sizes: window.__qa.sizes(), extents: window.__qa.extents() }));

function makeChecks() {
  const list = [];
  return { list, add(id, label, ok, detail) { list.push({ id, label, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); } };
}

function firstAtOrAfter(samples, t) { for (const s of samples) if (s.t >= t) return s; return samples[samples.length - 1] || null; }
function lastAtOrBefore(samples, t) { let best = samples[0] || null; for (const s of samples) { if (s.t <= t) best = s; else break; } return best; }
function monotonicDiff(a, b) { return Math.max(...a.map((v, i) => Math.abs(v - b[i]))); }

async function runDesktop(browser, out) {
  const sec = out.desktop = { viewport: [1600, 1000], dpr: 1 };
  const C = makeChecks();
  const { ctx, page } = await newPage(browser, { width: 1600, height: 1000 });
  const shot = async (name) => { await page.screenshot({ path: path.join(qaDir, name), timeout: 120000 }); return 'qa/' + name; };
  try {
    // ================= 1. READY: camera, controls, info, GPU, FPS =================
    const readyAt = await page.evaluate(() => window.__qaReadyAt);
    const info0 = await page.evaluate(() => window.__app.info());
    const ctrl0 = await page.evaluate(() => window.__qa.controls());
    const gpu = await page.evaluate(() => { const gl = window.__app.renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); return ext ? { vendor: gl.getParameter(ext.UNMASKED_VENDOR_WEBGL), renderer: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) } : { renderer: gl.getParameter(gl.RENDERER) }; });
    const st0 = await page.evaluate(() => window.__qa.state());
    const proj0 = await page.evaluate(() => window.__qa.proj());
    const sizes0 = await page.evaluate(() => window.__qa.sizes());
    const ext0 = await page.evaluate(() => window.__qa.extents());
    const readyOff = readyAt.pos.map((v, i) => v - readyAt.target[i]);
    const readyDist = Math.hypot(...readyOff);
    const readyAz = Math.atan2(readyOff[0], readyOff[2]);
    const readyPolar = Math.acos(readyOff[1] / readyDist);
    const driftDeg = +(deg(readyAz - specAz)).toFixed(2);
    const expAtReady = [SPEC.target[0] + Math.sin(readyPolar) * Math.sin(readyAz) * readyDist, SPEC.target[1] + Math.cos(readyPolar) * readyDist, SPEC.target[2] + Math.sin(readyPolar) * Math.cos(readyAz) * readyDist];
    const readyModelErr = +diff3(readyAt.pos, expAtReady).toFixed(4);
    const readyTargetErr = +diff3(readyAt.target, SPEC.target).toFixed(6);
    const fps = await page.evaluate(() => new Promise((res) => {
      let n = 0; const t0 = performance.now();
      const az0 = window.__app.controls.getAzimuthalAngle(); const time0 = window.__app.time;
      function f(t) { n++; if (t - t0 < 2000) requestAnimationFrame(f); else res({ frames: n, ms: +(t - t0).toFixed(0), fps: +(n / ((t - t0) / 1000)).toFixed(1), az0: +az0.toFixed(5), az1: +window.__app.controls.getAzimuthalAngle().toFixed(5), time0: +time0.toFixed(2), time1: +window.__app.time.toFixed(2), auto: window.__app.autoRotating }); }
      requestAnimationFrame(f);
    }));
    const autoRateDeg = +(((fps.az1 - fps.az0) * 180 / Math.PI) / (fps.ms / 1000)).toFixed(2);
    const autoRateExpected = +(360 / 60 * 0.22 * 1).toFixed(2);
    sec.ready = { readyAt, readyDrift: { driftDeg, readyDist: +readyDist.toFixed(4), readyPolar: +readyPolar.toFixed(5), specDist: +specDist.toFixed(4), specAzDeg: deg(specAz), specPolar: +specPolar.toFixed(5), modelErr: readyModelErr, targetErr: readyTargetErr }, state: st0, info: info0, controls: ctrl0, proj: proj0, sizes: sizes0, extents: ext0, gpu, fps: { ...fps, autoRateDeg, autoRateExpectedDeg: autoRateExpected }, spec: { pos: SPEC.pos, target: SPEC.target, fov: SPEC.fov, near: SPEC.near, far: SPEC.far, dist: +specDist.toFixed(4), azDeg: deg(specAz), polar: +specPolar.toFixed(5) } };
    C.add('cam.fov', 'PerspectiveCamera fov 33, near 0.1, far 160', proj0.fov === 33 && proj0.near === 0.1 && proj0.far === 160, 'fov=' + proj0.fov + ' near=' + proj0.near + ' far=' + proj0.far + ' m11=' + proj0.m11);
    C.add('cam.ready.target', 'Initial target is exactly (-1.0, 0.25, -0.4)', readyTargetErr < 1e-6, 'target=' + JSON.stringify(readyAt.target) + ' err=' + readyTargetErr);
    C.add('cam.ready.dist', 'Distance to target matches spec (42.264) at ready', Math.abs(readyDist - specDist) < 0.01, 'dist=' + readyDist.toFixed(4) + ' spec=' + specDist.toFixed(4));
    C.add('cam.ready.drift', 'Initial position is spec pos; autoRotate drift at first ready frame < 1 deg', Math.abs(driftDeg) < 1 && readyModelErr < 0.01, 'drift=' + driftDeg + ' deg, pos=' + JSON.stringify(readyAt.pos.map((v) => +v.toFixed(2))) + ', modelErr=' + readyModelErr + ' (spec pos [20.7,18.4,31], az spec ' + deg(specAz) + ' deg)');
    C.add('cam.ready.auto', 'autoRotate is true during initial idle drift', readyAt.autoRotate === true && fps.auto === true, 'ready=' + readyAt.autoRotate + ', fps.auto=' + fps.auto + ', measured drift rate ' + autoRateDeg + ' deg/s (expected ' + autoRateExpected + ')');
    const c = ctrl0;
    C.add('ctl.damping', 'enableDamping=true, dampingFactor=0.055', c.enableDamping === true && c.dampingFactor === 0.055, 'enableDamping=' + c.enableDamping + ', dampingFactor=' + c.dampingFactor);
    C.add('ctl.pan', 'enablePan=false (right-drag/two-finger pan disabled), zoomToCursor=false', c.enablePan === false && c.zoomToCursor === false, 'enablePan=' + c.enablePan + ', zoomToCursor=' + c.zoomToCursor + ', screenSpacePanning=' + c.screenSpacePanning);
    C.add('ctl.dist', 'minDistance=8, maxDistance=52', c.minDistance === 8 && c.maxDistance === 52, 'min=' + c.minDistance + ', max=' + c.maxDistance);
    C.add('ctl.polar', 'minPolarAngle=0.22, maxPolarAngle=PI*0.47', c.minPolarAngle === 0.22 && Math.abs(c.maxPolarAngle - maxPolar) < 1e-9, 'min=' + c.minPolarAngle + ', max=' + c.maxPolarAngle + ' (PI*0.47=' + maxPolar.toFixed(6) + ')');
    C.add('ctl.speed', 'rotateSpeed=0.65, zoomSpeed=0.75, autoRotateSpeed=0.22', c.rotateSpeed === 0.65 && c.zoomSpeed === 0.75 && c.autoRotateSpeed === 0.22, 'rotate=' + c.rotateSpeed + ', zoom=' + c.zoomSpeed + ', auto=' + c.autoRotateSpeed);
    C.add('ctl.buttons', 'mouse: LEFT rotate, MIDDLE dolly, RIGHT pan(disabled); touch: ONE rotate, TWO dolly_pan(pan disabled)', c.mouseButtons.names.join(',') === 'ROTATE,DOLLY,PAN' && c.touches.names.join(',') === 'ROTATE,DOLLY_PAN', 'mouse=' + c.mouseButtons.names.join('/') + ', touch=' + c.touches.names.join('/'));
    C.add('cam.canvas', 'Canvas fills the 1600x1000 window; drawing buffer 1600x1000 @DPR1; camera aspect 1.6', sizes0.inner.join('x') === '1600x1000' && sizes0.canvasCss.join('x') === '1600x1000' && sizes0.buffer.join('x') === '1600x1000' && sizes0.drawingBuffer.join('x') === '1600x1000' && Math.abs(proj0.aspect - 1.6) < 1e-6 && proj0.aspectErr < 1e-6, 'inner=' + sizes0.inner + ' canvasCss=' + sizes0.canvasCss + ' buffer=' + sizes0.buffer + ' aspect=' + proj0.aspect);
    C.add('post.integer', 'Post chain at 1600x1000 runs in integer device pixels: composer RT = canvas buffer = bloom resolution (pixelRatio 1); bloom targets = round(buffer/2); reflection RT updated', sizes0.composer.rt1.join('x') === '1600x1000' && sizes0.composer.pixelRatio === 1 && sizes0.composer.width === 1600 && sizes0.composer.height === 1000 && sizes0.bloom.res.join('x') === '1600x1000' && sizes0.bloom.bright.join('x') === '800x500' && sizes0.bloom.h0.join('x') === '800x500' && sizes0.bloom.invSize0[0] === 0.00125 && sizes0.bloom.invSize0[1] === 0.002 && sizes0.reflection.rt.join('x') === '1152x720', 'composerRT=' + sizes0.composer.rt1.join('x') + ' pixelRatio=' + sizes0.composer.pixelRatio + ' composer=' + sizes0.composer.width + 'x' + sizes0.composer.height + '; bloomRes=' + sizes0.bloom.res.join('x') + ' bloomBright=' + sizes0.bloom.bright.join('x') + ' bloomH0=' + sizes0.bloom.h0.join('x') + ' invSize0=' + sizes0.bloom.invSize0.join(',') + '; reflRT=' + sizes0.reflection.rt.join('x'));
    C.add('cam.proj', 'Projection matrix consistent with fov 33 and aspect (no distortion)', proj0.anisoErr < 1e-5 && proj0.fovErr < 1e-5, 'm00=' + proj0.m00 + ' m11=' + proj0.m11 + ' m00*aspect=' + proj0.m00xaspect + ' anisoErr=' + proj0.anisoErr + ' fovErr=' + proj0.fovErr);
    C.add('info.fields', 'info() exposes camera, autoRotate, isDragging and metrics', !!(info0.camera && info0.camera.fov === 33 && info0.camera.near === 0.1 && info0.camera.far === 160 && typeof info0.autoRotate === 'boolean' && typeof info0.isDragging === 'boolean'), 'calls=' + info0.calls + ' tris=' + info0.tris + ' programs=' + info0.programs + ' geos=' + info0.geometries + ' tex=' + info0.textures + ' autoRotate=' + info0.autoRotate + ' isDragging=' + info0.isDragging);
    C.add('perf.fps', 'FPS sample at 1600x1000 (informational)', fps.fps >= 45, fps.frames + ' frames / ' + fps.ms + ' ms = ' + fps.fps + ' fps');
    sec.checksReady = C.list.slice();

    // ================= 2. HERO + EXACT SPEC FRAMING ================= 
    await page.evaluate(() => { window.__app.setAutoRotate(false); });
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.__app.setView('front'));
    await page.waitForTimeout(700);
    const exact = await snap(page);
    const exactPosErr = +diff3(exact.state.pos, SPEC.pos).toFixed(4);
    const exactTargetErr = +diff3(exact.state.target, SPEC.target).toFixed(6);
    const exactDistErr = +Math.abs(exact.state.dist - specDist).toFixed(4);
    const exactAzErr = +Math.abs(exact.state.az - specAz).toFixed(5);
    const exactPolarErr = +Math.abs(exact.state.polar - specPolar).toFixed(5);
    C.add('cam.exact', 'setAutoRotate(false)+setView(front): exact (20.7,18.4,31.0) -> (-1.0,0.25,-0.4)', exactPosErr < 0.01 && exactTargetErr < 1e-6 && exactDistErr < 0.01, 'pos=' + JSON.stringify(exact.state.pos) + ' target=' + JSON.stringify(exact.state.target) + ' errs pos=' + exactPosErr + ' target=' + exactTargetErr + ' dist=' + exactDistErr + ' az=' + exactAzErr + ' polar=' + exactPolarErr);
    sec.exactFraming = { state: exact.state, extents: exact.extents, errs: { pos: exactPosErr, target: exactTargetErr, dist: exactDistErr, az: exactAzErr, polar: exactPolarErr } };
    const curT = await page.evaluate(() => window.__app.time);
    if (curT < 4.55) await page.waitForFunction(() => window.__app.time >= 4.6, null, { timeout: 20000, polling: 16 });
    await page.evaluate(() => { const a = window.__app; a.pause(); a.setAutoRotate(false); a.setView('front'); });
    await page.waitForTimeout(700);
    const hero = await snap(page);
    const heroShot = await shot('camera-hero.png');
    const heroExt = hero.extents;
    sec.hero = { time: hero.state.time, paused: hero.state.paused, state: hero.state, extents: hero.extents, shot: heroShot };
    C.add('hero.time', 'Hero captured at initial camera with door-open / green-signal window', hero.state.time >= 4.0 && hero.state.time <= 6.2, 'scene time=' + hero.state.time + ' (door fully open 4.0-6.2 s, signal green 0-8.0 s); paused=' + hero.state.paused + '; state=' + heroShot);
    C.add('hero.rim', 'Initial view: near top rim is in frame (~y993); base fits horizontally; near plinth corner intentionally cropped ~79 px below bottom edge', heroExt.nearRim.inFrame && heroExt.base.cropLeft === 0 && heroExt.base.cropRight === 0 && heroExt.base.cropTop === 0 && Math.abs(heroExt.nearPlinthBottom.pxPastBottom - 79) <= 6, 'base x ' + heroExt.base.x0 + '..' + heroExt.base.x1 + ', y ' + heroExt.base.y0 + '..' + heroExt.base.y1 + '; near rim y=' + heroExt.nearRim.y + '; near plinth bottom y=' + heroExt.nearPlinthBottom.y + ' -> ' + heroExt.nearPlinthBottom.pxPastBottom + ' px past ' + 1000 + '; tall geometry top y=' + heroExt.tall.y0);

    // ================= 3. DRAG ROTATE + INERTIA + 7.5s RESUME ================= 
    await page.evaluate(() => { window.__app.resume(); });
    await page.waitForTimeout(800);
    const preDrag = await page.evaluate(() => window.__qa.state());
    await page.evaluate(() => { window.__resetEv(); window.__startMon(); });
    await page.mouse.move(800, 500);
    await page.mouse.down();
    await page.waitForTimeout(90);
    const downState = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount, cls: window.__app.renderer.domElement.classList.contains('dragging') }));
    for (let i = 1; i <= 12; i++) { await page.mouse.move(800 + i * 15, 500 + i * 4); await page.waitForTimeout(18); }
    const midState = await page.evaluate(() => window.__qa.state());
    await page.waitForTimeout(80);
    await page.waitForTimeout(40);
    await page.mouse.up();
    const afterUp = await page.evaluate(() => ({ state: window.__qa.state(), perf: performance.now() }));
    const upEv = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'pointerup'); return e.length ? e[e.length - 1] : null; });
    const downEv = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'pointerdown'); return e.length ? e[0] : null; });
    await sleepUntil(page, upEv.t + 6900);
    const at69 = await page.evaluate(() => ({ auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount, state: window.__qa.state(), perf: performance.now() }));
    await sleepUntil(page, upEv.t + 7800);
    let at78 = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    if (!at78.auto) { await sleepUntil(page, upEv.t + 8400); at78 = { ...at78, late: await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() })) }; }
    const mon1 = await page.evaluate(() => window.__stopMon());
    const s1 = mon1.samples, rel1 = (t) => +(t - mon1.perf0).toFixed(1);
    const downRel = rel1(downEv.t), releaseRel = rel1(upEv.t);
    const duringDrag = s1.filter((s) => s.t >= downRel + 15 && s.t <= releaseRel);
    const firstDown = firstAtOrAfter(s1, downRel);
    let transRel = null;
    for (let i = 1; i < s1.length; i++) { if (s1[i].auto && !s1[i - 1].auto && s1[i].t > releaseRel) { transRel = s1[i].t; break; } }
    const resumeMs = transRel === null ? null : +(transRel - releaseRel).toFixed(0);
    const ref = firstAtOrAfter(s1, releaseRel);
    const azAt = (dt) => { const s = firstAtOrAfter(s1, releaseRel + dt); return s ? s.az : null; };
    const inert = ref ? [0, 100, 250, 500, 800, 1200, 1800].map((dt) => ({ dt, dAz: +(azAt(dt) - ref.az).toFixed(4), dAzDeg: deg(azAt(dt) - ref.az) })) : [];
    const postSamples = s1.filter((s) => s.t > releaseRel);
    let maxPostStep = 0; for (let i = 1; i < postSamples.length; i++) maxPostStep = Math.max(maxPostStep, Math.abs(postSamples[i].az - postSamples[i - 1].az));
    let maxDragStep = 0; for (let i = 1; i < duringDrag.length; i++) maxDragStep = Math.max(maxDragStep, Math.abs(duringDrag[i].az - duringDrag[i - 1].az));
    const targetMaxErr1 = Math.max(...s1.map((s) => diff3(s.target, SPEC.target)));
    const dists1 = s1.map((s) => s.dist); const distVar1 = +(Math.max(...dists1) - Math.min(...dists1)).toFixed(3);
    const autoOnDuringDrag = duringDrag.filter((s) => s.auto).length;
    const dragNotDragging = duringDrag.filter((s) => !s.drag).length;
    const dragPtrs = [...new Set(duringDrag.map((s) => s.ptr))];
    const dragTotalDeg = +deg(midState.az - preDrag.az).toFixed(1);
    const inertiaMove = inert.find((x) => x.dt === 800);
    const inertiaTail = inert.find((x) => x.dt === 1800);
    const inertiaEarly = inert.find((x) => x.dt === 250);
    sec.drag = { preDrag, downState, midState, afterUp, downEv, upEv, at69, at78, resumeMs, downRel, releaseRel, duringDrag: { count: duringDrag.length, autoOn: autoOnDuringDrag, notDragging: dragNotDragging, ptrs: dragPtrs }, inertia: inert, maxPostStep: +maxPostStep.toFixed(4), maxDragStep: +maxDragStep.toFixed(4), targetMaxErr: targetMaxErr1, distVar: distVar1 };
    C.add('drag.stop', 'pointerdown stops autoRotate immediately (auto=false, isDragging=true, 1 pointer, grab cursor)', preDrag.autoRotate === true && downState.auto === false && downState.drag === true && downState.ptr === 1 && downState.cls === true && downState.state.isDragging === true && firstDown.auto === false, 'pre auto=' + preDrag.autoRotate + '; 90ms after down: auto=' + downState.auto + ' drag=' + downState.drag + ' ptr=' + downState.ptr + ' class=' + downState.cls + '; first sample after down auto=' + firstDown.auto + ' drag=' + firstDown.drag);
    C.add('drag.rotates', 'Drag rotates the camera (azimuth/polar change, distance unchanged)', Math.abs(midState.az - preDrag.az) > 0.1 && Math.abs(midState.polar - preDrag.polar) > 0.005 && Math.abs(midState.dist - preDrag.dist) < 0.001, 'az ' + preDrag.az + ' -> ' + midState.az + ' (' + dragTotalDeg + ' deg), polar ' + preDrag.polar + ' -> ' + midState.polar + ', dist ' + preDrag.dist + ' -> ' + midState.dist);
    C.add('drag.hold', 'During drag autoRotate stays false, isDragging true, target fixed', autoOnDuringDrag === 0 && dragNotDragging === 0 && dragPtrs.join(',') === '1' && targetMaxErr1 < 1e-6 && distVar1 < 0.002, duringDrag.length + ' samples: auto true=' + autoOnDuringDrag + ', not-dragging=' + dragNotDragging + ', ptr=' + dragPtrs.join('/') + ', target max err=' + targetMaxErr1 + ', dist var=' + distVar1);
    const inertiaIncs = inert.slice(1).map((x, i) => +(Math.abs(x.dAzDeg) - Math.abs(inert[i].dAzDeg)).toFixed(2));
    const inertiaDecays = inertiaIncs.every((v, i) => i === 0 ? v > 0 : v <= inertiaIncs[i - 1] + 1e-9);
    const inertiaTotalDeg = Math.abs(inertiaMove ? inertiaMove.dAzDeg : 0);
    C.add('drag.inertia', 'Release keeps camera moving briefly (damped inertia: ~1.8 deg, majority in first 100 ms, settled by ~0.8 s) and decays smoothly with no jump', !!inertiaMove && inertiaTotalDeg >= 0.5 && inertiaDecays && maxPostStep <= Math.max(0.02, maxDragStep * 1.6 + 0.005), 'post-release cumulative az delta: ' + inert.map((x) => x.dt + 'ms=' + x.dAzDeg + 'deg').join(', ') + '; per-interval increments (deg)=' + JSON.stringify(inertiaIncs) + ' (monotonically decaying=' + inertiaDecays + '); max per-frame step post-release=' + maxPostStep.toFixed(4) + ' rad vs during drag=' + maxDragStep.toFixed(4) + ' rad');
    C.add('drag.target', 'Target never moves during drag + inertia (stays [-1,0.25,-0.4])', targetMaxErr1 < 1e-6, 'max target deviation across ' + s1.length + ' samples = ' + targetMaxErr1);
    C.add('drag.69', 'autoRotate still false ~6.9 s after release', at69.auto === false, 'at +6.9s: auto=' + at69.auto + ' (isDragging=' + at69.drag + ')');
    C.add('drag.78', 'autoRotate resumes ~7.5 s after release (true by ~7.8 s)', (at78.auto === true || (at78.late && at78.late.auto === true)) && resumeMs !== null && resumeMs >= 7400 && resumeMs <= 7800, 'at +7.8s: auto=' + at78.auto + (at78.late ? ' late=' + at78.late.auto : '') + '; first resume sample at +' + resumeMs + ' ms after release');
    C.add('drag.release', 'Release clears isDragging/pointers and schedules the idle timer', afterUp.state.isDragging === false && afterUp.state.pointers === 0 && afterUp.state.draggingClass === false, 'after up: isDragging=' + afterUp.state.isDragging + ' pointers=' + afterUp.state.pointers + ' draggingClass=' + afterUp.state.draggingClass);

    // ================= 4. HOLDING POINTER DOWN BLOCKS RESUME ================= 
    await page.waitForTimeout(500);
    const preHold = await page.evaluate(() => window.__qa.state());
    await page.evaluate(() => { window.__resetEv(); window.__startMon(); });
    await page.mouse.move(800, 500);
    await page.mouse.down();
    await page.waitForTimeout(7850);
    const holdState = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount, perf: performance.now() }));
    await page.waitForTimeout(350);
    await page.mouse.up();
    const upEv2 = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'pointerup'); return e.length ? e[e.length - 1] : null; });
    const downEv2 = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'pointerdown'); return e.length ? e[0] : null; });
    await sleepUntil(page, upEv2.t + 6900);
    const at69b = await page.evaluate(() => ({ auto: window.__app.autoRotating, drag: window.__app.isDragging, state: window.__qa.state(), perf: performance.now() }));
    await sleepUntil(page, upEv2.t + 7800);
    let at78b = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    if (!at78b.auto) { await sleepUntil(page, upEv2.t + 8400); at78b = { ...at78b, late: await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() })) }; }
    const mon2 = await page.evaluate(() => window.__stopMon());
    const s2 = mon2.samples, rel2 = (t) => +(t - mon2.perf0).toFixed(1);
    const holdDownRel = rel2(downEv2.t), holdReleaseRel = rel2(upEv2.t);
    const holdSamples = s2.filter((s) => s.t >= holdDownRel + 15 && s.t <= holdReleaseRel);
    let transRel2 = null; for (let i = 1; i < s2.length; i++) { if (s2[i].auto && !s2[i - 1].auto && s2[i].t > holdReleaseRel) { transRel2 = s2[i].t; break; } }
    const resume2Ms = transRel2 === null ? null : +(transRel2 - holdReleaseRel).toFixed(0);
    const holdAutoOn = holdSamples.filter((s) => s.auto).length;
    const holdNotDrag = holdSamples.filter((s) => !s.drag).length;
    const holdPtrs = [...new Set(holdSamples.map((s) => s.ptr))];
    const holdAz = holdSamples.map((s) => s.az); const holdAzVar = +(Math.max(...holdAz) - Math.min(...holdAz)).toFixed(4);
    const holdTargetErr = Math.max(...s2.map((s) => diff3(s.target, SPEC.target)));
    sec.hold = { preHold, holdState, at69: at69b, at78: at78b, resumeMs: resume2Ms, holdDownRel, holdReleaseRel, holdSamples: { count: holdSamples.length, autoOn: holdAutoOn, notDragging: holdNotDrag, ptrs: holdPtrs, azVar: holdAzVar }, targetMaxErr: holdTargetErr };
    C.add('hold.state', 'Holding pointer down for 8.1 s: isDragging stays true, 1 pointer, autoRotate never resumes, camera static', preHold.autoRotate === true && holdState.auto === false && holdState.drag === true && holdState.ptr === 1 && holdAutoOn === 0 && holdNotDrag === 0 && holdPtrs.join(',') === '1' && holdAzVar < 0.005, 'pre auto=' + preHold.autoRotate + '; at hold t=7.85s: auto=' + holdState.auto + ' drag=' + holdState.drag + ' ptr=' + holdState.ptr + '; over ' + holdSamples.length + ' hold samples: auto true=' + holdAutoOn + ', not-dragging=' + holdNotDrag + ', ptr=' + holdPtrs.join('/') + ', az var=' + holdAzVar + ' rad');
    C.add('hold.resume', 'After release autoRotate waits the full ~7.5 s (6.9 s off, 7.8 s on)', at69b.auto === false && (at78b.auto === true || (at78b.late && at78b.late.auto === true)) && resume2Ms !== null && resume2Ms >= 7400 && resume2Ms <= 7800, 'at +6.9s: auto=' + at69b.auto + '; at +7.8s: auto=' + at78b.auto + (at78b.late ? ' late=' + at78b.late.auto : '') + '; resume sample at +' + resume2Ms + ' ms after release; target max err=' + holdTargetErr);

    // ================= 5. WHEEL STOPS AUTO + RESETS IDLE TIMER ================= 
    await page.waitForTimeout(500);
    const preWheel = await page.evaluate(() => window.__qa.state());
    await page.evaluate(() => { window.__resetEv(); window.__startMon(); });
    await page.mouse.move(800, 500);
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(100);
    const w1 = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'wheel'); return e.length ? e[e.length - 1] : null; });
    const w1State = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    await sleepUntil(page, w1.t + 6500);
    const at65a = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(100);
    const w2 = await page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'wheel'); return e.length ? e[e.length - 1] : null; });
    const w2State = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    await sleepUntil(page, w2.t + 3000);
    const at3b = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    await sleepUntil(page, w2.t + 7800);
    let at78w = await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() }));
    if (!at78w.auto) { await sleepUntil(page, w2.t + 8400); at78w = { ...at78w, late: await page.evaluate(() => ({ auto: window.__app.autoRotating, state: window.__qa.state(), perf: performance.now() })) }; }
    const mon3 = await page.evaluate(() => window.__stopMon());
    const s3 = mon3.samples, rel3 = (t) => +(t - mon3.perf0).toFixed(1);
    const w1Rel = rel3(w1.t), w2Rel = rel3(w2.t);
    let transRel3 = null; for (let i = 1; i < s3.length; i++) { if (s3[i].auto && !s3[i - 1].auto && s3[i].t > w2Rel) { transRel3 = s3[i].t; break; } }
    const wheelResumeMs = transRel3 === null ? null : +(transRel3 - w2Rel).toFixed(0);
    const autoOnBetween = s3.filter((s) => s.t > w1Rel + 300 && s.t < w2Rel + 7000 && s.auto).length;
    const targetMaxErr3 = Math.max(...s3.map((s) => diff3(s.target, SPEC.target)));
    const wheelDistIn = w2State.state.dist;
    sec.wheelReset = { preWheel, w1, w2, w1State, w2State, at65a, at3b, at78: at78w, wheelResumeMs, autoOnBetween, targetMaxErr: targetMaxErr3, w1Rel, w2Rel, dists: { pre: preWheel.dist, w1: w1State.state.dist, w2: wheelDistIn } };
    C.add('wheel.stop', 'Wheel stops autoRotate and starts the idle countdown', preWheel.autoRotate === true && w1State.auto === false, 'pre auto=' + preWheel.autoRotate + '; after 1st wheel auto=' + w1State.auto + '; dist ' + preWheel.dist + ' -> ' + w1State.state.dist);
    C.add('wheel.69', '6.5 s after wheel autoRotate still false', at65a.auto === false, 'at +6.5s: auto=' + at65a.auto);
    C.add('wheel.reset', 'A second wheel at +6.5 s resets the 7.5 s timer (still off 3 s later = 9.5 s after first wheel)', w2State.auto === false && at3b.auto === false && autoOnBetween === 0, 'after 2nd wheel auto=' + w2State.auto + '; at 3 s after 2nd wheel (9.5 s after 1st): auto=' + at3b.auto + '; auto-true samples between: ' + autoOnBetween);
    C.add('wheel.78', 'autoRotate resumes ~7.5 s after the LAST wheel (true by ~7.8 s)', (at78w.auto === true || (at78w.late && at78w.late.auto === true)) && wheelResumeMs !== null && wheelResumeMs >= 7400 && wheelResumeMs <= 7800, 'at +7.8s after 2nd wheel: auto=' + at78w.auto + (at78w.late ? ' late=' + at78w.late.auto : '') + '; resume sample at +' + wheelResumeMs + ' ms after 2nd wheel; target max err=' + targetMaxErr3);

    // ================= 6. RIGHT-DRAG MUST NOT PAN ================= 
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(false); a.setView('front'); });
    await page.waitForTimeout(1000);
    const rdBefore = await page.evaluate(() => window.__qa.state());
    await page.evaluate(() => { window.__resetEv(); window.__startMon(); });
    await page.mouse.move(800, 500);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(120);
    const rdDown = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount }));
    for (let i = 1; i <= 10; i++) { await page.mouse.move(800 + i * 20, 500 + i * 12); await page.waitForTimeout(18); }
    await page.waitForTimeout(100);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(700);
    const rdAfter = await page.evaluate(() => window.__qa.state());
    const mon4 = await page.evaluate(() => window.__stopMon());
    const synCtx = await page.evaluate(() => { const c = window.__app.renderer.domElement; const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window }); c.dispatchEvent(e); return { defaultPrevented: e.defaultPrevented }; });
    const rdPosDiff = +diff3(rdBefore.pos, rdAfter.pos).toFixed(4);
    const rdTargetDiff = +diff3(rdBefore.target, rdAfter.target).toFixed(6);
    const rdAzDiff = +Math.abs(rdBefore.az - rdAfter.az).toFixed(5);
    const rdPolarDiff = +Math.abs(rdBefore.polar - rdAfter.polar).toFixed(5);
    const rdDistDiff = +Math.abs(rdBefore.dist - rdAfter.dist).toFixed(4);
    const rdTargetMax = Math.max(...mon4.samples.map((s) => diff3(s.target, SPEC.target)));
    const ctxEv = mon4.ev.filter((e) => e.type === 'contextmenu');
    const ctxBubble = mon4.evBubble.filter((e) => e.type === 'contextmenu');
    const realCtxSuppressed = ctxEv.length > 0 && ctxBubble.length > 0 && ctxBubble.every((e) => e.defaultPrevented === true);
    const rightDownEv = mon4.ev.filter((e) => e.type === 'pointerdown' && e.button === 2);
    sec.rightDrag = { before: rdBefore, duringDown: rdDown, after: rdAfter, diffs: { pos: rdPosDiff, target: rdTargetDiff, az: rdAzDiff, polar: rdPolarDiff, dist: rdDistDiff }, targetMaxErr: rdTargetMax, contextmenu: { realEvents: ctxEv.length, bubble: ctxBubble, realSuppressed: realCtxSuppressed, syntheticDefaultPrevented: synCtx.defaultPrevented }, rightButtonPointerDowns: rightDownEv.length };
    C.add('rdrag.nopan', 'Right-drag: target unchanged and camera unchanged (no pan, no rotate)', rdTargetDiff < 1e-6 && rdTargetMax < 1e-6 && rdPosDiff < 0.002 && rdAzDiff < 0.0002 && rdPolarDiff < 0.0002 && rdDistDiff < 0.002, 'pos diff=' + rdPosDiff + ' target diff=' + rdTargetDiff + ' az diff=' + rdAzDiff + ' polar diff=' + rdPolarDiff + ' dist diff=' + rdDistDiff + '; target over samples max err=' + rdTargetMax + '; right-button pointerdowns=' + rightDownEv.length + '; isDragging during=' + rdDown.drag);
    C.add('rdrag.ctx', 'Context menu suppressed on right button', realCtxSuppressed || synCtx.defaultPrevented, 'real contextmenu events=' + ctxEv.length + ', bubble prevented=' + ctxBubble.map((e) => e.defaultPrevented).join('/') + ', synthetic defaultPrevented=' + synCtx.defaultPrevented);
    await page.evaluate(() => { window.__app.setAutoRotate(false); });

    // ================= 7. WHEEL ZOOM CLAMPS 8..52 ================= 
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(false); a.setView('front'); });
    await page.waitForTimeout(900);
    const wcBefore = await page.evaluate(() => window.__qa.state());
    await page.mouse.move(800, 500);
    for (let i = 0; i < 18; i++) { await page.mouse.wheel(0, -500); await page.waitForTimeout(55); }
    await page.waitForTimeout(1600);
    const wcIn = await page.evaluate(() => ({ state: window.__qa.state(), store: window.__qa.storeCheck(), extents: window.__qa.extents() }));
    const shotIn = await shot('camera-min-distance.png');
    for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(55); }
    await page.waitForTimeout(1700);
    const wcOut = await page.evaluate(() => ({ state: window.__qa.state(), store: window.__qa.storeCheck(), extents: window.__qa.extents() }));
    const shotOut = await shot('camera-max-out.png');
    const expIn = SPEC.target.map((v, i) => +(v + specDir[i] * 8).toFixed(2));
    const expOut = SPEC.target.map((v, i) => +(v + specDir[i] * 52).toFixed(2));
    const inPosErr = +diff3(wcIn.state.pos, expIn).toFixed(2);
    const outPosErr = +diff3(wcOut.state.pos, expOut).toFixed(2);
    const anglesErrIn = Math.max(Math.abs(wcIn.state.az - wcBefore.az), Math.abs(wcIn.state.polar - wcBefore.polar));
    const anglesErrOut = Math.max(Math.abs(wcOut.state.az - wcBefore.az), Math.abs(wcOut.state.polar - wcBefore.polar));
    const wcTargetErr = Math.max(diff3(wcIn.state.target, SPEC.target), diff3(wcOut.state.target, SPEC.target));
    sec.wheelClamp = { before: wcBefore, in8: { state: wcIn.state, store: wcIn.store, extents: wcIn.extents, expectedPos: expIn, posErr: inPosErr, shot: shotIn }, out52: { state: wcOut.state, store: wcOut.store, extents: wcOut.extents, expectedPos: expOut, posErr: outPosErr, shot: shotOut }, anglesErr: { in: +anglesErrIn.toFixed(5), out: +anglesErrOut.toFixed(5) }, targetErr: wcTargetErr };
    C.add('wheel.min', 'Wheel-in clamps at minDistance 8', Math.abs(wcIn.state.dist - 8) < 0.001 && inPosErr < 0.05, 'dist=' + wcIn.state.dist + ' pos=' + JSON.stringify(wcIn.state.pos) + ' (expected ~' + JSON.stringify(expIn) + ', err=' + inPosErr + '); shot=' + shotIn);
    C.add('wheel.min.outside', 'At dist 8 (initial orientation) camera is outside store geometry', wcIn.store.cameraInsideStoreBBox === false && wcIn.store.insidePlinthVolume === false && wcIn.store.cameraZminusStoreMaxZ > 0, 'camera=' + JSON.stringify(wcIn.state.pos) + '; store bbox=' + JSON.stringify(wcIn.store.storeBox) + '; insideStoreBBox=' + wcIn.store.cameraInsideStoreBBox + '; cameraZ - storeMaxZ=' + wcIn.store.cameraZminusStoreMaxZ + ' m; insidePlinth=' + wcIn.store.insidePlinthVolume);
    C.add('wheel.max', 'Wheel-out clamps at maxDistance 52', Math.abs(wcOut.state.dist - 52) < 0.001 && outPosErr < 0.05, 'dist=' + wcOut.state.dist + ' pos=' + JSON.stringify(wcOut.state.pos) + ' (expected ~' + JSON.stringify(expOut) + ', err=' + outPosErr + ')');
    C.add('wheel.angles', 'Wheel zoom keeps target fixed and view angles unchanged', wcTargetErr < 1e-6 && anglesErrIn < 0.002 && anglesErrOut < 0.002, 'az/polar change in=' + anglesErrIn + ' out=' + anglesErrOut + '; target err=' + wcTargetErr);
    C.add('wheel.max.showsBase', 'At dist 52 the entire base (including near plinth bottom corner) is in frame', wcOut.extents.base.full === true && wcOut.extents.base.cropBottom === 0, 'base x ' + wcOut.extents.base.x0 + '..' + wcOut.extents.base.x1 + ', y ' + wcOut.extents.base.y0 + '..' + wcOut.extents.base.y1 + ' margins l' + wcOut.extents.base.l + ' r' + wcOut.extents.base.r + ' t' + wcOut.extents.base.t + ' b' + wcOut.extents.base.b + '; near rim y=' + wcOut.extents.nearRim.y + '; shot=' + shotOut);

    // ================= 8. TOP / MAX-OUT VIEW ================= 
    await page.evaluate(() => window.__app.setView('top'));
    await page.waitForTimeout(800);
    const topView = await page.evaluate(() => ({ state: window.__qa.state(), extents: window.__qa.extents() }));
    const shotTop = await shot('camera-top.png');
    sec.top = { state: topView.state, extents: topView.extents, shot: shotTop };
    C.add('top.base', 'top preset: base fully in frame (tall far pole/wire tips may exceed top edge)', topView.extents.base.full === true, 'base x ' + topView.extents.base.x0 + '..' + topView.extents.base.x1 + ', y ' + topView.extents.base.y0 + '..' + topView.extents.base.y1 + '; tall geometry y0=' + topView.extents.tall.y0 + ' (top crop ' + topView.extents.tall.cropTop + ' px); shot=' + shotTop);

    // ================= 9. POLAR LIMITS + LOW-ANGLE MIN-DISTANCE ================= 
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(false); a.setView('front'); });
    await page.waitForTimeout(800);
    await page.mouse.move(800, 500);
    for (let i = 0; i < 18; i++) { await page.mouse.wheel(0, -500); await page.waitForTimeout(50); }
    await page.waitForTimeout(1400);
    const lowPre = await page.evaluate(() => window.__qa.state());
    await page.evaluate(() => { window.__resetEv(); });
    await page.mouse.move(800, 760); await page.mouse.down();
    for (let i = 1; i <= 20; i++) { await page.mouse.move(800, 760 - i * 26); await page.waitForTimeout(14); }
    await page.waitForTimeout(80); await page.mouse.up();
    await page.waitForTimeout(1800);
    const low = await page.evaluate(() => ({ state: window.__qa.state(), extents: window.__qa.extents(), store: window.__qa.storeCheck() }));
    const shotLow = await shot('camera-low-angle-min-dist.png');
    const lowY = low.state.pos[1];
    const underside = lowY <= -1.58 || low.store.insidePlinthVolume === true;
    sec.lowAngle = { before: lowPre, state: low.state, extents: low.extents, store: low.store, cameraY: lowY, baseBottomY: -1.67, plinthBottomY: -1.58, undersideVisible: underside, shot: shotLow };
    C.add('polar.max', 'Dragging up reaches maxPolarAngle 1.4765 (PI*0.47) and clamps there', Math.abs(low.state.polar - maxPolar) < 0.001 && Math.abs(low.state.dist - 8) < 0.001, 'polar=' + low.state.polar + ' (max ' + maxPolar.toFixed(5) + '), dist=' + low.state.dist + ', pos=' + JSON.stringify(low.state.pos));
    C.add('polar.underside', 'At max polar + min distance camera y is above ground/base bottom; underside never visible', underside === false && lowY > 0.181 && lowY > -1.58, 'camera y=' + lowY + ' (above ground top 0.181, plinth bottom -1.58, feet -1.67); camera=' + JSON.stringify(low.state.pos) + '; insidePlinth=' + low.store.insidePlinthVolume + '; shot=' + shotLow);
    await page.mouse.move(800, 220); await page.mouse.down();
    for (let i = 1; i <= 24; i++) { await page.mouse.move(800, 220 + i * 26); await page.waitForTimeout(14); }
    await page.waitForTimeout(80); await page.mouse.up();
    await page.waitForTimeout(1800);
    const minP = await page.evaluate(() => ({ state: window.__qa.state(), extents: window.__qa.extents() }));
    const shotMinP = await shot('camera-min-polar-min-dist.png');
    sec.minPolar = { state: minP.state, extents: minP.extents, shot: shotMinP };
    C.add('polar.min', 'Dragging down reaches minPolarAngle 0.22 and clamps there', Math.abs(minP.state.polar - 0.22) < 0.001 && Math.abs(minP.state.dist - 8) < 0.001, 'polar=' + minP.state.polar + ' (min 0.22), dist=' + minP.state.dist + ', pos=' + JSON.stringify(minP.state.pos) + '; shot=' + shotMinP);

    // ================= 10. RESIZE: 1600x1000 -> 1280x800 -> 1000x700 -> 900x600 (+ portrait) ================= 
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(false); a.setView('front'); a.pause(); });
    await page.waitForTimeout(1000);
    const resizeList = [];
    const viewports = [[1600, 1000, 'camera-resize-1600x1000.png'], [1280, 800, 'camera-resize-1280x800.png'], [1000, 700, 'camera-resize-1000x700.png'], [900, 600, 'camera-resize-900x600.png'], [820, 1180, 'camera-resize-820x1180.png'], [390, 844, 'camera-resize-390x844.png']];
    let prevVP = [1600, 1000];
    for (const [w, h, name] of viewports) {
      if (w !== prevVP[0] || h !== prevVP[1]) { await page.setViewportSize({ width: w, height: h }); prevVP = [w, h]; }
      await page.waitForTimeout(1000);
      const rs = await page.evaluate(() => ({ state: window.__qa.state(), sizes: window.__qa.sizes(), proj: window.__qa.proj(), extents: window.__qa.extents() }));
      const shotName = await shot(name);
      resizeList.push({ viewport: [w, h], ...rs, shot: shotName });
    }
    sec.resize = resizeList;
    // expected sequential distances (same rule as main.js onResize): need = clamp(63/aspect, 8, 52); grow only
    let expDist = +specDist.toFixed(3);
    let resizeSizesOk = true, resizeProjOk = true, resizeTargetOk = true, resizeAnglesOk = true, resizeDistOk = true;
    const deskCrops = [], sizeNotes = [];
    const baseAz = resizeList[0].state.az, basePolar = resizeList[0].state.polar;
    for (const r of resizeList) {
      const [w, h] = r.viewport; const aspect = w / h; const need = Math.min(52, Math.max(8, 63 / aspect)); if (expDist < need) expDist = +need.toFixed(3);
      r.expected = { aspect: +aspect.toFixed(4), need: +need.toFixed(3), dist: expDist, reflRT: [Math.max(360, Math.min(1440, Math.round(720 * aspect))), 720] };
      const s = r.sizes; const p = r.proj; const st = r.state;
      const e = r.extents;
      const bw = s.buffer[0], bh = s.buffer[1];
      const bloomBrightExpected = [Math.round(bw / 2), Math.round(bh / 2)];
      r.expected.bloomBright = bloomBrightExpected;
      const sizeOk = s.inner[0] === w && s.inner[1] === h && s.canvasCss[0] === w && s.canvasCss[1] === h && bw === Math.floor(w * s.dpr) && bh === Math.floor(h * s.dpr) && s.rendererSize[0] === w && s.rendererSize[1] === h && s.composer.pixelRatio === 1 && s.composer.rt1[0] === bw && s.composer.rt1[1] === bh && s.composer.width === bw && s.composer.height === bh && s.bloom.bright[0] === bloomBrightExpected[0] && s.bloom.bright[1] === bloomBrightExpected[1] && s.bloom.h0[0] === bloomBrightExpected[0] && s.bloom.h0[1] === bloomBrightExpected[1] && s.bloom.invSize0[0] === +(1 / bloomBrightExpected[0]).toFixed(6) && s.bloom.invSize0[1] === +(1 / bloomBrightExpected[1]).toFixed(6) && s.reflection.rt[0] === r.expected.reflRT[0] && s.reflection.rt[1] === 720;
      const projOk = Math.abs(p.aspect - aspect) < 1e-4 && p.anisoErr < 1e-5 && p.fovErr < 1e-5 && Math.abs(p.fov - 33) < 1e-9 && s.mirrorAspect === p.aspect;
      const targetOk = diff3(st.target, SPEC.target) < 1e-6;
      const anglesOk = Math.abs(st.az - baseAz) < 0.001 && Math.abs(st.polar - basePolar) < 0.001;
      const distOk = Math.abs(st.dist - expDist) < 0.03;
      if (!sizeOk) resizeSizesOk = false; if (!projOk) resizeProjOk = false; if (!targetOk) resizeTargetOk = false; if (!anglesOk) resizeAnglesOk = false; if (!distOk) resizeDistOk = false;
      r.checks = { sizeOk, projOk, targetOk, anglesOk, distOk };
      sizeNotes.push(w + 'x' + h + ' dist=' + st.dist + ' aspect=' + p.aspect + ' buffer=' + s.buffer.join('x') + ' → composerRT=' + s.composer.rt1.join('x') + ' (pixelRatio=' + s.composer.pixelRatio + ', ' + s.composer.width + 'x' + s.composer.height + ') bloomTargets=' + s.bloom.bright.join('x') + '/' + s.bloom.h0.join('x') + ' invSize0=' + s.bloom.invSize0.join(',') + ' [bloomRes prop=' + s.bloom.res.join('x') + '] reflRT=' + s.reflection.rt.join('x'));
      if (w / h >= 1.4) deskCrops.push({ vp: w + 'x' + h, cropBottom: e.base.cropBottom, nearRimY: e.nearRim.y, base: e.base });
    }
    const deskList = resizeList.filter((r) => r.viewport[0] / r.viewport[1] >= 1.4);
    const deskFitOk = deskList.every((r) => r.extents.base.cropLeft === 0 && r.extents.base.cropRight === 0 && r.extents.base.cropTop === 0 && r.extents.nearRim.inFrame && r.extents.base.cropBottom <= 85);
    const deskCropTxt = deskList.map((r) => r.viewport.join('x') + ': near rim y=' + r.extents.nearRim.y + '/' + r.viewport[1] + ', plinth corner crop=' + r.extents.base.cropBottom + 'px, base x ' + r.extents.base.x0 + '..' + r.extents.base.x1).join(' | ');
    const portraitList = resizeList.filter((r) => r.viewport[0] / r.viewport[1] < 1.4);
    const portraitTxt = portraitList.map((r) => r.viewport.join('x') + ': dist=' + r.state.dist + ', base x ' + r.extents.base.x0 + '..' + r.extents.base.x1 + ' (crop L' + r.extents.base.cropLeft + ' R' + r.extents.base.cropRight + '), y ' + r.extents.base.y0 + '..' + r.extents.base.y1 + ' (crop T' + r.extents.base.cropTop + ' B' + r.extents.base.cropBottom + ')').join(' | ');
    C.add('resize.target', 'All resizes keep target (-1,0.25,-0.4) and view angles (az 0.6046 / polar 1.1269) unchanged', resizeTargetOk && resizeAnglesOk, 'target/angle tolerance checks: target=' + resizeTargetOk + ', angles=' + resizeAnglesOk + '; baseline az=' + baseAz + ' polar=' + basePolar);
    C.add('resize.sizes', 'All resizes update camera.aspect/projection, renderer buffer, composer RT, bloom targets/invSize (post chain in integer device pixels; composer pixelRatio=1), reflection RT and mirror camera', resizeSizesOk && resizeProjOk, sizeNotes.join(' | '));
    C.add('resize.dist', 'Responsive auto-zoom-out: 1600/1280 stay 42.264; 1000x700 -> 44.1; 900x600 stays 44.1; portrait -> 52', resizeDistOk && Math.abs(resizeList[0].state.dist - 42.264) < 0.01 && Math.abs(resizeList[2].state.dist - 44.1) < 0.03 && Math.abs(resizeList[3].state.dist - 44.1) < 0.03 && Math.abs(resizeList[4].state.dist - 52) < 0.01 && Math.abs(resizeList[5].state.dist - 52) < 0.01, resizeList.map((r) => r.viewport.join('x') + '=' + r.state.dist + ' (expected ' + r.expected.dist + ')').join(', '));
    C.add('resize.desktopFit', 'Desktop aspects: base horizontally in frame, top + near rim in frame; plinth near-corner crop is no worse than the mandated initial 79px', deskFitOk, deskCropTxt);
    C.add('resize.portrait', 'Portrait resized to 820x1180 / 390x844: dist clamps to 52, target/angles preserved, base vertically in frame; not full-width (known/intended, documented, not P1)', portraitList.every((r) => Math.abs(r.state.dist - 52) < 0.01 && r.extents.base.cropTop === 0 && r.extents.base.cropBottom === 0), portraitTxt);
    sec.resizeChecks = { deskCrops, portraitTxt };

    // ================= 11. Fresh portrait/mobile load (no resize event) ================= 
    // covered in the touch context (390x844 fresh load before any resize).

    // END_PART_B
  } finally {
    await ctx.close().catch(() => {});
  }
  sec.checks = [...new Set([...C.list])];
  return sec;
}
async function runTouch(browser, out) {
  const sec = out.touch = { viewport: [390, 844], dpr: 2, hasTouch: true };
  const C = makeChecks();
  const { ctx, page } = await newPage(browser, { width: 390, height: 844, dpr: 2, hasTouch: true });
  const cdp = await ctx.newCDPSession(page);
  const shot = async (name) => { await page.screenshot({ path: path.join(qaDir, name), timeout: 120000 }); return 'qa/' + name; };
  const touch = async (type, points) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: (points || []).map((p) => ({ x: p[0], y: p[1], id: p[2] === undefined ? 1 : p[2], radiusX: 2, radiusY: 2, force: 1 })) }); };
  sec.notes = [];
  try {
    // ---------- A. fresh 390x844 load (no resize event): mandated initial camera is NOT auto-fitted ----------
    const fresh = await page.evaluate(() => ({ state: window.__qa.state(), sizes: window.__qa.sizes(), proj: window.__qa.proj(), extents: window.__qa.extents(), readyAt: window.__qaReadyAt, info: window.__app.info() }));
    await page.waitForTimeout(1650); // let the 1.4 s fade-in finish; at-ready state above is the evidence, the shot is visual documentation
    const freshShot = await page.evaluate(() => ({ state: window.__qa.state(), extents: window.__qa.extents() }));
    const shotFresh = await shot('camera-portrait-390x844-fresh.png');
    sec.freshLoad = { state: fresh.state, sizes: fresh.sizes, proj: fresh.proj, extents: fresh.extents, readyAt: fresh.readyAt, shot: shotFresh, shotState: freshShot.state, shotExtents: freshShot.extents };
    sec.notes.push('Fresh portrait/mobile load (390x844, no resize event): dist stays at the mandated initial camera 42.264 (initial position spec), so the base is tightly cropped: x ' + fresh.extents.base.x0 + '..' + fresh.extents.base.x1 + ' (crop L' + fresh.extents.base.cropLeft + ' R' + fresh.extents.base.cropRight + '), y ' + fresh.extents.base.y0 + '..' + fresh.extents.base.y1 + ' (crop B' + fresh.extents.base.cropBottom + '), near rim y=' + fresh.extents.nearRim.y + '/' + 844 + '. Fit-on-resize only; reaching dist 52 requires a resize event (documented, not flagged P1 per lead).');
    const fb = fresh.sizes.buffer, fbloomBright = [Math.round(fb[0] / 2), Math.round(fb[1] / 2)];
    C.add('mobile.canvas', '390x844 @DPR2: canvas fills window, DPR capped 1.75 (buffer 682x1477); post chain runs in integer device pixels (composer RT = bloom resolution = canvas buffer; bloom targets = round(buffer/2)); aspect updated, projection undistorted', fresh.sizes.inner.join('x') === '390x844' && fresh.sizes.canvasCss.join('x') === '390x844' && fresh.sizes.dpr === 1.75 && fresh.sizes.buffer.join('x') === '682x1477' && fresh.sizes.composer.pixelRatio === 1 && fresh.sizes.composer.rt1.join('x') === '682x1477' && fresh.sizes.composer.width === 682 && fresh.sizes.composer.height === 1477 && fresh.sizes.bloom.res.join('x') === '682x1477' && fresh.sizes.bloom.bright.join('x') === fbloomBright.join('x') && fresh.sizes.bloom.h0.join('x') === fbloomBright.join('x') && fresh.sizes.bloom.invSize0[0] === +(1 / fbloomBright[0]).toFixed(6) && fresh.sizes.bloom.invSize0[1] === +(1 / fbloomBright[1]).toFixed(6) && Math.abs(fresh.proj.aspect - 390 / 844) < 1e-4 && fresh.proj.anisoErr < 1e-5 && fresh.proj.fovErr < 1e-5, 'canvasCss=' + fresh.sizes.canvasCss.join('x') + ' buffer=' + fresh.sizes.buffer.join('x') + ' dpr=' + fresh.sizes.dpr + ' -> composerRT=' + fresh.sizes.composer.rt1.join('x') + ' (pixelRatio=' + fresh.sizes.composer.pixelRatio + ', ' + fresh.sizes.composer.width + 'x' + fresh.sizes.composer.height + ') bloomRes=' + fresh.sizes.bloom.res.join('x') + ' bloomTargets=' + fresh.sizes.bloom.bright.join('x') + '/' + fresh.sizes.bloom.h0.join('x') + ' invSize0=' + fresh.sizes.bloom.invSize0.join(',') + ' reflRT=' + fresh.sizes.reflection.rt.join('x') + ' aspect=' + fresh.proj.aspect + ' anisoErr=' + fresh.proj.anisoErr);
    C.add('mobile.initialCamera', 'Fresh load starts at the mandated initial camera (dist 42.264, target [-1,0.25,-0.4], autoRotate on); no fit-on-load', Math.abs(fresh.readyAt.time - 0) >= 0 && Math.abs(fresh.state.dist - 42.264) < 0.01 && fresh.state.target.join(',') === '-1,0.25,-0.4' && fresh.readyAt.autoRotate === true, 'dist=' + fresh.state.dist + ' target=' + JSON.stringify(fresh.state.target) + ' autoRotate=' + fresh.readyAt.autoRotate + ' readyTime=' + fresh.readyAt.time + '; base x ' + fresh.extents.base.x0 + '..' + fresh.extents.base.x1 + ' (crop L' + fresh.extents.base.cropLeft + ' R' + fresh.extents.base.cropRight + '), bottom crop=' + fresh.extents.base.cropBottom + 'px');

    // ---------- deterministic setup for gesture tests ----------
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(false); a.setView('front'); });
    await page.waitForTimeout(1100);
    const baseState = await page.evaluate(() => ({ state: window.__qa.state(), extents: window.__qa.extents() }));
    const baseAz = baseState.state.az, basePolar = baseState.state.polar;
    await page.evaluate(() => { window.__resetEv(); window.__startMon(); });

    // ---------- B. two-finger pan must be disabled (camera + target unchanged) ----------
    const panBefore = await page.evaluate(() => window.__qa.state());
    await touch('touchStart', [[140, 430, 1], [250, 430, 2]]);
    await page.waitForTimeout(90);
    const panDown = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount }));
    for (let i = 1; i <= 10; i++) { await touch('touchMove', [[140 + i * 7, 430 + i * 4, 1], [250 + i * 7, 430 + i * 4, 2]]); await page.waitForTimeout(20); }
    await page.waitForTimeout(90);
    await touch('touchEnd', []);
    await page.waitForTimeout(900);
    const panAfter = await page.evaluate(() => window.__qa.state());
    const panDiffs = { pos: +diff3(panBefore.pos, panAfter.pos).toFixed(4), target: +diff3(panBefore.target, panAfter.target).toFixed(6), az: +Math.abs(panBefore.az - panAfter.az).toFixed(5), polar: +Math.abs(panBefore.polar - panAfter.polar).toFixed(5), dist: +Math.abs(panBefore.dist - panAfter.dist).toFixed(4) };
    sec.twoFingerPan = { before: panBefore, duringDown: panDown, after: panAfter, diffs: panDiffs };
    C.add('touch.twopan', 'Two-finger parallel drag (pan gesture) does not pan or move camera/target', panDown.drag === true && panDown.ptr === 2 && panDiffs.target < 1e-6 && panDiffs.pos < 0.002 && panDiffs.az < 0.0002 && panDiffs.polar < 0.0002 && panDiffs.dist < 0.002, 'during: isDragging=' + panDown.drag + ' ptr=' + panDown.ptr + '; diffs pos=' + panDiffs.pos + ' target=' + panDiffs.target + ' az=' + panDiffs.az + ' polar=' + panDiffs.polar + ' dist=' + panDiffs.dist);

    // ---------- C. single-finger drag rotates + stops autoRotate + page does not scroll ----------
    await page.evaluate(() => { const a = window.__app; a.setAutoRotate(true); a.setView('front'); });
    await page.waitForTimeout(800);
    const dragBefore = await page.evaluate(() => ({ state: window.__qa.state(), scrollY: window.scrollY }));
    await page.evaluate(() => { window.scrollTo(0, 200); });
    const scrollAttempt = await page.evaluate(() => window.scrollY);
    await touch('touchStart', [[110, 400, 1]]);
    await page.waitForTimeout(90);
    const dragDown = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount }));
    for (let i = 1; i <= 12; i++) { await touch('touchMove', [[110 + i * 13, 400 + i * 6, 1]]); await page.waitForTimeout(20); }
    const dragMid = await page.evaluate(() => ({ state: window.__qa.state(), scrollY: window.scrollY }));
    await page.waitForTimeout(90);
    await touch('touchEnd', []);
    await page.waitForTimeout(150);
    const dragAfterUp = await page.evaluate(() => ({ state: window.__qa.state(), scrollY: window.scrollY, auto: window.__app.autoRotating }));
    await page.waitForTimeout(900);
    const dragAfter = await page.evaluate(() => ({ state: window.__qa.state(), scrollY: window.scrollY, auto: window.__app.autoRotating }));
    const shotDrag = await shot('camera-touch-drag.png');
    const dragAz = +(dragMid.state.az - dragBefore.state.az).toFixed(4);
    const dragPolar = +(dragMid.state.polar - dragBefore.state.polar).toFixed(4);
    sec.singleFinger = { before: dragBefore, duringDown: dragDown, mid: dragMid, afterUp: dragAfterUp, after: dragAfter, scrollAttempt, azDelta: dragAz, polarDelta: dragPolar, shot: shotDrag };
    C.add('touch.onefinger.auto', 'touchstart stops autoRotate immediately: auto=false, isDragging=true, 1 pointer', dragBefore.state.autoRotate === true && dragDown.auto === false && dragDown.drag === true && dragDown.ptr === 1, 'pre auto=' + dragBefore.state.autoRotate + '; after touchstart: auto=' + dragDown.auto + ' drag=' + dragDown.drag + ' ptr=' + dragDown.ptr);
    C.add('touch.onefinger.rotate', 'Single-finger drag rotates (az and polar change; dist and target unchanged)', Math.abs(dragAz) > 0.1 && Math.abs(dragPolar) > 0.05 && Math.abs(dragMid.state.dist - dragBefore.state.dist) < 0.01 && diff3(dragAfter.state.target, SPEC.target) < 1e-6, 'az ' + dragBefore.state.az + ' -> ' + dragMid.state.az + ' (' + deg(dragAz) + ' deg), polar ' + dragBefore.state.polar + ' -> ' + dragMid.state.polar + ' (' + deg(dragPolar) + ' deg), dist ' + dragBefore.state.dist + ' -> ' + dragMid.state.dist + ', target=' + JSON.stringify(dragAfter.state.target) + '; shot=' + shotDrag);
    C.add('touch.scroll', 'Page does not scroll during touch gestures; touchmove is preventDefault-ed', scrollAttempt === 0 && dragMid.scrollY === 0 && dragAfter.scrollY === 0 && dragAfterUp.scrollY === 0, 'scrollTo(0,200) -> scrollY=' + scrollAttempt + '; during drag=' + dragMid.scrollY + '; after=' + dragAfter.scrollY + '; afterUp=' + dragAfterUp.scrollY);
    C.add('touch.onefinger.timer', 'After touch release autoRotate stays off (idle timer restarted)', dragAfterUp.auto === false && dragAfter.auto === false, 'auto after release: ' + dragAfterUp.auto + '; 0.9 s later: ' + dragAfter.auto);

    // ---------- D. pinch zoom: spread = zoom in (clamp 8), pinch = zoom out (clamp 52); target/angles fixed ----------
    async function pinch(startPts, endPts, steps, label) {
      await touch('touchStart', startPts);
      await page.waitForTimeout(70);
      const down = await page.evaluate(() => ({ auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount, state: window.__qa.state() }));
      for (let i = 1; i <= steps; i++) { const pts = startPts.map((p, k) => [p[0] + (endPts[k][0] - p[0]) * i / steps, p[1] + (endPts[k][1] - p[1]) * i / steps, p[2]]); await touch('touchMove', pts); await page.waitForTimeout(22); }
      await page.waitForTimeout(70);
      await touch('touchEnd', []);
      await page.waitForTimeout(1000);
      const after = await page.evaluate(() => ({ state: window.__qa.state(), auto: window.__app.autoRotating, drag: window.__app.isDragging, ptr: window.__app.activePointerCount }));
      return { label, down, after };
    }
    const pinchAz0 = (await page.evaluate(() => window.__qa.state())).az;
    const pinchPolar0 = (await page.evaluate(() => window.__qa.state())).polar;
    const pinches = [];
    pinches.push(await pinch([[140, 420, 1], [250, 420, 2]], [[50, 420, 1], [340, 420, 2]], 8, 'spread-1 (zoom in)'));
    pinches.push(await pinch([[150, 420, 1], [240, 420, 2]], [[30, 420, 1], [360, 420, 2]], 8, 'spread-2 (zoom in)'));
    if (pinches[pinches.length - 1].after.state.dist > 8.05) pinches.push(await pinch([[160, 420, 1], [230, 420, 2]], [[20, 420, 1], [370, 420, 2]], 8, 'spread-3 (clamp min)'));
    const shotMin = await shot('camera-touch-pinch-min.png');
    const minDist = pinches[pinches.length - 1].after.state.dist;
    pinches.push(await pinch([[30, 420, 1], [360, 420, 2]], [[150, 420, 1], [240, 420, 2]], 8, 'pinch-1 (zoom out)'));
    pinches.push(await pinch([[30, 420, 1], [360, 420, 2]], [[150, 420, 1], [240, 420, 2]], 8, 'pinch-2 (zoom out)'));
    if (pinches[pinches.length - 1].after.state.dist < 51.9) pinches.push(await pinch([[30, 420, 1], [360, 420, 2]], [[150, 420, 1], [240, 420, 2]], 8, 'pinch-3 (clamp max)'));
    const shotMax = await shot('camera-touch-pinch-max.png');
    const maxDist = pinches[pinches.length - 1].after.state.dist;
    const pinchAz1 = pinches[pinches.length - 1].after.state.az, pinchPolar1 = pinches[pinches.length - 1].after.state.polar;
    const monT = await page.evaluate(() => window.__stopMon());
    const ts = monT.samples;
    const targetMaxErrT = Math.max(...ts.map((s) => diff3(s.target, SPEC.target)));
    const scrollMaxT = Math.max(...ts.map((s) => s.scrollY));
    const autoWhileInteracting = ts.filter((s) => s.drag || s.ptr > 0).filter((s) => s.auto).length;
    const touchDownEv = monT.ev.filter((e) => e.type === 'pointerdown' && e.pointerType === 'touch');
    const touchMoveBubble = monT.evBubble.filter((e) => e.type === 'touchmove');
    const touchMovePrevented = touchMoveBubble.length > 0 && touchMoveBubble.every((e) => e.defaultPrevented === true);
    const pinchDists = pinches.map((p) => ({ label: p.label, before: +p.down.state.dist, after: +p.after.state.dist, ptrs: p.down.ptr, drag: p.down.drag, auto: p.down.auto }));
    sec.pinch = { startAz: pinchAz0, startPolar: pinchPolar0, steps: pinchDists, minDist, maxDist, endAz: pinchAz1, endPolar: pinchPolar1, shots: { min: shotMin, max: shotMax } };
    sec.monitor = { samples: ts.length, targetMaxErr: targetMaxErrT, scrollMax: scrollMaxT, autoWhileInteracting, touchPointerDowns: touchDownEv.length, touchMoveEvents: touchMoveBubble.length, touchMovePrevented, touchPointers: [...new Set(touchDownEv.map((e) => e.pointerId))] };
    C.add('touch.pinch.in', 'Two-finger spread zooms in and clamps at minDistance 8', pinches[0].after.state.dist < 30 && minDist >= 7.99 && minDist <= 8.01 && pinches.every((p) => p.down.ptr === 2 && p.down.drag === true), 'dist ' + [42.264, ...pinches.map((p) => p.after.state.dist)].join(' -> ') + '; min=' + minDist + '; shot=' + shotMin);
    C.add('touch.pinch.out', 'Two-finger pinch zooms out and clamps at maxDistance 52', maxDist >= 51.99 && maxDist <= 52.01, 'dist after pinch-out steps: ' + pinches.filter((p) => p.label.startsWith('pinch')).map((p) => p.after.state.dist).join(' -> ') + '; max=' + maxDist + '; shot=' + shotMax);
    C.add('touch.pinch.angles', 'Pinch does not rotate/pan: angles + target unchanged across all pinch steps', Math.abs(pinchAz1 - pinchAz0) < 0.001 && Math.abs(pinchPolar1 - pinchPolar0) < 0.001 && targetMaxErrT < 1e-6, 'az ' + pinchAz0 + ' -> ' + pinchAz1 + ', polar ' + pinchPolar0 + ' -> ' + pinchPolar1 + '; target max err over ' + ts.length + ' monitor samples=' + targetMaxErrT);
    C.add('touch.pan.target', 'Target stays [-1,0.25,-0.4] through pan/drag/pinch; autoRotate never on while touching', targetMaxErrT < 1e-6 && autoWhileInteracting === 0, 'target max err=' + targetMaxErrT + '; auto-true samples while pointers active=' + autoWhileInteracting + '; scrollY max=' + scrollMaxT);
    C.add('touch.prevent', 'touchmove events are preventDefault-ed (page scroll prevented); scrollY stays 0 throughout', touchMovePrevented && scrollMaxT === 0 && touchMoveBubble.length > 0, 'touchmove events=' + touchMoveBubble.length + ', all prevented=' + touchMovePrevented + '; scrollY max=' + scrollMaxT + '; touch pointerdowns=' + touchDownEv.length);
    sec.notes.push('Touch single-finger drag, two-finger pan-translate and pinch were driven with real CDP Input.dispatchTouchEvent on 390x844 @DPR2 (hasTouch), i.e. real pointerType=touch events into OrbitControls.');

  } finally {
    await ctx.close().catch(() => {});
  }
  sec.checks = C.list;
  return sec;
}

// ============================== MAIN ==============================
const out = (onlyArg !== 'all' && existsSync(dataPath)) ? (() => { try { return JSON.parse(readFileSync(dataPath, 'utf8')); } catch (e) { return {}; } })() : {};
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'] });
const browserVersion = browser.version();
try {
  if (only.has('desktop')) out.desktop = await runDesktop(browser, out);
  if (only.has('touch')) out.touch = await runTouch(browser, out);
} finally {
  await browser.close().catch(() => {});
}
const shaAfter = createHash('sha256').update(readFileSync(htmlPath)).digest('hex');
out.meta = {
  title: 'Camera & controls update — independent acceptance test (qa2)',
  date: new Date().toISOString(),
  index: 'index.html', bytes: htmlBuf.length, sha256, indexShaAfter: shaAfter, indexUnchanged: shaAfter === sha256,
  browser: 'Edge ' + browserVersion + ' headless (real GPU flags, one browser at a time)',
  viewports: { desktop: '1600x1000 DPR1', touch: '390x844 DPR2 hasTouch' },
  scope: 'read-only on src/ and index.html; writes qa/camera-*.png, qa/camera-data.json, qa/camera-verify.txt only',
  run: 'node tools/qa-review-camera.mjs --only=' + onlyArg,
};
out.errors = errors;
const allChecks = [];
for (const k of ['desktop', 'touch']) { if (out[k] && out[k].checks) for (const c of out[k].checks) allChecks.push({ section: k, ...c }); }
const fails = allChecks.filter((c) => !c.ok);
out.summary = { total: allChecks.length, passed: allChecks.length - fails.length, failed: fails.length, fails, verdict: fails.length === 0 ? 'PASS' : 'FAIL' };
out.observations = [];
if (out.touch && out.touch.notes) out.observations.push(...out.touch.notes);
writeFileSync(dataPath, JSON.stringify(out, null, 1));

const L = [];
L.push('Camera & controls acceptance — independent QA evidence (qa2)');
L.push('Generated: ' + out.meta.date + '  (Asia/Shanghai)');
L.push('Target: frozen root index.html  sha256 ' + sha256 + '  (' + htmlBuf.length + ' bytes); unchanged during run: ' + out.meta.indexUnchanged);
L.push('Browser: Edge ' + browserVersion + ' headless, real GPU; one browser at a time; test script tools/qa-review-camera.mjs');
L.push('Viewports: desktop 1600x1000 DPR1; touch 390x844 DPR2 hasTouch (CDP Input.dispatchTouchEvent)');
L.push('Verdict: ' + out.summary.verdict + ' — ' + out.summary.passed + '/' + out.summary.total + ' checks passed, ' + out.summary.failed + ' failed');
L.push('Errors: console=' + errors.consoleErrors.length + ' pageerror=' + errors.pageErrors.length + ' failedRequests=' + errors.failedRequests.length + ' externalRequests=' + errors.externalRequests.length + ' consoleWarnings=' + errors.consoleWarnings.length);
L.push('Requests: ' + JSON.stringify(errors.requests));
if (errors.consoleErrors.length) L.push('Console errors: ' + JSON.stringify(errors.consoleErrors));
if (errors.pageErrors.length) L.push('Page errors: ' + JSON.stringify(errors.pageErrors));
if (errors.failedRequests.length) L.push('Failed requests: ' + JSON.stringify(errors.failedRequests));
if (out.desktop && out.desktop.ready) {
  const r = out.desktop.ready;
  L.push('');
  L.push('Desktop numbers: GPU=' + JSON.stringify(r.gpu) + '; calls=' + r.info.calls + ' tris=' + r.info.tris + ' programs=' + r.info.programs + ' geos=' + r.info.geometries + ' tex=' + r.info.textures + '; FPS=' + r.fps.fps + ' (' + r.fps.frames + ' frames/' + r.fps.ms + ' ms); measured autoRotate rate=' + r.fps.autoRateDeg + ' deg/s (expected ' + r.fps.autoRateExpectedDeg + ')');
  L.push('Ready camera: pos=' + JSON.stringify(r.readyAt.pos.map((v) => +v.toFixed(3))) + ' target=' + JSON.stringify(r.readyAt.target) + ' az=' + deg(Math.atan2(r.readyAt.pos[0] - r.readyAt.target[0], r.readyAt.pos[2] - r.readyAt.target[2])) + ' deg (spec ' + r.spec.azDeg + '), drift=' + r.readyDrift.driftDeg + ' deg, dist=' + r.readyDrift.readyDist + ' (spec ' + r.readyDrift.specDist + '), polar=' + r.readyDrift.readyPolar + ' (spec ' + r.readyDrift.specPolar + ')');
  if (out.desktop.hero) L.push('Hero: time=' + out.desktop.hero.time + ' s; base x ' + out.desktop.hero.extents.base.x0 + '..' + out.desktop.hero.extents.base.x1 + ', y ' + out.desktop.hero.extents.base.y0 + '..' + out.desktop.hero.extents.base.y1 + '; near rim y=' + out.desktop.hero.extents.nearRim.y + '; near plinth bottom y=' + out.desktop.hero.extents.nearPlinthBottom.y + ' (' + out.desktop.hero.extents.nearPlinthBottom.pxPastBottom + ' px past bottom); tall top y=' + out.desktop.hero.extents.tall.y0 + '; shot=' + out.desktop.hero.shot);
  if (out.desktop.drag) L.push('Drag: down->auto=' + out.desktop.drag.downState.auto + ' drag=' + out.desktop.drag.downState.drag + '; az ' + out.desktop.drag.preDrag.az + ' -> mid ' + out.desktop.drag.midState.az + '; inertia ' + out.desktop.drag.inertia.map((x) => x.dt + 'ms=' + x.dAzDeg + 'deg').join(', ') + '; resume at +' + out.desktop.drag.resumeMs + ' ms; 6.9s auto=' + out.desktop.drag.at69.auto + '; 7.8s auto=' + out.desktop.drag.at78.auto);
  if (out.desktop.hold) L.push('Hold: during' + out.desktop.hold.holdSamples.count + ' samples autoOn=' + out.desktop.hold.holdSamples.autoOn + ' notDragging=' + out.desktop.hold.holdSamples.notDragging + ' ptr=' + out.desktop.hold.holdSamples.ptrs.join('/') + '; resume at +' + out.desktop.hold.resumeMs + ' ms; 6.9s auto=' + out.desktop.hold.at69.auto + '; 7.8s auto=' + out.desktop.hold.at78.auto);
  if (out.desktop.wheelReset) L.push('Wheel timer: pre auto=' + out.desktop.wheelReset.preWheel.autoRotate + '; after wheel auto=' + out.desktop.wheelReset.w1State.auto + '; +6.5s auto=' + out.desktop.wheelReset.at65a.auto + '; after 2nd wheel +3s auto=' + out.desktop.wheelReset.at3b.auto + '; resume at +' + out.desktop.wheelReset.wheelResumeMs + ' ms after 2nd wheel; +7.8s auto=' + out.desktop.wheelReset.at78.auto);
  if (out.desktop.wheelClamp) L.push('Wheel clamp: dist=' + out.desktop.wheelClamp.in8.state.dist + ' pos=' + JSON.stringify(out.desktop.wheelClamp.in8.state.pos) + ' insideStore=' + out.desktop.wheelClamp.in8.store.cameraInsideStoreBBox + '; max dist=' + out.desktop.wheelClamp.out52.state.dist + ' pos=' + JSON.stringify(out.desktop.wheelClamp.out52.state.pos) + ' base full=' + out.desktop.wheelClamp.out52.extents.base.full + '; shot=' + out.desktop.wheelClamp.out52.shot);
  if (out.desktop.lowAngle) L.push('Low angle: polar=' + out.desktop.lowAngle.state.polar + ' dist=' + out.desktop.lowAngle.state.dist + ' cameraY=' + out.desktop.lowAngle.cameraY + ' (base feet -1.67, plinth -1.58, ground 0.181); undersideVisible=' + out.desktop.lowAngle.undersideVisible + '; shot=' + out.desktop.lowAngle.shot);
  if (out.desktop.minPolar) L.push('Min polar: polar=' + out.desktop.minPolar.state.polar + ' dist=' + out.desktop.minPolar.state.dist + ' pos=' + JSON.stringify(out.desktop.minPolar.state.pos) + '; shot=' + out.desktop.minPolar.shot);
  if (out.desktop.resize) for (const r of out.desktop.resize) L.push('Resize ' + r.viewport.join('x') + ': dist=' + r.state.dist + ' (need ' + r.expected.need + '), aspect=' + r.proj.aspect + ', m00*aspect=' + r.proj.m00xaspect + ' m11=' + r.proj.m11 + ', buffer=' + r.sizes.buffer.join('x') + ', composerRT=' + r.sizes.composer.rt1.join('x') + ' (pixelRatio=' + r.sizes.composer.pixelRatio + '), bloomRes=' + r.sizes.bloom.res.join('x') + ' bloomTargets=' + r.sizes.bloom.bright.join('x') + ' invSize0=' + r.sizes.bloom.invSize0.join(',') + ', reflRT=' + r.sizes.reflection.rt.join('x') + ', base x ' + r.extents.base.x0 + '..' + r.extents.base.x1 + ' y ' + r.extents.base.y0 + '..' + r.extents.base.y1 + ', nearRimY=' + r.extents.nearRim.y + ', crop L' + r.extents.base.cropLeft + ' R' + r.extents.base.cropRight + ' T' + r.extents.base.cropTop + ' B' + r.extents.base.cropBottom + '; shot=' + r.shot);
  if (out.desktop.top) L.push('Top preset: base x ' + out.desktop.top.extents.base.x0 + '..' + out.desktop.top.extents.base.x1 + ' y ' + out.desktop.top.extents.base.y0 + '..' + out.desktop.top.extents.base.y1 + ' (full=' + out.desktop.top.extents.base.full + '); tall y0=' + out.desktop.top.extents.tall.y0 + ' (top crop ' + out.desktop.top.extents.tall.cropTop + ' px); shot=' + out.desktop.top.shot);
}
if (out.touch) {
  const t = out.touch;
  L.push('');
  L.push('Touch/Mobile: fresh 390x844 dist=' + t.freshLoad.state.dist + ' base x ' + t.freshLoad.extents.base.x0 + '..' + t.freshLoad.extents.base.x1 + ' y ' + t.freshLoad.extents.base.y0 + '..' + t.freshLoad.extents.base.y1 + '; canvas=' + t.freshLoad.sizes.canvasCss.join('x') + ' buffer=' + t.freshLoad.sizes.buffer.join('x') + ' dpr=' + t.freshLoad.sizes.dpr + ' → composerRT=' + t.freshLoad.sizes.composer.rt1.join('x') + ' (pixelRatio=' + t.freshLoad.sizes.composer.pixelRatio + ') bloomRes=' + t.freshLoad.sizes.bloom.res.join('x') + ' bloomTargets=' + t.freshLoad.sizes.bloom.bright.join('x') + '/' + t.freshLoad.sizes.bloom.h0.join('x') + ' invSize0=' + t.freshLoad.sizes.bloom.invSize0.join(',') + ' reflRT=' + t.freshLoad.sizes.reflection.rt.join('x') + '; shot=' + t.freshLoad.shot);
  L.push('Touch two-finger pan: diffs=' + JSON.stringify(t.twoFingerPan.diffs) + '; single-finger az/polar delta=' + t.singleFinger.azDelta + '/' + t.singleFinger.polarDelta + '; scrollY after scrollTo=' + t.singleFinger.scrollAttempt);
  L.push('Touch pinch: ' + t.pinch.steps.map((s) => s.label + ' ' + s.before + '->' + s.after).join('; ') + '; shots=' + JSON.stringify(t.pinch.shots));
  L.push('Touch monitor: ' + JSON.stringify(t.monitor));
}
for (const secName of ['desktop', 'touch']) {
  if (!out[secName] || !out[secName].checks) continue;
  L.push('');
  L.push('== ' + secName + ' checks ==');
  for (const c of out[secName].checks) L.push((c.ok ? '[PASS] ' : '[FAIL] ') + c.id + ' — ' + c.label + ' :: ' + c.detail);
}
if (out.observations.length) { L.push(''); L.push('== observations / documented limitations =='); for (const o of out.observations) L.push('- ' + o); }
L.push('');
L.push('Raw data: qa/camera-data.json');
const verifyPath = path.join(qaDir, 'camera-verify.txt');
writeFileSync(verifyPath, L.join('\n') + '\n');
console.log('VERDICT: ' + out.summary.verdict + ' (' + out.summary.passed + '/' + out.summary.total + ' checks)');
if (fails.length) { console.log('FAILS:'); for (const f of fails) console.log('  [' + f.section + '] ' + f.id + ' — ' + f.label + ' :: ' + f.detail); }
console.log('DATA: ' + dataPath);
console.log('VERIFY: ' + verifyPath);
for (const l of L) console.log(l);

