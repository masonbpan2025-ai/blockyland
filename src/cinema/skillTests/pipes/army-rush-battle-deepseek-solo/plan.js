// The Hammer and Anvil (冲阵) · army-rush-battle, the deepseek-solo pipeline's own build.
// The cut list is the one in film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md section 5.1, frame for frame; the
// battle is played forward once by cineArmyBattle on the field of hammerAnvilSet's description (a plain of trodden snow
// between Qi in the west and the raiders in the east), and every copy, arrow, body and big view is read from it.
// Written from the plan, the skill guides and the closed skill tests only (film-COMMON.md, "Independently").
import { sequence } from '../../../cineShots.js';
import * as AB from '../../../cineArmyBattle.js';

export const FPS = 30;
export const GY = 3;

export const CUT = sequence(0, [
  // Act I · The plan
  { frames: 81, id: 'plan', act: 'I', name: 'I · The two hosts and the two lines of attack', ref: 'CROWD_SHOTS S1, S4' },
  { frames: 30, id: 'haldorFace', act: 'I', name: 'I · Haldor', ref: 'CROWD_SHOTS S2; FACIAL_ACTING S2' },
  { frames: 60, id: 'order', act: 'I', name: 'I · The order', ref: 'CROWD_SHOTS S3; BODY_ACTING S3' },
  { frames: 51, id: 'chief', act: 'I', name: 'I · The raider chief: they stand', ref: 'CROWD_SHOTS S3; BODY_ACTING S1' },
  { frames: 30, id: 'stepOff', act: 'I', name: 'I · The anvil steps off', ref: 'ARCHERY S6; CAMERA_SHOTS S2' },
  // Act II · The hammer meets their horse
  { frames: 48, id: 'archersReady', act: 'II', name: 'II · The archers make ready', ref: 'ARCHERY S3 rank' },
  { frames: 42, id: 'firstVolley', act: 'II', name: 'II · Loose!', ref: 'ARCHERY S3 order' },
  { frames: 42, id: 'anvilMarch', act: 'II', name: 'II · The anvil comes on, boards up', ref: 'ARCHERY S6 duck; BODY_ACTING S4' },
  { frames: 21, id: 'volleySky', act: 'II', name: 'II · The first volley in the sky', ref: 'ARCHERY S4 sky' },
  { frames: 48, id: 'volleyLands', act: 'II', name: 'II · It comes down on their line', ref: 'ARCHERY S4 rain' },
  { frames: 24, id: 'peek', act: 'II', name: 'II · Under the boards', ref: 'ARCHERY S4 peek' },
  { frames: 36, id: 'champOut', act: 'II', name: 'II · The Qi champion rides out', ref: 'HORSE_RIDING S5 start, S9 ahead4' },
  { frames: 30, id: 'champsClose', act: 'II', name: 'II · Their champions ride at each other', ref: 'HORSE_RIDING S10 closing6' },
  { frames: 30, id: 'champFace', act: 'II', name: 'II · His board comes up', ref: 'HORSE_RIDING S10 face6' },
  { frames: 18, id: 'champPass', act: 'II', name: 'II · A blade ridden into a board', ref: 'HORSE_RIDING S10 pass6' },
  { frames: 30, id: 'champFall', act: 'II', name: 'II · Back over the croup; his horse runs on', ref: 'HORSE_RIDING S10 fall6, on6' },
  { frames: 27, id: 'hammerCharge', act: 'II', name: 'II · The hammer charges', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 39, id: 'cavClose', act: 'II', name: 'II · The two troops close', ref: 'CROWD_SHOTS S4' },
  { frames: 45, id: 'cavClash', act: 'II', name: 'II · Through each other', ref: 'HORSE_RIDING S11 first7, clash7' },
  { frames: 24, id: 'raiderBreak', act: 'II', name: 'II · Their horse breaks; horse-archers on its flank', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 27, id: 'chaseDraw', act: 'II', name: 'II · Drawn over the gallop', ref: 'HORSE_RIDING S7 draw3' },
  { frames: 24, id: 'chaseHit', act: 'II', name: 'II · Shot from his horse', ref: 'HORSE_RIDING S8 struck4' },
  { frames: 33, id: 'chaseDown', act: 'II', name: 'II · Down; his horse runs on', ref: 'HORSE_RIDING S8 down4' },
  // Act III · The anvil
  { frames: 48, id: 'archersOrder', act: 'III', name: 'III · On the order they loose again', ref: 'ARCHERY S3 order' },
  { frames: 60, id: 'volley2Lands', act: 'III', name: 'III · Into the outer raider blocks', ref: 'ARCHERY S4 sky, rain; CAMERA_SHOTS S20' },
  { frames: 45, id: 'footCharge', act: 'III', name: "III · The anvil's charge", ref: 'CROWD_SHOTS S4' },
  { frames: 24, id: 'footMeet', act: 'III', name: 'III · On the snow, man against man', ref: 'CROWD_SHOTS S5' },
  { frames: 18, id: 'circle', act: 'III', name: 'III · Guards that circle', ref: 'SWORD_FIGHT S2' },
  { frames: 16, id: 'f1a', act: 'III', name: 'III · A diagonal on an upright blade', ref: 'SWORD_FIGHT S3 clashA' },
  { frames: 16, id: 'f1b', act: 'III', name: 'III · A level cut, a backhand: two parries', ref: 'SWORD_FIGHT S3 clashB' },
  { frames: 20, id: 'f2a', act: 'III', name: 'III · His cut across the board', ref: 'SWORD_FIGHT S6 block; CAMERA_SHOTS S18' },
  { frames: 18, id: 'f2b', act: 'III', name: 'III · A level cut, leant out of', ref: 'SWORD_FIGHT S6 lean' },
  { frames: 14, id: 'f2c', act: 'III', name: 'III · A sweep at the legs, on the board', ref: 'SWORD_FIGHT S6 sweep' },
  { frames: 16, id: 'f2d', act: 'III', name: 'III · The bash', ref: 'SWORD_FIGHT S7 bash' },
  { frames: 24, id: 'f2e', act: 'III', name: 'III · The kick throws him', ref: 'SWORD_FIGHT S7 kick' },
  { frames: 17, id: 'f3a', act: 'III', name: 'III · A cut at the head, ducked', ref: 'SWORD_FIGHT S9 duck5' },
  { frames: 8, id: 'f3b', act: 'III', name: 'III · The cut across his chest', ref: 'SWORD_FIGHT S10 cut5' },
  { frames: 28, id: 'f3c', act: 'III', name: 'III · Slow: he goes down where he stands', ref: 'SWORD_FIGHT S10 slow5' },
  // Act IV · The hammer
  { frames: 36, id: 'turner', act: 'IV', name: 'IV · At the back of their line, a man turns', ref: 'FACIAL_ACTING S1; BODY_ACTING S1' },
  { frames: 45, id: 'wheel', act: 'IV', name: 'IV · The hammer rounds the end of their line', ref: 'CROWD_SHOTS S7' },
  { frames: 45, id: 'saddleCut', act: 'IV', name: 'IV · The cut from the saddle', ref: 'HORSE_RIDING S12 cut5' },
  { frames: 30, id: 'bowl', act: 'IV', name: 'IV · Bowled over', ref: 'HORSE_RIDING S12 bowl8' },
  { frames: 39, id: 'pullUp', act: 'IV', name: 'IV · Pulled up among them', ref: 'HORSE_RIDING S5 stop, rear; S12 held5' },
  { frames: 63, id: 'rout', act: 'IV', name: 'IV · The raider blocks break', ref: 'CROWD_SHOTS S7' },
  { frames: 72, id: 'lastOfRout', act: 'IV', name: 'IV · The last of the rout', ref: 'CROWD_SHOTS S8' },
  { frames: 78, id: 'haldorEnd', act: 'IV', name: 'IV · Haldor', ref: 'CAMERA_SHOTS S14; CROWD_SHOTS S3' },
], { fps: FPS });   // 1,620 frames: CUT.end === 54.0

export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), END: CUT.end };
export const END = Object.fromEntries(CUT.map((s, i) => [s.id, CUT[i + 1]?.at ?? CUT.end]));

// The acts' captions (the plan's own, one line each, clear of the frame-rate badge).
const L = (from, to, text) => ({ from: from + .03, to: to - .03, text });
export const LABELS = [
  L(0, T.archersReady, 'I · The plan: the anvil ahead · the hammer on the right wing'),
  L(T.archersReady, T.archersOrder, 'II · The hammer meets their horse · the anvil comes on, boards up'),
  L(T.archersOrder, T.turner, 'III · The anvil: arrows over its own foot · man against man'),
  L(T.turner, CUT.end, 'IV · The hammer on their backs · the raider blocks break'),
];

export const STORY = {
  id: 'skilltest-army-rush-battle-pipe-deepseek-solo',
  title: '冲阵',
  englishTitle: 'THE HAMMER AND ANVIL',
  tagline: 'The anvil holds · the hammer comes round',
  brand: 'BLOCKYLAND PICTURES  ·  ARMY-RUSH-BATTLE, BUILT FROM THE ANNOTATED STORY',
  duration: CUT.end,
  fps: FPS,
  posterTime: 1.5,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: LABELS,
  moral: { zh: '', en: '' },
};

// ------------------------------------------------------------------ the two hosts (475 men)
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
const knots = { share: .35, size: [4, 6], ahead: [2, 5] };
const ZS = [-25.9, 0, 25.9];

export const UNITS = [
  ...[0, 1, 2].map(k => AB.makeUnit({ id: `qiInf${k + 1}`, side: 'qi', rows: 5, cols: 12, anchor: [-36.5, ZS[k]], facing: [1, 0], spacing: 1.3, rowGap: 1.5, jitter: .22, seed: 11 + k, knots, n: 60 })),
  ...[0, 1].map(k => AB.makeUnit({ id: `qiArch${k + 1}`, side: 'qi', kind: 'archer', rows: 2, cols: 8, anchor: [-48.6, k ? 17.3 : -17.3], facing: [1, 0], spacing: 1.5, rowGap: 1.5, jitter: .12, seed: 21 + k, knots: noKnots, n: 16 })),
  AB.makeUnit({ id: 'qiCav1', side: 'qi', kind: 'horse', rows: 2, cols: 5, anchor: [-38.9, 56.2], facing: [1, 0], spacing: 2.3, rowGap: 3.4, jitter: .25, seed: 31, knots: noKnots, n: 10 }),
  AB.makeUnit({ id: 'qiCav2', side: 'qi', kind: 'horse', rows: 2, cols: 5, anchor: [-43.7, 71.3], facing: [1, 0], spacing: 2.3, rowGap: 3.4, jitter: .25, seed: 32, knots: noKnots, n: 10 }),
  AB.makeUnit({ id: 'qiChamp', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [-31.9, 52.0], facing: [1, 0], seed: 33, knots: noKnots, n: 1, strength: 3 }),
  AB.makeUnit({ id: 'qiChase', side: 'qi', kind: 'horse', rows: 1, cols: 3, anchor: [-47.1, 52.9], facing: [1, 0], spacing: 2.6, seed: 34, knots: noKnots, n: 3 }),
  AB.makeUnit({ id: 'qiSkirm', side: 'qi', rows: 1, cols: 5, anchor: [-13, 42], facing: [1, 0], spacing: 3.5, seed: 35, knots: noKnots, n: 5 }),
  ...[0, 1, 2].map(k => AB.makeUnit({ id: `rdInf${k + 1}`, side: 'raider', rows: 6, cols: 12, anchor: [12.2, ZS[k]], facing: [-1, 0], spacing: 1.3, rowGap: 1.5, jitter: .22, seed: 41 + k, knots, n: 72 })),
  AB.makeUnit({ id: 'rdCav', side: 'raider', kind: 'horse', rows: 2, cols: 6, anchor: [12.2, 60.5], facing: [-1, 0], spacing: 2.3, rowGap: 3.4, jitter: .25, seed: 51, knots: noKnots, n: 12 }),
  AB.makeUnit({ id: 'rdChamp', side: 'raider', kind: 'horse', rows: 1, cols: 1, anchor: [6.2, 60.0], facing: [-1, 0], seed: 52, knots: noKnots, n: 1, strength: 2.4 }),
  AB.makeUnit({ id: 'rdSkirm', side: 'raider', rows: 1, cols: 5, anchor: [15, 42], facing: [-1, 0], spacing: 3.5, seed: 53, knots: noKnots, n: 5 }),
];

const key = (t, x, z) => [t, x, z];

// The anvil advances 3 m/s to 15 s, holds while the horse is broken, charges at 5.8 from 30.8, and meets the raider
// line at 33.67 s. The raiders stand, run at 31.6, meet, and break at 45.6.
const ANVIL = z => [key(0, -36.5, z), key(7.4, -36.5, z), key(14.5, -14.2, z), key(30.8, -14.2, z), key(33.7, 4.3, z), key(40, 4.3, z), key(46, 8, z), key(54, 10, z)];
const RAIDER_FOOT = z => [key(0, 12.2, z), key(31.6, 12.2, z), key(33.7, 4.6, z), key(54, 4.6, z)];
const CAV1 = [key(0, -38.9, 56.2), key(15.9, -38.9, 56.2), key(19.9, -30, 64), key(23, -3, 66), key(24.5, 12, 64), key(31, 25, 58), key(39.55, 26.6, 55), key(41.6, 25.6, 48.5), key(43.1, 21, 32), key(43.6, 16, 30), key(44.6, 8, 27), key(46, 2, 26), key(49, 8, 40), key(54, 30, 70)];
const CAV2 = [key(0, -43.7, 71.3), key(15.9, -43.7, 71.3), key(19.9, -40, 71), key(23, -12, 72), key(24.5, 2, 70), key(31, 20, 60), key(39.55, 28, 56), key(41.6, 27, 50), key(43.1, 23, 36), key(43.6, 18, 32), key(44.6, 10, 29), key(46, 4, 28), key(49, 10, 42), key(54, 35, 75)];

export const PLANS = {
  qiInf1: { route: ANVIL(ZS[0]), engage: [30, 47], charge: [30.8, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.0, accel: 7 },
  qiInf2: { route: ANVIL(ZS[1]), engage: [30, 47], charge: [30.8, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.0, accel: 7 },
  qiInf3: { route: ANVIL(ZS[2]), engage: [30, 47], charge: [30.8, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.0, accel: 7 },
  qiArch1: { route: [key(0, -48.6, -17.3), key(15, -48.6, -17.3), key(19, -29, -17.3), key(54, -29, -17.3)], hold: true },
  qiArch2: { route: [key(0, -48.6, 17.3), key(15, -48.6, 17.3), key(19, -29, 23.3), key(54, -29, 23.3)], hold: true,
    volleys: [{ t: 10.40, at: 'rdInf3', count: 16, hit: .55, flight: 3.2, ripple: [.2, .5] }, { t: 28.167, at: 'rdInf1', count: 4, hit: .55, flight: 2.8, ripple: [.05, .12] }] },
  qiCav1: { route: CAV1, pass: true, engage: [21, 47], strikes: ['rdInf1', 'rdInf2', 'rdInf3'], swing: true, strikeEvery: .55, strength: 2.2, accel: 5 },
  qiCav2: { route: CAV2, pass: true, engage: [21, 47], strikes: ['rdInf1', 'rdInf2', 'rdInf3'], swing: true, strikeEvery: .55, strength: 2.2, accel: 5 },
  qiChamp: { route: [key(0, -31.9, 52), key(15.9, -31.9, 52), key(19.33, 6.2, 52), key(20, 14, 52), key(24, 30, 52), key(54, 40, 52)], pass: true, engage: [16, 22], strength: 3 },
  qiChase: { route: [key(0, -47.1, 52.9), key(20, -30, 62), key(24.4, -13, 74), key(25.2, -6, 84), key(28, 2, 92), key(54, 20, 110)], pass: true, engage: [23, 30], strength: 1.4 },
  qiSkirm: { route: [key(0, -13, 42), key(33.1, -13, 42), key(33.7, -6, 45), key(54, -6, 45)], engage: [33, 47], reach: 5, melee: 33.5, huntSpeed: 4.6 },
  rdInf1: { route: RAIDER_FOOT(ZS[0]), engage: [31, 47], charge: [31.6, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.2, rout: { at: 45.6, to: [49, 89], speed: 6.0 } },
  rdInf2: { route: RAIDER_FOOT(ZS[1]), engage: [31, 47], charge: [31.6, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.2, rout: { at: 45.6, to: [49, 89], speed: 6.2 } },
  rdInf3: { route: RAIDER_FOOT(ZS[2]), engage: [31, 47], charge: [31.6, 33.4], reach: 8, melee: 34.4, huntSpeed: 4.2, rout: { at: 45.6, to: [49, 89], speed: 6.1 } },
  rdCav: { route: [key(0, 12.2, 60.5), key(19.9, 12.2, 60.5), key(23, 6, 62), key(24.4, 4, 66), key(27, 20, 78), key(33, 38, 90), key(54, 55, 110)], pass: true, engage: [21, 27], strength: 1.6, rout: { at: 24.4, to: [55, 105], speed: 7.5 } },
  rdChamp: { route: [key(0, 6.2, 60), key(15.9, 6.2, 57), key(19.33, 6.2, 53.8), key(19.4, 10, 53.8), key(54, 14, 53.8)], pass: true, engage: [16, 22], strength: 2.4 },
  rdSkirm: { route: [key(0, 15, 42), key(33.1, 15, 42), key(33.7, 8, 45), key(54, 8, 45)], engage: [33, 47], reach: 5, melee: 33.5, huntSpeed: 4.4, rout: { at: 45.6, to: [49, 89], speed: 5.8 } },
};

// The south wing's five pairs, fought by the engine behind the film's own duellists (blades only; the film's ten full
// figures stand in front of them and the copies are hidden from S27 to the end).
export const SCRIPTED = [0, 1, 2, 3, 4].map(k => ({
  a: `qiSkirm:${k}`, b: `rdSkirm:${k}`, from: 33.9,
  blows: [
    { t: 34.6 + .7 * k, by: 'a', on: 'blade' }, { t: 35.2 + .7 * k, by: 'b', on: 'board' },
    { t: 36.1 + .7 * k, by: 'a', on: 'blade' }, { t: 37.3 + .7 * k, by: 'b', on: 'blade' },
    { t: 39.0 + .8 * k, by: 'a', on: 'body' },
  ],
}));

export const PASSES = [{ a: 'qiChamp:0', b: 'rdChamp:0', t: 19.333, falls: 'b', kind: 'back' }];

let battle = null;
/** The battle, played forward once: every frame of it is read from the record (only the first call plays it). */
export function battleOnce() {
  if (battle) return battle;
  battle = AB.createBattle({
    units: UNITS, plans: PLANS, from: 0, to: CUT.end, fps: FPS,
    scripted: SCRIPTED, passes: PASSES, startle: { seed: 7, downReach: 3, arrow: true },
  });
  return battle;
}

/** The battle's key events, as the plan's study prints them (no browser). */
export function events() {
  const b = battleOnce(), out = [];
  out.push(['men', b.N]);
  out.push(['first contact qiCav1/rdCav', AB.firstContact(b, 'qiCav1', 'rdCav')]);
  out.push(['first contact qiInf2/rdInf2', AB.firstContact(b, 'qiInf2', 'rdInf2')]);
  const v = b.arrows.filter(a => a.t0 < 12 && a.t0 > 10);
  out.push(['first volley arrows', v.length, v.length ? [Math.min(...v.map(a => a.hitAt)), Math.max(...v.map(a => a.hitAt))] : null]);
  const v2 = b.arrows.filter(a => a.t0 > 28 && a.t0 < 29);
  out.push(['second volley arrows', v2.length, v2.length ? [Math.min(...v2.map(a => a.hitAt)), Math.max(...v2.map(a => a.hitAt))] : null]);
  out.push(['downs', b.downs.length, 'blows', b.blows.length]);
  return out;
}
