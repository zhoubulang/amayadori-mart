import * as THREE from 'three';
import { buildVending } from './lot/vending.js';
import { buildRecycle } from './lot/recycle.js';
import { buildBicycle } from './lot/bicycle.js';
import { buildUmbrellaStand } from './lot/umbrella.js';
import { buildNoticeBoard } from './lot/notice.js';
import { buildVan } from './lot/van.js';
import { buildCat } from './lot/cat.js';
import { buildExtras } from './lot/extras.js';

export function buildLot() {
  const group = new THREE.Group();
  group.name = 'lot';
  const updaters = [];

  const vendingUpdate = buildVending(group);
  if (vendingUpdate) updaters.push(vendingUpdate);
  buildRecycle(group);
  buildBicycle(group);
  buildUmbrellaStand(group);
  const noticeUpdate = buildNoticeBoard(group);
  if (noticeUpdate) updaters.push(noticeUpdate);
  buildVan(group);
  const catUpdate = buildCat(group);
  if (catUpdate) updaters.push(catUpdate);
  buildExtras(group);

  return {
    group,
    update(t, dt) { for (const u of updaters) u(t, dt); },
  };
}
