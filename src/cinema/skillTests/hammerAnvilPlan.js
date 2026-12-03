// DRAFT of src/cinema/skillTests/hammerAnvilPlan.js (the builder copies it there and changes the one import path).
// The Hammer and Anvil's battle plan, re-timed for film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md (54.0 s, 46 shots).
// It is armyRushBattlePlan.js (the simulator's tracks on the snow at Yan, the horse kit's gallops, the lobbed volleys) with:
//   - one clock for the new cut (PT below), the anvil stepping off at 7.4 s;
//   - the anvil's advance in two bounds: at the double behind its boards (3 m/s, ARCHERY S6's run) to 26 m from the raider
//     line, a hold with boards up while the horse is beaten, the charge at 5.8 m/s from 30.8 s (the north block first);
//   - the raider blocks standing fast, then running the last 10 m to meet from 31.6 s (both sides run);
//   - the champions' lane 6-8 m further south (z 52 / 53.8), so the man unseated lies behind every lens of the close fights;
//   - the bands of single men on the SOUTH wing (z 35-49), where the close fights are filmed (the sun behind the lens);
//   - the archers' second stand 15 m behind the anvil's front; two volleys (the orders at 10.40 and 28.167);
//   - no other change to the tracks' shapes (SIM), the units, the gallops, the engine's options.
// Run by outputs/skill-tests/army-rush-battle/annotated/probe.mjs (no browser).
import * as AB from '../cineArmyBattle.js';

export const FPS = 30;

/** The simulator's Hammer and Anvil (STRATEGIES[0]), as armyRushBattlePlan.js copied it on 2026-11-28. */
export const SIM = {
  qiInf1: [[0, .38, .76], [.35, .38, .50], [1, .38, .47]],
  qiInf2: [[0, .50, .76], [.35, .50, .50], [1, .50, .47]],
  qiInf3: [[0, .62, .76], [.35, .62, .50], [1, .62, .47]],
  qiArch1: [[0, .42, .86], [.35, .42, .64], [1, .42, .64]],
  qiArch2: [[0, .58, .86], [.35, .58, .64], [1, .58, .64]],
  qiCav1: [[0, .76, .78], [.35, .85, .46], [.65, .76, .24], [.85, .58, .34], [1, .54, .37]],
  qiCav2: [[0, .83, .82], [.35, .90, .48], [.65, .80, .20], [.85, .64, .32], [1, .60, .36]],
  rdInf1: [[0, .38, .36], [.35, .38, .42], [.85, .36, .41], [1, .30, .32]],
  rdInf2: [[0, .50, .36], [.35, .50, .42], [.85, .50, .42], [1, .48, .41]],
  rdInf3: [[0, .62, .36], [.35, .62, .42], [.85, .60, .42], [1, .66, .35]],
  rdCav: [[0, .78, .36], [.35, .82, .40], [.6, .93, .22], [1, .96, .12]],
  volleys: [['qiArch1', 'rdInf1', .05, .65], ['qiArch2', 'rdInf3', .05, .65]],
};
const SX = 216, SY = 121.5;
/** A simulator point (x across, y down) on the field: [x east, z south] in metres. */
export const MAP = (x, y) => [+((0.46 - y) * SY).toFixed(2), +((x - .5) * SX).toFixed(2)];
/** The simulator's position of a unit at its t (its own smoothstep between keys), on the field. */
export function simAt(id, t) {
  const K = SIM[id]; if (t <= K[0][0]) return MAP(K[0][1], K[0][2]); if (t >= K.at(-1)[0]) return MAP(K.at(-1)[1], K.at(-1)[2]);
  for (let i = 0; i < K.length - 1; i++) { const [t1, x1, y1] = K[i], [t2, x2, y2] = K[i + 1]; if (t >= t1 && t <= t2) { let k = (t - t1) / (t2 - t1); k = k * k * (3 - 2 * k); return MAP(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); } }
  return MAP(K[0][1], K[0][2]);
}

const at0 = id => MAP(SIM[id][0][1], SIM[id][0][2]);
/** Times of the plan (s, one clock with the film's: ANNOTATED_STORY.md section 4). */
export const PT = {
  haldorOrder: 4.367,   // S03 frame 20: Haldor's sword straight up
  advance: 5.20,        // S03 frame 45: his sword levelled at the raider line
  chiefOrder: 6.40,     // S04 frame 21: the chief's axe up, "stand!"
  start: 7.40,          // S05: the anvil steps off; the hammer sets off up the right flank
  order1: 10.40,        // S07 frame 12: the captain's arm down, the first volley (its ripple 0.2-0.5 s after)
  anvilHolds: 15.0,     // the anvil's front 26 m from the raider line: boards up, it holds
  joust: 19.333,        // S15 frame 13: the champions pass (the frame their tracks are nearest)
  cavMeet: 22.90,       // S19's first frame: the troops' first blows
  chaseRelease: 25.867, // S21 frame 20
  chaseHit: 26.233,     // S22 frame 4
  order2: 28.167,       // S24 frame 5: the captain's arm down again
  charge: 30.8,         // the anvil's charge (the north block; the centre 0.15 s and the south 0.3 s after): off screen, under the second volley
  rdCounter: 31.6,      // the raider blocks run to meet it (S26's first frame: until then they stand fast under the volley)
  bandsMeet: 33.45,     // S27 frame 10: the single men out on the south wing meet
  anvilLocks: 33.6,     // the fronts meet (north first)
  wheel: 39.95,         // the hammer gathers for the wheel (the builder, as the plan's 2.3 says to tune it: with the film's passes scripted, 39.55 put the first blade from a saddle on S41's frame 3; 39.95 puts it on frame 16, 43.63 s)
  rearStrike: 43.767,   // S41 frame 20: the first blade from a saddle into the rear rank
  rout: 45.6,           // the raider blocks break (S43's first frame)
  end: 54.0,
};
export const FIELD = {
  x: [-96, 111], z: [-96, 111],
  qiInf1: at0('qiInf1'), qiInf2: at0('qiInf2'), qiInf3: at0('qiInf3'),
  qiArch1: at0('qiArch1'), qiArch2: at0('qiArch2'),
  qiCav1: at0('qiCav1'), qiCav2: at0('qiCav2'),
  rdInf1: at0('rdInf1'), rdInf2: at0('rdInf2'), rdInf3: at0('rdInf3'), rdCav: at0('rdCav'),
  // the single men who run out wide of the south blocks and meet on the snow (the close fights are theirs)
  qiSkirm: [-13, 42], rdSkirm: [15, 42], skirmMeet: [0, 42],
  qiChamp: [-31.9, 52.0], rdChamp: [6.2, 60.0],
  qiChase: [-47.1, 52.9],
  haldor: [-27.5, 0], chief: [3.2, 0],   // each 9 m before his centre block's front rank (the few stand clear of the mass)
  anvilHold: -14,                        // x of the anvil's front while it holds
  archBack: 15,                          // m the archers' second stand is behind the anvil's front (9 m behind its rear rank: the lens of their shot stands between)
};
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });
export const QI_INF = ['qiInf1', 'qiInf2', 'qiInf3'], RD_INF = ['rdInf1', 'rdInf2', 'rdInf3'], QI_ARCH = ['qiArch1', 'qiArch2'], QI_CAV = ['qiCav1', 'qiCav2'];
export const GALLOP = { qi: { v: 13.8, size: 1.42 }, rd: { v: 11.5, size: 1.22 } };

export function makeUnits() {
  const foot = (id, side, anchor, facing, seed, rows, strength) => AB.makeUnit({ id, side, rows, cols: 12, anchor, facing, seed, strength });
  return [
    foot('qiInf1', 'qi', FIELD.qiInf1, [1, 0], 21, 5, 1.08), foot('qiInf2', 'qi', FIELD.qiInf2, [1, 0], 22, 5, 1.08), foot('qiInf3', 'qi', FIELD.qiInf3, [1, 0], 24, 5, 1.08),
    ...QI_ARCH.map((id, k) => AB.makeUnit({ id, side: 'qi', rows: 2, cols: 8, anchor: FIELD[id], facing: [1, 0], spacing: 1.5, seed: 26 + k, knots: { share: 0, size: [4, 6], ahead: [2, 5] }, weapon: 'bow', shield: false })),
    ...QI_CAV.map((id, k) => AB.makeUnit({ id, side: 'qi', kind: 'horse', rows: 2, cols: 5, anchor: FIELD[id], facing: [1, 0], spacing: 3.0, rowGap: 4.4, seed: 28 + k, knots: { share: .3, size: [2, 3], ahead: [1.5, 3] }, strength: 1.15, body: HORSE_BODY(1.42) })),
    foot('rdInf1', 'rd', FIELD.rdInf1, [-1, 0], 31, 6, 1.0), foot('rdInf2', 'rd', FIELD.rdInf2, [-1, 0], 32, 6, 1.0), foot('rdInf3', 'rd', FIELD.rdInf3, [-1, 0], 33, 6, 1.0),
    AB.makeUnit({ id: 'rdCav', side: 'rd', kind: 'horse', rows: 2, cols: 6, anchor: FIELD.rdCav, facing: [-1, 0], spacing: 2.7, rowGap: 3.8, seed: 35, knots: { share: .3, size: [2, 3], ahead: [1.5, 3] }, strength: .95, body: HORSE_BODY(1.22) }),
    AB.makeUnit({ id: 'qiChamp', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: FIELD.qiChamp, facing: [1, 0], seed: 51, knots: { share: 0, size: [1, 1], ahead: [0, 0] }, jitter: 0, strength: 1.2, body: HORSE_BODY(1.42) }),
    AB.makeUnit({ id: 'rdChamp', side: 'rd', kind: 'horse', rows: 1, cols: 1, anchor: FIELD.rdChamp, facing: [-1, 0], seed: 53, knots: { share: 0, size: [1, 1], ahead: [0, 0] }, jitter: 0, strength: 1.0, body: HORSE_BODY(1.22) }),
    AB.makeUnit({ id: 'qiChase', side: 'qi', kind: 'horse', rows: 1, cols: 3, anchor: FIELD.qiChase, facing: [1, 0], spacing: 3.2, seed: 57, knots: { share: 0, size: [1, 1], ahead: [0, 0] }, jitter: .2, strength: 1.1, body: HORSE_BODY(1.42), weapon: 'bow' }),
    AB.makeUnit({ id: 'qiSkirm', side: 'qi', rows: 1, cols: 5, anchor: FIELD.qiSkirm, facing: [1, 0], spacing: 3.5, jitter: .6, seed: 41, knots: { share: 0, size: [5, 5], ahead: [0, 0] }, strength: 1.08 }),
    AB.makeUnit({ id: 'rdSkirm', side: 'rd', rows: 1, cols: 5, anchor: FIELD.rdSkirm, facing: [-1, 0], spacing: 3.5, jitter: .6, seed: 43, knots: { share: 0, size: [5, 5], ahead: [0, 0] }, strength: 1.0 }),
  ];
}

/** A wheel ridden at the gallop (armyRushBattlePlan.wheel). */
export function wheel(from, places, { v, gather = 1.0 } = {}) {
  const [t0, x0, z0] = from, [x1, z1] = places[0], L = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / L, (z1 - z0) / L], dg = v * .55 * gather, r = x => +x.toFixed(2);
  let t = t0 + gather, p = [x0 + u[0] * dg, z0 + u[1] * dg]; const out = [[r(t), r(p[0]), r(p[1])]];
  for (const q of places) { t += Math.hypot(q[0] - p[0], q[1] - p[1]) / v; p = q; out.push([r(t), r(q[0]), r(q[1])]); }
  return out;
}
/** A charge ridden as the horse kit rides one (armyRushBattlePlan.charge): walk, gather, gallop into a place at a time. */
export function charge(from, to, { v, gallop = 2.0, gather = 1.0, fill = false } = {}) {
  const L = Math.hypot(to[1] - from[1], to[2] - from[2]), u = [(to[1] - from[1]) / L, (to[2] - from[2]) / L], dg = v * .55 * gather; if (fill) gallop = Math.max(gallop, (L - dg - .6) / v); const dG = v * gallop;
  if (dG + dg > L - .5) throw new Error(`hammerAnvilPlan.charge: ${L.toFixed(1)} m from [${from}] to [${to}] is too short for ${gather} s gathering and ${gallop} s at ${v} m/s`);
  const pG = [to[1] - u[0] * dG, to[2] - u[1] * dG], pg = [pG[0] - u[0] * dg, pG[1] - u[1] * dg], r = x => +x.toFixed(2);
  return [[r(to[0] - gallop - gather), r(pg[0]), r(pg[1])], [r(to[0] - gallop), r(pG[0]), r(pG[1])], [to[0], to[1], to[2]]];
}

export const OPT = { march: 3.0, run: 5.8, rdRun: 4.8, zip: [0, .15, .3] };   // (the anvil's advance behind its boards; its charge; the raiders' run in; the blocks' charge one after another, north first)

export function makePlans() {
  const S0 = PT.start, HOLD = FIELD.anvilHold;
  // the anvil: steps off at 7.4, comes on at the double behind its boards (3 m/s) to x -10, holds from 16.2, charges from 31.2 (north block first)
  const inf = (id, k) => { const [x0, z] = FIELD[id], c = PT.charge + OPT.zip[k]; return [[S0, x0, z], [PT.anvilHolds, HOLD, z], [c, HOLD, z], [c + .5, HOLD + 1.4, z], [c + .5 + (.8 - HOLD - 1.4) / OPT.run, .8, z], [PT.end, 1.2, z]]; };
  // the raider blocks stand fast, boards up, and run the last metres to meet the charge
  const rd = (id, k) => { const [x0, z] = FIELD[id], c = PT.rdCounter; return [[S0, x0, z], [c, x0, z], [c + (x0 - 2.6) / OPT.rdRun, 2.6, z], [PT.rearStrike, 2.6, z + (simAt(id, .85)[1] - z) * .5]]; };
  const rout = { rdInf1: { to: [58, -91], at: PT.rout, speed: 5.8 }, rdInf2: { to: [60, -4], at: PT.rout + .6, speed: 5.2 }, rdInf3: { to: [49, 89], at: PT.rout, speed: 5.8 } };
  // the archers: the first stand; then at a jog behind the anvil to their second stand, 13 m behind its front; three volleys
  const archer = id => { const [x0, z] = FIELD[id]; return [[S0, x0, z], [11.6, x0, z], [19.0, HOLD - FIELD.archBack, z], [PT.end, HOLD - FIELD.archBack, z]]; };
  const volleys = (target, dt = 0) => [[PT.order1 + dt, 3.2], [PT.order2, 2.0]].map(([t, flight]) => ({ t, at: target, hit: .22, flight, ripple: [.2, .5] }));   // (the second: every arrow down before S26's first frame, 31.60)
  const P = (t, x, z) => [t, x, z];
  // the hammer: at a walk up the right flank, a second's gather, 2.3 s at the gallop into the meeting (22.9), on through, re-formed behind
  // the end of the raider line; the wheel from 39.7, round the end and into the backs of the right and centre blocks
  const q1 = FIELD.qiCav1, q2 = FIELD.qiCav2;
  // after the riders pull up (S43) they ride the south block's rout down, to the south-east (S44, S45: "Qi riders behind them")
  const PURSUE = [[48.2, 16, 40], [51.4, 38, 74], [PT.end, 52, 92]];
  const cav1 = [P(S0, ...q1), ...charge([S0, ...q1], [PT.cavMeet, 8, 75], { ...GALLOP.qi, fill: true }), [23.6, 14, 74.5], [24.6, 18, 70], [26.0, 23, 63.5], [27.6, 26, 58.5], [34.0, ...simAt('qiCav1', .65)], [PT.wheel, 26.6, 55.0], ...wheel([PT.wheel, 26.6, 55.0], [[25, 40], [23, 34], simAt('qiCav1', .85)], GALLOP.qi), [PT.wheel + 4.0, 10.5, 16.5], [PT.wheel + 5.4, 6.5, 13], [PT.wheel + 7.3, 7, 15], ...PURSUE.map(([t, x, z]) => [t, x - 5, z - 7])];
  const cav2 = [P(S0, ...q2), ...charge([S0, ...q2], [PT.cavMeet, 4.5, 87], { ...GALLOP.qi, fill: true }), [23.6, 11.5, 87], [24.6, 17.5, 83.5], [26.0, 25, 76], [27.6, 29.5, 69], [34.0, ...simAt('qiCav2', .65)], [PT.wheel + .8, 30.7, 56.5], ...wheel([PT.wheel + .8, 30.7, 56.5], [[28, 45], simAt('qiCav2', .85)], GALLOP.qi), [PT.wheel + 4.05, 12.5, 28.5], [PT.wheel + 5.45, 7.5, 26], [PT.wheel + 7.3, 8, 27], ...PURSUE];
  const c0 = FIELD.rdCav, M = PT.cavMeet;
  const rdCav = [P(S0, ...c0), [M - 2.1, 13.5, 58.5], [M - 1.0, 12.6, 63.8], [M, 10.4, 73.5], [M + 1.0, 10.5, 84], [M + 2.0, 20, 89.5], [M + 3.1, 29.2, 92.9], [M + 4.6, ...simAt('rdCav', 1)], [PT.end, ...simAt('rdCav', 1)]];
  const J = PT.joust, ZQ = 52.0, ZR = 53.8;
  return {
    ...Object.fromEntries(QI_INF.map((id, k) => [id, { route: inf(id, k), charge: [PT.charge, PT.anvilLocks], engage: [PT.charge + 1.5, 99], press: [PT.anvilLocks + .6, PT.rearStrike, .7], reach: 3.5, foes: RD_INF, strength: 1.08 }])),
    qiArch1: { route: archer('qiArch1'), hold: true, volleys: volleys('rdInf1', .12) },   // (the film's archers are qiArch2: its orders are the captain's)
    qiArch2: { route: archer('qiArch2'), hold: true, volleys: volleys('rdInf3') },
    qiCav1: { route: cav1, pass: true, engage: [S0, 99], foes: ['rdCav', ...RD_INF], strikes: ['rdInf2', 'rdInf3'], swing: true },
    qiCav2: { route: cav2, pass: true, engage: [S0, 99], foes: ['rdCav', ...RD_INF], strikes: ['rdInf3', 'rdInf2'], swing: true },
    qiChamp: { route: [[S0, ...FIELD.qiChamp], ...charge([S0, ...FIELD.qiChamp], [J, 6, ZQ], { ...GALLOP.qi, v: 12.4, gather: 1.5 }), [J + 1.5, 26, ZQ], [J + 3.5, 33, ZQ + 3], [J + 4.6, 30, ZQ + 8]], pass: true, engage: [S0, 99], foes: ['rdChamp'], strikes: [] },
    rdChamp: { route: [[S0, ...FIELD.rdChamp], [J - 4.2, 34.3, ZR], [J - 3.8, 34, ZR], ...charge([J - 3.8, 34, ZR], [J, 6, ZR], { ...GALLOP.rd, v: 10.6, gallop: 1.9, gather: 1.2 }), [J + 1.7, -14, ZR]],
      pass: true, engage: [S0, 99], foes: ['qiChamp'], strikes: [] },
    ...Object.fromEntries(RD_INF.map((id, k) => [id, { route: rd(id, k), engage: [PT.charge + 1.5, 99], press: [PT.anvilLocks + .6, PT.rearStrike, .7], reach: 3.5, melee: PT.rearStrike, huntSpeed: 5.8, foes: [...QI_INF, ...QI_CAV], strength: t => (t < PT.rearStrike ? 1.0 : t < PT.rout ? .75 : .45), rout: rout[id], react: { to: QI_CAV, see: 1.8, brace: [4, 5], fleeShare: 0 } }])),
    // the horse-archers: a rank behind the left troop through the charge; as the raider horse breaks they gallop south beside it, on its west flank
    qiChase: { route: [[S0, ...FIELD.qiChase], ...charge([S0, ...FIELD.qiChase], [M + .2, -19, 66], { ...GALLOP.qi, gallop: 1.5, fill: true }), [M + .7, -14, 70.5], [M + 1.2, -10, 75], [M + 1.7, -7, 80.5], [M + 2.2, -4.5, 86.5], [M + 2.7, -2, 92.5], [M + 3.2, 1.5, 98.5], [M + 3.8, 5, 103], [M + 4.7, 7, 105], [M + 6.2, 7.5, 105.5]], pass: false, engage: [99, 99], foes: [], strikes: [] },
    rdCav: { route: rdCav, pass: true, engage: [S0, 99], foes: QI_CAV, strikes: [], strength: .9 },
    qiSkirm: { route: [[S0, ...FIELD.qiSkirm], [PT.bandsMeet - 2.2, FIELD.qiSkirm[0], FIELD.skirmMeet[1]], [PT.bandsMeet, -1.6, FIELD.skirmMeet[1]]], charge: [PT.bandsMeet - 2.2, PT.bandsMeet], engage: [PT.bandsMeet - 1.2, 99], reach: 5, melee: PT.bandsMeet + .3, huntSpeed: 5.8 },
    rdSkirm: { route: [[S0, ...FIELD.rdSkirm], [PT.bandsMeet - 2.6, FIELD.rdSkirm[0], FIELD.skirmMeet[1]], [PT.bandsMeet, 1.6, FIELD.skirmMeet[1]]], charge: [PT.bandsMeet - 2.6, PT.bandsMeet], engage: [PT.bandsMeet - 1.2, 99], reach: 5, melee: PT.bandsMeet + .3, huntSpeed: 5.8 },
  };
}

/** The battle, played forward once. `scripted`: the close fights; `passes`: the riders' scripted falls; `hidden`: copies a full figure stands in for. */
export function makeBattle({ scripted = [], hidden = [], passes = [] } = {}) {
  return AB.createBattle({ units: makeUnits(), plans: makePlans(), from: 0, to: PT.end, scripted, hidden, passes });
}
