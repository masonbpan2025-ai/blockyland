import { sequence } from '../../../../cineShots.js';

// Clip 28 (row 24 of PLAN.md, V.2b: Galen's deathbed, the third warning and the vow; file number 28), the speed process, 2026-12-17. Galen's sickroom (clip26/sickroom.js, clip 27's staging) in the rain at dusk, straight on from clip 27:
// `ep3-who3` (7.60 s) + a FLASH of Kaelen mounting to ride away while his parents wave, unanswered (HORSE S1 `getOn`, ARM G2 the big wave); `ep3-warn-ka` (14.23 s: coughing softly, shaking his head) + a FLASH of the three walked out of
// Goldport's front gate (clip 29 imports this staging: clip28/gateOut.js); `ep3-promise` (7.68 s, FACIAL S3c the firm reply, his hand tight on Galen's shoulder); Galen's last smile (CAMERA S14 `last`, pushed in on), his eyes close;
// the emerald slips from his fingers and falls (BODY `dropPath`, CAMERA S22 slow, `ep3-promise-sfx`: the click, then the silence); Haldor bows his head over the bed, his hands together (ARM G19). About 54.5 s (the PLAN's 55).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 1.5], ['lord1', 3.3], ['flashK', 9 / FPS], ['lord2', 4.4], ['galen1', 4.0], ['galen2', 4.9], ['flashG', 9 / FPS], ['galen3', 3.5], ['galen4', 2.0], ['lord3', 4.2], ['lord4', 3.5], ['smile', 4.5], ['emerald', 5.0], ['pray', 5.6], ['end', 7.5]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'sickroom', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  HAND: .0,                     // Haldor's hand is on Galen's shoulder (it lands in the first second: clip 27's end carried on)
  WHO3: S.lord1,                // ep3-who3 (7.60 s): "What about Kaelen?!" .04-1.04; "He left his own homeland and aging parents for fifteen years just to stand at my side!" 1.44-7.60
  WARN: S.galen1,               // ep3-warn-ka (14.23 s): "A man who forgets his own parents for power..." 0-4.14; "will forget you the second you fall." 4.84-7.58; "Drive all three out of Goldport, my lord." 9.12-12.64; "Promise me." 13.40-14.22
  PROMISE: S.lord3,             // ep3-promise (7.68 s): "I promise, Prime Minister Galen." .38-2.72; "I swear it" 4.16-5.02; "I'll banish all three tonight." 5.86-7.66
  FLASHK: S.flashK, FLASHG: S.flashG,
  SMILE: S.smile + .9,          // Galen's last, faint, bone-dry smile
  CLOSE: S.smile + 4.3,         // his eyes close (was S.smile + 3.4; moved after his last words, B-16 2026-12-20)
  VOICE_GD: S.smile + .9,       // ga-dry-b (3.83 s): "Forgive an old man" .25-2.19; "for being right." 2.52-3.44
  DROP: S.emerald + .9,         // the emerald slips from his fingers (BODY `dropPath`)
  LAND: S.emerald + .9 + 24 / FPS,   // slow motion: the fall takes 24 frames (CAMERA S22: the slow motion on the one small thing)
  OFF: S.pray - 1.4,            // Haldor's hand leaves the shoulder
  PRAY: S.pray - .2,            // the hands together (ARM G19)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ga-dry-b', who: 'galenSick', face: 'galen', start: E.VOICE_GD, to: 'haldor', emotion: 'smile', after: 'smile', en: 'Forgive an old man for being right.',
    parts: [phr(.25, 'Forgive an old man', '原谅老夫，'), phr(2.52, 'for being right.', '说中了。')], zh: '原谅老夫，说中了。' },
  { id: 'ep3-who3', who: 'haldorGrief', face: 'haldor', start: E.WHO3, en: 'What about Kaelen?! He left his own homeland and aging parents for fifteen years just to stand at my side!',
    parts: [phr(.04, 'What about Kaelen?!', '那开方总行吧？！'), phr(1.44, 'He left his own homeland and aging parents for fifteen years just to stand at my side!', '他抛下故国和年迈的父母，整整十五年守在寡人身边！')],
    zh: '那开方总行吧？！他抛下故国和年迈的父母，整整十五年守在寡人身边！' },
  { id: 'ep3-warn-ka', who: 'galenSick', face: 'galen', start: E.WARN, en: 'A man who forgets his own parents for power... will forget you the second you fall. Drive all three out of Goldport, my lord. Promise me.',
    parts: [phr(0, 'A man who forgets his own parents for power...', '为了权势连亲生父母都能忘掉的人……'), phr(4.84, 'will forget you the second you fall.', '您一倒下，他转眼就会忘了您。'), phr(9.12, 'Drive all three out of Goldport, my lord.', '把这三个人全赶出临淄，君上。'), phr(13.4, 'Promise me.', '答应我。')],
    zh: '为了权势连亲生父母都能忘掉的人……您一倒下，他转眼就会忘了您。把这三个人全赶出临淄，君上。答应我。' },
  { id: 'ep3-promise', who: 'haldorGrief', face: 'haldor', start: E.PROMISE, en: 'I promise, Prime Minister Galen. I swear it\u2014I\u2019ll banish all three tonight.',
    parts: [phr(.38, 'I promise, Prime Minister Galen.', '寡人答应你，国相。'), phr(4.16, 'I swear it\u2014', '我发誓——'), phr(5.86, 'I\u2019ll banish all three tonight.', '今晚就把他们三个全赶出去。')],
    zh: '寡人答应你，国相。我发誓——今晚就把他们三个全赶出去。' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
