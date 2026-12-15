import * as THREE from 'three';
import { toon, makeCanvasTexture, makeGlowSprite } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addBlob, lightPool } from './kit.js';
import { rr, label, drop, shade } from './art-util.js';

const WALK = 0.16;
const CX = 4.33, CZ = 1.84;

function makeMatTex() {
  return makeCanvasTexture(640, 560, (ctx, w, h) => {
    ctx.fillStyle = '#b98f5e'; ctx.fillRect(0, 0, w, h);
    // corrugated kraft texture
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,230,190,0.20)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,40,20,0.28)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(90,60,30,0.18)'; ctx.lineWidth = 3;
    for (let x = 20; x < w; x += 34) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    // tape
    ctx.save(); ctx.translate(w * 0.5, 44); ctx.rotate(-0.03);
    ctx.fillStyle = 'rgba(226,212,178,0.92)'; ctx.fillRect(-120, -18, 240, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-120, -18, 240, 8);
    ctx.restore();
    // paw prints and text
    const paw = (x, y, s, col, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.62, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      for (const [dx, dy] of [[-0.66, -0.42], [-0.22, -0.72], [0.22, -0.72], [0.66, -0.42]]) { ctx.beginPath(); ctx.ellipse(dx * s, dy * s, s * 0.22, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    };
    paw(110, 420, 22, 'rgba(26,111,112,0.6)', -0.25);
    paw(520, 370, 18, 'rgba(26,111,112,0.5)', 0.3);
    paw(560, 470, 15, 'rgba(232,102,74,0.55)', 0.1);
    label(ctx, 'みかんの おうち', w / 2, 430, { font: "700 52px 'Yu Gothic', 'Meiryo', sans-serif", fill: 'rgba(58,44,30,0.82)', align: 'center', spacing: 3 });
    label(ctx, 'AMAYADORI MART', w / 2, 478, { font: "800 26px 'Segoe UI', sans-serif", fill: 'rgba(26,111,112,0.8)', align: 'center', spacing: 5 });
    // worn edge
    ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 10; ctx.strokeRect(0, 0, w, h);
  }, { anisotropy: 8 });
}

function makeSignTex() {
  return makeCanvasTexture(512, 280, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fbf2dc'); g.addColorStop(1, '#f0e3c6');
    rr(ctx, 0, 0, w, h, 26, g);
    rr(ctx, 9, 9, w - 18, h - 18, 20, null, '#1a6f70', 6);
    rr(ctx, 20, 20, w - 40, h - 40, 14, null, 'rgba(232,102,74,0.45)', 2.5);
    // paw
    ctx.save(); ctx.translate(84, 120); ctx.fillStyle = '#e8664a';
    ctx.beginPath(); ctx.ellipse(0, 16, 28, 22, 0, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy] of [[-30, -18], [-10, -32], [10, -32], [30, -18]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    label(ctx, 'みかん', 130, 150, { font: "700 112px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#11545a', spacing: 6 });
    label(ctx, '雨宿りマートの 看板猫', 134, 210, { font: "700 34px 'Yu Gothic', sans-serif", fill: '#7a5a3a', spacing: 1 });
    label(ctx, 'AMAYADORI MART ・ SHOP CAT', 134, 248, { font: "800 20px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 3 });
  }, { anisotropy: 8 });
}

export function buildCat(root) {
  const M = MATS();
  const group = new THREE.Group();
  group.name = 'cat-corner';
  const updaters = [];

  // ---------------- crate / mat / cushion / bowls / lantern (merged) ----------------
  const k = new Kit({ outline: 0.7 });
  const kraft = toon('#b98f5e');
  const kraftDark = kraft;
  const wood = toon('#a67a4e');
  const woodLight = toon('#c69a64');
  const woodDark = toon('#6f4e34');
  const coral = toon('#f2785a', { e: '#3a1a12', ei: 0.3 });
  const creamC = toon('#f6ead0');
  const teal = toon('#1f7c7b');
  const metalDark = toon('#2b3244');
  const tealMid = teal;
  const cyan = creamC;
  const kibA = toon('#c98a4e');
  const kibB = kibA;
  const bowlIn = toon('#5a4030');
  const waterMat = toon('#8fd4ec', { e: '#204050', ei: 0.5 });

  // cardboard mat (on sidewalk)
  k.box(kraft, 0.88, 0.014, 0.76, 4.38, WALK + 0.008, 1.84, { outline: 0.55 });
  k.box(kraftDark, 0.88, 0.008, 0.06, 4.38, WALK + 0.004, 2.225, { outline: 0 });
  // crate: body, dark interior, posts, slats
  k.box(woodDark, 0.56, 0.20, 0.50, CX, 0.30, CZ, { outline: 0 });
  k.box(wood, 0.60, 0.028, 0.54, CX, 0.20, CZ, { outline: 0.6 });
  k.box(woodLight, 0.63, 0.032, 0.57, CX, 0.452, CZ, { outline: 0.7 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.box(woodDark, 0.05, 0.27, 0.05, CX + sx * 0.285, 0.315, CZ + sz * 0.255, { outline: 0.55 });
  }
  for (const y of [0.235, 0.315, 0.395]) {
    k.box(woodLight, 0.60, 0.058, 0.024, CX, y, CZ + 0.263, { outline: 0.55 });
    k.box(wood, 0.60, 0.058, 0.024, CX, y, CZ - 0.263, { outline: 0.55 });
    k.box(wood, 0.022, 0.058, 0.54, CX + 0.296, y, CZ, { outline: 0.5 });
    k.box(wood, 0.022, 0.058, 0.54, CX - 0.296, y, CZ, { outline: 0.5 });
  }
  // teal metal corner brackets on the front top edge
  for (const sx of [-1, 1]) {
    k.box(teal, 0.07, 0.035, 0.03, CX + sx * 0.275, 0.415, CZ + 0.268, { outline: 0.45 });
  }
  // card back for the leaning sign (merged)
  k.box(creamC, 0.31, 0.175, 0.012, CX + 0.02, 0.272, CZ + 0.286, { rx: -0.085, outline: 0.4 });
  // cushion: cream piping layer + coral top
  k.sph(creamC, 1, CX, 0.492, CZ, { sx: 0.305, sy: 0.04, sz: 0.26, ws: 20, hs: 12, outline: 0.6 });
  k.sph(coral, 1, CX, 0.505, CZ, { sx: 0.29, sy: 0.05, sz: 0.245, ws: 20, hs: 12, outline: 0.7 });
  // cushion tuft buttons
  k.sph(creamC, 0.014, CX - 0.17, 0.545, CZ + 0.12, { ws: 8, hs: 6, outline: 0 });
  k.sph(creamC, 0.014, CX + 0.17, 0.545, CZ - 0.13, { ws: 8, hs: 6, outline: 0 });
  // teal blanket corner tucked over the cushion
  k.box(teal, 0.16, 0.02, 0.18, CX - 0.20, 0.535, CZ - 0.15, { ry: 0.3, rz: 0.08, outline: 0.55 });
  k.box(cyan, 0.15, 0.014, 0.05, CX - 0.205, 0.545, CZ - 0.075, { ry: 0.3, outline: 0.35 });

  // food bowl (left-front) + water bowl
  const bowlAt = (x, z, bowlMat, rimMat, water) => {
    const prof = [[0.028, 0.0], [0.052, 0.006], [0.064, 0.022], [0.07, 0.052], [0.064, 0.064]];
    k.add(bowlMat, new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 18), x, WALK + 0.016, z, { outline: 0.55 });
    k.torus(rimMat, 0.064, 0.007, x, WALK + 0.08, z, { rx: Math.PI / 2, rs: 6, ts: 18, outline: 0.4 });
    k.cyl(water ? waterMat : bowlIn, 0.056, 0.056, 0.008, x, WALK + 0.072, z, { seg: 18, outline: 0 });
  };
  bowlAt(4.735, 1.735, creamC, tealMid, false);
  bowlAt(4.735, 1.945, tealMid, creamC, true);
  // kibble in food bowl
  for (let i = 0; i < 7; i++) {
    const ang = i * 0.9, r = 0.02 + (i % 3) * 0.012;
    k.sph(i % 2 ? kibA : kibB, 0.012, 4.735 + Math.cos(ang) * r, WALK + 0.083, 1.735 + Math.sin(ang) * r, { ws: 7, hs: 5, outline: 0 });
  }
  // lantern (mini, warm) at front-left of mat
  const lx = 4.075, lz = 2.14, ly = WALK + 0.024;
  k.cyl(metalDark, 0.05, 0.056, 0.022, lx, ly + 0.011, lz, { seg: 14, outline: 0.5 });
  k.cyl(metalDark, 0.034, 0.048, 0.028, lx, ly + 0.15, lz, { seg: 14, outline: 0.5 });
  k.cyl(metalDark, 0.022, 0.032, 0.018, lx, ly + 0.172, lz, { seg: 12, outline: 0.45 });
  k.torus(metalDark, 0.032, 0.006, lx, ly + 0.2, lz, { rx: Math.PI / 2, rs: 6, ts: 16, outline: 0.35 });
  // lantern glass (emissive warm)
  const glassMat = toon('#ffd98a', { e: '#ffb347', ei: 0.7 });
  k.cyl(glassMat, 0.038, 0.042, 0.105, lx, ly + 0.085, lz, { seg: 14, outline: 0.45 });
  // cage ribs
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4;
    k.box(metalDark, 0.007, 0.12, 0.007, lx + Math.cos(a) * 0.041, ly + 0.085, lz + Math.sin(a) * 0.041, { ry: -a, outline: 0 });
  }
  // little "P" paw-sign? no; small enamel mug on mat corner
  k.cyl(creamC, 0.036, 0.032, 0.065, 4.71, WALK + 0.055, 2.13, { seg: 14, outline: 0.5 });
  k.torus(creamC, 0.028, 0.007, 4.748, WALK + 0.055, 2.13, { rz: 0.2, rs: 5, ts: 12, outline: 0.35 });
  group.add(k.finalize());

  // mat artwork plane on top
  group.add(texPlane(makeMatTex(), 0.84, 0.72, { x: 4.38, y: WALK + 0.0165, z: 1.84, rx: -Math.PI / 2, emissive: 0.72 }));

  // sign card leaning on crate front
  const sign = texPlane(makeSignTex(), 0.30, 0.165, { x: CX + 0.02, y: 0.275, z: CZ + 0.299, rx: -0.085, emissive: 0.86 });
  group.add(sign);

  // ---------------- cat ----------------
  const cat = new THREE.Group();
  cat.name = 'cat';
  cat.position.set(CX + 0.02, 0.552, CZ + 0.01);
  cat.rotation.y = 0.42;
  const catCream = toon('#f6e7cc', { e: '#33271a', ei: 0.5 });
  const catOrange = toon('#ee9c57', { e: '#3a2210', ei: 0.45 });
  const catInk = toon('#3b3140', { e: '#0e0c14', ei: 0.3 });
  const catPink = toon('#f2a6a8', { e: '#3a1a1a', ei: 0.35 });
  const catWhite = toon('#fff8ea', { e: '#3a3428', ei: 0.4 });
  const eyelash = toon('#2a2433');

  // body kit (static base; breathing scales group)
  const bodyGroup = new THREE.Group();
  const bk = new Kit({ outline: 0.68 });
  bk.sph(catCream, 1, 0, 0.10, -0.045, { sx: 0.175, sy: 0.10, sz: 0.185, ws: 22, hs: 14 });
  // calico patches
  bk.sph(catOrange, 1, -0.035, 0.155, -0.085, { sx: 0.115, sy: 0.062, sz: 0.112, ws: 18, hs: 12, outline: 0.4 });
  bk.sph(catInk, 1, 0.088, 0.135, -0.135, { sx: 0.078, sy: 0.07, sz: 0.088, ws: 18, hs: 12, outline: 0.4 });
  bk.sph(catOrange, 1, -0.09, 0.118, 0.05, { sx: 0.065, sy: 0.068, sz: 0.062, ws: 16, hs: 10, outline: 0.4 });
  bk.sph(catInk, 1, 0.135, 0.075, -0.06, { sx: 0.05, sy: 0.05, sz: 0.06, ws: 14, hs: 10, outline: 0.35 });
  // tucked front paws
  bk.sph(catCream, 1, -0.068, 0.043, 0.188, { sx: 0.05, sy: 0.04, sz: 0.075, ws: 14, hs: 10 });
  bk.sph(catCream, 1, 0.072, 0.043, 0.183, { sx: 0.05, sy: 0.04, sz: 0.075, ws: 14, hs: 10 });
  bk.sph(catOrange, 1, 0.085, 0.07, 0.168, { sx: 0.035, sy: 0.028, sz: 0.05, ws: 12, hs: 8, outline: 0.35 });
  bodyGroup.add(bk.finalize());
  cat.add(bodyGroup);

  // head group (bobs slightly)
  const headGroup = new THREE.Group();
  headGroup.position.set(0.018, 0.055, 0.148);
  const hk = new Kit({ outline: 0.68 });
  hk.sph(catCream, 0.10, 0, 0.095, 0, { sx: 1.05, sy: 0.95, sz: 0.98, ws: 22, hs: 14 });
  // orange head patch
  hk.sph(catOrange, 1, -0.048, 0.155, 0.028, { sx: 0.055, sy: 0.038, sz: 0.052, ws: 16, hs: 10, outline: 0.35 });
  // ears
  hk.add(catInk, new THREE.ConeGeometry(0.038, 0.078, 12), -0.062, 0.188, -0.012, { rz: 0.26, rx: 0.1, outline: 0.6 });
  hk.add(catOrange, new THREE.ConeGeometry(0.038, 0.078, 12), 0.064, 0.188, -0.018, { rz: -0.24, rx: 0.1, outline: 0.6 });
  hk.add(catPink, new THREE.ConeGeometry(0.02, 0.046, 10), -0.06, 0.182, 0.006, { rz: 0.26, rx: 0.1, outline: 0 });
  hk.add(catPink, new THREE.ConeGeometry(0.02, 0.046, 10), 0.062, 0.182, 0.0, { rz: -0.24, rx: 0.1, outline: 0 });
  // closed sleepy eyes (gentle arcs)
  const eyeGeo = new THREE.TorusGeometry(0.0185, 0.0048, 6, 14, Math.PI);
  hk.add(eyelash, eyeGeo, -0.044, 0.112, 0.088, { ry: -0.42, rz: Math.PI, outline: 0 });
  hk.add(eyelash, eyeGeo, 0.05, 0.112, 0.086, { ry: 0.42, rz: Math.PI, outline: 0 });
  // blush
  hk.sph(catPink, 1, -0.072, 0.082, 0.068, { sx: 0.019, sy: 0.011, sz: 0.008, ry: -0.5, ws: 10, hs: 6, outline: 0 });
  hk.sph(catPink, 1, 0.076, 0.082, 0.064, { sx: 0.019, sy: 0.011, sz: 0.008, ry: 0.5, ws: 10, hs: 6, outline: 0 });
  // nose
  hk.sph(catPink, 1, 0.002, 0.073, 0.1, { sx: 0.014, sy: 0.011, sz: 0.009, ws: 10, hs: 8, outline: 0.2 });
  // tiny mouth: two arcs
  const mouthGeo = new THREE.TorusGeometry(0.009, 0.0024, 5, 10, Math.PI);
  hk.add(eyelash, mouthGeo, -0.008, 0.06, 0.096, { ry: -0.1, rz: Math.PI, outline: 0 });
  hk.add(eyelash, mouthGeo, 0.012, 0.06, 0.096, { ry: 0.1, rz: Math.PI, outline: 0 });
  // whiskers (2 per side)
  for (const s of [-1, 1]) {
    for (const [dy, tilt] of [[0.012, -0.14], [-0.012, 0.14]]) {
      hk.cyl(catWhite, 0.0014, 0.0019, 0.095, s * 0.105, 0.082 + dy, 0.06, { rz: Math.PI / 2 + tilt * s, ry: s * 0.18, seg: 4, outline: 0 });
    }
  }
  headGroup.add(hk.finalize());
  cat.add(headGroup);

  // tail group (sways)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0.02, 0.062, -0.205);
  const tk = new Kit({ outline: 0.66 });
  tk.tube(catOrange, [[0, 0, 0], [0.09, 0.004, 0.01], [0.16, -0.01, 0.1], [0.168, -0.022, 0.215], [0.115, -0.02, 0.3], [0.035, -0.005, 0.325]], 0.034, 0, 0, 0, { tubular: 26, radial: 9 });
  tk.sph(catInk, 0.037, 0.035, -0.005, 0.325, { ws: 12, hs: 9, outline: 0.55 });
  tk.sph(catCream, 1, 0.168, -0.012, 0.09, { sx: 0.043, sy: 0.022, sz: 0.03, ws: 10, hs: 6, outline: 0.3 });
  tailGroup.add(tk.finalize());
  cat.add(tailGroup);

  group.add(cat);

  // lantern glow + warm point light
  const glow = makeGlowSprite('#ffc078', 0.62, 0.25, { position: [lx, ly + 0.1, lz + 0.02], renderOrder: 8 });
  group.add(glow);
  const glow2 = makeGlowSprite('#ffd9a0', 1.15, 0.06, { position: [4.3, 0.55, 2.0], renderOrder: 8 });
  group.add(glow2);

  // hero read: scale the whole corner 1.15x about the ground and shift to ~(4.5, 1.95)
  const S = 1.15;
  group.scale.setScalar(S);
  group.position.set(4.5 - S * CX, WALK * (1 - S), 1.95 - S * CZ);
  root.add(group);

  // grounding (covers the scaled footprint)
  addBlob(root, 1.36, 1.16, 4.54, WALK + 0.006, 1.97, 0.52);
  root.add(lightPool('#ffc47e', 1.22, 1.0, 4.54, WALK + 0.011, 2.0, 0.055, { renderOrder: 3 }));

  // ---------------- animation ----------------
  const baseHeadY = headGroup.position.y;
  updaters.push((t) => {
    // slow breathing, ~4 s cycle
    const b = Math.sin(t * 1.55);
    const b2 = Math.sin(t * 1.55 - 0.5);
    bodyGroup.scale.set(1 + 0.008 * b, 1 + 0.035 * b, 1 + 0.01 * b);
    headGroup.position.y = baseHeadY + 0.0045 * b2;
    headGroup.rotation.x = 0.014 * b2;
    headGroup.rotation.z = 0.01 * Math.sin(t * 0.78);
    tailGroup.rotation.y = 0.07 * Math.sin(t * 0.82 + 0.6);
    tailGroup.rotation.z = 0.02 * Math.sin(t * 0.82 + 1.6);
    // lantern flicker
    const f = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 0.7);
    glow.material.opacity = 0.21 + 0.05 * f;
  });

  return (t) => { for (const u of updaters) u(t); };
}
