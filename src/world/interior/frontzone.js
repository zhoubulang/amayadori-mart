// Front window zone: magazine rack (covers face the street), ice-cream chest, promo bin, baskets.
import * as THREE from 'three';
import { MAT, Batch, CardBatch, plane, signMat, makeGlowSprite, toon } from './kit.js';
import { PLAN } from './plan.js';
import { shuffled } from './products.js';
import { addWobbler } from './gondolas.js';

export function buildFrontZone(env) {
  const { M, G, T, mags, goods, rng } = env;
  const group = new THREE.Group(); group.name = 'front-zone';

  // =======================================================================
  // MAGAZINE RACK along front-left window (x -7.20..-2.48, z 0.20..0.56)
  // =======================================================================
  {
    const x0 = -7.20, x1 = -2.48, zB = 0.20, zF = 0.565;
    const teal = new Batch(), cream = new Batch(), dark = new Batch(), coral = new Batch();
    // plinth + kick
    teal.box((x0 + x1) / 2, 0.385, (zB + zF) / 2, x1 - x0, 0.17, zF - zB);
    dark.box((x0 + x1) / 2, 0.315, (zB + zF) / 2 + 0.005, x1 - x0 + 0.02, 0.035, zF - zB + 0.02);
    cream.box((x0 + x1) / 2, 0.475, (zB + zF) / 2, x1 - x0 - 0.04, 0.035, zF - zB - 0.02);
    // side panels
    for (const sx of [x0 + 0.022, x1 - 0.022]) {
      teal.box(sx, 0.86, (zB + zF) / 2, 0.045, 1.12, zF - zB);
      cream.box(sx, 1.425, (zB + zF) / 2, 0.055, 0.03, zF - zB + 0.01);
    }
    // back panel (faces interior) + magBack graphic
    teal.box((x0 + x1) / 2, 0.86, 0.212, x1 - x0 - 0.06, 1.12, 0.026);
    const backP = plane(4.66, 1.09, signMat(T.magBack, { intensity: 0.84 }), (x0 + x1) / 2, 0.86, 0.196, Math.PI);
    backP.name = 'mag-back';
    group.add(backP);
    // dark display backing behind covers
    teal.box((x0 + x1) / 2, 0.90, 0.36, x1 - x0 - 0.08, 0.86, 0.02);
    // tier lips
    const tiers = [
      { base: 0.50, cz: 0.535, lip: [0.468, 0.500, 0.42, 0.565] },
      { base: 0.76, cz: 0.497, lip: [0.728, 0.760, 0.40, 0.530] },
      { base: 1.02, cz: 0.459, lip: [0.988, 1.020, 0.38, 0.492] },
    ];
    for (const t of tiers) {
      const [y0, y1, z0, z1] = t.lip;
      cream.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0 - 0.075, y1 - y0, z1 - z0);
      coral.box((x0 + x1) / 2, y1 - 0.004, z1, x1 - x0 - 0.085, 0.008, 0.012);
    }
    // top rail
    teal.box((x0 + x1) / 2, 1.305, 0.435, x1 - x0 - 0.075, 0.05, 0.15);
    cream.box((x0 + x1) / 2, 1.335, 0.435, x1 - x0 - 0.06, 0.014, 0.16);
    coral.box((x0 + x1) / 2, 1.30, 0.512, x1 - x0 - 0.08, 0.012, 0.012);

    // covers: 3 tiers x 20
    const all = mags.covers;
    for (let ti = 0; ti < 3; ti++) {
      const order = shuffled(all, rng);
      const t = tiers[ti];
      const n = 20;
      const startX = -7.12 + (ti % 2 ? 0.03 : 0);
      for (let k = 0; k < n; k++) {
        const c = order[k % order.length];
        const cx = startX + k * 0.228 + 0.104;
        M.card('z+', cx, t.base + 0.004, t.cz, 0.26, c.region, 1, { w: 0.208 });
      }
    }

    // header lightbox (3.4 m wide, centered)
    teal.box(-4.84, 1.445, 0.365, 3.5, 0.27, 0.055);
    coral.box(-4.84, 1.585, 0.365, 3.52, 0.016, 0.06);
    const mh = plane(3.4, 0.232, signMat(T.magHeader, { intensity: 0.86 }), -4.84, 1.44, 0.394, 0);
    mh.name = 'mag-header';
    group.add(mh);
    for (const px of [-6.62, -3.06]) dark.box(px, 1.36, 0.36, 0.035, 0.14, 0.045);

    group.add(teal.build(MAT.tealDeep, { name: 'mags-teal', outline: 0.66 }));
    group.add(cream.build(MAT.cream, { name: 'mags-cream', outline: 0.6 }));
    group.add(dark.build(MAT.metalDark, { name: 'mags-dark', noOutline: true }));
    group.add(coral.build(MAT.coral, { name: 'mags-coral', noOutline: true }));

    // covers batch mesh (own atlas/material) added by interior.js via env.M build
  }

  // =======================================================================
  // ICE-CREAM CHEST FREEZER (x -2.28..-0.96, z 0.05..0.57)
  // =======================================================================
  {
    const fx0 = -2.28, fx1 = -0.96, fz0 = 0.05, fz1 = 0.57;
    const fc = (fx0 + fx1) / 2, fzc = (fz0 + fz1) / 2;
    const cream = new Batch(), teal = new Batch(), dark = new Batch(), coral = new Batch(), metalB = new Batch();
    // body
    cream.box(fc, 0.69, fzc, fx1 - fx0, 0.66, fz1 - fz0);
    // kick
    teal.box(fc, 0.335, fzc, fx1 - fx0 + 0.02, 0.07, fz1 - fz0 + 0.03);
    dark.box(fc, 0.31, fzc, fx1 - fx0 + 0.03, 0.025, fz1 - fz0 + 0.04);
    // side trims
    for (const sx of [fx0 - 0.006, fx1 + 0.006]) teal.box(sx, 0.69, fzc, 0.018, 0.64, fz1 - fz0 + 0.01);
    // rim
    const ry0 = 1.02, ry1 = 1.075;
    teal.box(fc, (ry0 + ry1) / 2, fz1 - 0.025, fx1 - fx0 + 0.035, ry1 - ry0, 0.05);
    teal.box(fc, (ry0 + ry1) / 2, fz0 + 0.025, fx1 - fx0 + 0.035, ry1 - ry0, 0.05);
    teal.box(fx0 - 0.008, (ry0 + ry1) / 2, fzc, 0.04, ry1 - ry0, fz1 - fz0 + 0.03);
    teal.box(fx1 + 0.008, (ry0 + ry1) / 2, fzc, 0.04, ry1 - ry0, fz1 - fz0 + 0.03);
    coral.box(fc, ry1 - 0.004, fz1 + 0.008, fx1 - fx0 + 0.03, 0.012, 0.02);
    // dark interior well
    dark.box(fc, 1.0, fzc, fx1 - fx0 - 0.04, 0.05, fz1 - fz0 - 0.04);
    // front graphic
    const frontP = plane(1.32, 0.6445, signMat(T.freezerFront, { intensity: 0.85 }), fc, 0.70, fz1 + 0.002, 0);
    frontP.name = 'freezer-front';
    group.add(frontP);
    // glass lid (two panes) + handles
    const glass = new CardBatch();
    glass.quad('z+', fc - 0.32, 1.10, fzc, 0.63, 0.47, 0, 0, 1, 1, 1);
    glass.quad('z+', fc + 0.32, 1.10, fzc, 0.63, 0.47, 0, 0, 1, 1, 1);
    const gm = glass.build(new THREE.MeshBasicMaterial({ map: T.glass, transparent: true, opacity: 0.92, depthWrite: false, fog: false }), { name: 'freezer-glass' });
    gm.renderOrder = 3;
    group.add(gm);
    // top rail frame around glass
    teal.box(fc, 1.085, fz0 + 0.028, fx1 - fx0 - 0.02, 0.03, 0.03);
    teal.box(fc, 1.085, fz1 - 0.028, fx1 - fx0 - 0.02, 0.03, 0.03);
    // sliding handle bars
    metalB.box(fc - 0.02, 1.12, fz1 - 0.06, 0.24, 0.02, 0.028);
    metalB.box(fc + 0.02, 1.12, fz0 + 0.07, 0.24, 0.02, 0.028);
    // header lightbox on the back edge
    teal.box(fc, 1.185, fz0 + 0.05, 0.74, 0.27, 0.05);
    coral.box(fc, 1.318, fz0 + 0.05, 0.76, 0.018, 0.055);
    const fh = plane(0.70, 0.205, signMat(T.freezerHeader, { intensity: 0.86 }), fc, 1.185, fz0 + 0.078, 0);
    fh.name = 'freezer-header';
    group.add(fh);
    // planogram glowing inside (facing up)
    const topMat = new THREE.MeshBasicMaterial({ map: T.freezerTop, fog: false, toneMapped: true });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.48), topMat);
    top.rotation.x = -Math.PI / 2;
    top.position.set(fc, 1.046, fzc);
    top.name = 'freezer-planogram';
    group.add(top);

    group.add(cream.build(MAT.cream, { name: 'freezer-cream', outline: 0.7 }));
    group.add(teal.build(MAT.tealDeep, { name: 'freezer-teal', outline: 0.7 }));
    group.add(dark.build(MAT.metalDark, { name: 'freezer-dark', noOutline: true }));
    group.add(coral.build(MAT.coral, { name: 'freezer-coral', noOutline: true }));
    group.add(metalB.build(MAT.metal, { name: 'freezer-metal', noOutline: true }));

    // cold glow + tiny cool point light
    group.add(makeGlowSprite('#bfe8ff', 1.25, 0.07, { position: [fc, 1.16, 0.38] }));
    addWobbler(group, env, 'point', -1.03, 1.30, 0.60, 0.15, 0.12);
  }

  // =======================================================================
  // PROMO DUMP BIN with new snack bags (x -0.80..-0.14, z 0.17..0.56)
  // =======================================================================
  {
    const px0 = -0.80, px1 = -0.14, pz0 = 0.17, pz1 = 0.56;
    const pc = (px0 + px1) / 2;
    const coral = new Batch(), teal = new Batch(), dark = new Batch(), cream = new Batch();
    coral.box(pc, 0.57, (pz0 + pz1) / 2, px1 - px0, 0.54, pz1 - pz0);
    dark.box(pc, 0.315, (pz0 + pz1) / 2, px1 - px0 + 0.02, 0.035, pz1 - pz0 + 0.02);
    teal.box(pc, 0.855, (pz0 + pz1) / 2, px1 - px0 + 0.03, 0.05, pz1 - pz0 + 0.03);
    cream.box(pc, 0.79, (pz0 + pz1) / 2 - 0.02, px1 - px0 - 0.06, 0.14, pz1 - pz0 - 0.12);
    const pfront = plane(0.66, 0.31, signMat(T.station.promoBin, { intensity: 0.86 }), pc, 0.60, pz1 + 0.002, 0);
    pfront.name = 'promo-bin-front';
    group.add(pfront);
    // snack bags piled in the bin
    const picks = ['sn_chips_nori', 'sn_chips_salt', 'sn_gummy', 'sn_cookie', 'sn_popcorn', 'sn_marsh', 'sn_chips_consomme', 'sn_shrimp'];
    const frontY = 0.80;
    const rows = [
      { z: 0.548, xs: [-0.69, -0.53, -0.37, -0.21], tint: 1, hs: [0.245, 0.235, 0.245, 0.23] },
      { z: 0.492, xs: [-0.62, -0.45, -0.28], tint: 0.74, hs: [0.235, 0.25, 0.235] },
      { z: 0.44, xs: [-0.54, -0.36], tint: 0.54, hs: [0.24, 0.235] },
    ];
    let pi = 0;
    for (const r of rows) {
      for (let k = 0; k < r.xs.length; k++) {
        const it = goods.items[picks[pi % picks.length]]; pi++;
        G.card('z+', r.xs[k], r.z > 0.5 ? frontY : 0.77, r.z, r.hs[k], it.region, r.tint);
      }
    }
    // extra box on top of pile
    const bx = goods.items['sn_kinoko'];
    G.card('z+', -0.47, 0.99, 0.50, 0.2, bx.region, 1);
    addWobbler(group, env, 'new', -0.32, 1.16, 0.50, 0.17, 0.1);
    group.add(coral.build(MAT.coralDeep, { name: 'promo-bin', outline: 0.66 }));
    group.add(teal.build(MAT.tealDeep, { name: 'promo-bin-teal', outline: 0.66 }));
    group.add(dark.build(MAT.metalDark, { name: 'promo-bin-dark', noOutline: true }));
    group.add(cream.build(MAT.cream, { name: 'promo-bin-cream', noOutline: true }));
  }

  // =======================================================================
  // SHOPPING BASKET STACK near the door (0.39, 0.41)
  // =======================================================================
  {
    const bx = 0.39, bz = 0.41;
    const body = new Batch(), rimB = new Batch(), metalB = new Batch(), dark = new Batch();
    for (let k = 0; k < 5; k++) {
      const y = 0.30 + k * 0.058;
      body.box(bx, y + 0.095, bz, 0.34, 0.16, 0.26);
      rimB.box(bx, y + 0.18, bz, 0.38, 0.036, 0.30);
      // handle arms + top bar (raised on the top basket only)
      if (k === 4) {
        rimB.box(bx - 0.19, y + 0.245, bz, 0.022, 0.13, 0.035);
        rimB.box(bx + 0.19, y + 0.245, bz, 0.022, 0.13, 0.035);
        rimB.box(bx, y + 0.315, bz, 0.40, 0.024, 0.04);
      }
    }
    // teal band around the top basket
    dark.box(bx, 0.30 + 4 * 0.058 + 0.095, bz, 0.345, 0.035, 0.265);
    // sign on a pole
    metalB.cyl(bx, 0.86, bz - 0.02, 0.011, 0.011, 0.24, 8);
    metalB.box(bx, 0.74, bz - 0.02, 0.1, 0.02, 0.1);
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.185, 0.025), MAT.tealDeep);
    sb.position.set(bx, 1.02, bz - 0.03); group.add(sb);
    const sgn = plane(0.28, 0.175, signMat(T.station.basketSign, { intensity: 0.86 }), bx, 1.02, bz - 0.015, 0);
    group.add(sgn);

    group.add(body.build(MAT.coral, { name: 'baskets', outline: 0.58 }));
    group.add(rimB.build(MAT.cream, { name: 'basket-rims', outline: 0.58 }));
    group.add(metalB.build(MAT.metal, { name: 'basket-pole', noOutline: true }));
    group.add(dark.build(MAT.tealDeep, { name: 'basket-band', noOutline: true }));
  }

  return group;
}