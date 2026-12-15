import * as THREE from 'three';
import { GLASS } from '../../core/layout.js';
import { GLSL_NOISE } from './util.js';

// ---------------------------------------------------------------------------
// Rain on glass — a single overlay plane just in front of the fixed front panes
// (z = 0.78, in front of the store glass at 0.735; door panels are skipped).
// Fully procedural and deterministic:
//  - jittered static beads that swell/fade over slow lifecycles, each with a
//    cool refractive body, a tiny top-left glint and a lower-right light crescent;
//  - a few sliding drops per pane tracing a wavy path down the glass, leaving a
//    broken, fading wet trail and a bright head.
// Blending is premultiplied-style custom (One / OneMinusSrcAlpha): the overlay
// both adds glints (HDR, feeds bloom) and lays down a thin cool veil so droplets
// stay readable over the bright warm interior without fogging it.
// ---------------------------------------------------------------------------

const OVERLAY_Z = 0.78;
const PANE_SEEDS = [1.37, 2.91, 4.73, 6.19, 7.83, 9.41];

function buildPaneGeometry() {
  const pos = [], uv = [], pane = [], idx = [];
  const y0 = GLASS.y0, y1 = GLASS.y1;
  GLASS.panes.forEach((p, i) => {
    const w = p.x1 - p.x0, h = y1 - y0;
    const base = pos.length / 3;
    pos.push(p.x0, y0, OVERLAY_Z, p.x1, y0, OVERLAY_Z, p.x1, y1, OVERLAY_Z, p.x0, y1, OVERLAY_Z);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    for (let k = 0; k < 4; k++) pane.push(w, h, PANE_SEEDS[i], 0);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aPane', new THREE.Float32BufferAttribute(pane, 4));
  geo.setIndex(idx);
  return geo;
}

const VERT = `
attribute vec4 aPane; // pane width (m), height (m), seed, unused
varying vec2 vM;
varying float vSeed;
varying float vW;
void main() {
  vM = uv * aPane.xy;
  vSeed = aPane.z;
  vW = aPane.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = `
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uHi;
uniform vec3 uTint;
uniform float uAdd;
uniform float uVeil;
varying vec2 vM;
varying float vSeed;
varying float vW;
${GLSL_NOISE}
const float CELL = 0.155;
const float TAU = 6.2831853;
float runnerX(float y, float yStart, float x0, float amp, float w, float ph) {
  float d = yStart - y;
  return x0 + amp * sin(d * w + ph) + 0.010 * sin(y * 11.0 + ph * 2.1);
}
void main() {
  vec3 add = vec3(0.0); // premultiplied additive light
  float occ = 0.0;      // cool refractive veil (attenuates what is behind)

  // ---------- static beads, one jittered candidate per grid cell ----------
  vec2 g = vM / CELL;
  vec2 ci = floor(g);
  vec2 cf = fract(g) - 0.5;
  vec2 lm = cf * CELL;
  float h1 = hash21(ci + vec2(vSeed * 13.7, vSeed * 5.3));
  float h2 = hash21(ci + vec2(vSeed * 3.1 + 7.7, vSeed * 9.4 + 2.2));
  float h3 = hash21(ci + vec2(vSeed * 7.3 + 1.4, vSeed * 2.6 + 8.8));
  float h4 = hash21(ci + vec2(vSeed * 4.9 + 11.2, vSeed * 6.1 + 4.6));
  if (h1 < 0.62) {
    vec2 off = (vec2(h2, h3) - 0.5) * 0.50;
    vec2 ctr = off * CELL;
    float rad = 0.0075 + 0.030 * h4 * h4;
    float life = fract(uTime * (0.045 + h2 * 0.05) + h3 * 9.0 + h4 * 5.0 + vSeed * 0.37);
    float presence = smoothstep(0.0, 0.10, life) * (1.0 - smoothstep(0.84, 1.0, life));
    vec2 d = lm - ctr;
    float q = length(d) / rad;
    if (q < 1.0) {
      float mask = smoothstep(1.0, 0.72, q);
      vec2 hl = (d - vec2(-rad * 0.34, rad * 0.36)) / (rad * 0.32);
      float spec = exp(-dot(hl, hl) * 1.25);
      float rq = (q - 0.86) / 0.13;
      float band = exp(-rq * rq);
      vec2 nd = d / max(length(d), 1e-4);
      float crescent = band * max(0.0, dot(nd, vec2(0.62, -0.78))) * 0.55;
      float tw = 0.74 + 0.26 * sin(uTime * (0.5 + h2 * 1.2) + h3 * 31.0);
      float env = presence * tw * (0.60 + 0.40 * h4);
      // lens body: soft cool veil + a touch of rim light; glint is HDR white
      occ += (mask * 0.40 + crescent * 0.85) * env;
      add += mix(uColor, uHi, clamp(spec * 0.9 + crescent * 0.5, 0.0, 1.0)) * (spec * 2.6 + crescent * 0.9 + mask * 0.16) * env;
    }
  }

  // ---------- sliding drops + wet trails ----------
  int maxRunners = vW < 1.0 ? 1 : 5;
  for (int k = 0; k < 5; k++) {
    if (k >= maxRunners) break;
    float fk = float(k);
    float hs = hash11(vSeed * 3.9 + fk * 7.13 + 1.31);
    float hx = hash11(vSeed * 5.3 + fk * 3.71 + 9.2);
    float hsp = hash11(vSeed * 2.7 + fk * 11.3 + 4.4);
    float hph = hash11(vSeed * 8.1 + fk * 5.57 + 2.6);
    float period = 6.5 + hsp * 8.5;
    float tt = mod(uTime * (0.62 + 0.3 * hsp) + hph * period, period);
    float travel = period * 0.74;
    if (tt > travel) continue;
    float prog = tt / travel;
    float x0 = 0.18 + hx * max(vW - 0.36, 0.05);
    float yStart = 1.70 + 0.26 * hs;
    float yEnd = 0.12 + 0.14 * hs;
    float headY = yStart - (yStart - yEnd) * pow(prog, 1.35);
    float amp = 0.010 + 0.030 * hash11(fk * 3.3 + vSeed * 1.7);
    float wf = 1.2 + 1.6 * hash11(fk * 5.1 + vSeed * 2.9);
    float ph = TAU * hs;
    float trailLen = 0.32 + 0.58 * hs;
    float env = smoothstep(0.0, 0.07, prog) * (1.0 - smoothstep(0.9, 1.0, prog));

    float xHead = runnerX(headY, yStart, x0, amp, wf, ph);
    vec2 hd = vec2(vM.x - xHead, vM.y - headY);
    float rHead = 0.019 + 0.009 * hs;
    float hq = length(hd) / rHead;
    if (hq < 2.0) {
      float m = smoothstep(1.0, 0.62, hq);
      vec2 hh = (hd - vec2(-rHead * 0.3, rHead * 0.36)) / (rHead * 0.36);
      float sp = exp(-dot(hh, hh) * 1.1);
      float bx = hd.x / 0.05;
      float by = (hd.y - rHead * 1.2) / 0.09;
      float bulge = exp(-(bx * bx * 5.0 + by * by * 3.0)) * 0.32;
      float aura = exp(-hq * hq * 0.42) * 0.22;
      occ += m * 0.50 * env;
      add += mix(uColor, uHi, clamp(sp * 0.9 + bulge * 0.4 + aura * 0.4, 0.0, 1.0)) * (sp * 2.6 + bulge * 1.0 + aura * 0.7 + m * 0.10) * env;
    }
    if (vM.y > headY && vM.y < headY + trailLen) {
      float yy = vM.y;
      float px = runnerX(yy, yStart, x0, amp, wf, ph);
      float dx = vM.x - px;
      float ty = (yy - headY) / trailLen;
      float fade = exp(-ty * 2.9) * (1.0 - smoothstep(0.72, 1.0, ty));
      float width = 0.012 + 0.005 * hs;
      float along = exp(-(dx * dx) / (width * width));
      float beads = 0.60 + 0.40 * sin(yy * 46.0 + ph * 4.0 + uTime * 1.4);
      float trail = along * fade * beads * env;
      occ += trail * 0.55;
      add += uColor * trail * 1.85;
    }
  }

  occ = clamp(occ * uVeil, 0.0, 0.88);
  vec3 rgb = add * uAdd + uTint * occ;
  gl_FragColor = vec4(rgb, occ);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function buildGlassRain() {
  const group = new THREE.Group();
  group.name = 'fx-glass-rain';
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#d6e9ff') },
    uHi: { value: new THREE.Color('#ffffff') },
    uTint: { value: new THREE.Color('#5f8cb4') },
    uAdd: { value: 1.8 },
    uVeil: { value: 1.45 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    // premultiplied output: add glints + lay a cool veil over whatever is behind
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  const mesh = new THREE.Mesh(buildPaneGeometry(), mat);
  mesh.name = 'glass-rain-overlay';
  mesh.renderOrder = 8;
  mesh.userData.noOutline = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  return {
    group,
    mesh,
    update(t) { uniforms.uTime.value = t; },
  };
}
