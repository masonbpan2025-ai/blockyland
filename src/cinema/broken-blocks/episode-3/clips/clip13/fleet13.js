// Clip 13's boats' ways, kept out of the far bank (B-29, H, 2026-12-21: G's sweep found Vira's boat, the drummer's and the boatmen's boats, and the far boats, at x 123..138 in the first seconds, inside Fenwall's foot:
// the river is x 70..109 and the far bank begins at x 110). Pure, so a node check can run it (build-critic/clip13/B-29/fleet13-check.mjs).
// The four boats keep clip 13's own way from the second it is inside x 102.5 (T_i: 4.9, 6.7, 9.0, 10.0 s); before that each comes down the river from the north (upstream), out of the mist, on a cubic curve
// (Hermite) from START with the river's way (south, 3.2 m/s) to the old way's point at T_i with the old way's velocity, so the join has no jump of place or speed. The boats are staggered in depth (x 100..101.5) and along z.
// The eight far boats (empty, in the mist) lie inside the river too, x 106..108.2, bow to the south, and slide down to their places from the north on the same eased clock as the boats.
const { PI, atan2, min, max, hypot } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const XE = 84, SPEED = 1.7, LMAX = 24, JOIN_X = 102.5;
export const MAIN = [[-9, 0], [9, 3], [-21, 6], [21, 8]];                           // [z, lag]: clip 13's
export const START = [{ x: 101, z: -25 }, { x: 100.5, z: -17 }, { x: 101.5, z: -49 }, { x: 100, z: -3 }];   // where each boat is at 0 s: inside x 72..107, staggered in depth and along z
export const V0 = [.3, 3.2];                                                         // the river's way at the start (x, z in m/s)
export const FAR_END = [[108.4, -58], [108.5, -47], [108.3, -37], [108.5, -17], [108.4, -4], [108.5, 28], [108.3, 40], [108.5, 52]];   // where the eight far boats lie, bow to the south, from the first frame (x 108.3..108.5: the hull is 1.1 across, the bank begins at 110)
export const FAR_SLIDE = 0;                                                           // (they lie where they are: the boats' curves leave no room beside them to slide in)
export function makeFleet13(TA) {
  const K = t => { const u = clamp(t / TA); return LMAX * (1 - u) * (1 - u); };
  const off = z => 2 * (z === -9 ? 0 : z === 9 ? 1.5 : 3);
  const old = (i, t) => ({ x: XE + off(MAIN[i][0]) + SPEED * K(t) + MAIN[i][1], z: MAIN[i][0] });
  const T = MAIN.map((_, i) => { for (let t = 0; t < TA; t += .005) if (old(i, t).x <= JOIN_X) return +t.toFixed(3); return 0; });
  const ov = (i, t) => { const a = old(i, t - .001), b = old(i, t + .001); return [(b.x - a.x) / .002, 0]; };
  const main = (i, t) => { if (t >= T[i]) return old(i, t); const s = t / T[i], s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2, p0 = START[i], p1 = old(i, T[i]), v1 = ov(i, T[i]), Ti = T[i];
    return { x: h00 * p0.x + h10 * Ti * V0[0] + h01 * p1.x + h11 * Ti * v1[0], z: h00 * p0.z + h10 * Ti * V0[1] + h01 * p1.z + h11 * Ti * v1[1] }; };
  const mainYaw = (i, t) => { const a = main(i, max(0, t - .05)), b = main(i, t + .05); const hx = b.x - a.x, hz = b.z - a.z; return hypot(hx, hz) < 2e-3 ? 0 : atan2(hz, -hx); };
  const e = t => { const u = clamp(t / TA); return (1 - u) * (1 - u); };
  const far = (i, t) => ({ x: FAR_END[i][0], z: FAR_END[i][1] - FAR_SLIDE * e(t) });
  return { main, mainYaw, far, old, T, K };
}
