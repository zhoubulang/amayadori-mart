// Static geometry baker: merges opaque, untextured toon/basic meshes that share
// a material into a few draw calls, and collapses ALL inverted-hull outline
// shells into just one mesh per thickness level. Glass, decals, sign faces,
// sprites, lights, AO and animated door panels are never touched.
import * as THREE from 'three';
import { withOutline } from '../../core/materials.js';

function quantizeFactor(f) {
  if (!f || f <= 0) return 0;
  return f >= 1.2 ? 1.3 : 0.9;
}

export function bakeStatic(root) {
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const items = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.isOutline || o.userData.glass) return;
    // skip anything under a dynamic (animated) node
    let p = o;
    while (p && p !== root) {
      if (p.userData && p.userData.dynamic) return;
      p = p.parent;
    }
    const mat = o.material;
    if (!mat || Array.isArray(mat)) return;
    if (mat.transparent || mat.map) return;
    if (!(mat.isMeshToonMaterial || mat.isMeshBasicMaterial)) return;
    if (mat.blending !== THREE.NormalBlending) return;
    const geo = o.geometry;
    if (!geo || !geo.attributes || !geo.attributes.position || !geo.attributes.normal) return;
    if (geo.attributes.position.count > 2200) return;
    items.push(o);
  });

  const buckets = new Map();
  const m4 = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const o of items) {
    const lvl = quantizeFactor(o.userData.outlineFactor || 0);
    const key = o.material.uuid + '|' + lvl;
    let b = buckets.get(key);
    if (!b) { b = { mat: o.material, lvl, pos: [], nor: [] }; buckets.set(key, b); }
    const geo = o.geometry;
    const posA = geo.attributes.position;
    const norA = geo.attributes.normal;
    const idx = geo.index;
    m4.multiplyMatrices(rootInv, o.matrixWorld);
    nm.getNormalMatrix(m4);
    const push = (i) => {
      v.fromBufferAttribute(posA, i).applyMatrix4(m4);
      n.fromBufferAttribute(norA, i).applyMatrix3(nm).normalize();
      b.pos.push(v.x, v.y, v.z);
      b.nor.push(n.x, n.y, n.z);
    };
    if (idx) { for (let i = 0; i < idx.count; i++) push(idx.getX(i)); }
    else { for (let i = 0; i < posA.count; i++) push(i); }
  }

  const merged = new THREE.Group();
  merged.name = 'store-merged';
  let firstMat = null;
  const outlineBuckets = new Map();
  for (const b of buckets.values()) {
    if (!firstMat) firstMat = b.mat;
    if (b.lvl > 0) {
      let ob = outlineBuckets.get(b.lvl);
      if (!ob) { ob = { pos: [], nor: [] }; outlineBuckets.set(b.lvl, ob); }
      for (let i = 0; i < b.pos.length; i++) ob.pos.push(b.pos[i]);
      for (let i = 0; i < b.nor.length; i++) ob.nor.push(b.nor[i]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, b.mat);
    m.name = 'merged-' + (b.mat.name || b.mat.uuid.slice(0, 4)) + '-o' + b.lvl;
    m.userData.noOutline = true;
    m.frustumCulled = false;
    merged.add(m);
  }

  // one merged inverted-hull shell per outline thickness level
  for (const [lvl, ob] of outlineBuckets) {
    if (!firstMat) break;
    const og = new THREE.BufferGeometry();
    og.setAttribute('position', new THREE.Float32BufferAttribute(ob.pos, 3));
    og.setAttribute('normal', new THREE.Float32BufferAttribute(ob.nor, 3));
    og.computeBoundingSphere();
    const carrier = new THREE.Mesh(og, firstMat);
    withOutline(carrier, lvl);
    const shell = carrier.children[0];
    carrier.remove(shell);
    shell.frustumCulled = false;
    shell.name = 'outline-' + lvl;
    merged.add(shell);
  }

  for (const o of items) { if (o.parent) o.parent.remove(o); }
  root.add(merged);
  return { merged, mergedCount: merged.children.length, sourceCount: items.length };
}
