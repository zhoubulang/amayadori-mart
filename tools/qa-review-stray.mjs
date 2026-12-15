import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'] });
const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
const page = await ctx.newPage(); page.setDefaultTimeout(120000);
await page.goto(pathToFileURL(path.resolve(root, process.argv[2] || 'qa/review-build-r3.html')).href, { waitUntil: 'load' });
await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout: 120000 });
await page.waitForTimeout(1000);
const res = await page.evaluate(() => {
  const a = window.__app; const out = [];
  a.world.getObjectByName('street').traverse((o) => {
    if (!o.isMesh || !o.geometry || !/baked/.test(o.name || '')) return;
    const pos = o.geometry.attributes.position; if (!pos) return;
    o.updateWorldMatrix(true, false); const m = o.matrixWorld; const v = new a.THREE.Vector3();
    let outCount = 0; const cells = {}; let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9; const samples = [];
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); const outFlag = Math.abs(v.x) > 12.4 || Math.abs(v.z) > 12.4 || v.y > 10.5 || v.y < -1.9; if (outFlag) { outCount++; minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z); const k = [Math.round(v.x / 2) * 2, Math.round(v.y / 2) * 2, Math.round(v.z / 2) * 2].join(','); cells[k] = (cells[k] || 0) + 1; if (samples.length < 14 && outCount % 37 === 1) samples.push([+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]); } }
    out.push({ name: o.name, verts: pos.count, outCount, bbox: [minX, minY, minZ, maxX, maxY, maxZ].map((x) => +x.toFixed(2)), cells: Object.entries(cells).sort((p, q) => q[1] - p[1]).slice(0, 14), samples });
  });
  return out;
});
console.log(JSON.stringify(res, null, 1));
await ctx.close(); await browser.close();