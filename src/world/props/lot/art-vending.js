import { roundRect } from '../../../core/materials.js';
import { PAL, FONT } from '../../../core/palette.js';
import { drawUmbrellaMark } from '../../../graphics/brand.js';
import { rr, label, vlabel, drop, drops, star, shade, rgba, mix } from './art-util.js';

// ===========================================================================
// Vending machine illustration (Canvas2D)
// Local metre frame of the front: x in [-0.585, 0.585], y in [0.11, 1.91].
// ===========================================================================

function vtextFit(ctx, name, cx, bandTop, bandH, w, ink, maxSize, weight = '700') {
  const chars = Array.from(name);
  let cols = [chars];
  if (chars.length > 4) {
    const half = Math.ceil(chars.length / 2);
    cols = [chars.slice(0, half), chars.slice(half)];
  }
  const maxLen = Math.max(...cols.map((c) => c.length));
  const size = Math.min(maxSize ?? w * 0.4, (bandH - 8) / maxLen);
  const step = (bandH - 4) / maxLen;
  cols.forEach((col, ci) => {
    const x = cols.length === 1 ? cx : cx + (ci === 0 ? w * 0.2 : -w * 0.2);
    const totalH = col.length * step;
    const y0 = bandTop + (bandH - totalH) / 2 + step * 0.5;
    vlabel(ctx, col.join(''), x, y0, size, step - size, { fill: ink, font: weight + ' ' + size.toFixed(1) + 'px ' + FONT.ja });
  });
}

function droplet(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
}

function drawCan(ctx, cx, baseY, w, h, s) {
  const x = cx - w / 2, top = baseY - h, r = w * 0.18;
  ctx.fillStyle = 'rgba(15,22,40,0.26)';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 1, w * 0.58, w * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, top);
  ctx.lineTo(x + w - r, top);
  ctx.quadraticCurveTo(x + w, top, x + w, top + r);
  ctx.lineTo(x + w, baseY - r * 0.7);
  ctx.quadraticCurveTo(x + w, baseY, x + w - r * 0.8, baseY);
  ctx.lineTo(x + r * 0.8, baseY);
  ctx.quadraticCurveTo(x, baseY, x, baseY - r * 0.7);
  ctx.lineTo(x, top + r);
  ctx.quadraticCurveTo(x, top, x + r, top);
  ctx.closePath();
  ctx.clip();
  // body
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shade(s.body, -0.46));
  g.addColorStop(0.14, shade(s.body, -0.14));
  g.addColorStop(0.34, shade(s.body, 0.36));
  g.addColorStop(0.52, s.body);
  g.addColorStop(0.82, shade(s.body, -0.22));
  g.addColorStop(1, shade(s.body, -0.52));
  ctx.fillStyle = g; ctx.fillRect(x, top, w, h);
  // label band
  const bandTop = top + h * 0.19, bandH = h * 0.58;
  const bg = ctx.createLinearGradient(x, 0, x + w, 0);
  bg.addColorStop(0, shade(s.band, -0.4));
  bg.addColorStop(0.26, shade(s.band, 0.14));
  bg.addColorStop(0.5, s.band);
  bg.addColorStop(0.84, shade(s.band, -0.26));
  bg.addColorStop(1, shade(s.band, -0.5));
  ctx.fillStyle = bg; ctx.fillRect(x, bandTop, w, bandH);
  // accent pinstripes
  ctx.fillStyle = s.accent ?? shade(s.band, 0.5);
  const sw = Math.max(2, h * 0.02);
  ctx.fillRect(x, bandTop + 1, w, sw);
  ctx.fillRect(x, bandTop + bandH - sw - 1, w, sw);
  vtextFit(ctx, s.name, cx, bandTop + sw + 4, bandH - sw * 2 - 8, w, s.ink ?? '#fff8ea', w * 0.4);
  // gloss streak
  const hg = ctx.createLinearGradient(x, 0, x + w, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0)');
  hg.addColorStop(0.3, 'rgba(255,255,255,0.44)');
  hg.addColorStop(0.42, 'rgba(255,255,255,0.1)');
  hg.addColorStop(0.62, 'rgba(255,255,255,0)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(x, top, w, h);
  // lid
  ctx.fillStyle = '#d8d5cb'; ctx.fillRect(x, top, w, h * 0.065);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x, top + h * 0.018, w, h * 0.022);
  ctx.fillStyle = 'rgba(95,100,112,0.5)'; ctx.fillRect(x, top + h * 0.062, w, 1.6);
  // bottom rim
  ctx.fillStyle = 'rgba(15,18,30,0.4)'; ctx.fillRect(x, baseY - h * 0.04, w, h * 0.04);
  ctx.restore();
  // condensation
  if (s.cold) {
    droplet(ctx, x + w * 0.24, top + h * 0.14, 2.2);
    droplet(ctx, x + w * 0.76, top + h * 0.38, 1.8);
    droplet(ctx, x + w * 0.2, top + h * 0.8, 1.6);
  }
  // ink rim
  ctx.strokeStyle = 'rgba(18,20,34,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + r, top); ctx.lineTo(x + w - r, top);
  ctx.quadraticCurveTo(x + w, top, x + w, top + r);
  ctx.lineTo(x + w, baseY - r * 0.7);
  ctx.quadraticCurveTo(x + w, baseY, x + w - r * 0.8, baseY);
  ctx.lineTo(x + r * 0.8, baseY);
  ctx.quadraticCurveTo(x, baseY, x, baseY - r * 0.7);
  ctx.lineTo(x, top + r);
  ctx.quadraticCurveTo(x, top, x + r, top);
  ctx.closePath(); ctx.stroke();
}

function drawBottle(ctx, cx, baseY, w, h, s) {
  const x = cx - w / 2, top = baseY - h;
  const capW = w * 0.4, capH = h * 0.095, neckW = w * 0.34, neckH = h * 0.075, shoulderH = h * 0.16;
  const bodyTop = top + capH + neckH + shoulderH;
  const r = w * 0.16;
  const bx0 = x, bx1 = x + w;
  ctx.fillStyle = 'rgba(15,22,40,0.26)';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 1, w * 0.62, w * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - neckW / 2, top + capH);
  ctx.lineTo(cx + neckW / 2, top + capH);
  ctx.lineTo(cx + neckW / 2, top + capH + neckH);
  ctx.quadraticCurveTo(cx + neckW / 2 + 2, top + capH + neckH + shoulderH * 0.5, bx1, bodyTop);
  ctx.lineTo(bx1, baseY - r);
  ctx.quadraticCurveTo(bx1, baseY, bx1 - r, baseY);
  ctx.lineTo(bx0 + r, baseY);
  ctx.quadraticCurveTo(bx0, baseY, bx0, baseY - r);
  ctx.lineTo(bx0, bodyTop);
  ctx.quadraticCurveTo(cx - neckW / 2 - 2, top + capH + neckH + shoulderH * 0.5, cx - neckW / 2, top + capH + neckH);
  ctx.lineTo(cx - neckW / 2, top + capH);
  ctx.closePath();
  ctx.clip();
  // liquid / plastic body
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shade(s.body, -0.34));
  g.addColorStop(0.2, s.body);
  g.addColorStop(0.42, shade(s.body, 0.42));
  g.addColorStop(0.62, s.body);
  g.addColorStop(0.88, shade(s.body, -0.26));
  g.addColorStop(1, shade(s.body, -0.44));
  ctx.fillStyle = g; ctx.fillRect(x, top, w, h);
  // label band
  const bandTop = top + h * 0.42, bandH = h * 0.36;
  const bg = ctx.createLinearGradient(x, 0, x + w, 0);
  bg.addColorStop(0, shade(s.band, -0.4));
  bg.addColorStop(0.28, shade(s.band, 0.16));
  bg.addColorStop(0.5, s.band);
  bg.addColorStop(0.85, shade(s.band, -0.24));
  bg.addColorStop(1, shade(s.band, -0.48));
  ctx.fillStyle = bg; ctx.fillRect(x, bandTop, w, bandH);
  ctx.fillStyle = s.accent ?? shade(s.band, 0.55);
  ctx.fillRect(x, bandTop + 1, w, 2.6);
  ctx.fillRect(x, bandTop + bandH - 3.6, w, 2.6);
  vtextFit(ctx, s.name, cx, bandTop + 6, bandH - 12, w, s.ink ?? '#fff8ea', w * 0.42);
  // gloss
  const hg = ctx.createLinearGradient(x, 0, x + w, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0)');
  hg.addColorStop(0.26, 'rgba(255,255,255,0.5)');
  hg.addColorStop(0.4, 'rgba(255,255,255,0.1)');
  hg.addColorStop(0.7, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(x, top, w, h);
  // water line / neck details
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(cx - neckW * 0.28, top + capH + 2, neckW * 0.2, neckH * 0.8);
  // bottom shadow
  ctx.fillStyle = 'rgba(15,18,30,0.3)'; ctx.fillRect(x, baseY - h * 0.035, w, h * 0.035);
  ctx.restore();
  // cap
  rr(ctx, cx - capW / 2, top, capW, capH + 3, capW * 0.24, s.cap, shade(s.cap, -0.42), 1.6);
  rr(ctx, cx - capW / 2 + 2, top + 2, capW * 0.28, capH * 0.55, 2, 'rgba(255,255,255,0.45)');
  // ink rim
  ctx.strokeStyle = 'rgba(18,20,34,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - neckW / 2, top + capH);
  ctx.lineTo(cx - neckW / 2, top + capH + neckH);
  ctx.quadraticCurveTo(cx - neckW / 2 - 2, top + capH + neckH + shoulderH * 0.5, bx0, bodyTop);
  ctx.lineTo(bx0, baseY - r);
  ctx.quadraticCurveTo(bx0, baseY, bx0 + r, baseY);
  ctx.lineTo(bx1 - r, baseY);
  ctx.quadraticCurveTo(bx1, baseY, bx1, baseY - r);
  ctx.lineTo(bx1, bodyTop);
  ctx.quadraticCurveTo(cx + neckW / 2 + 2, top + capH + neckH + shoulderH * 0.5, cx + neckW / 2, top + capH + neckH);
  ctx.lineTo(cx + neckW / 2, top + capH);
  ctx.stroke();
  // droplets on cold bottles
  droplet(ctx, x + w * 0.22, top + h * 0.3, 2);
  droplet(ctx, x + w * 0.8, top + h * 0.82, 1.7);
}

function drawCarton(ctx, cx, baseY, w, h, s) {
  const x = cx - w / 2, top = baseY - h;
  const roofH = h * 0.16;
  ctx.fillStyle = 'rgba(15,22,40,0.26)';
  ctx.beginPath(); ctx.ellipse(cx, baseY - 1, w * 0.6, w * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  // body
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, shade(s.body, -0.3));
  g.addColorStop(0.25, shade(s.body, 0.2));
  g.addColorStop(0.55, s.body);
  g.addColorStop(1, shade(s.body, -0.36));
  rr(ctx, x, top + roofH, w, h - roofH, 4, g, 'rgba(18,20,34,0.5)', 1.6);
  // gable roof
  ctx.beginPath();
  ctx.moveTo(x, top + roofH);
  ctx.lineTo(x + w * 0.5, top);
  ctx.lineTo(x + w, top + roofH);
  ctx.closePath();
  const rg = ctx.createLinearGradient(x, top, x + w, top + roofH);
  rg.addColorStop(0, shade(s.body, -0.22)); rg.addColorStop(0.5, shade(s.body, 0.2)); rg.addColorStop(1, shade(s.body, -0.3));
  ctx.fillStyle = rg; ctx.fill();
  ctx.strokeStyle = 'rgba(18,20,34,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  // roof ridge accent
  ctx.fillStyle = s.band;
  ctx.beginPath(); ctx.moveTo(x + w * 0.5, top); ctx.lineTo(x + w * 0.62, top + roofH); ctx.lineTo(x + w * 0.5, top + roofH); ctx.closePath(); ctx.fill();
  // label band
  const bandTop = top + roofH + h * 0.1, bandH = h * 0.46;
  ctx.fillStyle = s.band; ctx.fillRect(x + 2, bandTop, w - 4, bandH);
  ctx.fillStyle = shade(s.band, 0.4); ctx.fillRect(x + 2, bandTop, w - 4, 2.6); ctx.fillRect(x + 2, bandTop + bandH - 2.6, w - 4, 2.6);
  vtextFit(ctx, s.name, cx, bandTop + 6, bandH - 12, w, s.ink ?? '#fff8ea', w * 0.42);
  // gloss
  const hg = ctx.createLinearGradient(x, 0, x + w, 0);
  hg.addColorStop(0.18, 'rgba(255,255,255,0)'); hg.addColorStop(0.34, 'rgba(255,255,255,0.42)'); hg.addColorStop(0.48, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg; ctx.fillRect(x, top + roofH, w, h - roofH);
  // straw dot
  ctx.fillStyle = shade(s.band, -0.3);
  ctx.beginPath(); ctx.arc(x + w * 0.78, top + roofH + h * 0.76, w * 0.09, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------------------
// Header (1040 x 208 design px; maps to 1.12 x 0.225 m)
// ---------------------------------------------------------------------------
export function drawVendingHeader(ctx, W, H, cfg) {
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  if (cfg.hot) {
    grd.addColorStop(0, '#ffa178'); grd.addColorStop(0.45, '#f47452'); grd.addColorStop(1, '#d7503b');
  } else {
    grd.addColorStop(0, '#fffbf2'); grd.addColorStop(0.5, '#fff2d8'); grd.addColorStop(1, '#ffe3b6');
  }
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  // glassy sheen
  ctx.save();
  ctx.globalAlpha = cfg.hot ? 0.16 : 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(W * 0.06, 0); ctx.lineTo(W * 0.22, 0); ctx.lineTo(W * 0.12, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W * 0.66, 0); ctx.lineTo(W * 0.7, 0); ctx.lineTo(W * 0.62, H); ctx.lineTo(W * 0.58, H); ctx.closePath(); ctx.fill();
  ctx.restore();
  // borders
  ctx.strokeStyle = cfg.hot ? '#ffe9c8' : PAL.tealDeep; ctx.lineWidth = 9; ctx.strokeRect(4.5, 4.5, W - 9, H - 9);
  ctx.strokeStyle = cfg.hot ? 'rgba(255,244,220,0.45)' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(15, 15, W - 30, H - 30);
  // umbrella mark
  if (cfg.hot) {
    drawUmbrellaMark(ctx, 82, 104, 66, { badge: '#fff4dc', badgeStroke: '#ffe2c4', canopy: '#e8553f', handle: '#e8553f', drop: '#1a6f70', sparkle: '#ffd76a', ring: 'rgba(26,111,112,0.28)', rib: 'rgba(140,50,36,0.32)' });
  } else {
    drawUmbrellaMark(ctx, 82, 104, 66, { badge: '#1a6f70', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
  }
  // huge wordmark
  const ink = cfg.hot ? '#fff8ea' : '#11545a';
  label(ctx, 'あまやどり', 168, 122, { font: "700 92px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif", fill: cfg.hot ? 'rgba(80,24,16,0.4)' : 'rgba(15,72,76,0.22)', spacing: 6, shadow: 0 });
  label(ctx, 'あまやどり', 164, 116, { font: "700 92px 'Yu Gothic', 'Yu Gothic UI', 'Meiryo', sans-serif", fill: ink, spacing: 6 });
  // DRINK
  label(ctx, 'DRINK', 172, 168, { font: "800 34px 'Segoe UI', 'Trebuchet MS', sans-serif", fill: cfg.hot ? '#ffd76a' : '#e8664a', spacing: 13 });
  // little divider
  ctx.fillStyle = cfg.hot ? 'rgba(255,244,220,0.5)' : 'rgba(22,106,107,0.35)';
  ctx.fillRect(356, 144, 110, 3);
  ctx.fillStyle = cfg.hot ? '#ffd76a' : '#2f7fc9';
  ctx.beginPath(); ctx.arc(480, 145.5, 5.5, 0, Math.PI * 2); ctx.fill();

  // right badge
  const bx = 700, by = 46, bw = 298, bh = 116;
  const tagBg = cfg.tagBg, tagInk = cfg.tagInk;
  rr(ctx, bx + 3, by + 5, bw, bh, 30, 'rgba(20,16,24,0.25)');
  rr(ctx, bx, by, bw, bh, 30, tagBg, cfg.hot ? '#fff4dc' : 'rgba(255,255,255,0.7)', 5);
  rr(ctx, bx + 9, by + 9, bw - 18, bh - 18, 22, null, 'rgba(255,255,255,0.35)', 2);
  // icon
  if (cfg.hot) {
    ctx.strokeStyle = tagInk; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const sx = bx + 40 + i * 11;
      ctx.beginPath(); ctx.moveTo(sx, by + 74); ctx.bezierCurveTo(sx - 7, by + 62, sx + 7, by + 56, sx, by + 44); ctx.stroke();
    }
  } else {
    // snowflake
    ctx.save();
    ctx.translate(bx + 40, by + 58);
    ctx.strokeStyle = tagInk; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(6, -16); ctx.moveTo(0, -11); ctx.lineTo(-6, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(6, 16); ctx.moveTo(0, 11); ctx.lineTo(-6, 16); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  label(ctx, cfg.tag, bx + bw / 2 + 20, by + 74, { font: "700 43px 'Yu Gothic', 'Meiryo', sans-serif", fill: tagInk, align: 'center', spacing: 1 });
  // tiny raindrops
  drops(ctx, [[bx - 22, by + 36, 5, 0.2], [bx - 34, by + 82, 3.5, 0.2], [W - 26, by + 24, 4, 0.3]], cfg.hot ? 'rgba(255,244,220,0.5)' : 'rgba(22,106,107,0.4)');
}

// ---------------------------------------------------------------------------
// Control column (340 x 1020 design px; maps to 0.275 x 0.825 m)
// ---------------------------------------------------------------------------
export function drawVendingControl(ctx, W, H, cfg) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#2b3346'); g.addColorStop(0.5, '#1c2233'); g.addColorStop(1, '#121724');
  rr(ctx, 0, 0, W, H, 26, g);
  // metal edge
  ctx.save(); ctx.strokeStyle = 'rgba(190,208,230,0.35)'; ctx.lineWidth = 4; roundRect(ctx, 10, 10, W - 20, H - 20, 20); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3; roundRect(ctx, 5, 5, W - 10, H - 10, 24); ctx.stroke(); ctx.restore();
  // screws
  for (const [sx, sy] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]]) {
    ctx.fillStyle = '#59637a'; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0c101a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx - 4, sy - 3); ctx.lineTo(sx + 4, sy + 3); ctx.stroke();
  }

  // ---- LED price display ----
  rr(ctx, 30, 44, 280, 112, 16, '#080b12', '#4a566e', 4);
  const lg = ctx.createLinearGradient(0, 54, 0, 146);
  lg.addColorStop(0, 'rgba(255,190,90,0.16)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
  rr(ctx, 36, 50, 268, 100, 12, lg);
  ctx.save();
  ctx.shadowColor = 'rgba(255,182,84,0.9)'; ctx.shadowBlur = 16;
  label(ctx, '130', 168, 128, { font: "800 84px 'Segoe UI', 'Arial', sans-serif", fill: '#ffcf7e', align: 'right', spacing: 2 });
  ctx.restore();
  label(ctx, '円', 178, 126, { font: "700 34px 'Yu Gothic', sans-serif", fill: '#ffcf7e' });
  // indicator row
  ctx.fillStyle = '#4ee08a'; ctx.beginPath(); ctx.arc(48, 172, 6, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'つり銭', 62, 180, { font: "700 23px 'Yu Gothic', sans-serif", fill: '#b9c6da' });
  ctx.fillStyle = '#2a3446'; ctx.beginPath(); ctx.arc(168, 172, 6, 0, Math.PI * 2); ctx.fill();
  label(ctx, '売切', 182, 180, { font: "700 23px 'Yu Gothic', sans-serif", fill: '#b9c6da' });
  ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.arc(250, 172, 6, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'HOT', 262, 180, { font: "800 21px 'Segoe UI', sans-serif", fill: '#ffb04a' });

  // ---- IC reader ----
  const icg = ctx.createLinearGradient(40, 210, 300, 350);
  icg.addColorStop(0, '#3f8ce6'); icg.addColorStop(0.55, '#2b6ac6'); icg.addColorStop(1, '#1b4794');
  rr(ctx, 36, 214, 268, 142, 20, icg, '#9fd0ff', 4);
  rr(ctx, 44, 222, 252, 60, 14, 'rgba(255,255,255,0.12)');
  // contactless waves
  ctx.save(); ctx.translate(92, 285);
  ctx.strokeStyle = '#f6fbff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(-14, 0, 12 + i * 13, -0.72, 0.72); ctx.stroke();
  }
  ctx.fillStyle = '#f6fbff'; ctx.beginPath(); ctx.arc(-15, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, 'IC', 138, 296, { font: "800 48px 'Segoe UI', sans-serif", fill: '#fff8ea', spacing: 2 });
  label(ctx, 'タッチでお買い物', 138, 330, { font: "700 23px 'Yu Gothic', sans-serif", fill: 'rgba(255,248,234,0.9)' });
  ctx.fillStyle = '#5cff9e'; ctx.beginPath(); ctx.arc(282, 236, 6, 0, Math.PI * 2); ctx.fill();

  // ---- coin slot ----
  label(ctx, '硬貨', 44, 398, { font: "700 26px 'Yu Gothic', sans-serif", fill: '#9fb0c8' });
  ctx.fillStyle = 'rgba(159,176,200,0.35)'; ctx.fillRect(44, 410, 252, 2);
  const cg = ctx.createLinearGradient(50, 420, 290, 540);
  cg.addColorStop(0, '#e3e8f0'); cg.addColorStop(0.45, '#b3bccb'); cg.addColorStop(1, '#7e889c');
  rr(ctx, 48, 422, 244, 118, 18, cg, '#5b6579', 3);
  rr(ctx, 60, 434, 220, 20, 10, 'rgba(255,255,255,0.4)');
  // vertical slot
  rr(ctx, 168, 448, 16, 70, 7, '#0a0e17', '#f2f5fa', 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(172, 452, 8, 62);
  label(ctx, '100', 84, 482, { font: "800 26px 'Segoe UI', sans-serif", fill: '#2b3346' });
  label(ctx, '10', 102, 518, { font: "800 26px 'Segoe UI', sans-serif", fill: '#2b3346' });
  // arrows
  ctx.strokeStyle = '#2b3346'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(138, 474); ctx.lineTo(158, 474); ctx.moveTo(151, 467); ctx.lineTo(159, 474); ctx.lineTo(151, 481); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(138, 510); ctx.lineTo(158, 510); ctx.moveTo(151, 503); ctx.lineTo(159, 510); ctx.lineTo(151, 517); ctx.stroke();

  // ---- bill slot ----
  label(ctx, '紙幣', 44, 586, { font: "700 26px 'Yu Gothic', sans-serif", fill: '#9fb0c8' });
  ctx.fillStyle = 'rgba(159,176,200,0.35)'; ctx.fillRect(44, 598, 252, 2);
  const bg2 = ctx.createLinearGradient(50, 608, 290, 724);
  bg2.addColorStop(0, '#e3e8f0'); bg2.addColorStop(0.45, '#b3bccb'); bg2.addColorStop(1, '#7e889c');
  rr(ctx, 48, 610, 244, 112, 18, bg2, '#5b6579', 3);
  rr(ctx, 60, 622, 220, 18, 9, 'rgba(255,255,255,0.4)');
  rr(ctx, 76, 660, 188, 16, 8, '#0a0e17', '#f2f5fa', 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(80, 663, 180, 10);
  ctx.fillStyle = '#5cff9e'; ctx.beginPath(); ctx.arc(88, 704, 6, 0, Math.PI * 2); ctx.fill();
  label(ctx, '千円札', 104, 712, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#2b3346' });
  ctx.strokeStyle = '#2b3346'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(244, 704); ctx.lineTo(266, 704); ctx.moveTo(259, 697); ctx.lineTo(267, 704); ctx.lineTo(259, 711); ctx.stroke();

  // ---- return lever ----
  label(ctx, '返却', 240, 768, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#9fb0c8', align: 'center' });
  ctx.fillStyle = 'rgba(10,14,22,0.8)'; ctx.beginPath(); ctx.arc(252, 824, 46, 0, Math.PI * 2); ctx.fill();
  const kg = ctx.createRadialGradient(238, 808, 4, 252, 824, 44);
  kg.addColorStop(0, '#f4f7fb'); kg.addColorStop(0.5, '#aeb8c8'); kg.addColorStop(1, '#5c6679');
  ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(252, 824, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a4356'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(252, 824, 18, 0.5, Math.PI * 1.55); ctx.stroke();
  label(ctx, '押す', 88, 834, { font: "700 22px 'Yu Gothic', sans-serif", fill: '#7f8ca3', align: 'left' });

  // ---- return cup ----
  label(ctx, '返却口', 170, 900, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#9fb0c8', align: 'center' });
  const cup = ctx.createLinearGradient(0, 914, 0, 1000);
  cup.addColorStop(0, '#06080e'); cup.addColorStop(0.5, '#141a27'); cup.addColorStop(1, '#2a3346');
  rr(ctx, 62, 914, 216, 88, 16, cup, '#545f76', 4);
  rr(ctx, 74, 924, 192, 14, 7, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(170, 984, 74, 10, 0, 0, Math.PI * 2); ctx.fill();

  label(ctx, 'AMAYADORI DRINK', 170, 1006, { font: "800 16px 'Segoe UI', sans-serif", fill: 'rgba(160,178,204,0.7)', align: 'center', spacing: 3 });
}

// ---------------------------------------------------------------------------
// Side panel (720 x 1280 design px; maps to 0.94 x 1.70 m)
// ---------------------------------------------------------------------------
export function drawVendingSide(ctx, W, H, cfg) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, cfg.bodyHi); g.addColorStop(0.5, cfg.body); g.addColorStop(1, cfg.bodyLo);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // diagonal sheen
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(W * 0.05, 0); ctx.lineTo(W * 0.36, 0); ctx.lineTo(W * 0.14, H); ctx.lineTo(0, H * 0.6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W * 0.76, 0); ctx.lineTo(W * 0.86, 0); ctx.lineTo(W * 0.58, H); ctx.lineTo(W * 0.48, H); ctx.closePath(); ctx.fill();
  ctx.restore();
  // frame
  ctx.strokeStyle = cfg.hot ? 'rgba(255,233,200,0.65)' : 'rgba(255,244,220,0.55)'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = 'rgba(10,20,30,0.4)'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, W - 12, H - 12);
  // umbrella mark
  if (cfg.hot) drawUmbrellaMark(ctx, 360, 232, 128, { badge: '#fff4dc', badgeStroke: '#ffe2c4', canopy: '#e8553f', handle: '#e8553f', drop: '#1a6f70', sparkle: '#ffd76a', ring: 'rgba(26,111,112,0.28)', rib: 'rgba(140,50,36,0.32)' });
  else drawUmbrellaMark(ctx, 360, 232, 128, { badge: '#1a6f70', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
  // vertical tag pill
  const tagChars = Array.from(cfg.tag);
  const pillH = tagChars.length * 88 + 52;
  rr(ctx, 158, 430, 108, pillH, 54, cfg.tagBg, 'rgba(255,255,255,0.55)', 5);
  vlabel(ctx, cfg.tag, 212, 430 + 58, 62, 26, { fill: cfg.tagInk });
  // vertical wordmark
  vlabel(ctx, 'あまやどり', 484, 520, 104, 18, { fill: cfg.hot ? '#fff8ea' : '#fff4dc' });
  // small DRINK
  vlabel(ctx, 'DRINK', 484, 520 + 5 * 122 + 34, 46, 6, { fill: cfg.hot ? '#ffd76a' : '#8fe6ef' });
  // bottom waves
  ctx.save();
  ctx.strokeStyle = cfg.hot ? 'rgba(255,215,106,0.55)' : 'rgba(143,230,239,0.55)';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    const yy = 1150 + k * 26;
    for (let x = 60; x <= W - 60; x += 12) {
      const y = yy + Math.sin((x + k * 40) / 38) * 9;
      if (x === 60) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, 'AMAYADORI MART', 360, 1236, { font: "800 30px 'Segoe UI', sans-serif", fill: 'rgba(255,244,220,0.88)', align: 'center', spacing: 8 });
  // raindrops
  drops(ctx, [[86, 440, 10, 0.2], [110, 494, 6, 0.2], [626, 500, 9, 0.3], [646, 556, 5, 0.3], [92, 640, 7, 0.25], [630, 1010, 8, 0.2], [96, 1080, 9, 0.2]], cfg.hot ? 'rgba(255,240,210,0.4)' : 'rgba(190,244,248,0.4)');
}

// ---------------------------------------------------------------------------
// Front (1040 x 1600), local metre layout
// ---------------------------------------------------------------------------
export function drawVendingFront(ctx, W, H, cfg) {
  const S = W / 1.17;
  const X = (x) => (x + 0.585) * S;
  const Y = (y) => (1.91 - y) * S;
  const box = (x, yTop, w, h, r, fill, stroke, lw = 1) => rr(ctx, X(x), Y(yTop), w * S, h * S, r * S, fill, stroke, lw);

  // body
  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, cfg.bodyHi); bg.addColorStop(0.42, cfg.body); bg.addColorStop(1, cfg.bodyLo);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(W * 0.03, 0); ctx.lineTo(W * 0.3, 0); ctx.lineTo(W * 0.08, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W * 0.78, 0); ctx.lineTo(W * 0.86, 0); ctx.lineTo(W * 0.66, H); ctx.lineTo(W * 0.58, H); ctx.closePath(); ctx.fill();
  ctx.restore();

  // header
  ctx.save();
  ctx.translate(X(-0.56), Y(1.90)); ctx.scale((1.12 * S) / 1040, (0.225 * S) / 208);
  drawVendingHeader(ctx, 1040, 208, cfg);
  ctx.restore();

  // ================= display =================
  box(-0.578, 1.678, 0.862, 0.862, 0.022, '#0a0f18', '#0a0f18');
  const dx0 = -0.555, dx1 = 0.26, dyTop = 1.652, dyBot = 0.828;
  const dw = dx1 - dx0, dh = dyTop - dyBot;
  ctx.save();
  roundRect(ctx, X(dx0), Y(dyTop), dw * S, dh * S, 0.014 * S); ctx.clip();
  // base interior
  ctx.fillStyle = cfg.displayBot; ctx.fillRect(X(dx0), Y(dyTop), dw * S, dh * S);
  const rowH = dh / 3;
  const slotW = dw / 8;
  for (let r = 0; r < 3; r++) {
    const top = dyTop - r * rowH;
    const row = cfg.rows[r];
    // back panel
    const rg = ctx.createLinearGradient(0, Y(top), 0, Y(top - rowH));
    rg.addColorStop(0, row.top); rg.addColorStop(0.55, row.mid ?? row.bot); rg.addColorStop(1, row.bot);
    ctx.fillStyle = rg; ctx.fillRect(X(dx0), Y(top), dw * S, rowH * S);
    // light bar at top of row
    const lb = ctx.createLinearGradient(0, Y(top), 0, Y(top - 0.03));
    lb.addColorStop(0, 'rgba(255,255,255,0.98)'); lb.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lb; ctx.fillRect(X(dx0), Y(top), dw * S, 0.035 * S);
    // soft vertical side vignette
    const vg = ctx.createLinearGradient(X(dx0), 0, X(dx0) + 0.06 * S, 0);
    vg.addColorStop(0, 'rgba(30,50,80,0.22)'); vg.addColorStop(1, 'rgba(30,50,80,0)');
    ctx.fillStyle = vg; ctx.fillRect(X(dx0), Y(top), 0.06 * S, rowH * S);
    const vg2 = ctx.createLinearGradient(X(dx1), 0, X(dx1) - 0.06 * S, 0);
    vg2.addColorStop(0, 'rgba(30,50,80,0.22)'); vg2.addColorStop(1, 'rgba(30,50,80,0)');
    ctx.fillStyle = vg2; ctx.fillRect(X(dx1) - 0.06 * S, Y(top), 0.06 * S, rowH * S);

    // shelf base line
    const shelfY = top - 0.222;
    // products
    for (let i = 0; i < 8; i++) {
      const it = row.items[i];
      if (!it) continue;
      const cx = X(dx0 + (i + 0.5) * slotW);
      const bY = Y(shelfY) - 6;
      if (it.k === 'can') drawCan(ctx, cx, bY, 0.072 * S, 0.152 * S, it);
      else if (it.k === 'bottle') drawBottle(ctx, cx, bY, 0.066 * S, 0.193 * S, it);
      else drawCarton(ctx, cx, bY, 0.07 * S, 0.172 * S, it);
    }
    // shelf lip (drawn)
    ctx.fillStyle = cfg.shelf; ctx.fillRect(X(dx0), Y(shelfY), dw * S, 0.012 * S);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(X(dx0), Y(shelfY), dw * S, 0.004 * S);
    ctx.fillStyle = 'rgba(15,25,40,0.35)'; ctx.fillRect(X(dx0), Y(shelfY - 0.012), dw * S, 0.004 * S);

    // button strip
    const btnStripTop = top - 0.236;
    ctx.fillStyle = cfg.btnStrip; ctx.fillRect(X(dx0), Y(btnStripTop), dw * S, (btnStripTop - (top - rowH)) * S);
    const btnCy = top - 0.2545;
    for (let i = 0; i < 8; i++) {
      const it = row.items[i];
      if (!it) continue;
      const bx = dx0 + i * slotW + slotW * 0.5;
      const bw = slotW * 0.82, bh = 0.03;
      const bgd = ctx.createLinearGradient(0, Y(btnCy + bh / 2), 0, Y(btnCy - bh / 2));
      bgd.addColorStop(0, shade(cfg.btnBg, 0.28)); bgd.addColorStop(1, cfg.btnBg);
      rr(ctx, X(bx - bw / 2), Y(btnCy + bh / 2), bw * S, bh * S, 0.008 * S, bgd, cfg.btnStroke ?? 'rgba(255,255,255,0.35)', 1.6);
      label(ctx, String(it.price), X(bx), Y(btnCy) + 0.0085 * S, { font: "800 " + (0.022 * S).toFixed(1) + "px 'Segoe UI', Arial, sans-serif", fill: cfg.btnInk, align: 'center' });
      // tiny LED
      ctx.fillStyle = cfg.btnLed ?? '#8fe6ef';
      ctx.beginPath(); ctx.arc(X(bx - bw / 2 + 0.008), Y(btnCy) + 0.002, 0.0035 * S, 0, Math.PI * 2); ctx.fill();
    }
    // row divider
    ctx.fillStyle = 'rgba(8,12,20,0.55)'; ctx.fillRect(X(dx0), Y(top - rowH), dw * S, 0.004 * S);
  }

  // display inner shadow + glass sheen
  const sh = ctx.createLinearGradient(0, Y(dyTop), 0, Y(dyTop - 0.05));
  sh.addColorStop(0, 'rgba(6,10,18,0.5)'); sh.addColorStop(1, 'rgba(6,10,18,0)');
  ctx.fillStyle = sh; ctx.fillRect(X(dx0), Y(dyTop), dw * S, 0.05 * S);
  ctx.save();
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(X(dx0 + 0.04), Y(dyTop)); ctx.lineTo(X(dx0 + 0.2), Y(dyTop)); ctx.lineTo(X(dx0 + 0.04), Y(dyTop - 0.36)); ctx.lineTo(X(dx0), Y(dyTop - 0.36)); ctx.lineTo(X(dx0), Y(dyTop - 0.1)); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(dx0 + 0.62), Y(dyTop)); ctx.lineTo(X(dx0 + 0.68), Y(dyTop)); ctx.lineTo(X(dx0 + 0.5), Y(dyBot)); ctx.lineTo(X(dx0 + 0.44), Y(dyBot)); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();

  // display frame highlight
  ctx.strokeStyle = cfg.hot ? 'rgba(255,233,200,0.8)' : 'rgba(255,244,220,0.75)';
  ctx.lineWidth = 3; roundRect(ctx, X(-0.565), Y(1.658), 0.835 * S, 0.842 * S, 0.016 * S); ctx.stroke();

  // ============ control column (3D box overlays this recess) ============
  box(0.285, 1.664, 0.28, 0.85, 0.018, '#121724');

  // ============ lower panel ============
  // brand lockup left
  if (cfg.hot) {
    drawUmbrellaMark(ctx, X(-0.475), Y(0.665), 0.074 * S, { badge: '#fff4dc', badgeStroke: '#ffe2c4', canopy: '#e8553f', handle: '#e8553f', drop: '#1a6f70', sparkle: '#ffd76a', ring: 'rgba(26,111,112,0.28)', rib: 'rgba(140,50,36,0.32)' });
  } else {
    drawUmbrellaMark(ctx, X(-0.475), Y(0.665), 0.074 * S, { badge: '#1a6f70', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
  }
  label(ctx, 'あまやどり', X(-0.375), Y(0.7), { font: "700 " + (0.098 * S).toFixed(1) + "px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff4dc', spacing: 0.004 * S });
  label(ctx, 'DRINK', X(-0.368), Y(0.625), { font: "800 " + (0.036 * S).toFixed(1) + "px 'Segoe UI', sans-serif", fill: cfg.hot ? '#ffd76a' : '#8fe6ef', spacing: 0.008 * S });
  label(ctx, '雨の日も、あったか。', X(-0.37), Y(0.568), { font: "700 " + (0.031 * S).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: 'rgba(255,244,220,0.88)' });

  // pickup flap
  box(-0.49, 0.475, 0.47, 0.265, 0.022, cfg.frameCol ?? '#efe2c4', 'rgba(20,24,38,0.55)', 4);
  box(-0.462, 0.455, 0.414, 0.205, 0.016, '#0a0e16');
  // flap
  const flg = ctx.createLinearGradient(0, Y(0.445), 0, Y(0.3));
  flg.addColorStop(0, '#3a4358'); flg.addColorStop(0.35, '#2b3346'); flg.addColorStop(1, '#1a2030');
  rr(ctx, X(-0.45), Y(0.442), 0.39 * S, 0.14 * S, 0.012 * S, flg, 'rgba(200,215,235,0.38)', 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(X(-0.44), Y(0.436), 0.37 * S, 0.012 * S);
  label(ctx, '取出口', X(-0.255), Y(0.44), { font: "700 " + (0.03 * S).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: cfg.frameInk ?? '#1a6f70', align: 'center' });
  // arrow down on flap
  ctx.strokeStyle = 'rgba(255,244,220,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(X(-0.255), Y(0.405)); ctx.lineTo(X(-0.255), Y(0.35)); ctx.moveTo(X(-0.275), Y(0.37)); ctx.lineTo(X(-0.255), Y(0.348)); ctx.lineTo(X(-0.235), Y(0.37)); ctx.stroke();

  // ad block right
  const adX = 0.02, adTop = 0.79, adW = 0.55, adH = 0.60;
  ctx.save();
  roundRect(ctx, X(adX), Y(adTop), adW * S, adH * S, 0.03 * S); ctx.clip();
  drawAdBlock(ctx, X(adX), Y(adTop), adW * S, adH * S, cfg);
  ctx.restore();
  rr(ctx, X(adX), Y(adTop), adW * S, adH * S, 0.03 * S, null, cfg.hot ? 'rgba(255,244,220,0.85)' : 'rgba(255,244,220,0.8)', 4);

  // bottom strip
  ctx.fillStyle = 'rgba(8,16,24,0.5)'; ctx.fillRect(0, Y(0.19), W, 0.09 * S);
  ctx.fillStyle = cfg.hot ? 'rgba(255,215,106,0.75)' : 'rgba(143,230,239,0.75)'; ctx.fillRect(0, Y(0.185), W, 0.006 * S);
  label(ctx, 'AMAYADORI DRINK', X(-0.54), Y(0.132), { font: "800 " + (0.024 * S).toFixed(1) + "px 'Segoe UI', sans-serif", fill: 'rgba(255,244,220,0.75)', spacing: 0.005 * S });
  label(ctx, '100円・ICカード', X(0.54), Y(0.132), { font: "700 " + (0.024 * S).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: 'rgba(255,244,220,0.75)', align: 'right' });
  drops(ctx, [[X(0.0), Y(0.132), 3.2, 0], [X(0.035), Y(0.128), 2.2, 0]], cfg.hot ? 'rgba(255,215,106,0.8)' : 'rgba(143,230,239,0.8)');

  // outer ink border
  ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
}

function drawAdBlock(ctx, x, y, w, h, cfg) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (cfg.hot) { g.addColorStop(0, '#fff4dc'); g.addColorStop(0.55, '#ffe4b8'); g.addColorStop(1, '#ffcf94'); }
  else { g.addColorStop(0, '#f2fbff'); g.addColorStop(0.55, '#d8f1fd'); g.addColorStop(1, '#b4e3f7'); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // sunburst / rays
  ctx.save();
  ctx.globalAlpha = cfg.hot ? 0.22 : 0.28;
  ctx.translate(x + w * 0.7, y + h * 0.45);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = cfg.hot ? '#ffb46a' : '#8fd4f2';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.7, -w * 0.09); ctx.lineTo(w * 0.7, w * 0.09); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // headline
  label(ctx, cfg.adTitle, x + w * 0.08, y + h * 0.24, { font: "700 " + (h * 0.14).toFixed(1) + "px 'Yu Gothic', 'Meiryo', sans-serif", fill: cfg.hot ? '#b83c2c' : '#1a6f9a', spacing: 1 });
  label(ctx, cfg.adSub, x + w * 0.085, y + h * 0.375, { font: "700 " + (h * 0.06).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: cfg.hot ? '#7a4630' : '#2a5a78' });
  // big product illustration on the right
  const pcx = x + w * 0.72, pbase = y + h * 0.9;
  if (cfg.hot) {
    drawCan(ctx, pcx, pbase, w * 0.34, h * 0.56, { body: '#7a4a34', band: '#f2c66a', ink: '#4a2a1a', name: 'コーヒー', accent: '#fff0c8', cold: false });
    // steam
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(3, w * 0.02); ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const sx = pcx + i * w * 0.08;
      ctx.beginPath(); ctx.moveTo(sx, y + h * 0.28); ctx.bezierCurveTo(sx - w * 0.05, y + h * 0.2, sx + w * 0.05, y + h * 0.14, sx, y + h * 0.06); ctx.stroke();
    }
  } else {
    drawBottle(ctx, pcx, pbase, w * 0.25, h * 0.7, { body: '#bfe9f8', cap: '#3f8de0', band: '#2f86d6', ink: '#fff8ea', name: '天然水', accent: '#bfe9ff', cold: true });
    // splash arcs
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(3, w * 0.018); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(pcx, pbase - h * 0.08, w * 0.22, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(pcx, pbase - h * 0.08, w * 0.28, Math.PI * 1.12, Math.PI * 1.36); ctx.stroke();
    drops(ctx, [[pcx - w * 0.19, pbase - h * 0.24, w * 0.024, 0.2], [pcx + w * 0.2, pbase - h * 0.3, w * 0.018, 0.2], [pcx + w * 0.25, pbase - h * 0.2, w * 0.014, 0.2]], '#7fc8ec');
  }
  // price burst
  const bx = x + w * 0.2, by = y + h * 0.76;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.14);
  star(ctx, 0, 0, h * 0.145, cfg.hot ? '#e0513c' : '#ff8a63', 12, 0.82);
  ctx.fillStyle = '#e0513c'; ctx.beginPath(); ctx.arc(0, 0, h * 0.115, 0, Math.PI * 2); ctx.fill();
  label(ctx, '100', 0, 4, { font: "800 " + (h * 0.085).toFixed(1) + "px 'Segoe UI', sans-serif", fill: '#fff8ea', align: 'center' });
  label(ctx, '円', 0, h * 0.07, { font: "700 " + (h * 0.045).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: '#fff8ea', align: 'center' });
  ctx.restore();
  // footer ribbon
  ctx.fillStyle = cfg.hot ? '#b83c2c' : '#1a6f9a';
  ctx.fillRect(x, y + h - h * 0.1, w, h * 0.1);
  label(ctx, cfg.adFoot, x + w * 0.5, y + h - h * 0.032, { font: "700 " + (h * 0.05).toFixed(1) + "px 'Yu Gothic', sans-serif", fill: '#fff8ea', align: 'center', spacing: 2 });
}

// ===========================================================================
// Configs
// ===========================================================================
const coldRows = [
  {
    top: '#f6fcff', bot: '#d9edf9',
    items: [
      { k: 'bottle', name: '天然水', body: '#cfe9f6', cap: '#3f86dd', band: '#3f86dd', ink: '#ffffff', price: 130, cold: true },
      { k: 'bottle', name: '緑茶', body: '#b6cd72', cap: '#2f7a4e', band: '#2f7a4e', ink: '#ffffff', price: 150, cold: true },
      { k: 'bottle', name: '麦茶', body: '#c29255', cap: '#6b4a2a', band: '#f0d59a', ink: '#5a3a1e', price: 150, cold: true },
      { k: 'bottle', name: 'スポーツ', body: '#e3f4f6', cap: '#2aa7a0', band: '#2aa7a0', ink: '#ffffff', price: 150, cold: true },
      { k: 'can', name: 'ソーダ', body: '#47b8c9', band: '#176a6c', ink: '#fff8ea', accent: '#8fe6ef', price: 120, cold: true },
      { k: 'can', name: 'レモン', body: '#ffd76a', band: '#f0b23e', ink: '#6b4a1e', accent: '#fff2c2', price: 120, cold: true },
      { k: 'can', name: 'コーラ', body: '#7a2f3a', band: '#e85a55', ink: '#fff8ea', accent: '#ffd0c0', price: 130, cold: true },
      { k: 'bottle', name: 'ミルクティー', body: '#d9b98a', cap: '#f2e6c8', band: '#7c5c44', ink: '#fff8ea', price: 150, cold: true },
    ],
  },
  {
    top: '#f8fdff', bot: '#d6e8f4',
    items: [
      { k: 'can', name: 'メロン', body: '#8ed36a', band: '#2f8a4e', ink: '#fff8ea', accent: '#d6f5b8', price: 120, cold: true },
      { k: 'can', name: 'オレンジ', body: '#ff9a4e', band: '#ff8a63', ink: '#fff8ea', accent: '#ffe0c4', price: 120, cold: true },
      { k: 'can', name: 'ぶどう', body: '#8a6ad0', band: '#5a3fa0', ink: '#fff8ea', accent: '#d6c8ff', price: 120, cold: true },
      { k: 'can', name: 'もも', body: '#ffb3c0', band: '#ff7fa4', ink: '#fff8ea', accent: '#ffe4ec', price: 130, cold: true },
      { k: 'bottle', name: 'ラムネ', body: '#bfe6f2', cap: '#ff8a63', band: '#3f7fe0', ink: '#fff8ea', price: 140, cold: true },
      { k: 'can', name: 'エナジー', body: '#2b2f48', band: '#ffd76a', ink: '#2b2f48', accent: '#fff4c8', price: 180, cold: true },
      { k: 'can', name: 'コーヒー', body: '#6b4a3a', band: '#e8c98a', ink: '#3a2a1e', accent: '#fff0c8', price: 130, cold: true },
      { k: 'can', name: 'サイダー', body: '#f2e1a8', band: '#6b8a3a', ink: '#f8f4dc', accent: '#f2f8d0', price: 120, cold: true },
    ],
  },
  {
    top: '#f4fbff', bot: '#d8ebf6',
    items: [
      { k: 'bottle', name: 'いちご', body: '#ffd0d8', cap: '#ff7fa4', band: '#ff7fa4', ink: '#ffffff', price: 130, cold: true },
      { k: 'can', name: 'カフェオレ', body: '#d9b98a', band: '#c98a4e', ink: '#fff8ea', accent: '#ffe8c0', price: 130, cold: true },
      { k: 'can', name: 'ビタミン', body: '#ffe07a', band: '#f0a23e', ink: '#6b3a1e', accent: '#fff4c8', price: 140, cold: true },
      { k: 'bottle', name: 'ほうじ茶', body: '#c9a45e', cap: '#3f7a4e', band: '#3f7a4e', ink: '#ffffff', price: 150, cold: true },
      { k: 'carton', name: 'ミルク', body: '#f6efe0', band: '#3f86dd', ink: '#ffffff', price: 120, cold: true },
      { k: 'can', name: 'トマト', body: '#e85a55', band: '#ffd76a', ink: '#7a2a1e', accent: '#fff0b8', price: 130, cold: true },
      { k: 'bottle', name: '烏龍茶', body: '#b98a5e', cap: '#3a3028', band: '#3a3028', ink: '#f2e6c8', price: 150, cold: true },
      { k: 'can', name: 'ミルク', body: '#f2e8d8', band: '#3f86dd', ink: '#ffffff', accent: '#bfe0ff', price: 130, cold: true },
    ],
  },
];

const hotRows = [
  {
    top: '#fffaf0', bot: '#f8e2c8',
    items: [
      { k: 'can', name: 'コーヒー', body: '#6b4a3a', band: '#e8c98a', ink: '#3a2a1e', accent: '#fff0c8', price: 130 },
      { k: 'can', name: 'カフェオレ', body: '#d9b98a', band: '#c98a4e', ink: '#fff8ea', accent: '#ffe8c0', price: 130 },
      { k: 'can', name: 'ミルクティー', body: '#d9b98a', band: '#b03c30', ink: '#fff8ea', accent: '#ffe0c4', price: 140 },
      { k: 'can', name: 'ホットレモン', body: '#ffd76a', band: '#f0a23e', ink: '#7a3a1e', accent: '#fff4c8', price: 130 },
      { k: 'can', name: 'コーンスープ', body: '#ffcf5e', band: '#e88a3a', ink: '#fff8ea', accent: '#fff2c2', price: 150 },
      { k: 'can', name: 'ココア', body: '#6b4a3a', band: '#ff9ab0', ink: '#5a2a1e', accent: '#ffd6e0', price: 140 },
      { k: 'can', name: 'ほうじ茶', body: '#9a7a4a', band: '#3f7a4e', ink: '#fff8ea', accent: '#d6f0c8', price: 140 },
      { k: 'can', name: 'しょうが湯', body: '#e8c98a', band: '#e8a04e', ink: '#6b3a1e', accent: '#fff0c8', price: 140 },
    ],
  },
  {
    top: '#fff8ec', bot: '#f4dcc0',
    items: [
      { k: 'can', name: 'ブラック', body: '#2b2a36', band: '#c9a25c', ink: '#2b2a36', accent: '#f2dca8', price: 130 },
      { k: 'can', name: '微糖', body: '#c9a25c', band: '#6b4a3a', ink: '#fff8ea', accent: '#ffe8c0', price: 130 },
      { k: 'can', name: 'カフェオレ', body: '#d9b98a', band: '#c98a4e', ink: '#fff8ea', accent: '#ffe8c0', price: 130 },
      { k: 'can', name: 'ココア', body: '#6b4a3a', band: '#ff9ab0', ink: '#5a2a1e', accent: '#ffd6e0', price: 140 },
      { k: 'can', name: 'ミルクティー', body: '#d9b98a', band: '#b03c30', ink: '#fff8ea', accent: '#ffe0c4', price: 140 },
      { k: 'can', name: 'ほうじ茶', body: '#9a7a4a', band: '#3f7a4e', ink: '#fff8ea', accent: '#d6f0c8', price: 140 },
      { k: 'can', name: 'コーンスープ', body: '#ffcf5e', band: '#e88a3a', ink: '#fff8ea', accent: '#fff2c2', price: 150 },
      { k: 'can', name: 'しょうが湯', body: '#e8c98a', band: '#e8a04e', ink: '#6b3a1e', accent: '#fff0c8', price: 140 },
    ],
  },
  {
    top: '#fff9ee', bot: '#f6e0c6',
    items: [
      { k: 'bottle', name: 'ミルクティー', body: '#d9b98a', cap: '#b03c30', band: '#b03c30', ink: '#fff8ea', price: 150 },
      { k: 'can', name: 'カフェオレ', body: '#d9b98a', band: '#c98a4e', ink: '#fff8ea', accent: '#ffe8c0', price: 130 },
      { k: 'bottle', name: 'ホットレモン', body: '#ffe08a', cap: '#f0a23e', band: '#f0a23e', ink: '#7a3a1e', price: 150 },
      { k: 'can', name: 'ココア', body: '#6b4a3a', band: '#ff9ab0', ink: '#5a2a1e', accent: '#ffd6e0', price: 140 },
      { k: 'can', name: 'コーンスープ', body: '#ffcf5e', band: '#e88a3a', ink: '#fff8ea', accent: '#fff2c2', price: 150 },
      { k: 'can', name: 'コーヒー', body: '#6b4a3a', band: '#e8c98a', ink: '#3a2a1e', accent: '#fff0c8', price: 130 },
      { k: 'can', name: 'ミルクティー', body: '#d9b98a', band: '#b03c30', ink: '#fff8ea', accent: '#ffe0c4', price: 140 },
      { k: 'can', name: 'しょうが湯', body: '#e8c98a', band: '#e8a04e', ink: '#6b3a1e', accent: '#fff0c8', price: 140 },
    ],
  },
];

export const VENDING = {
  cold: {
    hot: false,
    body: '#14595f', bodyHi: '#1f767a', bodyLo: '#0c434b',
    frameCol: '#efe2c4', frameInk: '#1a6f70',
    tag: 'つめた〜い', tagBg: '#2f7fc9', tagInk: '#fff8ea',
    rows: coldRows,
    displayBot: '#d5e8f4',
    shelf: '#a9c8d8', btnStrip: '#0d3a45', btnBg: '#2a72bd', btnInk: '#ffffff', btnStroke: '#8fcbff', btnLed: '#9ff2ff',
    adTitle: 'つめた〜い', adSub: '雨の日も、すっきり。', adFoot: 'AMAYADORI DRINK ・ 100円',
  },
  hot: {
    hot: true,
    body: '#c9503c', bodyHi: '#e47052', bodyLo: '#9c3a2f',
    frameCol: '#efe2c4', frameInk: '#a83d2c',
    tag: 'あったか〜い', tagBg: '#ffd76a', tagInk: '#8a2d22',
    rows: hotRows,
    displayBot: '#f7dcc0',
    shelf: '#d9b48a', btnStrip: '#55211b', btnBg: '#b03c30', btnInk: '#fff4dc', btnStroke: '#ffb99a', btnLed: '#ffd76a',
    adTitle: 'あったか〜い', adSub: 'ほっと一息、雨の夜に。', adFoot: 'AMAYADORI DRINK ・ 100円',
  },
};
