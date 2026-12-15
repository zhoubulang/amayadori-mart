import * as THREE from 'three';
import { buildRain } from './fx/rain.js';
import { buildDrips } from './fx/drips.js';
import { buildGlassRain } from './fx/glass.js';
import { buildLeaves } from './fx/leaves.js';

// ---------------------------------------------------------------------------
// Atmosphere FX — rain streaks, eave drips + impact rings/crowns, rain on the
// fixed front panes, rain-hit splash sparkles and drifting wet leaves.
// (Interior owns the oden/coffee steam, so this module does not duplicate it.)
// Everything is procedural, seeded and closed-form in t; the group is excluded
// from the wet-road mirror pass by main.js.
// ---------------------------------------------------------------------------
export function buildFX() {
  const group = new THREE.Group();
  group.name = 'fx';
  group.userData.excludeFromReflection = true;
  group.userData.isFX = true;

  const rain = buildRain();
  const drips = buildDrips();
  const glass = buildGlassRain();
  const leaves = buildLeaves();

  group.add(rain.group, drips.group, glass.group, leaves.group);

  return {
    group,
    parts: { rain, drips, glass, leaves },
    info() {
      return {
        rain: { far: 1320, near: 340 },
        drips: drips.stats,
        leaves: leaves.count,
      };
    },
    update(t, dt) {
      rain.update(t, dt);
      drips.update(t, dt);
      glass.update(t, dt);
      leaves.update(t, dt);
    },
  };
}
