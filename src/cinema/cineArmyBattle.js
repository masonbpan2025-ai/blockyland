// Two armies rushing into each other (film/guides/ARMY_RUSH_BATTLE.md): the battle as data, played forward once at
// 30 frames a second and read back by the film, the camera and the check. Everything here is plain numbers (no
// document, no three.js scene): the film hands what it reads to cineArmy.createModelArmy's copies, to full figures in
// the close shots, and to cineArchery for the arrows it shows close.
//
//   makeUnit({ id, side, rows, cols, anchor, facing, ... })   a body of men: slots with a ragged front (knots of 4-6 that
//                                         run 2-5 m ahead of the rest in a charge), each man his own seed, stride,
//                                         speed and phase
//   createBattle({ units, plans, from, to })   the battle, played forward: men follow their unit's route; free men meet
//                                         free enemies in reach and stand 2 m apart in pairs; a pair trades 1-3 blows on
//                                         a board or a blade, 18-35 frames apart, and the last blow ends one of them
//                                         (a blade in the body: down where he stands, for good; a heavy blow on the board
//                                         or a kick: thrown 1-2 body heights); the winner turns on the next man; the
//                                         ranks behind press up into the gaps; riders pass through each other and a blow
//                                         at the pass unseats one; archers loose volleys whose arrows end IN a man or
//                                         in the ground; a unit routs on its time; a man can be scripted (a close
//                                         shot's fight) or hidden (a full figure stands in for him); opt-in, men on
//                                         foot who see a charge coming brace, step off its lane or run (plan.react),
//                                         and riders' copies cut from the saddle (plan.swing, saddleCut)
//   battle.list(unit, t) / battle.state(id, t)   each man's state, as cineArmy.createModelArmy draws it
//   battle.pairs, .blows, .downs, .arrows, .events   what happened, for the sound, the dust, the lens and the check
//   battle.ground(t)                      what the ground keeps: bodies, dropped weapons, arrows standing in the snow,
//                                         trampled snow (cells and the frame each was trodden down)
//   frontOf, gapBetween, firstContact     where a unit's front is, how far apart two fronts are, when they first meet
//   travelCam, atTheLens, alongFront, aboveFront, aerialCam, meetingCam   lenses that travel with a charge
//   auditArmy(battle, o)                  what a viewer would name in an army battle (risen, fights-on, blade-throw,
//                                         same-pose, in-step, gap, slide, overlap, arrow-air, waiting)
// The numbers are the reference's (outputs/references/fight-reference, 9:30-11:00), read at 30 fps in
// outputs/skill-tests/army-rush-battle/round-02/REFERENCE.md: ARMY_REF holds each with where it was read.

export const FPS = 30;
const PI = Math.PI, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
/** A seeded random in [0, 1) from integers: a man keeps his looks, his stride and his luck whatever else changes. */
export function rnd(a, b = 0, c = 0) { let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; }
/** The way a figure faces (yaw about +y, 0 = facing -z) for a direction on the ground: cineSwordFight.facing's. */
export const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
/** The unit vector a yaw faces. */
export const dirOf = yaw => [-Math.sin(yaw), -Math.cos(yaw)];
/** Two horses' bodies as capsules on the ground: the nearest distance between their middle lines (each its length less its
 *  width, along its heading) and the unit direction from the second to the first. */
export function capsules(ax, az, ayaw, a, bx, bz, byaw, b) {
  const [fax, faz] = dirOf(ayaw), [fbx, fbz] = dirOf(byaw), ha = Math.max(0, (a.length - a.width) / 2), hb = Math.max(0, (b.length - b.width) / 2);
  // closest points of two segments (P = A + s*fa, Q = B + u*fb, s in [-ha, ha], u in [-hb, hb])
  const rx = ax - bx, rz = az - bz, dd = fax * fbx + faz * fbz, e = fax * rx + faz * rz, g = fbx * rx + fbz * rz, den = 1 - dd * dd;
  let sA = den > 1e-6 ? clamp((dd * g - e) / den, -ha, ha) : 0, uB = clamp(g + dd * sA, -hb, hb); sA = clamp(dd * uB - e, -ha, ha);
  const px = ax + fax * sA, pz = az + faz * sA, qx = bx + fbx * uB, qz = bz + fbz * uB, d = Math.hypot(px - qx, pz - qz);
  if (d > 1e-6) return { d, nx: (px - qx) / d, nz: (pz - qz) / d };
  const n = Math.hypot(rx, rz); return n > 1e-6 ? { d: 0, nx: rx / n, nz: rz / n } : { d: 0, nx: -faz, nz: fax };
}

/**
 * The reference's numbers (round-02/REFERENCE.md; FR = outputs/references/fight-reference, times burnt into the frames).
 * The limits of the check and the defaults of the battle stand beside the measurement they come from.
 */
export const ARMY_REF = {
  lean: [25, 30],          // degrees a runner leans (FR 9:44.0-9:45.2, 9:49.4: every runner)
  stepFrames: [10, 11],    // frames a running step takes (FR 9:49.4-9:50.0: about 3 steps a second)
  knot: [4, 6],            // men in a knot that runs ahead of the line (FR 9:44.5, native frame: knots of 4-6)
  knotAhead: [2, 5],       // m a knot is ahead (FR 9:44-9:45, 9:54: 2-5 m; tongues of 5-10 figures)
  spacing: 1.3,            // m between two men abreast in the running line (FR 9:44.5 native: shoulder to shoulder, about a body width between)
  rowGap: 1.5,             // m between ranks (FR 9:47.5 native: 1-1.5 body lengths)
  apart: 2.0,              // m between two men in a fight (FR 10:07.3, 10:46.2; the sword-fight study: 2-3 m)
  blowGap: [18, 35],       // frames between two contacts of one fight (FR 10:07.37, 10:07.97, 10:09.13)
  strike: [2, 5],          // frames of a blow (FR 10:04.10-.17, 10:07.37, 10:09.10-.17)
  hold: [9, 17],           // frames held after it (FR 10:07.40-.63, 10:08.00-.53, 10:09.40-.73)
  downIn: [9, 12],         // frames until the struck man is down (FR 10:04.20-.37, 10:33.0-.4, 10:59.40-.70)
  thrown: [1, 2],          // body heights a man is thrown by a heavy blow (FR 10:04.20-.37: 5 lengths by a giant; a man's blow on a board: 1-2)
  volley: { shots: 2, rank: 1.2, struck: .8, flight: .7, ripple: [2, 7] }, // a volley is two shots: the rank 1.2 s, the struck 0.8 s; flight 0.7 s; releases 2-7 frames apart (FR 10:11.63-10:13.60)
  gapAtCut: [.12, .25],    // share of the frame's width of ground between the fronts in the aerial, from its first frame to the cut (FR 9:53.17-9:55.87)
  contactAfterCut: 11,     // frames from the cut to the ground to the first contact (FR 9:55.90-9:56.27)
  chargeViews: 7,          // views of the charge in 19 s, none twice, none over 4.2 s (FR 9:37.47-9:56.27)
  shotMedian: 1.83,        // s, the 41 shots of FR 9:30.87-10:59.97
};

/**
 * The battle's limits (each from ARMY_REF or the user's rules, film/guides/SWORD_FIGHT.md "The user's review of 2026-11-27"
 * and film/README.md guideline 12): what the battle keeps to
 * and what auditArmy names.
 */
export const BATTLE_LIMITS = {
  overlap: .45,     // m between two living men on their feet: the cast's figure is 0.5 m across the shoulders and 0.3 m deep, so under 0.45 one is inside the other side by side (a shoulder brushed in a press, 0.45-0.5, is not named)
  overlapFrames: 2, // ... for at least this many frames (one frame of it is not seen)
  sameFrames: 3,    // frames two neighbours (within `near`) may be at one moment of one blow together
  near: 3,          // m
  stepPhase: .25,   // radians: two running neighbours within this of each other's step are in step
  inStep: .35,      // share of running neighbour pairs in step over which a rank reads as marching in step (random: 8%)
  gap: 8,           // m of a clash front with nobody fighting
  gapFrames: 30,    // ... for this long
  stepLen: [.3, 2.3], // m a step may cover (a man whose feet go slower or faster than the ground slides)
  thrownBlade: .35, // m a body may travel after a blade has reached it (a fall, not a throw)
  wait: 54,         // frames between two blows of one fight (MELEE_LIMITS.wait: 1.8 s)
};

// ------------------------------------------------------------------ a unit: slots with a ragged front
/**
 * makeUnit({ id, side, kind = 'foot' | 'horse' | 'archer', rows, cols, anchor: [x, z] (the middle of the front rank at
 * the start), facing: [dx, dz], spacing, rowGap, jitter, seed, knots: { share, size, ahead }, strength, n }) -> unit.
 * unit.slots[i]: { id, unit, side, kind, i, row, col, right (m to the right of the anchor), back (m behind the front),
 * ahead (m his knot runs ahead in a charge), seed, speedK, cadK, phase0, tall }. Knots: the front rank is cut into runs
 * of knot.size men; `share` of the runs are given 2-5 m ahead (FR 9:44.5), the rest 0-1 m; the ranks behind a little.
 */
export function makeUnit({ id, side, kind = 'foot', rows = 4, cols = 10, anchor = [0, 0], facing = [0, -1], spacing = ARMY_REF.spacing, rowGap = ARMY_REF.rowGap, jitter = .3, seed = 1, knots = { share: .35, size: ARMY_REF.knot, ahead: ARMY_REF.knotAhead }, strength = 1, n = rows * cols, tall = [.96, 1.05], weapon = 'sword', shield = true, body = null } = {}) {
  const fn = Math.hypot(facing[0], facing[1]) || 1, f = [facing[0] / fn, facing[1] / fn];
  const runs = []; { let c = 0, k = 0; while (c < cols) { const len = Math.round(lerp(knots.size[0], knots.size[1], rnd(seed, 91, k))); runs.push([c, Math.min(cols, c + len)]); c += len; k++; } }
  const every = Math.max(1, Math.round(1 / Math.max(.05, knots.share))), first = seed % every; // (a knot every 1/share runs, the first by the seed: a front always has one)
  const runAhead = runs.map((_, k) => (knots.share > 0 && (k - first) % every === 0 && k >= first ? lerp(knots.ahead[0], knots.ahead[1], rnd(seed, 94, k)) : rnd(seed, 95, k)));
  const slots = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), col = i % cols, r = (a, b) => rnd(seed, i * 7 + a, b);
    const run = runs.findIndex(([a, b]) => col >= a && col < b);
    const ahead = row === 0 ? runAhead[run] + r(1, 1) * .6 : rnd(seed, 97, run) < knots.share ? runAhead[run] * .5 * r(2, 2) : r(3, 3) * .8;
    slots.push({
      id: `${id}:${i}`, unit: id, side, kind, i, row, col,
      right: (col - (cols - 1) / 2) * spacing + (r(4, 4) - .5) * jitter * 2 + (row % 2 ? spacing * .5 : 0),
      back: row * rowGap + (r(5, 5) - .5) * jitter * 2,
      ahead, seed: seed * 1000 + i,
      speedK: lerp(.94, 1.07, r(6, 6)), cadK: lerp(.94, 1.06, r(7, 7)), phase0: r(8, 8) * TAU,
      tall: lerp(tall[0], tall[1], r(9, 9)), luck: r(10, 10),
    });
  }
  // body: a horse's length and width on the ground (m): no two horses' bodies are let inside each other (createBattle). The
  // default is the game's horse at cineRide's 1.42 (2.3 m nose to rump at 1.12, about 0.78 m across the barrel)
  const bodyOf = body ?? (kind === 'horse' ? { length: 2.9, width: .98 } : null);
  return { id, side, kind, rows, cols, anchor: [...anchor], facing: f, spacing, rowGap, slots, strength, weapon, shield, seed, body: bodyOf };
}

// ------------------------------------------------------------------ routes
/**
 * A unit's route: keys [[t, x, z], ...] of its anchor (the middle of its front), straight between keys and eased in
 * and out (a unit does not start or stop in one frame: `ease` seconds each way). routeAt(keys, t) -> { x, z, vx, vz,
 * speed }. Before the first key and after the last the anchor stands.
 */
export function routeAt(keys, t, { ease = .8 } = {}) {
  if (!keys?.length) return { x: 0, z: 0, vx: 0, vz: 0, speed: 0 };
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], vx: 0, vz: 0, speed: 0 };
  const last = keys.at(-1); if (t >= last[0]) return { x: last[1], z: last[2], vx: 0, vz: 0, speed: 0 };
  // the anchor's distance along the polyline is a function of time with the speed of each leg, the corners eased:
  // speed(t) of leg i is its length / its time; at every key the speed blends over `ease` s (a start and a stop too)
  const legs = []; for (let i = 0; i < keys.length - 1; i++) { const [t0, x0, z0] = keys[i], [t1, x1, z1] = keys[i + 1], L = Math.hypot(x1 - x0, z1 - z0); legs.push({ t0, t1, x0, z0, x1, z1, L, v: L / Math.max(1e-6, t1 - t0) }); }
  const speedAt = s => { // the eased speed at time s
    let v = 0; for (let i = 0; i < legs.length; i++) { const g = legs[i]; if (s < g.t0 || s > g.t1) continue; v = g.v;
      const prev = i ? (legs[i - 1].v + g.v) / 2 : 0, next = i < legs.length - 1 ? (legs[i + 1].v + g.v) / 2 : 0, e = Math.min(ease, (g.t1 - g.t0) / 2); // (from standing at the first key, to standing at the last; at a corner the two legs meet at their mean)
      if (s < g.t0 + e) v = lerp(prev, g.v, smooth((s - g.t0) / e)); else if (s > g.t1 - e) v = lerp(g.v, next, smooth((s - (g.t1 - e)) / e)); }
    return v; };
  // distance by integrating the eased speed (fine steps), then scaled so each leg's length is kept exactly
  const i = legs.findIndex(g => t >= g.t0 && t <= g.t1), g = legs[i], N = 24;
  const integ = (a, b) => { let s = 0; for (let k = 0; k < N; k++) s += speedAt(a + (b - a) * (k + .5) / N); return s * (b - a) / N; };
  const full = integ(g.t0, g.t1) || 1, d = integ(g.t0, t) * g.L / full, k = g.L > 1e-9 ? d / g.L : 0;
  const vs = speedAt(t) * g.L / full, ux = g.L > 1e-9 ? (g.x1 - g.x0) / g.L : 0, uz = g.L > 1e-9 ? (g.z1 - g.z0) / g.L : 0;
  return { x: lerp(g.x0, g.x1, k), z: lerp(g.z0, g.z1, k), vx: ux * vs, vz: uz * vs, speed: vs };
}

/** A runner's steps a second at a speed (m/s): a walk of 1.4 m/s 1.84 steps, a run of 5.5 m/s 2.85 (a step in 10.5 frames: FR 9:49.4-9:50.0, a step in 10-11 frames). */
export const cadence = v => clamp(1.5 + .245 * v, 1.5, 3.2);
/** How far into a run a man is (cineArmy's `stride`: 0 standing, 0.45 a walk, 1 a full run) at a speed. */
export const strideOf = v => (v < .12 ? 0 : v < 1.6 ? .45 * v / 1.6 : .45 + .55 * clamp((v - 1.6) / 3.6));

// ------------------------------------------------------------------ the battle
const ROLE = { a: 0, b: 1 };
/**
 * createBattle({ units, plans, from = 0, to, fps = 30, rules, scripted, hidden }) -> battle, played once.
 * arrowUnseats (off unless asked for): an arrow that strikes a RIDER takes him out of the saddle and his horse runs on alone, as a pass that unseats does
 * (without it the arrow puts rider and horse down together where they are). His fall is { cause: 'unseat', shot: true, arrow, rider: true }: over the croup and
 * down 2.2 m on at a gallop, off to one side beside a horse that stands; the arrow ends at his chest in the saddle (2.1 m), not at a man on foot's (1.3 m).
 * arrowUnseats: 'stands': the same, but the riderless horse pulls up (6 m/s2) and stands where it stops, for a field where running on would take it through a
 * line of men (a horse that runs on goes straight, and men on foot do not get out of its way). With either, men on foot steer clear of a riderless horse (1.6 m).
 * Opt-in, each off unless asked for (Longspoon, 2026-12-12): plan.stray: (man, t) => [dx, dz, face?] a man's own way off his place in the unit (a bogged horse backs, a spent man
 * lags); plan.spare: share | t => share of a unit's fights that end on a board with both men alive, and plan.rest: s | (t, man) => s he then stands off; rout.speed as a function
 * (x, z, t) => m/s; volley.only: [ids] the men a volley is shot at; plan.unhorse: { units, reach, every, share, during, stands } men on foot who cut a mounted enemy out of his
 * saddle as they pass (his fall: cause 'unseat', cut: true, by: the man); dismounts: [{ id, t, route, plan, side }] riders who get down on their own (state().afoot: { t, side, k },
 * k 0..1 over the 0.8 s he takes to step clear; unseated.kind 'dismount' and NO fall; horseOf().ridden false; from then on he is a man on foot who fights, is shot and routs as one);
 * plan.turn: rad/s the unit's men or horses turn at most (6);
 * solid (opt-in, m/s; Longspoon, 2026-12-12): a RIDDEN horse slower than this (standing, stuck, labouring in mud, walking) is a body that men on foot go round and are
 * set out of, as they go round a riderless horse (its half-width, their own and 0.3 m: film/README.md, hooves 0.3 m from every body; NOTES B-04). A faster horse is not:
 * a charge still strikes and shoves. A one-horse unit that never moves (a drum, a cart) is a solid body this way too.
 * plan.throwIn (opt-in, with plan.strikes): a horse of the unit going 2.5 m/s or more throws down, out to his side, every man of its strikes units its body runs into.
 *   With it, every body men go round (riderless horses too) keeps its ends 0.3 m further off (a walking or trotting horse's hooves reach 0.8 m fore and aft of its
 *   legs), and a man never takes the way round a body that runs into another body within 2 m: he takes the other way, or waits at its side (two horses side by side
 *   leave a gap no man fits in, and a man pushed out of one into the other was inside one of them); a man never walks deeper into a body near him, and last of all
 *   each frame a man on his feet still inside a horse's body, or nearer than 0.3 m to its legs and their reach (wedged, pressed in by the crowd, walked into), any
 *   horse at any speed, is shoved out to the nearest free place within 2.6 m, at most 0.3 m a frame (his steps: he scrambles out), and out to the side of a horse that goes on, never ahead of it.
 * plan.faceBelow (opt-in, m/s): the unit's men or horses keep their place's facing unless they go faster than this (0.6 without it), routing aside: a bogged horse that
 *   works about its spot or backs a few lengths keeps its head to the enemy instead of swinging round to each way it is pushed.
 * plan.bolt (opt-in, a horse unit, with arrowUnseats): { dir: [dx, dz], after: .4, turn: 2.4, speed: 3.4, run: 2.4 } a horse whose rider is shot pulls up, then after `after` s
 * wheels on its hinds to dir (turn rad/s, its feet stepping round) and runs `run` s at `speed` before it pulls up and stands (Longspoon: the four through the wall bolt
 * back out through the gap they cut, so that the men who close it have somewhere to stand).
 * startle.events[]: faces: [...], bodies: [...] the answers that fit that event, and kind 'volley' (a board raised to it is raised overhead: deeper, the head down).
 *   units    [makeUnit(...)]
 *   plans    { [unit id]: { route: [[t, x, z], ...] (the anchor), face: [dx, dz] (default: the unit's), speed (m/s the
 *            men may run to keep their place: default the route's own plus 30%), engage: [from, to] (when its men may
 *            meet the enemy), foes: [unit ids] (default every unit of another side), hold: true (archers: never
 *            engage), press: [t0, t1, k] (the ranks close up to k of their gap), charge: [t0, t1] (the knots run ahead),
 *            rout: { at, to: [x, z], speed }, strength: number | t => number, volleys: [{ t (the order), at: unit,
 *            count, hit: share that strike a man, flight: s, ripple: [lo, hi] s after the order }], pass: true (riders:
 *            they ride through and strike in passing), reach: m,
 *            react (opt-in, men on foot): { to: [horse unit ids], see: 2 (s: a horse closing on him over `over` m/s,
 *            4 by default, is seen this long before it reaches him), lane: 1.3 (m either side of a horse's line: in its
 *            lane), side: 3.2 (m: beside it), brace: [rows] (in the lane, these rows of the unit brace: the board up,
 *            leaning into it; the others turn and run), fleeShare: 0 (the share of the men beside a lane who run rather
 *            than step off it), step: 1.4 (m a man steps off the lane, in about 0.4 s), flee: { at: 1.0 (s before the
 *            horse reaches him he turns and runs), speed: 5 (m/s), run: 2 (s, then back to his plan: a rout walks) },
 *            anySide: false (opt-in: his own side's horses in `to` too: a man in a rout gets out of the way of his own riders galloping by),
 *            scatter: false (opt-in: he only ever steps aside, never braces or runs, and steps aside afresh when another horse comes down where he stepped to) }
 *            (HORSE_RIDING.md act VIII: the boards come up 6-14 frames into the act, about 2 s before the riders pass;
 *            the riders' strike or shove then takes whoever is still in the lane),
 *            swing (opt-in, riders): true: a rider's copy cuts from the saddle as he strikes a man on foot (state's
 *            `cut`, copyPose: wound up over the shoulder in 9 frames, down in 3, through behind in 5),
 *            strikeEvery: .7 (s between two strikes of one rider at men on foot), accel (opt-in: m/s/s a man or a horse of the unit may speed up or slow down at; 5 for a horse, 7 a man: a horse pulled up on sliding hinds stops at about 7.5, HORSE_RIDING.md act II) }
 *   scripted [{ a: id, b: id, from: t (they make for each other), blows: [{ t, by: 'a' | 'b', on: 'board' | 'blade' |
 *            'body' | 'heavy' | 'kick', weight }] }] a fight the film shows close: its two men pair at `from`, stand
 *            where the battle has them and play exactly these blows (the last on a body, 'heavy' or 'kick' ends the
 *            man struck)
 *   hidden   [{ id, from, to }] men a full figure stands in for: list() leaves them out (state() still has them)
 * What it keeps for every man, every frame: x, z, yaw, speed, phase; and for each the blows he gave and took, his
 * fall, the arrows in him. state(id, t) reads them back (attack, guard, dead, lift, fallDir: cineArmy's names).
 */
export function createBattle({ units = [], plans = {}, from = 0, to = 10, fps = FPS, rules = {}, scripted = [], hidden = [], passes = [], startle = null, arrowUnseats = false, arrowFall = 'blend', dismounts = [], solid = null } = {}) {
  const L = { ...BATTLE_LIMITS, ...rules }, dt = 1 / fps, NF = Math.max(1, Math.round((to - from) * fps)) + 1;
  const AU = arrowUnseats ? { stands: arrowUnseats === 'stands', back: arrowFall === 'back' } : null, loose = [];   // (loose: the riders whose horses go on without them)
  const men = [], byId = new Map(), unitOf = new Map(units.map(u => [u.id, u]));
  for (const u of units) for (const s of u.slots) { const m = { ...s, u, plan: plans[u.id] ?? {}, idx: men.length }; men.push(m); byId.set(s.id, m); }
  for (const u of units) if (u.kind === 'horse' && !u.body) u.body = { length: 2.9, width: .98 };   // (a unit made before makeUnit knew bodies)
  const horseIdx = men.filter(m => m.kind === 'horse').map(m => m.idx);
  const N = men.length;
  // (dismounts, opt-in) a rider who has got down is a man on foot from then on: everything below that asks "a horse?" asks it of the moment
  const SOL = solid > 0 ? solid : 0, solids = [], SOL_END = .3;   // (solid: a body's ends kept 0.3 m further off, for its hooves' reach at a walk and a trot)   // (solid, opt-in: see above)
  const DISM = dismounts.map(d => ({ ...d })), DIS = DISM.length > 0, DISMOUNT_S = .8, isHorse = i => men[i].kind === 'horse' && !men[i].afoot;
  // the record: per frame per man
  const X = new Float32Array(NF * N), Z = new Float32Array(NF * N), YAW = new Float32Array(NF * N), SPD = new Float32Array(NF * N), PH = new Float32Array(NF * N);
  // a horse whose rider is down runs on as a body of its own (kept apart from the other horses as the ridden ones are): its track
  const NH = horseIdx.length, hk = new Map(horseIdx.map((i, k) => [i, k])), HX = new Float32Array(NF * NH), HZ = new Float32Array(NF * NH), HYAW = new Float32Array(NF * NH), HSPD = new Float32Array(NF * NH), HPH = new Float32Array(NF * NH);
  const pairs = [], blows = [], downs = [], arrows = [], events = [], blowsLive = [];
  const hiddenOf = id => hidden.filter(h => h.id === id);
  // ---- plans read at time t
  // (a unit's route is read once a frame for all its men: the route's integral is the costly part of a frame)
  const rcache = new Map(); let rcacheT = NaN;
  const routeOf = (m, t) => { if (t !== rcacheT) { rcache.clear(); rcacheT = t; } let r = rcache.get(m.unit); if (!r) { r = routeAt(m.plan.route ?? [[0, ...m.u.anchor]], t); rcache.set(m.unit, r); } return r; };
  const planFace = (m, t) => { const p = m.plan; if (p.face) { const n = Math.hypot(...p.face) || 1; return [p.face[0] / n, p.face[1] / n]; } const r = routeOf(m, t); if (r.speed > .3) return [r.vx / r.speed, r.vz / r.speed]; return m.u.facing; };
  const strengthOf = (u, t) => { const s = plans[u.id]?.strength ?? u.strength; return typeof s === 'function' ? s(t) : s; };
  const inWin = (w, t) => !w || (t >= w[0] && t <= w[1]);
  const routing = (m, t) => !!m.plan.rout && t >= m.plan.rout.at;
  const surge = (m, t) => { const c = m.plan.charge; if (!c) return 0; return t < c[0] ? 0 : t > c[1] ? 1 : smooth((t - c[0]) / Math.max(.5, (c[1] - c[0]) * .35)); };
  const pressK = (m, t) => { const p = m.plan.press; if (!p) return 1; return t < p[0] ? 1 : lerp(1, p[2], smooth((t - p[0]) / Math.max(.1, p[1] - p[0]))); };
  /** Where a man's place in his unit is at time t, and how fast it goes. */
  function placeOf(m, t) {
    if (m.afoot) { const r = routeAt(m.plan.route, t); return { x: r.x, z: r.z, vx: r.vx, vz: r.vz, speed: r.speed, f: r.speed > .3 ? [r.vx / r.speed, r.vz / r.speed] : m.afoot.face }; }   // (dismounts: he goes his own route)
    const r = routeOf(m, t), f = planFace(m, t), rt = [-f[1], f[0]], back = m.back * pressK(m, t), ah = m.ahead * surge(m, t);
    const p = { x: r.x + rt[0] * m.right - f[0] * back + f[0] * ah, z: r.z + rt[1] * m.right - f[1] * back + f[1] * ah, vx: r.vx, vz: r.vz, speed: r.speed, f };
    if (m.plan.stray) { const o = m.plan.stray(m, t); if (o) { p.x += o[0]; p.z += o[1]; if (o[2]) p.f = o[2]; } }   // (plan.stray, opt-in: a man's own way off his place in the unit, and the way he then faces)
    return p;
  }
  /** In the melee: the nearest living, unpaired enemy within 14 m of a free man (null: none; he keeps his place in the line). */
  // (one hunter to a man: a man another is already making for is left to him, so two do not run into one place)
  const hunted = new Map(); let huntedT = NaN;
  // a room (scripted[].room): the ring of open ground round a fight the film comes close to. It opens 1 s before the pair make
  // for each other and is full 2.4 s before their first blow; nobody else starts a fight inside it or is hunted into it
  const ROOM_EARLY = 1.0;
  const roomOpen = (sc, t) => { if (!sc.room) return 0; const last = sc.lastT ?? (sc.lastT = Math.max(...sc.blows.map(b => b.t))); return t < sc.from - ROOM_EARLY || t > last + 1.2 ? 0 : smooth((t - sc.from + ROOM_EARLY) / ROOM_EARLY); };
  const inRoom = (j, t) => { const s = st[j], id = men[j].id; for (const sc of scripted) { if (!roomOpen(sc, t) || sc.a === id || sc.b === id) continue; const a = st[byId.get(sc.a).idx], b = st[byId.get(sc.b).idx]; if (Math.hypot(s.x - (a.x + b.x) / 2, s.z - (a.z + b.z) / 2) < sc.room - .5) return true; } return false; };
  function huntOf(i, t) { if (t !== huntedT) { hunted.clear(); huntedT = t; } const s = st[i], m = men[i]; let best = null, bd = 14; near(s.x, s.z, 14, j => { const o = men[j], so = st[j]; if ((so.down && so.down.t <= t) || so.pair || !isFoe(m, o) || o.kind === 'horse' || o.plan.hold || (hunted.has(j) && hunted.get(j) !== i) || (scriptOf.has(o.id) && !scriptOf.get(o.id).done) || inRoom(j, t)) return; const d = Math.hypot(so.x - s.x, so.z - s.z); if (d < bd) { bd = d; best = j; } }); if (best !== null) hunted.set(best, i); return best; }
  // ---- live state
  const st = men.map(m => { const p = placeOf(m, from); return { x: p.x, z: p.z, vx: 0, vz: 0, yaw: yawOf(...p.f), ph: m.phase0, pair: null, down: null, freeAt: -Infinity, mount: m.kind === 'horse', unseated: null, nextPass: -Infinity }; });
  const scriptOf = new Map(); for (const s of scripted) { scriptOf.set(s.a, s); scriptOf.set(s.b, s); }
  /** A man the film has a fight for is kept for it: no arrow, rider or other fight takes him before its last blow. */
  const kept = (id, t) => { const sc = scriptOf.get(id); return !!sc && t <= Math.max(...sc.blows.map(b => b.t)) + .05; };
  const isFoe = (a, b) => { if (a.side === b.side) return false; const fa = a.plan.foes; return !fa || fa.includes(b.unit); };
  const living = i => !st[i].down || st[i].down.t > curT;
  let curT = from;
  // ---- a grid for neighbours
  const CELL = 4, grid = new Map(), key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
  const rebuild = () => { grid.clear(); for (let i = 0; i < N; i++) { const k = key(Math.floor(st[i].x / CELL), Math.floor(st[i].z / CELL)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); } };
  const near = (x, z, r, fn) => { const c0 = Math.floor((x - r) / CELL), c1 = Math.floor((x + r) / CELL), d0 = Math.floor((z - r) / CELL), d1 = Math.floor((z + r) / CELL); for (let cx = c0; cx <= c1; cx++) for (let cz = d0; cz <= d1; cz++) { const a = grid.get(key(cx, cz)); if (a) for (const j of a) fn(j); } };
  // ---- a fight between two men
  function exchange(ia, ib, t, script = null) {
    const A_ = men[ia], B_ = men[ib], seed = A_.seed * 31 + B_.seed * 17;
    const sa = strengthOf(A_.u, t) * (routing(A_, t) ? .35 : 1), sb = strengthOf(B_.u, t) * (routing(B_, t) ? .35 : 1);
    const dist = Math.hypot(st[ib].x - st[ia].x, st[ib].z - st[ia].z), ux = (st[ib].x - st[ia].x) / (dist || 1), uz = (st[ib].z - st[ia].z) / (dist || 1), vrel = (st[ia].vx - st[ib].vx) * ux + (st[ia].vz - st[ib].vz) * uz, close = Math.max(0, dist - ARMY_REF.apart) / Math.max(2.4, vrel) + (vrel > 3 ? -.05 : .25); // (the two cover what is between them at the speed they close: runners strike as they arrive (FR 9:56.27), men at a walk are set before the first wind-up)
    let list;
    if (script) list = script.blows.map(b => ({ ...b, by: b.by === 'a' ? (script.a === A_.id ? ia : ib) : (script.a === A_.id ? ib : ia) })).map(b => ({ t: b.t, by: b.by, to: b.by === ia ? ib : ia, on: b.on, weight: b.weight ?? (b.on === 'heavy' ? 3 : 2), scripted: true }));
    else {
      const n = 1 + Math.floor(rnd(seed, 1) * 3), aWins = rnd(seed, 2) < sa / (sa + sb), win = aWins ? ia : ib, lose = aWins ? ib : ia;
      let at = t + close + ((vrel > 3 ? 2 : 8) + Math.floor(rnd(seed, 3) * 9)) * dt; list = [];
      let by = rnd(seed, 4) < .5 ? ia : ib;
      for (let k = 0; k < n; k++) { // the blows that are taken on the board or the blade
        list.push({ t: at, by, to: by === ia ? ib : ia, on: rnd(seed, 10 + k) < .6 ? 'board' : 'blade', weight: 2 });
        at += (ARMY_REF.blowGap[0] + Math.floor(rnd(seed, 20 + k) * (ARMY_REF.blowGap[1] - ARMY_REF.blowGap[0] + 1))) * dt;
        by = rnd(seed, 30 + k) < .7 ? (by === ia ? ib : ia) : by;
      }
      const spareOf = q => { const v = q.plan.spare; return (typeof v === 'function' ? v(t) : v) ?? 0; }, spare = Math.max(spareOf(A_), spareOf(B_));   // (plan.spare, opt-in: the share of a unit's fights that end on a board, both men alive)
      const r = rnd(seed, 40), on = spare > 0 && rnd(seed, 41) < spare ? 'board' : r < .82 ? 'body' : r < .93 ? 'heavy' : 'kick';
      list.push({ t: at, by: win, to: lose, on, weight: on === 'heavy' ? 3 : 2 });
    }
    if (!script) { // no two neighbours at one moment of one blow (FR: no two fighters in one pose in any frame read): a blow within 2 frames of a blow by a man within 4 m goes 3 frames later
      const mx = (st[ia].x + st[ib].x) / 2, mz = (st[ia].z + st[ib].z) / 2, others = [];
      near(mx, mz, 4.5, j => { if (j === ia || j === ib) return; for (const ob of blowsLive) if (ob.by === j) others.push(ob.t); });
      let shift = 0, prev = null; for (const b of list) { b.t += shift; const most = prev === null ? 12 : Math.floor((prev + (BATTLE_LIMITS.wait - 4) * dt - b.t) / (2 * dt)); let k = 0; while (k < Math.min(12, most) && others.some(o => Math.abs(o - (b.t + k * 2 * dt)) < 2.5 * dt)) k++; b.t += k * 2 * dt; shift += k * 2 * dt; prev = b.t; } // (never so late that two blows of one fight are over 50 frames apart)
    }
    const p = { id: pairs.length, a: ia, b: ib, from: t, blows: list, end: list.at(-1).t, scripted: !!script };
    for (const b of list) { b.pair = p.id; blows.push(b); blowsLive.push(b); }
    const last = list.at(-1);
    if (last.on === 'body' || last.on === 'heavy' || last.on === 'kick') { p.loser = last.to; p.winner = last.by; }
    pairs.push(p); st[ia].pair = p; st[ib].pair = p;
    return p;
  }
  function fallOf(i, b) { // the man struck by the last blow of his fight goes down; the record of how
    const s = st[i], by = st[b.by], ux = s.x - by.x, uz = s.z - by.z, n = Math.hypot(ux, uz) || 1, thrown = b.on === 'heavy' || b.on === 'kick';
    const H = 1.9 * (men[i].tall ?? 1), dist = thrown ? lerp(ARMY_REF.thrown[0], ARMY_REF.thrown[1], rnd(men[i].seed, 50)) * H * .6 : 0;
    // (fallDir: +1 back, away from the blow; a blade's man sometimes folds forward onto it)
    const back = thrown || rnd(men[i].seed, 51) < .6;
    s.down = { t: b.t + dt, by: b.by, cause: b.on === 'body' ? 'blade' : b.on, thrown, from: [s.x, s.z], dir: [ux / n, uz / n], dist, fallDir: back ? 1 : -1, yaw: s.yaw, frames: lerp(ARMY_REF.downIn[0], ARMY_REF.downIn[1], rnd(men[i].seed, 52)) };
    downs.push({ id: men[i].id, idx: i, unit: men[i].unit, side: men[i].side, ...s.down });
    events.push({ kind: thrown ? 'land' : 'fall', t: s.down.t + s.down.frames * dt, at: [s.x + ux / n * dist, s.z + uz / n * dist], strength: thrown ? 1 : .6, who: men[i].id });
  }
  // ---- volleys: each archer's shot at its time; the arrow ends in a man or in the ground
  const shots = [];
  for (const u of units) for (const v of plans[u.id]?.volleys ?? []) {
    const archers = men.filter(m => m.unit === u.id).slice(0, v.count ?? Infinity);
    // a ripple, nobody together (FR 10:12.30-10:12.50: three releases inside 6 frames, none on one frame; ARCHERY.md rankOrder): each archer his own frame,
    // in an order of their own, over ripple[0] .. ripple[0] + max(ripple span, 2.2 frames an archer: neighbours in the order 2-7 frames apart, FR 10:12.30-10:12.37)
    const rip = v.ripple ?? [.2, .5], span = Math.max(rip[1] - rip[0], archers.length * 2.2 / fps), order = archers.map((m, k) => ({ k, r: .55 * Math.abs(m.col - (u.cols - 1) / 2) / Math.max(1, u.cols) + .45 * rnd(m.seed, 60, Math.round(v.t * 10)) })).sort((p, q) => p.r - q.r);   // (the ripple runs out from the middle of the rank, each man at his own moment)
    order.forEach(({ k }, j) => { const m = archers[k]; shots.push({ m, t: v.t + rip[0] + span * (j + .2 + .6 * rnd(m.seed, 61)) / archers.length, at: v.at, hit: v.hit ?? .35, flight: v.flight ?? 1.1, k, volley: v }); });
  }
  shots.sort((a, b) => a.t - b.t);
  let nextShot = 0;
  // ---- play
  const scriptsPending = [...scripted];
  // the men who see a charge coming (plan.react), and the horses each of their units watches
  const reactors = men.filter(m => m.plan.react && m.kind !== 'horse').map(m => m.idx), reactHorses = new Map();
  for (const i of reactors) { const u = men[i].unit; if (!reactHorses.has(u)) { const to = men[i].plan.react.to; reactHorses.set(u, men.filter(o => o.kind === 'horse' && (men[i].plan.react.anySide || o.side !== men[i].side) && (!to || to.includes(o.unit))).map(o => o.idx)); } }
  for (let f = 0; f < NF; f++) {
    const t = from + f * dt; curT = t; rebuild();
    if (f % 15 === 0) for (let k = blowsLive.length - 1; k >= 0; k--) if (blowsLive[k].t < t - 1) blowsLive.splice(k, 1);
    // scripted pairs: they make for each other from their `from`
    for (const s of scriptsPending) if (!s.done && t >= s.from) { const ia = byId.get(s.a)?.idx, ib = byId.get(s.b)?.idx; if (ia === undefined || ib === undefined) { s.done = true; continue; } if (st[ia].pair) st[ia].pair.broken = t; if (st[ib].pair) st[ib].pair.broken = t; exchange(ia, ib, t, s); s.done = true; }
    // (dismounts, opt-in: [{ id, t, route, plan, side }]) a rider gets down on his own: his horse stands where it is (riderless, as arrowUnseats: 'stands' leaves one) and he
    // steps clear of it to the side he got down on in DISMOUNT_S, then goes on as a man on foot, on his own route and with his own plan (engage, foes, reach, rout, catchUp)
    for (const d of DISM) { if (d.done || t < d.t - 1e-9) continue; d.done = true; const m = byId.get(d.id); if (!m || m.kind !== 'horse') continue; const i = m.idx, s = st[i]; if (s.down || s.unseated) continue;
      const v = Math.hypot(s.vx, s.vz), fw = v > .3 ? [s.vx / v, s.vz / v] : dirOf(s.yaw), side = d.side ?? (rnd(m.seed, 75) < .5 ? -1 : 1), out = [-fw[1] * side, fw[0] * side], reach = m.u.body.width / 2 + .62;
      s.unseated = { t, from: [s.x, s.z], dir: fw, side, kind: 'dismount', yaw: s.yaw, horseOn: true, v0: v, stands: true, dismount: true };
      s.h = { x: s.x, z: s.z, vx: s.vx, vz: s.vz, yaw: s.yaw, ph: s.ph }; loose.push(i);
      m.afoot = { t, from: [s.x, s.z], out, reach, side, face: m.u.facing, S: DISMOUNT_S };
      m.plan = { ...m.plan, strikes: undefined, pass: false, accel: undefined, react: undefined, stray: undefined, ...(d.plan ?? {}), route: d.route ?? [[t, s.x + out[0] * reach, s.z + out[1] * reach]] };
      s.ph = m.phase0; s.freeAt = t + DISMOUNT_S + .2; events.push({ kind: 'dismount', t, at: [s.x, s.z], who: m.id }); }
    // volleys loosed now
    while (nextShot < shots.length && shots[nextShot].t <= t) {
      const sh = shots[nextShot++], ai = sh.m.idx; if (!living(ai)) continue;
      // the target: a living man of that unit, the nearest few to the archer, spread by his place in the rank
      const cand = men.filter(m => m.unit === sh.at && living(m.idx) && !st[m.idx].down && !kept(m.id, sh.t + sh.flight + .1) && (!sh.volley.only || sh.volley.only.includes(m.id))).map(m => ({ m, d: Math.hypot(st[m.idx].x - st[ai].x, st[m.idx].z - st[ai].z) })).sort((p, q) => p.d - q.d).slice(0, 24);
      if (!cand.length) continue;
      const fresh = cand.filter(c => !(st[c.m.idx].arrowsDue ?? []).some(x => !x.done)), pool = fresh.length ? fresh : cand;   // (a man not already the mark of an arrow in the air, while there is one)
      const tg = pool[Math.floor(rnd(sh.m.seed, 70, Math.round(sh.t * 30)) * pool.length)].m, ti = tg.idx, T_ = sh.flight;
      const px = st[ti].x + st[ti].vx * T_, pz = st[ti].z + st[ti].vz * T_, hit = rnd(sh.m.seed, 71, Math.round(sh.t * 30)) < sh.hit;
      const miss = hit ? [0, 0] : [(rnd(sh.m.seed, 72) - .5) * 5, (rnd(sh.m.seed, 73) - .5) * 5 + 1.5 * Math.sign(pz - st[ai].z || 1)];
      const ar = { id: arrows.length, by: sh.m.id, t0: sh.t, T: T_, from: [st[ai].x, 1.5, st[ai].z], to: [px + miss[0], hit ? 1.3 : 0, pz + miss[1]], into: hit ? 'body' : 'ground', who: hit ? tg.id : null, hitAt: sh.t + T_ };
      arrows.push(ar); events.push({ kind: 'loose', t: sh.t, at: [st[ai].x, st[ai].z], who: sh.m.id });
      if (hit) (st[ti].arrowsDue ??= []).push(ar);
    }
    // arrows that arrive now: the man answers on the hit frame and goes down where he stands (an arrow in the body ends a regular soldier)
    for (let i = 0; i < N; i++) { const due = st[i].arrowsDue; if (!due) continue; for (const ar of due) if (!ar.done && t >= ar.hitAt - 1e-9) { ar.done = true; if (st[i].down && st[i].down.t <= t) { ar.into = 'body'; ar.late = true; ar.to = [st[i].x, .25, st[i].z]; continue; } ar.to = [st[i].x, 1.3, st[i].z]; if (st[i].pair && !st[i].down) { const p = st[i].pair; p.broken = t; const o = p.a === i ? p.b : p.a; st[o].pair = null; st[o].freeAt = t + 8 * dt; } st[i].pair = null;
      if (AU && men[i].kind === 'horse' && !st[i].unseated) {   // a rider shot from the saddle: he goes over the croup, his horse runs on
        const s2 = st[i], v = Math.hypot(s2.vx, s2.vz), fw = v > .3 ? [s2.vx / v, s2.vz / v] : dirOf(s2.yaw), side = rnd(men[i].seed, 74) < .5 ? -1 : 1, k = clamp(v / 6);
        let fx = fw[0] * k - fw[1] * side * (1 - k), fz = fw[1] * k + fw[0] * side * (1 - k), fn = Math.hypot(fx, fz) || 1, fall = [fx / fn, fz / fn], dist = lerp(1.3, 2.2, k);
        // arrowFall 'back' (HORSE_RIDING S11, the user 2026-12-13: a rider hit from the front falls off backwards over the croup, never sideways): his body goes back along the horse's own heading (its yaw: a bogged horse slides sideways, its rider still goes over the croup), a few degrees off it
        if (AU.back) { const hd = dirOf(s2.yaw), j = (rnd(men[i].seed, 75) - .5) * .5, c = Math.cos(j), sn = Math.sin(j); fall = [-hd[0] * c + hd[1] * sn, -hd[1] * c - hd[0] * sn]; dist = lerp(1.1, 1.9, k); }   // (at a gallop he comes down ahead, carried on; off a horse that stands, to its side)
        ar.to = [s2.x, 2.1, s2.z]; ar.rider = true;
        s2.unseated = { t, from: [s2.x, s2.z], dir: fw, side, kind: 'back', yaw: s2.yaw, horseOn: true, v0: AU.stands ? v : Math.max(4, v), stands: AU.stands, arrow: ar.id };
        s2.down = { t, by: null, cause: 'unseat', shot: true, thrown: true, from: [s2.x, s2.z], dir: fall, dist, fallDir: 1, yaw: s2.yaw, frames: 16, rider: true, arrow: ar.id };
        downs.push({ id: men[i].id, idx: i, unit: men[i].unit, side: men[i].side, ...s2.down }); events.push({ kind: 'land', t: t + 16 * dt, at: [s2.x + fall[0] * dist, s2.z + fall[1] * dist], strength: 1, who: men[i].id }); continue; }
      st[i].down = { t: t, by: null, cause: 'arrow', thrown: false, from: [st[i].x, st[i].z], dir: [0, 0], dist: 0, fallDir: 1, yaw: st[i].yaw, frames: 12, arrow: ar.id }; downs.push({ id: men[i].id, idx: i, unit: men[i].unit, side: men[i].side, ...st[i].down }); events.push({ kind: 'fall', t: t + 12 * dt, at: [st[i].x, st[i].z], strength: .6, who: men[i].id }); } }
    // men on foot who see a charge coming (plan.react, opt-in): a horse closing on him over `over` m/s, within `see` s of
    // him and `side` m of its line. In its lane he braces (the board up, leaning into it) or, in the rows that do not
    // brace, turns and runs `flee.at` s before it arrives; beside it he steps off the lane, or runs. Who is still in the
    // lane when the horse comes is the riders' (plan.strikes below). A man already reacting holds on while another horse
    // comes down the same lane.
    for (const i of reactors) {
      const m = men[i], s = st[i], R_ = m.plan.react; if (s.down || s.pair || (s.react && s.react.kind === 'flee' && t < s.react.until)) continue;
      let best = null;
      for (const j of reactHorses.get(m.unit)) { const o = st[j]; if (o.down || o.unseated) continue; const sp = Math.hypot(o.vx, o.vz); if (sp < (R_.over ?? 4)) continue;
        const ux = o.vx / sp, uz = o.vz / sp, dx = s.x - o.x, dz = s.z - o.z, along = dx * ux + dz * uz; if (along < 0) continue;
        const tta = Math.max(0, along - 1.2) / sp, lat = dx * -uz + dz * ux; if (tta > (R_.see ?? 2) || Math.abs(lat) > (R_.side ?? 3.2)) continue;
        if (!best || tta < best.tta) best = { j, tta, lat, ux, uz, sp }; }
      if (!best) continue;
      if (s.react && t < s.react.until && R_.scatter && s.react.kind === 'scatter' && best.j !== s.react.horse && Math.abs((s.react.spot[0] - st[best.j].x) * -best.uz + (s.react.spot[1] - st[best.j].z) * best.ux) < (R_.lane ?? 1.3) + .6) s.react = null;   // (scatter: his spot is in this other horse's lane: he steps off it afresh)
      if (s.react && t < s.react.until) { s.react.until = Math.max(s.react.until, t + best.tta + (s.react.kind === 'scatter' ? 1.2 : .9)); s.react.horse = best.j; continue; }
      const inLane = Math.abs(best.lat) < (R_.lane ?? 1.3), sgn = Math.sign(best.lat) || (rnd(m.seed, 122) < .5 ? -1 : 1), right = [-best.uz, best.ux];
      const kind = R_.scatter ? 'scatter' : inLane ? ((R_.brace ?? [0, 1]).includes(m.row) ? 'brace' : 'flee') : (rnd(m.seed, 121) < (R_.fleeShare ?? 0) ? 'flee' : 'scatter');   // (scatter: he steps aside, in its lane or beside it)
      const fl = R_.flee ?? {}, go = kind === 'flee' ? t + Math.max(0, best.tta - (fl.at ?? 1)) : t, step = (R_.step ?? 1.4) * lerp(.85, 1.15, rnd(m.seed, 123));
      const dir = kind === 'flee' ? (() => { const a = .5 + .5 * rnd(m.seed, 124), dx = best.ux + right[0] * sgn * a, dz = best.uz + right[1] * sgn * a, n = Math.hypot(dx, dz); return [dx / n, dz / n]; })() : [right[0] * sgn, right[1] * sgn];
      s.react = { t, kind, horse: best.j, go, dir, speed: (fl.speed ?? 5) * lerp(.92, 1.08, rnd(m.seed, 125)), spot: kind === 'scatter' ? [s.x + dir[0] * step, s.z + dir[1] * step] : [s.x, s.z],
        up: t + (4 + Math.floor(rnd(m.seed, 126) * 8)) * dt, until: kind === 'flee' ? go + (fl.run ?? 2) : t + best.tta + (kind === 'scatter' ? 1.2 : .9) };
      (m.reacts ??= []).push(s.react);
    }
    const reacting = (i, t) => { const r = st[i].react; return !!r && t < r.until; };
    // pairing: free men of opposing sides within reach meet, nearest first
    const want = [];
    for (let i = 0; i < N; i++) {
      const m = men[i], s = st[i]; if (s.down || s.pair || t < s.freeAt || m.plan.hold || routing(m, t) || !inWin(m.plan.engage, t) || isHorse(i) || scriptOf.has(m.id) && !scriptOf.get(m.id).done || inRoom(i, t) || reacting(i, t)) continue;
      const R = m.plan.reach ?? 6;
      near(s.x, s.z, R, j => { if (j <= i) return; const o = men[j], so = st[j]; if (so.down || so.pair || t < so.freeAt || o.plan.hold || isHorse(j) || !inWin(o.plan.engage, t) || !isFoe(m, o) || !isFoe(o, m) || scriptOf.has(o.id) && !scriptOf.get(o.id).done || inRoom(j, t) || reacting(j, t)) return; const d = Math.hypot(so.x - s.x, so.z - s.z); if (d < Math.min(R, o.plan.reach ?? 6)) want.push([d, i, j]); });
    }
    want.sort((p, q) => p[0] - q[0]);
    for (const [, i, j] of want) if (!st[i].pair && !st[j].pair) exchange(i, j, t);
    // a pass the film shows close (passes: [{ a, b, t, falls: 'a' | 'b', kind: 'back' | 'side' }]): on its frame the one strikes and the other comes off
    for (const sp of passes) { if (sp.done || t < sp.t - 1e-9) continue; sp.done = true; const ia = byId.get(sp.a)?.idx, ib = byId.get(sp.b)?.idx; if (ia === undefined || ib === undefined) continue;
      const by = sp.falls === 'a' ? ib : ia, to_ = sp.falls === 'a' ? ia : ib, s2 = st[to_]; if (s2.down) continue; const v = Math.hypot(s2.vx, s2.vz) || 1;
      blows.push({ t, by, to: to_, on: 'heavy', weight: 3, pass: true, pair: null, scripted: true });
      s2.unseated = { t: t + dt, from: [s2.x, s2.z], dir: [s2.vx / v, s2.vz / v], side: -1, kind: sp.kind ?? 'back', yaw: s2.yaw, horseOn: true, v0: Math.max(4, Math.hypot(s2.vx, s2.vz)) };
      s2.down = { t: t + dt, by, cause: 'unseat', thrown: true, from: [s2.x, s2.z], dir: [s2.vx / v, s2.vz / v], dist: 2.2, fallDir: 1, yaw: s2.yaw, frames: 16, rider: true };
      downs.push({ id: men[to_].id, idx: to_, unit: men[to_].unit, side: men[to_].side, ...s2.down }); events.push({ kind: 'land', t: t + 17 * dt, at: [s2.x + s2.vx / v * 2.2, s2.z + s2.vz / v * 2.2], strength: 1, who: men[to_].id });
      st[ia].nextPass = st[ib].nextPass = t + 1.2; }
    const inPass = id => passes.some(sp => !sp.done && (sp.a === id || sp.b === id));
    // riders pass through each other: a blow at the pass, and one of them may come off
    for (let i = 0; i < N; i++) {
      const m = men[i], s = st[i]; if (m.kind !== 'horse' || s.down || s.unseated || !m.plan.pass || !inWin(m.plan.engage, t) || t < s.nextPass || inPass(m.id)) continue;
      near(s.x, s.z, 3, j => { if (j <= i) return; const o = men[j], so = st[j]; if (o.kind !== 'horse' || so.down || so.unseated || !o.plan.pass || !isFoe(m, o) || t < so.nextPass || inPass(o.id)) return;
        const dx = so.x - s.x, dz = so.z - s.z, d = Math.hypot(dx, dz), closing = (so.vx - s.vx) * dx + (so.vz - s.vz) * dz < 0; if (d > 2.6 || !closing) return;
        const seed = m.seed * 13 + o.seed * 7, sa = strengthOf(m.u, t), sb = strengthOf(o.u, t), r = rnd(seed, 1);
        s.nextPass = so.nextPass = t + 1.2;
        const by = r < sa / (sa + sb) ? i : j, to_ = by === i ? j : i, falls = rnd(seed, 2) < .45;
        const b = { t, by, to: to_, on: falls ? (rnd(seed, 3) < .5 ? 'heavy' : 'body') : 'board', weight: falls ? 3 : 2, pass: true, pair: null };
        blows.push(b);
        if (falls) { const v = Math.hypot(st[to_].vx, st[to_].vz) || 1; st[to_].unseated = { t: t + dt, from: [st[to_].x, st[to_].z], dir: [st[to_].vx / v, st[to_].vz / v], side: rnd(seed, 4) < .5 ? -1 : 1, kind: b.on === 'heavy' ? 'back' : 'side', yaw: st[to_].yaw, horseOn: true, v0: Math.max(4, Math.hypot(st[to_].vx, st[to_].vz)) };
          st[to_].down = { t: t + dt, by, cause: b.on === 'heavy' ? 'unseat' : 'unseat', thrown: true, from: [st[to_].x, st[to_].z], dir: [st[to_].vx / v, st[to_].vz / v], dist: 2.2, fallDir: b.on === 'heavy' ? 1 : -1, yaw: st[to_].yaw, frames: 16, rider: true };
          downs.push({ id: men[to_].id, idx: to_, unit: men[to_].unit, side: men[to_].side, ...st[to_].down }); events.push({ kind: 'land', t: t + 17 * dt, at: [st[to_].x + st[to_].vx / v * 2.2, st[to_].z + st[to_].vz / v * 2.2], strength: 1, who: men[to_].id }); }
      });
    }
    // riders who ride into men on foot (plan.strikes: the units they cut at in passing): a blade from the saddle ends
    // its man where he stands; a horse's shoulder throws one (cineSwordFight.whatBlowDoes: a shove throws)
    for (let i = 0; i < N; i++) {
      const m = men[i], s = st[i]; if (!isHorse(i) || s.down || !m.plan.strikes || !inWin(m.plan.engage, t) || t < s.nextPass) continue;
      const sp = Math.hypot(s.vx, s.vz); if (sp < 3) continue;
      let best = null; near(s.x, s.z, 2.2, j => { const o = men[j], so = st[j]; if (isHorse(j) || so.down || !m.plan.strikes.includes(o.unit) || kept(o.id, t)) return; const dx = so.x - s.x, dz = so.z - s.z, d = Math.hypot(dx, dz), ahead = (dx * s.vx + dz * s.vz) / sp; if (d < 2.1 && ahead > -.2 && (!best || d < best.d)) best = { j, d }; });
      if (!best) continue;
      const j = best.j, seed = m.seed * 11 + men[j].seed, shoulder = rnd(seed, 5) < .25; s.nextPass = t + (m.plan.strikeEvery ?? .7);
      // (side: +1 the man is to the rider's right, -1 his left: a copy's cut goes to that side, copyPose)
      const b = { t, by: i, to: j, on: shoulder ? 'shove' : 'body', weight: shoulder ? 3 : 2, pass: true, pair: null, mounted: true, side: Math.sign((st[j].x - s.x) * -s.vz + (st[j].z - s.z) * s.vx) || 1 };
      blows.push(b);
      if (st[j].pair) { const p = st[j].pair; p.broken = t; const o = p.a === j ? p.b : p.a; st[o].pair = null; st[o].freeAt = t + 8 * dt; st[j].pair = null; }
      const ux = s.vx / sp, uz = s.vz / sp;
      st[j].down = { t: t + dt, by: i, cause: shoulder ? 'horse' : 'blade', thrown: shoulder, from: [st[j].x, st[j].z], dir: shoulder ? [ux, uz] : [0, 0], dist: shoulder ? 2.4 : 0, fallDir: shoulder ? 1 : (rnd(seed, 6) < .5 ? 1 : -1), yaw: st[j].yaw, frames: shoulder ? 14 : 11 };
      downs.push({ id: men[j].id, idx: j, unit: men[j].unit, side: men[j].side, ...st[j].down }); events.push({ kind: shoulder ? 'land' : 'fall', t: t + 12 * dt, at: [st[j].x, st[j].z], strength: shoulder ? 1 : .6, who: men[j].id });
    }
    // (plan.throwIn, opt-in, with plan.strikes: riders who break through men on foot) a horse going 2.5 m/s or more throws down every man of its strikes units whose figure
    // its body runs into (the chest and shoulder: a shove, cineSwordFight.whatBlowDoes), out to the side he stood on: nobody stands inside a horse that rides through him
    for (let i = 0; i < N; i++) { const m = men[i], s = st[i]; if (!isHorse(i) || !m.plan.throwIn || !m.plan.strikes || s.down || s.unseated || !inWin(m.plan.engage, t)) continue;
      const sp = Math.hypot(s.vx, s.vz); if (sp < 2.5) continue; const ux = s.vx / sp, uz = s.vz / sp, [fx, fz] = dirOf(s.yaw), bd = m.u.body, HL = bd.length / 2 + .25 + sp * dt * 3, HW = bd.width / 2 + .3;
      near(s.x, s.z, HL + 1.5, j => { const o = men[j], so = st[j]; if (isHorse(j) || so.down || !m.plan.strikes.includes(o.unit) || kept(o.id, t)) return; const rx = so.x - s.x, rz = so.z - s.z, lat = -rx * fz + rz * fx;
        if (Math.abs(rx * fx + rz * fz) > HL || Math.abs(lat) > HW) return;
        if (so.pair) { const p_ = so.pair; p_.broken = t; const o2 = p_.a === j ? p_.b : p_.a; st[o2].pair = null; st[o2].freeAt = t + 8 * dt; so.pair = null; }
        const sg = Math.sign(lat) || 1, out = [-fz * sg, fx * sg]; blows.push({ t, by: i, to: j, on: 'shove', weight: 3, pass: true, pair: null, mounted: true, side: Math.sign(rx * -s.vz + rz * s.vx) || 1 });
        so.down = { t: t + dt, by: i, cause: 'horse', thrown: true, from: [so.x, so.z], dir: out, dist: 1.4, fallDir: -1, yaw: so.yaw, frames: 14 };
        downs.push({ id: o.id, idx: j, unit: o.unit, side: o.side, ...so.down }); events.push({ kind: 'land', t: t + 12 * dt, at: [so.x + out[0] * 1.4, so.z + out[1] * 1.4], strength: 1, who: o.id }); }); }
    // (plan.unhorse, opt-in: { units: [ids], reach: 2.4, every: 1.2, share: .6, during: [t0, t1], stands: true }) men on foot who pass a mounted enemy cut at him: of the
    // men who come within reach of one, a share strike (a blow in passing, no fight), and their man comes out of the saddle on the side away from the blow; his horse stands
    for (let i = 0; i < N; i++) { const m = men[i], s = st[i], U = m.plan.unhorse; if (!U || isHorse(i) || s.down || s.pair || t < s.freeAt || t < (s.nextCut ?? -Infinity) || !inWin(U.during ?? m.plan.engage, t)) continue;
      const R = U.reach ?? 2.4; let best = null;
      near(s.x, s.z, R, j => { const o = men[j], so = st[j]; if (!isHorse(j) || so.down || so.unseated || o.side === m.side || (U.units && !U.units.includes(o.unit)) || kept(o.id, t) || hiddenOf(o.id).some(h => t >= h.from && t < h.to)) return; const d = Math.hypot(so.x - s.x, so.z - s.z); if (d < R && (!best || d < best.d)) best = { j, d }; });
      if (!best) continue; const j = best.j, s2 = st[j], seed = m.seed * 13 + men[j].seed; s.nextCut = t + (U.every ?? 1.2);
      if (rnd(seed, 7, Math.round(t * 30)) >= (U.share ?? .6)) continue;
      const [hx, hz] = dirOf(s2.yaw), side = Math.sign((s.x - s2.x) * -hz + (s.z - s2.z) * hx) || 1, v = Math.hypot(s2.vx, s2.vz), fall = [hz * side, -hx * side];   // (side: +1 the man on foot is to the rider's right; the rider falls to the other side)
      blows.push({ t, by: i, to: j, on: 'body', weight: 2, pass: true, pair: null, atRider: true, side });
      s2.unseated = { t: t + dt, from: [s2.x, s2.z], dir: v > .3 ? [s2.vx / v, s2.vz / v] : [hx, hz], side: -side, kind: 'side', yaw: s2.yaw, horseOn: true, v0: v, stands: U.stands !== false, cut: true };
      s2.down = { t: t + dt, by: i, cause: 'unseat', cut: true, thrown: true, from: [s2.x, s2.z], dir: fall, dist: 1.5, fallDir: 1, yaw: s2.yaw, frames: 16, rider: true };
      downs.push({ id: men[j].id, idx: j, unit: men[j].unit, side: men[j].side, ...s2.down }); events.push({ kind: 'land', t: t + 17 * dt, at: [s2.x + fall[0] * 1.5, s2.z + fall[1] * 1.5], strength: 1, who: men[j].id }); }
    // the blows that land now
    for (const p of pairs) { if (p.broken !== undefined && t > p.broken) continue; const lb = p.blows.at(-1);
      if (!p.settled && t >= lb.t - 1e-9) { p.settled = true; if (p.loser !== undefined && !st[p.loser].down) fallOf(p.loser, lb); const w = p.winner ?? p.a; for (const k of [p.a, p.b]) if (st[k].pair === p) { st[k].pair = null; if (!st[k].down) st[k].freeAt = t + (12 + 6) * dt; } if (p.loser === undefined) for (const k of [p.a, p.b]) { const v = men[k].plan.rest, rest = typeof v === 'function' ? v(t, men[k]) : v; st[k].freeAt = t + (rest ?? 10 * dt); } } }   // (plan.rest, opt-in: s a man stands off after a fight that ended on a board)
    // move
    if (SOL) { solids.length = 0; for (const i of horseIdx) { const s = st[i]; if (isHorse(i) && !s.h && !s.unseated && !(s.down && t >= s.down.t) && Math.hypot(s.vx, s.vz) < SOL) solids.push(i); } }   // (solid, opt-in: the ridden horses men go round this frame)
    let bodies_ = loose, bodiesN = -1; const bodiesNow = () => { if (bodiesN !== loose.length) { bodiesN = loose.length; bodies_ = loose.concat(solids); } return bodies_; };
      // (solid) a man on foot never moves INTO a body (riderless or solid): the part of his step that would take him nearer than its margin is taken off; a man running at one
      // stops at it (the steering's push alone, at 0.8 m, does not stop a man at 5 m/s). Three passes for a man between two or three; then he stands.
      const holdOff = (s, i) => { if (!s.nb?.length) return; for (let pass = 0; pass < 3; pass++) { let hit = false; for (const j of s.nb) { if (j === i && men[j].afoot && t < men[j].afoot.t + DISMOUNT_S) continue; const h = st[j].h ?? st[j]; if (Math.abs(s.x - h.x) > 4.5 || Math.abs(s.z - h.z) > 4.5) continue;
        const [fx, fz] = dirOf(h.yaw), bd = men[j].u.body, HL = Math.max(0, bd.length / 2 - .45) + SOL_END, R = bd.width / 2 + .57, rx = s.x + s.vx * dt - h.x, rz = s.z + s.vz * dt - h.z, a = clamp(rx * fx + rz * fz, -HL, HL), px = rx - fx * a, pz = rz - fz * a, d = Math.hypot(px, pz);
        if (d >= R || d < 1e-6) continue; const nx = px / d, nz = pz / d, into = -(s.vx * nx + s.vz * nz); if (into > 0) { s.vx += nx * into; s.vz += nz * into; hit = true; } } if (!hit) return; } s.vx = 0; s.vz = 0; };
      // (solid) is the way along a body's side, from where he stands, clear of every other body for 2 m? (a man between two bodies nearer than his width and their margins would be in both)
      const freeWay = (s, j, dx, dz) => { if (!dx && !dz) return false; for (let k = 1; k <= 4; k++) { const px = s.x + dx * k * .5, pz = s.z + dz * k * .5; for (const o of bodiesNow()) { if (o === j) continue; const ho = st[o].h ?? st[o]; if (Math.abs(ho.x - px) > 4 || Math.abs(ho.z - pz) > 4) continue;
        const [ox, oz] = dirOf(ho.yaw), bo = men[o].u.body, HLo = Math.max(0, bo.length / 2 - .45) + SOL_END, rx = px - ho.x, rz = pz - ho.z, ao = clamp(rx * ox + rz * oz, -HLo, HLo); if (Math.hypot(rx - ox * ao, rz - oz * ao) < bo.width / 2 + .55) return false; } } return true; };
    for (let i = 0; i < N; i++) {
      const m = men[i], s = st[i];
      if (s.down && t >= s.down.t) { s.vx = s.vz = 0; // a body: where it fell (a thrown one travels on its arc, then lies)
        if (s.down.thrown && !s.down.rider) { const k = clamp((t - s.down.t) / (s.down.frames * dt)), e = 1 - (1 - k) * (1 - k); s.x = s.down.from[0] + s.down.dir[0] * s.down.dist * e; s.z = s.down.from[1] + s.down.dir[1] * s.down.dist * e; }
        else if (s.down.rider) { const k = clamp((t - s.down.t) / (s.down.frames * dt)), e = 1 - (1 - k) ** 2; s.x = s.down.from[0] + s.down.dir[0] * s.down.dist * e; s.z = s.down.from[1] + s.down.dir[1] * s.down.dist * e; }
        record(f, i); continue; }
      if (m.afoot && t < m.afoot.t + DISMOUNT_S) { const a = m.afoot, k = smooth((t - a.t) / DISMOUNT_S), nx = a.from[0] + a.out[0] * a.reach * k, nz = a.from[1] + a.out[1] * a.reach * k, step = Math.hypot(nx - s.x, nz - s.z);   // (getting down: out of the saddle and clear of the horse's side)
        s.vx = (nx - s.x) / dt; s.vz = (nz - s.z) / dt; s.x = nx; s.z = nz; s.ph += PI * step / .6; record(f, i); continue; }
      let tx, tz, vmax, face = null;
      const pl = placeOf(m, t);
      if (s.pair && !s.down) { // in a fight: to his mark, 2 m from the other, facing him
        const o = st[s.pair.a === i ? s.pair.b : s.pair.a], dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || 1, mx = (s.x + o.x) / 2, mz = (s.z + o.z) / 2;
        tx = mx - dx / d * ARMY_REF.apart / 2; tz = mz - dz / d * ARMY_REF.apart / 2; vmax = 3.2; face = [dx / d, dz / d];
      } else if (reacting(i, t)) { // he has seen a charge coming (plan.react): braced on his spot, stepped off the lane, or running
        const r = s.react, hz = st[r.horse];
        if (r.kind === 'flee' && t >= r.go) { tx = s.x + r.dir[0] * 10; tz = s.z + r.dir[1] * 10; vmax = r.speed * m.speedK; }
        else { tx = r.spot[0]; tz = r.spot[1]; vmax = r.kind === 'scatter' ? 4.2 : 1.2; const hx = hz.x - s.x, hzz = hz.z - s.z, hn = Math.hypot(hx, hzz) || 1; face = [hx / hn, hzz / hn]; }
      } else if (routing(m, t)) { const r = m.plan.rout, dx = r.to[0] - s.x, dz = r.to[1] - s.z, d = Math.hypot(dx, dz) || 1; tx = s.x + dx / d * 10; tz = s.z + dz / d * 10; vmax = (typeof r.speed === 'function' ? r.speed(s.x, s.z, t) : r.speed ?? 5) * m.speedK; }   /* (rout.speed as a function of where he is, opt-in: a horse labours out of the mud and gallops on dry ground) */
      else if (m.plan.melee !== undefined && t >= m.plan.melee && !isHorse(i) && !m.plan.hold && (s.hunt = huntOf(i, t))) { // the mass breaks up: a free man makes for the nearest enemy who is free (FR 9:58-10:01: pairs and single men spread over the ground)
        const o = st[s.hunt], dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || 1; tx = o.x - dx / d * 2.3; tz = o.z - dz / d * 2.3; vmax = (m.plan.huntSpeed ?? 3.6) * m.speedK; face = [dx / d, dz / d];   // (plan.huntSpeed: opt-in, magic-vfx round 05, the user: "during battle, soldiers should rush, not walk")
      }
      else { tx = pl.x; tz = pl.z; vmax = Math.min(6.2, Math.max(m.plan.catchUp ?? 1.2, pl.speed * 1.3 + .6) * m.speedK);   /* (plan.catchUp: opt-in, magic-vfx round 05: a man left behind his place runs to it, he does not walk) */ if (isHorse(i)) vmax = Math.max(pl.speed * 1.15 + 1, 2) * m.speedK; }
      // seek: the velocity that brings him to his place in about a second, capped, with the acceleration a body has
      const rx_ = !s.pair && reacting(i, t), gain = s.pair || (rx_ && s.react.kind === 'scatter') ? 4 : 1.4; let wx = (tx - s.x) * gain + (s.pair || rx_ ? 0 : pl.vx * m.speedK), wz = (tz - s.z) * gain + (s.pair || rx_ ? 0 : pl.vz * m.speedK);
      const w = Math.hypot(wx, wz); if (w > vmax) { wx *= vmax / w; wz *= vmax / w; }
      // a fight the film comes close to keeps a ring of open ground round it (the lens stands in it): others give it room
      for (const sc of scripted) { if (!sc.room || sc.a === m.id || sc.b === m.id) continue; const open = roomOpen(sc, t); if (!open) continue; const ia = byId.get(sc.a).idx, ib = byId.get(sc.b).idx, mx = (st[ia].x + st[ib].x) / 2, mz = (st[ia].z + st[ib].z) / 2, dx = s.x - mx, dz = s.z - mz, d = Math.hypot(dx, dz); if (d < sc.room && d > 1e-6) { const k = (sc.room - d) / sc.room * 16 * open; wx += dx / d * k; wz += dz / d * k; } }   // (the ring opens over 1 s: men step out of it, they are not swept)
      // keep clear of the living (a body is 0.5 m wide: 0.75 m between middles) and step round the fallen
      const r0 = isHorse(i) ? 1.6 : .9;
      near(s.x, s.z, r0 + 1, j => { if (j === i) return; const o = st[j], dx = s.x - o.x, dz = s.z - o.z, d = Math.hypot(dx, dz); const r1 = (men[j].kind === 'horse' && !o.unseated) || isHorse(i) ? Math.max(r0, 1.6) : r0; if (d < 1e-6 || d > r1) return; const lying = o.down && t >= o.down.t; if (lying && isHorse(i)) return; const k = (r1 - d) / r1 * (lying ? 1.2 : 9) + (!lying && d < .62 ? 60 * (.62 - d) : 0); wx += dx / d * k; wz += dz / d * k; }); // (and hard within 0.62 m: a body is 0.5 m wide, and a pull to a mark must not squeeze two men into one) // (two fighters of neighbouring pairs give way to each other before their marks: a man is 0.5 m wide)
      // (arrowUnseats) a man on foot goes ROUND a riderless horse (a capsule along its heading: its half-width, his own and 0.3 m). Heading into it, he slides along it instead, round its nearer end, and keeps
      // that way round until he is clear (s.round: the pull back to a place straight behind it would otherwise hold him at its flank). A man whose place is inside it stands at its side.
      if ((AU || DIS || SOL) && !isHorse(i)) { let by = false; const nb = SOL ? (s.nb ??= []) : null; if (nb) nb.length = 0;
        for (const j of (SOL ? bodiesNow() : loose)) { const h = st[j].h ?? st[j], rx = s.x - h.x, rz = s.z - h.z; if (Math.abs(rx) > 4.6 || Math.abs(rz) > 4.6) continue; if (nb) nb.push(j); if (Math.abs(rx) > 4 || Math.abs(rz) > 4) continue;
          const [fx, fz] = dirOf(h.yaw), bd = men[j].u.body, HL = Math.max(0, bd.length / 2 - .45) + (SOL ? SOL_END : 0), R = bd.width / 2 + .55, a0 = rx * fx + rz * fz, ac = clamp(a0, -HL, HL), px = rx - fx * ac, pz = rz - fz * ac, d = Math.hypot(px, pz); if (d < 1e-6 || d > R + .8) continue;
          const nx = px / d, nz = pz / d, into = -(wx * nx + wz * nz); by = true; if (into <= 0) continue;
          const k = clamp((R + .8 - d) / .6), qx = tx - h.x, qz = tz - h.z, qa = clamp(qx * fx + qz * fz, -HL, HL), inside = Math.hypot(qx - fx * qa, qz - fz * qa) < R + .1;
          if (inside) { wx += nx * into * k; wz += nz * into * k; continue; }
          if (SOL && (qx - fx * qa) * nx + (qz - fz * qa) * nz > 0) { wx += nx * into * k; wz += nz * into * k; continue; }   // (solid: his place is on his own side of it, so he keeps off it and does not go round it)
          const gx = -nz, gz = nx, al = wx * gx + wz * gz;
          if (!s.round) s.round = Math.abs(a0) <= HL ? (Math.sign((gx * fx + gz * fz) * a0) || (i % 2 ? 1 : -1)) : Math.abs(al) > .05 ? Math.sign(al) : i % 2 ? 1 : -1;
          if (SOL && !freeWay(s, j, gx * s.round, gz * s.round)) s.round = freeWay(s, j, -gx * s.round, -gz * s.round) ? -s.round : 0;   // (solid: the way round that runs into another body is shut: the other way, or he waits at its side; never into the gap between two)
          const slide = (into - Math.min(0, al * s.round)) * k; wx += nx * into * k + gx * s.round * slide; wz += nz * into * k + gz * s.round * slide; }
        if (!by) s.round = 0; }
      { const w2 = Math.hypot(wx, wz), cap = isHorse(i) ? vmax : Math.min(vmax, 6.2); if (w2 > cap) { wx *= cap / w2; wz *= cap / w2; } } // (the push off a neighbour does not make a man run faster than a man runs)
      const A_ = m.plan.accel ?? (isHorse(i) ? 5 : 7), ax = wx - s.vx, az = wz - s.vz, a = Math.hypot(ax, az), lim = A_ * dt;
      if (a > lim) { s.vx += ax / a * lim; s.vz += az / a * lim; } else { s.vx = wx; s.vz = wz; }
      if (SOL && !isHorse(i)) holdOff(s, i);
      s.x += s.vx * dt; s.z += s.vz * dt;
      const sp = Math.hypot(s.vx, s.vz);
      // facing: where he goes when he runs, else the other man or his unit's way (a turn takes time: 6 radians a second at most)
      const want = face ? yawOf(...face) : sp > (m.plan.faceBelow > .6 && !routing(m, t) ? m.plan.faceBelow : .6) ? yawOf(s.vx, s.vz) : routing(m, t) ? s.yaw : yawOf(...pl.f), dy = wrap(want - s.yaw);
      { const TR = (m.plan.turn ?? 6) * dt; s.yaw = wrap(s.yaw + clamp(dy, -TR, TR)); }   // (plan.turn, opt-in: radians a second a man or a horse of the unit turns at most; a horse wheels at about 2)
      // the step: a phase that goes on with the ground the feet cover (cadence by speed), so no foot slides
      if (isHorse(i)) s.ph += sp * dt; // (a horse's phase is the ground it has covered, in m: its strides are cineRide's, by its size)
      else if (sp > .12) s.ph += PI * cadence(sp) * m.cadK * dt;
      record(f, i);
    }
    // a horse that has lost its rider runs on: straight at its speed for 1.5 s, then easing to a trot over 3 s, turning a little
    // away (0.25 rad over 2 s, to the side its rider fell from); steered, not laid on a line, so the spacing below keeps it out
    // of the other horses
    for (const i of horseIdx) { const s = st[i], u = s.unseated; if (!u || t < u.t - 1e-9) continue;
      if (!s.h) { s.h = { x: u.from[0], z: u.from[1], vx: u.dir[0] * u.v0, vz: u.dir[1] * u.v0, yaw: yawOf(...u.dir), ph: s.ph }; loose.push(i); }
      const e = t - u.t, turn = u.side * .25 * smooth(e / 2), d = [u.dir[0] * Math.cos(turn) - u.dir[1] * Math.sin(turn), u.dir[0] * Math.sin(turn) + u.dir[1] * Math.cos(turn)];
      const bo = u.kind !== 'dismount' ? men[i].plan.bolt : null, bk = bo ? e - (bo.after ?? .4) : -1;   // (plan.bolt, opt-in: it wheels and runs back a few lengths)
      let sp = u.stands ? 0 : e < 1.5 ? u.v0 : e - 1.5 < 3 ? lerp(u.v0, 3.2, (e - 1.5) / 3) : 3.2, bd = null; const h = s.h;
      if (bk > 0) { const ty = yawOf(...bo.dir), dy = wrap(ty - h.yaw), TR = (bo.turn ?? 2.4) * dt, turned = clamp(dy, -TR, TR); h.yaw = wrap(h.yaw + turned); h.ph += Math.abs(turned) * 1.4;
        if (u.boltAt === undefined && Math.abs(wrap(ty - h.yaw)) < .5) u.boltAt = t; bd = dirOf(h.yaw); sp = u.boltAt !== undefined && t - u.boltAt < (bo.run ?? 2.4) ? (bo.speed ?? 3.4) : 0; }
      const dd = bd ?? d, ax = dd[0] * sp - h.vx, az = dd[1] * sp - h.vz, a = Math.hypot(ax, az), lim = 6 * dt;
      if (a > lim) { h.vx += ax / a * lim; h.vz += az / a * lim; } else { h.vx += ax; h.vz += az; }
      h.x += h.vx * dt; h.z += h.vz * dt; const v = Math.hypot(h.vx, h.vz); h.ph += v * dt; if (v > .3 && !(bk > 0)) h.yaw = yawOf(h.vx, h.vz); }
    // no two men in one place: two living men on their feet nearer than 0.56 m are set apart, half the shortfall each, on
    // the frame (what the pulls of two fights' marks and a press of ranks can squeeze together that the steering does not undo)
    const apart = () => { let moved = 0;
      for (let i = 0; i < N; i++) { const s = st[i]; if ((s.down && t >= s.down.t) || isHorse(i)) continue;
        near(s.x, s.z, 1, j => { if (j <= i) return; const o = st[j]; if ((o.down && t >= o.down.t) || isHorse(j)) return; const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz); if (d >= .56 || d < 1e-6) return; const k = (.56 - d) / 2 / d, step = (.56 - d) / 2; s.x -= dx * k; s.z -= dz * k; o.x += dx * k; o.z += dz * k; s.ph += PI * step / .6; o.ph += PI * step / .6; moved++; }); }   // (a man set apart steps: his feet go on with the ground he is moved, a shuffle of 0.6 m a step)
      return moved; };
    for (let it = 0; it < 2; it++) if (!apart()) break;
    // no two horses inside each other: a horse is a capsule on the ground (its length along its heading, its width across);
    // two ridden horses whose capsules come nearer than their half-widths and 0.15 m are set apart, half the shortfall each
    // (round-02's first bundle: 68 pairs of horses inside each other, at the meeting of the riders and in the troops that wait)
    const horseBody = i => { const s = st[i]; if (s.h) return s.h; if (s.unseated) return s; return s.down ? null : s; };   // (on the frame its rider is struck, before it runs on alone, the horse is where he was)
    const nearHorses = (x, z, r, fn) => { for (const j of horseIdx) { const b = horseBody(j); if (b && Math.abs(b.x - x) < r && Math.abs(b.z - z) < r) fn(j); } };
    for (let it = 0; it < 3; it++) { let moved = 0;
      for (const i of horseIdx) { const s = horseBody(i); if (!s) continue; const bi = men[i].u.body;
        nearHorses(s.x, s.z, 4, j => { if (j <= i) return; const o = horseBody(j); if (!o) return; const bj = men[j].u.body;
          const c = capsules(s.x, s.z, s.yaw, bi, o.x, o.z, o.yaw, bj), need = (bi.width + bj.width) / 2 + .15; if (c.d >= need) return;
          const k = (need - c.d) / 2; s.x += c.nx * k; s.z += c.nz * k; o.x -= c.nx * k; o.z -= c.nz * k; s.ph += k; o.ph += k; moved++; }); }
      if (!moved) break; }
    // (arrowUnseats) nobody on his feet is inside a riderless horse: the horse is a capsule along its heading, and a man nearer its side than its half-width,
    // his own and 0.3 m (film/README.md: hooves 0.3 m from every body) is set out to that, stepping as a man set apart steps; then the men are set apart again,
    // and so on while anyone moves (a man set out of a horse into his neighbour is no better off)
    // (solid) last of all, nobody on his feet stands inside any horse's body (ridden or not, at any speed; a drum): a man whose figure is still inside one (wedged
    // between two or three, pressed in by the crowd, run into by a horse) is set at the nearest place within 2.6 m where his figure is inside none (out to the side of a horse that is going on)
    const outOfBodies = () => { const B_ = []; for (const j of horseIdx) { const b = horseBody(j); if (!b) continue; const bd = men[j].u.body, [fx, fz] = dirOf(b.yaw); const v = Math.hypot(b.vx ?? 0, b.vz ?? 0), k = bd.length / 3.45, reach = v < .3 ? 0 : Math.min(1.05, .66 + .025 * v) * k;   // (its hooves reach about 0.6-1 m fore and aft of its legs at a walk to a gallop: the ride kit's stride, a 1.68 horse)
        B_.push({ j, x: b.x, z: b.z, fx, fz, L: Math.max(bd.length / 2 + .32, (.85 + .16) * k + reach + .6), W: bd.width / 2 + .37, v, cap: v < SOL ? [Math.max(0, bd.length / 2 - .45) + SOL_END, bd.width / 2 + .57] : null }); }   // (0.3 m from the legs and the hooves' reach, for a man 0.5 by 0.3 m turned any way)
      const inAny = (x, z, i, caps) => { for (const q of B_) { if (q.j === i && men[i].afoot && t < men[i].afoot.t + DISMOUNT_S) continue; const rx = x - q.x, rz = z - q.z; if (Math.abs(rx) > 3 || Math.abs(rz) > 3) continue; const al = rx * q.fx + rz * q.fz; if (Math.abs(al) < q.L && Math.abs(-rx * q.fz + rz * q.fx) < q.W) return q;
          if (caps && q.cap) { const a = clamp(al, -q.cap[0], q.cap[0]); if (Math.hypot(rx - q.fx * a, rz - q.fz * a) < q.cap[1]) return q; } } return null; };   // (caps: the place he is set at is outside the capsules keepOut holds men out of too, or the next frame's keepOut pushes him back in)
      for (let i = 0; i < N; i++) { if (isHorse(i)) continue; const s = st[i]; if (s.down && t >= s.down.t) continue; const q0 = inAny(s.x, s.z, i); if (!q0) continue; let best = null;
        const side = q0.v > 1;   // (a horse going on: out to its side, never ahead of it, or he is pushed along in front of it)
        for (let d = .05; d <= 2.6 && !best; d += .05) for (let k = 0; k < 16; k++) { const a = k * PI / 8, cx = Math.cos(a), cz = Math.sin(a); if (side && Math.abs(cx * q0.fx + cz * q0.fz) > .5) continue; const x = s.x + cx * d, z = s.z + cz * d; if (!inAny(x, z, i, true)) { best = [x, z, d]; break; } }
        if (best) { const u = Math.min(1, .3 / best[2]), dx = (best[0] - s.x) * u, dz = (best[1] - s.z) * u; s.x += dx; s.z += dz; s.ph += PI * best[2] * u / .6; s.vx = dx / dt; s.vz = dz / dt; s.outT = t; } } };   // (at most 0.3 m a frame, and his speed is that step's: he scrambles out over a few frames, never a jump or a slide, and does not walk straight back in)
    const keepOut = () => { let moved = 0; for (const i of (SOL ? bodiesNow() : loose)) { const h = st[i].h ?? st[i], [fx, fz] = dirOf(h.yaw), bd = men[i].u.body, HL = Math.max(0, bd.length / 2 - .45) + (SOL ? SOL_END : 0), R = bd.width / 2 + .57;
      near(h.x, h.z, HL + R + .6, j => { if (isHorse(j) || (j === i && men[j].afoot && t < men[j].afoot.t + DISMOUNT_S)) return; const o = st[j]; if (o.down && t >= o.down.t) return; if (o.outT !== undefined && t - o.outT < 1.5 * dt) return;   // (solid: a man the last frame began to shove out of a wedge goes on out his own way)
        const rx = o.x - h.x, rz = o.z - h.z, a = clamp(rx * fx + rz * fz, -HL, HL), px = rx - fx * a, pz = rz - fz * a, d = Math.hypot(px, pz); if (d >= R - .01) return;
        const nx = d > 1e-6 ? px / d : -fz, nz = d > 1e-6 ? pz / d : fx, step = R - d; o.x += nx * step; o.z += nz * step; o.ph += PI * step / .6; moved++; }); } return moved; };
    if ((AU || DIS || SOL) && (loose.length || solids.length)) { for (let it = 0; it < 5; it++) { if (!keepOut()) break; if (!apart()) break; } if (SOL) keepOut(); }   // (solid: the bodies have the last word: a man the press pushed back into one is set out of it again)
    if (SOL) outOfBodies();
    for (let i = 0; i < N; i++) { const o = f * N + i; X[o] = st[i].x; Z[o] = st[i].z; if (st[i].outT === t) { SPD[o] = Math.hypot(st[i].vx, st[i].vz); PH[o] = st[i].ph; } }   // (solid: a man set out of a body this frame steps out: his speed and stride are that step's)
    for (const i of horseIdx) { const h = st[i].h; if (!h) continue; const o = f * NH + hk.get(i); HX[o] = h.x; HZ[o] = h.z; HYAW[o] = h.yaw; HSPD[o] = Math.hypot(h.vx, h.vz); HPH[o] = h.ph; }
  }
  function record(f, i) { const o = f * N + i, s = st[i]; X[o] = s.x; Z[o] = s.z; YAW[o] = s.yaw; SPD[o] = Math.hypot(s.vx, s.vz); PH[o] = s.ph; }

  // ---- no two neighbours at one moment of one blow (FR: no two fighters in one pose in any frame read): a blow within
  //      half a frame of a blow by a man within 6 m of its striker goes a frame later (and with it the fall it causes; never a
  //      blow that throws: its flight is already played from its frame, and moved later the body would fly before the blow)
  const living_ = (i, t) => { const d = st[i].down; return !d || d.t > t; };
  for (let pass = 0; pass < 12; pass++) { let moved = 0; const sorted = blows.filter(b => !b.pass).sort((p, q) => p.t - q.t);
    // (a scripted blow is played as written: the film stands its full figures on it; 6 m: within the 32 frames of a blow two men 6 m apart can come within the 3 m at which a viewer sees them side by side)
    for (let k = 1; k < sorted.length; k++) { const b = sorted[k]; if (b.scripted) continue; for (let j = k - 1; j >= 0 && b.t - sorted[j].t < .6 / fps; j--) { const o = sorted[j]; if (o.by === b.by || o.pair === b.pair) continue; const fb = Math.round((b.t - from) * fps), fo = Math.round((o.t - from) * fps), ib = fb * N + b.by, io = fo * N + o.by; if (!living_(b.by, b.t) || Math.hypot(X[ib] - X[io], Z[ib] - Z[io]) > 6) continue;
      const p = pairs[b.pair], last = p && p.blows.at(-1) === b; if (last && st[b.to].down?.thrown) break;   // (a throw's flight is already played from its blow's frame: a blow that throws stays where it is)
      b.t += dt; moved++; if (last && st[b.to].down && Math.abs(st[b.to].down.t - (b.t - dt + dt)) < dt * 1.5) { st[b.to].down.t += dt; const dd = downs.find(x => x.idx === b.to); if (dd) dd.t = st[b.to].down.t; } if (p && last) p.end = b.t; break; } }
    if (!moved) break; }
  // ---- read back
  const frameOf = t => clamp((t - from) * fps, 0, NF - 1);
  // (a fight broken off, by an arrow or a rider, keeps only the blows struck before it broke)
  for (let k = blows.length - 1; k >= 0; k--) { const b = blows[k], p = b.pair !== null && b.pair !== undefined ? pairs[b.pair] : null; if (p && p.broken !== undefined && b.t > p.broken) { blows.splice(k, 1); p.blows = p.blows.filter(x => x !== b); } }
  const blowsBy = men.map(() => []), blowsTo = men.map(() => []);
  for (const b of blows) { blowsBy[b.by].push(b); blowsTo[b.to].push(b); }
  for (const p of pairs) for (const k of [p.a, p.b]) (men[k].pairs ??= []).push(p);
  const WIND = 9, STRIKE = 3, HOLD = 12, SETTLE = 8;
  /** 0..1 through a blow (cineArmy.swing: a slow wind-up to 0.55, the strike to 0.75, the recovery to 1) for a man at t. */
  function attackOf(i, t) {
    for (const b of blowsBy[i]) { if (b.pass) continue; const f0 = b.t - (WIND + STRIKE) * dt, f1 = b.t + (HOLD + SETTLE) * dt; if (t < f0 || t > f1) continue;
      if (t <= b.t - STRIKE * dt) return .55 * smooth((t - f0) / (WIND * dt)); if (t <= b.t) return .55 + .2 * (t - (b.t - STRIKE * dt)) / (STRIKE * dt); if (t <= b.t + HOLD * dt) return .75 + .03 * (t - b.t) / (HOLD * dt); return .78 + .22 * smooth((t - b.t - HOLD * dt) / (SETTLE * dt)); }
    return 0;
  }
  /** The blow a man is in at t (his own, wound up to settled), or null. */
  function blowOf(i, t) { for (const b of blowsBy[i]) { if (b.pass) continue; if (t >= b.t - (WIND + STRIKE) * dt && t <= b.t + (HOLD + SETTLE) * dt) return b; } return null; }
  /** 0..1 his board or blade up to a blow that comes at him. */
  function guardOf(i, t) { let g = 0; for (const b of blowsTo[i]) { if (b.pass) continue; const k = t < b.t - 12 * dt ? 0 : t < b.t ? smooth((t - (b.t - 12 * dt)) / (8 * dt)) : t < b.t + 16 * dt ? 1 : 1 - smooth((t - b.t - 16 * dt) / (10 * dt)); g = Math.max(g, k); } return g; }
  /** His answer to a charge at t (plan.react): { kind: 'brace' | 'scatter' | 'flee', k (0..1: his board up), lean (into the board), running } or null.
   *  The board comes up 4-11 frames after he sees the horses, in 7 (HORSE_RIDING.md act VIII: anticipation 2, strike 5), and down
   *  over 10 frames once they have passed; a man who runs lowers it as he turns away. */
  function reactOf(i, t) {
    const rs = men[i].reacts; if (!rs) return null; let out = null;
    for (const r of rs) { if (t < r.t || t > r.until + 12 * dt) continue;
      const up = smooth((t - r.up) / (7 * dt)), down = r.kind === 'flee' ? smooth((t - r.go) / (8 * dt)) : smooth((t - r.until) / (10 * dt)), k = up * (1 - down);
      out = { kind: r.kind, k, lean: (r.kind === 'brace' ? .24 : r.kind === 'scatter' ? .08 : 0) * k, running: r.kind === 'flee' && t >= r.go && t < r.until }; }
    return out;
  }
  /** A rider's cut from the saddle at t (plan.swing): frames from the blow's contact (-13 .. 26) and the side it goes to, or null. */
  function cutOf(i, t) { for (const b of blowsBy[i]) { if (!b.mounted) continue; const f = (t - b.t) * fps; if (f >= -13 && f <= 26) return { f, side: b.side ?? 1 }; } return null; }
  const downOf = i => st[i].down;
  // ---- startle (opt-in: createBattle({ startle })): the men beside an attack answer it, each his own way (startlesOf below)
  let startles = null, startleSrc = [], hurt = false;
  const setStartle = o => { const r = o ? startlesOf({ startle: o, men, N, NF, X, Z, YAW, from, fps, downs, arrows, st, hiddenOf }) : null; startles = r?.out ?? null; startleSrc = r?.src ?? []; hurt = !!o && o.hurt !== false; };
  setStartle(startle);
  const startleAt = (i, t) => { const L_ = startles[i]; if (!L_) return null; let r = null; for (const q of L_) if (t >= q.t0 && t < q.end) r = q; if (!r) return null;
    const up = smooth((t - r.t0) / (r.rise * dt)), down = smooth((t - r.hold) / (r.end - r.hold)), k = up * (1 - down); return { ...r, k }; };
  /**
   * The state of a man at t, in cineArmy.createModelArmy's names: { id, x, z, yaw, phase, stride, attack, guard, dead,
   * fallDir, lift, lean, tall, mounted, unseated, hidden }.
   */
  function state(id, t) {
    const m = typeof id === 'number' ? men[id] : byId.get(id), i = m.idx, fr = frameOf(t), f0 = Math.floor(fr), f1 = Math.min(NF - 1, f0 + 1), k = fr - f0, o0 = f0 * N + i, o1 = f1 * N + i;
    const x = lerp(X[o0], X[o1], k), z = lerp(Z[o0], Z[o1], k), yaw = YAW[o0] + wrap(YAW[o1] - YAW[o0]) * k, sp = lerp(SPD[o0], SPD[o1], k), ph = lerp(PH[o0], PH[o1], k);
    const d = downOf(i); let dead = 0, lift = 0;
    if (d && t >= d.t) { const u = clamp((t - d.t) / (d.frames * dt)); dead = d.thrown && !d.rider ? smooth(clamp(u * 1.3)) : u * u * (3 - 2 * u);
      if (d.thrown && !d.rider) lift = Math.sin(PI * clamp(u)) * .45 * (1 - u * .5); if (d.rider) lift = 1.45 * (1 - u * u); }
    const run = strideOf(sp), lean = (m.kind === 'horse' ? 0 : -1) * 0; // (cineArmy leans a runner by his stride itself)
    const hid = hiddenOf(m.id).some(h => t >= h.from && t < h.to), fighting = !d || t < d.t ? (m.pairs ?? []).some(p => t >= p.from && t <= p.end + (HOLD + SETTLE) * dt && (p.broken === undefined || t <= p.broken)) : false;
    // (opt-in: react, the answer to a charge, and a rider's cut; a battle whose plans have neither gives the state it always has)
    const rc = m.plan.react && !(dead > 0) ? reactOf(i, t) : null, ct = m.plan.swing && m.kind === 'horse' && !(dead > 0) ? cutOf(i, t) : null;
    const sk = startles && !(dead > 0) && !(rc && rc.k > .05) && m.kind !== 'horse' ? startleAt(i, t) : null, sp_ = sk ? startlePose(sk, yaw) : null;
    // (startle.hurt, on with startle unless false: the man struck wears pain from the frame of the hit until he lies still, then the dead
    //  face; the man who strikes, on foot or from the saddle, the battle cry from his wind-up through the blow: the user, 2026-11-28, "this
    //  raider got shot by an arrow and still his facial expression is very calm")
    const hx = !hurt ? undefined : d && t >= d.t - 1e-6 ? (dead < .97 ? 'pain' : 'dead') : (ct || (attackOf(i, t) ?? 0) > .05) ? 'fierce' : undefined;
    return { id: m.id, idx: i, unit: m.unit, side: m.side, kind: m.kind, x, z, yaw, speed: sp, phase: ph, stride: dead > 0 ? 0 : run, attack: dead > 0 ? 0 : attackOf(i, t), guard: dead > 0 ? 0 : (rc ? Math.max(guardOf(i, t), rc.k) : guardOf(i, t)), blowAt: dead > 0 ? null : blowOf(i, t)?.t ?? null, dead, fallDir: d?.fallDir ?? 1, lift, lean: rc ? lean + rc.lean : lean, tall: m.tall, hidden: hid, fighting, down: d && t >= d.t ? d : null, unseated: m.kind === 'horse' && st[i].unseated && t >= st[i].unseated.t ? st[i].unseated : null, ...(m.afoot ? { afoot: t >= m.afoot.t ? { t: m.afoot.t, side: m.afoot.side, k: clamp((t - m.afoot.t) / DISMOUNT_S) } : null } : {}),
      ...(m.plan.react ? { react: rc } : {}), ...(hx ? { expr: hx } : {}), ...(startles ? { startle: sk, ...(sp_ && !hx ? { expr: sk.k > .35 ? sk.face : undefined, guard: Math.max(dead > 0 ? 0 : (rc ? Math.max(guardOf(i, t), rc.k) : guardOf(i, t)), sp_.guard), lean: (rc ? lean + rc.lean : lean) + sp_.lean, roll: sp_.roll, crouch: sp_.crouch, headYaw: sp_.headYaw, headPitch: sp_.headPitch, x: x + sp_.dx, z: z + sp_.dz, phase: ph + sp_.phase, stride: Math.max(dead > 0 ? 0 : run, sp_.stride) } : {}) } : {}), ...(m.plan.swing && m.kind === 'horse' ? { cut: ct ? ct.f : null, cutSide: ct ? ct.side : 1 } : {}) };
  }
  const listOf = (unit, t, { all = false } = {}) => { const out = []; for (const m of men) if (m.unit === unit) { const s = state(m.idx, t); if (all || !s.hidden) out.push(s); } return out; };
  // ---- what the ground keeps
  const TRAMPLE = 1.5;
  let trampled = null;
  /** Trampled snow: cells of 1.5 m where men ran, each with the time it was trodden down (12 running frames in it). */
  function trampleCells() {
    if (trampled) return trampled;
    const cnt = new Map(); trampled = [];
    for (let f = 0; f < NF; f += 2) for (let i = 0; i < N; i++) { const o = f * N + i; if (SPD[o] < 1) continue; const cx = Math.floor(X[o] / TRAMPLE), cz = Math.floor(Z[o] / TRAMPLE), kk = cx + ',' + cz, c = (cnt.get(kk) ?? 0) + (men[i].kind === 'horse' ? 3 : 1); cnt.set(kk, c); if (c === 6) trampled.push({ x: (cx + .5) * TRAMPLE, z: (cz + .5) * TRAMPLE, t: from + f * dt, size: TRAMPLE }); }
    return trampled;
  }
  const battle = {
    from, to, fps, units, men, plans, pairs, blows, downs, arrows, events, limits: L, N, NF,
    record: { X, Z, YAW, SPD, PH },
    state, list: listOf, byId: id => byId.get(id), attackOf, guardOf,
    /** Startle set (or replaced, or with null taken off) after the battle is made: it changes poses and faces, never where anyone goes. */
    startle(o) { setStartle(o); return battle; },
    /** The startle's sources, each { t, x, z, r, kind, side, who } (who: a man's index, -1 for an event of the film's). */
    startleSources: () => startleSrc,
    /** Where a man is at t (fast: no blow state). */
    where(id, t) { const m = typeof id === 'number' ? men[id] : byId.get(id), fr = frameOf(t), f0 = Math.floor(fr), f1 = Math.min(NF - 1, f0 + 1), k = fr - f0, i = m.idx; return { x: lerp(X[f0 * N + i], X[f1 * N + i], k), z: lerp(Z[f0 * N + i], Z[f1 * N + i], k), yaw: YAW[f0 * N + i] }; },
    /** The pairs that are fighting at t (between their first and last blow, neither down). */
    fighting(t) { return pairs.filter(p => t >= p.from && t <= p.end + HOLD * dt && (p.broken === undefined || t <= p.broken)); },
    /** What the ground keeps at t: bodies, weapons, arrows standing in the snow, trampled cells. */
    ground(t) {
      return {
        bodies: downs.filter(d => t >= d.t).map(d => ({ id: d.id, unit: d.unit, side: d.side, t: d.t, cause: d.cause, at: (() => { const w = battle.where(d.id, Math.max(t, d.t + (d.frames + 2) * dt)); return [w.x, w.z]; })(), yaw: d.yaw, fallDir: d.fallDir })),
        weapons: downs.filter(d => t >= d.t + 6 * dt && !d.rider).map(d => { const w = battle.where(d.id, d.t); const s = rnd(men[d.idx].seed, 80); return { id: d.id, at: [w.x + Math.cos(s * TAU) * .7, w.z + Math.sin(s * TAU) * .7], yaw: s * TAU, t: d.t + 6 * dt }; }),
        arrows: arrows.filter(a => a.into === 'ground' && t >= a.hitAt),
        trampled: trampleCells().filter(c => t >= c.t),
      };
    },
    /** A rider's horse at t: where his route has it, and after he is unseated, running on (at its speed for 1.5 s, then easing to a trot over 3 s) and turning a little away. */
    horseOf(id, t) {
      const m = typeof id === 'number' ? men[id] : byId.get(id), u = st[m.idx].unseated;
      if (!u || t < u.t) { const s = state(m.idx, t); return { x: s.x, z: s.z, yaw: s.yaw, speed: s.speed, phase: s.phase, ridden: true }; }
      const fr = frameOf(t), f0 = Math.floor(fr), f1 = Math.min(NF - 1, f0 + 1), k = fr - f0, o0 = f0 * NH + hk.get(m.idx), o1 = f1 * NH + hk.get(m.idx);
      if (HSPD[o0] === 0 && HX[o0] === 0 && HZ[o0] === 0) { const s = state(m.idx, t); return { x: s.x, z: s.z, yaw: s.yaw, speed: s.speed, phase: s.phase, ridden: false }; }   // (before the frame it was first recorded)
      return { x: lerp(HX[o0], HX[o1], k), z: lerp(HZ[o0], HZ[o1], k), yaw: HYAW[o0] + wrap(HYAW[o1] - HYAW[o0]) * k, speed: lerp(HSPD[o0], HSPD[o1], k), phase: lerp(HPH[o0], HPH[o1], k), ridden: false };
    },
    blowsBy: id => blowsBy[(typeof id === 'number' ? men[id] : byId.get(id)).idx],
    blowsTo: id => blowsTo[(typeof id === 'number' ? men[id] : byId.get(id)).idx],
    BLOW: { WIND, STRIKE, HOLD, SETTLE },
  };
  return battle;
}

// ------------------------------------------------------------------ arrows: where one is
/**
 * Where an arrow is at t and which way it points: arrowAt(arrow, t, { battle, g }) -> { p: [x, y, z], d: [dx, dy, dz],
 * flying, stuck } or null before it is loosed. A real arc (gravity g = 9.8 by default); after it arrives it is IN what
 * it hit: in the ground it stands as it came down, in a man it rides his chest as he falls.
 */
export function arrowAt(a, t, { battle = null, g = 9.8, ground = 0 } = {}) {
  if (t < a.t0) return null;
  const T_ = a.T, [x0, y0, z0] = a.from, [x1, y1, z1] = a.to, vy = (y1 - y0 + .5 * g * T_ * T_) / T_;
  const vel = [(x1 - x0) / T_, vy - g * T_, (z1 - z0) / T_], n = Math.hypot(...vel) || 1, endDir = vel.map(v => v / n);
  if (t < a.t0 + T_) { const s = t - a.t0, v = [(x1 - x0) / T_, vy - g * s, (z1 - z0) / T_], m = Math.hypot(...v) || 1; return { p: [x0 + v[0] * s, y0 + vy * s - .5 * g * s * s + ground, z0 + v[2] * s], d: v.map(c => c / m), flying: true, stuck: false }; }
  if (a.into === 'body' && battle && a.who) { const s = battle.state(a.who, t), f = dirOf(s.yaw), fall = s.dead * PI / 2 * (s.fallDir ?? 1), h = 1.3 * Math.cos(fall), fwd = -1.3 * Math.sin(fall) * 0 + (s.fallDir ?? 1) * -1.3 * Math.sin(fall);
    return { p: [s.x + f[0] * (.12 + fwd), h + ground + (s.lift ?? 0), s.z + f[1] * (.12 + fwd)], d: endDir, flying: false, stuck: true, who: a.who }; }
  return { p: [x1 + endDir[0] * .15, y1 + endDir[1] * .15 + ground, z1 + endDir[2] * .15], d: endDir, flying: false, stuck: true };
}

// ------------------------------------------------------------------ fronts, gaps, the first contact
/** The front of a unit at t: { centre: [x, z], dir: [dx, dz] (the way it goes or faces), right, width (m, its living
 *  front rank end to end), lead: [x, z] (its man furthest ahead), speed (m/s of the front), n (living men) }. */
export function frontOf(battle, unit, t, { ranks = 1 } = {}) {
  const ms = battle.men.filter(m => m.unit === unit);
  const live = ms.map(m => battle.state(m.idx, t)).filter(s => !s.down);
  if (!live.length) return null;
  const u = battle.units.find(q => q.id === unit), r = routeAt(battle.plans[unit]?.route, t), f = r.speed > .3 ? [r.vx / r.speed, r.vz / r.speed] : (battle.plans[unit]?.face ?? u.facing);
  const fn = Math.hypot(...f) || 1, dir = [f[0] / fn, f[1] / fn], right = [-dir[1], dir[0]];
  const ahead = s => s.x * dir[0] + s.z * dir[1], best = Math.max(...live.map(ahead));
  const front = live.filter(s => ahead(s) > best - 3 * ranks), lat = front.map(s => s.x * right[0] + s.z * right[1]);
  const lead = live.find(s => ahead(s) === best);
  const cx = front.reduce((a, s) => a + s.x, 0) / front.length, cz = front.reduce((a, s) => a + s.z, 0) / front.length;
  return { centre: [cx, cz], dir, right, width: Math.max(...lat) - Math.min(...lat), lead: [lead.x, lead.z], speed: front.reduce((a, s) => a + s.speed, 0) / front.length, n: live.length, ahead: best };
}
/** How far apart two units' fronts are along the line between them (m; under 0 they have met), and where the middle of the gap is. */
export function gapBetween(battle, a, b, t, { bulk = 0 } = {}) {
  const A_ = frontOf(battle, a, t), B_ = frontOf(battle, b, t); if (!A_ || !B_) return null;
  const dx = B_.centre[0] - A_.centre[0], dz = B_.centre[1] - A_.centre[1], d = Math.hypot(dx, dz) || 1, u = [dx / d, dz / d];
  const la = battle.men.filter(m => m.unit === a).map(m => battle.state(m.idx, t)).filter(s => !s.down), lb = battle.men.filter(m => m.unit === b).map(m => battle.state(m.idx, t)).filter(s => !s.down);
  // (bulk: the share of each line's men left out ahead of it, so the tongues of a ragged front are not the front: FR 9:54.0, the masses a quarter of the frame apart with tongues of 5-10 ahead)
  const qa = la.map(s => s.x * u[0] + s.z * u[1]).sort((p, q) => q - p), qb = lb.map(s => s.x * u[0] + s.z * u[1]).sort((p, q) => p - q);
  const aMax = qa[Math.min(qa.length - 1, Math.floor(qa.length * bulk))], bMin = qb[Math.min(qb.length - 1, Math.floor(qb.length * bulk))];
  const mid = (aMax + bMin) / 2, base = A_.centre[0] * u[0] + A_.centre[1] * u[1];
  return { gap: bMin - aMax, line: u, middle: [A_.centre[0] + u[0] * (mid - base), A_.centre[1] + u[1] * (mid - base)], a: A_, b: B_ };
}
/** The first blow between a man of unit a and a man of unit b: { t, pair, at: [x, z] } (null: none). */
export function firstContact(battle, a, b) {
  for (const bl of [...battle.blows].sort((p, q) => p.t - q.t)) { const ua = battle.men[bl.by].unit, ub = battle.men[bl.to].unit; if ((ua === a && ub === b) || (ua === b && ub === a)) { const w = battle.where(bl.by, bl.t), v = battle.where(bl.to, bl.t); return { t: bl.t, blow: bl, at: [(w.x + v.x) / 2, (w.z + v.z) / 2] }; } }
  return null;
}

// ------------------------------------------------------------------ lenses that travel with a charge
// Each returns cam(t) -> { pos: [x, y, z], look: [x, y, z], fov, roll } (the film makes its vectors). `ground` is the
// height of the ground. The reference's numbers stand beside each (REFERENCE.md section 4).
const camOut = (pos, look, fov, roll = 0) => ({ pos, look, fov, roll });
/**
 * travelCam(battle, unit, { side, back, up, look, fov, from, smoothing }): a lens that keeps its place relative to the
 * unit's front as it moves: `side` m to its right (negative: its left), `back` m behind its front (negative: in front of
 * it), `up` m above the ground; it looks at the front's middle plus `look` [right, up, ahead] m. The front's place is
 * read over `smoothing` s so that one man's step does not shake the lens.
 */
export function travelCam(battle, unit, { side = 6, back = 0, up = .4, look = [0, 1, 0], fov = 40, ground = 0, smoothing = .5, roll = 0, recede = 0, from = 0 } = {}) {
  const cache = new Map();
  const frontAt = t => { const k = Math.round(t * 15); if (!cache.has(k)) { const ts = [-smoothing, -smoothing / 2, 0, smoothing / 2].map(d => k / 15 + d), fs = ts.map(s => frontOf(battle, unit, s)).filter(Boolean); cache.set(k, fs.length ? { c: [fs.reduce((a, f) => a + f.centre[0], 0) / fs.length, fs.reduce((a, f) => a + f.centre[1], 0) / fs.length], dir: fs.at(-1).dir, right: fs.at(-1).right, ahead: fs.at(-1).ahead } : null); } return cache.get(k); };
  return t => { const k = t * 15, k0 = Math.floor(k), a = frontAt(k0 / 15), b = frontAt((k0 + 1) / 15) ?? a, u = k - k0; if (!a) return camOut([0, ground + 2, 0], [0, ground, -1], fov);
    const c = [lerp(a.c[0], b.c[0], u), lerp(a.c[1], b.c[1], u)], f = a.dir, r = a.right, bk = back + recede * Math.max(0, t - from);
    return camOut([c[0] + r[0] * side - f[0] * bk, ground + up, c[1] + r[1] * side - f[1] * bk], [c[0] + r[0] * look[0] + f[0] * look[2], ground + look[1], c[1] + r[1] * look[0] + f[1] * look[2]], fov, roll); };
}
/** The runners at the lens (FR 9:37.47: 1.0 m up, level, backing at about half their speed; the front ones pass on both sides of the lens): ahead m in front of the lead at `from`, backing at `back` of their speed. */
export function atTheLens(battle, unit, { from, ahead = 9, up = 1.0, backing = .5, fov = 42, ground = 0, look = 1.1, aside = 0 } = {}) {
  const f0 = frontOf(battle, unit, from), p0 = [f0.centre[0] + f0.dir[0] * (f0.ahead - (f0.centre[0] * f0.dir[0] + f0.centre[1] * f0.dir[1]) + ahead) + f0.right[0] * aside, f0.centre[1] + f0.dir[1] * (f0.ahead - (f0.centre[0] * f0.dir[0] + f0.centre[1] * f0.dir[1]) + ahead) + f0.right[1] * aside];
  return t => { const s = Math.max(0, t - from), d = f0.speed * backing * s, p = [p0[0] + f0.dir[0] * d, p0[1] + f0.dir[1] * d];
    return camOut([p[0], ground + up, p[1]], [p[0] - f0.dir[0] * 10, ground + look, p[1] - f0.dir[1] * 10], fov); };
}
/** Beside the front at knee height, travelling with it (FR 9:49-9:53: 0.4 m up, 6 m off the front, 12-14 figures at 20-30% of the height, something crossing at 2 m every 0.4-0.6 s). */
/** (o.side is metres beyond the front's own end: the lens is never inside the line; the front's half-width is read at o.from) */
export const alongFront = (battle, unit, o = {}) => travelCam(battle, unit, { side: -((o.side ?? 7) + (frontOf(battle, unit, o.from ?? 0)?.width ?? 0) / 2), back: o.back ?? -1, up: o.up ?? .45, look: o.look ?? [0, 1.0, 1.5], fov: o.fov ?? 44, ground: o.ground ?? 0, smoothing: .6, recede: o.recede ?? 0, from: o.from ?? 0 });
/** Above and in front of the front, looking back over the mass (FR 9:46.93: 6-8 m up, 15-20 degrees down, backing at their speed). */
export const aboveFront = (battle, unit, o = {}) => travelCam(battle, unit, { side: o.side ?? 0, back: -(o.ahead ?? 5), up: o.up ?? 7, look: o.look ?? [0, -1.2, -12], fov: o.fov ?? 46, ground: o.ground ?? 0, smoothing: .6 });
/**
 * The aerial over the gap (FR 9:53.17-9:55.87: about 30 m up, 40 degrees down, the two masses in two colours, the
 * ground between them from a quarter of the frame's width to an eighth; cut before they touch): aerialCam(battle, a, b,
 * { from, up, back, side, drift }) looks down at the middle of the gap at `from`, drifting `drift` m a second.
 */
export function aerialCam(battle, a, b, { from, up = 30, back = 22, side = 14, drift = [1.2, -.6], fov = 44, ground = 0 } = {}) {
  const g = gapBetween(battle, a, b, from), m = g.middle, u = g.line, r = [-u[1], u[0]];
  return t => { const s = t - from, p = [m[0] - r[0] * back + u[0] * side + drift[0] * s, m[1] - r[1] * back + u[1] * side + drift[1] * s];
    return camOut([p[0], ground + up - .6 * s, p[1]], [m[0] + drift[0] * s * .5, ground, m[1] + drift[1] * s * .5], fov); };
}
/** The meeting at grass height, side-on to both (FR 9:55.90: 0.3 m up, level, both masses a band along the horizon, contact 11 frames after the cut). */
export function meetingCam(battle, a, b, { at, side = 22, up = .35, fov = 38, ground = 0, truck = 1.5, lookUp = 1.4 } = {}) {
  const c = firstContact(battle, a, b), g = gapBetween(battle, a, b, at), m = c ? c.at : g.middle, u = g.line, r = [-u[1], u[0]];
  return t => { const s = t - at; return camOut([m[0] + r[0] * side + u[0] * truck * s, ground + up, m[1] + r[1] * side + u[1] * truck * s], [m[0] + u[0] * truck * s * .6, ground + lookUp, m[1] + u[1] * truck * s * .6], fov); };
}
/**
 * Where a lens can stand in a melee and see a place without a man walking into it: clearSpot(battle, { look: [x, z],
 * from, to, dists, angles, step, prefer: degrees (the way round the place to favour: 0 = +x, 90 = +z), spread })
 * -> { pos: [x, z], clear (m: the nearest any living man or horse comes to the lens over the shot, his body's own
 * radius taken off), az (degrees) }. Every candidate round the place at each distance is tried against every man of
 * the battle every `step` frames (a man whose copy is hidden is still there: a full figure stands in for him); the one that stays clearest wins (ties go to the angle nearest `prefer`). A crowd's
 * lens 2.2 m or less from a body sees nothing but that body (check-film-crowdcam).
 */
export function clearSpot(battle, { look, from, to, dists = [3.5, 4.5, 6], angles = 24, step = 1, prefer = null, spread = 180, h = 1, sight = null } = {}) {
  // sight (opt-in): { skip: [ids] } the line from the lens to `look` is kept clear too: a candidate loses by the share of the
  // shot in which a man on his feet (not one of `skip`, the fighters it looks at) stands across its nearer 60%, where he would fill
  // the frame (round-02's first bundle:
  // the close fights' lenses stood clear, but men walked between them and the fight and filled the frame with their backs)
  const dt = step / battle.fps, cands = [], skip = new Set(sight?.skip ?? []); let samples = 0;
  for (const d of dists) for (let k = 0; k < angles; k++) { const az = (prefer ?? 0) - spread + (2 * spread) * k / angles; if (prefer === null && k >= angles) break; const a = az * PI / 180; cands.push({ d, az, pos: [look[0] + Math.cos(a) * d, look[1] + Math.sin(a) * d], clear: Infinity }); }
  for (let t = from; t <= to + 1e-9; t += dt) { samples++; for (const m of battle.men) { const st = battle.state(m.idx, t); const horse = m.kind === 'horse' && !st.down, r = horse ? 1.1 : st.down ? .75 : .45; // (a body on the ground too: a low lens is not set down in a dead man)
    const across = sight && !(st.dead > .5) && !st.hidden && !skip.has(m.id) && !skip.has(m.idx);
    for (const c of cands) { const d = Math.hypot(c.pos[0] - st.x, c.pos[1] - st.z) - r; if (d < c.clear) c.clear = d;
      if (across && c.lastHit !== samples) { const sx = look[0] - c.pos[0], sz = look[1] - c.pos[1], L = Math.hypot(sx, sz) || 1, u = ((st.x - c.pos[0]) * sx + (st.z - c.pos[1]) * sz) / L; if (u > .9 && u < Math.min(L - 1.2, L * .6) && Math.abs((st.x - c.pos[0]) * sz - (st.z - c.pos[1]) * sx) / L < r + .2) { c.hits = (c.hits ?? 0) + 1; c.lastHit = samples; } } } } }
  for (const c of cands) c.blocked = (c.hits ?? 0) / Math.max(1, samples);
  const score = c => Math.min(c.clear, 3.2) - (prefer === null ? 0 : Math.abs(wrap((c.az - prefer) * PI / 180)) * .15) - c.d * .02 - 4 * c.blocked - (c.clear < .6 ? 5 : 0);   // (a lens nobody passes within 0.6 m of first; then the clearest line)
  const best = cands.reduce((a, c) => (score(c) > score(a) ? c : a));
  return { pos: best.pos, clear: best.clear, az: best.az, d: best.d, blocked: best.blocked };
}
/** The share of a lens's frame width that a horizontal span at a distance fills (for the aerial's gap): span m at dist m with a vertical fov (degrees) and an aspect. */
export const shareOfWidth = (span, dist, fov = 40, aspect = 16 / 9) => span / (2 * dist * Math.tan(fov * PI / 360) * aspect);

// ------------------------------------------------------------------ the check
/**
 * What a viewer would name in an army battle, read off the battle's own record (the film hands its battle; a film
 * whose full figures stand in for men has its blows read by cineSwordFight.auditBlows too):
 *   risen        a man who was down and is up again (FR 9:30-11:00: nobody who falls gets up, 10 of 10)
 *   fights-on    a man who strikes, or guards, after a blade has reached his body
 *   blade-throw  a body that travels over BATTLE_LIMITS.thrownBlade after a blade (or an arrow) put him down: only a
 *                heavy blow on a board, a kick or a fall from a horse throws a man (the user, 2026-11-27)
 *   same-pose    two neighbours at one moment of one blow for over `sameFrames` frames
 *   in-step      a rank whose running neighbours step together (over `inStep` of the pairs within 0.25 rad)
 *   gap          a clash front with `gap` m and more of it where nobody fights, for `gapFrames`
 *   slide        a man who moves with his feet still, or whose step covers more or less ground than a step can
 *   overlap      two living men on their feet whose middles are under 0.5 m apart
 *   arrow-air    an arrow that ends in neither a man nor the ground
 *   waiting      two men in a fight with over `wait` frames between blows
 * auditArmy(battle, { from, to, clashes: [{ a, b, from, to }], limits, step = 1 }) -> findings [{ kind, who, from,
 * to, detail }].
 */
export function auditArmy(battle, { from = battle.from, to = battle.to, clashes = [], limits = {}, step = 1 } = {}) {
  const L = { ...battle.limits, ...limits }, dt = 1 / battle.fps, out = [], { X, Z, SPD, PH } = battle.record, N = battle.N, men = battle.men;
  const f0 = Math.max(0, Math.round((from - battle.from) * battle.fps)), f1 = Math.min(battle.NF - 1, Math.round((to - battle.from) * battle.fps));
  const tOf = f => battle.from + f * dt;
  /** Frames into the blow a man is striking at t (null: none). */
  const clockOf = (i, t) => { for (const b of battle.blowsBy(i)) { if (b.pass) continue; const k = (t - b.t) * battle.fps; if (k >= -12 && k <= 20) return k; } return null; };
  const add = (kind, who, a, b, detail) => { const last = out.findLast(o => o.kind === kind && o.who === who); if (last && a - last.to <= 3 * dt) { last.to = b; return; } out.push({ kind, who, from: +a.toFixed(3), to: +b.toFixed(3), detail }); };
  // risen, blade-throw, fights-on: per man, from his state and the blows recorded
  for (let i = 0; i < N; i++) {
    const firstDown = battle.downs.find(d => d.idx === i);
    if (!firstDown) continue;
    // up again: his state stands again, or his body travels once it has come to rest (a body that walks)
    let wasDown = null, rest = null;
    for (let f = f0; f <= f1; f += step) {
      const t = tOf(f), s = battle.state(i, t);
      if (s.dead > .5 && wasDown === null) wasDown = t;
      if (wasDown !== null && s.dead < .5) add('risen', men[i].id, t, t, `down at ${wasDown.toFixed(2)} s and on his feet again`);
      if (t > firstDown.t + (firstDown.frames + 4) * dt) { if (!rest) rest = [s.x, s.z]; else if (Math.hypot(s.x - rest[0], s.z - rest[1]) > .3) add('risen', men[i].id, t, t, `his body moves ${Math.hypot(s.x - rest[0], s.z - rest[1]).toFixed(2)} m after it came to rest`); }
    }
    // fights on: a blow struck by him, or a fight he is in, after a blade or an arrow put him down
    if (firstDown.cause === 'blade' || firstDown.cause === 'arrow') for (const b of [...battle.blowsBy(i), ...battle.blowsTo(i)]) if (b.t > firstDown.t + 1e-6 && b.t >= tOf(f0) && b.t <= tOf(f1)) add('fights-on', men[i].id, b.t, b.t, `a ${firstDown.cause} put him down at ${firstDown.t.toFixed(2)} s and he is in a blow at ${b.t.toFixed(2)} s`);
    if (firstDown.cause === 'blade' || firstDown.cause === 'arrow') {
      const a = battle.where(i, firstDown.t), b = battle.where(i, Math.min(battle.to, firstDown.t + 30 * dt)), d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d > L.thrownBlade) add('blade-throw', men[i].id, firstDown.t, firstDown.t, `a ${firstDown.cause} moved his body ${d.toFixed(2)} m`);
    }
  }
  // slide: a man whose step does not match the ground he covers (10-frame windows)
  for (let i = 0; i < N; i++) for (let f = f0; f + 10 <= f1; f += 10) {
    const t = tOf(f), s0 = battle.state(i, t), s1 = battle.state(i, t + 10 * dt); if (s0.down || s1.down) continue;
    const d = Math.hypot(s1.x - s0.x, s1.z - s0.z), steps = (s1.phase - s0.phase) / PI, kind = men[i].kind;
    if (kind === 'horse' && !(s0.afoot?.k >= 1 && s1.afoot)) continue; // (a horse's footfalls are cineRide's: auditRide; a rider who has got down is a man on foot)
    if (d > .5 && steps < .25) add('slide', men[i].id, t, t + 10 * dt, `${d.toFixed(2)} m in 10 frames on still feet`);
    else if (steps >= .5) { const len = d / steps; if (d > .3 && (len < L.stepLen[0] || len > L.stepLen[1])) add('slide', men[i].id, t, t + 10 * dt, `steps of ${len.toFixed(2)} m`); }
  }
  // per frame: overlap, same-pose, in-step
  for (let f = f0; f <= f1; f += step) {
    const t = tOf(f), S = []; for (let i = 0; i < N; i++) { const s = battle.state(i, t); if (!s.down && !s.hidden) S.push(s); }
    const cell = new Map(), key = (x, z) => Math.floor(x / 3) + ',' + Math.floor(z / 3);
    for (const s of S) { const k = key(s.x, s.z); (cell.get(k) ?? cell.set(k, []).get(k)).push(s); }
    let pairsRun = 0, inStep = 0;
    const unitsSeen = new Map();
    for (const s of S) { const cx = Math.floor(s.x / 3), cz = Math.floor(s.z / 3);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of cell.get((cx + a) + ',' + (cz + b)) ?? []) {
        if (o.idx <= s.idx) continue; const d = Math.hypot(o.x - s.x, o.z - s.z);
        const horse = (s.kind === 'horse' && !(s.afoot?.k >= 1)) || (o.kind === 'horse' && !(o.afoot?.k >= 1));
        if (!horse && d < L.overlap) add('overlap', `${s.id} / ${o.id}`, t, t, `${(d * 100).toFixed(0)} cm apart`);
        if (d < L.near && s.attack > 0 && o.attack > 0) { const cs = clockOf(s.idx, t), co = clockOf(o.idx, t); if (cs !== null && co !== null && Math.abs(cs - co) < .5) add('same-pose?', `${s.id} / ${o.id}`, t, t, 'one moment of one blow'); }
        if (!horse && d < 2.5 && s.unit === o.unit && s.stride > .8 && o.stride > .8) { pairsRun++; const dph = Math.abs(wrap((s.phase - o.phase) % TAU)); if (dph < L.stepPhase) inStep++; const u = unitsSeen.get(s.unit) ?? [0, 0]; u[0]++; if (dph < L.stepPhase) u[1]++; unitsSeen.set(s.unit, u); }
      } }
    for (const [u, [n, k]] of unitsSeen) if (n >= 8 && k / n > L.inStep) add('in-step', u, t, t, `${Math.round(k / n * 100)}% of running neighbours in step`);
    void pairsRun; void inStep;
  }
  // overlap: kept only when it lasts overlapFrames frames
  for (let k = out.length - 1; k >= 0; k--) { const o = out[k]; if (o.kind === 'overlap' && (o.to - o.from) * battle.fps + 1 < L.overlapFrames) out.splice(k, 1); }
  // same-pose: kept only when it lasts over sameFrames frames
  for (let k = out.length - 1; k >= 0; k--) { const o = out[k]; if (o.kind !== 'same-pose?') continue; if ((o.to - o.from) * battle.fps + 1 > L.sameFrames) o.kind = 'same-pose'; else out.splice(k, 1); }
  // gap: along each declared clash, the largest stretch of the front with no fight
  for (const c of clashes) for (let f = Math.max(f0, Math.round((c.from - battle.from) * battle.fps)); f <= Math.min(f1, Math.round((c.to - battle.from) * battle.fps)); f += step) {
    const t = tOf(f), ps = battle.fighting(t).filter(p => { const ua = men[p.a].unit, ub = men[p.b].unit; return (ua === c.a && ub === c.b) || (ua === c.b && ub === c.a); });
    const g = gapBetween(battle, c.a, c.b, t) ?? null, line = g ? g.line : [1, 0], right = [-line[1], line[0]];
    const lat = ps.map(p => { const a = battle.where(p.a, t), b = battle.where(p.b, t); return ((a.x + b.x) / 2) * right[0] + ((a.z + b.z) / 2) * right[1]; }).sort((p, q) => p - q);
    if (lat.length < 2) { if (!lat.length) add('gap', `${c.a} / ${c.b}`, t, t, 'nobody fights'); continue; }
    let worst = 0; for (let k = 1; k < lat.length; k++) worst = Math.max(worst, lat[k] - lat[k - 1]);
    if (worst > L.gap) add('gap', `${c.a} / ${c.b}`, t, t, `${worst.toFixed(1)} m of the front with nobody fighting`);
  }
  for (let k = out.length - 1; k >= 0; k--) { const o = out[k]; if (o.kind === 'gap' && (o.to - o.from) * battle.fps + 1 < L.gapFrames) out.splice(k, 1); }
  // arrows
  for (const a of battle.arrows) if (a.hitAt <= to && a.into !== 'ground' && a.into !== 'body') add('arrow-air', a.by, a.hitAt, a.hitAt, 'it ends in the air');
  // waiting: a fight with too long between blows
  for (const p of battle.pairs) { const ts = p.blows.map(b => b.t); for (let k = 1; k < ts.length; k++) if ((ts[k] - ts[k - 1]) * battle.fps > L.wait) add('waiting', `${men[p.a].id} / ${men[p.b].id}`, ts[k - 1], ts[k], `${Math.round((ts[k] - ts[k - 1]) * battle.fps)} frames between blows`); }
  return out;
}

// ------------------------------------------------------------------ a man of the battle as an instanced copy draws him
/**
 * A rider copy's cut from the saddle (HORSE_RIDING.md act VIII, horseRidingMoves.js cutAt: the arm carried, wound up over
 * the shoulder in 9 frames, down in 3, through behind in 5, held 4, back to the carry in 16), as createModelArmy's mounted
 * man takes it: armR (forward), armRz (out to his right), elbowR, lean (forward, into the cut). f: frames from the contact;
 * side: +1 the man struck is on the rider's right (a cut down and out), -1 his left (across the horse's neck).
 */
export const SADDLE_CUT = { carry: [.9, .13, .8, 0], wind: [2.85, .25, 1.7, -.08], hit: { R: [.75, .95, .12, .18], L: [1.1, -.65, .15, .15] }, thru: { R: [-.25, .7, .25, .2], L: [.35, -.9, .3, .15] } };
export function saddleCut(f, side = 1) {
  const K = SADDLE_CUT, s = side < 0 ? 'L' : 'R', mix = (a, b, k) => a.map((x, n) => lerp(x, b[n], k));
  const p = f < -12 ? K.carry : f < -3 ? mix(K.carry, K.wind, smooth((f + 12) / 9)) : f < 0 ? mix(K.wind, K.hit[s], ((f + 3) / 3) ** 1.4) : f < 5 ? mix(K.hit[s], K.thru[s], 1 - (1 - f / 5) ** 2) : f < 9 ? K.thru[s] : f < 25 ? mix(K.thru[s], K.carry, smooth((f - 9) / 16)) : K.carry;
  return { armR: p[0], armRz: p[1], elbowR: p[2], lean: p[3] };
}

/**
 * copyPose(state, { i, t }) -> the entry cineArmy.createModelArmy draws for a man of the battle (its own names: x, z,
 * yaw, phase, stride, attack, guard, dead, fallDir, lift, armR, elbowR, lean, drop). From the episode's meleeMotion
 * (src/cinema/brokenFilmEp2.js), on the battle's own blow clock instead of the film's: a blow is wound up high behind
 * the sword shoulder with the elbow cocked, struck down and forward as the elbow straightens, and brought back to the
 * guard (SWORD_FIGHT.md: a swing, not a point); the body steps into it and out; a man in a fight is never still (his
 * feet shift, he sways); his board comes up to a blow at him; a man who is down has let his weapon go: it lies beside
 * him. i: the man's index (a seed for his sway).
 */
/**
 * Startle (opt-in, createBattle({ startle })): the men beside an attack answer it, each his own way (the user, 2026-11-28, magic-vfx at 0:11: "after
 * getting attacked ... the other soldier's facial expression are too calm. Make different soldier show related but not exactly the same facial
 * expression, some fear, some angry ... some dodge, some lift up shield"). Sources: startle.events [{ t, at: [x, z], r = 6, kind = 'blast', side }]
 * (a blast, a bolt, a volley striking: the film's own), every man who goes down (his own side's men within downReach = 3 m: 'down'; startle.downs
 * false leaves them out) and every arrow of the battle's volleys that ends beside a man (in the ground within 1.6 m, or in a man within 2.5 m:
 * 'arrow'; startle.arrows false). A man within reach who is standing, alive, not in a fight and not answering a charge (plan.react) answers it:
 *   a face   one of STARTLE_FACES (fear, shock, angry, grim: cineArmy's copies draw them; a full figure's face takes facial-acting's dread, shock,
 *            angry, determined), shown from the body's fourth frame;
 *   a body   one of STARTLE_BODIES: the board up to it (only a man startle.boards(man) says carries one), a duck aside (dodge), a flinch away with the
 *            arm up, a step back, or the head turned to it (look);
 * chosen by his seed, and never the face nor the body of the man nearest him (within 1.8 m) who answered the same thing, nor both of anyone within
 * 2.6 m. It starts 1-6 frames after the event (2 more for a man going down beside him: he has to see it), rises over 4-8 frames, holds 0.8-1.6 s,
 * and settles over 0.45 s. state() then gives startle: { face, body, k, dir, kind } and the pose (expr, guard, lean, roll, crouch, headYaw,
 * headPitch, a step's x, z, phase and stride); a battle without startle gives every man the state it always had.
 */
export const STARTLE_FACES = ['fear', 'shock', 'angry', 'grim'], STARTLE_BODIES = ['board', 'dodge', 'flinch', 'back', 'look'];
function startlesOf({ startle: o, men, N, NF, X, Z, YAW, from, fps, downs, arrows, st, hiddenOf }) {
  const dt = 1 / fps, frameAt = t => Math.max(0, Math.min(NF - 1, Math.round((t - from) * fps))), out = new Array(N).fill(null), src = [];
  for (const e of o.events ?? []) src.push({ t: e.t, x: e.at[0], z: e.at[1], r: e.r ?? 6, kind: e.kind ?? 'blast', side: e.side ?? null, who: -1, ...(e.faces ? { faces: e.faces } : {}), ...(e.bodies ? { bodies: e.bodies } : {}) });
  if (o.downs !== false) for (const d of downs) { const f = frameAt(d.t); src.push({ t: d.t, x: X[f * N + d.idx], z: Z[f * N + d.idx], r: o.downReach ?? 3, kind: 'down', side: d.side, who: d.idx }); }
  if (o.arrows !== false) for (const a of arrows) src.push({ t: a.hitAt, x: a.to[0], z: a.to[2], r: a.into === 'body' ? 2.5 : 1.6, kind: 'arrow', side: null, who: a.who ? men.findIndex(m => m.id === a.who) : -1 });
  src.sort((a, b) => a.t - b.t);
  const boards = o.boards ?? (() => true), seed = o.seed ?? 1;
  src.forEach((e, ei) => {
    const f = frameAt(e.t), near = [];
    for (let i = 0; i < N; i++) {
      const m = men[i]; if (m.kind === 'horse' || i === e.who || (e.side && m.side !== e.side)) continue;
      const x = X[f * N + i], z = Z[f * N + i], dist = Math.hypot(x - e.x, z - e.z); if (dist > e.r) continue;
      const d = st[i].down; if (d && d.t <= e.t + 6 * dt) continue;
      if (hiddenOf(m.id).some(h => e.t >= h.from && e.t < h.to)) continue;
      if ((m.pairs ?? []).some(p => e.t >= p.from - .3 && e.t <= p.end + .5)) continue;
      const was = out[i]?.at(-1); if (was && e.t < was.end && was.strength >= 1 - dist / e.r) continue;
      near.push({ i, x, z, dist });
    }
    for (const [k, rec] of startleAnswers(near.map(q => ({ ...q, seed: men[q.i].seed, board: boards(men[q.i]) })), e, ei, seed)) (out[near[k].i] ??= []).push(rec);
  });
  return { out, src };
}
/**
 * The answers of the men near one event (startle's picking, for a battle's men and a film's full figures alike): near [{ x, z, dist, seed, board }],
 * e { t, x, z, r, kind }, ei the event's number, seed the battle's. Returns [[index into near, { t0, rise, hold, end, face, body, dir, kind,
 * strength, side }]]: by distance, each man's own face and body by his seed, never the face nor the body of the nearest man within 1.8 m who
 * answered, nor both of anyone within 2.6 m.
 */
export function startleAnswers(near, e, ei, seed = 1) {
  const F_ = e.faces ?? STARTLE_FACES, B_ = e.bodies ?? STARTLE_BODIES, dt = 1 / FPS, order = near.map((q, k) => [q, k]).sort((a, b) => a[0].dist - b[0].dist), done = [], res = [];
  {
    for (const [q, qk] of order) {
      const m = q, h = k => rnd(m.seed, 900 + ei * 7 + k, seed), f0 = Math.floor(h(0) * F_.length), b0 = Math.floor(h(1) * B_.length), boards = () => q.board !== false;
      const close = done.map(o2 => ({ ...o2, dd: Math.hypot(o2.x - q.x, o2.z - q.z) })).filter(o2 => o2.dd < 2.6).sort((a, b) => a.dd - b.dd), nn = close[0] && close[0].dd < 1.8 ? close[0] : null;
      let pick = null;
      for (let a = 0; a < F_.length * B_.length && !pick; a++) {
        const face = F_[(f0 + a) % F_.length], body = B_[(b0 + Math.floor(a / F_.length)) % B_.length];
        if (body === 'board' && !boards(m)) continue;
        if (nn && (nn.face === face || nn.body === body)) continue;
        if (close.some(o2 => o2.face === face && o2.body === body)) continue;
        pick = { face, body };
      }
      if (!pick) pick = { face: F_[f0], body: boards(m) ? B_[b0] : e.bodies ? (B_.find(b => b !== 'board') ?? B_[0]) : B_[1 + (b0 % (B_.length - 1))] };
      const delay = (1 + Math.floor(h(2) * 6) + (e.kind === 'down' ? 2 : 0)) * dt, t0 = e.t + delay, rise = 4 + Math.floor(h(3) * 5), hold = t0 + rise * dt + .8 + .8 * h(4);
      const dl = Math.max(.01, q.dist), dir = [(e.x - q.x) / dl, (e.z - q.z) / dl];
      const rec = { t0, rise, hold, end: hold + .45, face: pick.face, body: pick.body, dir, kind: e.kind, strength: 1 - q.dist / e.r, side: h(5) < .5 ? -1 : 1 };
      res.push([qk, rec]); done.push({ x: q.x, z: q.z, face: pick.face, body: pick.body });
    }
  }
  return res;
}
/** The pose of a startle at its strength k, for a man whose body faces yaw (radians, the engine's: forward is (-sin yaw, -cos yaw)). */
export function startlePose(r, yaw) {
  // (the head turned by h faces (-sin(yaw + h), -cos(yaw + h)): toward is the turn that faces the event, within 63 degrees either way)
  const k = r.k, rel = wrap(Math.atan2(-r.dir[0], -r.dir[1]) - yaw), toward = Math.max(-1.1, Math.min(1.1, rel)), away = rel ? -.5 * Math.sign(rel) : .5 * r.side, o = { guard: 0, lean: 0, roll: 0, crouch: 0, headYaw: 0, headPitch: 0, dx: 0, dz: 0, phase: 0, stride: 0 };
  if (r.body === 'board' && r.kind === 'volley') Object.assign(o, { guard: k, crouch: (.3 + .3 * (r.strength ?? .5)) * k, lean: .12 * k, headPitch: .3 * k });   // (a volley seen coming: under the board, each to his own height; the film lifts a full figure's board over his head)
  else if (r.body === 'board') Object.assign(o, { guard: k, crouch: .25 * k, lean: .1 * k, headYaw: .5 * toward * k, headPitch: .08 * k });
  else if (r.body === 'dodge') Object.assign(o, { crouch: .65 * k, roll: -.3 * Math.sign(rel || r.side) * k   /* (a roll leans the body to its left: away from an event on the left is a negative roll) */, lean: .28 * k, headYaw: .3 * toward * k, guard: .3 * k });
  else if (r.body === 'flinch') Object.assign(o, { lean: -.2 * k, crouch: .15 * k, guard: .55 * k, headYaw: away * k, headPitch: .12 * k });
  else if (r.body === 'back') { const u = Math.min(1, k * 1.2); Object.assign(o, { lean: -.24 * k, crouch: .12 * k, guard: .35 * k, headYaw: .6 * toward * k, dx: -r.dir[0] * .38 * u, dz: -r.dir[1] * .38 * u, phase: Math.PI * u, stride: .35 * Math.sin(Math.PI * u) }); }
  else Object.assign(o, { headYaw: toward * k, lean: .05 * k, headPitch: .06 * k });
  return o;
}
export function copyPose(s, { i = 0, t = 0 } = {}) {
  const f = { ...s };
  if (s.dead > .6) { // the fallen lie each his own way (FR 10:13.75: no two bodies alike): an arm flung out or under him, the elbow bent or not, the head turned; the weapon let go beside him
    const y = s.yaw ?? 0, side = (i % 2 ? 1 : -1) * .75, h1 = rnd(i, 111), h2 = rnd(i, 112), h3 = rnd(i, 113), k = clamp((s.dead - .6) / .4);
    return { ...f, armR: lerp(.25, .2 + 2.4 * h1, k), armL: lerp(.25, .2 + 2.2 * h2, k), elbowR: lerp(.2, .1 + 1.2 * h3, k), elbowL: lerp(.2, .1 + 1.1 * h1, k), headPitch: (h2 - .5) * .6 * k, attack: 0, guard: 0, drop: { x: s.x + Math.cos(y) * side, z: s.z - Math.sin(y) * side, yaw: y + .7 + (i % 5) * .3, u: 1 } }; }
  if (s.dead > 0) return f;
  if (s.kind === 'horse' && s.cut !== null && s.cut !== undefined) return { ...f, ...saddleCut(s.cut, s.cutSide ?? 1) };   // (a rider of a plan with swing: his cut from the saddle)
  if (!(s.fighting || s.attack > 0)) { // a man who stands or walks in a rank is never one of a row of statues: his own arm, his weight, his head, a breath (FR 9:31: no two alike)
    const h1 = rnd(i, 101), h2 = rnd(i, 102), h3 = rnd(i, 103), still = clamp(1 - (s.speed ?? 0) / 1.5), b = Math.sin(t * (1.1 + .3 * h1) + h2 * TAU);
    if (still > 0) Object.assign(f, { armR: lerp(f.armR ?? .15, .08 + .5 * h1 + .04 * b, still), elbowR: lerp(f.elbowR ?? .2, .15 + .6 * h2, still), guard: Math.max(f.guard ?? 0, still * (.15 + .5 * h3)), lean: (f.lean ?? 0) + still * (.05 * (h2 - .5) + .01 * b), headPitch: (f.headPitch ?? 0) + still * .12 * (h3 - .5) });
    return f;
  }
  const k = clamp(s.attack ?? 0), seed = (i * .618) % 1;
  const wind = k < .55 ? Math.sin(PI / 2 * k / .55) : Math.max(0, 1 - (k - .55) / .1), strike = k >= .5 ? Math.sin(PI * clamp((k - .5) / .4)) : 0;
  const yaw = s.yaw ?? 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const lunge = .15 * strike - .1 * wind, side = .08 * Math.sin((t * .55 + seed) * TAU);   // (a sword's reach kept between the two: at .38 two copies 2 m apart came within 1.6 m, boards and arms tangled)
  // each blow its own plane (SWORD_FIGHT.md: cuts by direction, no two exchanges alike): overhead (the arm from high behind the
  // shoulder down to the front), diagonal (from high on the sword side down across the body), level (the arm forward at the
  // shoulder's height, swept from the sword side across): the arm about the shoulder by its forward (armR) and side (armRz) turns
  const plane = s.blowAt === null || s.blowAt === undefined ? 0 : Math.floor(rnd(i, Math.round(s.blowAt * 30), 7) * 3);
  const st = k <= 0 ? -1 : k < .55 ? 0 : k < .7 ? 1 : 2, u = st === 0 ? wind : st === 1 ? clamp((k - .55) / .15) : st === 2 ? clamp((k - .7) / .3) : 0;
  const KEY = [ // [rest, top of the wind-up, end of the strike] as [forward, side, elbow]
    [[1.1, .13, .5], [2.85, .13, 1.7], [.45, .13, .1]],
    [[1.1, .13, .5], [2.6, .85, 1.5], [.55, -.55, .12]],
    [[1.1, .13, .5], [1.5, 1.35, 1.1], [1.5, -.75, .1]],
  ][plane], arm = st < 0 ? KEY[0] : st === 0 ? KEY[0].map((x, n) => lerp(x, KEY[1][n], u)) : st === 1 ? KEY[1].map((x, n) => lerp(x, KEY[2][n], u)) : KEY[2].map((x, n) => lerp(x, KEY[0][n], u));
  return { ...f, x: s.x + fx * lunge + rx * side, z: s.z + fz * lunge + rz * side, yaw: yaw - .5 * wind + .45 * strike,
    lean: (s.lean ?? 0) + .3 * strike - .12 * wind, stride: Math.max(s.stride ?? 0, .5 + .35 * strike), phase: PI / 2 + .25 * Math.sin((t * 1.1 + seed) * TAU),
    lift: (s.lift ?? 0) - .05 - .05 * strike,
    armR: arm[0], armRz: arm[1], elbowR: arm[2], plane: ['overhead', 'diagonal', 'level'][plane],
    guard: Math.max(s.guard ?? 0, .7) };
}
