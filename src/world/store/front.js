// Storefront: glazing, dark frame grid, automatic sliding doors, canopy with
// underside lights + gutter, threshold, doormat, sticker decals and contact AO.
import * as THREE from 'three';
import { basic, toon, glow, makeGlowSprite, blobShadow, getGlowTexture } from '../../core/materials.js';
import { GLASS } from '../../core/layout.js';
import { addBox, addBoxC, addCyl, addPlane, addRod, M } from './common.js';
import { bakeStatic } from './bake.js';

const GZ = GLASS.z, GY0 = GLASS.y0, GY1 = GLASS.y1;
const DOOR_X0 = GLASS.door.x0, DOOR_X1 = GLASS.door.x1;
const CANOPY_Y = 2.60, CANOPY_TOP = 2.70, CANOPY_X0 = -7.9, CANOPY_X1 = 2.9, CANOPY_Z1 = 2.28;

export function buildFront(group, T) {
  const g = group;

  // ---------- shared glass materials ----------
  const glassFixedA = new THREE.MeshBasicMaterial({ map: T.glassA, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const glassFixedB = new THREE.MeshBasicMaterial({ map: T.glassB, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const glassDoor = new THREE.MeshBasicMaterial({ map: T.glassB, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, fog: false });

  // ---------- fixed glass panes (z = 0.735) ----------
  for (let i = 0; i < GLASS.panes.length; i++) {
    const p = GLASS.panes[i];
    const w = p.x1 - p.x0, h = GY1 - GY0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.01, h - 0.01), i % 2 === 0 ? glassFixedA : glassFixedB);
    m.position.set((p.x0 + p.x1) / 2, (GY0 + GY1) / 2, GZ);
    m.renderOrder = 3;
    m.userData.noOutline = true;
    m.userData.glass = true;
    m.name = 'glass-pane-' + i;
    g.add(m);
  }

  // ---------- facade frame: mullions, rails, door posts ----------
  // verticals between panes
  for (const cx of [-5.48, -3.66, -1.84, -0.02]) {
    addBox(g, M.frame, cx - 0.038, cx + 0.038, GY0 - 0.03, 2.60, 0.72, 0.875, { outline: 0.9 });
    addBox(g, M.frameSoft, cx - 0.018, cx + 0.018, 0.62, 2.56, 0.875, 0.884, { noOutline: true });
  }
  // sill + head rails (left glazed run)
  addBox(g, M.frame, -7.30, 0.52, 0.545, 0.625, 0.72, 0.875, { outline: 0.85 });
  addBox(g, M.frame, -7.30, 0.52, 2.53, 2.60, 0.72, 0.875, { outline: 0.85 });
  // narrow corner pane rails + mullion
  addBox(g, M.frame, 2.14, 2.34, 0.545, 0.625, 0.72, 0.875, { outline: 0.8 });
  addBox(g, M.frame, 2.14, 2.34, 2.53, 2.60, 0.72, 0.875, { outline: 0.8 });
  addBox(g, M.frame, 2.33, 2.39, 0.58, 2.60, 0.72, 0.90, { outline: 0.9 });
  // door-left post (0.52..0.62) with teal base
  addBox(g, M.frame, 0.52, 0.62, 0.58, 2.60, 0.70, 0.88, { outline: 1.0 });
  addBox(g, M.tealDeep, 0.515, 0.625, 0.16, 0.60, 0.70, 0.89, { outline: 0.9 });
  addBox(g, M.cream, 0.535, 0.605, 0.555, 0.585, 0.89, 0.897, { noOutline: true });
  addBox(g, M.coral, 0.535, 0.605, 0.39, 0.408, 0.89, 0.897, { noOutline: true });
  // door-right post (2.12..2.17)
  addBox(g, M.frame, 2.12, 2.17, 0.58, 2.60, 0.70, 0.88, { outline: 0.9 });
  addBox(g, M.tealDeep, 2.115, 2.175, 0.16, 0.58, 0.70, 0.89, { outline: 0.85 });
  addBox(g, M.cream, 2.13, 2.16, 0.54, 0.565, 0.89, 0.896, { noOutline: true });
  // door operator header (track housing above the opening)
  addBox(g, M.frame, 0.58, 2.16, 2.475, 2.60, 0.62, 0.90, { outline: 1.0 });
  addBox(g, M.frameSoft, 0.66, 2.10, 2.505, 2.545, 0.90, 0.91, { noOutline: true });
  addBox(g, M.tealDeep, 0.62, 2.12, 2.555, 2.60, 0.90, 0.915, { noOutline: true });
  // floor guide strip in the opening
  addBox(g, M.metalDark, 0.60, 2.14, 0.30, 0.318, 0.615, 0.72, { noOutline: true });

  // ---------- automatic door sensor + LED ----------
  addBox(g, M.frame, 1.24, 1.50, 2.51, 2.60, 0.90, 0.98, { outline: 0.9, name: 'door-sensor' });
  addBox(g, M.frameSoft, 1.27, 1.47, 2.525, 2.545, 0.98, 0.986, { noOutline: true });
  for (const lx of [1.32, 1.41]) addCyl(g, M.black, 0.021, 0.014, lx, 2.542, 0.99, { axis: 'z', noOutline: true });
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5040').multiplyScalar(2.0), fog: false });
  const ledMesh = addCyl(g, ledMat, 0.014, 0.016, 1.468, 2.54, 0.992, { axis: 'z', noOutline: true });
  ledMesh.userData.dynamic = true;
  // tiny status LED strip on the operator face
  const opLed = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7fe3d8').multiplyScalar(1.5), fog: false });
  addBox(g, opLed, 0.72, 1.02, 2.565, 2.578, 0.914, 0.919, { noOutline: true });

  // ---------- sliding door panels ----------
  const panelZ = 0.67;
  const buildPanel = (side) => {
    const grp = new THREE.Group();
    grp.position.set(0, 0, panelZ);
    const hw = 0.375;
    // stiles
    for (const sx of [-hw + 0.0275, hw - 0.0275]) {
      addBox(grp, M.frame, sx - 0.0275, sx + 0.0275, 0.33, 2.47, -0.025, 0.025, { outline: 0.9 });
    }
    // rails: bottom kick rail, push rail, top rail
    addBox(grp, M.frame, -hw, hw, 0.33, 0.445, -0.025, 0.025, { outline: 0.9 });
    addBox(grp, M.frame, -hw, hw, 2.41, 2.47, -0.025, 0.025, { outline: 0.85 });
    addBox(grp, M.frame, -hw, hw, 1.015, 1.075, -0.025, 0.025, { outline: 0.85 });
    // safety stripe on the kick rail
    addBox(grp, M.coral, -0.31, 0.31, 0.368, 0.392, 0.026, 0.03, { noOutline: true });
    // glass
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.965), glassDoor);
    gm.position.set(0, 1.4275, 0.022);
    gm.renderOrder = 4;
    gm.userData.noOutline = true;
    gm.userData.glass = true;
    grp.add(gm);
    // handle on the meeting stile
    const hx = side === 'L' ? hw - 0.045 : -hw + 0.045;
    addCyl(grp, M.metalLight, 0.011, 0.40, hx, 1.30, 0.052, { outline: 0 });
    for (const hy of [1.13, 1.47]) addCyl(grp, M.metalLight, 0.008, 0.045, hx, hy, 0.034, { axis: 'z', noOutline: true });
    // '自動ドア' decal
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.148), doorDecalMat);
    dec.position.set(0, 1.66, 0.030);
    dec.renderOrder = 6;
    dec.userData.noOutline = true;
    grp.add(dec);
    return grp;
  };
  const doorDecalMat = basic('#ffffff', { map: T.doorDecal, transparent: true, depthWrite: false });
  const doorL = buildPanel('L');
  const doorR = buildPanel('R');
  bakeStatic(doorL);
  bakeStatic(doorR);
  const L_CLOSED = 0.995, R_CLOSED = 1.745;
  doorL.position.x = L_CLOSED;
  doorR.position.x = R_CLOSED;
  doorL.userData.dynamic = true;
  doorR.userData.dynamic = true;
  g.add(doorL, doorR);

  // ---------- front glass sticker sheets ----------
  const sheetMat = (tex) => basic('#ffffff', { map: tex, transparent: true, depthWrite: false });
  const sheetSpecs = [
    { i: 0, tex: T.panes.pane1 },
    { i: 3, tex: T.panes.pane4 },
    { i: 4, tex: T.panes.pane5 },
    { i: 5, tex: T.panes.pane6 },
  ];
  for (const s of sheetSpecs) {
    const p = GLASS.panes[s.i];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.x1 - p.x0, GY1 - GY0), sheetMat(s.tex));
    m.position.set((p.x0 + p.x1) / 2, (GY0 + GY1) / 2, 0.749);
    m.renderOrder = 5;
    m.userData.noOutline = true;
    g.add(m);
  }

  // ==========================================================================
  // CANOPY
  // ==========================================================================
  // slab body
  addBox(g, M.roof, CANOPY_X0, CANOPY_X1, CANOPY_Y, CANOPY_TOP, 0.80, CANOPY_Z1, { outline: 1.3, name: 'canopy-slab' });
  // wet standing-seam top surface
  const matCanopyTop = basic('#ffffff', { map: T.canopyTop });
  addPlane(g, matCanopyTop, CANOPY_X1 - CANOPY_X0, CANOPY_Z1 - 0.80, (CANOPY_X0 + CANOPY_X1) / 2, CANOPY_TOP + 0.004, (0.80 + CANOPY_Z1) / 2, '+y', { renderOrder: 1 });
  // front lip (deep teal + coral + cream trim)
  addBox(g, M.tealDeep, -7.92, 2.92, 2.56, 2.735, 2.25, 2.34, { outline: 1.25, name: 'canopy-lip' });
  addBox(g, M.coral, -7.90, 2.90, 2.615, 2.665, 2.338, 2.347, { noOutline: true });
  addBox(g, M.cream, -7.90, 2.90, 2.585, 2.602, 2.338, 2.347, { noOutline: true });
  addBox(g, M.creamDeep, -7.92, 2.92, 2.70, 2.738, 2.24, 2.36, { noOutline: true });
  // side lip returns
  addBox(g, M.tealDeep, -7.945, -7.90, 2.56, 2.735, 0.80, 2.36, { outline: 1.05 });
  addBox(g, M.tealDeep, 2.90, 2.945, 2.56, 2.735, 0.80, 2.36, { outline: 1.05 });
  addBox(g, M.creamDeep, -7.95, -7.89, 2.70, 2.738, 0.82, 2.36, { noOutline: true });
  addBox(g, M.creamDeep, 2.89, 2.95, 2.70, 2.738, 0.82, 2.36, { noOutline: true });
  // slim gutter / drip trough under the lip, protruding to z=2.38
  addBox(g, M.frame, -7.95, 2.95, 2.50, 2.565, 2.20, 2.38, { outline: 0.95, name: 'canopy-gutter' });
  addBox(g, M.metalDark, -7.95, 2.95, 2.50, 2.525, 2.375, 2.392, { noOutline: true });
  addBox(g, M.metalDark, -7.955, -7.93, 2.50, 2.57, 2.20, 2.39, { noOutline: true });
  addBox(g, M.metalDark, 2.93, 2.955, 2.50, 2.57, 2.20, 2.39, { noOutline: true });
  // bracket struts under the canopy
  for (const bx of [-7.42, -2.55, 2.42]) {
    addBox(g, M.frame, bx - 0.035, bx + 0.035, 2.26, 2.60, 0.80, 0.845, { outline: 0.7 });
    addRod(g, M.frame, [bx, 2.29, 0.84], [bx, 2.575, 1.68], 0.024, { outline: 0.75 });
    addBox(g, M.frame, bx - 0.035, bx + 0.035, 2.555, 2.60, 1.62, 1.72, { noOutline: true });
  }
  // under-canopy LED strip housing + warm strip
  addBox(g, M.frame, -7.36, 2.36, 2.585, 2.60, 1.06, 1.28, { noOutline: true });
  addBox(g, glow('#fff0cc', 1.7), -7.30, 2.30, 2.575, 2.59, 1.13, 1.21, { noOutline: true });
  // recessed downlights with soft halos
  const matLamp = glow('#fff2d4', 2.3);
  for (const dx of [-6.45, -4.35, -2.25, -0.15, 1.95]) {
    addCyl(g, M.frame, 0.088, 0.018, dx, 2.594, 1.86, { lo: true, noOutline: true });
    addCyl(g, matLamp, 0.060, 0.024, dx, 2.588, 1.86, { lo: true, noOutline: true });
    const sp = makeGlowSprite('#ffdca8', 0.80, 0.38, { position: [dx, 2.50, 1.86] });
    g.add(sp);
  }
  // warm under-canopy point lights
  const l1 = new THREE.PointLight(0xffd2a0, 5.6, 6.5, 2.0);
  l1.position.set(-4.35, 2.34, 1.45);
  const l2 = new THREE.PointLight(0xffd2a0, 5.6, 6.5, 2.0);
  l2.position.set(0.85, 2.34, 1.45);
  g.add(l1, l2);
  // security camera dome under the canopy at the right corner
  addBox(g, M.frameSoft, 2.23, 2.35, 2.51, 2.60, 1.10, 1.20, { noOutline: true });
  addCyl(g, M.metalDark, 0.05, 0.085, 2.29, 2.49, 1.15, { outline: 0.6 });
  addCyl(g, M.black, 0.03, 0.02, 2.29, 2.445, 1.15, { lo: true, noOutline: true });

  // ==========================================================================
  // THRESHOLD / RAMP / DOORMAT
  // ==========================================================================
  // interior threshold slab between interior floor and the door track
  addBox(g, M.concreteDark, 0.58, 2.16, 0.26, 0.297, 0.575, 0.80, { noOutline: true, name: 'door-threshold' });
  addBox(g, M.metal, 0.60, 2.14, 0.295, 0.308, 0.79, 0.805, { noOutline: true });
  // low ramp from the sidewalk (0.17) up to the floor (0.30)
  const rampTheta = Math.atan2(0.13, 0.072); // ~61 deg, slope 0.1486 long
  addBoxC(g, M.metalDark, 1.54, 0.055, 0.152, 1.37, 0.222, 0.812, { rx: rampTheta, noOutline: true, name: 'door-ramp' });
  const matStep = basic('#ffffff', { map: T.stepWarn });
  const rampTop = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.128), matStep);
  const nrm = new THREE.Vector3(0, Math.cos(rampTheta), Math.sin(rampTheta));
  rampTop.position.set(1.37, 0.235 + nrm.y * 0.004, 0.836 + nrm.z * 0.004);
  rampTop.rotation.x = -Math.PI / 2 + rampTheta;
  rampTop.userData.noOutline = true;
  rampTop.renderOrder = 1;
  g.add(rampTop);
  // doormat rubber base + illustrated top
  addBox(g, M.tealDark, 0.665, 2.075, 0.16, 0.174, 0.876, 1.932, { outline: 0.8, name: 'doormat' });
  const matMat = toon('#ffffff', { map: T.doormat });
  addPlane(g, matMat, 1.38, 1.04, 1.37, 0.1775, 1.404, '+y', { renderOrder: 1 });
  // contact AO around the mat and along the storefront base
  const aoMat = blobShadow(1.95, 1.55, 0.42);
  aoMat.position.set(1.37, 0.163, 1.43);
  g.add(aoMat);
  const aoFront = blobShadow(12.2, 1.15, 0.4);
  aoFront.position.set(-2.3, 0.164, 0.80);
  g.add(aoFront);
  const aoRamp = blobShadow(2.4, 0.62, 0.36);
  aoRamp.position.set(1.37, 0.166, 0.86);
  g.add(aoRamp);
  // soft warm pools cast by the canopy downlights onto the wet sidewalk
  const spillMat = new THREE.MeshBasicMaterial({ map: getGlowTexture(), color: 0xffc98f, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  for (const [sx, sw, sd, sz, op] of [[-4.9, 5.4, 2.5, 1.42, 0.13], [-0.7, 4.0, 2.5, 1.42, 0.14], [1.45, 3.6, 2.5, 1.50, 0.15]]) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), spillMat.clone());
    sp.material.opacity = op;
    sp.rotation.x = -Math.PI / 2;
    sp.position.set(sx, 0.1705, sz);
    sp.renderOrder = 2;
    sp.userData.noOutline = true;
    g.add(sp);
  }

  return { doorL, doorR, ledMat, L_CLOSED, R_CLOSED, glassFixedA, glassFixedB };
}
