import { route } from '../../../../cineGait.js';

// The three walked out of Goldport's front gate (episode 2's sets.js: the gate 7 m wide between its two towers in the west wall, x -168..-166, z 29..35 of the hall's own frame; the avenue runs west of it, the gravel road beyond).
// Clip 28's FLASH (`ep3-warn-ka`: "Drive all three out of Goldport") stages it; clip 29 (`ep3-cave`: the three walking back in) imports THIS staging: the same lens, the same lanes, `dir: 'in'` for the way back.
// Everything is in the hall's frame (sets.at(x, y, z) of clips/clip26/sets.js maps it to the world); y 4 is the avenue's ground (G0).
export const GATE_X = -166.5, GATE_Z = 32, GROUND = 4, PACE = 1.15;
/** The lens, outside the gate on the gravel road looking back east through it (the tower walls frame them; the walkers come toward it). `in` looks from inside the wall to the west. */
export const gateLens = (dir = 'out') => dir === 'out' ? { pos: [-178.5, GROUND + 1.6, 32.3], look: [-164.0, GROUND + 1.55, 32.0], fov: 38 } : { pos: [-152.0, GROUND + 1.7, 32.6], look: [-168.0, GROUND + 1.5, 32.0], fov: 40 };
/** Each walker's lane: dx behind the lead (m, along the walk), dz across it. The three, then a guard either side and behind. */
export const LANES = { yorick: [0, .9], slythe: [.9, -.7], kaelen: [-.1, 2.2], g0: [1.9, -1.6], g1: [1.8, 3.0] };
/** routes({ at, legs: { name: figure }, tMid, dir }) -> { name: route(t) }: at tMid the lead stands in the gate's mouth; they walk at PACE, feet planted (cineGait `route`), 2.2 s before and 1.5 s after. */
export function gateRoutes({ at, legs, tMid, dir = 'out', pace = PACE }) {
  const sgn = dir === 'out' ? -1 : 1, yaw = dir === 'out' ? Math.PI / 2 : -Math.PI / 2, out = {};
  for (const [name, fig] of Object.entries(legs)) {
    const [dx, dz] = LANES[name] ?? [0, 0], base = GATE_X - sgn * dx;                                    // (behind the lead: east of him going out, west of him coming in)
    const p0 = at(base - sgn * pace * 2.2, 0, GATE_Z + dz), p1 = at(base + sgn * pace * 1.5, 0, GATE_Z + dz);
    out[name] = route([[0, p0[0], p0[2], { yaw }], [tMid - 2.2, p0[0], p0[2], { yaw }], [tMid + 1.5, p1[0], p1[2], { yaw }], [tMid + 40, p1[0], p1[2], { yaw }]], { leg: fig });
  }
  return out;
}
