import { sequence } from '../../../../cineShots.js';

// Clip 21 (VIII.8-VIII.10, "The summons, and the end"), the speed process (2026-12-09); VIII.9 re-planned by B-61 (2026-12-09): no invented map. The shots, the times of what happens, the lines, the cards.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-g4/audio/manifest.json): ignis-strongest 7.00, n-age 9.87 (speech 0 to 3.75 "And so began the Age of Broken Blocks", a pause to 4.87 at the dash, then "when every realm fought to become the First Hegemon" to about 8.7)
export const TAKE = { strongest: 7.0, age: 9.87 };
export const AGE = { dash: 4.75, cuts: [0, .9, 1.75, 2.55, 3.45], end: 4.4 };  // (seconds after the line starts: the first realm's cut on "when", then one cut on each of "every realm", "fought", "to become", "the First Hegemon")
const parts = [
  // VIII.8 Ignis in his blackstone fortress by a lava channel: reads (2 s), scoffs and drops it (the lava takes it), his face, the look east down his own road
  ['read', 2.0, 'fort'], ['drop', 1.4, 'fort'], ['lava', 1.5, 'fort'], ['face', 2.7, 'fort'], ['road', 2.4, 'fort'],
  // VIII.9 "And so began the Age of Broken Blocks": the ruins of the Hallowed Citadel (1.5 s before the line, then its first words), one moving lens;
  // "when every realm fought to become the First Hegemon": one quick shot of each realm (Qin, Chu, Qi, Yan, Jin), cut on the words; then the last full chord
  ['ruins', 1.5 + AGE.dash, 'ruins'], ['qin', AGE.cuts[1] - AGE.cuts[0], 'qin'], ['chu', AGE.cuts[2] - AGE.cuts[1], 'chu'], ['qi', AGE.cuts[3] - AGE.cuts[2], 'qi'],
  ['yan', AGE.cuts[4] - AGE.cuts[3], 'yan'], ['jin', AGE.end - AGE.cuts[4], 'jin'], ['chord', 2.4, 'ruins'],
  // VIII.10 the end: the moral, then "Next time" (the cards are exempt from the 3-second rule), over the ruins
  ['card1', 4.0, 'ruins'], ['card2', 3.5, 'ruins'],
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  SCOFF: S.drop + .1,                // the scoff: the head back, the breath out
  DROP: S.drop + .5,                 // his hand opens: the summons falls
  LINE1: S.drop + .8,                // ignis-strongest (7.00 s): "A wooden crown has no teeth. From now on, the strongest makes the rules."
  FLARE: S.drop + 1.0,              // it meets the lava: a hiss and a flare
  EAST: S.face + 1.3,                // the look east, down his own road
  LINE2: S.ruins + 1.5,              // n-age (9.87 s): after 1.5 s of the ruins
  ORDER: S.qin + .3,                 // the Qin captain's arm up: the files halt on it (B-65: the realms train their armies, clip21/drills.js)
  CHORD: S.chord + .8,               // the last full chord, after the line (it ends .7 s into the chord's shot)
  CARD1: S.card1 + .25, CARD1_LEN: 3.5,
  CARD2: S.card2 + .25, CARD2_LEN: 3.0,
};
export const LINES = [
  { id: 'ignis-strongest', face: 'ignis', start: E.LINE1, en: 'A wooden crown has no teeth. From now on, the strongest makes the rules.', zh: '木头王冠咬不动人。从今以后，谁最强，谁说了算。' },
  { id: 'n-age', start: E.LINE2, en: 'And so began the Age of Broken Blocks—when every realm fought to become the First Hegemon.', zh: '破碎方块的春秋时代就此开启——诸侯争霸，谁才是第一霸主？' },
];
export const CARDS = [
  { at: E.CARD1, len: E.CARD1_LEN, en: 'Never play with the beacon. Trust, once broken, a thousand emeralds cannot buy back.', zh: '烽火不可戏。信任一旦破碎，千颗绿宝石也买不回来。' },
  { at: E.CARD2, len: E.CARD2_LEN, en: 'Next time: Honor the Emperor', zh: '下集：尊王攘夷', italic: 'Honor the Emperor' },
];
