import { sequence } from '../../../../cineShots.js';

// Clip 21 (IV.4, "how do we lead this broken world?", the war room), the speed process, 2026-12-11. Goldport's war room as clip 10 builds it (its table, its map, its pins, its lamps), by morning. The real takes set the length:
// ha-awake 19.77 s and ga-pitch1 14.92 s, so the clip runs 38 s.
// PLAN (film seconds; the one table the clip is built from).
//   0-4.2 wide     a messenger walks in at the north door with a scroll; Haldor (no helmet: it lies on the table's corner) stares at the map, Galen beside him   ha-awake starts at 1.0 (to 20.77)
//   (B-28, CAMERA_SHOTS S12 flashes under "Two wars burned our gold": 1.5-1.8 fR Longspoon's rout, 1.8-2.1 fG the gallop back to the gate (clips/flashes/routs.js, shared with clip 18); wide2 2.1-4.2 the room again)
//   4.2-8.8 hal    Haldor's bare head, humbled ("Two wars burned our gold...")   8.8-11.6 gl   Galen listens ("brought half the realms to our door")   11.6-16.9 hal2   "I finally get it ... Brute force makes enemies."
//   16.9-21.4 pass "Tell me--how do we actually lead...": Haldor takes the wooden pointer off the table and hands it to Galen (arm-gestures pickUp, give; Galen's take)   ga-pitch1 starts at 21.5 (to 36.42)
//   21.4-25.3 mk   Galen sets Jin, Qin, Chu down on the map, a clack each as it lands (22.35, 23.15, 23.85), Haldor's eyes on each   25.3-30.0 ga1 Galen, crisp   30.0-33.0 hl Haldor listens
//   33.0-38.0 pt   "every neighbor unites": the pointer to the pins huddled round the giants (point from 33.0)
//   (2026-12-15, the pocket kit, the coordinator: the giants and the two held medium rows) under ha-awake p2 "yet giving back one strip of dirt brought half the realms to our door": hal ends at 6.8;
//   6.8-7.9 deeds   Haldor slams the deeds on Kestrel's altar, the slap on "dirt" (7.6; clip 20's `slam`)   7.9-9.0 envoys   the three envoys ride for Goldport's gate under their banners (clip 20's `gate1`); gl from 9.0
//   mk is cut by three 9-frame flashes, each on its realm's name on the frame its marker lands (CAMERA S12): fJin 22.33, fQin 23.17, fChu 23.87 (clip21/realms.js), mk2..mk4 the same lens between;
//   (no caption since 2026-12-16: clip 20 shows the realms' names first).   under ga-pitch1 p3 "...and ignore the Emperor": hl ends at 32.0; 32.0-33.0 chuKing   Chu's queen who crowned herself King before her host (clip 1's chuThree)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 1.5], ['fR', .3], ['fG', .3], ['wide2', 2.1], ['hal', 2.6], ['deeds', 1.1], ['envoys', 1.1], ['gl', 2.6], ['hal2', 5.3], ['pass', 4.5],
  ['mk', 28 / 30], ['fJin', .3], ['mk2', 16 / 30], ['fQin', .3], ['mk3', .4], ['fChu', .3], ['mk4', 34 / 30], ['ga1', 4.7], ['hl', 2.0], ['chuKing', 1.0], ['pt', 5.0]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'war', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { ha: 19.77, ga: 14.92 };     // the real takes (OpenRouter, 2026-12-11)
export const E = {
  HA: 1.0,                 // ha-awake starts (to 20.77)
  GA: 21.5,                // ga-pitch1 starts (to 36.42)
  PICK: 509 / 30,             // Haldor's left hand starts for the pointer (it is his from +.67 s = 17.6, on "Tell me")
  GIVE: 19.0,              // he holds it out (out at 19.37, let go at 20.03)
  TAKE: 587 / 30,             // Galen's right hand takes it (his from 20.1)
  LEFT: 20.8,              // Galen's left hand to his belt, then the markers
  JIN: 670 / 30, QIN: 695 / 30, CHU: 716 / 30,     // each marker lands (the names in ga-pitch1: +.85, +1.65, +2.35)
  POINT: 33.0,             // the pointer to the pins (the tip on them from 33.5, "every neighbor unites" at 33.8)
};
export const LINES = [
  { id: 'ha-awake', who: 'haldor', face: 'haldor', start: E.HA, en: 'Two wars burned our gold and left us bruised... yet giving back one strip of dirt brought half the realms to our door. I finally get it, Prime Minister Galen. Brute force makes enemies. Tell me—how do we actually lead this broken world?',
    parts: [{ at: 0, en: 'Two wars burned our gold and left us bruised...', zh: '连打两仗，劳民伤财、灰头土脸……' }, { at: 3.8, en: 'yet giving back one strip of dirt brought half the realms to our door.', zh: '可偏偏守信还了一块地，半个天下的诸侯反倒主动示好。' },
      { at: 10.6, en: 'I finally get it, Prime Minister Galen.', zh: '国相，寡人终于明白了。' }, { at: 13.35, en: 'Brute force makes enemies.', zh: '穷兵黩武只会树敌。' }, { at: 16.5, en: 'Tell me—how do we actually lead this broken world?', zh: '说吧——这失序的天下，究竟该怎么号令？' }] },
  { id: 'ga-pitch1', who: 'galen', face: 'galen', start: E.GA, en: 'Look at Jin, Qin, and Chu, my lord. They are giants—yet none can become Hegemon. Why? Because they flex brute force and ignore the Emperor, so every neighbor unites out of fear to block them.',
    parts: [{ at: 0, en: 'Look at Jin, Qin, and Chu, my lord.', zh: '您看晋、秦、楚，' }, { at: 4.15, en: 'They are giants—yet none can become Hegemon.', zh: '个个都是强国——却谁也成不了霸主。' },
      { at: 8.1, en: 'Why? Because they flex brute force and ignore the Emperor,', zh: '为什么？因为他们只顾逞强、不尊周王，' }, { at: 12.05, en: 'so every neighbor unites out of fear to block them.', zh: '天下诸侯人人畏惧，便联手防备他们。' }] },
];
