import * as THREE from 'three';
import { mulberry32, createInstancedMesh, additiveMaterial, WIND } from './util.js';

// ---------------------------------------------------------------------------
// Rain streaks — two layered instanced billboard fields (far fine / near long).
// A single vertex shader loops each streak deterministically from t; the
// fragment shader shapes a bright-headed tapered stroke and tints it by nearby
// light (warm storefront, vending machines, streetlamp) so the rain glows where
// the scene glows. Additive, depth-tested, no depth write.
// ---------------------------------------------------------------------------

// Volumes where rain must not fall: [x0, x1, y1, z0, z1]. Everything below y1
// inside the x/z footprint is masked out (store interior, under-canopy dry zone,
// blade sign, vending machines, van, recycle bins, post box, notice board).
const RAIN_MASKS = [
  [-7.62, 2.62, 3.60, -6.62, 0.82],   // store volume (walls / roof / interior)
  [-7.96, 2.96, 2.68, 0.80, 2.38],    // canopy + dry zone beneath it
  [2.84, 3.20, 5.30, 0.82, 1.42],     // projecting blade sign
  [2.60, 3.70, 2.02, -1.50, 1.14],    // vending machines
  [-8.20, -6.60, 1.88, 2.28, 5.76],   // kei van
  [2.60, 3.96, 1.30, 1.48, 2.10],     // recycling station
  [5.10, 5.62, 1.45, 0.20, 0.72],     // post box
  [-10.55, -8.60, 2.38, 0.45, 2.05],  // notice board
];

function maskGLSL() {
  let s = 'float rainMask(vec3 wp) {\n  float m = 1.0;\n  if (wp.y < 0.085) m = 0.0;\n';
  for (const [x0, x1, y1, z0, z1] of RAIN_MASKS) {
    s += '  if (wp.x > ' + x0.toFixed(2) + ' && wp.x < ' + x1.toFixed(2) + ' && wp.z > ' + z0.toFixed(2) + ' && wp.z < ' + z1.toFixed(2) + ' && wp.y < ' + y1.toFixed(2) + ') m = 0.0;\n';
  }
  s += '  return m;\n}';
  return s;
}

const VERT = `
uniform float uTime;
uniform vec2 uWind;
attribute vec2 aCorner;
attribute vec3 aBase;      // x, top y, z
attribute vec4 aParams;    // fall speed, length, half width, brightness
attribute vec2 aSeed;      // phase, per-streak variation
varying vec2 vUv;
varying vec3 vWorld;
varying float vBright;
void main() {
  float span = aBase.y - 0.085;
  float fall = mod(aParams.x * uTime + aSeed.x, span);
  float yHead = aBase.y - fall;
  vec3 head = vec3(aBase.x, yHead, aBase.z);
  vec3 dir = normalize(vec3(-uWind.x, 1.0, -uWind.y));
  vec3 tail = head + dir * aParams.y;
  vec3 hv = (modelViewMatrix * vec4(head, 1.0)).xyz;
  vec3 tv = (modelViewMatrix * vec4(tail, 1.0)).xyz;
  vec3 axis = tv - hv;
  vec3 mid = (hv + tv) * 0.5;
  vec3 toCam = normalize(-mid);
  vec3 perp = cross(normalize(axis), toCam);
  float pl = length(perp);
  perp = pl > 1e-4 ? perp / pl : vec3(1.0, 0.0, 0.0);
  float along = aCorner.y * 0.5 + 0.5;
  float dist = length(mid);
  float prox = smoothstep(0.9, 3.4, dist);
  float halfW = min(aParams.z, dist * 0.0062);
  vec3 vpos = mix(hv, tv, along) + perp * (aCorner.x * halfW);
  gl_Position = projectionMatrix * vec4(vpos, 1.0);
  vUv = vec2(aCorner.x, along);
  vWorld = mix(head, tail, along);
  // thin out and soften streaks high in the sky so the backdrop stays calm
  float hFade = 1.0 - 0.62 * smoothstep(5.6, 12.6, yHead);
  vBright = aParams.w * aSeed.y * prox * hFade;
}
`;

const FRAG = `
uniform float uOpacity;
uniform vec3 uColor;
uniform vec3 uWarm;
varying vec2 vUv;
varying vec3 vWorld;
varying float vBright;
${maskGLSL()}
void main() {
  if (rainMask(vWorld) < 0.5) discard;
  float s = vUv.x;
  float a = vUv.y;
  // thin bright core + soft halo; bright rounded head at the bottom, tail fades up
  float core = exp(-s * s * 7.0);
  float halo = exp(-s * s * 1.9);
  float fade = smoothstep(0.0, 0.14, a) * (1.0 - smoothstep(0.34, 1.0, a));
  float streak = (core * 0.95 + halo * 0.30) * fade;
  // pick up local light: warm shopfront, vending machines, amber streetlamp
  vec3 wp = vWorld;
  vec3 d1 = wp - vec3(-2.6, 2.4, 2.4);
  float warm = exp(-(d1.x * d1.x / 38.0 + d1.y * d1.y / 9.0 + d1.z * d1.z / 15.0));
  vec3 d2 = wp - vec3(3.75, 1.35, 0.0);
  float vend = exp(-(d2.x * d2.x / 5.0 + d2.y * d2.y / 4.0 + d2.z * d2.z / 4.5));
  vec3 d3 = wp - vec3(-9.4, 4.3, 3.0);
  float lamp = exp(-(d3.x * d3.x / 6.0 + d3.y * d3.y / 5.0 + d3.z * d3.z / 6.0));
  vec3 tint = uColor + uWarm * (warm * 1.6 + vend * 1.25 + lamp * 1.55);
  float alpha = streak * vBright * uOpacity;
  gl_FragColor = vec4(tint * alpha, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// Far layer: fine, wide coverage, fills the dark sky and the whole diorama.
// Near layer: fewer, longer, brighter streaks biased toward the camera side.
const LAYERS = [
  { name: 'rain-far', count: 1320, seed: 0x51a7, near: false, opacity: 0.84 },
  { name: 'rain-near', count: 340, seed: 0xb0b1, near: true, opacity: 0.92 },
];

function buildLayer(spec) {
  const rnd = mulberry32(spec.seed);
  const n = spec.count;
  const base = new Float32Array(n * 3);
  const params = new Float32Array(n * 4);
  const seeds = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    let x, z;
    if (spec.near) {
      // bias toward the front-right (camera side) so the near layer reads in the hero view
      x = -11.2 + 22.6 * Math.pow(rnd(), 0.7);
      z = -11.2 + 22.6 * Math.pow(rnd(), 0.66);
    } else {
      x = -11.45 + 22.9 * rnd();
      z = -11.45 + 22.9 * rnd();
    }
    const yTop = spec.near ? 2.6 + rnd() * 9.0 : 4.8 + rnd() * 8.4;
    base[i * 3] = x;
    base[i * 3 + 1] = yTop;
    base[i * 3 + 2] = z;
    params[i * 4] = spec.near ? 8.0 + rnd() * 3.4 : 6.2 + rnd() * 3.4;        // fall speed m/s
    params[i * 4 + 1] = spec.near ? 0.55 + rnd() * 0.34 : 0.24 + rnd() * 0.30; // streak length m
    params[i * 4 + 2] = spec.near ? 0.010 + rnd() * 0.008 : 0.0058 + rnd() * 0.0055; // half width m
    params[i * 4 + 3] = spec.near ? 0.40 + rnd() * 0.32 : 0.25 + rnd() * 0.26; // brightness
    seeds[i * 2] = rnd() * 30.0;
    seeds[i * 2 + 1] = 0.72 + rnd() * 0.56;
  }
  const mat = additiveMaterial(
    {
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(WIND.x, WIND.z) },
      uOpacity: { value: spec.opacity },
      uColor: { value: new THREE.Color('#a9c6ff') },
      uWarm: { value: new THREE.Color('#ffc590') },
    },
    VERT,
    FRAG,
  );
  const mesh = createInstancedMesh(n, [
    ['aBase', base, 3],
    ['aParams', params, 4],
    ['aSeed', seeds, 2],
  ], mat, spec.name);
  mesh.renderOrder = 9;
  return { mesh, mat };
}

export function buildRain() {
  const group = new THREE.Group();
  group.name = 'fx-rain';
  const layers = LAYERS.map((spec) => {
    const l = buildLayer(spec);
    group.add(l.mesh);
    return l;
  });
  return {
    group,
    update(t) {
      for (const l of layers) l.mat.uniforms.uTime.value = t;
    },
  };
}
