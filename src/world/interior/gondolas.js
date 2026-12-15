// Three central gondola shelving rows with endcaps facing the street.
import * as THREE from 'three';
import { MAT, Batch, plane, signMat } from './kit.js';
import { PLAN } from './plan.js';
import { fillRow, addShelfBack, addStrip, shuffled } from './products.js';

export const GONDOLA = {
  z0: -4.95, z1: -2.52,
  endBack: -2.52, endFront: -2.14, headerZ: -2.10,
  half: 0.31,
  tiers: [0.46, 0.78, 1.10, 1.42],
  topY: 1.68, capTop: 1.72,
  headerY0: 1.74, headerY1: 2.08,
};

export function buildGondolas(env) {
  const { G, T, strips, backs, goods, rng } = env;
  const group = new THREE.Group(); group.name = 'gondolas';

  const frameB = new Batch();     // cream shelf structure
  const tealB = new Batch();      // plinth / trims
  const darkB = new Batch();      // kicks / details
  const coralB = new Batch();     // pinstripes

  const pools = {
    snack: [...goods.byKind.snack_bag, ...goods.byKind.snack_box],
    noodle: [...goods.byKind.cup, ...goods.byKind.instant, ...goods.byKind.canned],
    daily: [...goods.byKind.household, ...goods.byKind.snack_box],
    sweets: [...goods.byKind.sweets],
  };
  const endPools = {
    snack: [...goods.byKind.snack_bag, ...goods.byKind.snack_bag, ...goods.byKind.snack_box],
    noodle: [...goods.byKind.cup, ...goods.byKind.cup, ...goods.byKind.instant],
    daily: [...goods.byKind.sweets, ...goods.byKind.sweets],
  };
  // each gondola's endcap concept: A snacks, B cup noodles, C sweets
  const endKind = { snack: 'snack', noodle: 'noodle', daily: 'daily' };
  const endWob = { snack: ['new', 'no1'], noodle: ['no1', 'reco'], daily: ['new', 'sale'] };

  for (const g of PLAN.gondolas) {
    const cx = g.cx;
    const z0 = GONDOLA.z0, z1 = GONDOLA.z1;
    const eBack = GONDOLA.endBack, eFront = GONDOLA.endFront;
    const tiers = GONDOLA.tiers;
    const half = GONDOLA.half;

    // ---- side shelves + spine ----
    // plinth
    tealB.box(cx, 0.36, (z0 + z1) / 2, 0.66, 0.12, z1 - z0);
    darkB.box(cx, 0.315, (z0 + z1) / 2 + 0.004, 0.68, 0.035, z1 - z0 + 0.01);
    frameB.box(cx, 0.44, (z0 + z1) / 2, 0.68, 0.04, z1 - z0 + 0.02);
    frameB.box(cx, (0.46 + 1.68) / 2, (z0 + z1) / 2, 0.06, 1.22, z1 - z0);
    // top cap
    frameB.box(cx, 1.70, (z0 + z1) / 2 - 0.005, 0.68, 0.04, z1 - z0 + 0.03);
    tealB.box(cx, 1.726, (z0 + z1) / 2 - 0.005, 0.5, 0.012, z1 - z0 + 0.02);
    coralB.box(cx, 1.724, (z0 + z1) / 2 - 0.005, 0.6, 0.008, z1 - z0 + 0.03);

    for (const side of [-1, 1]) {
      const sx = cx + side * (half + 0.005);
      // shelf decks (tier 0 is the plinth top deck; keep a thin shelf board for consistency)
      for (let ti = 0; ti < tiers.length; ti++) {
        const y = tiers[ti];
        // shelf board
        frameB.box(cx + side * 0.17, y - 0.014, (z0 + z1) / 2, 0.28, 0.028, z1 - z0);
        // front lip
        frameB.box(cx + side * 0.316, y - 0.023, (z0 + z1) / 2, 0.022, 0.058, z1 - z0 + 0.01);
        // price strip
        addStrip(strips[g.cat === 'daily' ? 'daily' : g.cat], side > 0 ? 'x+' : 'x-', cx + side * 0.330, z0 + 0.02, z1 - 0.02, y - 0.023, 0.05);
      }
      // shelf back panels
      for (let ti = 0; ti < tiers.length; ti++) {
        const yb = tiers[ti] + 0.025;
        const yt = ti < tiers.length - 1 ? tiers[ti + 1] : GONDOLA.topY;
        addShelfBack(backs, side > 0 ? 'x+' : 'x-', cx + side * 0.045, z0 + 0.03, z1 - 0.03, yb, yt, 0.97);
      }
      // product rows per tier
      const pool = pools[g.cat];
      for (let ti = 0; ti < tiers.length; ti++) {
        const solidPool = ti === 0 ? pool : pool;
        fillRow(G, solidPool, side > 0 ? 'x+' : 'x-', cx + side * 0.30, z0 + 0.035, z1 - 0.035, tiers[ti], rng, {
          rows: 3, rowGap: 0.082, gap: 0.011, tints: [1, 0.66, 0.46], hScale: 0.96,
        });
      }
      // little teal end trim on the back end of the gondola
      tealB.box(cx + side * 0.319, 0.9, z0 + 0.005, 0.03, 0.88, 0.03);
    }
    // back end panel trim
    tealB.box(cx, 0.98, z0 - 0.008, 0.66, 1.3, 0.025);

    // ---- endcap ----
    // side panels
    for (const side of [-1, 1]) {
      frameB.box(cx + side * 0.33, 0.86, (eBack + eFront) / 2 - 0.01, 0.035, 1.12, eFront - eBack + 0.02);
      tealB.box(cx + side * 0.33, 0.36, (eBack + eFront) / 2 - 0.01, 0.04, 0.13, eFront - eBack + 0.02);
      coralB.box(cx + side * 0.345, 0.86, eBack - 0.005, 0.012, 1.0, 0.012);
    }
    // base plinth + deck
    tealB.box(cx, 0.36, (eBack + eFront) / 2, 0.66, 0.12, eFront - eBack);
    darkB.box(cx, 0.315, (eBack + eFront) / 2 + 0.004, 0.68, 0.035, eFront - eBack + 0.01);
    frameB.box(cx, 0.44, (eBack + eFront) / 2, 0.68, 0.04, eFront - eBack + 0.02);
    // endcap shelves
    for (let ti = 0; ti < tiers.length; ti++) {
      const y = tiers[ti];
      frameB.box(cx, y - 0.014, (eBack + eFront) / 2, 0.6, 0.028, eFront - eBack);
      frameB.box(cx, y - 0.023, eFront - 0.008, 0.62, 0.058, 0.022);
      addStrip(strips[endKind[g.cat] === 'noodle' ? 'noodle' : endKind[g.cat] === 'daily' ? 'snack' : 'snack'], 'z+', eFront + 0.006, cx - 0.29, cx + 0.29, y - 0.023, 0.05);
      if (ti < tiers.length - 1) addShelfBack(backs, 'z+', eBack + 0.035, cx - 0.29, cx + 0.29, y + 0.025, tiers[ti + 1], 0.97);
      else addShelfBack(backs, 'z+', eBack + 0.035, cx - 0.29, cx + 0.29, y + 0.025, GONDOLA.topY, 0.97);
    }
    // endcap product rows
    for (let ti = 0; ti < tiers.length; ti++) {
      fillRow(G, endPools[g.cat], 'z+', eFront - 0.005, cx - 0.285, cx + 0.285, tiers[ti], rng, {
        rows: 3, rowGap: 0.082, gap: 0.011, tints: [1, 0.68, 0.48], hScale: 0.94,
      });
    }
    // top cap
    frameB.box(cx, 1.70, (eBack + eFront) / 2, 0.68, 0.04, eFront - eBack + 0.02);
    tealB.box(cx, 1.726, (eBack + eFront) / 2, 0.56, 0.012, eFront - eBack + 0.02);
    coralB.box(cx, 1.724, eFront + 0.005, 0.66, 0.01, 0.02);

    // ---- endcap promo header board ----
    const hy0 = GONDOLA.headerY0, hy1 = GONDOLA.headerY1;
    tealB.box(cx, (hy0 + hy1) / 2, GONDOLA.headerZ - 0.024, 0.68, hy1 - hy0 + 0.05, 0.03);
    coralB.box(cx, hy1 + 0.03, GONDOLA.headerZ - 0.01, 0.68, 0.018, 0.05);
    for (const side of [-1, 1]) tealB.box(cx + side * 0.3, 1.735, GONDOLA.headerZ + 0.004, 0.035, 0.08, 0.045);
    {
      const erg = env.signReg['endcap_' + (g.cat === 'daily' ? 'sweets' : g.cat)];
      env.SA.quad('z+', cx, (hy0 + hy1) / 2, GONDOLA.headerZ, 0.64, 0.34, erg.u0, erg.v0, erg.u1, erg.v1, 1);
    }

    // ---- wobblers ----
    const wobs = endWob[g.cat];
    addWobbler(group, env, wobs[0], cx - 0.18, 1.60, GONDOLA.headerZ + 0.045, 0.15, -0.1);
    addWobbler(group, env, wobs[1], cx + 0.19, 1.20, eFront + 0.035, 0.15, 0.12);
    // tiny top-rail promo flags on cap corners
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), MAT.tealDeep);
    flag.position.set(cx - 0.29, 1.77, eFront - 0.03); group.add(flag);
    const flag2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), MAT.tealDeep);
    flag2.position.set(cx + 0.29, 1.77, eFront - 0.03); group.add(flag2);

    // ---- 3D cup-noodle stack on B endcap bottom deck (adds real volume) ----
    if (g.cat === 'noodle') {
      addCupStack(group, cx - 0.06, 0.46, eFront - 0.16);
    }
  }

  const mFrame = frameB.build(MAT.shelf, { name: 'gondola-frames', outline: 0.62 });
  const mTeal = tealB.build(MAT.tealDeep, { name: 'gondola-teal', outline: 0.62 });
  const mDark = darkB.build(MAT.dark, { name: 'gondola-kicks', outline: 0.62 });
  const mCoral = coralB.build(MAT.coral, { name: 'gondola-trims', noOutline: true });
  group.add(mFrame, mTeal, mDark, mCoral);
  return group;
}

export function addWobbler(parent, env, kind, x, y, z, size = 0.14, ry = 0) {
  if (!env.W || !env.wob || !env.wob[kind]) return null;
  // small yaw is ignored; big yaw selects the facing side (chiller sign faces +X)
  let ax = 'z+';
  if (Math.abs(ry) > 0.6) ax = ry > 0 ? 'x+' : 'x-';
  env.W.card(ax, x, y - size / 2, z, size, env.wob[kind], 1, { w: size });
  return null;
}

function addCupStack(group, x, baseY, z) {
  // a small pyramid of cup noodles on the endcap bottom deck: 3 rows of 3 cups
  const cupGeo = new THREE.CylinderGeometry(0.052, 0.04, 0.115, 14);
  const lidGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.012, 14);
  const bodyMat = new THREE.MeshToonMaterial({ color: '#fff3dc' });
  // instantiate manually with different colored bands (merged)
  const b = new Batch();
  const lids = new Batch();
  const cols = ['#e8453c', '#f2b03a', '#2a8fc0'];
  const bandB = [new Batch(), new Batch(), new Batch()];
  const rows = [{ n: 3, y: baseY + 0.006, z: z + 0.055 }, { n: 3, y: baseY + 0.006, z: z - 0.045 }, { n: 2, y: baseY + 0.12, z: z + 0.01 }];
  let ci = 0;
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const px = x + (i - (row.n - 1) / 2) * 0.115;
      b.add(cupGeo, px, row.y + 0.058, row.z);
      lids.add(lidGeo, px, row.y + 0.12, row.z);
      bandB[ci % 3].add(new THREE.CylinderGeometry(0.049, 0.043, 0.05, 14), px, row.y + 0.052, row.z);
      ci++;
    }
  }
  group.add(b.build(new THREE.MeshToonMaterial({ color: '#fff3dc' }), { name: 'cupstack-body', noOutline: true }));
  group.add(lids.build(new THREE.MeshToonMaterial({ color: '#ffd76a' }), { name: 'cupstack-lids', noOutline: true }));
  cols.forEach((c, i) => group.add(bandB[i].build(new THREE.MeshToonMaterial({ color: c }), { name: 'cupstack-band-' + i, noOutline: true })));
}