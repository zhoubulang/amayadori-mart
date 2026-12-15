import * as THREE from 'three';
import { PAL } from './palette.js';

// ---------------------------------------------------------------------------
// Toon material: 4-band step lighting shared across the whole diorama.
// ---------------------------------------------------------------------------
let _gradientMap = null;
export function getGradientMap() {
  if (_gradientMap) return _gradientMap;
  // r169 toon sampling: coord.x = dot(N,L)*0.5 + 0.5; nearest lookup in red channel.
  const stops = [0.0, 0.0, 0.0, 0.0, 0.34, 0.7, 0.92, 1.0];
  const data = new Uint8Array(stops.length * 4);
  stops.forEach((v, i) => {
    data[i * 4 + 0] = Math.round(v * 255);
    data[i * 4 + 1] = Math.round(v * 255);
    data[i * 4 + 2] = Math.round(v * 255);
    data[i * 4 + 3] = 255;
  });
  const tex = new THREE.DataTexture(data, stops.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _gradientMap = tex;
  return tex;
}

/** Cel-shaded solid material. opts: { e, ei, side, transparent, opacity, flat, vertexColors, map, depthWrite, alphaTest } */
export function toon(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: getGradientMap(),
  });
  if (opts.e !== undefined) { m.emissive = new THREE.Color(opts.e); m.emissiveIntensity = opts.ei ?? 1; }
  if (opts.side === 'double') m.side = THREE.DoubleSide;
  if (opts.side === 'back') m.side = THREE.BackSide;
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 1; }
  if (opts.flat) m.flatShading = true;
  if (opts.vertexColors) m.vertexColors = true;
  if (opts.map) m.map = opts.map;
  if (opts.depthWrite === false) m.depthWrite = false;
  if (opts.alphaTest !== undefined) m.alphaTest = opts.alphaTest;
  return m;
}

/** Unlit HDR emissive material for lit surfaces / signs. intensity > 1 feeds bloom. */
export function glow(color, intensity = 1.35, opts = {}) {
  const m = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    fog: opts.fog ?? false,
  });
  if (opts.map) { m.map = opts.map; m.color = new THREE.Color(color).multiplyScalar(intensity); }
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 1; }
  if (opts.depthWrite === false) m.depthWrite = false;
  if (opts.side === 'double') m.side = THREE.DoubleSide;
  if (opts.side === 'back') m.side = THREE.BackSide;
  if (opts.blending === 'add') m.blending = THREE.AdditiveBlending;
  if (opts.alphaTest !== undefined) m.alphaTest = opts.alphaTest;
  return m;
}

/** Unlit flat material (signs, decals, painted parts). */
export function basic(color, opts = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), fog: opts.fog ?? false });
  if (opts.map) m.map = opts.map;
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 1; }
  if (opts.depthWrite === false) m.depthWrite = false;
  if (opts.side === 'double') m.side = THREE.DoubleSide;
  if (opts.side === 'back') m.side = THREE.BackSide;
  if (opts.alphaTest !== undefined) m.alphaTest = opts.alphaTest;
  if (opts.blending === 'add') m.blending = THREE.AdditiveBlending;
  return m;
}

// ---------------------------------------------------------------------------
// Inverted-hull ink outlines (screen-constant width).
// ---------------------------------------------------------------------------
const BASE_OUTLINE = 0.00112;
const outlineMats = new Map();
function outlineMaterial(factor = 1, color = 0x151426) {
  const key = factor.toFixed(2) + ':' + color;
  let m = outlineMats.get(key);
  if (m) return m;
  m = new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: BASE_OUTLINE * factor },
      uColor: { value: new THREE.Color(color) },
    },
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
    fragmentShader: [
      'uniform vec3 uColor;',
      'void main() {',
      '  gl_FragColor = vec4(uColor, 1.0);',
      '}',
    ].join('\n'),
    side: THREE.BackSide,
    depthWrite: true,
    depthTest: true,
  });
  outlineMats.set(key, m);
  return m;
}

/** Attach an ink outline shell to a single mesh. Returns the mesh (chainable). */
export function withOutline(mesh, factor = 1, color = 0x151426) {
  if (!mesh || !mesh.isMesh || !mesh.geometry || !mesh.geometry.attributes.normal) return mesh;
  if (mesh.userData.isOutline || mesh.userData.outlineAdded) return mesh;
  const shell = new THREE.Mesh(mesh.geometry, outlineMaterial(factor, color));
  shell.userData.isOutline = true;
  shell.castShadow = false;
  shell.receiveShadow = false;
  shell.frustumCulled = mesh.frustumCulled;
  mesh.add(shell);
  mesh.userData.outlineAdded = true;
  return mesh;
}

/** Add outline shells to all eligible toon meshes under a group. Honors userData.noOutline / userData.outlineFactor. */
export function outlineAll(root, factor = 1, opts = {}) {
  const targets = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.isOutline || o.userData.outlineAdded) return;
    if (o.userData.noOutline) return;
    const m = o.material;
    if (!m || Array.isArray(m)) return;
    if (!m.isMeshToonMaterial || m.transparent) return;
    if (o.geometry && o.geometry.type === 'PlaneGeometry' && !o.userData.outlinePlane) return;
    targets.push(o);
  });
  for (const o of targets) {
    const f = o.userData.outlineFactor ?? factor;
    if (f === 0) continue;
    withOutline(o, f);
  }
  return root;
}

// ---------------------------------------------------------------------------
// Canvas texture helpers
// ---------------------------------------------------------------------------
export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  return { canvas: c, ctx };
}

/**
 * Create a CanvasTexture. draw(ctx, w, h) is invoked once. opts: { flipY=true, repeat, anisotropy=8, minFilter, magFilter, name, colorSpace }
 * NOTE on flipY: default true is right for normal planes/signs. For top-down world maps set flipY:false so canvas x→u, y→v.
 */
export function makeCanvasTexture(w, h, draw, opts = {}) {
  const { canvas, ctx } = makeCanvas(w, h);
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts.colorSpace ?? THREE.SRGBColorSpace;
  tex.anisotropy = opts.anisotropy ?? 8;
  tex.flipY = opts.flipY ?? true;
  if (opts.repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(opts.repeat[0], opts.repeat[1]); }
  if (opts.minFilter) tex.minFilter = opts.minFilter;
  if (opts.magFilter) tex.magFilter = opts.magFilter;
  if (opts.name) tex.name = opts.name;
  tex.needsUpdate = true;
  return tex;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Draw text with manual letter spacing (canvas letterSpacing is not universal). Returns total width. */
export function spacedText(ctx, text, x, y, spacing = 0, align = 'left') {
  const chars = Array.from(text);
  let total = 0;
  const widths = chars.map((ch) => { const w = ctx.measureText(ch).width; total += w; return w; });
  total += spacing * Math.max(0, chars.length - 1);
  let cx = x;
  if (align === 'center') cx = x - total / 2;
  else if (align === 'right') cx = x - total;
  ctx.textAlign = 'left';
  chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i] + spacing; });
  return total;
}

export function verticalText(ctx, text, x, y, size, gap = 4, align = 'center') {
  const chars = Array.from(text);
  const step = size + gap;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  chars.forEach((ch, i) => ctx.fillText(ch, x, y + i * step));
  return chars.length * step;
}

export function star(ctx, cx, cy, r, points = 5, inner = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 === 0 ? r : r * inner;
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Soft glow sprites + blob shadows
// ---------------------------------------------------------------------------
let _glowTex = null;
export function getGlowTexture() {
  if (_glowTex) return _glowTex;
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.58, 'rgba(255,255,255,0.18)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  _glowTex = new THREE.CanvasTexture(canvas);
  _glowTex.colorSpace = THREE.SRGBColorSpace;
  _glowTex.needsUpdate = true;
  return _glowTex;
}

/** Additive glow sprite. size is the sprite width in world metres. */
export function makeGlowSprite(color, size = 2, opacity = 0.45, opts = {}) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowTexture(),
    color: new THREE.Color(color),
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity,
    depthWrite: false,
    depthTest: opts.depthTest ?? true,
    fog: false,
    toneMapped: false,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(size, size * (opts.aspect ?? 1), 1);
  s.renderOrder = opts.renderOrder ?? 6;
  s.userData.noOutline = true;
  s.userData.isGlow = true;
  if (opts.position) s.position.set(opts.position[0], opts.position[1], opts.position[2]);
  return s;
}

let _blobTex = null;
function getBlobTexture() {
  if (_blobTex) return _blobTex;
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  g.addColorStop(0, 'rgba(0,0,0,0.82)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.5)');
  g.addColorStop(0.78, 'rgba(0,0,0,0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  _blobTex = new THREE.CanvasTexture(canvas);
  _blobTex.needsUpdate = true;
  return _blobTex;
}

/** Soft contact shadow decal. Add to scene/group and position at ground + ~0.012. */
export function blobShadow(w = 1, d = 1, opacity = 0.5, opts = {}) {
  const geo = new THREE.PlaneGeometry(w, d);
  const mat = new THREE.MeshBasicMaterial({
    map: getBlobTexture(),
    color: new THREE.Color(opts.color ?? 0x05060c),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    fog: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = opts.renderOrder ?? 2;
  m.userData.noOutline = true;
  m.userData.isShadow = true;
  return m;
}

export { THREE };
