import { roundRect } from '../../../core/materials.js';

// ---- tiny colour helpers ----
export function hexToRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex, a = 1) {
  const [r, g, b] = hexToRgb(hex);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
export function mix(a, b, t = 0.5) {
  const A = hexToRgb(a), B = hexToRgb(b);
  const c = (i) => Math.round(A[i] + (B[i] - A[i]) * t);
  return 'rgb(' + c(0) + ',' + c(1) + ',' + c(2) + ')';
}
export function shade(hex, amt) {
  return amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#171526', -amt);
}

/** Rounded rect path + fill/stroke. */
export function rr(ctx, x, y, w, h, r, fill, stroke, lw = 1) {
  roundRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/** Draw text with optional tracking. opts: { font, fill, align, baseline, spacing, stroke, lw, shadow, shadowColor, maxWidth } */
export function label(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = opts.font ?? "700 24px 'Yu Gothic', 'Meiryo', sans-serif";
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  if (opts.shadow) { ctx.shadowColor = opts.shadowColor ?? 'rgba(0,0,0,0.35)'; ctx.shadowBlur = opts.shadow; ctx.shadowOffsetY = opts.shadowY ?? 2; }
  const chars = Array.from(String(str));
  const spacing = opts.spacing ?? 0;
  let total = 0;
  for (const ch of chars) total += ctx.measureText(ch).width;
  total += spacing * Math.max(0, chars.length - 1);
  let cx = x;
  let align = opts.align ?? 'left';
  if (align === 'center') cx = x - total / 2;
  else if (align === 'right') cx = x - total;
  if (opts.stroke) {
    ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.lw ?? 4; ctx.lineJoin = 'round';
    let sx = cx;
    ctx.textAlign = 'left';
    for (const ch of chars) { ctx.strokeText(ch, sx, y); sx += ctx.measureText(ch).width + spacing; }
  }
  ctx.fillStyle = opts.fill ?? '#171526';
  ctx.textAlign = 'left';
  for (const ch of chars) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
  ctx.restore();
  return total;
}

/** Vertical (tategaki) text; returns total height. */
export function vlabel(ctx, str, x, yTop, size, gap = 0, opts = {}) {
  ctx.save();
  ctx.font = opts.font ?? ("700 " + size + "px 'Yu Gothic', 'Meiryo', sans-serif");
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(String(str));
  const step = size + gap;
  chars.forEach((ch, i) => {
    const yy = yTop + i * step;
    if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.lw ?? 4; ctx.lineJoin = 'round'; ctx.strokeText(ch, x, yy); }
    ctx.fillStyle = opts.fill ?? '#171526';
    ctx.fillText(ch, x, yy);
  });
  ctx.restore();
  return chars.length * step;
}

/** Teardrop raindrop. */
export function drop(ctx, x, y, s, fill, rot = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.35);
  ctx.bezierCurveTo(s * 1.02, s * 0.25, s * 0.82, s * 1.2, 0, s * 1.2);
  ctx.bezierCurveTo(-s * 0.82, s * 1.2, -s * 1.02, s * 0.25, 0, -s * 1.35);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
}

/** Scatter deterministic raindrop motif. */
export function drops(ctx, list, fill) {
  for (const [x, y, s, rot] of list) drop(ctx, x, y, s, fill, rot ?? 0);
}

/** Simple 5-point star. */
export function star(ctx, cx, cy, r, fill, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr2 = i % 2 === 0 ? r : r * inner;
    const px = cx + Math.cos(a) * rr2, py = cy + Math.sin(a) * rr2;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
