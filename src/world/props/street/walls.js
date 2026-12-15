// Boundary block walls with piers, service gates, ivy, bushes and a corner shrub.
import * as THREE from 'three';
import { toon, makeCanvasTexture, makeGlowSprite, glow } from '../../../core/materials.js';
import { MAT, Y, addBox, addCyl, addMesh, addSphere, addTube, addBlobInstances, makePlateSign, yawTo, addLeafInstances, rng } from './util.js';
import { makeWallBlockTex, makeAddressTex, makeGateSignTex, makeIvyLeafTex } from './textures.js';

const LEAF_COLS = ['#356a52', '#2c5c48', '#417a5a', '#4d8a62', '#2a5244', '#5c9469', '#3d7255', '#467e5b'];
const FLOWER_COLS = ['#efc4cf', '#f6e7c4', '#cbb8ef', '#f3b7a8'];

function scaleUV(geo, su, sv) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return geo;
}

// Foliage scattering helpers (all leaves end up in one InstancedMesh).
function ivyPatch(leaves, o) {
  const rnd = rng(o.seed ?? 1);
  const { axis, face, n, u0, u1, y0, y1, count } = o;
  const size = o.size ?? [0.11, 0.2];
  const nc = Math.max(1, Math.round((u1 - u0) / 0.85));
  const centers = [];
  for (let i = 0; i < nc; i++) {
    centers.push({ u: u0 + (u1 - u0) * ((i + 0.5) / nc + (rnd() - 0.5) * 0.18), y: y0 + (y1 - y0) * (0.3 + rnd() * 0.45), ru: 0.28 + rnd() * 0.34, ry: (y1 - y0) * (0.22 + rnd() * 0.22) });
  }
  for (let i = 0; i < count; i++) {
    let u, y;
    if (rnd() < (o.trail ?? 0.22)) {
      y = y1 - rnd() * Math.min(0.6, (y1 - y0) * 0.5);
      u = u0 + rnd() * (u1 - u0);
    } else {
      const c = centers[Math.floor(rnd() * centers.length)];
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      u = c.u + Math.cos(a) * rr * c.ru * 1.15;
      y = c.y + Math.sin(a) * rr * c.ry * 1.3;
    }
    u = Math.min(u1, Math.max(u0, u)); y = Math.min(y1, Math.max(y0, y));
    const depth = 0.018 + rnd() * rnd() * 0.13;
    const s = size[0] + rnd() * (size[1] - size[0]);
    const col = LEAF_COLS[Math.floor(rnd() * LEAF_COLS.length)];
    const baseYaw = axis === 'z' ? (n > 0 ? Math.PI / 2 : -Math.PI / 2) : (n > 0 ? 0 : Math.PI);
    leaves.push({
      x: axis === 'z' ? face + n * depth : u,
      y,
      z: axis === 'z' ? u : face + n * depth,
      rx: (rnd() - 0.5) * 0.8, ry: baseYaw + (rnd() - 0.5) * 1.0, rz: (rnd() - 0.5) * 1.6,
      s, color: col,
    });
  }
}

function bush(leaves, o) {
  const rnd = rng(o.seed ?? 7);
  const [cx, cy, cz] = o.c;
  const [rx, ry, rz] = o.r;
  for (let i = 0; i < o.count; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = Math.cbrt(rnd());
    const dx = Math.sin(ph) * Math.cos(th), dy = Math.cos(ph), dz = Math.sin(ph) * Math.sin(th);
    const s = (o.size ? o.size[0] + rnd() * (o.size[1] - o.size[0]) : 0.13 + rnd() * 0.11);
    const cols = o.cols ?? LEAF_COLS;
    leaves.push({
      x: cx + dx * rx * rr, y: cy + dy * ry * rr, z: cz + dz * rz * rr,
      rx: (rnd() - 0.5) * 1.6, ry: Math.atan2(dx, dz) + (rnd() - 0.5) * 1.1, rz: (rnd() - 0.5) * 1.8,
      s, color: cols[Math.floor(rnd() * cols.length)],
    });
  }
}

function vine(parent, pts, mat) {
  return addTube(parent, pts, 0.011, mat, { seg: 18, radial: 5 });
}

export function buildWalls() {
  const group = new THREE.Group();
  group.name = 'street-walls';
  const wallTex = makeWallBlockTex();
  const wallMat = toon('#ffffff', { map: wallTex });
  const capMat = toon('#9aa1b0');
  const pierMat = toon('#8890a2');
  const capDark = toon('#6e7586');
  const ironMat = MAT.iron;
  const gateMat = toon('#2b555a');
  const gateDark = toon('#1e3f44');
  const vineMat = toon('#3c4b3a');
  const brassMat = toon('#c9a25c');
  const leafTex = makeIvyLeafTex();
  const leaves = [];
  const HW = 0.09; // half wall thickness

  // wall panel with block texture, cap slab and outline
  function wallSeg(axis, at, from, to, top) {
    const len = Math.abs(to - from), mid = (from + to) / 2;
    const h = top - Y.walk;
    const geo = axis === 'z' ? new THREE.BoxGeometry(HW * 2, h, len) : new THREE.BoxGeometry(len, h, HW * 2);
    scaleUV(geo, len / 1.6, h / 1.6);
    const m = new THREE.Mesh(geo, wallMat);
    m.position.set(axis === 'z' ? at : mid, Y.walk + h / 2, axis === 'z' ? mid : at);
    group.add(m);
    // concrete cap
    const cw = HW * 2 + 0.07;
    const cGeo = axis === 'z' ? new THREE.BoxGeometry(cw, 0.075, len + 0.03) : new THREE.BoxGeometry(len + 0.03, 0.075, cw);
    addMesh(group, cGeo, capMat, axis === 'z' ? at : mid, top + 0.037, axis === 'z' ? mid : at);
    // damp shadow strip under the cap
    const sGeo = axis === 'z' ? new THREE.BoxGeometry(HW * 2 + 0.012, 0.05, len) : new THREE.BoxGeometry(len, 0.05, HW * 2 + 0.012);
    addMesh(group, sGeo, capDark, axis === 'z' ? at : mid, top - 0.025, axis === 'z' ? mid : at);
  }

  // pier with cap + shallow pyramid, optional number; returns top
  function pier(x, z, w, d, top) {
    addBox(group, w, top - Y.walk, d, pierMat, x, Y.walk + (top - Y.walk) / 2, z, { outline: 0.85 });
    addBox(group, w + 0.09, 0.075, d + 0.09, capMat, x, top + 0.0375, z);
    addCyl(group, 0.055, Math.min(w, d) * 0.52, 0.085, capMat, x, top + 0.115, z, { seg: 4, ry: Math.PI / 4 });
    // small recessed panel line on the street-facing side
  }

  // ── piers ──
  const P = [
    { x: -11.38, z: -11.38, w: 0.42, d: 0.42, top: 2.06 },
    { x: -11.38, z: -7.95, w: 0.34, d: 0.34, top: 1.94 },
    { x: -11.38, z: -6.85, w: 0.34, d: 0.34, top: 1.94 },
    { x: -11.38, z: -3.35, w: 0.34, d: 0.34, top: 2.02 },
    { x: -11.38, z: -0.12, w: 0.38, d: 0.38, top: 1.9 },
    { x: -7.7, z: -11.38, w: 0.36, d: 0.34, top: 2.0 },
    { x: -3.75, z: -11.38, w: 0.36, d: 0.34, top: 2.04 },
    { x: 0.35, z: -11.38, w: 0.34, d: 0.34, top: 1.94 },
    { x: 1.65, z: -11.38, w: 0.34, d: 0.34, top: 2.0 },
    { x: 3.75, z: -11.38, w: 0.34, d: 0.34, top: 2.04 },
    { x: 5.7, z: -11.38, w: 0.38, d: 0.38, top: 1.74 },
  ];
  for (const p of P) pier(p.x, p.z, p.w, p.d, p.top);

  // ── walls ──
  // left edge x≈-11.38
  wallSeg('z', -11.38, -11.38, -7.95, 1.8);
  wallSeg('z', -11.38, -6.85, -3.35, 1.9);
  wallSeg('z', -11.38, -3.35, -0.12, 1.74);
  // back edge z≈-11.38
  wallSeg('x', -11.38, -11.38, -7.7, 1.82);
  wallSeg('x', -11.38, -7.7, -3.75, 1.92);
  wallSeg('x', -11.38, -3.75, 0.35, 1.78);
  wallSeg('x', -11.38, 1.65, 3.75, 1.94);
  wallSeg('x', -11.38, 3.75, 5.7, 1.52);

  // ── steel service gates (closed) ──
  function addGate(o) {
    // local XY plane, facing local +Z. group positioned at ground, rotated to face `faceDir`.
    const g = new THREE.Group();
    const w = o.w, h = 1.56;
    g.position.set(o.x, Y.walk, o.z);
    g.rotation.y = yawTo(o.dir[0], o.dir[1]);
    group.add(g);
    const bot = 0.05;
    const yc = (y) => y;
    // frame
    const stile = 0.055;
    for (const sx of [-1, 1]) addBox(g, stile, h, stile, gateMat, sx * (w / 2 - stile / 2), bot + h / 2, 0, { outline: 0.65 });
    addBox(g, w, 0.06, 0.06, gateMat, 0, bot + h - 0.03, 0, { outline: 0.6 });
    addBox(g, w, 0.055, 0.055, gateMat, 0, bot + 0.72, 0);
    addBox(g, w - 0.06, 0.045, 0.045, gateMat, 0, bot + 0.06, 0);
    // lower solid panel
    addBox(g, w - 0.12, 0.56, 0.028, gateDark, 0, bot + 0.38, 0.008);
    // centre stile (double leaf)
    addBox(g, 0.05, h - 0.08, 0.07, gateMat, 0, bot + h / 2, 0.006);
    // vertical bars (instanced)
    const nBars = Math.max(4, Math.floor((w - 0.14) / 0.095));
    const barGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.72, 6);
    const bars = new THREE.InstancedMesh(barGeo, gateMat, nBars);
    const d = new THREE.Object3D();
    for (let i = 0; i < nBars; i++) {
      const x = -(w / 2 - 0.09) + (i / (nBars - 1)) * (w - 0.18);
      d.position.set(x, bot + 0.76 + 0.36, 0.006); d.updateMatrix(); bars.setMatrixAt(i, d.matrix);
    }
    bars.instanceMatrix.needsUpdate = true; bars.userData.noOutline = true; bars.frustumCulled = false;
    g.add(bars);
    // hinges on outer edges
    for (const sx of [-1, 1]) for (const hy of [0.85]) {
      addCyl(g, 0.025, 0.025, 0.12, ironMat, sx * (w / 2 + 0.02), bot + hy, 0.03, { seg: 8 });
    }
    // padlock + hasp at centre
    addBox(g, 0.075, 0.1, 0.035, brassMat, 0, bot + 0.86, 0.06, { outline: 0.45 });
    addMesh(g, new THREE.TorusGeometry(0.032, 0.011, 6, 12, Math.PI), brassMat, 0, bot + 0.91, 0.06);
    // sign plate
    const plate = makePlateSign(makeGateSignTex(), o.signW ?? 0.46, o.signH ?? 0.26);
    plate.position.set(0, 1.32, 0.05);
    g.add(plate);
    // two small bolts holding the plate
    return g;
  }
  // back gate: between x 0.35..1.65 at z=-11.38, faces -Z (back view)
  addGate({ x: 1.0, z: -11.355, dir: [0, -1], w: 0.92, signW: 0.44, signH: 0.25 });
  // left gate: between z -7.95..-6.85 at x=-11.38, faces -X (left view)
  addGate({ x: -11.355, z: -7.4, dir: [-1, 0], w: 0.76, signW: 0.38, signH: 0.215 });

  // ── address plates on the end piers ──
  {
    const a = makePlateSign(makeAddressTex(), 0.38, 0.145);
    a.position.set(-11.38, 1.44, 0.072); group.add(a);
    const b = makePlateSign(makeAddressTex(), 0.38, 0.145);
    b.position.set(5.7, 1.3, -11.59); b.rotation.y = Math.PI; group.add(b);
  }

  // ── small warm bulkhead lamps over the two gates (glow only, no extra point light) ──
  function gateLamp(x, y, z, dir) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yawTo(dir[0], dir[1]); group.add(g);
    addBox(g, 0.05, 0.2, 0.14, ironMat, 0, 0, 0.025);
    addCyl(g, 0.05, 0.075, 0.09, ironMat, 0, -0.02, 0.1, { seg: 10, rx: Math.PI / 2 });
    addSphere(g, 0.038, glow('#ffd59c', 1.9), 0, -0.02, 0.16, { seg: 10, seg2: 8 });
    const s1 = makeGlowSprite('#ffe1b2', 0.52, 0.58, { position: [0, -0.02, 0.2], renderOrder: 8 });
    const s2 = makeGlowSprite('#ffc27c', 1.25, 0.22, { position: [0, -0.02, 0.2], renderOrder: 7 });
    const s3 = makeGlowSprite('#ffb066', 2.4, 0.085, { position: [0, -0.02, 0.2], renderOrder: 6 });
    g.add(s1, s2, s3);
  }
  gateLamp(1.72, 1.86, -11.56, [0, -1]); // above the back gate, on the right pier
  gateLamp(-11.56, 1.82, -6.82, [-1, 0]); // above the left gate

  // ── ivy, vines, bushes, corner shrub ──
  const L = -11.47, Li = -11.29, B = -11.47, Bi = -11.29;
  // left wall outer (-X)
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -9.35, u1: -7.55, y0: 0.28, y1: 1.82, count: 105, seed: 11 });
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -8.5, u1: -6.55, y0: 1.35, y1: 2.1, count: 46, seed: 12, trail: 0.4 });
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -5.75, u1: -3.95, y0: 0.28, y1: 1.86, count: 82, seed: 13 });
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -5.5, u1: -4.0, y0: 1.7, y1: 2.18, count: 30, seed: 14, trail: 0.45 });
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -11.32, u1: -10.5, y0: 0.3, y1: 2.05, count: 62, seed: 15 });
  ivyPatch(leaves, { axis: 'z', face: L, n: -1, u0: -2.45, u1: -1.35, y0: 0.3, y1: 1.0, count: 26, seed: 16 });
  // left wall inner (+X)
  ivyPatch(leaves, { axis: 'z', face: Li, n: 1, u0: -10.95, u1: -9.85, y0: 0.3, y1: 1.62, count: 44, seed: 17 });
  ivyPatch(leaves, { axis: 'z', face: Li, n: 1, u0: -5.1, u1: -4.2, y0: 0.3, y1: 0.95, count: 20, seed: 18 });
  ivyPatch(leaves, { axis: 'z', face: Li, n: 1, u0: -2.95, u1: -1.55, y0: 0.3, y1: 1.5, count: 42, seed: 19 });
  // back wall outer (-Z)
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: -8.65, u1: -6.75, y0: 0.3, y1: 1.92, count: 96, seed: 21 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: -8.35, u1: -6.9, y0: 1.8, y1: 2.25, count: 34, seed: 22, trail: 0.45 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: -4.35, u1: -2.55, y0: 0.3, y1: 1.98, count: 90, seed: 23 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: -4.05, u1: -2.75, y0: 1.85, y1: 2.3, count: 34, seed: 24, trail: 0.45 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: 0.0, u1: 0.5, y0: 0.4, y1: 1.85, count: 26, seed: 25 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: 1.5, u1: 2.15, y0: 0.4, y1: 1.85, count: 28, seed: 26 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: 1.9, u1: 3.35, y0: 1.55, y1: 2.16, count: 58, seed: 27, trail: 0.45 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: -11.32, u1: -10.55, y0: 0.3, y1: 2.08, count: 48, seed: 28 });
  ivyPatch(leaves, { axis: 'x', face: B, n: -1, u0: 4.05, u1: 5.45, y0: 0.3, y1: 1.58, count: 38, seed: 29 });
  // back wall inner (+Z)
  ivyPatch(leaves, { axis: 'x', face: Bi, n: 1, u0: -9.7, u1: -8.3, y0: 0.3, y1: 1.72, count: 42, seed: 31 });
  ivyPatch(leaves, { axis: 'x', face: Bi, n: 1, u0: -2.5, u1: -1.05, y0: 0.3, y1: 1.62, count: 36, seed: 32 });
  ivyPatch(leaves, { axis: 'x', face: Bi, n: 1, u0: 2.55, u1: 3.8, y0: 1.15, y1: 2.0, count: 34, seed: 33 });
  ivyPatch(leaves, { axis: 'x', face: Bi, n: 1, u0: 2.0, u1: 2.6, y0: 1.4, y1: 2.05, count: 18, seed: 34 });

  // vines (meandering stems on walls)
  const V = [
    [[-11.455, 0.26, -8.9], [-11.45, 0.75, -8.72], [-11.445, 1.15, -8.86], [-11.44, 1.6, -8.55], [-11.45, 1.9, -8.35]],
    [[-11.455, 0.26, -5.2], [-11.45, 0.7, -4.95], [-11.445, 1.1, -5.15], [-11.44, 1.55, -4.85], [-11.45, 1.92, -4.55]],
    [[-11.46, 0.26, -10.9], [-11.45, 0.8, -10.7], [-11.445, 1.3, -10.85], [-11.44, 1.85, -10.6]],
    [[-8.4, 0.26, -11.455], [-8.15, 0.7, -11.45], [-8.3, 1.15, -11.445], [-8.05, 1.55, -11.44], [-7.95, 1.95, -11.45]],
    [[-3.8, 0.26, -11.455], [-3.55, 0.75, -11.45], [-3.75, 1.2, -11.445], [-3.45, 1.6, -11.44], [-3.4, 2.0, -11.45]],
    [[2.35, 0.26, -11.455], [2.55, 0.7, -11.45], [2.5, 1.15, -11.445], [2.75, 1.5, -11.44], [2.95, 1.9, -11.45]],
  ];
  for (const pts of V) vine(group, pts, vineMat);

  // ground clumps along the wall bases
  const blobList = [];
  const clumps = [
    [-11.0, -7.45, 0.42, 34, 41], [-11.05, -5.95, 0.38, 26, 42], [-11.0, -2.95, 0.4, 28, 43], [-11.05, -1.1, 0.36, 24, 44],
    [-9.75, -11.1, 0.42, 34, 45], [-8.2, -11.12, 0.36, 28, 46], [-6.4, -11.1, 0.4, 30, 47], [-2.9, -11.12, 0.42, 32, 48],
    [-1.05, -11.14, 0.36, 26, 49], [2.35, -11.1, 0.42, 32, 50], [4.6, -11.12, 0.4, 28, 51],
  ];
  for (const [cx, cz, r, n, seed] of clumps) {
    bush(leaves, { c: [cx, Y.walk + 0.22, cz], r: [r, 0.3, r * 0.8], count: n, seed, size: [0.1, 0.2] });
    // a few blossoms
    const rnd = rng(seed * 3 + 1);
    for (let i = 0; i < 7; i++) {
      const a = rnd() * Math.PI * 2, rr = 0.1 + rnd() * r * 0.8;
      leaves.push({ x: cx + Math.cos(a) * rr, y: Y.walk + 0.36 + rnd() * 0.22, z: cz + Math.sin(a) * rr * 0.8, rx: (rnd() - 0.5) * 0.7, ry: rnd() * 3, rz: rnd() * 3, s: 0.06 + rnd() * 0.04, color: FLOWER_COLS[Math.floor(rnd() * FLOWER_COLS.length)] });
    }
    blobList.push({ x: cx, z: cz, w: r * 2.2 });
  }

  // corner shrub in the back-left corner
  {
    const bx = -10.65, bz = -10.68;
    addTube(group, [[bx + 0.05, Y.walk + 0.02, bz + 0.05], [bx + 0.02, 0.7, bz + 0.03], [bx - 0.04, 1.15, bz - 0.04], [bx - 0.12, 1.5, bz - 0.1]], 0.045, vineMat, { seg: 10, radial: 6 });
    addTube(group, [[bx - 0.04, 1.1, bz - 0.04], [bx + 0.28, 1.5, bz + 0.12], [bx + 0.42, 1.78, bz + 0.18]], 0.02, vineMat, { seg: 8, radial: 5 });
    addTube(group, [[bx - 0.04, 1.15, bz - 0.04], [bx - 0.42, 1.5, bz - 0.3], [bx - 0.58, 1.82, bz - 0.4]], 0.02, vineMat, { seg: 8, radial: 5 });
    bush(leaves, { c: [bx - 0.05, 0.62, bz - 0.05], r: [0.5, 0.36, 0.5], count: 60, seed: 61, size: [0.12, 0.22] });
    bush(leaves, { c: [bx - 0.15, 1.42, bz - 0.15], r: [0.62, 0.5, 0.62], count: 120, seed: 62, size: [0.12, 0.24] });
    bush(leaves, { c: [bx - 0.32, 1.92, bz - 0.32], r: [0.46, 0.36, 0.46], count: 78, seed: 63, size: [0.1, 0.2] });
    blobList.push({ x: bx, z: bz, w: 1.7 });
  }

  // bushes behind the gates (fill the view through the bars)
  bush(leaves, { c: [1.0, 0.62, -11.16], r: [0.5, 0.38, 0.2], count: 42, seed: 71, size: [0.11, 0.2] });
  bush(leaves, { c: [0.98, 1.12, -11.17], r: [0.52, 0.5, 0.22], count: 74, seed: 72, size: [0.11, 0.22] });
  bush(leaves, { c: [-11.17, 0.66, -7.4], r: [0.2, 0.38, 0.46], count: 40, seed: 73, size: [0.11, 0.2] });
  bush(leaves, { c: [-11.18, 1.12, -7.4], r: [0.22, 0.5, 0.46], count: 66, seed: 74, size: [0.11, 0.22] });
  // a little extra spilling over the two gates
  ivyPatch(leaves, { axis: 'x', face: -11.42, n: -1, u0: 0.3, u1: 1.7, y0: 1.78, y1: 2.14, count: 30, seed: 75, trail: 0.5 });
  ivyPatch(leaves, { axis: 'z', face: -11.42, n: -1, u0: -8.0, u1: -6.8, y0: 1.82, y1: 2.12, count: 26, seed: 76, trail: 0.5 });

  // one instanced mesh for all foliage
  const leafMesh = addLeafInstances(group, leafTex, leaves);
  leafMesh.name = 'foliage';
  addBlobInstances(group, blobList, { opacity: 0.32, y: 0.172 });

  return { group, update() {} };
}
