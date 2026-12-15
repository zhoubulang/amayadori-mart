import * as THREE from 'three';
import { PAL, FONT, css } from '../../core/palette.js';
import {
  toon, glow, basic, withOutline, outlineAll, makeCanvas, makeCanvasTexture,
  roundRect, spacedText, verticalText, star, makeGlowSprite, blobShadow, getGradientMap,
} from '../../core/materials.js';
import { drawUmbrellaMark } from '../../graphics/brand.js';

export {
  THREE, PAL, FONT, css, toon, glow, basic, withOutline, outlineAll, makeCanvas, makeCanvasTexture,
  roundRect, spacedText, verticalText, star, makeGlowSprite, blobShadow, drawUmbrellaMark,
};

// ---------------------------------------------------------------------------
// Shared materials (reused across all interior modules to keep programs low)
// ---------------------------------------------------------------------------
export const MAT = {
  cream:      toon('#e6d2ac', { e: '#3a2c1c', ei: 0.34 }),
  creamWarm:  toon('#e7cfa2', { e: '#3a2c1c', ei: 0.32 }),
  creamDeep:  toon('#c2a678', { e: '#33261a', ei: 0.26 }),
  wall:       toon('#ead4ac', { e: '#5a4630', ei: 0.55 }),
  wallPeach:  toon('#e8cda4', { e: '#4a3622', ei: 0.50 }),
  white:      toon('#e2d9c5', { e: '#3a2c1c', ei: 0.26 }),
  shelf:      toon('#dfcca7', { e: '#3a2c1c', ei: 0.32 }),
  shelfBack:  toon('#e0cda9'),
  shelfIn:    toon('#e8dcc2'),
  teal:       toon('#2aa7a0'),
  tealDeep:   toon('#166a6b'),
  tealDark:   toon('#0e454c'),
  tealLight:  toon('#7bd4cb'),
  coral:      toon('#ff8a63'),
  coralDeep:  toon('#e8664a'),
  amber:      toon('#ffc46b'),
  yellow:     toon('#ffd76a'),
  red:        toon('#e85a55'),
  blue:       toon('#3f7fe0'),
  green:      toon('#56c98e'),
  metal:      toon('#b7bfcd'),
  steel:      toon('#8d97aa'),
  metalDark:  toon('#454c60'),
  dark:       toon('#2b2a3d'),
  ink:        toon('#242238'),
  black:      toon('#1e1e2c'),
  wood:       toon('#d9a86c'),
  woodDark:   toon('#7c5c44'),
  woodLight:  toon('#d9b276', { e: '#3a2c1c', ei: 0.26 }),
  glassFrame: toon('#dfd0b4'),
  steelLight: toon('#c9d0da'),
  locker:     toon('#7fa8a6'),
  lockerDark: toon('#4c7d7d'),
  doorTeal:   toon('#2f8f8c'),
};

export const GLOW = {
  lightStrip: glow('#fff0cf', 2.4),
  lightStripSoft: glow('#ffe9c0', 1.7),
  ledCool: glow('#dff2ff', 2.1),
  ledCoolSoft: glow('#cfeaff', 1.6),
  warmLamp: glow('#ffcf8a', 2.0),
  coolWhite: glow('#f2f8ff', 1.25),
  warmWhite: glow('#fff7e8', 1.3),
  screen: glow('#bfe3ff', 1.15),
};

// ---------------------------------------------------------------------------
// Geometry batching (indexed merge; no addon imports allowed)
// ---------------------------------------------------------------------------
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _nm = new THREE.Matrix3();

export function mergeParts(parts) {
  let vc = 0, ic = 0;
  for (const p of parts) {
    const g = p.geo;
    const c = g.attributes.position.count;
    vc += c; ic += g.index ? g.index.count : c;
  }
  const pos = new Float32Array(vc * 3);
  const nor = new Float32Array(vc * 3);
  const uv = new Float32Array(vc * 2);
  const idx = new Uint32Array(ic);
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo;
    const m = p.matrix;
    _nm.getNormalMatrix(m);
    const pa = g.attributes.position;
    const na = g.attributes.normal;
    const ua = g.attributes.uv;
    for (let i = 0; i < pa.count; i++) {
      _v.fromBufferAttribute(pa, i).applyMatrix4(m);
      pos[(vo + i) * 3] = _v.x; pos[(vo + i) * 3 + 1] = _v.y; pos[(vo + i) * 3 + 2] = _v.z;
      if (na) {
        _n.fromBufferAttribute(na, i).applyMatrix3(_nm).normalize();
        nor[(vo + i) * 3] = _n.x; nor[(vo + i) * 3 + 1] = _n.y; nor[(vo + i) * 3 + 2] = _n.z;
      }
      if (ua) { uv[(vo + i) * 2] = ua.getX(i); uv[(vo + i) * 2 + 1] = ua.getY(i); }
    }
    if (g.index) {
      const ia = g.index;
      for (let i = 0; i < ia.count; i++) idx[io + i] = ia.getX(i) + vo;
      io += ia.count;
    } else {
      for (let i = 0; i < pa.count; i++) idx[io + i] = vo + i;
      io += pa.count;
    }
    vo += pa.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scl = new THREE.Vector3();

/** Accumulates primitives into one merged mesh per material (keeps draw calls low and lets outline shells stay cheap). */
export class Batch {
  constructor() { this.parts = []; }
  add(geo, cx = 0, cy = 0, cz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _euler.set(rx, ry, rz, 'YXZ');
    _quat.setFromEuler(_euler);
    const m = new THREE.Matrix4().compose(_pos.set(cx, cy, cz), _quat, _scl.set(sx, sy, sz));
    this.parts.push({ geo, matrix: m });
    return this;
  }
  box(cx, cy, cz, w, h, d, ry = 0, rx = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), cx, cy, cz, rx, ry, rz);
  }
  cyl(cx, cy, cz, rTop, rBot, h, seg = 14, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.CylinderGeometry(rTop, rBot, h, seg), cx, cy, cz, rx, ry, rz);
  }
  build(material, opts = {}) {
    if (!this.parts.length) { this.parts = []; return new THREE.Group(); }
    const mesh = new THREE.Mesh(mergeParts(this.parts), material);
    if (opts.name) mesh.name = opts.name;
    mesh.userData.noOutline = opts.noOutline ?? false;
    if (opts.outline) withOutline(mesh, opts.outline);
    this.parts = [];
    return mesh;
  }
}

/** Batched textured quads (product cards, signs, price strips) with per-vertex tint for depth. */
export class CardBatch {
  constructor() { this.pos = []; this.uv = []; this.col = []; this.nor = []; this.idx = []; this.n = 0; }
  _v(x, y, z, u, v, c, nx, ny, nz) {
    this.pos.push(x, y, z); this.uv.push(u, v); this.col.push(c[0], c[1], c[2]); this.nor.push(nx, ny, nz);
  }
  _quad(p, uvs, c, n) {
    const b = this.n;
    const [bl, br, tr, tl] = p;
    const [ubl, ubr, utr, utl] = uvs;
    this._v(bl[0], bl[1], bl[2], ubl[0], ubl[1], c, n[0], n[1], n[2]);
    this._v(br[0], br[1], br[2], ubr[0], ubr[1], c, n[0], n[1], n[2]);
    this._v(tr[0], tr[1], tr[2], utr[0], utr[1], c, n[0], n[1], n[2]);
    this._v(tl[0], tl[1], tl[2], utl[0], utl[1], c, n[0], n[1], n[2]);
    this.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    this.n += 4;
  }
  _c(tint) {
    if (Array.isArray(tint)) return tint;
    return [tint, tint, tint];
  }
  /** axis: 'z+','z-','x+','x-'; (cx,cy,cz) is the rect centre. */
  quad(axis, cx, cy, cz, w, h, u0, v0, u1, v1, tint = 1) {
    const c = this._c(tint);
    const hw = w / 2, hh = h / 2;
    const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    let p, n;
    if (axis === 'z+') {
      p = [[cx - hw, cy - hh, cz], [cx + hw, cy - hh, cz], [cx + hw, cy + hh, cz], [cx - hw, cy + hh, cz]]; n = [0, 0, 1];
    } else if (axis === 'z-') {
      p = [[cx + hw, cy - hh, cz], [cx - hw, cy - hh, cz], [cx - hw, cy + hh, cz], [cx + hw, cy + hh, cz]]; n = [0, 0, -1];
    } else if (axis === 'x+') {
      p = [[cx, cy - hh, cz + hw], [cx, cy - hh, cz - hw], [cx, cy + hh, cz - hw], [cx, cy + hh, cz + hw]]; n = [1, 0, 0];
    } else {
      p = [[cx, cy - hh, cz - hw], [cx, cy - hh, cz + hw], [cx, cy + hh, cz + hw], [cx, cy + hh, cz - hw]]; n = [-1, 0, 0];
    }
    this._quad(p, uvs, c, n);
  }
  /** Place an atlas region with base on y=baseY (cy computed), height h metres. */
  card(axis, cx, baseY, cz, h, region, tint = 1, opts = {}) {
    const w = opts.w ?? h * (region.w / region.h);
    const cy = baseY + h / 2 + (opts.lift ?? 0);
    this.quad(axis, cx, cy, cz, w, h, region.u0, region.v0, region.u1, region.v1, tint);
    return w;
  }
  build(material, opts = {}) {
    if (!this.n) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    if (opts.name) m.name = opts.name;
    m.userData.noOutline = true;
    m.frustumCulled = opts.frustumCulled ?? true;
    return m;
  }
}

// ---------------------------------------------------------------------------
// Atlas packer (Canvas2D cell packing with shelf rows)
// ---------------------------------------------------------------------------
export function buildAtlas(W, H, items, opts = {}) {
  const { canvas, ctx } = makeCanvas(W, H);
  const pad = opts.pad ?? 6;
  const sorted = items.slice().sort((a, b) => b.h - a.h);
  const rows = [];
  let curY = 0;
  const placed = [];
  for (const it of sorted) {
    let row = rows.find((r) => it.h <= r.h && r.x + it.w + pad <= W);
    if (!row) {
      row = { y: curY, h: it.h, x: pad };
      rows.push(row);
      curY += it.h + pad;
    }
    if (row.y + it.h + pad > H) throw new Error('Atlas overflow at ' + it.name + ' y=' + row.y + ' H=' + H);
    const x = row.x, y = row.y;
    row.x += it.w + pad;
    placed.push({ it, x, y });
  }
  const regions = {};
  for (const { it, x, y } of placed) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, it.w, it.h); ctx.clip();
    try { it.draw(ctx, x, y, it.w, it.h); } catch (e) { console.error('atlas draw failed', it.name, e); }
    ctx.restore();
    regions[it.name] = {
      u0: x / W, u1: (x + it.w) / W, v0: 1 - (y + it.h) / H, v1: 1 - y / H, w: it.w, h: it.h, x, y,
    };
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  if (opts.name) tex.name = opts.name;
  return { tex, regions, canvas, W, H };
}

// ---------------------------------------------------------------------------
// Materials for signs / cards
// ---------------------------------------------------------------------------
export function signMat(map, opts = {}) {
  const m = new THREE.MeshBasicMaterial({
    map,
    fog: false,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side === 'double' ? THREE.DoubleSide : THREE.FrontSide,
    depthWrite: opts.depthWrite ?? true,
    alphaTest: opts.alphaTest ?? 0,
    toneMapped: opts.toneMapped ?? true,
  });
  if (opts.intensity && opts.intensity !== 1) m.color.setScalar(opts.intensity);
  return m;
}

export function cardMat(map, opts = {}) {
  return new THREE.MeshBasicMaterial({
    map,
    vertexColors: true,
    alphaTest: opts.alphaTest ?? 0.32,
    transparent: false,
    fog: false,
    side: opts.side === 'double' ? THREE.DoubleSide : THREE.FrontSide,
    toneMapped: opts.toneMapped ?? true,
    depthWrite: true,
  });
}

/** Plane mesh helper. Default faces +Z. */
export function plane(w, h, material, x = 0, y = 0, z = 0, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0, 'YXZ');
  m.userData.noOutline = true;
  return m;
}

// ---------------------------------------------------------------------------
// Canvas2D text + drawing helpers
// ---------------------------------------------------------------------------
export function font(ctx, px, weight = 700, family = FONT.ja, italic = false) {
  ctx.font = (italic ? 'italic ' : '') + weight + ' ' + px + 'px ' + family;
  return ctx;
}

export function text(ctx, str, x, y, opts = {}) {
  const {
    size = 20, weight = 700, family = FONT.ja, color = '#000', align = 'left', baseline = 'middle',
    spacing = 0, stroke = null, strokeW = 0, alpha = 1, italic = false, maxW = 0,
  } = opts;
  ctx.save();
  let s = size;
  font(ctx, s, weight, family, italic);
  if (maxW) {
    let guard = 0;
    while (ctx.measureText(str).width > maxW && s > 6 && guard++ < 40) { s -= 0.5; font(ctx, s, weight, family, italic); }
  }
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  ctx.textAlign = align; ctx.textBaseline = baseline;
  ctx.globalAlpha *= alpha;
  if (stroke && strokeW) {
    ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

/** Text with auto-shrink to fit maxW, optionally outlined for pop. */
export function fitText(ctx, str, x, y, maxW, size, opts = {}) {
  ctx.save();
  let s = size;
  font(ctx, s, opts.weight ?? 800, opts.family ?? FONT.ja, opts.italic ?? false);
  if (opts.spacing && 'letterSpacing' in ctx) ctx.letterSpacing = opts.spacing + 'px';
  let guard = 0;
  while (ctx.measureText(str).width > maxW && s > 7 && guard++ < 60) { s -= 0.5; font(ctx, s, opts.weight ?? 800, opts.family ?? FONT.ja, opts.italic ?? false); if (opts.spacing && 'letterSpacing' in ctx) ctx.letterSpacing = opts.spacing + 'px'; }
  ctx.textAlign = opts.align ?? 'left'; ctx.textBaseline = opts.baseline ?? 'middle';
  if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.strokeW ?? 4; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = opts.color ?? '#000';
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Rounded rect path helper (x,y top-left). */
export function rr(ctx, x, y, w, h, r) { roundRect(ctx, x, y, w, h, r); }

export function fillRR(ctx, x, y, w, h, r, fill, stroke = null, lw = 1) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

export function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function rg(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

export function raindrop(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.35);
  ctx.bezierCurveTo(s, s * 0.15, s * 0.82, s * 1.4, 0, s * 1.4);
  ctx.bezierCurveTo(-s * 0.82, s * 1.4, -s, s * 0.15, 0, -s * 1.35);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

/** Soft rounded panel with drop shadow, used in posters and UI screens. */
export function panel(ctx, x, y, w, h, r, fill, opts = {}) {
  ctx.save();
  if (opts.shadow !== false) {
    ctx.shadowColor = opts.shadowColor ?? 'rgba(20,18,38,0.28)';
    ctx.shadowBlur = opts.shadowBlur ?? Math.max(6, w * 0.02);
    ctx.shadowOffsetY = opts.shadowY ?? Math.max(3, w * 0.008);
  }
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  if (opts.stroke) {
    roundRect(ctx, x, y, w, h, r);
    ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.strokeW ?? 2; ctx.stroke();
  }
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
