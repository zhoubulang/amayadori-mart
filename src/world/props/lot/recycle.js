import * as THREE from 'three';
import { toon, makeCanvasTexture } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addBlob } from './kit.js';
import { rr, label, drop, star, shade, mix } from './art-util.js';

const WALK = 0.16;

function makeFrontTexture() {
  const W = 1210, H = 790;
  const S = 1000;
  const X = (x) => (x + 0.605) * S;
  const Y = (y) => (0.87 - y) * S;
  return makeCanvasTexture(W, H, (ctx) => {
    // ---- body panel ----
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f8efd9'); bg.addColorStop(0.55, '#efe2c6'); bg.addColorStop(1, '#dcc9a4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // subtle vertical sheen
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(140, 0); ctx.lineTo(60, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.restore();
    // top pinstripe: the 3D teal hood lip sits right above this
    ctx.fillStyle = '#1a6f70'; ctx.fillRect(0, 6, W, 9);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, 19, W, 5);

    // ---- 3 columns ----
    const cols = [
      { x: -0.405, color: '#ef7b53', deep: '#c9553a', title: '燃えるゴミ', sub: '弁当がら・紙くず', en: 'BURNABLE', icon: 'burn' },
      { x: 0.0, color: '#3f86d0', deep: '#2a62a8', title: 'カン・ビン', sub: '缶・びん・スプレー', en: 'CANS & BOTTLES', icon: 'can' },
      { x: 0.405, color: '#3faa7c', deep: '#2a7f5c', title: 'ペットボトル', sub: 'ラベル・キャップは外して', en: 'PET BOTTLES', icon: 'pet' },
    ];
    // column separators
    ctx.strokeStyle = 'rgba(26,111,112,0.22)'; ctx.lineWidth = 3;
    for (const sx of [-0.2025, 0.2025]) {
      ctx.beginPath(); ctx.moveTo(X(sx), Y(0.78)); ctx.lineTo(X(sx), Y(0.13)); ctx.stroke();
    }
    for (const c of cols) {
      const cx = X(c.x);
      // category band
      const bw = 360, bh = 86, bx = cx - bw / 2, by = Y(0.83);
      const bgr = ctx.createLinearGradient(0, by, 0, by + bh);
      bgr.addColorStop(0, shade(c.color, 0.16)); bgr.addColorStop(1, c.deep);
      rr(ctx, bx, by, bw, bh, 22, bgr, 'rgba(255,255,255,0.55)', 4);
      // icon circle
      ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.beginPath(); ctx.arc(bx + 44, by + bh / 2, 26, 0, Math.PI * 2); ctx.fill();
      drawIcon(ctx, c.icon, bx + 44, by + bh / 2, 16, c.deep);
      label(ctx, c.title, bx + 82, by + 58, { font: "700 42px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', spacing: 0 });
      // small descriptor
      label(ctx, c.sub, cx, Y(0.70), { font: "700 23px 'Yu Gothic', sans-serif", fill: '#5c4a38', align: 'center' });

      // opening (dark recessed hole)
      const ox0 = X(c.x - 0.145), ox1 = X(c.x + 0.145);
      const oy0 = Y(0.62), oy1 = Y(0.38);
      // rim
      rr(ctx, ox0 - 9, oy0 - 9, (ox1 - ox0) + 18, (oy1 - oy0) + 18, 28, c.deep, 'rgba(20,24,38,0.45)', 4);
      const og = ctx.createLinearGradient(0, oy0, 0, oy1);
      og.addColorStop(0, '#070a11'); og.addColorStop(0.45, '#151a26'); og.addColorStop(1, '#2a3142');
      rr(ctx, ox0, oy0, ox1 - ox0, oy1 - oy0, 22, og);
      // inner top shadow
      ctx.save(); rr(ctx, ox0, oy0, ox1 - ox0, oy1 - oy0, 22); ctx.clip();
      const ish = ctx.createLinearGradient(0, oy0, 0, oy0 + 46);
      ish.addColorStop(0, 'rgba(0,0,0,0.75)'); ish.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ish; ctx.fillRect(ox0, oy0, ox1 - ox0, 46);
      // faint icon inside the darkness
      ctx.globalAlpha = 0.28;
      drawIcon(ctx, c.icon, cx, (oy0 + oy1) / 2 + 8, 40, '#9fb4d0');
      ctx.restore();
      // sample item icons under opening
      drawSamples(ctx, c.icon, cx, Y(0.27), c.color, c.deep);
      // english small label
      label(ctx, c.en, cx, Y(0.172), { font: "800 21px 'Segoe UI', Arial, sans-serif", fill: c.deep, align: 'center', spacing: 3 });
    }

    // bottom strip
    ctx.fillStyle = 'rgba(26,111,112,0.16)'; ctx.fillRect(0, Y(0.125), W, 2.5);
    label(ctx, '分別にご協力ください', 30, Y(0.078), { font: "700 23px 'Yu Gothic', sans-serif", fill: '#5c4a38' });
    label(ctx, 'あまやどりマート', W - 30, Y(0.078), { font: "700 23px 'Yu Gothic', sans-serif", fill: '#1a6f70', align: 'right' });

    // outer edge frame
    ctx.strokeStyle = 'rgba(18,24,36,0.55)'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(12, 12, W - 24, H - 24);
  }, { anisotropy: 8 });
}

function drawIcon(ctx, kind, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'burn') {
    // flame
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.15);
    ctx.bezierCurveTo(s * 0.28, -s * 0.6, s * 0.9, -s * 0.25, s * 0.72, s * 0.42);
    ctx.bezierCurveTo(s * 0.62, s * 0.95, -s * 0.6, s * 1.05, -s * 0.78, s * 0.42);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.02, -s * 0.4, -s * 0.18, -s * 0.16, -s * 0.62);
    ctx.bezierCurveTo(-s * 0.12, -s * 0.4, -s * 0.02, -s * 0.3, 0, -s * 1.15);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.3); ctx.bezierCurveTo(s * 0.36, s * 0.1, s * 0.4, s * 0.6, s * 0.06, s * 0.74); ctx.bezierCurveTo(-s * 0.3, s * 0.74, -s * 0.36, s * 0.26, s * 0.02, -s * 0.3); ctx.closePath(); ctx.fill();
  } else if (kind === 'can') {
    // can + bottle
    rr(ctx, -s * 0.86, -s * 0.62, s * 0.78, s * 1.28, s * 0.14, color);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-s * 0.86, -s * 0.18, s * 0.78, s * 0.32);
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(s * 0.12, -s * 0.42, s * 0.6, s * 1.08, s * 0.18); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(s * 0.12, -s * 0.02, s * 0.6, s * 0.3);
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(s * 0.28, -s * 0.82, s * 0.28, s * 0.44, s * 0.07); ctx.fill();
  } else {
    // PET bottle
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 1.02); ctx.lineTo(s * 0.3, -s * 1.02);
    ctx.lineTo(s * 0.3, -s * 0.74);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.5, s * 0.6, -s * 0.16);
    ctx.lineTo(s * 0.6, s * 0.86);
    ctx.quadraticCurveTo(s * 0.6, s * 1.02, s * 0.44, s * 1.02);
    ctx.lineTo(-s * 0.44, s * 1.02);
    ctx.quadraticCurveTo(-s * 0.6, s * 1.02, -s * 0.6, s * 0.86);
    ctx.lineTo(-s * 0.6, -s * 0.16);
    ctx.quadraticCurveTo(-s * 0.62, -s * 0.5, -s * 0.3, -s * 0.74);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.beginPath(); ctx.roundRect(-s * 0.46, -s * 0.1, s * 0.92, s * 0.46, s * 0.06); ctx.fill();
    ctx.fillStyle = color; ctx.fillRect(-s * 0.2, -s * 1.24, s * 0.4, s * 0.26);
  }
  ctx.restore();
}

function drawSamples(ctx, kind, cx, y, color, deep) {
  // small framed sample strip
  const w = 250, h = 74;
  ctx.save();
  rr(ctx, cx - w / 2, y - h / 2, w, h, 16, 'rgba(255,255,255,0.55)', 'rgba(26,111,112,0.32)', 2.5);
  const xs = [-72, -24, 24, 72];
  for (let i = 0; i < 4; i++) {
    const ix = cx + xs[i];
    ctx.save(); ctx.translate(ix, y + 2); ctx.scale(0.62, 0.62);
    if (kind === 'burn') {
      // bento tray / paper ball
      if (i % 2 === 0) { ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.roundRect(-28, -18, 56, 34, 8); ctx.fill(); ctx.fillStyle = '#ffcf7a'; ctx.beginPath(); ctx.roundRect(-22, -12, 24, 20, 4); ctx.fill(); ctx.fillStyle = '#e8664a'; ctx.beginPath(); ctx.arc(13, 0, 8, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#f4ead6'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); ctx.strokeStyle = '#b7a88c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(8, 6); ctx.moveTo(-4, 12); ctx.lineTo(12, -8); ctx.stroke(); }
    } else if (kind === 'can') {
      if (i % 2 === 0) { ctx.fillStyle = i === 0 ? '#ff8a63' : '#3f86d0'; ctx.beginPath(); ctx.roundRect(-16, -24, 32, 48, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-16, -7, 32, 14); }
      else { ctx.fillStyle = i === 1 ? '#7fbf8a' : '#b98a4e'; ctx.beginPath(); ctx.roundRect(-12, -14, 24, 40, 9); ctx.fill(); ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-8, -34, 16, 22, 5); ctx.fill(); }
    } else {
      // PET bottles
      ctx.fillStyle = i % 2 === 0 ? '#cfe9f6' : '#b6e0d0';
      ctx.beginPath(); ctx.roundRect(-13, -26, 26, 54, 9); ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#3f86d0' : '#3faa7c'; ctx.beginPath(); ctx.roundRect(-9, -40, 18, 16, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-13, -8, 26, 18);
    }
    ctx.restore();
    if (i < 3) { ctx.fillStyle = 'rgba(26,111,112,0.3)'; ctx.beginPath(); ctx.arc(cx + xs[i] + 24, y + 2, 2.5, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

export function buildRecycle(root) {
  const M = MATS();
  const group = new THREE.Group();
  group.name = 'recycle-station';
  group.position.set(ANCHORS.recycle.x, WALK, ANCHORS.recycle.z);
  const k = new Kit({ outline: 0.85 });
  // plinth
  k.box(M.inkDeep, 1.23, 0.075, 0.48, 0, 0.0375, -0.02);
  // body
  k.box(M.cream, 1.25, 0.76, 0.47, 0, 0.475, -0.015);
  // teal corner posts
  k.box(M.tealDeep, 0.045, 0.80, 0.06, -0.605, 0.48, 0.235);
  k.box(M.tealDeep, 0.045, 0.80, 0.06, 0.605, 0.48, 0.235);
  // teal side cheeks
  k.box(M.tealDeep, 0.022, 0.78, 0.44, -0.63, 0.47, -0.02);
  k.box(M.tealDeep, 0.022, 0.78, 0.44, 0.63, 0.47, -0.02);
  // top hood / little roof
  k.box(M.tealDeep, 1.31, 0.07, 0.56, 0, 0.875, 0.015);
  k.box(M.teal, 1.31, 0.035, 0.09, 0, 0.845, 0.285);
  k.box(M.tealDark, 1.31, 0.022, 0.56, 0, 0.835, 0.015);
  k.box(M.teal, 0.86, 0.03, 0.3, 0, 0.925, -0.02);
  // 3D opening hoods + sills
  const colsX = [-0.405, 0, 0.405];
  const colMats = [toon('#ef7b53'), toon('#3f86d0'), toon('#3faa7c')];
  colsX.forEach((cx, i) => {
    k.box(M.cream, 0.34, 0.035, 0.075, cx, 0.638, 0.262, { outline: 0.7 });
    k.box(colMats[i], 0.34, 0.018, 0.05, cx, 0.622, 0.263, { outline: 0 });
    k.box(M.cream, 0.34, 0.028, 0.07, cx, 0.372, 0.26, { outline: 0.7 });
    k.box(colMats[i], 0.30, 0.012, 0.02, cx, 0.36, 0.268, { outline: 0 });
  });
  // top label plaque
  k.box(M.cream, 0.48, 0.1, 0.025, 0, 0.945, 0.145, { outline: 0.6 });
  // feet
  for (const fx of [-0.54, 0.54]) for (const fz of [-0.16, 0.14]) k.box(M.inkDeep, 0.12, 0.03, 0.12, fx, 0.015, fz);
  group.add(k.finalize());

  // front artwork
  const front = texPlane(makeFrontTexture(), 1.21, 0.79, { x: 0, y: 0.475, z: 0.2345, emissive: 0.88 });
  group.add(front);

  // top plaque texture
  const plaqueTex = makeCanvasTexture(512, 110, (ctx, w, h) => {
    ctx.fillStyle = '#fff4dc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a6f70'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12);
    label(ctx, 'RECYCLE', 40, 72, { font: "800 44px 'Segoe UI', sans-serif", fill: '#1a6f70', spacing: 4 });
    label(ctx, 'リサイクル', w - 36, 68, { font: "700 38px 'Yu Gothic', sans-serif", fill: '#e8664a', align: 'right' });
  });
  const plaque = texPlane(plaqueTex, 0.46, 0.095, { x: 0, y: 0.945, z: 0.1605, emissive: 0.82 });
  group.add(plaque);

  // small wet highlight strip on the hood front
  const wetTex = makeCanvasTexture(256, 32, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(210,240,255,0.5)'); g.addColorStop(0.55, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  group.add(texPlane(wetTex, 1.2, 0.06, { x: 0, y: 0.878, z: 0.31, blending: 'add', opacity: 0.7 }));

  root.add(group);
  addBlob(root, 1.55, 0.85, ANCHORS.recycle.x + 0.05, WALK + 0.006, ANCHORS.recycle.z + 0.03, 0.58);
}
