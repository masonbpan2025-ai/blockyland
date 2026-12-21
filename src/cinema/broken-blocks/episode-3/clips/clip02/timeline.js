import { sequence } from '../../../../cineShots.js';

// Clip 2 (I.1 The Gate Breaks, B-10, 2026-12-18, the full order): the night at Yan's south gate, re-made on the Yan battle's world (yanBattle/: the hammer-and-anvil
// test's raider host, all 234, before the gate in the blizzard) and the archery test (clip02/archery.js, generated from skillTests/archeryMoves.js): S4 the volley
// in the rammers' boards, S7-S9 the champion through the kneeling line's arrows, S2 Aaron's slow arrow; episode 1's ram and gate (clip02/sets.js).
// `win` is where in the archery test's clock a shot starts and `rate` how fast it runs there (1 = the test's own speed; `slow` is S2's release again, 1/14).
// The takes set the lines: ep3-taunt 14.08 s ("Still waiting on your Emperor, little lord?" 0-4.1, the laugh 4.7-6.1, "Look around-your wall is ash," 6.2-10.3,
// "your gate is kindling, and nobody under heaven is coming!" 10.5-14.0); ep3-stand 8.06 s ("Then we hold this breach until the snow turns red!" 0-4.4,
// "Shields up-for Yan!" 5.45-8.0).
//   0.0 host     the whole raider host before the gate, the ram on the oak: the first blow          3.0 ram      the ram run at the gate: the second blow
//   5.4 sky      ARCH S4: the garrison on the wall looses down on the boards                         6.8 rain     ARCH S4: the boards take the arrows
//   8.6 peek     ARCH S4: over the rim                                                              9.9 chief    ARMY S2: the Chief's axe up and down, the order
//  12.3 burst    the third blow: the gate bursts in on Aaron and his guards                         14.9 comes   ARCH S7: the champion comes on (the host behind)
//  16.4 line     ARCH S7: the kneeling line in profile on the wall                                  17.8 through ARCH S7: through arrow after arrow
//  19.1 knee     ARCH S8: to his knees, and up                                                     20.5 draw    ARCH S2 draw (S9 last): Aaron draws in the breach
//  21.5 slow     ARCH S2 slow: the release again, the lens pulling out                              23.3 falls   ARCH S2 hit2, S9 falls: he goes back, the axe flying
//  25.3 after    ARCH S9: the still ground                                                          26.5 chiefIn CAM S11: the snap onto the Chief striding up to the breach
//  29.5 tauntA   FACE S2: the Chief, "Still waiting on your Emperor, little lord?"  33.1 react FACE S3b: Aaron hears it   34.5 over    FACE S3a: over Aaron's shoulder, the laugh, "Look around"
//  40.2 tauntB   the Chief before his host: "...nobody under heaven is coming!"                     44.1 stand   FACE S3c, ARCH S1 again: Aaron, the next arrow nocked
//  49.6 lock     "Shields up-for Yan!": the guards' boards up                                       52.8 end     the breach from outside: the guards lock, the Chief and his man   55.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (round 02, 2026-12-19: `comes` from the test's own AT.comes, 21.633, so its first arrow lands in the shot; `knee` 0.3 s later in the
//  test so he is up again by the cut; `react`, FACE S3b, Aaron hearing the taunt, cut out of `tauntA`'s last 1.4 s: the lead's answer 1)
//            name       len    win      rate
export const parts = [
  ['host', 3.0, 12.4, .33], ['ram', 2.4, 14.25, .33], ['sky', 1.4, 15.05, .5], ['rain', 1.8, 15.55, 1], ['peek', 1.3, 17.55, 1], ['chief', 2.4, 18.9, .25], ['burst', 2.6, 19.5, .25],
  ['comes', 1.5, 21.633, 1], ['line', 1.4, 23.133, 1], ['through', 1.3, 24.533, 1], ['knee', 1.4, 26.133, 1], ['draw', 1.0, 27.35, .95], ['slow', 1.8, 28.25, .07],
  ['falls', 2.0, 28.38, 1], ['after', 1.2, 30.38, 1], ['chiefIn', 3.0, 31.58, 1], ['tauntA', 3.6, 34.58, 1], ['react', 1.4, 38.18, 1], ['over', 5.7, 39.58, 1], ['tauntB', 3.9, 45.28, 1],
  ['stand', 5.5, 49.18, 1], ['lock', 3.2, 54.68, 1], ['end', 2.2, 57.88, 1],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'yanGate', frames: fr(len) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, win: parts[i][2], rate: parts[i][3] }));
export const END = SHOTS.end, FRAMES = fr(END);
// (S.wide2: clip 4's flash of this clip's "nobody under heaven is coming!" reads the gate at S.wide2 + 2.4 = 20.2 s of the old clip's clock (clip04.js C2_FLASH):
//  kept at its old second so clip 4 draws the gate, its splinters and its snow as before; the new clip's own moment is tauntB)
export const S = { ...Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at])), wide2: 17.8 };
/** The archery test's second for the clip's second t. */
export const sOf = t => { const s = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0]; return s.win + Math.max(0, t - s.at) * s.rate; };
export const TAKE = { taunt: 14.08, stand: 8.06 };
export const E = {
  TOUCH: .2, BLOWS: [2.7, 5.2, 12.7],   // the ram's head on the oak (rolled in before the clip); its three blows (episode 1's ramKeys); the third bursts the gate (the leaves fling in over .5 s)
  ORDER: S.chief + .7,                  // the Chief's axe: up from low over 16 frames, held 13, down to his side (ARMY S2, orderMan)
  ROAR0: 12.9, ROAR1: 14.6,             // the host roars as the gate goes, weapons up, each man his own beat
  HAUL0: 14.9, HAUL1: 21.0,             // the ram hauled back 9 m from the gap (walked backwards by its four) to clip 3's mark, out of the arrows' reach
  CREW0: 21.3, CREW1: 22.6,             // the four step from behind it to its sides (clip 3's marks)
  AARON0: 15.4, AARON1: 17.2,           // Aaron walks up the passage from behind his guards to the breach (the captain's mark)
  CHIEF0: S.chiefIn - .5, CHIEF1: S.chiefIn + 2.85,    // the Chief strides up to the breach past his champion; his man and raiderB walk up with him
  SIDE_C0: 30.0, SIDE_C1: 36.5,          // raiderC comes up round the champion to his mark by the gate (clip 3's)
  TAUNT: 29.8, STAND: 44.4,
  NOCK: 45.6,                           // ARCH S1 `again`: the next arrow from the quiver onto the string, the bow low
  BOARDS: 50.0,                         // "Shields up": the guards' boards come up where they stand
  BACK0: 50.2, BACK1: 53.6,             // after the line Aaron steps back behind them, walked backwards (4.1 m)
  LOCK0: 52.6, LOCK1: 54.2,             // and they close up in the breach (clip 3's marks), the boards locked
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-taunt', who: 'chief', face: 'chief', start: E.TAUNT, en: 'Still waiting on your Emperor, little lord? Look around\u2014your wall is ash, your gate is kindling, and nobody under heaven is coming!', zh: '还在等你们天子发兵呢，小领主？睁眼看看——城墙已毁，城门已破，天下没有一个人会来救你！',
    parts: [phr(0, 'Still waiting on your Emperor, little lord?', '还在等你们天子发兵呢，小领主？'), phr(4.65, '', ''), phr(6.2, 'Look around\u2014your wall is ash,', '睁眼看看——城墙已毁，'), phr(10.5, 'your gate is kindling, and nobody under heaven is coming!', '城门已破，天下没有一个人会来救你！')] },
  { id: 'ep3-stand', who: 'aaron', face: 'aaron', start: E.STAND, en: 'Then we hold this breach until the snow turns red! Shields up\u2014for Yan!', zh: '那便血战到底！举盾——死守燕国！',
    parts: [phr(0, 'Then we hold this breach until the snow turns red!', '那便血战到底！'), phr(5.45, 'Shields up\u2014for Yan!', '举盾——死守燕国！')] },
];
