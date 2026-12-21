// Ground the fallen: a man down lies ON the ground, never in it (the scout's SUNK, film/README.md guideline 2; the skill
// tests' own contacts fixed 2026-12-16, the user: "fix the skill but don't touch episode 1"). The body-acting test lays
// its man so (bodyActingBasics.js `grounded`, `lain`, `tuck`): on his face his arms go to his sides, on his back his legs
// are straight, and whatever is still under the ground on that frame lifts him. This file is that, for the other tests,
// called from each test's own pose function after the kit has posed the figure; no kit's default is changed.
//
//   lainPose(q) -> q          a lying pose's arms, knees and head as body-acting lays them (q.lie 'front' | 'back'); others as
//                             they are. Used where a lying man's own arms or head go deep into the ground (lifting him by them
//                             would float the rest of him).
//   groundFallen(fig, { ground, world, tol }) -> m lifted
//                             the figure as posed, resting (lying or fallen, sitting, kneeling: cineInto.js bodiesSunk's
//                             own reading) and any part of it more than `tol` (1 cm) under the flat ground at y `ground`,
//                             or under the blocks of the stage's `world` (its getVoxel; full blocks, slabs and carpets as
//                             the scout reads them, cineInto.js restBoxes) on uneven land (its head as deep as the rig's own
//                             lie puts it allowed, as SUNK allows it): lifted by that much, to `tol` under. A standing man
//                             is left as he is (his feet are the kit's); a kneeling or sitting one only past the
//                             scout's 8 cm.
//   settleFallen(fig, q, redo, { ground, world }) -> m lifted
//                             groundFallen for a pose whose own arms go into the ground (a man folding forward onto his
//                             hands, a rider rolled face down by cineRide's fall): when the deepest of him is an arm, his
//                             arms go toward his sides (FACE_ARMS, as body-acting tucks them from 0.9 of the way down) by as
//                             much as they are in it (all the way from 15 cm), redo(q2) poses him again, and what is still
//                             under is lifted. Lifting him by an arm 60 cm in the snow would float the rest of him.
import { bodiesSunk, restBoxes, SUNK_LIMITS } from '../cineInto.js';
import { BLOCK_DEFS } from '../../blocks.js';

/** On his face his arms lie along his sides (bodyActingBasics.js FACE_ARMS: the library's arms, still forward from the fold, went 35-60 cm into the ground). */
export const FACE_ARMS = { armL: [-.22, -.3], elbowL: .08, armR: [-.22, .3], elbowR: .08, twist: 0 };
export function lainPose(q) {
  // (bodyActingBasics.js lain, as of 2026-12-16: on his face flat, his head level; on his back his legs straight and his head not bent back into the ground)
  if (q?.lie === 'front') return { ...q, ...FACE_ARMS, kneeL: Math.max(q.kneeL ?? 0, .34), kneeR: Math.max(q.kneeR ?? 0, .26), lean: 0, spine: 0, headPitch: 0 };
  if (q?.lie === 'back') return { ...q, kneeL: 0, kneeR: 0, headPitch: Math.min(q.headPitch ?? 0, 0) };   // (with the library's bent knee his heel is 12 cm in the ground)
  return q;
}
const lerpArms = (q, k) => { const o = { ...q }; for (const [key, b] of Object.entries(FACE_ARMS)) { const a = q?.[key]; o[key] = Array.isArray(b) ? b.map((x, i) => (a?.[i] ?? 0) + (x - (a?.[i] ?? 0)) * k) : (a ?? 0) + (b - (a ?? 0)) * k; } return o; };
const flat = ground => {
  const gi = Math.floor(ground + 1e-9), fr = ground - gi;
  return { world: { getVoxel: (x, y) => (y < gi ? 1 : y === gi && fr > 1e-6 ? 2 : 0) }, solid: { 1: [[0, 0, 0, 1, 1, 1]], 2: [[0, 0, 0, 1, fr, 1]] } };
};
const FLATS = new Map();
let SOLID = null;
/** The deepest of a resting figure under the ground (bodiesSunk's own reading): { depth, part, how } | null. */
export function sunkOf(fig, { ground, world: vw = null, tol = .01 } = {}) {
  if (!fig?.isObject3D || (!vw && !Number.isFinite(ground))) return null;
  if (!vw && !FLATS.has(ground)) FLATS.set(ground, flat(ground));
  const { world, solid } = vw ? { world: vw, solid: SOLID ??= restBoxes(BLOCK_DEFS) } : FLATS.get(ground);
  fig.updateMatrixWorld(true);
  const r = bodiesSunk([fig], { world, solid, tol, floatTol: 99, rideTol: 99 }).filter(x => x.kind === 'sunk' && (x.how === 'lie' || x.depth > SUNK_LIMITS.sunk));
  return r.length ? r.reduce((a, b) => (b.depth > a.depth ? b : a)) : null;
}
export function settleFallen(fig, q, redo, o = {}) {
  const r = sunkOf(fig, o);
  if (r && /arm|fist/.test(r.part ?? '') && r.depth > .03 && typeof redo === 'function') redo(lerpArms(q ?? {}, Math.min(1, (r.depth - .03) / .12)));
  return groundFallen(fig, o);
}
export function groundFallen(fig, { ground, world: vw = null, tol = .01 } = {}) {
  const r = sunkOf(fig, { ground, world: vw, tol });
  const d = r?.depth ?? 0;   // (a knee pressed a few cm into the grass is the scout's to allow, 8 cm: a kneeling man is not lifted for less)
  if (d <= tol) return 0;
  const lift = d - tol * .5;
  fig.position.y += lift; fig.updateMatrixWorld(true);
  return lift;
}
