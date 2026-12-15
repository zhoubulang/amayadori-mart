// Single source of truth for interior fixture placement (world metres).
// Interior clear: x -7.38..2.38, z -6.38..0.58, floor y=0.30, ceiling y=3.02.
export const PLAN = {
  floor: { x0: -7.38, x1: 2.38, z0: -6.38, z1: 0.58 },
  floorY: 0.30,
  ceilY: 3.02,

  // ---- front zone (z 0.58 .. -2.12) ----
  mags: { x0: -7.20, x1: -2.48, z0: 0.20, z1: 0.565 },
  freezer: { x0: -2.28, x1: -0.96, z0: 0.03, z1: 0.57, topY: 1.17 },
  promo: { x0: -0.80, x1: -0.14, z0: 0.17, z1: 0.56 },
  basket: { x: 0.39, z: 0.41 },
  mat: { x0: 0.68, x1: 2.06, z0: 0.03, z1: 0.55 },

  // ---- central gondolas (run along Z, endcaps face +Z) ----
  gondolaW: 0.64,
  gondolaZ0: -4.95, // back end
  gondolaZ1: -2.52, // endcap starts
  endZ: -2.12, // front face of endcap
  gondolas: [
    { id: 'A', cx: -5.43, cat: 'snack',  name: 'お菓子',   en: 'SNACKS',      pop: '新発売',   popSub: '雨の日のおやつ', col: '#ffb347' },
    { id: 'B', cx: -3.83, cat: 'noodle', name: 'カップ麺', en: 'NOODLES',     pop: '人気No.1', popSub: 'あったか一杯',   col: '#ff7a5c' },
    { id: 'C', cx: -2.23, cat: 'daily',  name: '日用品',   en: 'DAILY GOODS', pop: 'スイーツ',  popSub: 'あまい幸せ',     col: '#ff9ec0' },
  ],

  // ---- back wall ----
  cooler: { x0: -5.42, x1: -0.78, z0: -6.36, z1: -5.79, y0: 0.30, y1: 2.36, hx0: -5.44, hx1: -0.76, hy0: 2.38, hy1: 2.80, doors: 6 },
  alcohol: { x0: -7.30, x1: -5.60, z0: -6.36, z1: -5.84, y1: 1.96, hy0: 1.99, hy1: 2.31 },
  bread: { x0: -0.62, x1: 0.32, z0: -6.36, z1: -5.86, y1: 1.92 },
  lockers: { x0: 0.42, x1: 1.26, z0: -6.36, z1: -5.96, y1: 2.12 },
  staffDoor: { x0: 1.38, x1: 2.18, y0: 0.30, y1: 2.34, z: -6.34 },

  // ---- left wall ----
  chiller: {
    x0: -7.36, x1: -6.72, z0: -5.60, z1: -1.55,
    bays: [
      { key: 'onigiri', name: 'おにぎり', en: 'ONIGIRI' },
      { key: 'onigiri', name: 'おにぎり', en: 'ONIGIRI' },
      { key: 'bento',   name: 'お弁当',   en: 'BENTO' },
      { key: 'sandwich', name: 'サンド',  en: 'SANDWICH' },
      { key: 'salad',   name: 'サラダ',   en: 'SALAD' },
      { key: 'dessert', name: 'デザート', en: 'DESSERT' },
    ],
  },
  atm: { x0: -7.36, x1: -6.80, z0: -1.36, z1: -0.78, h: 1.56 },
  copier: { x0: -7.36, x1: -6.80, z0: -0.74, z1: -0.10, h: 1.04 },

  // ---- right wall / counter ----
  counter: { x0: 1.75, x1: 2.36, z0: -3.90, z1: -0.55, topY: 1.25 },
  cigs: { x: 2.29, z0: -3.86, z1: -0.64, y0: 1.42, y1: 2.30, hy0: 2.33, hy1: 2.57 },

  // counter station centres (z along counter)
  oden: { x: 2.06, z: -0.89 },
  warmer: { x: 2.07, z: -1.53 },
  register: { x: 2.04, z: -2.20 },
  coffee: { x: 2.06, z: -2.86 },
  coffeeCups: { x: 2.06, z: -3.28 },
  bags: { x: 2.06, z: -3.65 },

  steam: {
    oden: [2.06, 1.44, -0.89],
    coffee: [2.06, 1.86, -2.86],
  },

  // ---- hanging signs (double sided, face +-Z) ----
  hangSigns: [
    { x: -5.43, z: -2.03, y: 2.46, id: 'snack' },
    { x: -3.83, z: -2.03, y: 2.46, id: 'noodle' },
    { x: -2.23, z: -2.03, y: 2.46, id: 'daily' },
    { x: -6.52, z: -1.95, y: 2.47, id: 'deli' },
    { x: 1.20, z: -1.02, y: 2.46, id: 'oden' },
    { x: 1.20, z: -2.42, y: 2.46, id: 'register' },
    { x: 1.20, z: -3.12, y: 2.46, id: 'coffee' },
    { x: -2.9, z: -5.45, y: 2.46, id: 'drink' },
  ],

  // ---- ceiling lights (world coords) ----
  strips: {
    rows: [-5.95, -3.45, -0.95, 1.55],
    zs: [-0.95, -2.85, -4.75],
    len: 1.30, w: 0.14,
  },
  downlights: [
    [-6.62, -0.30], [-6.62, -2.25], [-6.62, -4.20], [-6.62, -5.85],
    [-4.70, -1.90], [-4.70, -3.80], [-4.70, -5.70],
    [-2.20, -0.40], [-2.20, -2.20], [-2.20, -4.00], [-2.20, -5.80],
    [0.30, -0.45], [0.30, -2.35], [0.30, -4.30],
    [2.04, -0.40], [2.04, -1.90], [2.04, -3.50], [2.04, -5.40],
  ],

  // warm interior point lights: [x,y,z,intensity,distance]
  lights: [
    [-5.20, 2.78, -2.60, 4.2, 10],
    [-1.70, 2.78, -2.70, 4.8, 11],
    [0.95, 2.78, -1.50, 4.5, 10],
    [1.55, 2.72, -3.30, 3.0, 8],
  ],
  coolLight: [-3.05, 2.20, -4.90, 2.4, 5.0],
};

// deterministic pseudo random helper used by art + placement
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
