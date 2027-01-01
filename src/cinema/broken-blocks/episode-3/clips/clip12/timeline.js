import { sequence } from '../../../../cineShots.js';

// Clip 12 (row 11 of PLAN.md, II.3b: the rebuild montage at Stonehill; file number 12), the speed process, 2026-12-15. One place across many hours (clip 11's Stonehill, imported): the walls rise block by block (ARM G6-G7: a mason takes a block from the pile and sets it down), a block tossed up to the wall and caught in two hands (ARM G11),
// the oak beam (the ram, I-8) laid on the first walls and the roofs close, the families carry their bundles in as cast.html shows a carry (a fist at the hip, upright), Galen hands the elder the key of his new house (ARM G7) under `ep3-rebuild` with a FLASH of Westmarch's burning roofs under "Conquer a neighbor" (clip 9's roofsAt, camera and light),
// the cheer under `ep3-cheer` (BODY S3 and ARM G21, no two together), the celebration with Haldor and Qi's soldiers in quick shots, the last from above (CAMERA S3 `crowd`), golden hour (LOOK L1). 45.9 s.
// PLAN (film seconds): 0 walls | 6.0 set | 10.0 toss | 14.6 roofs | 19.6 bundles | 25.6 keyA (`ep3-rebuild` from 25.6) | 26.2 flash (9 frames) | 26.5 keyB | 29.1 key2 | 31.7 keyC | 34.1 cheer (`ep3-cheer` from 34.3) | 38.9 hail | 40.7 dance | 42.1 slap | 43.7 above | 45.9 (B-38: the celebration in quick shots, in place of a long view from above and a standing group)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['walls', 6.0], ['set', 4.0], ['toss', 4.6], ['roofs', 5.0], ['bundles', 6.0], ['keyA', .6], ['flash', 9 / FPS], ['keyB', 2.6], ['key2', 2.6], ['keyC', 2.4], ['cheer', 4.8], ['hail', 1.8], ['dance', 1.4], ['slap', 1.6], ['above', 2.2]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'stonehill', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  P1: S.walls + .6,             // the mason takes a block from the pile and sets it down (ARM G6-G7), three times
  P2: S.walls + 3.2,
  P3: S.set + .3,
  TOSS: S.toss + 1.0,           // the block tossed up to the wall (ARM G11)
  BEAM: S.roofs + .2,           // the oak beam is lying on the walls (the ram, I-8); the roof boards close from here
  REBUILD: S.keyA,              // ep3-rebuild (7.96 s): "Conquer a neighbor and you buy a rebellion." .02-2.74; "Rebuild a neighbor's home," 3.44-5.20; "and you buy an ally for life." 5.80-7.96
  KEY: S.key2 + .2,             // Galen holds out the key (ARM G7 give), the elder takes it
  CHEER: S.cheer + .2,          // ep3-cheer (4.36 s): "Long live Qi!" .24-1.76; "Long live Duke Haldor!" 2.32-4.34
  FLASH: S.flash,
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-rebuild', who: 'galen', face: 'galen', start: E.REBUILD, en: 'Conquer a neighbor and you buy a rebellion. Rebuild a neighbor’s home, and you buy an ally for life.',
    parts: [phr(.02, 'Conquer a neighbor and you buy a rebellion.', '吞并邻邦，买来的是反叛；'), phr(3.44, 'Rebuild a neighbor’s home,', '存亡继绝、重建家园，'), phr(5.80, 'and you buy an ally for life.', '买来的是一世盟友。')], zh: '吞并邻邦，买来的是反叛；存亡继绝、重建家园，买来的是一世盟友。' },
  { id: 'ep3-cheer', who: 'wmCrowd', face: 'v0', start: E.CHEER, en: 'Long live Qi! Long live Duke Haldor!',
    parts: [phr(.24, 'Long live Qi!', '齐国万岁！'), phr(2.32, 'Long live Duke Haldor!', '齐侯万岁！')], zh: '齐国万岁！齐侯万岁！' },
];
