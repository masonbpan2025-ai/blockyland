import { sequence } from '../../../../cineShots.js';

// Clip 16 (III.3 The Rush, part 2: the meeting; the full order, 2026-12-19): the alliance-rush test's Act II end, III and IV on Reedford: Qi's horse at the gallop (`cavalry`), the hosts closing from above
// (`aerial`), the first blows (`meet`, `clashB`, `apart`, `bind`), the duel's duck and cut and the man down where he stands (`duck`, `cut`, `slow`), the hoglin through the second rank (`tossed`, `tossedDown`), Tusker's leap and the board in planks (`leap`, `onBack`),
// then Vira's order (the clip's own `viraA`, `viraB`: her staff raised, Chu's drums doubled on the cut) with the dragon's fire over the second line (`breath`) between them. A shot is the test's piece (`tid`)
// at its battle second `off` after the piece's own start, at `rate`, or the clip's own over the test's world.
//   ep3-vira-push 8.16 s: "Their center is bending!" 0-1.9; "Sound the drums-" 2.6-3.8; "push through and split their five banners in two!" 4.2-8.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name       len   piece (tid)  off    rate
export const parts = [
  ['cavalry',  1.6, 'cavalry',  .2, 1], ['aerial', 1.9, 'aerial', .2, 1], ['meet',  1.57, 'meet', 0, 1], ['clashB', .5, 'clashB', 0, 1], ['apart', .4, 'apart', 0, 1], ['bind', .63, 'bind', 0, 1],
  ['duck',     .63, 'duck',      0, 1], ['cut',    .27, 'cut',     0, 1], ['slow',  1.13, 'slow',  0, 1], ['tossed', 1.3, 'tossed', 0, 1], ['tossedDown', .6, 'tossedDown', 0, 1],
  ['leap', 2.3, 'leap', 0, 1], ['onBack', 1.0, 'onBack', 0, 1],
  ['viraA',    .5, 'tossedDown', .6, 1], ['bend', 1.3, 'meet', 2.0, 1], ['viraA2', 2.1, 'tossedDown', 1.1, 1], ['breath', 1.7, 'breath',  .05, 1], ['viraB', 2.7, 'tossedDown', 1.0, 1],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => { const [, , tid, off, rate] = parts[i]; return { ...s, id: s.name, mode: 'chu', tid, off, rate }; });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  VI: S.viraA,                       // ep3-vira-push begins on the cut to her
  FIST: S.viraA + 2.3,              // her staff goes up on "Sound the drums-" (the dip starts 8 frames before, up 3 frames after this second); her captains' fists are G.cheer's
  CRACK: S.leap + 1.95,              // the board goes to planks (the kit's T_BREAK, between 12.467 and 12.5): the take's crack lands here
  BEND: S.bend,                      // "Their center is bending!": the cut-away to the coalition's front giving ground (it runs 1.3 s, over the words)
  DOUBLE: S.breath,                  // the doubled beat starts on the cut to the breath (DRUMMING section 8)
  ROAR: S.breath + .15,              // the dragon's roar over the fire
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-vira-push', who: 'vira', face: 'vira', start: E.VI, en: 'Their center is bending! Sound the drums\u2014push through and split their five banners in two!', zh: '联军中军动摇了！擂鼓——冲垮中路，把五国联军劈成两半！',
    parts: [phr(0, 'Their center is bending!', '联军中军动摇了！'), phr(2.55, 'Sound the drums\u2014', '擂鼓——'), phr(3.9, '', ''), phr(4.15, 'push through and split their five banners in two!', '冲垮中路，把五国联军劈成两半！')] },
];
