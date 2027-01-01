import { sequence } from '../../../../cineShots.js';

// Clip 5 (I.3b The Hammer and the Anvil, its second part; B-09, 2026-12-18): the hammer-and-anvil test's S12-S23 at their own seconds (yanBattle/, as clips 3-4):
// Bors (T's QC) rides out as Qi's champion, the raiders' champion rides at him, his board comes up, Bors's blade is ridden into it, the raider goes back over his
// croup and his horse runs on; the hammer charges; the two troops close and ride through each other; the raider horse breaks; a horse-archer draws over the
// gallop and a raider is shot from his saddle; down, his horse running on. `win` is where in the test's clock a shot starts and `rate` how fast it runs there.
// Three shots are the clip's own, each a second subject at seconds the test shows elsewhere (parallel action, never the same thing twice):
//   borsReady  Bors at the hammer's head before he rides (the test's 14.30-15.90, while clip 4's volley lands on the raiders): his face set (FACIAL)
//   rcOut      the raiders' champion spurring out of the raider line at him (the test's 16.10-17.10, while Bors rides out)
//   rdCharge   the raider horse spurring at the hammer (the test's 20.70-21.60, while the hammer charges)
//   0.00 borsReady   1.60 champOut T S12   2.80 rcOut   3.80 champsClose T S13   4.80 champFace T S14   5.80 champPass T S15   6.40 champFall T S16
//   7.40 hammerCharge T S17   8.30 rdCharge   9.20 cavClose T S18   10.50 cavClash T S19   12.00 raiderBreak T S20   12.80 chaseDraw T S21
//  13.70 chaseHit T S22   14.50 chaseDown T S23   15.60 end (the cut into clip 6's T S24)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name            len   win     rate
export const parts = [
  ['borsReady', 1.6, 14.30, 1], ['champOut', 1.2, 15.90, 1], ['rcOut', 1.0, 16.10, 1], ['champsClose', 1.0, 17.10, 1], ['champFace', 1.0, 18.10, 1],
  ['champPass', .6, 19.10, 1], ['champFall', 1.0, 19.70, 1], ['hammerCharge', .9, 20.70, 1], ['rdCharge', .9, 20.70, 1], ['cavClose', 1.3, 21.60, 1],
  ['cavClash', 1.5, 22.90, 1], ['raiderBreak', .8, 24.40, 1], ['chaseDraw', .9, 25.20, 1], ['chaseHit', .8, 26.10, 1], ['chaseDown', 1.1, 26.90, 1],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
for (const s of SHOTS) s.at = Math.round(s.at * FPS) / FPS;   // (the exact frame: rounded up, a cut came one frame after the battle's clock had moved on, and the men in front were gone for that frame)
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The test's second for the clip's second t. */
// (+1e-5 s: the test's clash unseats a rider from `at` and draws him from `at - 1e-6`, so a test second a hair under `at` (the float of win + clip time) found
// no fall and stopped the page at 11.2 s; a test second a hundred-thousandth late is the same frame)
export const mOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate + 5e-5; };
/** The test shot each clip shot copies (the plan's T ids, S12-S23); the clip's own shots name theirs in ANNOTATED_STORY.md. */
export const T_SHOT = { champOut: 'champOut', champsClose: 'champsClose', champFace: 'champFace', champPass: 'champPass', champFall: 'champFall', hammerCharge: 'hammerCharge',
  cavClose: 'cavClose', cavClash: 'cavClash', raiderBreak: 'raiderBreak', chaseDraw: 'chaseDraw', chaseHit: 'chaseHit', chaseDown: 'chaseDown' };
/** The clip second at which the test reaches test second m inside shot id. */
const at = (id, m) => { const c = CUT.find(s => s.id === id); return +(c.at + (m - c.win) / c.rate).toFixed(3); };
export const E = {
  READY: S.borsReady + .1,                    // Bors's horse snorts under him
  OUT: S.champOut,                            // Bors spurs out (the test's 15.9)
  RC: S.rcOut,                                // the raiders' champion spurs at him
  BOARD: at('champFace', 18.6),               // his board comes up
  BLOW: at('champPass', 19.38),               // the blade ridden into the board (about the test's contact; set from the probe)
  FALL: at('champFall', 19.90),               // the raider lands in the snow (round 02, m-1: on the snow at 6.633 on the frames, f30-fall)
  CHARGE: S.hammerCharge,                     // the hammer at the gallop
  RD: S.rdCharge,                             // the raider horse spurs at them
  CLASH: at('cavClash', 23.3),                // the troops meet
  BREAK: S.raiderBreak,                       // the raider horse breaks
  LOOSE: at('chaseDraw', 25.85),              // the horse-archer looses over the gallop
  HIT: at('chaseHit', 26.28),                 // the arrow in the raider (round 02, Gemini M-06: 13.87-13.90 on the frames)
  DOWN: at('chaseDown', 26.97),               // he lands; his horse runs on (round 02, m-1: on the snow with spray at 14.567, f30-chase)
};
/** No line in I.3's second part: the clip is the battle's own sound (STORY: ha-loose-sfx). */
export const LINES = [];
