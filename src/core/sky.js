import * as THREE from 'three';

/** Deep night studio dome: indigo sky with soft teal/magenta horizon glow. Rendered behind everything, reflected in the wet road. */
export function createSky() {
  const geo = new THREE.SphereGeometry(90, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    vertexShader: [
      'varying vec3 vWorld;',
      'void main() {',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vWorld = wp.xyz;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vWorld;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      'float noise(vec2 p) {',
      '  vec2 i = floor(p); vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'void main() {',
      '  vec3 d = normalize(vWorld);',
      '  float h = d.y;',
      '  vec3 zenith = vec3(0.0005, 0.0009, 0.0027);',
      '  vec3 mid = vec3(0.0014, 0.0025, 0.0065);',
      '  vec3 horizon = vec3(0.0036, 0.0064, 0.0148);',
      '  vec3 low = vec3(0.0007, 0.0011, 0.0026);',
      '  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.32, h));',
      '  col = mix(col, zenith, smoothstep(0.28, 0.92, h));',
      '  col = mix(col, low, smoothstep(0.0, -0.55, h));',
      '  // glow behind the store, soft teal + a hint of warm magenta from the town',
      '  vec3 g1dir = normalize(vec3(-0.58, 0.14, -0.72));',
      '  float g1 = pow(max(dot(d, g1dir), 0.0), 4.6);',
      '  col += vec3(0.006, 0.022, 0.034) * g1;',
      '  vec3 g2dir = normalize(vec3(0.72, 0.10, -0.36));',
      '  float g2 = pow(max(dot(d, g2dir), 0.0), 5.4);',
      '  col += vec3(0.022, 0.007, 0.014) * g2;',
      '  vec3 g3dir = normalize(vec3(-0.25, 0.06, 0.92));',
      '  float g3 = pow(max(dot(d, g3dir), 0.0), 5.0);',
      '  col += vec3(0.0025, 0.006, 0.011) * g3;',
      '  // very soft cloud haze bands',
      '  float n = noise(d.xz * 4.5 + d.y * 2.0) * 0.6 + noise(d.xz * 9.0 + 7.3) * 0.4;',
      '  col += vec3(0.0035, 0.006, 0.013) * smoothstep(0.45, 0.95, n) * smoothstep(0.72, 0.12, abs(h - 0.28));',
      '  // dim distant bokeh dust; kept abstract so it stays a studio backdrop',
      '  float dust = 0.0;',
      '  for (int i = 0; i < 2; i++) {',
      '    vec2 q = d.xz * (12.0 + float(i) * 14.0) + d.y * 3.0;',
      '    vec2 id = floor(q); vec2 f = fract(q) - 0.5;',
      '    float hh = hash(id + float(i) * 7.0);',
      '    if (hh > 0.85) {',
      '      vec2 off = (vec2(hash(id + 3.1), hash(id + 8.7)) - 0.5) * 0.7;',
      '      float r = length(f - off);',
      '      dust += smoothstep(0.08, 0.0, r) * (0.35 + 0.65 * hash(id + 1.3)) * smoothstep(0.42, 0.05, abs(h));',
      '    }',
      '  }',
      '  col += vec3(0.07, 0.09, 0.14) * dust * 0.16;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sky';
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  mesh.userData.noOutline = true;
  mesh.userData.isSky = true;
  return mesh;
}