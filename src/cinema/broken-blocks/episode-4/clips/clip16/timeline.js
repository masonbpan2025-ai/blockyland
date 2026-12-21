import { sequence } from '../../../../cineShots.js';

// Clip 16 (II.4a, Qin's parade ground, 636 BC), the speed process, 2026-12-19: the shots, the times of what happens, the line.
// The take (public/cinema-broken-e4/audio/manifest.json): ep4-qin 9.40 s: "Nineteen years in the mud," 0.02-2.5; "and your men still look like kings." 2.94-5.31 ("your men" about 3.5); "Take Qin's riders," 6.02-7.54; "Caspian\u2014go claim your throne!" 7.98-9.27.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { qin: 9.40, men: 3.2, kings: 4.3, riders: 6.0, throne: 8.1 };   // (what is said when, in the take)
const T0 = 13.5;                                  // the line starts when Magnus has arrived
const parts = [
  ['wide', 4.0],       // CAM S3: the host from above, rank after rank to the haze, the fortress beyond; caption 1 (the place)
  ['ranks', 4.0],      // CROWD S1: the near ranks close, the horses and riders at their ease
  ['walk', 5.5],       // Magnus strides across to Caspian's party; caption 2 (his) as he is first seen close
  ['meet', TAKE.men],  // FACE S6 and ARM G17: the two-shot, the hand lands on the shoulder: "Nineteen years in the mud, and"
  ['men', TAKE.kings - TAKE.men],    // the cutaway: Caspian's men standing straight: "your men still look like"
  ['pats', TAKE.riders - TAKE.kings],// ARM G18: the hand on the shoulder, the two pats on "kings."
  ['host', TAKE.throne - TAKE.riders],// "Take Qin's riders": the ranks
  ['face', 7.0],       // FACE S3: Caspian's face as he looks over the riders, the exile's first hope
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'parade', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CAP1: .4,                                   // the place's caption
  CAP2: S.walk + .4,                          // Magnus's caption
  WALK0: S.walk - .6, WALK1: T0 - .5,         // Magnus's walk from his riders to Caspian
  LINE: T0, LINE_END: T0 + TAKE.qin,
  HAND: T0 + .3,                              // the hand starts to rise: on the shoulder 17 f later (T0 + .87, on "mud"); the pats at T0 + 4.83 and 5.13 ("kings.")
  KINGS: T0 + TAKE.kings, RIDERS: T0 + TAKE.riders, THRONE: T0 + TAKE.throne,
};
export const LINES = [
  { id: 'ep4-qin', who: 'magnus', face: 'magnus', start: E.LINE, en: 'Nineteen years in the mud, and your men still look like kings. Take Qin\u2019s riders, Caspian\u2014go claim your throne!', zh: '流亡十九年，你身边的随从个个仍有将相之气。带上秦国的铁骑，重耳——回去拿回你的君位！',
    parts: [{ at: 0, en: 'Nineteen years in the mud, and your men still look like kings.', zh: '流亡十九年，你身边的随从个个仍有将相之气。' }, { at: TAKE.riders, en: 'Take Qin\u2019s riders, Caspian\u2014go claim your throne!', zh: '带上秦国的铁骑，重耳——回去拿回你的君位！' }] },
];
