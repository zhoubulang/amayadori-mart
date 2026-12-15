// Canvas2D glass stickers, door decals and small plates for the storefront.
import { makeCanvasTexture, roundRect, spacedText } from '../../core/materials.js';
import { FONT } from '../../core/palette.js';
import { drawUmbrellaMark, BRAND } from '../../graphics/brand.js';

const TEAL = '#0f5159';
const TEAL2 = '#1a7476';
const CREAM = '#fff4dc';
const CORAL = '#ff8a63';
const AMBER = '#ffc46b';
const INK = '#172531';

// measure text with manual tracking; returns total width
function measureSpaced(ctx, text, spacing) {
  const chars = Array.from(text);
  let total = 0;
  for (const ch of chars) total += ctx.measureText(ch).width;
  total += spacing * Math.max(0, chars.length - 1);
  return total;
}

function drawSpaced(ctx, text, x, y, spacing, align) {
  const chars = Array.from(text);
  const ws = chars.map((ch) => ctx.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cx = x;
  if (align === 'center') cx = x - total / 2;
  else if (align === 'right') cx = x - total;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + spacing; });
  return total;
}

// Fit text into maxW by shrinking; returns final font size. align: center|left
function fitText(ctx, text, x, y, maxW, opts = {}) {
  const weight = opts.weight ?? 700;
  const family = opts.family ?? FONT.ja;
  const color = opts.color ?? CREAM;
  const spacing = opts.spacing ?? 0;
  const align = opts.align ?? 'center';
  let size = opts.size ?? 40;
  const chars = Array.from(text);
  for (let k = 0; k < 40; k++) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    let total = 0;
    for (const ch of chars) total += ctx.measureText(ch).width;
    total += spacing * Math.max(0, chars.length - 1);
    if (total <= maxW || size <= 7) break;
    size *= 0.93;
  }
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.fillStyle = color;
  drawSpaced(ctx, text, x, y, spacing, align);
  return size;
}

// draw sticker in world-space units with a canvas mapping helper
function makeSheet(x0, x1, y0, y1, ppu, draw) {
  const W = Math.round((x1 - x0) * ppu);
  const H = Math.round((y1 - y0) * ppu);
  return makeCanvasTexture(W, H, (ctx) => {
    ctx.clearRect(0, 0, W, H);
    const sx = W / (x1 - x0);
    const sy = H / (y1 - y0);
    const u = {
      X: (x) => (x - x0) * sx,
      Y: (y) => H - (y - y0) * sy,
      S: (w) => w * sx,
      SX: (w) => w * sx,
      SY: (h) => h * sy,
      W, H,
    };
    draw(ctx, u);
  });
}

// rounded pill background; draws at origin (centered), w/h in px
function pillBg(ctx, w, h, bg, border, bw, r) {
  roundRect(ctx, -w / 2, -h / 2, w, h, r ?? h * 0.34);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = bw ?? 3; ctx.stroke(); }
}

// small icon helpers (drawn centered at 0,0 in px with size s)
function iconWifi(ctx, s, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = s * (0.22 + i * 0.19);
    ctx.beginPath(); ctx.arc(0, s * 0.32, r, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
  }
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, s * 0.34, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function iconCopy(ctx, s, color, bg) {
  ctx.save();
  ctx.fillStyle = color; roundRect(ctx, -s * 0.42, -s * 0.14, s * 0.84, s * 0.56, s * 0.08); ctx.fill();
  ctx.fillStyle = bg; roundRect(ctx, -s * 0.30, s * 0.02, s * 0.60, s * 0.11, s * 0.04); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, -s * 0.26, -s * 0.40, s * 0.52, s * 0.24, s * 0.05); ctx.fill();
  ctx.fillStyle = bg; roundRect(ctx, -s * 0.19, -s * 0.33, s * 0.38, s * 0.05, s * 0.02); ctx.fill();
  roundRect(ctx, -s * 0.19, -s * 0.24, s * 0.38, s * 0.05, s * 0.02); ctx.fill();
  ctx.restore();
}

function iconSake(ctx, s, color) {
  ctx.save();
  // bottle
  ctx.fillStyle = color;
  roundRect(ctx, -s * 0.44, -s * 0.18, s * 0.26, s * 0.56, s * 0.06); ctx.fill();
  roundRect(ctx, -s * 0.39, -s * 0.38, s * 0.16, s * 0.24, s * 0.04); ctx.fill();
  roundRect(ctx, -s * 0.41, -s * 0.46, s * 0.20, s * 0.10, s * 0.03); ctx.fill();
  // label
  ctx.fillStyle = '#fff4dc'; roundRect(ctx, -s * 0.40, -s * 0.02, s * 0.18, s * 0.20, s * 0.03); ctx.fill();
  // cigarette
  ctx.fillStyle = color; roundRect(ctx, s * 0.02, s * 0.16, s * 0.46, s * 0.11, s * 0.03); ctx.fill();
  ctx.fillStyle = '#ff8a63'; roundRect(ctx, s * 0.38, s * 0.16, s * 0.10, s * 0.11, s * 0.03); ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,220,0.75)'; ctx.lineWidth = s * 0.055; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s * 0.46, s * 0.04); ctx.quadraticCurveTo(s * 0.56, -s * 0.06, s * 0.46, -s * 0.16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.54, -s * 0.20); ctx.quadraticCurveTo(s * 0.64, -s * 0.32, s * 0.54, -s * 0.42); ctx.stroke();
  ctx.restore();
}

function iconClock(ctx, s, color, bg) {
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = bg; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.52); ctx.lineTo(0, 0); ctx.lineTo(s * 0.42, s * 0.22); ctx.stroke();
  ctx.restore();
}

function iconCamera(ctx, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  roundRect(ctx, -s * 0.5, -s * 0.26, s * 0.72, s * 0.52, s * 0.10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.10); ctx.lineTo(s * 0.54, -s * 0.26); ctx.lineTo(s * 0.54, s * 0.26); ctx.lineTo(s * 0.22, s * 0.10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(-s * 0.14, 0, s * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- individual stickers (all centered at 0,0, in px) ---

function stickerBrand(ctx, w, h) {
  pillBg(ctx, w, h, 'rgba(255,248,233,0.96)', TEAL, Math.max(3, h * 0.05), h * 0.22);
  ctx.save();
  // inner hairline
  roundRect(ctx, -w / 2 + w * 0.012, -h / 2 + h * 0.07, w - w * 0.024, h - h * 0.14, h * 0.17);
  ctx.strokeStyle = 'rgba(26,116,118,0.35)'; ctx.lineWidth = Math.max(1.5, h * 0.016); ctx.stroke();
  // umbrella badge
  const r = h * 0.34;
  drawUmbrellaMark(ctx, -w / 2 + h * 0.52, 0, r, { badge: TEAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: CORAL, sparkle: '#ffd76a' });
  // wordmark
  ctx.font = '700 ' + Math.round(h * 0.44) + 'px ' + FONT.ja;
  ctx.fillStyle = TEAL;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const tx = -w / 2 + h * 0.98;
  spacedText(ctx, BRAND.nameJa, tx, -h * 0.13, Math.max(2, h * 0.035), 'left');
  ctx.font = '700 ' + Math.round(h * 0.165) + 'px ' + FONT.en;
  ctx.fillStyle = 'rgba(15,81,89,0.86)';
  spacedText(ctx, BRAND.nameEn, tx + 2, h * 0.235, Math.max(2, h * 0.042), 'left');
  // coral 24H chip on the right
  const cw = w * 0.15, ch = h * 0.46;
  roundRect(ctx, w / 2 - cw - h * 0.18, -ch / 2, cw, ch, ch * 0.28);
  ctx.fillStyle = CORAL; ctx.fill();
  ctx.font = '800 ' + Math.round(ch * 0.62) + 'px ' + FONT.en;
  ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('24H', w / 2 - cw / 2 - h * 0.18, 1);
  ctx.restore();
}

function sticker24h(ctx, w, h) {
  pillBg(ctx, w, h, TEAL, CREAM, Math.max(3, h * 0.05), h * 0.30);
  ctx.save();
  roundRect(ctx, -w / 2 + h * 0.12, -h / 2 + h * 0.12, w - h * 0.24, h - h * 0.24, h * 0.22);
  ctx.strokeStyle = 'rgba(255,244,220,0.45)'; ctx.lineWidth = Math.max(1.5, h * 0.02); ctx.stroke();
  const ir = h * 0.23;
  iconClock(ctx, ir, CORAL, CREAM);
  fitText(ctx, '24時間営業', h * 0.18, 1, w - h * 1.02, { weight: 700, family: FONT.ja, size: h * 0.56, color: CREAM, spacing: h * 0.03, align: 'left' });
  ctx.restore();
}

function stickerOpen(ctx, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = CORAL; ctx.fill();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = CREAM; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,244,220,0.55)'; ctx.lineWidth = r * 0.05; ctx.stroke();
  ctx.font = '800 ' + Math.round(r * 0.62) + 'px ' + FONT.en;
  ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  spacedText(ctx, 'OPEN', 0, -r * 0.14, r * 0.06, 'center');
  ctx.font = '700 ' + Math.round(r * 0.30) + 'px ' + FONT.ja;
  ctx.fillStyle = 'rgba(255,248,232,0.95)';
  ctx.fillText('24時間', 0, r * 0.36);
  ctx.restore();
}

function sticker24hBadge(ctx, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = TEAL; ctx.fill();
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = CREAM; ctx.stroke();
  ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 ' + Math.round(r * 0.74) + 'px ' + FONT.en;
  ctx.fillText('24H', 0, -r * 0.10);
  ctx.font = '700 ' + Math.round(r * 0.30) + 'px ' + FONT.ja;
  ctx.fillStyle = CORAL; ctx.fillText('営業中', 0, r * 0.46);
  ctx.restore();
}

function stickerSake(ctx, w, h) {
  pillBg(ctx, w, h, '#f3ac45', '#3b2a17', Math.max(2.5, h * 0.06), h * 0.30);
  ctx.save();
  const s = h * 0.62;
  ctx.save(); ctx.translate(-w / 2 + h * 0.52, 0); iconSake(ctx, s, '#3b2a17'); ctx.restore();
  fitText(ctx, '酒・たばこ', -w / 2 + h * 0.98, 1, w - h * 1.12, { weight: 700, family: FONT.ja, size: h * 0.58, color: '#3b2a17', spacing: h * 0.02, align: 'left' });
  ctx.restore();
}

function stickerAtm(ctx, w, h) {
  pillBg(ctx, w, h, '#2f9e6b', CREAM, Math.max(2.5, h * 0.07), h * 0.30);
  ctx.save();
  ctx.fillStyle = '#fff8e8';
  ctx.font = '800 ' + Math.round(h * 0.66) + 'px ' + FONT.en;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  spacedText(ctx, 'ATM', -w / 2 + h * 0.34, 1, h * 0.05, 'left');
  ctx.font = '700 ' + Math.round(h * 0.34) + 'px ' + FONT.ja;
  ctx.fillStyle = 'rgba(255,248,232,0.95)';
  ctx.textAlign = 'right';
  ctx.fillText('24時間', w / 2 - h * 0.22, h * 0.02);
  ctx.restore();
}

function stickerCopy(ctx, w, h) {
  pillBg(ctx, w, h, CORAL, CREAM, Math.max(2.5, h * 0.07), h * 0.30);
  ctx.save();
  ctx.save(); ctx.translate(-w / 2 + h * 0.52, 0); iconCopy(ctx, h * 0.62, '#fff8e8', CORAL); ctx.restore();
  fitText(ctx, 'コピー', -w / 2 + h * 1.00, 1, w - h * 1.14, { weight: 700, family: FONT.ja, size: h * 0.58, color: '#fff8e8', spacing: h * 0.04, align: 'left' });
  ctx.restore();
}

function stickerWifi(ctx, w, h) {
  pillBg(ctx, w, h, '#3f7fe0', CREAM, Math.max(2.5, h * 0.07), h * 0.30);
  ctx.save();
  ctx.save(); ctx.translate(-w / 2 + h * 0.54, 0); iconWifi(ctx, h * 0.60, '#fff8e8'); ctx.restore();
  fitText(ctx, 'Wi-Fi', -w / 2 + h * 1.02, 1, w - h * 1.16, { weight: 800, family: FONT.en, size: h * 0.60, color: '#fff8e8', spacing: h * 0.03, align: 'left' });
  ctx.restore();
}

function stickerAlwaysOpen(ctx, w, h) {
  pillBg(ctx, w, h, TEAL, CREAM, Math.max(2.5, h * 0.07), h * 0.30);
  ctx.save();
  const r = h * 0.28;
  drawUmbrellaMark(ctx, -w / 2 + h * 0.54, 0, r, { badge: CORAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: TEAL, sparkle: '#ffd76a' });
  fitText(ctx, '年中無休', -w / 2 + h * 1.04, 1, w - h * 1.2, { weight: 700, family: FONT.ja, size: h * 0.58, color: CREAM, spacing: h * 0.035, align: 'left' });
  ctx.restore();
}

function stickerTagline(ctx, w, h) {
  pillBg(ctx, w, h, 'rgba(255,248,233,0.94)', TEAL, Math.max(2.5, h * 0.07), h * 0.34);
  ctx.save();
  // little coral drop
  const s = h * 0.30;
  ctx.save(); ctx.translate(-w / 2 + h * 0.50, 0);
  ctx.beginPath(); ctx.moveTo(0, -s * 1.15); ctx.bezierCurveTo(s * 0.9, s * 0.1, s * 0.75, s * 1.0, 0, s * 1.0); ctx.bezierCurveTo(-s * 0.75, s * 1.0, -s * 0.9, s * 0.1, 0, -s * 1.15);
  ctx.closePath(); ctx.fillStyle = CORAL; ctx.fill(); ctx.restore();
  fitText(ctx, '雨の日も、あったか。', -w / 2 + h * 1.02, 1, w - h * 1.18, { weight: 700, family: FONT.ja, size: h * 0.565, color: TEAL, spacing: h * 0.015, align: 'left' });
  ctx.restore();
}

function stickerSecurity(ctx, w, h) {
  pillBg(ctx, w, h, '#ffd76a', '#2a2620', Math.max(2, h * 0.08), h * 0.28);
  ctx.save();
  ctx.save(); ctx.translate(-w / 2 + h * 0.52, 0); iconCamera(ctx, h * 0.62, '#2a2620'); ctx.restore();
  fitText(ctx, '防犯カメラ作動中', -w / 2 + h * 1.02, 1, w - h * 1.16, { weight: 700, family: FONT.ja, size: h * 0.60, color: '#2a2620', spacing: h * 0.02, align: 'left' });
  ctx.restore();
}

const PAY = [
  ['PayPay', '#e60033', '#ffffff'],
  ['Suica', '#2f9e44', '#ffffff'],
  ['iD', '#f08a24', '#ffffff'],
  ['QUICPay', '#1f6fd0', '#ffffff'],
  ['nanaco', '#f26a21', '#ffffff'],
  ['WAON', '#4a63b5', '#ffffff'],
];

function stickerPayments(ctx, w, h) {
  pillBg(ctx, w, h, 'rgba(255,250,240,0.97)', TEAL, Math.max(3, h * 0.05), h * 0.16);
  ctx.save();
  fitText(ctx, '各種キャッシュレス決済', 0, -h * 0.30, w * 0.78, { weight: 700, family: FONT.ja, size: h * 0.16, color: TEAL, spacing: h * 0.018, align: 'center' });
  const cols = 3, rows = 2;
  const padX = w * 0.085, gapX = w * 0.035, gapY = h * 0.055;
  const cw = (w - padX * 2 - gapX * (cols - 1)) / cols;
  const ch = (h * 0.62 - gapY * (rows - 1)) / rows;
  for (let i = 0; i < PAY.length; i++) {
    const cx = -w / 2 + padX + cw / 2 + (i % cols) * (cw + gapX);
    const cy = h * 0.02 + ch / 2 + Math.floor(i / cols) * (ch + gapY);
    roundRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, ch * 0.28); ctx.fillStyle = PAY[i][1]; ctx.fill();
    fitText(ctx, PAY[i][0], cx, cy + 1, cw * 0.82, { weight: 800, family: FONT.en, size: ch * 0.68, color: PAY[i][2], spacing: 0, align: 'center' });
  }
  ctx.restore();
}

function stickerUmbrellaBadge(ctx, r) {
  drawUmbrellaMark(ctx, 0, 0, r, { badge: TEAL, badgeStroke: CREAM, canopy: CREAM, handle: CREAM, drop: CORAL, sparkle: '#ffd76a' });
}

// --- sheets ---

export function makeStickerTextures() {
  // Pane 1: x -7.30..-5.48, y 0.58..2.58 (interior promo occupies x -7.05..-6.45, y 1.9..2.35)
  const pane1 = makeSheet(-7.30, -5.48, 0.58, 2.58, 500, (ctx, u) => {
    ctx.save(); ctx.translate(u.X(-5.97), u.Y(2.12)); stickerBrand(ctx, u.S(0.86), u.S(0.20)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-7.02), u.Y(0.885)); stickerSake(ctx, u.S(0.40), u.S(0.12)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-6.56), u.Y(0.885)); stickerAtm(ctx, u.S(0.36), u.S(0.12)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-6.13), u.Y(0.885)); stickerCopy(ctx, u.S(0.36), u.S(0.12)); ctx.restore();
  });

  // Pane 4: x -1.84..-0.02, y 0.58..2.58 (interior promo occupies x -0.95..-0.35, y 1.55..2.15)
  const pane4 = makeSheet(-1.84, -0.02, 0.58, 2.58, 500, (ctx, u) => {
    ctx.save(); ctx.translate(u.X(-1.46), u.Y(2.15)); sticker24h(ctx, u.S(0.70), u.S(0.20)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-1.63), u.Y(0.875)); stickerWifi(ctx, u.S(0.34), u.S(0.12)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-1.225), u.Y(0.875)); stickerAlwaysOpen(ctx, u.S(0.40), u.S(0.12)); ctx.restore();
    ctx.save(); ctx.translate(u.X(-0.50), u.Y(0.875)); stickerTagline(ctx, u.S(0.64), u.S(0.12)); ctx.restore();
  });

  // Pane 5: x -0.02..0.52, y 0.58..2.58 (narrow column beside the door)
  const pane5 = makeSheet(-0.02, 0.52, 0.58, 2.58, 680, (ctx, u) => {
    ctx.save(); ctx.translate(u.X(0.25), u.Y(2.16)); stickerOpen(ctx, u.S(0.084)); ctx.restore();
    ctx.save(); ctx.translate(u.X(0.25), u.Y(1.94)); stickerSecurity(ctx, u.S(0.47), u.S(0.085)); ctx.restore();
    ctx.save(); ctx.translate(u.X(0.25), u.Y(0.81)); stickerPayments(ctx, u.S(0.47), u.S(0.20)); ctx.restore();
  });

  // Pane 6: x 2.14..2.34, y 0.58..2.58 (slim pane at the corner)
  const pane6 = makeSheet(2.14, 2.34, 0.58, 2.58, 680, (ctx, u) => {
    ctx.save(); ctx.translate(u.X(2.24), u.Y(2.14)); sticker24hBadge(ctx, u.S(0.077)); ctx.restore();
    ctx.save(); ctx.translate(u.X(2.24), u.Y(0.84)); stickerUmbrellaBadge(ctx, u.S(0.066)); ctx.restore();
  });

  return { pane1, pane4, pane5, pane6 };
}

/** '自動ドア' transparent decal (for door glass, 0.44 × 0.15 m). */
export function makeDoorDecalTexture() {
  const W = 640, H = 220;
  return makeCanvasTexture(W, H, (ctx) => {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    // glass sticker: cream pill with double coral border
    const w = W - 16, h = H - 16;
    roundRect(ctx, -w / 2, -h / 2, w, h, h * 0.32);
    ctx.fillStyle = 'rgba(255,248,233,0.95)'; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = TEAL; ctx.stroke();
    roundRect(ctx, -w / 2 + 11, -h / 2 + 11, w - 22, h - 22, h * 0.27);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,138,99,0.9)'; ctx.stroke();
    // double arrows
    ctx.fillStyle = CORAL;
    const ay = 0, ax = w * 0.36, as = 16;
    ctx.beginPath(); ctx.moveTo(-ax - as, ay); ctx.lineTo(-ax + as * 0.2, ay - as); ctx.lineTo(-ax + as * 0.2, ay - as * 0.4); ctx.lineTo(-ax + as * 1.3, ay - as * 0.4); ctx.lineTo(-ax + as * 1.3, ay + as * 0.4); ctx.lineTo(-ax + as * 0.2, ay + as * 0.4); ctx.lineTo(-ax + as * 0.2, ay + as); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ax + as, ay); ctx.lineTo(ax - as * 0.2, ay - as); ctx.lineTo(ax - as * 0.2, ay - as * 0.4); ctx.lineTo(ax - as * 1.3, ay - as * 0.4); ctx.lineTo(ax - as * 1.3, ay + as * 0.4); ctx.lineTo(ax - as * 0.2, ay + as * 0.4); ctx.lineTo(ax - as * 0.2, ay + as); ctx.closePath(); ctx.fill();
    // main text
    ctx.fillStyle = TEAL; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 84px ' + FONT.ja;
    spacedText(ctx, '自動ドア', 0, -10, 8, 'center');
    ctx.font = '700 25px ' + FONT.en;
    ctx.fillStyle = 'rgba(15,81,89,0.85)';
    spacedText(ctx, 'AUTOMATIC DOOR', 0, 50, 5, 'center');
    ctx.restore();
  });
}

/** Back-door 'STAFF ONLY' plate (300×110). */
export function makeStaffPlateTexture() {
  return makeCanvasTexture(360, 132, (ctx, W, H) => {
    ctx.fillStyle = '#f3ead3'; roundRect(ctx, 0, 0, W, H, 12); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 6; roundRect(ctx, 7, 7, W - 14, H - 14, 9); ctx.stroke();
    ctx.fillStyle = TEAL; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 40px ' + FONT.en; spacedText(ctx, 'STAFF ONLY', W / 2, 44, 3, 'center');
    ctx.fillStyle = '#b53a41'; ctx.font = '700 27px ' + FONT.ja;
    ctx.fillText('関係者以外立入禁止', W / 2, 90);
    ctx.fillStyle = 'rgba(15,81,89,0.7)'; ctx.font = '600 14px ' + FONT.en;
    spacedText(ctx, 'AMAYADORI MART', W / 2, 116, 2, 'center');
  });
}

/** '搬入口' service entrance plate (380×100). */
export function makeServicePlateTexture() {
  return makeCanvasTexture(380, 100, (ctx, W, H) => {
    ctx.fillStyle = '#13535b'; roundRect(ctx, 0, 0, W, H, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,244,220,0.85)'; ctx.lineWidth = 5; roundRect(ctx, 7, 7, W - 14, H - 14, 8); ctx.stroke();
    ctx.fillStyle = CREAM; ctx.textBaseline = 'middle';
    ctx.font = '700 42px ' + FONT.ja; ctx.textAlign = 'left';
    spacedText(ctx, '搬入口', 30, 44, 8, 'left');
    ctx.fillStyle = CORAL; ctx.fillRect(196, 26, 4, 48);
    ctx.fillStyle = 'rgba(255,244,220,0.9)'; ctx.font = '700 21px ' + FONT.en;
    spacedText(ctx, 'SERVICE', 216, 36, 3, 'left');
    spacedText(ctx, 'ENTRANCE', 216, 64, 3, 'left');
  });
}
