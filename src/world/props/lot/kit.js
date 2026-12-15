import * as THREE from 'three';
import { toon, makeGlowSprite, blobShadow, getGlowTexture } from '../../../core/materials.js';
import { PAL } from '../../../core/palette.js';

// ---------------------------------------------------------------------------
// Ink outline shell, identical to core's shader, but merged per outline factor
// into ONE back-face mesh per factor per kit (huge draw-call saving vs one
// shell per material batch).
// ---------------------------------------------------------------------------
const OUTLINE_BASE = 0.00112;
const outlineMats = new Map();
function outlineMaterial(factor) {
  let m = outlineMats.get(factor);
  if (m) return m;
  m = new THREE.ShaderMaterial({
    uniforms: { uThickness: { value: OUTLINE_BASE * factor }, uColor: { value: new THREE.Color(0x151426) } },
    vertexShader: [
      'uniform float uThickness;',
      'void main() {',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  vec3 n = normalize(normalMatrix * normal);',
      '  float dist = max(-mv.z, 0.25);',
      '  mv.xyz += n * (uThickness * dist);',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    fragmentShader: ['uniform vec3 uColor;', 'void main() {', '  gl_FragColor = vec4(uColor, 1.0);', '}'].join('\n'),
    side: THREE.BackSide,
    depthWrite: true,
    depthTest: true,
  });
  outlineMats.set(factor, m);
  return m;
}
function quantOutline(f) {
  // snap to 0.25 steps so different tweaks merge into the same shell
  return Math.max(0.25, Math.round(f * 4) / 4);
}

// ---------------------------------------------------------------------------
// Tiny private geometry batcher. Merges transformed primitives per material so
// the lot props stay at a low draw-call count. No addons required.
// ---------------------------------------------------------------------------
function nonIndexed(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function mergeEntries(entries) {
  const parts = [];
  let total = 0;
  for (const { geo, matrix } of entries) {
    const g = nonIndexed(geo);
    g.applyMatrix4(matrix);
    total += g.attributes.position.count;
    parts.push(g);
  }
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.computeBoundingSphere();
  return out;
}

export class Kit {
  constructor(opts = {}) {
    this.group = new THREE.Group();
    this.defaultOutline = opts.outline ?? 0.8;
    this.buckets = new Map();
    this.outlineBuckets = new Map();
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3();
  }

  add(mat, geo, x = 0, y = 0, z = 0, opts = {}) {
    const outline = opts.outline === undefined ? this.defaultOutline : opts.outline;
    // one merged mesh per material per kit; outline shells are tracked separately
    const key = mat.uuid;
    let b = this.buckets.get(key);
    if (!b) { b = { mat, outline, entries: [] }; this.buckets.set(key, b); }
    this._e.set(opts.rx ?? 0, opts.ry ?? 0, opts.rz ?? 0, opts.order ?? 'XYZ');
    this._q.setFromEuler(this._e);
    this._p.set(x, y, z);
    this._s.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
    this._m.compose(this._p, this._q, this._s);
    const entry = { geo, matrix: this._m.clone() };
    b.entries.push(entry);
    if (outline > 0 && !mat.transparent) {
      const of = quantOutline(outline);
      let ob = this.outlineBuckets.get(of);
      if (!ob) { ob = { entries: [] }; this.outlineBuckets.set(of, ob); }
      ob.entries.push(entry);
    }
    return this;
  }

  box(mat, w, h, d, x, y, z, opts) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y, z, opts); }

  cyl(mat, rTop, rBot, h, x, y, z, opts = {}) {
    return this.add(mat, new THREE.CylinderGeometry(rTop, rBot, h, opts.seg ?? 14, opts.segH ?? 1, opts.open ?? false), x, y, z, opts);
  }

  sph(mat, r, x, y, z, opts = {}) {
    return this.add(mat, new THREE.SphereGeometry(r, opts.ws ?? 14, opts.hs ?? 10), x, y, z, opts);
  }

  torus(mat, r, tube, x, y, z, opts = {}) {
    return this.add(mat, new THREE.TorusGeometry(r, tube, opts.rs ?? 8, opts.ts ?? 22, opts.arc ?? Math.PI * 2), x, y, z, opts);
  }

  tube(mat, pts, radius, x = 0, y = 0, z = 0, opts = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2] ?? 0)), false, opts.curveType ?? 'centripetal');
    const geo = new THREE.TubeGeometry(curve, opts.tubular ?? 24, radius, opts.radial ?? 6, opts.closed ?? false);
    return this.add(mat, geo, x, y, z, opts);
  }

  /** Extrude a 2D shape (XY plane) along Z, centered on X/Y as specified. */
  extrude(mat, shape, depth, x, y, z, opts = {}) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: opts.bevel ?? false, bevelSize: opts.bevelSize ?? 0, bevelThickness: opts.bevelThickness ?? 0, bevelSegments: opts.bevelSegments ?? 1, steps: 1, curveSegments: opts.curveSegments ?? 12 });
    return this.add(mat, geo, x, y, z, opts);
  }

  finalize() {
    for (const b of this.buckets.values()) {
      if (!b.entries.length) continue;
      const geo = mergeEntries(b.entries);
      const mesh = new THREE.Mesh(geo, b.mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = 'lot-batch';
      this.group.add(mesh);
    }
    for (const [factor, ob] of this.outlineBuckets) {
      const geo = mergeEntries(ob.entries);
      const shell = new THREE.Mesh(geo, outlineMaterial(factor));
      shell.name = 'lot-outline';
      shell.userData.isOutline = true;
      shell.castShadow = false;
      shell.receiveShadow = false;
      this.group.add(shell);
    }
    this.buckets.clear();
    this.outlineBuckets.clear();
    return this.group;
  }
}

// ---------------------------------------------------------------------------
// Shared material registry — one set for the whole lot module.
// ---------------------------------------------------------------------------
let _MATS = null;
export function MATS() {
  if (_MATS) return _MATS;
  const M = {
    ink: toon('#232136'),
    inkSoft: toon('#302e45'),
    inkDeep: toon('#15141f'),
    cream: toon('#efe2c4'),
    creamBright: toon('#fbf1da'),
    creamDeep: toon('#d3c09c'),
    teal: toon('#2f9d96'),
    tealDeep: toon('#1a6f70'),
    tealDark: toon('#0f4c52'),
    tealLight: toon('#7fcfc4'),
    coral: toon('#ff8a63'),
    coralDeep: toon('#d95b44'),
    coralDark: toon('#a83d33'),
    red: toon('#d94f45'),
    amber: toon('#ffc46b'),
    amberDeep: toon('#e79a45'),
    yellow: toon('#f2c95a'),
    mint: toon('#b6ddcb'),
    mintDeep: toon('#7fb8a6'),
    metal: toon('#b9c2d0'),
    metalMid: toon('#8b95a9'),
    metalDark: toon('#3c4356'),
    chrome: toon('#c9d1dd'),
    tire: toon('#1d1f2b'),
    rubber: toon('#2a2c3b'),
    wood: toon('#8a6548'),
    woodDark: toon('#543c2f'),
    woodLight: toon('#b28a60'),
    woodPale: toon('#cdb086'),
    leaf: toon('#4f8f6b'),
    leafDeep: toon('#2f6355'),
    leafLime: toon('#7fb36a'),
    hydra: toon('#7b93e0'),
    hydraPurple: toon('#9a83dd'),
    hydraPink: toon('#e69bc2'),
    catCream: toon('#f4e3c6'),
    catOrange: toon('#e89a58'),
    catInk: toon('#3b3140'),
    catPink: toon('#f2a6a8'),
    carCream: toon('#f0e3bd'),
    carTeal: toon('#2f9290'),
    carTealDeep: toon('#1d6a6c'),
    carGlass: toon('#1b2740'),
    carRed: toon('#ff5b4c'),
    carAmber: toon('#ffb04a'),
    cork: toon('#b07a4e'),
    cantaloupe: toon('#e8b06a'),
    navy: toon('#2a3d6e'),
    brown: toon('#6b4a3a'),
    brownLight: toon('#9a6f4e'),
    white: toon('#f4efe2'),
    gray: toon('#7d879b'),
    darkGray: toon('#454c60'),
  };
  _MATS = M;
  return M;
}

// ---------------------------------------------------------------------------
// Texture-plane + glow / pool helpers
// ---------------------------------------------------------------------------
/** Unlit textured plane. opts: { x,y,z, rx,ry,rz, color, emissive, transparent, opacity, alphaTest, side, blending, renderOrder, depthWrite } */
export function texPlane(tex, w, h, opts = {}) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(opts.color ?? '#ffffff').multiplyScalar(opts.emissive ?? 1),
    fog: opts.fog ?? false,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    depthWrite: opts.depthWrite ?? true,
    side: opts.side === 'double' ? THREE.DoubleSide : opts.side === 'back' ? THREE.BackSide : THREE.FrontSide,
  });
  if (opts.alphaTest !== undefined) mat.alphaTest = opts.alphaTest;
  if (opts.blending === 'add') { mat.blending = THREE.AdditiveBlending; mat.transparent = true; mat.depthWrite = false; }
  if (opts.polygonOffset !== false) { mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -4; }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(opts.x ?? 0, opts.y ?? 0, opts.z ?? 0);
  m.rotation.set(opts.rx ?? 0, opts.ry ?? 0, opts.rz ?? 0);
  if (opts.renderOrder !== undefined) m.renderOrder = opts.renderOrder;
  m.userData.noOutline = true;
  return m;
}

/** Additive soft light pool on the ground (radial falloff). */
export function lightPool(color, w, d, x, y, z, opacity = 0.3, opts = {}) {
  const mat = new THREE.MeshBasicMaterial({
    map: getGlowTexture(),
    color: new THREE.Color(color),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = opts.rz ?? 0;
  m.position.set(x, y, z);
  m.renderOrder = opts.renderOrder ?? 3;
  m.userData.noOutline = true;
  return m;
}

export function addGlow(group, color, size, opacity, x, y, z, opts = {}) {
  const s = makeGlowSprite(color, size, opacity, opts);
  s.position.set(x, y, z);
  group.add(s);
  return s;
}

export function addBlob(group, w, d, x, y, z, opacity = 0.5, opts = {}) {
  const b = blobShadow(w, d, opacity, opts);
  b.position.set(x, y, z);
  if (opts.ry) b.rotation.z = opts.ry;
  group.add(b);
  return b;
}

/** Leaf shape (used for fallen leaves). Returns a THREE.Shape in the XY plane, tip at +X. */
export function leafShape(len = 0.09, wid = 0.045) {
  const s = new THREE.Shape();
  s.moveTo(-len * 0.5, 0);
  s.bezierCurveTo(-len * 0.28, wid * 0.62, len * 0.18, wid * 0.6, len * 0.5, 0);
  s.bezierCurveTo(len * 0.18, -wid * 0.6, -len * 0.28, -wid * 0.62, -len * 0.5, 0);
  return s;
}

/** Rounded rectangle shape centered at (0,0). */
export function roundRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

export { THREE, PAL };
