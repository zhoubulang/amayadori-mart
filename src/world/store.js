// 雨宿りマート — hero store module (building shell, storefront, signs, doors).
// Write scope: src/world/store.js + src/world/store/**. Interior fixtures live in interior.js.
import * as THREE from 'three';
import {
  makeGlassTextures, makeKickBandTexture, makeLeftSkinTexture, makeRightSkinTexture, makeBackSkinTexture,
  makeCanopyTopTexture, makeRoofTexture, makeDoormatTexture, makeSideSignTexture, makeAcTopTexture,
  makeAcSideTexture, makeLouverTexture, makeMeterTexture, makeWindowWarmTexture, makeStepWarnTexture,
  makeCableTrayTexture,
} from './store/textures.js';
import { makeStickerTextures, makeDoorDecalTexture, makeStaffPlateTexture, makeServicePlateTexture } from './store/stickers.js';
import { buildShell } from './store/shell.js';
import { buildRoof } from './store/roof.js';
import { buildFront } from './store/front.js';
import { buildSigns } from './store/signs.js';
import { bakeStatic } from './store/bake.js';
import { DOOR, doorStateAt, fasciaFlickerAt, bladeFlickerAt } from './store/anim.js';

export function buildStore() {
  const group = new THREE.Group();
  group.name = 'store';

  // ---- all Canvas2D textures (generated once at build time) ----
  const glass = makeGlassTextures();
  const T = {
    glassA: glass.a,
    glassB: glass.b,
    kickBand: makeKickBandTexture(),
    leftSkin: makeLeftSkinTexture(),
    rightSkin: makeRightSkinTexture(),
    backSkin: makeBackSkinTexture(),
    canopyTop: makeCanopyTopTexture(),
    roof: makeRoofTexture(),
    doormat: makeDoormatTexture(),
    sideSignRight: makeSideSignTexture('right'),
    sideSignLeft: makeSideSignTexture('left'),
    acTop: makeAcTopTexture(),
    acSide: makeAcSideTexture(),
    louver: makeLouverTexture(),
    meter: makeMeterTexture(),
    windowWarm: makeWindowWarmTexture(),
    stepWarn: makeStepWarnTexture(),
    cableTray: makeCableTrayTexture(),
    panes: makeStickerTextures(),
    doorDecal: makeDoorDecalTexture(),
    staffPlate: makeStaffPlateTexture(),
    servicePlate: makeServicePlateTexture(),
  };

  // ---- build sub-assemblies ----
  buildShell(group, T);
  buildRoof(group, T);
  const front = buildFront(group, T);
  const signs = buildSigns(group, T);

  // Collapse static opaque geometry into a few merged draw calls (doors, LEDs,
  // signs, glass, decals and sprites stay separate).
  bakeStatic(group);

  // ---- deterministic animation state (curves live in store/anim.js) ----
  const ledRed = new THREE.Color('#ff5040').multiplyScalar(2.0);
  const ledGreen = new THREE.Color('#5dffa0').multiplyScalar(2.0);
  const BLADE_GLOW_OP = 0.085;
  const BLADE_GLOW2_OP = 0.06;
  let ledState = -1;

  function update(t, dt) {
    // ---------- automatic sliding doors (closed -> open 1.4 s -> hold 2.2 s -> close 1.5 s) ----------
    const ds = doorStateAt(t);
    front.doorL.position.x = front.L_CLOSED - DOOR.leftTravel * ds.open;
    front.doorR.position.x = front.R_CLOSED + DOOR.rightTravel * ds.open;
    // sensor LED: green while the door cycle is active, red when idle
    const active = ds.active ? 1 : 0;
    if (active !== ledState) {
      ledState = active;
      front.ledMat.color.copy(active ? ledGreen : ledRed);
    }

    // ---------- fascia flicker: right-hand 24H segment only, brief & subtle ----------
    // the left brand wordmark segment stays steady.
    const kf = fasciaFlickerAt(t);
    signs.matSignR.color.copy(signs.signBaseColor).multiplyScalar(kf);

    // ---------- blade sign flicker: gentle double-dip + short blink per 9.4 s loop ----------
    const kb = bladeFlickerAt(t);
    signs.matBlade.color.copy(signs.bladeBaseColor).multiplyScalar(kb);
    signs.bladeGlow.material.opacity = BLADE_GLOW_OP * (0.55 + 0.45 * kb);
    signs.bladeGlow2.material.opacity = BLADE_GLOW2_OP * (0.55 + 0.45 * kb);
  }

  // initialize to t=0 so the first frame is already correct
  update(0, 0);

  return { group, update };
}
