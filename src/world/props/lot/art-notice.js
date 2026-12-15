import { roundRect } from '../../../core/materials.js';
import { PAL, FONT } from '../../../core/palette.js';
import { drawUmbrellaMark } from '../../../graphics/brand.js';
import { rr, label, vlabel, drop, drops, star, shade, rgba } from './art-util.js';

const PW = 480, PH = 600;

function paper(ctx, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
}
function fibre(ctx, alpha = 0.06) {
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const y = (i * 97) % PH;
    ctx.fillStyle = 'rgba(90,70,40,' + (alpha * (0.5 + ((i * 37) % 10) / 10)) + ')';
    ctx.fillRect(0, y, PW, 1 + (i % 2));
  }
  ctx.restore();
}
function tape(ctx, x, y, w, h, rot) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(40,30,15,0.25)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
  ctx.fillStyle = 'rgba(247,236,203,0.9)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.28);
  // torn ends
  ctx.fillStyle = 'rgba(247,236,203,0.9)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + (i * h) / 3); ctx.lineTo(-w / 2 - 4, -h / 2 + (i * h) / 3 + h / 6); ctx.lineTo(-w / 2, -h / 2 + ((i + 1) * h) / 3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w / 2, -h / 2 + (i * h) / 3); ctx.lineTo(w / 2 + 4, -h / 2 + (i * h) / 3 + h / 6); ctx.lineTo(w / 2, -h / 2 + ((i + 1) * h) / 3); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function curl(ctx, light = '#f6ecd4') {
  // dog-eared bottom-right corner with shadow
  ctx.save();
  const s = 46;
  const g = ctx.createLinearGradient(PW - s, PH - s, PW, PH);
  g.addColorStop(0, 'rgba(30,20,10,0.28)'); g.addColorStop(1, 'rgba(30,20,10,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(PW - s - 14, PH - s - 8); ctx.lineTo(PW, PH); ctx.lineTo(PW - s - 8, PH - s - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(light, -0.08);
  ctx.beginPath(); ctx.moveTo(PW - s, PH); ctx.lineTo(PW, PH - s); ctx.lineTo(PW - s * 0.92, PH - s * 0.92); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function edgeShadow(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, 'rgba(20,16,30,0.22)'); g.addColorStop(0.12, 'rgba(20,16,30,0)');
  g.addColorStop(0.88, 'rgba(20,16,30,0)'); g.addColorStop(1, 'rgba(20,16,30,0.3)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  ctx.strokeStyle = 'rgba(30,24,20,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, PW - 4, PH - 4);
}

// ===========================================================================
// 1. 夏祭り — summer festival
// ===========================================================================
function posterFestival(ctx) {
  paper(ctx, '#1a2452', '#3a2c5e');
  // stars
  for (let i = 0; i < 46; i++) {
    const x = (i * 97 + 31) % PW, y = (i * 53 + 17) % 250;
    ctx.fillStyle = 'rgba(255,244,220,' + (0.25 + ((i * 7) % 10) / 18) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
  }
  // fireworks
  const burst = (cx, cy, r, col, col2, rays = 18, seed = 1) => {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, rgba(col2, 0.5)); g.addColorStop(0.5, rgba(col, 0.18)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + seed * 0.3;
      const r1 = r * (0.35 + ((i * 13 + seed) % 7) / 20), r2 = r * (0.72 + ((i * 5 + seed) % 5) / 12);
      ctx.strokeStyle = i % 3 === 0 ? col2 : col;
      ctx.lineWidth = i % 3 === 0 ? 3.4 : 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
      ctx.fillStyle = col2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };
  burst(118, 96, 76, '#ff8a63', '#ffd76a', 18, 1);
  burst(362, 70, 66, '#52d8cd', '#fff4dc', 16, 2);
  burst(268, 160, 46, '#ff7fa4', '#ffd76a', 14, 3);
  burst(430, 170, 32, '#ffd76a', '#ff8a63', 10, 4);
  // moon
  ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(52, 48, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a2452'; ctx.beginPath(); ctx.arc(62, 42, 20, 0, Math.PI * 2); ctx.fill();

  // hill / shrine silhouette
  ctx.fillStyle = '#131a3a';
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.quadraticCurveTo(120, 290, 240, 312); ctx.quadraticCurveTo(380, 286, 480, 318); ctx.lineTo(480, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();
  // torii
  ctx.save(); ctx.translate(240, 318);
  ctx.fillStyle = '#d94f45';
  ctx.fillRect(-54, -84, 11, 96); ctx.fillRect(43, -84, 11, 96);
  ctx.fillRect(-76, -92, 152, 13);
  ctx.beginPath(); ctx.moveTo(-84, -104); ctx.quadraticCurveTo(0, -118, 84, -104); ctx.lineTo(84, -94); ctx.quadraticCurveTo(0, -104, -84, -94); ctx.closePath(); ctx.fill();
  ctx.fillRect(-40, -68, 80, 9);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(-10, -66, 20, 14);
  ctx.restore();
  // stalls
  const stall = (x, y, w, roof) => {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#1f2444'; ctx.fillRect(-w / 2, -22, w, 44);
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -22); ctx.lineTo(-w / 2 + 6, -52); ctx.lineTo(w / 2 - 6, -52); ctx.lineTo(w / 2 + 10, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.fillRect(-w / 2 + 4, -52, w - 8, 4);
    // noren stripes
    ctx.fillStyle = 'rgba(255,244,220,0.8)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + 6 + i * (w - 12) / 4, -22, (w - 12) / 4 - 4, 10);
    // glow
    const g = ctx.createRadialGradient(0, -4, 2, 0, -4, 42);
    g.addColorStop(0, 'rgba(255,200,110,0.75)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -4, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf7a'; ctx.beginPath(); ctx.arc(0, 10, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  stall(74, 330, 74, '#e8664a');
  stall(406, 332, 74, '#2f9290');
  // lantern string
  ctx.strokeStyle = 'rgba(255,220,160,0.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 196); ctx.quadraticCurveTo(240, 240, 480, 196); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 20 + t * 440, y = 196 + Math.sin(t * Math.PI) * 22;
    ctx.fillStyle = i % 2 ? '#ffcf7a' : '#ff8a63';
    ctx.beginPath(); ctx.ellipse(x, y + 13, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,220,0.7)'; ctx.fillRect(x - 4, y + 2, 8, 3); ctx.fillRect(x - 4, y + 21, 8, 3);
  }
  // title
  label(ctx, '夏祭り', PW / 2 + 4, 440, { font: "700 110px 'Yu Gothic', 'Meiryo', sans-serif", fill: 'rgba(10,12,30,0.65)', align: 'center', spacing: 12 });
  label(ctx, '夏祭り', PW / 2, 436, { font: "700 110px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff4dc', align: 'center', spacing: 12, stroke: '#d94f45', lw: 9 });
  label(ctx, '雨宿り町 納涼夏祭り', PW / 2, 476, { font: "700 30px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#ffd76a', align: 'center', spacing: 5 });
  // date pill
  rr(ctx, 62, 498, 356, 50, 25, '#fff4dc', '#ff8a63', 4);
  label(ctx, '8月15日(土) 18:00〜21:00', PW / 2, 532, { font: "700 29px 'Yu Gothic', sans-serif", fill: '#8a2d22', align: 'center', spacing: 1 });
  label(ctx, '雨宿り神社 境内', PW / 2, 574, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#fff4dc', align: 'center', spacing: 3 });
  ctx.save(); ctx.translate(58, 560); ctx.rotate(-0.08); rr(ctx, -38, -18, 76, 34, 8, '#ffd76a'); label(ctx, '雨天決行', 0, 8, { font: "700 21px 'Yu Gothic', sans-serif", fill: '#7a3a1e', align: 'center' }); ctx.restore();
  label(ctx, '主催 雨宿り町内会', PW - 20, 590, { font: "700 16px 'Yu Gothic', sans-serif", fill: 'rgba(255,244,220,0.7)', align: 'right' });
  tape(ctx, 34, 26, 84, 26, -0.7);
  tape(ctx, PW - 34, 26, 84, 26, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#f2e4c8');
}

// ===========================================================================
// 2. 迷い猫 — lost cat
// ===========================================================================
function posterCat(ctx) {
  paper(ctx, '#fff6df', '#f6e9c9');
  fibre(ctx, 0.05);
  // header
  const hg = ctx.createLinearGradient(0, 0, 0, 108);
  hg.addColorStop(0, '#ff9a6e'); hg.addColorStop(1, '#e8664a');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, PW, 108);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, 108, PW, 7);
  label(ctx, '迷い猫 さがしています', PW / 2, 62, { font: "700 43px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', align: 'center', spacing: 3, stroke: 'rgba(120,40,26,0.55)', lw: 5 });
  label(ctx, 'LOST CAT  —  PLEASE HELP US FIND HER', PW / 2, 94, { font: "800 18px 'Segoe UI', sans-serif", fill: '#ffe9c4', align: 'center', spacing: 3 });

  // cat illustration
  const cx = 240, cy = 268;
  ctx.save();
  // sunburst behind
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffe6b8'; ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // tail
  ctx.strokeStyle = '#e89a58'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 52, cy + 74); ctx.bezierCurveTo(cx + 118, cy + 84, cx + 122, cy + 20, cx + 96, cy + 12); ctx.stroke();
  ctx.strokeStyle = '#3b3140'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 112, cy + 40); ctx.lineTo(cx + 104, cy + 22); ctx.stroke();
  // body
  ctx.fillStyle = '#f6e7cc'; ctx.beginPath(); ctx.ellipse(cx, cy + 66, 70, 54, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e89a58'; ctx.beginPath(); ctx.ellipse(cx - 34, cy + 62, 34, 40, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b3140'; ctx.beginPath(); ctx.ellipse(cx + 44, cy + 76, 26, 30, 0.2, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#f6e7cc'; ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.fill();
  // ears
  ctx.fillStyle = '#3b3140'; ctx.beginPath(); ctx.moveTo(cx - 58, cy - 38); ctx.lineTo(cx - 66, cy - 98); ctx.lineTo(cx - 18, cy - 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e89a58'; ctx.beginPath(); ctx.moveTo(cx + 58, cy - 38); ctx.lineTo(cx + 66, cy - 98); ctx.lineTo(cx + 18, cy - 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a6a8'; ctx.beginPath(); ctx.moveTo(cx - 54, cy - 48); ctx.lineTo(cx - 59, cy - 82); ctx.lineTo(cx - 32, cy - 60); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 54, cy - 48); ctx.lineTo(cx + 59, cy - 82); ctx.lineTo(cx + 32, cy - 60); ctx.closePath(); ctx.fill();
  // patches on head
  ctx.fillStyle = '#e89a58'; ctx.beginPath(); ctx.ellipse(cx - 34, cy - 34, 30, 22, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b3140'; ctx.beginPath(); ctx.ellipse(cx + 36, cy - 30, 22, 18, 0.3, 0, Math.PI * 2); ctx.fill();
  // eyes
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#2a2433'; ctx.beginPath(); ctx.ellipse(cx + s * 26, cy + 2, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(cx + s * 26 - 4, cy - 4, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fd0b0'; ctx.beginPath(); ctx.arc(cx + s * 26 + 2, cy + 7, 3, 0, Math.PI * 2); ctx.fill();
  }
  // nose + mouth
  ctx.fillStyle = '#f2a6a8'; ctx.beginPath(); ctx.moveTo(cx - 7, cy + 24); ctx.lineTo(cx + 7, cy + 24); ctx.lineTo(cx, cy + 33); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3b3140'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy + 33); ctx.quadraticCurveTo(cx - 9, cy + 44, cx - 16, cy + 35); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 33); ctx.quadraticCurveTo(cx + 9, cy + 44, cx + 16, cy + 35); ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(255,150,150,0.5)';
  ctx.beginPath(); ctx.ellipse(cx - 48, cy + 28, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 48, cy + 28, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  // whiskers
  ctx.strokeStyle = 'rgba(60,50,60,0.7)'; ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    for (const dy of [-6, 4, 14]) {
      ctx.beginPath(); ctx.moveTo(cx + s * 58, cy + 26 + dy * 0.4); ctx.lineTo(cx + s * 92, cy + 18 + dy); ctx.stroke();
    }
  }
  ctx.restore();
  // name badge
  rr(ctx, 144, 356, 192, 40, 20, '#1a6f70');
  label(ctx, 'みかん  ♀  3さい', PW / 2, 384, { font: "700 26px 'Yu Gothic', sans-serif", fill: '#fff4dc', align: 'center', spacing: 2 });
  // description
  label(ctx, '雨宿りマート周辺で いなくなりました', PW / 2, 436, { font: "700 27px 'Yu Gothic', sans-serif", fill: '#4a3a2a', align: 'center' });
  label(ctx, '茶トラと白の やさしい子です。', PW / 2, 468, { font: "700 24px 'Yu Gothic', sans-serif", fill: '#7a5a3a', align: 'center' });
  // contact
  rr(ctx, 40, 486, 400, 44, 12, '#ffd76a', '#e8664a', 3);
  label(ctx, 'TEL 0120-35-08-08（雨宿り町内会）', PW / 2, 515, { font: "700 23px 'Yu Gothic', sans-serif", fill: '#7a3a1e', align: 'center' });
  // tear-off tabs
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 88;
    ctx.fillStyle = i % 2 ? '#fff6df' : '#f8ecd0';
    ctx.fillRect(x, 542, 80, 68);
    ctx.strokeStyle = 'rgba(120,90,50,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 542); ctx.lineTo(x, 600); ctx.stroke();
    vlabel(ctx, 'みかん', x + 40, 558, 15, 3, { fill: '#7a5a3a' });
    ctx.save(); ctx.translate(x + 28, 574); ctx.fillStyle = '#e8664a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-6, -6, 2.4, 3, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -8, 2.4, 3, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(6, -6, 2.4, 3, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,90,50,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(20, 542); ctx.lineTo(PW - 20, 542); ctx.stroke(); ctx.setLineDash([]);
  tape(ctx, 34, 24, 80, 24, -0.7);
  tape(ctx, PW - 34, 24, 80, 24, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#f8eed8');
}

// ===========================================================================
// 3. 傘のマナー — umbrella manners
// ===========================================================================
function posterManners(ctx) {
  paper(ctx, '#f0fbf8', '#cfece7');
  // top wave
  ctx.fillStyle = '#1a8a86'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(PW, 0); ctx.lineTo(PW, 96); ctx.quadraticCurveTo(360, 128, 240, 108); ctx.quadraticCurveTo(110, 88, 0, 116); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.moveTo(0, 116); ctx.quadraticCurveTo(110, 88, 240, 108); ctx.quadraticCurveTo(360, 128, PW, 96); ctx.lineTo(PW, 104); ctx.quadraticCurveTo(360, 136, 240, 116); ctx.quadraticCurveTo(110, 96, 0, 124); ctx.closePath(); ctx.fill();
  label(ctx, '傘のマナー', PW / 2, 72, { font: "700 58px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', align: 'center', spacing: 10 });
  label(ctx, 'UMBRELLA MANNERS', PW / 2, 140, { font: "800 19px 'Segoe UI', sans-serif", fill: '#1a6f70', align: 'center', spacing: 6 });
  // umbrella trio
  const umb = (cx, cy, s, col, handle, rot) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    // canopy (open, top view-ish)
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-52 * s, 8 * s); ctx.quadraticCurveTo(-50 * s, -48 * s, 0, -52 * s); ctx.quadraticCurveTo(50 * s, -48 * s, 52 * s, 8 * s);
    ctx.quadraticCurveTo(39 * s, 20 * s, 26 * s, 8 * s); ctx.quadraticCurveTo(13 * s, 20 * s, 0, 8 * s); ctx.quadraticCurveTo(-13 * s, 20 * s, -26 * s, 8 * s); ctx.quadraticCurveTo(-39 * s, 20 * s, -52 * s, 8 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -52 * s); ctx.quadraticCurveTo(-12 * s, -20 * s, -26 * s, 6 * s); ctx.moveTo(0, -52 * s); ctx.quadraticCurveTo(12 * s, -20 * s, 26 * s, 6 * s); ctx.stroke();
    // shaft + hook
    ctx.strokeStyle = handle; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -52 * s); ctx.lineTo(0, 52 * s); ctx.quadraticCurveTo(0, 72 * s, 16 * s, 70 * s); ctx.stroke();
    ctx.fillStyle = handle; ctx.beginPath(); ctx.arc(0, -56 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  umb(118, 236, 0.9, '#ff8a63', '#7a5a3a', -0.16);
  umb(240, 214, 1.02, '#2f9d96', '#7a5a3a', 0.04);
  umb(362, 238, 0.9, '#ffd76a', '#7a5a3a', 0.18);
  drops(ctx, [[70, 180, 7, 0.2], [418, 172, 8, 0.2], [300, 170, 5, 0.2], [168, 316, 6, 0.2], [398, 316, 6, 0.2]], '#7fc9c4');
  // rules
  const rules = [
    ['1', '傘は たたんで 置きましょう', '傘立てを ご利用ください'],
    ['2', '歩きスマホは やめましょう', '前を向いて ゆっくり歩こう'],
    ['3', '店内では 水滴を ふきとって', 'ぬれた傘は ビニール袋へ'],
  ];
  rules.forEach(([n, t, s], i) => {
    const y = 350 + i * 66;
    ctx.fillStyle = i === 0 ? '#ff8a63' : i === 1 ? '#2f9d96' : '#e8a04e';
    ctx.beginPath(); ctx.arc(54, y + 2, 22, 0, Math.PI * 2); ctx.fill();
    label(ctx, n, 54, y + 11, { font: "800 28px 'Segoe UI', sans-serif", fill: '#fff8ea', align: 'center' });
    label(ctx, t, 92, y + 5, { font: "700 27px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#1d3a3a', spacing: 0 });
    label(ctx, s, 92, y + 34, { font: "700 20px 'Yu Gothic', sans-serif", fill: '#56707a' });
    if (i < 2) { ctx.strokeStyle = 'rgba(26,111,112,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, y + 50); ctx.lineTo(PW - 36, y + 50); ctx.stroke(); }
  });
  // footer band
  ctx.fillStyle = '#1a6f70'; ctx.fillRect(0, 548, PW, 52);
  drawUmbrellaMark(ctx, 44, 574, 17, { badge: '#ffd76a', badgeStroke: '#fff4dc', canopy: '#1a6f70', handle: '#1a6f70', drop: '#ff8a63', sparkle: '#fff4dc' });
  label(ctx, '雨宿り町内会 ・ あまやどりマート', PW / 2 + 22, 581, { font: "700 21px 'Yu Gothic', sans-serif", fill: '#fff4dc', align: 'center' });
  tape(ctx, 34, 22, 78, 24, -0.7);
  tape(ctx, PW - 34, 22, 78, 24, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#e4f4f0');
}

// ===========================================================================
// 4. 町内清掃 — community cleanup
// ===========================================================================
function posterClean(ctx) {
  paper(ctx, '#f6fbe8', '#d9efc4');
  // header
  const hg = ctx.createLinearGradient(0, 0, PW, 0);
  hg.addColorStop(0, '#3f9e6b'); hg.addColorStop(1, '#2f8a5c');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, PW, 100);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, 100, PW, 7);
  label(ctx, '町内清掃のお知らせ', PW / 2, 62, { font: "700 44px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', align: 'center', spacing: 4 });
  label(ctx, 'COMMUNITY CLEAN-UP DAY', PW / 2, 88, { font: "800 17px 'Segoe UI', sans-serif", fill: '#d6f0c0', align: 'center', spacing: 4 });
  // illustration: park tree, broom, bag, leaves
  ctx.save();
  ctx.translate(0, 0);
  // ground blob
  ctx.fillStyle = 'rgba(63,158,107,0.18)'; ctx.beginPath(); ctx.ellipse(240, 286, 200, 24, 0, 0, Math.PI * 2); ctx.fill();
  // tree
  ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.roundRect(92, 206, 22, 88, 8); ctx.fill();
  ctx.fillStyle = '#4f9e6c'; ctx.beginPath(); ctx.arc(104, 194, 54, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6dbb7e'; ctx.beginPath(); ctx.arc(78, 168, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d8a5e'; ctx.beginPath(); ctx.arc(138, 172, 30, 0, Math.PI * 2); ctx.fill();
  // broom leaning
  ctx.strokeStyle = '#c9a25c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(348, 132); ctx.lineTo(292, 292); ctx.stroke();
  ctx.fillStyle = '#e8c98a';
  ctx.beginPath(); ctx.moveTo(276, 288); ctx.lineTo(306, 282); ctx.lineTo(320, 314); ctx.lineTo(270, 322); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(280 + i * 6, 290); ctx.lineTo(274 + i * 8, 318); ctx.stroke(); }
  // trash bag
  ctx.fillStyle = '#e9f2f6'; ctx.beginPath(); ctx.moveTo(370, 292); ctx.bezierCurveTo(346, 268, 366, 232, 390, 226); ctx.bezierCurveTo(400, 212, 420, 212, 428, 226); ctx.bezierCurveTo(456, 234, 470, 272, 446, 294); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a9c2ce'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(398, 224); ctx.quadraticCurveTo(408, 208, 420, 222); ctx.stroke();
  ctx.fillStyle = '#4f9e6c'; ctx.beginPath(); ctx.arc(408, 262, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(408, 262, 8, 0, Math.PI * 2); ctx.fill();
  // leaves
  const leaf = (x, y, r, col, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.8, r, 0); ctx.quadraticCurveTo(0, r * 0.8, -r, 0); ctx.fill(); ctx.restore(); };
  leaf(190, 300, 15, '#f0a23e', 0.4); leaf(226, 312, 12, '#ff8a63', -0.5); leaf(160, 314, 11, '#e8c25a', 0.8);
  leaf(330, 308, 12, '#f0a23e', -0.2); leaf(430, 312, 12, '#c98a4e', 0.6);
  ctx.restore();
  // date block
  rr(ctx, 50, 356, 380, 84, 18, '#fff8ea', '#3f9e6b', 5);
  label(ctx, '毎月 第2日曜日', PW / 2, 396, { font: "700 28px 'Yu Gothic', sans-serif", fill: '#3f8a5c', align: 'center', spacing: 4 });
  label(ctx, '朝 8:00 〜 9:30', PW / 2, 428, { font: "700 34px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#2f6a4a', align: 'center', spacing: 2 });
  // place pill
  rr(ctx, 96, 462, 288, 46, 23, '#3f9e6b');
  label(ctx, '集合：雨宿り公園 東屋', PW / 2, 493, { font: "700 25px 'Yu Gothic', sans-serif", fill: '#fff8ea', align: 'center', spacing: 1 });
  label(ctx, 'ゴミ袋・軍手は 町内会で用意します', PW / 2, 540, { font: "700 22px 'Yu Gothic', sans-serif", fill: '#48624a', align: 'center' });
  label(ctx, '小雨決行 ／ 荒天中止', PW / 2, 570, { font: "700 20px 'Yu Gothic', sans-serif", fill: '#7a6a4a', align: 'center', spacing: 2 });
  ctx.save(); ctx.translate(410, 556); ctx.rotate(0.08); ctx.strokeStyle = '#e8664a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke(); label(ctx, '雨天', 0, -2, { font: "700 18px 'Yu Gothic', sans-serif", fill: '#e8664a', align: 'center' }); label(ctx, '中止', 0, 17, { font: "700 18px 'Yu Gothic', sans-serif", fill: '#e8664a', align: 'center' }); ctx.restore();
  tape(ctx, 34, 24, 80, 24, -0.7);
  tape(ctx, PW - 34, 24, 80, 24, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#f0f8e4');
}

// ===========================================================================
// 5. 防災訓練 — disaster drill
// ===========================================================================
function posterDrill(ctx) {
  paper(ctx, '#1c2a50', '#2b3a66');
  // subtle rays
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(240, 230); ctx.rotate(i * 0.45); ctx.fillRect(0, -14, 420, 28); ctx.restore(); }
  ctx.restore();
  // header
  label(ctx, '防災訓練', PW / 2, 82, { font: "700 66px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#ffd76a', align: 'center', spacing: 12, stroke: '#8a5a1e', lw: 6 });
  label(ctx, 'BOSAI DRILL  —  いっしょに 備えよう', PW / 2, 116, { font: "800 19px 'Segoe UI', 'Yu Gothic', sans-serif", fill: '#e8dcbe', align: 'center', spacing: 3 });
  ctx.fillStyle = 'rgba(255,215,106,0.6)'; ctx.fillRect(70, 130, PW - 140, 3);
  // illustration: emergency bag, flashlight, water, shield
  ctx.save(); ctx.translate(0, 0);
  // backpack
  ctx.fillStyle = '#e8664a'; ctx.beginPath(); ctx.roundRect(150, 168, 112, 132, 26); ctx.fill();
  ctx.fillStyle = '#c9503c'; ctx.beginPath(); ctx.roundRect(150, 244, 112, 54, 24); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.roundRect(176, 196, 60, 40, 12); ctx.fill();
  ctx.fillStyle = '#8a2d22'; ctx.beginPath(); ctx.roundRect(186, 206, 40, 20, 6); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(166, 178); ctx.quadraticCurveTo(206, 140, 246, 178); ctx.stroke();
  ctx.fillStyle = '#2b3a66'; ctx.fillRect(196, 262, 20, 26);
  ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(206, 228, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8664a'; ctx.beginPath(); ctx.moveTo(206, 220); ctx.lineTo(213, 232); ctx.lineTo(199, 232); ctx.closePath(); ctx.fill();
  // flashlight
  ctx.save(); ctx.translate(330, 214); ctx.rotate(0.5);
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.roundRect(-12, -42, 24, 62, 8); ctx.fill();
  ctx.fillStyle = '#c9a25c'; ctx.beginPath(); ctx.roundRect(-20, -58, 40, 22, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,244,220,0.6)'; ctx.beginPath(); ctx.moveTo(-20, -58); ctx.lineTo(-48, -84); ctx.lineTo(48, -84); ctx.lineTo(20, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b3a66'; ctx.beginPath(); ctx.roundRect(-6, 8, 12, 16, 4); ctx.fill();
  ctx.restore();
  // water bottle
  ctx.save(); ctx.translate(380, 250);
  ctx.fillStyle = '#cfe9f6'; ctx.beginPath(); ctx.roundRect(-16, -36, 32, 82, 12); ctx.fill();
  ctx.fillStyle = '#3f86d0'; ctx.fillRect(-16, -10, 32, 30);
  ctx.fillStyle = '#3f86d0'; ctx.beginPath(); ctx.roundRect(-10, -52, 20, 18, 5); ctx.fill();
  ctx.restore();
  // rain + shield charm
  drops(ctx, [[92, 208, 7, 0.2], [110, 252, 5, 0.2], [60, 280, 6, 0.2], [428, 330, 6, 0.2], [100, 332, 5, 0.2]], '#8fb0e8');
  ctx.restore();
  // date
  rr(ctx, 50, 332, 380, 70, 16, '#fff4dc');
  label(ctx, '9月1日(火) 10:00〜11:30', PW / 2, 376, { font: "700 34px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#1c2a50', align: 'center', spacing: 1 });
  label(ctx, '会場：雨宿り小学校 校庭', PW / 2, 438, { font: "700 26px 'Yu Gothic', sans-serif", fill: '#fff4dc', align: 'center', spacing: 2 });
  // checklist
  const items = ['水・非常食', '懐中電灯', '救急セット', '家族の連絡先'];
  rr(ctx, 64, 458, 352, 104, 16, 'rgba(255,244,220,0.12)', 'rgba(255,215,106,0.55)', 2.5);
  items.forEach((it, i) => {
    const x = 88 + (i % 2) * 168, y = 488 + Math.floor(i / 2) * 36;
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3.5; ctx.strokeRect(x, y - 15, 20, 20);
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 4, y - 6); ctx.lineTo(x + 9, y - 1); ctx.lineTo(x + 17, y - 12); ctx.stroke();
    label(ctx, it, x + 30, y + 2, { font: "700 23px 'Yu Gothic', sans-serif", fill: '#fff4dc' });
  });
  label(ctx, '非常用持ち出し袋を 確認しましょう', PW / 2, 588, { font: "700 21px 'Yu Gothic', sans-serif", fill: '#ffd76a', align: 'center', spacing: 1 });
  tape(ctx, 34, 24, 80, 24, -0.7);
  tape(ctx, PW - 34, 24, 80, 24, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#e8e0cc');
}

// ===========================================================================
// 6. small 回覧板 note
// ===========================================================================
function posterNote(ctx) {
  paper(ctx, '#fff6e0', '#f4e8cc');
  ctx.strokeStyle = '#e8664a'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, PW - 12, PH - 12);
  ctx.strokeStyle = 'rgba(232,102,74,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(18, 18, PW - 36, PH - 36);
  label(ctx, '回覧板', PW / 2, 84, { font: "700 58px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#e8664a', align: 'center', spacing: 10 });
  label(ctx, '雨宿り町内会 12月号', PW / 2, 122, { font: "700 22px 'Yu Gothic', sans-serif", fill: '#6a5a45', align: 'center', spacing: 2 });
  ctx.fillStyle = 'rgba(232,102,74,0.35)'; ctx.fillRect(46, 140, PW - 92, 2.5);
  const rows = [
    ['12/10', '粗大ゴミ収集日'],
    ['12/20〜', '年末防犯パトロール'],
    ['12/21', '門松づくり教室'],
    ['12/28', '年内最終回収'],
  ];
  rows.forEach(([d, t], i) => {
    const y = 186 + i * 50;
    ctx.fillStyle = '#1a6f70'; ctx.beginPath(); ctx.arc(76, y - 7, 7, 0, Math.PI * 2); ctx.fill();
    label(ctx, d, 94, y, { font: "800 24px 'Segoe UI', sans-serif", fill: '#e8664a' });
    label(ctx, t, 190, y, { font: "700 23px 'Yu Gothic', sans-serif", fill: '#3a3226' });
  });
  ctx.fillStyle = 'rgba(122,90,58,0.3)'; ctx.fillRect(46, 384, PW - 92, 2);
  label(ctx, '詳しくは 町内会役員まで', PW / 2, 420, { font: "700 21px 'Yu Gothic', sans-serif", fill: '#6a5a45', align: 'center' });
  // red stamp
  ctx.save(); ctx.translate(PW - 88, 500); ctx.rotate(-0.16);
  ctx.strokeStyle = '#d94f45'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.stroke();
  label(ctx, '回覧', 0, 12, { font: "700 34px 'Yu Gothic', serif", fill: '#d94f45', align: 'center' });
  ctx.restore();
  label(ctx, '雨宿り町内会', 46, 556, { font: "700 22px 'Yu Gothic', sans-serif", fill: '#1a6f70' });
  tape(ctx, 36, 26, 74, 22, -0.7);
  tape(ctx, PW - 36, 26, 74, 22, 0.7);
  edgeShadow(ctx);
  curl(ctx, '#f6ecd6');
}

const POSTERS = [
  ['festival', posterFestival], ['cat', posterCat], ['manners', posterManners],
  ['clean', posterClean], ['drill', posterDrill], ['note', posterNote],
];

/** Returns a Canvas (not texture) for one poster. kind in POSTERS. */
export function makePosterCanvas(kind) {
  const c = document.createElement('canvas');
  c.width = PW; c.height = PH;
  const ctx = c.getContext('2d');
  const entry = POSTERS.find((p) => p[0] === kind);
  if (entry) entry[1](ctx);
  return c;
}

// ===========================================================================
// cork board, header plaque
// ===========================================================================
export function makeCorkCanvas() {
  const W = 1100, H = 640;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const g2 = ctx.createLinearGradient(0, 0, 0, H);
  g2.addColorStop(0, '#c08a5a'); g2.addColorStop(0.5, '#b07a4e'); g2.addColorStop(1, '#8e6038');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  // cork speckles (deterministic)
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1 + rnd() * 3.2;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(70,42,22,0.24)' : 'rgba(255,220,170,0.2)';
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, rnd() * 3, 0, Math.PI * 2); ctx.fill();
  }
  // warm lamp pool from the top
  const lg = ctx.createRadialGradient(W * 0.5, -40, 20, W * 0.5, -40, H * 0.9);
  lg.addColorStop(0, 'rgba(255,214,150,0.5)'); lg.addColorStop(0.55, 'rgba(255,200,130,0.14)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  // edge darkening
  const eg = ctx.createLinearGradient(0, 0, 0, H);
  eg.addColorStop(0, 'rgba(40,24,12,0.42)'); eg.addColorStop(0.14, 'rgba(40,24,12,0)'); eg.addColorStop(0.86, 'rgba(40,24,12,0)'); eg.addColorStop(1, 'rgba(40,24,12,0.45)');
  ctx.fillStyle = eg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(40,24,12,0.55)'; ctx.lineWidth = 8; ctx.strokeRect(3, 3, W - 6, H - 6);
  return c;
}

export function makeBoardPlaqueCanvas() {
  const W = 900, H = 140;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1f8482'); g.addColorStop(0.5, '#176a6c'); g.addColorStop(1, '#0f5056');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#ffe2a8'; ctx.lineWidth = 7; ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.strokeStyle = 'rgba(255,244,220,0.35)'; ctx.lineWidth = 2.5; ctx.strokeRect(15, 15, W - 30, H - 30);
  drawUmbrellaMark(ctx, 78, 70, 44, { badge: '#ffd76a', badgeStroke: '#fff4dc', canopy: '#1a6f70', handle: '#1a6f70', drop: '#ff8a63', sparkle: '#fff4dc' });
  label(ctx, '雨宿り町内会 掲示板', 142, 82, { font: "700 54px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', spacing: 5 });
  label(ctx, 'AMAYADORI COMMUNITY BOARD', 144, 116, { font: "800 22px 'Segoe UI', sans-serif", fill: '#ffd76a', spacing: 5 });
  return c;
}
