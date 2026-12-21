import { sequence } from '../../../../cineShots.js';

// Clip 3 (I.2 The Dawn Host, B-07, 2026-12-18, the full order): the battle of Yan re-made on the hammer-and-anvil test (yanBattle/). The test's world runs at the
// test's own second of each shot: `win` is where in the test's clock a shot starts and `rate` how fast it runs there (1 = the test's own speed). Before the test's 7.4 s
// nobody on the field has moved (S01-S04), so the clip's own shots stand in the test's standing seconds and the test's four shots run at their own seconds.
// The takes set the lines: ep3-qi 6.18 s ("Azure banners..." 0-1.29, "and the Emperor's crimson standard!" 2.35-4.41, "Qi came!" 5.26-6.18),
// ep3-shock-line 4.49 s ("Impossible!" 0-1.25, "Form an axe-wall!" 1.60-3.05, "Hold the line!" 3.28-4.45; B-08 2026-12-18, it replaces ep3-shock: no time moves).
//   0.00 freeze     the Chief and his man in the breach: the horn (FACIAL S1)            2.40 turn      the raider host turns about from the gate (from over the keep)
//   5.20 dawn       the light breaks: Qi's whole host on the field (over the raiders)    8.40 plan      T S01, both hosts from high above
//  11.10 aaronShade over Aaron's shoulder, his hand to his brow (ARM G5), ep3-qi       13.60 aaronFace  his face: "Qi came!"
//  17.90 heroLow    Haldor before his centre, the banners (CAMERA S4)                 19.90 haldorFace T S02          20.90 ping   the buckle catches the sun
//  21.70 order      T S03, the sword up, the four answer, the centre's swords         23.70 chiefShock the Chief: "Impossible!"
//  25.30 chief      T S04, his axe up, the boards                                       27.00 axeWall  the raider host, boards up, the keep behind (from over Qi)   28.40 end
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name           len   win    rate
export const parts = [
  ['freeze', 2.4, .25, 1], ['turn', 2.8, .2, .85], ['dawn', 3.2, .2, .76], ['plan', 2.7, 0, 1],
  ['aaronShade', 2.5, .3, .95], ['aaronFace', 4.3, .3, .7], ['heroLow', 2.0, .5, 1], ['haldorFace', 1.0, 2.7, 1],
  ['ping', .8, 2.75, 1], ['order', 2.0, 3.7, 1], ['chiefShock', 1.6, .7, 1], ['chief', 1.7, 5.7, 1], ['axeWall', 1.4, 6.56, .6],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The test's second for the clip's second t. */
export const mOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate; };
/** The test shot each clip shot copies (the plan's T ids); the clip's own shots name theirs in ANNOTATED_STORY.md. */
export const T_SHOT = { plan: 'plan', haldorFace: 'haldorFace', order: 'order', chief: 'chief' };
export const E = {
  HORN: 0, FREEZE: .3, FREEZE_B: .8,        // the horn on the cut; the Chief's eyes, then his head; his man a beat later
  TURN0: S.turn + .25,                       // the host turns about, each man in his own time (about 2 s)
  DAWN0: S.dawn + .35, DAWN1: S.dawn + 1.95, // the light comes up
  SHADE: S.aaronShade + .1, SHADE_HOLD: 145, // Aaron's hand to his brow (up 11 frames later), held, down
  QI: S.aaronShade + .3,
  PING: S.ping + .25,
  ORDER: S.order + (4.367 - 3.7),            // the sword straight up (the test's 4.367)
  SHOCK: S.chiefShock + .15,
  AXE: S.chief + (6.40 - 5.7),               // the axe straight up (the test's 6.40)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-qi', who: 'aaron', face: 'aaron', start: E.QI, en: 'Azure banners... and the Emperor\u2019s crimson standard! Qi came!', zh: '青旗……还有周天子的赤旗！齐国来了！',
    parts: [phr(0, 'Azure banners...', '青旗……'), phr(2.35, 'and the Emperor\u2019s crimson standard!', '还有周天子的赤旗！'), phr(5.26, 'Qi came!', '齐国来了！')] },
  { id: 'ep3-shock-line', who: 'chief', face: 'chief', start: E.SHOCK, en: 'Impossible! Form an axe-wall! Hold the line!', zh: '不可能！结斧阵！守住阵线！',
    parts: [phr(0, 'Impossible!', '不可能！'), phr(1.6, 'Form an axe-wall!', '结斧阵！'), phr(3.28, 'Hold the line!', '守住阵线！')] },
];
