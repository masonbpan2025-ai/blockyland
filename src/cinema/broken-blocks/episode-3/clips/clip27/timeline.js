import { sequence } from '../../../../cineShots.js';

// Clip 27 (row 23 of PLAN.md, V.2a: Galen's deathbed, the three warnings; file number 27), the speed process, 2026-12-15. Galen's sickroom (clip26/sickroom.js, imported unchanged) in the rain at dusk: Haldor kneels at the bed
// (POSES.kneelBeside), his hand on Galen's shoulder (ARM G17-G18 `handOn`), FACIAL_ACTING S9 (the old regent and the lord) and S3 (the exchange); four lines, each with a 9-frame FLASH (CAMERA S12):
// `ep3-who` (13.78 s) + Yorick lifting a block off his own roof (ARM G6 `pickUp`, I-5 run backwards); `ep3-warn-yo` (15.26 s) + the family under the open rafters in the rain (ARM G16 `cower`);
// `ep3-who2` (7.87 s) + Slythe at the palace door, by day then by night (BODY S1 idle); `ep3-warn-sl` (9.74 s) + the brick set into the doorway (clip 1's own calls). About 57 s (the PLAN's 55).
// PLAN (film seconds): 0 wide | 4.2 lord1 (`ep3-who` from 4.2, to 17.98) | 7.8 galenL | 11.2 lord2 | 15.3 flashY | 15.6 lord3 | 18.4 galen1 (`ep3-warn-yo` from 18.4, to 33.66) | 23.1 flashF | 23.4 galen2 | 27.8 hal2 | 31.0 galen3 |
//   34.1 lord4 (`ep3-who2` from 34.1, to 41.97) | 37.8 exch2 | 40.9 flashS1 (day) | 41.07 flashS2 (night) | 41.2 lord5 | 42.4 galen4 (`ep3-warn-sl` from 42.4, to 52.14) | 45.3 flashB | 45.6 galen5 | 48.6 hal3 | 52.5 end | 57.0.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 4.2], ['lord1', 3.6], ['galenL', 3.4], ['lord2', 4.1], ['flashY', 9 / FPS], ['lord3', 2.8], ['galen1', 4.7], ['flashF', 9 / FPS], ['galen2', 4.4], ['hal2', 3.2], ['galen3', 3.1],
  ['lord4', 3.7], ['exch2', 3.1], ['flashS1', 5 / FPS], ['flashS2', 4 / FPS], ['lord5', 1.2], ['galen4', 2.9], ['flashB', 9 / FPS], ['galen5', 3.0], ['hal3', 3.9], ['end', 4.5]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'sickroom', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  KNEEL: .3,                    // Haldor goes down on a knee at the bedside (the kneel takes 1.6 s)
  HAND: 2.0,                    // his hand lands on Galen's shoulder (ARM G17: handOn)
  WHO: S.lord1,                 // ep3-who (13.78 s): "Don't leave me now, Prime Minister Galen..." .26-3.70; "If you go, who can run Qi?" 4.14-6.88; "What about Yorick? He's so devoted, he tore down his own family's roof..." 7.74-13.76
  WARN1: S.galen1,              // ep3-warn-yo (15.26 s): "No." 0-.58; "A man who leaves his own family out in the rain for a bowl of soup..." 1.34-7.56; "will leave you out in the cold the second your pot runs dry." 8.54-15.26
  WHO2: S.lord4,                // ep3-who2 (7.87 s): "Then Slythe!" 0-1.3; "He sacrificed his own body just to serve inside my palace" 2.22-6.52; "day and night!" 6.86-7.86
  WARN2: S.galen4,              // ep3-warn-sl (9.74 s): "A man who shows zero mercy to himself..." .02-4.86; "will show zero mercy to you." 5.92-9.48
  FLASHY: S.flashY, FLASHF: S.flashF, FLASHS: S.flashS1, FLASHB: S.flashB,
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-who', who: 'haldorGrief', face: 'haldor', start: E.WHO, en: 'Don’t leave me now, Prime Minister Galen... If you go, who can run Qi? What about Yorick? He’s so devoted, he tore down his own family’s roof for firewood just to keep my midnight soup warm!',
    parts: [phr(.26, 'Don’t leave me now, Prime Minister Galen...', '别丢下寡人，国相……'), phr(4.14, 'If you go, who can run Qi?', '您要是走了，谁替我管齐国？'), phr(7.74, 'What about Yorick? He’s so devoted,', '易牙行不行？他忠心到……'), phr(10.5, 'he tore down his own family’s roof for firewood just to keep my midnight soup warm!', '连自家房顶都拆了当柴烧，只为替寡人温一碗夜宵汤！')],
    zh: '别丢下寡人，国相……您要是走了，谁替我管齐国？易牙行不行？他忠心到连自家房顶都拆了当柴烧，只为替寡人温一碗夜宵汤！' },
  { id: 'ep3-warn-yo', who: 'galenSick', face: 'galen', start: E.WARN1, en: 'No. A man who leaves his own family out in the rain for a bowl of soup... will leave you out in the cold the second your pot runs dry.',
    parts: [phr(0, 'No.', '不行。'), phr(1.34, 'A man who leaves his own family out in the rain for a bowl of soup...', '为了一碗汤连自家亲人都敢丢去淋雨的人……'), phr(8.54, 'will leave you out in the cold the second your pot runs dry.', '等您失势那天，他只会把您关在门外。')],
    zh: '不行。为了一碗汤连自家亲人都敢丢去淋雨的人……等您失势那天，他只会把您关在门外。' },
  { id: 'ep3-who2', who: 'haldorGrief', face: 'haldor', start: E.WHO2, en: 'Then Slythe! He sacrificed his own body just to serve inside my palace day and night!',
    parts: [phr(0, 'Then Slythe!', '那竖刁呢！'), phr(2.22, 'He sacrificed his own body just to serve inside my palace day and night!', '他连自己的身体都狠心残害，只为日夜守在宫里伺候寡人！')],
    zh: '那竖刁呢！他连自己的身体都狠心残害，只为日夜守在宫里伺候寡人！' },
  { id: 'ep3-warn-sl', who: 'galenSick', face: 'galen', start: E.WARN2, en: 'A man who shows zero mercy to himself... will show zero mercy to you.',
    parts: [phr(.02, 'A man who shows zero mercy to himself...', '连自己都下得去狠手的人……'), phr(5.92, 'will show zero mercy to you.', '对您只会更狠。')],
    zh: '连自己都下得去狠手的人……对您只会更狠。' },
];
