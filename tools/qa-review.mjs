// Independent QA harness for 雨宿りマート — review suites (core / views / closeups / interactions / motion / mobile).
// Usage: node tools/qa-review.mjs --tag wip --suites core,views,closeups,interactions,motion,mobile [--build] [--prefix review-wip-]
// Writes screenshots to qa/<prefix><name>.png and a JSON summary to qa/review-data-<tag>.json.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const flag = (n) => args.includes('--' + n);
const tag = arg('tag', 'wip');
const outdir = arg('outdir', 'qa');
const prefix = arg('prefix', 'review-' + tag + '-');
const suites = arg('suites', 'core,views,closeups,interactions,motion,mobile').split(',').map((s) => s.trim()).filter(Boolean);
const settle = parseInt(arg('settle', '1400'), 10);
const timeout = parseInt(arg('timeout', '150000'), 10);
const probeSec = parseFloat(arg('probe', '16'));
const W = parseInt(arg('width', '1600'), 10);
const H = parseInt(arg('height', '1000'), 10);
const build = flag('build');
const outDirAbs = path.resolve(root, outdir);
await mkdir(outDirAbs, { recursive: true });
if (build) { const r = spawnSync(process.execPath, [path.join(root, 'tools/build.mjs')], { cwd: root, stdio: 'inherit' }); if (r.status !== 0) process.exit(r.status ?? 1); }
// Snapshot the freshly built standalone page so concurrent teammate rebuilds cannot corrupt this QA run.
const SNAP = path.join(outDirAbs, 'review-build-' + tag + '.html');
if (!(flag('reuse') && existsSync(SNAP))) await copyFile(path.join(root, 'index.html'), SNAP);

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
if (!edge) { console.error('No Edge/Chrome'); process.exit(2); }
const LAUNCH_ARGS = ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'];
const URL = pathToFileURL(SNAP).href;

// ---- named views (must mirror src/main.js VIEWS; regenerated review set) ----
const VIEWS = ['front', 'right', 'left', 'back', 'top', 'corner', 'interior', 'storefront', 'alley', 'lot'];
// ---- custom cameras for closeups / framing checks ----
// raw:true bypasses OrbitControls so the exact QA framing is captured (also shows what target clamps block).
const CLOSEUPS = {
  // base / plinth / road
  plaque: { pos: [3.2, 0.3, 20.5], target: [0, -0.78, 12.13], raw: true },
  basecorner: { pos: [17.5, 2.2, 18.5], target: [9.6, 0.0, 9.6], raw: true },
  topfit: { pos: [0, 40.5, 9.5], target: [0, 0.8, 0.5], raw: true },
  crosswalk: { pos: [-1.5, 5.5, 15.5], target: [2.2, 0.04, 8.6], raw: true },
  wet: { pos: [9.2, 1.7, 8.4], target: [6.6, 0.05, 4.0], raw: true },
  // storefront / signage
  sign: { pos: [2.0, 3.8, 6.2], target: [-1.6, 3.12, 1.0] },
  blade: { pos: [5.5, 4.6, 4.6], target: [3.0, 4.05, 1.1] },
  door: { pos: [1.45, 2.05, 6.3], target: [1.35, 1.45, 0.85] },
  gateway: { pos: [0.8, 2.0, 5.8], target: [-1.2, 1.0, 1.7] },
  // interior (raw cameras inside the clear volume for inspection only)
  'int-wide': { pos: [0.45, 1.85, -0.1], target: [-2.6, 1.3, -4.2], raw: true },
  'int-counter': { pos: [0.15, 1.45, -0.35], target: [2.0, 1.05, -1.5], raw: true },
  'int-coffee': { pos: [0.55, 1.55, -1.95], target: [2.06, 1.2, -2.95], raw: true },
  'int-chiller': { pos: [-4.0, 1.5, -2.4], target: [-6.9, 1.15, -3.3], raw: true },
  'int-coolers': { pos: [-3.1, 1.55, -3.2], target: [-3.1, 1.3, -6.2], raw: true },
  'int-mags': { pos: [-2.6, 1.35, -1.0], target: [-4.6, 0.95, 0.45], raw: true },
  'int-back': { pos: [-5.6, 1.8, -4.6], target: [0.3, 1.2, -1.2], raw: true },
  // street
  signal: { pos: [13.9, 6.1, 2.2], target: [9.7, 5.25, -3.7], raw: true },
  poleA: { pos: [9.5, 5.0, 11.5], target: [5.45, 4.2, 4.95] },
  poleB: { pos: [-13.2, 5.6, 11.2], target: [-10.3, 3.2, 4.8], raw: true },
  // lot
  van: { pos: [-12.8, 2.9, 9.8], target: [-7.5, 1.15, 4.0], raw: true },
  notice: { pos: [-7.2, 2.4, 8.4], target: [-10.45, 1.55, 3.95], raw: true },
  catcorner: { pos: [7.6, 2.4, 5.2], target: [4.3, 0.9, 1.7] },
  // back / roof / alley
  roof: { pos: [4.5, 7.8, 5.0], target: [-1.0, 3.9, -3.5], raw: true },
  backlot: { pos: [-1.0, 2.2, -15.0], target: [-3.4, 0.7, -8.0], raw: true },
  'int-oden': { pos: [0.8, 1.55, 0.2], target: [2.06, 1.08, -0.92], raw: true },
  'int-chiller2': { pos: [-5.95, 1.6, -1.55], target: [-7.0, 1.2, -3.3], raw: true },
  'int-mags2': { pos: [-4.6, 1.35, 3.3], target: [-4.6, 0.98, 0.35], raw: true },
};

const R = { tag, startedAt: new Date().toISOString(), suites, errors: [], warnings: [], pageErrors: [], reqFailed: [], requests: [], external: [], logs: [], shots: [], results: {} };
const errors = [];
async function newPage(browser, w, h, dpr = 1, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: !!opts.touch, isMobile: !!opts.mobile });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180000);
  const errs = [];
  page.on('console', (m) => {
    const t = m.type(); const text = m.text();
    if (t === 'error') { errs.push(text); R.errors.push(text.slice(0, 1200)); }
    else if (t === 'warning') { R.warnings.push(text.slice(0, 500)); }
    else { R.logs.push(text.slice(0, 500)); }
  });
  page.on('pageerror', (e) => { errs.push('PAGEERROR: ' + e.message); R.pageErrors.push(e.message.slice(0, 1200)); R.errors.push('PAGEERROR: ' + e.message.slice(0, 1200)); });
  page.on('requestfailed', (r) => { R.reqFailed.push(r.url() + ' :: ' + (r.failure()?.errorText ?? '')); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) R.external.push(u); R.requests.push(u.startsWith('file:') ? 'file:' + path.basename(u) : u.slice(0, 120)); });
  return { ctx, page, errs };
}
async function load(page, waitMs = 2600) {
  await page.goto(URL, { waitUntil: 'load', timeout });
  await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout });
  await page.waitForTimeout(waitMs);
}
const shotPath = (name) => path.join(outDirAbs, prefix + name + '.png');
async function shot(page, name) { const p = shotPath(name); await page.screenshot({ path: p, type: 'png', timeout: 180000 }); R.shots.push(p); return p; }

const stateFn = () => {
  const a = window.__app, c = a.camera, t = a.controls.target;
  return {
    pos: c.position.toArray().map((v) => +v.toFixed(3)), target: t.toArray().map((v) => +v.toFixed(3)),
    dist: +c.position.distanceTo(t).toFixed(3), az: +a.controls.getAzimuthalAngle().toFixed(3), polar: +a.controls.getPolarAngle().toFixed(3),
    fov: c.fov, aspect: +c.aspect.toFixed(3), minDist: a.controls.minDistance, maxDist: +a.controls.maxDistance.toFixed(2),
    time: +a.time.toFixed(2), paused: !!a.paused, inner: [innerWidth, innerHeight], dpr: window.devicePixelRatio,
    canvas: [a.renderer.domElement.width, a.renderer.domElement.height],
  };
};
// project a set of world points and report screen bbox + margins (px) for framing checks
const frameFn = (extraPts) => {
  const a = window.__app; const w = innerWidth, h = innerHeight;
  const pts = [
    [-12.1, 0.18, -12.1], [12.1, 0.18, -12.1], [-12.1, 0.18, 12.1], [12.1, 0.18, 12.1],
    [-12.1, -1.75, -12.1], [12.1, -1.75, -12.1], [-12.1, -1.75, 12.1], [12.1, -1.75, 12.1],
    [-12.1, 0.18, 0], [12.1, 0.18, 0], [0, 0.18, -12.1], [0, 0.18, 12.1],
    [5.45, 9.0, 4.95], [-10.65, 8.8, 5.38], [4.95, 8.2, -10.35], [11.18, 7.6, 11.12], [3.02, 5.3, 1.1], [0, 5.4, -3], [-7.4, 1.9, 4.0],
  ].concat(extraPts || []);
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; let behind = 0;
  for (const p of pts) {
    const v = new a.THREE.Vector3(p[0], p[1], p[2]);
    const vv = v.clone().applyMatrix4(a.camera.matrixWorldInverse);
    if (vv.z > 0) behind++;
    v.project(a.camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { x0: Math.round(minX), y0: Math.round(minY), x1: Math.round(maxX), y1: Math.round(maxY), margin: { l: Math.round(minX), t: Math.round(minY), r: Math.round(w - maxX), b: Math.round(h - maxY) }, behind };
};

const browser = await chromium.launch({ executablePath: edge, headless: true, args: LAUNCH_ARGS });
let page, ctx, errs;
try {
  // ============================ CORE ============================
  if (suites.includes('core')) {
    const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs;
    const t0 = Date.now();
    await load(page, 2800);
    const core = {};
    core.readyMs = Date.now() - t0;
    core.dom = await page.evaluate(() => {
      const all = [...document.querySelectorAll('body *')];
      const vis = all.filter((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.01 && r.width > 0 && r.height > 0; });
      const fade = document.getElementById('fade');
      return {
        title: document.title, lang: document.documentElement.lang,
        bodyText: (document.body.innerText || '').trim().slice(0, 200),
        elements: all.map((e) => ({ tag: e.tagName, id: e.id, cls: String(e.className || ''), text: (e.textContent || '').trim().slice(0, 60), w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })),
        visibleNonCanvas: vis.filter((e) => e.id !== 'stage').map((e) => ({ tag: e.tagName, id: e.id, cls: String(e.className || ''), opacity: getComputedStyle(e).opacity })),
        fadeOpacity: fade ? getComputedStyle(fade).opacity : null,
        canvasCount: document.querySelectorAll('canvas').length,
        scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight, innerWidth, innerHeight],
        pointerCursor: getComputedStyle(document.getElementById('stage')).cursor,
      };
    });
    core.ready = await page.evaluate(() => ({ ready: window.__app.ready, paused: window.__app.paused, time: +window.__app.time.toFixed(2), hasApp: !!window.__app }));
    core.info = await page.evaluate(() => window.__app.info());
    core.parts = await page.evaluate(() => {
      const a = window.__app; const out = {};
      a.scene.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isPoints && !o.isLight) return; const p = o; let top = p; while (top.parent && top.parent !== a.scene && top.parent !== a.world) top = top.parent; const k = (top.name || top.type || 'root') + ':' + top.uuid.slice(0, 4); if (!out[k]) out[k] = { meshes: 0, sprites: 0, lights: 0, instanced: 0, tris: 0, grp: top.name || top.type }; if (p.isMesh) { out[k].meshes++; if (p.isInstancedMesh) out[k].instanced++; const g = p.geometry; if (g && g.index) out[k].tris += g.index.count / 3; else if (g && g.attributes && g.attributes.position) out[k].tris += g.attributes.position.count / 3; } else if (p.isSprite) out[k].sprites++; else if (p.isLight) out[k].lights++; });
      let total = { meshes: 0, sprites: 0, lights: 0, instanced: 0 };
      for (const v of Object.values(out)) { total.meshes += v.meshes; total.sprites += v.sprites; total.lights += v.lights; total.instanced += v.instanced; v.tris = Math.round(v.tris); }
      return { parts: Object.values(out).sort((x, y) => y.meshes - x.meshes), total };
    });
    core.requests = R.requests.slice();
    core.external = R.external.slice();
    core.reqFailed = R.reqFailed.slice();
    core.errors = R.errors.slice();
    core.warnings = R.warnings.slice(0, 12);
    core.initial = await page.evaluate(stateFn);
    core.framing = await page.evaluate(frameFn, []);
    await shot(page, 'initial');
    R.results.core = core;
    console.log('CORE ready', core.readyMs, 'ms; info', JSON.stringify(core.info), '; errors', core.errors.length, 'external', core.external.length, 'req', JSON.stringify(core.requests));
    console.log('  DOM:', JSON.stringify({ title: core.dom.title, bodyText: core.dom.bodyText, els: core.dom.elements.length, visibleNonCanvas: core.dom.visibleNonCanvas, fadeOpacity: core.dom.fadeOpacity, canvasCount: core.dom.canvasCount, scroll: core.dom.scroll }));
    console.log('  PARTS:', JSON.stringify(core.parts.total), core.parts.parts.map((p) => p.grp + ':' + p.meshes + 'm/' + p.instanced + 'i/' + p.tris + 't').join(' | '));
    console.log('  INITIAL:', JSON.stringify(core.initial), 'FRAMING:', JSON.stringify(core.framing));
  }

  // ============================ VIEWS ============================
  if (suites.includes('views')) {
    if (!page) { const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs; await load(page, 2800); }
    const viewList = (arg('views', VIEWS.join(',')) || '').split(',').map((s) => s.trim()).filter(Boolean);
    const vs = [];
    for (const v of viewList) {
      await page.evaluate((name) => window.__app.setView(name), v);
      await page.waitForTimeout(settle);
      await shot(page, v);
      vs.push({ v, state: await page.evaluate(stateFn), framing: await page.evaluate(frameFn, []), info: await page.evaluate(() => window.__app.info()) });
      console.log('VIEW', v, JSON.stringify(vs[vs.length - 1].info));
    }
    R.results.views = vs;
  }

  // ============================ CLOSEUPS ============================
  if (suites.includes('closeups')) {
    if (!page) { const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs; await load(page, 2800); }
    const names = (arg('closeups', Object.keys(CLOSEUPS).join(',')) || '').split(',').map((s) => s.trim()).filter(Boolean);
    for (const n of names) {
      const spec = CLOSEUPS[n];
      if (!spec) { console.log('CLOSEUP missing spec', n); continue; }
      if (spec.raw) {
        await page.evaluate((s) => { const a = window.__app; if (!window.__origCU) window.__origCU = a.controls.update; a.controls.update = () => {}; a.camera.position.set(s.pos[0], s.pos[1], s.pos[2]); a.controls.target.set(s.target[0], s.target[1], s.target[2]); a.camera.lookAt(s.target[0], s.target[1], s.target[2]); }, spec);
      } else {
        await page.evaluate((s) => { const a = window.__app; if (window.__origCU) { a.controls.update = window.__origCU; delete window.__origCU; } a.setCamera(s.pos, s.target); }, spec);
      }
      await page.waitForTimeout(settle);
      await shot(page, 'close-' + n);
      console.log('CLOSEUP', n, JSON.stringify(await page.evaluate(stateFn)));
    }
  }
  if (ctx) await ctx.close().catch(() => {}); page = undefined; ctx = undefined;

  // ============================ INTERACTIONS ============================
  if (suites.includes('interactions')) {
    const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs;
    await load(page, 2800);
    // QA: disable damping so each synthetic pointer gesture resolves in the event handler (software WebGL runs ~1 fps).
    await page.evaluate(() => { window.__app.controls.enableDamping = false; });
    const I = {};
    I.initial = await page.evaluate(stateFn);
    I.initialFraming = await page.evaluate(frameFn, []);
    await shot(page, 'int-0-initial');
    // (1) drag rotate
    await page.mouse.move(W * 0.5, H * 0.52); await page.mouse.down(); await page.mouse.move(W * 0.5 + 230, H * 0.52 - 40, { steps: 14 }); await page.mouse.up();
    await page.waitForTimeout(900);
    I.drag = await page.evaluate(stateFn); await shot(page, 'int-1-drag');
    // (2) wheel zoom in (at cursor)
    await page.mouse.move(W * 0.5, H * 0.5); await page.mouse.wheel(0, -500); await page.waitForTimeout(900);
    I.wheelIn = await page.evaluate(stateFn); await shot(page, 'int-2-wheelin');
    // (3) wheel out
    await page.mouse.wheel(0, 1100); await page.waitForTimeout(1000);
    I.wheelOut = await page.evaluate(stateFn);
    // (4) right-drag pan
    await page.mouse.move(W * 0.5, H * 0.5); await page.mouse.down({ button: 'right' }); await page.mouse.move(W * 0.5 + 120, H * 0.5 + 70, { steps: 12 }); await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(900);
    I.pan = await page.evaluate(stateFn); await shot(page, 'int-3-pan');
    // (5) zoom-to-cursor: reset, wheel at upper-left; target should move toward that point
    await page.evaluate(() => window.__app.setCamera([24.0, 13.4, 33.9], [0.0, 1.05, 0.8])); await page.waitForTimeout(500);
    const beforeZ = await page.evaluate(stateFn);
    await page.mouse.move(W * 0.3, H * 0.32); await page.mouse.wheel(0, -420); await page.waitForTimeout(900);
    I.zoomToCursor = { before: beforeZ, after: await page.evaluate(stateFn), cursor: [W * 0.3, H * 0.32] }; await shot(page, 'int-4-zoomcursor');
    // (6) target clamp
    await page.evaluate(() => window.__app.setCamera([24.0, 13.4, 33.9], [40.0, 40.0, 40.0])); await page.waitForTimeout(900);
    I.clamp = await page.evaluate(stateFn);
    // (7) over-zoom-in: wheel hard; check how close camera gets and whether it ends up inside the scene
    await page.evaluate(() => window.__app.setCamera([24.0, 13.4, 33.9], [0.0, 1.05, 0.8])); await page.waitForTimeout(400);
    await page.mouse.move(W * 0.5, H * 0.5);
    for (let k = 0; k < 8; k++) { await page.mouse.wheel(0, -900); await page.waitForTimeout(180); }
    await page.waitForTimeout(700);
    I.overZoomIn = await page.evaluate(stateFn); await shot(page, 'int-5-overzoomin');
    // (8) far zoom-out
    for (let k = 0; k < 14; k++) { await page.mouse.wheel(0, 1200); await page.waitForTimeout(140); }
    await page.waitForTimeout(700);
    I.overZoomOut = await page.evaluate(stateFn); await shot(page, 'int-6-overzoomout');
    // (9) resize chain
    I.resizes = [];
    for (const [rw, rh] of [[1280, 800], [1050, 700], [820, 1180], [390, 844]]) {
      await page.setViewportSize({ width: rw, height: rh });
      try { await page.waitForFunction(([w, h]) => { const a = window.__app; const want = Math.round(w * Math.min(window.devicePixelRatio || 1, 1.75)); return Math.abs(a.camera.aspect - w / h) < 0.01 && a.renderer.domElement.width === want; }, [rw, rh], { timeout: 20000 }); } catch (e) { I.resizeTimeout = (I.resizeTimeout || []).concat(rw + 'x' + rh); }
      await page.waitForTimeout(1700);
      const st = await page.evaluate(stateFn); const fr = await page.evaluate(frameFn, []);
      const nm = 'int-resize-' + rw + 'x' + rh; await shot(page, nm);
      I.resizes.push({ size: [rw, rh], state: st, framing: fr });
      console.log('RESIZE', rw + 'x' + rh, JSON.stringify({ dist: st.dist, aspect: st.aspect, canvas: st.canvas, margin: fr.margin }));
    }
    R.results.interactions = I;
    console.log('INTERACT', JSON.stringify({ initial: I.initial.dist, drag: I.drag.dist, dragAz: I.drag.az, wheelIn: I.wheelIn.dist, wheelOut: I.wheelOut.dist, pan: I.pan.target, zoomCursor: I.zoomToCursor.after.target, clamp: I.clamp.target, overZoomIn: I.overZoomIn.dist, overZoomOut: I.overZoomOut.dist }));
    await ctx.close().catch(() => {}); page = undefined; ctx = undefined;
  }

  // ============================ MOTION ============================
  if (suites.includes('motion')) {
    const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs;
    await load(page, 2800);
    const M = {};
    M.t0 = await page.evaluate(() => +window.__app.time.toFixed(2));
    // A) paused freeze: pause, two shots 1.2s apart should be identical
    await page.evaluate(() => window.__app.pause()); await page.waitForTimeout(500);
    await shot(page, 'motion-pause-a'); await page.waitForTimeout(1300); await shot(page, 'motion-pause-b');
    M.pauseTime = await page.evaluate(() => +window.__app.time.toFixed(2));
    // B) resume: two frames 1.6s apart differ (rain/fx alive)
    await page.evaluate(() => window.__app.resume()); await page.waitForTimeout(700);
    await shot(page, 'motion-run-a'); await page.waitForTimeout(1600); await shot(page, 'motion-run-b');
    M.afterResume = await page.evaluate(stateFn);
    // C) anim probe: sample object transforms / material colors / uniforms over probeSec
    await page.evaluate(() => {
      const a = window.__app;
      const tok = (o, idx) => (o.name || (o.type + '#' + idx));
      const snap = () => {
        const m = new Map();
        const walk = (o, p) => {
          let i = 0;
          for (const c of o.children) {
            const path = p + '/' + tok(c, i++);
            if (c.isMesh || c.isSprite || c.isLight || c.isPoints || c.isInstancedMesh) {
              const rec = { p: [c.position.x, c.position.y, c.position.z], r: [c.rotation.x, c.rotation.y, c.rotation.z], s: [c.scale.x, c.scale.y, c.scale.z] };
              const mat = Array.isArray(c.material) ? null : c.material;
              if (mat) {
                if (mat.color) rec.c = mat.color.getHexString();
                if (mat.emissive) { rec.e = mat.emissive.getHexString(); rec.ei = mat.emissiveIntensity ?? 0; }
                if (mat.opacity !== undefined) rec.o = mat.opacity;
                if (mat.uniforms) { rec.u = {}; for (const k in mat.uniforms) { const v = mat.uniforms[k] && mat.uniforms[k].value; if (typeof v === 'number') rec.u[k] = v; } }
              }
              if (c.isLight) rec.li = c.intensity;
              rec.t = c.type; rec.mat = mat ? mat.type : 'multi';
              m.set(path, rec);
            }
            walk(c, path);
          }
        };
        walk(a.scene, 'scene');
        return m;
      };
      window.__anim = { base: snap(), acc: new Map(), steps: 0, t0: a.time };
      window.__animStep = () => {
        const st = window.__anim; const cur = snap(); st.steps++;
        for (const [path, rec] of cur) {
          const b = st.base.get(path); if (!b) continue;
          let d = st.acc.get(path); if (!d) { d = { path, t: rec.t, mat: rec.mat, p: 0, r: 0, s: 0, c: null, e: null, ei: 0, o: 0, u: 0, un: null, li: 0, first: 0, last: 0 }; st.acc.set(path, d); }
          const dp = Math.hypot(rec.p[0] - b.p[0], rec.p[1] - b.p[1], rec.p[2] - b.p[2]);
          const dr = Math.max(Math.abs(rec.r[0] - b.r[0]), Math.abs(rec.r[1] - b.r[1]), Math.abs(rec.r[2] - b.r[2]));
          const ds = Math.max(Math.abs(rec.s[0] - b.s[0]), Math.abs(rec.s[1] - b.s[1]), Math.abs(rec.s[2] - b.s[2]));
          if (dp > 1e-4 || dr > 1e-4 || ds > 1e-4 || (rec.c !== undefined && rec.c !== b.c) || (rec.e !== undefined && rec.e !== b.e) || (rec.o !== undefined && Math.abs(rec.o - b.o) > 1e-4) || (rec.li !== undefined && Math.abs(rec.li - b.li) > 1e-4)) {
            d.first = d.first || st.t0; d.last = a.time;
          }
          if (dp > d.p) d.p = dp; if (dr > d.r) d.r = dr; if (ds > d.s) d.s = ds;
          if (rec.c !== undefined && rec.c !== b.c) d.c = rec.c;
          if (rec.e !== undefined && rec.e !== b.e) d.e = rec.e;
          if (rec.ei !== undefined && Math.abs(rec.ei - b.ei) > 1e-4) d.ei = Math.max(d.ei, Math.abs(rec.ei - b.ei));
          if (rec.o !== undefined && Math.abs(rec.o - b.o) > 1e-4) d.o = Math.max(d.o, Math.abs(rec.o - b.o));
          if (rec.li !== undefined && Math.abs(rec.li - b.li) > 1e-4) d.li = Math.max(d.li, Math.abs(rec.li - b.li));
          if (rec.u && b.u) for (const k in rec.u) { const dv = Math.abs(rec.u[k] - b.u[k]); if (dv > 1e-5) { if (dv > d.u) { d.u = dv; d.un = k; } } }
        }
      };
      window.__animEnd = () => {
        const st = window.__anim; const list = [];
        for (const d of st.acc.values()) {
          if (d.p < 1e-4 && d.r < 1e-4 && d.s < 1e-4 && !d.c && !d.e && d.ei < 1e-4 && d.o < 1e-4 && d.u < 1e-5 && d.li < 1e-4) continue;
          list.push({ path: d.path, t: d.t, mat: d.mat, p: +d.p.toFixed(3), r: +d.r.toFixed(3), s: +d.s.toFixed(3), c: d.c, e: d.e, ei: +d.ei.toFixed(2), o: +d.o.toFixed(3), u: +d.u.toFixed(2), un: d.un, li: +d.li.toFixed(2) });
        }
        const score = (x) => x.p * 80 + x.r * 30 + x.s * 30 + (x.c ? 4 : 0) + (x.e ? 4 : 0) + x.ei * 3 + x.o * 6 + x.u * 0.4 + x.li * 4;
        list.sort((a, b) => score(b) - score(a));
        return { steps: st.steps, totalObjects: st.base.size, changed: list.length, top: list.slice(0, 70) };
      };
    });
    const nSteps = Math.max(4, Math.round(probeSec / 0.32));
    for (let i = 0; i < nSteps; i++) { await page.waitForTimeout(320); await page.evaluate(() => window.__animStep()); }
    M.probe = await page.evaluate(() => window.__animEnd());
    M.afterProbe = await page.evaluate(stateFn);
    await shot(page, 'motion-probe-end');
    R.results.motion = M;
    console.log('MOTION t0', M.t0, 'pauseT', M.pauseTime, 'probe', JSON.stringify({ steps: M.probe.steps, objects: M.probe.totalObjects, changed: M.probe.changed }));
    for (const it of M.probe.top.slice(0, 34)) console.log('  ANIM', JSON.stringify(it));
    await ctx.close().catch(() => {}); page = undefined; ctx = undefined;
  }

  // ============================ PERF ============================
  if (suites.includes('perf')) {
    const np = await newPage(browser, W, H, 1); page = np.page; ctx = np.ctx; errs = np.errs;
    await load(page, 3000);
    const P = {};
    P.info = await page.evaluate(() => window.__app.info());
    P.parts = await page.evaluate(() => {
      const a = window.__app; const rows = [];
      for (const c of a.world.children) {
        const row = { name: c.name || c.type, meshes: 0, instanced: 0, sprites: 0, lights: 0, tris: 0, mats: new Set(), geos: new Set() };
        c.traverse((o) => {
          if (o.isMesh) { row.meshes++; if (o.isInstancedMesh) row.instanced++; const g = o.geometry; if (g) { row.geos.add(g.uuid); if (g.index) row.tris += g.index.count / 3; else if (g.attributes && g.attributes.position) row.tris += g.attributes.position.count / 3; } const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m) row.mats.add(m.uuid); }
          else if (o.isSprite) row.sprites++; else if (o.isLight) row.lights++;
        });
        rows.push({ name: row.name, meshes: row.meshes, instanced: row.instanced, sprites: row.sprites, lights: row.lights, tris: Math.round(row.tris), materials: row.mats.size, geometries: row.geos.size });
      }
      return rows;
    });
    // per-module draw-call contribution: hide each world child, read info, restore
    P.hide = {};
    for (let i = 0; i < P.parts.length; i++) {
      const nm = P.parts[i].name;
      await page.evaluate((idx) => { const a = window.__app; a.world.children[idx].visible = false; }, i);
      await page.waitForTimeout(3400);
      const info = await page.evaluate(() => window.__app.info());
      await page.evaluate((idx) => { const a = window.__app; a.world.children[idx].visible = true; }, i);
      await page.waitForTimeout(1600);
      P.hide[nm] = { calls: info.calls, tris: info.tris };
    }
    // reflection pass cost
    await page.evaluate(() => { window.__app.reflection.enabled = false; });
    await page.waitForTimeout(3400);
    P.noReflection = await page.evaluate(() => window.__app.info());
    await page.evaluate(() => { window.__app.reflection.enabled = true; });
    await page.waitForTimeout(1800);
    P.restored = await page.evaluate(() => window.__app.info());
    P.raf = await page.evaluate(() => new Promise((resolve) => { const a = window.__app; const t0 = performance.now(); const at0 = a.time; let n = 0; function f() { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(f); else { const dt = performance.now() - t0; resolve({ frames: n, wallMs: Math.round(dt), appTime: +(a.time - at0).toFixed(2), fps: +(n / (dt / 1000)).toFixed(2) }); } } requestAnimationFrame(f); }));
    P.memory = await page.evaluate(() => ({ geometries: window.__app.info().geometries, textures: window.__app.info().textures, programs: window.__app.info().programs, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }));
    R.results.perf = P;
    console.log('PERF info', JSON.stringify(P.info));
    console.log('PERF parts', P.parts.map((p) => p.name + ':' + p.meshes + 'm/' + p.instanced + 'i/' + p.tris + 't/' + p.materials + 'mat/' + p.geometries + 'geo').join(' | '));
    console.log('PERF hide', Object.entries(P.hide).map(([k, v]) => k + '->' + v.calls).join(' | '), '; base', P.info.calls, '; noRefl', P.noReflection.calls, '; restored', P.restored.calls);
    console.log('PERF raf', JSON.stringify(P.raf), 'mem', JSON.stringify(P.memory));
    await ctx.close().catch(() => {}); page = undefined; ctx = undefined;
  }

  // ============================ POSE (deterministic animation review) ============================
  if (suites.includes('pose')) {
    const PW = parseInt(arg('posew', '1280'), 10), PH = parseInt(arg('poseh', '800'), 10);
    const np = await newPage(browser, PW, PH, 1); page = np.page; ctx = np.ctx; errs = np.errs;
    await load(page, 2800);
    await page.evaluate(() => { window.__app.pause(); const a = window.__app; window.__pose = (T) => { for (const p of [a.base, a.store, a.interior, a.street, a.lot, a.fx]) if (p && typeof p.update === 'function') p.update(T, 0.016); }; });
    const P = { poses: [], diffs: [] };
    // animation probe: pose at many T values (no rendering needed) and accumulate changed object state
    P.probe = await page.evaluate(() => {
      const a = window.__app;
      const tok = (o, idx) => (o.name || (o.type + '#' + idx));
      const snap = () => { const m = new Map(); const walk = (o, p) => { let i = 0; for (const c of o.children) { const path = p + '/' + tok(c, i++); if (c.isMesh || c.isSprite || c.isLight || c.isPoints || c.isInstancedMesh) { const rec = { p: [c.position.x, c.position.y, c.position.z], r: [c.rotation.x, c.rotation.y, c.rotation.z], s: [c.scale.x, c.scale.y, c.scale.z] }; const mat = Array.isArray(c.material) ? null : c.material; if (mat) { if (mat.color) rec.c = mat.color.getHexString(); if (mat.emissive) { rec.e = mat.emissive.getHexString(); rec.ei = mat.emissiveIntensity ?? 0; } if (mat.opacity !== undefined) rec.o = mat.opacity; if (mat.uniforms) { rec.u = {}; for (const k in mat.uniforms) { const v = mat.uniforms[k] && mat.uniforms[k].value; if (typeof v === 'number') rec.u[k] = v; } } } if (c.isLight) rec.li = c.intensity; rec.t = c.type; rec.mat = mat ? mat.type : 'multi'; m.set(path, rec); } walk(c, path); } }; walk(a.scene, 'scene'); return m; };
      const base = snap(); const acc = new Map(); const Ts = [0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.8, 6.5, 7.2, 8.4, 9.2, 10.0, 11.5, 13.0, 14.5, 16.0];
      for (const T of Ts) { window.__pose(T); const cur = snap(); for (const [path, rec] of cur) { const b = base.get(path); if (!b) continue; let d = acc.get(path); if (!d) { d = { path, t: rec.t, mat: rec.mat, p: 0, r: 0, s: 0, c: null, e: null, ei: 0, o: 0, u: 0, un: null, li: 0 }; acc.set(path, d); } const dp = Math.hypot(rec.p[0] - b.p[0], rec.p[1] - b.p[1], rec.p[2] - b.p[2]); const dr = Math.max(Math.abs(rec.r[0] - b.r[0]), Math.abs(rec.r[1] - b.r[1]), Math.abs(rec.r[2] - b.r[2])); const ds = Math.max(Math.abs(rec.s[0] - b.s[0]), Math.abs(rec.s[1] - b.s[1]), Math.abs(rec.s[2] - b.s[2])); if (dp > d.p) d.p = dp; if (dr > d.r) d.r = dr; if (ds > d.s) d.s = ds; if (rec.c !== undefined && rec.c !== b.c) d.c = rec.c; if (rec.e !== undefined && rec.e !== b.e) d.e = rec.e; if (rec.ei !== undefined && Math.abs(rec.ei - b.ei) > 1e-4) d.ei = Math.max(d.ei, Math.abs(rec.ei - b.ei)); if (rec.o !== undefined && Math.abs(rec.o - b.o) > 1e-4) d.o = Math.max(d.o, Math.abs(rec.o - b.o)); if (rec.li !== undefined && Math.abs(rec.li - b.li) > 1e-4) d.li = Math.max(d.li, Math.abs(rec.li - b.li)); if (rec.u && b.u) for (const k in rec.u) { const dv = Math.abs(rec.u[k] - b.u[k]); if (dv > 1e-5 && dv > d.u) { d.u = dv; d.un = k; } } } }
      const list = []; for (const d of acc.values()) { if (d.p < 1e-4 && d.r < 1e-4 && d.s < 1e-4 && !d.c && !d.e && d.ei < 1e-4 && d.o < 1e-4 && d.u < 1e-5 && d.li < 1e-4) continue; list.push({ path: d.path, t: d.t, mat: d.mat, p: +d.p.toFixed(3), r: +d.r.toFixed(3), s: +d.s.toFixed(3), c: d.c, e: d.e, ei: +d.ei.toFixed(2), o: +d.o.toFixed(3), u: +d.u.toFixed(2), un: d.un, li: +d.li.toFixed(2) }); }
      const score = (x) => x.p * 80 + x.r * 30 + x.s * 30 + (x.c ? 4 : 0) + (x.e ? 4 : 0) + x.ei * 3 + x.o * 6 + x.u * 0.4 + x.li * 4;
      list.sort((x, y) => score(y) - score(x));
      return { samples: Ts, totalObjects: base.size, changed: list.length, top: list.slice(0, 80) };
    });
    console.log('POSE probe changed', P.probe.changed, '/', P.probe.totalObjects);
    for (const it of P.probe.top.slice(0, 36)) console.log('  ANIM', JSON.stringify(it));
    // camera + pose list
    const CAMS = {
      door: { pos: [1.45, 2.05, 6.3], target: [1.35, 1.45, 0.85] },
      sign: { pos: [8.6, 6.2, 16.2], target: [-0.6, 2.05, -0.7] },
      signal: { pos: [13.9, 6.1, 2.2], target: [9.7, 5.25, -3.7], raw: true },
      cat: { pos: [6.9, 1.25, 4.3], target: [4.4, 0.52, 1.85] },
      eave: { pos: [-1.5, 2.2, 6.0], target: [-1.5, 1.0, 2.0] },
      glass: { pos: [-2.5, 2.15, 4.7], target: [-2.5, 1.6, 0.8] },
      puddle: { pos: [4.8, 1.3, 12.4], target: [2.4, 0.05, 8.4], raw: true },
      interior: { pos: [1.4, 2.1, 7.0], target: [-0.5, 1.2, -1.2] },
    };
    const POSES = [
      { cam: 'door', T: 1.5, name: 'door-closed' }, { cam: 'door', T: 3.3, name: 'door-opening' }, { cam: 'door', T: 5.2, name: 'door-open' }, { cam: 'door', T: 7.0, name: 'door-closing' },
      { cam: 'sign', T: 1.0, name: 'sign-normal' }, { cam: 'sign', T: 5.79, name: 'sign-fascia-dip' }, { cam: 'sign', T: 6.53, name: 'sign-blade-dip' },
      { cam: 'signal', T: 2.0, name: 'signal-green' }, { cam: 'signal', T: 9.2, name: 'signal-amber' }, { cam: 'signal', T: 14.0, name: 'signal-red' },
      { cam: 'cat', T: 1.0, name: 'cat-inhale' }, { cam: 'cat', T: 3.04, name: 'cat-exhale' },
      { cam: 'eave', T: 1.0, name: 'eave-a' }, { cam: 'eave', T: 1.4, name: 'eave-b' }, { cam: 'eave', T: 1.8, name: 'eave-c' },
      { cam: 'glass', T: 1.0, name: 'glass-a' }, { cam: 'glass', T: 2.4, name: 'glass-b' },
      { cam: 'puddle', T: 1.0, name: 'puddle-a' }, { cam: 'puddle', T: 1.6, name: 'puddle-b' },
      { cam: 'interior', T: 1.0, name: 'interior-a' }, { cam: 'interior', T: 2.7, name: 'interior-b' },
    ];
    let curCam = '';
    for (const po of POSES) {
      if (po.cam !== curCam) {
        const c = CAMS[po.cam];
        if (c.raw) { await page.evaluate((s) => { const a = window.__app; if (!window.__origCU) window.__origCU = a.controls.update; a.controls.update = () => {}; a.camera.position.set(s.pos[0], s.pos[1], s.pos[2]); a.controls.target.set(s.target[0], s.target[1], s.target[2]); a.camera.lookAt(s.target[0], s.target[1], s.target[2]); }, c); }
        else { await page.evaluate((s) => { const a = window.__app; if (window.__origCU) { a.controls.update = window.__origCU; delete window.__origCU; } a.setCamera(s.pos, s.target); }, c); }
        curCam = po.cam; await page.waitForTimeout(1100);
      }
      await page.evaluate((T) => window.__pose(T), po.T);
      await page.waitForTimeout(2100);
      await shot(page, 'pose-' + po.name);
      const st = await page.evaluate(stateFn);
      P.poses.push({ name: po.name, T: po.T, cam: po.cam, shot: shotPath('pose-' + po.name), time: st.time, pos: st.pos, target: st.target });
      if (po.name === 'door-open') { await page.waitForTimeout(1700); await shot(page, 'pose-freeze-b'); P.freeze = { T: po.T, time: (await page.evaluate(stateFn)).time }; }
    }
    R.results.pose = P;
    console.log('POSE shots', P.poses.length, 'freeze', JSON.stringify(P.freeze));
    await ctx.close().catch(() => {}); page = undefined; ctx = undefined;
  }

  // ============================ MOBILE ============================
  if (suites.includes('mobile')) {
    const M = { cases: [] };
    for (const spec of [{ name: 'mobile-820x1180', w: 820, h: 1180, dpr: 1, touch: false }, { name: 'mobile-390x844', w: 390, h: 844, dpr: 2, touch: true, mobile: true }]) {
      const np = await newPage(browser, spec.w, spec.h, spec.dpr, { touch: spec.touch, mobile: spec.mobile });
      const pg = np.page; await load(pg, 3000);
      const st = await pg.evaluate(stateFn); const fr = await pg.evaluate(frameFn, []);
      await shot(pg, spec.name);
      const info = await pg.evaluate(() => window.__app.info());
      const c = { ...spec, state: st, framing: fr, info };
      // touch: one-finger drag + pinch zoom via CDP
      if (spec.touch) {
        try {
          const cdp = await np.ctx.newCDPSession(pg);
          const tp = (x, y, id = 1) => ({ x, y, id, radiusX: 8, radiusY: 8, force: 1 });
          const before = await pg.evaluate(stateFn);
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(195, 500)] });
          for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(195 + k * 12, 500 - k * 2)] }); await pg.waitForTimeout(30); }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await pg.waitForTimeout(800);
          const afterDrag = await pg.evaluate(stateFn);
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(160, 520, 1), tp(230, 520, 2)] });
          for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(160 - k * 7, 520, 1), tp(230 + k * 7, 520, 2)] }); await pg.waitForTimeout(35); }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await pg.waitForTimeout(800);
          const afterPinch = await pg.evaluate(stateFn);
          c.touch = { before, afterDrag, afterPinch };
          await shot(pg, spec.name + '-after-touch');
          console.log('MOBILE touch', spec.name, JSON.stringify({ dragAz: [before.az, afterDrag.az], pinchDist: [afterDrag.dist, afterPinch.dist] }));
        } catch (e) { c.touchError = String(e).slice(0, 300); console.log('MOBILE touch err', c.touchError); }
      }
      M.cases.push(c);
      console.log('MOBILE', spec.name, JSON.stringify({ dist: st.dist, aspect: st.aspect, canvas: st.canvas, margin: fr.margin, info: { calls: info.calls, tris: info.tris, programs: info.programs } }));
      await np.ctx.close().catch(() => {});
    }
    R.results.mobile = M;
  }
} catch (e) {
  console.error('QA REVIEW FAILED:', e.stack || e.message || String(e));
  R.fatal = String(e.stack || e.message || e);
  if (page) { try { await shot(page, 'fatal'); } catch {} }
}
await browser.close().catch(() => {});
R.finishedAt = new Date().toISOString();
await writeFile(path.join(outDirAbs, 'review-data-' + tag + '.json'), JSON.stringify(R, null, 2));
console.log('WROTE qa/review-data-' + tag + '.json; shots:', R.shots.length, '; errors:', R.errors.length, '; pageErrors:', R.pageErrors.length, '; external:', R.external.length, '; reqFailed:', R.reqFailed.length);
if (R.errors.length) { console.log('ERRORS:'); for (const e of R.errors.slice(0, 10)) console.log(' - ' + e.slice(0, 500)); }