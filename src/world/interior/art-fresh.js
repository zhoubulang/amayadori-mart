// Fresh-food atlas: onigiri, bento, sandwiches, salads, desserts for the open chiller.
import { FONT, roundRect, buildAtlas, fitText, fillRR, lg, rg } from './kit.js';

const JA = FONT.ja, EN = FONT.en;

function shade(hex, amt) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}
function sp(ctx, color, lw) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }

// ---------------------------------------------------------------------------
// ONIGIRI
// ---------------------------------------------------------------------------
function drawOnigiri(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const cy = y + h * 0.56;
  const R = w * 0.44;
  const P = [[cx, cy - R * 1.06], [cx + R * 0.99, cy + R * 0.70], [cx - R * 0.99, cy + R * 0.70]];
  const roundedTri = (rad) => {
    ctx.beginPath();
    ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
    for (let i = 1; i <= 3; i++) { const a = P[i % 3], b = P[(i + 1) % 3]; ctx.arcTo(a[0], a[1], b[0], b[1], rad); }
    ctx.closePath();
  };
  // shadow
  ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.94, R * 0.9, h * 0.05, 0, 0, Math.PI * 2); ctx.fillStyle = '#201a2a'; ctx.fill(); ctx.restore();
  // rice body
  roundedTri(R * 0.2);
  ctx.fillStyle = lg(ctx, cx - R, cy - R, cx + R, cy + R, [[0, '#fffdf6'], [0.45, '#fff6e6'], [1, '#ecdcc0']]);
  ctx.fill();
  ctx.save(); roundedTri(R * 0.2); ctx.clip();
  // rice grain texture
  ctx.strokeStyle = 'rgba(190,160,120,0.35)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 16; i++) { const gx = cx - R + (i * 37 % (R * 2)); const gy = cy - R * 0.8 + ((i * 53) % (R * 1.7)); ctx.beginPath(); ctx.ellipse(gx, gy, 3.4, 1.6, i * 0.7, 0, Math.PI * 2); ctx.stroke(); }
  // nori band
  ctx.fillStyle = lg(ctx, cx - R * 0.5, 0, cx + R * 0.5, 0, [[0, '#1e2a22'], [0.4, '#33443a'], [0.7, '#243028'], [1, '#18221c']]);
  ctx.fillRect(cx - R * 0.50, cy + R * 0.08, R * 1.0, R * 0.85);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(cx - R * 0.36, cy + R * 0.10, R * 0.14, R * 0.8);
  ctx.restore();
  roundedTri(R * 0.2);
  sp(ctx, 'rgba(60,45,35,0.75)', 2.4);
  // label band
  const bw = w * 0.70, bh = h * 0.19, bx = cx - bw / 2, by = y + h * 0.46;
  ctx.save();
  ctx.translate(cx, by + bh / 2); ctx.rotate(-0.045); ctx.translate(-cx, -(by + bh / 2));
  fillRR(ctx, bx, by + 2, bw, bh, 6, 'rgba(30,20,20,0.25)');
  fillRR(ctx, bx, by, bw, bh, 6, o.band, 'rgba(40,25,20,0.65)', 1.6);
  fitText(ctx, o.name, cx, by + bh * 0.40, bw * 0.88, h * 0.115, { color: o.text || '#fff8ec', align: 'center', weight: 800 });
  fitText(ctx, o.sub || 'あまやどり', cx, by + bh * 0.76, bw * 0.8, h * 0.052, { color: o.subColor || 'rgba(255,248,236,0.9)', align: 'center', weight: 700 });
  ctx.restore();
  // clear wrap sheen
  ctx.save(); ctx.globalAlpha = 0.38; ctx.beginPath(); ctx.moveTo(cx - R * 0.78, cy - R * 0.3); ctx.lineTo(cx - R * 0.46, cy - R * 0.78); ctx.lineTo(cx - R * 0.26, cy - R * 0.78); ctx.lineTo(cx - R * 0.62, cy - R * 0.1); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  // tiny seal
  ctx.beginPath(); ctx.arc(cx + R * 0.58, cy + R * 0.60, w * 0.075, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = 1.6; ctx.stroke();
  fitText(ctx, o.seal || '新', cx + R * 0.58, cy + R * 0.61, w * 0.1, w * 0.085, { color: '#fff8ec', align: 'center', weight: 800 });
}

// ---------------------------------------------------------------------------
// BENTO
// ---------------------------------------------------------------------------
function drawBento(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const tw = w * 0.90, th = h * 0.66, tx = cx - tw / 2, ty = y + h * 0.08;
  // shadow
  ctx.save(); ctx.globalAlpha = 0.2; fillRR(ctx, tx + 3, ty + th * 0.55, tw, th * 0.5, 10, '#1a1626'); ctx.restore();
  // tray
  fillRR(ctx, tx, ty + 2, tw, th, 9, '#2a2530', 'rgba(20,18,28,0.8)', 2);
  fillRR(ctx, tx + 3, ty + 5, tw - 6, th - 6, 7, o.tray || '#3a3440');
  // inner food area
  const ix = tx + 7, iy = ty + 8, iw = tw - 14, ih = th - 15;
  ctx.save(); roundRect(ctx, ix, iy, iw, ih, 5); ctx.clip();
  // rice compartment (left ~55%)
  const rw = iw * 0.54;
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(ix, iy, rw, ih);
  ctx.fillStyle = 'rgba(190,165,130,0.3)';
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(ix + 8 + (i * 29) % (rw - 14), iy + 8 + (i * 41) % (ih - 14), 3, 1.5, i * 0.6, 0, Math.PI * 2); ctx.fill(); }
  // umeboshi / furikake
  if (o.ume !== false) { ctx.beginPath(); ctx.arc(ix + rw * 0.52, iy + ih * 0.50, ih * 0.16, 0, Math.PI * 2); ctx.fillStyle = '#d83a4a'; ctx.fill(); ctx.beginPath(); ctx.arc(ix + rw * 0.47, iy + ih * 0.44, ih * 0.05, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,220,220,0.6)'; ctx.fill(); }
  if (o.nori) { ctx.fillStyle = '#1f2a24'; ctx.fillRect(ix + rw * 0.2, iy + ih * 0.1, rw * 0.6, ih * 0.34); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(ix + rw * 0.26, iy + ih * 0.1, rw * 0.08, ih * 0.34); }
  ctx.fillStyle = 'rgba(70,45,25,0.5)'; ctx.fillRect(ix + rw - 1, iy, 2, ih);
  // main compartment (top right ~46% width, 60% height)
  const mx = ix + rw + 3, mw = iw - rw - 3, mh = ih * 0.60;
  ctx.fillStyle = o.mainBg || '#8a5a3a'; ctx.fillRect(mx, iy, mw, mh);
  if (o.main === 'salmon') {
    ctx.beginPath(); ctx.moveTo(mx + mw * 0.1, iy + mh * 0.25); ctx.quadraticCurveTo(mx + mw * 0.5, iy + mh * 0.02, mx + mw * 0.92, iy + mh * 0.35); ctx.quadraticCurveTo(mx + mw * 0.85, iy + mh * 0.86, mx + mw * 0.5, iy + mh * 0.9); ctx.quadraticCurveTo(mx + mw * 0.12, iy + mh * 0.84, mx + mw * 0.1, iy + mh * 0.25); ctx.closePath();
    ctx.fillStyle = '#ff8a6a'; ctx.fill(); sp(ctx, 'rgba(120,45,30,0.7)', 2);
    ctx.strokeStyle = 'rgba(255,235,215,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx + mw * 0.22, iy + mh * (0.34 + i * 0.16)); ctx.quadraticCurveTo(mx + mw * 0.5, iy + mh * (0.28 + i * 0.16), mx + mw * 0.82, iy + mh * (0.42 + i * 0.14)); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.78, iy + mh * 0.2, mw * 0.11, mh * 0.1, 0.4, 0, Math.PI * 2); ctx.fillStyle = '#ffe36a'; ctx.fill(); sp(ctx, 'rgba(120,90,20,0.6)', 1.6);
  } else if (o.main === 'karaage') {
    for (let i = 0; i < 4; i++) { const kx = mx + mw * (0.25 + (i % 2) * 0.42), ky = iy + mh * (0.35 + Math.floor(i / 2) * 0.32); ctx.beginPath(); ctx.ellipse(kx, ky, mw * 0.21, mh * 0.21, i * 0.5, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#e8a23a' : '#f2b24a'; ctx.fill(); sp(ctx, 'rgba(110,60,15,0.75)', 2.2); ctx.beginPath(); ctx.ellipse(kx - mw * 0.06, ky - mh * 0.06, mw * 0.08, mh * 0.05, -0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,240,190,0.55)'; ctx.fill(); }
    ctx.fillStyle = '#7cc142'; ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.88, mw * 0.34, mh * 0.09, 0, 0, Math.PI * 2); ctx.fill();
  } else if (o.main === 'hamburg') {
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.44, mw * 0.36, mh * 0.3, 0, 0, Math.PI * 2); ctx.fillStyle = '#8a4a2a'; ctx.fill(); sp(ctx, 'rgba(50,25,12,0.8)', 2.2);
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.36, mw * 0.30, mh * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = '#a85a32'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.44, mw * 0.3, mh * 0.24, 0, 3.4, 5.6); ctx.stroke();
    ctx.fillStyle = '#e8a23a'; ctx.beginPath(); ctx.ellipse(mx + mw * 0.22, iy + mh * 0.82, mw * 0.12, mh * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5aa83a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(mx + mw * (0.66 + i * 0.13), iy + mh * 0.8, mw * 0.07, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.main === 'curry') {
    ctx.fillStyle = '#b0642a'; ctx.fillRect(mx, iy, mw, mh);
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(mx + mw * (0.15 + (i * 0.13) % 0.75), iy + mh * (0.3 + (i * 0.17) % 0.55), mw * 0.085, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#e8a23a' : '#8a4a22'; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.5, mw * 0.2, mh * 0.14, 0.3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,220,160,0.35)'; ctx.fill();
  } else {
    // makunouchi / tempura
    ctx.fillStyle = '#f6ecd2'; ctx.fillRect(mx, iy, mw, mh);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(mx + mw * (0.25 + i * 0.25), iy + mh * 0.4, mw * 0.13, mh * 0.16, i * 0.4, 0, Math.PI * 2); ctx.fillStyle = i === 0 ? '#e8a23a' : i === 1 ? '#ff8a6a' : '#7cc142'; ctx.fill(); sp(ctx, 'rgba(80,50,25,0.6)', 1.8); }
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, iy + mh * 0.8, mw * 0.35, mh * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = '#f2c94c'; ctx.fill(); sp(ctx, 'rgba(120,90,20,0.5)', 1.5);
  }
  // side compartments (bottom right, split)
  const sy = iy + mh + 3, sh = ih - mh - 3;
  ctx.fillStyle = o.sideBg || '#f6ecd2'; ctx.fillRect(mx, sy, mw, sh);
  ctx.fillStyle = '#f2c94c'; fillRR(ctx, mx + mw * 0.08, sy + sh * 0.15, mw * 0.32, sh * 0.7, 4, '#ffd24a', 'rgba(120,90,20,0.55)', 1.5);
  ctx.fillStyle = '#7cc142'; ctx.beginPath(); ctx.ellipse(mx + mw * 0.66, sy + sh * 0.5, mw * 0.17, sh * 0.34, 0.2, 0, Math.PI * 2); ctx.fill(); sp(ctx, 'rgba(40,90,30,0.6)', 1.6);
  ctx.fillStyle = '#ffb7c8'; ctx.beginPath(); ctx.arc(mx + mw * 0.86, sy + sh * 0.36, mw * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(mx + mw * 0.86, sy + sh * 0.68, mw * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // clear lid sheen
  ctx.save(); roundRect(ctx, tx + 2, ty + 2, tw - 4, th - 2, 8); ctx.clip();
  ctx.globalAlpha = 0.24; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(tx + tw * 0.1, ty + th); ctx.lineTo(tx + tw * 0.34, ty); ctx.lineTo(tx + tw * 0.48, ty); ctx.lineTo(tx + tw * 0.24, ty + th); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tx + tw * 0.56, ty + th); ctx.lineTo(tx + tw * 0.74, ty); ctx.lineTo(tx + tw * 0.80, ty); ctx.lineTo(tx + tw * 0.62, ty + th); ctx.closePath(); ctx.fill();
  ctx.restore();
  fillRR(ctx, tx, ty + 2, tw, th, 9, null, 'rgba(20,18,28,0.8)', 2.2);
  // label tab
  const lw = w * 0.74, lh = h * 0.17, lx = cx - lw / 2, ly = y + h * 0.80;
  fillRR(ctx, lx + 2, ly + 2, lw, lh, 6, 'rgba(30,20,25,0.22)');
  fillRR(ctx, lx, ly, lw, lh, 6, o.band || '#fff8ec', 'rgba(60,40,25,0.6)', 1.6);
  ctx.fillStyle = o.accent || '#e8664a'; ctx.fillRect(lx + 6, ly, lw - 12, lh * 0.16);
  fitText(ctx, o.name, cx, ly + lh * 0.55, lw * 0.86, h * 0.115, { color: o.text || '#5a3218', align: 'center', weight: 800 });
  fitText(ctx, o.sub || 'あまやどり', cx, ly + lh * 0.86, lw * 0.8, h * 0.05, { color: o.subColor || '#8a6a4a', align: 'center', weight: 700 });
}

// ---------------------------------------------------------------------------
// SANDWICH
// ---------------------------------------------------------------------------
function drawSandwich(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const R = w * 0.40;
  const topY = y + h * 0.10, botY = y + h * 0.74;
  // pack shadow
  ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.93, R * 0.9, h * 0.045, 0, 0, Math.PI * 2); ctx.fillStyle = '#1a1626'; ctx.fill(); ctx.restore();
  // clear triangle pack
  const tri = (inset) => { ctx.beginPath(); ctx.moveTo(cx, topY + inset * 1.4); ctx.lineTo(cx + R - inset, botY - inset * 0.5); ctx.quadraticCurveTo(cx + R - inset + 4, botY + 5, cx + R - inset - 8, botY + 5); ctx.lineTo(cx - R + inset + 8, botY + 5); ctx.quadraticCurveTo(cx - R + inset - 4, botY + 5, cx - R + inset, botY - inset * 0.5); ctx.closePath(); };
  tri(0); ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fill();
  // bread
  tri(6); ctx.fillStyle = lg(ctx, cx - R, topY, cx + R, botY, [[0, '#fff6dc'], [0.5, '#f7e6bd'], [1, '#e8d09a']]); ctx.fill();
  ctx.save(); tri(6); ctx.clip();
  // crust
  ctx.strokeStyle = '#d9a86a'; ctx.lineWidth = 11; tri(6); ctx.stroke();
  // filling layers following triangle lower part
  const y0 = topY + (botY - topY) * 0.44;
  const halfW = (botY + 2 - y0) / (botY - topY) * R * 0.96;
  ctx.fillStyle = o.filling1 || '#ffd86a'; ctx.beginPath(); ctx.moveTo(cx - halfW, y0 + 10); ctx.lineTo(cx + halfW, y0 + 10); ctx.lineTo(cx + halfW + 8, botY); ctx.lineTo(cx - halfW - 8, botY); ctx.closePath(); ctx.fill();
  // texture dots
  if (o.kind === 'egg') {
    ctx.fillStyle = '#fff3b0'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(cx - halfW + (i * 37) % (halfW * 2), y0 + 18 + (i * 23) % (botY - y0 - 20), w * 0.028, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.kind === 'ham') {
    ctx.fillStyle = '#ff9aa8'; ctx.beginPath(); ctx.moveTo(cx - halfW, y0 + 28); ctx.lineTo(cx + halfW, y0 + 24); ctx.lineTo(cx + halfW + 6, botY - 14); ctx.lineTo(cx - halfW - 6, botY - 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a3a'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx - halfW + (i * 31) % (halfW * 2), y0 + 40 + (i * 19) % (botY - y0 - 46), w * 0.02, 0, Math.PI * 2); ctx.fill(); }
  } else if (o.kind === 'veg') {
    ctx.fillStyle = '#7cc142'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(cx - halfW + 18 + i * (halfW * 2 - 36) / 4, y0 + 30 + (i % 2) * 15, w * 0.09, h * 0.055, i * 0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ff6a5a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx - halfW * 0.5 + i * halfW * 0.5, y0 + 60, w * 0.06, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff3d8'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx - halfW + (i * 29) % (halfW * 2), y0 + 44 + (i * 17) % (botY - y0 - 46), w * 0.022, 0, Math.PI * 2); ctx.fill(); }
  } else {
    // fruit
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(cx - halfW - 8, y0 + 14, halfW * 2 + 16, botY);
    ctx.fillStyle = '#ff8a9a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - halfW * 0.6 + i * halfW * 0.4, y0 + 46, w * 0.075, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx - halfW * 0.45 + i * halfW * 0.45, y0 + 74, w * 0.065, 0, Math.PI * 2); ctx.fill(); }
  }
  // lettuce frill
  ctx.fillStyle = '#5aa83a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - halfW + i * (halfW * 2) / 8, y0 + 8 + Math.sin(i * 1.5) * 5, w * 0.055, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  tri(6); sp(ctx, 'rgba(90,60,30,0.65)', 2.2);
  // pack outline
  tri(0); sp(ctx, 'rgba(255,255,255,0.85)', 2.4);
  // label
  const lw = w * 0.74, lh = h * 0.20, lx = cx - lw / 2, ly = y + h * 0.70;
  fillRR(ctx, lx, ly, lw, lh, 7, o.band || '#fff8ec', 'rgba(60,40,25,0.65)', 1.8);
  ctx.fillStyle = o.accent || '#e8664a'; ctx.fillRect(lx, ly, lw, lh * 0.17);
  fitText(ctx, o.name, cx, ly + lh * 0.56, lw * 0.86, h * 0.12, { color: o.text || '#5a3218', align: 'center', weight: 800 });
  fitText(ctx, o.sub || 'あまやどり', cx, ly + lh * 0.86, lw * 0.8, h * 0.05, { color: o.subColor || '#8a6a4a', align: 'center', weight: 700 });
  // sheen
  ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(cx - R * 0.55, topY + 24); ctx.lineTo(cx - R * 0.2, topY + 12); ctx.lineTo(cx - R * 0.5, botY - 30); ctx.lineTo(cx - R * 0.72, botY - 34); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------------------
// SALAD
// ---------------------------------------------------------------------------
function drawSalad(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  const cw = w * 0.82, topY = y + h * 0.14, botY = y + h * 0.84;
  // dome / bowl
  ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.93, cw * 0.5, h * 0.045, 0, 0, Math.PI * 2); ctx.fillStyle = '#1a1626'; ctx.fill(); ctx.restore();
  // back bowl rim
  ctx.beginPath(); ctx.ellipse(cx, topY, cw * 0.5, h * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(238,246,240,0.9)'; ctx.fill(); sp(ctx, 'rgba(70,60,50,0.55)', 1.8);
  // greens
  const leafCols = ['#5aa83a', '#7cc142', '#3f8a2a', '#8fd05a', '#4d9a3a'];
  for (let i = 0; i < 15; i++) {
    const a = i * 2.1; const lx = cx + Math.cos(a) * cw * 0.30; const ly = topY + h * 0.02 + Math.sin(a * 1.3) * h * 0.12 - (i % 3) * h * 0.04;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.15, w * 0.085, 0, 0, Math.PI * 2); ctx.fillStyle = leafCols[i % leafCols.length]; ctx.fill(); sp(ctx, 'rgba(30,70,25,0.5)', 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-w * 0.1, 0); ctx.lineTo(w * 0.1, 0); ctx.stroke();
    ctx.restore();
  }
  // toppings
  if (o.topping !== 'potato') {
    for (let i = 0; i < 3; i++) { const tx = cx + (i - 1) * cw * 0.24, ty = topY + h * 0.03 + (i === 1 ? -h * 0.05 : h * 0.03); ctx.beginPath(); ctx.arc(tx, ty, w * 0.085, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, 'rgba(100,25,20,0.6)', 1.6); ctx.beginPath(); ctx.arc(tx - w * 0.025, ty - w * 0.025, w * 0.026, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,220,0.7)'; ctx.fill(); }
  }
  if (o.topping === 'chicken') { for (let i = 0; i < 4; i++) fillRR(ctx, cx - cw * 0.2 + i * cw * 0.13, topY - h * 0.02 + (i % 2) * h * 0.04, w * 0.12, h * 0.07, 4, '#f2d8a8', 'rgba(120,80,40,0.6)', 1.5); }
  if (o.topping === 'pasta') { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - cw * 0.24 + i * cw * 0.12, topY + h * 0.04 + (i % 2) * h * 0.06, w * 0.075, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#ffe36a' : '#ffd24a'; ctx.fill(); sp(ctx, 'rgba(140,100,30,0.55)', 1.4); } }
  if (o.topping === 'potato') { for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx - cw * 0.24 + (i % 3) * cw * 0.24, topY + h * 0.01 + Math.floor(i / 3) * h * 0.08, w * 0.15, h * 0.07, i * 0.4, 0, Math.PI * 2); ctx.fillStyle = '#f6e6b0'; ctx.fill(); sp(ctx, 'rgba(140,110,50,0.5)', 1.5); } ctx.fillStyle = '#7cc142'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - cw * 0.2 + i * cw * 0.1, topY + h * 0.07, w * 0.025, 0, Math.PI * 2); ctx.fill(); } }
  if (o.topping === 'tofu') { for (let i = 0; i < 4; i++) fillRR(ctx, cx - cw * 0.2 + i * cw * 0.12, topY - h * 0.01 + (i % 2) * h * 0.05, w * 0.13, h * 0.09, 3, '#fff8e8', 'rgba(120,100,70,0.55)', 1.5); }
  // corn
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(cx - cw * 0.32 + (i * 41) % (cw * 0.64), topY + h * 0.09 + (i * 27) % (h * 0.07), w * 0.022, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); }
  // cup / bowl body
  ctx.beginPath();
  ctx.moveTo(cx - cw * 0.47, topY + h * 0.04);
  ctx.lineTo(cx - cw * 0.36, botY - h * 0.05);
  ctx.quadraticCurveTo(cx - cw * 0.35, botY, cx - cw * 0.26, botY);
  ctx.lineTo(cx + cw * 0.26, botY);
  ctx.quadraticCurveTo(cx + cw * 0.35, botY, cx + cw * 0.36, botY - h * 0.05);
  ctx.lineTo(cx + cw * 0.47, topY + h * 0.04);
  ctx.closePath();
  ctx.fillStyle = lg(ctx, cx - cw * 0.5, 0, cx + cw * 0.5, 0, [[0, 'rgba(230,235,230,0.82)'], [0.24, 'rgba(255,255,255,0.72)'], [0.5, 'rgba(245,250,245,0.9)'], [0.8, 'rgba(230,240,230,0.72)'], [1, 'rgba(200,215,205,0.85)']]);
  ctx.fill(); sp(ctx, 'rgba(70,70,60,0.55)', 2);
  // label wrap
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - cw * 0.44, topY + h * 0.26); ctx.lineTo(cx - cw * 0.39, botY - h * 0.08); ctx.lineTo(cx + cw * 0.39, botY - h * 0.08); ctx.lineTo(cx + cw * 0.44, topY + h * 0.26); ctx.closePath(); ctx.clip();
  ctx.fillStyle = o.band || '#fff8ec'; ctx.fillRect(cx - cw, topY, cw * 2, h);
  ctx.fillStyle = o.accent || '#7cc142'; ctx.fillRect(cx - cw, topY + h * 0.26, cw * 2, h * 0.05);
  fitText(ctx, o.name, cx, topY + h * 0.42, cw * 0.76, h * 0.11, { color: o.text || '#3a5a20', align: 'center', weight: 800 });
  fitText(ctx, o.sub || 'あまやどり', cx, topY + h * 0.57, cw * 0.7, h * 0.055, { color: o.subColor || '#6a7a4a', align: 'center', weight: 700 });
  ctx.restore();
  // clear lid sheen
  ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(cx - cw * 0.3, topY + h * 0.08); ctx.quadraticCurveTo(cx - cw * 0.08, topY - h * 0.05, cx + cw * 0.08, topY + h * 0.01); ctx.quadraticCurveTo(cx - cw * 0.1, topY + h * 0.02, cx - cw * 0.22, topY + h * 0.12); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------------------
// DESSERTS (chiller)
// ---------------------------------------------------------------------------
function drawDessert(ctx, x, y, w, h, o) {
  const cx = x + w / 2;
  ctx.save();
  ctx.save(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.94, w * 0.34, h * 0.045, 0, 0, Math.PI * 2); ctx.fillStyle = '#1a1626'; ctx.fill(); ctx.restore();
  if (o.form === 'parfait') {
    // glass
    ctx.beginPath(); ctx.moveTo(cx - w * 0.3, y + h * 0.28); ctx.lineTo(cx - w * 0.17, y + h * 0.9); ctx.quadraticCurveTo(cx - w * 0.16, y + h * 0.94, cx - w * 0.08, y + h * 0.94); ctx.lineTo(cx + w * 0.08, y + h * 0.94); ctx.quadraticCurveTo(cx + w * 0.16, y + h * 0.94, cx + w * 0.17, y + h * 0.9); ctx.lineTo(cx + w * 0.3, y + h * 0.28); ctx.closePath();
    ctx.fillStyle = 'rgba(235,245,250,0.72)'; ctx.fill(); sp(ctx, 'rgba(70,70,80,0.55)', 2);
    // layers
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w * 0.26, y + h * 0.42); ctx.lineTo(cx - w * 0.16, y + h * 0.9); ctx.lineTo(cx + w * 0.16, y + h * 0.9); ctx.lineTo(cx + w * 0.26, y + h * 0.42); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#ffd86a'; ctx.fillRect(cx - w * 0.3, y + h * 0.42, w * 0.6, h * 0.16);
    ctx.fillStyle = '#ff9a6a'; ctx.fillRect(cx - w * 0.3, y + h * 0.58, w * 0.6, h * 0.12);
    ctx.fillStyle = '#ffd0dc'; ctx.fillRect(cx - w * 0.3, y + h * 0.70, w * 0.6, h * 0.12);
    ctx.fillStyle = '#8a5a3a'; ctx.fillRect(cx - w * 0.3, y + h * 0.82, w * 0.6, h * 0.14);
    ctx.restore();
    // cream swirl
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + (i - 1.5) * w * 0.1, y + h * 0.27 - (i % 2) * h * 0.04, w * 0.12, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); sp(ctx, 'rgba(120,90,70,0.4)', 1.4); }
    ctx.beginPath(); ctx.arc(cx + w * 0.12, y + h * 0.16, w * 0.075, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, 'rgba(90,20,20,0.6)', 1.4);
    fillRR(ctx, cx - w * 0.36, y + h * 0.56, w * 0.72, h * 0.2, 7, o.band || '#fff8ec', 'rgba(60,40,25,0.55)', 1.6);
    fitText(ctx, o.name, cx, y + h * 0.63, w * 0.62, h * 0.12, { color: o.text || '#b83a5e', align: 'center', weight: 800 });
    fitText(ctx, o.sub || 'あまやどり', cx, y + h * 0.72, w * 0.56, h * 0.055, { color: o.subColor || '#8a6a6a', align: 'center', weight: 700 });
  } else if (o.form === 'pudding') {
    // plate
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.9, w * 0.42, h * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff8ec'; ctx.fill(); sp(ctx, 'rgba(80,60,40,0.55)', 1.8);
    // custard body
    ctx.beginPath(); ctx.moveTo(cx - w * 0.28, y + h * 0.34); ctx.lineTo(cx - w * 0.32, y + h * 0.82); ctx.quadraticCurveTo(cx - w * 0.32, y + h * 0.89, cx - w * 0.24, y + h * 0.89); ctx.lineTo(cx + w * 0.24, y + h * 0.89); ctx.quadraticCurveTo(cx + w * 0.32, y + h * 0.89, cx + w * 0.32, y + h * 0.82); ctx.lineTo(cx + w * 0.28, y + h * 0.34); ctx.closePath();
    ctx.fillStyle = lg(ctx, cx - w * 0.3, 0, cx + w * 0.3, 0, [[0, '#d9a23a'], [0.3, '#ffd86a'], [0.55, '#ffe9a0'], [0.8, '#ffd05a'], [1, '#c98a2a']]); ctx.fill(); sp(ctx, 'rgba(110,70,20,0.65)', 2);
    // caramel top
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.34, w * 0.28, h * 0.075, 0, 0, Math.PI * 2); ctx.fillStyle = '#b0642a'; ctx.fill(); sp(ctx, 'rgba(80,40,15,0.7)', 1.8);
    // cream + cherry
    ctx.beginPath(); ctx.arc(cx, y + h * 0.25, w * 0.13, 0, Math.PI * 2); ctx.fillStyle = '#fffaf0'; ctx.fill(); sp(ctx, 'rgba(120,90,70,0.45)', 1.6);
    ctx.beginPath(); ctx.arc(cx + w * 0.07, y + h * 0.18, w * 0.065, 0, Math.PI * 2); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, 'rgba(90,20,20,0.6)', 1.4);
    fillRR(ctx, cx - w * 0.36, y + h * 0.54, w * 0.72, h * 0.22, 7, o.band || '#fff8ec', 'rgba(60,40,25,0.55)', 1.6);
    fitText(ctx, o.name, cx, y + h * 0.62, w * 0.62, h * 0.115, { color: o.text || '#8a4a1a', align: 'center', weight: 800 });
    fitText(ctx, o.sub || 'あまやどり', cx, y + h * 0.72, w * 0.56, h * 0.055, { color: o.subColor || '#8a6a4a', align: 'center', weight: 700 });
  } else if (o.form === 'cake') {
    const tw = w * 0.74, th = h * 0.46, ty = y + h * 0.24;
    ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th); ctx.lineTo(cx + tw * 0.48, ty + th); ctx.lineTo(cx + tw * 0.48, ty + th * 0.16); ctx.lineTo(cx - tw * 0.48, ty); ctx.closePath(); ctx.fillStyle = '#fff3dd'; ctx.fill(); sp(ctx, 'rgba(80,50,35,0.65)', 2);
    ctx.fillStyle = '#ffe1a8'; ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th * 0.46); ctx.lineTo(cx + tw * 0.48, ty + th * 0.46); ctx.lineTo(cx + tw * 0.48, ty + th * 0.64); ctx.lineTo(cx - tw * 0.48, ty + th * 0.64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb7c8'; ctx.beginPath(); ctx.moveTo(cx - tw * 0.48, ty + th * 0.2); ctx.lineTo(cx + tw * 0.48, ty + th * 0.2); ctx.lineTo(cx + tw * 0.48, ty + th * 0.34); ctx.lineTo(cx - tw * 0.48, ty + th * 0.34); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 3; i++) { const sx = cx - tw * 0.28 + i * tw * 0.28, sy = ty - h * 0.05; ctx.beginPath(); ctx.moveTo(sx, sy - h * 0.09); ctx.bezierCurveTo(sx + w * 0.09, sy - h * 0.05, sx + w * 0.07, sy + h * 0.07, sx, sy + h * 0.07); ctx.bezierCurveTo(sx - w * 0.07, sy + h * 0.07, sx - w * 0.09, sy - h * 0.05, sx, sy - h * 0.09); ctx.fillStyle = '#e8453c'; ctx.fill(); sp(ctx, 'rgba(90,20,20,0.6)', 1.4); }
    fillRR(ctx, cx - w * 0.38, y + h * 0.72, w * 0.76, h * 0.2, 7, o.band || '#fff8ec', 'rgba(60,40,25,0.55)', 1.6);
    fitText(ctx, o.name, cx, y + h * 0.80, w * 0.68, h * 0.105, { color: o.text || '#b83a5e', align: 'center', weight: 800 });
    fitText(ctx, o.sub || 'あまやどり', cx, y + h * 0.885, w * 0.6, h * 0.05, { color: o.subColor || '#8a6a6a', align: 'center', weight: 700 });
  } else if (o.form === 'roll') {
    // roll cake slice with spiral
    ctx.beginPath(); ctx.arc(cx, y + h * 0.48, w * 0.33, 0, Math.PI * 2); ctx.fillStyle = '#f6e6b8'; ctx.fill(); sp(ctx, 'rgba(110,75,35,0.65)', 2.2);
    ctx.beginPath(); ctx.arc(cx, y + h * 0.48, w * 0.27, 0, Math.PI * 2); ctx.fillStyle = '#fff8ea'; ctx.fill();
    ctx.strokeStyle = '#7cc142'; ctx.lineWidth = w * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); for (let a = 0; a < 10; a += 0.16) { const rr = w * 0.3 * (1 - a / 12); const px = cx + Math.cos(a + 1.2) * rr * 0.82, py = y + h * 0.48 + Math.sin(a + 1.2) * rr * 0.82; if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
    ctx.strokeStyle = '#ff8a9a'; ctx.lineWidth = w * 0.055; ctx.beginPath(); for (let a = 0; a < 9; a += 0.16) { const rr = w * 0.22 * (1 - a / 12); const px = cx + Math.cos(a + 1.2) * rr * 0.82, py = y + h * 0.48 + Math.sin(a + 1.2) * rr * 0.82; if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
    fillRR(ctx, cx - w * 0.38, y + h * 0.76, w * 0.76, h * 0.18, 7, o.band || '#fff8ec', 'rgba(60,40,25,0.55)', 1.6);
    fitText(ctx, o.name, cx, y + h * 0.845, w * 0.68, h * 0.1, { color: o.text || '#3a6a20', align: 'center', weight: 800 });
  } else {
    // macaron pack
    const cols = o.cols || ['#ffb7c8', '#bfe8d8', '#fff1b8', '#d9c2ff'];
    for (let i = 0; i < 3; i++) {
      const mx = cx + (i - 1) * w * 0.24, my = y + h * 0.46 + (i === 1 ? -h * 0.08 : h * 0.04);
      ctx.beginPath(); ctx.ellipse(mx, my - h * 0.085, w * 0.15, h * 0.105, 0, 0, Math.PI * 2); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); sp(ctx, 'rgba(90,50,55,0.55)', 1.6);
      ctx.beginPath(); ctx.ellipse(mx, my + h * 0.085, w * 0.15, h * 0.105, 0, 0, Math.PI * 2); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); sp(ctx, 'rgba(90,50,55,0.55)', 1.6);
      fillRR(ctx, mx - w * 0.14, my - h * 0.04, w * 0.28, h * 0.08, 3, '#fff8ec');
    }
    fillRR(ctx, cx - w * 0.4, y + h * 0.74, w * 0.8, h * 0.19, 8, o.band || '#ffb7c8', 'rgba(120,50,70,0.5)', 1.6);
    fitText(ctx, o.name, cx, y + h * 0.835, w * 0.66, h * 0.1, { color: o.text || '#7a2a45', align: 'center', weight: 800 });
  }
  ctx.restore();
}

// ===========================================================================
// SPECS
// ===========================================================================
const F = [];
function f(name, kind, w, h, worldH, draw, o) { F.push({ name, kind, w, h, worldH, draw: (c, x, y, w2, h2) => draw(c, x, y, w2, h2, o) }); }

const on = (name, o) => f(name, 'onigiri', 120, 120, 0.115, drawOnigiri, o);
on('on_salmon', { name: '鮭', sub: 'あまやどり おにぎり', band: '#e8664a', text: '#fff8ec', seal: '鮭' });
on('on_tuna', { name: 'ツナマヨ', sub: 'あまやどり おにぎり', band: '#ffd24a', text: '#5a3a12', seal: '人気' });
on('on_ume', { name: '梅', sub: 'あまやどり おにぎり', band: '#ff9ec0', text: '#fff8ec', seal: '梅' });
on('on_kombu', { name: '昆布', sub: 'あまやどり おにぎり', band: '#5f9a3a', text: '#fffbe8', seal: '国産' });
on('on_mentai', { name: '明太子', sub: 'あまやどり おにぎり', band: '#d83a3a', text: '#fff8ec', seal: '辛' });
on('on_okaka', { name: 'おかか', sub: 'あまやどり おにぎり', band: '#8a5a3a', text: '#fff3dc', seal: '和' });

const bt = (name, o) => f(name, 'bento', 176, 122, 0.128, drawBento, o);
bt('bt_salmon', { name: '焼鮭弁当', sub: 'あまやどり お弁当', main: 'salmon', band: '#fff8ec', accent: '#e8664a', text: '#5a3218', subColor: '#8a6a4a' });
bt('bt_karaage', { name: 'からあげ弁当', sub: 'あまやどり お弁当', main: 'karaage', band: '#fff8ec', accent: '#f09a3e', text: '#5a3218', subColor: '#8a6a4a' });
bt('bt_hamburg', { name: 'ハンバーグ弁当', sub: 'あまやどり お弁当', main: 'hamburg', band: '#fff8ec', accent: '#b85a3a', text: '#5a3218', subColor: '#8a6a4a' });
bt('bt_nori', { name: 'のり弁当', sub: 'あまやどり お弁当', main: 'makunouchi', nori: true, band: '#fff8ec', accent: '#2f6d6a', text: '#5a3218', subColor: '#8a6a4a' });
bt('bt_makunouchi', { name: '幕の内弁当', sub: 'あまやどり お弁当', main: 'makunouchi', band: '#fff8ec', accent: '#c9a25c', text: '#5a3218', subColor: '#8a6a4a' });
bt('bt_curry', { name: 'カレーライス', sub: 'あまやどり お弁当', main: 'curry', ume: false, band: '#fff8ec', accent: '#f09a3e', text: '#5a3218', subColor: '#8a6a4a' });

const sd = (name, o) => f(name, 'sandwich', 144, 120, 0.132, drawSandwich, o);
sd('sd_egg', { kind: 'egg', name: 'たまごサンド', sub: 'あまやどり サンド', filling1: '#ffd86a', band: '#fff8ec', accent: '#f2b03a', text: '#5a3218', subColor: '#8a6a4a' });
sd('sd_ham', { kind: 'ham', name: 'ハムサンド', sub: 'あまやどり サンド', filling1: '#ffe6a8', band: '#fff8ec', accent: '#e8664a', text: '#5a3218', subColor: '#8a6a4a' });
sd('sd_veg', { kind: 'veg', name: '野菜サンド', sub: 'あまやどり サンド', filling1: '#e8f6c0', band: '#fff8ec', accent: '#5f9a3a', text: '#3a5a20', subColor: '#6a7a4a' });
sd('sd_fruit', { kind: 'fruit', name: 'フルーツサンド', sub: 'あまやどり サンド', filling1: '#fff8ec', band: '#fff8ec', accent: '#ff7fa4', text: '#7a2a45', subColor: '#8a6a6a' });

const sa = (name, o) => f(name, 'salad', 124, 112, 0.126, drawSalad, o);
sa('sa_green', { name: 'グリーンサラダ', sub: 'あまやどり サラダ', topping: 'none', band: '#fff8ec', accent: '#5f9a3a', text: '#3a5a20', subColor: '#6a7a4a' });
sa('sa_chicken', { name: 'チキンサラダ', sub: 'あまやどり サラダ', topping: 'chicken', band: '#fff8ec', accent: '#e8a23a', text: '#5a3a12', subColor: '#8a6a4a' });
sa('sa_pasta', { name: 'パスタサラダ', sub: 'あまやどり サラダ', topping: 'pasta', band: '#fff8ec', accent: '#f2b03a', text: '#5a3a12', subColor: '#8a6a4a' });
sa('sa_potato', { name: 'ポテトサラダ', sub: 'あまやどり サラダ', topping: 'potato', band: '#fff8ec', accent: '#f09a3e', text: '#5a3218', subColor: '#8a6a4a' });
sa('sa_tofu', { name: '豆腐サラダ', sub: 'あまやどり サラダ', topping: 'tofu', band: '#fff8ec', accent: '#2aa7a0', text: '#1f5a5a', subColor: '#6a7a7a' });

const ds = (name, o) => f(name, 'dessert', 116, 112, 0.12, drawDessert, o);
ds('ds_pudding', { form: 'pudding', name: 'とろけるプリン', sub: 'あまやどり デザート', band: '#fff8ec', text: '#8a4a1a', subColor: '#8a6a4a' });
ds('ds_cake', { form: 'cake', name: 'いちごケーキ', sub: 'あまやどり デザート', band: '#fff8ec', text: '#b83a5e', subColor: '#8a6a6a' });
ds('ds_parfait', { form: 'parfait', name: 'フルーツパフェ', sub: 'あまやどり デザート', band: '#fff8ec', text: '#b83a5e', subColor: '#8a6a6a' });
ds('ds_roll', { form: 'roll', name: '抹茶ロール', sub: 'あまやどり デザート', band: '#fff8ec', text: '#3a6a20', subColor: '#6a7a4a' });
ds('ds_macaron', { form: 'macaron', name: 'マカロン', sub: 'あまやどり デザート', band: '#ffb7c8', text: '#7a2a45', subColor: '#8a5a6a' });
ds('ds_warabi', { form: 'pudding', name: 'わらび餅', sub: 'あまやどり デザート', band: '#fff8ec', text: '#5a3a1a', subColor: '#8a6a4a' });

export function buildFresh() {
  const atlas = buildAtlas(1024, 1024, F.map((it) => ({ name: it.name, w: it.w, h: it.h, draw: it.draw })), { name: 'fresh-atlas', pad: 6 });
  const items = {};
  const byKind = {};
  for (const it of F) {
    const entry = { region: atlas.regions[it.name], h: it.worldH, kind: it.kind, name: it.name };
    items[it.name] = entry;
    (byKind[it.kind] || (byKind[it.kind] = [])).push(entry);
  }
  return { tex: atlas.tex, items, byKind, canvas: atlas.canvas };
}
