import { sequence } from '../../../../cineShots.js';

// Clip 22 (row 18 of PLAN.md, IV.1a: The Grand Assembly, R42), the speed process, 2026-12-15, at Suncrown Bluff (clip22/sets.js: the bluff's three sandstone terraces, the wide steps south, the eight fire pillars with their banners, the Covenant Altar), a golden late afternoon.
// The banners snap on the pillars (the wind); the lords ride in at the foot and dismount, George first (HORSE S13 off, offClose); they climb the steps in a column, the lens coming down from high (CROWD S10-S12 marchCrane); the guards' ring stands round the plaza (CROWD S1 standArc: short, turning);
// the lords stand in a line at the top, every face its own (FACE S5); Haldor on the altar with Galen and Bors (FACE S6); the imperial fanfare; the Envoy climbs the central steps with the tray (I-10, walked); `ep3-ku-aaron` (12.19 s) with a flash of Yan's gate
// bursting (clip 2's own calls in Yan's place in this world); `ep3-ku-lucian` (13.69 s) with four flashes: Kestrel (episode 2's), Haldor before Qi's host at dawn (the new clip 3's; re-pointed 2026-12-18), the houses rising (clip 12's, a stand-in until it is built), Chu rowing away (clip 16's, a stand-in until it is built).
// PLAN (film seconds): 0 banners | 3.0 foot | 7.0 offClose | 9.5 climb | 16.5 ring | 19.5 line | 23.0 altar | 25.5 fanfare | 28.0 envoy | 33.5 aaronA (`ep3-ku-aaron` from 33.7) | 42.0 flashG | 42.3 aaronB | 46.0 luc0 (`ep3-ku-lucian` from 46.1) | 47.4 flashK | 47.7 luc1 | 48.2 flashQ | 48.5 luc2 | 50.4 flashH | 50.7 luc3 | 52.5 flashC | 52.8 luc4 | 56.0 lucEnd | 60.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['banners', 3.0], ['foot', 4.0], ['offClose', 2.5], ['climb', 7.0], ['ring', 3.0], ['line', 3.5], ['altar', 2.5], ['fanfare', 2.5], ['envoy', 5.5],
  ['aaronA', 8.5], ['flashG', .3], ['aaronB', 3.7], ['luc0', 1.4], ['flashK', .3], ['luc1', .5], ['flashQ', .3], ['luc2', 1.9], ['flashH', .3], ['luc3', 1.8], ['flashC', .3], ['luc4', 3.2], ['lucEnd', 4.0]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  ARRIVE: 4.2,                  // the four riders halt at the foot of the steps
  OFF_G: 5.2,                   // George swings down first (HORSE S13 off)
  OFF_L: 5.9,                   // Lucian, then Corin, then Aaron (the last two inside offClose)
  OFF_C: 6.6,
  OFF_A: 7.3,
  CLIMB: 9.5,                   // the column starts up the steps
  FANFARE: S.fanfare + .1,      // the horns
  ENVOY: S.envoy - 1.0,         // the Envoy starts up the central steps
  VOICE_LA: 7.3,                // ep3-ku-lucian-a (4.35 s; B-16, 2026-12-20): "Steady, Corin." 0-1.1; "Today we climb with open hands." 1.9-4.33
  VOICE_C: 11.9,                // ep3-ku-corin (4.98 s): "My hands are open, my lord." 0-1.94; "It is my knees that argue." 3.17-4.83
  VOICE_T: 19.9,                // ep3-ku-tusker-b (3.86 s): "No swords at the gate?" 0-1.58; "Then who is guarding the roast?" 2.08-3.81
  VOICE_A: 33.7,                // ep3-ku-aaron (11.93 s; new words and take 2026-12-28, B-42): "All the realms standing on one cliff" 0-3.83; "without drawing a single sword" 4.63-6.96; "ten years ago" 8.23-9.31; "I would have called this a fairy tale" 9.83-11.8
  VOICE_L: 46.1,                // ep3-ku-lucian (13.69 s): "He kept his word at Kestrel," 0-1.77; "saved Yan from the snow," 2.02-3.5; "rebuilt Westmarch from ash," 3.99-5.58; "and threw Chu back across the Heron." 6.05-8.13; "Today, nobody is here out of fear" 8.88-11.34; "we are here by choice." 12.05-13.69
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-ku-lucian-a', who: 'lucian', face: 'lucian', start: E.VOICE_LA, to: 'corin', emotion: 'smile', after: 'calm', en: 'Steady, Corin. Today we climb with open hands.',
    parts: [phr(0, 'Steady, Corin.', '稳住，科林。'), phr(1.9, 'Today we climb with open hands.', '今日我们空着手上去。')], zh: '稳住，科林。今日我们空着手上去。' },
  { id: 'ep3-ku-corin', who: 'corin', face: 'corin', start: E.VOICE_C, to: 'lucian', emotion: 'calm', after: 'resolve', en: 'My hands are open, my lord. It is my knees that argue.',
    parts: [phr(0, 'My hands are open, my lord.', '手是空的，主公。'), phr(3.17, 'It is my knees that argue.', '吵架的是我的膝盖。')], zh: '手是空的，主公。吵架的是我的膝盖。' },
  { id: 'ep3-ku-tusker-b', who: 'tusker', face: 'tusker', start: E.VOICE_T, to: 'george', emotion: 'contempt', after: 'joy', en: 'No swords at the gate? Then who is guarding the roast?',
    parts: [phr(0, 'No swords at the gate?', '门口连把刀都没有？'), phr(2.08, 'Then who is guarding the roast?', '那烤肉谁看着？')], zh: '门口连把刀都没有？那烤肉谁看着？' },
  { id: 'ep3-ku-aaron', who: 'aaron', face: 'aaron', start: E.VOICE_A, en: 'All the realms standing on one cliff without drawing a single sword... ten years ago I would have called this a fairy tale.',
    parts: [phr(0, 'All the realms standing on one cliff', '天下诸侯同立一崖，'), phr(4.63, 'without drawing a single sword...', '竟未动一兵一卒……'), phr(8.23, 'ten years ago I would have called this a fairy tale.', '十年前，我绝不敢信天下真有今日。')], zh: '天下诸侯同立一崖，竟未动一兵一卒……十年前，我绝不敢信天下真有今日。' },
  { id: 'ep3-ku-lucian', who: 'lucian', face: 'lucian', start: E.VOICE_L, en: 'He kept his word at Kestrel, saved Yan from the snow, rebuilt Westmarch from ash, and threw Chu back across the Heron. Today, nobody is here out of fear—we are here by choice.',
    parts: [phr(0, 'He kept his word at Kestrel,', '柯地守信、'), phr(2.02, 'saved Yan from the snow,', '雪中救燕、'), phr(3.99, 'rebuilt Westmarch from ash,', '灰中复卫、'), phr(6.05, 'and threw Chu back across the Heron.', '召陵破楚。'), phr(8.88, 'Today, nobody is here out of fear—', '今日诸侯齐聚，不是畏惧齐国——'), phr(12.05, 'we are here by choice.', '是心服口服。')],
    zh: '柯地守信、雪中救燕、灰中复卫、召陵破楚。今日诸侯齐聚，不是畏惧齐国——是心服口服。' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
