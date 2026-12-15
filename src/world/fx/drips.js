import * as THREE from 'three';
import { mulberry32, createInstancedMesh, additiveMaterial, surfaceYAt } from './util.js';
import { makeCanvas } from '../../core/materials.js';

// ---------------------------------------------------------------------------
// Eave drips + impact FX.
//  - 18 hanging/falling drops along the canopy drip edge (z = 2.33, y = 2.60),
//    plus one from the blade sign and one from the canopy's left end; staggered
//    periods 1.6-4.5 s with a swell at the lip, gravity fall, splash crown and
//    two expanding ground rings per impact.
//  - A quiet ambient field of tiny rain-hit rings + crown sparkles over the
//    sidewalk, parking lot, road and far walks (the wet-road shader owns the
//    broad puddle ripples; these are the crisp local 'plip' accents).
// All motion is closed-form in t: no per-frame allocation, one draw call each.
// ---------------------------------------------------------------------------

const G = 9.0;
const HANG = 0.46;
const CROWN_DUR = 0.30;

// small additive splash crown sprite (white, alpha drives shape; tinted in shader)
function makeCrownTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.lineCap = 'round';
  const bx = 64, by = 117;
  const jets = [
    [-1.2, 14, 2.0], [-0.88, 21, 2.3], [-0.56, 27, 2.6], [-0.26, 32, 2.9],
    [0.0, 35, 3.1], [0.26, 31, 2.9], [0.56, 26, 2.6], [0.88, 20, 2.3], [1.2, 13, 2.0],
  ];
  for (const [ang, len, r] of jets) {
    const dx = Math.sin(ang), dy = Math.cos(ang);
    const sx = bx + dx * 4, sy = by - dy * 4;
    const tx = bx + dx * len * 0.92, ty = by - dy * len - 5;
    const gr = ctx.createLinearGradient(sx, sy, tx, ty);
    gr.addColorStop(0, 'rgba(255,255,255,0.10)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.72)');
    gr.addColorStop(1, 'rgba(255,255,255,0.96)');
    ctx.strokeStyle = gr;
    ctx.lineWidth = r * 0.85;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + tx) / 2 + dx * 5, (sy + ty) / 2 - 5, tx, ty);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath(); ctx.arc(tx, ty, r * 0.95, 0, Math.PI * 2); ctx.fill();
  }
  // low flash at the impact point
  const rg = ctx.createRadialGradient(bx, by - 2, 0, bx, by - 2, 28);
  rg.addColorStop(0, 'rgba(255,255,255,0.7)');
  rg.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg;
  ctx.beginPath(); ctx.ellipse(bx, by - 2, 25, 9, 0, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// ---- emitters along the canopy drip edge ---------------------------------
function buildEmitters() {
  const rnd = mulberry32(0xd21f5);
  const list = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const x = -6.42 + (i * 9.14) / (n - 1) + (rnd() - 0.5) * 0.28;
    const z = 2.33 + (rnd() - 0.5) * 0.03;
    const short = rnd() < 0.42;
    const period = short ? 1.65 + rnd() * 0.95 : 2.7 + rnd() * 1.8;
    list.push({
      x, z, startY: 2.60, ground: surfaceYAt(x, z), period,
      phase: rnd() * period, size: 0.88 + rnd() * 0.38, kind: 0,
    });
  }
  // blade-sign drip (bottom of the projecting sign, lands in the gap before the bins)
  {
    const x = 3.045, z = 1.33;
    const period = 2.9 + rnd() * 1.3;
    list.push({ x, z, startY: 2.86, ground: surfaceYAt(x, z), period, phase: rnd() * period, size: 0.92, kind: 1 });
  }
  // canopy left-end drip
  {
    const x = -7.95, z = 1.62;
    const period = 2.3 + rnd() * 1.5;
    list.push({ x, z, startY: 2.60, ground: surfaceYAt(x, z), period, phase: rnd() * period, size: 1.05, kind: 0 });
  }
  return list;
}

// ---- ambient rain-hit sparkles --------------------------------------------
function buildAmbient() {
  const rnd = mulberry32(0x5eed1);
  const rings = [];
  const crowns = [];
  const add = (x, z, ground) => {
    const period = 2.6 + rnd() * 3.8;
    const phase = rnd() * period;
    rings.push({
      x, y: ground + 0.012, z, period, phase, impact: 0,
      dur: 0.55 + rnd() * 0.30, maxR: 0.06 + rnd() * 0.06,
      width: 0.008 + rnd() * 0.006, alpha: 0.28 + rnd() * 0.22, delay: 0.0, kind: 1,
    });
    crowns.push({
      x, y: ground + 0.004, z, period, phase, impact: 0,
      dur: 0.22 + rnd() * 0.08, size: 0.075 + rnd() * 0.07,
      alpha: 0.50 + rnd() * 0.32, kind: 1,
    });
  };
  // front sidewalk (open to the sky, outside the dry canopy zone)
  for (let i = 0; i < 11; i++) add(-2.7 + rnd() * 5.6, 2.55 + rnd() * 3.2, 0.16);
  // right corner sidewalk (inside the rounded corner arc)
  let c = 0, guard = 0;
  while (c < 8 && guard++ < 80) {
    const x = 3.0 + rnd() * 2.55, z = 2.55 + rnd() * 2.9;
    if (surfaceYAt(x, z) !== 0.16) continue;
    add(x, z, 0.16);
    c++;
  }
  // parking asphalt, clear of the kei van and wheel stops
  c = 0; guard = 0;
  while (c < 8 && guard++ < 80) {
    const x = -8.5 + rnd() * 5.4, z = 2.5 + rnd() * 3.15;
    if (x > -8.3 && x < -6.5 && z > 2.2 && z < 5.8) continue;
    if (Math.hypot(x + 7.4, z - 2.62) < 0.45 || Math.hypot(x + 4.4, z - 2.62) < 0.45) continue;
    add(x, z, 0.166);
    c++;
  }
  // road in front and to the right (sparse; the wet shader owns broad ripples)
  for (let i = 0; i < 6; i++) add(-1.0 + rnd() * 9.6, 6.25 + rnd() * 4.15, 0.035);
  for (let i = 0; i < 3; i++) add(6.3 + rnd() * 4.0, 0.5 + rnd() * 5.1, 0.035);
  // far-side walk strips
  for (let i = 0; i < 4; i++) add(-7 + rnd() * 14, 10.98 + rnd() * 0.37, 0.16);
  for (let i = 0; i < 2; i++) add(10.98 + rnd() * 0.37, -5 + rnd() * 12, 0.16);
  return { rings, crowns };
}

// ---- droplets (falling + hanging) -----------------------------------------
const DROP_VERT = `
uniform float uTime;
attribute vec2 aCorner;
attribute vec3 aStart;
attribute vec4 aTiming; // ground y, period, phase, fall time
attribute vec4 aLook;   // size, brightness, seed, kind
varying vec2 vUv;
varying float vMode;
varying float vAlpha;
varying float vKind;
const float HANG = 0.46;
const float GRAV = 9.0;
void main() {
  float P = aTiming.y;
  float u = mod(uTime + aTiming.z, P);
  float T = aTiming.w;
  float sz = aLook.x;
  vec3 vpos;
  vec2 uv;
  float mode;
  float alpha;
  if (u < T) {
    // free fall with gravity; stretch with speed
    float dy = 0.5 * GRAV * u * u;
    float vel = GRAV * u;
    float yHead = aStart.y - dy;
    float len = 0.085 + 0.072 * vel;
    float halfW = 0.034 * sz;
    vec3 head = vec3(aStart.x, yHead, aStart.z);
    vec3 tail = head + vec3(0.0, len, 0.0);
    vec3 hv = (modelViewMatrix * vec4(head, 1.0)).xyz;
    vec3 tv = (modelViewMatrix * vec4(tail, 1.0)).xyz;
    vec3 axis = tv - hv;
    vec3 mid = (hv + tv) * 0.5;
    vec3 toCam = normalize(-mid);
    vec3 perp = cross(normalize(axis), toCam);
    float pl = length(perp);
    perp = pl > 1e-4 ? perp / pl : vec3(1.0, 0.0, 0.0);
    float along = aCorner.y * 0.5 + 0.5;
    vpos = mix(hv, tv, along) + perp * (aCorner.x * halfW);
    uv = vec2(aCorner.x, aCorner.y);
    mode = 0.0;
    alpha = smoothstep(0.0, 0.045, u) * (0.82 + 0.18 * clamp(vel / 5.0, 0.0, 1.0));
  } else if (u > P - HANG) {
    // bead swelling at the drip lip before release
    float b = (u - (P - HANG)) / HANG;
    float grow = smoothstep(0.0, 0.72, b);
    float s = sz * (0.55 + 0.45 * grow);
    float sway = 0.008 * sin(b * 9.0);
    vec3 center = vec3(aStart.x + sway, aStart.y - 0.030 * s - 0.006, aStart.z);
    float halfW = 0.034 * s;
    float halfH = 0.050 * s;
    vec3 cv = (modelViewMatrix * vec4(center, 1.0)).xyz;
    vpos = cv + vec3(aCorner.x * halfW, aCorner.y * halfH, 0.0);
    uv = vec2(aCorner.x, aCorner.y);
    mode = 1.0;
    alpha = smoothstep(0.0, 0.22, b) * 0.95;
  } else {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  gl_Position = projectionMatrix * vec4(vpos, 1.0);
  vUv = uv;
  vMode = mode;
  vAlpha = alpha * aLook.y;
  vKind = aLook.w;
}
`;

const DROP_FRAG = `
uniform vec3 uWarmCol;
uniform vec3 uCoolCol;
varying vec2 vUv;
varying float vMode;
varying float vAlpha;
varying float vKind;
void main() {
  vec3 baseCol = mix(uWarmCol, uCoolCol, step(0.5, vKind));
  float alpha;
  vec3 col;
  if (vMode < 0.5) {
    // falling teardrop: rounded head at the bottom, thin tapering tail above
    float s = vUv.x;
    float a = vUv.y * 0.5 + 0.5;
    float bulb = exp(-(s * s * 5.5 + (a - 0.16) * (a - 0.16) * 46.0));
    float tail = exp(-s * s * 11.0) * smoothstep(0.13, 0.30, a) * (1.0 - smoothstep(0.48, 1.0, a)) * 0.52;
    float spec = exp(-((s + 0.22) * (s + 0.22) * 18.0 + (a - 0.105) * (a - 0.105) * 75.0));
    alpha = (bulb * 0.95 + tail + spec * 0.85) * vAlpha;
    col = mix(baseCol, vec3(1.0), clamp(bulb * 0.35 + spec * 0.9, 0.0, 1.0));
  } else {
    // hanging bead: round with a top-left specular
    vec2 p = vec2(vUv.x, vUv.y * 1.42);
    float body = exp(-dot(p, p) * 2.6);
    float spec = exp(-((p.x + 0.32) * (p.x + 0.32) * 10.0 + (p.y - 0.30) * (p.y - 0.30) * 10.0));
    alpha = (body * 0.82 + spec * 0.95) * vAlpha;
    col = mix(baseCol, vec3(1.0), clamp(spec * 0.9 + body * 0.15, 0.0, 1.0));
  }
  gl_FragColor = vec4(col * alpha, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---- expanding impact rings (flat on the ground) ---------------------------
const RING_VERT = `
uniform float uTime;
attribute vec2 aCorner;
attribute vec3 aPos;
attribute vec4 aTiming; // period, phase, impactAt, duration
attribute vec4 aLook;   // max radius, thickness, alpha, delay
varying vec2 vUv;
varying float vP;
varying float vAlpha;
varying float vR;
varying float vW;
varying float vWarm;
void main() {
  float P = aTiming.x;
  float u = mod(uTime + aTiming.y, P);
  float rt = mod(u - aTiming.z - aLook.w, P);
  float isOn = step(rt, aTiming.w);
  float p = clamp(rt / aTiming.w, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - p, 2.3);
  float S = aLook.x * 1.2;
  vec3 wp = aPos + vec3(aCorner.x * S, 0.0, aCorner.y * S);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(wp, 1.0);
  vUv = aCorner;
  vP = p;
  vR = aLook.x * e / S;
  vW = aLook.y / S;
  vAlpha = aLook.z * isOn;
  vWarm = step(-7.8, aPos.x) * step(aPos.x, 3.2) * step(2.0, aPos.z) * step(aPos.z, 3.1);
}
`;

const RING_FRAG = `
uniform vec3 uCoolCol;
uniform vec3 uWarmCol;
varying vec2 vUv;
varying float vP;
varying float vAlpha;
varying float vR;
varying float vW;
varying float vWarm;
void main() {
  float d = length(vUv);
  float w = max(vW, 1e-4);
  float q = (d - vR) / w;
  float ring = exp(-q * q * 1.35);
  float q2 = (d - vR * 0.55) / w;
  float echo = exp(-q2 * q2 * 2.2) * 0.18;
  float flash = exp(-d * d * 12.0) * (1.0 - smoothstep(0.0, 0.16, vP)) * 0.28;
  float env = pow(clamp(1.0 - vP, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.08, vP);
  float a = (ring + echo + flash) * env * vAlpha;
  vec3 col = mix(uCoolCol, uWarmCol, vWarm * 0.55);
  gl_FragColor = vec4(col * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ---- splash crowns (billboarded sprite) -----------------------------------
const CROWN_VERT = `
uniform float uTime;
attribute vec2 aCorner;
attribute vec3 aPos;
attribute vec4 aTiming; // period, phase, impactAt, duration
attribute vec4 aLook;   // size, alpha, seed, kind
varying vec2 vUv;
varying float vP;
varying float vAlpha;
varying float vWarm;
void main() {
  float P = aTiming.x;
  float u = mod(uTime + aTiming.y, P);
  float rt = mod(u - aTiming.z, P);
  float isOn = step(rt, aTiming.w);
  float p = clamp(rt / aTiming.w, 0.0, 1.0);
  float size = aLook.x * (0.60 + 0.70 * p);
  vec3 c = aPos;
  c.y += size * 0.5 + 0.03 * p;
  vec3 cv = (modelViewMatrix * vec4(c, 1.0)).xyz;
  vec3 vpos = cv + vec3(aCorner.x * size * 0.5, aCorner.y * size * 0.5, 0.0);
  gl_Position = projectionMatrix * vec4(vpos, 1.0);
  vUv = aCorner * 0.5 + 0.5;
  vP = p;
  vAlpha = aLook.y * isOn;
  vWarm = step(-7.8, aPos.x) * step(aPos.x, 3.2) * step(2.0, aPos.z) * step(aPos.z, 3.1);
}
`;

const CROWN_FRAG = `
uniform sampler2D uMap;
uniform vec3 uCoolCol;
uniform vec3 uWarmCol;
varying vec2 vUv;
varying float vP;
varying float vAlpha;
varying float vWarm;
void main() {
  float a = texture2D(uMap, vUv).a;
  float env = smoothstep(0.0, 0.1, vP) * pow(1.0 - vP, 1.5);
  float alpha = a * vAlpha * env;
  vec3 col = mix(uCoolCol, uWarmCol, vWarm * 0.55);
  gl_FragColor = vec4(col * alpha, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function buildDrips() {
  const group = new THREE.Group();
  group.name = 'fx-drips';
  const emitters = buildEmitters();
  const ambient = buildAmbient();

  // --- droplets ---
  const nD = emitters.length;
  const dStart = new Float32Array(nD * 3);
  const dTiming = new Float32Array(nD * 4);
  const dLook = new Float32Array(nD * 4);
  const crownPos = [], crownTiming = [], crownLook = [];
  const ringPos = [], ringTiming = [], ringLook = [];

  const pushCrown = (x, y, z, period, phase, impact, dur, size, alpha, kind) => {
    crownPos.push(x, y, z);
    crownTiming.push(period, phase, impact, dur);
    crownLook.push(size, alpha, 0.0, kind);
  };
  const pushRing = (x, y, z, period, phase, impact, dur, maxR, width, alpha, delay, kind) => {
    ringPos.push(x, y, z);
    ringTiming.push(period, phase, impact, dur);
    ringLook.push(maxR, width, alpha, delay);
  };

  for (let i = 0; i < nD; i++) {
    const e = emitters[i];
    const fall = Math.sqrt((2 * (e.startY - e.ground)) / G);
    dStart.set([e.x, e.startY, e.z], i * 3);
    dTiming.set([e.ground, e.period, e.phase, fall], i * 4);
    dLook.set([e.size, 1.7, i * 0.37, e.kind], i * 4);
    // crown at the impact point
    const csize = 0.23 + 0.06 * e.size;
    pushCrown(e.x, e.ground + 0.004, e.z, e.period, e.phase, fall, CROWN_DUR, csize, 0.96, e.kind);
    // crisp outer ripple + a fainter trailing echo
    const r1 = 0.26 + 0.06 * e.size;
    pushRing(e.x, e.ground + 0.012, e.z, e.period, e.phase, fall, 1.05, r1, 0.022, 0.86, 0.0, e.kind);
    pushRing(e.x, e.ground + 0.012, e.z, e.period, e.phase, fall, 0.9, r1 * 0.62, 0.015, 0.42, 0.17, e.kind);
  }
  for (const a of ambient.rings) {
    pushRing(a.x, a.y, a.z, a.period, a.phase, a.impact, a.dur, a.maxR, a.width, a.alpha, a.delay, a.kind);
  }
  for (const a of ambient.crowns) {
    pushCrown(a.x, a.y, a.z, a.period, a.phase, a.impact, a.dur, a.size, a.alpha, a.kind);
  }

  const uTime = { value: 0 };
  const uCool = { value: new THREE.Color('#d7e8ff') };
  const uWarm = { value: new THREE.Color('#ffe2c2') };

  // droplets
  const dropMat = additiveMaterial(
    { uTime, uWarmCol: uWarm, uCoolCol: { value: new THREE.Color('#cfe3ff') } },
    DROP_VERT, DROP_FRAG,
  );
  const drops = createInstancedMesh(nD, [
    ['aStart', dStart, 3], ['aTiming', dTiming, 4], ['aLook', dLook, 4],
  ], dropMat, 'eave-drops');
  drops.renderOrder = 7;
  group.add(drops);

  // rings
  const ringMat = additiveMaterial(
    { uTime, uCoolCol: uCool, uWarmCol: uWarm },
    RING_VERT, RING_FRAG,
  );
  const rings = createInstancedMesh(ringPos.length / 3, [
    ['aPos', new Float32Array(ringPos), 3],
    ['aTiming', new Float32Array(ringTiming), 4],
    ['aLook', new Float32Array(ringLook), 4],
  ], ringMat, 'impact-rings');
  rings.renderOrder = 4;
  group.add(rings);

  // crowns
  const crownMat = additiveMaterial(
    { uTime, uMap: { value: makeCrownTexture() }, uCoolCol: uCool, uWarmCol: uWarm },
    CROWN_VERT, CROWN_FRAG,
  );
  const crowns = createInstancedMesh(crownPos.length / 3, [
    ['aPos', new Float32Array(crownPos), 3],
    ['aTiming', new Float32Array(crownTiming), 4],
    ['aLook', new Float32Array(crownLook), 4],
  ], crownMat, 'splash-crowns');
  crowns.renderOrder = 5;
  group.add(crowns);

  return {
    group,
    stats: { emitters: nD, rings: ringPos.length / 3, crowns: crownPos.length / 3 },
    update(t) {
      uTime.value = t;
      dropMat.uniforms.uTime.value = t;
      ringMat.uniforms.uTime.value = t;
      crownMat.uniforms.uTime.value = t;
    },
  };
}
