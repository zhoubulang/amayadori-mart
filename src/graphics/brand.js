import * as THREE from 'three';
import { PAL, FONT } from '../core/palette.js';
import { makeCanvas, roundRect, spacedText, verticalText } from '../core/materials.js';

export const BRAND = {
  nameJa: 'あまやどり',
  nameEn: 'AMAYADORI MART',
  tagline: '雨の日も、あったか。',
  hours: '24H',
  open: 'OPEN',
  sub: '年中無休',
};

/** Draw the umbrella-in-a-badge brand mark. opts: { badge, badgeStroke, canopy, handle, drop, ring, sparkle } */
export function drawUmbrellaMark(ctx, cx, cy, r, opts = {}) {
  const badge = opts.badge ?? PAL.tealDeep;
  const badgeStroke = opts.badgeStroke ?? PAL.cream;
  const canopy = opts.canopy ?? PAL.cream;
  const handle = opts.handle ?? PAL.cream;
  const drop = opts.drop ?? PAL.coral;
  const sparkle = opts.sparkle ?? PAL.yellow;
  ctx.save();
  if (badge) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = badge; ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.055);
    ctx.strokeStyle = badgeStroke; ctx.stroke();
    // inner fine ring
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2);
    ctx.strokeStyle = opts.ring ?? 'rgba(255,244,220,0.35)';
    ctx.lineWidth = Math.max(1, r * 0.02); ctx.stroke();
  }
  const u = r * 0.64;
  // handle shaft + hook
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = handle;
  ctx.lineWidth = r * 0.085;
  ctx.beginPath();
  ctx.moveTo(cx, cy - u * 0.42);
  ctx.lineTo(cx, cy + u * 0.52);
  ctx.quadraticCurveTo(cx, cy + u * 0.86, cx + u * 0.30, cy + u * 0.86);
  ctx.stroke();
  // tip
  ctx.beginPath(); ctx.arc(cx, cy - u * 0.52, r * 0.055, 0, Math.PI * 2); ctx.fillStyle = handle; ctx.fill();
  // canopy dome with 4 scallops
  const L = cx - u * 0.90, R = cx + u * 0.90, topY = cy - u * 0.70, baseY = cy - u * 0.05;
  ctx.beginPath();
  ctx.moveTo(L, baseY);
  ctx.bezierCurveTo(L, topY + u * 0.06, cx - u * 0.52, topY - u * 0.14, cx, topY - u * 0.14);
  ctx.bezierCurveTo(cx + u * 0.52, topY - u * 0.14, R, topY + u * 0.06, R, baseY);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const x1 = R - (i * (R - L)) / n;
    const x2 = R - ((i + 1) * (R - L)) / n;
    const mx = (x1 + x2) / 2;
    ctx.quadraticCurveTo(mx, baseY + u * 0.24, x2, baseY);
  }
  ctx.closePath();
  ctx.fillStyle = canopy; ctx.fill();
  // ribs
  ctx.strokeStyle = opts.rib ?? 'rgba(20,90,94,0.28)';
  ctx.lineWidth = Math.max(1.4, r * 0.028);
  ctx.beginPath();
  ctx.moveTo(cx, topY - u * 0.11); ctx.quadraticCurveTo(cx - u * 0.10, cy - u * 0.42, cx - u * 0.46, baseY + u * 0.02); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, topY - u * 0.11); ctx.quadraticCurveTo(cx + u * 0.10, cy - u * 0.42, cx + u * 0.46, baseY + u * 0.02); ctx.stroke();
  // raindrops
  const drawDrop = (dx, dy, s, col) => {
    ctx.save();
    ctx.translate(cx + dx, cy + dy);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, s * 0.15, s * 0.72, s * 1.05, 0, s * 1.05);
    ctx.bezierCurveTo(-s * 0.72, s * 1.05, -s * 0.9, s * 0.15, 0, -s);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.restore();
  };
  drawDrop(u * 0.62, u * 0.36, r * 0.13, drop);
  drawDrop(u * 0.92, u * 0.05, r * 0.085, drop);
  drawDrop(-u * 0.72, u * 0.42, r * 0.09, opts.drop2 ?? PAL.amber);
  // sparkle
  if (sparkle) {
    ctx.fillStyle = sparkle;
    ctx.beginPath();
    const sx = cx + u * 0.78, sy = cy - u * 0.46, sr = r * 0.09;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr2 = i % 2 === 0 ? sr : sr * 0.34;
      const px = sx + Math.cos(a) * rr2, py = sy + Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Builds the hero fascia sign texture: 2856×240 (~11.9:1). */
export function makeFasciaTexture() {
  return new THREE.CanvasTexture(makeFasciaCanvas());
}

export function makeFasciaCanvas() {
  const W = 2856, H = 240;
  const { canvas, ctx } = makeCanvas(W, H);
  // luminous cream lightbox
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(0.5, '#fff2d6');
  bg.addColorStop(1, '#ffe8c0');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // subtle ribs
  for (let y = 0; y < H; y += 6) {
    ctx.fillStyle = 'rgba(180,140,90,0.045)';
    ctx.fillRect(0, y, W, 2);
  }
  // warm glow behind text
  const glow = ctx.createRadialGradient(W * 0.38, H * 0.45, 10, W * 0.38, H * 0.45, W * 0.42);
  glow.addColorStop(0, 'rgba(255,255,255,0.55)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // outer borders
  ctx.strokeStyle = PAL.tealDeep; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
  ctx.strokeStyle = 'rgba(255,244,220,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, W - 40, H - 40);
  // thin stripe accents top/bottom
  ctx.fillStyle = PAL.coral; ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = PAL.teal; ctx.fillRect(0, 0, W, 8);

  // ---- left brand block ----
  drawUmbrellaMark(ctx, 140, 118, 88, { badge: PAL.tealDeep, badgeStroke: PAL.cream, canopy: PAL.cream, drop: PAL.coral, sparkle: PAL.yellow });
  // big Japanese wordmark
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.font = "700 148px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif";
  ctx.fillStyle = 'rgba(15,72,76,0.28)';
  ctx.fillText(BRAND.nameJa, 276, 164);
  const grad = ctx.createLinearGradient(0, 36, 0, 170);
  grad.addColorStop(0, '#196e70');
  grad.addColorStop(0.55, '#0f555a');
  grad.addColorStop(1, '#0d4349');
  ctx.fillStyle = grad;
  spacedText(ctx, BRAND.nameJa, 270, 158, 10, 'left');
  ctx.restore();
  // small seal
  ctx.save();
  ctx.translate(1052, 137); ctx.rotate(-0.08);
  roundRect(ctx, -34, -34, 68, 68, 12); ctx.fillStyle = PAL.coral; ctx.fill();
  ctx.fillStyle = PAL.cream; ctx.font = "700 30px 'Yu Gothic', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('雨', 0, -13); ctx.fillText('宿', 0, 16);
  ctx.restore();

  // divider
  ctx.save();
  ctx.strokeStyle = PAL.coral; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1126, 48); ctx.lineTo(1106, 192); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,106,107,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1152, 48); ctx.lineTo(1132, 192); ctx.stroke();
  ctx.restore();

  // ---- English wordmark + tagline ----
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.font = "700 86px 'Segoe UI', 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = 'rgba(20,70,74,0.25)';
  spacedText(ctx, BRAND.nameEn, 1184, 136, 9, 'left');
  const eg = ctx.createLinearGradient(0, 62, 0, 134);
  eg.addColorStop(0, '#1a7d7c'); eg.addColorStop(1, '#0f5e63');
  ctx.fillStyle = eg;
  const ew = spacedText(ctx, BRAND.nameEn, 1180, 130, 9, 'left');
  // tagline
  ctx.font = "700 38px 'Yu Gothic', 'Meiryo', sans-serif";
  ctx.fillStyle = PAL.tealDeep;
  ctx.fillText(BRAND.tagline, 1186, 194);
  // small underline / wave
  ctx.strokeStyle = PAL.coral; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  const ux = 1186 + 380;
  ctx.moveTo(ux, 180);
  ctx.bezierCurveTo(ux + 16, 170, ux + 30, 170, ux + 44, 180);
  ctx.bezierCurveTo(ux + 58, 190, ux + 72, 190, ux + 86, 180);
  ctx.stroke();
  ctx.fillStyle = 'rgba(22,106,107,0.55)'; ctx.font = "600 24px 'Segoe UI', sans-serif";
  ctx.fillText('SINCE 1998  ·  YOUR NEIGHBORHOOD SHELTER', 1188, 224);
  ctx.restore();

  // ---- right 24H panel ----
  const px = 2214, py = 36, pw = 596, ph = 168;
  ctx.save();
  const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  pg.addColorStop(0, '#1c7d7d'); pg.addColorStop(0.6, '#125e62'); pg.addColorStop(1, '#0e4f55');
  roundRect(ctx, px, py, pw, ph, 30); ctx.fillStyle = pg; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,244,220,0.65)'; ctx.stroke();
  // inner highlight
  roundRect(ctx, px + 9, py + 9, pw - 18, ph - 18, 22); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.stroke();
  // 24H
  ctx.textBaseline = 'middle';
  ctx.font = "800 98px 'Segoe UI', 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillText('24H', px + 48, py + 84);
  const hg = ctx.createLinearGradient(0, py + 20, 0, py + 120);
  hg.addColorStop(0, '#fffdf4'); hg.addColorStop(1, '#ffe3a8');
  ctx.fillStyle = hg; ctx.fillText('24H', px + 44, py + 79);
  // OPEN badge
  ctx.save();
  ctx.translate(px + 414, py + 86);
  ctx.rotate(-0.06);
  roundRect(ctx, -92, -38, 184, 76, 18); ctx.fillStyle = PAL.coral; ctx.fill();
  ctx.fillStyle = '#fff6e6'; ctx.font = "800 50px 'Segoe UI', Arial, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  spacedText(ctx, 'OPEN', 0, 2, 6, 'center');
  ctx.restore();
  // small hours line
  ctx.fillStyle = 'rgba(255,244,220,0.82)'; ctx.font = "700 26px 'Yu Gothic', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('年中無休 ・ 雨の日も営業', px + pw / 2, py + ph - 28);
  ctx.restore();

  // little raindrop flourishes in the empty upper-right of the cream area
  const drops = [[2140, 62, 9, PAL.teal], [2170, 88, 6, PAL.coral], [2124, 94, 5, PAL.amber]];
  for (const [dx, dy, s, c] of drops) {
    ctx.save(); ctx.translate(dx, dy); ctx.beginPath();
    ctx.moveTo(0, -s * 1.4); ctx.bezierCurveTo(s, s * 0.2, s * 0.8, s * 1.5, 0, s * 1.5); ctx.bezierCurveTo(-s * 0.8, s * 1.5, -s, s * 0.2, 0, -s * 1.4);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }
  return canvas;
}

/** Vertical blade-sign texture (256×1024) for the projecting sign at the front-right corner. */
export function makeBladeTexture() { return new THREE.CanvasTexture(makeBladeCanvas()); }

export function makeBladeCanvas() {
  const W = 256, H = 1024;
  const { canvas, ctx } = makeCanvas(W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1b8684'); bg.addColorStop(0.45, '#136668'); bg.addColorStop(1, '#0d4c53');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // glassy stripes
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(0, 120 + i * 210, W, 56);
  }
  // border
  ctx.strokeStyle = PAL.cream; ctx.lineWidth = 10; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(255,138,99,0.9)'; ctx.lineWidth = 5; ctx.strokeRect(22, 22, W - 44, H - 44);
  // top badge
  drawUmbrellaMark(ctx, W / 2, 110, 72, { badge: PAL.coral, badgeStroke: PAL.cream, canopy: PAL.cream, handle: PAL.cream, drop: PAL.tealDeep, sparkle: PAL.yellow });
  // vertical name
  ctx.font = "700 104px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif";
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  verticalText(ctx, BRAND.nameJa, W / 2 + 4, 262 + 4, 104, 14);
  ctx.fillStyle = '#fff8e8';
  verticalText(ctx, BRAND.nameJa, W / 2, 262, 104, 14);
  // 24H badge
  roundRect(ctx, 42, 790, 172, 78, 20); ctx.fillStyle = PAL.coral; ctx.fill();
  ctx.fillStyle = '#fff8e8'; ctx.font = "800 54px 'Segoe UI', Arial, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('24H', W / 2, 831);
  ctx.fillStyle = 'rgba(255,248,232,0.9)'; ctx.font = "700 23px 'Yu Gothic', sans-serif";
  ctx.fillText('年中無休', W / 2, 906);
  ctx.font = "600 17px 'Segoe UI', Arial, sans-serif"; ctx.fillStyle = 'rgba(255,248,232,0.65)';
  spacedText(ctx, 'AMAYADORI', W / 2, 952, 3, 'center');
  // raindrops
  for (const [x, y, s, c] of [[42, 80, 6, PAL.amber], [214, 72, 5, PAL.coral], [38, 960, 5, PAL.tealBright], [212, 985, 7, PAL.amber]]) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    ctx.moveTo(0, -s * 1.4); ctx.bezierCurveTo(s, s * 0.2, s * 0.8, s * 1.5, 0, s * 1.5); ctx.bezierCurveTo(-s * 0.8, s * 1.5, -s, s * 0.2, 0, -s * 1.4);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }
  return canvas;
}

/** Engraved brass plinth nameplate (1600×240). */
export function makePlaqueTexture() {
  const W = 1600, H = 240;
  const { canvas, ctx } = makeCanvas(W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2f2a26'); bg.addColorStop(0.22, '#8a6d3c'); bg.addColorStop(0.45, '#e0bd78'); bg.addColorStop(0.56, '#b08a4c'); bg.addColorStop(0.82, '#6f5730'); bg.addColorStop(1, '#2c241c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // brushed metal streaks
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(255,240,200,' + (0.015 + Math.random() * 0.035) + ')';
    ctx.fillRect(0, Math.random() * H, W, 1 + Math.random() * 2);
  }
  // bevel border
  ctx.strokeStyle = 'rgba(40,30,20,0.8)'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(255,236,190,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(20, 20, W - 40, H - 40);
  // corner screws
  for (const [x, y] of [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]]) {
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = '#4a3a26'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,170,0.55)'; ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 6, y - 5); ctx.lineTo(x + 6, y + 5); ctx.stroke();
  }
  // mark
  drawUmbrellaMark(ctx, 128, 120, 62, { badge: 'rgba(38,32,26,0.88)', badgeStroke: '#e2c07c', canopy: '#f5dca4', handle: '#f5dca4', drop: '#e98a5f', sparkle: '#ffe6a2', ring: 'rgba(255,230,170,0.4)' });
  // main text (engraved dark + highlight offset)
  ctx.textBaseline = 'middle';
  ctx.font = "700 78px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif";
  ctx.fillStyle = 'rgba(255,244,214,0.5)';
  ctx.fillText('雨宿りマート ・ 雨夜の街角', 232, 100);
  ctx.fillStyle = '#241c13';
  ctx.fillText('雨宿りマート ・ 雨夜の街角', 230, 97);
  // English line
  ctx.font = "600 31px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = 'rgba(255,244,214,0.45)';
  ctx.fillText('AMAYADORI MART  —  A RAINY NIGHT CORNER', 234, 174);
  ctx.fillStyle = '#2c2218';
  ctx.fillText('AMAYADORI MART  —  A RAINY NIGHT CORNER', 232, 172);
  // right edition block
  ctx.textAlign = 'right';
  ctx.font = "700 28px Consolas, 'Courier New', monospace";
  ctx.fillStyle = '#2b2117';
  ctx.fillText('1:35  /  No. 035', W - 96, 92);
  ctx.font = "600 22px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = 'rgba(44,34,24,0.85)';
  ctx.fillText('HANDCRAFTED DIORAMA', W - 96, 134);
  ctx.fillText('RAINY SEASON EDITION · 2026', W - 96, 170);
  return canvas;
}

export function makePlaqueMaterial() {
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(makePlaqueTexture()), fog: false });
}

/** Small brand label texture helper for props (vending, bags, etc). Returns a canvas, caller wraps. */
export function makeBrandChipCanvas(w = 512, h = 160, opts = {}) {
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.fillStyle = opts.bg ?? PAL.tealDeep; roundRect(ctx, 0, 0, w, h, h * 0.22); ctx.fill();
  drawUmbrellaMark(ctx, h * 0.52, h * 0.5, h * 0.36, { badge: opts.badge ?? PAL.coral, badgeStroke: PAL.cream, canopy: PAL.cream, drop: PAL.tealDeep, sparkle: PAL.yellow });
  ctx.fillStyle = opts.ink ?? PAL.cream; ctx.font = "700 " + Math.round(h * 0.44) + "px 'Yu Gothic', sans-serif"; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(BRAND.nameJa, h * 0.98, h * 0.46);
  ctx.font = "600 " + Math.round(h * 0.17) + "px 'Segoe UI', sans-serif"; ctx.fillStyle = opts.ink2 ?? 'rgba(255,244,220,0.8)';
  spacedText(ctx, BRAND.nameEn, h * 1.0, h * 0.80, 2, 'left');
  return canvas;
}