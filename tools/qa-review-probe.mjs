// Targeted QA probe: motion state diffs (incl. groups), zoomToCursor, portrait fit search.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'] });
const snap = process.argv[2] || 'qa/review-build-r3.html';
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage(); page.setDefaultTimeout(120000);
const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(pathToFileURL(path.resolve(root, snap)).href, { waitUntil: 'load' });
await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout: 120000 });
await page.waitForTimeout(1500);

// ---------- 1) motion state diffs at chosen T pairs ----------
const motion = await page.evaluate(() => {
  const a = window.__app; a.pause();
  const pose = (T) => { for (const p of [a.base, a.store, a.interior, a.street, a.lot, a.fx]) if (p && typeof p.update === 'function') p.update(T, 0.016); };
  const snapAll = () => { const m = new Map(); const walk = (o, p) => { const path = p + '/' + (o.name || o.type + '#' + (o.parent ? o.parent.children.indexOf(o) : 0)); entry(path, o); for (const c of o.children) walk(c, path); }; const entry = (path, o) => { const rec = { p: o.position.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z], s: o.scale.toArray(), q: o.quaternion.toArray() }; if (o.material && !Array.isArray(o.material)) { const m = o.material; if (m.color) rec.c = m.color.getHexString(); if (m.opacity !== undefined) rec.o = m.opacity; if (m.emissiveIntensity !== undefined) rec.ei = m.emissiveIntensity; if (m.uniforms && m.uniforms.uTime) rec.ut = m.uniforms.uTime.value; } if (o.isLight) rec.li = o.intensity; m.set(path, rec); }; walk(a.scene, 'scene'); return m; };
  const diff = (T1, T2) => { pose(T1); const A = snapAll(); pose(T2); const B = snapAll(); const out = []; for (const [k, b] of B) { const x = A.get(k); if (!x) continue; const dp = Math.hypot(b.p[0] - x.p[0], b.p[1] - x.p[1], b.p[2] - x.p[2]); const dr = Math.max(Math.abs(b.r[0] - x.r[0]), Math.abs(b.r[1] - x.r[1]), Math.abs(b.r[2] - x.r[2])); const ds = Math.max(Math.abs(b.s[0] - x.s[0]), Math.abs(b.s[1] - x.s[1]), Math.abs(b.s[2] - x.s[2])); const c = b.c !== x.c ? x.c + '->' + b.c : null; const o = Math.abs((b.o ?? 0) - (x.o ?? 0)); const li = Math.abs((b.li ?? 0) - (x.li ?? 0)); if (dp > 0.004 || dr > 0.008 || ds > 0.004 || c || o > 0.015 || li > 0.05) out.push({ k: k.replace('scene/world/', ''), dp: +dp.toFixed(3), dr: +dr.toFixed(3), ds: +ds.toFixed(3), c, o: +o.toFixed(3), li: +li.toFixed(2), ei: Math.abs((b.ei ?? 0) - (x.ei ?? 0)) > 0.03 ? +((b.ei ?? 0) - (x.ei ?? 0)).toFixed(2) : 0 }); } const score = (v) => v.dp * 100 + v.dr * 10 + v.ds * 100 + (v.c ? 3 : 0) + v.o * 4 + v.li * 2; out.sort((x, y) => score(y) - score(x)); return out; };
  const res = {};
  res.door_closed_vs_open = diff(1.5, 5.2).slice(0, 16);
  res.cat_inhale_vs_exhale = diff(1.0, 3.04).slice(0, 14);
  res.vending_t1_vs_t6 = diff(1.0, 6.0).slice(0, 10);
  res.signal_green_vs_amber = diff(2.0, 9.2).slice(0, 12);
  res.signal_amber_vs_red = diff(9.2, 14.0).slice(0, 12);
  res.sign_normal_vs_fasciaDip = diff(1.0, 5.79).slice(0, 12);
  res.sign_normal_vs_bladeDip = diff(1.0, 6.53).slice(0, 12);
  res.leaves_t1_vs_t4 = diff(1.0, 4.0).filter((v) => /leaf|leaves/i.test(v.k)).slice(0, 8);
  // door panel absolute positions
  const doorInfo = (T) => { pose(T); const out = []; a.store.group.traverse((o) => { if (/door|panel|slide/i.test(o.name || '') || (o.parent && /door|panel|slide/i.test(o.parent.name || ''))) { const v = new (a.THREE.Vector3)(); o.getWorldPosition(v); out.push({ path: (o.parent && o.parent.name ? o.parent.name + '/' : '') + (o.name || o.type), x: +v.x.toFixed(3), y: +v.y.toFixed(3), z: +v.z.toFixed(3), vis: o.visible }); } }); return out; };
  res.door_panels_at = { closed1_5: doorInfo(1.5), open5_2: doorInfo(5.2), mid3_3: doorInfo(3.3) };
  return res;
});
console.log('MOTION ' + JSON.stringify(motion, null, 1));

// ---------- 2) zoomToCursor with damping ON and OFF ----------
const ztc = {};
for (const damp of [true, false]) {
  await page.evaluate((d) => { const a = window.__app; a.resume(); a.controls.enableDamping = d; a.setCamera([24.0, 13.4, 33.9], [0.0, 1.05, 0.8]); }, damp);
  await page.waitForTimeout(700);
  const before = await page.evaluate(() => ({ target: window.__app.controls.target.toArray().map((v) => +v.toFixed(3)), dist: +window.__app.camera.position.distanceTo(window.__app.controls.target).toFixed(2), ztc: window.__app.controls.zoomToCursor }));
  await page.mouse.move(480, 320); await page.mouse.wheel(0, -420); await page.waitForTimeout(900);
  const after = await page.evaluate(() => ({ target: window.__app.controls.target.toArray().map((v) => +v.toFixed(3)), dist: +window.__app.camera.position.distanceTo(window.__app.controls.target).toFixed(2) }));
  ztc['damping_' + damp] = { before, after };
}
console.log('ZOOMTOCURSOR ' + JSON.stringify(ztc));

// ---------- 3) portrait fit search (raw camera, projection only) ----------
const fit = await page.evaluate(() => {
  const a = window.__app; const THREE = a.THREE;
  const pts = [[-12.1, 0.18, -12.1], [12.1, 0.18, -12.1], [-12.1, 0.18, 12.1], [12.1, 0.18, 12.1], [-12.1, -1.75, -12.1], [12.1, -1.75, -12.1], [-12.1, -1.75, 12.1], [12.1, -1.75, 12.1], [5.45, 9.0, 4.95], [-10.65, 8.8, 5.38], [4.95, 8.2, -10.35], [11.16, 7.2, -4.1], [3.02, 5.4, 1.1], [0, 5.4, -3], [-10.42, 2.9, 3.95], [-7.4, 2.0, 4.0], [3.24, 2.1, 0.5]];
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 320);
  const basePts = pts.slice(0, 8); const allPts = pts;
  function bbox(aspect, w, h, target, dir, dist, useAll) { cam.aspect = aspect; cam.updateProjectionMatrix(); cam.position.set(target[0] + dir[0] * dist, target[1] + dir[1] * dist, target[2] + dir[2] * dist); cam.lookAt(target[0], target[1], target[2]); cam.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of (useAll ? allPts : basePts)) { const v = new THREE.Vector3(p[0], p[1], p[2]).project(cam); const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { l: Math.round(x0), t: Math.round(y0), r: Math.round(w - x1), b: Math.round(h - y1), wpx: Math.round(x1 - x0), hpx: Math.round(y1 - y0), baseW: 0 }; }
  const cases = [[820, 1180], [390, 844]];
  const dirs = { current: [0.562, 0.292, 0.774], e40: [0.50, 0.42, 0.76], e50: [0.46, 0.52, 0.72], e58: [0.42, 0.62, 0.66] };
  const targets = { t105: [0, 1.05, 0.8], t15: [0, 1.5, 0.6], t18: [0, 1.8, 0.4] };
  const out = {};
  for (const [cw, ch] of cases) {
    const aspect = cw / ch; out[cw + 'x' + ch] = [];
    for (const [dn, d] of Object.entries(dirs)) { const n = Math.hypot(...d); const dir = [d[0] / n, d[1] / n, d[2] / n];
      for (const [tn, target] of Object.entries(targets)) {
        // binary search minimal dist with 10px margins on all content points
        let lo = 20, hi = 400; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; const bb = bbox(aspect, cw, ch, target, dir, mid, true); if (bb.l >= 10 && bb.t >= 10 && bb.r >= 10 && bb.b >= 10) hi = mid; else lo = mid; }
        const bb = bbox(aspect, cw, ch, target, dir, hi, true); const bbBase = bbox(aspect, cw, ch, target, dir, hi, false);
        out[cw + 'x' + ch].push({ dir: dn, target: tn, dist: Math.round(hi), all: { l: bb.l, t: bb.t, r: bb.r, b: bb.b, w: bb.wpx, h: bb.hpx }, base: { w: bbBase.wpx, h: bbBase.hpx }, fillW: +(bb.wpx / cw).toFixed(2), fillH: +(bb.hpx / ch).toFixed(2) });
      }
    }
    out[cw + 'x' + ch].sort((p, q) => (q.fillH + q.fillW) - (p.fillH + p.fillW));
  }
  return out;
});
console.log('PORTRAIT ' + JSON.stringify(fit, null, 1));
console.log('ERRORS', errs.length, errs.slice(0, 5));
await ctx.close(); await browser.close();