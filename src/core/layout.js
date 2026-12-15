// Authoritative world layout & anchors. All units are metres, world space, Y up.
export const WORLD = {
  half: 11.5,
  slabHalf: 12.08,
  rimWidth: 0.58,
  slabTopY: 0.0,
  slabThickness: 1.55,
  roadY: 0.035,
  walkY: 0.16,
  lotY: 0.166,
  curbY: 0.19,
  roadInner: 6.0,
  roadFar: 10.9,
  cornerR: 2.2,
  cornerCx: 3.8,
  cornerCz: 3.8,
  crossFront: { x0: -0.2, x1: 2.8, z0: 6.25, z1: 10.65 },
  crossRight: { x0: 6.25, x1: 10.65, z0: 1.0, z1: 3.6 },
  parking: { x0: -8.9, x1: -2.9, xm: -5.9, z0: 2.2, z1: 5.9 },
};

export const STORE = {
  x0: -7.6, x1: 2.6, z0: -6.6, z1: 0.8,
  wallT: 0.22,
  ix0: -7.38, ix1: 2.38, iz0: -6.38, iz1: 0.58,
  floorY: 0.30,
  ceilY: 3.02,
  glassY0: 0.58, glassY1: 2.58,
  glassZ: 0.735,
  doorX0: 0.62, doorX1: 2.12,
  doorY0: 0.30, doorY1: 2.50,
  canopyY: 2.66, canopyX0: -7.9, canopyX1: 2.9, canopyZ1: 2.28,
  signY0: 2.72, signY1: 3.62, signX0: -7.85, signX1: 2.85, signZ: 0.98,
  roofY: 3.55, parapetY: 3.86,
  blade: { x: 3.02, z0: 0.86, z1: 1.38, y0: 2.85, y1: 5.25 },
  backDoor: { x0: -6.2, x1: -5.3, z: -6.6 },
};

// Fixed front panes (x0,x1) for glass rain overlay & facade framing.
export const GLASS = {
  z: 0.735, y0: 0.58, y1: 2.58,
  panes: [
    { x0: -7.30, x1: -5.48 },
    { x0: -5.48, x1: -3.66 },
    { x0: -3.66, x1: -1.84 },
    { x0: -1.84, x1: -0.02 },
    { x0: -0.02, x1: 0.52 },
    { x0: 2.14, x1: 2.34 },
  ],
  door: { x0: 0.62, x1: 2.12, panelW: 0.75 },
};

export const ANCHORS = {
  poleA: { x: 5.70, z: 4.35 },
  poleB: { x: -10.65, z: 5.38 },
  poleC: { x: 4.95, z: -10.35 },
  streetlamp: { x: -10.55, z: 2.95 },
  trafficSignal: { x: 11.16, z: -4.1 },
  vendingA: { x: 3.24, z: -0.85, face: 1 },
  vendingB: { x: 3.24, z: 0.50, face: 1 },
  recycle: { x: 3.27, z: 1.78 },
  cat: { x: 4.35, z: 1.82 },
  bicycle: { x: -1.65, z: 1.72 },
  umbrellaStand: { x: 0.22, z: 1.28 },
  doormat: { x0: 0.68, x1: 2.06, z0: 0.84, z1: 1.92 },
  noticeBoard: { x: -9.55, z: 1.25, yaw: 0.42 },
  car: { x: -7.4, z: 4.0 },
  wheelStops: [ { x: -7.4, z: 2.62 }, { x: -4.4, z: 2.62 } ],
  postbox: { x: 5.35, z: 0.45 },
  acUnits: [ { x: -8.05, z: -3.35 }, { x: -8.05, z: -4.55 } ],
};