import { sequence } from '../../../../cineShots.js';

// Clip 12c (II.5, the call to the banners; B-41, 2026-12-28), the speed process; since 2026-12-28 on its recorded takes (voices.js).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['proc', 2.2, 'qi'], ['proc2', 3.5, 'qi'], ['chuM', 3.2, 'chu'], ['chuF', 3.0, 'chu'],
  ['letter', 1.9, 'luvale'], ['sword', 2.8, 'luvale'], ['west', 5.1, 'west'],
  ['jin', 1.8, 'jin'], ['tusk', 5.7, 'jin'], ['raise', 2.8, 'march'], ['column', 3.6, 'march']];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
export const E = {
  NOD: S.letter + 1.0, GIVE: S.sword + .35,
  CHEER: S.west + 2.9,
  SHRUG: S.jin + .35, AXE: S.tusk + 3.7,                 // "Count us in!"
  RAISE: i => S.raise + .25 + .28 * i,                  // the banners go up, one after another
};
const p = (at, en, zh) => ({ at, en, zh });
const line = (id, who, face, start, parts) => ({ id, who, face, start, en: parts.map(x => x.en).join(' '), zh: parts.map(x => x.zh).join(''), parts });
export const LINES = [
  line('ep3-call-raider', 'haldor', 'haldorArmour', .4, [p(0, 'Lords of the North!', '北方诸侯听着！'), p(2.0, 'The biggest raider of all is not in the snow.', '最大的强盗不在雪原，'), p(5.4, 'It sits in the southern swamps!', '就坐在南方的沼泽里！')]),
  line('ep3-call-banners', 'haldor', 'haldorArmour', S.chuF + .1, [p(0, 'Chu crowned itself King, kept back the Emperor’s tribute,', '楚国僭号称王，不贡天子，'), p(4.9, 'and now marches on our neighbors!', '如今又来侵犯咱们的邻邦！'), p(7.6, 'Raise your banners with Qi!', '诸侯们，与齐国一同举旗！')]),
  line('ep3-westmarch-answer', 'villagers', 'fam0', E.CHEER, [p(0, 'For Qi and the Emperor!', '为了齐国！为了天子！')]),
  line('ep3-tusker-permit', 'tusker', 'tusker', S.jin + 1.5, [p(0, 'Official permission to whack a giant?', '奉旨揍大个子？'), p(4.1, 'Count us in!', '算俺们一份！')]),
  line('ep3-call-slogan', 'haldor', 'haldorArmour', S.raise + .4, [p(0, 'Honor the Emperor! Repel the Raiders!', '尊王攘夷！')]),
];
