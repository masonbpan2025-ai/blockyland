import { sequence } from '../../../../cineShots.js';

// Clip 11 (II.2c, the road, the rude awakening, 644-639 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs, gap 3): ep4-wake 5.73 s: "You got me drunk and dumped me by the road?!" 0.12-3.00; a breath; "I was happy in Qi!" 3.76-5.64
// ep4-wake2 9.43 s: "You weren't born to nap in someone else's garden!" 0.06-3.96; a pause; "Your people in Jin are suffering" 4.78-7.00, the dash, "and the realms have no leader!" 7.68-9.42
export const TAKE = { wake: 5.73, p2: 3.71, wake2: 9.43, q2: 4.73 };
const parts = [
  ['wake', 2.3],       // HERO (FACE S1): close on his face on the hay, from above: groggy, his eyes find the road
  ['road', .9],        // POV from where he lies: the empty dirt road running off to nowhere (the lead's look, 2026-12-19)
  ['horror', 1.0],     // back to his face: the horror
  ['rise', 4.0],       // wide: he is up, swaying; he stumbles along the hay (the first half of the line)
  ['rant', 2.9],       // medium on him: "I was happy in Qi!"
  ['snatch', 1.7],     // he stoops and snatches up his sword (ARM G6's pickUp), turns, and goes off the hay at a run
  ['swing', 2.15],      // BODY S12's cut at Hugh's head, BODY S14's lean away; the blade misses by a hand's breadth
  ['duck', 2.45],       // Hugh ducks round the horse, the horse blows
  ['peek', 4.3],       // over Caspian's shoulder: Hugh peeking from behind the horse, deadpan (FACE S3a): the first half of the line
  ['reply', 1.6],      // Caspian, sword low, takes it
  ['peek2', 3.8],      // Hugh again: "Your people in Jin..." (FACE S3c)
  ['end', 3.7],        // the road: the three of them; the horse grazes on
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'road', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const LS1 = 5.0, LS2 = 17.5;                        // the two lines start
export const E = {
  GROAN: .2,                                               // the groan on waking
  EYES: 1.0, ROAD: 2.0, HORROR: 3.25,                       // FACE S1: the lids open, the eyes find the road, the horror
  UP: 4.2,                                                 // he is on his feet from the cut to 'rise'
  PICK: 10.95,                                             // he stoops for the sword (G6: the hand closes at +20 f, carried at +32 f)
  RUN0: 12.1,                                              // he leaves the hay's edge
  TA: 13.25,                                               // he is at his mark, the pair's clock begins
  LS1, LS2,
  SNORT: 15.5,                                             // the horse blows as Hugh ducks behind it
};
export const LINES = [
  { id: 'ep4-wake', who: 'caspian', face: 'caspian', start: LS1, en: 'You got me drunk and dumped me by the road?! I was happy in Qi!', zh: '你们灌醉我、把我扔在半路上？！寡人在齐国过得好好的！',
    parts: [{ at: 0, en: 'You got me drunk and dumped me by the road?!', zh: '你们灌醉我、把我扔在半路上？！' }, { at: TAKE.p2, en: 'I was happy in Qi!', zh: '寡人在齐国过得好好的！' }] },
  { id: 'ep4-wake2', who: 'hugh', face: 'hugh', start: LS2, en: 'You weren\u2019t born to nap in someone else\u2019s garden! Your people in Jin are suffering\u2014and the realms have no leader!', zh: '你生来不是给别国看花园的！晋国百姓还在受苦——天下诸侯正群龙无首！',
    parts: [{ at: 0, en: 'You weren\u2019t born to nap in someone else\u2019s garden!', zh: '你生来不是给别国看花园的！' }, { at: TAKE.q2, en: 'Your people in Jin are suffering\u2014and the realms have no leader!', zh: '晋国百姓还在受苦——天下诸侯正群龙无首！' }] },
];
