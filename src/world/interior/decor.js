// Hanging aisle signs, wall posters, deli billboard, window stickers, extra POP wobblers.
import * as THREE from 'three';
import { MAT, Batch, plane, signMat, withOutline } from './kit.js';
import { PLAN } from './plan.js';
import { addWobbler } from './gondolas.js';

export function buildDecor(env) {
  const { T, rng, goods, G } = env;
  const group = new THREE.Group(); group.name = 'decor';

  // =======================================================================
  // HANGING AISLE LIGHTBOX SIGNS (double-sided, rods to ceiling)
  // =======================================================================
  const rods = new Batch();
  const backs = new Batch();
  for (const hs of PLAN.hangSigns) {
    if (hs.id === 'drink') continue; // cooler header already reads DRINK
    const w = 0.78, h = 0.28;
    const rg = env.signReg['hang_' + hs.id];
    // backing box
    backs.box(hs.x, hs.y, hs.z, w + 0.05, h + 0.05, 0.034);
    // faces (atlas batch, double-sided as two quads)
    env.SA.quad('z+', hs.x, hs.y, hs.z + 0.019, w, h, rg.u0, rg.v0, rg.u1, rg.v1, 1);
    env.SA.quad('z-', hs.x, hs.y, hs.z - 0.019, w, h, rg.u0, rg.v0, rg.u1, rg.v1, 1);
    // rods to ceiling
    for (const dx of [-0.29, 0.29]) {
      rods.add(new THREE.CylinderGeometry(0.006, 0.006, 3.02 - (hs.y + h / 2 + 0.02), 6), hs.x + dx, (3.02 + hs.y + h / 2 + 0.02) / 2, hs.z);
      rods.add(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 8), hs.x + dx, 3.005, hs.z);
    }
    // little top bracket
    rods.box(hs.x, hs.y + h / 2 + 0.045, hs.z, 0.66, 0.022, 0.04);
  }
  const backing = backs.build(MAT.tealDark, { name: 'hang-backings', noOutline: true });
  group.add(backing);
  group.add(rods.build(MAT.metalDark, { name: 'hang-rods', noOutline: true }));

  // =======================================================================
  // DELI BILLBOARD above the open chiller (left wall, facing +X)
  // =======================================================================
  {
    const bb = new Batch();
    bb.box(-7.335, 2.61, -3.575, 0.05, 0.66, 4.02);
    bb.box(-7.33, 2.295, -3.575, 0.06, 0.035, 4.06);
    bb.box(-7.33, 2.925, -3.575, 0.06, 0.035, 4.06);
    group.add(bb.build(MAT.tealDeep, { name: 'deli-billboard-frame', noOutline: true }));
    const p = plane(3.95, 0.62, signMat(T.deliBillboard, { intensity: 0.86 }), -7.306, 2.61, -3.575, Math.PI / 2);
    p.name = 'deli-billboard';
    group.add(p);
  }

  // =======================================================================
  // WALL POSTERS
  // =======================================================================
  {
    const P = env.signReg;
    // back wall left above sake shelf
    env.SA.quad('z+', -6.45, 2.62, -6.345, 0.42, 0.58, P.poster_oden.u0, P.poster_oden.v0, P.poster_oden.u1, P.poster_oden.v1, 1);
    // left wall front corner above promo/ATM zone
    env.SA.quad('x+', -7.345, 2.12, 0.22, 0.44, 0.60, P.poster_new.u0, P.poster_new.v0, P.poster_new.u1, P.poster_new.v1, 1);
    // back wall right above staff door / between lockers and door (small)
    env.SA.quad('z+', 1.30, 2.68, -6.345, 0.30, 0.42, P.poster_cafe.u0, P.poster_cafe.v0, P.poster_cafe.u1, P.poster_cafe.v1, 1);
  }

  // =======================================================================
  // WINDOW STICKERS just inside the glass (z≈0.705; approved ranges)
  // =======================================================================
  {
    const P = env.signReg;
    env.SA.quad('z+', -0.65, 1.85, 0.705, 0.60, 0.60, P.sticker_oden.u0, P.sticker_oden.v0, P.sticker_oden.u1, P.sticker_oden.v1, 1);
    env.SA.quad('z+', -6.75, 2.125, 0.705, 0.60, 0.45, P.sticker_open.u0, P.sticker_open.v0, P.sticker_open.u1, P.sticker_open.v1, 1);
  }

  // =======================================================================
  // EXTRA WOBBLERS (counter end, chiller front, cooler header corners)
  // =======================================================================
  addWobbler(group, env, 'point', 2.29, 1.41, -0.60, 0.13, -0.18);
  addWobbler(group, env, 'reco', -6.70, 1.985, -1.64, 0.15, Math.PI / 2);
  addWobbler(group, env, 'sale', -0.86, 2.62, -5.68, 0.15, 0);
  addWobbler(group, env, 'new', -5.33, 2.62, -5.68, 0.15, 0);

  // =======================================================================
  // SMALL EXTRAS: wall clock on the left wall near the deli (batched)
  // =======================================================================
  {
    const rimB = new Batch(), faceB = new Batch(), inkB = new Batch();
    // rim: cylinder axis along X
    rimB.add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), -7.356, 2.60, -1.82, 0, 0, Math.PI / 2);
    rimB.add(new THREE.CylinderGeometry(0.128, 0.128, 0.046, 24), -7.352, 2.60, -1.82, 0, 0, Math.PI / 2);
    // face (unlit cream) facing +X
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.126, 24), new THREE.MeshBasicMaterial({ color: '#f4ead4', fog: false }));
    face.rotation.y = Math.PI / 2; face.position.set(-7.327, 2.60, -1.82);
    group.add(face);
    // ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      inkB.add(new THREE.BoxGeometry(0.006, 0.014, i % 3 === 0 ? 0.016 : 0.008), -7.33, 2.60 + Math.cos(a) * 0.102, -1.82 + Math.sin(a) * 0.102, a, 0, 0);
    }
    // hands
    const h1 = new THREE.BoxGeometry(0.008, 0.078, 0.012); h1.translate(0, 0.039, 0);
    const h2 = new THREE.BoxGeometry(0.008, 0.058, 0.014); h2.translate(0, 0.029, 0);
    inkB.add(h1, -7.326, 2.60, -1.82, 0.95, 0, 0);
    inkB.add(h2, -7.323, 2.60, -1.82, -1.25, 0, 0);
    inkB.add(new THREE.SphereGeometry(0.012, 8, 6), -7.322, 2.60, -1.82);
    group.add(rimB.build(MAT.tealDeep, { name: 'clock-rim', noOutline: true }));
    group.add(inkB.build(MAT.ink, { name: 'clock-hands', noOutline: true }));
  }

  return group;
}