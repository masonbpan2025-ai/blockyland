import { sequence } from '../../../../cineShots.js';

// Clip 25 (row 21 of PLAN.md, IV.2: the shadows at the feast), builder A, 2026-12-17, at Suncrown Bluff in the evening (clip22/sets.js, imported unchanged; the plaza in the blue night with its lamps, LOOK L4). Haldor sits at the high table; the three step in behind his chair
// as a line (BODY S1), Yorick sets the silver tray with the cooked chicken (ARM G7) and speaks `ep3-yo1`, Slythe hands the cup (ARM G7), Haldor drains it, wipes his mouth and sets it down (ARM G8-G10), Kaelen bows, hands together, lower than all (ARM G19),
// `ha-first` with a 9-frame FLASH of the red bow raised (clip 23's hero, by the pocket kit), Galen coughs, `ga-last` with a 9-frame FLASH of Haldor under the beam at Stonehill (clip 11's `under`, by the pocket kit); the end is CAM S1 `watch`: a slow push with the rack from Haldor to Galen.
// Voices measured from the takes: ep3-yo1 (12.39 s) "For the greatest Hegemon in history-" 0-3.05, "my finest glazed roast!" 3.6-6.05, "Even your dented gold buckle..." 6.85-12.1; ha-first (9.78 s) "Ha! Hear that...I am the first!" 0.2-7.35, "The first Hegemon of the age!" 7.6-9.6;
// ga-last (11.21 s) "You are, my lord." .25-1.85, "Just remember what made you first." 2.95-5.55, "It was never flattery-" 6.55-7.85, "and it was never the crown." 8.8-10.2.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const BOUNDS = [['open', 0], ['line', 4.0], ['tray', 8.0], ['cup', 11.6], ['drain', 14.0], ['down', 16.6], ['toast', 18.1], ['bow', 21.4], ['haldorF', 24.0], ['flashB', 27.6], ['haldorG', 27.9], ['cough', 31.0], ['galenF', 33.0], ['flashT', 36.4],
  ['galenG', 36.7], ['watch', 39.4], ['_', 55.0]];
export const parts = BOUNDS.slice(0, -1).map(([name, at], i) => [name, +(BOUNDS[i + 1][1] - at).toFixed(3)]);
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  STEP: 4.0,                    // the three walk in from the west (Yorick with the tray in both hands)
  TRAY: 8.0,                    // Yorick leaves the line for the table, the tray carried; it is set down at 10.5
  VOICE_Y: 8.5,                 // ep3-yo1 (12.39 s, to 20.9)
  CUP: 12.4,                    // Slythe holds the cup out (ARM G7)
  DRINK: 14.4,                  // Haldor's hand takes the cup and drains it (sound's cue; the gesture's own marks are logged at the build)
  BOW: 21.4,                    // Kaelen bows, hands together
  VOICE_H: 21.1,                // ha-first (10.22 s, to 31.3; new words and take 2026-12-28, B-42)
  COUGH: 31.4,                  // Galen coughs softly
  RACK: 49.2,                   // the focus is pulled from Haldor to Galen, 12 frames, inside `watch` (was 45.6; moved after Haldor's new answer, B-16 2026-12-20)
  VOICE_H0: .6,                 // ha-feast-a (7.69 s, to 8.3; new words and take 2026-12-28, B-42, its middle pause cut by .625 s): "All the lords bowed to me today." 0-3.17; "Tonight I could drink the river dry!" 3.42-7.23
  VOICE_H2: 44.6,               // ha-feast-b (5.2 s, to 49.8): "Cheer up, Prime Minister!" 0-1.48; "Tonight even the river drinks to Qi." 1.88-5.06
  VOICE_G: 33.0,                // ga-last (11.21 s, to 44.2)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ha-feast-a', who: 'haldor', face: 'haldor', start: E.VOICE_H0, to: 'galen', emotion: 'smile', after: 'joy', en: 'All the lords bowed to me today. Tonight I could drink the river dry!',
    parts: [phr(0, 'All the lords bowed to me today.', '今日诸侯都向寡人行礼。'), phr(3.47, 'Tonight I could drink the river dry!', '今夜，寡人能把这条河都喝干！')], zh: '今日诸侯都向寡人行礼。今夜，寡人能把这条河都喝干！' },
  { id: 'ha-feast-b', who: 'haldor', face: 'haldor', start: E.VOICE_H2, to: 'galen', emotion: 'smile', after: 'joy', en: 'Cheer up, Prime Minister! Tonight even the river drinks to Qi.',
    parts: [phr(0, 'Cheer up, Prime Minister!', '国相，高兴点！'), phr(1.88, 'Tonight even the river drinks to Qi.', '今夜连河水都在为齐国举杯。')], zh: '国相，高兴点！今夜连河水都在为齐国举杯。' },
  { id: 'ep3-yo1', who: 'yorick', face: 'yorick', start: E.VOICE_Y, en: 'For the greatest Hegemon in history—my finest glazed roast! Even your dented gold buckle outshines the sun tonight, my lord!',
    parts: [phr(0, 'For the greatest Hegemon in history—', '敬天下第一霸主——'), phr(3.6, 'my finest glazed roast!', '小人特制御膳！'), phr(6.85, 'Even your dented gold buckle outshines the sun tonight, my lord!', '今夜连君上您那块带钩，都比太阳还耀眼！')],
    zh: '敬天下第一霸主——小人特制御膳！今夜连君上您那块带钩，都比太阳还耀眼！' },
  { id: 'ha-first', who: 'haldor', face: 'haldor', start: E.VOICE_H, en: 'Ha! Hear that, Prime Minister Galen? All the lords, one alliance—I am the first! The first Hegemon of the age!',
    parts: [phr(.2, 'Ha! Hear that, Prime Minister Galen?', '哈！听见没，国相？'), phr(3.13, 'All the lords, one alliance—I am the first!', '诸侯会盟，天下一家——寡人是第一个！'), phr(7.81, 'The first Hegemon of the age!', '这个时代的第一个霸主！')],
    zh: '哈！听见没，国相？诸侯会盟，天下一家——寡人是第一个！这个时代的第一个霸主！' },
  { id: 'ga-last', who: 'galen', face: 'galen', start: E.VOICE_G, en: 'You are, my lord. Just remember what made you first. It was never flattery—and it was never the crown.',
    parts: [phr(.25, 'You are, my lord.', '您是，君上。'), phr(2.95, 'Just remember what made you first.', '请记住是什么让您成为第一。'), phr(6.55, 'It was never flattery—', '从来不是阿谀奉承——'), phr(8.8, 'and it was never the crown.', '也不是那顶冠。')],
    zh: '您是，君上。请记住是什么让您成为第一。从来不是阿谀奉承——也不是那顶冠。' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
