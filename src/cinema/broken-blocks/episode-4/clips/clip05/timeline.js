import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';
import { T as AT } from '../../../../skillTests/swordFightStory.js';
import * as C4 from '../clip04/timeline.js';

// Clip 5 (I.2c, the Redwater: the BOOM, Chu charges, Sorrel runs to meet it, the lines meet, a pair trades cuts, Milo's fight, Sorrel borne back, the
// break, three at the lens, "They're through! Run! Run!", the runners past the knoll), the full order, 2026-12-19. The battle's own clock: the film's second
// is the battle's (redwater/battle.js: s = t, rw = RW_ORDER + t): clip 4's last frame is rw 210, the order (RW_ORDER), and this clip plays on from it.
// The fights are the sword-fight test's own acts: act II then act V for the pair, act III for Milo, each on its own clock (tau = t - off, the test's film time).
// Round 02 (2026-12-19, the lead's decisions S-04, S-08, F-11): the pair trades cuts first (act II's clashB, apart, bind, as `A` plays them); its finisher in
// the test's slow motion, from the struck man's front; Milo's lean cut before the sweep (the act's clock jumps to the bash's lead-in at the cut); the meet
// cut 11 frames before the contact (ARMY S14); `borne` a moving big view, then `give`: three of Sorrel's men giving ground and breaking (PT.rout 15.6).
export const FPS = 30;
const fr = t => Math.round(t * FPS), F = 1 / FPS;
export const TAKE = { through: 2.33 };   // (the take: ep4-crowd-through, 2.33 s, gemini Achird)
const f2 = n => AT.duel + n * F, f3 = n => AT.shield + n * F, f5 = n => AT.down + n * F;
// the drums: clip 4's doubled beat runs on over the seam (each drum's own strike list, clip 4's, continued), and the BOOM: all four together, one heavy
// stroke on the first beat after a quarter second, on its stick's frame
const DRUMS4 = Array.from({ length: C4.DRUMMERS }, (_, i) => {
  const at = C4.E.DOUBLE + i * C4.P, power = i === 0 ? [1.15, 1.05] : [1.05, 1];
  const beat = DR.drumBeats([{ from: C4.E.DRUM0, to: at, bpm: C4.SLOW, power, accent: 4, accentBy: .15 }, { from: at, to: C4.END + 40, bpm: 2 * C4.SLOW, power: 1.05, accent: 4, accentBy: .15 }]);
  return DR.humanize(beat, { seed: 41 + 7 * i, spread: .01 }).map(s => ({ ...s, t: s.t - C4.END })).filter(s => s.t > -.6);
});
const BOOM_AT = DRUMS4[0].find(s => s.t >= .25).t;
export const DRUMS = DRUMS4.map((list, i) => {
  const k = list.reduce((b, s, j) => (Math.abs(s.t - BOOM_AT) < Math.abs(list[b].t - BOOM_AT) ? j : b), 0);
  const strikes = list.map((s, j) => (j === k ? { ...s, t: BOOM_AT + .004 * i, power: 1.7 } : j === k + 1 ? { ...s, t: Math.max(s.t, BOOM_AT + .3) } : s)).filter(s => s.t < 60);
  return { strikes, pitch: [1.14, 1.2, 1.25, 1.3][i], pan: [-.25, -.08, .08, .25][i] };
});

export const MEET = 5.83 + BOOM_AT;      // battle.js PT.meet (5.83 s after the order), in film time: the fronts meet
export const PT_ROUT = 16.45;            // battle.js PT.rout (round 02: the break, in `give`)
const parts = [
  ['boom', 1.4],      // DRUM S6 + S8: the lead drummer and the next skin, Zoltan's sword up behind them; the BOOM, all four drums at once (the order)
  ['high', 1.6],      // CROWD S4: the hosts closing, from high over the north bank's flat
  ['grass', 1.0],     // CROWD S5-S6: from the grass, three of Sorrel's front rank coming on at the lens, swords up
  ['stream', MEET - 11 * F - 4.0],   // ALLY-A chuRun/stream: beside Chu's front at the run, man after man, the lens falling behind
  ['meet', 46 * F],   // ALLY-B meet (allianceRushActsB.js III): at knee height on a front pair, cut 11 frames before the contact (ARMY S14)
  ['clashB', f2(112) - f2(97)],          // SWORD S3 clashB (A 32.77): the pair: a level cut on a low blade, a backhand on a hanging blade
  ['apart', f2(124) - f2(112)],          // SWORD S3 apart
  ['bind', f2(143) - f2(124)],           // SWORD S4 bind (A 33.67): his overhead on the blade over his head
  ['duck', f5(65) - f5(46)],             // SWORD S9 duck5 (ARMY f3a): the Chu man's cut at the Sorrel man's head, ducked
  ['cut', f5(72) + F - f5(65)],          // SWORD S10 cut5's beat, from the struck man's front (the lead, S-04): the cut across his chest
  ['slow', 1.3],                         // SWORD S10 slow5 (the test's own slow motion, 15 frames at 1/5): he goes down where he stands, from his front
  ['board', 1.0],                        // SWORD S6 board: Milo behind his board, the captain before him
  ['block', f3(54) - f3(30)],            // CAMERA_SHOTS S18 board3 (ARMY f2a): the captain's cut laid across Milo's board, from the board's face
  ['lean', f3(73) - f3(54)],             // SWORD S6 lean (ARMY f2b): Milo's level cut, leant out of; cut before the sweep (F-11)
  ['bash', f3(100) - f3(82) + .5],       // SWORD S7 bash (ARMY f2d): Milo's bash with the board drives him back (the impact shake); cut before the kick; then (G F-03) both in guard 0.5 s: Milo fights on
  ['borne', 1.4],     // CROWD S7 overTheMass: the line pressed and borne back, a moving big view
  ['give', 1.6],      // CAMERA_SHOTS §21's few: three of Sorrel's men giving ground in guard, then turning to run (the break, PT.rout)
  ['rout', 2.6],      // ARMY S24 rout: from above and behind, the line breaks and runs (crowd-shots overTheMass)
  ['three', 3.4],     // ARMY S25: the same three run at the lens, afraid, ep4-crowd-through
  ['past', 4.2],      // frameFor(sorin, also the runners) + pushIn: the runners going past Sorin's knoll (clip 6 opens on him)
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'redwater', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The Redwater clock at film time t, and the battle's. */
export const RW0 = C4.rwOf(C4.END);                // (210: clip 4's last frame's clock, the order)
export const rwOf = t => RW0 + t, sOf = t => t - BOOM_AT;   // (round 02, G F-13: the battle's s 0, the order, is the BOOM: Chu breaks into its run on the stroke)

// what happens, in film time
export const E = {
  BOOM: BOOM_AT,                                   // the BOOM: the order (the battle's s = t: Chu goes at s 0, Sorrel at 0.6; the fronts meet at 5.83)
  MEET,
  ROUT: PT_ROUT + BOOM_AT,                         // battle.js PT.rout: Sorrel's line breaks (round 02: in `give`, was 13.5)
  LINE: S.three + .35,                             // ep4-crowd-through, on the three's faces as they run at the lens
};
// the fights' clocks: tau = t - off (the test's own FILM time: act V's finisher in its own slow motion)
export const OFF = {
  P1A: S.clashB - f2(97),                          // the pair: act II (clashB on the cut to `clashB`)
  P1: S.duck - f5(46),                             // the pair: act V (duck5 on the cut to `duck`)
  MILO: S.board - AT.shield,                       // Milo's fight: act III from its first frame (the board shot)
  MILO2: S.bash - f3(82),                          // ... and from the cut to `bash` (the sweep left out)
};

export const LINES = [
  { id: 'ep4-crowd-through', who: 'sorrelRun', face: 'sr0', start: E.LINE, en: 'They\u2019re through! Run! Run!', zh: '顶不住了！快跑！快跑！' },
];

// the blows in film time (swordFightMoves.js's own frames: act II FA2 99, FA3 106 the clashes, FB1 133 the overhead bound; act V FH 64 the head cut ducked,
// FCUT 72 the cut across his chest; act III FC 44 the cut on the board, FL 64 the level cut leant out of, FBASH 94 the bash)
Object.assign(E, { CLASH1: OFF.P1A + f2(99), CLASH2: OFF.P1A + f2(106), BIND: OFF.P1A + f2(133), DUCK: OFF.P1 + f5(64), CUT: OFF.P1 + f5(72),
  BLOCK: OFF.MILO + f3(44), LEAN: OFF.MILO + f3(64), BASH: OFF.MILO2 + f3(94) });
E.GUARD = S.bash + f3(100) - f3(82);   // (the act clamped at the kick's lead-in: from here both stand in the test's live guards, Milo fights on)
E.FALL = E.CUT + .85;   // (the body on the ground, in the slow motion: the page prints goDown's land event in film time, `clip05 fall`)
