// The Battle of Reedford, built by Opus from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md alone (the exercise of
// 2026-12-01: the plan's own code is not read). This file is the cut list (the plan's section 5.1), the two clocks
// (section 2.4), the labels and Galen's two lines. Pure numbers: no figure, no scene.
//   film time t     the cut list, the lens's own move, faces, sound
//   battle time b   battle(t): every body, arrow, effect and the battle engine; slow motion is a ramp of it, never
//                   caught up (cineShots.timeRamp)
import { sequence, timeRamp } from '../cineShots.js';
import { archerShotTimes } from '../cineArcherShot.js';
import { syllableEnvelope } from '../cineFaceAct.js';

export const FPS = 30;
export const F = 1 / FPS;
/** The archer's shot of act II (cineArcherShot.archerShotTimes): 30.4 m at 52 m/s; its arrival held on screen 30 frames. */
export const SHOT2 = { distance: 30.4, speed: 52, stay: 30 };
const A2 = archerShotTimes({ at: 0, ...SHOT2 }).shots;
/** The attack act's frames (skillTests/cameraShotsAttack.js: its six shots are this film's staff..landing). */
export const ATTACK_FRAMES = { staff: 44, strike: 72, throw: 24, follow: 30, slow: 62, land: 68 };

const NAMES = {
  open: 'I · The two hosts drawn up at dusk', shamans: 'I · Chu\'s shamans draw and loose', arc: 'I · The glowing volley, high over the field',
  glowhit: 'I · Onto the shield line', staff: 'I · The witch\'s staff', strike: 'I · Lightning among the archers', throw: 'I · She throws the fire',
  follow: 'I · With the fire; one soldier sees it come', face: 'I · That moment stretches out', landing: 'I · The ground torn, men thrown',
  behind: 'II · Behind the boards; a comrade is hit', galen: 'II · "Archers!" ... "Loose!"', loose: 'II · The rank looses',
  draw: 'II · One archer draws, holds, looses', slow: 'II · His release again, slowly, in his rank', up: 'II · His arrow flies high with his rank\'s',
  hit2: 'II · Into a man of Chu', sky: 'II · The volley comes down', land: 'II · Men under their boards, others go down',
  volleys: 'II · Volley after volley', thin: 'II · From above: the ranks loose again',
  march: 'III · The foot runs on through the lanes', files: 'III · It halts and waits for the riders',
  horse: 'IV · The wedge pushes off', above: 'IV · From above: into the gallop', atlens: 'IV · At the gallop', into: 'IV · The shock',
  saddle: 'IV · A cut from the saddle', bowled: 'IV · Another rides a man over', through: 'IV · Through; the riders pull up beyond',
  pour: 'V · The foot pours into the breach', runin: 'V · At the knee, with the runners', grass: 'V · Man meets man on the grass',
  runners: 'V · On, to one fight', duel: 'V · Cut and parry', duel1: 'V · Cut and parry, again', duel5: 'V · Apart', duel6: 'V · A bind',
  duel7: 'V · Thrown off', duel2: 'V · A duck under a cut at the head', duel3: 'V · The cut that decides', duel4: 'V · Down where he stands',
  board: 'V · Blows on his board', board2: 'V · A cut leant out of', board3: 'V · A sweep at the legs', board4: 'V · A bash', board5: 'V · A kick',
  split: 'V · From above: Chu split in two', last: 'V · Balin looks across the field',
};
// [id, frames, scene (its director), act]
const SHOTS = [
  ['open', 81, 'strike', 'I'], ['shamans', 36, 'strike', 'I'], ['arc', 45, 'strike', 'I'], ['glowhit', 45, 'strike', 'I'],
  ['staff', 44, 'attack', 'I'], ['strike', 72, 'attack', 'I'], ['throw', 24, 'attack', 'I'], ['follow', 30, 'attack', 'I'],
  ['face', 62, 'attack', 'I'], ['landing', 68, 'attack', 'I'],
  ['behind', 60, 'archers', 'II'], ['galen', 42, 'archers', 'II'], ['loose', 33, 'archers', 'II'],
  ['draw', A2[0].frames, 'archers', 'II'], ['slow', 61, 'archers', 'II'], ['up', A2[1].frames - 61, 'archers', 'II'], ['hit2', A2[2].frames, 'archers', 'II'],
  ['sky', 24, 'archers', 'II'], ['land', 45, 'archers', 'II'], ['volleys', 54, 'archers', 'II'], ['thin', 81, 'archers', 'II'],
  ['march', 97, 'foot', 'III'], ['files', 75, 'foot', 'III'],
  ['horse', 39, 'wedge', 'IV'], ['above', 30, 'wedge', 'IV'], ['atlens', 36, 'wedge', 'IV'], ['into', 36, 'wedge', 'IV'],
  ['saddle', 27, 'wedge', 'IV'], ['bowled', 27, 'wedge', 'IV'], ['through', 36, 'wedge', 'IV'],
  ['pour', 81, 'breach', 'V'], ['runin', 28, 'breach', 'V'], ['grass', 63, 'breach', 'V'], ['runners', 45, 'breach', 'V'],
  ['duel', 17, 'breach', 'V'], ['duel1', 15, 'breach', 'V'], ['duel5', 12, 'breach', 'V'], ['duel6', 19, 'breach', 'V'],
  ['duel7', 15, 'breach', 'V'], ['duel2', 19, 'breach', 'V'], ['duel3', 8, 'breach', 'V'], ['duel4', 30, 'breach', 'V'],
  ['board', 24, 'breach', 'V'], ['board2', 16, 'breach', 'V'], ['board3', 16, 'breach', 'V'], ['board4', 14, 'breach', 'V'],
  ['board5', 24, 'breach', 'V'], ['split', 81, 'breach', 'V'], ['last', 66, 'breach', 'V'],
];
if (A2[0].frames !== 37 || A2[1].frames !== 97 || A2[2].frames !== 30) throw new Error(`reedfordOpusStory: the archer's shot is ${A2.map(s => s.frames).join('/')} frames, the plan says 37/97/30`);
export const CUT = sequence(0, SHOTS.map(([id, frames, scene, act]) => ({ id, frames, scene, act, name: NAMES[id] })), { fps: FPS });
/** Each shot's start by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
export const END = Object.fromEntries(CUT.map((s, i) => [s.id, CUT[i + 1]?.at ?? CUT.end]));
export const BIG = new Set(['open', 'thin', 'above', 'pour', 'split']);
if (CUT.length !== 49 || Math.round(CUT.end * FPS) !== 2006) throw new Error(`reedfordOpusStory: ${CUT.length} shots, ${Math.round(CUT.end * FPS)} frames (the plan: 49, 2006)`);

// ------------------------------------------------------------------ the clocks
/** The archer's shot on film time (draw 37 frames, the slow release 97 = slow 61 + up 36, the arrival 30). */
export const TM2 = archerShotTimes({ at: T.draw, ...SHOT2 });
/** The attack act's own moments, as cameraShotsAttack.js places them (film time): the bolt's first stroke, the fire goes off. */
const FS = T.strike + 30 * F, TF = T.throw + 50 * F;
/** The two cuts that decide (the sword-fight test's finisher: the frame after the blow, 15 frames at a fifth, 3 frames out). */
export const FINISH = { grass: T.grass + 36 * F, duel: T.duel3 + 7 * F };
const finisher = at => [{ t: at + F, rate: .2, cut: true }, { t: at + 16 * F, rate: .2 }, { t: at + 19 * F, rate: 1 }];
export const CLOCK_KEYS = [
  // act I: the attack act's ramp, key for key (cameraShotsAttack.js: the bolt at a quarter, the fire's white at three quarters, one face at 1/16-1/10)
  { t: T.strike + 24 * F, rate: 1 }, { t: T.strike + 28 * F, rate: .25 }, { t: FS + 8 * F, rate: .25 }, { t: FS + 11 * F, rate: 1 },
  { t: TF, rate: .75, cut: true }, { t: T.face, rate: 1 / 16, cut: true }, { t: T.face + 56 * F, rate: 1 / 10 }, { t: T.landing, rate: 1 },
  // act II: the archer's release again (the cut takes the clock back to it), 1/18 to 1/12, up to full speed at the arrival
  ...TM2.keys,
  // act V: the two cuts that decide
  ...finisher(FINISH.grass), ...finisher(FINISH.duel),
];
export const battle = timeRamp(CLOCK_KEYS);
/** The last film time at which the battle's clock reads b. */
export const filmAt = b => battle.film(b);
/** Battle time at each shot's start. */
// (a shot's first frame is read a hair inside it: a cut that is also a key of the clock, the archer's `slow`, would read the clock before its jump back)
export const B = Object.fromEntries(CUT.map(s => [s.id, battle(s.at + 1e-6)]));
export const LAG = T.end - battle(T.end);

// ------------------------------------------------------------------ words
const act = id => CUT.find(s => s.act === id).at, actEnd = id => { const i = CUT.findLastIndex(s => s.act === id); return CUT[i + 1]?.at ?? CUT.end; };
export const LINES = [
  // (the plan's L1 is .55 s: it ran into L2 by 0.04 s of the director's 0.12 s gap between two lines, and the director throws on it; .5 here)
  { id: 'L1', face: 'galen', start: T.galen + 12 * F, est: .5, emotion: 'shout', after: 'resolve', en: 'Archers!', zh: '弓手！' },
  { id: 'L2', face: 'galen', start: T.galen + 31 * F, est: .45, emotion: 'shout', after: 'resolve', en: 'Loose!', zh: '放！' },
];
export const REEDFORD_OPUS_STORY = {
  id: 'skilltest-reedford-battle-opus',
  title: '召陵',
  englishTitle: 'REEDFORD',
  tagline: 'Fire · Arrows · Shock',
  brand: 'BLOCKYLAND PICTURES  ·  MAGIC VFX SKILL TEST (OPUS BUILD)',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.face + 1.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  fadeIn: 12 * F,
  lines: LINES,
  draftManifest: Object.fromEntries(LINES.map(l => [l.id, { duration: l.est, envelope: syllableEnvelope(l.est, l.start) }])),
  labels: [
    { from: act('I') + .05, to: T.staff - .05, text: 'I · Chu strikes first: glowing arrows onto the shield line · ARCHERY S4' },
    { from: T.staff + .05, to: actEnd('I') - .05, text: 'I · Lightning, then fire: five in focus, the camera shows it · CAMERA_SHOTS S19-S23' },
    { from: act('II') + .05, to: actEnd('II') - .05, text: 'II · The alliance answers: the order, the archer\'s shot, the volleys · ARCHERY S2-S4' },
    { from: act('III') + .05, to: actEnd('III') - .05, text: 'III · The foot runs on through the archers\' files, and waits · BODY_ACTING S4, S1' },
    { from: act('IV') + .05, to: actEnd('IV') - .05, text: 'IV · The wedge through the thinned centre · HORSE_RIDING S5, S9, S12' },
    { from: act('V') + .05, to: actEnd('V') - .05, text: 'V · Into the breach: one wide, then one fight at a time · SWORD_FIGHT S3-S10' },
  ],
  moral: { zh: '', en: '' },
};
