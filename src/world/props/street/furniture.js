// Corner pipe guardrail, corner bollard and red Japanese pillar post box.
import * as THREE from 'three';
import { ANCHORS } from '../../../core/layout.js';
import { toon } from '../../../core/materials.js';
import { MAT, Y, addBox, addCyl, addMesh, addSphere, addTube, addBlob, addBlobInstances, makePlateSign, yawTo, signMat } from './util.js';

// Shared painted-iron / reflector materials (hoisted so the baker can merge them).
const RAIL_MAT = toon('#e9e2cd');
const POST_MAT = toon('#ece5d1');
const BAND_MAT = toon('#2a8a84');
const REFL_MAT = new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false });
import { makePostboxTex, makePedPriorityTex, makeSlotLabelTex } from './textures.js';

export function buildFurniture() {
  const group = new THREE.Group();
  group.name = 'street-furniture';
  buildGuardrail(group);
  buildBollard(group);
  buildPostbox(group);
  return { group, update() {} };
}

function instanced(parent, geo, mat, items) {
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  const d = new THREE.Object3D();
  items.forEach((it, i) => {
    d.position.set(it.x, it.y, it.z);
    d.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
    d.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  im.frustumCulled = false;
  if (items[0] && items[0].color) {
    const c = new THREE.Color();
    items.forEach((it, i) => { c.set(it.color); im.setColorAt(i, c); });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  parent.add(im);
  return im;
}

// ── White/cream pipe guardrail around the near corner arc ────────────────────
function buildGuardrail(parent) {
  const g = new THREE.Group(); g.name = 'guardrail'; parent.add(g);
  const C = { x: 3.8, z: 3.8 }, R = 1.70;
  const arc = (deg) => [C.x + R * Math.cos(deg * Math.PI / 180), C.z + R * Math.sin(deg * Math.PI / 180)];
  // rail path: short straight on the right sidewalk + corner arc (stops short of the curb)
  const path2 = [[5.71, 2.72], [5.67, 3.02], [5.6, 3.42], [5.525, 3.8]];
  for (let a = 2; a <= 90; a += 7) path2.push(arc(a));
  const railMat = RAIL_MAT;
  const railTop = Y.walk + 0.80;
  const railLow = Y.walk + 0.43;
  for (const y of [railTop, railLow]) {
    addTube(g, path2.map(([x, z]) => [x, y, z]), 0.036, railMat, { seg: 72, radial: 8, outline: 0.5 });
    addSphere(g, 0.048, railMat, path2[0][0], y, path2[0][1], { seg: 10, seg2: 8 });
    addSphere(g, 0.048, railMat, path2[path2.length - 1][0], y, path2[path2.length - 1][1], { seg: 10, seg2: 8 });
  }
  // posts (instanced parts, one draw call each)
  const posts = [
    { x: 5.71, z: 2.72, ox: 1, oz: 0.08 },
    { x: 5.51, z: 3.84, ox: 1, oz: 0.06 },
    { x: arc(52)[0], z: arc(52)[1], arc: true },
    { x: arc(90)[0], z: arc(90)[1], arc: true },
  ];
  const postMat = POST_MAT;
  const bandMat = BAND_MAT;
  const reflMat = REFL_MAT;
  for (const p of posts) {
    let ox = p.ox, oz = p.oz;
    if (p.arc) { const l = Math.hypot(p.x - C.x, p.z - C.z); ox = (p.x - C.x) / l; oz = (p.z - C.z) / l; }
    const l = Math.hypot(ox, oz); ox /= l; oz /= l;
    p.ox = ox; p.oz = oz;
  }
  const postGeo = new THREE.CylinderGeometry(0.043, 0.047, 0.84, 12);
  const capGeo = new THREE.SphereGeometry(0.056, 12, 8);
  const flangeGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.045, 12);
  const bandGeo = new THREE.CylinderGeometry(0.049, 0.049, 0.085, 12);
  const reflGeo = new THREE.CircleGeometry(0.033, 14);
  instanced(g, postGeo, postMat, posts.map((p) => ({ x: p.x, y: Y.walk + 0.46, z: p.z })));
  instanced(g, capGeo, postMat, posts.map((p) => ({ x: p.x, y: Y.walk + 0.9, z: p.z })));
  instanced(g, flangeGeo, MAT.iron, posts.map((p) => ({ x: p.x, y: Y.walk + 0.022, z: p.z })));
  instanced(g, bandGeo, bandMat, posts.map((p) => ({ x: p.x, y: Y.walk + 0.7, z: p.z })));
  instanced(g, reflGeo, reflMat, posts.map((p) => ({ x: p.x + p.ox * 0.049, y: Y.walk + 0.56, z: p.z + p.oz * 0.049, ry: yawTo(p.ox, p.oz) })));
  addBlobInstances(g, posts.map((p) => ({ x: p.x, z: p.z, w: 0.52 })), { opacity: 0.36, y: 0.174 });
  // small 歩行者優先 plate clipped to the straight rail, facing the hero camera (between the rails)
  const dir = [0.55, 0.835];
  const pyaw = yawTo(dir[0], dir[1]);
  const px = 5.585 + dir[0] * 0.075, pz = 3.3 + dir[1] * 0.075;
  const plate = makePlateSign(makePedPriorityTex(), 0.46, 0.145);
  plate.position.set(px, 0.855, pz);
  plate.rotation.y = pyaw;
  g.add(plate);
  for (const s of [-1, 1]) {
    addBox(g, 0.032, 0.075, 0.09, MAT.metalDark, px - dir[0] * 0.035 + 0.835 * s * 0.13, 0.905, pz - dir[1] * 0.035 - 0.55 * s * 0.13, { ry: pyaw });
  }
}

// ── Low cream corner bollard at the old foreground corner (11.08, 11.04) ────
function buildBollard(parent) {
  const g = new THREE.Group(); g.name = 'corner-bollard'; parent.add(g);
  const x = 11.1, z = 11.06;
  addCyl(g, 0.14, 0.16, 0.05, MAT.concreteDark, x, Y.walk + 0.025, z, { seg: 14, outline: 0.5 });
  addCyl(g, 0.06, 0.072, 0.72, POST_MAT, x, Y.walk + 0.05 + 0.36, z, { seg: 12, outline: 0.65 });
  addSphere(g, 0.075, POST_MAT, x, Y.walk + 0.8, z, { seg: 12, seg2: 8, outline: 0.5 });
  addCyl(g, 0.069, 0.069, 0.085, BAND_MAT, x, Y.walk + 0.69, z, { seg: 12 });
  addCyl(g, 0.071, 0.071, 0.055, REFL_MAT, x, Y.walk + 0.59, z, { seg: 12 });
  addBlob(g, x, z, 0.55, 0.55, 0.4, 0.174);
}

// ── Red pillar post box at (5.35, 0.45) ──────────────────────────────────────
function buildPostbox(parent) {
  const g = new THREE.Group(); g.name = 'postbox';
  g.position.set(ANCHORS.postbox.x, Y.walk, ANCHORS.postbox.z);
  // front is local -Z; face the hero camera (+X,+Z)
  const fx = 0.58, fz = 0.815;
  g.rotation.y = Math.atan2(-fx, -fz);
  parent.add(g);
  const postTex = makePostboxTex();
  const bodyMat = toon('#ffffff', { map: postTex, e: '#4a100e', ei: 0.32 });
  const redMat = toon('#c93a34', { e: '#3a0c0a', ei: 0.25 });
  const redDark = toon('#a32c2a');
  // ground contact + concrete pad + iron plinth
  addBlob(g, 0, 0, 1.05, 1.05, 0.55, 0.014);
  addCyl(g, 0.35, 0.38, 0.045, MAT.concreteDark, 0, 0.022, 0, { seg: 18, outline: 0.6 });
  addCyl(g, 0.25, 0.285, 0.12, MAT.iron, 0, 0.105, 0, { seg: 18, outline: 0.75 });
  addCyl(g, 0.235, 0.245, 0.07, MAT.metalDark, 0, 0.19, 0, { seg: 18 });
  // wrapped red body (front copy at local -Z)
  addMesh(g, new THREE.CylinderGeometry(0.205, 0.215, 0.92, 24, 1, false), bodyMat, 0, 0.62, 0, { outline: 0.95 });
  // top collar + slot
  addCyl(g, 0.222, 0.222, 0.135, redMat, 0, 1.12, 0, { seg: 24, outline: 0.8 });
  // slot hood (protruding on the front, local -Z)
  addBox(g, 0.3, 0.085, 0.06, redMat, 0, 1.145, -0.226, { outline: 0.55 });
  addBox(g, 0.25, 0.045, 0.045, MAT.off, 0, 1.115, -0.252);
  addBox(g, 0.27, 0.012, 0.05, MAT.metal, 0, 1.138, -0.262);
  // little slot label (plane conforms closely enough at this size)
  const label = addMesh(g, new THREE.PlaneGeometry(0.22, 0.055), signMat(makeSlotLabelTex()), 0, 1.048, -0.229, { ry: Math.PI });
  label.userData.noOutline = true;
  // dome + collar ring + finial
  addMesh(g, new THREE.TorusGeometry(0.222, 0.022, 8, 28), MAT.iron, 0, 1.195, 0, { rx: Math.PI / 2 });
  const dome = addMesh(g, new THREE.SphereGeometry(0.225, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), redMat, 0, 1.195, 0, { outline: 0.85 });
  dome.scale.set(1, 0.64, 1);
  addCyl(g, 0.045, 0.06, 0.035, MAT.iron, 0, 1.35, 0, { seg: 12 });
  addSphere(g, 0.036, MAT.metal, 0, 1.385, 0, { seg: 10, seg2: 8 });
  // neat little rain hood above the slot
  addBox(g, 0.32, 0.022, 0.13, redDark, 0, 1.2, -0.255, { rx: 0.14 });
}