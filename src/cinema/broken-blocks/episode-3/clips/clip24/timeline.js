import { sequence } from '../../../../cineShots.js';

// Clip 24 (row 20 of PLAN.md, IV.1c: the Covenant of Suncrown Bluff), builder A, 2026-12-17, at Suncrown Bluff (clip22/sets.js, imported unchanged). Galen steps to the great drum on the altar, takes up the mallet (DRUM S13) and
// strikes it once for each command of `ga-five` (23.16 s; DRUM S14's commander's strokes); at the first stroke the lords bow, hands together (ARM G20); at the commands the film cuts to what each names: the Heron
// (a 9-frame flash by the pocket kit, OPEN: the river of Suncrown stands in), the grain in the llamas' chests (a 9-frame flash at Stonehill's road), Sorin among the lords, Galen himself (FACE S5); "Swear!" and the six realms
// swear (`six-swear`, 4.44 s), the lords and the ring lift their swords to the sky (BODY S7 the salute, ARM G21, CROWD S3 `standThree`).
// PLAN (film seconds): the cut list is the list of `BOUNDS` below. The five strokes fall in the five pauses of `ga-five` (measured from the take: the commands end 15.05, 18.1, 20.85, 23.85, 27.65).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const BOUNDS = [['open', 0], ['drumA', 4.5], ['flashH', 12.9], ['drumB', 13.2], ['lordsB', 15.45], ['flashG', 15.9], ['lordsC', 16.2], ['drumC', 17.8], ['sorin', 18.95], ['drumD', 20.6], ['lordsD', 21.45], ['drumE', 23.6],
  ['galenF', 24.6], ['drumF', 27.4], ['galenS', 28.5], ['oathA', 29.5], ['oathB', 35.5], ['oathC', 38.5], ['end', 45.0], ['_', 50.0]];
export const parts = BOUNDS.slice(0, -1).map(([name, at], i) => [name, +(BOUNDS[i + 1][1] - at).toFixed(3)]);
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  WALK: .5,                     // Galen walks to the great drum
  TAKE: 2.7,                    // his right hand to the mallet on the skin (DRUM S13's take)
  VOICE_G: 6.0,                 // ga-five (23.16 s): "Seal the Covenant of Suncrown Bluff!" 0-3.6; "Five commands:" 4.55-5.95; river 6.9-9.05; grain 9.9-12.1; heir 12.95-14.85; concubine 15.45-17.85; minister 18.6-21.65; "Swear!" 22.5-23.16
  STROKES: [15.15, 18.2, 20.95, 23.95, 27.75],     // one stroke a command, in the pause after it
  BOW: 15.15,                   // the first stroke: the lords bow, hands together
  VOICE_S: 29.6,                // six-swear-b (5.97 s; B-31, 2026-12-21: "HAIL THE LEADER OF ALL LORDS"): "WE SWEAR!" .04-1.77, "HAIL THE LEADER OF ALL LORDS!" 2.38-5.83 (oathB now starts after it: 35.5)
  SWORDS: 29.75,                // the swords go to the sky
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ga-five', who: 'galen', face: 'galen', start: E.VOICE_G, en: 'Seal the Covenant of Suncrown Bluff! Five commands: Do not dam a neighbor’s river. Do not hoard grain in a famine. Do not cast aside an heir, do not raise a concubine above a wife, and do not punish a minister without cause. Swear!',
    parts: [phr(0, 'Seal the Covenant of Suncrown Bluff!', '刻石立誓！'), phr(4.55, 'Five commands:', '葵丘五命：'), phr(6.9, 'Do not dam a neighbor’s river.', '毋曲防，'), phr(9.9, 'Do not hoard grain in a famine.', '毋遏籴，'), phr(12.95, 'Do not cast aside an heir,', '毋易树子，'),
      phr(15.45, 'do not raise a concubine above a wife,', '毋以妾为妻，'), phr(18.6, 'and do not punish a minister without cause.', '毋擅罚大夫。'), phr(22.5, 'Swear!', '诸侯立誓！')],
    zh: '刻石立誓！葵丘五命：毋曲防，毋遏籴，毋易树子，毋以妾为妻，毋擅罚大夫。诸侯立誓！' },
  { id: 'six-swear-b', who: 'sixRealms', face: null, start: E.VOICE_S, en: 'WE SWEAR! HAIL THE LEADER OF ALL LORDS!', parts: [phr(0, 'WE SWEAR!', '我等立誓！'), phr(2.3, 'HAIL THE LEADER OF ALL LORDS!', '拜见诸侯之长！')], zh: '我等立誓！拜见诸侯之长！' },
];
