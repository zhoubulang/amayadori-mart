// Emissive fascia lightbox + projecting vertical blade sign, with subtle flicker
// hooks (materials returned to store.js update).
import * as THREE from 'three';
import { glow, basic, makeGlowSprite } from '../../core/materials.js';
import { BRAND, makeFasciaTexture, makeBladeTexture } from '../../graphics/brand.js';
import { STORE } from '../../core/layout.js';
import { addBox, addBoxC, addCyl, addRod, M } from './common.js';

// Plane with a custom UV sub-rect (keeps sign-face aspect tidy).
function uvFace(parent, mat, w, h, u0, u1, v0, v1, x, y, z, dir) {
  const geom = new THREE.PlaneGeometry(w, h);
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
  }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geom, mat);
  if (dir === '+x') m.rotation.y = Math.PI / 2;
  else if (dir === '-x') m.rotation.y = -Math.PI / 2;
  m.position.set(x, y, z);
  m.userData.noOutline = true;
  m.renderOrder = 2;
  parent.add(m);
  return m;
}

// Emission tuned relative to the post bloom threshold (0.82): the cream lightbox
// sits just below it so the wordmark stays crisp while the 24H panel can dip/flicker.
export const SIGN_BASE = {
  fascia: 0.94,
  blade: 0.92,
};

export function buildSigns(group, T) {
  const g = group;

  // ==========================================================================
  // FASCIA LIGHTBOX  (y 2.72..3.62, x -7.85..2.85, face z 0.985)
  // ==========================================================================
  const fasciaTex = makeFasciaTexture();
  fasciaTex.anisotropy = 8;
  fasciaTex.needsUpdate = true;

  // housing shell sitting on the canopy
  addBox(g, M.tealDeep, -7.92, 2.92, 2.70, 3.68, 0.80, 0.965, { outline: 1.35, name: 'fascia-housing' });
  // protruding frame
  addBox(g, M.tealDeep, -7.95, 2.95, 3.615, 3.70, 0.94, 1.025, { outline: 1.25 });
  addBox(g, M.tealDeep, -7.95, 2.95, 2.70, 2.735, 0.94, 1.025, { outline: 1.2 });
  addBox(g, M.tealDeep, -7.95, -7.845, 2.70, 3.70, 0.94, 1.025, { outline: 1.2 });
  addBox(g, M.tealDeep, 2.845, 2.95, 2.70, 3.70, 0.94, 1.025, { outline: 1.2 });
  // cream + coral trim on the frame
  addBox(g, M.cream, -7.93, 2.93, 3.668, 3.692, 1.025, 1.033, { noOutline: true });
  addBox(g, M.coral, -7.93, 2.93, 2.706, 2.728, 1.025, 1.033, { noOutline: true });
  addBox(g, M.cream, -7.937, -7.90, 2.74, 3.61, 1.025, 1.033, { noOutline: true });
  addBox(g, M.cream, 2.90, 2.937, 2.74, 3.61, 1.025, 1.033, { noOutline: true });
  // little top drip cap
  addBox(g, M.tealDark, -7.97, 2.97, 3.695, 3.725, 0.92, 1.05, { noOutline: true });

  // split emissive face: left segment (static) + right segment (24H panel, flickers)
  const matSignL = glow('#fff0d8', SIGN_BASE.fascia, { map: fasciaTex });
  const matSignR = glow('#fff0d8', SIGN_BASE.fascia, { map: fasciaTex });
  matSignL.fog = false;
  matSignR.fog = false;
  const FACE_X0 = -7.85, FACE_X1 = 2.85, FACE_Y0 = 2.72, FACE_Y1 = 3.62, FACE_Z = 0.982;
  const SPLIT_U = 2214 / 2856;
  const splitX = FACE_X0 + (FACE_X1 - FACE_X0) * SPLIT_U;
  uvFace(g, matSignL, splitX - FACE_X0, FACE_Y1 - FACE_Y0, 0, SPLIT_U, 0, 1, (FACE_X0 + splitX) / 2, (FACE_Y0 + FACE_Y1) / 2, FACE_Z, '+z');
  uvFace(g, matSignR, FACE_X1 - splitX, FACE_Y1 - FACE_Y0, SPLIT_U, 1, 0, 1, (splitX + FACE_X1) / 2, (FACE_Y0 + FACE_Y1) / 2, FACE_Z, '+z');

  // soft warm halo spilling off the sign onto the canopy (very subtle; kept low
  // so it never washes the lettering)
  const signHalo = makeGlowSprite('#ffe6bc', 8.2, 0.045, { position: [-2.5, 3.18, 1.30], aspect: 0.3 });
  g.add(signHalo);

  // ==========================================================================
  // PROJECTING BLADE SIGN  (x ~3.02, z 0.86..1.38, y 2.85..5.25)
  // ==========================================================================
  const bladeTex = makeBladeTexture();
  bladeTex.anisotropy = 8;
  bladeTex.needsUpdate = true;
  const matBlade = glow('#fff2de', SIGN_BASE.blade, { map: bladeTex });
  matBlade.fog = false;

  // corner mast hugging the front-right post
  addBox(g, M.frame, 2.60, 2.68, 2.70, 5.34, 0.82, 0.94, { outline: 1.15, name: 'blade-mast' });
  addBox(g, M.tealDeep, 2.57, 2.71, 2.70, 2.82, 0.78, 0.98, { outline: 0.95 });
  addBox(g, M.tealDeep, 2.58, 2.70, 5.31, 5.37, 0.80, 0.96, { outline: 0.9 });
  addBox(g, M.coral, 2.59, 2.69, 3.46, 3.54, 0.815, 0.945, { noOutline: true });
  // housing box
  addBox(g, M.tealDeep, 2.985, 3.055, 2.82, 5.28, 0.84, 1.40, { outline: 1.2, name: 'blade-housing' });
  // frame bars around the faces
  addBox(g, M.frame, 2.97, 3.07, 2.76, 2.84, 0.80, 1.44, { outline: 1.05 });
  addBox(g, M.frame, 2.97, 3.07, 5.26, 5.34, 0.80, 1.44, { outline: 1.05 });
  addBox(g, M.frame, 2.97, 3.07, 2.76, 5.34, 0.80, 0.86, { outline: 1.05 });
  addBox(g, M.frame, 2.97, 3.07, 2.76, 5.34, 1.38, 1.44, { outline: 1.05 });
  // coral finial cap + cream pinstripe
  addBox(g, M.coral, 2.95, 3.09, 5.34, 5.37, 0.78, 1.46, { outline: 0.9 });
  addBox(g, M.cream, 2.955, 3.085, 5.37, 5.40, 0.80, 1.44, { noOutline: true });
  addBox(g, M.coral, 2.952, 3.088, 2.735, 2.76, 0.82, 1.42, { noOutline: true });
  // emissive faces (double-sided signage, each readable from its own side)
  const BF = { u0: 0.03, u1: 0.97, v0: 0.004, v1: 0.996 };
  uvFace(g, matBlade, 0.54, 2.42, BF.u0, BF.u1, BF.v0, BF.v1, 3.059, 4.05, 1.12, '+x');
  uvFace(g, matBlade, 0.54, 2.42, BF.u0, BF.u1, BF.v0, BF.v1, 2.981, 4.05, 1.12, '-x');
  // support arms + braces to the mast
  for (const ay of [3.12, 4.92]) {
    addBox(g, M.frame, 2.66, 2.995, ay - 0.04, ay + 0.04, 0.895, 0.985, { outline: 0.85 });
    addBox(g, M.metalDark, 2.67, 2.70, ay - 0.08, ay + 0.08, 0.87, 1.01, { noOutline: true });
  }
  addRod(g, M.frame, [2.69, 3.50, 0.93], [2.955, 3.14, 0.93], 0.019, { outline: 0.7 });
  addRod(g, M.frame, [2.69, 4.54, 0.93], [2.955, 4.90, 0.93], 0.019, { outline: 0.7 });
  // a short diagonal tie from the corner post to the mast foot
  addRod(g, M.frame, [2.57, 2.86, 0.86], [2.64, 3.12, 0.88], 0.016, { outline: 0.6 });

  // soft halo around the blade sign (sits on the +X side, where the hero camera reads it)
  const bladeGlow = makeGlowSprite('#ffe4c0', 2.3, 0.085, { position: [3.16, 4.05, 1.12], aspect: 1.9 });
  const bladeGlow2 = makeGlowSprite('#8ff0e2', 1.7, 0.06, { position: [3.12, 4.05, 1.12], aspect: 1.8 });
  g.add(bladeGlow, bladeGlow2);

  return { matSignL, matSignR, matBlade, bladeGlow, bladeGlow2, signHalo, signBaseColor: matSignR.color.clone(), bladeBaseColor: matBlade.color.clone() };
}
