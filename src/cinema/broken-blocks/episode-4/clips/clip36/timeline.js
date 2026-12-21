import { sequence } from '../../../../cineShots.js';

// Clip 36 (V.2b, Earthmound's balcony at dusk, 632 BC: "Nineteen years in the dirt", the walk into the lantern light, the end cards), the speed process, 2026-12-20: the shots, the times of what happens, the lines.
// Voices (public/cinema-broken-e4/audio, their own envelopes): ep4-lesson2 3.26 s (Hugh, Sadaltager): "And what kept you standing, my lord?"; ep4-lesson3 26.06 s (Caspian, Alnilam): "Nineteen years in the dirt." 0-2.3;
// "Hardship didn't break us" 3.5-5.2; "it taught us patience," 5.8-6.9; "showed us who was truly loyal," 7.4-9.4 ("who was truly loyal" about 8.5-9.4); "and made our word worth more than gold." 10.3-12.8; "Real strength isn't born on a soft throne." 13.9-17.1;
// "It's forged in the storm," 17.8-19.9; "proven by keeping your promises," 20.0-21.5 ("keeping your promises" from about 20.6); "and kept alive by never forgetting where you came from." 22.4-26.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { hu: 3.26, lesson3: 26.06 };
const HU = .3, L3 = 4.3;                         // the voices' starts
const parts = [
  ['hu', 3.9],                 // FACE S3d (the smile cut-in): Hugh, smiling softly, beside his nephew: "And what kept you standing, my lord?"
  ['a1', 4.0],                 // CAM S14: the tilted close-up pushing in on Caspian, looking out over the darkening plains: "Nineteen years in the dirt. Hardship didn't break us..."
  ['a2', 4.9],  // "... it taught us patience, showed us who was truly loyal"
  ['fl1', 9 / FPS],            // FLASH (CAM S12): Jorah handing over the bread (clip 9), under "who was truly loyal"
  ['a3', 5.4],                 // "and made our word worth more than gold. Real strength isn't born on a soft throne."
  ['a4', 6.4],                 // "It's forged in the storm, proven by"
  ['fl2', 9 / FPS],            // FLASH: the column marching back (clip 26), under "keeping your promises"
  ['a5', 5.4],                 // "... and kept alive by never forgetting where you came from."
  ['hand', 2.6],               // his hand rests on the block one last time
  ['walk', 5.4],               // he turns to his old friends and the three walk off into the lantern light
  ['ban', 2.4],                // Jin's banners stir over the darkening plains
  ['fade', .8],                // fade to black
  ['c1', 2.6],                 // the cards, in the episode's caption style (over black)
  ['c2', 5.0],
  ['c3', 2.6],
  ['c4', 3.2],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'em', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  HU, L3,
  FLASH1: S.fl1, FLASH2: S.fl2,
  PAT: S.hand + .35, LEAVE: S.walk - .1,        // the hand pats the block; it comes away as he turns
  WALK: S.walk + .2,
};
export const LINES = [
  { id: 'ep4-lesson2', who: 'hugh', start: HU, en: 'And what kept you standing, my lord?', zh: '那是什么让您一路走到今天的，君上？' },
  { id: 'ep4-lesson3', who: 'caspian', start: L3, en: 'Nineteen years in the dirt. Hardship didn\u2019t break us\u2014it taught us patience, showed us who was truly loyal, and made our word worth more than gold. Real strength isn\u2019t born on a soft throne. It\u2019s forged in the storm, proven by keeping your promises, and kept alive by never forgetting where you came from.',
    zh: '是这十九年在泥地里摸爬滚打的日子。苦难没有击垮咱们——它教会了咱们忍耐，看清了谁是真正的忠臣，也让咱们的诺言比黄金更重。真正的强大，从不是在安乐窝里享出来的——而是在风雨里熬出来、靠一诺千金立起来、更靠永不忘本守出来的。',
    parts: [{ at: 0, en: 'Nineteen years in the dirt.', zh: '是这十九年在泥地里摸爬滚打的日子。' },
      { at: 3.5, en: 'Hardship didn\u2019t break us\u2014', zh: '苦难没有击垮咱们——' }, { at: 5.8, en: 'it taught us patience, showed us who was truly loyal,', zh: '它教会了咱们忍耐，看清了谁是真正的忠臣，' }, { at: 10.3, en: 'and made our word worth more than gold.', zh: '也让咱们的诺言比黄金更重。' },
      { at: 13.9, en: 'Real strength isn\u2019t born on a soft throne.', zh: '真正的强大，从不是在安乐窝里享出来的——' },
      { at: 17.8, en: 'It\u2019s forged in the storm, proven by keeping your promises,', zh: '而是在风雨里熬出来、靠一诺千金立起来、' }, { at: 22.4, en: 'and kept alive by never forgetting where you came from.', zh: '更靠永不忘本守出来的。' }] },
];
