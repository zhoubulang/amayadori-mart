import * as THREE from 'three';
import { toon, makeCanvasTexture } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addBlob, lightPool } from './kit.js';
import { rr, label } from './art-util.js';

const WALK = 0.16;

const _canopyMats = new Map();
function canopyMat(color, opts = {}) {
  const key = color + '|' + (opts.opacity ?? 1) + '|' + (opts.flat ?? false);
  if (_canopyMats.has(key)) return _canopyMats.get(key);
  const m = toon(color, { flat: opts.flat ?? true, side: 'double', transparent: !!opts.transparent, opacity: opts.opacity ?? 1 });
  _canopyMats.set(key, m);
  return m;
}

function canopyGeo() {
  const prof = [
    [0.013, 0.13], [0.020, 0.16], [0.036, 0.24], [0.055, 0.36], [0.067, 0.48],
    [0.068, 0.56], [0.060, 0.64], [0.047, 0.70], [0.030, 0.74], [0.015, 0.76],
  ];
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 7);
}

function makeLabelTex() {
  return makeCanvasTexture(384, 150, (ctx, w, h) => {
    rr(ctx, 4, 4, w - 8, h - 8, 18, '#f6ecd4', '#1a6f70', 7);
    rr(ctx, 14, 14, w - 28, h - 28, 12, null, 'rgba(255,138,99,0.65)', 3);
    // tiny umbrella glyph
    ctx.save(); ctx.translate(62, 76);
    ctx.fillStyle = '#1a6f70';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff4dc';
    ctx.beginPath(); ctx.moveTo(-22, 4); ctx.quadraticCurveTo(-22, -22, 0, -24); ctx.quadraticCurveTo(22, -22, 22, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a6f70'; ctx.beginPath(); ctx.arc(0, 4, 22, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-10, 16, 0, 4); ctx.quadraticCurveTo(10, 16, 20, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, 22); ctx.quadraticCurveTo(0, 30, 8, 30); ctx.stroke();
    ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.moveTo(20, -26); ctx.bezierCurveTo(30, -12, 26, -2, 20, -2); ctx.bezierCurveTo(14, -2, 10, -12, 20, -26); ctx.fill();
    ctx.restore();
    label(ctx, '傘立て', 108, 92, { font: "700 62px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#11545a', spacing: 3 });
    label(ctx, 'UMBRELLA STAND', 110, 124, { font: "800 19px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 3 });
  }, { anisotropy: 8 });
}

export function buildUmbrellaStand(root) {
  const M = MATS();
  const a = ANCHORS.umbrellaStand;
  const group = new THREE.Group();
  group.name = 'umbrella-stand';
  group.position.set(a.x, WALK, a.z);
  group.rotation.y = 0.1;
  const k = new Kit({ outline: 0.75 });

  // ---------------- ceramic pot ----------------
  const potProf = [[0.115, 0.0], [0.142, 0.012], [0.154, 0.08], [0.16, 0.2], [0.17, 0.34], [0.179, 0.40]];
  k.add(M.tealDeep, new THREE.LatheGeometry(potProf.map(([r, y]) => new THREE.Vector2(r, y)), 26), 0, 0, 0);
  k.torus(M.tealDeep, 0.176, 0.02, 0, 0.405, 0, { rx: Math.PI / 2, rs: 10, ts: 28, outline: 0.75 });
  k.cyl(M.inkDeep, 0.158, 0.158, 0.02, 0, 0.405, 0, { seg: 24, outline: 0.4 });     // dark interior lid
  k.cyl(M.tealDark, 0.132, 0.142, 0.026, 0, 0.013, 0, { seg: 24, outline: 0.6 });    // foot
  k.torus(M.tealLight, 0.168, 0.006, 0, 0.345, 0, { rx: Math.PI / 2, rs: 6, ts: 28, outline: 0.3 });
  k.torus(M.cream, 0.164, 0.007, 0, 0.31, 0, { rx: Math.PI / 2, rs: 6, ts: 28, outline: 0.3 });
  // small glaze highlight panel on the side (wet sheen)
  // label plate
  k.box(M.cream, 0.2, 0.085, 0.02, 0, 0.235, 0.153, { rx: 0.1, outline: 0.6 });

  // ---------------- umbrellas ----------------
  const cand = [
    { x: -0.048, z: 0.036, rx: -0.10, rz: -0.08, ry: 0.7, color: '#ff8a63', handle: 'cream', band: 'cream', name: 'coral' },
    { x: 0.058, z: 0.022, rx: -0.05, rz: 0.14, ry: -0.5, color: '#2c3f72', handle: 'brown', band: 'cream', name: 'navy' },
    { x: 0.016, z: -0.058, rx: 0.16, rz: -0.05, ry: 2.4, color: '#ffd76a', handle: 'cream', band: 'coral', name: 'yellow' },
    { x: -0.062, z: -0.03, rx: -0.14, rz: -0.26, ry: 1.0, color: '#7fcbb8', handle: 'cream', band: 'coral', name: 'mint' },
  ];
  const capGeo = canopyGeo();
  for (const u of cand) {
    const cm = canopyMat(u.color, { flat: true });
    k.add(cm, capGeo, u.x, 0, u.z, { rx: u.rx, ry: u.ry, rz: u.rz });
    // tie band
    k.torus(u.band === 'coral' ? M.coral : M.cream, 0.066, 0.008, u.x, 0.545, u.z, { rx: Math.PI / 2, ry: u.ry, rz: 0, ts: 18, rs: 6, outline: 0.35 });
    // shaft (only the top portion shows, plus ferrule)
    k.cyl(M.metal, 0.006, 0.006, 0.66, u.x, 0.45, u.z, { seg: 6, rz: u.rz, outline: 0 });
    k.cyl(M.metal, 0.013, 0.008, 0.11, u.x, 0.07, u.z, { seg: 8, outline: 0.4 });
    k.sph(M.metal, 0.014, u.x, 0.02, u.z, { ws: 8, hs: 6, outline: 0.4 });
    // collar
    k.cyl(M.metal, 0.02, 0.016, 0.022, u.x, 0.762, u.z, { seg: 8, outline: 0.35 });
    // J handle
    k.tube(u.handle === 'brown' ? M.brown : M.cream, [
      [0, 0.77, 0], [0, 0.84, 0], [0.004, 0.878, 0], [0.022, 0.898, 0], [0.047, 0.893, 0], [0.06, 0.868, 0], [0.058, 0.838, 0],
    ], 0.0125, u.x, 0, u.z, { rx: u.rx, ry: u.ry, rz: u.rz, tubular: 16, radial: 7, outline: 0.55 });
  }

  // ---------------- clear vinyl umbrella (transparent, with ribs) ----------------
  const clear = { x: 0.0, z: 0.062, rx: 0.06, rz: 0.06, ry: 0.2 };
  const clearMat = canopyMat('#d9eff8', { flat: true, transparent: true, opacity: 0.4 });
  k.add(clearMat, capGeo, clear.x, 0, clear.z, { rx: clear.rx, ry: clear.ry, rz: clear.rz, outline: 0 });
  // white ribs visible through the vinyl
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const pts = [[0.014, 0.15], [0.036, 0.28], [0.06, 0.48], [0.058, 0.62], [0.038, 0.72]].map(([r, y]) => [Math.cos(ang) * r, y, Math.sin(ang) * r]);
    k.tube(M.cream, pts, 0.0028, clear.x, 0, clear.z, { rx: clear.rx, ry: clear.ry, rz: clear.rz, tubular: 10, radial: 4, outline: 0 });
  }
  k.torus(M.cream, 0.067, 0.0075, clear.x, 0.548, clear.z, { rx: Math.PI / 2, ts: 18, rs: 6, outline: 0.3 });
  k.cyl(M.metal, 0.006, 0.006, 0.66, clear.x, 0.45, clear.z, { seg: 6, outline: 0 });
  k.cyl(M.metal, 0.013, 0.008, 0.11, clear.x, 0.07, clear.z, { seg: 8, outline: 0.4 });
  k.sph(M.metal, 0.014, clear.x, 0.02, clear.z, { ws: 8, hs: 6, outline: 0.4 });
  k.cyl(M.metal, 0.02, 0.016, 0.022, clear.x, 0.762, clear.z, { seg: 8, outline: 0.35 });
  k.tube(M.cream, [
    [0, 0.77, 0], [0, 0.84, 0], [0.004, 0.878, 0], [0.022, 0.898, 0], [0.047, 0.893, 0], [0.06, 0.868, 0], [0.058, 0.838, 0],
  ], 0.0125, clear.x, 0, clear.z, { rx: clear.rx, ry: clear.ry, rz: clear.rz, tubular: 16, radial: 7, outline: 0.55 });

  group.add(k.finalize());

  // label
  const lbl = texPlane(makeLabelTex(), 0.19, 0.075, { x: 0, y: 0.235, z: 0.166, rx: 0.1, emissive: 0.86 });
  group.add(lbl);

  // wet base: dark puddle + cool sheen
  root.add(group);
  addBlob(root, 0.82, 0.7, a.x + 0.02, WALK + 0.006, a.z + 0.03, 0.56);
  root.add(lightPool('#a8dcff', 0.95, 0.72, a.x + 0.03, WALK + 0.011, a.z + 0.05, 0.2, { renderOrder: 3 }));
  root.add(lightPool('#ffe2b0', 0.5, 0.4, a.x - 0.1, WALK + 0.012, a.z - 0.08, 0.16, { renderOrder: 3 }));
}
