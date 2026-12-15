import * as THREE from 'three';
import { toon, makeGlowSprite } from '../../../core/materials.js';
import { ANCHORS } from '../../../core/layout.js';
import { Kit, MATS, texPlane, addGlow, addBlob, lightPool } from './kit.js';
import {
  makeSideBandCanvas, makeSideWindowsCanvas, makeRearWindowCanvas, makeWindshieldCanvas,
  makeDeliveryDecalCanvas, makePlateCanvas, makeTailLensCanvas, makeTailAmberCanvas,
  makeGrilleCanvas, makeCrateMarkCanvas, makeRoofSheenCanvas,
} from './art-van.js';

const LOT_Y = 0.166;

function canvasTex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function makeBodyGeo() {
  const s = new THREE.Shape();
  s.moveTo(1.52, 0.34);
  s.quadraticCurveTo(1.615, 0.42, 1.61, 0.58);
  s.lineTo(1.60, 1.42);
  s.quadraticCurveTo(1.57, 1.68, 1.38, 1.68);
  s.lineTo(-1.00, 1.68);
  s.quadraticCurveTo(-1.13, 1.67, -1.19, 1.56);
  s.lineTo(-1.53, 0.98);
  s.quadraticCurveTo(-1.60, 0.95, -1.615, 0.86);
  s.quadraticCurveTo(-1.63, 0.6, -1.61, 0.44);
  s.quadraticCurveTo(-1.595, 0.34, -1.52, 0.34);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.43, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.045, bevelSegments: 3, steps: 1, curveSegments: 14 });
  geo.rotateY(-Math.PI / 2);
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  geo.translate(-(bb.min.x + bb.max.x) / 2, 0, 1.665 - bb.max.z);
  geo.computeVertexNormals();
  return geo;
}

export function buildVan(root) {
  const M = MATS();
  const a = ANCHORS.car;
  const group = new THREE.Group();
  group.name = 'kei-van';
  group.position.set(a.x, LOT_Y, a.z);

  const k = new Kit({ outline: 1.05 });
  const body = toon('#f0e3bd', { e: '#2c261a', ei: 0.3 });
  const teal = toon('#2e8f8c');
  const tealDeep = toon('#1a6668');
  const metal = toon('#b6bfcd');
  const chrome = metal;
  const metalDark = toon('#3c4356');
  const ink = toon('#1b1d2a');
  const rubber = ink;
  const cream = toon('#f6ecd4');
  const coral = toon('#ff8a63');
  const amber = toon('#ffb04a');
  const red = toon('#e8503f');
  const lensMat = toon('#fff2cc', { e: '#ffcb7a', ei: 0.55 });

  // ---------------- body shell ----------------
  const bodyGeo = makeBodyGeo();
  k.add(body, bodyGeo, 0, 0, 0, { outline: 1.3 });
  // underbody + chassis
  k.box(ink, 1.32, 0.16, 2.78, 0, 0.25, 0, { outline: 0.8 });
  // roof spoiler lip
  k.box(body, 1.22, 0.038, 0.15, 0, 1.688, 1.575, { rx: 0.12, outline: 1.1 });
  k.box(teal, 1.24, 0.02, 0.05, 0, 1.714, 1.63, { rx: 0.12, outline: 0.7 });

  // ---------------- wheels (4) ----------------
  const wheelZ = [-0.98, 1.02];
  const archMat = toon('#0d0f18', { side: 'double' });
  for (const wz of wheelZ) {
    for (const sx of [-1, 1]) {
      const wx = sx * 0.69;
      // dark wheel well
      const archGeo = new THREE.CircleGeometry(0.35, 22, 0, Math.PI);
      archGeo.rotateY(Math.PI / 2);
      k.add(archMat, archGeo, sx * 0.7605, 0.27, wz, { outline: 0 });
      // tire
      k.cyl(rubber, 0.27, 0.27, 0.17, wx, 0.27, wz, { rz: Math.PI / 2, seg: 26, outline: 1.05 });
      // sidewall rim ring (whitewall)
      k.torus(cream, 0.196, 0.014, sx * 0.777, 0.27, wz, { ry: Math.PI / 2, rs: 6, ts: 26, outline: 0.35 });
      // hubcap
      k.cyl(chrome, 0.15, 0.155, 0.03, sx * 0.788, 0.27, wz, { rz: Math.PI / 2, seg: 22, outline: 0.75 });
      k.torus(chrome, 0.112, 0.013, sx * 0.805, 0.27, wz, { ry: Math.PI / 2, rs: 6, ts: 22, outline: 0.4 });
      k.cyl(teal, 0.052, 0.06, 0.03, sx * 0.807, 0.27, wz, { rz: Math.PI / 2, seg: 16, outline: 0.5 });
      k.cyl(chrome, 0.024, 0.024, 0.025, sx * 0.822, 0.27, wz, { rz: Math.PI / 2, seg: 10, outline: 0.35 });
      // lug nuts
      for (let i = 0; i < 4; i++) {
        const ang = i * Math.PI / 2 + 0.6;
        k.cyl(metalDark, 0.014, 0.014, 0.02, sx * 0.812, 0.27 + Math.sin(ang) * 0.082, wz + Math.cos(ang) * 0.082, { rz: Math.PI / 2, seg: 7, outline: 0 });
      }
      // fender lip
      k.add(body, new THREE.TorusGeometry(0.345, 0.022, 8, 26, Math.PI), sx * 0.762, 0.27, wz, { ry: Math.PI / 2, outline: 1.0 });
      // mud flap behind wheel
      k.box(ink, 0.185, 0.16, 0.026, sx * 0.70, 0.175, wz + 0.335, { outline: 0.5 });
    }
  }
  // exhaust
  k.tube(metalDark, [[-0.42, 0.2, 1.3], [-0.42, 0.19, 1.6], [-0.42, 0.19, 1.78]], 0.026, 0, 0, 0, { tubular: 6, radial: 7, outline: 0.5 });
  k.cyl(metalDark, 0.028, 0.028, 0.05, -0.42, 0.19, 1.8, { rx: Math.PI / 2, seg: 10, outline: 0.4 });

  // ---------------- side 3D details ----------------
  for (const sx of [-1, 1]) {
    // door seams
    k.box(ink, 0.012, 1.22, 0.014, sx * 0.7625, 0.98, -0.59, { outline: 0 });
    k.box(ink, 0.012, 1.22, 0.014, sx * 0.7625, 0.98, 0.42, { outline: 0 });
    // door handles
    for (const hz of [-0.69, 0.50]) {
      k.box(ink, 0.028, 0.05, 0.17, sx * 0.772, 0.945, hz, { outline: 0.45 });
      k.box(chrome, 0.02, 0.028, 0.13, sx * 0.786, 0.952, hz, { outline: 0.4 });
    }
    // side mirrors
    k.tube(ink, [[sx * 0.68, 1.05, -1.0], [sx * 0.78, 1.08, -1.0], [sx * 0.84, 1.09, -1.01]], 0.014, 0, 0, 0, { tubular: 6, radial: 6, outline: 0.5 });
    k.box(ink, 0.07, 0.14, 0.10, sx * 0.87, 1.10, -1.01, { outline: 0.7 });
    k.box(cream, 0.074, 0.05, 0.104, sx * 0.87, 1.155, -1.01, { outline: 0.5 });
    // amber side marker (front fender) + red reflector (rear)
    k.box(amber, 0.028, 0.05, 0.09, sx * 0.766, 0.80, -1.34, { outline: 0.4 });
    k.box(red, 0.028, 0.055, 0.08, sx * 0.766, 0.79, 1.34, { outline: 0.4 });
    // fuel cap (+X side only)
    if (sx > 0) {
      k.cyl(teal, 0.042, 0.042, 0.012, 0.767, 0.83, 1.14, { rz: Math.PI / 2, seg: 16, outline: 0.45 });
      k.torus(chrome, 0.042, 0.008, 0.772, 0.83, 1.14, { ry: Math.PI / 2, rs: 5, ts: 16, outline: 0.3 });
    }
  }

  // ---------------- rear 3D details ----------------
  // seam between doors (below window)
  k.box(ink, 0.015, 0.78, 0.012, 0, 0.76, 1.672, { outline: 0 });
  // door handles
  for (const hx of [-0.17, 0.17]) {
    k.box(ink, 0.17, 0.052, 0.022, hx, 0.945, 1.682, { outline: 0.45 });
    k.box(chrome, 0.135, 0.03, 0.026, hx, 0.952, 1.695, { outline: 0.4 });
  }
  // door hinges
  for (const hx of [-0.675, 0.675]) for (const hy of [0.70, 1.06]) {
    k.box(ink, 0.04, 0.09, 0.028, hx, hy, 1.674, { outline: 0.4 });
  }
  // tail light housings + amber lens
  const tailTex = canvasTex(makeTailLensCanvas());
  const amberTex = canvasTex(makeTailAmberCanvas());
  for (const sx of [-1, 1]) {
    k.box(ink, 0.14, 0.33, 0.05, sx * 0.585, 0.94, 1.69, { outline: 0.8 });
    k.box(cream, 0.15, 0.022, 0.056, sx * 0.585, 1.105, 1.69, { outline: 0.5 });
    const lens = texPlane(tailTex, 0.104, 0.25, { x: sx * 0.585, y: 0.966, z: 1.7195, emissive: 1.3 });
    lens.renderOrder = 3;
    group.add(lens);
    const amb = texPlane(amberTex, 0.088, 0.054, { x: sx * 0.585, y: 0.792, z: 1.7195, emissive: 0.95 });
    group.add(amb);
  }
  // high-mount stop lamp
  k.box(ink, 0.34, 0.036, 0.03, 0, 1.628, 1.635, { outline: 0.4 });
  // rear wiper
  k.cyl(ink, 0.02, 0.02, 0.03, 0.045, 1.17, 1.706, { rx: Math.PI / 2, seg: 10, outline: 0.4 });
  k.tube(ink, [[0.045, 1.17, 1.706], [0.17, 1.245, 1.71], [0.30, 1.335, 1.71]], 0.008, 0, 0, 0, { tubular: 8, radial: 6, outline: 0.35 });
  k.box(ink, 0.235, 0.026, 0.016, 0.30, 1.345, 1.712, { rz: -0.96, outline: 0.4 });
  k.box(rubber, 0.235, 0.012, 0.012, 0.30, 1.332, 1.721, { rz: -0.96, outline: 0 });
  // rear bumper
  k.box(chrome, 1.55, 0.13, 0.10, 0, 0.365, 1.70, { outline: 1.1 });
  k.box(rubber, 1.5, 0.036, 0.065, 0, 0.432, 1.706, { outline: 0.6 });
  k.sph(chrome, 0.066, -0.775, 0.365, 1.70, { sz: 1.2, ws: 12, hs: 8, outline: 0.8 });
  k.sph(chrome, 0.066, 0.775, 0.365, 1.70, { sz: 1.2, ws: 12, hs: 8, outline: 0.8 });
  k.box(ink, 0.1, 0.09, 0.1, -0.48, 0.39, 1.63, { outline: 0.5 });
  k.box(ink, 0.1, 0.09, 0.1, 0.48, 0.39, 1.63, { outline: 0.5 });
  // plate backing
  k.box(ink, 0.43, 0.24, 0.025, 0, 0.60, 1.70, { outline: 0.7 });
  // little rear badge
  k.box(chrome, 0.13, 0.035, 0.014, -0.36, 0.86, 1.676, { outline: 0.35 });
  k.box(coral, 0.06, 0.035, 0.014, 0.36, 0.86, 1.676, { outline: 0.35 });

  // ---------------- front 3D details ----------------
  // headlights
  for (const sx of [-1, 1]) {
    k.torus(chrome, 0.088, 0.02, sx * 0.50, 0.745, -1.688, { rs: 8, ts: 22, outline: 0.75 });
    k.cyl(chrome, 0.082, 0.086, 0.045, sx * 0.50, 0.745, -1.70, { rx: Math.PI / 2, seg: 22, outline: 0.7 });
    k.cyl(lensMat, 0.07, 0.07, 0.02, sx * 0.50, 0.745, -1.726, { rx: Math.PI / 2, seg: 20, outline: 0.4 });
    // turn signal
    k.box(amber, 0.105, 0.048, 0.035, sx * 0.50, 0.63, -1.69, { outline: 0.5 });
  }
  // front bumper
  k.box(chrome, 1.55, 0.13, 0.10, 0, 0.365, -1.70, { outline: 1.1 });
  k.box(rubber, 1.5, 0.036, 0.065, 0, 0.432, -1.706, { outline: 0.6 });
  k.sph(chrome, 0.066, -0.775, 0.365, -1.70, { sz: 1.2, ws: 12, hs: 8, outline: 0.8 });
  k.sph(chrome, 0.066, 0.775, 0.365, -1.70, { sz: 1.2, ws: 12, hs: 8, outline: 0.8 });
  // front plate backing
  k.box(ink, 0.39, 0.2, 0.025, 0, 0.515, -1.692, { outline: 0.6 });
  // wipers
  for (const [ox, oy] of [[-0.42, 1.05], [0.12, 1.05]]) {
    k.tube(ink, [[ox, oy, -1.606], [ox + 0.12, oy + 0.09, -1.555], [ox + 0.24, oy + 0.17, -1.505]], 0.007, 0, 0, 0, { tubular: 6, radial: 5, outline: 0.3 });
    k.box(ink, 0.24, 0.02, 0.014, ox + 0.24, oy + 0.185, -1.497, { rz: 0.58, rx: 0.42, outline: 0.3 });
  }
  // antenna
  k.tube(chrome, [[0.60, 1.72, 1.28], [0.64, 1.9, 1.37], [0.66, 2.06, 1.44]], 0.0055, 0, 0, 0, { tubular: 6, radial: 5, outline: 0.3 });
  k.sph(chrome, 0.014, 0.66, 2.07, 1.44, { ws: 8, hs: 6, outline: 0.35 });

  // ---------------- roof rack + delivery cargo ----------------
  for (const sx of [-1, 1]) {
    k.tube(metal, [[sx * 0.56, 1.762, -0.86], [sx * 0.56, 1.77, 0.1], [sx * 0.56, 1.762, 1.08]], 0.016, 0, 0, 0, { tubular: 8, radial: 7, outline: 0.55 });
    for (const fz of [-0.72, 0.94]) {
      k.box(metalDark, 0.05, 0.055, 0.09, sx * 0.56, 1.735, fz, { outline: 0.5 });
    }
  }
  for (const cz of [-0.74, -0.3, 0.14, 0.58, 1.0]) {
    k.box(metal, 1.16, 0.024, 0.055, 0, 1.775, cz, { outline: 0.55 });
  }
  // strapped cargo crate
  k.box(cream, 0.56, 0.215, 0.36, 0.20, 1.9, 0.56, { outline: 0.9 });
  k.box(tealDeep, 0.585, 0.04, 0.385, 0.20, 2.022, 0.56, { outline: 0.85 });
  k.box(coral, 0.04, 0.29, 0.40, 0.20, 1.93, 0.56, { outline: 0.6 });
  k.box(cream, 0.055, 0.04, 0.42, 0.20, 1.99, 0.56, { outline: 0.45 });
  // rolled tarp
  k.cyl(teal, 0.078, 0.078, 0.62, -0.34, 1.86, -0.32, { rz: Math.PI / 2, seg: 16, outline: 0.9 });
  k.torus(cream, 0.082, 0.012, -0.55, 1.86, -0.32, { ry: Math.PI / 2, rs: 6, ts: 18, outline: 0.4 });
  k.torus(cream, 0.082, 0.012, -0.13, 1.86, -0.32, { ry: Math.PI / 2, rs: 6, ts: 18, outline: 0.4 });
  k.cyl(cream, 0.03, 0.03, 0.64, -0.34, 1.86, -0.32, { rz: Math.PI / 2, seg: 8, outline: 0.35 });

  group.add(k.finalize());

  // ============ textured overlays ============
  const ambient = 0.9;
  // side band
  const bandTex = canvasTex(makeSideBandCanvas());
  for (const sx of [-1, 1]) {
    group.add(texPlane(bandTex, 2.86, 0.235, { x: sx * 0.7635, y: 0.585, z: 0.03, ry: sx * Math.PI / 2, emissive: 0.84 }));
  }
  // side windows (flip on +X so the front door pane sits toward the nose)
  const winR = canvasTex(makeSideWindowsCanvas(true));
  const winL = canvasTex(makeSideWindowsCanvas(false));
  group.add(texPlane(winR, 2.66, 0.56, { x: 0.7635, y: 1.33, z: 0.03, ry: Math.PI / 2, alphaTest: 0.45, emissive: 0.95, polygonOffset: false }));
  group.add(texPlane(winL, 2.66, 0.56, { x: -0.7635, y: 1.33, z: 0.03, ry: -Math.PI / 2, alphaTest: 0.45, emissive: 0.95, polygonOffset: false }));
  // delivery badge decal
  const decalTex = canvasTex(makeDeliveryDecalCanvas());
  for (const sx of [-1, 1]) {
    group.add(texPlane(decalTex, 1.0, 0.25, { x: sx * 0.7655, y: 0.875, z: -0.07, ry: sx * Math.PI / 2, alphaTest: 0.4, emissive: 0.88, polygonOffset: false }));
  }
  // rear window
  group.add(texPlane(canvasTex(makeRearWindowCanvas()), 1.08, 0.443, { x: 0, y: 1.385, z: 1.672, alphaTest: 0.45, emissive: 0.9, polygonOffset: false }));
  // windshield
  group.add(texPlane(canvasTex(makeWindshieldCanvas()), 1.12, 0.56, { x: -1.40, y: 1.30, z: 0.0, rx: -2.63, rz: Math.PI, alphaTest: 0.45, emissive: 0.95, polygonOffset: false }));
  // plates
  const plateTex = canvasTex(makePlateCanvas());
  group.add(texPlane(plateTex, 0.37, 0.175, { x: 0, y: 0.60, z: 1.724, emissive: 0.88 }));
  group.add(texPlane(plateTex, 0.34, 0.16, { x: 0, y: 0.515, z: -1.71, ry: Math.PI, emissive: 0.86 }));
  // grille
  group.add(texPlane(canvasTex(makeGrilleCanvas()), 0.52, 0.13, { x: 0, y: 0.70, z: -1.688, ry: Math.PI, emissive: 0.86 }));
  // cargo crate marks
  const markTex = canvasTex(makeCrateMarkCanvas());
  group.add(texPlane(markTex, 0.33, 0.13, { x: 0.20, y: 1.905, z: 0.742, emissive: 0.84 }));
  group.add(texPlane(markTex, 0.26, 0.10, { x: 0.482, y: 1.905, z: 0.56, ry: Math.PI / 2, emissive: 0.8 }));
  // roof wet sheen
  const sheen = texPlane(canvasTex(makeRoofSheenCanvas()), 1.28, 2.15, { x: 0, y: 1.733, z: 0.02, rx: -Math.PI / 2, blending: 'add', opacity: 0.62 });
  group.add(sheen);

  // ---------------- tail glow sprites ----------------
  for (const sx of [-1, 1]) {
    const g = makeGlowSprite('#ff5c3c', 0.95, 0.34, { position: [sx * 0.585, 0.97, 1.8], renderOrder: 8 });
    group.add(g);
  }
  group.add(makeGlowSprite('#ff7048', 2.0, 0.13, { position: [0, 0.9, 1.92], renderOrder: 8 }));

  root.add(group);

  // ---------------- grounding & wet pools ----------------
  addBlob(root, 2.25, 3.85, a.x, LOT_Y + 0.007, a.z + 0.04, 0.7);
  root.add(lightPool('#ff5a38', 1.9, 0.9, a.x, LOT_Y + 0.012, a.z + 1.86, 0.28, { renderOrder: 3 }));
  root.add(lightPool('#ffb070', 1.5, 0.8, a.x, LOT_Y + 0.012, a.z - 1.9, 0.16, { renderOrder: 3 }));
}
