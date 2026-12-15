// Cashier counter: oden pot, hot-snack warmer, register/POS, self-serve coffee, cig wall, bags.
import * as THREE from 'three';
import { MAT, Batch, CardBatch, plane, signMat, makeGlowSprite, makeCanvasTexture, lg, toon } from './kit.js';
import { PLAN } from './plan.js';
import { fillRow, addShelfBack } from './products.js';

const STEEL = toon('#c9d2dc', { e: '#3a4250', ei: 0.20 });
const POT_STEEL = toon('#96a2b3', { e: '#2a3444', ei: 0.26 });
const STEEL_DARK = toon('#7c8698');

function screenGroup(w, h, tex, x, y, z, ry = 0, rx = 0, bodyMat = MAT.dark) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w + 0.024, h + 0.024, 0.028), bodyMat);
  grp.add(body);
  grp.add(plane(w, h, signMat(tex, { intensity: 0.92 }), 0, 0, 0.0155, 0));
  grp.position.set(x, y, z);
  grp.rotation.set(rx, ry, 0, 'YXZ');
  return grp;
}

export function buildCounter(env) {
  const { G, T, goods, rng } = env;
  const group = new THREE.Group(); group.name = 'counter';
  env.steam = env.steam || [];

  const C = PLAN.counter;
  const TOP = C.topY; // 1.25
  const Z0 = C.z0, Z1 = C.z1;

  // ---- body / top / panels ----
  const bodyB = new Batch(), topB = new Batch(), kickB = new Batch(), coralB = new Batch();
  bodyB.box((C.x0 + 0.01 + C.x1) / 2, 0.765, (Z0 + Z1) / 2, C.x1 - C.x0 - 0.01, 0.89, Z1 - Z0);
  kickB.box((C.x0 + 0.02 + C.x1) / 2, 0.33, (Z0 + Z1) / 2, C.x1 - C.x0 - 0.02, 0.06, Z1 - Z0);
  // countertop (overhang)
  topB.box((1.72 + 2.37) / 2, 1.2275, (Z0 + Z1) / 2 - 0.01, 0.65, 0.045, Z1 - Z0 + 0.04);
  // top back upstand
  topB.box(2.365, 1.27, (Z0 + Z1) / 2, 0.03, 0.05, Z1 - Z0);
  // coral nosing
  coralB.box(1.716, 1.226, (Z0 + Z1) / 2 - 0.01, 0.022, 0.046, Z1 - Z0 + 0.04);
  // teal fascia strip under the top (front)
  coralB.box(C.x0 - 0.006, 1.19, (Z0 + Z1) / 2, 0.014, 0.035, Z1 - Z0);
  // end trim
  topB.box((1.72 + 2.37) / 2, 1.2275, Z1 + 0.012, 0.65, 0.045, 0.03);

  // front face graphic (facing -X; image left = back/coffee end)
  const front = plane(3.34, 0.81, signMat(T.counterFront, { intensity: 0.88 }), 1.744, 0.79, (Z0 + Z1) / 2, -Math.PI / 2);
  front.name = 'counter-front';
  group.add(front);
  // end panel graphic (facing +Z)
  const endP = plane(0.61, 0.95, signMat(T.counterEnd, { intensity: 0.88 }), 2.055, 0.775, Z1 + 0.002, 0);
  endP.name = 'counter-end';
  group.add(endP);

  group.add(bodyB.build(MAT.tealDeep, { name: 'counter-body', outline: 0.72 }));
  group.add(topB.build(MAT.woodLight, { name: 'counter-top', outline: 0.72 }));
  group.add(kickB.build(MAT.dark, { name: 'counter-kick', noOutline: true }));
  group.add(coralB.build(MAT.coral, { name: 'counter-trim', noOutline: true }));

  // =======================================================================
  // ODEN POT (z ≈ -0.97)
  // =======================================================================
  {
    const potX0 = 1.85, potX1 = 2.29, potZ0 = -1.23, potZ1 = -0.71;
    const cx = (potX0 + potX1) / 2, cz = (potZ0 + potZ1) / 2;
    const st = new Batch();
    const bY = 1.25, wF = 1.345, wB = 1.405;
    // low front guard + taller back / sides so the food reads from the customer side
    st.box(cx, (bY + wF) / 2, potZ1 - 0.012, potX1 - potX0, wF - bY, 0.024);
    st.box(cx, (bY + wB) / 2, potZ0 + 0.012, potX1 - potX0, wB - bY, 0.024);
    st.box(potX0 + 0.012, (bY + wB) / 2, cz, 0.024, wB - bY, potZ1 - potZ0 - 0.02);
    st.box(potX1 - 0.012, (bY + wB) / 2, cz, 0.024, wB - bY, potZ1 - potZ0 - 0.02);
    // rolled rims
    st.box(cx, wF + 0.012, potZ1 - 0.014, potX1 - potX0 + 0.04, 0.026, 0.044);
    st.box(cx, wB + 0.012, potZ0 + 0.014, potX1 - potX0 + 0.04, 0.026, 0.044);
    st.box(potX0 - 0.002, wB + 0.012, cz, 0.044, 0.026, potZ1 - potZ0 + 0.02);
    st.box(potX1 + 0.002, wB + 0.012, cz, 0.044, 0.026, potZ1 - potZ0 + 0.02);
    for (const sx of [potX0 - 0.002, potX1 + 0.002]) st.box(sx, wF + 0.012, potZ1 - 0.016, 0.044, 0.026, 0.05);
    // handles
    for (const s of [-1, 1]) st.box(cx + s * 0.246, 1.36, cz, 0.03, 0.022, 0.16);
    // compartment dividers
    st.box(1.995, 1.365, cz, 0.008, 0.07, potZ1 - potZ0 - 0.05);
    st.box(2.135, 1.365, cz, 0.008, 0.07, potZ1 - potZ0 - 0.05);
    st.box(cx, 1.365, cz, potX1 - potX0 - 0.06, 0.07, 0.008);
    // ladle leaning on the back-right rim
    st.add(new THREE.CylinderGeometry(0.008, 0.008, 0.30, 8), 2.25, 1.50, -1.07, 0.2, 0, 0.92);
    st.add(new THREE.SphereGeometry(0.04, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), 2.15, 1.405, -1.0, 0, 0, 0.6, 1, 0.72, 1);
    // little sauce dish
    st.cyl(1.895, 1.262, -0.66, 0.034, 0.026, 0.026, 12);
    group.add(st.build(POT_STEEL, { name: 'oden-pot', outline: 0.55 }));

    // teal front band + corner rivets
    const trimB = new Batch();
    trimB.box(cx, 1.276, potZ1 + 0.002, 0.36, 0.036, 0.012);
    trimB.box(potX0 + 0.012, 1.33, potZ1 - 0.001, 0.02, 0.05, 0.012);
    trimB.box(potX1 - 0.012, 1.33, potZ1 - 0.001, 0.02, 0.05, 0.012);
    group.add(trimB.build(MAT.tealDeep, { name: 'oden-trim', noOutline: true }));

    // broth
    const broth = new Batch();
    broth.box(cx, 1.372, cz, potX1 - potX0 - 0.06, 0.036, potZ1 - potZ0 - 0.06);
    group.add(broth.build(toon('#d99a3a', { e: '#5a3210', ei: 0.5 }), { name: 'oden-broth', noOutline: true }));

    // food batches
    const wB2 = new Batch(), tanB = new Batch(), dkB = new Batch(), pkB = new Batch(), brB = new Batch(), stickB = new Batch();
    const yy = 1.404;
    // daikon (col0 row0)
    for (const z of [-1.15, -1.045]) { wB2.cyl(1.93, yy + 0.006, z, 0.036, 0.032, 0.05, 14); wB2.cyl(1.93, yy + 0.034, z, 0.028, 0.035, 0.008, 14); }
    // egg (col0 row1)
    for (const z of [-0.905, -0.80]) tanB.add(new THREE.SphereGeometry(1, 12, 9), 1.93, yy + 0.004, z, 0, 0, 0, 0.038, 0.031, 0.034);
    // fishcake (col1 row0)
    for (const z of [-1.15, -1.045]) { wB2.cyl(2.065, yy + 0.004, z, 0.034, 0.034, 0.03, 14); pkB.cyl(2.065, yy + 0.022, z, 0.021, 0.021, 0.004, 12); }
    // konjac (col1 row1)
    for (const z of [-0.905, -0.80]) dkB.add(new THREE.CylinderGeometry(0.04, 0.04, 0.026, 3), 2.065, yy + 0.007, z, Math.PI / 2, 0.3 + z, 0);
    // chikuwa (col2 row0)
    for (const z of [-1.13, -1.04]) tanB.add(new THREE.CylinderGeometry(0.021, 0.021, 0.095, 10), 2.20, yy + 0.014, z, 0, 0.4, Math.PI / 2);
    // ganmodoki (col2 row1)
    for (const z of [-0.905, -0.80]) brB.add(new THREE.SphereGeometry(1, 10, 8), 2.20, yy + 0.007, z, 0, 0, 0, 0.036, 0.032, 0.036);
    // beef skewer
    stickB.add(new THREE.CylinderGeometry(0.004, 0.004, 0.26, 6), 2.19, 1.48, -0.985, 0.25, 0, 0.55);
    brB.add(new THREE.SphereGeometry(1, 8, 6), 2.155, 1.428, -0.975, 0, 0, 0, 0.032, 0.024, 0.026);
    brB.add(new THREE.SphereGeometry(1, 8, 6), 2.12, 1.412, -0.962, 0, 0, 0, 0.03, 0.022, 0.024);

    group.add(wB2.build(toon('#fff3d6', { e: '#4a3a20', ei: 0.28 }), { name: 'oden-white', noOutline: true }));
    group.add(tanB.build(toon('#e8c48a'), { name: 'oden-tan', noOutline: true }));
    group.add(dkB.build(toon('#5f5a52'), { name: 'oden-konjac', noOutline: true }));
    group.add(pkB.build(toon('#ff8fa8'), { name: 'oden-pink', noOutline: true }));
    group.add(brB.build(toon('#a8683a'), { name: 'oden-brown', noOutline: true }));
    group.add(stickB.build(MAT.wood, { name: 'oden-stick', noOutline: true }));

    // standing oden menu sign at the front of the pot
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.21, 0.02), MAT.dark);
    sBody.position.set(2.085, 1.36, -0.652); group.add(sBody);
    const sm = plane(0.30, 0.198, signMat(T.station.odenMenu, { intensity: 0.9 }), 2.085, 1.36, -0.640, 0);
    group.add(sm);

    // steam wisps (animated in interior.update)
    for (const [sx, sy, sz, size, op, ph] of [[2.02, 1.52, -1.02, 0.32, 0.13, 0.2], [2.12, 1.58, -0.90, 0.28, 0.11, 1.7], [2.08, 1.66, -0.96, 0.38, 0.09, 4.4]]) {
      const s = makeGlowSprite('#fff3da', size, op, { position: [sx, sy, sz] });
      group.add(s);
      env.steam.push({ s, x: sx, y: sy, z: sz, ph, amp: 0.05, spd: 0.62, op });
    }
  }

  // =======================================================================
  // HOT-SNACK WARMER (z ≈ -1.53)
  // =======================================================================
  {
    const wx0 = 1.86, wx1 = 2.28, wz0 = -1.86, wz1 = -1.20;
    const wc = (wx0 + wx1) / 2;
    const wB = new Batch(), mB = new Batch(), dkB = new Batch();
    // base + top
    dkB.box(wc, 1.28, (wz0 + wz1) / 2, 0.44, 0.06, wz1 - wz0);
    mB.box(wc, 1.742, (wz0 + wz1) / 2, 0.46, 0.05, wz1 - wz0 + 0.02);
    // corner posts
    for (const px of [wx0 + 0.012, wx1 - 0.012]) for (const pz of [wz0 + 0.012, wz1 - 0.012]) mB.box(px, 1.51, pz, 0.024, 0.44, 0.024);
    // warm inner back wall (+X side)
    wB.box(wx1 - 0.02, 1.51, (wz0 + wz1) / 2, 0.02, 0.42, wz1 - wz0 - 0.04);
    // inner top warm glow strip
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb84a').multiplyScalar(1.1), fog: false });
    const glB = new Batch();
    glB.box(wc, 1.712, (wz0 + wz1) / 2, 0.34, 0.014, wz1 - wz0 - 0.1);
    // trays / shelves
    dkB.box(wc, 1.318, (wz0 + wz1) / 2, 0.38, 0.018, wz1 - wz0 - 0.08);
    wB.box(wc, 1.518, (wz0 + wz1) / 2, 0.38, 0.018, wz1 - wz0 - 0.08);
    // glass on -X, +Z, -Z sides
    const glass = new CardBatch();
    glass.quad('x-', wx0 + 0.004, 1.51, (wz0 + wz1) / 2, wz1 - wz0 - 0.04, 0.41, 0, 0, 1, 1, 1);
    glass.quad('z+', wc, 1.51, wz1 - 0.002, wx1 - wx0 - 0.02, 0.41, 0, 0, 1, 1, 1);
    glass.quad('z-', wc, 1.51, wz0 + 0.002, wx1 - wx0 - 0.02, 0.41, 0, 0, 1, 1, 1);
    const gm = glass.build(new THREE.MeshBasicMaterial({ map: T.glass, transparent: true, opacity: 0.9, depthWrite: false, fog: false }), { name: 'warmer-glass' });
    gm.renderOrder = 3;
    group.add(gm);

    // food: karaage + croquettes on lower deck, buns + fried chicken on upper
    const gold = new Batch(), brown = new Batch(), bun = new Batch(), stick = new Batch();
    const karaage = [[1.95, 1.345, -1.72, 0.035], [2.03, 1.35, -1.66, 0.032], [2.12, 1.345, -1.73, 0.036], [2.2, 1.35, -1.67, 0.03], [1.98, 1.35, -1.56, 0.032], [2.07, 1.348, -1.57, 0.035], [2.16, 1.35, -1.55, 0.03], [1.92, 1.345, -1.42, 0.033], [2.0, 1.35, -1.36, 0.032], [2.09, 1.345, -1.4, 0.034], [2.18, 1.35, -1.46, 0.03]];
    karaage.forEach(([x, y, z, s], i) => {
      (i % 3 === 0 ? brown : gold).add(new THREE.SphereGeometry(1, 7, 5), x, y, z, i * 0.6, i * 0.3, 0, s, s * 0.82, s * 0.95);
    });
    // croquettes at the back of lower deck
    for (const [x, z] of [[2.2, -1.78], [2.22, -1.34], [2.16, -1.8]]) brown.add(new THREE.SphereGeometry(1, 8, 6), x, 1.35, z, 0.3, 0.2, 0.2, 0.032, 0.026, 0.048);
    // upper: nikuman
    for (const [x, z] of [[2.02, -1.74], [2.11, -1.66], [2.04, -1.56], [2.16, -1.52]]) bun.add(new THREE.SphereGeometry(1, 12, 9), x, 1.565, z, 0, 0, 0, 0.048, 0.04, 0.048);
    // upper: fried chicken + corn dogs at back
    for (const [x, z] of [[2.22, -1.76], [2.21, -1.62]]) gold.add(new THREE.SphereGeometry(1, 7, 5), x, 1.55, z, 0.3, 0.5, 0, 0.034, 0.028, 0.036);
    for (const [x, z] of [[2.23, -1.42], [2.19, -1.33]]) { stick.add(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 6), x, 1.57, z, 0.3, 0, 0.24); brown.add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), x - 0.015, 1.64, z, 0.3, 0, 0.24); }

    group.add(wB.build(toon('#fff0cc', { e: '#5a3a20', ei: 0.35 }), { name: 'warmer-inner', noOutline: true }));
    group.add(mB.build(STEEL, { name: 'warmer-frame', outline: 0.55 }));
    group.add(dkB.build(MAT.metalDark, { name: 'warmer-dark', noOutline: true }));
    group.add(glB.build(glowMat, { name: 'warmer-glow-strip', noOutline: true }));
    group.add(gold.build(toon('#f2b24a', { e: '#5a3410', ei: 0.25 }), { name: 'karaage', noOutline: true }));
    group.add(brown.build(toon('#d98f2c', { e: '#4a2a0a', ei: 0.2 }), { name: 'croquette', noOutline: true }));
    group.add(bun.build(toon('#fffaf0'), { name: 'nikuman', noOutline: true }));
    group.add(stick.build(MAT.wood, { name: 'snack-sticks', noOutline: true }));

    // warm inner glow sprite
    const wg = makeGlowSprite('#ffc46b', 0.66, 0.10, { position: [wc - 0.04, 1.54, -1.52] });
    group.add(wg);

    // topper sign above the case, facing +Z
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.025), MAT.coralDeep);
    tb.position.set(wc, 1.88, wz1 - 0.02); group.add(tb);
    const ts = plane(0.425, 0.142, signMat(T.station.hotSnackSign, { intensity: 0.86 }), wc, 1.88, wz1 - 0.005, 0);
    group.add(ts);
    // support posts
    dkB.box(wc - 0.16, 1.80, wz1 - 0.02, 0.02, 0.1, 0.02);
    dkB.box(wc + 0.16, 1.80, wz1 - 0.02, 0.02, 0.1, 0.02);

    // front glass decal facing the aisle (-X)
    const decal = plane(0.55, 0.344, signMat(T.station.hotSnackFront, { alphaTest: 0.25, intensity: 0.9 }), wx0 - 0.004, 1.525, (wz0 + wz1) / 2, -Math.PI / 2);
    group.add(decal);
  }

  // =======================================================================
  // REGISTER / POS (z ≈ -2.22)
  // =======================================================================
  {
    const rz = -2.22;
    const dkB = new Batch(), coralB2 = new Batch();
    // cash drawer base
    dkB.box(2.08, 1.30, rz, 0.34, 0.10, 0.30);
    dkB.box(2.08, 1.345, rz, 0.30, 0.012, 0.26);
    // drawer front trim
    coralB2.box(1.912, 1.30, rz, 0.012, 0.06, 0.2);
    // stand
    dkB.box(2.10, 1.40, rz - 0.02, 0.1, 0.12, 0.08);
    // main screen (facing customer aisle -X, tilted)
    const scr = screenGroup(0.31, 0.235, T.station.registerScreen, 2.04, 1.515, rz - 0.02, -Math.PI / 2 + 0.30, -0.16);
    group.add(scr);
    // small customer display on pole facing +Z
    dkB.cyl(2.05, 1.40, rz + 0.17, 0.011, 0.011, 0.26, 8);
    dkB.box(2.05, 1.265, rz + 0.17, 0.1, 0.02, 0.1);
    const cdisp = screenGroup(0.185, 0.112, T.station.customerDisplay, 2.05, 1.565, rz + 0.15, 0.10, -0.1);
    group.add(cdisp);
    // card reader
    dkB.add(new THREE.BoxGeometry(0.085, 0.028, 0.12), 1.90, 1.32, rz + 0.10, -0.42, 0.5, 0);
    const cr = plane(0.06, 0.04, signMat(makeCanvasTexture(64, 48, (ctx) => { ctx.fillStyle = '#0f2f3a'; ctx.fillRect(0, 0, 64, 48); ctx.fillStyle = '#5fdfd2'; ctx.fillRect(8, 12, 48, 6); ctx.fillRect(8, 24, 32, 5); ctx.fillStyle = '#ffd76a'; ctx.fillRect(8, 34, 22, 6); }, { name: 'cardreader' })), 1.895, 1.343, rz + 0.11, 0.5, -0.42);
    group.add(cr);
    // receipt printer
    dkB.box(2.23, 1.31, rz - 0.20, 0.13, 0.115, 0.15);
    coralB2.box(2.23, 1.372, rz - 0.20, 0.1, 0.01, 0.11);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.08), new THREE.MeshBasicMaterial({ color: '#fffaf0', fog: false, side: THREE.DoubleSide }));
    paper.position.set(2.23, 1.42, rz - 0.17); paper.rotation.x = -0.5; paper.rotation.y = 0.4; group.add(paper);
    // donation box (front, facing +Z)
    coralB2.box(1.87, 1.34, rz - 0.22, 0.14, 0.16, 0.10);
    const dn = plane(0.125, 0.08, signMat(T.station.donation, { intensity: 0.9 }), 1.87, 1.345, rz - 0.168, 0);
    group.add(dn);
    dkB.box(1.87, 1.425, rz - 0.22, 0.09, 0.012, 0.03);
    // coin tray (coral) with a few coins
    coralB2.box(1.88, 1.263, rz + 0.05, 0.2, 0.018, 0.13);
    coralB2.box(1.88, 1.274, rz - 0.005, 0.2, 0.012, 0.016);
    // pen cup
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.07, 10), MAT.tealDeep);
    cup.position.set(2.24, 1.29, rz + 0.14); group.add(cup);

    group.add(dkB.build(MAT.dark, { name: 'register-dark', outline: 0.5 }));
    group.add(coralB2.build(MAT.coral, { name: 'register-coral', noOutline: true }));
  }

  // =======================================================================
  // SELF-SERVE COFFEE (z ≈ -2.86)
  // =======================================================================
  {
    const cz = -2.84;
    const mB = new Batch(), crB = new Batch(), dkB = new Batch(), stB = new Batch(), cupB = new Batch();
    // machine body
    mB.box(2.08, 1.585, cz, 0.40, 0.67, 0.46);
    // cream top cap + teal base
    crB.box(2.08, 1.94, cz, 0.42, 0.05, 0.48);
    crB.box(2.08, 1.275, cz, 0.41, 0.05, 0.47);
    // dark front fascia
    dkB.box(1.876, 1.66, cz, 0.016, 0.42, 0.38);
    // screen
    const scr = screenGroup(0.155, 0.155, T.station.coffeeScreen, 1.864, 1.80, cz - 0.03, -Math.PI / 2 + 0.06, -0.06);
    group.add(scr);
    // nozzle + recess
    stB.cyl(1.90, 1.68, cz - 0.03, 0.02, 0.024, 0.07, 10);
    stB.box(1.895, 1.66, cz - 0.03, 0.05, 0.03, 0.11);
    // drip tray
    stB.box(1.90, 1.29, cz - 0.03, 0.24, 0.028, 0.26);
    dkB.box(1.90, 1.278, cz - 0.03, 0.22, 0.012, 0.24);
    // cup under the nozzle
    cupB.cyl(1.95, 1.335, cz - 0.03, 0.036, 0.028, 0.085, 14);
    dkB.cyl(1.95, 1.379, cz - 0.03, 0.031, 0.031, 0.008, 14);
    // side graphic facing +Z
    const side = plane(0.38, 0.24, signMat(T.station.coffeeSide, { intensity: 0.86 }), 2.08, 1.76, cz + 0.232, 0);
    group.add(side);
    // top topper sign
    const topBk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.025), MAT.tealDeep);
    topBk.position.set(2.08, 2.02, cz - 0.08); group.add(topBk);
    const topS = plane(0.4, 0.109, signMat(T.station.coffeeHeader, { intensity: 0.86 }), 2.08, 2.02, cz - 0.065, 0);
    group.add(topS);
    dkB.box(2.0, 1.975, cz - 0.1, 0.02, 0.07, 0.02);
    dkB.box(2.16, 1.975, cz - 0.1, 0.02, 0.07, 0.02);

    group.add(mB.build(MAT.dark, { name: 'coffee-machine', outline: 0.62 }));
    group.add(crB.build(MAT.cream, { name: 'coffee-cream', outline: 0.62 }));
    group.add(dkB.build(MAT.metalDark, { name: 'coffee-dark', noOutline: true }));
    group.add(stB.build(STEEL, { name: 'coffee-steel', noOutline: true }));
    group.add(cupB.build(MAT.white, { name: 'coffee-cup', noOutline: true }));
    // warm glow from the screen
    const sg = makeGlowSprite('#bfe3ff', 0.34, 0.08, { position: [1.84, 1.8, cz - 0.03] });
    group.add(sg);

    // ---- cups, lids, sugar caddy on a small tray (z ≈ -3.28) ----
    const trayB = new Batch(), wB = new Batch(), lB = new Batch(), cB = new Batch(), stk = new Batch();
    trayB.box(2.07, 1.262, -3.30, 0.36, 0.02, 0.34);
    // cup stacks
    for (const [x, z] of [[1.94, -3.34], [2.03, -3.34]]) {
      for (let k = 0; k < 4; k++) wB.cyl(x, 1.30 + k * 0.035, z, 0.04, 0.03, 0.10, 14);
      lB.cyl(x, 1.44, z, 0.041, 0.041, 0.012, 14);
    }
    // lids stack
    for (let k = 0; k < 6; k++) lB.cyl(2.17, 1.288 + k * 0.016, -3.34, 0.042, 0.042, 0.012, 14);
    // sugar caddy
    cB.box(2.02, 1.31, -3.18, 0.16, 0.055, 0.1);
    cB.box(2.02, 1.34, -3.18, 0.14, 0.02, 0.08);
    for (let k = 0; k < 5; k++) stk.box(1.965 + k * 0.026, 1.38, -3.18, 0.008, 0.09, 0.008);
    // stirrers / napkins
    stk.box(2.16, 1.32, -3.19, 0.07, 0.03, 0.07);

    group.add(trayB.build(MAT.woodDark, { name: 'coffee-tray', noOutline: true }));
    group.add(wB.build(MAT.white, { name: 'cup-stack', noOutline: true }));
    group.add(lB.build(toon('#e8dfc8'), { name: 'lid-stack', noOutline: true }));
    group.add(cB.build(MAT.wood, { name: 'sugar-caddy', noOutline: true }));
    group.add(stk.build(MAT.woodLight, { name: 'stirrers', noOutline: true }));

    // ---- standing menu board (z ≈ -3.56), facing +Z ----
    const mb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.03), MAT.woodDark);
    mb.position.set(2.14, 1.49, -3.56); group.add(mb);
    const mp = plane(0.34, 0.425, signMat(T.station.coffeeMenu, { intensity: 0.86 }), 2.14, 1.49, -3.540, 0);
    group.add(mp);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.14), MAT.woodDark);
    stand.position.set(2.14, 1.27, -3.58); group.add(stand);

    // coffee steam wisps
    for (const [sx, sy, sz, size, op, ph] of [[1.94, 1.47, -2.87, 0.18, 0.08, 0.6], [1.90, 1.56, -2.84, 0.22, 0.06, 2.5]]) {
      const s = makeGlowSprite('#fff3da', size, op, { position: [sx, sy, sz] });
      group.add(s);
      env.steam.push({ s, x: sx, y: sy, z: sz, ph, amp: 0.035, spd: 0.7, op });
    }

    // ---- paper bags + tray sign at the back end (z ≈ -3.76) ----
    const bagB = new Batch(), signB = new Batch();
    bagB.box(1.96, 1.285, -3.77, 0.2, 0.06, 0.2);
    bagB.box(1.96, 1.345, -3.78, 0.19, 0.055, 0.19);
    bagB.box(1.96, 1.40, -3.79, 0.18, 0.05, 0.18);
    signB.box(2.16, 1.32, -3.64, 0.24, 0.11, 0.02);
    const tsign = plane(0.23, 0.095, signMat(T.station.traySign, { intensity: 0.9 }), 2.16, 1.33, -3.628, 0);
    group.add(tsign);
    group.add(bagB.build(MAT.creamWarm, { name: 'paper-bags', noOutline: true }));
    group.add(signB.build(MAT.tealDeep, { name: 'tray-sign-stand', noOutline: true }));
  }

  // =======================================================================
  // CIGARETTE BACK SHELF on right wall (facing -X)
  // =======================================================================
  {
    const y0 = 1.42, y1 = 2.30;
    const bB = new Batch(), wd = new Batch(), dkB = new Batch();
    bB.box(2.325, (y0 + y1) / 2, -2.25, 0.06, y1 - y0, 3.22);
    for (const y of [1.44, 1.66, 1.88, 2.10]) {
      wd.box(2.275, y - 0.011, -2.25, 0.085, 0.022, 3.2);
      fillRow(G, goods.byKind.cig, 'x-', 2.242, -3.82, -0.68, y, rng, { rows: 2, rowGap: 0.044, gap: 0.004, tints: [1, 0.68], hScale: 1.0, jitterH: 0.04 });
    }
    addShelfBack(env.backs, 'x-', 2.30, -3.84, -0.66, 1.44, 2.30, 0.5);
    // header
    dkB.box(2.31, 2.44, -2.25, 0.08, 0.28, 1.16);
    const ch = plane(1.08, 0.236, signMat(T.station.cigHeader, { intensity: 0.86 }), 2.266, 2.44, -2.25, -Math.PI / 2);
    ch.name = 'cig-header';
    group.add(ch);
    // small warm strip under shelf
    group.add(bB.build(MAT.tealDark, { name: 'cig-backing', noOutline: true }));
    group.add(wd.build(MAT.wood, { name: 'cig-shelves', noOutline: true }));
    group.add(dkB.build(MAT.metalDark, { name: 'cig-header-back', noOutline: true }));
  }

  // ---- soft contact shadows under counter-top stations (shared material) ----
  {
    const aoTex = makeCanvasTexture(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(46,30,16,0.55)');
      g.addColorStop(0.55, 'rgba(46,30,16,0.28)');
      g.addColorStop(1, 'rgba(46,30,16,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    }, { name: 'counter-ao' });
    const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, fog: false });
    const aoB = new Batch();
    for (const [ax, az, aw, ad] of [[2.07, -0.97, 0.54, 0.62], [2.07, -1.53, 0.58, 0.8], [2.05, -2.22, 0.52, 0.54], [2.08, -2.84, 0.56, 0.64], [2.08, -3.3, 0.5, 0.46]]) {
      aoB.add(new THREE.PlaneGeometry(aw, ad), ax, 1.2515, az, -Math.PI / 2, 0, 0);
    }
    const aoMesh = aoB.build(aoMat, { name: 'counter-ao', noOutline: true });
    aoMesh.renderOrder = 2;
    group.add(aoMesh);
  }

  return group;
}
