// Shared helpers + materials for the street-furniture module.
import * as THREE from 'three';
import { withOutline, blobShadow, toon, basic, glow } from '../../../core/materials.js';

export const Y = { walk: 0.16, road: 0.035, far: 0.16 };

// Deterministic PRNG (mulberry32).
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Shared toon / basic materials. Kept small on purpose: one material per colour family.
export const MAT = {
  concrete: toon('#8d94a6'),
  concreteDark: toon('#5d6476'),
  concreteLight: toon('#aab1bf'),
  iron: toon('#262b38'),
  ironTeal: toon('#1e3a42'),
  ironTealLight: toon('#2c5058'),
  metal: toon('#737c90'),
  metalLight: toon('#a2aabb'),
  metalDark: toon('#343b4b'),
  cream: toon('#ece4cf'),
  creamWhite: toon('#e4e6e9'),
  red: toon('#d4473f'),
  redDark: toon('#9e2f2d'),
  yellow: toon('#efc23c'),
  teal: toon('#237f7c'),
  tealDark: toon('#135258'),
  wood: toon('#6a5240'),
  woodDark: toon('#413329'),
  soil: toon('#2c2622'),
  rubber: toon('#1c1e26'),
  off: basic('#14161f'),
  signBack: toon('#4f5669'),
  pad: toon('#6c7383'),
};

export function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  if (o.outline) withOutline(m, o.outline);
  if (o.name) m.name = o.name;
  parent.add(m);
  return m;
}

export function addBox(parent, w, h, d, mat, x, y, z, o = {}) {
  return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
}

export function addCyl(parent, rt, rb, h, mat, x, y, z, o = {}) {
  const geo = new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 14, 1, o.open ?? false, o.t0 ?? 0, o.tl ?? Math.PI * 2);
  return addMesh(parent, geo, mat, x, y, z, { ...o, outline: o.outline });
}

export function addSphere(parent, r, mat, x, y, z, o = {}) {
  const geo = new THREE.SphereGeometry(r, o.seg ?? 18, o.seg2 ?? 12, o.phi0 ?? 0, o.phil ?? Math.PI * 2, o.th0 ?? 0, o.thl ?? Math.PI);
  return addMesh(parent, geo, mat, x, y, z, o);
}

export function addTube(parent, pts, radius, mat, o = {}) {
  const vs = pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2])));
  const curve = new THREE.CatmullRomCurve3(vs, !!o.closed, 'centripetal');
  const geo = new THREE.TubeGeometry(curve, o.seg ?? Math.max(12, vs.length * 2), radius, o.radial ?? 6, !!o.closed);
  return addMesh(parent, geo, mat, 0, 0, 0, { outline: o.outline, name: o.name });
}

// Parabolic sag curve between two world points. `lat` nudges the middle sideways, `sag` drops it.
export function sagPoints(a, b, sag, n = 22, lat = null, heightBias = 0) {
  const out = [];
  const A = a.isVector3 ? a : new THREE.Vector3(a[0], a[1], a[2]);
  const B = b.isVector3 ? b : new THREE.Vector3(b[0], b[1], b[2]);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const s = Math.sin(Math.PI * u);
    const p = new THREE.Vector3().lerpVectors(A, B, u);
    p.y -= sag * 4 * u * (1 - u);
    p.y += heightBias * s;
    if (lat) { p.x += lat[0] * s; p.z += lat[1] * s; }
    out.push(p);
  }
  return out;
}

// Shared soft contact blob material (so all ground blobs bake into one draw call).
let _blobMat = null;
function blobMat() {
  if (!_blobMat) _blobMat = blobShadow(1, 1, 0.48).material;
  return _blobMat;
}

// Soft contact blob at ground level. y default sits just above the 0.16 walkway.
export function addBlob(parent, x, z, w, d, opacity = 0.42, y = 0.174) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), blobMat());
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.renderOrder = 2;
  m.userData.noOutline = true;
  m.userData.bakeTransparent = true;
  parent.add(m);
  return m;
}

// Yaw so that local +Z maps onto direction (dx, dz).
export function yawTo(dx, dz) { return Math.atan2(dx, dz); }

// Basic textured sign material. cut=true enables alpha cut-out (transparent polygons).
export function signMat(tex, cut = false) {
  const m = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, fog: false });
  if (cut) { m.alphaTest = 0.45; m.transparent = false; }
  m.toneMapped = true;
  return m;
}

export function addSignPlane(parent, tex, w, h, cut = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat(tex, cut));
  m.userData.noOutline = true;
  parent.add(m);
  return m;
}

// Flat shape used as a metal backing for cut-out signs. shape: 'tri' | 'circle' | 'diamond'
export function signBackShape(kind, size) {
  let shape;
  if (kind === 'tri') {
    shape = new THREE.Shape();
    shape.moveTo(-size * 0.49, size * 0.43);
    shape.lineTo(size * 0.49, size * 0.43);
    shape.lineTo(0, -size * 0.48);
    shape.closePath();
  } else if (kind === 'diamond') {
    shape = new THREE.Shape();
    shape.moveTo(0, size * 0.49);
    shape.lineTo(size * 0.49, 0);
    shape.lineTo(0, -size * 0.49);
    shape.lineTo(-size * 0.49, 0);
    shape.closePath();
  } else {
    shape = new THREE.Shape();
    shape.absarc(0, 0, size * 0.483, 0, Math.PI * 2, false);
  }
  return new THREE.ShapeGeometry(shape, 24);
}

// Round road sign: textured front + metal backing. Returns a group facing local +Z.
export function makeRoadSign(tex, w, h, kind, backMat = MAT.signBack) {
  const g = new THREE.Group();
  const front = addSignPlane(g, tex, w, h, true);
  front.position.z = 0.006;
  if (kind) {
    const back = addMesh(g, signBackShape(kind, Math.min(w, h) * 1.01), backMat, 0, 0, -0.006);
    back.material = backMat;
    back.userData.noOutline = true;
  }
  return g;
}

// Small rectangular plate sign: textured front + thin metal backing box.
export function makePlateSign(tex, w, h, o = {}) {
  const g = new THREE.Group();
  let front;
  if (o.mat) {
    front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.mat);
    front.userData.noOutline = true;
    g.add(front);
  } else {
    front = addSignPlane(g, tex, w, h, false);
  }
  if (o.back === false) return g;
  front.position.z = 0.013;
  addBox(g, w + 0.016, h + 0.016, 0.014, o.backMat ?? MAT.signBack, 0, 0, 0);
  return g;
}

// Instanced soft contact blobs (one draw call for many small grounding shadows).
export function addBlobInstances(parent, list, o = {}) {
  const proto = blobShadow(1, 1, o.opacity ?? 0.36, { color: o.color });
  const mat = proto.material;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, list.length);
  const d = new THREE.Object3D();
  list.forEach((b, i) => {
    d.position.set(b.x, o.y ?? 0.173, b.z);
    d.rotation.set(-Math.PI / 2, 0, 0);
    d.scale.set(b.w, b.d ?? b.w, 1);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  im.frustumCulled = false;
  im.renderOrder = 2;
  im.userData.noOutline = true;
  parent.add(im);
  return im;
}

// Narrow metal clamp band around a tapered pole.
export function addPoleBand(parent, x, z, y, radius, mat, h = 0.055) {
  return addCyl(parent, radius + 0.008, radius + 0.008, h, mat, x, y, z, { seg: 16, open: true });
}

// Merge-free leaf card instancing: list of {x,y,z, rx,ry,rz, s, color}. Returns InstancedMesh.
export function addLeafInstances(parent, tex, list, o = {}) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, alphaTest: 0.42, side: THREE.DoubleSide, fog: false });
  mat.toneMapped = true;
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  list.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
    dummy.scale.set(it.s ?? 0.14, it.s ?? 0.14, 1);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    col.set(it.color ?? '#3f7a58');
    im.setColorAt(i, col);
  });
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.userData.noOutline = true;
  im.frustumCulled = false;
  parent.add(im);
  return im;
}

export { THREE };