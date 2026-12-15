import * as THREE from 'three';
import { WORLD } from '../../core/layout.js';

// ---------------------------------------------------------------------------
// Shared helpers for the atmosphere FX module (rain / drips / glass / steam / leaves).
// Everything here is deterministic: each system owns a seeded PRNG stream and
// animates purely from `t`, so a screenshot at a given time is reproducible.
// ---------------------------------------------------------------------------

/** Small fast deterministic PRNG (mulberry32). Returns floats in [0,1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Global wind: horizontal drift of a falling drop per metre of fall.
// +x leans rain to the right in the hero view; the small -z pushes it around the corner.
export const WIND = { x: 0.21, z: -0.05 };

// One shared unit quad for every instanced billboard: aCorner = (side, along) in [-1, 1].
export function createInstancedMesh(count, attrs, material, name) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('aCorner', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [key, array, size] of attrs) {
    geo.setAttribute(key, new THREE.InstancedBufferAttribute(array, size));
  }
  geo.instanceCount = count;
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.name = name;
  mesh.userData.noOutline = true;
  return mesh;
}

/** Additive, depth-tested, depth-writing-off shader material for luminous FX. */
export function additiveMaterial(uniforms, vertexShader, fragmentShader, side = THREE.DoubleSide) {
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    side,
  });
  return mat;
}

// Approximate walking-surface height at a world (x,z) position. Mirrors the
// authoritative ground plan in DESIGN.md so splash rings sit on the right slab.
export function surfaceYAt(x, z) {
  if (x >= -8.9 && x <= -2.9 && z >= 2.2 && z <= 5.9) return WORLD.lotY; // parking overlay
  if (x <= 3.8 && z <= 6.0) return WORLD.walkY;
  if (z <= 3.8 && x <= 6.0) return WORLD.walkY;
  if (x > 3.8 && z > 3.8) {
    const dx = x - 3.8, dz = z - 3.8;
    if (dx * dx + dz * dz <= 2.2 * 2.2) return WORLD.walkY;
  }
  if (z >= 10.9 || x >= 10.9) return WORLD.walkY; // far-side sidewalks
  return WORLD.roadY;
}

// Shared GLSL: hashes and a compact 3-octave value-noise fbm (used by steam/mist).
export const GLSL_NOISE = `
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
`;
