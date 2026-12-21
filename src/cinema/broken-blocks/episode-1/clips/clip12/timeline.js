import { sequence } from '../../../../cineShots.js';

// Clip 12, round 03 (Claude, 2026-12-07): 22 shots, 45.0 s. The marks E are clip seconds; the sounds read them.
export const FPS = 30, FRAMES = 1350, END = FRAMES / FPS;
const cuts = [
  ['breakLoose', 0], ['chase', 81], ['snap', 135], ['circle', 159], ['squash', 177], ['pancake', 216],
  ['florinBacks', 254], ['teeter', 294], ['splash', 336], ['snort', 378], ['laughs', 423], ['whoop', 489],
  ['vesperBows', 564], ['chest', 609], ['ignis', 669], ['aaron', 792], ['aaronClose', 882], ['vira', 948],
  ['climbOut', 1035], ['armiesLeave', 1125], ['stillLaughing', 1206], ['bram', 1272],
];
export const SHOTS = sequence(0, cuts.map(([name, at], i) => ({
  name, scene: 'citadel', frames: (cuts[i + 1]?.[1] ?? FRAMES) - at,
})), { fps: FPS });
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CHAOS: .35, BOLT: 2.30, SNAP: 4.95, BACK: 6.20, SQUASH: 6.72, RISE: 7.32, PEEL: 7.62, CROAK: 8.10,
  SNARL: 8.55, EDGE: 9.80, WHOA: 9.95, TIP: 11.05, SPLASH: 11.80,
  SNORT: 12.95, UP: 14.12, WHOOP: 16.40, PRAISE: 17.45, POINT: 18.40, BOW: 19.05, GLINT: 19.75, CHEST: 21.35,
  IGNIS: 22.45, AARON: 26.55, VIRA: 31.80, CLIMB: 31.90, SLOSH: 32.02, SPIT: 34.75, LEAVE: 36.60, CACKLE: 40.00, CARD: 43.00,
};
export const LINES = [
  { id: 'n-chaos', start: E.CHAOS, en: 'Pandemonium broke loose. Wolves chased piglins, a ravager flattened a frog, and Lord Florin tumbled headfirst into the moat!',
    zh: '城门前彻底乱成一锅粥：雪狼追着猪灵满场跑，劫掠兽一脚踩扁了大青蛙，弗罗林领主一头栽进了护城河！' },
  { id: 's-laugh-3', face: 'selene', start: E.SNORT, en: 'Pff... hahahaha!', zh: '噗……哈哈哈哈！' },
  { id: 'k-laughed-2', face: 'emperor', start: E.PRAISE, en: 'She laughed! Chancellor Vesper, pay the thousand emeralds!', zh: '她笑了！虢石父，把那一千颗绿宝石拿来！' },
  { id: 'ignis-cold', face: 'ignis', start: E.IGNIS, en: 'He lit the war beacon... for a joke.', zh: '他点燃战火……就为了博她一笑。' },
  { id: 'aaron-snow-2', face: 'aaron', start: E.AARON, en: 'All night through the snow. For a laugh.', zh: '冒着风雪跑了一整夜。就为了一个笑话。' },
  { id: 'vira-remember', face: 'vira', start: E.VIRA, en: 'I will remember this.', zh: '这笔账，我记下了。' },
];
