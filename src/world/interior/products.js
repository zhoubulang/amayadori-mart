// Product-card placement helpers: rows of atlas cards, shelf backs, price strips.
import * as THREE from 'three';
import { CardBatch, cardMat, makeCanvas } from './kit.js';

/**
 * Fill a shelf face with 3 staggered depth rows of product cards.
 * axis: 'x+','x-','z+','z-'; faceCoord: card plane coordinate along facing axis;
 * a0..a1: along-shelf range (z for x-facing, x for z-facing); baseY: shelf top surface.
 */
export function fillRow(batch, pool, axis, faceCoord, a0, a1, baseY, rng, opts = {}) {
  if (!pool || !pool.length) return;
  const rows = opts.rows ?? 3;
  const rowGap = opts.rowGap ?? 0.085;
  const tints = opts.tints ?? [1, 0.64, 0.44];
  const gap = opts.gap ?? 0.011;
  const hScale = opts.hScale ?? 1;
  const jitterH = opts.jitterH ?? 0.14;
  const dirIn = axis === 'x+' ? -1 : axis === 'x-' ? 1 : axis === 'z+' ? -1 : 1;
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  const startInset = opts.inset ?? 0.012;
  for (let r = 0; r < rows; r++) {
    let pos = lo + startInset + (r === 1 ? 0.028 : r === 2 ? 0.014 : 0);
    const c = faceCoord + dirIn * (0.018 + r * rowGap);
    let guard = 0;
    while (pos < hi - 0.05 && guard++ < 48) {
      const it = pool[Math.floor(rng() * pool.length)];
      let h = it.h * hScale * (1 - jitterH / 2 + rng() * jitterH);
      if (opts.maxH) h = Math.min(h, opts.maxH);
      const w = h * (it.region.w / it.region.h);
      if (pos + w > hi - 0.006) {
        // try a narrower item once or stop
        const alt = pool[Math.floor(rng() * pool.length)];
        const h2 = Math.min(alt.h * hScale, opts.maxH || 99);
        const w2 = h2 * (alt.region.w / alt.region.h);
        if (pos + w2 <= hi - 0.006) {
          const a = pos + w2 / 2;
          if (axis === 'x+') batch.card('x+', c, baseY + 0.006, a, h2, alt.region, tints[r % tints.length]);
          else if (axis === 'x-') batch.card('x-', c, baseY + 0.006, a, h2, alt.region, tints[r % tints.length]);
          else if (axis === 'z+') batch.card('z+', a, baseY + 0.006, c, h2, alt.region, tints[r % tints.length]);
          else batch.card('z-', a, baseY + 0.006, c, h2, alt.region, tints[r % tints.length]);
          pos += w2 + gap * (0.6 + rng() * 0.8);
        }
        break;
      }
      const a = pos + w / 2;
      if (axis === 'x+') batch.card('x+', c, baseY + 0.006, a, h, it.region, tints[r % tints.length]);
      else if (axis === 'x-') batch.card('x-', c, baseY + 0.006, a, h, it.region, tints[r % tints.length]);
      else if (axis === 'z+') batch.card('z+', a, baseY + 0.006, c, h, it.region, tints[r % tints.length]);
      else batch.card('z-', a, baseY + 0.006, c, h, it.region, tints[r % tints.length]);
      pos += w + gap * (0.6 + rng() * 0.8);
    }
  }
}

/** Shelf back wall quad (uses the tiled shelf-back texture; material must wrap repeat). */
export function addShelfBack(batch, axis, faceCoord, a0, a1, y0, y1, tint = 0.96, tile = 0.62) {
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  const len = hi - lo;
  const cy = (y0 + y1) / 2, h = y1 - y0;
  if (axis === 'x+') batch.quad('x+', faceCoord, cy, (lo + hi) / 2, len, h, 0, 0, len / tile, 1, tint);
  else if (axis === 'x-') batch.quad('x-', faceCoord, cy, (lo + hi) / 2, len, h, 0, 0, len / tile, 1, tint);
  else if (axis === 'z+') batch.quad('z+', (lo + hi) / 2, cy, faceCoord, len, h, 0, 0, len / tile, 1, tint);
  else batch.quad('z-', (lo + hi) / 2, cy, faceCoord, len, h, 0, 0, len / tile, 1, tint);
}

/** Price strip quad on a shelf lip. Strip texture is 8 tags = tileWorld metres. */
export function addStrip(batch, axis, faceCoord, a0, a1, y, height = 0.05, tileWorld = 0.92) {
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  const len = hi - lo;
  if (axis === 'x+') batch.quad('x+', faceCoord, y, (lo + hi) / 2, len, height, 0, 0, len / tileWorld, 1, 1);
  else if (axis === 'x-') batch.quad('x-', faceCoord, y, (lo + hi) / 2, len, height, 0, 0, len / tileWorld, 1, 1);
  else if (axis === 'z+') batch.quad('z+', (lo + hi) / 2, y, faceCoord, len, height, 0, 0, len / tileWorld, 1, 1);
  else batch.quad('z-', (lo + hi) / 2, y, faceCoord, len, height, 0, 0, len / tileWorld, 1, 1);
}

export function buildCardMesh(batch, tex, opts = {}) {
  const mat = cardMat(tex, { alphaTest: opts.alphaTest ?? 0.32 });
  return batch.build(mat, { name: opts.name || 'cards' });
}

export function buildStripMesh(batch, tex, name) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, fog: false, toneMapped: true });
  return batch.build(mat, { name: name || 'strips' });
}

export function buildShelfBackMesh(batch, tex) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, fog: false, toneMapped: true });
  return batch.build(mat, { name: 'shelf-backs' });
}

/** Deterministic shuffle for cover / product ordering. */
export function shuffled(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
/** Pack existing sign canvases into one atlas (opaque alpha-cutout batch) so all hanging signs, posters, endcap headers and window stickers render in a single draw call. */
export function buildSignAtlas(cells, W = 4096, H = 1408) {
  const { canvas, ctx } = makeCanvas(W, H);
  const pad = 8;
  const sorted = cells.slice().sort((a, b) => b.tex.image.height - a.tex.image.height);
  let x = pad, y = pad, rowH = 0;
  const reg = {};
  for (const c of sorted) {
    const img = c.tex.image; const w = img.width, h = img.height;
    if (x + w + pad > W) { x = pad; y += rowH + pad; rowH = 0; }
    if (y + h + pad > H) throw new Error('sign atlas overflow at ' + c.name + ' y=' + y);
    ctx.drawImage(img, x, y);
    reg[c.name] = { u0: x / W, u1: (x + w) / W, v0: 1 - (y + h) / H, v1: 1 - y / H, w, h };
    x += w + pad; rowH = Math.max(rowH, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return { tex, reg };
}
