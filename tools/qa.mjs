import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
function arg(name, def) {
  const i = args.indexOf('--' + name);
  if (i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--')) return args[i + 1];
  return def;
}
const flag = (name) => args.includes('--' + name);

if (flag('build')) {
  const r = spawnSync(process.execPath, [path.join(root, 'tools/build.mjs')], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const out = arg('out', 'qa/shot.png');
const outPath = path.isAbsolute(out) ? out : path.join(root, out);
await mkdir(path.dirname(outPath), { recursive: true });
const width = parseInt(arg('width', '1600'), 10);
const height = parseInt(arg('height', '1000'), 10);
const dpr = parseFloat(arg('dpr', '1'));
const waitMs = parseInt(arg('time', '3200'), 10);
const view = arg('view', '');
const evalJs = arg('eval', '');
const timeout = parseInt(arg('timeout', '90000'), 10);
const strict = flag('strict-errors');

const edgePaths = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const exe = edgePaths.find((p) => existsSync(p));
if (!exe) { console.error('No Edge/Chrome found'); process.exit(2); }

const browser = await chromium.launch({
  executablePath: exe,
  headless: true,
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-sandbox', '--enable-gpu-rasterization', '--hide-scrollbars', '--force-color-profile=srgb'],
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
const errors = [];
const warnings = [];
const logs = [];
let printedErr = 0;
page.on('console', (m) => {
  const t = m.type();
  const text = m.text();
  if (t === 'error') { errors.push(text); if (printedErr++ < 5) console.log('CONSOLE ERROR:', text.slice(0, 900)); }
  else if (t === 'warning') { warnings.push(text); if (!/GL Driver Message|GPU stall/.test(text)) console.log('CONSOLE WARN:', text); }
  else { logs.push(text); if (flag('verbose')) console.log('LOG:', text); }
});
page.on('pageerror', (e) => { errors.push(e.message); if (printedErr++ < 8) console.log('PAGE ERROR:', e.message.slice(0, 700)); });
page.on('requestfailed', (r) => { console.log('REQ FAILED:', r.url()); });

const url = pathToFileURL(path.join(root, 'index.html')).href;
const t0 = Date.now();
let ok = true;
try {
  await page.goto(url, { waitUntil: 'load', timeout });
  await page.waitForFunction(() => window.__app && window.__app.ready === true, null, { timeout });
  if (view) await page.evaluate((v) => window.__app.setView(v), view);
  if (evalJs) {
    const res = await page.evaluate(async (code) => {
      const fn = new Function('app', 'return (async () => { ' + code + ' })()');
      return await fn(window.__app);
    }, evalJs);
    if (res !== undefined) console.log('EVAL:', typeof res === 'string' ? res : JSON.stringify(res));
  }
  await page.waitForTimeout(waitMs);
  await page.screenshot({ path: outPath, type: 'png' });
  const info = await page.evaluate(() => (window.__app.info ? window.__app.info() : null));
  console.log('SHOT:', outPath);
  console.log('INFO:', JSON.stringify(info));
  console.log('READY in', Date.now() - t0, 'ms; console errors:', errors.length, 'warnings:', warnings.length);
} catch (e) {
  ok = false;
  console.error('QA FAILED:', e.message);
  try { await page.screenshot({ path: outPath.replace(/\.png$/, '-fail.png'), type: 'png' }); } catch {}
}
await browser.close();
if (!ok || (strict && errors.length)) process.exit(1);