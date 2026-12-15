import * as THREE from 'three';
import { toon, makeGlowSprite } from '../../../core/materials.js';
import { Kit, MATS, texPlane, addBlob, lightPool } from './kit.js';
import { makePosterCanvas, makeCorkCanvas, makeBoardPlaqueCanvas } from './art-notice.js';

const WALK = 0.16;

function canvasTex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function buildNoticeBoard(root) {
  const M = MATS();
  // Relocated per lead: left of the van near the streetlamp, facing the hero camera.
  // (layout.js anchor still reads -9.55/1.25; overridden here so it clears the van.)
  const a = { x: -10.42, z: 3.95, yaw: 0.46 };
  const group = new THREE.Group();
  group.name = 'notice-board';
  group.position.set(a.x, WALK, a.z);
  group.rotation.y = a.yaw;

  const k = new Kit({ outline: 0.85 });
  const wood = toon('#7a5a40');
  const woodDark = toon('#4f3a2c');
  const woodLight = wood;
  const tealDeep = toon('#165f63');
  const teal = toon('#237e7d');
  const cream = toon('#efe2c4');
  const brass = toon('#c9a25c');
  const concrete = toon('#6f7688');

  // posts + footings
  for (const sx of [-1, 1]) {
    k.box(concrete, 0.2, 0.1, 0.2, sx * 0.8, 0.05, -0.03, { outline: 0.65 });
    k.box(woodDark, 0.105, 2.34, 0.105, sx * 0.8, 1.24, -0.04, { outline: 0.85 });
    k.box(wood, 0.115, 0.34, 0.115, sx * 0.8, 0.24, -0.04, { outline: 0.7 });
    k.box(tealDeep, 0.125, 0.06, 0.125, sx * 0.8, 0.44, -0.04, { outline: 0.6 });
    k.box(woodLight, 0.135, 0.045, 0.135, sx * 0.8, 2.4, -0.04, { outline: 0.7 });
    // back braces
    k.tube(woodDark, [[sx * 0.8, 0.74, -0.1], [sx * 0.66, 0.9, -0.1], [sx * 0.5, 1.04, -0.09]], 0.026, 0, 0, 0, { tubular: 6, radial: 6, outline: 0.55 });
  }

  // board body
  k.box(woodDark, 1.88, 1.16, 0.04, 0, 1.55, 0.0, { outline: 0.8 });
  // teal frame
  k.box(tealDeep, 1.99, 0.11, 0.13, 0, 2.135, 0.02, { outline: 0.9 });
  k.box(tealDeep, 1.99, 0.11, 0.13, 0, 0.975, 0.02, { outline: 0.9 });
  k.box(tealDeep, 0.11, 1.15, 0.13, -0.94, 1.55, 0.02, { outline: 0.9 });
  k.box(tealDeep, 0.11, 1.15, 0.13, 0.94, 1.55, 0.02, { outline: 0.9 });
  k.box(teal, 1.99, 0.025, 0.03, 0, 2.19, 0.07, { outline: 0.5 });
  k.box(teal, 1.99, 0.025, 0.03, 0, 0.915, 0.07, { outline: 0.5 });
  // cream inner trim
  k.box(cream, 1.74, 0.024, 0.045, 0, 2.068, 0.075, { outline: 0.55 });
  k.box(cream, 1.74, 0.024, 0.045, 0, 1.032, 0.075, { outline: 0.55 });
  k.box(cream, 0.024, 1.05, 0.045, -0.862, 1.55, 0.075, { outline: 0.55 });
  k.box(cream, 0.024, 1.05, 0.045, 0.862, 1.55, 0.075, { outline: 0.55 });
  // corner rosettes
  for (const sx of [-1, 1]) for (const sy of [1, -1]) {
    k.cyl(brass, 0.036, 0.036, 0.022, sx * 0.935, 1.55 + sy * 0.57, 0.092, { rx: Math.PI / 2, seg: 12, outline: 0.45 });
    k.sph(brass, 0.018, sx * 0.935, 1.55 + sy * 0.57, 0.106, { ws: 10, hs: 7, outline: 0.4 });
  }

  // fascia under roof + plaque
  k.box(tealDeep, 1.9, 0.17, 0.08, 0, 2.26, 0.03, { outline: 0.85 });
  k.box(cream, 0.9, 0.142, 0.02, 0, 2.26, 0.08, { outline: 0.6 });

  // roof
  k.box(tealDeep, 2.02, 0.05, 0.36, 0, 2.395, 0.155, { rx: 0.44, outline: 0.95 });
  k.box(tealDeep, 2.02, 0.05, 0.36, 0, 2.395, -0.155, { rx: -0.44, outline: 0.95 });
  k.box(teal, 2.06, 0.06, 0.105, 0, 2.475, 0, { outline: 0.85 });
  k.box(cream, 2.08, 0.022, 0.03, 0, 2.51, 0, { outline: 0.4 });
  k.sph(brass, 0.04, -1.01, 2.5, 0, { ws: 12, hs: 8, outline: 0.6 });
  k.sph(brass, 0.04, 1.01, 2.5, 0, { ws: 12, hs: 8, outline: 0.6 });
  // eave edge trims
  k.box(teal, 2.04, 0.03, 0.035, 0, 2.322, 0.315, { outline: 0.5 });
  k.box(teal, 2.04, 0.03, 0.035, 0, 2.322, -0.315, { outline: 0.5 });
  // shingle ridges
  const shingleMat = tealDeep;
  for (let i = 0; i < 4; i++) {
    k.box(shingleMat, 1.98, 0.012, 0.02, 0, 2.44 - i * 0.035, 0.07 + i * 0.062, { rx: 0.44, outline: 0 });
  }

  // lamp bracket + lantern
  k.tube(brass, [[0, 2.34, 0.22], [0, 2.3, 0.32], [0, 2.26, 0.36], [0, 2.215, 0.37]], 0.012, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.45 });
  k.cyl(brass, 0.012, 0.012, 0.05, 0, 2.2, 0.37, { seg: 8, outline: 0.35 });
  k.cyl(brass, 0.055, 0.068, 0.03, 0, 2.175, 0.37, { seg: 14, outline: 0.5 });
  k.cyl(brass, 0.05, 0.064, 0.022, 0, 2.045, 0.37, { seg: 14, outline: 0.5 });
  k.cyl(brass, 0.012, 0.02, 0.03, 0, 2.03, 0.37, { seg: 8, outline: 0.35 });
  const glassMat = toon('#ffe3a0', { e: '#ffbe63', ei: 0.46 });
  k.cyl(glassMat, 0.048, 0.054, 0.11, 0, 2.11, 0.37, { seg: 16, outline: 0.4 });
  // little lantern cage
  for (let i = 0; i < 3; i++) {
    const ang = i * Math.PI / 3;
    k.box(brass, 0.006, 0.11, 0.006, Math.cos(ang) * 0.052, 2.11, 0.37 + Math.sin(ang) * 0.052, { outline: 0 });
  }

  group.add(k.finalize());

  // ---- cork (front + back) ---- (no polygonOffset on big planes: it makes them
  // bleed over the posters at oblique angles; physical z offsets are enough)
  const corkTex = canvasTex(makeCorkCanvas());
  const cork = texPlane(corkTex, 1.66, 1.02, { x: 0, y: 1.55, z: 0.058, emissive: 0.62, polygonOffset: false });
  group.add(cork);
  const corkBack = texPlane(corkTex, 1.74, 1.02, { x: 0, y: 1.55, z: -0.026, ry: Math.PI, emissive: 0.58, polygonOffset: false });
  group.add(corkBack);

  // plaque (front + back)
  const plaqueTex = canvasTex(makeBoardPlaqueCanvas());
  const plaque = texPlane(plaqueTex, 0.86, 0.134, { x: 0, y: 2.26, z: 0.092, emissive: 0.9, polygonOffset: false });
  group.add(plaque);
  const plaqueBack = texPlane(plaqueTex, 0.86, 0.134, { x: 0, y: 2.26, z: -0.016, ry: Math.PI, emissive: 0.84, polygonOffset: false });
  group.add(plaqueBack);

  // posters (front)
  const posterMats = {};
  const posterDefs = [
    { kind: 'festival', x: -0.50, y: 1.799, rz: -0.035 },
    { kind: 'cat', x: 0.0, y: 1.799, rz: 0.024 },
    { kind: 'manners', x: 0.50, y: 1.799, rz: -0.02 },
    { kind: 'clean', x: -0.42, y: 1.294, rz: 0.028 },
    { kind: 'drill', x: 0.07, y: 1.294, rz: -0.03 },
  ];
  for (const p of posterDefs) {
    const tex = canvasTex(makePosterCanvas(p.kind));
    const m = texPlane(tex, 0.37, 0.4625, { x: p.x, y: p.y, z: 0.064, rz: p.rz, emissive: 0.84, polygonOffset: false });
    m.renderOrder = 2;
    posterMats[p.kind] = m.material;
    group.add(m);
  }
  const note = texPlane(canvasTex(makePosterCanvas('note')), 0.25, 0.3125, { x: 0.55, y: 1.323, z: 0.064, rz: 0.045, emissive: 0.82, polygonOffset: false });
  note.renderOrder = 2;
  posterMats.note = note.material;
  group.add(note);

  // back-side notices: the board is double-sided so it reads from the lot/left orbits too.
  // Re-uses the front poster materials/textures for zero extra texture cost.
  const backDefs = [
    { kind: 'clean', x: -0.50, y: 1.799, rz: 0.03 },
    { kind: 'drill', x: 0.0, y: 1.799, rz: -0.025 },
    { kind: 'manners', x: 0.50, y: 1.799, rz: 0.02 },
    { kind: 'festival', x: -0.42, y: 1.294, rz: -0.03 },
    { kind: 'cat', x: 0.07, y: 1.294, rz: 0.025 },
  ];
  for (const p of backDefs) {
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.4625), posterMats[p.kind]);
    bm.position.set(p.x, p.y, -0.034);
    bm.rotation.set(0, Math.PI, p.rz);
    bm.renderOrder = 2;
    bm.userData.noOutline = true;
    group.add(bm);
  }
  const noteB = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.3125), posterMats.note);
  noteB.position.set(0.55, 1.323, -0.034);
  noteB.rotation.set(0, Math.PI, -0.04);
  noteB.renderOrder = 2;
  noteB.userData.noOutline = true;
  group.add(noteB);

  // push pins (3D) on both faces
  const pk = new Kit({ outline: 0.4 });
  const pinMats = { coral: toon('#ff8a63'), teal: toon('#2aa7a0'), yellow: toon('#2aa7a0') };
  const pins = [
    ['coral', -0.50, 1.985], ['yellow', 0.0, 1.985], ['teal', 0.50, 1.985],
    ['teal', -0.42, 1.478], ['coral', 0.07, 1.478], ['yellow', 0.55, 1.475],
  ];
  for (const [c, x, y] of pins) {
    pk.sph(pinMats[c], 0.013, x, y, 0.075, { sz: 0.7, ws: 10, hs: 8 });
    pk.cyl(pinMats[c], 0.004, 0.004, 0.02, x, y, 0.083, { rx: Math.PI / 2, seg: 6, outline: 0 });
    pk.sph(pinMats[c], 0.013, x, y, -0.041, { sz: 0.7, ws: 10, hs: 8 });
    pk.cyl(pinMats[c], 0.004, 0.004, 0.02, x, y, -0.049, { rx: Math.PI / 2, seg: 6, outline: 0 });
  }
  group.add(pk.finalize());

  // glow sprites + warm point light near lantern
  const g1 = makeGlowSprite('#ffc47e', 0.6, 0.15, { position: [0, 2.15, 0.48], renderOrder: 8 });
  group.add(g1);
  const g2 = makeGlowSprite('#ffd9a8', 0.3, 0.1, { position: [0, 2.15, 0.42], renderOrder: 8 });
  group.add(g2);
  const light = new THREE.PointLight('#ffc98c', 2.2, 3.6, 2);
  light.position.set(0, 2.08, 0.58);
  group.add(light);

  root.add(group);

  // grounding
  addBlob(root, 2.15, 0.85, a.x, WALK + 0.007, a.z + 0.04, 0.58, { ry: a.yaw });
  // warm lamp pool on the wet sidewalk
  const c = Math.cos(a.yaw), s = Math.sin(a.yaw);
  root.add(lightPool('#ffc47e', 2.3, 1.9, a.x + s * 0.6, WALK + 0.012, a.z + c * 0.6, 0.3, { renderOrder: 3 }));

  return (t) => {
    const f = 0.5 + 0.5 * Math.sin(t * 5.3 + 1.2) * Math.sin(t * 2.7);
    g1.material.opacity = 0.12 + 0.025 * f;
    light.intensity = 2.0 + 0.18 * f;
  };
}
