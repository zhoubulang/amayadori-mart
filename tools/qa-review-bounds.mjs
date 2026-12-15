// Bounds probe: find scene geometry outside the diorama base, + per-module world bounds.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage(); page.setDefaultTimeout(120000);
const snap = process.argv[2] || 'qa/review-build-r3.html';
await page.goto(pathToFileURL(path.resolve(root, snap)).href, { waitUntil: 'load' });
await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout: 120000 });
await page.waitForTimeout(1200);
const res = await page.evaluate(() => {
  const a = window.__app; const THREE = a.THREE;
  const out = { modules: {}, outside: [] };
  // module world bounds
  for (const c of a.world.children) {
    const box = new THREE.Box3(); const skip = /sky|underShadow|glow|Shadow/i;
    c.updateWorldMatrix(true, true);
    c.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (o.userData && (o.userData.isGlow || o.userData.isShadow)) return; if (/rain|drip|leaves|glass-rain|fx-/i.test((o.parent && o.parent.name) || '')) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox) { const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); box.union(b); } });
    out.modules[c.name || c.type] = { min: box.min.toArray().map((v) => +v.toFixed(2)), max: box.max.toArray().map((v) => +v.toFixed(2)) };
  }
  // individual meshes outside the plinth footprint (x/z beyond 12.4) or below base / above 12m
  a.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const path = []; let p = o; while (p && p !== a.scene) { path.unshift(p.name || p.type + '#' + (p.parent ? p.parent.children.indexOf(p) : 0)); p = p.parent; } const nm = path.join('/');
    if (/rain|drip|leaves|glass-rain|sky|underShadow|glow/i.test(nm)) return;
    if (o.userData && (o.userData.isGlow || o.userData.isShadow || o.userData.isOutline)) return;
    const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    const over = Math.max(b.max.x - 12.4, -12.4 - b.min.x, b.max.z - 12.4, -12.4 - b.min.z, -1.95 - b.min.y, b.max.y - 11.5);
    if (over > 0.05) out.outside.push({ path: nm, over: +over.toFixed(2), min: b.min.toArray().map((v) => +v.toFixed(2)), max: b.max.toArray().map((v) => +v.toFixed(2)) });
  });
  out.outside.sort((x, y) => y.over - x.over);
  out.outside = out.outside.slice(0, 45);
  return out;
});
console.log(JSON.stringify(res, null, 1));
await ctx.close(); await browser.close();