// The twelve of the families that run in clip 9 (II.1, 41-52 s) and go on running in clip 10 (II.2): where each stands before the cry, his lane in the street, his speed and his start (round 04, 2026-12-19: the lanes are
// 1.25 m apart, nobody shares a lane within 1.5 m of another, the elder moves on the word like the rest; the Opus and Gemini critics' F7 and m3). One file for both clips, so the run goes on from the same marks.
//   FOLK_P0[name] = [x, z] before the cry; FOLK_LANE[name] = [street lane z, speed m/s, start delay s after the cry, gate lane z (the east gate's opening is z -2..3: six lanes .8 m apart in it)]
export const FOLK_P0 = { elder: [6.4, 3.0], mother: [4.4, -.4], kidM: [5.4, .3], man0: [4.6, 1.5], man1: [5.9, 1.7], woman1: [5.0, -2.0], woman2: [3.6, -1.7], man2: [3.6, .7], man3: [3.7, 2.7], kidA: [5.0, 3.7], kidB: [4.4, -3.1], kidC: [5.8, -2.5] };
export const FOLK_LANE = {
  kidC: [-2.5, 5.0, .1, -1.5], kidB: [-2.5, 5.0, .3, -1.5],
  woman1: [-1.25, 5.3, .05, -.7], woman2: [-1.25, 5.3, .2, -.7],
  mother: [0, 5.6, 0, .1], man2: [0, 5.3, .38, .1],
  kidM: [1.25, 5.0, .1, .9], man0: [1.25, 5.0, .4, .9],
  man1: [2.5, 5.2, .06, 1.7], man3: [2.5, 5.0, .2, 1.7],
  elder: [3.75, 5.0, 0, 2.5], kidA: [3.75, 5.0, .15, 2.5],
};
/** The family's route keys (place coordinates, the lane's own): [[t, x, z, { yaw }?], ...] from the cry `tFlee`; the street lane to x 26, the gate lane from x 33, then east to `xEnd`. */
export function folkKeys(name, { tFlee, yaw0 = -Math.PI / 2, xEnd = 150, hold = -1 }) {
  const [x0, z0] = FOLK_P0[name], [lz, v, dl, gz] = FOLK_LANE[name], t0 = tFlee + dl, xa = x0 + 3.5, pts = [[xa, lz], [26, lz], [33, gz], [xEnd, gz]];
  const K = [[hold, x0, z0, { yaw: yaw0 }], [t0, x0, z0]]; let t = t0, p = [x0, z0];
  for (const q of pts) { t += Math.hypot(q[0] - p[0], q[1] - p[1]) / v; K.push([t, q[0], q[1]]); p = q; }
  K.at(-1)[3] = { yaw: -Math.PI / 2 };
  return K;
}
/** The fastest a pursuer may run in a street lane: a stride more than the slowest of the families whose lane is within 1.15 m of his (nobody runs through a runner). */
export const folkCap = zl => { let v = 99; for (const [lz, sp] of Object.values(FOLK_LANE)) if (Math.abs(lz - zl) < 1.15) v = Math.min(v, sp); return Math.min(v, 5.5); };
