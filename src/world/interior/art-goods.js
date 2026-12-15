// Canvas2D product illustration + goods atlas for shelves, coolers, cigarettes and bread.
import { FONT, roundRect, buildAtlas, fitText, text, lg, rg, fillRR, clamp } from './kit.js';

const JA = FONT.ja, EN = FONT.en;

function hex2rgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, amt) {
  const [r, g, b] = hex2rgb(hex);
  const f = (v) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}
function mix(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
}

function strokePath(ctx, color, lw) {
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
}

// ===========================================================================
// BOTTLES
// ===========================================================================
function drawBottle(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const body = o.body, light = shade(body, 0.34), dark = shade(body, -0.36);
  const cap = o.cap || '#f2eddc';
  // cap
  fillRR(ctx, cx - w * 0.19, y + h * 0.012, w * 0.38, h * 0.085, w * 0.07, cap, shade(cap, -0.42), 1.4);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(cx - w * 0.13 + i * w * 0.11, y + h * 0.03, 1.5, h * 0.05); }
  // neck
  fillRR(ctx, cx - w * 0.15, y + h * 0.085, w * 0.30, h * 0.06, 2, light, 'rgba(25,22,38,0.35)', 1);
  // body
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.16, y + h * 0.135);
  ctx.bezierCurveTo(cx - w * 0.39, y + h * 0.165, cx - w * 0.43, y + h * 0.21, cx - w * 0.43, y + h * 0.29);
  ctx.lineTo(cx - w * 0.43, y + h * 0.925);
  ctx.quadraticCurveTo(cx - w * 0.43, y + h * 0.985, cx - w * 0.34, y + h * 0.985);
  ctx.lineTo(cx + w * 0.34, y + h * 0.985);
  ctx.quadraticCurveTo(cx + w * 0.43, y + h * 0.985, cx + w * 0.43, y + h * 0.925);
  ctx.lineTo(cx + w * 0.43, y + h * 0.29);
  ctx.bezierCurveTo(cx + w * 0.43, y + h * 0.21, cx + w * 0.39, y + h * 0.165, cx + w * 0.16, y + h * 0.135);
  ctx.closePath();
  ctx.fillStyle = lg(ctx, cx - w * 0.43, 0, cx + w * 0.43, 0, [[0, dark], [0.22, body], [0.48, light], [0.74, body], [1, dark]]);
  ctx.fill();
  strokePath(ctx, 'rgba(25,22,38,0.62)', Math.max(1.3, w * 0.02));

  // label band
  const ly = y + h * 0.355, lh = h * 0.455;
  const lx = cx - w * 0.425, lw2 = w * 0.85;
  ctx.save();
  roundRect(ctx, lx, ly, lw2, lh, w * 0.045); ctx.clip();
  ctx.fillStyle = o.label || '#f8f2e2'; ctx.fillRect(lx, ly, lw2, lh);
  if (o.labelGrad) {
    ctx.fillStyle = lg(ctx, 0, ly, 0, ly + lh, [[0, shade(o.label, 0.25)], [1, shade(o.label, -0.1)]]);
    ctx.fillRect(lx, ly, lw2, lh);
  }
  ctx.fillStyle = o.accent || '#2f6d2a';
  ctx.fillRect(lx, ly, lw2, lh * 0.095);
  ctx.fillRect(lx, ly + lh * 0.905, lw2, lh * 0.095);
  // brand
  fitText(ctx, o.brand || 'あまやどり', cx, ly + lh * 0.20, lw2 * 0.86, h * 0.048, { color: o.text || o.accent || '#2a2a3a', align: 'center' });
  // name lines
  const lines = o.name || [];
  const ll = lines.length;
  const ns = ll > 1 ? h * 0.105 : h * 0.145;
  lines.forEach((ln, i) => {
    fitText(ctx, ln, cx, ly + lh * (ll > 1 ? 0.39 + i * 0.235 : 0.5), lw2 * 0.84, ns, { color: o.text || '#2a2a3a', align: 'center', weight: 800 });
  });
  // small tag
  if (o.tag) {
    fitText(ctx, o.tag, cx, ly + lh * 0.835, lw2 * 0.8, h * 0.048, { color: o.text || '#333', align: 'center', weight: 600 });
  }
  // motif icons
  if (o.motif === 'leaf') {
    ctx.save(); ctx.translate(cx + w * 0.27, ly + lh * 0.32); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.11, w * 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = mix(o.accent || '#2f6d2a', '#ffffff', 0.25); ctx.fill();
    ctx.restore();
  } else if (o.motif === 'drop') {
    ctx.beginPath(); ctx.arc(cx + w * 0.26, ly + lh * 0.33, w * 0.055, 0, Math.PI * 2); ctx.fillStyle = o.accent || '#2b86b8'; ctx.fill();
  }
  ctx.restore();

  // glass highlights + condensation
  ctx.save();
  ctx.globalAlpha = 0.42;
  fillRR(ctx, cx - w * 0.31, y + h * 0.27, w * 0.075, h * 0.62, w * 0.035, '#ffffff');
  ctx.globalAlpha = 0.22;
  fillRR(ctx, cx - w * 0.20, y + h * 0.29, w * 0.035, h * 0.56, w * 0.02, '#ffffff');
  ctx.restore();
  if (o.cold) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    const ds = [[-0.24, 0.25, 0.018], [0.3, 0.36, 0.014], [0.26, 0.72, 0.02], [-0.3, 0.7, 0.014], [0.08, 0.3, 0.012]];
    for (const [dx, dy, r] of ds) { ctx.beginPath(); ctx.arc(cx + dx * w, y + dy * h, r * w, 0, Math.PI * 2); ctx.fill(); }
  }
}

// ===========================================================================
// CANS
// ===========================================================================
function drawCan(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const body = o.body, light = shade(body, 0.3), dark = shade(body, -0.35);
  const bx = cx - w * 0.42, bw = w * 0.84, by = y + h * 0.085, bh = h * 0.845;
  // body
  ctx.save();
  roundRect(ctx, bx, by, bw, bh, w * 0.10);
  ctx.fillStyle = lg(ctx, bx, 0, bx + bw, 0, [[0, dark], [0.24, body], [0.46, light], [0.72, body], [1, dark]]);
  ctx.fill(); ctx.restore();
  // label band
  ctx.save();
  roundRect(ctx, bx, by + bh * 0.12, bw, bh * 0.76, w * 0.03); ctx.clip();
  ctx.fillStyle = o.accent2 || o.body; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = o.accent || '#ffd23f';
  ctx.fillRect(bx, by + bh * 0.12, bw, bh * 0.10);
  ctx.fillRect(bx, by + bh * 0.86, bw, bh * 0.10);
  fitText(ctx, o.brand || 'AMAYADORI', cx, by + bh * 0.30, bw * 0.82, h * 0.075, { color: o.text || '#fff', align: 'center', family: EN, weight: 800, spacing: 0.5 });
  const lines = o.name || [];
  lines.forEach((ln, i) => {
    fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.49 + i * 0.20 : 0.54), bw * 0.84, h * 0.17, { color: o.text || '#fff', align: 'center', weight: 800 });
  });
  fitText(ctx, o.sub || '350ml', cx, by + bh * 0.82, bw * 0.8, h * 0.062, { color: o.text || '#fff', align: 'center', weight: 600 });
  if (o.dot) { ctx.beginPath(); ctx.arc(cx + w * 0.26, by + bh * 0.36, w * 0.07, 0, Math.PI * 2); ctx.fillStyle = o.dot; ctx.fill(); }
  ctx.restore();
  // top lid
  ctx.beginPath(); ctx.ellipse(cx, by + h * 0.008, w * 0.42, h * 0.052, 0, 0, Math.PI * 2);
  ctx.fillStyle = lg(ctx, cx - w * 0.4, 0, cx + w * 0.4, 0, [[0, '#8e97a6'], [0.4, '#eef1f5'], [0.7, '#b9c0cb'], [1, '#7d8695']]); ctx.fill();
  strokePath(ctx, 'rgba(25,22,38,0.6)', 1.4);
  ctx.beginPath(); ctx.ellipse(cx, by + h * 0.006, w * 0.33, h * 0.036, 0, 0, Math.PI * 2); ctx.fillStyle = '#b7bec9'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - w * 0.03, by + h * 0.002, w * 0.12, h * 0.013, 0, 0, Math.PI * 2); ctx.fillStyle = '#dfe4ea'; ctx.fill();
  // outline
  roundRect(ctx, bx, by, bw, bh, w * 0.10); strokePath(ctx, 'rgba(25,22,38,0.62)', 1.5);
  // highlight
  ctx.save(); ctx.globalAlpha = 0.38; fillRR(ctx, cx - w * 0.28, by + bh * 0.08, w * 0.07, bh * 0.78, w * 0.03, '#fff'); ctx.restore();
}

// ===========================================================================
// CARTONS (gable top)
// ===========================================================================
function drawCarton(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const body = o.body, light = shade(body, 0.35), dark = shade(body, -0.25);
  // gable roof
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.43, y + h * 0.20);
  ctx.lineTo(cx - w * 0.40, y + h * 0.06);
  ctx.lineTo(cx - w * 0.16, y + h * 0.035);
  ctx.lineTo(cx - w * 0.16, y + h * 0.005);
  ctx.lineTo(cx + w * 0.16, y + h * 0.005);
  ctx.lineTo(cx + w * 0.16, y + h * 0.035);
  ctx.lineTo(cx + w * 0.40, y + h * 0.06);
  ctx.lineTo(cx + w * 0.43, y + h * 0.20);
  ctx.closePath();
  ctx.fillStyle = lg(ctx, cx - w * 0.43, 0, cx + w * 0.43, 0, [[0, dark], [0.3, body], [0.55, light], [0.8, body], [1, dark]]);
  ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.58)', 1.5);
  // front panel
  roundRect(ctx, cx - w * 0.43, y + h * 0.18, w * 0.86, h * 0.80, 4);
  ctx.fillStyle = lg(ctx, cx - w * 0.43, 0, cx + w * 0.43, 0, [[0, dark], [0.26, body], [0.52, light], [0.78, body], [1, dark]]);
  ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.58)', 1.5);
  // colour band
  ctx.save();
  roundRect(ctx, cx - w * 0.43, y + h * 0.18, w * 0.86, h * 0.80, 4); ctx.clip();
  ctx.fillStyle = o.accent; ctx.fillRect(cx - w * 0.43, y + h * 0.42, w * 0.86, h * 0.30);
  ctx.fillStyle = shade(o.accent, -0.25); ctx.fillRect(cx - w * 0.43, y + h * 0.70, w * 0.86, h * 0.028);
  // name
  const lines = o.name || [];
  lines.forEach((ln, i) => fitText(ctx, ln, cx, y + h * (lines.length > 1 ? 0.52 + i * 0.13 : 0.56), w * 0.76, h * 0.15, { color: o.text || '#fff', align: 'center', weight: 800 }));
  fitText(ctx, o.brand || 'あまやどり', cx, y + h * 0.34, w * 0.72, h * 0.075, { color: o.text || '#fff', align: 'center', weight: 700 });
  fitText(ctx, o.sub || '要冷蔵', cx, y + h * 0.88, w * 0.72, h * 0.058, { color: o.subColor || o.accent, align: 'center', weight: 700 });
  ctx.restore();
  // highlight
  ctx.save(); ctx.globalAlpha = 0.32; fillRR(ctx, cx - w * 0.33, y + h * 0.22, w * 0.07, h * 0.72, 3, '#fff'); ctx.restore();
}

// ===========================================================================
// SNACK BAGS
// ===========================================================================
function drawBag(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const bg1 = o.bg1, bg2 = o.bg2 || shade(o.bg1, -0.2);
  const top = y + h * 0.065, bot = y + h * 0.935;
  // crimp zigzag top & bottom
  const crimp = (yc, flip) => {
    ctx.beginPath();
    const n = 9; const cw = (w * 0.78) / n;
    for (let i = 0; i <= n; i++) { const px = cx - w * 0.39 + i * cw; const py = yc + (i % 2 === 0 ? 0 : (flip ? -1 : 1)) * h * 0.028; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    for (let i = n; i >= 0; i--) { const px = cx - w * 0.39 + i * cw; const py = yc + (i % 2 === 0 ? 0 : (flip ? -1 : 1)) * h * 0.028; ctx.lineTo(px, py + (flip ? -h * 0.045 : h * 0.045)); }
    ctx.closePath(); ctx.fillStyle = shade(o.bg1, -0.16); ctx.fill();
  };
  crimp(y + h * 0.065, false);
  crimp(y + h * 0.935, true);
  // pillow body
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.40, top);
  ctx.bezierCurveTo(cx - w * 0.49, y + h * 0.28, cx - w * 0.49, y + h * 0.72, cx - w * 0.40, bot);
  ctx.lineTo(cx + w * 0.40, bot);
  ctx.bezierCurveTo(cx + w * 0.49, y + h * 0.72, cx + w * 0.49, y + h * 0.28, cx + w * 0.40, top);
  ctx.closePath();
  ctx.fillStyle = lg(ctx, 0, top, 0, bot, [[0, shade(bg1, 0.18)], [0.45, bg1], [1, bg2]]);
  ctx.fill();
  strokePath(ctx, 'rgba(25,22,38,0.66)', Math.max(1.6, w * 0.022));
  // side highlights
  ctx.save(); ctx.globalAlpha = 0.25;
  fillRR(ctx, cx - w * 0.36, top + h * 0.04, w * 0.07, h * 0.72, w * 0.04, '#fff');
  fillRR(ctx, cx + w * 0.30, top + h * 0.08, w * 0.04, h * 0.66, w * 0.02, '#fff');
  ctx.restore();
  // brand ribbon
  ctx.save();
  ctx.fillStyle = o.ribbon || 'rgba(255,255,255,0.92)';
  ctx.fillRect(cx - w * 0.44, y + h * 0.125, w * 0.88, h * 0.082);
  fitText(ctx, o.brand || 'あまやどり', cx, y + h * 0.167, w * 0.8, h * 0.062, { color: o.ribbonText || '#2f6d6a', align: 'center', weight: 800, family: JA });
  ctx.restore();
  // name
  const lines = o.name || [];
  const yy = lines.length > 1 ? [0.30, 0.415] : [0.33];
  lines.forEach((ln, i) => fitText(ctx, ln, cx, y + h * yy[i], w * 0.86, h * (o.nameSize || 0.155), { color: o.text || '#fff', align: 'center', weight: 800, stroke: o.textStroke || 'rgba(40,20,20,0.55)', strokeW: Math.max(2, h * 0.012) }));
  if (o.sub) fitText(ctx, o.sub, cx, y + h * (lines.length > 1 ? 0.505 : 0.475), w * 0.74, h * 0.062, { color: o.subColor || o.text || '#fff', align: 'center', weight: 700 });
  // motif
  drawSnackMotif(ctx, cx, y + h * 0.68, w * 0.62, h * 0.26, o.motif || 'chips', o);
  // bottom text
  fitText(ctx, o.bottom || '40g', cx, y + h * 0.878, w * 0.6, h * 0.055, { color: o.text || '#fff', align: 'center', weight: 700 });
  // badge
  if (o.badge) {
    ctx.save();
    ctx.translate(cx + w * 0.31, y + h * 0.22); ctx.rotate(0.16);
    ctx.beginPath(); ctx.arc(0, 0, w * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = o.badgeBg || '#e8453c'; ctx.fill();
    ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = Math.max(1.5, w * 0.02); ctx.stroke();
    fitText(ctx, o.badge, 0, 1, w * 0.22, w * 0.085, { color: '#fff8e8', align: 'center', weight: 800 });
    ctx.restore();
  }
}

function drawSnackMotif(ctx, cx, cy, w, h, motif, o) {
  const accent = o.accent || '#ffd23f';
  const dark = 'rgba(60,30,15,0.55)';
  ctx.save();
  if (motif === 'chips' || motif === 'corn' || motif === 'prawn') {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4; const dx = Math.cos(a) * w * 0.28 + (i - 3) * w * 0.055; const dy = Math.sin(a) * h * 0.16 + (i % 2 ? -1 : 1) * h * 0.08;
      ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(a * 0.9);
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.2, w * 0.11, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#ffd66a' : '#ffc247'; ctx.fill(); strokePath(ctx, dark, 1.6);
      ctx.beginPath(); ctx.ellipse(-w * 0.04, -w * 0.02, w * 0.1, w * 0.035, 0.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
      ctx.restore();
    }
  } else if (motif === 'gummy') {
    const cols = ['#ff5a7a', '#ffd23f', '#56c98e', '#ff9a3a', '#8a6be0'];
    for (let i = 0; i < 8; i++) {
      const dx = (i - 3.5) * w * 0.105, dy = Math.sin(i * 1.7) * h * 0.16;
      ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(i * 0.6);
      fillRR(ctx, -w * 0.065, -h * 0.15, w * 0.13, h * 0.30, w * 0.06, cols[i % cols.length], dark, 1.5);
      fillRR(ctx, -w * 0.03, -h * 0.1, w * 0.035, h * 0.12, w * 0.02, 'rgba(255,255,255,0.5)');
      ctx.restore();
    }
  } else if (motif === 'choco') {
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(cx + (i - 1) * w * 0.27, cy + (i === 1 ? -h * 0.12 : h * 0.08)); ctx.rotate((i - 1) * 0.24);
      fillRR(ctx, -w * 0.16, -h * 0.22, w * 0.32, h * 0.44, w * 0.04, '#6a3f27', 'rgba(40,20,10,0.7)', 2);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) fillRR(ctx, -w * 0.13 + c * w * 0.14, -h * 0.18 + r * h * 0.2, w * 0.11, h * 0.16, 3, '#8a5634', 'rgba(40,20,10,0.45)', 1.2);
      ctx.beginPath(); ctx.ellipse(-w * 0.07, -h * 0.12, w * 0.05, h * 0.035, -0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,190,0.45)'; ctx.fill();
      ctx.restore();
    }
  } else if (motif === 'cookie' || motif === 'senbei') {
    const n = 3;
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.translate(cx + (i - 1) * w * 0.30, cy + (i === 1 ? -h * 0.1 : h * 0.1)); ctx.rotate((i - 1) * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, w * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = motif === 'senbei' ? '#e8b56a' : '#d9a05a'; ctx.fill(); strokePath(ctx, dark, 1.8);
      ctx.fillStyle = 'rgba(90,50,25,0.7)';
      for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(Math.cos(j * 1.1) * w * 0.07, Math.sin(j * 1.1) * w * 0.07, w * 0.02, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, w * 0.16, 0, Math.PI * 2); strokePath(ctx, 'rgba(60,30,15,0.6)', 1.6);
      ctx.restore();
    }
  } else if (motif === 'marsh') {
    for (let i = 0; i < 3; i++) {
      const dx = (i - 1) * w * 0.28, dy = i === 1 ? -h * 0.1 : h * 0.1;
      fillRR(ctx, cx + dx - w * 0.13, cy + dy - h * 0.18, w * 0.26, h * 0.36, w * 0.08, i === 1 ? '#fff7ee' : '#ffe6d6', 'rgba(120,80,90,0.5)', 1.8);
      fillRR(ctx, cx + dx - w * 0.08, cy + dy - h * 0.08, w * 0.06, h * 0.12, w * 0.03, 'rgba(255,255,255,0.8)');
    }
  } else if (motif === 'popcorn') {
    const cols = ['#fff3d0', '#ffe08a', '#fff7e2'];
    for (let i = 0; i < 9; i++) {
      const dx = (i % 5 - 2) * w * 0.16 + (i > 4 ? w * 0.07 : 0), dy = (i > 4 ? h * 0.16 : -h * 0.05) + Math.sin(i * 2) * h * 0.07;
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, w * 0.10, 0, Math.PI * 2); ctx.fillStyle = cols[i % 3]; ctx.fill(); strokePath(ctx, dark, 1.4);
    }
  } else if (motif === 'pretzel') {
    for (let i = 0; i < 2; i++) {
      ctx.save(); ctx.translate(cx + (i - 0.5) * w * 0.36, cy + (i ? h * 0.06 : -h * 0.06)); ctx.rotate(i ? 0.3 : -0.25);
      ctx.strokeStyle = '#c9822e'; ctx.lineWidth = w * 0.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, w * 0.16, 0.5, Math.PI * 2 - 0.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w * 0.13, h * 0.07); ctx.lineTo(0, -h * 0.08); ctx.lineTo(w * 0.13, h * 0.07); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = w * 0.03; ctx.beginPath(); ctx.arc(0, 0, w * 0.16, 0.9, 2.2); ctx.stroke();
      ctx.restore();
    }
  } else if (motif === 'mint') {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(cx + (i % 2 ? 1 : -1) * w * 0.16 + (i > 1 ? w * 0.04 : 0), cy + (i < 2 ? -h * 0.12 : h * 0.12), w * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#fff8f0' : '#bff2e6'; ctx.fill(); strokePath(ctx, 'rgba(20,90,80,0.55)', 1.6);
      ctx.beginPath(); ctx.arc(cx + (i % 2 ? 1 : -1) * w * 0.16, cy + (i < 2 ? -h * 0.12 : h * 0.12), w * 0.06, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    }
  } else {
    // stick / default
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((i - 1.5) * 0.22);
      fillRR(ctx, -w * 0.05, -h * 0.36, w * 0.10, h * 0.72, w * 0.05, '#ffc247', dark, 1.6);
      ctx.restore();
    }
  }
  ctx.restore();
}

// ===========================================================================
// BOX PACKS
// ===========================================================================
function drawBox(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const bx = x + w * 0.07, bw = w * 0.86, by = y + h * 0.07, bh = h * 0.86;
  fillRR(ctx, bx, by + h * 0.035, bw, bh, w * 0.05, shade(o.bg1, -0.32), 'rgba(25,22,38,0.6)', 1.8);
  ctx.save();
  roundRect(ctx, bx, by, bw, bh, w * 0.05); ctx.clip();
  ctx.fillStyle = lg(ctx, bx, by, bx + bw, by + bh, [[0, shade(o.bg1, 0.22)], [0.55, o.bg1], [1, shade(o.bg1, -0.18)]]);
  ctx.fillRect(bx, by, bw, bh);
  // top band
  ctx.fillStyle = o.accent || '#ffd23f'; ctx.fillRect(bx, by, bw, bh * 0.11);
  fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.056, bw * 0.86, h * 0.055, { color: o.accentText || '#3a2a20', align: 'center', weight: 800 });
  // name
  const lines = o.name || [];
  lines.forEach((ln, i) => fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.27 + i * 0.16 : 0.30), bw * 0.86, h * 0.15, { color: o.text || '#fff', align: 'center', weight: 800, stroke: 'rgba(40,20,20,0.35)', strokeW: 2 }));
  // motif
  drawSnackMotif(ctx, cx, by + bh * 0.66, bw * 0.72, bh * 0.32, o.motif || 'choco', o);
  // bottom
  fitText(ctx, o.bottom || '12枚入', cx, by + bh * 0.915, bw * 0.8, h * 0.058, { color: o.text || '#fff', align: 'center', weight: 600 });
  // gloss
  ctx.save(); ctx.globalAlpha = 0.28; fillRR(ctx, bx + w * 0.06, by + bh * 0.14, w * 0.06, bh * 0.72, 3, '#fff'); ctx.restore();
  ctx.restore();
  // outline
  roundRect(ctx, bx, by, bw, bh, w * 0.05); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.9);
  // badge
  if (o.badge) {
    ctx.save(); ctx.translate(bx + bw - w * 0.12, by + bh * 0.2); ctx.rotate(0.14);
    ctx.beginPath(); ctx.arc(0, 0, w * 0.14, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill();
    ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 2; ctx.stroke();
    fitText(ctx, o.badge, 0, 1, w * 0.24, w * 0.085, { color: '#fff8e8', align: 'center', weight: 800 });
    ctx.restore();
  }
}

// ===========================================================================
// CUP NOODLES
// ===========================================================================
function drawCup(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const topW = w * 0.86, botW = w * 0.62;
  const ty = y + h * 0.13, by = y + h * 0.955;
  // body trapezoid
  ctx.beginPath();
  ctx.moveTo(cx - topW / 2, ty);
  ctx.lineTo(cx - botW / 2, by - h * 0.035);
  ctx.quadraticCurveTo(cx - botW / 2, by, cx - botW / 2 + w * 0.06, by);
  ctx.lineTo(cx + botW / 2 - w * 0.06, by);
  ctx.quadraticCurveTo(cx + botW / 2, by, cx + botW / 2, by - h * 0.035);
  ctx.lineTo(cx + topW / 2, ty);
  ctx.closePath();
  ctx.fillStyle = lg(ctx, cx - topW / 2, 0, cx + topW / 2, 0, [[0, shade(o.bg1, -0.3)], [0.24, o.bg1], [0.48, shade(o.bg1, 0.28)], [0.74, o.bg1], [1, shade(o.bg1, -0.34)]]);
  ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.8);
  // label area
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topW / 2 + 1, ty); ctx.lineTo(cx - botW / 2 + 1, by - h * 0.04); ctx.lineTo(cx + botW / 2 - 1, by - h * 0.04); ctx.lineTo(cx + topW / 2 - 1, ty); ctx.closePath(); ctx.clip();
  ctx.fillStyle = o.accent || '#ffd23f'; ctx.fillRect(cx - w * 0.5, ty + h * 0.07, w, h * 0.07);
  ctx.fillStyle = shade(o.accent || '#ffd23f', -0.3); ctx.fillRect(cx - w * 0.5, ty + h * 0.615, w, h * 0.032);
  // brand
  fitText(ctx, o.brand || 'あまやどり', cx, ty + h * 0.115, w * 0.6, h * 0.058, { color: o.brandColor || '#2a1a14', align: 'center', weight: 800 });
  // name
  const lines = o.name || [];
  lines.forEach((ln, i) => fitText(ctx, ln, cx, ty + h * (lines.length > 1 ? 0.30 + i * 0.155 : 0.36), w * 0.74, h * 0.145, { color: o.text || '#fff', align: 'center', weight: 800, stroke: o.textStroke || 'rgba(30,15,10,0.6)', strokeW: 2.4 }));
  fitText(ctx, o.sub || '77g', cx, ty + h * 0.72, w * 0.56, h * 0.062, { color: o.subColor || '#fff', align: 'center', weight: 700 });
  ctx.restore();
  // lid
  ctx.beginPath(); ctx.ellipse(cx, ty, topW * 0.5, h * 0.075, 0, 0, Math.PI * 2);
  ctx.fillStyle = lg(ctx, cx - topW * 0.5, 0, cx + topW * 0.5, 0, [[0, '#c9b98f'], [0.35, '#fff6dd'], [0.7, '#ecd9ad'], [1, '#b9a678']]); ctx.fill();
  strokePath(ctx, 'rgba(25,22,38,0.7)', 1.8);
  ctx.beginPath(); ctx.ellipse(cx, ty, topW * 0.37, h * 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,235,0.6)'; ctx.fill();
  // little red tab
  fillRR(ctx, cx + topW * 0.28, ty - h * 0.02, w * 0.16, h * 0.045, 4, '#e8453c', 'rgba(120,20,20,0.6)', 1.2);
  // gloss
  ctx.save(); ctx.globalAlpha = 0.32; ctx.beginPath(); ctx.moveTo(cx - topW * 0.32, ty + h * 0.04); ctx.lineTo(cx - topW * 0.36, ty + h * 0.04); ctx.lineTo(cx - botW * 0.38, by - h * 0.08); ctx.lineTo(cx - botW * 0.28, by - h * 0.08); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  // steam squiggle
  ctx.save(); ctx.globalAlpha = 0.65; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, w * 0.03); ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(cx - w * 0.12 + i * w * 0.2, y + h * 0.1); ctx.bezierCurveTo(cx - w * 0.2 + i * w * 0.2, y + h * 0.06, cx - w * 0.04 + i * w * 0.2, y + h * 0.03, cx - w * 0.1 + i * w * 0.2, y); ctx.stroke(); }
  ctx.restore();
}

// ===========================================================================
// FOOD BOXES / RETORT / CANNED
// ===========================================================================
function drawFoodBox(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const bx = x + w * 0.06, bw = w * 0.88, by = y + h * 0.08, bh = h * 0.84;
  fillRR(ctx, bx, by + h * 0.035, bw, bh, w * 0.045, shade(o.bg1, -0.35), 'rgba(25,22,38,0.6)', 1.8);
  ctx.save(); roundRect(ctx, bx, by, bw, bh, w * 0.045); ctx.clip();
  ctx.fillStyle = lg(ctx, bx, by, bx + bw, by + bh, [[0, shade(o.bg1, 0.2)], [0.6, o.bg1], [1, shade(o.bg1, -0.2)]]);
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = o.accent || '#fff3d8'; ctx.fillRect(bx, by, bw, bh * 0.12);
  fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.062, bw * 0.86, h * 0.056, { color: o.accentText || '#3a2a20', align: 'center', weight: 800 });
  const lines = o.name || [];
  lines.forEach((ln, i) => fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.29 + i * 0.165 : 0.32), bw * 0.86, h * 0.155, { color: o.text || '#fff', align: 'center', weight: 800, stroke: 'rgba(30,15,10,0.5)', strokeW: 2.2 }));
  fitText(ctx, o.sub || '', cx, by + bh * 0.52, bw * 0.8, h * 0.06, { color: o.subColor || '#fff', align: 'center', weight: 700 });
  // bowl illustration
  const iy = by + bh * 0.72;
  ctx.beginPath(); ctx.ellipse(cx, iy, w * 0.27, h * 0.085, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff6e6'; ctx.fill(); strokePath(ctx, 'rgba(40,25,15,0.6)', 1.6);
  ctx.beginPath(); ctx.ellipse(cx, iy - h * 0.01, w * 0.22, h * 0.06, 0, 0, Math.PI * 2); ctx.fillStyle = o.food || '#e8a03a'; ctx.fill();
  ctx.fillStyle = o.food2 || '#7cc142';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - w * 0.15 + i * w * 0.07, iy - h * 0.015 + Math.sin(i * 2) * h * 0.018, w * 0.03, 0, Math.PI * 2); ctx.fill(); }
  fitText(ctx, o.bottom || '180g', cx, by + bh * 0.92, bw * 0.7, h * 0.055, { color: o.text || '#fff', align: 'center', weight: 600 });
  ctx.restore();
  roundRect(ctx, bx, by, bw, bh, w * 0.045); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.9);
}

function drawCanFood(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const bw = w * 0.66, bh = h * 0.62, by = y + h * 0.15;
  // shadow
  ctx.beginPath(); ctx.ellipse(cx, y + h * 0.9, bw * 0.56, h * 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,20,35,0.22)'; ctx.fill();
  // body
  ctx.save(); roundRect(ctx, cx - bw / 2, by, bw, bh, w * 0.07);
  ctx.fillStyle = lg(ctx, cx - bw / 2, 0, cx + bw / 2, 0, [[0, shade(o.bg1, -0.35)], [0.26, o.bg1], [0.48, shade(o.bg1, 0.35)], [0.74, o.bg1], [1, shade(o.bg1, -0.38)]]);
  ctx.fill(); ctx.restore();
  ctx.save(); roundRect(ctx, cx - bw / 2, by, bw, bh, w * 0.07); ctx.clip();
  ctx.fillStyle = o.accent || '#fff3d8'; ctx.fillRect(cx - bw, by + bh * 0.1, bw * 2, bh * 0.1);
  fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.16, bw * 0.86, h * 0.05, { color: o.accentText || '#3a2a20', align: 'center', weight: 800 });
  fitText(ctx, (o.name || [''])[0], cx, by + bh * 0.47, bw * 0.86, h * 0.13, { color: o.text || '#fff', align: 'center', weight: 800, stroke: 'rgba(30,15,10,0.45)', strokeW: 2 });
  // fish / food motif
  ctx.beginPath(); ctx.ellipse(cx, by + bh * 0.72, bw * 0.3, bh * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = o.food || '#f0a84a'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + bw * 0.26, by + bh * 0.72); ctx.lineTo(cx + bw * 0.42, by + bh * 0.62); ctx.lineTo(cx + bw * 0.42, by + bh * 0.82); ctx.closePath(); ctx.fillStyle = o.food || '#f0a84a'; ctx.fill();
  fitText(ctx, o.sub || '70g', cx, by + bh * 0.92, bw * 0.7, h * 0.05, { color: o.text || '#fff', align: 'center', weight: 600 });
  ctx.restore();
  // rims
  for (const yy of [by, by + bh]) { ctx.beginPath(); ctx.ellipse(cx, yy, bw * 0.5, h * 0.055, 0, 0, Math.PI * 2); ctx.fillStyle = lg(ctx, cx - bw * 0.5, 0, cx + bw * 0.5, 0, [[0, '#8e97a6'], [0.4, '#eef1f5'], [0.7, '#b9c0cb'], [1, '#7d8695']]); ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.6)', 1.4); }
  ctx.save(); ctx.globalAlpha = 0.34; fillRR(ctx, cx - bw * 0.34, by + bh * 0.06, w * 0.055, bh * 0.86, 3, '#fff'); ctx.restore();
  roundRect(ctx, cx - bw / 2, by, bw, bh, w * 0.07); strokePath(ctx, 'rgba(25,22,38,0.62)', 1.6);
}

// ===========================================================================
// SWEETS (gondola endcap C)
// ===========================================================================
function drawSweets(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  ctx.save();
  if (o.form === 'cup') {
    // pudding / jelly / tiramisu cup
    const cw = w * 0.66, topY = y + h * 0.22, botY = y + h * 0.92;
    // dome/cream top
    ctx.beginPath(); ctx.ellipse(cx, topY, cw * 0.44, h * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = o.top || '#fff6e0'; ctx.fill(); strokePath(ctx, 'rgba(60,35,25,0.6)', 1.6);
    if (o.cherry) { ctx.beginPath(); ctx.arc(cx + cw * 0.12, topY - h * 0.12, w * 0.07, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); strokePath(ctx, 'rgba(90,20,20,0.6)', 1.4); }
    // cup body
    ctx.beginPath(); ctx.moveTo(cx - cw * 0.48, topY); ctx.lineTo(cx - cw * 0.4, botY - h * 0.05); ctx.quadraticCurveTo(cx - cw * 0.4, botY, cx - cw * 0.3, botY); ctx.lineTo(cx + cw * 0.3, botY); ctx.quadraticCurveTo(cx + cw * 0.4, botY, cx + cw * 0.4, botY - h * 0.05); ctx.lineTo(cx + cw * 0.48, topY); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx - cw * 0.5, 0, cx + cw * 0.5, 0, [[0, shade(o.bg1, -0.28)], [0.28, o.bg1], [0.5, shade(o.bg1, 0.3)], [0.75, o.bg1], [1, shade(o.bg1, -0.32)]]); ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.8);
    // label band
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - cw * 0.46, topY + h * 0.12); ctx.lineTo(cx - cw * 0.39, botY - h * 0.08); ctx.lineTo(cx + cw * 0.39, botY - h * 0.08); ctx.lineTo(cx + cw * 0.46, topY + h * 0.12); ctx.closePath(); ctx.clip();
    ctx.fillStyle = o.band || '#fff3dc'; ctx.fillRect(cx - cw, topY, cw * 2, h);
    fitText(ctx, (o.name || [''])[0], cx, topY + h * 0.26, cw * 0.78, h * 0.13, { color: o.text || '#5a3218', align: 'center', weight: 800 });
    if (o.sub) fitText(ctx, o.sub, cx, topY + h * 0.44, cw * 0.72, h * 0.065, { color: o.text2 || o.text || '#5a3218', align: 'center', weight: 600 });
    ctx.fillStyle = o.accent || '#e8453c'; ctx.fillRect(cx - cw, botY - h * 0.13, cw * 2, h * 0.035);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35; fillRR(ctx, cx - cw * 0.3, topY + h * 0.08, w * 0.05, h * 0.56, 3, '#fff'); ctx.restore();
  } else if (o.form === 'cake') {
    // strawberry shortcake slice
    const tw = w * 0.72, th = h * 0.48, ty = y + h * 0.22;
    ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th); ctx.lineTo(cx + tw * 0.48, ty + th); ctx.lineTo(cx + tw * 0.48, ty + th * 0.16); ctx.lineTo(cx - tw * 0.48, ty); ctx.closePath();
    ctx.fillStyle = '#fff3dd'; ctx.fill(); strokePath(ctx, 'rgba(80,50,35,0.65)', 2);
    // layers
    ctx.fillStyle = '#ffe1a8'; ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th * 0.46); ctx.lineTo(cx + tw * 0.48, ty + th * 0.46); ctx.lineTo(cx + tw * 0.48, ty + th * 0.64); ctx.lineTo(cx - tw * 0.48, ty + th * 0.64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb7c8'; ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th * 0.2); ctx.lineTo(cx + tw * 0.48, ty + th * 0.2); ctx.lineTo(cx + tw * 0.48, ty + th * 0.34); ctx.lineTo(cx - tw * 0.48, ty + th * 0.34); ctx.closePath(); ctx.fill();
    // strawberries
    for (let i = 0; i < 3; i++) {
      const sx = cx - tw * 0.28 + i * tw * 0.28, sy = ty - h * 0.05;
      ctx.beginPath(); ctx.moveTo(sx, sy - h * 0.09); ctx.bezierCurveTo(sx + w * 0.09, sy - h * 0.05, sx + w * 0.07, sy + h * 0.07, sx, sy + h * 0.07); ctx.bezierCurveTo(sx - w * 0.07, sy + h * 0.07, sx - w * 0.09, sy - h * 0.05, sx, sy - h * 0.09); ctx.fillStyle = '#e8453c'; ctx.fill(); strokePath(ctx, 'rgba(90,20,20,0.6)', 1.4);
    }
    // label
    fillRR(ctx, cx - w * 0.3, y + h * 0.76, w * 0.6, h * 0.17, 8, o.band || '#fff3dc', 'rgba(60,35,25,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.845, w * 0.5, h * 0.105, { color: o.text || '#b53a41', align: 'center', weight: 800 });
  } else if (o.form === 'macaron') {
    const cols = o.cols || ['#ffb7c8', '#bfe8d8', '#fff1b8', '#d9c2ff', '#ffd0a8'];
    for (let i = 0; i < 3; i++) {
      const mx = cx + (i - 1) * w * 0.26, my = y + h * 0.5 + (i === 1 ? -h * 0.09 : h * 0.04);
      ctx.beginPath(); ctx.ellipse(mx, my - h * 0.09, w * 0.16, h * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); strokePath(ctx, 'rgba(90,50,55,0.55)', 1.6);
      ctx.beginPath(); ctx.ellipse(mx, my + h * 0.09, w * 0.16, h * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); strokePath(ctx, 'rgba(90,50,55,0.55)', 1.6);
      fillRR(ctx, mx - w * 0.15, my - h * 0.045, w * 0.3, h * 0.09, 3, '#fff8ec');
    }
    fillRR(ctx, cx - w * 0.4, y + h * 0.8, w * 0.8, h * 0.15, 8, o.band || '#ffb7c8', 'rgba(120,50,70,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.875, w * 0.66, h * 0.1, { color: o.text || '#7a2a45', align: 'center', weight: 800 });
  } else if (o.form === 'donut') {
    for (let i = 0; i < 2; i++) {
      const dx = cx + (i - 0.5) * w * 0.34, dy = y + h * 0.46 + (i ? h * 0.06 : -h * 0.04);
      ctx.beginPath(); ctx.arc(dx, dy, w * 0.24, 0, Math.PI * 2); ctx.fillStyle = i ? '#f2c98a' : '#ffd9a8'; ctx.fill(); strokePath(ctx, 'rgba(90,55,30,0.6)', 1.8);
      ctx.beginPath(); ctx.arc(dx, dy, w * 0.24, 0, Math.PI * 2); ctx.fillStyle = i ? '#8a5634' : '#ff9ec0'; ctx.fill();
      ctx.beginPath(); ctx.arc(dx, dy, w * 0.09, 0, Math.PI * 2); ctx.fillStyle = '#fff3dc'; ctx.fill(); strokePath(ctx, 'rgba(90,55,30,0.6)', 1.6);
      ctx.fillStyle = '#fff8e8';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(dx + Math.cos(k * 1.05) * w * 0.16, dy + Math.sin(k * 1.05) * w * 0.16, w * 0.018, 0, Math.PI * 2); ctx.fill(); }
    }
    fillRR(ctx, cx - w * 0.4, y + h * 0.8, w * 0.8, h * 0.15, 8, o.band || '#fff3dc', 'rgba(60,35,25,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.875, w * 0.66, h * 0.1, { color: o.text || '#7a4a2a', align: 'center', weight: 800 });
  } else if (o.form === 'choco') {
    ctx.beginPath(); ctx.arc(cx, y + h * 0.56, w * 0.42, 0, Math.PI * 2); ctx.fillStyle = o.band || '#5a3a2a'; ctx.fill(); strokePath(ctx, 'rgba(25,20,20,0.7)', 2);
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(cx + (i % 2 ? 1 : -1) * w * 0.12, y + h * 0.48 + (i > 1 ? h * 0.16 : 0)); ctx.rotate(i * 0.5); fillRR(ctx, -w * 0.11, -h * 0.09, w * 0.22, h * 0.18, 5, '#7a4a2e', 'rgba(35,20,12,0.7)', 1.4); fillRR(ctx, -w * 0.07, -h * 0.05, w * 0.09, h * 0.05, 2, 'rgba(255,220,180,0.4)'); ctx.restore(); }
    fillRR(ctx, cx - w * 0.4, y + h * 0.8, w * 0.8, h * 0.15, 8, o.band2 || '#ffd23f', 'rgba(80,45,20,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.875, w * 0.66, h * 0.1, { color: o.text || '#5a3218', align: 'center', weight: 800 });
  } else if (o.form === 'choux') {
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.34, 0, Math.PI * 2); ctx.fillStyle = '#e8b36a'; ctx.fill(); strokePath(ctx, 'rgba(90,55,30,0.65)', 2);
    ctx.beginPath(); ctx.arc(cx, y + h * 0.42, w * 0.24, Math.PI, Math.PI * 2); ctx.fillStyle = '#fff6e6'; ctx.fill();
    ctx.fillStyle = '#fff8ee';
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(cx - w * 0.2 + k * w * 0.1, y + h * 0.42 + Math.sin(k) * h * 0.03, w * 0.07, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, y + h * 0.36, w * 0.08, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill();
    fillRR(ctx, cx - w * 0.4, y + h * 0.8, w * 0.8, h * 0.15, 8, o.band || '#fff3dc', 'rgba(60,35,25,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.875, w * 0.66, h * 0.1, { color: o.text || '#7a4a2a', align: 'center', weight: 800 });
  } else if (o.form === 'warabi') {
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.78, w * 0.4, h * 0.14, 0, 0, Math.PI * 2); ctx.fillStyle = '#f3ead2'; ctx.fill(); strokePath(ctx, 'rgba(80,55,35,0.55)', 1.8);
    for (let i = 0; i < 3; i++) {
      const dx = cx + (i - 1) * w * 0.22, dy = y + h * 0.52 + (i === 1 ? -h * 0.1 : 0);
      ctx.beginPath(); ctx.arc(dx, dy, w * 0.16, 0, Math.PI * 2); ctx.fillStyle = '#8a5a34'; ctx.fill(); strokePath(ctx, 'rgba(40,22,10,0.7)', 1.8);
      ctx.fillStyle = 'rgba(255,240,200,0.45)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(dx + Math.cos(k * 1.3) * w * 0.08, dy + Math.sin(k * 1.3) * w * 0.08, w * 0.018, 0, Math.PI * 2); ctx.fill(); }
    }
    fillRR(ctx, cx - w * 0.4, y + h * 0.82, w * 0.8, h * 0.13, 8, o.band || '#7a4a2e', 'rgba(40,22,10,0.5)', 1.4);
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.888, w * 0.66, h * 0.09, { color: '#fff3dc', align: 'center', weight: 800 });
  } else {
    // cookie / dorayaki / generic pack
    fillRR(ctx, cx - w * 0.4, y + h * 0.16, w * 0.8, h * 0.78, w * 0.09, o.band || '#fff3dc', 'rgba(60,35,25,0.55)', 2);
    ctx.fillStyle = o.accent || '#e8453c'; ctx.fillRect(cx - w * 0.4, y + h * 0.16, w * 0.8, h * 0.12);
    fitText(ctx, o.brand || 'あまやどり', cx, y + h * 0.22, w * 0.66, h * 0.06, { color: '#fff8e8', align: 'center', weight: 800 });
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.arc(cx + (i - 0.5) * w * 0.26, y + h * 0.57, w * 0.17, 0, Math.PI * 2); ctx.fillStyle = o.form === 'dorayaki' ? '#b06a3a' : '#e8b56a'; ctx.fill(); strokePath(ctx, 'rgba(70,40,20,0.65)', 1.8);
      if (o.form === 'dorayaki') { ctx.beginPath(); ctx.arc(cx + (i - 0.5) * w * 0.26, y + h * 0.55, w * 0.16, Math.PI, Math.PI * 2); ctx.fillStyle = '#d9924a'; ctx.fill(); }
      else { ctx.fillStyle = 'rgba(90,50,25,0.7)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(cx + (i - 0.5) * w * 0.26 + Math.cos(k * 1.2) * w * 0.08, y + h * 0.57 + Math.sin(k * 1.2) * w * 0.08, w * 0.022, 0, Math.PI * 2); ctx.fill(); } }
    }
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.84, w * 0.68, h * 0.1, { color: o.text || '#6a3a22', align: 'center', weight: 800 });
  }
  ctx.restore();
}

// ===========================================================================
// HOUSEHOLD GOODS
// ===========================================================================
function drawHousehold(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  ctx.save();
  if (o.form === 'box') {
    const bw = w * 0.82, bh = h * 0.58, by = y + h * 0.24;
    fillRR(ctx, cx - bw / 2, by + h * 0.03, bw, bh, w * 0.05, shade(o.bg1, -0.35), 'rgba(25,22,38,0.6)', 1.8);
    ctx.save(); roundRect(ctx, cx - bw / 2, by, bw, bh, w * 0.05); ctx.clip();
    ctx.fillStyle = lg(ctx, cx - bw / 2, by, cx + bw / 2, by + bh, [[0, shade(o.bg1, 0.28)], [0.6, o.bg1], [1, shade(o.bg1, -0.14)]]); ctx.fillRect(cx - bw / 2, by, bw, bh);
    ctx.fillStyle = o.accent || '#2aa7a0'; ctx.fillRect(cx - bw / 2, by, bw, bh * 0.16);
    fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.085, bw * 0.82, h * 0.05, { color: '#fff8e8', align: 'center', weight: 800 });
    const lines = o.name || [];
    lines.forEach((ln, i) => fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.38 + i * 0.19 : 0.44), bw * 0.86, h * 0.105, { color: o.text || '#fff', align: 'center', weight: 800, stroke: 'rgba(30,20,20,0.35)', strokeW: 2 }));
    fitText(ctx, o.sub || '', cx, by + bh * 0.86, bw * 0.8, h * 0.05, { color: o.subColor || o.text || '#fff', align: 'center', weight: 600 });
    ctx.restore();
    roundRect(ctx, cx - bw / 2, by, bw, bh, w * 0.05); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.8);
    // tissue puff / mask / etc
    if (o.puff) {
      ctx.beginPath(); ctx.moveTo(cx - w * 0.16, by + 2); ctx.bezierCurveTo(cx - w * 0.24, by - h * 0.14, cx - w * 0.02, by - h * 0.18, cx + w * 0.02, by - h * 0.06); ctx.bezierCurveTo(cx + w * 0.08, by - h * 0.16, cx + w * 0.26, by - h * 0.1, cx + w * 0.16, by + 2); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill(); strokePath(ctx, 'rgba(60,60,80,0.45)', 1.5);
    }
  } else if (o.form === 'bottle' || o.form === 'pump') {
    const bw = w * 0.56, by = y + h * 0.16, bh = h * 0.74;
    // pump/cap
    if (o.form === 'pump') {
      fillRR(ctx, cx - w * 0.09, y + h * 0.02, w * 0.2, h * 0.05, 3, o.cap || '#f4f1e8', 'rgba(25,22,38,0.5)', 1.4);
      fillRR(ctx, cx - w * 0.03, y + h * 0.05, w * 0.07, h * 0.07, 2, o.cap || '#f4f1e8');
      fillRR(ctx, cx - w * 0.02, y + h * 0.02, w * 0.24, w * 0.06, 3, o.cap || '#f4f1e8', 'rgba(25,22,38,0.5)', 1.2);
    } else {
      fillRR(ctx, cx - w * 0.17, y + h * 0.055, w * 0.34, h * 0.085, w * 0.05, o.cap || '#f4f1e8', 'rgba(25,22,38,0.55)', 1.5);
    }
    // body
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.17, y + h * 0.14);
    ctx.bezierCurveTo(cx - w * 0.36, y + h * 0.17, cx - w * 0.31, y + h * 0.25, cx - w * 0.31, y + h * 0.34);
    ctx.lineTo(cx - w * 0.29, y + h * 0.86);
    ctx.quadraticCurveTo(cx - w * 0.29, y + h * 0.92, cx - w * 0.22, y + h * 0.92);
    ctx.lineTo(cx + w * 0.22, y + h * 0.92);
    ctx.quadraticCurveTo(cx + w * 0.29, y + h * 0.92, cx + w * 0.29, y + h * 0.86);
    ctx.lineTo(cx + w * 0.31, y + h * 0.34);
    ctx.bezierCurveTo(cx + w * 0.31, y + h * 0.25, cx + w * 0.36, y + h * 0.17, cx + w * 0.17, y + h * 0.14);
    ctx.closePath();
    ctx.fillStyle = lg(ctx, cx - w * 0.32, 0, cx + w * 0.32, 0, [[0, shade(o.bg1, -0.32)], [0.25, o.bg1], [0.48, shade(o.bg1, 0.32)], [0.74, o.bg1], [1, shade(o.bg1, -0.34)]]);
    ctx.fill(); strokePath(ctx, 'rgba(25,22,38,0.66)', 1.8);
    // label
    fillRR(ctx, cx - w * 0.29, y + h * 0.38, w * 0.58, h * 0.42, w * 0.05, o.label || '#fff3dc', 'rgba(40,30,25,0.5)', 1.5);
    fitText(ctx, o.brand || 'あまやどり', cx, y + h * 0.44, w * 0.46, h * 0.045, { color: o.accent || '#2aa7a0', align: 'center', weight: 800 });
    const lines = o.name || [];
    lines.forEach((ln, i) => fitText(ctx, ln, cx, y + h * (lines.length > 1 ? 0.54 + i * 0.115 : 0.58), w * 0.5, h * 0.095, { color: o.text || '#2a3a50', align: 'center', weight: 800 }));
    fitText(ctx, o.sub || '', cx, y + h * 0.725, w * 0.46, h * 0.048, { color: o.text2 || o.accent || '#2a3a50', align: 'center', weight: 600 });
    ctx.save(); ctx.globalAlpha = 0.35; fillRR(ctx, cx - w * 0.24, y + h * 0.26, w * 0.06, h * 0.58, 4, '#fff'); ctx.restore();
  } else if (o.form === 'blister') {
    // battery blister card
    const bw = w * 0.72, bh = h * 0.64, by = y + h * 0.2;
    fillRR(ctx, cx - bw / 2, by, bw, bh, w * 0.06, o.bg1 || '#2b2a3d', 'rgba(25,22,38,0.66)', 2);
    ctx.fillStyle = o.accent || '#ffd23f'; ctx.fillRect(cx - bw / 2, by, bw, bh * 0.16);
    fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.085, bw * 0.86, h * 0.05, { color: '#2b2a3d', align: 'center', weight: 800 });
    for (let i = 0; i < 2; i++) {
      const yy = by + bh * (0.36 + i * 0.28);
      fillRR(ctx, cx - bw * 0.34, yy - bh * 0.1, bw * 0.68, bh * 0.2, 6, '#e8b83a', 'rgba(40,30,15,0.6)', 1.6);
      fillRR(ctx, cx - bw * 0.34, yy - bh * 0.115, bw * 0.68, bh * 0.06, 4, '#c9ced6', 'rgba(40,30,15,0.5)', 1.2);
      fitText(ctx, '＋', cx + bw * 0.22, yy + 1, bw * 0.2, h * 0.07, { color: '#3a2a12', align: 'center', weight: 800 });
    }
    fitText(ctx, (o.name || [''])[0], cx, y + h * 0.93, w * 0.7, h * 0.095, { color: o.text || '#2b2a3d', align: 'center', weight: 800 });
  } else if (o.form === 'notebook') {
    const bw = w * 0.72, bh = h * 0.76, by = y + h * 0.1;
    fillRR(ctx, cx - bw / 2, by + 4, bw, bh, 6, 'rgba(20,20,35,0.25)');
    fillRR(ctx, cx - bw / 2, by, bw, bh, 6, o.bg1 || '#f2c94c', 'rgba(25,22,38,0.66)', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) ctx.fillRect(cx - bw * 0.34, by + bh * (0.36 + i * 0.08), bw * 0.68, 2);
    fillRR(ctx, cx - bw * 0.42, by + bh * 0.12, bw * 0.84, bh * 0.16, 4, o.accent || '#e8453c');
    fitText(ctx, (o.name || [''])[0], cx, by + bh * 0.2, bw * 0.74, h * 0.085, { color: '#fff8e8', align: 'center', weight: 800 });
    // spiral rings
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(cx - bw / 2, by + bh * (0.14 + i * 0.11), w * 0.035, 0, Math.PI * 2); ctx.fillStyle = '#e8e4dc'; ctx.fill(); strokePath(ctx, 'rgba(40,35,35,0.55)', 1.2); }
    fitText(ctx, o.sub || 'B5 60枚', cx, by + bh * 0.86, bw * 0.7, h * 0.05, { color: o.text || '#4a3a20', align: 'center', weight: 700 });
  } else if (o.form === 'roll') {
    // wrap / garbage bag roll box or roll
    const bw = w * 0.74, bh = h * 0.52, by = y + h * 0.26;
    fillRR(ctx, cx - bw / 2, by + 4, bw, bh, w * 0.05, 'rgba(20,20,35,0.24)');
    fillRR(ctx, cx - bw / 2, by, bw, bh, w * 0.05, o.bg1 || '#f3ead2', 'rgba(25,22,38,0.66)', 1.9);
    ctx.fillStyle = o.accent || '#7bd4cb'; ctx.fillRect(cx - bw / 2, by, bw, bh * 0.2);
    fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.1, bw * 0.82, h * 0.05, { color: '#fff8e8', align: 'center', weight: 800 });
    const lines = o.name || [];
    lines.forEach((ln, i) => fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.38 + i * 0.18 : 0.44), bw * 0.84, h * 0.095, { color: o.text || '#4a3a20', align: 'center', weight: 800 }));
    // roll illustration
    ctx.beginPath(); ctx.ellipse(cx, by + bh * 0.86, bw * 0.34, bh * 0.14, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff8ec'; ctx.fill(); strokePath(ctx, 'rgba(50,40,30,0.55)', 1.6);
    ctx.beginPath(); ctx.ellipse(cx, by + bh * 0.86, bw * 0.1, bh * 0.045, 0, 0, Math.PI * 2); ctx.fillStyle = '#d9c9a8'; ctx.fill();
    fitText(ctx, o.sub || '', cx, by + bh * 1.06, bw * 0.8, h * 0.052, { color: o.text || '#4a3a20', align: 'center', weight: 700 });
  } else {
    // pack: wet wipes / sponge / toothbrush / masks pouch
    const bw = w * 0.76, bh = h * 0.62, by = y + h * 0.2;
    fillRR(ctx, cx - bw / 2, by + 4, bw, bh, w * 0.08, 'rgba(20,20,35,0.24)');
    fillRR(ctx, cx - bw / 2, by, bw, bh, w * 0.08, o.bg1 || '#7bd4a8', 'rgba(25,22,38,0.66)', 2);
    fillRR(ctx, cx - bw / 2, by, bw, bh * 0.22, w * 0.08, o.accent || '#fff3dc');
    fitText(ctx, o.brand || 'あまやどり', cx, by + bh * 0.11, bw * 0.84, h * 0.05, { color: o.accentText || '#3a3a2a', align: 'center', weight: 800 });
    const lines = o.name || [];
    lines.forEach((ln, i) => fitText(ctx, ln, cx, by + bh * (lines.length > 1 ? 0.42 + i * 0.18 : 0.48), bw * 0.84, h * 0.1, { color: o.text || '#fff', align: 'center', weight: 800, stroke: 'rgba(30,20,20,0.35)', strokeW: 2 }));
    fitText(ctx, o.sub || '', cx, by + bh * 0.86, bw * 0.8, h * 0.05, { color: o.subColor || o.text || '#fff', align: 'center', weight: 600 });
    if (o.flip) { fillRR(ctx, cx - w * 0.18, by + bh * 0.34, w * 0.36, h * 0.13, 6, 'rgba(255,255,255,0.85)', 'rgba(40,40,50,0.5)', 1.4); }
    ctx.save(); ctx.globalAlpha = 0.3; fillRR(ctx, cx - bw * 0.4, by + bh * 0.1, w * 0.055, bh * 0.76, 3, '#fff'); ctx.restore();
  }
  ctx.restore();
}

// ===========================================================================
// BREAD
// ===========================================================================
function drawBread(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  ctx.save();
  // clear bag
  ctx.globalAlpha = 0.35; fillRR(ctx, cx - w * 0.42, y + h * 0.1, w * 0.84, h * 0.8, w * 0.08, '#fff'); ctx.globalAlpha = 1;
  if (o.kind === 'loaf') {
    fillRR(ctx, cx - w * 0.34, y + h * 0.22, w * 0.68, h * 0.52, w * 0.12, '#f6e3b8', 'rgba(110,70,30,0.65)', 2);
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.24, w * 0.34, h * 0.1, 0, Math.PI, Math.PI * 2); ctx.fillStyle = '#d9a05a'; ctx.fill(); strokePath(ctx, 'rgba(110,70,30,0.65)', 2);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx - w * 0.18 + i * w * 0.18, y + h * 0.28, w * 0.07, h * 0.03, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(140,90,40,0.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  } else if (o.kind === 'melon') {
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.33, 0, Math.PI * 2); ctx.fillStyle = '#e8c46a'; ctx.fill(); strokePath(ctx, 'rgba(120,80,25,0.65)', 2.2);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.33, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(160,110,40,0.55)'; ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * w * 0.11, y + h * 0.14); ctx.lineTo(cx + i * w * 0.11 + w * 0.08, y + h * 0.86); ctx.stroke(); }
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx - w * 0.36, y + h * 0.5 + i * h * 0.09); ctx.lineTo(cx + w * 0.36, y + h * 0.5 + i * h * 0.09); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.33, 0, Math.PI * 2); strokePath(ctx, 'rgba(120,80,25,0.65)', 2.2);
  } else if (o.kind === 'curry') {
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.5, w * 0.34, h * 0.24, -0.15, 0, Math.PI * 2); ctx.fillStyle = '#e0a23c'; ctx.fill(); strokePath(ctx, 'rgba(110,65,20,0.7)', 2.2);
    ctx.fillStyle = 'rgba(160,100,30,0.7)';
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - w * 0.25 + Math.cos(i * 1.7) * w * 0.23, y + h * 0.5 + Math.sin(i * 2.3) * h * 0.13, w * 0.025, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.kind === 'an') {
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.32, 0, Math.PI * 2); ctx.fillStyle = '#d99a55'; ctx.fill(); strokePath(ctx, 'rgba(100,60,25,0.7)', 2.2);
    ctx.fillStyle = '#fff3d0'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(cx + Math.cos(i * 0.8) * w * 0.13, y + h * 0.42 + Math.sin(i * 0.8) * h * 0.06, w * 0.022, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(cx - w * 0.1, y + h * 0.42, w * 0.12, h * 0.06, -0.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,240,210,0.4)'; ctx.fill();
  } else if (o.kind === 'baguette') {
    ctx.save(); ctx.translate(cx, y + h * 0.5); ctx.rotate(-0.5);
    fillRR(ctx, -w * 0.46, -h * 0.14, w * 0.92, h * 0.28, w * 0.14, '#e2b06a', 'rgba(110,65,25,0.7)', 2.2);
    ctx.strokeStyle = 'rgba(140,85,35,0.6)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.14 - w * 0.04, -h * 0.11); ctx.lineTo(i * w * 0.14 + w * 0.04, h * 0.11); ctx.stroke(); }
    ctx.restore();
  } else {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + (i - 1) * w * 0.24, y + h * 0.5 + (i === 1 ? -h * 0.1 : h * 0.06), w * 0.18, 0, Math.PI * 2); ctx.fillStyle = i === 1 ? '#e8bd76' : '#d9a45a'; ctx.fill(); strokePath(ctx, 'rgba(110,65,25,0.7)', 2); ctx.beginPath(); ctx.ellipse(cx + (i - 1) * w * 0.24 - w * 0.04, y + h * 0.5 + (i === 1 ? -h * 0.14 : h * 0.02), w * 0.07, h * 0.03, -0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,240,210,0.5)'; ctx.fill(); }
  }
  // label
  fillRR(ctx, cx - w * 0.38, y + h * 0.72, w * 0.76, h * 0.2, 8, o.band || '#fff3dc', 'rgba(80,50,25,0.55)', 1.6);
  ctx.fillStyle = o.accent || '#e8664a'; ctx.fillRect(cx - w * 0.38, y + h * 0.72, w * 0.76, h * 0.045);
  fitText(ctx, (o.name || [''])[0], cx, y + h * 0.825, w * 0.66, h * 0.1, { color: o.text || '#5a3218', align: 'center', weight: 800 });
  // top tie
  ctx.fillStyle = o.accent || '#e8664a'; ctx.fillRect(cx - w * 0.16, y + h * 0.05, w * 0.32, h * 0.05);
  fitText(ctx, o.sub || '', cx, y + h * 0.075, w * 0.3, h * 0.04, { color: '#fff8e8', align: 'center', weight: 700 });
  // bag sheen
  ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(cx - w * 0.34, y + h * 0.14); ctx.lineTo(cx - w * 0.26, y + h * 0.14); ctx.lineTo(cx - w * 0.4, y + h * 0.86); ctx.lineTo(cx - w * 0.46, y + h * 0.86); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.restore();
}

// ===========================================================================
// CIGARETTE PACKS
// ===========================================================================
function drawCig(ctx, x, y, w, h, o) {
  ctx.save();
  const bx = x + 2, bw = w - 4, by = y + 2, bh = h - 4;
  fillRR(ctx, bx, by, bw, bh, 5, o.bg, 'rgba(20,18,30,0.7)', 1.6);
  // top band
  fillRR(ctx, bx, by, bw, bh * 0.2, 5, o.accent || '#ffd23f');
  // emblem
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.46, w * 0.19, 0, Math.PI * 2); ctx.fillStyle = o.emblem || '#fff3dc'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.46, w * 0.1, 0, Math.PI * 2); ctx.fillStyle = o.bg; ctx.fill();
  // brand
  fitText(ctx, o.brand, x + w / 2, y + h * 0.115, bw * 0.82, h * 0.085, { color: o.accentText || '#2a2020', align: 'center', weight: 800, family: EN });
  fitText(ctx, o.name, x + w / 2, y + h * 0.68, bw * 0.86, h * 0.1, { color: o.text || '#fff8e8', align: 'center', weight: 800 });
  // warning band
  ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fillRect(bx + 1, y + h * 0.82, bw - 2, h * 0.13);
  fitText(ctx, o.warn || '加熱式', x + w / 2, y + h * 0.885, bw * 0.84, h * 0.055, { color: '#3a2a2a', align: 'center', weight: 700 });
  ctx.restore();
}

// ===========================================================================
// DESCRIPTORS
// ===========================================================================
const G = []; // goods specs
function g(name, kind, w, h, worldH, draw, extra = {}) { G.push({ name, kind, w, h, worldH, draw, extra }); }

// ---- drinks ----
const bot = (name, o) => g(name, 'drink_bottle', 84, 200, o.worldH || 0.215, (c, x, y, w, h) => drawBottle(c, x, y, w, h, o), o);
const can = (name, o) => g(name, 'drink_can', 80, 134, o.worldH || 0.136, (c, x, y, w, h) => drawCan(c, x, y, w, h, o), o);
const carton = (name, o) => g(name, 'drink_carton', 78, 150, o.worldH || 0.158, (c, x, y, w, h) => drawCarton(c, x, y, w, h, o), o);
const sbot = (name, o) => g(name, 'drink_small', 70, 150, o.worldH || 0.15, (c, x, y, w, h) => drawBottle(c, x, y, w, h, { ...o, cap: o.cap || '#f2eddc' }), o);
const bbot = (name, o) => g(name, 'drink_big', 88, 212, o.worldH || 0.252, (c, x, y, w, h) => drawBottle(c, x, y, w, h, o), o);

bot('d_tea', { name: ['緑茶'], brand: 'あまやどり', sub: '香りひろがる', body: '#7cc142', label: '#f8f4e2', accent: '#2f6d2a', text: '#245a22', cap: '#f4f1e4', tag: '国産茶葉', motif: 'leaf', cold: true });
bot('d_barley', { name: ['麦茶'], brand: 'あまやどり', sub: 'すっきり', body: '#b4762f', label: '#fff3d8', accent: '#7a4a1a', text: '#5a3218', cap: '#f4e8d0', tag: 'カフェインゼロ', cold: true });
bot('d_water', { name: ['天然水'], brand: 'あまやどり', sub: 'やわらかい', body: '#a9d9ee', label: '#eef8ff', accent: '#2b86b8', text: '#1f6a92', cap: '#3f9fd0', tag: '500ml', motif: 'drop', cold: true });
bot('d_sports', { name: ['スポーツ'], brand: 'あまやどり', sub: '汗をかいたら', body: '#d9f0ff', label: '#ffffff', accent: '#2a6fe0', text: '#1f55b0', cap: '#2a6fe0', tag: '500ml', cold: true });
bot('d_cola', { name: ['コーラ'], brand: 'AMAYA', sub: 'はじける', body: '#3a2218', label: '#e33a33', accent: '#ffffff', text: '#ffffff', cap: '#e33a33', tag: '500ml', cold: true });
bot('d_ramune', { name: ['ラムネ'], brand: 'あまやどり', sub: '夏の味', body: '#bfe8ff', label: '#6fc7f2', accent: '#ffffff', text: '#124a6e', cap: '#ffffff', tag: '500ml', cold: true });
bot('d_orange', { name: ['オレンジ'], brand: 'あまやどり', sub: '果汁100%', body: '#ffa52e', label: '#fff2c9', accent: '#e06a1a', text: '#b0480e', cap: '#f08a1e', tag: '100%', cold: true });
bot('d_apple', { name: ['りんご'], brand: 'あまやどり', sub: '信州産', body: '#f2d15a', label: '#e94b3c', accent: '#fff', text: '#ffffff', cap: '#e94b3c', tag: '果汁100%', cold: true });
bot('d_peach', { name: ['もも'], brand: 'あまやどり', sub: 'とろける甘さ', body: '#ffb7c4', label: '#ffe9ee', accent: '#e8567d', text: '#b83a5e', cap: '#ff8fa8', tag: '果汁100%', cold: true });
bot('d_grape', { name: ['ぶどう'], brand: 'あまやどり', sub: '濃厚', body: '#8a5bd6', label: '#f1e8ff', accent: '#5a2e9e', text: '#4a2680', cap: '#6a3fb8', tag: '果汁100%', cold: true });
bot('d_milktea', { name: ['ミルク', 'ティー'], brand: 'あまやどり', sub: 'まろやか', body: '#c58a55', label: '#fff1dc', accent: '#8a4f2a', text: '#5a3218', cap: '#fff1dc', tag: '500ml', cold: true });
bot('d_cafe', { name: ['カフェ', 'オレ'], brand: 'AMAYA CAFE', sub: '甘さひかえめ', body: '#b67a4a', label: '#3a2a22', accent: '#d9a86c', text: '#ffe9c8', cap: '#2a1f1a', tag: '500ml', cold: true });
bot('d_oolong', { name: ['烏龍茶'], brand: 'あまやどり', sub: '香ばしい', body: '#a86a2a', label: '#f4ead2', accent: '#5d3a16', text: '#4a2e12', cap: '#e8d4b0', tag: '500ml', motif: 'leaf', cold: true });

can('c_coffee_black', { name: ['コーヒー', '無糖'], brand: 'AMAYA', sub: 'BLACK', body: '#2b2a33', accent: '#c9a25c', text: '#fff3dc', subColor: '#d9c49a', dot: '#c9a25c' });
can('c_coffee_mild', { name: ['コーヒー', '微糖'], brand: 'AMAYA', sub: 'MILD', body: '#d9b36a', accent: '#3a2a22', text: '#3a2a22', subColor: '#3a2a22', dot: '#3a2a22' });
can('c_energy', { name: ['エナジー'], brand: 'AMAYA', sub: 'ENERGY', body: '#1e2a52', accent: '#ffd23f', text: '#ffe35a', subColor: '#ffd23f', dot: '#ffd23f' });
can('c_cola', { name: ['コーラ'], brand: 'AMAYA', sub: '350ml', body: '#e33a33', accent: '#ffffff', text: '#ffffff' });
can('c_oolong', { name: ['烏龍茶'], brand: 'あまやどり', sub: '350ml', body: '#8a5a2a', accent: '#f4ead2', text: '#fff4dc' });
can('c_juice', { name: ['オレンジ'], brand: 'あまやどり', sub: '350ml', body: '#ffa52e', accent: '#fff3d0', text: '#7a3a10' });
can('c_beer', { name: ['ビール'], brand: 'AMAYA', sub: '350ml', body: '#e8b83a', accent: '#1e1e2c', text: '#1e1e2c', subColor: '#1e1e2c', dot: '#c93a2a' });
can('c_chuhai', { name: ['チューハイ'], brand: 'AMAYA', sub: 'レモン', body: '#f4e65a', accent: '#ffffff', text: '#3a5a1a', subColor: '#3a5a1a', dot: '#7cc142' });
can('c_soda', { name: ['ソーダ'], brand: 'AMAYA', sub: '350ml', body: '#6fc7f2', accent: '#ffffff', text: '#124a6e' });
can('c_latte', { name: ['カフェ', 'ラテ'], brand: 'AMAYA CAFE', sub: 'Latte', body: '#e8d3b4', accent: '#2f6d6a', text: '#2f5a5a', subColor: '#2f5a5a', dot: '#2f6d6a' });
can('c_tea_lemon', { name: ['紅茶'], brand: 'あまやどり', sub: 'レモン', body: '#f0c14a', accent: '#7a3a1a', text: '#7a3a1a', subColor: '#7a3a1a', dot: '#e8d23c' });

carton('k_milk', { name: ['牛乳'], brand: 'あまやどり', sub: '要冷蔵 1000ml', body: '#f6f1e2', accent: '#2a7fc0', text: '#ffffff', subColor: '#2a7fc0', worldH: 0.158 });
carton('k_juice', { name: ['りんご'], brand: 'あまやどり', sub: '果汁100%', body: '#f3d55c', accent: '#e05a3a', text: '#ffffff', subColor: '#8a2a1a' });
carton('k_tea', { name: ['麦茶'], brand: 'あまやどり', sub: '1000ml', body: '#c58a45', accent: '#5a3218', text: '#fff3d8', subColor: '#5a3218' });
carton('k_soy', { name: ['豆乳'], brand: 'あまやどり', sub: '調製豆乳', body: '#f3ead2', accent: '#6a9a3a', text: '#ffffff', subColor: '#3f6a2a' });

sbot('s_yogurt', { name: ['乳酸菌'], brand: 'あまやどり', sub: '飲むヨーグルト', body: '#f6f0e2', label: '#fff8ec', accent: '#e8536a', text: '#d83a58', cap: '#e8536a', tag: '200ml', cold: true });
sbot('s_vitamin', { name: ['ビタミン'], brand: 'AMAYA', sub: '元気チャージ', body: '#f2d23c', label: '#fff3c0', accent: '#3a2a22', text: '#3a2a22', cap: '#3a2a22', tag: '100ml', cold: true });
sbot('s_water', { name: ['水'], brand: 'あまやどり', sub: '富士の天然水', body: '#cfeaf5', label: '#f2fbff', accent: '#2b86b8', text: '#1f6a92', cap: '#3f9fd0', tag: '280ml', cold: true });
sbot('s_hojicha', { name: ['ほうじ茶'], brand: 'あまやどり', sub: '香ばし', body: '#b8773a', label: '#f7ecd2', accent: '#5a3218', text: '#5a3218', cap: '#e8d4b0', tag: '280ml', cold: true });

bbot('b_tea', { name: ['お茶'], brand: 'あまやどり', sub: '1L', body: '#7cc142', label: '#f8f4e2', accent: '#2f6d2a', text: '#245a22', cap: '#f4f1e4', tag: '1L', cold: true });
bbot('b_water', { name: ['天然水'], brand: 'あまやどり', sub: '1L', body: '#a9d9ee', label: '#eef8ff', accent: '#2b86b8', text: '#1f6a92', cap: '#3f9fd0', tag: '1L', cold: true });
bbot('b_barley', { name: ['麦茶'], brand: 'あまやどり', sub: '1L', body: '#b4762f', label: '#fff3d8', accent: '#7a4a1a', text: '#5a3218', cap: '#f4e8d0', tag: '1L', cold: true });

// ---- snacks ----
const bag = (name, o) => g(name, 'snack_bag', 110, 166, o.worldH || 0.225, (c, x, y, w, h) => drawBag(c, x, y, w, h, o), o);
const box = (name, o) => g(name, 'snack_box', 110, 130, o.worldH || 0.18, (c, x, y, w, h) => drawBox(c, x, y, w, h, o), o);

bag('sn_chips_salt', { name: ['ポテト', 'チップス'], sub: 'うすしお味', brand: 'あまやどり', bg1: '#ffd23f', bg2: '#f09a2e', accent: '#ffd66a', text: '#5a2a1a', badge: 'No.1', motif: 'chips', bottom: '60g', worldH: 0.235 });
bag('sn_chips_nori', { name: ['のり塩'], sub: '香ばし磯の香り', brand: 'あまやどり', bg1: '#6fbf3f', bg2: '#3f8a2c', accent: '#c8e86a', text: '#fffbe8', badge: '新発売', motif: 'chips', bottom: '60g' });
bag('sn_chips_consomme', { name: ['コンソメ'], sub: 'Wパンチ', brand: 'あまやどり', bg1: '#f28a3a', bg2: '#d95a2a', accent: '#ffd23f', text: '#fff8e8', motif: 'chips', bottom: '60g' });
bag('sn_shrimp', { name: ['えびせん'], sub: '香ばし焼き', brand: 'あまやどり', bg1: '#ff9a6a', bg2: '#e85a4a', accent: '#ffe0a0', text: '#fff8e8', motif: 'chips', bottom: '48g' });
bag('sn_corn', { name: ['コーン', 'スナック'], sub: '焼きとうもろこし', brand: 'あまやどり', bg1: '#ffd23f', bg2: '#f2a02e', accent: '#fff3c0', text: '#6a3a12', motif: 'corn', bottom: '55g', nameSize: 0.14 });
bag('sn_ring', { name: ['スナック', 'リング'], sub: 'サクサク', brand: 'あまやどり', bg1: '#ffb347', bg2: '#f08a2e', accent: '#fff3c0', text: '#5a2a1a', motif: 'chips', bottom: '45g', nameSize: 0.135 });
bag('sn_gummy', { name: ['グミ'], sub: '果汁感たっぷり', brand: 'あまやどり', bg1: '#ff7fa4', bg2: '#e84a7a', accent: '#ffd23f', text: '#fff8ec', badge: '新発売', motif: 'gummy', bottom: '50g' });
bag('sn_marsh', { name: ['マシュマロ'], sub: 'ふわふわ', brand: 'あまやどり', bg1: '#bfe3ff', bg2: '#7fb8e8', accent: '#fff', text: '#2a5a8a', badge: 'ふわふわ', badgeBg: '#e8664a', motif: 'marsh', bottom: '70g' });
bag('sn_cookie', { name: ['クッキー'], sub: 'バター香る', brand: 'あまやどり', bg1: '#e8b36a', bg2: '#c98a3a', accent: '#fff3d8', text: '#fff8ec', motif: 'cookie', bottom: '12枚' });
bag('sn_senbei', { name: ['せんべい'], sub: '醤油だれ', brand: 'あまやどり', bg1: '#8a5a2a', bg2: '#5a3a1a', accent: '#ffd23f', text: '#fff3d8', motif: 'senbei', bottom: '8枚' });
bag('sn_choco', { name: ['チョコ'], sub: 'ひとくち', brand: 'あまやどり', bg1: '#6a3f27', bg2: '#3f2416', accent: '#ffd23f', text: '#ffe9c8', motif: 'choco', bottom: '52g' });
bag('sn_kinoko', { name: ['きのこ村'], sub: 'ひとくちチョコ', brand: 'あまやどり', bg1: '#7cc142', bg2: '#3f7a2a', accent: '#ffd23f', text: '#fffbe8', motif: 'choco', bottom: '46g' });
bag('sn_popcorn', { name: ['ポップ', 'コーン'], sub: 'キャラメル味', brand: 'あまやどり', bg1: '#f6e2b0', bg2: '#e8c47a', accent: '#e8453c', text: '#7a2a1a', motif: 'popcorn', bottom: '50g', nameSize: 0.14 });
bag('sn_pretzel', { name: ['プレッツェル'], sub: '塩バター', brand: 'あまやどり', bg1: '#c98a3a', bg2: '#9a5f22', accent: '#ffe9c0', text: '#fff8e8', motif: 'pretzel', bottom: '60g' });
bag('sn_mint', { name: ['ミント'], sub: 'すっきり爽快', brand: 'あまやどり', bg1: '#7bd4cb', bg2: '#2aa7a0', accent: '#fff', text: '#fffdf2', motif: 'mint', bottom: '35g' });
bag('sn_stick', { name: ['じゃが', 'スティック'], sub: '塩味', brand: 'あまやどり', bg1: '#f2b03a', bg2: '#d98a2a', accent: '#fff3c0', text: '#5a2a1a', motif: 'stick', bottom: '55g', nameSize: 0.14 });

box('bx_choco', { name: ['生チョコ'], sub: '北海道産', brand: 'あまやどり', bg1: '#5a3a2a', accent: '#ffd23f', text: '#ffe9c8', motif: 'choco', bottom: '12粒', badge: '新発売' });
box('bx_cookie', { name: ['焼き菓子'], sub: 'アソート', brand: 'あまやどり', bg1: '#f3ead2', accent: '#c98a3a', accentText: '#fff8e8', text: '#7a4a2a', motif: 'cookie', bottom: '16枚' });
box('bx_wafer', { name: ['ウエハース'], sub: 'バニラ', brand: 'あまやどり', bg1: '#ffe9c8', accent: '#8a5a2a', accentText: '#fff8e8', text: '#7a4a2a', motif: 'cookie', bottom: '12本' });
box('bx_gummy', { name: ['グミ'], sub: 'ミックスベリー', brand: 'あまやどり', bg1: '#ff9ec0', accent: '#fff3dc', accentText: '#b83a5e', text: '#fff8ec', motif: 'gummy', bottom: '50g' });
box('bx_caramel', { name: ['キャラメル'], sub: '昔ながらの', brand: 'あまやどり', bg1: '#e8b36a', accent: '#7a3a1a', accentText: '#fff3d8', text: '#fff8ec', motif: 'choco', bottom: '18粒' });
box('bx_tea', { name: ['ティーバッグ'], sub: '緑茶 20袋', brand: 'あまやどり', bg1: '#7cc142', accent: '#2f6d2a', accentText: '#fffbe8', text: '#fffbe8', motif: 'cookie', bottom: '20袋' });

// ---- cup noodles / instant ----
const cup = (name, o) => g(name, 'cup', 104, 138, o.worldH || 0.18, (c, x, y, w, h) => drawCup(c, x, y, w, h, o), o);
const fbox = (name, o) => g(name, 'instant', 108, 128, o.worldH || 0.175, (c, x, y, w, h) => drawFoodBox(c, x, y, w, h, o), o);
const ccan = (name, o) => g(name, 'canned', 100, 116, o.worldH || 0.135, (c, x, y, w, h) => drawCanFood(c, x, y, w, h, o), o);

cup('cn_miso', { name: ['みそ', 'ラーメン'], sub: '77g', brand: 'あまやどり', bg1: '#e85a3a', accent: '#ffd23f', accentText: '#3a1a10', text: '#fff8e8', subColor: '#ffe9c0' });
cup('cn_shoyu', { name: ['しょうゆ'], sub: '78g', brand: 'あまやどり', bg1: '#d9562f', accent: '#fff3d8', accentText: '#5a2a18', text: '#fff8e8', subColor: '#ffe9c0' });
cup('cn_seafood', { name: ['シーフード'], sub: '80g', brand: 'あまやどり', bg1: '#2a8fc0', accent: '#ffd23f', accentText: '#123a50', text: '#fff8e8', subColor: '#ffe9c0' });
cup('cn_curry', { name: ['カレー'], sub: '78g', brand: 'あまやどり', bg1: '#f2b03a', accent: '#8a4a1a', accentText: '#fff3d8', text: '#fff8e8', subColor: '#fff3d8' });
cup('cn_spicy', { name: ['辛口'], sub: '激辛', brand: 'あまやどり', bg1: '#c92f2f', accent: '#ffd23f', accentText: '#3a1a10', text: '#ffd23f', subColor: '#ffd23f' });
cup('cn_udon', { name: ['きつね', 'うどん'], sub: '74g', brand: 'あまやどり', bg1: '#e8c26a', accent: '#7a3a1a', accentText: '#fff3d8', text: '#fff8e8', subColor: '#fff3d8', nameSize: 0.13 });
cup('cn_soba', { name: ['そば'], sub: '72g', brand: 'あまやどり', bg1: '#5f8a3a', accent: '#fff3d8', accentText: '#3a4a1a', text: '#fffbe8', subColor: '#fff3d8' });
cup('cn_yakisoba', { name: ['焼きそば'], sub: '85g', brand: 'あまやどり', bg1: '#e8663a', accent: '#fff3d8', accentText: '#5a2a18', text: '#fff8e8', subColor: '#ffe9c0' });
cup('cn_tonkotsu', { name: ['とんこつ'], sub: '79g', brand: 'あまやどり', bg1: '#f4e6d0', accent: '#e85a3a', accentText: '#fff8e8', text: '#7a2a1a', subColor: '#7a2a1a', textStroke: 'rgba(255,255,255,0.6)' });
cup('cn_gyudon', { name: ['牛丼'], sub: '85g', brand: 'あまやどり', bg1: '#c94a3a', accent: '#ffd23f', accentText: '#3a1a10', text: '#fff8e8', subColor: '#ffe9c0' });

fbox('inst_curry', { name: ['カレー', 'ルウ'], sub: '中辛', brand: 'あまやどり', bg1: '#f2b03a', accent: '#8a3a1a', accentText: '#fff3d8', text: '#fff8e8', food: '#b06a2a', food2: '#ffd23f', bottom: '180g' });
fbox('inst_hayashi', { name: ['ハヤシ', 'ルウ'], sub: 'コク旨', brand: 'あまやどり', bg1: '#c95a3a', accent: '#fff3d8', accentText: '#5a2a18', text: '#fff8e8', food: '#8a4a22', food2: '#f0a03a', bottom: '180g' });
fbox('inst_pasta', { name: ['パスタ', 'ソース'], sub: 'たらこ', brand: 'あまやどり', bg1: '#7cc142', accent: '#2f6d2a', accentText: '#fffbe8', text: '#fffbe8', food: '#f6e2b0', food2: '#e85a5a', bottom: '120g' });
fbox('inst_rice', { name: ['ごはん'], sub: '国産米', brand: 'あまやどり', bg1: '#f3ead2', accent: '#e8664a', accentText: '#fff8e8', text: '#7a3a1a', food: '#fff8ec', food2: '#e8453c', subColor: '#7a3a1a', bottom: '200g' });
fbox('inst_miso', { name: ['みそ汁'], sub: 'わかめ', brand: 'あまやどり', bg1: '#d9a03a', accent: '#5a3218', accentText: '#fff3d8', text: '#fff8e8', food: '#b07a34', food2: '#5a8a3a', bottom: '8食' });

ccan('can_tuna', { name: ['ツナ'], brand: 'あまやどり', sub: '70g', bg1: '#3f7fe0', accent: '#ffd23f', accentText: '#1a2a50', text: '#fff8e8', food: '#f2c98a', dot: '#ffd23f' });
ccan('can_corn', { name: ['コーン'], brand: 'あまやどり', sub: '190g', bg1: '#ffd23f', accent: '#e8664a', accentText: '#fff8e8', text: '#5a3a12', food: '#ffe06a' });
ccan('can_mack', { name: ['さば'], brand: 'あまやどり', sub: '味噌煮', bg1: '#2aa7a0', accent: '#fff3d8', accentText: '#0e454c', text: '#fffbe8', food: '#e8a04a' });

// ---- sweets (endcap C) ----
const sw = (name, o) => g(name, 'sweets', 106, 126, o.worldH || 0.15, (c, x, y, w, h) => drawSweets(c, x, y, w, h, o), o);
sw('sw_pudding', { form: 'cup', name: ['プリン'], sub: 'とろける', brand: 'あまやどり', bg1: '#f2c94c', band: '#fff8e8', text: '#8a4a1a', accent: '#e8664a', top: '#fff6e0', cherry: true });
sw('sw_cake', { form: 'cake', name: ['いちごケーキ'], band: '#fff8ec', text: '#b83a5e', brand: 'あまやどり' });
sw('sw_macaron', { form: 'macaron', name: ['マカロン'], band: '#ffb7c8', text: '#7a2a45', brand: 'あまやどり' });
sw('sw_donut', { form: 'donut', name: ['ドーナツ'], band: '#fff3dc', text: '#7a4a2a', brand: 'あまやどり' });
sw('sw_choco', { form: 'choco', name: ['生チョコ'], band: '#5a3a2a', band2: '#ffd23f', text: '#5a3218', brand: 'あまやどり' });
sw('sw_warabi', { form: 'warabi', name: ['わらび餅'], band: '#7a4a2e', text: '#fff3dc', brand: 'あまやどり' });
sw('sw_choux', { form: 'choux', name: ['シュークリーム'], band: '#fff3dc', text: '#7a4a2a', brand: 'あまやどり' });
sw('sw_dorayaki', { form: 'dorayaki', name: ['どら焼き'], band: '#fff3dc', text: '#6a3a22', brand: 'あまやどり' });
sw('sw_cookie', { form: 'cookie', name: ['クッキー'], band: '#fff3dc', text: '#6a3a22', brand: 'あまやどり', accent: '#e8664a' });
sw('sw_jelly', { form: 'cup', name: ['ゼリー'], sub: 'ぷるぷる', brand: 'あまやどり', bg1: '#ff9ec0', band: '#fff8ec', text: '#b83a5e', accent: '#ffd23f', top: '#fff6f0' });
sw('sw_tiramisu', { form: 'cup', name: ['ティラミス'], sub: 'ほろ苦', brand: 'あまやどり', bg1: '#8a5a3a', band: '#fff3dc', text: '#5a3218', accent: '#c9a25c', top: '#f3e6cc' });
sw('sw_candy', { form: 'cookie', name: ['キャンディ'], band: '#fff3dc', text: '#4a5a9a', brand: 'あまやどり', accent: '#5a7ae0' });

// ---- household ----
const hh = (name, o) => g(name, 'household', 98, 158, o.worldH || 0.24, (c, x, y, w, h) => drawHousehold(c, x, y, w, h, o), o);
hh('hh_tissue', { form: 'box', name: ['ティッシュ'], sub: '5箱パック', brand: 'あまやどり', bg1: '#f6f0e2', accent: '#2aa7a0', text: '#2f6d6a', text2: '#2f6d6a', puff: true, subColor: '#5a7a8a' });
hh('hh_detergent', { form: 'bottle', name: ['洗濯', '洗剤'], sub: '部屋干し', brand: 'あまやどり', bg1: '#3f7fe0', label: '#fff8ec', accent: '#2a5fc0', text: '#1f3f8a', cap: '#2a5fc0' });
hh('hh_soap', { form: 'pump', name: ['ハンド', 'ソープ'], sub: 'やさしい泡', brand: 'あまやどり', bg1: '#7bd4cb', label: '#fff8ec', accent: '#2aa7a0', text: '#1a5a5a', cap: '#fff8ec' });
hh('hh_shampoo', { form: 'bottle', name: ['シャンプー'], sub: 'さらさら', brand: 'あまやどり', bg1: '#ff9ec0', label: '#fff8ec', accent: '#d84a7a', text: '#9a2a55', cap: '#d84a7a' });
hh('hh_masks', { form: 'box', name: ['マスク'], sub: '7枚入', brand: 'あまやどり', bg1: '#eaf4ff', accent: '#5aa7d6', text: '#2a5a8a', text2: '#2a5a8a', subColor: '#2a5a8a' });
hh('hh_wipes', { form: 'pack', name: ['ウェット', 'ティッシュ'], sub: '80枚', brand: 'あまやどり', bg1: '#7bd4a8', accent: '#fff3dc', accentText: '#1a5a4a', text: '#fffbe8', flip: true, worldH: 0.21 });
hh('hh_battery', { form: 'blister', name: ['乾電池'], brand: 'あまやどり', bg1: '#2b2a3d', accent: '#ffd23f', text: '#2b2a3d', worldH: 0.19 });
hh('hh_notebook', { form: 'notebook', name: ['ノート'], sub: 'B5 60枚', brand: 'あまやどり', bg1: '#f2c94c', accent: '#e8453c', text: '#4a3a20', worldH: 0.25 });
hh('hh_garbage', { form: 'roll', name: ['ゴミ袋'], sub: '45L 20枚', brand: 'あまやどり', bg1: '#f6f0e2', accent: '#e8664a', text: '#4a3a20', worldH: 0.2 });
hh('hh_wrap', { form: 'roll', name: ['ラップ'], sub: '22cm×30m', brand: 'あまやどり', bg1: '#f6f0e2', accent: '#2aa7a0', text: '#4a3a20', worldH: 0.2 });
hh('hh_kitchen', { form: 'roll', name: ['キッチン', 'ペーパー'], sub: '2ロール', brand: 'あまやどり', bg1: '#f6f0e2', accent: '#ff9a6a', text: '#4a3a20', worldH: 0.23 });
hh('hh_sponge', { form: 'pack', name: ['スポンジ'], sub: '3個入', brand: 'あまやどり', bg1: '#ffd23f', accent: '#2aa7a0', accentText: '#fffbe8', text: '#3a3a1a', worldH: 0.2 });
hh('hh_tooth', { form: 'pack', name: ['歯ブラシ'], sub: 'ふつう', brand: 'あまやどり', bg1: '#5aa7d6', accent: '#fff3dc', accentText: '#2a5a8a', text: '#fffbe8', worldH: 0.22 });

// ---- bread ----
const bread = (name, o) => g(name, 'bread', 118, 148, o.worldH || 0.2, (c, x, y, w, h) => drawBread(c, x, y, w, h, o), o);
bread('br_shokupan', { kind: 'loaf', name: ['食パン'], sub: '6枚切', band: '#fff3dc', accent: '#e8664a', text: '#7a4a22', brand: 'あまやどり' });
bread('br_melon', { kind: 'melon', name: ['メロンパン'], sub: '焼きたて', band: '#fff3dc', accent: '#7cc142', text: '#7a4a22', brand: 'あまやどり' });
bread('br_curry', { kind: 'curry', name: ['カレーパン'], sub: 'サクサク', band: '#fff3dc', accent: '#e8664a', text: '#7a4a22', brand: 'あまやどり' });
bread('br_an', { kind: 'an', name: ['あんぱん'], sub: 'つぶあん', band: '#fff3dc', accent: '#b83a5e', text: '#7a4a22', brand: 'あまやどり' });
bread('br_baguette', { kind: 'baguette', name: ['フランスパン'], sub: '外はカリッと', band: '#fff3dc', accent: '#7a4a22', text: '#7a4a22', brand: 'あまやどり' });
bread('br_roll', { kind: 'roll', name: ['ロールパン'], sub: '6個入', band: '#fff3dc', accent: '#ffb347', text: '#7a4a22', brand: 'あまやどり' });

// ---- cigarettes ----
const cigs = [
  ['cig_1', { brand: 'AMAYA', name: 'あまやどり', bg: '#1e4d5a', accent: '#c9a25c', emblem: '#ffd76a', text: '#fff3dc', warn: '20本' }],
  ['cig_2', { brand: 'AMAYA', name: '雨音', bg: '#2a3a6a', accent: '#9fc4ff', emblem: '#fff3dc', text: '#fff3dc', warn: '20本' }],
  ['cig_3', { brand: 'SORA', name: 'そら', bg: '#5ab0d8', accent: '#fff8e8', emblem: '#ffd76a', text: '#fff8e8', warn: '20本' }],
  ['cig_4', { brand: 'MINT', name: 'ミント', bg: '#2aa78a', accent: '#d8fff0', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_5', { brand: 'GOLD', name: 'ゴールド', bg: '#2b2620', accent: '#d9a84a', emblem: '#ffd76a', text: '#f4e2b8', warn: '20本' }],
  ['cig_6', { brand: 'RED', name: 'あか', bg: '#c93030', accent: '#fff3dc', emblem: '#ffd76a', text: '#fff8e8', warn: '20本' }],
  ['cig_7', { brand: 'BLUE', name: 'あお', bg: '#2a4a9a', accent: '#bfd8ff', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_8', { brand: 'LIGHT', name: 'ライト', bg: '#f0ece0', accent: '#2aa7a0', emblem: '#2aa7a0', text: '#2a5a5a', accentText: '#fff', warn: '20本' }],
  ['cig_9', { brand: 'MELLOW', name: 'まろやか', bg: '#7a4a2a', accent: '#ffd76a', emblem: '#ffe9c0', text: '#ffe9c0', warn: '20本' }],
  ['cig_10', { brand: 'KAZE', name: 'かぜ', bg: '#3f8a6a', accent: '#d8ffe8', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_11', { brand: 'TSUKI', name: 'つき', bg: '#1e1e2c', accent: '#ffd76a', emblem: '#ffd76a', text: '#fff3dc', warn: '20本' }],
  ['cig_12', { brand: 'HOSHI', name: 'ほし', bg: '#4a3a8a', accent: '#ffd76a', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_13', { brand: 'MORI', name: 'もり', bg: '#2a5a3a', accent: '#c8e86a', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_14', { brand: 'NAMI', name: 'なみ', bg: '#1a6a8a', accent: '#9fe8ff', emblem: '#fff3dc', text: '#fff8e8', warn: '20本' }],
  ['cig_15', { brand: 'YORU', name: 'よる', bg: '#2a2a3a', accent: '#c9a25c', emblem: '#ffd76a', text: '#ffe9c0', warn: '20本' }],
  ['cig_16', { brand: 'HANA', name: 'はな', bg: '#e87a9a', accent: '#fff3dc', emblem: '#fff8e8', text: '#fff8e8', warn: '20本' }],
];
for (const [name, o] of cigs) g(name, 'cig', 56, 84, 0.112, (c, x, y, w, h) => drawCig(c, x, y, w, h, o), o);

// ===========================================================================
// BUILD
// ===========================================================================
export function buildGoods() {
  const items = G.map((it) => ({ name: it.name, w: it.w, h: it.h, draw: (ctx, x, y, w, h) => it.draw(ctx, x, y, w, h) }));
  const atlas = buildAtlas(2048, 2048, items, { name: 'goods-atlas', pad: 6 });
  const itemsOut = {};
  const byKind = {};
  for (const it of G) {
    const entry = { region: atlas.regions[it.name], h: it.worldH, kind: it.kind, name: it.name, extra: it.extra };
    itemsOut[it.name] = entry;
    (byKind[it.kind] || (byKind[it.kind] = [])).push(entry);
  }
  return { tex: atlas.tex, items: itemsOut, byKind, canvas: atlas.canvas };
}
