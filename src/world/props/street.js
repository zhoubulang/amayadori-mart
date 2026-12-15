// Street furniture module entry point: poles & wires, lamps & signal, guardrail &
// post box, boundary walls & foliage, alley/back service details.
import * as THREE from 'three';
import { buildPoles } from './street/poles.js';
import { buildLighting } from './street/lighting.js';
import { buildFurniture } from './street/furniture.js';
import { buildWalls } from './street/walls.js';
import { buildService } from './street/service.js';
import { bakeStreetStatic } from './street/bake.js';

export function buildStreet() {
  const group = new THREE.Group();
  group.name = 'street';
  const parts = [buildPoles(), buildLighting(), buildFurniture(), buildWalls(), buildService()];
  const updaters = [];
  for (const p of parts) {
    if (p.group) group.add(p.group);
    if (typeof p.update === 'function') updaters.push(p.update);
  }
  // merge static geometry by material + collapse ink-outline shells into 3 batches
  const baked = bakeStreetStatic(group);
  group.userData.bakeStats = { merged: baked.mergedCount, sources: baked.sourceCount };
  return {
    group,
    update(t, dt) {
      for (const u of updaters) u(t, dt);
    },
  };
}