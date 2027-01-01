import { sequence } from '../../../../cineShots.js';

// Clip 7 (PLAN row 6, I.4b The Anvil Holds, its second part; 2026-12-18): the hammer-and-anvil test's S39-S46 at their own seconds and lenses (yanBattle/, as
// clips 3-6), with the story's own beats cut in among them: Aaron's sally out of Yan's gate after T's S39, and among the pulled-up riders after T's S43 Bors riding
// down two raiders, the dismount, the Chief's axe on Haldor's buckle (INVENTIONS I-1), the throw-off, the bash and the Chief's flight. `win` is where in the test's
// clock a shot starts and `rate` how fast it runs there (1: the test's own seconds). The clip's own shots are parallel cuts on slow windows of the test's clock that
// its own T shots do not reach past (the gate's three inside S39's last 0.6 s; the six among the riders inside S43's last second), so the battle behind them goes on
// in the order the T shots show it.
//   0.00 turner S39   1.20 aaronSees   2.80 aaronPoint ("Duke Haldor stands alone no longer! Ride out with me...")   7.40 sally ("...crush them against Qi's steel!")
//  11.40 wheel S40   12.90 saddleCut S41   14.40 bowl S42   15.40 pullUp S43   16.70 borsRide ("Hold the wedge! ...")   20.90 dismount   23.70 clang (I-1)
//  25.50 grin ("Ha! Still undefeated!")   28.10 throwOff   29.10 bash   30.90 flight ("Fall back! ...")   35.50 rout S44   37.60 lastOfRout S45   40.00 haldorEnd S46
//  42.60 end (the cut into clip 8's `crane`)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const GATE_WIN = [41.00, 41.58], OWN_WIN = [45.94, 46.88];   // (the test seconds the clip's own shots run on)
const GATE_LEN = [['aaronSees', 1.6], ['aaronPoint', 4.6], ['sally', 4.0]];
const OWN_LEN = [['borsRide', 4.2], ['dismount', 2.8], ['clang', 1.8], ['grin', 2.6], ['throwOff', 1.0], ['bash', 1.8], ['flight', 4.6]];
const slow = (list, [a, b]) => { const L = list.reduce((s, [, l]) => s + l, 0), r = (b - a) / L; let w = a; return list.map(([n, l]) => { const p = [n, l, +w.toFixed(4), +r.toFixed(5)]; w += l * r; return p; }); };
const T_ = (name, a, b) => [name, +((b - a) / FPS).toFixed(4), a / FPS, 1];
//            name            len   win    rate
export const parts = [
  T_('turner', 1212, 1248), ...slow(GATE_LEN, GATE_WIN),
  T_('wheel', 1248, 1293), T_('saddleCut', 1293, 1338), T_('bowl', 1338, 1368), T_('pullUp', 1368, 1407), ...slow(OWN_LEN, OWN_WIN),
  T_('rout', 1407, 1470), T_('lastOfRout', 1470, 1542), T_('haldorEnd', 1542, 1620),
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
for (const s of SHOTS) s.at = Math.round(s.at * FPS) / FPS;   // (the exact frame: rounded up, a cut came one frame after the battle's clock had moved on, and the men in front were gone for that frame)
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The test's second for the clip's second t (+1e-5 s: clip 5's fix; the test draws a set piece from `at - 1e-6`). */
export const mOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate + 5e-5; };
/** The test shot each clip shot copies (the plan's T ids, S39-S46); the clip's own shots name theirs in ANNOTATED_STORY.md. */
export const T_SHOT = { turner: 'turner', wheel: 'wheel', saddleCut: 'saddleCut', bowl: 'bowl', pullUp: 'pullUp', rout: 'rout', lastOfRout: 'lastOfRout', haldorEnd: 'haldorEnd' };
/** The clip's own shots at the gate (Yan's own ground) and among the riders (the test's group). */
export const GATE_SHOTS = GATE_LEN.map(([n]) => n), OWN_SHOTS = OWN_LEN.map(([n]) => n);
export const E = {
  SEES: S.aaronSees + .55,                     // his eyes go to Qi's riders coming round (B-09: no banner) (FACIAL S1: the eyes first, then the face)
  BLAZE: S.aaronSees + .85,                    // the face: his eyes blaze
  POINT: S.aaronPoint + .2,                    // the bow points at the raiders' backs (ARM G3)
  SALLY: S.aaronPoint + .15,                   // ep3-sally begins ("Duke Haldor stands alone no longer!" 0-2.65, "Ride out with me" 3.36-4.37, "crush them against Qi's steel!" 5.01-7.40)
  BURST: S.sally + .1,                         // the garrison bursts out of the gate
  LOOSE: S.sally + 1.55,                       // Aaron looses on the move
  HIT: S.sally + 1.72,                         // the arrow in a raider's back
  YAN: S.borsRide + .2,                        // ep3-yan-charge (Bors: "Hold the wedge!" .27-1.32, "Drive them back to the crags!" 1.91-3.83)
  RIDE1: S.borsRide + 1.45,                    // his horse's shoulder throws the first raider
  RIDE2: S.borsRide + 2.6,                     // the second
  OFF: S.dismount + .55,                       // Haldor's hands on the pommel (HORSE S14, the quick armed dismount); Bors a few frames after
  CLANG: S.clang + .8,                         // the axe on the buckle: CLANG, sparks, it bounces off (I-1)
  WIN: S.grin + .03,                           // (round 02, M-06: from .15, so the line and its subtitle end before the throw-off) ep3-buckle-win ("Ha!" .03-.45, "Still undefeated!" .69-2.36)
  BEAT: S.throwOff + .4,                       // the golden sword on the axe; thrown aside (SWORD S4)
  BASH: S.bash + .5,                           // Bors's board into the Chief (SWORD S7)
  FLAT: S.bash + .5 + 6 / FPS,                 // flat on his back in the snow
  RETREAT: S.flight + 1.0,                     // ep3-retreat ("Fall back!" .17-.86, "FALL BACK TO THE MOUNTAINS!" 1.59-3.19)
  RUN: S.flight + 2.3,                         // he runs
  CHEER: S.haldorEnd + .9,                     // the anvil cheers (T S46)
};
/** The named marks the next brief re-points clips 0, 8, 22 and 23 to (clip seconds; their places are the clip's own, in clip07.js's probe). */
export const MARKS = { sally: E.BURST, buckle: E.CLANG, overField: S.haldorEnd };
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-sally', who: 'aaron', face: 'aaron', start: E.SALLY, en: 'Duke Haldor stands alone no longer! Ride out with me\u2014crush them against Qi\u2019s steel!', zh: '岂能让齐军孤身血战！随我冲出城去——前后夹击！',
    parts: [phr(0, 'Duke Haldor stands alone no longer!', '岂能让齐军孤身血战！'), phr(3.3, 'Ride out with me\u2014crush them against Qi\u2019s steel!', '随我冲出城去——前后夹击！')] },
  { id: 'ep3-yan-charge', who: 'bors', face: 'bors', start: E.YAN, en: 'Hold the wedge! Drive them back to the crags!', zh: '保持锋矢阵！把山戎赶回老巢！',
    parts: [phr(0, 'Hold the wedge!', '保持锋矢阵！'), phr(1.85, 'Drive them back to the crags!', '把山戎赶回老巢！')] },
  { id: 'ep3-buckle-win', who: 'haldorYoung', face: 'haldor', start: E.WIN, en: 'Ha! Still undefeated!', zh: '哈！本君的金带钩——依旧不败！' },
  { id: 'ep3-retreat', who: 'chief', face: 'chief', start: E.RETREAT, en: 'Fall back! FALL BACK TO THE MOUNTAINS!', zh: '撤！全军撤回山里！',
    parts: [phr(0, 'Fall back!', '撤！'), phr(1.5, 'FALL BACK TO THE MOUNTAINS!', '全军撤回山里！')] },
];
