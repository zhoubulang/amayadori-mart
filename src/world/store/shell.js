// Building shell: walls, plinths, skins, parapet caps, downspouts, wall-mounted
// services, side lightboxes and the back service door.
import * as THREE from 'three';
import { toon, basic, glow, makeGlowSprite } from '../../core/materials.js';
import { addBox, addBoxC, addCyl, addPlane, addRod, M } from './common.js';

const X0 = -7.6, X1 = 2.6, Z0 = -6.6, Z1 = 0.8;
const Y_WALK = 0.16, Y_ROOF = 3.55, Y_PARA = 3.86;
const LAMP_GLOW = glow('#ffd79a', 2.2);

// ---------- small reusable wall fixtures ----------
function wallLouver(parent, mat, side, a0, a1, y0, y1) {
  if (side === 'left') {
    addBox(parent, M.metalDark, -7.668, -7.60, y0 - 0.045, y1 + 0.045, a0 - 0.045, a1 + 0.045, { outline: 0.85 });
    addPlane(parent, mat, a1 - a0, y1 - y0, -7.675, (y0 + y1) / 2, (a0 + a1) / 2, '-x');
  } else if (side === 'right') {
    addBox(parent, M.metalDark, 2.60, 2.668, y0 - 0.045, y1 + 0.045, a0 - 0.045, a1 + 0.045, { outline: 0.85 });
    addPlane(parent, mat, a1 - a0, y1 - y0, 2.675, (y0 + y1) / 2, (a0 + a1) / 2, '+x');
  } else {
    addBox(parent, M.metalDark, a0 - 0.045, a1 + 0.045, y0 - 0.045, y1 + 0.045, -6.668, -6.60, { outline: 0.85 });
    addPlane(parent, mat, a1 - a0, y1 - y0, (a0 + a1) / 2, (y0 + y1) / 2, -6.675, '-z');
  }
}

function wallMeter(parent, mat, side, a0, a1, y0, y1) {
  if (side === 'left') {
    addBox(parent, M.metalDark, -7.69, -7.60, y0, y1, a0, a1, { outline: 0.9 });
    addPlane(parent, mat, a1 - a0 - 0.05, y1 - y0 - 0.06, -7.694, (y0 + y1) / 2, (a0 + a1) / 2, '-x');
  } else if (side === 'right') {
    addBox(parent, M.metalDark, 2.60, 2.69, y0, y1, a0, a1, { outline: 0.9 });
    addPlane(parent, mat, a1 - a0 - 0.05, y1 - y0 - 0.06, 2.694, (y0 + y1) / 2, (a0 + a1) / 2, '+x');
  } else {
    addBox(parent, M.metalDark, a0, a1, y0, y1, -6.69, -6.60, { outline: 0.9 });
    addPlane(parent, mat, a1 - a0 - 0.05, y1 - y0 - 0.06, (a0 + a1) / 2, (y0 + y1) / 2, -6.694, '-z');
  }
}

function wallWarmWindow(parent, mat, side, a0, a1, y0, y1) {
  if (side === 'left') {
    addBox(parent, M.tealDeep, -7.655, -7.60, y0 - 0.06, y1 + 0.06, a0 - 0.06, a1 + 0.06, { outline: 1.0 });
    addPlane(parent, mat, a1 - a0, y1 - y0, -7.66, (y0 + y1) / 2, (a0 + a1) / 2, '-x');
    addBox(parent, M.creamDeep, -7.70, -7.59, y0 - 0.10, y0 - 0.055, a0 - 0.10, a1 + 0.10, { noOutline: true });
  } else if (side === 'right') {
    addBox(parent, M.tealDeep, 2.60, 2.655, y0 - 0.06, y1 + 0.06, a0 - 0.06, a1 + 0.06, { outline: 1.0 });
    addPlane(parent, mat, a1 - a0, y1 - y0, 2.66, (y0 + y1) / 2, (a0 + a1) / 2, '+x');
    addBox(parent, M.creamDeep, 2.59, 2.70, y0 - 0.10, y0 - 0.055, a0 - 0.10, a1 + 0.10, { noOutline: true });
  } else {
    addBox(parent, M.tealDeep, a0 - 0.06, a1 + 0.06, y0 - 0.06, y1 + 0.06, -6.655, -6.60, { outline: 1.0 });
    addPlane(parent, mat, a1 - a0, y1 - y0, (a0 + a1) / 2, (y0 + y1) / 2, -6.66, '-z');
    addBox(parent, M.creamDeep, a0 - 0.10, a1 + 0.10, y0 - 0.10, y0 - 0.055, -6.70, -6.59, { noOutline: true });
  }
}

function bulkheadLamp(parent, side, a, y) {
  const col = LAMP_GLOW;
  if (side === 'left') {
    addBox(parent, M.tealDark, -7.71, -7.60, y - 0.13, y + 0.13, a - 0.13, a + 0.13, { outline: 0.8 });
    addBox(parent, col, -7.745, -7.705, y - 0.075, y + 0.075, a - 0.085, a + 0.085, { noOutline: true });
    addBox(parent, M.frame, -7.77, -7.74, y - 0.10, y + 0.10, a - 0.015, a + 0.015, { noOutline: true });
    for (const dy of [-0.07, 0.07]) addBox(parent, M.frame, -7.765, -7.745, y + dy - 0.01, y + dy + 0.01, a - 0.10, a + 0.10, { noOutline: true });
    const sp = makeGlowSprite('#ffd79a', 1.55, 0.42, { position: [-7.86, y, a] });
    parent.add(sp);
  } else if (side === 'right') {
    addBox(parent, M.tealDark, 2.60, 2.71, y - 0.13, y + 0.13, a - 0.13, a + 0.13, { outline: 0.8 });
    addBox(parent, col, 2.705, 2.745, y - 0.075, y + 0.075, a - 0.085, a + 0.085, { noOutline: true });
    addBox(parent, M.frame, 2.74, 2.77, y - 0.10, y + 0.10, a - 0.015, a + 0.015, { noOutline: true });
    for (const dy of [-0.07, 0.07]) addBox(parent, M.frame, 2.745, 2.765, y + dy - 0.01, y + dy + 0.01, a - 0.10, a + 0.10, { noOutline: true });
    const sp = makeGlowSprite('#ffd79a', 1.55, 0.44, { position: [2.86, y, a] });
    parent.add(sp);
  } else {
    addBox(parent, M.tealDark, a - 0.13, a + 0.13, y - 0.13, y + 0.13, -6.71, -6.60, { outline: 0.8 });
    addBox(parent, col, a - 0.085, a + 0.085, y - 0.075, y + 0.075, -6.745, -6.705, { noOutline: true });
    addBox(parent, M.frame, a - 0.015, a + 0.015, y - 0.10, y + 0.10, -6.77, -6.74, { noOutline: true });
    for (const dy of [-0.07, 0.07]) addBox(parent, M.frame, a - 0.10, a + 0.10, y + dy - 0.01, y + dy + 0.01, -6.765, -6.745, { noOutline: true });
    const sp = makeGlowSprite('#ffd79a', 1.55, 0.44, { position: [a, y, -6.86] });
    parent.add(sp);
  }
}

function downspout(parent, side, pos) {
  const pm = M.tealDeep;
  if (side === 'back') {
    const x = pos, z = -6.70;
    addCyl(parent, pm, 0.055, 3.56, x, 2.02, z, { outline: 0.85 });
    addBox(parent, pm, x - 0.085, x + 0.085, 3.68, 3.87, -6.79, -6.62, { outline: 0.85 });
    addBox(parent, pm, x - 0.065, x + 0.065, 0.86, 3.72, -6.75, -6.64, { noOutline: true });
    addCyl(parent, pm, 0.062, 0.26, x, 0.225, -6.81, { axis: 'z', outline: 0.8 });
    for (const y of [1.2, 2.5]) addBox(parent, M.metalDark, x - 0.075, x + 0.075, y - 0.03, y + 0.03, -6.74, -6.59, { noOutline: true });
    addBox(parent, M.metalDark, x - 0.075, x + 0.075, 3.56, 3.62, -6.74, -6.59, { noOutline: true });
  } else {
    const left = side === 'left';
    const x = left ? -7.70 : 2.70;
    const z = pos;
    addCyl(parent, pm, 0.055, 3.56, x, 2.02, z, { outline: 0.85 });
    const hx0 = left ? -7.79 : 2.61, hx1 = left ? -7.61 : 2.79;
    addBox(parent, pm, hx0, hx1, 3.68, 3.87, z - 0.085, z + 0.085, { outline: 0.85 });
    // elbow shoe at the bottom, turned toward the front
    addBox(parent, pm, x - 0.06, x + 0.06, 0.86, 3.72, z - 0.055, z + 0.055, { noOutline: true });
    addCyl(parent, pm, 0.062, 0.24, x, 0.225, z + 0.16, { axis: 'z', outline: 0.8 });
    for (const y of [1.2, 2.5]) addBox(parent, M.metalDark, left ? -7.75 : 2.60, left ? -7.60 : 2.75, y - 0.03, y + 0.03, z - 0.075, z + 0.075, { noOutline: true });
    addBox(parent, M.metalDark, left ? -7.75 : 2.60, left ? -7.60 : 2.75, 3.57, 3.63, z - 0.075, z + 0.075, { noOutline: true });
  }
}

// ===========================================================================
export function buildShell(group, T) {
  const g = group;
  const matLeftSkin = toon('#ffffff', { map: T.leftSkin });
  const matRightSkin = toon('#ffffff', { map: T.rightSkin });
  const matBackSkin = toon('#ffffff', { map: T.backSkin });
  const matLouver = basic('#ffffff', { map: T.louver });
  const matMeter = basic('#ffffff', { map: T.meter });
  const matWindow = basic('#ffffff', { map: T.windowWarm });
  const matWindowDim = basic('#8d97a2', { map: T.windowWarm });
  const matSideR = basic('#ffffff', { map: T.sideSignRight });
  const matSideL = basic('#ffffff', { map: T.sideSignLeft });
  const matStaff = basic('#ffffff', { map: T.staffPlate });
  const matService = basic('#ffffff', { map: T.servicePlate });

  // ---------- main wall boxes ----------
  addBox(g, M.wall, X0, X0 + 0.22, Y_WALK, Y_PARA, Z0, Z1, { outline: 1.35, name: 'wall-left' });
  addBox(g, M.wall, X1 - 0.22, X1, Y_WALK, Y_PARA, Z0, Z1, { outline: 1.35, name: 'wall-right' });
  addBox(g, M.wall, X0, X1, Y_WALK, Y_PARA, Z0, Z0 + 0.22, { outline: 1.35, name: 'wall-back' });
  addBox(g, M.wall, X0, X1, 2.58, Y_PARA, 0.58, Z1, { outline: 1.35, name: 'wall-front-upper' });
  addBox(g, M.wall, X0, -7.30, 0.58, 2.58, 0.58, Z1, { outline: 1.35, name: 'pier-front-left' });

  // ---------- facade skins (cream, seams, trim, wet streaks) ----------
  addPlane(g, matLeftSkin, 7.4, 3.26, -7.604, 2.23, -2.9, '-x');
  addPlane(g, matRightSkin, 7.4, 3.26, 2.604, 2.23, -2.9, '+x');
  addPlane(g, matBackSkin, 10.2, 3.26, -2.5, 2.23, -6.604, '-z');

  // ---------- teal plinth wrapping the sides/back ----------
  addBox(g, M.tealDeep, -7.645, -7.60, Y_WALK, 0.60, Z0 - 0.03, Z1 + 0.02, { outline: 1.1 });
  addBox(g, M.tealDeep, 2.60, 2.645, Y_WALK, 0.60, Z0 - 0.03, Z1 + 0.02, { outline: 1.1 });
  addBox(g, M.tealDeep, -7.645, 2.645, Y_WALK, 0.60, Z0 - 0.045, -6.60, { outline: 1.1 });
  // darker kick strip at the very bottom
  addBox(g, M.tealDark, -7.67, -7.645, Y_WALK, 0.25, Z0 - 0.05, Z1 + 0.04, { noOutline: true });
  addBox(g, M.tealDark, 2.645, 2.67, Y_WALK, 0.25, Z0 - 0.05, Z1 + 0.04, { noOutline: true });
  addBox(g, M.tealDark, -7.67, 2.67, Y_WALK, 0.25, Z0 - 0.06, -6.645, { noOutline: true });

  // ---------- parapet coping (wraps the whole roof) ----------
  addBox(g, M.tealDeep, -7.69, 2.69, Y_PARA, 3.93, 0.48, 0.92, { outline: 1.3 });
  addBox(g, M.tealDeep, -7.69, 2.69, Y_PARA, 3.93, -6.72, -6.28, { outline: 1.3 });
  addBox(g, M.tealDeep, -7.69, -7.28, Y_PARA, 3.93, -6.72, 0.92, { outline: 1.3 });
  addBox(g, M.tealDeep, 2.28, 2.69, Y_PARA, 3.93, -6.72, 0.92, { outline: 1.3 });
  // thin cream reveal under coping on the visible front strip
  addBox(g, M.cream, -7.66, 2.66, 3.80, 3.855, 0.775, 0.83, { noOutline: true });
  // coral pinstripe on the front coping lip
  addBox(g, M.coral, -7.60, 2.60, 3.862, 3.885, 0.92, 0.925, { noOutline: true });

  // ---------- front-left corner detail ----------
  // slim corner trim at the outer corner + dark frame post at the glass edge
  addBox(g, M.tealDeep, -7.64, -7.57, 0.58, 2.60, 0.78, 0.87, { outline: 0.85 });
  addBox(g, M.frame, -7.36, -7.28, 0.16, 2.60, 0.72, 0.88, { outline: 0.9 });
  addBox(g, M.tealDeep, -7.37, -7.27, 0.16, 0.58, 0.72, 0.89, { outline: 0.85 });
  addBox(g, M.cream, -7.37, -7.27, 0.55, 0.585, 0.885, 0.892, { noOutline: true });

  // ---------- front-right corner post ----------
  addBox(g, M.wall, 2.36, 2.63, 0.58, Y_PARA, 0.58, 0.90, { outline: 1.35, name: 'pier-front-right' });
  addBox(g, M.tealDeep, 2.36, 2.64, 0.16, 0.36, 0.58, 0.92, { outline: 1.15 });
  addBox(g, M.teal, 2.36, 2.63, 0.36, 0.58, 0.58, 0.90, { outline: 1.0 });
  addBox(g, M.cream, 2.39, 2.60, 0.545, 0.578, 0.895, 0.902, { noOutline: true });
  addBox(g, M.coral, 2.39, 2.60, 0.372, 0.392, 0.895, 0.902, { noOutline: true });
  // coral inlay stripe on the corner post face
  addBox(g, M.coral, 2.555, 2.60, 0.68, 2.50, 0.895, 0.905, { noOutline: true });
  addBox(g, M.teal, 2.47, 2.50, 0.72, 2.42, 0.895, 0.905, { noOutline: true });
  // small round badge on the post
  addCyl(g, M.tealDeep, 0.085, 0.03, 2.50, 1.78, 0.912, { axis: 'z', outline: 0.7 });
  addCyl(g, M.coral, 0.062, 0.034, 2.50, 1.78, 0.914, { axis: 'z', noOutline: true });
  addCyl(g, M.cream, 0.022, 0.038, 2.50, 1.79, 0.916, { axis: 'z', noOutline: true });

  // ---------- front kick plinths (left of the door & right of the door) ----------
  addBox(g, M.teal, -7.60, 0.62, 0.16, 0.58, 0.58, 0.80, { outline: 1.2, name: 'kick-left' });
  addBox(g, M.tealDark, -7.63, 0.64, 0.16, 0.34, 0.60, 0.82, { outline: 1.1 });
  addBox(g, M.teal, 2.12, 2.36, 0.16, 0.58, 0.58, 0.80, { outline: 1.0, name: 'kick-right' });
  addBox(g, M.tealDark, 2.10, 2.37, 0.16, 0.34, 0.60, 0.82, { outline: 0.9 });
  // teal brand band planes on the kick
  const matKick = basic('#ffffff', { map: T.kickBand });
  addPlane(g, matKick, 8.08, 0.215, -3.49, 0.448, 0.803, '+z', { renderOrder: 1 });
  // little trims on the right kick
  addBox(g, M.cream, 2.15, 2.34, 0.40, 0.425, 0.802, 0.808, { noOutline: true });
  addBox(g, M.coral, 2.15, 2.34, 0.535, 0.553, 0.802, 0.808, { noOutline: true });
  addBox(g, M.cream, 2.15, 2.34, 0.365, 0.38, 0.802, 0.808, { noOutline: true });

  // ==========================================================================
  // LEFT WALL
  // ==========================================================================
  // downspouts at front corner & back corner
  downspout(g, 'left', 0.64);
  downspout(g, 'left', -6.40);
  // side lightbox sign
  addBox(g, M.tealDeep, -7.675, -7.60, 2.80, 3.62, -0.95, 0.51, { outline: 1.0 });
  addBox(g, M.tealDark, -7.72, -7.58, 3.62, 3.68, -0.99, 0.55, { outline: 0.9 });
  addBox(g, M.tealDark, -7.72, -7.58, 2.74, 2.80, -0.99, 0.55, { outline: 0.9 });
  addPlane(g, matSideL, 1.40, 0.76, -7.678, 3.21, -0.22, '-x');
  // louver vent
  wallLouver(g, matLouver, 'left', -1.96, -1.14, 2.04, 2.56);
  // meter + conduit
  wallMeter(g, matMeter, 'left', -1.08, -0.70, 1.22, 1.68);
  addCyl(g, M.metalDark, 0.024, 3.22, -7.665, 2.39, -1.16, { outline: 0.7 });
  addCyl(g, M.metalDark, 0.024, 0.68, -7.665, 0.90, -1.16, { noOutline: true });
  addBox(g, M.metalDark, -7.70, -7.60, 3.62, 3.78, -1.27, -1.05, { outline: 0.7 });
  for (const y of [1.95, 2.95]) addBox(g, M.metalDark, -7.71, -7.60, y - 0.025, y + 0.025, -1.20, -1.12, { noOutline: true });
  // horizontal conduit run high on the wall
  addCyl(g, M.metalDark, 0.019, 4.2, -7.655, 3.36, -3.32, { axis: 'z', outline: 0.6 });
  for (const z of [-4.8, -2.0]) addBox(g, M.metalDark, -7.69, -7.60, 3.33, 3.39, z - 0.045, z + 0.045, { noOutline: true });
  // warm staff-room window + wall lamp + exhaust pipe
  wallWarmWindow(g, matWindow, 'left', -5.96, -5.26, 2.08, 2.76);
  bulkheadLamp(g, 'left', -2.62, 2.52);
  addCyl(g, M.metalDark, 0.038, 0.92, -7.665, 3.20, -4.05, { outline: 0.7 });
  addCyl(g, M.metalDark, 0.075, 0.07, -7.665, 3.68, -4.05, { noOutline: true });
  addBox(g, M.metalDark, -7.70, -7.60, 2.72, 2.78, -4.11, -3.99, { noOutline: true });

  // ==========================================================================
  // RIGHT WALL
  // ==========================================================================
  downspout(g, 'right', -6.40);
  // big side lightbox sign
  addBox(g, M.tealDeep, 2.60, 2.675, 2.78, 3.66, -2.75, -0.25, { outline: 1.0 });
  addBox(g, M.tealDark, 2.58, 2.72, 3.66, 3.72, -2.79, -0.21, { outline: 0.9 });
  addBox(g, M.tealDark, 2.58, 2.72, 2.72, 2.78, -2.79, -0.21, { outline: 0.9 });
  addPlane(g, matSideR, 2.40, 0.82, 2.678, 3.22, -1.50, '+x');
  // louver, meter + conduit, warm window, lamp
  wallLouver(g, matLouver, 'right', -4.55, -3.75, 2.04, 2.56);
  wallMeter(g, matMeter, 'right', -5.07, -4.67, 1.22, 1.68);
  addCyl(g, M.metalDark, 0.024, 3.22, 2.665, 2.39, -4.87, { outline: 0.7 });
  addCyl(g, M.metalDark, 0.024, 0.68, 2.665, 0.90, -4.87, { noOutline: true });
  addBox(g, M.metalDark, 2.60, 2.70, 3.62, 3.78, -4.98, -4.76, { outline: 0.7 });
  for (const y of [1.95, 2.95]) addBox(g, M.metalDark, 2.60, 2.71, y - 0.025, y + 0.025, -4.91, -4.83, { noOutline: true });
  wallWarmWindow(g, matWindow, 'right', -6.02, -5.36, 2.08, 2.76);
  bulkheadLamp(g, 'right', -3.15, 2.52);
  // horizontal conduit run
  addCyl(g, M.metalDark, 0.019, 1.9, 2.655, 3.36, -3.85, { axis: 'z', outline: 0.6 });
  addBox(g, M.metalDark, 2.60, 2.69, 3.33, 3.39, -4.72, -4.62, { noOutline: true });
  addBox(g, M.metalDark, 2.60, 2.69, 3.33, 3.39, -2.86, -2.76, { noOutline: true });

  // ==========================================================================
  // BACK WALL + SERVICE DOOR
  // ==========================================================================
  downspout(g, 'back', 2.42);
  // back door assembly (x -6.2..-5.3)
  const doorX0 = -6.20, doorX1 = -5.30, doorCX = -5.75;
  // concrete step
  addBox(g, M.concrete, -6.38, -5.12, Y_WALK, 0.21, -7.02, -6.60, { outline: 0.9, name: 'back-step' });
  addBox(g, M.concreteDark, -6.38, -5.12, 0.21, 0.225, -7.02, -6.60, { noOutline: true });
  // steel frame: jambs + header (the leaf sits inside, recessed behind the frame face)
  addBox(g, M.frame, doorX0 - 0.085, doorX0 + 0.03, 0.21, 2.38, -6.70, -6.60, { outline: 1.0, name: 'back-door-jamb-l' });
  addBox(g, M.frame, doorX1 - 0.03, doorX1 + 0.085, 0.21, 2.38, -6.70, -6.60, { outline: 1.0, name: 'back-door-jamb-r' });
  addBox(g, M.frame, doorX0 - 0.085, doorX1 + 0.085, 2.29, 2.38, -6.70, -6.60, { outline: 1.0, name: 'back-door-head' });
  // leaf (front face z=-6.675, recessed 25 mm behind the frame face)
  addBox(g, M.doorSteel, doorX0 + 0.025, doorX1 - 0.025, 0.245, 2.30, -6.675, -6.61, { outline: 0.9, name: 'back-door-leaf' });
  // kick plate, mid rail
  addBox(g, M.metal, doorX0 + 0.045, doorX1 - 0.045, 0.27, 0.60, -6.688, -6.675, { noOutline: true });
  addBox(g, M.doorSteelDark, doorX0 + 0.035, doorX1 - 0.035, 1.00, 1.07, -6.684, -6.675, { noOutline: true });
  // small frosted window with teal bezel
  addBox(g, M.tealDark, -6.04, -5.56, 1.39, 1.91, -6.690, -6.674, { noOutline: true });
  addPlane(g, matWindowDim, 0.40, 0.44, -5.80, 1.65, -6.692, '-z');
  // lever handle + plate
  addBox(g, M.metalLight, -5.47, -5.37, 0.92, 1.10, -6.694, -6.675, { noOutline: true });
  addBox(g, M.metalLight, -5.60, -5.42, 1.00, 1.045, -6.716, -6.692, { noOutline: true });
  addCyl(g, M.metalLight, 0.022, 0.05, -5.59, 1.02, -6.71, { axis: 'x', noOutline: true });
  // hinges
  for (const y of [0.56, 1.28, 2.00]) addBox(g, M.metalDark, doorX0 + 0.028, doorX0 + 0.085, y - 0.055, y + 0.055, -6.696, -6.675, { noOutline: true });
  // door closer
  addBox(g, M.metalDark, -5.60, -5.35, 2.13, 2.27, -6.72, -6.675, { noOutline: true });
  addRod(g, M.metalLight, [-5.58, 2.19, -6.72], [-5.38, 2.08, -6.72], 0.012, { noOutline: true });
  // STAFF ONLY plate + small brand chip + threshold
  addPlane(g, matStaff, 0.34, 0.125, -5.84, 1.20, -6.696, '-z');
  addBox(g, M.coral, -5.53, -5.41, 1.30, 1.40, -6.694, -6.678, { noOutline: true });
  addCyl(g, M.cream, 0.018, 0.012, -5.47, 1.35, -6.698, { axis: 'z', noOutline: true });
  addBox(g, M.metalDark, doorX0 + 0.02, doorX1 - 0.02, 0.225, 0.255, -6.69, -6.63, { noOutline: true });

  // hood + brackets + lamp
  addBox(g, M.tealDeep, -6.48, -5.04, 2.42, 2.49, -7.00, -6.58, { outline: 0.9 });
  addBox(g, M.teal, -6.48, -5.04, 2.40, 2.50, -7.04, -6.98, { noOutline: true });
  addBox(g, M.coral, -6.30, -5.22, 2.492, 2.502, -6.97, -6.79, { noOutline: true });
  addRod(g, M.frame, [-6.38, 2.82, -6.60], [-6.38, 2.50, -6.95], 0.016, { outline: 0.7 });
  addRod(g, M.frame, [-5.14, 2.82, -6.60], [-5.14, 2.50, -6.95], 0.016, { outline: 0.7 });
  addBox(g, M.metalDark, -5.86, -5.64, 2.355, 2.42, -6.86, -6.68, { noOutline: true });
  addCyl(g, glow('#ffe0a8', 2.6), 0.075, 0.035, doorCX, 2.34, -6.77, { noOutline: true });
  addBox(g, M.metalDark, -5.91, -5.59, 2.30, 2.335, -6.80, -6.74, { noOutline: true });
  const hoodGlow = makeGlowSprite('#ffd79a', 1.55, 0.46, { position: [doorCX, 2.30, -6.84] });
  g.add(hoodGlow);
  // hood lamp point light (modest, warms the door + back lot without blowing out the wall)
  const hoodLight = new THREE.PointLight(0xffd0a0, 2.1, 4.6, 2.0);
  hoodLight.position.set(doorCX, 2.10, -7.10);
  g.add(hoodLight);
  // service plate above hood
  addBox(g, M.tealDeep, -6.10, -5.40, 2.56, 2.78, -6.63, -6.60, { outline: 0.9 });
  addPlane(g, matService, 0.62, 0.165, doorCX, 2.67, -6.634, '-z');

  // back wall services
  wallLouver(g, matLouver, 'back', -2.08, -1.24, 2.04, 2.56);
  wallLouver(g, matLouver, 'back', -4.27, -3.75, 2.36, 2.86);
  wallMeter(g, matMeter, 'back', -4.97, -4.57, 1.22, 1.68);
  addCyl(g, M.metalDark, 0.024, 3.22, -4.77, 2.39, -6.665, { outline: 0.7 });
  addCyl(g, M.metalDark, 0.024, 0.68, -4.77, 0.90, -6.665, { noOutline: true });
  addBox(g, M.metalDark, -4.88, -4.66, 3.62, 3.78, -6.70, -6.60, { outline: 0.7 });
  for (const y of [1.95, 2.95]) addBox(g, M.metalDark, -4.81, -4.73, y - 0.025, y + 0.025, -6.71, -6.60, { noOutline: true });
  // conduit along the back wall
  addCyl(g, M.metalDark, 0.019, 6.6, -1.47, 3.36, -6.655, { axis: 'x', outline: 0.6 });
  addBox(g, M.metalDark, -2.9, -2.82, 3.33, 3.39, -6.69, -6.60, { noOutline: true });
  addBox(g, M.metalDark, 0.4, 0.48, 3.33, 3.39, -6.69, -6.60, { noOutline: true });
  wallWarmWindow(g, matWindow, 'back', 0.48, 1.18, 2.08, 2.76);
  bulkheadLamp(g, 'back', 2.06, 2.62);

  // ---------- grounding AO strips along the base of the walls ----------
  // soft dark contact along the back and left/right walls; front gets a canopy AO
  // (kept in front.js for the storefront)
  return g;
}
