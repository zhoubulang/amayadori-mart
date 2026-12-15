import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

// Multi-view screenshot harness: loads index.html once, captures a set of camera views.
// Usage: node tools/views.mjs [--prefix qa/v] [--views front,right,left,back,top,corner,interior,storefront,alley,lot]
//        [--width 1600 --height 1000] [--settle 1600] [--build]
const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const flag = (n) => args.includes('--' + n);
const prefix = arg('prefix', 'qa/v');
const views = arg('views', 'front,right,left,back,top,corner,interior,storefront,alley,lot').split(',').map((s) => s.trim()).filter(Boolean);
const width = parseInt(arg('width', '1600'), 10);
const height = parseInt(arg('height', '1000'), 10);
const settle = parseInt(arg('settle', '1800'), 10);
const outDir = path.resolve(root, path.dirname(prefix));
await mkdir(outDir, { recursive: true });

if (flag('build')) {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, [path.join(root, 'tools/build.mjs')], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
let prints = 0;
page.on('console', (m) => {
  if (m.type() === 'error') { errors.push(m.text()); if (prints++ < 6) console.log('CONSOLE ERROR:', m.text().slice(0, 700)); }
});
page.on('pageerror', (e) => { errors.push(e.message); if (prints++ < 10) console.log('PAGE ERROR:', e.message.slice(0, 500)); });
const base = path.basename(prefix);
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout: 90000 });
await page.waitForTimeout(1400);
for (const v of views) {
  await page.evaluate((view) => window.__app.setView(view), v);
  await page.waitForTimeout(settle);
  const out = path.join(outDir, base + '-' + v + '.png');
  await page.screenshot({ path: out, type: 'png' });
  console.log('SHOT:', out);
}
const info = await page.evaluate(() => window.__app.info());
console.log('INFO:', JSON.stringify(info), 'errors:', errors.length);
await browser.close();
if (errors.length) process.exitCode = 2;