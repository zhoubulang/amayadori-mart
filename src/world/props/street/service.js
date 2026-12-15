// Alley & back-lot service details: AC outdoor units, gas/water/electric meters,
// breaker boxes, vents, conduits and drip stains against the store's left/back walls.
import * as THREE from 'three';
import { toon } from '../../../core/materials.js';
import { MAT, Y, addBox, addCyl, addMesh, addSphere, addTube, addBlob, signMat, yawTo } from './util.js';
import {
  makeFanGrilleTex, makeAcBadgeTex, makeGasMeterTex, makeElecMeterTex, makeHighVoltageTex,
  makeDripTex, makeTinyPlateTex,
} from './textures.js';

const WALL_X = -7.6;  // store left wall exterior
const WALL_Z = -6.6;  // store back wall exterior

export function buildService() {
  const group = new THREE.Group();
  group.name = 'street-service';
  const updaters = [];
  const acBody = toon('#ded8c6');
  const acLid = toon('#efead9');
  const acPanel = toon('#c9c3b0');
  const acDark = toon('#3d4454');
  const pipeWhite = toon('#e6e2d5');
  const pipeGrey = toon('#8b93a1');
  const pipeDark = toon('#565d6c');
  const brass = toon('#c9a25c');
  const gasPipe = toon('#c6a03c');
  const valveMat = toon('#b08a35');
  const leverMat = toon('#d24a3c');
  const meterCase = toon('#b8bdc5');
  const ventDark = toon('#20242d');
  const fanMat = toon('#262b35');
  const boxGrey = toon('#9aa2b0');
  const boxLight = toon('#b4bac6');
  const grilleTex = makeFanGrilleTex();
  const badgeTex = makeAcBadgeTex();
  const hvTex = makeHighVoltageTex();
  const dripTex = makeDripTex();
  const dripMat = new THREE.MeshBasicMaterial({ map: dripTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
  const grilleMat = new THREE.MeshBasicMaterial({ map: grilleTex, alphaTest: 0.4, fog: false });
  const badgeMat = signMat(badgeTex);
  const gasFaceMat = signMat(makeGasMeterTex());
  const elecFaceMat = signMat(makeElecMeterTex());
  const waterPlateMat = signMat(makeTinyPlateTex('水道', 'WATER METER', 'blue'));
  const dangerMat = signMat(makeTinyPlateTex('感電注意', 'HIGH VOLTAGE', 'yellow'));
  const gasPlateMat = signMat(makeTinyPlateTex('都市ガス', 'CITY GAS', 'blue'));

  // group anchored on the left wall: local x → world +Z, local y → height above walk, local z → out into the alley
  function leftWall(z) {
    const g = new THREE.Group();
    g.position.set(WALL_X, Y.walk, z);
    g.rotation.y = -Math.PI / 2;
    group.add(g);
    return g;
  }
  // group anchored on the back wall: local x → world -X, local y → height, local z → out into the back lot
  function backWall(x) {
    const g = new THREE.Group();
    g.position.set(x, Y.walk, WALL_Z);
    g.rotation.y = Math.PI;
    group.add(g);
    return g;
  }
  function plane(g, mat, w, h, x, y, z) {
    const m = addMesh(g, new THREE.PlaneGeometry(w, h), mat, x, y, z);
    m.userData.noOutline = true;
    return m;
  }

  // ── AC outdoor units ────────────────────────────────────────────────────────
  function addAC(o) {
    const g = new THREE.Group();
    g.position.set(o.x, Y.walk, o.z);
    g.rotation.y = yawTo(o.face[0], o.face[1]);
    group.add(g);
    const wallZ = o.wallZ ?? -0.28; // local z of the wall face
    // concrete pads
    for (const sx of [-0.27, 0.27]) addBox(g, 0.15, 0.12, 0.34, MAT.concreteDark, sx, 0.06, 0, { outline: 0.5 });
    // body + lid + recessed front
    addBox(g, 0.82, 0.62, 0.36, acBody, 0, 0.43, 0, { outline: 0.85 });
    addBox(g, 0.85, 0.038, 0.39, acLid, 0, 0.757, 0);
    addBox(g, 0.78, 0.56, 0.02, acPanel, 0, 0.43, 0.184);
    // fan grille (canvas decal) + metal rim
    addMesh(g, new THREE.PlaneGeometry(0.56, 0.56), grilleMat, -0.12, 0.44, 0.2);
    addMesh(g, new THREE.TorusGeometry(0.252, 0.017, 6, 24), acDark, -0.12, 0.44, 0.2);
    // brand / model badge
    addMesh(g, new THREE.PlaneGeometry(0.24, 0.075), badgeMat, 0.273, 0.36, 0.2);
    // side louvers on the local +X side
    for (let i = 0; i < 3; i++) addBox(g, 0.02, 0.03, 0.21, acDark, 0.416, 0.36 + i * 0.075, 0.03);
    // little drain spout under the front
    addCyl(g, 0.016, 0.016, 0.085, acDark, -0.28, 0.14, 0.13, { seg: 8 });
    // insulated refrigerant lines + thin condensate hose, rising up the wall
    const px = 0.465;
    addTube(g, [[px, 0.63, 0.05], [px + 0.03, 0.73, -0.04], [px + 0.045, 0.9, wallZ + 0.09], [px + 0.045, 1.35, wallZ + 0.03], [px + 0.045, 1.72, wallZ + 0.0], [px + 0.045, 1.79, wallZ - 0.02]], 0.027, pipeWhite, { seg: 20, radial: 6 });
    addTube(g, [[px - 0.075, 0.63, 0.04], [px - 0.075, 0.76, -0.07], [px - 0.075, 0.98, wallZ + 0.08], [px - 0.075, 1.35, wallZ + 0.03], [px - 0.075, 1.62, wallZ + 0.01]], 0.011, pipeGrey, { seg: 14, radial: 5 });
    for (const yy of [1.0, 1.5]) addCyl(g, 0.032, 0.032, 0.045, acDark, px + 0.045, yy, wallZ + 0.06, { seg: 10 });
    // wall sleeve where the pipe bundle enters the wall
    addCyl(g, 0.052, 0.052, 0.055, acDark, px + 0.045, 1.8, wallZ + 0.02, { seg: 12, rx: Math.PI / 2 });
    // small rubber feet shadow blob in world space
    addBlob(group, o.x, o.z, 1.2, 1.08, 0.46, 0.174);
    return g;
  }
  addAC({ x: -7.88, z: -3.35, face: [-1, 0] });
  addAC({ x: -7.88, z: -4.55, face: [-1, 0] });
  addAC({ x: -3.2, z: -6.86, face: [0, -1], wallZ: -0.26 });

  // drip stains on the walls (left wall faces -X; back wall faces -Z)
  function dripLeft(z, y, w, h, op = 0.95) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dripMat.clone());
    m.material.opacity = op;
    m.position.set(WALL_X - 0.008, y, z);
    m.rotation.y = -Math.PI / 2;
    m.renderOrder = 1; m.userData.noOutline = true;
    group.add(m);
  }
  function dripBack(x, y, w, h, op = 0.95) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dripMat.clone());
    m.material.opacity = op;
    m.position.set(x, y, WALL_Z - 0.008);
    m.rotation.y = Math.PI;
    m.renderOrder = 1; m.userData.noOutline = true;
    group.add(m);
  }
  dripLeft(-2.88, 1.15, 0.42, 1.5, 0.95);
  dripLeft(-4.08, 1.15, 0.42, 1.5, 0.95);
  dripLeft(-2.15, 0.9, 0.4, 1.1, 0.8);
  dripLeft(-5.65, 1.6, 0.55, 1.2, 0.85);
  dripBack(-3.67, 1.2, 0.42, 1.6, 0.95);
  dripBack(-1.6, 1.25, 0.55, 1.4, 0.8);

  // ── gas meter on the left wall (world z ≈ -2.15) ──
  {
    const g = leftWall(-2.15);
    addBox(g, 0.32, 0.38, 0.17, boxLight, 0, 0.94, 0.085, { outline: 0.7 });
    addBox(g, 0.34, 0.04, 0.19, boxGrey, 0, 1.14, 0.09, { outline: 0.5 });
    plane(g, gasFaceMat, 0.27, 0.27, 0, 0.94, 0.176);
    plane(g, gasPlateMat, 0.15, 0.075, 0.0, 1.22, 0.1);
    // gas pipe: rises from the ground, through a valve, into the meter; out the top and into the wall
    const gx = -0.135, gz = 0.05;
    addTube(g, [[gx, 0.0, gz], [gx, 0.3, gz], [gx, 0.62, gz], [gx, 0.76, gz], [gx, 0.76, gz + 0.06]], 0.023, gasPipe, { seg: 14, radial: 6 });
    addTube(g, [[gx, 1.12, gz + 0.06], [gx, 1.16, gz], [gx, 1.55, gz], [gx, 2.05, gz], [gx, 2.22, gz], [gx, 2.28, gz - 0.04]], 0.023, gasPipe, { seg: 16, radial: 6 });
    // valve body + lever
    addCyl(g, 0.045, 0.045, 0.11, valveMat, gx, 0.52, gz, { seg: 12, outline: 0.45 });
    addBox(g, 0.16, 0.024, 0.03, leverMat, gx + 0.045, 0.54, gz + 0.05, { rz: 0.35, outline: 0.4 });
    // pipe clamps
    for (const yy of [0.28, 1.9]) addBox(g, 0.075, 0.045, 0.07, pipeDark, gx, yy, gz - 0.025);
  }

  // ── water meter box near the ground (left wall, world z ≈ -0.95) ──
  {
    const g = leftWall(-0.95);
    addBox(g, 0.34, 0.3, 0.15, boxGrey, 0, 0.42, 0.075, { outline: 0.65 });
    addBox(g, 0.3, 0.26, 0.014, boxLight, 0, 0.42, 0.155);
    plane(g, waterPlateMat, 0.2, 0.1, 0, 0.44, 0.166);
    // inlet / outlet pipes
    addTube(g, [[-0.24, 0.02, 0.06], [-0.24, 0.3, 0.06], [-0.24, 0.44, 0.06], [-0.18, 0.44, 0.06]], 0.021, pipeGrey, { seg: 10, radial: 6 });
    addTube(g, [[0.24, 0.02, 0.06], [0.24, 0.3, 0.06], [0.24, 0.44, 0.06], [0.18, 0.44, 0.06]], 0.021, pipeGrey, { seg: 10, radial: 6 });
  }

  // ── electric meter + breaker cabinet (left wall, world z ≈ -1.45) ──
  {
    const g = leftWall(-1.45);
    // breaker cabinet
    addBox(g, 0.38, 0.48, 0.15, boxGrey, 0, 0.9, 0.075, { outline: 0.75 });
    addBox(g, 0.32, 0.42, 0.014, boxLight, 0, 0.9, 0.156);
    addBox(g, 0.03, 0.09, 0.03, pipeDark, 0.13, 0.9, 0.17);
    addMesh(g, new THREE.PlaneGeometry(0.075, 0.11), dangerMat, -0.075, 0.82, 0.165);
    // electric meter above
    addBox(g, 0.21, 0.27, 0.11, meterCase, 0, 1.5, 0.055, { outline: 0.65 });
    plane(g, elecFaceMat, 0.185, 0.185, 0, 1.5, 0.113);
    // conduits
    addTube(g, [[0.0, 1.63, 0.04], [0.0, 1.78, 0.04], [0.0, 2.6, 0.04], [0.0, 2.72, 0.04], [0.0, 2.78, -0.02]], 0.018, pipeGrey, { seg: 14, radial: 6 });
    addTube(g, [[0.0, 1.37, 0.04], [0.0, 1.2, 0.04], [0.0, 1.14, 0.04]], 0.018, pipeGrey, { seg: 8, radial: 6 });
    addTube(g, [[-0.11, 0.66, 0.04], [-0.11, 0.45, 0.04], [-0.11, 0.2, 0.04], [-0.11, 0.0, 0.04]], 0.02, pipeGrey, { seg: 14, radial: 6 });
    addTube(g, [[0.11, 0.66, 0.04], [0.11, 0.45, 0.04], [0.11, 0.2, 0.04], [0.11, 0.0, 0.04]], 0.02, pipeGrey, { seg: 14, radial: 6 });
    for (const yy of [0.6, 2.2]) addBox(g, 0.07, 0.045, 0.06, pipeDark, 0, yy, 0.0);
  }

  // ── hose bib near the garage wall (left wall, world z ≈ -2.75) ──
  {
    const g = leftWall(-2.75);
    addCyl(g, 0.024, 0.024, 0.15, brass, 0, 0.44, 0.075, { seg: 10, rx: Math.PI / 2, outline: 0.4 });
    addCyl(g, 0.034, 0.034, 0.07, brass, 0, 0.44, 0.145, { seg: 10, rx: Math.PI / 2 });
    addCyl(g, 0.02, 0.028, 0.07, brass, 0, 0.39, 0.15, { seg: 8 });
    addBox(g, 0.03, 0.14, 0.02, leverMat, 0.02, 0.53, 0.09, { rz: -0.5, outline: 0.35 });
    addCyl(g, 0.04, 0.04, 0.025, brass, 0, 0.44, 0.015, { seg: 10, rx: Math.PI / 2 });
  }

  // ── louvered vent on the left wall (world z ≈ -5.65) ──
  {
    const g = leftWall(-5.65);
    addBox(g, 0.5, 0.36, 0.055, pipeDark, 0, 2.02, 0.028, { outline: 0.6 });
    addBox(g, 0.43, 0.29, 0.02, ventDark, 0, 2.02, 0.058);
    for (let i = 0; i < 4; i++) addBox(g, 0.44, 0.03, 0.085, boxGrey, 0, 1.925 + i * 0.062, 0.055, { rx: -0.45 });
  }

  // ── long conduit run + junction boxes along the left wall ──
  {
    addTube(group, [[WALL_X - 0.035, 3.08, -0.55], [WALL_X - 0.035, 3.08, -1.9], [WALL_X - 0.035, 3.08, -3.2], [WALL_X - 0.035, 3.08, -4.5], [WALL_X - 0.035, 3.08, -5.45], [WALL_X - 0.035, 3.2, -5.62], [WALL_X - 0.035, 3.34, -5.66]], 0.018, pipeGrey, { seg: 28, radial: 6 });
    for (const z of [-0.9, -2.3, -4.3]) addBox(group, 0.07, 0.075, 0.075, pipeDark, WALL_X - 0.035, 3.08, z, { outline: 0.35 });
    addBox(group, 0.13, 0.19, 0.085, boxGrey, WALL_X - 0.05, 3.08, -2.95, { outline: 0.55 });
    addBox(group, 0.13, 0.19, 0.085, boxGrey, WALL_X - 0.05, 3.08, -5.08, { outline: 0.55 });
  }

  // ── back wall: electrical cabinet + meter (world x ≈ -1.55) ──
  {
    const g = backWall(-1.55);
    addBox(g, 0.44, 0.58, 0.17, boxGrey, 0, 0.98, 0.085, { outline: 0.75 });
    addBox(g, 0.38, 0.51, 0.014, boxLight, 0, 0.98, 0.176);
    addBox(g, 0.035, 0.1, 0.03, pipeDark, 0.15, 0.98, 0.19);
    addMesh(g, new THREE.PlaneGeometry(0.08, 0.115), dangerMat, -0.09, 1.0, 0.186);
    plane(g, signMat(makeTinyPlateTex('分電盤', 'DISTRIBUTION', 'blue')), 0.2, 0.1, 0, 1.2, 0.186);
    // meter to the left of the cabinet
    addBox(g, 0.21, 0.27, 0.11, meterCase, -0.42, 1.16, 0.055, { outline: 0.65 });
    plane(g, elecFaceMat, 0.185, 0.185, -0.42, 1.16, 0.113);
    // conduits up and down
    addTube(g, [[0.0, 1.28, 0.05], [0.0, 1.7, 0.05], [0.0, 2.35, 0.05], [0.0, 2.58, 0.05], [0.0, 2.66, -0.02]], 0.02, pipeGrey, { seg: 14, radial: 6 });
    addTube(g, [[-0.12, 0.69, 0.05], [-0.12, 0.4, 0.05], [-0.12, 0.18, 0.05], [-0.12, 0.0, 0.05]], 0.02, pipeGrey, { seg: 12, radial: 6 });
    addTube(g, [[0.12, 0.69, 0.05], [0.12, 0.4, 0.05], [0.12, 0.18, 0.05], [0.12, 0.0, 0.05]], 0.02, pipeGrey, { seg: 12, radial: 6 });
    addTube(g, [[-0.42, 1.02, 0.05], [-0.42, 0.75, 0.03], [-0.42, 0.5, 0.02], [-0.42, 0.3, 0.02]], 0.016, pipeGrey, { seg: 12, radial: 6 });
    for (const yy of [0.5, 2.1]) addBox(g, 0.075, 0.05, 0.06, pipeDark, 0, yy, 0.0);
  }

  // ── back wall: louvered vent (world x ≈ -4.5) ──
  {
    const g = backWall(-4.5);
    addBox(g, 0.52, 0.38, 0.06, pipeDark, 0, 2.42, 0.03, { outline: 0.6 });
    addBox(g, 0.45, 0.31, 0.02, ventDark, 0, 2.42, 0.062);
    for (let i = 0; i < 4; i++) addBox(g, 0.46, 0.03, 0.09, boxGrey, 0, 2.325 + i * 0.062, 0.06, { rx: -0.45 });
    // small circular exhaust fan beside it
    addCyl(g, 0.11, 0.11, 0.05, pipeDark, 0.46, 2.46, 0.03, { seg: 18, rx: Math.PI / 2, outline: 0.5 });
    addMesh(g, new THREE.CircleGeometry(0.085, 18), fanMat, 0.46, 2.46, 0.058, { ry: Math.PI });
    for (let i = 0; i < 2; i++) addBox(g, 0.16, 0.014, 0.014, pipeDark, 0.46, 2.42 + i * 0.065, 0.065);
  }

  // ── back wall: conduit run + clamp detail (world x -4.9 .. -0.7) ──
  {
    addTube(group, [[-4.92, 2.9, WALL_Z - 0.035], [-4.3, 2.9, WALL_Z - 0.035], [-3.2, 2.9, WALL_Z - 0.035], [-2.2, 2.9, WALL_Z - 0.035], [-1.55, 2.9, WALL_Z - 0.035], [-0.75, 2.9, WALL_Z - 0.035], [-0.68, 3.05, WALL_Z - 0.035]], 0.018, pipeGrey, { seg: 26, radial: 6 });
    for (const x of [-4.5, -2.6, -1.0]) addBox(group, 0.07, 0.075, 0.075, pipeDark, x, 2.9, WALL_Z - 0.035, { outline: 0.35 });
    addBox(group, 0.14, 0.2, 0.09, boxGrey, -3.95, 2.9, WALL_Z - 0.045, { outline: 0.55 });
  }

  return { group, update() {} };
}