import * as THREE from 'three';
import { WORLD, STORE } from '../core/layout.js';
import { PAL } from '../core/palette.js';
import { toon, basic, glow, withOutline, makeCanvasTexture, roundRect, blobShadow, makeCanvas } from '../core/materials.js';
import { makePlaqueTexture } from '../graphics/brand.js';
import { createWetMaterial } from '../core/wetground.js';

let reflectionRef = null;
export function setBaseReflection(reflection) { reflectionRef = reflection; }

const W = 23;
const H23 = 11.5;
const px = (x, size) => ((x + H23) / W) * size;
const pz = (z, size) => ((z + H23) / W) * size;

// ---------------------------------------------------------------------------
// Canvas2D top-down maps (flipY:false so canvas x→u, y→v; y grows with +z)
// ---------------------------------------------------------------------------

function makeAsphaltCanvas(seed = 1, tone = 0) {
  const c = makeCanvas(512, 512);
  const g = c.ctx;
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  g.fillStyle = tone === 0 ? '#495168' : '#3e465b';
  g.fillRect(0, 0, 512, 512);
  // large soft tonal patches (wrapped roughly by drawing 3x3)
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 30 + rnd() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const light = rnd() > 0.5;
    gr.addColorStop(0, light ? 'rgba(126,136,160,0.16)' : 'rgba(22,26,40,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // aggregate speckles
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * 512, y = rnd() * 512;
    const r = 0.4 + rnd() * 1.2;
    const l = rnd();
    g.fillStyle = l > 0.72 ? 'rgba(170,180,200,' + (0.10 + rnd() * 0.25) + ')' : (l > 0.4 ? 'rgba(20,23,36,' + (0.15 + rnd() * 0.3) + ')' : 'rgba(90,100,124,' + (0.10 + rnd() * 0.2) + ')');
    g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
  }
  // hairline cracks
  g.strokeStyle = 'rgba(22,25,38,0.32)'; g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    let x = rnd() * 512, y = rnd() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += (rnd() - 0.5) * 44; y += (rnd() - 0.5) * 44; g.lineTo(x, y); }
    g.stroke();
  }
  return c.canvas;
}

function makePavingCanvas() {
  // 1024² = 2.4 m × 2.4 m → 4×4 slabs (0.6 m each)
  const S = 1024, N = 4, cell = S / N;
  const c = makeCanvas(S, S);
  const g = c.ctx;
  let s = 1337;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  g.fillStyle = '#394154'; g.fillRect(0, 0, S, S);
  const cols = ['#7c879e', '#748097', '#838ea5', '#6e7a92'];
  for (let iy = 0; iy < N; iy++) {
    for (let ix = 0; ix < N; ix++) {
      const x = ix * cell + 5, y = iy * cell + 5, w = cell - 10, h = cell - 10;
      g.fillStyle = cols[(ix * 3 + iy * 5 + Math.floor(rnd() * 2)) % cols.length];
      // soften slab
      roundRect(g, x, y, w, h, 7); g.fill();
      const gr = g.createLinearGradient(x, y, x + w, y + h);
      gr.addColorStop(0, 'rgba(255,255,255,0.10)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.0)');
      gr.addColorStop(1, 'rgba(0,0,0,0.14)');
      g.fillStyle = gr; g.fill();
      // speckle / wet stain
      for (let k = 0; k < 42; k++) {
        const sx = x + rnd() * w, sy = y + rnd() * h;
        g.fillStyle = rnd() > 0.5 ? 'rgba(30,36,52,0.14)' : 'rgba(210,220,240,0.10)';
        g.beginPath(); g.arc(sx, sy, 0.6 + rnd() * 1.6, 0, 6.283); g.fill();
      }
      const st = g.createRadialGradient(x + rnd() * w, y + rnd() * h, 2, x + w * 0.5, y + h * 0.5, w * 0.7);
      st.addColorStop(0, 'rgba(25,30,45,0.16)'); st.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = st; g.fillRect(x, y, w, h);
    }
  }
  // tiny joint edge highlights
  g.strokeStyle = 'rgba(185,198,225,0.16)'; g.lineWidth = 2;
  for (let i = 0; i <= N; i++) {
    g.beginPath(); g.moveTo(0, i * cell + 3); g.lineTo(S, i * cell + 3); g.stroke();
    g.beginPath(); g.moveTo(i * cell + 3, 0); g.lineTo(i * cell + 3, S); g.stroke();
  }
  return c.canvas;
}

function drawTextWorld(g, size, text, x, z, fontPx, { color = '#f4f1e6', alpha = 0.9, rot = 0, spacing = 0, align = 'center' } = {}) {
  g.save();
  g.translate(px(x, size), pz(z, size));
  g.rotate(rot);
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.font = "700 " + fontPx + "px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif";
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const chars = Array.from(text);
  let total = 0;
  const ws = chars.map((ch) => { const w = g.measureText(ch).width; total += w; return w; });
  total += spacing * (chars.length - 1);
  let cx = -total / 2;
  chars.forEach((ch, i) => { g.fillText(ch, cx + ws[i] / 2, 0); cx += ws[i] + spacing; });
  g.restore();
}

/** Road paint + gutter + grates + manholes, 2048² over the 23 m content square. */
function makeRoadMarksCanvas() {
  const S = 2048;
  const c = makeCanvas(S, S);
  const g = c.ctx;
  const X = (x) => px(x, S), Z = (z) => pz(z, S);
  const m = S / W;

  // ---- gutter strips (concrete band with dark wet channel + grates) ----
  const drawGutterH = (x0, x1, zc) => {
    g.fillStyle = 'rgba(96,104,122,0.94)';
    g.fillRect(X(x0), Z(zc - 0.19), (x1 - x0) * m, 0.38 * m);
    g.fillStyle = 'rgba(44,50,64,0.92)';
    g.fillRect(X(x0), Z(zc - 0.055), (x1 - x0) * m, 0.11 * m);
    // joints
    for (let x = Math.ceil(x0); x < x1; x += 1.0) {
      g.fillStyle = 'rgba(43,50,64,0.55)';
      g.fillRect(X(x), Z(zc - 0.19), 2, 0.38 * m);
    }
    // highlight lip
    g.fillStyle = 'rgba(206,214,232,0.22)';
    g.fillRect(X(x0), Z(zc - 0.21), (x1 - x0) * m, 3);
    g.fillStyle = 'rgba(14,17,26,0.45)';
    g.fillRect(X(x0), Z(zc + 0.19), (x1 - x0) * m, 4);
  };
  const drawGutterV = (z0, z1, xc) => {
    g.fillStyle = 'rgba(96,104,122,0.94)';
    g.fillRect(X(xc - 0.19), Z(z0), 0.38 * m, (z1 - z0) * m);
    g.fillStyle = 'rgba(44,50,64,0.92)';
    g.fillRect(X(xc - 0.055), Z(z0), 0.11 * m, (z1 - z0) * m);
    for (let z = Math.ceil(z0); z < z1; z += 1.0) {
      g.fillStyle = 'rgba(43,50,64,0.55)';
      g.fillRect(X(xc - 0.19), Z(z), 0.38 * m, 2);
    }
    g.fillStyle = 'rgba(206,214,232,0.22)';
    g.fillRect(X(xc - 0.21), Z(z0), 3, (z1 - z0) * m);
    g.fillStyle = 'rgba(14,17,26,0.45)';
    g.fillRect(X(xc + 0.19), Z(z0), 4, (z1 - z0) * m);
  };
  // front gutter along z≈6.19 from x -11.5..3.8; right gutter along x≈6.19
  drawGutterH(-11.5, 3.82, 6.19);
  drawGutterV(-11.5, 3.82, 6.19);
  // corner arc gutter (concrete band radius 2.2..2.58)
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = 'rgba(96,104,122,0.94)'; g.lineWidth = 0.38 * m;
  g.beginPath(); g.arc(X(3.8), Z(3.8), 2.39 * m, 0, Math.PI / 2); g.stroke();
  g.strokeStyle = 'rgba(44,50,64,0.92)'; g.lineWidth = 0.11 * m;
  g.beginPath(); g.arc(X(3.8), Z(3.8), 2.33 * m, 0, Math.PI / 2); g.stroke();
  g.restore();

  // ---- drain grates ----
  const grate = (x, z, alongX = true) => {
    const w = alongX ? 0.62 : 0.34, h = alongX ? 0.34 : 0.62;
    g.save();
    g.translate(X(x), Z(z));
    roundRect(g, (-w / 2) * m, (-h / 2) * m, w * m, h * m, 5);
    g.fillStyle = '#222938'; g.fill();
    g.strokeStyle = 'rgba(150,162,184,0.8)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(8,10,16,0.9)';
    const n = alongX ? 7 : 4;
    for (let i = 0; i < n; i++) {
      if (alongX) g.fillRect(((-w / 2 + 0.06 + i * 0.075) * m), (-h / 2 + 0.05) * m, 0.028 * m, (h - 0.1) * m);
      else g.fillRect((-w / 2 + 0.05) * m, ((-h / 2 + 0.06 + i * 0.075) * m), (w - 0.1) * m, 0.028 * m);
    }
    g.restore();
  };
  grate(-4.9, 6.19, true); grate(1.55, 6.19, true); grate(6.19, -2.7, false); grate(6.19, 1.5, false);

  // ---- crosswalks ----
  const stripe = (x0, z0, x1, z1, alpha = 0.9) => {
    g.fillStyle = 'rgba(244,240,226,' + alpha + ')';
    g.fillRect(X(x0), Z(z0), (x1 - x0) * m, (z1 - z0) * m);
  };
  // front crosswalk: corridor x [-0.2, 2.8], stripes repeated in z
  {
    const x0 = -0.2, x1 = 2.8;
    let z = 6.25;
    while (z < 10.64) {
      stripe(x0, z, x1, Math.min(z + 0.46, 10.65), 0.92);
      z += 0.88;
    }
  }
  // right crosswalk: corridor z [1.0, 3.6], stripes repeated in x
  {
    const z0 = 1.0, z1 = 3.6;
    let x = 6.25;
    while (x < 10.64) {
      stripe(x, z0, Math.min(x + 0.46, 10.65), z1, 0.92);
      x += 0.88;
    }
  }

  // ---- road edge lines & stop lines ----
  const edge = (x0, z0, x1, z1, alpha = 0.6, col = '244,240,226') => {
    g.fillStyle = 'rgba(' + col + ',' + alpha + ')';
    g.fillRect(X(x0), Z(z0), (x1 - x0) * m, (z1 - z0) * m);
  };
  edge(-11.5, 10.56, 10.62, 10.68, 0.55);
  edge(-11.5, 6.42, -1.15, 6.53, 0.5);
  edge(3.35, 6.42, 3.75, 6.53, 0.5);
  edge(10.56, -11.5, 10.68, 0.72, 0.55);
  edge(6.42, -11.5, 6.53, 0.72, 0.5);
  edge(6.42, 3.9, 6.53, 4.4, 0.5);
  // stop lines
  edge(-1.05, 6.38, -0.83, 10.66, 0.82);
  edge(6.36, 4.42, 10.66, 4.64, 0.82);
  // small painted arrow on front road pointing toward the crosswalk (+X)
  g.save();
  g.translate(X(-4.7), Z(8.15));
  g.fillStyle = 'rgba(244,240,226,0.7)';
  g.beginPath();
  g.moveTo(-1.15 * m, -0.08 * m); g.lineTo(0.35 * m, -0.08 * m); g.lineTo(0.35 * m, -0.26 * m); g.lineTo(1.0 * m, 0); g.lineTo(0.35 * m, 0.26 * m); g.lineTo(0.35 * m, 0.08 * m); g.lineTo(-1.15 * m, 0.08 * m);
  g.closePath(); g.fill();
  g.restore();
  // 止まれ on the front road (reads from the front camera)
  drawTextWorld(g, S, '止まれ', 4.7, 8.7, 92, { color: '#f4f1e6', alpha: 0.86, spacing: 8 });
  // 止まれ on right road, rotated to read along the lane
  drawTextWorld(g, S, '止まれ', 8.42, 5.35, 88, { color: '#f4f1e6', alpha: 0.84, rot: 0, spacing: 8 });

  // ---- manhole covers ----
  const manhole = (x, z, r) => {
    g.save();
    g.translate(X(x), Z(z));
    g.beginPath(); g.arc(0, 0, r * m, 0, 6.283); g.fillStyle = '#2c3345'; g.fill();
    g.lineWidth = 0.035 * m; g.strokeStyle = '#687389'; g.stroke();
    g.beginPath(); g.arc(0, 0, (r - 0.07) * m, 0, 6.283); g.lineWidth = 0.02 * m; g.strokeStyle = 'rgba(150,162,185,0.55)'; g.stroke();
    for (let ring = 1; ring <= 2; ring++) {
      g.beginPath(); g.arc(0, 0, (r * 0.3 * ring) * m, 0, 6.283); g.strokeStyle = 'rgba(120,132,154,0.45)'; g.lineWidth = 0.022 * m; g.stroke();
    }
    for (let a = 0; a < 8; a++) {
      g.save(); g.rotate(a * Math.PI / 4);
      g.fillStyle = 'rgba(120,132,154,0.38)';
      g.fillRect(0.1 * r * m, -0.018 * m, 0.68 * r * m, 0.036 * m);
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 0.1 * m, 0, 6.283); g.fillStyle = '#1c2231'; g.fill();
    g.restore();
  };
  manhole(4.35, 7.2, 0.34);
  manhole(8.9, 2.05, 0.31);
  manhole(-6.9, 8.7, 0.3);

  // subtle wear speckles over paint
  g.globalCompositeOperation = 'destination-out';
  let seed = 77;
  const rr = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 1500; i++) {
    const x = rr() * S, y = rr() * S;
    g.fillStyle = 'rgba(0,0,0,' + (0.06 + rr() * 0.14) + ')';
    g.beginPath(); g.arc(x, y, 0.7 + rr() * 2.2, 0, 6.283); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return c.canvas;
}

/** Parking bay marks, 1024² over 23 m. */
function makeLotMarksCanvas() {
  const S = 1024, m = S / W;
  const c = makeCanvas(S, S);
  const g = c.ctx;
  const X = (x) => px(x, S), Z = (z) => pz(z, S);
  g.fillStyle = 'rgba(242,238,224,0.86)';
  // bay dividers
  for (const x of [-8.9, -5.9, -2.9]) {
    g.fillRect(X(x) - 0.065 * m, Z(2.42), 0.13 * m, (5.78 - 2.42) * m);
  }
  // short end ticks
  for (const x of [-8.9, -2.9]) {
    g.fillRect(X(x) + (x < -5 ? 0.065 : -0.065) * m - 0.1 * m, Z(2.42), 0.2 * m, 0.13 * m);
  }
  // numbers
  const num = (txt, x, z) => {
    g.save();
    g.translate(X(x), Z(z));
    g.fillStyle = 'rgba(242,238,224,0.82)';
    g.font = "800 " + Math.round(0.72 * m) + "px 'Segoe UI', Arial, sans-serif";
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 0, 0);
    g.restore();
  };
  num('1', -7.42, 5.32);
  num('2', -4.42, 5.32);
  // P mark near entry
  g.save();
  g.translate(X(-8.48), Z(2.78));
  g.fillStyle = 'rgba(242,238,224,0.7)';
  g.font = "800 " + Math.round(0.6 * m) + "px 'Segoe UI', Arial, sans-serif";
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('P', 0, 0);
  g.restore();
  // a few wear flecks
  g.globalCompositeOperation = 'destination-out';
  let seed = 19;
  const rr = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 220; i++) {
    g.fillStyle = 'rgba(0,0,0,' + (0.1 + rr() * 0.3) + ')';
    g.beginPath(); g.arc(rr() * S, rr() * S, 0.7 + rr() * 2.2, 0, 6.283); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return c.canvas;
}

/** Puddle map: R channel = puddle strength. 1024² over 23 m, linear. */
function makeWaterCanvas() {
  const S = 1024, m = S / W;
  const c = makeCanvas(S, S);
  const g = c.ctx;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const blob = (x, z, rx, rz, a = 0.95, rot = 0) => {
    g.save();
    g.translate(px(x, S), pz(z, S));
    g.rotate(rot);
    g.scale((rx * m) / 100, (rz * m) / 100);
    const gr = g.createRadialGradient(0, 0, 6, 0, 0, 100);
    gr.addColorStop(0, 'rgba(255,255,255,' + a + ')');
    gr.addColorStop(0.45, 'rgba(255,255,255,' + (a * 0.82) + ')');
    gr.addColorStop(0.8, 'rgba(255,255,255,' + (a * 0.28) + ')');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, 100, 0, 6.283); g.fill();
    g.restore();
  };
  // road puddles
  blob(5.1, 8.6, 2.3, 1.35, 0.95, 0.15);
  blob(8.7, 5.5, 1.7, 1.2, 0.9, -0.35);
  blob(8.3, 8.3, 1.7, 1.3, 0.9, 0.3);
  blob(-4.9, 8.7, 1.9, 1.15, 0.92, -0.1);
  blob(-8.8, 8.4, 1.5, 1.1, 0.85, 0.2);
  blob(-0.9, 7.0, 1.0, 0.7, 0.75, 0.2);
  blob(2.2, 9.9, 1.1, 0.7, 0.7, 0.0);
  blob(8.6, 0.4, 1.2, 1.0, 0.8, 0.2);
  blob(8.5, -5.3, 1.25, 1.0, 0.8, -0.2);
  blob(-8.9, 7.1, 1.0, 0.6, 0.7, 0.1);
  // parking
  blob(-4.35, 4.25, 1.45, 1.55, 1.0, 0.1);
  blob(-4.0, 5.35, 0.95, 0.7, 0.85, 0.1);
  blob(-7.7, 5.0, 0.95, 0.85, 0.8, 0.0);
  blob(-6.1, 5.45, 0.85, 0.6, 0.7, 0.0);
  // sidewalk
  blob(1.35, 2.35, 0.95, 0.6, 0.85, 0.1);
  blob(4.15, 2.65, 0.85, 0.7, 0.82, 0.0);
  blob(4.05, 0.95, 0.6, 0.6, 0.72, 0.0);
  blob(-9.8, 1.95, 0.95, 0.7, 0.8, 0.2);
  blob(-2.2, 2.6, 0.9, 0.55, 0.72, 0.0);
  blob(5.4, 5.55, 0.85, 0.65, 0.8, 0.3);
  // alley & back lot
  blob(-8.75, -2.2, 0.85, 1.9, 0.9, 0.05);
  blob(-8.7, -7.9, 0.9, 1.3, 0.8, 0.0);
  blob(-3.4, -8.2, 1.7, 1.2, 0.9, 0.15);
  blob(-5.8, -7.3, 0.9, 0.7, 0.75, 0.0);
  blob(1.2, -8.6, 1.0, 0.7, 0.72, 0.0);
  // far sidewalk
  blob(8.2, 11.2, 0.9, 0.42, 0.8, 0.0);
  blob(11.2, 3.1, 0.42, 0.9, 0.8, 0.0);
  blob(11.05, 9.1, 0.6, 0.8, 0.8, 0.1);
  // gutter water glints
  g.fillStyle = 'rgba(255,255,255,0.42)';
  g.fillRect(px(-11.3, S), pz(6.11, S), (15.0) * m, 0.12 * m);
  g.fillRect(px(6.11, S), pz(-11.3, S), 0.12 * m, 15.0 * m);
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 0.12 * m;
  g.beginPath(); g.arc(px(3.8, S), pz(3.8, S), 2.33 * m, 0, Math.PI / 2); g.stroke();
  // alley drain strip
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.fillRect(px(-8.82, S), pz(-11.2, S), 0.28 * m, 10.9 * m);
  // soften edges slightly via blur filter if supported
  try { g.filter = 'blur(3px)'; g.drawImage(c.canvas, 0, 0); g.filter = 'none'; } catch (e) {}
  return c.canvas;
}

/** Painted light pools, linear RGB additive on black. 1024² over 23 m. */
function makeLightCanvas() {
  const S = 1024, m = S / W;
  const c = makeCanvas(S, S);
  const g = c.ctx;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter';
  const pool = (x, z, rx, rz, r, gg, b, a = 1, rot = 0) => {
    g.save();
    g.translate(px(x, S), pz(z, S));
    g.rotate(rot);
    g.scale((rx * m) / 100, (rz * m) / 100);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 100);
    gr.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',' + a + ')');
    gr.addColorStop(0.45, 'rgba(' + r + ',' + gg + ',' + b + ',' + (a * 0.55) + ')');
    gr.addColorStop(0.8, 'rgba(' + r + ',' + gg + ',' + b + ',' + (a * 0.16) + ')');
    gr.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, 100, 0, 6.283); g.fill();
    g.restore();
  };
  // warm spill from the store glass + entrance
  pool(0.4, 3.2, 6.8, 3.6, 255, 196, 128, 0.72);
  pool(1.35, 2.4, 2.2, 1.6, 255, 224, 170, 0.85);
  pool(-3.8, 2.7, 3.4, 1.4, 255, 204, 140, 0.5);
  pool(1.4, 6.2, 3.2, 2.2, 255, 204, 150, 0.32);
  // streetlamp warm pool over parking / car
  pool(-9.7, 3.9, 3.6, 3.2, 255, 170, 96, 0.72);
  pool(-8.3, 4.6, 2.2, 1.8, 255, 196, 128, 0.45);
  // pole A cool streetlight at the corner / crosswalk
  pool(5.9, 7.1, 4.0, 3.8, 142, 178, 255, 0.52);
  pool(5.2, 6.0, 1.8, 1.6, 180, 205, 255, 0.4);
  // far corner traffic signal ambient + cool spill
  pool(10.0, 9.5, 2.6, 2.6, 160, 186, 245, 0.22);
  // vending glow on right sidewalk
  pool(4.0, 0.5, 2.2, 2.7, 94, 226, 210, 0.5);
  pool(4.0, -1.2, 1.8, 1.8, 255, 150, 112, 0.34);
  pool(4.2, 2.3, 1.6, 1.4, 255, 214, 154, 0.32);
  // signs / blade teal-coral wash near corner
  pool(3.3, 5.4, 2.0, 2.2, 88, 200, 198, 0.22);
  // crosswalk cool sheen
  pool(1.3, 8.6, 2.2, 2.7, 172, 192, 240, 0.15);
  pool(8.4, 2.4, 2.4, 1.5, 172, 192, 240, 0.12);
  // alley lamp / back ambience
  pool(-8.6, -2.3, 1.5, 2.4, 255, 186, 120, 0.22);
  pool(-3.5, -8.0, 3.0, 2.2, 160, 180, 230, 0.14);
  return c.canvas;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------
function shapeFromXZ(points) {
  const shape = new THREE.Shape();
  points.forEach(([x, z], i) => { if (i === 0) shape.moveTo(x, -z); else shape.lineTo(x, -z); });
  shape.closePath();
  return shape;
}
function groundFromXZ(points, y) {
  const geo = new THREE.ShapeGeometry(shapeFromXZ(points));
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000 }));
  mesh.position.y = y;
  return mesh;
}
function roundedRectShape(half, r) {
  const s = new THREE.Shape();
  const x = -half, y = -half, w = half * 2, h = half * 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  s.closePath();
  return s;
}

export function buildBase() {
  const group = new THREE.Group();
  group.name = 'base';
  const wetMaterials = [];
  const addWet = (mesh, material) => { mesh.material = material; wetMaterials.push(material); return mesh; };

  // ---------- textures ----------
  const asphaltCanvas = makeAsphaltCanvas(7, 0);
  const asphaltTex = new THREE.CanvasTexture(asphaltCanvas);
  asphaltTex.colorSpace = THREE.SRGBColorSpace; asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.anisotropy = 8; asphaltTex.needsUpdate = true;
  const asphaltTex2 = new THREE.CanvasTexture(makeAsphaltCanvas(11, 1));
  asphaltTex2.colorSpace = THREE.SRGBColorSpace; asphaltTex2.wrapS = asphaltTex2.wrapT = THREE.RepeatWrapping; asphaltTex2.anisotropy = 8; asphaltTex2.needsUpdate = true;
  const pavingTex = new THREE.CanvasTexture(makePavingCanvas());
  pavingTex.colorSpace = THREE.SRGBColorSpace; pavingTex.wrapS = pavingTex.wrapT = THREE.RepeatWrapping; pavingTex.anisotropy = 8; pavingTex.needsUpdate = true;
  const roadMarksTex = makeCanvasTexture(2048, 2048, () => {}, { flipY: false, anisotropy: 8 });
  // replace empty canvas with the drawn one (makeCanvasTexture draw is called before; draw directly)
  {
    const c = makeRoadMarksCanvas();
    roadMarksTex.image = c; roadMarksTex.needsUpdate = true;
  }
  const lotMarksTex = makeCanvasTexture(1024, 1024, () => {}, { flipY: false, anisotropy: 8 });
  { const c = makeLotMarksCanvas(); lotMarksTex.image = c; lotMarksTex.needsUpdate = true; }
  const waterTex = makeCanvasTexture(1024, 1024, () => {}, { flipY: false, anisotropy: 4, colorSpace: THREE.NoColorSpace });
  { const c = makeWaterCanvas(); waterTex.image = c; waterTex.needsUpdate = true; }
  const lightTex = makeCanvasTexture(1024, 1024, () => {}, { flipY: false, anisotropy: 4, colorSpace: THREE.NoColorSpace });
  { const c = makeLightCanvas(); lightTex.image = c; lightTex.needsUpdate = true; }

  // ---------- plinth, rim, inlay, nameplate ----------
  const plinthMat = toon('#2a3350');
  const plinthShape = roundedRectShape(11.97, 0.55);
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, { depth: 1.38, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 3, curveSegments: 10 });
  plinthGeo.rotateX(-Math.PI / 2);
  plinthGeo.computeBoundingBox();
  plinthGeo.translate(0, -plinthGeo.boundingBox.max.y, 0);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.name = 'plinth';
  group.add(plinth);

  // feet
  const footMat = toon('#111524');
  for (const [fx, fz] of [[-10.4, -10.4], [10.4, -10.4], [-10.4, 10.4], [10.4, 10.4]]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.5), footMat);
    foot.position.set(fx, -1.58, fz);
    group.add(foot);
  }
  // soft studio contact shadow under plinth
  const underShadow = blobShadow(38, 38, 0.82, { renderOrder: 0 });
  underShadow.position.y = -1.82;
  group.add(underShadow);

  // rim frame on top (outer 12.0 → inner 11.5, height 0.175)
  const rimShape = roundedRectShape(12.0, 0.5);
  const hole = new THREE.Path();
  {
    const half = 11.5, r = 0.12;
    const x = -half, y = -half, w = half * 2, h = half * 2;
    hole.moveTo(x + r, y); hole.lineTo(x + w - r, y); hole.quadraticCurveTo(x + w, y, x + w, y + r);
    hole.lineTo(x + w, y + h - r); hole.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    hole.lineTo(x + r, y + h); hole.quadraticCurveTo(x, y + h, x, y + h - r);
    hole.lineTo(x, y + r); hole.quadraticCurveTo(x, y, x + r, y); hole.closePath();
  }
  rimShape.holes.push(hole);
  const rimGeo = new THREE.ExtrudeGeometry(rimShape, { depth: 0.175, bevelEnabled: false, curveSegments: 10 });
  rimGeo.rotateX(-Math.PI / 2);
  rimGeo.computeBoundingBox();
  rimGeo.translate(0, -rimGeo.boundingBox.min.y, 0);
  // after rotate, extrude z→y? check: rotateX(-PI/2): z→y; extrude 0..0.175 → y 0..0.175; shape y→-z. translate so min y = 0
  const rimMat = toon('#39425f');
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.name = 'rim';
  group.add(rim);

  // brass bands wrapping the plinth sides (premium collectible trim)
  const brassMat = toon('#d9b46c', { e: '#b99045', ei: 0.35 });
  const makeBand = (y, h) => {
    const outer = roundedRectShape(12.095, 0.545);
    const holeB = new THREE.Path();
    {
      const half = 12.0, r = 0.5;
      const x = -half, yy = -half, ww = half * 2, hh = half * 2;
      holeB.moveTo(x + r, yy); holeB.lineTo(x + ww - r, yy); holeB.quadraticCurveTo(x + ww, yy, x + ww, yy + r);
      holeB.lineTo(x + ww, yy + hh - r); holeB.quadraticCurveTo(x + ww, yy + hh, x + ww - r, yy + hh);
      holeB.lineTo(x + r, yy + hh); holeB.quadraticCurveTo(x, yy + hh, x, yy + hh - r);
      holeB.lineTo(x, yy + r); holeB.quadraticCurveTo(x, yy, x + r, yy); holeB.closePath();
    }
    outer.holes.push(holeB);
    const geo = new THREE.ExtrudeGeometry(outer, { depth: h, bevelEnabled: false, curveSegments: 10 });
    geo.rotateX(-Math.PI / 2);
    geo.computeBoundingBox();
    geo.translate(0, -geo.boundingBox.min.y, 0);
    const m = new THREE.Mesh(geo, brassMat);
    m.position.y = y;
    m.userData.noOutline = true;
    group.add(m);
  };
  makeBand(-0.15, 0.035);
  makeBand(-1.4, 0.03);

  // brass inlay ring
  const inlayOuter = roundedRectShape(11.58, 0.14);
  const inlayHole = new THREE.Path();
  {
    const half = 11.53, r = 0.11;
    const x = -half, y = -half, w = half * 2, h = half * 2;
    inlayHole.moveTo(x + r, y); inlayHole.lineTo(x + w - r, y); inlayHole.quadraticCurveTo(x + w, y, x + w, y + r);
    inlayHole.lineTo(x + w, y + h - r); inlayHole.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    inlayHole.lineTo(x + r, y + h); inlayHole.quadraticCurveTo(x, y + h, x, y + h - r);
    inlayHole.lineTo(x, y + r); inlayHole.quadraticCurveTo(x, y, x + r, y); inlayHole.closePath();
  }
  inlayOuter.holes.push(inlayHole);
  const inlayGeo = new THREE.ShapeGeometry(inlayOuter, 12);
  inlayGeo.rotateX(-Math.PI / 2);
  const inlay = new THREE.Mesh(inlayGeo, basic('#e3c17c'));
  inlay.position.y = 0.181;
  inlay.userData.noOutline = true;
  group.add(inlay);

  // brass pinstripe on rim outer face (thin strip ring just outside)
  const stripeOuter = roundedRectShape(12.005, 0.51);
  const stripeHole = new THREE.Path();
  {
    const half = 11.93, r = 0.46;
    const x = -half, y = -half, w = half * 2, h = half * 2;
    stripeHole.moveTo(x + r, y); stripeHole.lineTo(x + w - r, y); stripeHole.quadraticCurveTo(x + w, y, x + w, y + r);
    stripeHole.lineTo(x + w, y + h - r); stripeHole.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    stripeHole.lineTo(x + r, y + h); stripeHole.quadraticCurveTo(x, y + h, x, y + h - r);
    stripeHole.lineTo(x, y + r); stripeHole.quadraticCurveTo(x, y, x + r, y); stripeHole.closePath();
  }
  stripeOuter.holes.push(stripeHole);
  // skip complex side pinstripe; use a subtle top-side thin ring at y=0.176 instead
  // (kept simple: the brass inlay ring + plaque carry the collectible look)

  // nameplate
  const plaqueTex = new THREE.CanvasTexture(makePlaqueTexture());
  plaqueTex.colorSpace = THREE.SRGBColorSpace; plaqueTex.anisotropy = 8; plaqueTex.needsUpdate = true;
  const plateBack = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.92, 0.1), toon('#0f1422'));
  plateBack.position.set(0, -0.78, 12.075);
  group.add(plateBack);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.12, 0.76), new THREE.MeshBasicMaterial({ map: plaqueTex, color: 0xe9e6de, fog: false }));
  plate.position.set(0, -0.78, 12.13);
  plate.userData.noOutline = true;
  group.add(plate);
  // tiny brass corner rivets on plate frame
  for (const sx of [-1, 1]) {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic('#d8b36a'));
    rivet.position.set(sx * 2.57, -0.78, 12.145);
    group.add(rivet);
  }

  // ---------- wet ground materials ----------
  const roadMat = createWetMaterial(reflectionRef, {
    baseTex: asphaltTex, marksTex: roadMarksTex, waterTex, lightTex,
    tile: 0.22, tint: '#c3c8d6', ambient: 0.25, reflectivity: 0.96, lightBoost: 1.45,
    hasMarks: true, puddleShift: 0.0, rippleAmt: 1.0,
  });
  const walkMat = createWetMaterial(reflectionRef, {
    baseTex: pavingTex, waterTex, lightTex,
    tile: 1 / 2.4, tint: '#d8dce8', ambient: 0.30, reflectivity: 0.60, lightBoost: 1.18,
    hasMarks: false, puddleShift: 0.03, rippleAmt: 0.9,
  });
  const farMat = createWetMaterial(reflectionRef, {
    baseTex: pavingTex, waterTex, lightTex,
    tile: 1 / 2.4, tint: '#c6ccdc', ambient: 0.30, reflectivity: 0.58, lightBoost: 1.1,
    hasMarks: false, puddleShift: 0.04, rippleAmt: 0.9,
  });
  const parkMat = createWetMaterial(reflectionRef, {
    baseTex: asphaltTex2, marksTex: lotMarksTex, waterTex, lightTex,
    tile: 0.26, tint: '#cbc8d4', ambient: 0.30, reflectivity: 0.86, lightBoost: 1.3,
    hasMarks: true, puddleShift: 0.04, rippleAmt: 1.0,
  });
  const alleyMat = createWetMaterial(reflectionRef, {
    baseTex: pavingTex, waterTex, lightTex,
    tile: 1 / 2.1, tint: '#8f97a9', ambient: 0.26, reflectivity: 0.52, lightBoost: 0.95,
    hasMarks: false, puddleShift: 0.05, rippleAmt: 0.85,
  });
  const backMat = createWetMaterial(reflectionRef, {
    baseTex: asphaltTex2, waterTex, lightTex,
    tile: 0.24, tint: '#a9a8b6', ambient: 0.26, reflectivity: 0.58, lightBoost: 0.8,
    hasMarks: false, puddleShift: 0.04, rippleAmt: 0.85,
  });

  // ---------- road (full content square at road level; sidewalk overlays cover the rest) ----------
  const roadGeo = new THREE.PlaneGeometry(W, W, 1, 1);
  roadGeo.rotateX(-Math.PI / 2);
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.position.y = WORLD.roadY;
  road.name = 'road';
  group.add(road);

  // ---------- near sidewalk block with rounded street corner ----------
  const nearPts = [[-11.5, -11.5], [6.0, -11.5], [6.0, 3.8]];
  for (let i = 1; i <= 20; i++) {
    const a = (i / 20) * (Math.PI / 2);
    nearPts.push([3.8 + 2.2 * Math.cos(a), 3.8 + 2.2 * Math.sin(a)]);
  }
  nearPts.push([-11.5, 6.0]);
  const nearWalk = groundFromXZ(nearPts, WORLD.walkY);
  nearWalk.material = walkMat;
  nearWalk.name = 'nearWalk';
  wetMaterials.push(walkMat);
  group.add(nearWalk);

  // ---------- far sidewalk strips (front + right, L shape) ----------
  const farPts = [[-11.5, 10.9], [10.9, 10.9], [10.9, -11.5], [11.5, -11.5], [11.5, 11.5], [-11.5, 11.5]];
  const farWalk = groundFromXZ(farPts, WORLD.walkY);
  farWalk.material = farMat;
  farWalk.name = 'farWalk';
  wetMaterials.push(farMat);
  group.add(farWalk);

  // ---------- parking overlay (dark wet asphalt with bay marks) ----------
  const parkGeo = new THREE.PlaneGeometry(WORLD.parking.x1 - WORLD.parking.x0, WORLD.parking.z1 - WORLD.parking.z0);
  parkGeo.rotateX(-Math.PI / 2);
  const park = new THREE.Mesh(parkGeo, parkMat);
  park.position.set((WORLD.parking.x0 + WORLD.parking.x1) / 2, WORLD.lotY, (WORLD.parking.z0 + WORLD.parking.z1) / 2);
  park.name = 'parking';
  wetMaterials.push(parkMat);
  group.add(park);

  // ---------- alley + back-lot overlays ----------
  const alleyGeo = new THREE.PlaneGeometry(2.3, 11.3);
  alleyGeo.rotateX(-Math.PI / 2);
  const alley = new THREE.Mesh(alleyGeo, alleyMat);
  alley.position.set(-8.72, WORLD.walkY + 0.004, -5.75);
  wetMaterials.push(alleyMat);
  group.add(alley);

  const backGeo = new THREE.PlaneGeometry(13.55, 4.8);
  backGeo.rotateX(-Math.PI / 2);
  const backLot = new THREE.Mesh(backGeo, backMat);
  backLot.position.set(-0.82, WORLD.walkY + 0.004, -9.0);
  wetMaterials.push(backMat);
  group.add(backLot);

  // ---------- curbs ----------
  const curbMat = toon('#9298a8');
  const curbMatWarm = toon('#a39b8c');
  const curbMatFar = toon('#7f8799');
  const curbGroup = new THREE.Group();
  curbGroup.name = 'curbs';
  const addCurbBox = (x, z, len, dep, h, yBase, ry = 0, mat = curbMat) => {
    const geo = new THREE.BoxGeometry(len, h, dep);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, yBase + h / 2, z);
    m.rotation.y = ry;
    m.userData.noOutline = true;
    curbGroup.add(m);
    return m;
  };
  // front curb: segments along x at z = 5.90 (box 0.24 deep spans 5.78..6.02)
  {
    const seg = 1.02, gap = 0.022;
    let x = -11.48;
    while (x < 3.78) {
      const xEnd = Math.min(x + seg, 3.8);
      const len = xEnd - x - gap;
      const cx = x + len / 2;
      const inDrive = cx > -8.9 && cx < -2.9;
      addCurbBox(cx, 5.89, len, 0.24, inDrive ? 0.055 : 0.16, inDrive ? 0.035 : 0.03, 0, inDrive ? curbMatWarm : curbMat);
      x += seg;
    }
  }
  // right curb along z at x = 5.89
  {
    const seg = 1.02, gap = 0.022;
    let z = -11.48;
    while (z < 3.78) {
      const zEnd = Math.min(z + seg, 3.8);
      const len = zEnd - z - gap;
      addCurbBox(5.89, z + len / 2, len, 0.24, 0.16, 0.03, Math.PI / 2, curbMat);
      z += seg;
    }
  }
  // corner arc curb: segmented stones following radius 2.1 around (3.8, 3.8)
  {
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * (Math.PI / 2);
      const r = 2.10;
      const x = 3.8 + r * Math.cos(a);
      const z = 3.8 + r * Math.sin(a);
      const arcLen = (Math.PI / 2) * 2.2 / n;
      const m = addCurbBox(x, z, arcLen - 0.016, 0.22, 0.16, 0.03, -a - Math.PI / 2, curbMat);
      m.rotation.y = -a - Math.PI / 2; // tangent: local X along tangent
    }
  }
  // far curbs: front at z=10.99 and right at x=10.99
  {
    const seg = 1.12, gap = 0.022;
    let x = -11.48;
    while (x < 10.84) {
      const xEnd = Math.min(x + seg, 10.86);
      const len = xEnd - x - gap;
      addCurbBox(x + len / 2, 10.99, len, 0.2, 0.15, 0.035, 0, curbMatFar);
      x += seg;
    }
    let z = -11.48;
    while (z < 10.84) {
      const zEnd = Math.min(z + seg, 10.86);
      const len = zEnd - z - gap;
      addCurbBox(10.99, z + len / 2, len, 0.2, 0.15, 0.035, Math.PI / 2, curbMatFar);
      z += seg;
    }
    // corner cap at far corner
    addCurbBox(10.99, 10.99, 0.4, 0.4, 0.17, 0.035, 0, curbMatFar);
  }
  group.add(curbGroup);

  // a few drain grates as slightly raised dark metal plates (readable in reflection/closeup)
  const grateTex = makeCanvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#1f2636'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8b96aa'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#070a12';
    for (let i = 0; i < 9; i++) g.fillRect(20 + i * 24, 20, 11, h - 40);
    g.fillStyle = 'rgba(160,175,200,0.35)';
    for (let i = 0; i < 9; i++) g.fillRect(20 + i * 24, 20, 3, h - 40);
  });
  const grateMat = basic('#ffffff', { map: grateTex });
  for (const [gx, gz, alongX] of [[-4.9, 6.2, true], [1.55, 6.2, true], [6.2, -2.7, false], [6.2, 1.5, false]]) {
    const pg = new THREE.PlaneGeometry(alongX ? 0.6 : 0.34, alongX ? 0.32 : 0.6);
    pg.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(pg, grateMat);
    m.position.set(gx, 0.044, gz);
    m.userData.noOutline = true;
    group.add(m);
  }

  // subtle AO patches at building base & wall footprints (soft ground darkening; on top of wet ground, below props)
  const aoMat = new THREE.MeshBasicMaterial({ color: 0x04060c, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.NormalBlending });
  // (kept minimal; store/lot add their own contact shadows as needed)

  function update(t) {
    for (const m of wetMaterials) m.uniforms.uTime.value = t;
  }

  return { group, update, wetMaterials, excludeFromReflection: [group] };
}