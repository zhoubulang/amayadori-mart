import * as THREE from 'three';
import { toon, makeCanvasTexture } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addGlow, addBlob, lightPool } from './kit.js';
import { drawUmbrellaMark } from '../../../graphics/brand.js';
import { rr, label, drop } from './art-util.js';

const WALK = 0.16;

function makeWireTex() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#eef2f8'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (let x = 6; x < w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 8; y < h; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, { anisotropy: 4 });
}

function makeBagTex() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fbf2dc'); g.addColorStop(0.6, '#f3e7cb'); g.addColorStop(1, '#e7d7b6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // paper folds
    ctx.strokeStyle = 'rgba(160,135,95,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(w, 64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(38, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 26, 0); ctx.lineTo(w - 44, h); ctx.stroke();
    // teal footer band
    ctx.fillStyle = '#1a6f70'; ctx.fillRect(0, h - 104, w, 104);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, h - 112, w, 10);
    // mark
    drawUmbrellaMark(ctx, 136, 246, 86, { badge: '#1a6f70', badgeStroke: '#fff4dc', canopy: '#fff4dc', handle: '#fff4dc', drop: '#ff8a63', sparkle: '#ffd76a' });
    label(ctx, 'あまやどり', 248, 228, { font: "700 76px 'Yu Gothic', 'Meiryo', sans-serif", fill: '#11545a', spacing: 2 });
    label(ctx, 'AMAYADORI MART', 250, 284, { font: "800 30px 'Segoe UI', sans-serif", fill: '#e8664a', spacing: 5 });
    label(ctx, '雨の日も、あったか。', 252, 344, { font: "700 30px 'Yu Gothic', sans-serif", fill: '#5a6a62' });
    label(ctx, 'THANK YOU ・ またお越しください', w / 2, h - 46, { font: "700 25px 'Yu Gothic', sans-serif", fill: 'rgba(255,244,220,0.9)', align: 'center', spacing: 2 });
    drop(ctx, 448, 120, 11, '#2aa7a0', 0.2); drop(ctx, 476, 164, 7, '#ffd76a', 0.2); drop(ctx, 64, 372, 9, '#ff8a63', 0.2);
  }, { anisotropy: 8 });
}

export function buildBicycle(root) {
  const M = MATS();
  const a = ANCHORS.bicycle;
  const outer = new THREE.Group();
  outer.name = 'bicycle';
  outer.position.set(a.x, WALK, a.z);
  outer.rotation.y = 0.18;
  const lean = new THREE.Group();
  lean.rotation.x = -0.105;
  outer.add(lean);

  const k = new Kit({ outline: 0.55 });
  const frame = M.mint;
  const frameDeep = M.mintDeep;
  const cream = M.cream;
  const chrome = M.metal;
  const metal = M.metal;
  const dark = M.inkDeep;

  // ---------------- wheels ----------------
  const wheelCenters = [-0.53, 0.53];
  for (const wx of wheelCenters) {
    const wy = 0.333;
    // tire
    k.torus(M.tire, 0.298, 0.033, wx, wy, 0, { rs: 10, ts: 40, outline: 0.85 });
    // white-wall hint ring
    k.torus(M.cream, 0.272, 0.008, wx, wy, 0, { rs: 6, ts: 36, outline: 0.3 });
    // rim
    k.torus(metal, 0.262, 0.010, wx, wy, 0, { rs: 6, ts: 36, outline: 0.35 });
    // spokes (two offset sets)
    for (const zoff of [-0.014, 0.014]) {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + (zoff > 0 ? 0.13 : 0);
        const r0 = 0.03, r1 = 0.258;
        const mx = wx + Math.cos(ang) * (r0 + r1) / 2, my = wy + Math.sin(ang) * (r0 + r1) / 2;
        k.cyl(M.metal, 0.0026, 0.0026, r1 - r0, mx, my, zoff, { rz: ang - Math.PI / 2, seg: 5, outline: 0 });
      }
    }
    // hub
    k.cyl(chrome, 0.03, 0.03, 0.085, wx, wy, 0, { rx: Math.PI / 2, seg: 12, outline: 0.5 });
    k.cyl(M.metalDark, 0.016, 0.016, 0.12, wx, wy, 0, { rx: Math.PI / 2, seg: 8, outline: 0 });
    // spoke reflector (amber)
    k.box(M.amber, 0.036, 0.062, 0.014, wx + 0.155 * Math.cos(0.72), wy + 0.155 * Math.sin(0.72), 0.018, { rz: 0.72, outline: 0.35 });
    k.box(M.amber, 0.036, 0.062, 0.014, wx + 0.155 * Math.cos(2.5), wy + 0.155 * Math.sin(2.5), -0.018, { rz: 2.5, outline: 0.35 });
  }

  // ---------------- fenders ----------------
  // rear: arc from ~24° to ~196°; front: arc from ~ -8° to ~168°
  k.torus(cream, 0.345, 0.023, -0.53, 0.333, 0, { rs: 8, ts: 30, arc: 3.0, rz: 0.36, sz: 2.0, outline: 0.65 });
  k.torus(cream, 0.345, 0.023, 0.53, 0.333, 0, { rs: 8, ts: 30, arc: 3.0, rz: -0.06, sz: 2.0, outline: 0.65 });
  // fender tip caps
  k.sph(cream, 0.046, 0.53 + 0.345 * Math.cos(-0.06), 0.333 + 0.345 * Math.sin(-0.06), 0, { sx: 0.5, sy: 0.7, sz: 1.7, outline: 0.5 });
  k.sph(cream, 0.046, -0.53 + 0.345 * Math.cos(3.36), 0.333 + 0.345 * Math.sin(3.36), 0, { sx: 0.5, sy: 0.7, sz: 1.7, outline: 0.5 });
  // fender stays
  const stay = (x0, y0, x1, y1, z) => k.tube(metal, [[x0, y0, z], [x1, y1, z]], 0.005, 0, 0, 0, { tubular: 4, radial: 5, outline: 0 });
  stay(-0.53, 0.333, -0.53 + 0.345 * Math.cos(0.6), 0.333 + 0.345 * Math.sin(0.6), 0.045);
  stay(-0.53, 0.333, -0.53 + 0.345 * Math.cos(2.7), 0.333 + 0.345 * Math.sin(2.7), 0.045);
  stay(-0.53, 0.333, -0.53 + 0.345 * Math.cos(0.6), 0.333 + 0.345 * Math.sin(0.6), -0.045);
  stay(-0.53, 0.333, -0.53 + 0.345 * Math.cos(2.7), 0.333 + 0.345 * Math.sin(2.7), -0.045);
  stay(0.53, 0.333, 0.53 + 0.345 * Math.cos(0.5), 0.333 + 0.345 * Math.sin(0.5), 0.045);
  stay(0.53, 0.333, 0.53 + 0.345 * Math.cos(2.6), 0.333 + 0.345 * Math.sin(2.6), 0.045);
  stay(0.53, 0.333, 0.53 + 0.345 * Math.cos(0.5), 0.333 + 0.345 * Math.sin(0.5), -0.045);
  stay(0.53, 0.333, 0.53 + 0.345 * Math.cos(2.6), 0.333 + 0.345 * Math.sin(2.6), -0.045);
  // rear mud flap
  k.box(dark, 0.05, 0.11, 0.085, -0.862, 0.24, 0, { rz: 0.18, outline: 0.5 });
  // rear reflector
  k.box(M.red, 0.022, 0.07, 0.05, -0.878, 0.30, 0, { rz: 0.12, outline: 0.45 });
  k.box(M.cream, 0.012, 0.075, 0.055, -0.885, 0.30, 0, { rz: 0.12, outline: 0.3 });

  // ---------------- frame ----------------
  // main step-through tube (swooping)
  k.tube(frame, [[0.405, 0.705, 0], [0.36, 0.645, 0], [0.22, 0.48, 0], [0.06, 0.365, 0], [-0.10, 0.305, 0]], 0.024, 0, 0, 0, { tubular: 26, radial: 8, outline: 0.6 });
  // lower twin tube
  k.tube(frame, [[0.40, 0.63, 0], [0.24, 0.49, 0], [0.08, 0.37, 0], [-0.10, 0.30, 0]], 0.017, 0, 0, 0, { tubular: 20, radial: 7, outline: 0.55 });
  // head tube
  k.tube(frame, [[0.396, 0.60, 0], [0.415, 0.72, 0], [0.435, 0.875, 0]], 0.030, 0, 0, 0, { tubular: 12, radial: 10, outline: 0.65 });
  // headset rings
  k.cyl(chrome, 0.034, 0.034, 0.022, 0.437, 0.882, 0, { rx: 0.12, seg: 12, outline: 0.4 });
  k.cyl(chrome, 0.034, 0.034, 0.022, 0.394, 0.60, 0, { rx: 0.12, seg: 12, outline: 0.4 });
  // seat tube
  k.tube(frame, [[-0.10, 0.30, 0], [-0.17, 0.51, 0], [-0.25, 0.72, 0]], 0.023, 0, 0, 0, { tubular: 16, radial: 8, outline: 0.6 });
  // seat cluster lug
  k.cyl(frameDeep, 0.028, 0.028, 0.08, -0.244, 0.70, 0, { rx: -0.28, seg: 10, outline: 0.5 });
  // seat post
  k.tube(chrome, [[-0.25, 0.72, 0], [-0.272, 0.80, 0], [-0.288, 0.865, 0]], 0.0135, 0, 0, 0, { tubular: 6, radial: 7, outline: 0.35 });
  // chain stays
  for (const z of [-0.05, 0.05]) k.tube(frameDeep, [[-0.10, 0.30, z * 0.7], [-0.30, 0.315, z], [-0.53, 0.333, z]], 0.012, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.45 });
  // seat stays
  for (const z of [-0.042, 0.042]) k.tube(frameDeep, [[-0.25, 0.71, z * 0.7], [-0.39, 0.52, z], [-0.53, 0.335, z]], 0.011, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.45 });
  // fork crown
  k.box(cream, 0.055, 0.045, 0.135, 0.402, 0.60, 0, { outline: 0.55 });
  // fork blades
  for (const z of [-0.05, 0.05]) k.tube(frame, [[0.402, 0.60, z * 0.75], [0.45, 0.49, z], [0.505, 0.385, z], [0.53, 0.333, z]], 0.014, 0, 0, 0, { tubular: 12, radial: 7, outline: 0.5 });

  // ---------------- chain guard & drivetrain ----------------
  k.cyl(cream, 0.104, 0.104, 0.026, -0.10, 0.30, 0.078, { rx: Math.PI / 2, seg: 20, outline: 0.6 });
  k.box(cream, 0.46, 0.098, 0.024, -0.312, 0.3175, 0.078, { rz: -0.077, outline: 0.6 });
  k.cyl(chrome, 0.05, 0.05, 0.016, -0.10, 0.30, 0.098, { rx: Math.PI / 2, seg: 18, outline: 0.45 });
  k.cyl(M.red, 0.034, 0.034, 0.01, -0.10, 0.30, 0.105, { rx: Math.PI / 2, seg: 14, outline: 0.35 });
  k.cyl(cream, 0.078, 0.078, 0.02, -0.53, 0.333, 0.062, { rx: Math.PI / 2, seg: 16, outline: 0.5 });
  // right crank + pedal (near side, +Z)
  k.tube(chrome, [[-0.10, 0.30, 0.112], [0.035, 0.14, 0.112]], 0.011, 0, 0, 0, { tubular: 4, radial: 7, outline: 0.4 });
  k.box(M.inkDeep, 0.10, 0.024, 0.062, 0.042, 0.128, 0.14, { outline: 0.5 });
  k.box(M.amber, 0.062, 0.014, 0.012, 0.042, 0.128, 0.172, { outline: 0.3 });
  // left crank + pedal (far side)
  k.tube(chrome, [[-0.10, 0.30, -0.09], [-0.235, 0.452, -0.09]], 0.011, 0, 0, 0, { tubular: 4, radial: 7, outline: 0.4 });
  k.box(M.inkDeep, 0.10, 0.024, 0.062, -0.242, 0.462, -0.118, { outline: 0.5 });

  // ---------------- saddle ----------------
  k.sph(M.brown, 0.1, -0.345, 0.897, 0, { sx: 0.95, sy: 0.4, sz: 0.86, ws: 16, hs: 10, outline: 0.7 });
  k.sph(M.brown, 0.08, -0.245, 0.893, 0, { sx: 1.15, sy: 0.38, sz: 0.46, ws: 14, hs: 8, outline: 0.65 });
  k.sph(M.woodLight, 0.1, -0.36, 0.925, 0, { sx: 0.62, sy: 0.2, sz: 0.56, ws: 14, hs: 8, outline: 0 });
  // saddle rails + springs
  for (const z of [-0.035, 0.035]) {
    k.tube(chrome, [[-0.27, 0.872, z], [-0.24, 0.855, z * 0.6], [-0.2, 0.85, 0]], 0.006, 0, 0, 0, { tubular: 4, radial: 5, outline: 0 });
    k.cyl(chrome, 0.016, 0.016, 0.05, -0.35, 0.848, z, { seg: 8, outline: 0.35 });
  }

  // ---------------- handlebars ----------------
  k.tube(chrome, [[0.435, 0.88, 0], [0.425, 0.945, 0], [0.40, 1.0, 0]], 0.017, 0, 0, 0, { tubular: 8, radial: 8, outline: 0.5 });
  k.cyl(chrome, 0.026, 0.026, 0.03, 0.40, 1.005, 0, { seg: 12, outline: 0.45 });
  for (const s of [-1, 1]) {
    k.tube(chrome, [[0.40, 1.005, 0], [0.40, 1.015, 0.09 * s], [0.365, 1.022, 0.19 * s], [0.29, 1.018, 0.252 * s], [0.19, 0.998, 0.268 * s]], 0.014, 0, 0, 0, { tubular: 18, radial: 7, outline: 0.5 });
    // grip
    k.tube(M.brown, [[0.26, 1.012, 0.258 * s], [0.17, 0.997, 0.268 * s]], 0.019, 0, 0, 0, { tubular: 6, radial: 9, outline: 0.55 });
    // brake lever
    k.tube(chrome, [[0.33, 0.995, 0.235 * s], [0.275, 0.962, 0.285 * s], [0.22, 0.958, 0.29 * s]], 0.0065, 0, 0, 0, { tubular: 8, radial: 5, outline: 0 });
  }
  // bell
  k.cyl(chrome, 0.028, 0.032, 0.018, 0.40, 1.038, 0.10, { seg: 14, outline: 0.5 });
  k.sph(chrome, 0.031, 0.40, 1.048, 0.10, { sy: 0.7, ws: 14, hs: 8, outline: 0.55 });
  k.box(chrome, 0.025, 0.008, 0.03, 0.43, 1.04, 0.11, { outline: 0.35 });

  // ---------------- rear rack ----------------
  for (const z of [-0.095, 0.095]) {
    k.tube(metal, [[-0.80, 0.705, z], [-0.58, 0.712, z], [-0.36, 0.716, z]], 0.009, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.4 });
    k.tube(metal, [[-0.77, 0.70, z], [-0.68, 0.52, z * 0.7], [-0.53, 0.345, z * 0.6]], 0.007, 0, 0, 0, { tubular: 6, radial: 5, outline: 0.35 });
    k.tube(metal, [[-0.38, 0.71, z], [-0.30, 0.70, z * 0.7], [-0.25, 0.70, z * 0.45]], 0.007, 0, 0, 0, { tubular: 5, radial: 5, outline: 0.35 });
  }
  for (let i = 0; i < 6; i++) {
    k.box(chrome, 0.014, 0.012, 0.205, -0.78 + i * 0.083, 0.712, 0, { outline: 0.35 });
  }
  // rack spring clip
  k.tube(chrome, [[-0.77, 0.718, -0.075], [-0.70, 0.752, -0.06], [-0.66, 0.752, 0.06], [-0.72, 0.72, 0.075]], 0.006, 0, 0, 0, { tubular: 8, radial: 5, outline: 0 });
  // small cargo strap on rack
  k.box(M.red, 0.22, 0.022, 0.16, -0.62, 0.728, 0, { outline: 0.45 });
  k.box(M.cream, 0.05, 0.026, 0.166, -0.62, 0.729, 0, { outline: 0.3 });

  // ---------------- front basket frame ----------------
  const bx0 = 0.47, bx1 = 0.79, bz = 0.17, byTop = 0.952, byBot = 0.716;
  // rim
  for (const z of [-bz, bz]) k.cyl(chrome, 0.0085, 0.0085, bx1 - bx0, (bx0 + bx1) / 2, byTop, z, { rz: Math.PI / 2, seg: 7, outline: 0.45 });
  for (const x of [bx0, bx1]) k.cyl(chrome, 0.0085, 0.0085, bz * 2, x, byTop, 0, { rx: Math.PI / 2, seg: 7, outline: 0.45 });
  for (const x of [bx0, bx1]) for (const z of [-bz, bz]) {
    k.sph(chrome, 0.0105, x, byTop, z, { ws: 8, hs: 6, outline: 0.4 });
    k.cyl(chrome, 0.006, 0.006, byTop - byBot, x, (byTop + byBot) / 2, z, { seg: 6, outline: 0.35 });
  }
  // bottom rim
  for (const z of [-bz, bz]) k.cyl(chrome, 0.0065, 0.0065, bx1 - bx0, (bx0 + bx1) / 2, byBot, z, { rz: Math.PI / 2, seg: 6, outline: 0.35 });
  for (const x of [bx0, bx1]) k.cyl(chrome, 0.0065, 0.0065, bz * 2, x, byBot, 0, { rx: Math.PI / 2, seg: 6, outline: 0.35 });
  // basket brackets to handlebar + fork
  for (const z of [-0.11, 0.11]) {
    k.tube(chrome, [[0.40, 0.975, z * 0.9], [0.45, 0.96, z], [0.48, 0.952, z]], 0.0065, 0, 0, 0, { tubular: 5, radial: 5, outline: 0 });
    k.tube(chrome, [[0.50, 0.72, z], [0.52, 0.52, z * 0.8], [0.53, 0.36, z * 0.5]], 0.006, 0, 0, 0, { tubular: 6, radial: 5, outline: 0 });
  }

  // ---------------- shopping bag in basket ----------------
  k.box(M.cream, 0.205, 0.225, 0.215, 0.61, 0.838, -0.01, { outline: 0.55 });
  // handles
  for (const s of [-1, 1]) {
    k.tube(M.woodLight, [[0.56, 0.947, 0.085 * s], [0.57, 1.015, 0.075 * s], [0.625, 1.035, 0.02 * s], [0.665, 1.01, 0.07 * s], [0.665, 0.947, 0.085 * s]], 0.007, 0, 0, 0, { tubular: 10, radial: 5, outline: 0.3 });
  }
  // baguette
  k.cyl(M.amberDeep, 0.028, 0.033, 0.3, 0.695, 0.99, 0.055, { rz: 0.34, rx: 0.24, seg: 10, outline: 0.45 });
  k.sph(M.woodLight, 0.03, 0.646, 1.127, 0.091, { sx: 0.9, sy: 0.9, sz: 0.9, outline: 0.35 });
  // leek greens
  for (const [dx, dz, tilt] of [[-0.03, -0.06, -0.18], [0.0, -0.04, -0.08], [0.03, -0.07, 0.05]]) {
    k.cyl(M.leafLime, 0.008, 0.012, 0.26, 0.575 + dx, 1.045, -0.035 + dz, { rz: tilt, rx: -0.28, seg: 6, outline: 0.3 });
    k.cyl(M.leaf, 0.011, 0.014, 0.13, 0.575 + dx, 0.94, -0.035 + dz, { rz: tilt, rx: -0.28, seg: 6, outline: 0 });
  }

  // ---------------- front lamp ----------------
  k.cyl(chrome, 0.046, 0.05, 0.06, 0.815, 0.735, 0, { rz: Math.PI / 2, seg: 16, outline: 0.55 });
  k.cyl(chrome, 0.038, 0.05, 0.035, 0.855, 0.735, 0, { rz: Math.PI / 2, seg: 16, outline: 0.45 });
  k.cyl(chrome, 0.03, 0.036, 0.02, 0.78, 0.735, 0, { rz: Math.PI / 2, seg: 10, outline: 0.35 });

  // ---------------- kickstand ----------------
  k.tube(metal, [[-0.10, 0.30, -0.06], [-0.16, 0.19, -0.16], [-0.225, 0.075, -0.26], [-0.245, 0.035, -0.30]], 0.011, 0, 0, 0, { tubular: 10, radial: 6, outline: 0.45 });
  k.box(dark, 0.075, 0.016, 0.05, -0.248, 0.03, -0.315, { rz: 0.12, outline: 0.45 });

  const bikeMesh = k.finalize();
  lean.add(bikeMesh);

  // ---------------- textured planes: bag faces, basket wire, lamp lens ----------------
  const bagTex = makeBagTex();
  const bagF = texPlane(bagTex, 0.195, 0.215, { x: 0.61, y: 0.838, z: 0.099, emissive: 0.88 });
  const bagB = texPlane(bagTex, 0.195, 0.215, { x: 0.61, y: 0.838, z: -0.115, ry: Math.PI, emissive: 0.88 });
  lean.add(bagF, bagB);

  const wireTex = makeWireTex();
  const wireOpts = { alphaTest: 0.38, side: 'double', color: '#dde4ee', emissive: 0.92 };
  lean.add(texPlane(wireTex, 0.34, 0.226, { ...wireOpts, x: 0.792, y: 0.834, z: 0, ry: Math.PI / 2 }));
  lean.add(texPlane(wireTex, 0.34, 0.226, { ...wireOpts, x: 0.468, y: 0.834, z: 0, ry: -Math.PI / 2 }));
  lean.add(texPlane(wireTex, 0.322, 0.226, { ...wireOpts, x: 0.63, y: 0.834, z: 0.171 }));
  lean.add(texPlane(wireTex, 0.322, 0.226, { ...wireOpts, x: 0.63, y: 0.834, z: -0.171, ry: Math.PI }));
  lean.add(texPlane(wireTex, 0.322, 0.34, { ...wireOpts, x: 0.63, y: 0.717, z: 0, rx: -Math.PI / 2 }));

  // warm lens
  const lensMat = toon('#ffe8b8', { e: '#ffc87a', ei: 0.55 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.044, 0.012, 18), lensMat);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.874, 0.735, 0);
  lean.add(lens);

  // ---------------- grounding ----------------
  root.add(outer);
  const ang = 0.18;
  addBlob(root, 1.85, 0.72, a.x, WALK + 0.007, a.z + 0.02, 0.6, { ry: ang });
  // thin wet sheen under the wheels
  root.add(lightPool('#9fd8ff', 1.5, 0.7, a.x, WALK + 0.012, a.z + 0.02, 0.14, { renderOrder: 3 }));
}
