// All Canvas2D illustration / sign textures for the street-furniture module.
import { makeCanvasTexture, roundRect, spacedText, verticalText } from '../../../core/materials.js';
import { PAL, FONT } from '../../../core/palette.js';
import { rng } from './util.js';

const JA = FONT.ja;
const EN = FONT.en;

function plateBg(ctx, W, H, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function glossBand(ctx, W, H, a = 0.12) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, W * 0.8, H);
  g.addColorStop(0, 'rgba(255,255,255,' + a + ')');
  g.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ── 止まれ (inverted red triangle) ──────────────────────────────────────────
export function makeStopTex() {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.lineJoin = 'round';
    const tri = (pts, fill, stroke, lw) => {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    tri([[34, 54], [478, 54], [256, 470]], '#fbfaf4', '#fbfaf4', 26);
    const rg = ctx.createLinearGradient(0, 60, 0, 470);
    rg.addColorStop(0, '#ef443c'); rg.addColorStop(0.55, '#e03932'); rg.addColorStop(1, '#c72c2c');
    tri([[66, 88], [446, 88], [256, 426]], rg, '#e63a33', 14);
    // subtle inner bevel
    ctx.save(); ctx.beginPath(); ctx.moveTo(66, 88); ctx.lineTo(446, 88); ctx.lineTo(256, 426); ctx.closePath(); ctx.clip();
    const gl = ctx.createLinearGradient(70, 90, 420, 430);
    gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.42, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, 512, 512);
    ctx.restore();
    // 止まれ — white, bold, high in the triangle
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '700 88px ' + JA;
    ctx.fillStyle = 'rgba(110,16,18,0.55)';
    spacedText(ctx, '止まれ', 256, 176, 6, 'center');
    ctx.fillStyle = '#fffdf6';
    spacedText(ctx, '止まれ', 256, 172, 6, 'center');
    ctx.restore();
  });
}

// ── Blue street-name plate あまやどり町 二丁目 ───────────────────────────────
export function makeStreetNameTex() {
  return makeCanvasTexture(1024, 256, (ctx, W, H) => {
    plateBg(ctx, W, H, '#2461b4', '#17458c');
    // subtle wave pattern
    ctx.save();
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,0.055)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-20, 30 + i * 38);
      for (let x = 0; x <= W + 40; x += 40) ctx.quadraticCurveTo(x + 10, 18 + i * 38, x + 20, 30 + i * 38);
      ctx.stroke();
    }
    ctx.restore();
    glossBand(ctx, W, H, 0.12);
    ctx.strokeStyle = '#f7f4e9'; ctx.lineWidth = 12; ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(26, 26, W - 52, H - 52);
    // town crest: white roundel with blue umbrella + raindrop
    const cx = 96, cy = 128;
    ctx.beginPath(); ctx.arc(cx, cy, 50, 0, Math.PI * 2); ctx.fillStyle = '#f7f4e9'; ctx.fill();
    ctx.strokeStyle = '#1d55a2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();
    // little umbrella
    ctx.fillStyle = '#1d55a2';
    ctx.beginPath(); ctx.moveTo(cx - 26, cy + 2); ctx.quadraticCurveTo(cx - 26, cy - 26, cx, cy - 28); ctx.quadraticCurveTo(cx + 26, cy - 26, cx + 26, cy + 2);
    ctx.quadraticCurveTo(cx + 14, cy - 5, cx, cy + 2); ctx.quadraticCurveTo(cx - 14, cy - 5, cx - 26, cy + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1d55a2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx, cy + 20); ctx.quadraticCurveTo(cx, cy + 28, cx + 8, cy + 26); ctx.stroke();
    ctx.fillStyle = '#e8453d'; ctx.beginPath(); ctx.arc(cx + 20, cy - 18, 6, 0, Math.PI * 2); ctx.fill();
    // main Japanese copy
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '700 78px ' + JA;
    ctx.fillStyle = 'rgba(8,22,52,0.45)';
    spacedText(ctx, 'あまやどり町 二丁目', 164, 115, 4, 'left');
    ctx.fillStyle = '#fffdf6';
    spacedText(ctx, 'あまやどり町 二丁目', 160, 111, 4, 'left');
    ctx.restore();
    // romaji
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '600 31px ' + EN;
    ctx.fillStyle = 'rgba(255,253,246,0.9)';
    spacedText(ctx, 'AMAYADORI-CHO  2-CHOME', 166, 196, 5, 'left');
    ctx.restore();
    // right raindrops
    for (const [dx, dy, s, c] of [[946, 62, 9, '#ffe08a'], [972, 96, 6, '#ff9b7e'], [932, 106, 5, '#bfe9ff']]) {
      ctx.save(); ctx.translate(dx, dy); ctx.beginPath();
      ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 1.05, s * 0.2, s * 0.85, s * 1.6, 0, s * 1.6); ctx.bezierCurveTo(-s * 0.85, s * 1.6, -s * 1.05, s * 0.2, 0, -s * 1.5);
      ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
    }
  });
}

// ── 防犯カメラ作動中 plate ──────────────────────────────────────────────────
export function makeSecurityTex() {
  return makeCanvasTexture(512, 288, (ctx, W, H) => {
    plateBg(ctx, W, H, '#fbf6e8', '#efe8d3');
    ctx.strokeStyle = '#c9372f'; ctx.lineWidth = 12; ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.strokeStyle = '#1d2a49'; ctx.lineWidth = 3; ctx.strokeRect(22, 22, W - 44, H - 44);
    // camera icon
    ctx.save(); ctx.translate(42, 84);
    ctx.fillStyle = '#1d2a49'; roundRect(ctx, 0, 14, 84, 54, 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(84, 30); ctx.lineTo(108, 18); ctx.lineTo(108, 66); ctx.lineTo(84, 54); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(40, 41, 19, 0, Math.PI * 2); ctx.fillStyle = '#f5f1e4'; ctx.fill();
    ctx.beginPath(); ctx.arc(40, 41, 12, 0, Math.PI * 2); ctx.fillStyle = '#2a5da8'; ctx.fill();
    ctx.beginPath(); ctx.arc(36, 37, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.fillStyle = '#c9372f'; ctx.beginPath(); ctx.arc(92, 10, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d2a49'; ctx.fillRect(34, 70, 14, 16);
    ctx.restore();
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '700 58px ' + JA; ctx.fillStyle = '#1d2a49';
    ctx.fillText('防犯カメラ', 168, 92);
    ctx.font = '700 76px ' + JA; ctx.fillStyle = '#d13a31';
    spacedText(ctx, '作動中', 168, 178, 8, 'left');
    ctx.font = '600 19px ' + EN; ctx.fillStyle = 'rgba(29,42,73,0.8)';
    spacedText(ctx, 'SECURITY CAMERA IN USE', 170, 242, 3, 'left');
    ctx.restore();
  });
}

// ── 30 km/h speed limit (round) ─────────────────────────────────────────────
export function makeSpeed30Tex() {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.fillStyle = '#f2f0e6'; ctx.fill();
    ctx.beginPath(); ctx.arc(256, 256, 226, 0, Math.PI * 2); ctx.strokeStyle = '#e03a33'; ctx.lineWidth = 46; ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 198, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(160,30,30,0.35)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 206px ' + EN;
    ctx.fillStyle = 'rgba(16,44,96,0.3)'; ctx.fillText('30', 256, 268);
    ctx.fillStyle = '#1b4f9e'; ctx.fillText('30', 256, 260);
    ctx.restore();
    // wet gloss
    ctx.save(); ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.clip();
    glossBand(ctx, 512, 512, 0.2);
    ctx.restore();
  });
}

// ── 通学路 yellow diamond with school children ──────────────────────────────
export function makeSchoolRouteTex() {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.lineJoin = 'round';
    const dia = (inset, fill, lw) => {
      const c = 256, r = 244 - inset;
      ctx.beginPath(); ctx.moveTo(c, c - r); ctx.lineTo(c + r, c); ctx.lineTo(c, c + r); ctx.lineTo(c - r, c); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      if (lw) { ctx.strokeStyle = fill; ctx.lineWidth = lw; ctx.stroke(); }
    };
    dia(2, '#17161c', 26);
    dia(26, '#ffd23e', 6);
    const yg = ctx.createLinearGradient(0, 40, 0, 470); yg.addColorStop(0, 'rgba(255,255,255,0.22)'); yg.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.save(); ctx.beginPath(); ctx.moveTo(256, 40); ctx.lineTo(472, 256); ctx.lineTo(256, 472); ctx.lineTo(40, 256); ctx.closePath(); ctx.clip();
    ctx.fillStyle = yg; ctx.fillRect(0, 0, 512, 512); ctx.restore();
    // 通学路
    ctx.save(); ctx.textBaseline = 'middle'; ctx.font = '700 84px ' + JA; ctx.fillStyle = '#18171d';
    spacedText(ctx, '通学路', 256, 214, 8, 'center');
    ctx.restore();
    // two school children walking hand in hand
    const ink = '#18171d';
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // big kid
    ctx.beginPath(); ctx.arc(216, 290, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(194, 284); ctx.quadraticCurveTo(196, 266, 216, 266); ctx.quadraticCurveTo(236, 266, 238, 284); ctx.lineTo(240, 288); ctx.lineTo(192, 288); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(206, 308); ctx.lineTo(228, 308); ctx.lineTo(234, 356); ctx.lineTo(200, 356); ctx.closePath(); ctx.fill();
    ctx.fillRect(232, 314, 13, 34); // backpack
    ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(212, 356); ctx.lineTo(204, 398); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(224, 356); ctx.lineTo(234, 398); ctx.stroke();
    ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(230, 320); ctx.lineTo(256, 344); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(204, 320); ctx.lineTo(190, 350); ctx.stroke();
    // small kid
    ctx.beginPath(); ctx.arc(296, 306, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(278, 300); ctx.quadraticCurveTo(280, 286, 296, 286); ctx.quadraticCurveTo(312, 286, 314, 300); ctx.lineTo(316, 304); ctx.lineTo(276, 304); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(286, 322); ctx.lineTo(306, 322); ctx.lineTo(310, 360); ctx.lineTo(282, 360); ctx.closePath(); ctx.fill();
    ctx.fillRect(306, 326, 11, 28);
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(290, 360); ctx.lineTo(286, 398); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(300, 360); ctx.lineTo(310, 398); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(284, 334); ctx.lineTo(256, 344); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(308, 334); ctx.lineTo(320, 360); ctx.stroke();
    // little bounce marks on the ground
    ctx.lineWidth = 6; ctx.strokeStyle = '#18171d';
    for (const x of [176, 334]) { ctx.beginPath(); ctx.moveTo(x - 8, 406); ctx.lineTo(x, 400); ctx.lineTo(x + 8, 406); ctx.stroke(); }
  });
}

// ── 駐車禁止 (blue disc, one red slash) ─────────────────────────────────────
export function makeNoParkingTex() {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    const bg = ctx.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#2564bc'); bg.addColorStop(1, '#17458f');
    ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(256, 256, 228, 0, Math.PI * 2); ctx.clip();
    // one red diagonal from upper-left to lower-right
    ctx.strokeStyle = '#e23a33'; ctx.lineWidth = 52; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(84, 84); ctx.lineTo(428, 428); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(256, 256, 229, 0, Math.PI * 2); ctx.strokeStyle = '#e23a33'; ctx.lineWidth = 42; ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 249, 0, Math.PI * 2); ctx.strokeStyle = '#f5f2e8'; ctx.lineWidth = 6; ctx.stroke();
    // 駐車 / 禁止
    ctx.save(); ctx.textBaseline = 'middle'; ctx.font = '700 126px ' + JA;
    ctx.fillStyle = 'rgba(8,22,58,0.6)';
    spacedText(ctx, '駐車', 256, 208, 8, 'center');
    spacedText(ctx, '禁止', 256, 340, 8, 'center');
    ctx.fillStyle = '#fffdf6';
    spacedText(ctx, '駐車', 256, 202, 8, 'center');
    spacedText(ctx, '禁止', 256, 334, 8, 'center');
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.clip(); glossBand(ctx, 512, 512, 0.2); ctx.restore();
  });
}

// ── Small utility-pole number plate ─────────────────────────────────────────
export function makePoleNumberTex(num) {
  return makeCanvasTexture(384, 192, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f5f1e2', '#e6e0cb');
    ctx.strokeStyle = '#233d74'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = '#233d74'; ctx.fillRect(14, 14, W - 28, 40);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.font = '700 24px ' + JA; ctx.fillStyle = '#f5f1e2';
    spacedText(ctx, '配 電 柱', W / 2, 36, 8, 'center');
    ctx.font = '700 78px ' + JA; ctx.fillStyle = '#1c2740';
    spacedText(ctx, '雨宿 ' + num, W / 2, 112, 2, 'center');
    ctx.font = '600 22px ' + EN; ctx.fillStyle = 'rgba(28,39,64,0.75)';
    spacedText(ctx, 'AMAYADORI ' + num, W / 2, 164, 3, 'center');
    ctx.restore();
  });
}

// ── Yellow 高圧注意 tag ──────────────────────────────────────────────────────
export function makeHighVoltageTex() {
  return makeCanvasTexture(256, 384, (ctx, W, H) => {
    ctx.fillStyle = '#f6cc30'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#16161c'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.fillStyle = '#16161c';
    // lightning bolt
    ctx.beginPath(); ctx.moveTo(140, 36); ctx.lineTo(84, 128); ctx.lineTo(124, 128); ctx.lineTo(106, 196); ctx.lineTo(176, 104); ctx.lineTo(134, 104); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.textBaseline = 'middle'; ctx.font = '700 62px ' + JA;
    verticalText(ctx, '高圧注意', W / 2, 268, 58, 6, 'center');
    ctx.restore();
  });
}

// ── Blue address plate for a wall pier ──────────────────────────────────────
export function makeAddressTex() {
  return makeCanvasTexture(512, 192, (ctx, W, H) => {
    plateBg(ctx, W, H, '#2561b2', '#18458a');
    glossBand(ctx, W, H, 0.14);
    ctx.strokeStyle = '#f6f3e8'; ctx.lineWidth = 10; ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '700 58px ' + JA; ctx.fillStyle = '#fffdf6';
    spacedText(ctx, 'あまやどり町', 44, 68, 4, 'left');
    ctx.font = '700 70px ' + JA;
    spacedText(ctx, '二丁目 5', 44, 132, 4, 'left');
    ctx.font = '600 19px ' + EN; ctx.fillStyle = 'rgba(255,253,246,0.82)';
    spacedText(ctx, 'AMAYADORI-CHO 2-5', 46, 170, 3, 'left');
    ctx.restore();
    // small crest
    ctx.beginPath(); ctx.arc(442, 96, 36, 0, Math.PI * 2); ctx.fillStyle = '#f6f3e8'; ctx.fill();
    ctx.fillStyle = '#1d55a2'; ctx.font = '700 44px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('雨', 442, 99);
  });
}

// ── Cream metal gate notice (関係者以外立入禁止) ──────────────────────────────
export function makeGateSignTex() {
  return makeCanvasTexture(512, 288, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f2eddc', '#e2dcc8');
    ctx.strokeStyle = '#2a3148'; ctx.lineWidth = 10; ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.fillStyle = '#b5342e'; ctx.fillRect(22, 24, W - 44, 74);
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '700 48px ' + JA; ctx.fillStyle = '#fff8ea';
    spacedText(ctx, '関係者以外立入禁止', W / 2, 63, 3, 'center');
    ctx.font = '700 44px ' + JA; ctx.fillStyle = '#242b40';
    spacedText(ctx, 'あまやどり町内会 第二倉庫', W / 2, 152, 3, 'center');
    ctx.font = '600 20px ' + EN; ctx.fillStyle = 'rgba(36,43,64,0.72)';
    spacedText(ctx, 'KEEP OUT  ·  AMAYADORI-CHO JICHIKAI', W / 2, 208, 2.5, 'center');
    ctx.font = '600 19px ' + JA; ctx.fillStyle = 'rgba(36,43,64,0.7)';
    ctx.fillText('防犯カメラ作動中 ／ 夜間は施錠しています', W / 2, 250);
    ctx.restore();
    for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]]) {
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#7d8494'; ctx.fill();
      ctx.strokeStyle = 'rgba(20,24,34,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y - 3); ctx.lineTo(x + 4, y + 3); ctx.stroke();
    }
  });
}

// ── Streetlamp plate (防犯灯) ────────────────────────────────────────────────
export function makeStreetlampPlateTex() {
  return makeCanvasTexture(384, 160, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f5f1e2', '#e7e1cc');
    ctx.strokeStyle = '#1d4e7a'; ctx.lineWidth = 9; ctx.strokeRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = '#1d4e7a'; ctx.fillRect(14, 14, W - 28, 40);
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '700 25px ' + JA; ctx.fillStyle = '#f5f1e2';
    spacedText(ctx, 'あまやどり町内会', W / 2, 36, 4, 'center');
    ctx.font = '700 56px ' + JA; ctx.fillStyle = '#1c2740';
    spacedText(ctx, '防犯灯 12', W / 2, 92, 3, 'center');
    ctx.font = '600 19px ' + EN; ctx.fillStyle = 'rgba(28,39,64,0.72)';
    spacedText(ctx, 'AMAYADORI-CHO  ·  No.12', W / 2, 136, 2.5, 'center');
    ctx.restore();
  });
}

// ── Intersection name plate for the signal arm ──────────────────────────────
export function makeSignalNameTex() {
  return makeCanvasTexture(768, 192, (ctx, W, H) => {
    plateBg(ctx, W, H, '#2461b4', '#17458c');
    glossBand(ctx, W, H, 0.14);
    ctx.strokeStyle = '#f6f3e8'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.font = '700 76px ' + JA; ctx.fillStyle = '#fffdf6';
    spacedText(ctx, 'あまやどり町二丁目', W / 2, 82, 6, 'center');
    ctx.font = '600 25px ' + EN; ctx.fillStyle = 'rgba(255,253,246,0.88)';
    spacedText(ctx, 'AMAYADORI-CHO 2-CHOME', W / 2, 148, 5, 'center');
    ctx.restore();
  });
}

// ── Postbox wrap texture (1024² around the 0.92 m tall body; front at x=512) ─
export function makePostboxTex() {
  return makeCanvasTexture(1024, 1024, (ctx, W, H) => {
    // base red with cylindrical shading
    const bg = ctx.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, '#9e2c2a'); bg.addColorStop(0.14, '#c53a34'); bg.addColorStop(0.32, '#e24a40');
    bg.addColorStop(0.5, '#ee5749'); bg.addColorStop(0.68, '#e24a40'); bg.addColorStop(0.86, '#c53a34'); bg.addColorStop(1, '#9e2c2a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // vertical panel seams / wet sheen
    const sh = ctx.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0.40, 'rgba(255,255,255,0)'); sh.addColorStop(0.46, 'rgba(255,255,255,0.20)'); sh.addColorStop(0.52, 'rgba(255,255,255,0)');
    sh.addColorStop(0.62, 'rgba(255,255,255,0)'); sh.addColorStop(0.66, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.72, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
    const bottomFade = ctx.createLinearGradient(0, H * 0.78, 0, H);
    bottomFade.addColorStop(0, 'rgba(30,8,10,0)'); bottomFade.addColorStop(1, 'rgba(30,8,10,0.45)');
    ctx.fillStyle = bottomFade; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    ctx.fillStyle = 'rgba(40,8,10,0.5)'; ctx.fillRect(0, H - 26, W, 26);
    // access door seam (viewer right side)
    ctx.strokeStyle = 'rgba(70,12,14,0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(704, 116); ctx.lineTo(704, 968); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(704, 116); ctx.quadraticCurveTo(744, 120, 744, 168); ctx.stroke();
    ctx.fillStyle = 'rgba(60,10,12,0.8)'; ctx.beginPath(); ctx.arc(682, 560, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f1d28a'; ctx.beginPath(); ctx.arc(680, 558, 5, 0, Math.PI * 2); ctx.fill();
    // hinges
    for (const y of [220, 840]) { ctx.fillStyle = 'rgba(60,10,12,0.75)'; roundRect(ctx, 744, y - 26, 18, 52, 6); ctx.fill(); }
    // ── front copy ──
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // big 〒
    ctx.font = '700 178px ' + JA;
    ctx.fillStyle = 'rgba(80,14,16,0.5)'; ctx.fillText('〒', 514, 270);
    ctx.fillStyle = '#fff8ec'; ctx.fillText('〒', 512, 264);
    // 郵便
    ctx.font = '700 92px ' + JA;
    ctx.fillStyle = 'rgba(80,14,16,0.45)'; ctx.fillText('郵便', 513, 408);
    ctx.fillStyle = '#fff8ec'; ctx.fillText('郵便', 512, 402);
    ctx.font = '600 30px ' + EN; ctx.fillStyle = 'rgba(255,248,236,0.86)';
    spacedText(ctx, 'POST', 512, 464, 12, 'center');
    ctx.restore();
    // collection times plate
    ctx.save(); ctx.translate(512, 676); ctx.rotate(-0.012);
    ctx.fillStyle = 'rgba(60,10,12,0.45)'; roundRect(ctx, -150 + 6, -86 + 7, 300, 172, 14); ctx.fill();
    ctx.fillStyle = '#f4f0e2'; roundRect(ctx, -150, -86, 300, 172, 14); ctx.fill();
    ctx.strokeStyle = '#1c4f92'; ctx.lineWidth = 5; roundRect(ctx, -142, -78, 284, 156, 10); ctx.stroke();
    ctx.fillStyle = '#1c4f92'; roundRect(ctx, -136, -72, 272, 42, 8); ctx.fill();
    ctx.fillStyle = '#fffdf6'; ctx.font = '700 28px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    spacedText(ctx, '取 集 時 刻', 0, -50, 4, 'center');
    ctx.fillStyle = '#20263a'; ctx.font = '700 27px ' + JA; ctx.textAlign = 'left';
    ctx.fillText('平 日', -118, -8); ctx.fillText('土日祝', -118, 30);
    ctx.fillStyle = '#b5342e'; ctx.font = '700 30px ' + EN; ctx.textAlign = 'right';
    ctx.fillText('10:00  15:00', 122, -6); ctx.fillText('11:00', 122, 32);
    ctx.fillStyle = 'rgba(32,38,58,0.7)'; ctx.font = '600 19px ' + JA; ctx.textAlign = 'center';
    ctx.fillText('雨宿り町郵便局', 0, 68);
    ctx.restore();
    // bottom small copy
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 34px ' + JA; ctx.fillStyle = 'rgba(255,248,236,0.9)';
    spacedText(ctx, '雨宿り町郵便局', 512, 812, 5, 'center');
    ctx.font = '600 22px ' + EN; ctx.fillStyle = 'rgba(255,248,236,0.62)';
    spacedText(ctx, 'AMAYADORI POST OFFICE  ·  SINCE 1964', 512, 858, 3, 'center');
    ctx.restore();
    // ── seasonal poster, wrapped on the front-left shoulder so it reads from hero/corner ──
    ctx.save(); ctx.translate(312, 484); ctx.rotate(-0.045); ctx.scale(0.9, 0.9);
    ctx.fillStyle = 'rgba(40,8,10,0.4)'; roundRect(ctx, -96 + 5, -156 + 6, 192, 312, 6); ctx.fill();
    ctx.fillStyle = '#fbf6e4'; roundRect(ctx, -96, -156, 192, 312, 6); ctx.fill();
    ctx.fillStyle = '#1f8a85'; ctx.fillRect(-96, -156, 192, 58);
    ctx.fillStyle = '#fff8e8'; ctx.font = '700 30px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('雨の日も、', 0, -136); ctx.fillText('手紙は届く。', 0, -104);
    // umbrella + envelope
    ctx.strokeStyle = '#1f8a85'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, 6); ctx.quadraticCurveTo(0, 18, 12, 14); ctx.stroke();
    ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.moveTo(-44, -44); ctx.quadraticCurveTo(-44, -78, 0, -82); ctx.quadraticCurveTo(44, -78, 44, -44);
    ctx.quadraticCurveTo(24, -52, 0, -44); ctx.quadraticCurveTo(-24, -52, -44, -44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e8'; roundRect(ctx, -34, 22, 68, 46, 5); ctx.fill();
    ctx.strokeStyle = '#1f8a85'; ctx.lineWidth = 4; roundRect(ctx, -34, 22, 68, 46, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-34, 26); ctx.lineTo(0, 48); ctx.lineTo(34, 26); ctx.stroke();
    ctx.fillStyle = '#1f8a85'; ctx.font = '700 21px ' + JA; ctx.fillText('あまやどり町郵便局', 0, 102);
    ctx.fillStyle = 'rgba(32,38,58,0.7)'; ctx.font = '600 15px ' + EN; spacedText(ctx, 'RAINY DAY LETTERS', 0, 128, 1.5, 'center');
    // tape
    ctx.fillStyle = 'rgba(255,224,150,0.7)'; ctx.save(); ctx.rotate(0.6); ctx.fillRect(-86, -164, 38, 16); ctx.restore();
    ctx.save(); ctx.rotate(-0.6); ctx.fillRect(48, -164, 38, 16); ctx.restore();
    ctx.restore();
    // round safety sticker, viewer's right
    ctx.save(); ctx.translate(806, 290);
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fillStyle = '#fbf6e4'; ctx.fill();
    ctx.strokeStyle = '#f0b93a'; ctx.lineWidth = 12; ctx.stroke();
    ctx.fillStyle = '#243a68'; ctx.font = '700 25px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('安全運転', 0, -14); ctx.fillStyle = '#d13a31'; ctx.font = '700 26px ' + JA; ctx.fillText('あまやどり', 0, 20);
    ctx.fillStyle = '#243a68'; ctx.font = '600 13px ' + EN; ctx.fillText('SAFE DRIVING', 0, 44);
    ctx.restore();
    // rain droplets / wet specks
    const r = rng(42);
    for (let i = 0; i < 46; i++) {
      const x = 20 + r() * (W - 40), y = 40 + r() * (H - 120), s = 1.5 + r() * 3.2;
      ctx.fillStyle = 'rgba(255,220,210,' + (0.18 + r() * 0.3) + ')';
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.7, s * 1.5, 0, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// ── AC outdoor unit fan grille (alpha disc) ─────────────────────────────────
export function makeFanGrilleTex() {
  return makeCanvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.save(); ctx.beginPath(); ctx.arc(256, 256, 240, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#141923'; ctx.fillRect(0, 0, 512, 512);
    // fan blades
    ctx.save(); ctx.translate(256, 256);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2 + 0.35);
      ctx.beginPath(); ctx.moveTo(18, -12); ctx.bezierCurveTo(80, -100, 172, -104, 200, -52); ctx.bezierCurveTo(160, -18, 80, 8, 22, 18); ctx.closePath();
      const bg = ctx.createLinearGradient(0, -90, 180, 0); bg.addColorStop(0, '#3b465c'); bg.addColorStop(1, '#222a3a');
      ctx.fillStyle = bg; ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#4b566d'; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#232b3b'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // protective rings
    for (const [rr, lw, col] of [[208, 12, '#d8dde2'], [162, 8, '#c3cad2'], [118, 7, '#b8c0c9'], [76, 6, '#aab3bd']]) {
      ctx.beginPath(); ctx.arc(256, 256, rr, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(10,14,22,0.7)'; ctx.lineWidth = lw + 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(256, 256, rr, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
    }
    // spokes
    ctx.save(); ctx.translate(256, 256);
    for (let i = 0; i < 12; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 6 + 0.13);
      ctx.fillStyle = 'rgba(10,14,22,0.65)'; ctx.fillRect(40, -7, 204, 14);
      ctx.fillStyle = '#c9d0d8'; ctx.fillRect(42, -4, 200, 8);
      ctx.restore();
    }
    ctx.restore();
    // rim
    ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.strokeStyle = '#3c4658'; ctx.lineWidth = 22; ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 236, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6; ctx.stroke();
    // vignette
    const vg = ctx.createRadialGradient(256, 236, 60, 256, 256, 250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 512, 512);
    ctx.restore();
  });
}

// ── AC brand / model badge ───────────────────────────────────────────────────
export function makeAcBadgeTex() {
  return makeCanvasTexture(512, 160, (ctx, W, H) => {
    ctx.fillStyle = '#e9e5d8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1f8a85'; roundRect(ctx, 14, 22, 108, 116, 20); ctx.fill();
    // raindrop mark
    ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.moveTo(68, 38); ctx.bezierCurveTo(92, 66, 96, 92, 68, 100); ctx.bezierCurveTo(40, 92, 44, 66, 68, 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.arc(68, 80, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2740'; ctx.font = '800 58px ' + EN; ctx.textBaseline = 'middle'; ctx.fillText('SHIZUKU', 146, 66);
    ctx.fillStyle = '#1f8a85'; ctx.font = '700 30px ' + JA; ctx.fillText('しずく空調', 150, 116);
    ctx.fillStyle = 'rgba(28,39,64,0.72)'; ctx.font = '600 25px ' + EN; ctx.textAlign = 'right'; ctx.fillText('CS-228F', W - 22, 118);
  });
}

// ── Gas meter front ─────────────────────────────────────────────────────────
export function makeGasMeterTex() {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    plateBg(ctx, W, H, '#e3dfd0', '#cfc9b6');
    ctx.strokeStyle = '#3a4050'; ctx.lineWidth = 8; ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.fillStyle = '#1d4e7a'; ctx.fillRect(12, 12, W - 24, 48);
    ctx.fillStyle = '#fff8e8'; ctx.font = '700 27px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    spacedText(ctx, '都市ガス', W / 2, 37, 4, 'center');
    ctx.fillStyle = '#12161f'; roundRect(ctx, 30, 78, 196, 78, 8); ctx.fill();
    ctx.fillStyle = '#d9f3e6'; ctx.font = '700 54px ' + EN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('0032.4', 118, 118);
    ctx.fillStyle = '#ffcf5a'; ctx.font = '700 22px ' + EN; ctx.fillText('m³', 202, 130);
    ctx.fillStyle = '#2b3142'; ctx.font = '700 20px ' + JA; ctx.fillText('あまやどりガス', 116, 184);
    ctx.fillStyle = '#e5b52e'; ctx.beginPath(); ctx.moveTo(210, 176); ctx.lineTo(232, 212); ctx.lineTo(188, 212); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c1c22'; ctx.font = '700 22px ' + EN; ctx.fillText('!', 210, 200);
    ctx.fillStyle = 'rgba(40,44,58,0.75)'; ctx.font = '600 15px ' + EN; ctx.fillText('GAS METER', 116, 232);
  });
}

// ── Electric meter front ────────────────────────────────────────────────────
export function makeElecMeterTex() {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    plateBg(ctx, W, H, '#d8d9d2', '#c2c4bd');
    ctx.strokeStyle = '#343a48'; ctx.lineWidth = 8; ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.fillStyle = '#1b202b'; ctx.beginPath(); ctx.arc(128, 96, 70, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8f98a4'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(128, 96, 64, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#cfd6dc'; ctx.lineWidth = 3;
    for (let i = 0; i < 11; i++) { const a = Math.PI * 0.8 + i * Math.PI * 0.14; ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 48, 96 + Math.sin(a) * 48); ctx.lineTo(128 + Math.cos(a) * 58, 96 + Math.sin(a) * 58); ctx.stroke(); }
    ctx.strokeStyle = '#ff6a55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(128, 96); ctx.lineTo(162, 66); ctx.stroke();
    ctx.fillStyle = '#ff6a55'; ctx.beginPath(); ctx.arc(128, 96, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e8'; ctx.font = '700 22px ' + EN; ctx.textAlign = 'center'; ctx.fillText('kWh', 128, 134);
    ctx.fillStyle = '#1c2740'; ctx.font = '700 26px ' + JA; ctx.fillText('電力量計', 128, 184);
    ctx.fillStyle = 'rgba(28,39,64,0.72)'; ctx.font = '600 17px ' + JA; ctx.fillText('あまやどり電力', 128, 214);
    ctx.fillStyle = '#59d38a'; ctx.beginPath(); ctx.arc(218, 218, 7, 0, Math.PI * 2); ctx.fill();
  });
}

// ── Concrete block wall, tile = 1.6 m × 1.6 m (4 × 8 blocks) ─────────────────
export function makeWallBlockTex() {
  return makeCanvasTexture(1024, 1024, (ctx, W, H) => {
    const r = rng(7);
    ctx.fillStyle = '#4a5060'; ctx.fillRect(0, 0, W, H);
    const cols = 4, rows = 8, bw = W / cols, bh = H / rows;
    for (let row = 0; row < rows; row++) {
      const off = (row % 2) ? bw / 2 : 0;
      for (let c = -1; c < cols; c++) {
        const x = c * bw + off + 4, y = row * bh + 4, w = bw - 8, h = bh - 8;
        const t = 0.84 + r() * 0.24;
        ctx.fillStyle = 'rgb(' + Math.round(128 * t) + ',' + Math.round(135 * t) + ',' + Math.round(148 * t) + ')';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x, y, w, 5); ctx.fillRect(x, y, 6, h);
        ctx.fillStyle = 'rgba(8,12,22,0.24)'; ctx.fillRect(x, y + h - 8, w, 8); ctx.fillRect(x + w - 8, y, 8, h);
        for (let k = 0; k < 26; k++) {
          const px = x + r() * w, py = y + r() * h;
          ctx.fillStyle = r() < 0.5 ? 'rgba(18,22,32,0.18)' : 'rgba(255,255,255,0.09)';
          ctx.fillRect(px, py, 1 + r() * 2.4, 1 + r() * 2.4);
        }
      }
    }
    // rain streaks
    for (let i = 0; i < 30; i++) {
      const x = 24 + r() * (W - 48), y0 = r() * H * 0.45, len = H * 0.16 + r() * H * 0.42, ww = 2 + r() * 9;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + len);
      g.addColorStop(0, 'rgba(14,20,28,0)'); g.addColorStop(0.35, 'rgba(14,20,28,0.22)'); g.addColorStop(1, 'rgba(14,20,28,0)');
      ctx.fillStyle = g; ctx.fillRect(x, y0, ww, len);
    }
    // damp / moss blooms, heavier toward the base
    for (let i = 0; i < 22; i++) {
      const x = r() * W, y = H * 0.45 + r() * H * 0.55, rr = 34 + r() * 80;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, 'rgba(52,86,62,0.26)'); g.addColorStop(0.6, 'rgba(52,86,62,0.12)'); g.addColorStop(1, 'rgba(52,86,62,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // cool night grade
    ctx.fillStyle = 'rgba(22,32,58,0.18)'; ctx.fillRect(0, 0, W, H);
    // faint wet highlight streaks
    for (let i = 0; i < 16; i++) {
      const x = r() * W, y = r() * H * 0.5;
      ctx.fillStyle = 'rgba(170,196,235,0.07)'; ctx.fillRect(x, y, 2 + r() * 3, 40 + r() * 130);
    }
  }, { repeat: [1, 1], anisotropy: 8 });
}

// ── Tapered concrete pole wrap (256 × 1024, top of canvas = pole top) ────────
export function makePoleConcreteTex() {
  return makeCanvasTexture(256, 1024, (ctx, W, H) => {
    const r = rng(23);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#9aa0ae'); bg.addColorStop(0.55, '#8b92a2'); bg.addColorStop(0.86, '#7b8394'); bg.addColorStop(1, '#5f6878');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // form seams every ~1.1 m
    for (let i = 1; i < 8; i++) {
      const y = (i / 8) * H;
      ctx.fillStyle = 'rgba(20,26,40,0.34)'; ctx.fillRect(0, y - 2, W, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y + 1, W, 2);
    }
    // aggregate speckle
    for (let i = 0; i < 1100; i++) {
      const x = r() * W, y = r() * H, s = 1 + r() * 2.4;
      ctx.fillStyle = r() < 0.55 ? 'rgba(26,32,46,0.22)' : 'rgba(235,240,250,0.16)';
      ctx.fillRect(x, y, s, s);
    }
    // rain / grime streaks
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y0 = r() * H * 0.7, len = 60 + r() * 300, ww = 2 + r() * 8;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + len);
      g.addColorStop(0, 'rgba(20,26,38,0)'); g.addColorStop(0.4, 'rgba(20,26,38,0.3)'); g.addColorStop(1, 'rgba(20,26,38,0)');
      ctx.fillStyle = g; ctx.fillRect(x, y0, ww, len);
    }
    // damp base + moss
    const bg2 = ctx.createLinearGradient(0, H * 0.8, 0, H);
    bg2.addColorStop(0, 'rgba(30,40,44,0)'); bg2.addColorStop(1, 'rgba(30,44,42,0.62)');
    ctx.fillStyle = bg2; ctx.fillRect(0, H * 0.8, W, H * 0.2);
    for (let i = 0; i < 12; i++) {
      const x = r() * W, y = H * 0.82 + r() * H * 0.18, rr = 14 + r() * 34;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(58,92,62,0.45)'); g.addColorStop(1, 'rgba(58,92,62,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // wet highlight |
    const hl = ctx.createLinearGradient(0, 0, W, 0);
    hl.addColorStop(0.16, 'rgba(220,235,255,0)'); hl.addColorStop(0.24, 'rgba(220,235,255,0.16)'); hl.addColorStop(0.34, 'rgba(220,235,255,0)');
    ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
  }, { anisotropy: 8 });
}

// ── Ivy leaf card (white/tinted by instance colour) ─────────────────────────
export function makeIvyLeafTex() {
  return makeCanvasTexture(128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    const leaf = () => {
      ctx.beginPath();
      ctx.moveTo(64, 122);
      ctx.bezierCurveTo(56, 102, 24, 100, 16, 72);
      ctx.bezierCurveTo(10, 48, 26, 34, 44, 38);
      ctx.bezierCurveTo(46, 22, 58, 12, 66, 10);
      ctx.bezierCurveTo(76, 16, 82, 28, 84, 38);
      ctx.bezierCurveTo(102, 34, 118, 48, 112, 72);
      ctx.bezierCurveTo(104, 100, 72, 102, 64, 122);
      ctx.closePath();
    };
    leaf();
    const g = ctx.createLinearGradient(16, 14, 112, 116);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#d9e0dc'); g.addColorStop(1, '#9da8a4');
    ctx.fillStyle = g; ctx.fill();
    // shade the right half
    ctx.save(); leaf(); ctx.clip();
    ctx.fillStyle = 'rgba(20,36,32,0.24)'; ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(128, 0); ctx.lineTo(128, 128); ctx.lineTo(64, 128); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(24, 40); ctx.lineTo(58, 14); ctx.lineTo(66, 40); ctx.lineTo(36, 66); ctx.closePath(); ctx.fill();
    ctx.restore();
    // veins
    ctx.strokeStyle = 'rgba(30,46,40,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(64, 116); ctx.lineTo(64, 24); ctx.stroke();
    for (const [x, y] of [[32, 62], [98, 60], [46, 46], [84, 44]]) { ctx.beginPath(); ctx.moveTo(64, 92); ctx.quadraticCurveTo(60, 74, x, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, 108); ctx.lineTo(60, 34); ctx.stroke();
  });
}

// ── Pedestrian signal pictograms ────────────────────────────────────────────
export function makePedTex(kind) {
  return makeCanvasTexture(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#0b0e14'; ctx.fillRect(0, 0, W, H);
    const col = kind === 'red' ? '#ff6252' : '#59f0b0';
    // glow wash
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 118);
    g.addColorStop(0, kind === 'red' ? 'rgba(255,70,56,0.42)' : 'rgba(60,240,160,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'red') {
      ctx.beginPath(); ctx.arc(128, 60, 19, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(108, 88); ctx.quadraticCurveTo(128, 78, 148, 88); ctx.lineTo(152, 142); ctx.lineTo(104, 142); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(108, 96); ctx.lineTo(94, 148); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(148, 96); ctx.lineTo(162, 148); ctx.stroke();
      ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(116, 142); ctx.lineTo(116, 200); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(140, 142); ctx.lineTo(140, 200); ctx.stroke();
      ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(116, 202); ctx.lineTo(98, 202); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(140, 202); ctx.lineTo(158, 202); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(140, 54, 18, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 25; ctx.beginPath(); ctx.moveTo(134, 82); ctx.lineTo(122, 128); ctx.stroke();
      ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(130, 92); ctx.lineTo(166, 112); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(128, 94); ctx.lineTo(94, 118); ctx.stroke();
      ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(122, 132); ctx.lineTo(154, 164); ctx.lineTo(160, 196); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(120, 134); ctx.lineTo(94, 168); ctx.lineTo(84, 198); ctx.stroke();
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(160, 196); ctx.lineTo(174, 198); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(84, 198); ctx.lineTo(70, 196); ctx.stroke();
    }
  });
}

// ── Signal lens (tinted by material colour) ─────────────────────────────────
export function makeSignalLensTex() {
  return makeCanvasTexture(256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.save(); ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(118, 112, 6, 128, 128, 124);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#f2f4f4'); g.addColorStop(0.62, '#b9bfc2'); g.addColorStop(0.84, '#737b80'); g.addColorStop(1, '#2a3036');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    for (const rr of [48, 74, 98, 114]) { ctx.beginPath(); ctx.arc(128, 128, rr, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(30,36,40,0.28)'; ctx.lineWidth = 4; ctx.stroke(); }
    // LED-ish concentric dots
    for (let ring = 0; ring < 3; ring++) {
      const rr = 34 + ring * 28, n = 6 + ring * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.3;
        ctx.beginPath(); ctx.arc(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
      }
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(128, 128, 123, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(10,12,16,0.9)'; ctx.lineWidth = 8; ctx.stroke();
  });
}

// ── Yellow/black hazard wrap for the lower pole ─────────────────────────────
export function makeHazardTex() {
  return makeCanvasTexture(256, 128, (ctx, W, H) => {
    ctx.fillStyle = '#f2c22f'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1b1b22';
    for (let i = -2; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64 + 34, 0); ctx.lineTo(i * 64 + 34 + 64, H); ctx.lineTo(i * 64 + 64, H); ctx.closePath(); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0.28)'); g.addColorStop(0.3, 'rgba(255,255,255,0.16)'); g.addColorStop(0.6, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20,20,26,0.55)'; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8);
  }, { repeat: [1, 1] });
}

// ── Small yellow push-button plate for the signal pole ──────────────────────
export function makePushTex() {
  return makeCanvasTexture(384, 128, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f4c93a', '#e6b72c');
    ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = '#1c1c22'; ctx.font = '700 52px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    spacedText(ctx, '押ボタン式', W / 2, 52, 4, 'center');
    ctx.font = '600 20px ' + EN; ctx.fillStyle = 'rgba(28,28,34,0.8)';
    spacedText(ctx, 'PUSH BUTTON', W / 2, 100, 4, 'center');
  });
}

// ── Small 歩行者優先 plate for the guardrail ─────────────────────────────────
export function makePedPriorityTex() {
  return makeCanvasTexture(512, 160, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f7f4e8', '#e9e3cf');
    ctx.strokeStyle = '#1e7d6d'; ctx.lineWidth = 12; ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.fillStyle = '#1e7d6d'; roundRect(ctx, 24, 30, 90, 100, 14); ctx.fill();
    // walking figure pictogram
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath(); ctx.arc(72, 54, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff8ea'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(70, 70); ctx.lineTo(66, 92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(66, 92); ctx.lineTo(84, 106); ctx.lineTo(88, 118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(66, 92); ctx.lineTo(52, 110); ctx.lineTo(48, 120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(70, 74); ctx.lineTo(86, 84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(68, 74); ctx.lineTo(54, 84); ctx.stroke();
    ctx.fillStyle = '#1e7d6d'; ctx.textBaseline = 'middle';
    ctx.font = '700 58px ' + JA; ctx.fillText('歩行者優先', 132, 74);
    ctx.font = '600 20px ' + EN; ctx.fillStyle = 'rgba(30,60,58,0.78)';
    spacedText(ctx, 'PEDESTRIANS FIRST', 134, 124, 3, 'left');
  });
}

// ── Tiny white slot label for the postbox ───────────────────────────────────
export function makeSlotLabelTex() {
  return makeCanvasTexture(384, 96, (ctx, W, H) => {
    ctx.fillStyle = '#f5f1e4'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#b5342e'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = '#8f2825'; ctx.font = '700 40px ' + JA; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    spacedText(ctx, '手紙・はがき', W / 2, 36, 4, 'center');
    ctx.fillStyle = 'rgba(143,40,37,0.8)'; ctx.font = '600 17px ' + EN;
    spacedText(ctx, 'LETTERS & POSTCARDS', W / 2, 74, 2.5, 'center');
  });
}

// ── Damp drip-stain decal for walls (alpha) ──────────────────────────────────
export function makeDripTex() {
  return makeCanvasTexture(256, 512, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const r = rng(88);
    for (let i = 0; i < 22; i++) {
      const x = 30 + r() * (W - 60), y0 = r() * H * 0.18, len = H * 0.35 + r() * H * 0.55, ww = 3 + r() * 14;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + len);
      g.addColorStop(0, 'rgba(24,36,34,0.38)'); g.addColorStop(0.45, 'rgba(30,44,38,0.24)'); g.addColorStop(1, 'rgba(30,44,38,0)');
      ctx.fillStyle = g; ctx.fillRect(x, y0, ww, len);
    }
    // mossy bloom at the bottom
    for (let i = 0; i < 12; i++) {
      const x = 20 + r() * (W - 40), y = H * 0.72 + r() * H * 0.28, rr = 20 + r() * 46;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(48,80,54,0.34)'); g.addColorStop(1, 'rgba(48,80,54,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // horizontal damp band at the top (under a sill/pipe)
    const tg = ctx.createLinearGradient(0, 0, 0, 40); tg.addColorStop(0, 'rgba(20,30,30,0.34)'); tg.addColorStop(1, 'rgba(20,30,30,0)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 40);
  });
}

// ── Tiny utility labels (water meter / danger tag) ──────────────────────────
export function makeTinyPlateTex(text, sub, scheme = 'blue') {
  return makeCanvasTexture(256, 128, (ctx, W, H) => {
    if (scheme === 'yellow') {
      plateBg(ctx, W, H, '#f4cc36', '#e4b82a');
      ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#1a1a20'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 46px ' + JA; spacedText(ctx, text, W / 2, 50, 3, 'center');
      ctx.font = '600 20px ' + EN; spacedText(ctx, sub, W / 2, 96, 3, 'center');
    } else {
      plateBg(ctx, W, H, '#f4f0e1', '#e5dfca');
      ctx.strokeStyle = '#1d4e7a'; ctx.lineWidth = 9; ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#1d4e7a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 46px ' + JA; spacedText(ctx, text, W / 2, 48, 6, 'center');
      ctx.font = '600 20px ' + EN; ctx.fillStyle = 'rgba(29,78,122,0.82)'; spacedText(ctx, sub, W / 2, 94, 3, 'center');
    }
  });
}

// ── Open/closed house-mark for the back gate? small lantern-friendly plate ──
export function makeAlleyPlateTex() {
  return makeCanvasTexture(384, 160, (ctx, W, H) => {
    plateBg(ctx, W, H, '#f2eddc', '#e1dbc6');
    ctx.strokeStyle = '#b5342e'; ctx.lineWidth = 9; ctx.strokeRect(6, 6, W - 12, H - 12);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.font = '700 46px ' + JA; ctx.fillStyle = '#b5342e'; spacedText(ctx, '関係者以外', W / 2, 52, 4, 'center');
    spacedText(ctx, '立入禁止', W / 2, 108, 4, 'center');
    ctx.restore();
  });
}