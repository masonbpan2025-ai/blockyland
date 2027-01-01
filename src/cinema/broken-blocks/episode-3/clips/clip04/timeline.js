import { sequence } from '../../../../cineShots.js';

// Clip 4 (I.3a The Hammer and the Anvil, its first part; B-08, 2026-12-18: the approved split): Haldor's `ha-loose` before his centre, the hammer's roar, then the
// hammer-and-anvil test's S05-S11 at its own seconds (yanBattle/, as clip 3). `win` is where in the test's clock a shot starts and `rate` how fast it runs there.
// The test hides Haldor from its 5.70 to its last act, so the speech runs on the test's opening seconds, where he stands before his centre with his four (0.30-2.56,
// at a quarter speed: nobody there moves but in his idle; the world's env.early and env.haldorArm keep his guards by him and his sword levelled at the raiders, the
// test's LEVEL after the order). The roar runs on the hammer at the test's own speed (0.30-3.80: it stands until the joust); the raiders are in neither picture.
// The takes set the lines: ha-loose 9.01 s ("They laughed at the Emperor's name!" 0.2-2.6, "Now show them the steel of Qi!" 2.8-5.1, "For the Emperor—"
// 5.5-6.4, "for Yan—" 6.7-7.5, "CHARGE!" 7.8-8.9); ha-loose-roar 3.41 s ("HONOR THE EMPEROR!" 0.3-1.7, "CHARGE!" 2.2-3.2).
//   0.00 haldorA     Haldor before his centre, his sword levelled at the raiders: "They laughed at the Emperor's name!"
//   1.90 flash       9 frames: clip 2's `wide2`, the breach in the blizzard, the Chief and his raiders laughing (camera-shots S12's flash)
//   2.20 haldorB     Haldor again (the same lens)                                    3.00 haldorClose "Now show them the steel of Qi!"
//   5.60 haldorHero  from below, the banners over him: "For the Emperor—for Yan—CHARGE!"   9.40 roar  the hammer on the east wing: "HONOR THE EMPEROR! CHARGE!"
//  12.90 stepOff     T S05   13.90 archersReady T S06   15.50 firstVolley T S07   16.90 anvilMarch T S08   18.30 volleySky T S09   19.00 volleyLands T S10
//  20.60 peek        T S11                                                            21.40 end (the cut into clip 5's T S12)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const U0 = .3, SPEECH = .24, su = t => +(U0 + SPEECH * t).toFixed(3);   // (the speech's test second at clip second t)
//            name            len   win          rate
export const parts = [
  ['haldorA', 1.9, su(0), SPEECH], ['flash', .3, su(1.9), 0], ['haldorB', .8, su(2.2), SPEECH], ['haldorClose', 2.6, su(3.0), SPEECH], ['haldorHero', 3.8, su(5.6), SPEECH], ['roar', 3.5, .3, 1],
  ['stepOff', 1.0, 7.40, 1], ['archersReady', 1.6, 8.40, 1], ['firstVolley', 1.4, 10.00, 1], ['anvilMarch', 1.4, 11.40, 1], ['volleySky', .7, 12.80, 1],
  ['volleyLands', 1.6, 13.50, 1], ['peek', .8, 15.10, 1],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
for (const s of SHOTS) s.at = Math.round(s.at * FPS) / FPS;   // (the exact frame: rounded up, a cut came one frame after the battle's clock had moved on, and the men in front were gone for that frame)
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The test's second for the clip's second t. */
export const mOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate; };
/** The test shot each clip shot copies (the plan's T ids, S05-S11); the clip's own shots name theirs in ANNOTATED_STORY.md. */
export const T_SHOT = { stepOff: 'stepOff', archersReady: 'archersReady', firstVolley: 'firstVolley', anvilMarch: 'anvilMarch', volleySky: 'volleySky', volleyLands: 'volleyLands', peek: 'peek' };
export const E = {
  LOOSE: .3,                                  // ha-loose begins
  FLASH: S.flash,                             // under "...the Emperor's name!" (its words at 1.6-2.5 of the line, 1.9-2.8 here)
  ROAR: S.roar + .05,                         // the hammer's answer
  RELEASE: S.firstVolley + .62,               // the first arrow leaves (round 02, Opus m2: 16.12; the four go by 16.40)
  LAND: S.volleyLands + .3,                   // the volley comes down on the boards (the test's 13.8)
  DOWN: S.volleyLands + .85,                  // a man goes down
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ha-loose', who: 'haldorYoung', face: 'haldor', start: E.LOOSE, en: 'They laughed at the Emperor\u2019s name! Now show them the steel of Qi! For the Emperor\u2014for Yan\u2014CHARGE!', zh: '他们敢嘲笑周天子！今日便叫他们见识齐国的铁骑！尊王攘夷——全军冲锋！',
    parts: [phr(0, 'They laughed at the Emperor\u2019s name!', '他们敢嘲笑周天子！'), phr(2.70, 'Now show them the steel of Qi!', '今日便叫他们见识齐国的铁骑！'), phr(5.30, 'For the Emperor\u2014for Yan\u2014CHARGE!', '尊王攘夷——全军冲锋！')] },
  { id: 'ha-loose-roar', who: 'qiRiders', face: 'bors', start: E.ROAR, en: 'HONOR THE EMPEROR! CHARGE!', zh: '尊王攘夷！冲啊——！',
    parts: [phr(0, 'HONOR THE EMPEROR!', '尊王攘夷！'), phr(2.1, 'CHARGE!', '冲啊——！')] },
];
