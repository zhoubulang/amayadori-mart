// Shared helpers, materials & constants for the 雨宿りマート store module.
import * as THREE from 'three';
import { toon, withOutline } from '../../core/materials.js';

// Shared unit geometries (scaled per mesh; keeps geometry count low).
export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
export const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 16, 1);
export const UNIT_CYL_LO = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
export const UNIT_DISC = new THREE.CircleGeometry(1, 28);
export const UNIT_SPHERE = new THREE.SphereGeometry(1, 16, 10);

// Shared cel-shaded materials. Albedo is picked for cool night lighting
// (cream reads as warm ivory, teal as deep saturated brand colour).
export const M = {
  // NOTE: exterior albedo is warm sand/cream so it reads ivory (not blue-white)
  // under the cool moon+hemi light rig; teal/coral stay saturated for the brand.
  wall: toon('#e3cda4'),
  wallShade: toon('#c6b289'),
  cream: toon('#f7e6c2'),
  creamDeep: toon('#dcc596'),
  teal: toon('#1b7a7a'),
  tealDeep: toon('#0f5259'),
  tealDark: toon('#0a3a43'),
  tealBright: toon('#2aa7a0'),
  coral: toon('#ff8a63'),
  coralDeep: toon('#e4603f'),
  frame: toon('#1c2a36'),
  frameSoft: toon('#2b3e4c'),
  metal: toon('#939aa8'),
  metalDark: toon('#454e63'),
  metalLight: toon('#c4c4bd'),
  concrete: toon('#8a867a'),
  concreteDark: toon('#524f49'),
  roof: toon('#16424d'),
  acBody: toon('#cbc7ba'),
  acDark: toon('#39414f'),
  doorSteel: toon('#5f6c70'),
  doorSteelDark: toon('#3c4c59'),
  amber: toon('#ffc46b'),
  yellow: toon('#ffd76a'),
  red: toon('#e85a55'),
  green: toon('#3d9c6e'),
  black: toon('#151a24'),
  wood: toon('#7c5c44'),
};

/** Axis-aligned box from world bounds. opts: { outline: factor, noOutline, renderOrder, name } */
export function addBox(parent, mat, x0, x1, y0, y1, z0, z1, opts = {}) {
  const m = new THREE.Mesh(UNIT_BOX, mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.scale.set(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  if (opts.name) m.name = opts.name;
  if (opts.outline) { m.userData.outlineFactor = opts.outline; withOutline(m, opts.outline); }
  if (opts.noOutline) m.userData.noOutline = true;
  if (opts.renderOrder !== undefined) m.renderOrder = opts.renderOrder;
  parent.add(m);
  return m;
}

/** Box from center + size, optional euler rotation (rx, ry, rz). */
export function addBoxC(parent, mat, w, h, d, x, y, z, opts = {}) {
  const m = new THREE.Mesh(UNIT_BOX, mat);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.name) m.name = opts.name;
  if (opts.outline) { m.userData.outlineFactor = opts.outline; withOutline(m, opts.outline); }
  if (opts.noOutline) m.userData.noOutline = true;
  parent.add(m);
  return m;
}

/** Cylinder centred at (x,y,z). opts.axis: 'y' (default) | 'x' | 'z'; opts.lo uses 8-sided geometry. */
export function addCyl(parent, mat, r, h, x, y, z, opts = {}) {
  const m = new THREE.Mesh(opts.lo ? UNIT_CYL_LO : UNIT_CYL, mat);
  m.position.set(x, y, z);
  m.scale.set(r, h, r);
  const axis = opts.axis || 'y';
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  else if (axis === 'z') m.rotation.x = Math.PI / 2;
  if (opts.outline) { m.userData.outlineFactor = opts.outline; withOutline(m, opts.outline); }
  if (opts.noOutline) m.userData.noOutline = true;
  parent.add(m);
  return m;
}

/** Flat plane decal / sign face. dir: '+z' (default) | '-z' | '+x' | '-x' | '+y'. */
export function addPlane(parent, mat, w, h, x, y, z, dir = '+z', opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  if (dir === '+x') m.rotation.y = Math.PI / 2;
  else if (dir === '-x') m.rotation.y = -Math.PI / 2;
  else if (dir === '-z') m.rotation.y = Math.PI;
  else if (dir === '+y') m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  if (opts.renderOrder !== undefined) m.renderOrder = opts.renderOrder;
  if (opts.name) m.name = opts.name;
  m.userData.noOutline = true;
  parent.add(m);
  return m;
}

/** Plane whose UVs cover a sub-rectangle [u0,u1] of a texture (for split sign faces). */
export function addUvSlicePlane(parent, mat, w, h, u0, u1, x, y, z, dir = '+z') {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * (u1 - u0));
  uv.needsUpdate = true;
  const m = new THREE.Mesh(g, mat);
  if (dir === '+x') m.rotation.y = Math.PI / 2;
  else if (dir === '-x') m.rotation.y = -Math.PI / 2;
  else if (dir === '-z') m.rotation.y = Math.PI;
  m.position.set(x, y, z);
  m.userData.noOutline = true;
  parent.add(m);
  return m;
}

/** Vertical pipe with optional wall clamps. */
export function addPipe(parent, mat, x, z, y0, y1, r = 0.05, opts = {}) {
  const pipe = addCyl(parent, mat, r, y1 - y0, x, (y0 + y1) / 2, z, { outline: opts.outline ?? 0.8 });
  if (opts.clamps) {
    for (const cy of opts.clamps) {
      const dx = opts.clampDx ?? 0;
      const dz = opts.clampDz ?? 0;
      addBoxC(parent, M.frameSoft, Math.abs(dx) + r * 2.5 + 0.03, 0.045, Math.abs(dz) + r * 2.5 + 0.03, x + dx * 0.5, cy, z + dz * 0.5, { noOutline: true });
    }
  }
  return pipe;
}

/** Cylinder rod between two world points (brackets, braces, handles, tie rods). */
export function addRod(parent, mat, a, b, r = 0.02, opts = {}) {
  const va = new THREE.Vector3(a[0], a[1], a[2]);
  const vb = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(opts.lo ? UNIT_CYL_LO : UNIT_CYL, mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.scale.set(r, len, r);
  if (opts.outline) { m.userData.outlineFactor = opts.outline; withOutline(m, opts.outline); }
  if (opts.noOutline) m.userData.noOutline = true;
  parent.add(m);
  return m;
}

