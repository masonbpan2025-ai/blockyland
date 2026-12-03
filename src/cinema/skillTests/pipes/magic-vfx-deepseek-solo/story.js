// The Battle of Reedford · the magic-vfx film, built for the deepseek-solo pipeline from
// film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md (section 3's shot list and section 2's clocks).
// This file is the cut list, the clocks, the labels and Galen's two orders. No camera and no body:
// those are the film's (film.js), which must read nothing of the other pipelines' implementations.
import { syllableEnvelope } from '../../../cineFaceAct.js';

export const FPS = 30;
const F = 1 / FPS;

// Section 3's 49 shots: frames counted from the plan (its F0-F2006).
const LIST = [
  ['open', 81, 'I · The two hosts drawn up'], ['shamans', 36, 'I · Chu\'s shamans draw and loose'],
  ['arc', 45, 'I · The glowing volley high over the field'], ['glowhit', 45, 'I · Onto the shield line'],
  ['staff', 44, 'I · The witch\'s staff'], ['strike', 72, 'I · Lightning among the archers'],
  ['throw', 24, 'I · She throws a fireball'], ['follow', 30, 'I · With the fire'],
  ['face', 62, 'I · That moment stretches out'], ['landing', 68, 'I · The ground torn, men thrown'],
  ['behind', 60, 'II · Behind the boards; a comrade is hit'], ['galen', 42, 'II · "Archers!" ... "Loose!"'],
  ['loose', 33, 'II · The rank looses'], ['draw', 37, 'II · One archer draws, holds, looses'],
  ['slow', 61, 'II · His release again, slowly, in his rank'], ['up', 36, 'II · His arrow flies high with his rank\'s'],
  ['hit2', 30, 'II · Into a man of Chu'], ['sky', 24, 'II · The volley comes down'],
  ['land', 45, 'II · Men under their boards'], ['volleys', 54, 'II · Volley after volley'],
  ['thin', 81, 'II · From above, the ranks loose again'],
  ['march', 97, 'III · The foot runs through the lanes'], ['files', 75, 'III · They halt in the lanes'],
  ['horse', 39, 'IV · The wedge pushes off'], ['above', 30, 'IV · From above, into the gallop'],
  ['atlens', 36, 'IV · At the gallop'], ['into', 36, 'IV · The shock'],
  ['saddle', 27, 'IV · A cut from the saddle'], ['bowled', 27, 'IV · Another rides a man over'],
  ['through', 36, 'IV · Through; the riders pull up beyond'],
  ['pour', 81, 'V · The foot pours into the breach'], ['runin', 28, 'V · At the knee, with the runners'],
  ['grass', 63, 'V · On the grass: man meets man'], ['runners', 45, 'V · On, to one fight'],
  ['duel', 17, 'V · Cut and parry'], ['duel1', 15, 'V · Cut and parry'],
  ['duel5', 12, 'V · Apart'], ['duel6', 19, 'V · A bind'],
  ['duel7', 15, 'V · Thrown off'], ['duel2', 19, 'V · A duck under a cut at the head'],
  ['duel3', 8, 'V · The cut that decides'], ['duel4', 30, 'V · Down where he stands'],
  ['board', 24, 'V · Blows on his board'], ['board2', 16, 'V · A cut leant out of'],
  ['board3', 16, 'V · A sweep at the legs'], ['board4', 14, 'V · A bash'],
  ['board5', 24, 'V · A kick that throws the man down'],
  ['split', 81, 'V · From above: Chu split in two'], ['last', 66, 'V · Balin looks across the field'],
];

let at = 0;
export const SHOTS = LIST.map(([id, frames, name], i) => { const s = { i, id, frames, at, end: at + frames / FPS, name }; at += frames / FPS; return s; });
export const DURATION = Math.round(at * 1000) / 1000;      // 66.867 s, 2006 frames
export const SHOT_AT = t => { let s = SHOTS[0]; for (const x of SHOTS) { if (t >= x.at) s = x; else break; } return s; };

// The moments the film's bodies, arrows and blasts are tied to (the plan's tables, film time).
export const T = Object.fromEntries(SHOTS.map(s => [s.id, s.at]));
export const TM = {
  ...T,
  armUp: T.galen + 14 * F,          // Galen's sword arm straight up ("Archers!")
  order: T.galen + 33 * F,          // the arm down ("Loose!")
  bolt: T.strike + 30 * F,          // the bolt's first stroke
  fireThrow: T.throw + 20 * F,      // the ember leaves her hand
  fire: T.follow + 26 * F,          // the fire goes off
  behindHit: T.behind + 26 * F,     // the comrade is hit
  archRelease: T.draw + 32 * F,     // the archer of `draw` looses
  archHit: T.hit2 + 3 * F,          // his arrow arrives
  wedgeGo: T.horse + 10 * F,        // the wedge pushes off
  grassBoard: T.grass + 14 * F,     // Bog 8's axe on Ally 0's board
  grassCut: T.grass + 36 * F,       // Ally 0's cut decides
  grassKick: T.grass + 46 * F,      // Jin 0's kick
  duelCut: T.duel3 + 7 * F,         // the cut that decides the duel
  splitRun: T.split - .4,           // Chu's rout
};

export const LABELS = [
  { from: T.open + .1, to: T.staff - .05, text: 'I · Chu strikes first: glowing arrows onto the shield line · ARCHERY S4' },
  { from: T.staff + .05, to: T.behind - .05, text: 'I · Lightning, then fire: five in focus, the camera shows it · CAMERA_SHOTS S19-S23' },
  { from: T.behind + .05, to: T.march - .05, text: 'II · The alliance answers: the order, the archer\'s shot, the volleys · ARCHERY S2-S4' },
  { from: T.march + .05, to: T.horse - .05, text: 'III · The foot runs on through the archers\' files, and waits · BODY_ACTING S4, S1' },
  { from: T.horse + .05, to: T.pour - .05, text: 'IV · The wedge through the thinned centre · HORSE_RIDING S5, S9, S12' },
  { from: T.pour + .05, to: DURATION - .05, text: 'V · Into the breach: one wide, then one fight at a time · SWORD_FIGHT S3-S10' },
];

const LINES = [
  { id: 'L1', face: 'galen', start: TM.armUp - 6 * F, est: .55, emotion: 'shout', after: 'resolve', en: 'Archers!', zh: '弓手！' },
  { id: 'L2', face: 'galen', start: TM.order - 4 * F, est: .45, emotion: 'shout', after: 'resolve', en: 'Loose!', zh: '放！' },
];

export const STORY = {
  id: 'skilltest-magic-vfx-pipe-deepseek-solo',
  title: '召陵',
  englishTitle: 'THE BATTLE OF REEDFORD',
  tagline: 'Chu strikes first with magic · the alliance answers with arrows, horse and courage',
  brand: 'BLOCKYLAND PICTURES  ·  MAGIC VFX  ·  DEEPSEEK-SOLO',
  duration: DURATION,
  fps: FPS,
  posterTime: T.face + 1.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  lines: LINES,
  draftManifest: Object.fromEntries(LINES.map(l => [l.id, { duration: l.est, envelope: syllableEnvelope(l.est, l.start) }])),
  labels: LABELS,
  moral: { zh: '', en: '' },
};

export { F };
