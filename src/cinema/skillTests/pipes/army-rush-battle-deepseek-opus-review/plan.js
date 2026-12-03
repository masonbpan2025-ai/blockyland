// The Hammer and Anvil · the battle behind the film: one battle played forward once, as data and numbers only (no three.js,
// no document), so `node` can play it and print every event against the shot that must show it.
// Units, anchors and the tactical times are the plan's (ANNOTATED_STORY.md section 2.3); the routes are this builder's,
// tuned until each event of section 5.2 falls inside its shot. Nothing here draws.
import * as AB from '../../../cineArmyBattle.js';
import { T, WINDOW } from './story.js';
export { T, WINDOW } from './story.js';

export const GY = 3;
export const DURATION = 54;

// ------------------------------------------------------------------ the field's bearings
export const D2R = Math.PI / 180;
export const bearing = (b, d = 1) => [Math.sin(b * D2R) * d, -Math.cos(b * D2R) * d];
/** Where a lens stands, D metres from M at bearing beta (0 north, 90 east). */
export const lensAt = (M, beta, D) => [M[0] + D * Math.sin(beta * D2R), M[1] - D * Math.cos(beta * D2R)];
/** A mark s metres along a band whose middle is M and whose lens stands at bearing beta (+ is screen right), d off it. */
export const mark = (M, beta) => (s, d = 0) => [M[0] - s * Math.cos(beta * D2R) - d * Math.sin(beta * D2R), M[1] - s * Math.sin(beta * D2R) + d * Math.cos(beta * D2R)];
/** The bearing that looks from `at` toward `to` (degrees). */
export const bearingOf = (at, to) => (Math.atan2(to[0] - at[0], -(to[1] - at[1])) / D2R + 360) % 360;

// ------------------------------------------------------------------ the units
const horse = (id, side, cols, rows, anchor, facing, size, extra = {}) => AB.makeUnit({
  id, side, kind: 'horse', cols, rows, anchor, facing, spacing: 3, rowGap: 4.4, seed: extra.seed ?? 3,
  body: size > 1.3 ? { length: 2.9, width: .98 } : { length: 2.5, width: .85 }, ...extra,
});
const foot = (id, side, cols, rows, anchor, facing, extra = {}) => AB.makeUnit({
  id, side, kind: 'foot', cols, rows, anchor, facing, spacing: 1.3, rowGap: 1.5, seed: extra.seed ?? 1, ...extra,
});

export const UNITS = [
  // Qi's anvil: three blocks, twelve files by five ranks, the front at x -36.5, facing east
  foot('qiInf1', 'qi', 12, 5, [-36.5, -25.9], [1, 0], { seed: 21, strength: 1.08 }),
  foot('qiInf2', 'qi', 12, 5, [-36.5, 0], [1, 0], { seed: 22, strength: 1.08 }),
  foot('qiInf3', 'qi', 12, 5, [-36.5, 25.9], [1, 0], { seed: 23, strength: 1.08 }),
  // ... the archers, two blocks of eight files by two ranks behind them
  foot('qiArch1', 'qi', 8, 2, [-48.6, -17.3], [1, 0], { seed: 31, weapon: 'bow', shield: false }),
  foot('qiArch2', 'qi', 8, 2, [-48.6, 17.3], [1, 0], { seed: 32, weapon: 'bow', shield: false }),
  // ... the hammer: two troops of ten, horses of 1.42, out on the right wing
  horse('qiCav1', 'qi', 5, 2, [-38.9, 56.2], [1, 0], 1.42, { seed: 41, weapon: 'sword', strength: 1.05 }),
  horse('qiCav2', 'qi', 5, 2, [-43.7, 71.3], [1, 0], 1.42, { seed: 42, weapon: 'sword', strength: 1.05 }),
  horse('qiChamp', 'qi', 1, 1, [-31.9, 52.0], [1, 0], 1.42, { seed: 43 }),
  horse('qiChase', 'qi', 3, 1, [-47.1, 52.9], [1, 0], 1.42, { seed: 44, weapon: 'bow', shield: false }),
  foot('qiSkirm', 'qi', 5, 1, [-13, 42], [1, 0], { seed: 51, spacing: 3.5 }),
  // the raiders: three blocks of seventy-two, twelve files by six ranks, the front at x +12.2, facing west
  foot('rdInf1', 'rd', 12, 6, [12.2, -25.9], [-1, 0], { seed: 61 }),
  foot('rdInf2', 'rd', 12, 6, [12.2, 0], [-1, 0], { seed: 62 }),
  foot('rdInf3', 'rd', 12, 6, [12.2, 25.9], [-1, 0], { seed: 63 }),
  horse('rdCav', 'rd', 6, 2, [12.2, 60.5], [-1, 0], 1.22, { seed: 71, strength: .95 }),
  horse('rdChamp', 'rd', 1, 1, [6.2, 60.0], [-1, 0], 1.22, { seed: 72 }),
  foot('rdSkirm', 'rd', 5, 1, [15, 42], [-1, 0], { seed: 81, spacing: 3.5 }),
];
export const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
export const MEN = Object.fromEntries(UNITS.flatMap(u => u.slots.map(s => [s.id, s])));

// ------------------------------------------------------------------ the routes (the anchor: the middle of the front rank)
const anvil = z => [[0, -36.5, z], [7.4, -36.5, z], [15.0, -14.0, z], [30.8, -14.0, z], [33.72, -0.6, z]];
const raiderLine = (z, meet) => [[0, 12.2, z], [31.6, 12.2, z], [meet, 1.0, z]];
const archerLine = (z, second) => [[0, -48.6, z], [7.4, -48.6, z], [19.0, -32.0, z], [27.2, -29.9, z], [second, -29.6, z]];
// the foot's contact: the north block first, the south last (the plan's 33.67 to 33.75)
export const CONTACT = { rdInf1: 33.55, rdInf2: 33.66, rdInf3: 33.76 };

export const PLANS = {
  qiInf1: { route: anvil(-25.9), engage: [33.35, 99], melee: 34.15, huntSpeed: 5.8, catchUp: 5.7, press: [34.0, 40, .7] },
  qiInf2: { route: anvil(0), engage: [33.4, 99], melee: 34.2, huntSpeed: 5.8, catchUp: 5.7, press: [34.1, 40, .7] },
  qiInf3: { route: anvil(25.9), engage: [33.45, 99], melee: 34.25, huntSpeed: 5.8, catchUp: 5.7, press: [34.2, 40, .7] },
  qiArch1: { route: archerLine(-17.3, 40), hold: true, catchUp: 5.6, volleys: [
    { t: 10.45, at: 'rdInf1', count: 8, hit: .5, flight: 3.2, ripple: [.2, .5] },
    { t: 28.30, at: 'rdInf1', count: 8, hit: .5, flight: 2.0, ripple: [.2, .5] }] },
  qiArch2: { route: archerLine(17.3, 40), hold: true, catchUp: 5.6, volleys: [
    { t: 10.40, at: 'rdInf3', count: 8, hit: .55, flight: 3.2, ripple: [.2, .5] },
    { t: 28.167, at: 'rdInf1', count: 8, hit: .55, flight: 2.0, ripple: [.2, .5] }] },
  // the hammer: it walks up its flank while the foot marches, gathers, and gallops the last seconds into the meeting
  qiCav1: { route: [[0, -38.9, 56.2], [10, -34, 58.5], [17, -22, 61.5], [21.0, -6, 64.5], [22.5, 2.4, 66.6], [23.0, 6.4, 67.9], [24.0, 16, 70.5], [25.4, 30, 74], [28, 48, 78]],
    pass: true, swing: true, engage: [19, 99], accel: 5, strikes: ['rdInf1', 'rdInf2'] },
  qiCav2: { route: [[0, -43.7, 71.3], [12, -30, 74.5], [22, -6, 72], [30, 14, 66], [39.55, 26.6, 55], [41.6, 25.6, 48.5], [43.1, 10.0, 33.0],
    [43.63, 5.0, 28.5], [44.67, 9.6, 23.7], [45.6, 13, 18], [46.9, 22, 15], [49.5, 34, 12], [54, 50, 10]],
    pass: true, swing: true, strikeEvery: .62, engage: [41, 99], accel: 5, strikes: ['rdInf3', 'rdInf2', 'rdInf1'] },
  qiChamp: { route: [[0, -31.9, 52], [15.0, -31.9, 52], [15.9, -28.7, 52]], engage: [15.9, 99] },
  qiChase: { route: [[0, -47.1, 52.9], [14, -40, 62], [20, -26, 72], [24.4, -13, 74], [26.9, -2, 82], [28.5, 8, 86]], hold: true,
    volleys: [{ t: 25.867, at: 'rdCav', count: 1, hit: 1, flight: .4, ripple: [0, 0] }] },
  qiSkirm: { route: [[0, -13, 42], [33.1, -13, 44.5], [33.9, -9, 45.5]], engage: [33.4, 99], huntSpeed: 5.8 },
  rdInf1: { route: raiderLine(-25.9, CONTACT.rdInf1), engage: [33.3, 99], melee: 34.3, huntSpeed: 5.7, catchUp: 5.6, strength: t => (t < 45.6 ? 1 : .62),
    rout: { at: 48.6, to: [46, 82], speed: 5.8 }, press: [34.3, 40, .7] },
  rdInf2: { route: raiderLine(0, CONTACT.rdInf2), engage: [33.35, 99], melee: 34.35, huntSpeed: 5.7, catchUp: 5.6, strength: t => (t < 46.6 ? 1 : .6),
    rout: { at: 47.3, to: [46, 84], speed: 5.8 }, press: [34.3, 40, .7] },
  rdInf3: { route: raiderLine(25.9, CONTACT.rdInf3), engage: [33.45, 99], melee: 34.4, huntSpeed: 5.7, catchUp: 5.6, strength: t => (t < 45.6 ? 1 : .55),
    rout: { at: 45.6, to: [48, 88], speed: 6.0 }, press: [34.3, 40, .7] },
  rdCav: { route: [[0, 12.2, 60.5], [10, 20, 62.5], [17, 22, 65.0], [21.5, 16, 66.8], [22.5, 12.1, 67.4], [23.0, 9.1, 67.9], [24.2, 14, 71], [25.6, 28, 78], [27, 44, 86]],
    pass: true, swing: true, engage: [17, 99], accel: 5, rout: { at: 24.4, to: [52, 92], speed: 9.5 }, strikes: ['qiSkirm'] },
  rdChamp: { route: [[0, 6.2, 60], [15.0, 6.2, 60], [16, 4, 59]], engage: [16, 99] },
  rdSkirm: { route: [[0, 15, 42], [33.1, 15, 44.5], [33.9, 11, 45.5]], engage: [33.4, 99], huntSpeed: 5.7 },
};

// ------------------------------------------------------------------ the film's marks: the few, stood on the lens's band
// (ANNOTATED_STORY.md section 2.6: M the band's middle, beta the lens's bearing, D its distance.)
export const BAND = {
  haldor: { M: [-27.5, 0], beta: 130, D: 2.3, up: 2.2, fov: 30 },
  order: { M: [-27.5, 0], beta: 125, D: 7.4, up: .55, fov: 40 },
  chief: { M: [3.2, 0], beta: 222, D: 5.6, up: 1.25, fov: 40 },
  anvil: { M: [-25.0, 30.4], beta: 140, D: 5.4, up: .35, fov: 40 },
  archers: { M: [-49.5, 26.3], beta: 150, D: 6.0, up: .7, fov: 42 },
  volley: { M: [-49.5, 26.3], beta: 142, D: 5.0, up: 1.45, fov: 34 },
  anvilMarch: { M: [-14.0, 30.4], beta: 106, D: 5.8, up: 1.15, fov: 38 },
  volleyLands: { M: [12.2, 30.7], beta: 222, D: 5.2, up: 1.0, fov: 42 },
  peek: { M: [12.2, 30.7], beta: 215, D: 2.6, up: 1.35, fov: 30 },
  archers2: { M: [-29.9, 26.3], beta: 128, D: 5.6, up: 1.5, fov: 38 },
  volley2: { M: [12.0, -21.3], beta: 218, D: 5.4, up: 1.05, fov: 46 },
  turner: { M: [8.7, 28.0], beta: 135, D: 5.2, up: 1.62, fov: 36 },
  saddleCut: { M: [8.7, 28.0], beta: 130, D: 6.6, up: 1.75, fov: 40 },
  end: { M: [10.5, 13], beta: 130, D: 5.2, up: 1.55, fov: 40 },
};

// The five of a band: marks (s, d) and the man of the cast who stands there (pieces.js names them).
export const FIVE = {
  order: [['QF1', -2.5, -.2], ['QF2', -1.3, .25], ['HALDOR', 0, 0], ['QF3', 1.35, -.25], ['QF4', 2.6, .15]],
  chief: [['RF1', -2.5, .2], ['RF2', -1.25, -.15], ['CHIEF', 0, -.3], ['RF3', 1.3, .1], ['RF4', 2.55, -.1]],
  anvil: [['QF5', -2.5, 0], ['QF6', -1.25, .2], ['QF7', 0, -.15], ['QF8', 1.25, .15], ['QF9', 2.5, -.1]],
  archers: [['CAP', -2.6, -.25], ['AR1', -1.3, 0], ['AR2', -.1, .15], ['AR3', 1.15, -.05], ['AR4', 2.35, .1]],
  volley: [['CAP', -2.6, -.25], ['AR1', -1.3, 0], ['AR2', -.1, .15], ['AR3', 1.15, -.05], ['AR4', 2.35, .1]],
  archers2: [['CAP', -2.6, -.2], ['AR1', -1.3, .1], ['AR2', -.05, -.1], ['AR3', 1.2, .05], ['AR4', 2.4, -.05]],
  volleyLands: [['RF9', -2.5, .1], ['RF8', -1.25, -.1], ['RF7', 0, 0], ['RF6', 1.25, .15], ['RF5', 2.5, -.1]],
  volley2: [['RF10', -2.5, .1], ['RF11', -1.25, -.1], ['RF12', 0, .05], ['RF13', 1.25, -.15], ['RF14', 2.5, .1]],
  turner: [['RF4', -2.5, 0], ['RF1', -1.25, .1], ['TURNER', 0, -.15], ['RF2', 1.2, .1], ['RF3', 2.4, -.05]],
  end: [['QF1', -2.4, .1], ['QF2', -1.2, -.1], ['HALDOR', 0, 0], ['QF3', 1.3, .15], ['QF4', 2.5, -.1]],
};

// ------------------------------------------------------------------ the stone: what the film shows close
export const CHAMPS = { t: 19.333, q: 'QC', r: 'RC' };
/** The duels' five pairs, each at the place its act is played (ANNOTATED_STORY.md S28-S38). */
export const DUELS = [
  { id: 'D1', qi: 'D1q', r: 'D1r', at: [-0.76, 46.9], yaw: 0, act: 'II' },
  { id: 'D2', qi: 'D2q', r: 'D2r', at: [10.06, 40.04], yaw: .5, act: 'III' },
  { id: 'D3', qi: 'D3q', r: 'D3r', at: [4.72, 42.46], yaw: .2, act: 'V' },
  { id: 'D4', qi: 'D4q', r: 'D4r', at: [-7.0, 46.77], yaw: -.3, act: 'II' },
  { id: 'D5', qi: 'D5q', r: 'D5r', at: [6.76, 38.39], yaw: -.4, act: 'IV' },
];

// ------------------------------------------------------------------ the riders' own paths (the horse kit's ridePath)
// Each full mount rides one of these; the copies stay with the engine. [t, x, z, extra?]
export const RIDE = {
  // the Qi champion out of the hammer: a canter that becomes a gallop, east along z 52
  QC: [[15.9, -28.7, 52], [16.6, -24.0, 52], [17.4, -15.0, 52], [18.4, -5.0, 52], [19.1, 2.0, 52], [19.45, 8.0, 52], [21, 26, 52.4], [24, 40, 53]],
  // the raider champion, west along z 53.8; he comes off at 19.333
  RC: [[15.9, 44, 54], [17.1, 37, 53.9], [18.1, 30, 53.8], [19.1, 18, 53.8], [19.333, 8.4, 53.8], [20.4, 0, 54], [21.5, -8, 54.6], [24, -20, 56]],
  // the hammer's five, close: lanes past the raider horse, galloping with the troop
  QR1: [[20.7, -3, 65], [21.6, 4, 66.6], [22.9, 12, 69], [24.4, 24, 73], [26.5, 38, 78]],
  QR2: [[20.7, -5, 66], [21.6, 2, 67.6], [22.9, 10, 70], [24.4, 22, 74], [26.5, 36, 79]],
  QR3: [[20.7, -7, 67], [21.6, 0, 68.6], [22.9, 8, 71], [24.4, 20, 75], [26.5, 34, 80]],
  QR4: [[20.7, -9, 68], [21.6, -2, 69.6], [22.9, 6, 72], [24.4, 18, 76], [26.5, 32, 81]],
  QR5: [[20.7, -11, 69], [21.6, -4, 70.6], [22.9, 4, 73], [24.4, 16, 77], [26.5, 30, 82]],
  // the horse-archers, on the raider horse's flank, 16.5 m/s
  HA1: [[22.6, -20, 72], [24.0, -14, 75], [25.2, -8.6, 78], [26.9, -1, 83], [28.0, 4, 86]],
  HA2: [[22.6, -21, 73.4], [24.0, -15, 76.4], [25.2, -9.6, 79.4], [26.9, -2, 84.4], [28.0, 3, 87.4]],
  HA3: [[22.6, -19, 73.8], [24.0, -13, 76.8], [25.2, -7.6, 79.8], [26.9, 0, 84.8], [28.0, 5, 87.8]],
  // the raider shot from his saddle, and his neighbour
  RV: [[25.2, 8, 74], [26.1, 10, 76.2], [26.9, 12, 78.4], [28, 14, 80]],
  RR3: [[25.2, 6.4, 73], [26.1, 8.4, 75.2], [26.9, 10.4, 77.4], [28, 12.4, 79]],
  // the wheel and the cut from the saddle (the hammer round the south end of their line)
  QRW: [[41.6, 25.6, 48.5], [42.2, 24.0, 44.0], [42.9, 20.0, 37.5], [43.1, 16.5, 36.5], [43.63, 7.0, 30.0], [44.3, 1.0, 27.0], [45.6, -4, 25]],
  QRX: [[41.6, 27.4, 47.6], [42.2, 25.8, 43.2], [42.9, 21.8, 36.7], [43.1, 18.3, 35.7], [43.63, 10.5, 30.5], [44.67, 9.6, 23.7], [45.6, 5.5, 19.5]],
  // the two riders pulled up among the broken raiders (S43)
  QR3P: [[43.63, 7.0, 30.0], [44.6, 8.4, 23.7], [45.6, 13, 18], [46.0, 14.5, 17.4], [46.9, 14.8, 17.2]],
  QR4P: [[43.63, 8.8, 31.4], [44.6, 10.2, 25.1], [45.6, 14.8, 19.4], [46.2, 17.0, 20.2], [46.9, 18.2, 21.4]],
  // RV's horse, riderless, running on
  RVH: [[26.27, 10, 76.2], [27.4, 14, 80], [29, 20, 85]],
  // the clash through C (9, 68): Qi heading 112, the raiders 292, one lane 1.9 m from the next
  QA: [[22.0, -3.0, 62.8], [22.6, 2.0, 65.0], [23.2, 9.0, 68.0], [24.6, 22.0, 73.6], [26.0, 34.0, 78.6]],
  RA: [[22.0, 21.0, 73.2], [22.6, 16.0, 71.0], [23.2, 9.0, 68.0], [24.6, -4.0, 62.4], [26.0, -16.0, 57.4]],
};

// ------------------------------------------------------------------ the battle's hidden copies (a full figure stands in for him)
const hideAll = (unit, from, to) => UNIT[unit].slots.map(s => ({ id: s.id, from, to }));
export const HIDDEN = [
  ...['qiInf3:7', 'qiInf3:8', 'qiInf3:9', 'qiInf3:10', 'qiInf3:11'].map(id => ({ id, from: T.stepOff, to: T.archersReady })),
  ...['qiInf3:7', 'qiInf3:8', 'qiInf3:9', 'qiInf3:10', 'qiInf3:11'].map(id => ({ id, from: T.anvilMarch, to: T.volleySky })),
  ...['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'].map(id => ({ id, from: T.archersReady, to: T.firstVolley })),
  ...['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'].map(id => ({ id, from: T.archersOrder, to: T.archersOrder + 1.6 })),
  ...['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'].map(id => ({ id, from: T.volleyLands, to: T.peek + .8 })),
  ...['rdInf1:0', 'rdInf1:1', 'rdInf1:2', 'rdInf1:3', 'rdInf1:4'].map(id => ({ id, from: T.volley2Lands, to: T.volley2Lands + 2.0 })),
  ...['rdInf3:60', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64'].map(id => ({ id, from: T.turner, to: T.saddleCut + 1.5 })),
  { id: 'rdInf3:61', from: T.turner, to: 99 },
  ...UNIT.qiSkirm.slots.map(s => ({ id: s.id, from: T.footMeet, to: 99 })),
  ...UNIT.rdSkirm.slots.map(s => ({ id: s.id, from: T.footMeet, to: 99 })),
  { id: 'qiCav2:0', from: T.saddleCut, to: T.saddleCut + 1.5 },
  { id: 'qiCav2:1', from: T.bowl, to: T.bowl + 1.0 },
  { id: 'qiCav1:0', from: T.cavClash, to: T.cavClash + 1.5 },
  { id: 'qiCav1:1', from: T.cavClash, to: T.cavClash + 1.5 },
  { id: 'qiCav1:2', from: T.cavClash, to: T.cavClash + 1.5 },
  { id: 'rdCav:2', from: T.cavClash, to: T.cavClash + 1.5 },
  { id: 'rdCav:10', from: T.cavClash, to: T.cavClash + 1.5 },
  { id: 'rdCav:8', from: T.chaseHit, to: T.chaseDown + 1.1 },
  { id: 'qiChamp:0', from: T.champOut, to: T.champFall + 1.2 },
  { id: 'rdChamp:0', from: T.champsClose, to: T.champFall + 1.2 },
];

// ------------------------------------------------------------------ passes the film shows close (the engine is told)
export const PASSES = [
  { a: 'qiChamp:0', b: 'rdChamp:0', t: CHAMPS.t, falls: 'b', kind: 'back' },
  { a: 'qiCav1:1', b: 'rdCav:2', t: 23.20, falls: 'b', kind: 'side' },
  { a: 'rdCav:10', b: 'qiCav1:2', t: 23.57, falls: 'a', kind: 'side' },
  { a: 'qiChase:0', b: 'rdCav:8', t: 26.267, falls: 'b', kind: 'side' },
];

// ------------------------------------------------------------------ the battle
export function makeBattle({ to = DURATION } = {}) {
  const battle = AB.createBattle({ units: UNITS, plans: PLANS, from: 0, to, scripted: [], hidden: HIDDEN, passes: PASSES.map(p => ({ ...p })),
    startle: { events: [], boards: m => m.shield !== false, downs: true, arrows: true, seed: 7, hurt: true } });
  return battle;
}

export const PT = {
  orderQ: 4.37, orderR: 6.40, stepOff: 8.2, volley1: 10.40, volley1Top: 12.8, volley1Land: [13.84, 14.92],
  champPass: CHAMPS.t, cavContact: 23.00, cutA: 23.20, cutB: 23.57, chaseRelease: 25.867, chaseHit: 26.267,
  volley2: 28.167, volley2Land: 31.55, footCharge: 30.8, footContact: [33.55, 33.76], wheel: 33.75,
  strikeA: 43.63, strikeB: 44.67, break: 45.6, rout: 46.9, end: 54.0,
};

// A report for `node`: each event of section 5.2 against its shot's window. Used by the study at build time.
export function study(battle = makeBattle()) {
  const out = [];
  const inWin = (t, [a, b]) => t >= a - 1e-6 && t <= b + 1e-6;
  const check = (name, t, win, detail) => out.push({ name, t: +t.toFixed(3), shot: Object.entries(WINDOW).find(([, w]) => inWin(t, w))?.[0] ?? '-', ok: inWin(t, win), win, detail });
  const loses = battle.arrows.filter(a => a.into === 'body').sort((a, b) => a.hitAt - b.hitAt);
  const first = loses.filter(a => a.hitAt < 16);
  if (first.length) check('first volley lands', first[0].hitAt, WINDOW.volleyLands, `${first.length} struck`);
  const second = loses.filter(a => a.hitAt > 29);
  if (second.length) check('second volley lands', second.at(-1).hitAt, [29.6, 31.6], `${second.length} struck`);
  const top = Math.max(...battle.arrows.filter(a => a.t0 < 12).map(a => {
    let h = 0; for (let t = a.t0; t < a.hitAt; t += .05) h = Math.max(h, AB.arrowAt(a, t).p[1]); return h;
  }), 0);
  check('first volley top', 12.8, [12.79, 12.81], `${top.toFixed(1)} m`);
  const cc = AB.firstContact(battle, 'qiCav1', 'rdCav');
  if (cc) check('cavalry contact', cc.t, [21.6, 23.1], `${cc.at.map(v => v.toFixed(1)).join(', ')}`);
  const fc = AB.firstContact(battle, 'qiInf1', 'rdInf1');
  if (fc) check('north foot contact', fc.t, [33.1, 33.95], `${fc.at.map(v => v.toFixed(1)).join(', ')}`);
  const gap = AB.gapBetween(battle, 'qiInf2', 'rdInf2', 31.6, { bulk: .1 });
  check('gap at the charge', 31.6, [31.59, 31.61], `${gap?.gap.toFixed(1)} m`);
  const downs = battle.downs.filter(d => d.rider).map(d => d.t);
  check('first rider down in the clash', Math.min(...downs.filter(t => t > 22.9)) || 0, [22.9, 24.5], `${downs.length} riders down`);
  const cut = battle.blows.filter(b => b.mounted).sort((a, b) => a.t - b.t)[0];
  if (cut) check('first mounted blow on the rear', cut.t, [43.1, 44.7], `${battle.men[cut.by].id} into ${battle.men[cut.to].id}`);
  return out;
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('plan.js')) {
  const t0 = Date.now();
  const b = makeBattle();
  const rows = study(b);
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name.padEnd(30)} ${String(r.t).padStart(7)}s  ${r.shot.padEnd(14)} ${r.detail}`);
  console.log(`battle: ${b.N} men, ${b.pairs.length} fights, ${b.blows.length} blows, ${b.downs.length} down, ${b.arrows.length} arrows, played in ${Date.now() - t0} ms`);
}
