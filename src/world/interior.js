// 雨宿りマート interior — fixture & product wonderland.
// Owns: floor, wall lining, ceiling, coolers, chiller, gondolas, freezer, magazine rack,
// counter/oden/hot-snacks/register/coffee, back shelves, staff door/lockers, posters, lights.
import * as THREE from 'three';
import { CardBatch } from './interior/kit.js';
import { buildCardMesh, buildStripMesh, buildSignAtlas } from './interior/products.js';
import { mulberry32 } from './interior/plan.js';
import { buildGoods } from './interior/art-goods.js';
import { buildFresh } from './interior/art-fresh.js';
import { buildMags } from './interior/art-mags.js';
import {
  makeFloorTexture, makeCeilingTexture, makePriceStrip, makeShelfBackTexture, makeGlassStreakTexture,
} from './interior/art-surface.js';
import {
  makeCoolerHeader, makeDeliHeader, makeDeliBillboard, makeDeliBase, makeCounterFront, makeCounterEnd,
  makeFreezerFront, makeFreezerTop, makeFreezerHeader, makeMagHeader, makeMagBack, makeEndcapHeader,
  makeWobbler, makeWobblerAtlas, makeHangSign, makePoster, makeGlassSticker, makeStation,
} from './interior/art-signs.js';
import { buildShell } from './interior/shell.js';
import { buildGondolas } from './interior/gondolas.js';
import { buildChiller } from './interior/chiller.js';
import { buildCoolers } from './interior/coolers.js';
import { buildCounter } from './interior/counter.js';
import { buildFrontZone } from './interior/frontzone.js';
import { buildDecor } from './interior/decor.js';

export function buildInterior() {
  const group = new THREE.Group();
  group.name = 'interior';

  // ---- product atlases (Canvas2D illustrated) ----
  const goods = buildGoods();
  const fresh = buildFresh();
  const mags = buildMags();

  // ---- scene textures ----
  const T = {
    floor: makeFloorTexture(),
    ceiling: makeCeilingTexture(),
    shelfBack: makeShelfBackTexture(),
    glass: makeGlassStreakTexture(),
    coolerHeader: makeCoolerHeader(),
    deliHeader: makeDeliHeader(),
    deliBillboard: makeDeliBillboard(),
    deliBase: makeDeliBase(),
    counterFront: makeCounterFront(),
    counterEnd: makeCounterEnd(),
    freezerFront: makeFreezerFront(),
    freezerTop: makeFreezerTop(),
    freezerHeader: makeFreezerHeader(),
    magHeader: makeMagHeader(),
    magBack: makeMagBack(),
    endcap: {
      snack: makeEndcapHeader('snack'),
      noodle: makeEndcapHeader('noodle'),
      sweets: makeEndcapHeader('sweets'),
    },
    hang: {
      snack: makeHangSign('snack'), noodle: makeHangSign('noodle'), daily: makeHangSign('daily'),
      deli: makeHangSign('deli'), oden: makeHangSign('oden'), register: makeHangSign('register'),
      coffee: makeHangSign('coffee'), drink: makeHangSign('drink'),
    },
    posters: {
      brand: makePoster('brand'), oden: makePoster('oden'), cafe: makePoster('cafe'),
      staff: makePoster('staff'), new: makePoster('new'), point: makePoster('point'),
    },
    glassSticker: {
      oden: makeGlassSticker('oden'), open: makeGlassSticker('open'),
    },
    station: {},
  };
  const wobAtlas = makeWobblerAtlas();
  T.wob = wobAtlas.regs;
  for (const k of ['registerScreen', 'customerDisplay', 'odenMenu', 'hotSnackSign', 'hotSnackFront', 'coffeeMenu', 'coffeeSide', 'coffeeScreen', 'coffeeHeader', 'donation', 'staffDoor', 'staffLight', 'cigHeader', 'alcoholHeader', 'breadHeader', 'atmFront', 'copierFront', 'promoBin', 'basketSign', 'lockerLabel', 'traySign']) {
    T.station[k] = makeStation(k);
  }
  // wraps for tiled surfaces
  T.shelfBack.wrapS = THREE.RepeatWrapping;
  T.shelfBack.needsUpdate = true;
  const stripTex = {
    snack: makePriceStrip('snack'), noodle: makePriceStrip('noodle'), daily: makePriceStrip('daily'),
    cooler: makePriceStrip('cooler'), deli: makePriceStrip('deli'),
  };
  for (const k of Object.keys(stripTex)) { stripTex[k].wrapS = THREE.RepeatWrapping; stripTex[k].needsUpdate = true; }

  // ---- one atlas for hanging signs, wall posters, endcap headers & window stickers (1 draw call) ----
  const signCells = [
    ...['snack', 'noodle', 'daily', 'deli', 'oden', 'register', 'coffee'].map((k) => ({ name: 'hang_' + k, tex: T.hang[k] })),
    ...['brand', 'oden', 'cafe', 'staff', 'new', 'point'].map((k) => ({ name: 'poster_' + k, tex: T.posters[k] })),
    ...['snack', 'noodle', 'sweets'].map((k) => ({ name: 'endcap_' + k, tex: T.endcap[k] })),
    { name: 'sticker_oden', tex: T.glassSticker.oden },
    { name: 'sticker_open', tex: T.glassSticker.open },
  ];
  const signAtlas = buildSignAtlas(signCells);

  // ---- shared batch env ----
  const env = {
    goods, fresh, mags, T,
    G: new CardBatch(),   // all goods cards (drinks / snacks / fresh? no, fresh separate)
    F: new CardBatch(),   // fresh-food cards
    M: new CardBatch(),   // magazine covers
    backs: new CardBatch(), // shelf back walls
    strips: {
      snack: new CardBatch(), noodle: new CardBatch(), daily: new CardBatch(), cooler: new CardBatch(), deli: new CardBatch(),
    },
    wob: wobAtlas.regs, wobTex: wobAtlas.tex,
    W: new CardBatch(), // wobblers (single atlas)
    SA: new CardBatch(), signReg: signAtlas.reg, // signs/posters/headers/stickers atlas
    rng: mulberry32(20261015),
    steam: [],
  };

  // ---- build fixtures ----
  const shell = buildShell(T);
  group.add(shell.group);
  group.add(buildGondolas(env));
  group.add(buildChiller(env));
  group.add(buildCoolers(env));
  group.add(buildCounter(env));
  group.add(buildFrontZone(env));
  group.add(buildDecor(env));

  // ---- build card / strip / shelf-back meshes ----
  const goodsMesh = buildCardMesh(env.G, goods.tex, { name: 'goods-cards' });
  if (goodsMesh) group.add(goodsMesh);
  const freshMesh = buildCardMesh(env.F, fresh.tex, { name: 'fresh-cards' });
  if (freshMesh) group.add(freshMesh);
  const magsMesh = buildCardMesh(env.M, mags.tex, { name: 'magazine-covers' });
  if (magsMesh) group.add(magsMesh);
  const wobMesh = buildCardMesh(env.W, wobAtlas.tex, { name: 'wobblers', alphaTest: 0.42 });
  if (wobMesh) group.add(wobMesh);
  const signMesh = buildCardMesh(env.SA, signAtlas.tex, { name: 'sign-atlas', alphaTest: 0.22 });
  if (signMesh) { signMesh.material.color.setScalar(0.9); group.add(signMesh); }
  // shelf backs use a non-cutout material
  {
    const mat = new THREE.MeshBasicMaterial({ map: T.shelfBack, vertexColors: true, fog: false, toneMapped: true });
    const m = env.backs.build(mat, { name: 'shelf-backs' });
    if (m) group.add(m);
  }
  for (const k of Object.keys(env.strips)) {
    const m = buildStripMesh(env.strips[k], stripTex[k], 'price-strips-' + k);
    if (m) group.add(m);
  }

  // ---- animation: subtle oden / coffee steam ----
  function update(t, dt) {
    for (const it of env.steam) {
      if (it.s0 === undefined) it.s0 = it.s.scale.x;
      const k = t * it.spd + it.ph;
      it.s.position.y = it.y + Math.sin(k) * it.amp + Math.sin(k * 2.3 + 1) * it.amp * 0.35;
      it.s.position.x = it.x + Math.sin(k * 0.7 + 1) * 0.028;
      it.s.material.opacity = it.op * (0.58 + 0.42 * Math.sin(k * 1.35 + 0.6));
      const sc = 1 + 0.14 * Math.sin(k * 0.85 + 0.3);
      it.s.scale.set(it.s0 * sc, it.s0 * sc, 1);
    }
  }

  return { group, update, env };
}