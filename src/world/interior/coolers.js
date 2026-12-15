// Back wall: 6-door glass drink coolers, sake shelf, bread shelf, lockers, staff door, stock corner.
import * as THREE from 'three';
import { MAT, Batch, CardBatch, plane, signMat, makeCanvasTexture, lg, makeGlowSprite } from './kit.js';
import { PLAN } from './plan.js';
import { fillRow, addShelfBack, addStrip } from './products.js';
import { addWobbler } from './gondolas.js';

function pick(goods, names) {
  const out = [];
  for (const n of names) { const it = goods.items[n]; if (it) out.push(it); }
  return out;
}

export function buildCoolers(env) {
  const { G, T, strips, backs, goods, rng } = env;
  const group = new THREE.Group(); group.name = 'coolers';

  const X0 = -5.42, X1 = -0.78, IX0 = -5.36, IX1 = -0.84, Z0 = -6.36, Z1 = -5.78;
  const Y0 = 0.30, Y1 = 2.12;
  const doorW = 0.72, mull = 0.04;
  const doorX = (i) => [IX0 + i * (doorW + mull), IX0 + i * (doorW + mull) + doorW];
  const shelves = [0.44, 0.74, 1.04, 1.34, 1.64];

  const creamB = new Batch();
  const tealB = new Batch();
  const darkB = new Batch();
  const metalB = new Batch();
  const coolShelfB = new Batch();
  const emissiveB = new Batch();
  const glassBatch = new CardBatch();

  // ---- cabinet outer shell ----
  tealB.box(X0 + 0.03, (Y0 + Y1) / 2, (Z0 + Z1) / 2, 0.06, Y1 - Y0, Z1 - Z0);       // left side
  tealB.box(X1 - 0.03, (Y0 + Y1) / 2, (Z0 + Z1) / 2, 0.06, Y1 - Y0, Z1 - Z0);       // right side
  darkB.box((X0 + X1) / 2, 2.06, (Z0 + Z1) / 2, X1 - X0, 0.12, Z1 - Z0);            // top rail
  darkB.box((X0 + X1) / 2, 0.38, (Z0 + Z1) / 2 + 0.01, X1 - X0, 0.16, Z1 - Z0 + 0.04); // kick
  // vent slats on kick
  for (let i = 0; i < 26; i++) darkB.box(X0 + 0.16 + i * 0.166, 0.375, Z1 - 0.0, 0.09, 0.035, 0.02);
  // top cornice trim
  creamB.box((X0 + X1) / 2, 2.115, Z1 - 0.01, X1 - X0 + 0.02, 0.03, 0.06);

  // ---- mullions + door rails ----
  for (let i = 0; i <= 5; i++) {
    const mx = IX0 - 0.02 + i * (doorW + mull) + 0.0;
    // centers between doors: -5.38, -4.62, ..., -1.58? simpler: place at IX0 + i*(doorW+mull) - 0.02
    metalB.box(IX0 + i * (doorW + mull) - 0.02, 1.26, -5.80, 0.04, 1.60, 0.055);
  }
  for (let i = 0; i < 6; i++) {
    const [dx0, dx1] = doorX(i);
    metalB.box((dx0 + dx1) / 2, 2.045, -5.80, 0.74, 0.05, 0.06);
    metalB.box((dx0 + dx1) / 2, 0.475, -5.80, 0.74, 0.05, 0.06);
    // glass pane
    glassBatch.quad('z+', (dx0 + dx1) / 2, 1.26, -5.812, 0.70, 1.56, 0, 0, 1, 1, 1);
    // handle near the meeting edge (right side of each door)
    const hx = dx1 - 0.075;
    metalB.add(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 8), hx, 1.14, -5.745);
    metalB.box(hx, 0.96, -5.762, 0.022, 0.03, 0.04);
    metalB.box(hx, 1.32, -5.762, 0.022, 0.03, 0.04);
  }

  // ---- interior back panel ----
  const backTex = makeCanvasTexture(1024, 384, (ctx, W, H) => {
    const g = lg(ctx, 0, 0, 0, H, [[0, '#dcebf5'], [0.3, '#c8deec'], [0.7, '#b4cfe2'], [1, '#9fbcd2']]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.5) / 6 * W;
      const gg = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.86)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - 40, 0, 80, H);
    }
    // subtle horizontal shelf shade
    for (let s = 0; s < 5; s++) { const y = H - (s / 5) * H; const sg = ctx.createLinearGradient(0, y - 26, 0, y + 8); sg.addColorStop(0, 'rgba(150,195,225,0)'); sg.addColorStop(0.7, 'rgba(140,185,220,0.35)'); sg.addColorStop(1, 'rgba(255,255,255,0.7)'); ctx.fillStyle = sg; ctx.fillRect(0, y - 26, W, 34); }
  }, { flipY: true, anisotropy: 8, name: 'cooler-back' });
  const back = plane(IX1 - IX0, 1.62, new THREE.MeshBasicMaterial({ map: backTex, fog: false }), (IX0 + IX1) / 2, 1.27, Z0 + 0.04, 0);
  back.name = 'cooler-back';
  group.add(back);

  // ---- shelves, LEDs, products ----
  const themes = [
    { // tea & water
      0: ['b_tea', 'b_water', 'b_barley', 'd_oolong', 'k_tea'],
      1: ['d_tea', 'd_barley', 'd_water', 'd_oolong', 'k_tea'],
      2: ['d_tea', 'd_barley', 'd_oolong', 'd_water', 's_hojicha'],
      3: ['s_water', 's_hojicha', 'c_oolong', 'd_water', 's_hojicha'],
      4: ['c_oolong', 'c_tea_lemon', 'c_juice', 'c_oolong'],
    },
    { // juice & milk
      0: ['k_milk', 'k_juice', 'k_soy', 'd_orange', 'd_apple'],
      1: ['d_orange', 'd_apple', 'd_peach', 'd_grape', 'd_orange'],
      2: ['d_peach', 'd_grape', 'd_apple', 's_yogurt', 'd_orange'],
      3: ['s_yogurt', 's_vitamin', 'c_juice', 'c_tea_lemon', 's_yogurt'],
      4: ['c_juice', 'c_tea_lemon', 'c_cola', 'c_soda'],
    },
    { // coffee & tea
      0: ['d_cafe', 'd_milktea', 'k_tea', 'd_barley'],
      1: ['d_cafe', 'd_milktea', 'd_tea', 'd_oolong', 'd_barley'],
      2: ['d_milktea', 'd_cafe', 'd_tea', 'c_latte', 'c_coffee_mild'],
      3: ['c_coffee_black', 'c_coffee_mild', 'c_latte', 'c_coffee_black', 'c_latte'],
      4: ['c_coffee_black', 'c_coffee_mild', 'c_energy', 'c_coffee_black'],
    },
    { // soda & sports
      0: ['d_sports', 'd_ramune', 'd_water', 'b_water', 'd_cola'],
      1: ['d_cola', 'd_sports', 'd_ramune', 'd_water', 'd_sports'],
      2: ['d_ramune', 'd_cola', 'd_sports', 's_water', 's_vitamin'],
      3: ['c_cola', 'c_soda', 'c_energy', 'c_soda', 's_vitamin'],
      4: ['c_cola', 'c_soda', 'c_energy', 'c_cola'],
    },
    { // mixed tea / juice / sports
      0: ['d_orange', 'd_tea', 'b_tea', 'd_apple', 'b_barley'],
      1: ['d_tea', 'd_apple', 'd_peach', 'd_orange', 'd_grape'],
      2: ['d_oolong', 'd_sports', 'd_water', 's_yogurt', 'd_barley'],
      3: ['c_oolong', 'c_tea_lemon', 'c_juice', 's_hojicha', 'c_latte'],
      4: ['c_coffee_mild', 'c_soda', 'c_energy', 'c_juice'],
    },
    { // water & tea + a few cans
      0: ['b_water', 'b_tea', 'd_water', 'd_oolong', 'b_barley'],
      1: ['d_water', 'd_tea', 'd_barley', 'd_sports', 'd_oolong'],
      2: ['d_water', 'd_oolong', 'd_sports', 's_water', 'd_tea'],
      3: ['c_oolong', 'c_soda', 'c_cola', 'c_tea_lemon', 'c_oolong'],
      4: ['c_oolong', 'c_cola', 'c_soda', 'c_energy'],
    },
  ];

  for (let d = 0; d < 6; d++) {
    const [dx0, dx1] = doorX(d);
    const center = (dx0 + dx1) / 2;
    // shelf boards
    for (let s = 0; s < 5; s++) {
      coolShelfB.box(center, shelves[s] - 0.011, Z0 + 0.26, 0.70, 0.022, 0.50);
      // LED under each shelf (front edge) + vertical edge LEDs
      emissiveB.box(center, shelves[s] - 0.028, -5.885, 0.66, 0.012, 0.014);
    }
    emissiveB.box(dx0 + 0.022, 1.26, -5.875, 0.018, 1.58, 0.014);
    emissiveB.box(dx1 - 0.022, 1.26, -5.875, 0.018, 1.58, 0.014);
    // price strips
    for (let s = 0; s < 5; s++) addStrip(strips.cooler, 'z+', -5.862, dx0 + 0.025, dx1 - 0.025, shelves[s] - 0.024, 0.044);
    // products
    for (let s = 0; s < 5; s++) {
      const pool = pick(goods, themes[d][s]);
      fillRow(G, pool, 'z+', -5.90, dx0 + 0.022, dx1 - 0.022, shelves[s], rng, {
        rows: 3, rowGap: 0.082, gap: 0.007, tints: [1, 0.66, 0.46], hScale: 0.92, jitterH: 0.09,
      });
    }
  }

  // ---- glass material/mesh ----
  const glassMat = new THREE.MeshBasicMaterial({ map: T.glass, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: true });
  const glassMesh = glassBatch.build(glassMat, { name: 'cooler-glass' });
  glassMesh.renderOrder = 3;
  group.add(glassMesh);

  // ---- header lightbox ----
  tealB.box((X0 + X1) / 2 + 0.01, 2.35, -5.795, X1 - X0 + 0.04, 0.48, 0.06);
  const hdr = plane(4.68, 0.42, signMat(T.coolerHeader, { intensity: 0.84 }), -3.10, 2.35, -5.762, 0);
  hdr.name = 'cooler-header';
  group.add(hdr);
  // side fins for header
  for (const xx of [X0 - 0.01, X1 + 0.01]) tealB.box(xx, 2.35, -5.79, 0.05, 0.48, 0.08);

  // ---- build batches ----
  group.add(tealB.build(MAT.tealDeep, { name: 'cooler-teal', outline: 0.66 }));
  group.add(creamB.build(MAT.cream, { name: 'cooler-cream', noOutline: true }));
  group.add(darkB.build(MAT.metalDark, { name: 'cooler-dark', outline: 0.6 }));
  group.add(metalB.build(MAT.metalDark, { name: 'cooler-metal', noOutline: true }));
  group.add(coolShelfB.build(new THREE.MeshToonMaterial({ color: '#e2edf4', emissive: new THREE.Color('#86b2cc'), emissiveIntensity: 0.14 }), { name: 'cooler-shelves', noOutline: true }));
  group.add(emissiveB.build(new THREE.MeshBasicMaterial({ color: new THREE.Color('#dcebf7').multiplyScalar(1.2), fog: false }), { name: 'cooler-leds', noOutline: true }));

  // (cooler glow comes from the LED strips + back-panel gradient; no wash sprites)

  // =======================================================================
  // SAKE / SNACKS back-left shelf
  // =======================================================================
  {
    const aX0 = -7.30, aX1 = -5.60, aZ0 = -6.36, aZ1 = -5.84;
    const aTiers = [0.46, 0.84, 1.20, 1.54];
    const bCream = new Batch(), bWood = new Batch(), bDark = new Batch();
    bWood.box((aX0 + aX1) / 2, 0.38, (aZ0 + aZ1) / 2, aX1 - aX0, 0.16, aZ1 - aZ0);
    bCream.box((aX0 + aX1) / 2, 0.445, (aZ0 + aZ1) / 2, aX1 - aX0 + 0.02, 0.035, aZ1 - aZ0 + 0.02);
    bWood.box(aX0 + 0.02, 1.12, (aZ0 + aZ1) / 2, 0.04, 1.56, aZ1 - aZ0);
    bWood.box(aX1 - 0.02, 1.12, (aZ0 + aZ1) / 2, 0.04, 1.56, aZ1 - aZ0);
    bWood.box((aX0 + aX1) / 2, 1.92, (aZ0 + aZ1) / 2, aX1 - aX0, 0.05, aZ1 - aZ0);
    bWood.box((aX0 + aX1) / 2, 1.12, aZ0 + 0.03, aX1 - aX0, 1.56, 0.05);
    for (const y of aTiers) {
      bCream.box((aX0 + aX1) / 2, y - 0.013, (aZ0 + aZ1) / 2, aX1 - aX0 - 0.06, 0.026, aZ1 - aZ0 - 0.05);
      bWood.box((aX0 + aX1) / 2, y - 0.028, aZ1 - 0.02, aX1 - aX0 - 0.04, 0.056, 0.024);
      addStrip(strips.cooler, 'z+', aZ1 + 0.0, aX0 + 0.05, aX1 - 0.05, y - 0.028, 0.044);
    }
    const pool = pick(goods, ['c_beer', 'c_beer', 'c_chuhai', 'c_chuhai', 'c_oolong', 'c_juice', 'b_tea', 'b_barley', 'sn_senbei', 'sn_chips_salt', 'sn_kinoko', 'sn_stick']);
    for (const y of aTiers) {
      fillRow(G, pool, 'z+', -5.90, aX0 + 0.07, aX1 - 0.07, y, rng, { rows: 2, rowGap: 0.078, gap: 0.011, tints: [1, 0.68], hScale: 0.98, jitterH: 0.12 });
    }
    addShelfBack(backs, 'z+', -6.30, aX0 + 0.05, aX1 - 0.05, 0.48, 1.90, 0.66);
    // header
    bDark.box((aX0 + aX1) / 2, 2.14, -5.815, aX1 - aX0 + 0.02, 0.36, 0.06);
    const ah = plane(1.42, 0.33, signMat(T.station.alcoholHeader, { intensity: 0.86 }), (aX0 + aX1) / 2, 2.14, -5.782, 0);
    group.add(ah);
    group.add(bCream.build(MAT.cream, { name: 'alcohol-cream', noOutline: true }));
    group.add(bWood.build(MAT.woodDark, { name: 'alcohol-wood', noOutline: true }));
    group.add(bDark.build(MAT.metalDark, { name: 'alcohol-dark', noOutline: true }));
  }

  // =======================================================================
  // BREAD / SNACK back shelf (narrow)
  // =======================================================================
  {
    const bX0 = -0.62, bX1 = 0.32, bZ0 = -6.36, bZ1 = -5.86;
    const bTiers = [0.46, 0.82, 1.16, 1.50];
    const bCream = new Batch(), bTeal = new Batch(), bDark = new Batch();
    bTeal.box((bX0 + bX1) / 2, 0.37, (bZ0 + bZ1) / 2, bX1 - bX0, 0.14, bZ1 - bZ0);
    bCream.box((bX0 + bX1) / 2, 0.435, (bZ0 + bZ1) / 2, bX1 - bX0 + 0.02, 0.035, bZ1 - bZ0 + 0.02);
    bCream.box(bX0 + 0.02, 1.10, (bZ0 + bZ1) / 2, 0.04, 1.52, bZ1 - bZ0);
    bCream.box(bX1 - 0.02, 1.10, (bZ0 + bZ1) / 2, 0.04, 1.52, bZ1 - bZ0);
    bCream.box((bX0 + bX1) / 2, 1.90, (bZ0 + bZ1) / 2, bX1 - bX0, 0.05, bZ1 - bZ0);
    bTeal.box((bX0 + bX1) / 2, 1.10, bZ0 + 0.03, bX1 - bX0, 1.5, 0.05);
    for (const y of bTiers) {
      bCream.box((bX0 + bX1) / 2, y - 0.013, (bZ0 + bZ1) / 2, bX1 - bX0 - 0.06, 0.026, bZ1 - bZ0 - 0.05);
      bCream.box((bX0 + bX1) / 2, y - 0.028, bZ1 - 0.02, bX1 - bX0 - 0.04, 0.056, 0.024);
      addStrip(strips.snack, 'z+', bZ1, bX0 + 0.05, bX1 - 0.05, y - 0.028, 0.044);
    }
    const pool = [...goods.byKind.bread, ...goods.byKind.bread, ...pick(goods, ['bx_cookie', 'bx_caramel', 'bx_wafer'])];
    for (const y of bTiers) fillRow(G, pool, 'z+', -5.92, bX0 + 0.06, bX1 - 0.06, y, rng, { rows: 2, rowGap: 0.078, gap: 0.01, tints: [1, 0.68], hScale: 0.96 });
    addShelfBack(backs, 'z+', -6.30, bX0 + 0.05, bX1 - 0.05, 0.48, 1.88, 0.94);
    bDark.box((bX0 + bX1) / 2, 2.11, -5.845, bX1 - bX0 + 0.02, 0.36, 0.06);
    const bh = plane(0.94, 0.29, signMat(T.station.breadHeader, { intensity: 0.86 }), (bX0 + bX1) / 2, 2.11, -5.812, 0);
    group.add(bh);
    group.add(bCream.build(MAT.cream, { name: 'bread-cream', noOutline: true }));
    group.add(bTeal.build(MAT.tealDeep, { name: 'bread-teal', noOutline: true }));
    group.add(bDark.build(MAT.metalDark, { name: 'bread-dark', noOutline: true }));
  }

  // =======================================================================
  // LOCKERS + plant + staff door + fire extinguisher + stock crates
  // =======================================================================
  {
    const lX0 = 0.42, lX1 = 1.26, lZ0 = -6.36, lZ1 = -5.96, lY1 = 2.12;
    const lk = new Batch(), lkLight = new Batch(), lkDark = new Batch(), lkMetal = new Batch();
    lk.box((lX0 + lX1) / 2, 0.30 + (lY1 - 0.30) / 2, (lZ0 + lZ1) / 2, lX1 - lX0, lY1 - 0.30, lZ1 - lZ0);
    lkDark.box((lX0 + lX1) / 2, 0.33, (lZ0 + lZ1) / 2 + 0.01, lX1 - lX0 + 0.02, 0.06, lZ1 - lZ0 + 0.02);
    lkLight.box((lX0 + lX1) / 2, lY1 + 0.02, (lZ0 + lZ1) / 2, lX1 - lX0 + 0.03, 0.04, lZ1 - lZ0 + 0.03);
    for (let i = 0; i < 3; i++) {
      const dx = lX0 + 0.01 + i * 0.28;
      lkLight.box(dx + 0.135, 1.20, lZ1 - 0.005, 0.265, 1.68, 0.03);
      // vents
      for (let v = 0; v < 4; v++) lkDark.box(dx + 0.135, 1.94 - v * 0.036, lZ1 + 0.012, 0.16, 0.014, 0.01);
      // handle
      lkMetal.box(dx + 0.225, 1.12, lZ1 + 0.022, 0.022, 0.13, 0.03);
      lkMetal.box(dx + 0.225, 1.12, lZ1 + 0.01, 0.015, 0.07, 0.02);
      // number plate
      lkDark.box(dx + 0.135, 1.74, lZ1 + 0.016, 0.09, 0.06, 0.01);
    }
    // staff label
    const lbl = plane(0.16, 0.1, signMat(T.station.lockerLabel, { intensity: 0.9 }), lX0 + 0.42, 1.54, lZ1 + 0.026, 0);
    group.add(lbl);

    // plant on top of lockers
    const potB = new Batch(), leafB = new Batch(), leafB2 = new Batch();
    potB.cyl(lX0 + 0.22, lY1 + 0.11, -6.15, 0.085, 0.065, 0.16, 12);
    potB.cyl(lX0 + 0.22, lY1 + 0.19, -6.15, 0.09, 0.09, 0.025, 12);
    const leaves = [[0, 0.34, 0, 0.11, 0.07, 0.02], [-0.09, 0.3, 0.03, 0.1, 0.055, -0.5], [0.09, 0.31, -0.02, 0.1, 0.055, 0.5], [-0.03, 0.42, 0.04, 0.085, 0.05, -0.2], [0.05, 0.43, -0.04, 0.08, 0.045, 0.3], [0, 0.26, 0.05, 0.11, 0.06, 0.1]];
    for (let i = 0; i < leaves.length; i++) {
      const [dx, dy, dz, sx, sy, rz] = leaves[i];
      (i % 2 ? leafB2 : leafB).add(new THREE.SphereGeometry(1, 8, 6), lX0 + 0.22 + dx, lY1 + dy, -6.15 + dz, 0, 0, rz, sx, sy, 0.04);
    }
    // little box on locker top
    lkDark.box(lX0 + 0.63, lY1 + 0.13, -6.15, 0.26, 0.22, 0.22);
    lk.box(lX0 + 0.63, lY1 + 0.25, -6.15, 0.28, 0.02, 0.24);

    group.add(lk.build(MAT.locker, { name: 'lockers-body', outline: 0.66 }));
    group.add(lkLight.build(MAT.cream, { name: 'locker-doors', outline: 0.66 }));
    group.add(lkDark.build(MAT.lockerDark, { name: 'locker-dark', noOutline: true }));
    group.add(lkMetal.build(MAT.metal, { name: 'locker-metal', noOutline: true }));
    group.add(potB.build(MAT.coralDeep, { name: 'plant-pot', noOutline: true }));
    group.add(leafB.build(MAT.green, { name: 'plant-leaf-1', noOutline: true }));
    group.add(leafB2.build(new THREE.MeshToonMaterial({ color: '#7cc142' }), { name: 'plant-leaf-2', noOutline: true }));

    // ---- staff door ----
    const dX0 = 1.38, dX1 = 2.18, dY0 = 0.30, dY1 = 2.34, dZ = -6.34;
    const fr = new Batch(), leaf = new Batch(), drk = new Batch(), met = new Batch();
    fr.box(dX0 - 0.035, (dY0 + dY1 + 0.06) / 2, dZ + 0.01, 0.07, dY1 - dY0 + 0.12, 0.07);
    fr.box(dX1 + 0.035, (dY0 + dY1 + 0.06) / 2, dZ + 0.01, 0.07, dY1 - dY0 + 0.12, 0.07);
    fr.box((dX0 + dX1) / 2, dY1 + 0.045, dZ + 0.01, dX1 - dX0 + 0.14, 0.09, 0.07);
    leaf.box((dX0 + dX1) / 2, (dY0 + dY1) / 2, dZ + 0.005, dX1 - dX0 - 0.02, dY1 - dY0 - 0.02, 0.045);
    // kick plate + push plate + handle
    met.box((dX0 + dX1) / 2 - 0.02, 0.43, dZ + 0.032, dX1 - dX0 - 0.10, 0.24, 0.012);
    met.box(dX1 - 0.15, 1.10, dZ + 0.034, 0.14, 0.26, 0.014);
    drk.box(dX1 - 0.10, 1.08, dZ + 0.05, 0.035, 0.12, 0.04);
    // porthole with warm backroom glow
    const ph = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshBasicMaterial({ color: '#ffe3a4', fog: false }));
    ph.position.set(dX0 + 0.26, 1.72, dZ + 0.033); group.add(ph);
    const phRing = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.132, 20), new THREE.MeshBasicMaterial({ color: '#bdb29c', fog: false, side: THREE.DoubleSide }));
    phRing.position.set(dX0 + 0.26, 1.72, dZ + 0.036); group.add(phRing);
    // sign + lightbox
    const dsign = plane(0.44, 0.22, signMat(T.station.staffDoor, { intensity: 0.9 }), (dX0 + dX1) / 2 + 0.06, 1.40, dZ + 0.035, 0);
    group.add(dsign);
    fr.box((dX0 + dX1) / 2, 2.50, dZ + 0.02, 0.58, 0.17, 0.05);
    const sl = plane(0.54, 0.135, signMat(T.station.staffLight, { intensity: 0.86 }), (dX0 + dX1) / 2, 2.50, dZ + 0.048, 0);
    group.add(sl);
    // wall poster above lockers
    {
      const rg = env.signReg.poster_staff;
      env.SA.quad('z+', 0.84, 2.58, -6.345, 0.42, 0.58, rg.u0, rg.v0, rg.u1, rg.v1, 1);
    }
    group.add(fr.build(MAT.tealDeep, { name: 'staffdoor-frame', outline: 0.66 }));
    group.add(leaf.build(new THREE.MeshToonMaterial({ color: '#d9cdb4' }), { name: 'staffdoor-leaf', outline: 0.66 }));
    group.add(drk.build(MAT.metalDark, { name: 'staffdoor-dark', noOutline: true }));
    group.add(met.build(MAT.metal, { name: 'staffdoor-metal', noOutline: true }));

    // fire extinguisher near door
    const ext = new Batch(), extDark = new Batch();
    ext.cyl(2.28, 0.56, -6.12, 0.065, 0.065, 0.36, 12);
    ext.add(new THREE.SphereGeometry(0.065, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 2.28, 0.74, -6.12, 0, 0, 0, 1, 0.7, 1);
    extDark.cyl(2.28, 0.80, -6.12, 0.025, 0.03, 0.08, 8);
    extDark.box(2.28, 0.85, -6.12, 0.055, 0.03, 0.055);
    extDark.cyl(2.28, 0.66, -6.06, 0.014, 0.014, 0.2, 6);
    group.add(ext.build(MAT.red, { name: 'extinguisher', outline: 0.6 }));
    group.add(extDark.build(MAT.metalDark, { name: 'extinguisher-dark', noOutline: true }));

    // stock crates in back-right corner
    const crateB = new Batch(), crateT = new Batch(), crateK = new Batch();
    crateT.box(2.14, 0.47, -5.36, 0.38, 0.34, 0.46);
    crateT.box(2.14, 0.85, -5.38, 0.36, 0.38, 0.42);
    crateK.box(2.13, 1.20, -5.38, 0.30, 0.30, 0.36);
    crateK.box(2.14, 0.33, -5.36, 0.38, 0.06, 0.46);
    for (let i = 0; i < 3; i++) { crateB.box(2.14, 0.53 + i * 0.09, -5.36, 0.39, 0.035, 0.47); }
    crateB.box(2.14, 0.85, -5.38, 0.37, 0.05, 0.43);
    group.add(crateT.build(MAT.tealDeep, { name: 'stock-crate-teal', noOutline: true }));
    group.add(crateK.build(MAT.creamDeep, { name: 'stock-crate-kraft', noOutline: true }));
    group.add(crateB.build(MAT.tealDark, { name: 'stock-crate-bands', noOutline: true }));

    // right wall poster
    {
      const rg = env.signReg.poster_brand;
      env.SA.quad('x-', 2.35, 2.02, -4.98, 0.62, 0.86, rg.u0, rg.v0, rg.u1, rg.v1, 1);
    }
  }

  return group;
}
