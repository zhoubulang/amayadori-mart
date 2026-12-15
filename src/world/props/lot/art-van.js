import { roundRect } from '../../../core/materials.js';
import { PAL, FONT } from '../../../core/palette.js';
import { drawUmbrellaMark } from '../../../graphics/brand.js';
import { rr, label, vlabel, drop, drops, shade, rgba } from './art-util.js';

function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---- side band: teal lower band with brand wordmark ----
export function makeSideBandCanvas() {
  const W = 1600, H = 132;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#227f7e'); g.addColorStop(0.45, '#1c7376'); g.addColorStop(1, '#12575c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sheen
  const sh = ctx.createLinearGradient(0, 0, W, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0.1)'); sh.addColorStop(0.25, 'rgba(255,255,255,0)'); sh.addColorStop(0.6, 'rgba(255,255,255,0.08)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ff8a63'; ctx.fillRect(0, 4, W, 6);
  ctx.fillStyle = '#ffe0a8'; ctx.fillRect(0, H - 9, W, 5);
  // mark
  drawUmbrellaMark(ctx, 78, 68, 46, { badge: '#ffd76a', badgeStroke: '#fff4dc', canopy: '#12575c', handle: '#12575c', drop: '#ff8a63', sparkle: '#fff4dc' });
  label(ctx, 'あまやどり', 140, 90, { font: "700 72px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif", fill: '#fff8ea', spacing: 5 });
  label(ctx, 'AMAYADORI MART', 550, 86, { font: "800 40px 'Segoe UI', 'Trebuchet MS', sans-serif", fill: '#fff4dc', spacing: 8 });
  label(ctx, '雨の日も、あったか。', 1064, 84, { font: "700 36px 'Yu Gothic', sans-serif", fill: '#ffd76a', spacing: 2 });
  rr(ctx, 1402, 34, 164, 64, 32, '#ff8a63', '#fff4dc', 4);
  label(ctx, '配達車', 1484, 79, { font: "700 38px 'Yu Gothic', sans-serif", fill: '#fff8ea', align: 'center', spacing: 4 });
  drops(ctx, [[1348, 46, 7, 0.2], [1370, 86, 4, 0.2], [18, 100, 5, 0.2]], 'rgba(255,244,220,0.6)');
  // top/bottom dark edges
  ctx.fillStyle = 'rgba(8,20,26,0.35)'; ctx.fillRect(0, 0, W, 3); ctx.fillRect(0, H - 3, W, 3);
  return c;
}

// ---- side windows (transparent, alpha-tested) ----
export function makeSideWindowsCanvas(flip = false) {
  const W = 1600, H = 320;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  // +X side plane maps u=0 to the rear; -X side maps u=0 to the front.
  const zx = flip ? (z) => ((1.36 - z) / 2.66) * W : (z) => ((z + 1.30) / 2.66) * W;
  const yy = (y) => ((1.60 - y) / 0.56) * H;
  const pane = (z0, z1, y0, y1, inner) => {
    const xa = zx(z0), xb = zx(z1);
    const x = Math.min(xa, xb), w = Math.abs(xb - xa);
    const ya = yy(y1), yb = yy(y0);
    const y = Math.min(ya, yb), h = Math.abs(yb - ya);
    // rubber frame
    rr(ctx, x - 7, y - 7, w + 14, h + 14, 30, '#171a24');
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 27, '#3a4050');
    ctx.save();
    roundRect(ctx, x, y, w, h, 24); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#263b5c'); g.addColorStop(0.45, '#162640'); g.addColorStop(1, '#0e182c');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    // interior hint: seats
    ctx.fillStyle = 'rgba(64,80,112,0.75)';
    ctx.beginPath(); ctx.roundRect(x + w * 0.14, y + h * 0.55, w * 0.26, h * 0.6, 16); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + w * 0.58, y + h * 0.58, w * 0.26, h * 0.6, 16); ctx.fill();
    ctx.fillStyle = 'rgba(30,40,62,0.8)';
    ctx.beginPath(); ctx.roundRect(x + w * 0.19, y + h * 0.5, w * 0.15, h * 0.22, 10); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + w * 0.63, y + h * 0.53, w * 0.15, h * 0.22, 10); ctx.fill();
    // interior warm glow (store lights reflecting inside)
    const wg = ctx.createRadialGradient(x + w * 0.7, y + h * 0.9, 5, x + w * 0.7, y + h * 0.9, w * 0.5);
    wg.addColorStop(0, 'rgba(255,196,120,0.32)'); wg.addColorStop(1, 'rgba(255,196,120,0)');
    ctx.fillStyle = wg; ctx.fillRect(x, y, w, h);
    if (inner) inner(ctx, x, y, w, h);
    // reflections: diagonal bands
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath(); ctx.moveTo(x + w * 0.12, y); ctx.lineTo(x + w * 0.3, y); ctx.lineTo(x + w * 0.08, y + h); ctx.lineTo(x - w * 0.1, y + h); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.16;
    ctx.beginPath(); ctx.moveTo(x + w * 0.46, y); ctx.lineTo(x + w * 0.56, y); ctx.lineTo(x + w * 0.34, y + h); ctx.lineTo(x + w * 0.24, y + h); ctx.closePath(); ctx.fill();
    ctx.restore();
    // top inner shadow
    const sh = ctx.createLinearGradient(0, y, 0, y + 26);
    sh.addColorStop(0, 'rgba(4,8,16,0.65)'); sh.addColorStop(1, 'rgba(4,8,16,0)');
    ctx.fillStyle = sh; ctx.fillRect(x, y, w, 26);
    ctx.restore();
    // glass edge highlight
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 20, null, 'rgba(190,220,255,0.22)', 3);
  };
  pane(-1.25, -0.66, 1.08, 1.56, (ctx, x, y, w, h) => {
    // steering wheel arc hint
    ctx.strokeStyle = 'rgba(40,46,62,0.9)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 1.05, h * 0.38, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  });
  pane(-0.52, 0.36, 1.08, 1.56, (ctx, x, y, w, h) => {
    // small shop sticker on the glass
    ctx.save(); ctx.translate(x + w * 0.74, y + h * 0.8); ctx.rotate(-0.06);
    rr(ctx, -62, -20, 124, 40, 10, 'rgba(255,244,220,0.94)', '#1a6f70', 3);
    label(ctx, 'あまやどり', 0, 8, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#1a6f70', align: 'center', spacing: 1 });
    ctx.restore();
  });
  pane(0.47, 1.33, 1.08, 1.56, (ctx, x, y, w, h) => {
    ctx.save(); ctx.translate(x + w * 0.82, y + h * 0.72); ctx.rotate(0.08);
    ctx.fillStyle = 'rgba(255,138,99,0.92)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 2, 15, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 14); ctx.stroke();
    ctx.restore();
  });
  return c;
}

// ---- rear window ----
export function makeRearWindowCanvas() {
  const W = 1024, H = 420;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  const x = 54, y = 34, w = W - 108, h = H - 68;
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 46, '#161923');
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 40, '#3c4354');
  ctx.save(); roundRect(ctx, x, y, w, h, 34); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1b2f50'); g.addColorStop(0.42, '#0f1d35'); g.addColorStop(1, '#081120');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // interior: parcel shelf + headrests
  ctx.fillStyle = 'rgba(38,48,72,0.9)'; ctx.fillRect(x, y + h * 0.76, w, h * 0.24);
  ctx.fillStyle = 'rgba(30,40,62,0.95)';
  ctx.beginPath(); ctx.roundRect(x + w * 0.16, y + h * 0.5, w * 0.19, h * 0.32, 22); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + w * 0.63, y + h * 0.5, w * 0.19, h * 0.32, 22); ctx.fill();
  // warm interior glow from store (kept low so the glass stays dark)
  const wg = ctx.createRadialGradient(x + w * 0.38, y + h * 1.0, 10, x + w * 0.38, y + h * 1.0, w * 0.34);
  wg.addColorStop(0, 'rgba(255,190,110,0.3)'); wg.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = wg; ctx.fillRect(x, y, w, h);
  // dangling charm (little umbrella)
  ctx.strokeStyle = 'rgba(255,220,160,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + 46); ctx.stroke();
  ctx.save(); ctx.translate(x + w * 0.5, y + 62);
  ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 1, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 10); ctx.stroke();
  ctx.restore();
  // reflections
  ctx.save(); ctx.globalAlpha = 0.36; ctx.fillStyle = '#cfe4ff';
  ctx.beginPath(); ctx.moveTo(x + w * 0.14, y); ctx.lineTo(x + w * 0.34, y); ctx.lineTo(x + w * 0.1, y + h); ctx.lineTo(x - w * 0.06, y + h); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.beginPath(); ctx.moveTo(x + w * 0.56, y); ctx.lineTo(x + w * 0.66, y); ctx.lineTo(x + w * 0.44, y + h); ctx.lineTo(x + w * 0.34, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
  // center seam for twin doors
  ctx.fillStyle = '#12151e'; ctx.fillRect(x + w * 0.5 - 6, y, 12, h);
  ctx.fillStyle = 'rgba(140,160,190,0.35)'; ctx.fillRect(x + w * 0.5 - 9, y, 2, h); ctx.fillRect(x + w * 0.5 + 7, y, 2, h);
  // store sticker on the glass
  ctx.save(); ctx.translate(x + w * 0.2, y + h * 0.84); ctx.rotate(-0.02);
  label(ctx, '雨の日も、あったか。', 0, 0, { font: "700 28px 'Yu Gothic', sans-serif", fill: 'rgba(255,244,220,0.8)', spacing: 2 });
  ctx.restore();
  // top shadow
  const sh = ctx.createLinearGradient(0, y, 0, y + 44);
  sh.addColorStop(0, 'rgba(2,6,14,0.7)'); sh.addColorStop(1, 'rgba(2,6,14,0)');
  ctx.fillStyle = sh; ctx.fillRect(x, y, w, 44);
  ctx.restore();
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 28, null, 'rgba(190,220,255,0.2)', 4);
  return c;
}

// ---- front windshield ----
export function makeWindshieldCanvas() {
  const W = 900, H = 420;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  const x = 36, y = 28, w = W - 72, h = H - 56;
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 42, '#161923');
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 36, '#3c4354');
  ctx.save(); roundRect(ctx, x, y, w, h, 30); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#324e78'); g.addColorStop(0.5, '#1b2c48'); g.addColorStop(1, '#0d1729');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // dashboard + steering wheel
  ctx.fillStyle = 'rgba(28,34,48,0.95)';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.74); ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.64, x + w, y + h * 0.74); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,132,156,0.8)'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.86, h * 0.22, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  // rearview mirror
  ctx.fillStyle = 'rgba(20,24,34,0.9)'; ctx.beginPath(); ctx.roundRect(x + w * 0.44, y + 14, w * 0.16, 26, 12); ctx.fill();
  // reflections
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#d4e6ff';
  ctx.beginPath(); ctx.moveTo(x + w * 0.14, y); ctx.lineTo(x + w * 0.34, y); ctx.lineTo(x + w * 0.08, y + h); ctx.lineTo(x - w * 0.08, y + h); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.beginPath(); ctx.moveTo(x + w * 0.52, y); ctx.lineTo(x + w * 0.62, y); ctx.lineTo(x + w * 0.38, y + h); ctx.lineTo(x + w * 0.28, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
  // delivery sticker
  ctx.save(); ctx.translate(x + w * 0.87, y + h * 0.82); ctx.rotate(0.07);
  ctx.fillStyle = 'rgba(255,244,220,0.95)'; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1a6f70'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.stroke();
  drawUmbrellaMark(ctx, 0, 0, 30, { badge: null, canopy: '#1a6f70', handle: '#1a6f70', drop: '#ff8a63', sparkle: '#ffd76a', rib: 'rgba(255,255,255,0.4)' });
  ctx.restore();
  const sh = ctx.createLinearGradient(0, y, 0, y + 40);
  sh.addColorStop(0, 'rgba(2,6,14,0.6)'); sh.addColorStop(1, 'rgba(2,6,14,0)');
  ctx.fillStyle = sh; ctx.fillRect(x, y, w, 40);
  ctx.restore();
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 24, null, 'rgba(190,220,255,0.2)', 4);
  return c;
}

// ---- delivery badge decal for the side ----
export function makeDeliveryDecalCanvas() {
  const W = 1024, H = 256;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  // badge
  ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.arc(132, 128, 104, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(132, 128, 98, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,244,220,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(132, 128, 84, 0, Math.PI * 2); ctx.stroke();
  drawUmbrellaMark(ctx, 132, 128, 76, { badge: null, canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a', rib: 'rgba(255,244,220,0.55)' });
  label(ctx, '雨宿りマート 配達車', 270, 130, { font: "700 84px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif", fill: '#176a6c', spacing: 4 });
  label(ctx, 'AMAYADORI MART ・ DELIVERY', 276, 194, { font: "800 35px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 6 });
  label(ctx, '雨の日も、あったか。', 274, 70, { font: "700 44px 'Yu Gothic', sans-serif", fill: '#2f9d96', spacing: 3 });
  drops(ctx, [[960, 60, 11, 0.2], [990, 104, 7, 0.2], [940, 122, 6, 0.2]], '#ff8a63');
  return c;
}

// ---- kei licence plate ----
export function makePlateCanvas() {
  const W = 640, H = 300;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f7d873'); g.addColorStop(0.5, '#f0cb5a'); g.addColorStop(1, '#dfb53f');
  rr(ctx, 0, 0, W, H, 34, g, '#2a2f24', 14);
  rr(ctx, 18, 18, W - 36, H - 36, 22, null, 'rgba(255,248,220,0.65)', 4);
  // bolts
  for (const [bx, by] of [[44, 44], [W - 44, 44]]) {
    ctx.fillStyle = '#c9a25c'; ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(bx - 3, by - 3, 4, 0, Math.PI * 2); ctx.fill();
  }
  // top: region + class number
  label(ctx, '雨宿 3508', W / 2, 118, { font: "700 82px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#232a20', align: 'center', spacing: 6 });
  ctx.fillStyle = 'rgba(35,42,32,0.55)'; ctx.fillRect(92, 142, W - 184, 5);
  // bottom: hiragana + serial
  label(ctx, 'あまやどり 35-08', W / 2, 240, { font: "700 76px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#232a20', align: 'center', spacing: 2 });
  // tiny rain-drop mark & "AMAYADORI" microtext
  label(ctx, 'AMAYADORI  ·  SHINJUKU', W / 2, 276, { font: "800 17px 'Segoe UI', sans-serif", fill: 'rgba(35,42,32,0.6)', align: 'center', spacing: 5 });
  // gloss
  const sh = ctx.createLinearGradient(0, 0, W, H);
  sh.addColorStop(0, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  return c;
}

// ---- tail light lenses ----
export function makeTailLensCanvas() {
  const W = 128, H = 256;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  rr(ctx, 0, 0, W, H, 36, '#7a1d1c');
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 4, W / 2, H * 0.5, H * 0.62);
  g.addColorStop(0, '#fff0c8'); g.addColorStop(0.24, '#ffb070'); g.addColorStop(0.6, '#ff5c3e'); g.addColorStop(1, '#c92c26');
  rr(ctx, 8, 8, W - 16, H - 16, 30, g);
  // ribbing
  ctx.strokeStyle = 'rgba(255,220,180,0.28)'; ctx.lineWidth = 4;
  for (let y = 36; y < H - 30; y += 26) { ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(W - 18, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(W * 0.32, H * 0.24, 10, 26, -0.2, 0, Math.PI * 2); ctx.fill();
  return c;
}

export function makeTailAmberCanvas() {
  const W = 128, H = 80;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  rr(ctx, 0, 0, W, H, 22, '#5a3a14');
  const g = ctx.createRadialGradient(W / 2, H * 0.5, 2, W / 2, H * 0.5, W * 0.62);
  g.addColorStop(0, '#fff2c0'); g.addColorStop(0.45, '#ffc050'); g.addColorStop(1, '#d97a1e');
  rr(ctx, 7, 7, W - 14, H - 14, 18, g);
  return c;
}

// ---- front grille ----
export function makeGrilleCanvas() {
  const W = 512, H = 128;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  rr(ctx, 0, 0, W, H, 26, '#1b2330', '#8a94a8', 6);
  rr(ctx, 10, 10, W - 20, H - 20, 18, '#121a26');
  for (let i = 0; i < 3; i++) {
    const y = 34 + i * 24;
    const g = ctx.createLinearGradient(0, y, 0, y + 10);
    g.addColorStop(0, '#d6dde8'); g.addColorStop(0.5, '#8b95a8'); g.addColorStop(1, '#4a5366');
    rr(ctx, 26, y, W - 52, 10, 5, g);
  }
  ctx.fillStyle = '#1b2330'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a25c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W / 2, H / 2, 36, 0, Math.PI * 2); ctx.stroke();
  drawUmbrellaMark(ctx, W / 2, H / 2, 27, { badge: null, canopy: '#ffe0a8', handle: '#ffe0a8', drop: '#ff8a63', sparkle: '#ffd76a', rib: 'rgba(30,35,48,0.5)' });
  label(ctx, 'AMAYADORI', W - 22, 34, { font: "800 15px 'Segoe UI', sans-serif", fill: 'rgba(255,224,170,0.65)', align: 'right', spacing: 3 });
  return c;
}

// ---- cargo crate mark ----
export function makeCrateMarkCanvas() {
  const W = 512, H = 200;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a9a94'); g.addColorStop(1, '#166a6b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#ffe0a8'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, W - 16, H - 16);
  drawUmbrellaMark(ctx, 80, 100, 56, { badge: '#ffd76a', badgeStroke: '#fff4dc', canopy: '#166a6b', handle: '#166a6b', drop: '#ff8a63', sparkle: '#fff4dc' });
  label(ctx, 'あまやどり', 156, 94, { font: "700 60px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', spacing: 4 });
  label(ctx, 'DELIVERY ・ 取扱注意', 160, 148, { font: "800 25px 'Segoe UI', 'Yu Gothic', sans-serif", fill: '#ffd76a', spacing: 3 });
  return c;
}

// ---- roof wet sheen ----
export function makeRoofSheenCanvas() {
  const W = 512, H = 512;
  const c = canvasOf(W, H); const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  // broad cool sky reflection
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(180,215,255,0.42)'); g.addColorStop(0.3, 'rgba(180,215,255,0.06)'); g.addColorStop(0.55, 'rgba(180,215,255,0.26)'); g.addColorStop(0.7, 'rgba(180,215,255,0.02)'); g.addColorStop(1, 'rgba(180,215,255,0.2)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rain beads / streaks
  for (let i = 0; i < 42; i++) {
    const x = ((i * 173 + 41) % W), y = ((i * 97 + 13) % H);
    ctx.fillStyle = 'rgba(230,244,255,' + (0.18 + ((i * 7) % 10) / 40) + ')';
    ctx.beginPath(); ctx.ellipse(x, y, 2 + (i % 4), 4 + (i % 6) * 2.2, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}
