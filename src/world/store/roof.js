// Flat roof deck + rooftop equipment: AC condensers, vents, hatch, cable tray,
// conduits and grounding AO. Everything stays inside the parapet and under 5.2 m.
import * as THREE from 'three';
import { basic, blobShadow } from '../../core/materials.js';
import { addBox, addCyl, addPlane, M } from './common.js';

export const ROOF_Y = 3.55;
const RX0 = -7.38, RX1 = 2.38, RZ0 = -6.38, RZ1 = 0.58;

function acUnit(parent, cx, cz, matTop, matSide) {
  const y = ROOF_Y;
  const w = 1.15, d = 0.78;
  // base pan + rails
  addBox(parent, M.acDark, cx - 0.56, cx + 0.56, y + 0.02, y + 0.07, cz - 0.36, cz + 0.36, { noOutline: true });
  addBox(parent, M.acDark, cx - 0.52, cx + 0.52, y + 0.005, y + 0.09, cz - 0.33, cz - 0.25, { outline: 0.85 });
  addBox(parent, M.acDark, cx - 0.52, cx + 0.52, y + 0.005, y + 0.09, cz + 0.25, cz + 0.33, { outline: 0.85 });
  // body
  addBox(parent, M.acBody, cx - w / 2, cx + w / 2, y + 0.09, y + 0.82, cz - d / 2, cz + d / 2, { outline: 1.05 });
  // top cap rim
  addBox(parent, M.metalLight, cx - w / 2 - 0.025, cx + w / 2 + 0.025, y + 0.82, y + 0.87, cz - d / 2 - 0.025, cz + d / 2 + 0.025, { outline: 1.0 });
  // top fan / grille face
  addPlane(parent, matTop, w + 0.02, d + 0.02, cx, y + 0.876, cz, '+y');
  // louvered front & back faces
  addPlane(parent, matSide, w - 0.08, 0.60, cx, y + 0.44, cz + d / 2 + 0.004, '+z');
  addPlane(parent, matSide, w - 0.08, 0.60, cx, y + 0.44, cz - d / 2 - 0.004, '-z');
  // grounding AO
  const ao = blobShadow(1.9, 1.35, 0.5);
  ao.position.set(cx + 0.06, y + 0.012, cz + 0.06);
  parent.add(ao);
}

function ventPipe(parent, x, z, r, h, opts = {}) {
  const y = ROOF_Y;
  addCyl(parent, M.metal, r, h, x, y + h / 2, z, { outline: 0.85 });
  addCyl(parent, M.metalDark, r * 1.55, 0.07, x, y + 0.04, z, { noOutline: true });
  // mushroom cap
  addCyl(parent, opts.capMat || M.metal, r * 2.0, 0.07, x, y + h + 0.08, z, { outline: 0.85 });
  addCyl(parent, opts.capMat || M.metalDark, r * 1.25, 0.10, x, y + h + 0.01, z, { noOutline: true });
  if (opts.collar) addCyl(parent, M.teal, r * 1.7, 0.05, x, y + h * 0.55, z, { noOutline: true });
  const ao = blobShadow(r * 9, r * 9, 0.42);
  ao.position.set(x, y + 0.012, z);
  parent.add(ao);
}

export function buildRoof(group, T) {
  const g = group;
  const y = ROOF_Y;
  const matRoof = basic('#ffffff', { map: T.roof });
  const matAcTop = basic('#ffffff', { map: T.acTop });
  const matAcSide = basic('#ffffff', { map: T.acSide });
  const matTray = basic('#ffffff', { map: T.cableTray });

  // roof membrane deck
  addPlane(g, matRoof, RX1 - RX0, RZ1 - RZ0, (RX0 + RX1) / 2, y + 0.004, (RZ0 + RZ1) / 2, '+y');

  // ---- AC condensers ----
  acUnit(g, -5.35, -4.85, matAcTop, matAcSide);
  acUnit(g, 0.25, -4.95, matAcTop, matAcSide);

  // ---- roof hatch ----
  const hx = -3.50, hz = -2.35;
  addBox(g, M.concreteDark, hx - 0.47, hx + 0.47, y, y + 0.09, hz - 0.47, hz + 0.47, { outline: 0.95 });
  addBox(g, M.metal, hx - 0.43, hx + 0.43, y + 0.09, y + 0.19, hz - 0.43, hz + 0.43, { outline: 1.0 });
  addBox(g, M.metalLight, hx - 0.35, hx + 0.35, y + 0.19, y + 0.205, hz - 0.35, hz + 0.35, { noOutline: true });
  addBox(g, M.metalDark, hx - 0.15, hx + 0.15, y + 0.19, y + 0.235, hz - 0.40, hz - 0.35, { noOutline: true });
  for (const x of [-0.30, 0.30]) addBox(g, M.metalDark, hx + x - 0.05, hx + x + 0.05, y + 0.13, y + 0.20, hz + 0.41, hz + 0.46, { noOutline: true });
  // little caution strip on the hatch
  addBox(g, M.yellow, hx - 0.20, hx + 0.20, y + 0.205, y + 0.21, hz + 0.22, hz + 0.30, { noOutline: true });
  const hatchAo = blobShadow(1.5, 1.5, 0.46);
  hatchAo.position.set(hx + 0.05, y + 0.012, hz + 0.06);
  g.add(hatchAo);

  // ---- vents: exhaust stack + slim vents + gooseneck ----
  // fat exhaust cowl near the left/back
  addCyl(g, M.metal, 0.085, 0.82, -6.72, y + 0.41, -2.32, { outline: 0.9 });
  addCyl(g, M.metalDark, 0.14, 0.08, -6.72, y + 0.045, -2.32, { noOutline: true });
  addCyl(g, M.metal, 0.19, 0.10, -6.72, y + 0.90, -2.32, { outline: 0.85 });
  addCyl(g, M.metalDark, 0.13, 0.13, -6.72, y + 0.80, -2.32, { noOutline: true });
  addCyl(g, M.teal, 0.105, 0.055, -6.72, y + 0.55, -2.32, { noOutline: true });
  const eco = blobShadow(0.75, 0.75, 0.42); eco.position.set(-6.66, y + 0.012, -2.26); g.add(eco);

  ventPipe(g, -2.72, -5.52, 0.056, 0.62, { collar: true });
  ventPipe(g, -2.42, -5.30, 0.044, 0.42, {});
  ventPipe(g, -6.95, -4.35, 0.05, 0.46, { capMat: M.tealDeep });
  // front-half vents so the roof reads from high/front orbit too
  ventPipe(g, -6.30, -0.82, 0.046, 0.38, { collar: true });
  ventPipe(g, 1.62, -1.58, 0.05, 0.46, { capMat: M.tealDeep });

  // gooseneck vent at back-right
  const gx = 1.95, gz = -5.55;
  addCyl(g, M.metal, 0.05, 0.44, gx, y + 0.22, gz, { outline: 0.85 });
  addCyl(g, M.metalDark, 0.08, 0.07, gx, y + 0.04, gz, { noOutline: true });
  addCyl(g, M.metal, 0.05, 0.26, gx, y + 0.44, gz + 0.11, { axis: 'z', outline: 0.85 });
  addCyl(g, M.metalDark, 0.062, 0.13, gx, y + 0.385, gz + 0.22, { noOutline: true });
  addCyl(g, M.metal, 0.085, 0.045, gx, y + 0.455, gz + 0.22, { noOutline: true });
  const gao = blobShadow(0.7, 0.9, 0.4); gao.position.set(gx + 0.06, y + 0.012, gz + 0.1); g.add(gao);

  // ---- cable tray along the back wall (with cables baked in the texture) ----
  addBox(g, M.metalDark, -4.60, -1.40, y, y + 0.055, -6.02, -5.76, { outline: 0.8 });
  addPlane(g, matTray, 3.18, 0.24, -3.0, y + 0.058, -5.89, '+y');
  // tray standoffs
  for (const x of [-4.35, -3.0, -1.65]) {
    addBox(g, M.metalDark, x - 0.035, x + 0.035, y, y + 0.085, -6.06, -5.72, { noOutline: true });
  }
  // junction box where the cable tray meets the wall
  addBox(g, M.metalDark, -1.58, -1.30, y, y + 0.24, -6.14, -5.86, { outline: 0.85 });
  addBox(g, M.teal, -1.56, -1.32, y + 0.10, y + 0.18, -5.855, -5.845, { noOutline: true });

  // ---- conduits linking AC units to the tray ----
  addCyl(g, M.metalDark, 0.024, 0.56, -5.06, y + 0.075, -4.45, { axis: 'z', outline: 0.6 });
  addCyl(g, M.metalDark, 0.024, 0.50, -4.56, y + 0.075, -4.18, { axis: 'x', outline: 0.6 });
  addCyl(g, M.metalDark, 0.024, 0.54, -4.34, y + 0.075, -5.55, { axis: 'z', outline: 0.6 });
  addBox(g, M.metalDark, -4.47, -4.21, y, y + 0.15, -5.74, -5.50, { noOutline: true });
  addCyl(g, M.metalDark, 0.024, 0.46, 0.56, y + 0.075, -4.56, { axis: 'z', outline: 0.6 });
  addCyl(g, M.metalDark, 0.024, 0.56, 0.84, y + 0.075, -4.98, { axis: 'x', outline: 0.6 });
  addCyl(g, M.metalDark, 0.024, 0.44, 1.14, y + 0.075, -5.20, { axis: 'z', outline: 0.6 });
  // slim service pipe from the back parapet to the wall conduit
  addCyl(g, M.metalDark, 0.02, 0.64, -4.77, y + 0.07, -6.08, { axis: 'z', outline: 0.6 });
  addBox(g, M.metalDark, -4.88, -4.66, y, y + 0.16, -6.30, -6.06, { noOutline: true });
  // conduit run from the hatch to the back cable tray
  addBox(g, M.metalDark, -3.62, -3.38, y, y + 0.17, -2.62, -2.38, { outline: 0.75 });
  addCyl(g, M.metalDark, 0.023, 2.86, -3.50, y + 0.10, -4.08, { axis: 'z', outline: 0.6 });
  addBox(g, M.metalDark, -3.58, -3.42, y, y + 0.055, -5.55, -5.35, { noOutline: true });
  addBox(g, M.teal, -3.60, -3.40, y + 0.07, y + 0.115, -2.605, -2.59, { noOutline: true });

  // small roof drain ring accent (texture carries the grate; add a wet collar)
  const drainRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 20), basic('#1b2230'));
  drainRing.rotation.x = -Math.PI / 2;
  drainRing.position.set(-6.72, y + 0.012, -5.75);
  drainRing.userData.noOutline = true;
  g.add(drainRing);

  return g;
}
