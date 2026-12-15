import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const minify = process.argv.includes('--minify');
const t0 = Date.now();
const result = await build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify,
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
  loader: { '.glsl': 'text' },
});
let js = result.outputFiles[0].text;
js = js.replace(/<\/script/gi, '<\\/script');
const shell = await readFile(path.join(root, 'src/shell.html'), 'utf8');
const html = shell.replace('/*__BUNDLE__*/', () => js);
await writeFile(path.join(root, 'index.html'), html, 'utf8');
const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log('built index.html  ' + kb + ' KB  ' + (minify ? '(minified) ' : '') + 'in ' + (Date.now() - t0) + ' ms');
