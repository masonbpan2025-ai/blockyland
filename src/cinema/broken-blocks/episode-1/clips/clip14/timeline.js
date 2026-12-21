import { sequence } from '../../../../cineShots.js';

export const FPS = 30, FRAMES = 1305, END = FRAMES / FPS;
const cuts = [
  ['campDusk', 0], ['brazierPair', 102], ['mordrekStares', 198], ['oathFace', 306], ['oathWide', 456],
  ['toDoor', 594], ['flint', 720], ['doorFull', 786], ['walkersOut', 870], ['vexAhl', 930],
  ['stream', 1038], ['mareRises', 1122], ['noTurn', 1230],
];
export const SHOTS = sequence(0, cuts.map(([name, at], i) => ({
  name, scene: 'ash', frames: (cuts[i + 1]?.[1] ?? FRAMES) - at,
})), { fps: FPS });
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  QUEEN: .8, TURN: 10.0, OATH: 10.45, OATH_END: 19.9, WALK: 20.1, DOOR: 20.45, KNEEL: 23.1,
  STRIKE1: 24.6, STRIKE2: 24.95, FILL: 25.25, LEAVE: 25.1, OUT: 27.2, VEX_OUT: 29.0, VOID: 31.0, RISE: 37.4,
};
export const LINES = [
  { id: 'n-queen', start: E.QUEEN, en: 'Outraged by his daughter’s disgrace, Queen Maren’s father Lord Mordrek swore vengeance at the world’s edge.',
    zh: '因爱女受辱、外孙被废，申后之父申侯在世界尽头立下复仇之誓。' },
  { id: 'mordrek-oath', face: 'mordrek', start: E.OATH, en: 'You dishonored my house and stole my grandson’s crown. Now let the dark take yours!',
    zh: '你羞辱我族、夺我外孙王储之位。现在，让黑暗来收走你的王冠吧！' },
  { id: 'n-door', start: E.DOOR, en: 'Allying with the outer Shadow Raiders, he unlocked the Obsidian Door—awakening Vex-Ahl’s host!',
    zh: '他联合关外犬戎，打开了黑曜石之门——唤醒了犬戎王的大军！' },
  { id: 'void-take', face: 'vexAhl', start: E.VOID, en: 'The surface crowns have grown soft. Take the Citadel!',
    zh: '地表的王冠已经腐朽。踏平镐京！' },
];
