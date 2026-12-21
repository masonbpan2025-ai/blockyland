import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';
import { PT } from '../clip12/battle.js';

// Clip 13 (III.4, the first drum; the re-made Battle of Longspoon, 2026-12-12): the shots, the times of what happens. Film time IS battle time (clip12/battle.js: 0 is Qi's first drum, 32 the second),
// so every time of the record (a release, a rider's fall, the break-in) is a film time as it stands. The plan is clips/clip13/ANNOTATED_STORY.md. Re-timed on the record's change 2 (2026-12-12, 19:45).
//   (B-25, 2026-12-14, the user's clip 13 notes: the clip is now 38 s, and FILM TIME IS NOT BATTLE TIME everywhere: each shot has its own battle clock (as clip 14's BT), running at the
//    battle's speed from its own battle second, so a shot may go back over a moment another shot showed elsewhere: the volley is seen from its captain's order (rank, order), under its arc (sky),
//    and close on one rider struck (volley, volleyD); the leaders' scene at the drum is long enough for Lucian's line. The last frame is battle 32, as before (clip 14 opens on battle 32).)
//   shot      film  battle   what
//   boom      0     0        one of Qi's colossal drums and its drummer: three great blows
//   corps     2.5   2.5      three drums raked, the driving beat; the host behind them
//   charge    4.9   4.9      a turning wide round the cavalry at the gallop, Luvale's wall ahead
//   hooves    7.0   7.0      beside the front rank at the knee: into the mud
//   mud       8.0   8.0      the second rank's rider slides on his horse's haunches into the stalled first ("The mud! My horse is sliding!")
//   clack     10.5  10.5     three of the wall: the boards lock (10.55)
//   rank      11.4  7.95     the north flank's archers behind their stakes, each at his own moment of the draw; their captain's arm goes up: "Archers—draw!"
//   order     13.3  9.85     the captain from low: his arm cut down on "Loose!" (10.8); the rank looses 0.2-0.5 s after it, nobody together
//   sky       15.0  11.55    under the arc: the arrows go over the stakes and come down on the pile
//   volley    15.8  11.46    beside one rider of the pile (HORSE_RIDING struck4): the arrow in his chest (12.06), he goes back out of the saddle
//   volleyD   17.0  12.56    low where he lands (down4); his horse lurches on and stands
//   burst     18.4  13.7     four riders come on through the mud at a low lens ("Hold! Hold! I can't stop!")
//   breach    20.3  15.6     they smash through the boards (16.0)
//   archers   21.15 16.45    the north flank looses at them
//   strike    21.9  17.2     one of the four struck in the saddle (struck4), all four down by 18.9
//   bolt      23.6  18.9     their horses wheel and bolt back out; the four lie at the boards
//   closed    24.9  20.2     the fill closes the hole (22.0)
//   down      27.0  22.3     the duke gets down off his horse (once: Corin's dismount is not shown)
//   rear      28.3  23.6     a rider up on his rearing horse at the oak ("It's like riding on ice!")
//   stopped   30.2  25.5     a turning wide: the charge stopped dead
//   drum      31.3  25.3     the duke runs in to the command drum; Corin, already down, comes after; "They're stuck in the mud—now's our chance!"
//   reach     33.95 27.95    "Let our reserve cavalry out!": his hand goes for the drumstick; Corin's fist closes on his wrist (30.05)
//   hold      36.5  30.5     the grip held, to battle 32
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// [name, film length, the battle second it opens on]
const parts = [['boom', 2.5, 0], ['corps', 2.4, 2.5], ['charge', 1.5, 4.9], ['ahead', 1.2, 6.4], ['whip', 1.0, 6.9], ['under', .9, 7.6], ['mud', 2.5, 8.0], ['clack', .9, 10.5], ['rank', 1.9, 7.95], ['order', 1.4, 9.85], ['sky', 1.0, 11.2],
  ['volley', 1.15, 11.6], ['volleyD', 1.4, 12.7], ['burst', 1.9, 13.7], ['breach', .85, 15.6], ['archers', .75, 16.45], ['strike', 2.1, 16.95], ['bolt', 1.15, 19.05], ['closed', 2.1, 20.2], ['down', 1.3, 22.3],
  ['rear', 1.9, 23.6], ['stopped', 1.1, 25.5], ['drum', 2.25, 25.3], ['hollow', .9, 27.55], ['reach', 2.05, 28.45], ['hold', 1.5, 30.5]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const LEN = Object.fromEntries(SHOTS.map((shot, i) => [shot.name, (SHOTS[i + 1]?.at ?? END) - shot.at]));
/** The battle second each shot opens on (its clock runs at the battle's speed from there). */
export const SB = Object.fromEntries(parts.map(([name, , b0]) => [name, b0]));
export const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
/** Film second -> battle second. */
export const btAt = t => { const s = shotAt(Math.min(t, END - 1e-6)); return SB[s.name] + (t - s.at); };
/** The film second a battle second is seen at in a named shot. */
export const fOf = (name, bt) => S[name] + (bt - SB[name]);
// the takes of the two lines of B-25 (public/cinema-broken-e2/audio/manifest.json, recorded 2026-12-14): where their words fall, read off the take's envelope
export const TAKE = { cap: 3.21, capDraw: 1.25, capLoose: 2.70, lu: 4.24, luLet: 2.62, luOut: 3.95 };
const CAP_AT = .15, LU_SAY = 26.1;       // the captain's line .15 s into `rank`; Lucian's at battle 26.1, in `drum`, as he stands at the drum
export const E = {
  GREAT: [.2, 1.05, 1.9],   // BOOM-BOOM-BOOM: the six drums together
  ROLL: 2.5,                // the driving beat, 150 a minute (the corps shot opens on its first strike)
  DRUM_END: 10.15,          // the drums stop as the charge founders
  ROAR: 1.0,                // the host roars (the foot goes at 0, the horse at PT.launch, 2.38)
  MUD: PT.mud,              // 8.5: the front rank's hooves are in the mud
  PILE: PT.pile,            // 9.6: the second rank is into the first
  CLACK: 10.55,             // Luvale's boards lock
  DRAW: SB.rank + CAP_AT + TAKE.capDraw,    // 9.35: the captain's arm goes up on "draw!" (B-25)
  ORDER: SB.rank + CAP_AT + TAKE.capLoose,  // 10.8, the record's first order: his arm comes down on "Loose!"; the kit's rank looses 0.2-0.5 s after it, the record's copies 10.96-11.88
  HIT1: 12.45, HIT2: 12.07, // (B-25) the volley's close rider: qiC1:0 at the pile's south end, shot by luAN:9 of the north flank (his south side is open ground: b25/edge.mjs); qiC1:11, the first struck, in the pile
  LAND1: 13.26,              // the volley's rider lands on his back in the mud (the build's console: 'clip13 hero 0 ... lands')
  RAM: 16.0,                // the four are through the boards (the record: four of the wall down at 16.0)
  SHOT_OUT: 17.33,          // the four are shot from their saddles at the boards, 17.33-17.6
  BOLT: 18.8,               // their horses wheel on their hinds (17.9-18.8) and bolt back out east through the hole (to x -3..-6 by 21)
  CLACK2: PT.closed,        // 22.0: the hole is closed
  GET_DOWN: PT.getDown,     // 21.8: the duke gets down (the ride kit's quick dismount, off his horse's right side into the gap)
  HIT3: 24.77,              // qiC0b:1 is shot from his rearing horse (then qiC0b:2 at 24.87, qiC0b:4 at 25.07)
  CORIN_DOWN: 23.65,         // (B-25: the dismount is seen once, the duke's) Corin gets down off his horse's right side by the drum unseen, under `rear`, and waits for the duke to go by
  LU_SAY,                   // Lucian at the drum: "They're stuck in the mud—now's our chance! Let our reserve cavalry out!"
  REACH: LU_SAY + TAKE.luLet,        // 28.72: on "Let our reserve cavalry out!" his left hand starts for the drumstick lying on the covered drum, stops, goes again
  AGAIN: LU_SAY + TAKE.luLet + .3,
  CATCH: LU_SAY + TAKE.luOut,        // 30.05: Corin's right fist closes on his wrist on "out!", an inch short of the drumstick
  LOOSE: [10.95, 14.12, 17.0, 20.52, 23.72, 26.94, 30.12],   // the record's seven volleys in the window (the sound's)
  LAND: [11.95, 15.12, 17.33, 21.5, 24.72, 27.94, 31.12],
};
// ---- Qi's first drum (the drumming skill's lists: the sound and the mallets read the same one). Clips 14 and 15 beat the second and third; BUILD.md says how this one is made.
const great = E.GREAT.map((t, k) => ({ t, hand: 'R', power: 1.35 + .05 * k, bpm: 70 }));
export const beat = i => DR.humanize([...great, ...DR.drumBeats([{ from: E.ROLL, to: E.DRUM_END, bpm: 150, hands: 'R', power: [1.15, 1.25], accent: 4, accentBy: .3 }])], { seed: 60 + i });
// The three riders' cries when the wet ground takes their horses (the user, 2026-12-12: "no words associated with the scene"); takes recorded 2026-12-13, public/cinema-broken-e2/audio/manifest.json (2.55, 2.92, 2.66 s).
export const LINES = [
  { id: 'qi-slip1', who: 'host1', start: S.mud - .1, en: 'The mud! My horse is sliding!', parts: [{ at: 0, en: 'The mud! My horse is sliding!', zh: '泥地！我的马在打滑！' }] },
  { id: 'lu-cap-loose', who: 'luCaptain', start: S.rank + CAP_AT, en: 'Archers—draw! … Loose!', parts: [{ at: 0, en: 'Archers—draw! … Loose!', zh: '弓手——拉弓！……放箭！' }] },
  { id: 'qi-slip2', who: 'host2', start: S.burst + .05, en: "Hold! Hold! I can't stop!", parts: [{ at: 0, en: "Hold! Hold! I can't stop!", zh: '稳住！稳住！停不住了！' }] },
  { id: 'qi-slip3', who: 'host3', start: S.rear + .05, en: "It's like riding on ice!", parts: [{ at: 0, en: "It's like riding on ice!", zh: '这地滑得像冰！' }] },
  { id: 'lu-reserve', who: 'lucian', start: fOf('drum', LU_SAY), en: "They're stuck in the mud—now's our chance! Let our reserve cavalry out!", parts: [{ at: 0, en: "They're stuck in the mud—now's our chance! Let our reserve cavalry out!", zh: '齐军陷在泥里了——良机！放我们的预备骑兵出去！' }] },
];
