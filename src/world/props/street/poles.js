// Utility poles A/B/C, crossarms, transformers, service boxes and overhead wires.
import * as THREE from 'three';
import { ANCHORS } from '../../../core/layout.js';
import {
  MAT, Y, addBox, addCyl, addMesh, addSphere, addTube, addBlob, sagPoints,
  makeRoadSign, makePlateSign, yawTo, addPoleBand, signMat,
} from './util.js';
import { toon } from '../../../core/materials.js';
import {
  makePoleConcreteTex, makePoleNumberTex, makeStopTex, makeStreetNameTex, makeSecurityTex,
  makeSpeed30Tex, makeSchoolRouteTex, makeNoParkingTex, makeHighVoltageTex, makeHazardTex,
} from './textures.js';

const A_DIR = [0.53, 0.85]; // pole-A signs/boxes face the hero camera from the nudged anchor (5.70, 4.35)
const POLES = {
  A: { x: ANCHORS.poleA.x, z: ANCHORS.poleA.z, h: 8.8, rBot: 0.175, rTop: 0.10, num: '5-2' },
  B: { x: ANCHORS.poleB.x, z: ANCHORS.poleB.z, h: 8.5, rBot: 0.17, rTop: 0.095, num: '5-1' },
  C: { x: ANCHORS.poleC.x, z: ANCHORS.poleC.z, h: 8.0, rBot: 0.165, rTop: 0.095, num: '5-3' },
};

// Arm heights (world y). Wire attach = armY + 0.17 (arm half + insulator height).
const ARM_A_HIGH = 8.42; // A→B, runs along Z
const ARM_A_MID = 7.86;  // A→C, runs along X
const ARM_B = 7.98;      // A→B, runs along Z
const ARM_C = 7.42;      // A→C, runs along X

function radAt(p, y) {
  const t = Math.max(0, Math.min(1.05, (y - Y.walk) / p.h));
  return p.rBot + (p.rTop - p.rBot) * t;
}

export function buildPoles() {
  const group = new THREE.Group();
  group.name = 'street-poles';
  const sway = [];
  const pegs = [];
  const insulators = [];
  let pegSeed = 1;

  const poleTex = makePoleConcreteTex();
  const hazardTex = makeHazardTex();
  const poleMat = toon('#ffffff', { map: poleTex });
  const hazardMat = new THREE.MeshBasicMaterial({ map: hazardTex, fog: false });
  const wireMat = new THREE.MeshBasicMaterial({ color: '#445274', fog: true });
  const commMat = new THREE.MeshBasicMaterial({ color: '#2b354e', fog: true });
  const dropMat = new THREE.MeshBasicMaterial({ color: '#394460', fog: true });
  const insulatorGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.012, -0.055), new THREE.Vector2(0.012, 0.0), new THREE.Vector2(0.05, 0.012),
    new THREE.Vector2(0.036, 0.038), new THREE.Vector2(0.06, 0.058), new THREE.Vector2(0.036, 0.084),
    new THREE.Vector2(0.05, 0.1), new THREE.Vector2(0.024, 0.122), new THREE.Vector2(0.008, 0.13),
  ], 10);
  const insulatorMat = toon('#f0ead8');

  // ── texturing helper: sign on a pole, facing `dir` ──
  function mount(parent, obj, p, y, dir, dist) {
    obj.position.set(p.x + dir[0] * dist, y, p.z + dir[1] * dist);
    obj.rotation.y = yawTo(dir[0], dir[1]);
    parent.add(obj);
    return obj;
  }
  function band(parent, p, y, mat = MAT.metalDark, h = 0.05) {
    return addPoleBand(parent, p.x, p.z, y, radAt(p, y), mat, h);
  }

  // ── build each pole body ──
  const bodyGroups = {};
  for (const key of ['A', 'B', 'C']) {
    const p = POLES[key];
    const g = new THREE.Group();
    g.name = 'pole-' + key;
    group.add(g);
    bodyGroups[key] = g;
    const top = Y.walk + p.h;

    // tapered concrete shaft
    const shaft = addMesh(g, new THREE.CylinderGeometry(p.rTop, p.rBot, p.h, 16, 6), poleMat, p.x, Y.walk + p.h / 2, p.z, { outline: 0.9 });
    shaft.name = 'pole-shaft';
    // base collar (root wrap). Pole A was nudged close to the corner curb, so its collar is slimmer and nudged inward.
    const col = key === 'A' ? { rt: 0.215, rb: 0.232, ox: -0.029, oz: -0.008 } : { rt: 0.235, rb: 0.29, ox: 0, oz: 0 };
    addCyl(g, col.rt, col.rb, 0.27, MAT.concreteDark, p.x + col.ox, Y.walk + 0.135, p.z + col.oz, { seg: 16, outline: 0.75 });
    addBlob(g, p.x, p.z, 1.35, 1.35, 0.5, 0.175);
    // yellow/black hazard wrap on the lower shaft
    addMesh(g, new THREE.CylinderGeometry(radAt(p, 1.04) + 0.007, radAt(p, 0.62) + 0.007, 0.42, 16, 1, true), hazardMat, p.x, Y.walk + 0.83, p.z);
    // steel bands
    band(g, p, Y.walk + 1.13, MAT.metalDark, 0.045);
    // top cap + lightning rod
    addCyl(g, p.rTop + 0.014, p.rTop + 0.006, 0.06, MAT.iron, p.x, top - 0.01, p.z, { seg: 14, outline: 0.6 });
    addCyl(g, 0.008, 0.016, 0.52, MAT.iron, p.x, top + 0.28, p.z, { seg: 8 });
    addSphere(g, 0.026, MAT.metal, p.x, top + 0.55, p.z, { seg: 10, seg2: 8 });
    // climbing pegs (alternating ±Z), instanced later
    for (let i = 0; i < 12; i++) {
      const y = Y.walk + 2.28 + i * 0.44;
      if (y > top - 0.95) break;
      pegs.push({ x: p.x, y, z: p.z + ((i % 2) ? 1 : -1) * (radAt(p, y) + 0.06), s: (i % 2) ? 1 : -1 });
    }
    // steel band below the top cap
    band(g, p, top - 0.35, MAT.metalDark, 0.045);
  }

  // ── crossarms ──
  function addArm(parent, p, y, dirX, dirZ, len, offsets) {
    const yaw = yawTo(dirX, dirZ);
    addBox(parent, 0.075, 0.09, len, MAT.iron, p.x, y, p.z, { ry: yaw, outline: 0.7 });
    // diagonal braces
    for (const s of [-1, 1]) {
      const ex = p.x + dirX * s * (len * 0.4), ez = p.z + dirZ * s * (len * 0.4);
      addTube(parent, [[p.x, y - 0.62, p.z], [p.x + dirX * s * len * 0.16, y - 0.28, p.z + dirZ * s * len * 0.16], [ex, y - 0.02, ez]], 0.016, MAT.iron, { seg: 6, radial: 5 });
    }
    for (const off of offsets) {
      insulators.push({ x: p.x + dirX * off, y: y + 0.045, z: p.z + dirZ * off });
    }
  }
  addArm(bodyGroups.A, POLES.A, ARM_A_HIGH, 0, 1, 1.62, [-0.62, -0.21, 0.21, 0.62]);
  addArm(bodyGroups.A, POLES.A, ARM_A_MID, 1, 0, 1.46, [-0.55, 0, 0.55]);
  addArm(bodyGroups.B, POLES.B, ARM_B, 0, 1, 1.56, [-0.6, -0.2, 0.2, 0.6]);
  addArm(bodyGroups.C, POLES.C, ARM_C, 1, 0, 1.46, [-0.55, 0, 0.55]);

  // ── transformer cans (A and C) ──
  const hvTex = makeHighVoltageTex();
  const hvMat = signMat(hvTex);
  function addTransformer(p, cy, ox, oz, targetX, targetY, targetZ, labelDir = [0.58, 0.815]) {
    const g = new THREE.Group(); g.name = 'transformer-' + p.num;
    group.add(g);
    const len = Math.hypot(ox, oz);
    const dx = ox / len, dz = oz / len;
    const cx = p.x + ox, cz = p.z + oz;
    const by = cy + 0.36; // pole offset y for mounting brackets
    // body + caps
    addCyl(g, 0.232, 0.232, 0.7, MAT.metal, cx, cy, cz, { seg: 16, outline: 0.85 });
    addCyl(g, 0.252, 0.252, 0.07, MAT.metalDark, cx, cy + 0.385, cz, { seg: 16, outline: 0.7 });
    // cooling fins (instanced)
    const finGeo = new THREE.BoxGeometry(0.105, 0.6, 0.028);
    const fins = new THREE.InstancedMesh(finGeo, MAT.metalDark, 9);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.18;
      dummy.position.set(cx + Math.cos(a) * 0.275, cy, cz + Math.sin(a) * 0.275);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix(); fins.setMatrixAt(i, dummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true; fins.userData.noOutline = true; fins.frustumCulled = false;
    g.add(fins);
    // mounting brackets + straps
    const yaw = yawTo(dx, dz);
    for (const yy of [cy + 0.2, cy - 0.2]) {
      addBox(g, 0.075, 0.07, len + 0.1, MAT.iron, p.x + ox * 0.5, yy, p.z + oz * 0.5, { ry: yaw, outline: 0.6 });
    }
    addPoleBand(g, p.x, p.z, cy + 0.2, radAt(p, cy + 0.2), MAT.metalDark, 0.075);
    // two bushings on top
    const px = -dz, pz = dx;
    const tops = [];
    for (const s of [-1, 1]) {
      const bx = cx + px * 0.1 * s, bz = cz + pz * 0.1 * s;
      insulators.push({ x: bx, y: cy + 0.42, z: bz, s: 1.15 });
      tops.push([bx, cy + 0.42 + 0.15, bz]);
    }
    // short jumper leads up to the arm
    for (let i = 0; i < 2; i++) {
      const t = tops[i];
      const tgt = [targetX + (i ? 0.12 : -0.12), targetY + 0.015, targetZ + (i ? 0.08 : -0.08)];
      addTube(g, [t, [t[0] + 0.06, t[1] + 0.42, t[2] + 0.02], [(t[0] + tgt[0]) / 2 + 0.07, (t[1] + tgt[1]) / 2 + 0.1, (t[2] + tgt[2]) / 2], tgt], 0.011, wireMat, { seg: 10, radial: 4 });
    }
    // yellow warning sticker facing the hero side
    const dir = labelDir;
    const lp = addMesh(g, new THREE.PlaneGeometry(0.12, 0.18), hvMat, cx + dir[0] * 0.238, cy + 0.04, cz + dir[1] * 0.238, { ry: yawTo(dir[0], dir[1]) });
    lp.userData.noOutline = true;
    // blob under the pole is already there
  }
  addTransformer(POLES.A, 5.9, 0.37, -0.2, POLES.A.x + 0.55, ARM_A_MID, POLES.A.z, A_DIR);
  addTransformer(POLES.C, 5.5, 0.33, 0.24, POLES.C.x + 0.55, ARM_C, POLES.C.z, [0.72, 0.70]);

  // ── steel junction boxes / splice boxes / conduit runs ──
  function addBoxOnPole(p, y, dir, dist, w, h, d, mat, o = {}) {
    const g = new THREE.Group();
    g.position.set(p.x + dir[0] * dist, y, p.z + dir[1] * dist);
    g.rotation.y = yawTo(dir[0], dir[1]);
    bodyGroups[p.num === '5-2' ? 'A' : p.num === '5-1' ? 'B' : 'C'].add(g);
    addBox(g, w, h, d, mat, 0, 0, 0, { outline: o.outline ?? 0.65 });
    // drop cable down the shaft — local coords: g is placed at pole + dir*dist, so the pole axis
    // is at local (0, *, -dist) and the camera-side surface at z = -dist + radius.
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const yy = y - h / 2 - 0.02 - (k / 6) * (y - h / 2 - 0.42);
      const rr = radAt(p, yy) + 0.026;
      pts.push([0, yy - y, -dist + rr]);
    }
    addTube(g, pts, 0.017, MAT.iron, { seg: 12, radial: 5 });
    return g;
  }
  // A: grey junction box between stop sign and high-voltage tag, facing camera
  addBoxOnPole(POLES.A, 3.86, A_DIR, 0.215, 0.24, 0.32, 0.15, MAT.metal, { label: true });
  // B: smaller box higher up
  addBoxOnPole(POLES.B, 4.1, [0.86, 0.51], 0.20, 0.22, 0.3, 0.14, MAT.metal, { label: true });
  // C: box
  addBoxOnPole(POLES.C, 3.95, [0.72, 0.70], 0.20, 0.22, 0.3, 0.14, MAT.metal, { label: true });

  // ── comm splice boxes + clamps ──
  function addCommClamp(p, y, dir, dist) {
    const g = new THREE.Group();
    g.position.set(p.x + dir[0] * dist, y, p.z + dir[1] * dist);
    g.rotation.y = yawTo(dir[0], dir[1]);
    bodyGroups[p.num === '5-2' ? 'A' : p.num === '5-1' ? 'B' : 'C'].add(g);
    addBox(g, 0.18, 0.26, 0.12, MAT.iron, 0, 0, 0, { outline: 0.65 });
    // clamp band goes on the pole itself (root group, world coords) — NOT inside the rotated local group
    band(group, p, y, MAT.metalDark, 0.06);
    return g;
  }
  addCommClamp(POLES.A, 6.62, A_DIR, 0.205);
  addCommClamp(POLES.B, 6.4, [0.86, 0.51], 0.20);
  addCommClamp(POLES.C, 6.02, [0.72, 0.70], 0.20);

  // neat hanging coils of spare cable on A and B
  function addCoil(p, y, dir, dist) {
    const g = new THREE.Group();
    g.position.set(p.x + dir[0] * dist, y, p.z + dir[1] * dist);
    g.rotation.y = yawTo(dir[0], dir[1]);
    bodyGroups[p.num === '5-2' ? 'A' : p.num === '5-1' ? 'B' : 'C'].add(g);
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.TorusGeometry(0.165 + i * 0.008, 0.027, 6, 22, Math.PI * 1.8);
      const m = new THREE.Mesh(geo, commMat);
      m.rotation.z = 0.5 + i * 0.24;
      m.position.set(0.015 * i, -0.03 * i, -0.03 * i);
      g.add(m);
    }
    // hook
    addCyl(g, 0.028, 0.028, 0.11, MAT.metalDark, 0, 0.19, -0.03, { seg: 8, rx: Math.PI / 2 });
    // strap to pole
    addBox(g, 0.05, 0.06, dist + 0.05, MAT.iron, 0, 0.19, -dist * 0.45, { outline: 0.5 });
  }
  addCoil(POLES.A, 6.02, A_DIR, 0.36);
  addCoil(POLES.B, 5.92, [0.86, 0.51], 0.34);

  // ── road signs ──
  const camA = A_DIR;
  const camB = [0.86, 0.51];
  const camC = [0.72, 0.70];
  // Pole A: 止まれ, street name, security plate, pole number, high-voltage tag
  mount(group, makeRoadSign(makeStopTex(), 0.84, 0.84, 'tri'), POLES.A, 3.3, camA, 0.225);
  mount(group, makePlateSign(makeStreetNameTex(), 0.98, 0.245), POLES.A, 2.6, camA, 0.205);
  mount(group, makePlateSign(makeSecurityTex(), 0.48, 0.27, { back: false }), POLES.A, 2.14, camA, 0.185);
  mount(group, makePlateSign(makePoleNumberTex('5-2'), 0.30, 0.15, { back: false }), POLES.A, 1.72, camA, 0.177);
  mount(group, makePlateSign(hvTex, 0.17, 0.255, { back: false, mat: hvMat }), POLES.A, 4.56, A_DIR, 0.182);
  // Pole B: 30 limit + 通学路 diamond + number plate
  mount(group, makeRoadSign(makeSpeed30Tex(), 0.64, 0.64, 'circle'), POLES.B, 3.42, camB, 0.215);
  mount(group, makeRoadSign(makeSchoolRouteTex(), 0.7, 0.7, 'diamond'), POLES.B, 2.74, camB, 0.215);
  mount(group, makePlateSign(makePoleNumberTex('5-1'), 0.30, 0.15, { back: false }), POLES.B, 2.05, camB, 0.177);
  // Pole C: 駐車禁止 + number plate + high-voltage tag
  mount(group, makeRoadSign(makeNoParkingTex(), 0.64, 0.64, 'circle'), POLES.C, 3.16, camC, 0.215);
  mount(group, makePlateSign(makePoleNumberTex('5-3'), 0.30, 0.15, { back: false }), POLES.C, 2.46, camC, 0.177);
  mount(group, makePlateSign(hvTex, 0.17, 0.255, { back: false, mat: hvMat }), POLES.C, 4.42, camC, 0.182);

  // ── instanced climbing pegs ──
  {
    const geo = new THREE.CylinderGeometry(0.012, 0.019, 0.2, 6);
    const im = new THREE.InstancedMesh(geo, MAT.iron, pegs.length);
    const d = new THREE.Object3D();
    pegs.forEach((q, i) => {
      d.position.set(q.x, q.y, q.z);
      d.rotation.set(Math.PI / 2, 0, 0);
      d.scale.set(1, 1, 1);
      d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    });
    im.instanceMatrix.needsUpdate = true; im.userData.noOutline = true; im.frustumCulled = false;
    group.add(im);
  }
  // ── instanced ceramic insulators ──
  {
    const im = new THREE.InstancedMesh(insulatorGeo, insulatorMat, insulators.length);
    const d = new THREE.Object3D();
    insulators.forEach((q, i) => {
      d.position.set(q.x, q.y, q.z);
      d.rotation.set(0, 0, 0);
      const s = q.s ?? 1; d.scale.set(s, s, s);
      d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    });
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false;
    group.add(im);
  }

  // ── overhead wires ──
  let wireIdx = 0;
  function wire(a, b, sag, radius, mat, o = {}) {
    const pts = sagPoints(a, b, sag, o.n ?? 26, o.lat ?? null, o.bias ?? 0);
    const m = addTube(group, pts, radius, mat, { seg: o.n ?? 26, radial: o.radial ?? 5, name: 'wire' });
    m.userData.noOutline = true;
    m.userData.isWire = true;
    m.userData.noBake = true; // sways independently in update()
    sway.push({ mesh: m, amp: o.amp ?? 0.04, speed: 0.42 + (wireIdx % 5) * 0.07, phase: wireIdx * 1.37, baseX: 0, baseZ: 0 });
    wireIdx++;
    return m;
  }
  const A = POLES.A, B = POLES.B, C = POLES.C;
  // A↔B high-voltage: 4 sagging lines across the storefront
  const abZ = [-0.62, -0.21, 0.21, 0.62];
  const abSag = [0.7, 0.78, 0.74, 0.66];
  for (let i = 0; i < 4; i++) {
    wire(
      [A.x, ARM_A_HIGH + 0.17, A.z + abZ[i]],
      [B.x, ARM_B + 0.17, B.z + abZ[i] * 0.95],
      abSag[i], 0.019, wireMat,
      { lat: [0, (i - 1.5) * 0.09], amp: 0.055 }
    );
  }
  // A↔B comm bundle: two thicker cables, lower and heavier sag
  wire([A.x + 0.06, 6.9, A.z + 0.1], [B.x + 0.06, 6.68, B.z + 0.1], 0.94, 0.03, commMat, { amp: 0.03, lat: [0, 0.06] });
  wire([A.x - 0.04, 6.83, A.z + 0.17], [B.x - 0.04, 6.61, B.z + 0.17], 1.0, 0.022, commMat, { amp: 0.036, lat: [0, 0.08] });

  // A↔C high-voltage: 3 lines along the right-hand road
  const acX = [-0.55, 0, 0.55];
  const acSag = [0.72, 0.82, 0.68];
  for (let i = 0; i < 3; i++) {
    wire(
      [A.x + acX[i], ARM_A_MID + 0.17, A.z],
      [C.x + acX[i], ARM_C + 0.17, C.z],
      acSag[i], 0.019, wireMat,
      { lat: [(i - 1) * 0.08, 0], amp: 0.05 }
    );
  }
  // A↔C comm bundle
  wire([A.x + 0.14, 6.56, A.z], [C.x + 0.14, 6.32, C.z], 0.88, 0.03, commMat, { amp: 0.03, lat: [0.07, 0] });
  wire([A.x + 0.2, 6.48, A.z + 0.04], [C.x + 0.2, 6.24, C.z + 0.04], 0.96, 0.022, commMat, { amp: 0.036, lat: [0.09, 0] });

  // service drops to the store roof (right edge / back-right corner)
  wire([A.x - 0.08, 6.42, A.z - 0.04], [2.7, 4.16, -1.9], 0.52, 0.023, dropMat, { amp: 0.022, n: 22 });
  wire([C.x - 0.04, 6.46, C.z + 0.05], [2.66, 4.1, -6.9], 0.42, 0.023, dropMat, { amp: 0.02, n: 20, lat: [0, -0.1] });
  // small weatherhead / standoff at each store-roof landing
  addCyl(group, 0.026, 0.03, 0.16, MAT.metalDark, 2.7, 4.07, -1.9, { seg: 8 });
  addCyl(group, 0.026, 0.03, 0.16, MAT.metalDark, 2.66, 4.01, -6.9, { seg: 8 });

  return {
    group,
    update(t) {
      for (const w of sway) {
        w.mesh.position.x = w.baseX + Math.sin(t * w.speed + w.phase) * w.amp;
        w.mesh.position.z = w.baseZ + Math.cos(t * w.speed * 0.77 + w.phase * 1.31) * w.amp * 0.55;
      }
    },
  };
}
