import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function createPostFX(renderer, scene, camera, opts = {}) {
  // Operate the whole post chain in integer device pixels. The canvas drawing buffer is
  // always integer (e.g. 390×844 @ DPR 1.75 → 682×1477); using CSS sizes × fractional DPR
  // would make the composer target / bloom buffers 682.5 px wide and diverge from the canvas.
  const bw = Math.max(1, renderer.domElement.width);
  const bh = Math.max(1, renderer.domElement.height);
  const rt = new THREE.WebGLRenderTarget(bw, bh, {
    type: THREE.HalfFloatType,
    samples: 4,
    depthBuffer: true,
    stencilBuffer: false,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloom = new UnrealBloomPass(new THREE.Vector2(bw, bh), opts.bloomStrength ?? 0.42, opts.bloomRadius ?? 0.62, opts.bloomThreshold ?? 0.82);
  composer.addPass(bloom);

  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uExposure: { value: opts.exposure ?? 1.08 },
      uBloomMix: { value: 0.0 },
      uVignette: { value: opts.vignette ?? 0.42 },
      uGrain: { value: opts.grain ?? 0.024 },
      uSaturation: { value: opts.saturation ?? 1.1 },
    },
    vertexShader: [
      'varying vec2 vUv;',
      'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D tDiffuse;',
      'uniform float uTime, uExposure, uVignette, uGrain, uSaturation;',
      'varying vec2 vUv;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }',
      'vec3 aces(vec3 x) {',
      '  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;',
      '  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);',
      '}',
      'vec3 linToSrgb(vec3 c) {',
      '  return mix(1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308)));',
      '}',
      'void main() {',
      '  vec2 uv = vUv;',
      '  vec2 d = uv - 0.5;',
      '  float r2 = dot(d, d);',
      '  vec2 ca = d * r2 * 0.0032;',
      '  vec3 col;',
      '  col.r = texture2D(tDiffuse, uv + ca).r;',
      '  col.g = texture2D(tDiffuse, uv).g;',
      '  col.b = texture2D(tDiffuse, uv - ca).b;',
      '  col = max(col, 0.0) * uExposure;',
      '  col = aces(col);',
      '  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));',
      '  col = mix(vec3(l), col, uSaturation);',
      '  col += vec3(-0.010, -0.004, 0.016) * (1.0 - smoothstep(0.0, 0.38, l));',
      '  col += vec3(0.020, 0.009, -0.010) * smoothstep(0.55, 1.0, l);',
      '  col = clamp(col, 0.0, 1.0);',
      '  col = mix(col, col * col * (3.0 - 2.0 * col), 0.16);',
      '  float vig = smoothstep(1.0, 0.28, length(d * vec2(1.0, 1.04)) * 1.28);',
      '  col *= mix(1.0, vig, uVignette);',
      '  col = linToSrgb(col);',
      '  float g = hash(gl_FragCoord.xy + vec2(uTime * 37.0, uTime * 19.0)) - 0.5;',
      '  col += g * uGrain * (1.0 - 0.4 * l);',
      '  col += (hash(gl_FragCoord.xy * 1.37 + 5.0) - 0.5) / 255.0;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  grade.material.toneMapped = false;
  grade.renderToScreen = true;
  composer.addPass(grade);

  // Size every pass from the renderer's integer drawing buffer. EffectComposer.setSize
  // propagates the size to RenderPass / UnrealBloomPass / grade, so do NOT resize bloom
  // separately with CSS pixels (that made bloom 390×844 on a 682×1477 canvas at DPR 1.75).
  function setSize() {
    const w = Math.max(1, renderer.domElement.width);
    const h = Math.max(1, renderer.domElement.height);
    composer.setPixelRatio(1);
    composer.setSize(w, h);
  }
  composer.setSize(bw, bh);
  function render(t) {
    grade.uniforms.uTime.value = t;
    composer.render();
  }
  return {
    composer, renderPass, bloom, grade, setSize, render,
    setExposure(v) { grade.uniforms.uExposure.value = v; },
    setBloom(strength, radius, threshold) { bloom.strength = strength; bloom.radius = radius; bloom.threshold = threshold; },
  };
}