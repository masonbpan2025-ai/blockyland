import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 27 (IV.2a, Wallsford at dawn, 632 BC), the full order, round 01, 2026-12-20: the shots, the times of what happens, the lines, the drums' strikes.
// The battle's clock w = t - W0 (clips/wallsford/battle.js PT; W0 is the last word of "Chu—forward!").
// The takes (public/cinema-broken-e4/audio/manifest.json): ep4-zo-order 5.16 s ("Today," 0-0.60, "Jin ends!" 1.10-2.46, "Chu—" 2.98-3.60, "forward!" 4.16-5.01);
// ep4-plan 11.63 s ("Zoltan kept his best men in the centre" 0-2.71, "and stuffed his weakest allies on the right." 3.58-6.12, "Hit the right wing first" 7.08-8.53,
// "and let Tusker's hoglins loose!" 9.16-11.61).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { order: 5.16, plan: 11.63 };
const parts = [
  ['plan', 6.0, 'field'],          // T S01: the field from high above at dawn, the plan's lines drawn; the caption
  ['chuHost', 3.6, 'field'],       // ALLY-A chuHost: Chu's centre coming on across its terrace toward the low lens at the bank
  ['halt', 1.2, 'field'],          // the halt: the banner's butt driven into the ground
  ['zoltan', 5.4, 'field'],        // ARMY S2 chief: Zoltan's sword up, ep4-zo-order
  ['bank', 2.2, 'field'],          // the centre roars and leaps down the bank, on at the double
  ['ridge', 2.2, 'field'],         // ARM G3: the ridge, Hugh's point; ep4-plan begins
  ['centre', 2.2, 'field'],        // "his best men in the centre"
  ['rightWing', 3.4, 'field'],     // "his weakest allies on the right"
  ['hughPoint', 2.2, 'field'],     // "Hit the right wing first"
  ['tusker', 3.0, 'field'],        // "and let Tusker's hoglins loose!"
  ['caspianFace', 1.4, 'field'],   // T S02 haldorFace
  ['order', 2.2, 'field'],         // T S03 order: Caspian's sword up
  ['archersReady', 2.0, 'field'],  // T S06: George's straight arm up; the archers draw
  ['firstVolley', 1.6, 'field'],   // T S07: George's arm down; the archers loose
  ['volleySky', .8, 'field'],      // T S09: the arrows against the dawn
  ['volleyLands', 2.4, 'field'],   // T S10: the arrows on Chu's centre, the boards up
  ['peek', 2.0, 'field'],          // T S11: a man peeks out from under his board
  ['end', 2.2, 'field'],           // Caspian looks to the north-west hills
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const W0 = 15.5;                                // t of w 0
export const E = {
  BUTT: W0 - 5.0,                          // the banner's butt into the ground (w -5.0)
  ZO_UP: S.zoltan + .15,                   // Zoltan's sword up in 3 frames
  ZO_LINE: S.zoltan + .2,                  // ep4-zo-order
  POINT: S.ridge + .35,                    // Hugh's arm up and out
  PLAN: S.ridge + .9,                      // ep4-plan
  CAS_UP: S.order + .3,                    // Caspian's sword up in 3 frames
  GEO_UP: S.archersReady + .2,             // George's straight arm up
  GEO_DOWN: W0 + 21.7,                     // George's arm down: the volley's order (w 21.7)
  PEEK: S.peek + .8,                       // the man lowers his board a hand and peeks out
  LOOK: S.end + .4,                        // Caspian's look to the north-west hills
};
export const wOf = t => t - W0;
export const LINES = [
  { id: 'ep4-zo-order', who: 'zoltan', face: 'zoltan', start: E.ZO_LINE, en: 'Today, Jin ends! Chu\u2014forward!', zh: '今日便是晋国的末日！楚军——前进！' },
  { id: 'ep4-plan', who: 'hugh', face: 'hugh', start: E.PLAN, en: 'Zoltan kept his best men in the centre and stuffed his weakest allies on the right. Hit the right wing first\u2014and let Tusker\u2019s hoglins loose!',
    zh: '子玉把精锐留在中军，把最弱的陈、蔡联军塞在右翼。先打垮他的右翼——把獠牙汗的疣猪兽放出去！',
    parts: [{ at: 0, en: 'Zoltan kept his best men in the centre', zh: '子玉把精锐留在中军，' }, { at: 3.5, en: 'and stuffed his weakest allies on the right.', zh: '把最弱的陈、蔡联军塞在右翼。' },
      { at: 7.0, en: 'Hit the right wing first\u2014', zh: '先打垮他的右翼——' }, { at: 9.1, en: 'and let Tusker\u2019s hoglins loose!', zh: '把獠牙汗的疣猪兽放出去！' }] },
];
// Chu's drums: two drummers in the centre's gap, a march at 90 while the host comes on, silent from the halt to the order, then the double (180) as the centre goes
export const SLOW = 90;
export const DRUMS = [0, 1].map(i => {
  const beat = DR.drumBeats([{ from: .1 + .04 * i, to: E.BUTT - .3, bpm: SLOW, power: i ? [1.05, 1] : [1.12, 1.05], accent: 4, accentBy: .15 }, { from: W0 + .05, to: END + .4, bpm: 2 * SLOW, power: 1.08, accent: 4, accentBy: .15 }]);
  return { strikes: DR.humanize(beat, { seed: 71 + 7 * i, spread: .01 }).filter(s => s.t < END + .3), pitch: [1.14, 1.24][i], pan: [-.15, .15][i] };
});
