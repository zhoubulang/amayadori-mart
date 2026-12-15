// Pure, deterministic animation curves for the storefront. No THREE dependency,
// so the timing can be checked outside the browser (scratch/storefront/selfcheck.mjs).
export const DOOR = {
  period: 12.6,
  openAt: 2.6,
  openDur: 1.4,
  hold: 2.2,
  closeDur: 1.5,
  leftTravel: 0.72,
  rightTravel: 0.48,
};

export const DOOR_ACTIVE_SPAN = DOOR.openDur + DOOR.hold + DOOR.closeDur;

export function clamp01(t) { return Math.max(0, Math.min(1, t)); }
export function easeInOutCubic(t) {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function wrap(t, period) { return ((t % period) + period) % period; }

/** Door state at time t: { open: 0..1, active, phase }. Closed most of the cycle. */
export function doorStateAt(t) {
  const phase = wrap(t - DOOR.openAt, DOOR.period);
  let open = 0;
  if (phase < DOOR.openDur) open = easeInOutCubic(phase / DOOR.openDur);
  else if (phase < DOOR.openDur + DOOR.hold) open = 1;
  else if (phase < DOOR_ACTIVE_SPAN) open = 1 - easeInOutCubic((phase - DOOR.openDur - DOOR.hold) / DOOR.closeDur);
  return { open: clamp01(open), active: phase < DOOR_ACTIVE_SPAN, phase };
}

/** Fascia flicker on the right-hand 24H segment: two short soft dips per 8.7 s loop. */
export function fasciaFlickerAt(t) {
  const p = wrap(t - 0.6, 8.7);
  const dip = (c, w) => Math.exp(-Math.pow((p - c) / w, 2));
  return 1 - 0.44 * dip(5.18, 0.034) - 0.30 * dip(5.36, 0.044) - 0.14 * dip(5.62, 0.05);
}

/** Blade sign flicker: a gentle double-dip + one short blink per 9.4 s loop. */
export function bladeFlickerAt(t) {
  const p = wrap(t - 2.1, 9.4);
  const dip = (c, w) => Math.exp(-Math.pow((p - c) / w, 2));
  return 1 - 0.38 * dip(4.42, 0.032) - 0.25 * dip(4.58, 0.036) - 0.34 * dip(8.6, 0.028);
}
