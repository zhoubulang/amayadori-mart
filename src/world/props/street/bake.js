// Static geometry baker for the street module.
// - merges static meshes that share a material into ONE draw call (UVs kept for textured toon meshes)
// - merges every ink-outline shell into at most three weight batches (0.6 / 0.8 / 0.95)
// - leaves animated things alone: wires (noBake), sprites, instanced foliage, signal lamps and
//   every material that is only used by a single mesh (runtime-tinted lenses, glows, sign faces).
import * as THREE from 'three';

const BASE_OUTLINE = 0.00112;
export function quantizeOutline(f) {
  if (!f || f <= 0) return 0;
  if (f < 0.7) return 0.6;
  if (f < 0.9) return 0.8;
  return 0.95;
}

export function bakeStreetStatic(root) {
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();

  // 1) collect eligible static meshes
  const items = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.userData.isOutline || o.userData.isGlow) return;
    if (o.userData.noBake) return;
    let p = o;
    while (p && p !== root) {
      if (p.userData && (p.userData.noBake || p.userData.dynamic)) return;
      p = p.parent;
    }
    const mat = o.material;
    if (!mat || Array.isArray(mat)) return;
    if (mat.isShaderMaterial) return;
    if (!(mat.isMeshToonMaterial || mat.isMeshBasicMaterial)) return;
    if (mat.blending !== THREE.NormalBlending) return;
    if (mat.transparent && !o.userData.bakeTransparent) return;
    const geo = o.geometry;
    if (!geo || !geo.attributes || !geo.attributes.position || !geo.attributes.normal) return;
    if (mat.map && !geo.attributes.uv) return;
    // don't orphan children other than outline shells
    for (const c of o.children) if (!c.userData.isOutline) return;
    items.push(o);
  });

  // 2) count how many eligible meshes use each material (only merge when >= 2)
  const counts = new Map();
  for (const o of items) counts.set(o.material.uuid, (counts.get(o.material.uuid) || 0) + 1);

  const m4 = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const core = new Map();
  const outline = new Map();
  const mergedSrc = [];
  const removedShells = [];

  function pushGeo(b, geo, m, useUV) {
    const posA = geo.attributes.position, norA = geo.attributes.normal, uvA = geo.attributes.uv;
    const idx = geo.index;
    const push = (i) => {
      v.fromBufferAttribute(posA, i).applyMatrix4(m);
      n.fromBufferAttribute(norA, i).applyMatrix3(nm).normalize();
      b.pos.push(v.x, v.y, v.z);
      b.nor.push(n.x, n.y, n.z);
      if (useUV) { if (uvA) b.uv.push(uvA.getX(i), uvA.getY(i)); else b.uv.push(0, 0); }
    };
    if (idx) { for (let i = 0; i < idx.count; i++) push(idx.getX(i)); }
    else { for (let i = 0; i < posA.count; i++) push(i); }
  }

  for (const o of items) {
    m4.multiplyMatrices(rootInv, o.matrixWorld);
    nm.getNormalMatrix(m4);
    const mat = o.material;
    const useUV = !!mat.map;
    if (counts.get(mat.uuid) >= 2) {
      let b = core.get(mat.uuid);
      if (!b) { b = { mat, pos: [], nor: [], uv: [] }; core.set(mat.uuid, b); }
      pushGeo(b, o.geometry, m4, useUV);
      mergedSrc.push(o);
    }
    let shell = null;
    for (const c of o.children) if (c.userData.isOutline) { shell = c; break; }
    if (shell) {
      const th = shell.material.uniforms && shell.material.uniforms.uThickness ? shell.material.uniforms.uThickness.value : BASE_OUTLINE;
      const factor = quantizeOutline(th / BASE_OUTLINE);
      if (factor > 0) {
        const key = factor.toFixed(2);
        let b = outline.get(key);
        if (!b) { b = { factor, mat: shell.material, pos: [], nor: [], uv: [] }; outline.set(key, b); }
        pushGeo(b, o.geometry, m4, false);
        removedShells.push(shell);
      }
    }
  }

  // 3) build merged meshes
  const baked = new THREE.Group();
  baked.name = 'street-static';
  for (const b of core.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    if (b.mat.map) g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, b.mat);
    m.name = 'baked-' + (b.mat.name || b.mat.uuid.slice(0, 4));
    m.userData.noOutline = true;
    m.frustumCulled = false;
    if (b.mat.transparent) m.renderOrder = 2;
    baked.add(m);
  }
  for (const b of outline.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    g.computeBoundingSphere();
    const mat = b.mat.clone();
    mat.uniforms.uThickness.value = BASE_OUTLINE * b.factor;
    const m = new THREE.Mesh(g, mat);
    m.name = 'baked-outline-' + b.factor;
    m.frustumCulled = false;
    baked.add(m);
  }
  root.add(baked);

  // 4) remove baked source meshes + all baked outline shells
  for (const o of mergedSrc) if (o.parent) o.parent.remove(o);
  for (const s of removedShells) if (s.parent) s.parent.remove(s);

  return { merged: baked, mergedCount: baked.children.length, sourceCount: items.length };
}