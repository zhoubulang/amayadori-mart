// Street lighting: warm lantern streetlamp, pole-A cool arm, traffic signal, alley bulb.
import * as THREE from 'three';
import { ANCHORS } from '../../../core/layout.js';
import { glow, toon, makeGlowSprite } from '../../../core/materials.js';
import { MAT, Y, addBox, addCyl, addMesh, addSphere, addTube, addBlob, makePlateSign, yawTo, addPoleBand, signMat } from './util.js';
import {
  makeStreetlampPlateTex, makeSignalNameTex, makePedTex, makeSignalLensTex, makePushTex,
} from './textures.js';

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const CYCLE = 18.5;
// Cyclic pulse: 0 before a, fades in over `fade`, 1 until b-fade, fades out by b. Times wrap at CYCLE.
function span(x, a, b, fade = 0.25) {
  let d = ((x - a) % CYCLE + CYCLE) % CYCLE;
  let len = ((b - a) % CYCLE + CYCLE) % CYCLE;
  if (len <= 0.0001) len = CYCLE;
  if (d < fade) return smooth(d / fade);
  if (d < len - fade) return 1;
  if (d < len) return 1 - smooth((d - (len - fade)) / fade);
  return 0;
}

// Lead-approved signal pole location: far-right sidewalk strip (old anchor was the hero foreground).
const SIGNAL = { x: 11.16, z: -4.1 };

// ── Warm classic streetlamp at (-10.55, 2.95) ────────────────────────────────
function addStreetlamp(parent) {
  const g = new THREE.Group(); g.name = 'streetlamp'; parent.add(g);
  const x = ANCHORS.streetlamp.x, z = ANCHORS.streetlamp.z;
  const iron = MAT.ironTeal, ironL = MAT.ironTealLight;
  // stepped cast-iron base
  addCyl(g, 0.145, 0.25, 0.14, iron, x, 0.16 + 0.07, z, { seg: 14, outline: 0.8 });
  addCyl(g, 0.10, 0.155, 0.14, ironL, x, 0.16 + 0.21, z, { seg: 14, outline: 0.7 });
  addCyl(g, 0.075, 0.10, 0.12, iron, x, 0.16 + 0.34, z, { seg: 14, outline: 0.7 });
  addCyl(g, 0.088, 0.088, 0.05, MAT.metal, x, 0.16 + 0.42, z, { seg: 14 });
  addCyl(g, 0.32, 0.34, 0.05, MAT.concreteDark, x, 0.185, z, { seg: 16 });
  addBlob(g, x, z, 1.55, 1.55, 0.55, 0.176);
  // shaft
  addCyl(g, 0.048, 0.072, 3.96, iron, x, 0.60 + 1.98, z, { seg: 12, outline: 0.85 });
  // ornamental rings
  addCyl(g, 0.08, 0.08, 0.06, ironL, x, 1.62, z, { seg: 12, outline: 0.55 });
  addCyl(g, 0.07, 0.07, 0.05, ironL, x, 3.12, z, { seg: 12 });
  // gently curved arm reaching +X
  addTube(g, [[x, 4.46, z], [x, 4.72, z], [x + 0.08, 4.9, z], [x + 0.32, 5.0, z], [x + 0.62, 5.0, z], [x + 0.86, 4.9, z], [x + 0.94, 4.74, z]], 0.042, iron, { seg: 30, radial: 8, outline: 0.75 });
  // scroll brace beneath the arm
  addTube(g, [[x + 0.035, 4.4, z], [x + 0.22, 4.47, z], [x + 0.42, 4.62, z], [x + 0.5, 4.84, z], [x + 0.43, 4.96, z]], 0.02, ironL, { seg: 20, radial: 6 });
  addSphere(g, 0.065, iron, x, 4.48, z, { seg: 10, seg2: 8 });
  // hanging lantern
  const lx = x + 0.94, lz = z, ly = 4.42;
  addCyl(g, 0.02, 0.02, 0.1, iron, lx, 4.76, lz, { seg: 8 });
  // pagoda roof: 4-sided pyramid + upper tier + finial
  addCyl(g, 0.04, 0.245, 0.14, iron, lx, 4.66, lz, { seg: 4, ry: Math.PI / 4, outline: 0.75 });
  addCyl(g, 0.02, 0.095, 0.07, ironL, lx, 4.755, lz, { seg: 4, ry: Math.PI / 4 });
  addSphere(g, 0.034, MAT.metal, lx, 4.815, lz, { seg: 10, seg2: 8 });
  // glass body (warm emissive 4-sided prism) + inner core
  const glassMat = glow('#ffd08a', 2.0);
  addMesh(g, new THREE.CylinderGeometry(0.125, 0.155, 0.34, 4, 1, false), glassMat, lx, ly, lz, { ry: Math.PI / 4 });
  addSphere(g, 0.085, glow('#fff0c8', 2.6), lx, ly, lz, { seg: 10, seg2: 8 });
  // corner ribs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    addCyl(g, 0.011, 0.014, 0.35, iron, lx + sx * 0.088, ly, lz + sz * 0.088, { seg: 6 });
  }
  // collars
  addCyl(g, 0.145, 0.16, 0.045, iron, lx, 4.6, lz, { seg: 4, ry: Math.PI / 4, outline: 0.5 });
  addCyl(g, 0.17, 0.15, 0.05, iron, lx, 4.235, lz, { seg: 4, ry: Math.PI / 4, outline: 0.5 });
  addCyl(g, 0.03, 0.07, 0.07, iron, lx, 4.17, lz, { seg: 8 });
  addSphere(g, 0.028, MAT.metal, lx, 4.12, lz, { seg: 8, seg2: 6 });
  // glow sprites: tight core + two wide halos (cut down per lead's bloom tuning)
  const glowCore = makeGlowSprite('#ffebc6', 1.1, 0.58, { position: [lx, ly, lz], renderOrder: 8 });
  const glowMid = makeGlowSprite('#ffc987', 2.6, 0.24, { position: [lx, ly, lz], renderOrder: 7 });
  const glowWide = makeGlowSprite('#ffb26a', 5.0, 0.07, { position: [lx, ly, lz], renderOrder: 6 });
  g.add(glowCore, glowMid, glowWide);
  // warm light
  const light = new THREE.PointLight(0xffc98a, 19, 11, 2);
  light.position.set(lx, ly, lz);
  g.add(light);
  // neighbourhood watch plate on the pole
  const dir = [0.825, 0.566];
  const plate = makePlateSign(makeStreetlampPlateTex(), 0.34, 0.14, { back: false });
  plate.position.set(x + dir[0] * 0.085, 2.1, z + dir[1] * 0.085);
  plate.rotation.y = yawTo(dir[0], dir[1]);
  g.add(plate);
  addPoleBand(g, x, z, 2.1, 0.064, MAT.metalDark, 0.05);
  const baseI = 19;
  return (t) => {
    const f = 0.94 + 0.045 * Math.sin(t * 1.15 + 0.4) + 0.02 * Math.sin(t * 3.3 + 1.2) + 0.012 * Math.sin(t * 7.1 + 2.3);
    light.intensity = baseI * f;
    glowCore.material.opacity = 0.58 * (0.92 + 0.08 * f);
    glowMid.material.opacity = 0.24 * f;
    glowWide.material.opacity = 0.07 * f;
    glassMat.color.set('#ffd08a').multiplyScalar(1.92 + 0.2 * f);
  };
}

// ── Pole A cool-white streetlight arm over the intersection ──────────────────
function addPoleCoolLamp(parent) {
  const g = new THREE.Group(); g.name = 'poleA-lamp'; parent.add(g);
  const px = ANCHORS.poleA.x, pz = ANCHORS.poleA.z;
  const H = new THREE.Vector3(px + 1.29, 6.94, pz + 1.48);
  const yaw = yawTo(1.29, 1.48);
  const iron = MAT.ironTeal;
  // arm out of the pole, arching over the corner
  addTube(g, [[px + 0.02, 6.32, pz + 0.02], [px + 0.07, 6.64, pz + 0.08], [px + 0.27, 6.88, pz + 0.31], [px + 0.62, 7.06, pz + 0.71], [px + 1.0, 7.09, pz + 1.14], [px + 1.24, 7.0, pz + 1.42]], 0.045, iron, { seg: 30, radial: 8, outline: 0.75 });
  addSphere(g, 0.085, iron, px + 0.03, 6.34, pz + 0.03, { seg: 12, seg2: 8, outline: 0.6 });
  addPoleBand(g, px, pz, 6.34, 0.124, MAT.metalDark, 0.07);
  // LED cobra head
  const housing = addMesh(g, new THREE.SphereGeometry(1, 18, 10), iron, H.x, H.y, H.z, { ry: yaw, outline: 0.75 });
  housing.scale.set(0.22, 0.085, 0.4);
  addBox(g, 0.36, 0.045, 0.58, MAT.ironTeal, H.x, H.y - 0.06, H.z, { ry: yaw, outline: 0.55 });
  const lensMat = glow('#e6f0ff', 2.2);
  addBox(g, 0.27, 0.026, 0.46, lensMat, H.x, H.y - 0.088, H.z, { ry: yaw });
  // photocell
  addCyl(g, 0.032, 0.038, 0.06, MAT.metal, H.x - 0.05, H.y + 0.1, H.z - 0.08, { seg: 8 });
  // glow sprites (reduced per lead's bloom tuning)
  const s1 = makeGlowSprite('#eef4ff', 1.1, 0.4, { position: [H.x, H.y - 0.14, H.z], renderOrder: 8 });
  const s2 = makeGlowSprite('#cfe2ff', 2.2, 0.14, { position: [H.x, H.y - 0.14, H.z], renderOrder: 7 });
  const s3 = makeGlowSprite('#b8d2ff', 3.4, 0.04, { position: [H.x, H.y - 0.14, H.z], renderOrder: 6 });
  g.add(s1, s2, s3);
  const light = new THREE.PointLight(0xcfe2ff, 24, 12, 2);
  light.position.set(H.x, H.y - 0.28, H.z);
  g.add(light);
  return (t) => {
    const f = 0.97 + 0.03 * Math.sin(t * 0.9 + 0.7);
    light.intensity = 24 * f;
    s2.material.opacity = 0.14 * f;
  };
}

// ── Traffic signal on the far-right sidewalk strip, arm over the right road ──
function addTrafficSignal(parent) {
  const g = new THREE.Group(); g.name = 'traffic-signal'; parent.add(g);
  const x = SIGNAL.x, z = SIGNAL.z;
  const n = new THREE.Vector3(0.62, 0, 0.78).normalize();
  const r = new THREE.Vector3(n.z, 0, -n.x); // viewer's right when facing the head
  const yaw = yawTo(n.x, n.z);
  const poleMat = toon('#7b8598');
  const hsMat = toon('#303747');
  const hsFaceMat = toon('#3e4759');
  const hsTrim = toon('#212632');
  // concrete pad + flange + shaft
  addCyl(g, 0.24, 0.26, 0.09, MAT.concreteDark, x, Y.walk + 0.045, z, { seg: 16, outline: 0.7 });
  addCyl(g, 0.155, 0.17, 0.08, MAT.metalDark, x, Y.walk + 0.11, z, { seg: 14 });
  addCyl(g, 0.062, 0.10, 5.74, poleMat, x, Y.walk + 0.15 + 2.87, z, { seg: 14, outline: 0.8 });
  addCyl(g, 0.07, 0.07, 0.07, MAT.metalDark, x, Y.walk + 5.88, z, { seg: 12 });
  addBlob(g, x, z, 1.35, 1.35, 0.48, 0.176);
  // decorative bands
  addPoleBand(g, x, z, Y.walk + 2.55, 0.088, MAT.metalDark, 0.06);
  addPoleBand(g, x, z, Y.walk + 5.7, 0.069, MAT.metalDark, 0.07);
  // arm reaching over the right road toward -X
  addTube(g, [[x - 0.02, 5.62, z], [x - 0.06, 5.82, z], [x - 0.38, 5.9, z + 0.04], [x - 0.82, 5.88, z + 0.14], [x - 1.22, 5.82, z + 0.27], [x - 1.48, 5.74, z + 0.38]], 0.05, poleMat, { seg: 28, radial: 8, outline: 0.75 });
  addSphere(g, 0.08, poleMat, x - 0.01, 5.64, z, { seg: 10, seg2: 8 });
  // signal head hanging at the arm end, face toward the hero camera
  const H = new THREE.Vector3(9.7, 5.32, -3.7);
  const head = new THREE.Group();
  head.position.copy(H);
  head.rotation.y = yaw;
  g.add(head);
  addBox(head, 1.38, 0.46, 0.2, hsMat, 0, 0, 0, { outline: 0.85 });
  addBox(head, 1.32, 0.4, 0.04, hsFaceMat, 0, 0, 0.105);
  addBox(head, 1.44, 0.05, 0.22, hsTrim, 0, 0.245, 0);
  addBox(head, 1.44, 0.05, 0.22, hsTrim, 0, -0.245, 0);
  addBox(head, 0.9, 0.32, 0.07, hsTrim, 0, 0, -0.125, { outline: 0.6 });
  // hanger bracket from arm down to head
  addBox(g, 0.1, 0.18, 0.13, MAT.metalDark, 9.66, 5.65, -3.72, { ry: yaw, outline: 0.55 });
  // lamps
  const lensTex = makeSignalLensTex();
  const OFF = { g: new THREE.Color('#12382c'), a: new THREE.Color('#3b2f18'), r: new THREE.Color('#3b1c1e') };
  const ON = { g: new THREE.Color('#5cf5ac').multiplyScalar(1.95), a: new THREE.Color('#ffc347').multiplyScalar(2.05), r: new THREE.Color('#ff554c').multiplyScalar(2.05) };
  const GLOW = { g: '#74ffbd', a: '#ffd166', r: '#ff6f63' };
  const defs = [{ key: 'g', lx: -0.42 }, { key: 'a', lx: 0 }, { key: 'r', lx: 0.42 }];
  const lamps = {};
  const hoodMat = toon('#20252f', { side: 'double' });
  for (const d of defs) {
    const mat = new THREE.MeshBasicMaterial({ map: lensTex, color: OFF[d.key].clone(), fog: false });
    const lens = addMesh(head, new THREE.CircleGeometry(0.132, 26), mat, d.lx, 0, 0.16);
    lens.userData.noOutline = true;
    // bezel + hood / visor (half tube above the lamp)
    addMesh(head, new THREE.TorusGeometry(0.148, 0.021, 8, 24), hsTrim, d.lx, 0, 0.168);
    const hood = addMesh(head, new THREE.CylinderGeometry(0.172, 0.172, 0.27, 16, 1, true, Math.PI * 0.42, Math.PI * 1.16), hoodMat, d.lx, 0.02, 0.28, { rx: Math.PI / 2 });
    hood.userData.noOutline = true;
    const core = makeGlowSprite(GLOW[d.key], 0.7, 0.0, { position: [d.lx, 0, 0.43], renderOrder: 9 });
    const halo = makeGlowSprite(GLOW[d.key], 1.8, 0.0, { position: [d.lx, 0, 0.43], renderOrder: 8 });
    head.add(core, halo);
    lamps[d.key] = { mat, core, halo, off: OFF[d.key], on: ON[d.key] };
  }
  // intersection name plate hanging under the arm near the pole
  const pc = new THREE.Vector3(10.5, 5.47, -3.84);
  const pn = new THREE.Group();
  pn.position.copy(pc); pn.rotation.y = yaw; g.add(pn);
  pn.add(makePlateSign(makeSignalNameTex(), 0.82, 0.205));
  // two hanger rods up to the arm
  addTube(g, [[pc.x - r.x * 0.27, pc.y + 0.11, pc.z - r.z * 0.27], [pc.x - r.x * 0.3, 5.86, pc.z - 0.15], [pc.x - r.x * 0.3, 5.9, pc.z - 0.16]], 0.011, MAT.metalDark, { seg: 6, radial: 5 });
  addTube(g, [[pc.x + r.x * 0.27, pc.y + 0.11, pc.z + r.z * 0.27], [pc.x + r.x * 0.3, 5.86, pc.z - 0.06], [pc.x + r.x * 0.3, 5.9, pc.z - 0.07]], 0.011, MAT.metalDark, { seg: 6, radial: 5 });

  // pedestrian signal on the pole, facing the hero camera
  const pn2 = new THREE.Vector3(0.5, 0, 0.866);
  const pyaw = yawTo(pn2.x, pn2.z);
  const ped = new THREE.Group();
  ped.position.set(x + pn2.x * 0.2, 2.62, z + pn2.z * 0.2);
  ped.rotation.y = pyaw;
  g.add(ped);
  addBox(ped, 0.36, 0.66, 0.16, hsMat, 0, 0, 0, { outline: 0.75 });
  addBox(ped, 0.3, 0.58, 0.03, hsFaceMat, 0, 0, 0.085);
  const pedRedMat = new THREE.MeshBasicMaterial({ map: makePedTex('red'), color: new THREE.Color(0.22, 0.24, 0.28), fog: false });
  const pedGreenMat = new THREE.MeshBasicMaterial({ map: makePedTex('green'), color: new THREE.Color(0.22, 0.24, 0.28), fog: false });
  const pr = addMesh(ped, new THREE.PlaneGeometry(0.25, 0.25), pedRedMat, 0, 0.16, 0.104); pr.userData.noOutline = true;
  const pg = addMesh(ped, new THREE.PlaneGeometry(0.25, 0.25), pedGreenMat, 0, -0.16, 0.104); pg.userData.noOutline = true;
  addBox(ped, 0.31, 0.028, 0.12, hsTrim, 0, 0.305, 0.14, { rx: 0.22 });
  addBox(ped, 0.31, 0.028, 0.12, hsTrim, 0, -0.015, 0.14, { rx: 0.22 });
  addBox(g, 0.08, 0.09, 0.22, MAT.metalDark, x + pn2.x * 0.08, 2.62, z + pn2.z * 0.08, { ry: pyaw });
  const pedGlowR = makeGlowSprite('#ff7466', 0.62, 0.0, { position: [0, 0.16, 0.16], renderOrder: 8 });
  const pedGlowG = makeGlowSprite('#72ffc4', 0.62, 0.0, { position: [0, -0.16, 0.16], renderOrder: 8 });
  ped.add(pedGlowR, pedGlowG);
  const pedOff = new THREE.Color(0.07, 0.08, 0.1);
  const pedOn = new THREE.Color(1.4, 1.4, 1.4);

  // push-button box on the pole
  const pb = new THREE.Group();
  pb.position.set(x + pn2.x * 0.155, 1.28, z + pn2.z * 0.155);
  pb.rotation.y = pyaw;
  g.add(pb);
  addBox(pb, 0.17, 0.26, 0.09, MAT.cream, 0, 0, 0, { outline: 0.6 });
  addCyl(pb, 0.036, 0.036, 0.03, MAT.red, 0, -0.02, 0.055, { seg: 12, rx: Math.PI / 2 });
  const pl = addMesh(pb, new THREE.PlaneGeometry(0.145, 0.048), signMat(makePushTex()), 0, 0.085, 0.052); pl.userData.noOutline = true;
  addPoleBand(g, x, z, 1.28, 0.13, MAT.metalDark, 0.05);
  addPoleBand(g, x, z, 2.62, 0.088, MAT.metalDark, 0.06);

  return (t) => {
    const u = ((t % CYCLE) + CYCLE) % CYCLE;
    // green 0..8.25, amber 8.0..10.5, red 10.5..18.5 with 0.25 s crossfades
    const vg = span(u, 18.25, 8.0, 0.25);
    const va = span(u, 8.0, 10.5, 0.25);
    const vr = span(u, 10.5, 18.5, 0.25);
    const vals = { g: vg, a: va, r: vr };
    for (const k of ['g', 'a', 'r']) {
      const L = lamps[k], v = vals[k];
      L.mat.color.copy(L.off).lerp(L.on, v);
      L.core.material.opacity = v * 0.58;
      L.halo.material.opacity = v * 0.17;
    }
    // pedestrian: walk while vehicles are held at red
    const pgv = span(u, 10.55, 18.35, 0.3);
    const prv = 1 - pgv;
    pedGreenMat.color.copy(pedOff).lerp(pedOn, pgv);
    pedRedMat.color.copy(pedOff).lerp(pedOn, prv);
    pedGlowG.material.opacity = pgv * 0.28;
    pedGlowR.material.opacity = prv * 0.28;
  };
}

// ── Small caged wall lamp over the alley AC units ────────────────────────────
function addAlleyLamp(parent) {
  const g = new THREE.Group(); g.name = 'alley-lamp'; parent.add(g);
  const wx = -7.6, y = 2.6, z = -3.95; // store left wall exterior
  addBox(g, 0.06, 0.26, 0.18, MAT.ironTeal, wx - 0.03, y, z, { outline: 0.6 });
  addCyl(g, 0.026, 0.026, 0.22, MAT.iron, wx - 0.15, y + 0.07, z, { seg: 8, rz: Math.PI / 2 });
  addCyl(g, 0.05, 0.14, 0.11, MAT.ironTeal, wx - 0.25, y - 0.02, z, { seg: 12, outline: 0.65 });
  const bulbMat = glow('#ffd39a', 1.7);
  addSphere(g, 0.06, bulbMat, wx - 0.25, y - 0.12, z, { seg: 12, seg2: 8 });
  addMesh(g, new THREE.TorusGeometry(0.085, 0.008, 5, 14), MAT.iron, wx - 0.25, y - 0.12, z, { rx: Math.PI / 2 });
  const s1 = makeGlowSprite('#ffe0b0', 0.55, 0.4, { position: [wx - 0.25, y - 0.12, z], renderOrder: 8 });
  const s2 = makeGlowSprite('#ffc17a', 1.35, 0.14, { position: [wx - 0.27, y - 0.14, z], renderOrder: 7 });
  const s3 = makeGlowSprite('#ffb066', 2.5, 0.045, { position: [wx - 0.27, y - 0.14, z], renderOrder: 6 });
  g.add(s1, s2, s3);
  const light = new THREE.PointLight(0xffbf7a, 3.8, 6, 2);
  light.position.set(wx - 0.72, y - 0.22, z);
  g.add(light);
  // conduit up the wall from the fixture
  addTube(g, [[wx - 0.03, y + 0.13, z], [wx - 0.03, y + 0.55, z + 0.01], [wx - 0.03, 3.36, z - 0.06], [wx - 0.03, 3.46, z - 0.2]], 0.016, MAT.iron, { seg: 10, radial: 5 });
  return (t) => {
    const f = 0.93 + 0.05 * Math.sin(t * 1.6 + 0.9) + 0.025 * Math.sin(t * 4.7 + 0.3);
    light.intensity = 3.8 * f;
    bulbMat.color.set('#ffd39a').multiplyScalar(1.55 + 0.22 * f);
    s2.material.opacity = 0.14 * f;
    s3.material.opacity = 0.045 * f;
  };
}

export function buildLighting() {
  const group = new THREE.Group();
  group.name = 'street-lighting';
  const updaters = [addStreetlamp(group), addPoleCoolLamp(group), addTrafficSignal(group), addAlleyLamp(group)];
  return {
    group,
    update(t, dt) {
      for (const u of updaters) if (u) u(t, dt);
    },
  };
}