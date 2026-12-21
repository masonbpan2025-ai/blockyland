// A beast's charge into men, for films (film/guides/ARMY_RUSH_BATTLE.md, "Beasts that charge"; first used by the
// alliance-rush test, film/guides/tests/ARMY_RUSH_BATTLE/STORY-alliance-rush.md).
//
// The beast itself is the game's, already a film figure: cineRide.createRideBeast({ kind: 'hoglin' }) is the game's
// hoglin model on legs that step, run on a cineRide.ridePath as a horse is. What no skill had is what the beast DOES to
// the men it reaches: the game's tusk attack played for a lens (the game swings the head from its rest to its attack
// angle and back in 0.3 s: src/hoglinModel.js HOGLIN_HEAD_REST / HOGLIN_HEAD_ATTACK, src/mobs.js), the frame its tusks
// reach a man on its way, and the man thrown by it. A man is thrown by the sword-fight kit's own knockdown
// (cineSwordFight.knockdown: off his feet on the contact frame, onto his back, a slide, and he stays), with a beast's
// numbers; cineSwordFight.whatBlowDoes says a tackle throws a man one to two body heights, and tossNumbers keeps to it.
//
//   tuskToss({ at, ... })            -> k(t): 0 the head at rest, 1 at the game's attack angle; < 0 as it dips to wind up
//   applyTusk(beast, k)              -> the head turned so, after beast.pose(state)
//   tuskTime(pathAt, mark, o)        -> { t, miss, ahead }: when a beast on a path has a man's mark under its tusks
//   tossNumbers(fig, o)              -> { dist, apex, air, slide }: how far, how high and how long a tossed man flies
//   beastToss(fig, { at, from, dir, ... }) -> the man's pose from the toss on (cineSwordFight.knockdown)
//   shoulderBowl(fig, { at, from, way, side, ... }) -> a man the beast's shoulder catches: knocked aside and down
import * as SF from './cineSwordFight.js';
import { HOGLIN_HEAD_REST, HOGLIN_HEAD_ATTACK } from '../hoglinModel.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

/** The game's tusk attack: the head's rest and attack angles (rad about its side axis, the game's) and the time the game gives the swing. */
export const TUSK = { rest: HOGLIN_HEAD_REST, attack: HOGLIN_HEAD_ATTACK, time: .3 };
/** How far a beast throws a man (cineSwordFight.whatBlowDoes: a tackle, one to two body heights), by the beast's speed (m/s). */
export const TOSS = { far: [1, 2], apex: [.45, .85], minSpeed: 3 };

/**
 * The tusk attack for a lens: the head dips for `wind` frames (the wind-up: the tusks go under the man), swings up to
 * the game's attack angle in `strike` frames, arriving on the frame of `at`, is held there `hold` frames (the man
 * leaves the tusks on the first of them), and comes back to its rest in `back`. Returns k(t): the share of the way from
 * rest (0) to the attack angle (1); negative while it dips. k.from, k.to: the span it moves in.
 */
export function tuskToss({ at, wind = 5, strike = 3, hold = 3, back = 9, dip = .28, fps = 30 } = {}) {
  const F = 1 / fps, t0 = at - (wind + strike) * F, t1 = at - strike * F, t2 = at + hold * F, t3 = t2 + back * F;
  const k = t => (t <= t0 || t >= t3 ? 0 : t < t1 ? -dip * ease((t - t0) / (t1 - t0)) : t < at ? -dip + (1 + dip) * ((t - t1) / (at - t1)) ** 1.4 : t <= t2 ? 1 : 1 - ease((t - t2) / (t3 - t2)));
  k.from = t0; k.to = t3; k.at = at; return k;
}
/** The head of a ride-beast turned by a tusk attack's k (call it after beast.pose(state): the pose lays the head at its rest). */
export function applyTusk(beast, k) {
  const head = beast?.head; if (!head || !k) return 0;
  const turn = (TUSK.attack - TUSK.rest) * k; head.rotation.x += turn; head.updateMatrixWorld?.(true); return turn;
}
/**
 * When a beast on a path has a man under its tusks. pathAt(t) -> { x, z, yaw } (a ridePath's .at or .sample); mark:
 * [x, z]; o.reach: metres from the beast's middle to its tusks (hoglin: 1.5 times its size); o.from, o.to: the span
 * searched; o.step. Returns { t, miss (m the mark is aside of its way then; < 0 on its left), ahead (m past the tusks) }.
 */
export function tuskTime(pathAt, mark, { reach = 1.5, from, to, step = 1 / 120 } = {}) {
  let best = null;
  for (let t = from; t <= to + 1e-9; t += step) { const s = pathAt(t), fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), dx = mark[0] - s.x, dz = mark[1] - s.z, ahead = dx * fx + dz * fz - reach, miss = dx * fz - dz * fx; if (!best || Math.abs(ahead) < Math.abs(best.ahead)) best = { t, miss: -miss, ahead }; }
  return best;
}
/**
 * How a tossed man flies, by the beast's speed and the man's height: dist (m, between one and two of his heights), apex
 * (m under his feet at the top), air (frames, the time such an arc takes, shortened by a fifth as the kit's falls are),
 * slide (m). A beast slower than TOSS.minSpeed tosses nobody (null): it shoves.
 */
export function tossNumbers(fig, { speed = 8, weight = 1, fps = 30 } = {}) {
  if (speed < TOSS.minSpeed) return null;
  const H = (fig?.height ?? 1.9) * (fig?.baseScale ?? 1), k = clamp((speed - TOSS.minSpeed) / 9) * clamp(weight, .5, 1.5), far = clamp(TOSS.far[0] + (TOSS.far[1] - TOSS.far[0]) * k, TOSS.far[0], TOSS.far[1]);
  const apex = H * (TOSS.apex[0] + (TOSS.apex[1] - TOSS.apex[0]) * clamp(k)), air = Math.max(8, Math.round(2 * Math.sqrt(2 * apex / 9.8) * fps * .8));
  return { dist: +(far * H).toFixed(2), apex: +apex.toFixed(2), air, slide: +(.5 + .5 * k).toFixed(2) };
}
/**
 * A man the tusks throw: beastToss(fig, { at, from: [x, z] (where he stands), dir: [dx, dz] (the way he is thrown: the
 * beast's way, turned aside a little), speed (the beast's, m/s), ground, yaw (the way he faced), from0 (the pose he was
 * struck in), dist / apex / air / slide (to set them by hand) }) -> t => pose with its own place
 * (cineSwordFight.knockdown's: fn.land, fn.spot, fn.events). He stays down.
 */
export function beastToss(fig, { at, from, dir, speed = 8, weight = 1, ground = 0, yaw, from0 = null, dist, apex, air, slide, fps = 30 } = {}) {
  const what = SF.whatBlowDoes({ kind: 'tackle', on: 'body', weight: 3 }); if (!what.thrown) throw new Error('cineBeastCharge.beastToss: the rules say a tackle does not throw');
  const N = tossNumbers(fig, { speed, weight, fps }); if (!N) throw new Error(`cineBeastCharge.beastToss: a beast at ${speed} m/s tosses nobody (under ${TOSS.minSpeed} m/s it shoves: shoulderBowl)`);
  const L = Math.hypot(dir[0], dir[1]) || 1, fn = SF.knockdown(fig, { at, from, dir: [dir[0] / L, dir[1] / L], dist: dist ?? N.dist, apex: apex ?? N.apex, slide: slide ?? N.slide, ground, yaw, air: air ?? N.air, from0, fps });
  fn.numbers = { ...N, ...(dist !== undefined ? { dist } : {}), ...(apex !== undefined ? { apex } : {}), ...(air !== undefined ? { air } : {}) }; return fn;
}
/**
 * A man the beast's shoulder catches as it passes: knocked aside and down (the horse-riding test's bowl, with a
 * beast's lower shoulder). way: [dx, dz] the beast's; side: +1 he is on its right, -1 on its left.
 */
export function shoulderBowl(fig, { at, from, way, side = 1, ground = 0, yaw, from0 = null, dist = 1.9, apex = .4, air = 6, slide = .5, fps = 30 } = {}) {
  const L = Math.hypot(way[0], way[1]) || 1, f = [way[0] / L, way[1] / L], r = [-f[1], f[0]], d = [f[0] * .7 + r[0] * .7 * side, f[1] * .7 + r[1] * .7 * side];
  return SF.knockdown(fig, { at, from, dir: d, dist, apex, slide, ground, yaw, air, from0, fps });
}

// ------------------------------------------------------------------ the room between a beast and the people beside its way
/**
 * How near a beast's body comes to the people who are not its victim (round 02 of the alliance-rush test: a hoglin ran
 * through the two men beside the one it threw, a horse's flank stood in the man its rider cut, and a third rider rode
 * over the man the first had put down; nothing measured it).
 *   laneGaps(pathAt, bodies, { half: [across, along] (m: half the beast's width and half its length), from, to, step })
 *   pathAt(t)   -> { x, z, yaw } (a ridePath's at(t): yaw 0 faces -z, as every film figure)
 *   bodies      [{ name, at: t -> [x, z] | { x, z } | null (not there), r = .35 (m: half a man's width; a body lying is
 *               about .9), from, to (the seconds he counts: a victim counts until the frame he is hit, a man who joins
 *               later from then) }]
 * -> [{ name, gap (m: the clear room between his body and the beast's at the worst moment; negative: one is in the
 *       other), t, side (1: on the beast's right, -1: its left), along (m ahead of the beast's middle) }], worst first.
 * A film asks for LANE_ROOM (0.25 m) for everyone beside a beast's way, and says so in its log when one has less.
 */
export const LANE_ROOM = .25;
export function laneGaps(pathAt, bodies, { half = [.7, 1.5], from, to, step = 1 / 60 } = {}) {
  const out = [];
  for (const b of bodies) { let best = null; const r = b.r ?? .35, t0 = Math.max(from, b.from ?? -Infinity), t1 = Math.min(to, b.to ?? Infinity);
    for (let t = t0; t <= t1 + 1e-9; t += step) { const p = b.at(t); if (!p) continue; const x = p.x ?? p[0], z = p.z ?? p[1], h = pathAt(t);
      // the man in the beast's own frame: `along` its way (yaw 0 faces -z), `across` to its right
      const dx = x - h.x, dz = z - h.z, fx = -Math.sin(h.yaw), fz = -Math.cos(h.yaw), along = dx * fx + dz * fz, across = dx * -fz + dz * fx;
      const ox = Math.abs(across) - half[0], oz = Math.abs(along) - half[1], gap = (ox > 0 && oz > 0 ? Math.hypot(ox, oz) : Math.max(ox, oz)) - r;
      if (!best || gap < best.gap) best = { name: b.name, gap, t, side: across >= 0 ? 1 : -1, along }; }
    if (best) out.push(best); }
  return out.sort((a, b) => a.gap - b.gap);
}
