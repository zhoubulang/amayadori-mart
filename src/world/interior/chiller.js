// Left-wall open chilled case (bento / onigiri / sandwiches / salads / desserts) + ATM & copier corner.
import * as THREE from 'three';
import { MAT, GLOW, Batch, plane, signMat, makeCanvasTexture, lg } from './kit.js';
import { PLAN } from './plan.js';
import { fillRow, addStrip } from './products.js';

export function buildChiller(env) {
  const { F, T, strips, fresh, rng } = env;
  const group = new THREE.Group(); group.name = 'chiller';

  const X0 = -7.36, X1 = -6.72, Z0 = -5.60, Z1 = -1.55;
  const bayW = (Z1 - Z0) / 6;
  const bayKinds = ['onigiri', 'onigiri', 'bento', 'sandwich', 'salad', 'dessert'];
  const bayOf = (i) => ({ zA: Z1 - (i + 1) * bayW, zB: Z1 - i * bayW });
  const tiers = [0.80, 1.06, 1.32, 1.56];

  const creamB = new Batch();
  const tealB = new Batch();
  const darkB = new Batch();
  const shelfB = new Batch();
  const emissiveB = new Batch();
  const lipB = new Batch();

  // ---- base cabinet ----
  creamB.box((X0 + X1) / 2, 0.52, (Z0 + Z1) / 2, X1 - X0, 0.44, Z1 - Z0);
  tealB.box((X0 + X1) / 2, 0.315, (Z0 + Z1) / 2, X1 - X0 + 0.02, 0.03, Z1 - Z0 + 0.02);
  // front base graphic
  const basePlane = plane(Z1 - Z0, 0.44, signMat(T.deliBase, { intensity: 0.86 }), X1 - 0.006, 0.52, (Z0 + Z1) / 2, Math.PI / 2);
  group.add(basePlane);

  // ---- interior back panel (bright cool-white LED wall) ----
  const backTex = makeCanvasTexture(1024, 256, (ctx, W, H) => {
    const g = lg(ctx, 0, 0, 0, H, [[0, '#e2eef7'], [0.35, '#cee2ef'], [0.75, '#b8d3e6'], [1, '#a2c2d8']]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // bright vertical LED columns at bay joints
    for (let i = 0; i <= 6; i++) {
      const x = (i / 6) * W;
      const gg = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.88)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - 26, 0, 52, H);
      ctx.fillStyle = 'rgba(42,167,160,0.55)'; ctx.fillRect(x - 3, 0, 6, H);
    }
    // top / bottom warm shade
    const g2 = lg(ctx, 0, 0, 0, H, [[0, 'rgba(190,225,245,0.55)'], [0.18, 'rgba(255,255,255,0)'], [0.85, 'rgba(255,255,255,0)'], [1, 'rgba(160,205,230,0.5)']]);
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  }, { flipY: true, anisotropy: 8, name: 'chiller-back' });
  const back = plane(Z1 - Z0, 1.06, new THREE.MeshBasicMaterial({ map: backTex, fog: false }), X0 + 0.025, 1.30, (Z0 + Z1) / 2, Math.PI / 2);
  back.name = 'chiller-back';
  group.add(back);

  // side panels + canopy
  for (const zz of [Z0 + 0.018, Z1 - 0.018]) {
    creamB.box((X0 + X1) / 2 - 0.01, 1.30, zz, X1 - X0 - 0.02, 1.06, 0.036);
  }
  creamB.box((X0 - 0.0 + X1 - 0.02) / 2, 1.825, (Z0 + Z1) / 2, X1 - X0 - 0.02, 0.055, Z1 - Z0);
  // canopy underside LED
  emissiveB.box((X0 + X1) / 2 - 0.02, 1.79, (Z0 + Z1) / 2, 0.48, 0.016, Z1 - Z0 - 0.10);
  // header body + lightbox
  tealB.box((X0 + X1) / 2 + 0.005, 2.04, (Z0 + Z1) / 2, X1 - X0 - 0.01, 0.40, Z1 - Z0);
  darkB.box((X0 + X1) / 2 + 0.01, 2.255, (Z0 + Z1) / 2, X1 - X0 + 0.01, 0.03, Z1 - Z0 + 0.02);
  const head = plane(Z1 - Z0, 0.38, signMat(T.deliHeader, { intensity: 0.84 }), X1 - 0.004, 2.03, (Z0 + Z1) / 2, Math.PI / 2);
  head.name = 'chiller-header';
  group.add(head);
  // header end caps (teal fins)
  for (const zz of [Z0 - 0.02, Z1 + 0.02]) tealB.box(X1 - 0.035, 2.03, zz, 0.07, 0.44, 0.045);

  // ---- shelves + products ----
  for (let i = 0; i < 6; i++) {
    const { zA, zB } = bayOf(i);
    const kind = bayKinds[i];
    for (let ti = 0; ti < tiers.length; ti++) {
      const y = tiers[ti];
      shelfB.box((X0 + 0.025 + X1 - 0.08) / 2, y - 0.014, (zA + zB) / 2, (X1 - 0.08) - (X0 + 0.025), 0.028, bayW - 0.02);
      // front lip
      lipB.box(X1 - 0.074, y - 0.024, (zA + zB) / 2, 0.022, 0.06, bayW - 0.02);
      // price strip on lip front
      addStrip(strips.deli, 'x+', X1 - 0.062, zA + 0.02, zB - 0.02, y - 0.024, 0.046);
      // under-shelf LED line on the lip (cool white)
      emissiveB.box(X1 - 0.06, y - 0.052, (zA + zB) / 2, 0.012, 0.01, bayW - 0.06);
    }
    // product rows
    const pool = fresh.byKind[kind];
    const faceX = kind === 'onigiri' ? -6.86 : -6.80;
    for (let ti = 0; ti < tiers.length; ti++) {
      fillRow(F, pool, 'x+', faceX, zA + 0.028, zB - 0.028, tiers[ti], rng, {
        rows: 3, rowGap: 0.085, gap: 0.012, tints: [1, 0.66, 0.46], hScale: 0.98,
      });
    }
  }

  // ---- 3D onigiri in the two front bays ----
  group.add(buildOnigiri(F, fresh, [-2.225 + 0.3375, -2.90 + 0.3375], [0.80, 1.06, 1.32], -6.855));

  // ---- case LED glow accents ----
  const eng = emissiveB.build(new THREE.MeshBasicMaterial({ color: new THREE.Color('#dceaf5').multiplyScalar(1.1), fog: false }), { name: 'chiller-leds', noOutline: true });
  group.add(eng);

  // ---- ATM + copier at front-left corner ----
  const atm = { x0: -7.36, x1: -6.80, z0: -1.36, z1: -0.78, h: 1.56 };
  const cop = { x0: -7.36, x1: -6.80, z0: -0.74, z1: -0.10, h: 1.04 };
  // ATM body
  creamB.box((atm.x0 + atm.x1) / 2, 0.30 + atm.h / 2, (atm.z0 + atm.z1) / 2, atm.x1 - atm.x0, atm.h, atm.z1 - atm.z0);
  tealB.box((atm.x0 + atm.x1) / 2, 1.88, (atm.z0 + atm.z1) / 2, atm.x1 - atm.x0 + 0.04, 0.06, atm.z1 - atm.z0 + 0.04);
  darkB.box((atm.x0 + atm.x1) / 2, 0.315, (atm.z0 + atm.z1) / 2, atm.x1 - atm.x0 + 0.02, 0.03, atm.z1 - atm.z0 + 0.02);
  const atmFace = plane(atm.z1 - atm.z0, atm.h, signMat(T.station.atmFront, { intensity: 0.9 }), atm.x1 + 0.004, 0.30 + atm.h / 2, (atm.z0 + atm.z1) / 2, Math.PI / 2);
  group.add(atmFace);
  // copier body
  creamB.box((cop.x0 + cop.x1) / 2, 0.30 + cop.h / 2, (cop.z0 + cop.z1) / 2, cop.x1 - cop.x0, cop.h, cop.z1 - cop.z0);
  tealB.box((cop.x0 + cop.x1) / 2, 1.36, (cop.z0 + cop.z1) / 2, cop.x1 - cop.x0 + 0.03, 0.05, cop.z1 - cop.z0 + 0.03);
  darkB.box((cop.x0 + cop.x1) / 2, 0.315, (cop.z0 + cop.z1) / 2, cop.x1 - cop.x0 + 0.02, 0.03, cop.z1 - cop.z0 + 0.02);
  // scanner lid on top
  creamB.box((cop.x0 + cop.x1) / 2 + 0.02, 1.40, (cop.z0 + cop.z1) / 2, 0.46, 0.06, 0.52);
  darkB.box((cop.x0 + cop.x1) / 2 + 0.02, 1.435, (cop.z0 + cop.z1) / 2, 0.36, 0.014, 0.4);
  const copFace = plane(cop.z1 - cop.z0, cop.h, signMat(T.station.copierFront, { intensity: 0.9 }), cop.x1 + 0.004, 0.30 + cop.h / 2, (cop.z0 + cop.z1) / 2, Math.PI / 2);
  group.add(copFace);

  // wall posters above ATM / copier (facing +X)
  {
    const P = env.signReg;
    env.SA.quad('x+', -7.35, 2.36, -1.16, 0.54, 0.74, P.poster_point.u0, P.poster_point.v0, P.poster_point.u1, P.poster_point.v1, 1);
    env.SA.quad('x+', -7.35, 2.34, -0.42, 0.52, 0.70, P.poster_brand.u0, P.poster_brand.v0, P.poster_brand.u1, P.poster_brand.v1, 1);
  }

  // ---- meshes ----
  group.add(creamB.build(MAT.cream, { name: 'chiller-body', outline: 0.68 }));
  group.add(tealB.build(MAT.tealDeep, { name: 'chiller-teal', outline: 0.68 }));
  group.add(darkB.build(MAT.metalDark, { name: 'chiller-dark', noOutline: true }));
  group.add(shelfB.build(new THREE.MeshToonMaterial({ color: '#e2edf4', emissive: new THREE.Color('#86b2cc'), emissiveIntensity: 0.14 }), { name: 'chiller-shelves', noOutline: true }));
  group.add(lipB.build(MAT.cream, { name: 'chiller-lips', noOutline: true }));

  return group;
}

function buildOnigiri(F, fresh, bayCenters, tiers, px) {
  // triangular prism rice ball facing +X
  const t = 0.04, hw = 0.062, hh = 0.06, top = 0.062, bot = -0.04;
  const pos = [];
  const idx = [];
  const push = (x, y, z) => { pos.push(x, y, z); return pos.length / 3 - 1; };
  // vertices: front (+x) and back (-x)
  const A = [0, top, 0], B = [0, bot, -hw], C = [0, bot, hw];
  const af = push(t / 2, A[1], A[2]), bf = push(t / 2, B[1], B[2]), cf = push(t / 2, C[1], C[2]);
  const ab = push(-t / 2, A[1], A[2]), bb = push(-t / 2, B[1], B[2]), cb = push(-t / 2, C[1], C[2]);
  // front face (normal +x) need winding for +x
  idx.push(af, cf, bf);
  // back face
  idx.push(ab, bb, cb);
  // sides
  const quad = (p0, p1, p2, p3) => { idx.push(p0, p1, p2, p0, p2, p3); };
  quad(af, bf, bb, ab);
  quad(bf, cf, cb, bb);
  quad(cf, af, ab, cb);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const count = bayCenters.length * tiers.length * 5;
  const rice = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ color: '#fffaf0' }), count);
  const noriGeo = new THREE.BoxGeometry(t + 0.008, 0.06, 0.064);
  const nori = new THREE.InstancedMesh(noriGeo, new THREE.MeshToonMaterial({ color: '#20302a' }), count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  let n = 0;
  for (const zc of bayCenters) {
    for (const ty of tiers) {
      for (let k = 0; k < 5; k++) {
        const z = zc + (k - 2) * 0.104 + (k % 2 ? 0.01 : -0.008);
        e.set(0, 0.12 * Math.sin(k * 2.1 + zc * 3), 0);
        q.setFromEuler(e);
        p.set(px, ty + 0.008, z);
        m.compose(p, q, s);
        rice.setMatrixAt(n, m);
        p.set(px + 0.006, ty + 0.008 + 0.03, z);
        m.compose(p, q, s);
        nori.setMatrixAt(n, m);
        n++;
      }
    }
  }
  rice.instanceMatrix.needsUpdate = true;
  nori.instanceMatrix.needsUpdate = true;
  rice.name = 'onigiri-rice'; nori.name = 'onigiri-nori';
  const g = new THREE.Group();
  g.add(rice, nori);
  return g;
}
