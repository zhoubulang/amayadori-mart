import * as THREE from 'three';
import { toon, makeCanvasTexture } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addBlob, lightPool, leafShape } from './kit.js';
import { drawUmbrellaMark } from '../../../graphics/brand.js';
import { rr, label, vlabel, drop, drops, shade } from './art-util.js';

const WALK = 0.16;
const LOT = 0.166;

// ===========================================================================
// Wheel stops
// ===========================================================================
function makeStopStripeCanvas() {
  return makeCanvasTexture(512, 84, (ctx, w, h) => {
    ctx.fillStyle = '#e8b83c'; ctx.fillRect(0, 0, w, h);
    // black hazard diagonal stripes
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    for (let i = -2; i < 12; i++) {
      ctx.fillStyle = '#26262e';
      ctx.beginPath();
      ctx.moveTo(i * 56, h); ctx.lineTo(i * 56 + 28, h); ctx.lineTo(i * 56 + 28 + h * 0.7, 0); ctx.lineTo(i * 56 + h * 0.7, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // wear + wet sheen
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // chips
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = 'rgba(140,140,150,' + (0.2 + ((i * 7) % 10) / 40) + ')';
      ctx.beginPath(); ctx.ellipse((i * 83 + 21) % w, (i * 31 + 9) % h, 2 + (i % 4), 1.5 + (i % 2), i, 0, Math.PI * 2); ctx.fill();
    }
    // bolts
    for (const bx of [52, w - 52]) {
      ctx.fillStyle = '#2a2a32'; ctx.beginPath(); ctx.arc(bx, h / 2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,225,235,0.6)'; ctx.beginPath(); ctx.arc(bx - 2, h / 2 - 2, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,20,26,0.6)'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, w - 4, h - 4);
  }, { anisotropy: 8 });
}

function buildWheelStop(root, x, z, mat, stripeTex) {
  const group = new THREE.Group();
  group.position.set(x, LOT, z);
  const k = new Kit({ outline: 0.8 });
  // trapezoid concrete block: extruded profile along X
  const s = new THREE.Shape();
  s.moveTo(-0.085, 0); s.lineTo(0.085, 0); s.lineTo(0.076, 0.04); s.lineTo(0.062, 0.098);
  s.quadraticCurveTo(0.055, 0.118, 0.03, 0.118); s.lineTo(-0.03, 0.118);
  s.quadraticCurveTo(-0.055, 0.118, -0.062, 0.098); s.lineTo(-0.076, 0.04); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.60, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, steps: 1, curveSegments: 6 });
  geo.rotateY(-Math.PI / 2);
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(-(bb.min.x + bb.max.x) / 2, 0, -(bb.min.z + bb.max.z) / 2);
  geo.computeVertexNormals();
  k.add(mat, geo, 0, 0, 0, { outline: 0.85 });
  // stripe face on the front (+Z)
  group.add(k.finalize());
  const st = texPlane(stripeTex, 0.60, 0.078, { x: 0, y: 0.064, z: 0.083, rx: -0.13, emissive: 0.86, polygonOffset: false });
  group.add(st);
  // top wet sheen strip
  const sheen = texPlane(makeCanvasTexture(256, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(200,225,255,0)'); g.addColorStop(0.3, 'rgba(206,230,255,0.55)'); g.addColorStop(0.55, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(200,225,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }), 0.56, 0.07, { x: 0, y: 0.121, z: 0.005, rx: -Math.PI / 2, blending: 'add', opacity: 0.8 });
  group.add(sheen);
  root.add(group);
  addBlob(root, 0.82, 0.36, x, LOT + 0.006, z + 0.02, 0.5);
}

// ===========================================================================
// Traffic cone
// ===========================================================================
function buildCone(root, x, z, yaw = 0.2) {
  const M = MATS();
  const group = new THREE.Group();
  group.position.set(x, LOT + 0.004, z);
  group.rotation.y = yaw;
  const k = new Kit({ outline: 0.85 });
  const orange = toon('#ff7a3e', { e: '#3a1408', ei: 0.3 });
  const orangeDeep = toon('#e05f2c');
  const white = toon('#f2ead8', { e: '#3a3630', ei: 0.35 });
  // rubber base (rounded square)
  k.box(M.inkDeep, 0.36, 0.032, 0.36, 0, 0.016, 0, { outline: 0.7 });
  k.box(M.rubber, 0.34, 0.024, 0.34, 0, 0.038, 0, { outline: 0.5 });
  k.box(orangeDeep, 0.2, 0.02, 0.2, 0, 0.052, 0, { outline: 0.4 });
  // cone body
  const prof = [[0.13, 0.05], [0.115, 0.11], [0.088, 0.2], [0.062, 0.32], [0.042, 0.42], [0.03, 0.475]];
  k.add(orange, new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 18), 0, 0, 0, { outline: 0.85 });
  k.cyl(orangeDeep, 0.024, 0.034, 0.03, 0, 0.485, 0, { seg: 14, outline: 0.5 });
  // white bands
  k.cyl(white, 0.097, 0.112, 0.062, 0, 0.165, 0, { seg: 18, outline: 0.5 });
  k.cyl(white, 0.06, 0.074, 0.05, 0, 0.34, 0, { seg: 18, outline: 0.5 });
  // wet highlight
  k.box(toon('#ffd0b0', { e: '#5a2a14', ei: 0.4 }), 0.012, 0.28, 0.02, -0.07, 0.26, 0.055, { rz: 0.16, outline: 0 });
  group.add(k.finalize());
  // reflective glint
  group.add(texPlane(makeCanvasTexture(128, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,248,220,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }), 0.17, 0.05, { x: 0, y: 0.168, z: 0.1, blending: 'add', opacity: 0.7 }));
  root.add(group);
  addBlob(root, 0.56, 0.56, x, LOT + 0.007, z, 0.55);
}

// ===========================================================================
// Parking sign
// ===========================================================================
function makeParkingSignCanvas() {
  return makeCanvasTexture(512, 620, (ctx, w, h) => {
    rr(ctx, 0, 0, w, h, 44, '#2f70c8', '#e8f0fb', 14);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(6,20,50,0.35)');
    rr(ctx, 8, 8, w - 16, h - 16, 38, g);
    rr(ctx, 24, 24, w - 48, h - 48, 28, null, 'rgba(255,255,255,0.4)', 4);
    label(ctx, 'P', w / 2, 262, { font: "800 250px 'Segoe UI', 'Arial', sans-serif", fill: '#fff8ea', align: 'center' });
    label(ctx, '駐車場', w / 2, 380, { font: "700 84px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#fff8ea', align: 'center', spacing: 8 });
    rr(ctx, 88, 408, w - 176, 70, 35, '#ffd76a');
    label(ctx, 'お客様専用', w / 2, 455, { font: "700 42px 'Yu Gothic', sans-serif", fill: '#1c3a6e', align: 'center', spacing: 4 });
    // car icon + arrow
    ctx.save(); ctx.translate(w / 2 - 26, 528);
    ctx.fillStyle = '#fff4dc';
    ctx.beginPath(); ctx.roundRect(-46, -16, 92, 30, 10); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-30, -32, 60, 22, 10); ctx.fill();
    ctx.fillStyle = '#1c4a9e'; ctx.beginPath(); ctx.roundRect(-22, -27, 44, 12, 5); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(-26, 16, 11, 0, Math.PI * 2); ctx.arc(26, 16, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    label(ctx, '2台', w / 2 + 80, 548, { font: "700 36px 'Yu Gothic', sans-serif", fill: '#ffd76a', align: 'center' });
    label(ctx, 'AMAYADORI MART', w / 2, 590, { font: "800 24px 'Segoe UI', sans-serif", fill: 'rgba(255,244,220,0.78)', align: 'center', spacing: 5 });
    drops(ctx, [[438, 78, 10, 0.25], [466, 114, 6, 0.25], [60, 96, 7, 0.25]], 'rgba(255,255,255,0.4)');
  }, { anisotropy: 8 });
}

function buildParkingSign(root, x, z, yaw) {
  const M = MATS();
  const group = new THREE.Group();
  group.position.set(x, WALK, z);
  group.rotation.y = yaw;
  const k = new Kit({ outline: 0.8 });
  k.cyl(M.gray, 0.13, 0.15, 0.07, 0, 0.035, 0, { seg: 16, outline: 0.7 });
  k.cyl(M.metalDark, 0.028, 0.032, 1.42, 0, 0.75, 0, { seg: 12, outline: 0.65 });
  k.cyl(M.metalDark, 0.04, 0.04, 0.05, 0, 1.0, 0, { seg: 12, outline: 0.5 });
  k.box(M.inkDeep, 0.41, 0.50, 0.035, 0, 1.32, 0.01, { outline: 0.85 });
  k.box(M.cream, 0.43, 0.04, 0.05, 0, 1.585, 0.015, { outline: 0.6 });
  k.sph(M.metalDark, 0.035, 0, 1.63, 0.01, { ws: 12, hs: 8, outline: 0.55 });
  // small star / cap accent
  k.box(M.coral, 0.06, 0.06, 0.02, 0, 1.63, 0.035, { outline: 0.4 });
  group.add(k.finalize());
  group.add(texPlane(makeParkingSignCanvas(), 0.38, 0.46, { x: 0, y: 1.32, z: 0.031, emissive: 0.9, polygonOffset: false }));
  root.add(group);
  addBlob(root, 0.56, 0.5, x, WALK + 0.007, z + 0.02, 0.55);
}

// ===========================================================================
// Hydrangea & small potted plants
// ===========================================================================
function buildHydrangea(root, x, z, yaw = 0) {
  const M = MATS();
  const group = new THREE.Group();
  group.position.set(x, WALK, z);
  group.rotation.y = yaw;
  const k = new Kit({ outline: 0.6 });
  const terra = toon('#b5653f');
  const terraDeep = terra;
  const soil = toon('#3a2c24');
  const leafA = toon('#3f7f5c');
  const leafB = toon('#5a9a6e');
  const leafC = toon('#2f6a52');
  const stem = leafC;
  // saucer + pot
  k.cyl(terraDeep, 0.18, 0.19, 0.03, 0, 0.015, 0, { seg: 20, outline: 0.6 });
  k.add(terra, new THREE.LatheGeometry([[0.13, 0.02], [0.155, 0.05], [0.185, 0.24], [0.195, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), 22), 0, 0, 0, { outline: 0.75 });
  k.torus(terra, 0.194, 0.022, 0, 0.325, 0, { rx: Math.PI / 2, rs: 8, ts: 24, outline: 0.7 });
  k.cyl(soil, 0.175, 0.175, 0.02, 0, 0.318, 0, { seg: 20, outline: 0.3 });
  // cream band
  k.torus(toon('#f2e6c8'), 0.184, 0.008, 0, 0.22, 0, { rx: Math.PI / 2, rs: 5, ts: 24, outline: 0.25 });

  // stems + leaf clusters
  const heads = [
    { x: 0.02, y: 0.78, z: 0.02, r: 0.135, c: 0 },
    { x: -0.17, y: 0.67, z: 0.08, r: 0.115, c: 1 },
    { x: 0.18, y: 0.69, z: -0.04, r: 0.12, c: 2 },
    { x: 0.02, y: 0.6, z: -0.17, r: 0.105, c: 0 },
    { x: -0.13, y: 0.58, z: -0.12, r: 0.095, c: 2 },
  ];
  for (const hd of heads) {
    k.tube(stem, [[0, 0.32, 0], [hd.x * 0.4, 0.46, hd.z * 0.4], [hd.x * 0.85, hd.y - 0.12, hd.z * 0.85], [hd.x, hd.y - 0.04, hd.z]], 0.011, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.35 });
  }
  // leaves (flattened ellipsoids)
  const leafDefs = [
    [-0.24, 0.5, 0.06, 0.6, 0.3, leafA], [0.24, 0.52, 0.04, -0.55, 0.4, leafB],
    [-0.15, 0.44, -0.14, 0.9, 0.2, leafC], [0.17, 0.44, 0.15, -0.9, 0.25, leafA],
    [0.02, 0.48, 0.24, 0.1, 0.5, leafB], [0.05, 0.46, -0.24, 0.15, 0.55, leafC],
    [-0.26, 0.6, -0.06, 0.4, 0.7, leafB], [0.26, 0.62, -0.08, -0.35, 0.65, leafC],
    [-0.1, 0.4, 0.2, 0.2, 0.25, leafA], [0.12, 0.39, -0.2, -0.2, 0.3, leafB],
  ];
  for (const [lx, ly, lz, rx, rz, mat] of leafDefs) {
    k.sph(mat, 1, lx, ly, lz, { sx: 0.105, sy: 0.022, sz: 0.062, rx, rz, ws: 10, hs: 7, outline: 0.45 });
  }
  // flower heads: base + florets
  const flowerCols = [toon('#7b93e0'), toon('#9a83dd'), toon('#e69bc2')];
  const flowerHi = [toon('#a9bbf0'), toon('#a9bbf0'), toon('#a9bbf0')];
  for (const hd of heads) {
    const mat = flowerCols[hd.c], hi = flowerHi[hd.c];
    k.sph(mat, hd.r * 0.86, hd.x, hd.y, hd.z, { sy: 0.82, ws: 14, hs: 10, outline: 0.55 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + hd.x * 3;
      const rr2 = hd.r * (0.68 + (i % 3) * 0.1);
      const fx = hd.x + Math.cos(a) * rr2, fz = hd.z + Math.sin(a) * rr2 * 0.9;
      const fy = hd.y + (i % 2 ? 0.02 : -0.04);
      k.sph(i % 3 === 0 ? hi : mat, 0.042, fx, fy, fz, { ws: 9, hs: 6, outline: 0.4 });
    }
    // top florets
    k.sph(hi, 0.05, hd.x + 0.02, hd.y + hd.r * 0.62, hd.z + 0.02, { ws: 9, hs: 6, outline: 0.42 });
    k.sph(mat, 0.046, hd.x - 0.06, hd.y + hd.r * 0.48, hd.z - 0.04, { ws: 9, hs: 6, outline: 0.4 });
  }
  group.add(k.finalize());
  root.add(group);
  addBlob(root, 0.72, 0.68, x, WALK + 0.007, z + 0.03, 0.55);
  root.add(lightPool('#ffc47e', 1.1, 0.9, x + 0.1, WALK + 0.011, z + 0.1, 0.14, { renderOrder: 3 }));
}

function buildSmallPot(root, x, z, yaw = 0) {
  const group = new THREE.Group();
  group.position.set(x, WALK, z);
  group.rotation.y = yaw;
  const k = new Kit({ outline: 0.6 });
  const terra = toon('#c07048');
  const terraDeep = toon('#96502f');
  const soil = toon('#3a2c24');
  k.cyl(terraDeep, 0.125, 0.135, 0.025, 0, 0.012, 0, { seg: 18, outline: 0.55 });
  k.add(terra, new THREE.LatheGeometry([[0.095, 0.02], [0.12, 0.06], [0.145, 0.2], [0.15, 0.25]].map(([r, y]) => new THREE.Vector2(r, y)), 18), 0, 0, 0, { outline: 0.7 });
  k.torus(terra, 0.148, 0.018, 0, 0.252, 0, { rx: Math.PI / 2, rs: 7, ts: 20, outline: 0.65 });
  k.cyl(soil, 0.132, 0.132, 0.018, 0, 0.246, 0, { seg: 18, outline: 0.3 });
  // bushy plant: leaves + tiny flowers
  const leafA = toon('#4f8f6b'), leafB = toon('#6fae7c'), leafC = toon('#376f5a');
  const leaves = [
    [0, 0.4, 0, 0.125, 0.03, 0.09, 0.1, 0.3, leafA],
    [-0.13, 0.36, 0.03, 0.1, 0.026, 0.065, 0.3, 0.7, leafB],
    [0.13, 0.37, -0.02, 0.1, 0.026, 0.065, -0.2, -0.6, leafC],
    [0.02, 0.34, 0.13, 0.095, 0.024, 0.06, 0.5, 0.15, leafA],
    [-0.03, 0.35, -0.13, 0.095, 0.024, 0.06, -0.45, 0.2, leafB],
    [0.08, 0.46, 0.06, 0.085, 0.024, 0.055, 0.25, -0.4, leafC],
    [-0.08, 0.47, -0.04, 0.08, 0.024, 0.05, -0.2, 0.45, leafA],
  ];
  for (const [lx, ly, lz, sx, sy, sz, rx, rz, mat] of leaves) {
    k.sph(mat, 1, lx, ly, lz, { sx, sy, sz, rx, rz, ws: 10, hs: 7, outline: 0.45 });
  }
  // stems + little flowers
  const stemM = toon('#4a7a4e');
  const flowerY = toon('#f6d06a');
  const flowerW = toon('#fff4dc');
  const flowerO = toon('#ffb04a');
  for (const [sx, sz] of [[0.05, 0.03], [-0.07, 0.02], [0.0, -0.06], [-0.03, 0.08]]) {
    k.tube(stemM, [[0, 0.26, 0], [sx * 0.4, 0.34, sz * 0.4], [sx, 0.46, sz]], 0.007, 0, 0, 0, { tubular: 6, radial: 5, outline: 0.3 });
    k.sph(sx > 0 ? flowerY : flowerW, 0.045, sx, 0.48, sz, { ws: 10, hs: 7, outline: 0.5 });
    k.sph(flowerO, 0.022, sx, 0.485, sz + 0.035, { ws: 8, hs: 5, outline: 0.35 });
  }
  group.add(k.finalize());
  root.add(group);
  addBlob(root, 0.5, 0.46, x, WALK + 0.007, z + 0.02, 0.5);
}

// ===========================================================================
// Crates + cardboard near the notice board / left corner
// ===========================================================================
function makeCardboardPrintCanvas() {
  return makeCanvasTexture(512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#b98f5e'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,230,190,0.18)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,40,20,0.3)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // tape
    ctx.fillStyle = 'rgba(230,216,180,0.9)'; ctx.fillRect(w / 2 - 26, 0, 52, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(w / 2 - 26, 0, 12, h);
    // print
    drawUmbrellaMark(ctx, 96, 94, 48, { badge: '#166a6b', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
    label(ctx, 'あまやどり', 160, 92, { font: "700 56px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#166a6b', spacing: 3 });
    label(ctx, 'AMAYADORI MART', 164, 132, { font: "800 23px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 4 });
    label(ctx, '取扱注意', 60, 232, { font: "700 54px 'Yu Gothic', sans-serif", fill: '#5a3a22', spacing: 6 });
    label(ctx, 'FRAGILE ・ 雨に濡れやすいのでご注意ください', 62, 274, { font: "700 20px 'Yu Gothic', sans-serif", fill: '#6a4a2a' });
    // arrows up
    for (const ax of [420, 456]) {
      ctx.fillStyle = 'rgba(90,60,34,0.75)';
      ctx.beginPath(); ctx.moveTo(ax, 188); ctx.lineTo(ax + 13, 208); ctx.lineTo(ax + 5, 208); ctx.lineTo(ax + 5, 240); ctx.lineTo(ax - 5, 240); ctx.lineTo(ax - 5, 208); ctx.lineTo(ax - 13, 208); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(90,60,34,0.6)'; ctx.fillRect(430, 252, 32, 6);
    // worn edges
    ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 10; ctx.strokeRect(0, 0, w, h);
    drops(ctx, [[380, 112, 8, 0.2], [402, 144, 5, 0.2]], 'rgba(90,60,34,0.4)');
  }, { anisotropy: 8 });
}

function makeCrateLabelCanvas() {
  return makeCanvasTexture(384, 120, (ctx, w, h) => {
    rr(ctx, 3, 3, w - 6, h - 6, 16, '#f6ecd4', '#1a6f70', 6);
    drawUmbrellaMark(ctx, 52, 60, 34, { badge: '#1a6f70', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
    label(ctx, 'あまやどり', 98, 62, { font: "700 44px 'Yu Gothic', sans-serif", fill: '#11545a', spacing: 3 });
    label(ctx, 'FRESH DRINKS', 100, 94, { font: "800 20px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 3 });
  }, { anisotropy: 8 });
}

function addCrate(k, mats, cx, cy, cz, w, h, d) {
  const { main, rim, dark } = mats;
  k.box(dark, w - 0.05, h - 0.04, d - 0.05, cx, cy, cz, { outline: 0 });
  k.box(main, w, 0.03, d, cx, cy - h / 2 + 0.015, cz, { outline: 0.6 });
  for (const sz of [-1, 1]) {
    k.box(main, w, 0.06, 0.024, cx, cy - h / 2 + 0.065, cz + sz * (d / 2 - 0.012), { outline: 0.55 });
    k.box(main, w, 0.06, 0.024, cx, cy - h / 2 + 0.155, cz + sz * (d / 2 - 0.012), { outline: 0.55 });
    k.box(rim, w + 0.01, 0.042, 0.034, cx, cy + h / 2 - 0.026, cz + sz * (d / 2 - 0.012), { outline: 0.55 });
  }
  for (const sx of [-1, 1]) {
    k.box(main, 0.024, h, d, cx + sx * (w / 2 - 0.012), cy, cz, { outline: 0.55 });
    k.box(dark, 0.034, 0.06, 0.14, cx + sx * (w / 2 - 0.006), cy + 0.03, cz, { outline: 0 });
  }
}

function buildCrateStack(root) {
  const M = MATS();
  const group = new THREE.Group();
  group.name = 'crates-cardboard';
  group.position.set(-8.38, WALK, 0.68);
  group.rotation.y = 0.22;
  const k = new Kit({ outline: 0.8 });
  const tealMain = toon('#1f7d80'), tealRim = toon('#2fa39e'), dark = toon('#0e1a22');
  const coralMain = toon('#e0603f'), coralRim = toon('#ff8a63');
  const capM = toon('#f2dca8');
  // teal crate bottom + coral crate top (slightly offset)
  addCrate(k, { main: tealMain, rim: tealRim, dark }, 0, 0.15, 0, 0.44, 0.28, 0.34);
  addCrate(k, { main: coralMain, rim: coralRim, dark }, 0.02, 0.44, -0.01, 0.42, 0.26, 0.32);
  // bottle tops inside top crate
  const bottleW = toon('#5f8a4e'), bottleA = toon('#b97a3e');
  for (const [bx, bz, col] of [[-0.12, 0.03, bottleW], [-0.035, -0.05, bottleA], [0.055, 0.045, bottleW], [0.13, -0.03, bottleW], [0.0, 0.075, bottleA]]) {
    k.cyl(col, 0.03, 0.035, 0.14, 0.02 + bx, 0.615, -0.01 + bz, { seg: 10, outline: 0.45 });
    k.cyl(capM, 0.018, 0.022, 0.03, 0.02 + bx, 0.70, -0.01 + bz, { seg: 8, outline: 0.4 });
  }
  // cardboard boxes beside
  const kraft = toon('#b98f5e'), kraftDark = kraft, tape = toon('#e6d8b4');
  k.box(kraft, 0.46, 0.34, 0.40, 0.36, 0.17, 0.06, { outline: 0.85 });
  k.box(tape, 0.07, 0.012, 0.40, 0.36, 0.346, 0.06, { outline: 0 });
  k.box(kraftDark, 0.40, 0.05, 0.32, 0.36, 0.37, 0.07, { ry: 0.05, outline: 0.65 });
  k.box(tape, 0.06, 0.008, 0.32, 0.36, 0.398, 0.07, { ry: 0.05, outline: 0 });
  // flat folded cardboard leaning at the crate side
  k.box(kraftDark, 0.05, 0.52, 0.36, -0.30, 0.28, 0.12, { rz: 0.26, outline: 0.7 });
  k.box(kraft, 0.035, 0.46, 0.32, -0.315, 0.28, 0.12, { rz: 0.26, outline: 0.55 });
  group.add(k.finalize());

  // printed labels
  const cardTex = makeCardboardPrintCanvas();
  const crateLabel = makeCrateLabelCanvas();
  group.add(texPlane(cardTex, 0.40, 0.265, { x: 0.36, y: 0.18, z: 0.262, emissive: 0.82, polygonOffset: false }));
  group.add(texPlane(cardTex, 0.36, 0.24, { x: 0.592, y: 0.18, z: 0.06, ry: Math.PI / 2, emissive: 0.8, polygonOffset: false }));
  group.add(texPlane(crateLabel, 0.27, 0.085, { x: 0.02, y: 0.475, z: 0.164, emissive: 0.82, polygonOffset: false }));
  group.add(texPlane(crateLabel, 0.29, 0.09, { x: 0.0, y: 0.21, z: 0.183, emissive: 0.82, polygonOffset: false }));
  root.add(group);
  addBlob(root, 1.0, 0.9, -8.26, WALK + 0.007, 0.72, 0.55);
}

// ===========================================================================
// Fallen leaves
// ===========================================================================
function buildLeaves(root) {
  const k = new Kit({ outline: 0 });
  const mats = [toon('#c98a3e'), toon('#e8a04e'), toon('#b5643a'), toon('#8f9a4e')];
  const spots = [
    [-10.3, 4.92, 0.164, 0.5, 0], [-9.82, 4.56, 0.164, 2.1, 1], [-9.36, 3.74, 0.164, 1.2, 2],
    [-9.14, 3.34, 0.166, 2.8, 3], [-11.14, 4.62, 0.166, 0.2, 0], [-10.66, 5.02, 0.166, 1.7, 1],
    [-9.6, 5.16, 0.168, 2.4, 4], [-10.88, 3.12, 0.164, 0.9, 2], [-8.94, 1.2, 0.164, 1.4, 3], [-8.5, 1.5, 0.164, 0.7, 4],
    [-2.12, 2.08, 0.164, 0.7, 0], [-1.32, 2.34, 0.164, 2.6, 1], [-2.04, 1.44, 0.164, 1.5, 3],
    [0.56, 1.62, 0.164, 2.2, 2], [-0.02, 1.76, 0.164, 0.3, 0],
    [3.96, 2.44, 0.164, 1.1, 1], [5.17, 1.88, 0.164, 2.9, 4], [5.12, 2.5, 0.166, 0.4, 2],
    [-4.76, 3.1, 0.172, 0.8, 0], [-3.62, 2.5, 0.172, 2.0, 2], [-3.35, 3.72, 0.172, 1.3, 3],
    [-6.72, 2.42, 0.172, 2.5, 1], [-8.68, 2.34, 0.168, 0.4, 4],
  ];
  for (const [x, z, y, a, mi] of spots) {
    const geo = new THREE.ShapeGeometry(leafShape(0.105 + (mi % 2) * 0.02, 0.052));
    k.add(mats[mi % mats.length], geo, x, y, z, { rx: -Math.PI / 2 + 0.03 + (mi % 3) * 0.02, rz: a, outline: 0 });
  }
  const mesh = k.finalize();
  root.add(mesh);
}

// ===========================================================================
// Public builder
// ===========================================================================
export function buildExtras(root) {
  const M = MATS();
  const concrete = toon('#878c9a');
  const stripeTex = makeStopStripeCanvas();
  for (const ws of ANCHORS.wheelStops) buildWheelStop(root, ws.x, ws.z, concrete, stripeTex);
  buildCone(root, -3.22, 3.28, 0.28);
  buildParkingSign(root, -2.7, 2.56, 0.3);
  buildCrateStack(root);
  buildHydrangea(root, -9.46, 4.12, 0.5);
  buildSmallPot(root, -11.02, 3.32, 0.3);
  buildLeaves(root);

  // small wet puddles near the notice board / crate cluster (base paints the big pools)
  root.add(lightPool('#a9d6ff', 1.8, 1.05, -9.96, WALK + 0.011, 4.78, 0.17, { renderOrder: 3, rz: 0.46 }));
  addBlob(root, 1.55, 0.9, -9.96, WALK + 0.005, 4.78, 0.3, { color: 0x060a14 });
  root.add(lightPool('#a9d6ff', 1.0, 0.6, -8.86, WALK + 0.012, 1.18, 0.14, { renderOrder: 3 }));
}
