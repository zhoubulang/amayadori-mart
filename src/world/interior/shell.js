// Interior shell: tiled floor, wall lining, ceiling, recessed strip lights, downlights, warm lights.
import * as THREE from 'three';
import { MAT, GLOW, Batch, makeGlowSprite, signMat } from './kit.js';
import { PLAN } from './plan.js';

export function buildShell(tex) {
  const g = new THREE.Group();
  g.name = 'interior-shell';

  // ---- floor (unlit painted texture with baked AO, mat, floor guides) ----
  const floorMat = new THREE.MeshBasicMaterial({ map: tex.floor, fog: false, toneMapped: true });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.76, 6.96), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-2.5, 0.30, -2.9);
  floor.name = 'interior-floor';
  g.add(floor);

  // ---- walls (toon cream lining, inset 0.02 from shell inner faces) ----
  const wb = new Batch();
  wb.box(-7.37, 1.66, -2.90, 0.02, 2.72, 6.96);          // left wall x=-7.36 face
  wb.box(-2.50, 1.66, -6.37, 9.76, 2.72, 0.02);          // back wall z=-6.36 face
  wb.box(2.37, 1.66, -2.90, 0.02, 2.72, 6.96);           // right wall x=2.36 face
  const walls = wb.build(MAT.wall, { name: 'walls', noOutline: true });
  g.add(walls);

  // baseboards (teal) + coral pinstripe
  const bb = new Batch();
  bb.box(-7.352, 0.36, -2.90, 0.022, 0.12, 6.95);
  bb.box(-2.50, 0.36, -6.352, 9.74, 0.12, 0.022);
  bb.box(2.352, 0.36, -2.90, 0.022, 0.12, 6.95);
  const base = bb.build(MAT.tealDeep, { name: 'baseboards', noOutline: true });
  g.add(base);
  const bp = new Batch();
  bp.box(-7.348, 0.44, -2.90, 0.018, 0.028, 6.95);
  bp.box(-2.50, 0.44, -6.348, 9.74, 0.028, 0.018);
  bp.box(2.348, 0.44, -2.90, 0.018, 0.028, 6.95);
  g.add(bp.build(MAT.coral, { name: 'base-pinstripe', noOutline: true }));

  // ---- ceiling ----
  const ceilMat = new THREE.MeshBasicMaterial({ map: tex.ceiling, fog: false, toneMapped: true });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9.72, 6.94), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(-2.5, 3.02, -2.89);
  ceil.name = 'interior-ceiling';
  g.add(ceil);

  // ---- recessed fluorescent strip fixtures ----
  const frameB = new Batch();
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffeccb').multiplyScalar(1.35), fog: false });
  const diffB = new Batch();
  for (const rx of PLAN.strips.rows) {
    for (const rz of PLAN.strips.zs) {
      frameB.box(rx, 3.008, rz, 0.24, 0.028, 1.46);
      frameB.box(rx, 2.998, rz - 0.69, 0.24, 0.02, 0.05);
      frameB.box(rx, 2.998, rz + 0.69, 0.24, 0.02, 0.05);
      // emissive diffuser facing down
      diffB.add(new THREE.PlaneGeometry(0.15, 1.34), rx, 2.992, rz, Math.PI / 2, 0, 0);
      // inner reflector side lips (warm white)
    }
  }
  g.add(frameB.build(MAT.creamDeep, { name: 'strip-frames', noOutline: true }));
  g.add(diffB.build(glowMat, { name: 'strip-diffusers', noOutline: true }));

  // ---- round downlights ----
  const downGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2ac').multiplyScalar(1.15), fog: false });
  const dlDisc = new Batch();
  const dlRing = new Batch();
  for (const [dx, dz] of PLAN.downlights) {
    dlDisc.add(new THREE.CircleGeometry(0.062, 18), dx, 2.996, dz, Math.PI / 2, 0, 0);
    dlRing.add(new THREE.RingGeometry(0.062, 0.086, 18), dx, 2.995, dz, Math.PI / 2, 0, 0);
  }
  const ringMat = new THREE.MeshBasicMaterial({ color: '#b7a98e', fog: false });
  g.add(dlDisc.build(downGlowMat, { name: 'downlights', noOutline: true }));
  g.add(dlRing.build(new THREE.MeshBasicMaterial({ color: '#8f8470', fog: false, side: THREE.DoubleSide }), { name: 'downlight-rings', noOutline: true }));

  // ---- ceiling details: vents + security camera ----
  const detB = new Batch();
  const detDark = new Batch();
  for (const [vx, vz] of [[-6.35, -3.1], [0.35, -4.75], [-2.55, -0.55]]) {
    detB.box(vx, 3.006, vz, 0.54, 0.022, 0.36);
    detDark.box(vx, 2.994, vz, 0.46, 0.012, 0.28);
    for (let i = 0; i < 5; i++) detB.box(vx - 0.18 + i * 0.09, 2.986, vz, 0.035, 0.016, 0.26);
  }
  // security camera near the entrance
  detB.box(2.02, 2.86, -0.22, 0.1, 0.09, 0.13, 0, 0.25);
  detB.box(2.02, 2.96, -0.18, 0.05, 0.12, 0.05);
  detDark.cyl(2.02, 2.835, -0.15, 0.036, 0.042, 0.05, 12, Math.PI / 2 * 0.86);
  detDark.box(2.02, 2.835, -0.16, 0.04, 0.04, 0.01, 0, 0.4);
  // smoke detector
  detB.cyl(0.95, 2.994, -3.25, 0.075, 0.085, 0.035, 14);
  g.add(detB.build(MAT.cream, { name: 'ceiling-details', noOutline: true }));
  g.add(detDark.build(MAT.metalDark, { name: 'ceiling-details-dark', noOutline: true }));

  // ---- warm interior point lights ----
  const lights = new THREE.Group(); lights.name = 'interior-lights';
  for (const [lx, ly, lz, intensity, dist] of PLAN.lights) {
    const L = new THREE.PointLight(0xffd0a0, intensity, dist, 2);
    L.position.set(lx, ly, lz);
    L.name = 'interior-warm';
    lights.add(L);
  }
  const cool = new THREE.PointLight(0xcfe4ff, 7, 5.0, 2);
  cool.position.set(PLAN.coolLight[0], PLAN.coolLight[1], PLAN.coolLight[2]);
  cool.name = 'interior-cool';
  lights.add(cool);
  g.add(lights);

  return { group: g, lights };
}
