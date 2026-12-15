import * as THREE from 'three';
import { toon, makeCanvas, makeCanvasTexture, makeGlowSprite } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addGlow, addBlob, lightPool, THREE as T } from './kit.js';
import { VENDING, drawVendingFront, drawVendingHeader, drawVendingControl, drawVendingSide } from './art-vending.js';

const WALK = 0.16;

function makeTextures(kind) {
  const cfg = VENDING[kind];
  return {
    front: makeCanvasTexture(1040, 1600, (ctx, w, h) => drawVendingFront(ctx, w, h, cfg), { anisotropy: 8 }),
    header: makeCanvasTexture(1040, 208, (ctx, w, h) => drawVendingHeader(ctx, w, h, cfg), { anisotropy: 8 }),
    control: makeCanvasTexture(340, 1020, (ctx, w, h) => drawVendingControl(ctx, w, h, cfg), { anisotropy: 8 }),
    side: makeCanvasTexture(720, 1280, (ctx, w, h) => drawVendingSide(ctx, w, h, cfg), { anisotropy: 8 }),
  };
}

function sheenTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.34)');
    g.addColorStop(0.34, 'rgba(255,255,255,0)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.68, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // corner falloff (glass vignette)
    const rg = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.2, w * 0.5, h * 0.5, h * 0.78);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,10,20,0.32)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
  }, { anisotropy: 4 });
}

const _sheen = { tex: null };
function getSheen() { if (!_sheen.tex) _sheen.tex = sheenTexture(); return _sheen.tex; }

/** Soft light-glint band that sweeps across the product window (animated via texture offset). */
function makeSweepTexture() {
  const { canvas, ctx } = makeCanvas(256, 32);
  ctx.clearRect(0, 0, 256, 32);
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.22, 'rgba(255,255,255,0)');
  g.addColorStop(0.36, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.48, 'rgba(255,255,255,0.72)');
  g.addColorStop(0.52, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.78, 'rgba(255,255,255,0)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildOne(kind, zCenter, root, anim) {
  const cfg = VENDING[kind];
  const M = MATS();
  const T = makeTextures(kind);
  const group = new THREE.Group();
  group.name = 'vending-' + kind;
  group.position.set(3.13, WALK, zCenter);
  group.rotation.y = Math.PI / 2;

  const k = new Kit({ outline: 0.9 });
  const bodyMat = toon(cfg.body);
  const bodyHiMat = toon(cfg.bodyHi);

  // ---- cabinet ----
  k.box(M.inkDeep, 1.27, 0.085, 0.97, 0, 0.0425, -0.015);            // kick
  k.box(bodyMat, 1.25, 1.85, 0.95, 0, 1.0, -0.015);                   // main body
  k.box(bodyHiMat, 1.29, 0.065, 1.0, 0, 1.9525, -0.02);               // top cap
  k.box(M.cream, 1.29, 0.032, 0.05, 0, 1.932, 0.475);                 // front top trim
  k.box(M.cream, 1.29, 0.03, 0.05, 0, 0.102, 0.475);                  // front bottom trim
  k.box(M.cream, 0.045, 1.85, 0.055, -0.603, 1.005, 0.4715);          // left pillar
  k.box(M.cream, 0.045, 1.85, 0.055, 0.603, 1.005, 0.4715);           // right pillar
  // corner side trims (thin cream bands wrapping the front edges)
  k.box(M.cream, 0.03, 1.85, 0.06, -0.632, 1.005, 0.43);
  k.box(M.cream, 0.03, 1.85, 0.06, 0.632, 1.005, 0.43);
  // side kick strips
  k.box(M.inkDeep, 0.03, 0.10, 0.94, -0.63, 0.05, -0.02);
  k.box(M.inkDeep, 0.03, 0.10, 0.94, 0.63, 0.05, -0.02);

  // ---- control panel (proud box) ----
  k.box(M.metalDark, 0.278, 0.828, 0.055, 0.4225, 1.2425, 0.4845, { outline: 0.7 });
  // small 3D tactile bits
  k.cyl(M.metal, 0.015, 0.017, 0.012, 0.492, 1.049, 0.518, { rx: Math.PI / 2, seg: 14, outline: 0.5 });
  k.box(M.inkDeep, 0.15, 0.013, 0.008, 0.4225, 1.1145, 0.516, { outline: 0 });
  k.box(M.inkDeep, 0.011, 0.055, 0.008, 0.428, 1.264, 0.516, { outline: 0 });
  // coin lever tiny highlight
  k.cyl(M.cream, 0.008, 0.008, 0.008, 0.492, 1.053, 0.524, { rx: Math.PI / 2, seg: 10, outline: 0 });

  // ---- shelf lips (real 3D hints of the display rows) ----
  const lipMat = cfg.hot ? M.creamDeep : M.cream;
  k.box(lipMat, 0.82, 0.016, 0.03, -0.1475, 1.38, 0.474);
  k.box(lipMat, 0.82, 0.016, 0.03, -0.1475, 1.106, 0.474);
  k.box(lipMat, 0.82, 0.018, 0.035, -0.1475, 0.832, 0.474);
  // pickup lip (chunky 3D sill below the flap)
  k.box(M.cream, 0.5, 0.024, 0.075, -0.255, 0.222, 0.492, { outline: 0.8 });
  k.box(M.creamDeep, 0.5, 0.008, 0.06, -0.255, 0.238, 0.49, { outline: 0 });
  // pickup side cheeks
  k.box(M.cream, 0.02, 0.25, 0.06, -0.503, 0.34, 0.485, { outline: 0.7 });
  k.box(M.cream, 0.02, 0.25, 0.06, -0.007, 0.34, 0.485, { outline: 0.7 });

  // ---- back vents + power cord ----
  k.box(M.inkDeep, 0.68, 0.44, 0.035, 0, 1.32, -0.505, { outline: 0.6 });
  for (let i = 0; i < 5; i++) k.box(M.inkDeep, 0.58, 0.022, 0.02, 0, 1.16 + i * 0.08, -0.53, { outline: 0 });
  k.tube(M.inkDeep, [[-0.36, 0.34, -0.5], [-0.4, 0.12, -0.52], [-0.42, 0.025, -0.6], [-0.54, 0.02, -0.68]], 0.013, 0, 0, 0, { tubular: 12, radial: 6, outline: 0 });

  // ---- small top detail: roof vents / label ----
  k.box(bodyMat, 0.7, 0.02, 0.5, 0, 1.993, -0.04, { outline: 0.6 });
  k.box(M.metalDark, 0.2, 0.012, 0.3, -0.32, 1.998, -0.18, { outline: 0 });

  group.add(k.finalize());

  // ---- artwork planes ----
  const front = texPlane(T.front, 1.17, 1.80, { x: 0, y: 1.01, z: 0.464, emissive: 0.64 });
  front.renderOrder = 1;
  group.add(front);

  const header = texPlane(T.header, 1.12, 0.225, { x: 0, y: 1.7875, z: 0.4695, emissive: 0.78 });
  header.renderOrder = 2;
  group.add(header);

  const control = texPlane(T.control, 0.271, 0.822, { x: 0.4225, y: 1.2425, z: 0.5125, emissive: 0.62 });
  group.add(control);

  // side graphics
  const sideR = texPlane(T.side, 0.94, 1.70, { x: 0.6265, y: 1.0, z: -0.01, ry: Math.PI / 2, color: '#b9bdc8' });
  const sideL = texPlane(T.side, 0.94, 1.70, { x: -0.6265, y: 1.0, z: -0.01, ry: -Math.PI / 2, color: '#b9bdc8' });
  group.add(sideR, sideL);

  // glass sheen over the display
  const sheen = texPlane(getSheen(), 0.80, 0.81, { x: -0.1475, y: 1.24, z: 0.4755, blending: 'add', opacity: 0.85, renderOrder: 3 });
  group.add(sheen);

  // small wet highlight strip on the top front edge
  const wet = texPlane(getSheen(), 1.0, 0.22, { x: 0, y: 1.94, z: 0.47, rx: -0.5, blending: 'add', opacity: 0.5 });
  group.add(wet);

  // animated glint that sweeps across the product window (~7.5-8.6 s cycle, separate mesh so
  // batching cannot swallow it); subtle "lit machine" shimmer in motion probes.
  const sweepTex = makeSweepTexture();
  const sweepMat = new THREE.MeshBasicMaterial({ map: sweepTex, color: 0xffffff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.81), sweepMat);
  sweep.position.set(-0.1475, 1.24, 0.4705);
  sweep.renderOrder = 4;
  sweep.userData.noOutline = true;
  group.add(sweep);

  // glow sprites (local)
  const gFront = addGlow(group, cfg.hot ? '#ffd2a0' : '#c8ecff', 2.2, 0.045, 0, 1.3, 0.72, { renderOrder: 7 });
  const gHeader = addGlow(group, cfg.hot ? '#ffb070' : '#9fd8ff', 1.2, 0.065, 0, 1.93, 0.55, { renderOrder: 7 });
  anim.push({ tex: sweepTex, period: cfg.hot ? 8.6 : 7.4, phase: cfg.hot ? 0.56 : 0.12, gFront, gHeader });

  root.add(group);

  // ---- world-space grounding & light pool ----
  const ahead = 0.9;
  addBlob(root, 1.6, 1.65, 3.16 + 0.12, WALK + 0.006, zCenter, 0.58);
  // (ground light pools for the vending corner are painted by base.js)
  return group;
}

/** Small can/bottle recycling bin tucked between machine B and the 3-bin station. */
function buildCanBin(root) {
  const M = MATS();
  const group = new THREE.Group();
  group.name = 'vending-can-bin';
  group.position.set(3.30, WALK, 1.33);
  group.rotation.y = Math.PI / 2;
  const k = new Kit({ outline: 0.8 });
  k.box(M.inkDeep, 0.34, 0.07, 0.44, 0, 0.035, 0);
  k.box(M.tealDeep, 0.33, 0.46, 0.42, 0, 0.30, -0.005);
  k.box(M.teal, 0.33, 0.06, 0.42, 0, 0.505, -0.005, { outline: 0 });
  k.box(M.cream, 0.37, 0.075, 0.47, 0, 0.575, 0);            // lid
  k.box(M.creamDeep, 0.37, 0.02, 0.47, 0, 0.535, 0, { outline: 0 });
  // two round openings on top
  for (const dx of [-0.088, 0.088]) {
    k.cyl(M.inkDeep, 0.058, 0.058, 0.022, dx, 0.62, 0.0, { seg: 20, outline: 0.5 });
    k.torus(M.metal, 0.058, 0.011, dx, 0.625, 0.0, { rx: Math.PI / 2, rs: 8, ts: 20, outline: 0.45 });
    k.cyl(M.inkDeep, 0.048, 0.048, 0.006, dx, 0.629, 0.0, { seg: 18, outline: 0 });
  }
  // front label plate
  k.box(M.cream, 0.27, 0.20, 0.018, 0, 0.35, 0.216, { outline: 0.6 });
  group.add(k.finalize());
  const tex = makeCanvasTexture(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#f3e8cc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a6f70'; ctx.lineWidth = 12; ctx.strokeRect(12, 12, w - 24, h - 24);
    // simple can + bottle icons
    ctx.fillStyle = '#2f9d96'; ctx.beginPath(); ctx.roundRect(96, 120, 86, 150, 16); ctx.fill();
    ctx.fillStyle = '#fff4dc'; ctx.fillRect(96, 168, 86, 44);
    ctx.fillStyle = '#ff8a63'; ctx.fillRect(122, 96, 34, 30);
    ctx.fillStyle = '#ff8a63'; ctx.beginPath(); ctx.roundRect(268, 140, 70, 130, 20); ctx.fill();
    ctx.fillStyle = '#2f9d96'; ctx.fillRect(268, 184, 70, 42);
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.roundRect(286, 104, 34, 40, 8); ctx.fill();
    ctx.fillStyle = '#1a6f70'; ctx.font = "700 66px 'Yu Gothic', 'Meiryo', sans-serif"; ctx.textAlign = 'center';
    ctx.fillText('カン・ビン', w / 2, 340);
    ctx.fillStyle = '#e8664a'; ctx.font = "800 28px 'Segoe UI', sans-serif"; ctx.textAlign = 'center';
    ctx.fillText('RECYCLE', w / 2, 84);
    ctx.fillStyle = 'rgba(26,111,112,0.7)'; ctx.fillRect(60, 358, w - 120, 4);
  });
  const plate = texPlane(tex, 0.26, 0.195, { x: 0, y: 0.35, z: 0.226, emissive: 0.94 });
  group.add(plate);
  root.add(group);
  addBlob(root, 0.7, 0.6, 3.30 + 0.08, WALK + 0.006, 1.33, 0.45);
}

export function buildVending(root) {
  const a = ANCHORS.vendingA, b = ANCHORS.vendingB;
  const anim = [];
  buildOne('cold', a.z, root, anim);
  buildOne('hot', b.z, root, anim);
  buildCanBin(root);

  // one gentle cool point light shared by both lit fronts (warm spill pools are painted by base.js)
  const l1 = new THREE.PointLight('#d4ecff', 4.2, 4.6, 2);
  l1.position.set(4.15, 1.35, -0.08);
  root.add(l1);

  // shimmer: glint sweep + gentle header/front glow breathing (deterministic in t)
  return (t) => {
    for (const it of anim) {
      it.tex.offset.x = (((t / it.period + it.phase) % 1) + 1) % 1;
      const b1 = 0.5 + 0.5 * Math.sin(t * 0.72 + it.phase * 6.0);
      const b2 = 0.5 + 0.5 * Math.sin(t * 0.93 + it.phase * 5.0 + 1.1);
      it.gFront.material.opacity = 0.036 + 0.02 * b1;
      it.gHeader.material.opacity = 0.05 + 0.032 * b2;
    }
  };
}
