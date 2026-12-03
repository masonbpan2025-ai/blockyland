// The battle plan of the army-rush-battle skill test (film/guides/ARMY_RUSH_BATTLE.md), as data, before any figure is
// built: who stands where, who rides and runs where and when, who meets whom. src/cinema/cineArmyBattle.js plays it
// forward; the film (armyRushBattleFilm.js), the box-figure study (film/guides/tests/ARMY_RUSH_BATTLE/study.mjs) and the
// map from above (study.mjs --map) all read this one plan.
//
// ROUND 03 (the user, 2026-11-28): the battle illustrates THE HAMMER AND ANVIL of the combined-arms tactical simulator
// (outputs/broken-blocks/combined_arms_tactical_simulator.html, STRATEGIES[0], id 'hammer-anvil'), Qi attacking and the
// raiders defending. "There are two lines of attack: archer and infantry both move forward to attack enemy infantry, and
// at the same time cavalry attack and defeat enemy cavalry and then got to the back of the enemy infantry to attack them
// from the back while offensive side infantry and archer attack them from the front."
//
// The simulator's tracks (SIM below: x across the field, y down the screen, Qi at the bottom, t 0-1 its battle's time) are
// laid on the snow field by MAP: the screen's up (the way Qi attacks) is east (+x), the screen's right (Qi's right wing)
// is south (+z), at 216 m across the screen's width and 121.5 m down its height (its 16:9), the line where the two
// infantries meet at x 0. Battle time T(t) = 6.6 + 40 t s. Every unit's route keeps its simulator track's shape and keys;
// where it departs (the anvil locks at t .38, after the cavalry meets, so the film can show the cavalry fight first), the
// study's track check (study.mjs) says by how much, and fails over TRACK_LIMIT m.
// ROUND 04 (critic 1, F2; the user: "the horses are too slow and show far less momentum"): every charge, pass, pursuit,
// wheel and strike is at the horse kit's GALLOP (cineRide.gaitSpeed: 14.6 m/s for a horse of 1.42, band 11.9-17.7; 12.5
// for 1.22, band 10.2-15.2), as the horse-riding test rides them. The simulator's PLACES and their ORDER are kept, not its
// pace: its smoothstep moves the cavalry at 2-5 m/s, so the gallop legs are laid on the track's shape between its key
// places (the troop walks while the anvil marches, gathers for a second and gallops the last 2 s into the meeting; it
// re-forms, walks, and gallops round the end of the line into the backs). The study checks the cavalry by its places in
// order and the shape between (study.mjs CAV_PLACES), and its speed against the gallop band in the shots that show it.
//
//   Qi: three infantry blocks abreast (the anvil), two archer blocks behind them, two cavalry troops on the right wing
//   (the hammer, horses of 1.42), Haldor before the centre block. The raiders: three infantry blocks in line, one cavalry
//   troop on their left wing (horses of 1.22), their chief before the centre block. No siege, no dialogue.
import * as AB from '../cineArmyBattle.js';

export const FPS = 30;

/** The simulator's Hammer and Anvil (STRATEGIES[0]), copied as it was on 2026-11-28 00:10 (round-03/user/). */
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
const SX = 216, SY = 121.5, T0 = 6.6, TD = 40;
/** A simulator point (x across, y down) on the field: [x east, z south] in metres. */
export const MAP = (x, y) => [+((0.46 - y) * SY).toFixed(2), +((x - .5) * SX).toFixed(2)];
/** Battle seconds at the simulator's t. */
export const T = t => +(T0 + TD * t).toFixed(3);
/** The simulator's position of a unit at its t (its own smoothstep between keys), on the field. */
export function simAt(id, t) {
  const K = SIM[id]; if (t <= K[0][0]) return MAP(K[0][1], K[0][2]); if (t >= K.at(-1)[0]) return MAP(K.at(-1)[1], K.at(-1)[2]);
  for (let i = 0; i < K.length - 1; i++) { const [t1, x1, y1] = K[i], [t2, x2, y2] = K[i + 1]; if (t >= t1 && t <= t2) { let k = (t - t1) / (t2 - t1); k = k * k * (3 - 2 * k); return MAP(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); } }
  return MAP(K[0][1], K[0][2]);
}
/** How far (m) a unit's middle may stray from its simulator track (its keys at their t, and the track's path between). */
export const TRACK_LIMIT = 9;
/** (round 04) A troop at the gallop runs on past a corner of the simulator's polyline (the battle's horses turn at 5 m/s2 at most: a radius of
 *  about 39 m at 14 m/s; the left troop, through the raider horse at the gallop and on for 1.5 s as act VII rides through, runs 19 m
 *  wide of the corner at the meeting): between its places a cavalry unit's middle may stray this far; its places are held to TRACK_LIMIT, in order. */
export const CAV_PATH_LIMIT = 20;

/** The field and where each body stands at the start (metres); a unit's anchor is the middle of its front rank. */
const at0 = id => MAP(SIM[id][0][1], SIM[id][0][2]);
export const FIELD = {
  x: [-96, 111], z: [-96, 111],
  qiInf1: at0('qiInf1'), qiInf2: at0('qiInf2'), qiInf3: at0('qiInf3'),
  qiArch1: at0('qiArch1'), qiArch2: at0('qiArch2'),
  qiCav1: at0('qiCav1'), qiCav2: at0('qiCav2'),
  rdInf1: at0('rdInf1'), rdInf2: at0('rdInf2'), rdInf3: at0('rdInf3'), rdCav: at0('rdCav'),
  // the first to meet on foot, on the open left wing of the two lines, away from the cavalry: five of each side who run out wide of the
  // left blocks and meet on the snow (camera-shots section 20: after the wide, the lens on the snow with about ten men each in his own
  // room, the masses a band behind; the close fights are theirs)
  // (round 08, Opus B1: the bands meet 9 m north of the north blocks' clash, not 16 m out on open snow: the close fights' lenses look south over them at
  // the pressed mass, a soft band that moves; 3.5 m between files so the outermost does not run into the block)
  qiSkirm: [-30, -43], rdSkirm: [20, -43], skirmMeet: [0, -43],
  // each troop's champion rides at its head, on its open side: the two meet first (the horse-riding test's act VI, two riders at each other)
  qiChamp: [-31.9, 47.2], rdChamp: [6.2, 60.0],
  // round 04: three horse-archers who ride a rank behind the left troop and are sent after the raider horse as it breaks (HORSE_RIDING act IV:
  // a shot from the saddle over the gallop; the user: "the cavalry could shoot arrow as shown in HORSE_RIDING")
  qiChase: [-47.1, 52.9],
  haldor: [-32, 1.2], chief: [9, -13],   // (Haldor 4.5 m before the centre block for his order; the chief in the gap between the raiders' left and centre blocks)
};
/** Times of the plan (s, one clock with the film's). */
export const PT = {
  haldorOrder: 3.55,       // Haldor's sword up: the order to the whole host
  chiefOrder: 4.75,        // the chief's axe up: the raiders stand
  start: T(0),             // the battle's t 0: the anvil steps off, the hammer sets off up the right flank, the archers follow
  footWalk: T(0),
  cavMeet: 20.3,           // the troops meet at a gallop (their first blows), after the champions (PT.joust)
  anvilLocks: T(.38),      // the infantry fronts meet
  bandsMeet: 30.0,         // the two bands meet on the open left wing (in the film's shot on the snow, after the archers'; round 08: at the end of the runners' shot)
  charge: T(.30),          // the anvil's last run in (its knots run ahead)
  behind: T(.65),          // the hammer is behind the raider line
  rearStrike: T(.85),      // ... and strikes the backs of the right and centre blocks
  rout: T(.88),            // the raider blocks break
  volley: 26.15,           // the close archers' volley (in the film's shot of the archers; round 08: 26.15 (its ripple looses them 26.8-27.1), so its 2.2 s lob lands inside "Into the outer raider blocks")
  joust: 17.4,             // the champions ride at each other ahead of their troops and pass here (JOUST.t: the frame their tracks are nearest)
  end: 51.4,
};

/** A wheel ridden at the gallop: from where the troop stands ([t, x, z]) it gathers for `gather` s toward the first of `places` ([[x, z], ...])
 *  and gallops through them at `v`, each place at the time its distance takes. -> keys after `from`. */
export function wheel(from, places, { v, gather = 1.0 } = {}) {
  const [t0, x0, z0] = from, [x1, z1] = places[0], L = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / L, (z1 - z0) / L], dg = v * .55 * gather, r = x => +x.toFixed(2);
  let t = t0 + gather, p = [x0 + u[0] * dg, z0 + u[1] * dg]; const out = [[r(t), r(p[0]), r(p[1])]];
  for (const q of places) { t += Math.hypot(q[0] - p[0], q[1] - p[1]) / v; p = q; out.push([r(t), r(q[0]), r(q[1])]); }
  return out;
}
/** A horse of a size (cineRide's: 1 the game's) on the ground: 2.3 m nose to rump at 1.12 (HORSE_RIDING.md), and across it
 *  the rider's knees and stirrups (cineRide.passLane: 1.52 m between two passing horses of 1.42 and 1.22 with their riders). */
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });

export const QI_INF = ['qiInf1', 'qiInf2', 'qiInf3'], RD_INF = ['rdInf1', 'rdInf2', 'rdInf3'], QI_ARCH = ['qiArch1', 'qiArch2'], QI_CAV = ['qiCav1', 'qiCav2'];

/** The units (cineArmyBattle.makeUnit). */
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

const P = (t, id) => [T(t), ...simAt(id, t)];
/** The gallop each army's horse is ridden at in a charge (m/s): inside the horse kit's band for its size (cineRide.gaitBand('gallop'):
 *  1.42 11.9-17.7, the kit's own 14.6; 1.22 10.2-15.2, its own 12.5), a little under the kit's own so the gather and the steering's
 *  lag (cineArmyBattle: a horse gains 5 m/s a second at most) bring the troop to it, not past it. */
export const GALLOP = { qi: { v: 13.8, size: 1.42 }, rd: { v: 11.5, size: 1.22 } };
/**
 * A charge ridden as the horse kit rides one (the horse-riding test's act II: a start that gathers, then the gallop), into a place
 * at a time: from where the unit walks (`from`, [t, x, z]) it walks, gathers for `gather` s (a canter, at about half the gallop) and
 * gallops `gallop` s at `v` into `to` ([t, x, z]). -> the keys after `from`: [gather start, gallop start, the place]. The walk is what is
 * left of the way, at whatever pace that is: the simulator's places are kept, not its pace.
 */
export function charge(from, to, { v, gallop = 2.0, gather = 1.0, fill = false } = {}) {   // (fill: the gallop as long as the way allows, so the unit stands where it is until it gathers: round 05, no walk in its own shot)
  const L = Math.hypot(to[1] - from[1], to[2] - from[2]), u = [(to[1] - from[1]) / L, (to[2] - from[2]) / L], dg = v * .55 * gather; if (fill) gallop = Math.max(gallop, (L - dg - .6) / v); const dG = v * gallop;
  if (dG + dg > L - .5) throw new Error(`armyRushBattlePlan.charge: ${L.toFixed(1)} m from [${from}] to [${to}] is too short for ${gather} s gathering and ${gallop} s at ${v} m/s`);
  const pG = [to[1] - u[0] * dG, to[2] - u[1] * dG], pg = [pG[0] - u[0] * dg, pG[1] - u[1] * dg], r = x => +x.toFixed(2);
  return [[r(to[0] - gallop - gather), r(pg[0]), r(pg[1])], [r(to[0] - gallop), r(pG[0]), r(pG[1])], [to[0], to[1], to[2]]];
}
/**
 * The plans (cineArmyBattle.createBattle). Every route is the simulator's keys on the field (P(t, unit)), with keys added
 * where a body of men or horses must change its pace (a walk, then a run or a charge) and the fronts' last metres set so
 * they meet rather than stop 10 m apart. Speeds: the foot walks at about 1.3 m/s and runs at 4-5.5; a horse of 1.42
 * canters from 7.1 m/s and gallops from 11.9 (cineRide's bands at its size), one of 1.22 from 6.1 and 10.2.
 */
/** Where the battle may walk (the user's rule of 2026-11-28 20:00: "during battle, soldiers should rush, not walk. Similarly horse need to run
 * fast, not walk"), each with the reason the picture shows; study.mjs reports every man under 3.5 m/s and horse under 11 m/s that moves inside
 * the battle's window (from the cavalry's meeting) outside these. [{ units, from, to, why }] */
export const WALKS = [
  { units: ['qiArch1', 'qiArch2'], from: 10.6, to: 15.4, why: 'the archers advance between their stands with their bows drawn, aiming (ARCHERY IV, "Walking, aiming")' },
  { units: ['qiArch1', 'qiArch2'], from: 17.0, to: 20.6, why: 'the archers advance between their stands with their bows drawn, aiming (ARCHERY IV, "Walking, aiming")' },
  { units: ['qiCav1', 'qiCav2'], from: 20.6, to: 24.0, why: 'the hammer rides on through and slows from the gallop to pull up (the horse test\'s stop)' },
  { units: ['qiCav1', 'qiCav2'], from: 16.8, to: 18.0, why: 'the hammer gathers: a canter into the gallop (the horse test\'s start)' },
  { units: ['qiChase'], from: 17.6, to: 19.0, why: 'the horse-archers gather: a canter into the gallop (the horse test\'s start)' },
  { units: ['qiCav1', 'qiCav2'], from: 36.4, to: 37.6, why: 'the hammer gathers for the wheel: a canter into the gallop (the horse test\'s start)' },
  { units: ['qiCav1', 'qiCav2'], from: 40.2, to: 41.6, why: 'the hammer in the rear ranks: the horses slow as the blades come down from the saddle' },
  { units: ['rdCav'], from: 20.3, to: 23.4, why: 'the raider horse, beaten at the meeting, breaks away at its own gallop (10.2-15.2 m/s for a horse of 1.22)' },
  { units: ['qiSkirm', 'rdSkirm'], from: 26.0, to: 27.3, why: 'the bands set off: the first strides of their run' },
  { units: ['qiInf1', 'qiInf2', 'qiInf3'], from: 10.6, to: 15.4, why: 'the anvil\'s files open to let its archers through (the archers advance through them)' },
  { units: ['qiChamp'], from: 13.8, to: 15.4, why: 'the Qi champion gathers: a canter into the gallop (the horse test\'s start)' },
  { units: ['rdChamp'], from: 9.5, to: 14.4, why: 'the raider champion trots out east to take his run, then gathers' },
  { units: ['qiSkirm', 'rdSkirm'], from: 30.0, to: 36.8, why: 'single men square up to the man they will fight and trade blows (the sword kit\'s footwork)' },
  { units: ['qiCav1', 'qiCav2'], from: 41.2, to: 42.6, why: 'riders pull up among the broken block (the horse test\'s stop and rear)' },
];
export function makePlans() {
  // walk 16 m, then the run in at 5-6 m/s for the last 18 m (round 04, critic 1's F10: round 03's ran in at 4.4 and then walked the last 6 m at 2);
  // the front meets at x -1.6 (the simulator's middle of the block is 3.3 m behind it)
  // (round 05, critic 2's R1: the anvil holds at its place under the order, a rank with live idles, and runs in from 15.4: it walked 16 m at 1.4 m/s in shots of its own)
  const inf = id => { const [x0, z] = FIELD[id]; return [[T(0), x0, z], [15.4, x0, z], [18.4, -20, z], [21.6, -1.6, z], [T(1), -.8, z]]; };
  // (round 05, critic 2's R1: the raider blocks hold, then run to meet the anvil (4.8 m/s from 19.6): they crept forward at 0.7 m/s for 12 s, behind the joust too)
  const rd = id => { const [x0, z] = FIELD[id], end = simAt(id, 1); return [[T(0), x0, z], [19.6, x0, z], [T(.38), 1.6, z], [T(.85), 1.8, z + (simAt(id, .85)[1] - z) * .5]]; };
  // (the broken blocks run for the back corners the simulator's last keys point to: right and left past their own rear; the centre, caught
  // between the anvil and the hammer, goes last and least)
  const rout = { rdInf1: { to: [58, -91], at: PT.rout, speed: 5.8 }, rdInf2: { to: [60, -4], at: T(.93), speed: 5.2 }, rdInf3: { to: [49, 89], at: PT.rout, speed: 5.8 } };   // (round 04, the user's rule of 20:00: broken men run; at 2.4-3.6 m/s they walked off)
  const archer = id => { const [x0, z] = FIELD[id]; return [[T(0), x0, z], [T(.06), x0 + 1, z], [T(.10), x0 + 1.5, z], [T(.22), -32, z], [T(.26), -31.5, z], [T(.35), -21.9, z], [T(1), -21.9, z]]; };   // (they stand to loose, then advance with their bows drawn, aiming (ARCHERY IV, "Walking, aiming"; the film draws them so), and stand again to loose)
  // (each volley's flight for its range at about 50 m/s, the archery kit's 45-60: 55 m from the first stand, 40 m from the second, 27 m from the last;
  // check-film-archery found 1.05 s for 26 m, an arrow at 24 m/s)
  // (round 06, Opus B2 and Gemini F3/G1, the user's 0:28 note: a volley is LOBBED over its own foot, ARCHERY S4's sky: 1.4-1.8 s in the air, its apex
  // 3.9-5.5 m up, over the anvil's helmets by 2 m and more; round 05's 0.55 s over 27-30 m put the apex at 1.5-1.8 m, through their own line. The
  // close archers' volley (PT.volley) 1.25 s (3.0 m over the anvil's front), so its men are struck inside the shot that shows them)
  // (round 07, Opus M1: the third volley at 24.75 (the simulator's t .40 was 22.6), so its arrows are in the air over the anvil in the high wide that names
  // them, "the archers shoot over it" (25.0-26.4); at 22.6 they had landed before it)
  // (round 08, Opus B2 and Gemini B3, the user's note of 2026-12-01, "this arrow shoots so low ... it doesn't make sense": a volley comes DOWN from the sky.
  // A flight of T over R metres arrives at atan(g T^2 / 2R) below level: round 07's 1.25-1.75 s gave 15-16 degrees, a flat arrow at chest height. Each
  // volley's flight is now about sqrt(2 R tan(40) / g) for its range: 3.1 s over 55-60 m (the first stand: apex 12 m, 40 degrees down), 2.2-2.6 s over
  // 27-40 m (apex 6-8 m, 40-43 degrees). Slower than the archery kit's 45-60 m/s: the user's rule for a volley wins; the kit's speed stays for a direct
  // shot (the horse-archer's))
  // (round 09: the third volley at 23.9, not 24.75: its arrows are over the anvil as the archers' own shot opens (25.0), and the four full archers of that shot
  // are seen after loosing it, taking new arrows for the next on the order (PT.volley); at 24.75 their copies loosed it 0.1-0.4 s into the shot, from no archer)
  const volleys = (target, dt = 0) => [[T(.07), 3.1], [T(.235), 2.6], [23.9, 2.3], [PT.volley, 2.2], [T(.55), 2.2], [T(.60), 2.2]].map(([t, flight]) => ({ t: t + dt, at: target, hit: .22, flight, ripple: [.2, .5] }));
  // the hammer: up the right flank, the charge (the meeting just after t .33), through the raider cavalry, re-formed, round behind the
  // raider line (t .65), wheeled inward, and the charge into the backs of the right and centre blocks (t .85; on 4-6 m deeper than the
  // simulator's square, where the rear ranks are)
  // ROUND 04: the charges at the horse kit's gallop (GALLOP below), the simulator's places kept and its pace not (the header). A troop walks
  // up the flank while the anvil marches, gathers for a second (the horse test's act II start: a canter) and gallops the last 2 s into the
  // meeting, 7-8 m beyond the simulator's t .35 square so the walk before it is a walk (1.4 m/s) and not a crawl; it rides on through at the
  // gallop and pulls up where the simulator re-forms it (t .65); it walks there, gathers, and gallops round the end of the raider line and
  // into the backs (t .85, act V's wheel and act VIII's strike).
  const cav1 = [P(0, 'qiCav1'), ...charge(P(0, 'qiCav1'), [PT.cavMeet, 8, 75], GALLOP.qi), [21.0, 14, 74.5], [22.0, 18, 70], [23.4, 23, 63.5], [25.0, 26, 58.5], P(.65, 'qiCav1'), [36.4, 26.6, 55.0], ...wheel([36.4, 26.6, 55.0], [[25, 40], [23, 34], simAt('qiCav1', .85)], GALLOP.qi), [40.4, 10.5, 16.5], [41.8, 6.5, 13], [43.0, ...simAt('qiCav1', 1)], P(1, 'qiCav1')];   // (on into the rear ranks, slowing in the mass: a rider strikes only at 3 m/s and more)
  const cav2 = [P(0, 'qiCav2'), ...charge(P(0, 'qiCav2'), [PT.cavMeet, 4.5, 87], GALLOP.qi), [21.0, 11.5, 87], [22.0, 17.5, 83.5], [23.4, 25, 76], [25.0, 29.5, 69], P(.65, 'qiCav2'), [37.2, 30.7, 56.5], ...wheel([37.2, 30.7, 56.5], [[28, 45], simAt('qiCav2', .85)], GALLOP.qi), [40.45, 12.5, 28.5], [41.85, 7.5, 26], [43.05, ...simAt('qiCav2', 1)], P(1, 'qiCav2')];
  // (the raider troop holds, edges back to take its run, counter-charges from 1.7 s out and meets at a gallop; after the meeting it breaks
  // and gallops for the far corner, the simulator's t .6 square, and stands there: at a trot and still fighting it read from above as a
  // knot of horses milling, the lead's note of 03:15)
  const rdCav = [P(0, 'rdCav'), [18.2, 13.5, 58.5], [19.3, 12.6, 63.8], [PT.cavMeet, 10.4, 73.5], [21.3, 10.5, 84], [22.3, 20, 89.5], [23.4, 29.2, 92.9], [24.9, ...simAt('rdCav', 1)], P(1, 'rdCav')];   // (round 04, the user's rule of 20:00: it gallops on to the corner and stands; it crawled there)
  return {
    ...Object.fromEntries(['qiInf1', 'qiInf2', 'qiInf3'].map(id => [id, { route: inf(id), charge: [15.4, T(.38)], engage: [T(.30), 99], press: [T(.40), T(.85), .7], reach: 3.5, foes: RD_INF, strength: 1.08 }])),   // (the anvil holds: its front ranks fight, the ranks behind press and wait; nobody breaks off to hunt, or the raider blocks are gone before the hammer comes)
    qiArch1: { route: archer('qiArch1'), hold: true, volleys: volleys('rdInf1') },
    qiArch2: { route: archer('qiArch2'), hold: true, volleys: volleys('rdInf3', .12) },
    // (round 04: the riders' copies cut from the saddle as they strike (cineArmyBattle's opt-in `swing`, the magic-vfx builder's): the band behind the
    // full mounts in the strike's shots swings too)
    qiCav1: { route: cav1, pass: true, engage: [T(0), 99], foes: ['rdCav', ...RD_INF], strikes: ['rdInf2', 'rdInf3'], swing: true },
    qiCav2: { route: cav2, pass: true, engage: [T(0), 99], foes: ['rdCav', ...RD_INF], strikes: ['rdInf3', 'rdInf2'], swing: true },
    // (the champions: each rides out ahead of his troop on a line of his own, 2.5 m apart, the raider on the Qi rider's sword side, north of
    // the troops; they gallop at each other (Qi 14-15, the raider 12-13: closing at 26-28 m/s, act VI's 23) and pass at PT.joust, before the troops
    // meet: the horse-riding test's act VI. The raider rides out east at a trot to take his run and turns.)
    qiChamp: { route: [[T(0), ...FIELD.qiChamp], ...charge([T(0), ...FIELD.qiChamp], [PT.joust, 6, 44], { ...GALLOP.qi, v: 12.4, gather: 1.5 }), [PT.joust + 1.5, 26, 44], [PT.joust + 3.5, 33, 47], [PT.joust + 4.6, 30, 52]], pass: true, engage: [T(0), 99], foes: ['rdChamp'], strikes: [] },
    rdChamp: { route: [[T(0), ...FIELD.rdChamp], [13.2, 34.3, 46.5], [13.6, 34, 46.5], ...charge([13.6, 34, 46.5], [PT.joust, 6, 46.5], { ...GALLOP.rd, v: 10.6, gallop: 1.9, gather: 1.2 }), [PT.joust + 1.7, -14, 46.5]],
      pass: true, engage: [T(0), 99], foes: ['qiChamp'], strikes: [] },
    // (round 04, critic 1's F7: the rear ranks SEE the hammer coming at their backs (cineArmyBattle's opt-in `react`, the magic-vfx builder's): the two
    // rear rows in a rider's lane turn and brace, the men beside a lane step off it; in round 03 the rear rank stood facing the anvil to the last)
    ...Object.fromEntries(RD_INF.map(id => [id, { route: rd(id), engage: [T(.30), 99], press: [T(.40), T(.85), .7], reach: 3.5, melee: PT.rearStrike, huntSpeed: 5.8, foes: [...QI_INF, ...QI_CAV], strength: t => (t < PT.rearStrike ? 1.0 : t < PT.rout ? .75 : .45), rout: rout[id], react: { to: QI_CAV, see: 1.8, brace: [4, 5], fleeShare: 0 } }])),
    // the horse-archers: a rank behind the left troop through the charge; as the raider horse breaks they ride south beside it at the gallop, on
    // its right flank, so the men they shoot are on their bow hand, and pull up where it stands (the shot: the film's, on the battle's
    // pass list, armyRushBattleChase.js)
    qiChase: { route: [[T(0), ...FIELD.qiChase], ...charge([T(0), ...FIELD.qiChase], [20.5, -19, 66], { ...GALLOP.qi, gallop: 1.5, fill: true }), [21.0, -14, 70.5], [21.5, -10, 75], [22.0, -7, 80.5], [22.5, -4.5, 86.5], [23.0, -2, 92.5], [23.5, 1.5, 98.5], [24.1, 5, 103], [25.0, 7, 105], [26.5, 7.5, 105.5]], pass: false, engage: [99, 99], foes: [], strikes: [] },
    rdCav: { route: rdCav, pass: true, engage: [T(0), 99], foes: QI_CAV, strikes: [], strength: .9 },
    // the bands on the open left wing: with their lines, out wide at the run, met on the snow at PT.bandsMeet
    // (round 04, critic 1's F10: they walk out with their lines and run the last 17 m in at 5.5 m/s, meeting at a run; round 03's walked at 1.1 m/s for 13 s)
    qiSkirm: { route: [[T(0), ...FIELD.qiSkirm], [26.9, -18.6, FIELD.skirmMeet[1]], [PT.bandsMeet, -1.6, FIELD.skirmMeet[1]]], charge: [26.9, PT.bandsMeet], engage: [PT.bandsMeet - 1.2, 99], reach: 5, melee: PT.bandsMeet + .3, huntSpeed: 5.8 },
    rdSkirm: { route: [[T(0), ...FIELD.rdSkirm], [27.1, 17, FIELD.skirmMeet[1]], [PT.bandsMeet, 1.6, FIELD.skirmMeet[1]]], charge: [27.1, PT.bandsMeet], engage: [PT.bandsMeet - 1.2, 99], reach: 5, melee: PT.bandsMeet + .3, huntSpeed: 5.8 },
  };
}

/** The battle, played forward once (about 2-4 s in a browser, 1-3 s in node). `scripted`: the close fights of the film. */
export function makeBattle({ scripted = [], hidden = [], passes = [] } = {}) {
  return AB.createBattle({ units: makeUnits(), plans: makePlans(), from: 0, to: PT.end, scripted, hidden, passes });
}
