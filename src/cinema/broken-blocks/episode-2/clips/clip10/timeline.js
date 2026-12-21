import { sequence } from '../../../../cineShots.js';
import { MURDER } from '../flashes/murderTimes.js';

// Clip 10 (III.1, "crush Luvale flat"), the speed process, 2026-12-10: the shots, the times of what happens, the lines. The war room of Goldport the next morning (daylight through its windows).
// PLAN (film seconds; the one table the clip is built from). Haldor in gilded armour with the dented buckle, Galen in his plain robe, the carved map on its table (src/maps.js's map).
//   0-3.4     wide: Haldor struts round the map table (the helmet in his left hand); Galen stands at its south side
//   3.4-6.4   he stops, polishes the dent in his buckle; Galen winces
//   6.4-8.4   he sweeps Galen's markers off the map with one arm (they clatter to the floor), slams his golden helmet down on Luvale (8.4)
//   8.5-23.34 ha-lu (14.84 s)   24.2-51.37 ga-no-lu (27.17 s): Galen points at Jura, the realms, Luvale, Qi as he names them   51.9-65.2 ha-snort (13.3 s)
//   51.9-53.5 he snatches the helmet off the map and slams it on his head; he strides out (59.9-64.4); the doors bang open (64.4)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { hl: 14.841, gn: 27.166, hs: 13.3 };                               // public/cinema-broken-e2/audio/manifest.json
export const MARCH_LEN = 2.7;   // (B-28 follow-up 2026-12-15, the lead: Luvale's column marching, flashes/march.js, under 'march an army to put him on my throne': hl1 9.2-12.4 | march 12.4-15.1 | hl2 15.1-18.2: the same 9 s as hl1 + hl2 were)
export const LORDS_LEN = 2.4;   // (B-28 row 2, 2026-12-14: FACIAL_ACTING S5's lords, under 'every realm sees a bully'; hr2 41.8-43.1 | lords 43.1-45.5 | ga3 45.5-48.5: the same 6.7 s as hr2 + ga3 were)
const parts = [['wide', 3.4], ['buckle', 1.9], ['wince', 1.1], ['sweep', 1.6], ['slam', 1.2],
  ['hl1', 3.2], ['march', MARCH_LEN], ['hl2', 3.1], ['hl3', 5.8],
  ['ga1', 3.8], ['gaw1', 4.0], ['hr1', 2.4], ['ga2', 2.8], ['murder', MURDER.len], ['gaw2', 4.8 - MURDER.len],   // (B-28, 2026-12-14: under 'Xander murdered Luvale\'s duke without a reason', the shared flash, flashes/murder.js)
   ['hr2', 1.3], ['lords', LORDS_LEN], ['ga3', 5.4 - LORDS_LEN], ['ga4', 3.4],
  ['snatch', 2.1], ['helmet', 2.6], ['gh', 2.6], ['hw', 2.8], ['exit', 4.4]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  STRUT: 0,                 // Haldor walks round the table
  POL: 3.2,                 // he stops and polishes the dent (G.handOn on his own belt)
  WINCE: 4.6,               // Galen winces
  SW: 6.3,                  // the sweep begins (the hand is over the map's east edge by +.3)
  LIFT: 7.73,               // (B-30) both his hands have the helmet at the sides of his head and lift it off (the take-off's grip mark: S0 8.1 - 22 frames + 11 frames)
  SLAM: 8.4,                // the helmet lands on Luvale
  MARCH: 12.4,              // Luvale's column marching (flash), under 'march an army'
  HL: 8.5,                  // ha-lu starts (to +14.84)
  GN: 24.2,                 // ga-no-lu starts (to +27.17)
  P: [28.5, 30.2, 37.4, 40.1],   // Galen's four points: the realms (the whole map), Jura, Luvale, Qi
  LORDS: 43.1,              // the realms' lords, judging (flash)
  SNATCH: 51.95,            // Haldor's hand reaches for the helmet
  HS: 51.9,                 // ha-snort starts (to +13.3)
  GO: 59.9,                 // he strides to the doors
  THRU: 64.8,               // (B-28 row 4) the shove is over: he strides on through the doors
  DOORS: 64.4,              // the doors bang open
};
// captions (STORY_CONSISTENCY rule 16; CONTINUITY.md section 7): the room and the time jump, on the first sharp shot, clear of the first line (8.5)
export const LABELS = [
  { from: .1, to: 3.35, text: 'Goldport · the war room · spring, 684 BC  /  临淄 · 议事堂 · 公元前684年春' },
];
export const LINES = [
  { id: 'ha-lu', who: 'haldor', face: 'haldor', start: E.HL, en: 'Luvale dared shelter my rival brother Jasper and march an army to put him on my throne! Qi is rich, Qi is mighty—sound the horns, we march at dawn and crush Luvale flat!', zh: '鲁国竟敢收留公子纠，还出兵护送他来抢寡人的王位！齐国地大物博——吹号，明晨出兵，踏平鲁国！',
    parts: [{ at: 0, en: 'Luvale dared shelter my rival brother Jasper and march an army to put him on my throne!', zh: '鲁国竟敢收留公子纠，还出兵护送他来抢寡人的王位！' }, { at: 7.6, en: 'Qi is rich, Qi is mighty—sound the horns, we march at dawn and crush Luvale flat!', zh: '齐国地大物博——吹号，明晨出兵，踏平鲁国！' }] },
  { id: 'ga-no-lu', who: 'galen', face: 'galen', start: E.GN, en: "No, my lord. Sheltering exiled princes is common across every realm—Jura sheltered you the exact same way! Worse, you have zero moral high ground: Xander murdered Luvale's duke without a reason, and Qi never answered for it. Invade now and every realm sees a bully, not a leader. Step one is befriending our neighbors—Don't start a war!", zh: '不行，君上。诸侯收留流亡公子本是天下常理——莒国当初不也一样收留了您吗？更何况此战师出无名：齐襄公昔日无故谋害鲁君，齐国至今未给交代。此时伐鲁只会失尽人心。称霸第一步是亲邻国——不要发动战争！',
    parts: [{ at: 0, en: 'No, my lord. Sheltering exiled princes is common across every realm—', zh: '不行，君上。诸侯收留流亡公子本是天下常理——' },
      { at: 5.8, en: 'Jura sheltered you the exact same way! Worse, you have zero moral high ground:', zh: '莒国当初不也一样收留了您吗？更何况此战师出无名：' },
      { at: 12.5, en: "Xander murdered Luvale's duke without a reason, and Qi never answered for it.", zh: '齐襄公昔日无故谋害鲁君，齐国至今未给交代。' },
      { at: 17.9, en: 'Invade now and every realm sees a bully, not a leader.', zh: '此时伐鲁只会失尽人心。' },
      { at: 22.6, en: "Step one is befriending our neighbors—Don't start a war!", zh: '称霸第一步是亲邻国——不要发动战争！' }] },
  { id: 'ha-snort', who: 'haldor', face: 'haldor', start: E.HS, en: "Why do we need a moral high ground for war?! Ha! What does a bookworm know about glory?! Stay home and count your beans, Prime Minister Galen—watch how a real ruler wins a war!", zh: '打仗还需要道德高地？！哈哈！一介书生懂什么赫赫武功？！国相，你就留在家数豆子吧——看真正的君王怎么打胜仗！',
    parts: [{ at: 0, en: 'Why do we need a moral high ground for war?! Ha! What does a bookworm know about glory?!', zh: '打仗还需要道德高地？！哈哈！一介书生懂什么赫赫武功？！' }, { at: 6.6, en: 'Stay home and count your beans, Prime Minister Galen—watch how a real ruler wins a war!', zh: '国相，你就留在家数豆子吧——看真正的君王怎么打胜仗！' }] },
];
