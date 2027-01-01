import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 13 (III.1 The Green Fog on the Heron River; B-10, 2026-12-18, the full order): the battle of Reedford, begun on the alliance-rush test's world (reedBattle/allyWorld.js)
// laid on the Reedford field (reedBattle/field.js). A shot is the test's own piece (`tid`: its lens, its figures, its crowd) at a battle second `s0` run at `rate`, or the
// clip's own (the ridge, the river), which stands the test's people where the story wants them: mode 'allies' (the coalition drawn up, Chu not yet landed), 'river' (nobody of
// the test's: the boats, the drummer, the dragon wading), 'chu' (Chu on the levee, from the test's `staff` second). The takes set the lines:
//   ga-reed-3 13.14 s: "Spymaster Vira!" 0.24-1.83; "Five realms stand here under Emperor Ilian's decree!" 2.41-6.16; "Halt your boats-" 6.54-7.76; "answer ... tribute potions!" 8.02-13.1 (the old take; ga-reed-3 joins the new phrase in at 8.2 s, 13.39 s)
//   vi-scoff-3 17.55 s: "Five little northern states ... shack?" 0-7.62; "Come take your potions yourselves!" 8.12-10.9; "Shamans-loose!" 11.47-12.03; "Vanguard-break their line" 12.38-14.13;
//                       "and throw them off the ridge!" 14.43-17.5
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name       len   mode      test piece   s0     rate
export const parts = [
  ['ridge',    3.0, 'allies', 'rollCall', -8.4, 1],   ['host',     3.4, 'allies', 'rollCall', -8.2, 1],   ['boats',    3.4, 'river', null, -23.0, 1], ['drummer', 1.0, 'river', null, -24.0, 1], ['drumSkin', .8, 'river', null, -23.0, 1], ['drummer2', 1.0, 'river', null, -22.2, 1], ['dragon',  3.0, 'river', null, -19.6, 1.4],
  ['chuHost',  2.8, 'chu',    'chuHost',  -13.0, 1],
  // the line of Galen (ga-reed-3), 13.14 s from E.GA
  ['galen1',   2.3, 'allies', 'rollCall', -8.0, 1],   ['levee',    4.0, 'allies', 'rollCall', -7.4, .85],  ['heroFace', 1.5, 'chu',    'heroFace', -4.6, 1],  ['galen2',   4.2, 'allies', 'rollCall', -7.6, 1],
  ['reeds',    .3,  'river', null, -22.0, 1],                         ['galen3',   .9,  'allies', 'rollCall', -7.4, 1],
  ['viraBrow', 1.8, 'chu',    'staff',    -8.6, 1],   ['staff',    1.0, 'chu',    'staff',    -9.5, 1],
  // the line of Vira (vi-scoff-3), 17.55 s from E.VI
  ['rollCall', 3.6, 'chu',    'rollCall', -8.4, 1],   ['viraA',    1.5, 'chu',    'staff',    -7.0, .6],  ['banners',  1.2, 'allies', 'rollCall', -7.4, 1],   ['viraA2',   1.3, 'chu',    'staff',    -5.38, .6], ['viraB',    1.3, 'chu',    'staff',    -6.0, .6],  ['reeds2',   1.0, 'river', null, -22.0, 1],   ['viraB2',   1.5, 'chu',    'staff',    -4.62, .6],  ['shamans',  1.1, 'chu',    'staff',    -4.6, .5],  ['vanguard', 1.6, 'chu',    'crest',    null, 1],
  ['order',    3.4, 'chu',    'order',    -1.9, .75],  ['tail',     .4,  'chu',    'order',    .65, .75],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => { const [, , mode, tid, s0, rate] = parts[i]; return { ...s, id: s.name, mode, tid, s0: s0 ?? -8.4, rate: rate ?? 1 }; });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  LOOSE: [.45, .55, .62, .71].map(d => S.rollCall + 11.47 + d),   // the four shamans' releases, after "Shamans—loose!" (vi-scoff-3 at 11.47)
  GA: S.galen1,                       // ga-reed-3 begins on the cut to Galen
  REEDS: S.galen1 + 12.0,             // "the sacred tribute potions": the 9-frame flash
  VI: S.rollCall,                     // vi-scoff-3 begins with the roll-call's pass
  SHAMANS: S.rollCall + 11.47,        // "Shamans-loose!"
  STAFF_UP: S.order,                  // the staff goes up on "and throw them off the ridge!"
  ROAR: S.order + 1.2,                // the dragon's roar (the test's -1.3, the shot at half speed)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ga-reed-3', who: 'galen', face: 'galen', start: E.GA, en: 'Spymaster Vira! Five realms stand here under Emperor Ilian\u2019s decree! Halt your boats\u2014answer for crowning yourselves King and withholding the sacred tribute potions!',
    zh: '楚使听着！五国之师奉周天子之命至此！立刻停船——交代楚国为何僭号称王、多年拒贡友谊药水！',
    parts: [phr(0, 'Spymaster Vira!', '楚使听着！'), phr(2.17, 'Five realms stand here under Emperor Ilian\u2019s decree!', '五国之师奉周天子之命至此！'), phr(6.3, 'Halt your boats\u2014', '立刻停船——'), phr(7.78, 'answer for crowning yourselves King and withholding the sacred tribute potions!', '交代楚国为何僭号称王、多年拒贡友谊药水！')] },
  { id: 'vi-scoff-3', who: 'vira', face: 'vira', start: E.VI, en: 'Five little northern states playing policeman for an Emperor in a wooden shack? Come take your potions yourselves! Shamans\u2014loose! Vanguard\u2014break their line and throw them off the ridge!',
    zh: '五个北方小国，替木殿里的周天子充大管家？想要药水，自己来拿！巫箭手——放箭！楚军先锋——踏碎联军大阵！',
    parts: [phr(0, 'Five little northern states playing policeman for an Emperor in a wooden shack?', '五个北方小国，替木殿里的周天子充大管家？'), phr(8.12, 'Come take your potions yourselves!', '想要药水，自己来拿！'), phr(11.47, 'Shamans\u2014loose!', '巫箭手——放箭！'), phr(12.38, 'Vanguard\u2014break their line', '楚军先锋——踏碎联军大阵！'), phr(14.43, 'and throw them off the ridge!', '把他们赶下山脊！')] },
];

// the drummer's strokes (60 bpm, an accent every fourth): the picture's mallet and the sound's DOOM are on these seconds
export const STRIKES = DR.humanize(DR.drumBeats([{ from: 0, to: END, bpm: 60, power: [.9, 1.05], hands: 'RL', accent: 4, accentBy: .3 }]), { seed: 5 });
