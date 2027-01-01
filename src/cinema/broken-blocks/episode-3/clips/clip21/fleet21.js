// Clip 21's river fleet (B-28, H, 2026-12-21): reedHammer/fleet.js's `last21` (E: Chu's boats the way clip 20 leaves them, minutes later), with three changes that the node check
// (build-critic/clip21/B-28/fleet-check.mjs) asked for: (1) the four rowing boats stop and freeze where they reach the far shore, with their oars brought in over the last 1.6 s (last21 switched the oars at once and went on
// drifting the stopped boats sideways, until two of them lay a metre from the boat drawn up beside them); (2) the first drifting empty is 10 m further out (it lay 12 m from the `cliffs` lens, a boat across the foreground);
// (3) the crews: two Chu men stand in each of those four boats (clip 13's boatmen), see `seatAt`. Pure: it runs in node. Coordinates are the field's own (x east, z south), WATER the river's surface (4.0 in clip 21's world).
import { last21 } from '../reedHammer/fleet.js';
const { sin, cos, PI, min, max } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
export const FLASH_SHOTS = new Set(['flashC', 'flashP', 'flashM']);   // the flashes cut to other places: the river is not drawn in them
export const ROWERS = [0, 1, 2, 3];
/** The second each rowing boat reaches the far shore (last21 stops its row there). */
export const CAP = ROWERS.map(i => { for (let t = 0; t < 300; t += .05) if (!last21(t)[i].v) return +t.toFixed(2); return 300; });
export function fleet21(t, WATER = 4.0) {
  const L = last21(t, WATER);
  for (const b of L) {
    if (b.i < 4) { const tc = CAP[b.i], k = sm(tc - 1.6, tc, t), f = last21(min(t, tc), WATER)[b.i], row = last21(min(t, tc - .05), WATER)[b.i];
      b.z = f.z; b.yaw = f.yaw; b.v = row.v * (1 - k); b.rowing = k < .85;
      b.oars = { sw: lerp(.5 * sin(b.ph), .06, k), tilt: lerp(.36 + .26 * clamp(.5 + 1.2 * cos(b.ph)), .5, k) }; }
    if (b.i === 9) b.x += 10;
  }
  return L;
}
/** Where the two crew of boat `b` (0-3) stand: the field's own x, z and the way they face (east: the way the boat goes), for crew member 0 or 1. */
export const seatAt = (b, k) => { const lx = k ? .95 : -.75, c = cos(b.yaw), s = sin(b.yaw); return { x: b.x + lx * c, z: b.z - lx * s, y: b.y + .34, yaw: -PI / 2 + b.yaw }; };
