import { sequence } from '../../../../cineShots.js';

// Clip 6 (I.4a The Anvil Holds, its first part; 2026-12-18, after B-09): the hammer-and-anvil test's S24-S38 at their own seconds and lenses (yanBattle/, as
// clips 3-5), frame for frame: test frames 840-1212 (28.00-40.40 s), 12.4 s with no padding. On Galen's order the archers loose again; the arrows come down
// into the north block; the anvil charges and the raiders run to meet it; single men meet; pairs circle; the single fights in the test's order (the sword
// duel's two clashes, the cut on the board, the lean, the sweep, the bash, the kick, the duck, the cut across the chest and the slow fall: T's own slow
// motion, inside its clock). `win` is where in the test's clock a shot starts and `rate` how fast it runs there (1: the test's own seconds).
//   0.000 archersOrder S24  1.600 volley2Lands S25  3.600 footCharge S26  5.100 footMeet S27  5.900 circle S28  6.500 f1a S29  7.033 f1b S30
//   7.567 f2a S31  8.233 f2b S32  8.833 f2c S33  9.300 f2d S34  9.833 f2e S35  10.633 f3a S36  11.200 f3b S37  11.467 f3c S38  12.400 end (clip 7's T S39)
export const FPS = 30;
//            name            test frames (from, to)
const T_FRAMES = [['archersOrder', 840, 888], ['volley2Lands', 888, 948], ['footCharge', 948, 993], ['footMeet', 993, 1017], ['circle', 1017, 1035], ['f1a', 1035, 1051],
  ['f1b', 1051, 1067], ['f2a', 1067, 1087], ['f2b', 1087, 1105], ['f2c', 1105, 1119], ['f2d', 1119, 1135], ['f2e', 1135, 1159], ['f3a', 1159, 1176], ['f3b', 1176, 1184], ['f3c', 1184, 1212]];
export const parts = T_FRAMES.map(([name, a, b]) => [name, (b - a) / FPS, a / FPS, 1]);
export const SHOTS = sequence(0, T_FRAMES.map(([name, a, b]) => ({ name, scene: 'battle', frames: b - a })), { fps: FPS });
for (const s of SHOTS) s.at = Math.round(s.at * FPS) / FPS;   // (the exact frame: rounded up, a cut came one frame after the battle's clock had moved on, and the men in front were gone for that frame)
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The test's second for the clip's second t (+1e-5 s: clip 5's fix; the test draws a set piece from `at - 1e-6`). */
export const mOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate + 5e-5; };
/** Every shot is the test's own (the plan's T ids, S24-S38). */
export const T_SHOT = Object.fromEntries(T_FRAMES.map(([name]) => [name, name]));
/** The clip second of test frame n. */
const atF = n => +((n - 840) / FPS).toFixed(3);
export const E = {
  CREAK: S.archersOrder + .1,                 // the rank draws on Galen's order
  LOOSE: S.archersOrder + .6,                 // the first bow looses (each on his own frame after it)
  VOLLEY: S.volley2Lands + .1,                // the volley in the air
  LANDS: S.volley2Lands + .7,                 // the arrows come down into the north block
  CHARGE: S.footCharge,                       // the anvil charges, the raiders run to meet it
  MEET: S.footMeet,                           // single men meet
  CLASH_A: S.f1a + .12,                       // the diagonal on the upright blade
  CLASH_B: S.f1b + .1,                        // the level cut on the low blade, the backhand 7 frames on
  BOARD: S.f2a + .15,                         // the cut across the board
  BASH: S.f2d + .1,                           // the board in his chest
  KICK: S.f2e + .2,                           // the kick throws him
  THROWN: S.f2e + .6,                         // he lands on his back
  DUCK: S.f3a + .15,                          // the cut at the head, ducked
  CUT: S.f3b + .05,                           // the cut across the chest
  DOWN: atF(1205),                            // he goes down where he stands (slow)
};
/** No line in I.4's first part: the clip is the battle's own sound. */
export const LINES = [];
