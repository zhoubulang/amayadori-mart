import * as THREE from 'three';
import { mulberry32 } from './util.js';
import { makeCanvas } from '../../core/materials.js';

// ---------------------------------------------------------------------------
// Drifting wet leaves — a handful of small painted leaves skittering along the
// gutter / corner in the wind, with gusty hops and a tumbling flutter. A few
// static leaves sit in the gutter for closeup reward. One InstancedMesh, one
// draw call; motion is closed-form in t.
// ---------------------------------------------------------------------------

function makeLeafTexture() {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.clearRect(0, 0, S, S);
  const x0 = 16, x1 = 150, cy = 80;
  const leafPath = () => {
    ctx.beginPath();
    ctx.moveTo(x0, cy + 1);
    ctx.bezierCurveTo(x0 + 24, cy - 36, x0 + 82, cy - 40, x1, cy - 3);
    ctx.bezierCurveTo(x0 + 84, cy + 40, x0 + 26, cy + 36, x0, cy + 1);
    ctx.closePath();
  };
  // stem
  ctx.strokeStyle = '#3b4a3a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, cy + 6); ctx.quadraticCurveTo(10, cy + 3, x0 + 2, cy + 1); ctx.stroke();
  // body: cool green base warming to an ochre tip
  const bg = ctx.createLinearGradient(x0, cy - 34, x1, cy + 34);
  bg.addColorStop(0.0, '#2a5544');
  bg.addColorStop(0.42, '#4c7c58');
  bg.addColorStop(0.72, '#7d8d55');
  bg.addColorStop(1.0, '#b0914f');
  leafPath();
  ctx.fillStyle = bg;
  ctx.fill();
  // lower-half shade for a cel-shaded read
  ctx.save();
  leafPath();
  ctx.clip();
  const sh = ctx.createLinearGradient(0, cy, 0, cy + 38);
  sh.addColorStop(0, 'rgba(16,38,36,0)');
  sh.addColorStop(0.55, 'rgba(16,38,36,0.34)');
  sh.addColorStop(1, 'rgba(12,28,30,0.55)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, cy, S, 80);
  // wet highlight on the upper half
  const hl = ctx.createRadialGradient(x0 + 52, cy - 16, 2, x0 + 52, cy - 16, 42);
  hl.addColorStop(0, 'rgba(232,246,208,0.52)');
  hl.addColorStop(0.55, 'rgba(224,240,198,0.18)');
  hl.addColorStop(1, 'rgba(230,245,205,0)');
  ctx.fillStyle = hl;
  ctx.beginPath(); ctx.ellipse(x0 + 56, cy - 13, 42, 15, -0.08, 0, Math.PI * 2); ctx.fill();
  // veins
  ctx.strokeStyle = 'rgba(232,240,190,0.62)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x0 + 4, cy + 2); ctx.quadraticCurveTo(x0 + 62, cy - 5, x1 - 8, cy - 2); ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = 'rgba(224,236,182,0.42)';
  for (let i = 0; i < 5; i++) {
    const bx = x0 + 26 + i * 21;
    ctx.beginPath(); ctx.moveTo(bx, cy - 1); ctx.quadraticCurveTo(bx + 12, cy - 14, bx + 24, cy - 22 - i * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, cy + 1); ctx.quadraticCurveTo(bx + 13, cy + 14, bx + 24, cy + 22 + i * 1.2); ctx.stroke();
  }
  // water bead glint
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(x0 + 82, cy - 10, 5.2, 3.4, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // ink edge
  ctx.strokeStyle = 'rgba(18,26,34,0.9)';
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  leafPath();
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Drifting leaves: start -> end along the gutter / corner, sidewalk + road.
const DRIFT = [
  { a: [0.25, 5.72], b: [4.15, 5.80], ground: 0.16, period: 13.5, phase: 0.2, hop: 0.085, lat: 0.10, size: 0.29, spin: 0.8, tumble: 1.0, tint: 0xfff4e0 },
  { a: [2.35, 5.46], b: [5.00, 5.32], ground: 0.16, period: 11.2, phase: 4.2, hop: 0.11, lat: 0.07, size: 0.25, spin: -1.0, tumble: 1.3, tint: 0xf0d9a8 },
  { a: [4.75, 4.86], b: [3.25, 5.42], ground: 0.16, period: 15.0, phase: 7.5, hop: 0.065, lat: 0.08, size: 0.27, spin: 0.6, tumble: 0.85, tint: 0xcfe6c8 },
  { a: [-2.45, 5.72], b: [1.65, 5.66], ground: 0.16, period: 16.0, phase: 2.4, hop: 0.09, lat: 0.09, size: 0.28, spin: 0.9, tumble: 1.15, tint: 0xe9d6ac },
  { a: [-6.10, 5.50], b: [-3.25, 5.62], ground: 0.166, period: 14.0, phase: 9.0, hop: 0.075, lat: 0.07, size: 0.26, spin: 0.7, tumble: 0.95, tint: 0xd8e4c4 },
  { a: [5.25, 6.12], b: [7.55, 6.62], ground: 0.04, period: 12.0, phase: 5.5, hop: 0.065, lat: 0.10, size: 0.24, spin: -0.9, tumble: 1.3, tint: 0xf2e0b0 },
  { a: [6.55, 6.25], b: [8.35, 7.35], ground: 0.04, period: 17.0, phase: 11.0, hop: 0.06, lat: 0.08, size: 0.23, spin: 0.8, tumble: 1.05, tint: 0xc4d8b8 },
];

// Static fallen leaves in the gutter / at the curb (same instanced mesh).
const STILL = [
  { p: [5.02, 5.38, 0.16], yaw: 0.55, size: 0.24, tint: 0xdcc89a, roll: 0.28 },
  { p: [0.72, 5.88, 0.16], yaw: 2.7, size: 0.21, tint: 0xc2d6b4, roll: 0.1 },
  { p: [-6.85, 5.74, 0.166], yaw: 1.4, size: 0.22, tint: 0xe6d2a4, roll: 0.32 },
  { p: [3.28, 5.72, 0.16], yaw: 4.35, size: 0.20, tint: 0xd0c090, roll: 0.18 },
];

export function buildLeaves() {
  const group = new THREE.Group();
  group.name = 'fx-leaves';
  const count = DRIFT.length + STILL.length;
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshBasicMaterial({
    map: makeLeafTexture(),
    transparent: false,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    color: 0xffffff,
    fog: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'wet-leaves';
  mesh.frustumCulled = false;
  mesh.userData.noOutline = true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(mesh);

  const c = new THREE.Color();
  DRIFT.forEach((l, i) => { c.setHex(l.tint); mesh.setColorAt(i, c); });
  STILL.forEach((l, i) => { c.setHex(l.tint); mesh.setColorAt(DRIFT.length + i, c); });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  // reusable temporaries (no per-frame allocation)
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const qYaw = new THREE.Quaternion();
  const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const qRoll = new THREE.Quaternion();
  const qTumble = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();
  const UP = new THREE.Vector3(0, 1, 0);
  const AXIS_X = new THREE.Vector3(1, 0, 0);
  const AXIS_Z = new THREE.Vector3(0, 0, 1);
  const rnd = mulberry32(0x1eaf);
  // deterministic little per-leaf phase offsets for the still leaves
  const stillPhase = STILL.map(() => rnd() * 6.28);

  // pose all leaves for time t (deterministic, closed-form; no per-frame allocation)
  function pose(t) {
    for (let i = 0; i < DRIFT.length; i++) {
      const l = DRIFT[i];
      const u = (((t + l.phase) % l.period) + l.period) % l.period / l.period;
      const s = THREE.MathUtils.clamp(u + 0.03 * Math.sin(u * Math.PI * 6.0 + l.phase), 0, 1);
      const dx = l.b[0] - l.a[0], dz = l.b[1] - l.a[1];
      const len = Math.hypot(dx, dz) || 1;
      const ux = dx / len, uz = dz / len;
      const sway = Math.sin(s * Math.PI * 2.0 + l.phase) * l.lat;
      const px = l.a[0] + dx * s - uz * sway;
      const pz = l.a[1] + dz * s + ux * sway;
      // gusts: hop higher in bursts, with the occasional tiny bounce
      const gust = 0.3 + 0.7 * Math.pow(Math.sin(s * Math.PI * 2.3 + l.phase * 0.7), 2);
      const hop = Math.abs(Math.sin(s * Math.PI * 4.0 + l.phase * 1.7)) * l.hop * gust;
      pos.set(px, l.ground + 0.010 + hop, pz);
      // fade in at the start and out at the end via scale
      const env = THREE.MathUtils.smoothstep(u, 0.0, 0.045) * (1.0 - THREE.MathUtils.smoothstep(u, 0.94, 1.0));
      const yaw = Math.atan2(-uz, ux) + 0.3 * Math.sin(s * Math.PI * 2.6 + l.phase);
      qYaw.setFromAxisAngle(UP, yaw);
      const roll = 0.32 + l.tumble * Math.sin(s * Math.PI * 6.0 + l.phase * 1.3) * (0.35 + 0.65 * gust);
      qRoll.setFromAxisAngle(AXIS_X, roll);
      qTumble.setFromAxisAngle(AXIS_Z, 0.25 * Math.sin(s * Math.PI * 3.0 + l.phase));
      quat.copy(qYaw).multiply(qFlat).multiply(qRoll).multiply(qTumble);
      const sc = l.size * env + 1e-5;
      scl.set(sc, sc, sc);
      mat4.compose(pos, quat, scl);
      mesh.setMatrixAt(i, mat4);
    }
    for (let j = 0; j < STILL.length; j++) {
      const l = STILL[j];
      const i = DRIFT.length + j;
      const ph = stillPhase[j];
      pos.set(l.p[0], l.p[1] + 0.008 + 0.004 * Math.sin(t * 1.1 + ph), l.p[2]);
      qYaw.setFromAxisAngle(UP, l.yaw + 0.06 * Math.sin(t * 0.7 + ph));
      qRoll.setFromAxisAngle(AXIS_X, l.roll + 0.08 * Math.sin(t * 1.4 + ph));
      qTumble.setFromAxisAngle(AXIS_Z, 0.1 * Math.sin(t * 0.9 + ph * 2.0));
      quat.copy(qYaw).multiply(qFlat).multiply(qRoll).multiply(qTumble);
      scl.set(l.size, l.size, l.size);
      mat4.compose(pos, quat, scl);
      mesh.setMatrixAt(i, mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  pose(0);

  return {
    group,
    count,
    update(t) { pose(t); },
  };
}
