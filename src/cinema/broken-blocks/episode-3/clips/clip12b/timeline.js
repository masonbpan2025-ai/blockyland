import { sequence } from '../../../../cineShots.js';

// Clip 12b (II.4, the war room; B-41, 2026-12-28), the speed process; since 2026-12-28 on its recorded takes (voices.js): each shot is cut on the pauses in the takes.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['w1', 1.1], ['dr', 2.4], ['cf', 1.9], ['chu1', 1.2, 'chu'], ['cf2', .9],
  ['haA', 1.0], ['yan', 1.0, 'yan'], ['west', 1.3, 'west'], ['haB', 1.9], ['chu2', 1.1, 'chu'], ['haC', 3.0], ['two', 2.1],
  ['gaA', 2.9], ['std', 3.4], ['gaB', 2.8],
  ['ga1', 2.5], ['map1', 7.2], ['haD', 1.6], ['two2', 2.8],
  ['ga2', 4.6], ['haE', 1.9], ['map2', 5.0], ['ga3', 2.8],
  ['haF', 1.4], ['pins', 1.9], ['haG', 2.9], ['two3', 3.0], ['ga4', 2.5], ['end', 2.8]];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene: scene ?? 'war', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
export const E = {
  BANG: .7, KNEEL: 2.95,
  PAT: S.haC + .35,                                     // his hand on the dented buckle
  STD: S.std + 3.0,                                     // the Emperor's standard stands on the map ("Honor the Emperor")
  PUSH: [[S.map1 + .8, S.map1 + 2.1], [S.map1 + 3.0, S.map1 + 3.9], [S.map1 + 4.9, S.map1 + 6.2]],   // the emerald block: over Zephyrhold ("today"), over Sorrel ("tomorrow"), up to Qi's flag ("our gate")
  SWEEP: [S.map2 + 1.7, S.map2 + 4.4],                  // "and every lord marches behind us"
  BOW: S.end + .5,
};
const p = (at, en, zh) => ({ at, en, zh });
const line = (id, who, face, start, parts) => ({ id, who, face, start, en: parts.map(x => x.en).join(' '), zh: parts.map(x => x.zh).join(''), parts });
export const LINES = [
  line('ep3-zeph-help', 'courier', 'courier', 3.55, [p(0, 'Help! Chu is marching on Zephyrhold!', '救命啊！楚军正向郑国打来！')]),
  line('ep3-chu-hesitate', 'haldor', 'haldor', S.haA + .25, [p(0, 'First Yan. Then Westmarch.', '先是燕国，再是卫国，'), p(3.0, 'Now Zephyrhold wants us to fight Chu?', '如今郑国又要咱们去打楚国？'), p(6.0, 'Qi is a kingdom, not a charity!', '齐国是诸侯国，不是善堂！'), p(9.1, 'What do we get out of it?', '咱们到底图什么？')]),
  line('ep3-galen-slogan', 'galen', 'galen', S.gaA + .2, [p(0, 'Charity? My lord, this is the best bargain under heaven:', '善堂？君上，这是天底下最划算的买卖：'), p(5.6, 'Honor the Emperor, Repel the Raiders!', '尊王攘夷！')]),
  line('ep3-galen-safety', 'galen', 'galen', S.ga1 + .1, [p(0, 'First, safety.', '其一，保自己。'), p(2.7, 'Chu swallows Zephyrhold today, Sorrel tomorrow, and next year it is at our gate.', '楚国今日吞郑，明日吞宋，明年就到咱们家门口。'), p(9.8, 'Better stop it there with friends than here alone.', '与其将来在家门口独自挨打，不如现在跟朋友一起，把它挡在外头。')]),
  line('ep3-galen-power', 'galen', 'galen', S.ga2 + .1, [p(0, 'Second, power.', '其二，得人心。'), p(2.8, 'March for ourselves, and we are bullies.', '为自己出兵，咱们就是恶霸；'), p(6.4, 'March for the Emperor, and every lord marches behind us, and guards our trade roads.', '为天子出兵，诸侯都跟在咱们后头，还替咱们守着商路。')]),
  line('ep3-hal-grin', 'haldor', 'haldor', S.haF + .1, [p(0, 'So Yan, Westmarch, Luvale...', '原来救燕、救卫、守鲁国的约……'), p(3.7, 'we were not just being nice.', '不光是做好人，'), p(6.2, 'We were making friends to face Chu!', '是在攒朋友，一起对付楚国！')]),
  line('ep3-galen-pays', 'galen', 'galen', S.ga4 + .3, [p(0, 'It was right, my lord.', '这事本来就该做，君上。'), p(2.6, 'And it pays.', '而且，还很划算。')]),
];
