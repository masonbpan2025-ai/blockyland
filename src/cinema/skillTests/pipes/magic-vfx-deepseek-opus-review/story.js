// The battle of Reedford (召陵): the magic-vfx film for the deepseek-opus-review pipeline, built from
// film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md. This file is only the cut: 49 shots, 2006 frames at 30 a second,
// five acts, two clocks (film time and battle time), the labels and Galen's two orders. The staging, the lenses and
// the faces live in film.js; the tactical plan in plan.js.
//
// Independence: nothing here is copied from the existing magic-vfx / reedford-battle films. The shot list, the frames
// and the times are the plan's own tables (ANNOTATED_STORY.md sections 2.1, 2.4, 3, 5.1).
import { timeRamp } from '../../../cineShots.js';

export const FPS = 30;
export const F = 1 / FPS;

/** One frame count per shot, in order. Every number is section 3's table. */
const SHOTS = [
  ['open', 81, 'I', 'the two hosts drawn up'],
  ['shamans', 36, 'I', 'Chu\'s shamans draw and loose'],
  ['arc', 45, 'I', 'the glowing volley, high over the field'],
  ['glowhit', 45, 'I', 'onto the shield line'],
  ['staff', 44, 'I', 'the witch\'s staff'],
  ['strike', 72, 'I', 'lightning among the archers'],
  ['throw', 24, 'I', 'she throws a fireball'],
  ['follow', 30, 'I', 'with the fire; one soldier sees it come'],
  ['face', 62, 'I', 'that moment stretches out'],
  ['landing', 68, 'I', 'the ground torn, men thrown'],
  ['behind', 60, 'II', 'behind the boards; a comrade is hit'],
  ['galen', 42, 'II', '"Archers!" ... "Loose!"'],
  ['loose', 33, 'II', 'the rank looses'],
  ['draw', 37, 'II', 'one archer draws, holds and looses'],
  ['slow', 61, 'II', 'his release again, slowly, in his rank'],
  ['up', 36, 'II', 'his arrow flies high with his rank\'s'],
  ['hit2', 30, 'II', 'into a man of Chu; his comrades flinch and stare'],
  ['sky', 24, 'II', 'the volley comes down'],
  ['land', 45, 'II', 'men under their boards, others go down'],
  ['volleys', 54, 'II', 'volley after volley'],
  ['thin', 81, 'II', 'from above: the ranks loose again'],
  ['march', 97, 'III', 'the foot runs on through the lanes'],
  ['files', 75, 'III', 'they halt in the lanes and wait for the riders'],
  ['horse', 39, 'IV', 'the wedge pushes off'],
  ['above', 30, 'IV', 'from above: into the gallop'],
  ['atlens', 36, 'IV', 'at the gallop'],
  ['into', 36, 'IV', 'the shock'],
  ['saddle', 27, 'IV', 'a cut from the saddle'],
  ['bowled', 27, 'IV', 'another rides a man over'],
  ['through', 36, 'IV', 'through; the riders pull up beyond'],
  ['pour', 81, 'V', 'the foot pours into the breach'],
  ['runin', 28, 'V', 'at the knee, with the runners'],
  ['grass', 63, 'V', 'on the grass: man meets man'],
  ['runners', 45, 'V', 'on, to one fight'],
  ['duel', 17, 'V', 'a cut and parry'],
  ['duel1', 15, 'V', 'a level cut and a backhand'],
  ['duel5', 12, 'V', 'apart'],
  ['duel6', 19, 'V', 'a bind'],
  ['duel7', 15, 'V', 'thrown off'],
  ['duel2', 19, 'V', 'a duck under a cut at the head'],
  ['duel3', 8, 'V', 'the cut that decides'],
  ['duel4', 30, 'V', 'down where he stands'],
  ['board', 24, 'V', 'blows on his board'],
  ['board2', 16, 'V', 'a cut leant out of'],
  ['board3', 16, 'V', 'a sweep at the legs'],
  ['board4', 14, 'V', 'a bash'],
  ['board5', 24, 'V', 'a kick that throws the man down'],
  ['split', 81, 'V', 'from above: Chu split in two'],
  ['last', 66, 'V', 'Balin looks across the field'],
];

let n = 0;
export const CUT = SHOTS.map(([id, frames, act, name]) => {
  const at = n / FPS; n += frames;
  return { id, frames, act, name, at, end: n / FPS };
});
export const DURATION = n / FPS;              // 2006 / 30 = 66.867 s
export const T = Object.fromEntries(CUT.map(s => [s.id, s.at]));
T.end = DURATION;
export const SHOT_OF = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-9))];
export const IDS = CUT.map(s => s.id);

// ------------------------------------------------------------------ two clocks: the battle runs under the film
// Slow motion is the battle clock on a ramp, never caught up (CAMERA_SHOTS.md section 17). The film ends 6.0 s after
// the battle: the plan's LAG 6.005, within a tenth of a second, measured on the cuts it names.
export const clock = timeRamp([
  { t: 0, rate: 1 },
  { t: 9.167, rate: 1 }, { t: 9.367, rate: .25 }, { t: 9.633, rate: .25 }, { t: 9.733, rate: 1 },
  { t: 12.433, rate: 1 }, { t: 12.5, rate: .75 }, { t: 12.567, rate: 1 / 16, cut: true },
  { t: 14.433, rate: 1 / 10 }, { t: 14.633, rate: 1 },
  { t: 22.633, rate: 1 / 18, cut: true }, { t: 24.4, rate: 1 / 12 }, { t: 25.0, rate: 1 / 8 }, { t: 25.955, rate: 1 },
  { t: 51.967, rate: .25, cut: true }, { t: 52.4, rate: .25 }, { t: 52.433, rate: 1 },
  { t: 57.833, rate: .2, cut: true }, { t: 58.4, rate: .2 }, { t: 58.433, rate: 1 },
]);
export const B = t => clock(t);
export const filmAt = b => clock.film(b);
export const LAG = DURATION - clock(DURATION);

// ------------------------------------------------------------------ labels and the two lines (C4)
export const LABELS = [
  { from: 0, to: T.staff - .1, text: 'I · Chu strikes first: glowing arrows onto the shield line · ARCHERY S4' },
  { from: T.staff, to: T.behind - .1, text: 'I · Lightning, then fire: five in focus, the camera shows it · CAMERA_SHOTS S19-S23' },
  { from: T.behind, to: T.march - .1, text: 'II · The alliance answers: the order, the archer\'s shot, the volleys · ARCHERY S2-S4' },
  { from: T.march, to: T.horse - .1, text: 'III · The foot runs on through the archers\' files, and waits · BODY_ACTING S4, S1' },
  { from: T.horse, to: T.pour - .1, text: 'IV · The wedge through the thinned centre · HORSE_RIDING S5, S9, S12' },
  { from: T.pour, to: DURATION, text: 'V · Into the breach: one wide, then one fight at a time · SWORD_FIGHT S3-S10' },
];

export const LINES = [
  { id: 'L1', face: 'galen', start: T.galen + 12 * F, est: .48, emotion: 'shout', after: 'resolve', en: 'Archers!', zh: '弓手！' },
  { id: 'L2', face: 'galen', start: T.galen + 31 * F, est: .4, emotion: 'shout', after: 'resolve', en: 'Loose!', zh: '放！' },
];

// a made-up envelope for a line with no recorded voice (facialActingStory.js draftManifest with syllableEnvelope)
function envelope(n, seed = 1) {
  let h = seed >>> 0; const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const k = h / 4294967296; out[i] = .35 + .65 * Math.abs(Math.sin(i * .37 + seed)) * k; }
  return out;
}
export const draftManifest = Object.fromEntries(LINES.map((l, i) => [l.id, { duration: l.est, envelope: envelope(48, 3 + i) }]));
for (const l of LINES) { const c = draftManifest[l.id]; l.duration = c.duration; l.envelope = c.envelope; }

export const STORY = {
  id: 'skilltest-magic-vfx-pipe-deepseek-opus-review',
  title: '召陵',
  englishTitle: 'THE BATTLE OF REEDFORD',
  tagline: 'Glowing arrows · lightning · the wedge · two fights',
  brand: 'BLOCKYLAND PICTURES · MAGIC VFX',
  duration: DURATION,
  fps: FPS,
  posterTime: T.face + 1.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  lines: LINES,
  labels: LABELS,
  draftManifest,
  moral: { zh: '', en: '' },
};

export const ACTS = ['I', 'II', 'III', 'IV', 'V'];
export { SHOTS };
