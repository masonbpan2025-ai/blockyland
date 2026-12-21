import { sequence } from '../../../../cineShots.js';

// Clip 25 (V.2, the courier at Goldport, the war room), the speed process, 2026-12-12. Clip 23's room as it ends (the standard and the azure banner side by side on the map, the helmet on its side, the emeralds and markers),
// with the war room's wealth (INVENTIONS I25-1: the game's armour stands in golden armour, the game's chests open with emeralds heaped).
// The real take sets the length: ga-yan 17.24 s, so the clip runs 29.9 s.
// PLAN (film seconds).
//   0-1.9 w1   the quiet of the room after clip 24's last ram boom: Haldor and Galen at the map, the armour stands and the chests round them   1.9-4.9 dr  the north door bangs open; the courier staggers three steps and falls
//   4.9-6.9 fl  he lies, his back heaving, the scroll held out   6.9-10.0 hs  Haldor steps to him, bends and takes the scroll, stands and turns back to the map reading   10.0-12.9 hr  Haldor's face: brows knit, a glance north on the map, a wince
//   12.3 ga-yan starts ("Now is the moment, my lord." ...); Galen steps beside Haldor   12.9-17.7 gs  Galen speaks   17.7-23.5 gb  the two banners, the pointer taps the crimson (on "the Emperor's name"), then the azure ("March north")
//   23.5-26.6 gm  the two men side by side   26.6-29.9 hf  Haldor's eyes rise to the banners on the last words (the grin is clip 26's)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (B-33, 2026-12-15, the captions-dialogue audit, AUDIT.md §B ga-yan, STORY_CONSISTENCY rule 15: Galen names what clip 24 showed and the map alone showed it. Two flashes of built scenes, CAMERA S12's
//  montage (a flash a phrase): under "East-Hollow only sent a prayer scroll" the Emperor in his wooden hall (clip 22's `emp`, clip22/seen.js, FACIAL S6), and under "and the raiders are laughing" clip 1's
//  raid (CROWD C1 chaseOver, clip01/flash.js). gs 4.8 -> 2.4 + emp 1.0 + gs2 1.4 (gs's lens) + raid 1.0; gb 5.8 -> 4.8 (its taps at TAP1 and TAP2 kept). Clip 24's own Chief and ram are not in this
//  clip's world: skipped, the map shows Yan)
// (B-46, 2026-12-17, the user: "here the Yan messenger said nothing" (hs, 0:07): the courier says ya-help2 KNEELING (the coordinator: a face-down man's face cannot be seen; D = 6.6 s added to the clip, 29.9 -> 36.5 s): Haldor waits at the rim until the line ends (12.32) and steps to him at 12.4, bends at 13.5, takes the scroll at 14.2; the courier goes forward onto his face only at 15.6. Two close-ups of his face carry the line:
//  `cf` 4.9-7.9 (the new 3.0 s: "Raiders from the north... they're attacking Yan!") before `fl` (Haldor's step to him, 2.0 s as before, now 7.9-9.9), and `cf2` 11.0-12.35 ("help us!"; the cut is on the voice's end so the subtitle ends with it), then `hs2` 12.35-13.0 (the same wide lens as hs: he goes forward onto his face, Haldor walks to the map) out of the old hs (3.1 -> 1.1 + 1.35 + .65);
//  every later time moves by D: Haldor's step and bend, the grab, Galen's step in, ga-yan and the taps)
export const D = 6.6;
export const parts = [['w1', 1.9], ['dr', 3.0], ['cf', 2.7], ['cf2', 2.5], ['cf3', 2.25], ['fl', 2.0], ['hs', 1.0], ['hs2', 1.25], ['hr', 2.9], ['gs', 2.4], ['emp', 1.0, 'hall'], ['gs2', 1.4], ['raid', .7, 'raid'], ['fChief', .3, 'chief'], ['gb', 3.3], ['fYan', .3, 'yan'], ['gb2', 1.2], ['gm', 3.1], ['hf', 3.3]];
// (B-34 follow-up, 2026-12-15, item 3: under "laughing" (the voice 18.15-18.6) a 9-frame flash of the Raider Chief laughing before his host on the snow before Yan's keep, clip25/chief.js;
//  the raid 1.0 -> .7 s, S.gb and the clip's length kept, no cue moves)
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene: scene ?? 'war', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { ga: 17.24, ya: 6.97 };     // the real take (OpenRouter, 2026-12-12)
const GA = 12.3 + D;
const YA = 5.35;               // the courier's line (B-46): a breath, then the words from 5.6, once he is down (FALL 4.35, flat at 4.83)
export const E = {
  GA,
  BANG: 1.75,             // the north door bangs open
  KNEEL: 4.35,            // (B-46 restaged: he drops onto his knees here, upright, and says ya-help2 kneeling; BODY_ACTING collapse kind 'knees', stay: true)
  FALL: 15.6,             // and goes forward onto his face only after "help us!" (the same collapse's second go; the slump 15.2, Haldor has the scroll, the voice ended at 12.32) -- was 4.35 (B-28: first a knee goes and he gets up, ARCHERY V through -> knee)             // the courier goes down (B-28: .4 s later: first a knee goes and he gets up, ARCHERY V through -> knee)
  YA,
  GRAB: 7.6 + D,              // Haldor's hand takes the scroll
  WALK: 10.9 + D,             // Galen steps beside Haldor
  TAP1: GA + 7.05,        // the pointer taps the crimson standard ("the Emperor's name")
  TAP2: GA + 9.3,         // and Qi's azure banner ("March north")
};
export const LINES = [
  { id: 'ya-help2', who: 'yanCourier', face: 'courier', start: YA, en: 'Raiders from the north... they’re attacking Yan! Please... help us!', zh: '北方的山戎……在攻打燕国！求求你们……救救我们！',
    parts: [{ at: 0, en: 'Raiders from the north...', zh: '北方的山戎……' }, { at: 1.5, en: 'they’re attacking Yan!', zh: '在攻打燕国！' }, { at: 2.95, en: 'Please...', zh: '求求你们……' }, { at: 4.85, en: 'help us!', zh: '救救我们！' }] },
  { id: 'ga-yan', who: 'galen', face: 'galen', start: GA, en: 'Now is the moment, my lord. East-Hollow only sent a prayer scroll, and the raiders are laughing at the Emperor’s name. March north to save Yan—and every realm under heaven will see that Honor the Emperor, Repel the Raiders is no empty slogan!',
    zh: '时候到了，君上。周天子只寄了空口祈福，山戎正肆无忌惮地嘲笑王室。此时北上救燕——天下诸侯便会亲眼看见，尊王攘夷绝非一句空话！',
    parts: [{ at: 0, en: 'Now is the moment, my lord.', zh: '时候到了，君上。' }, { at: 2.65, en: 'East-Hollow only sent a prayer scroll,', zh: '周天子只寄了空口祈福，' }, { at: 5.3, en: 'and the raiders are laughing at the Emperor’s name.', zh: '山戎正肆无忌惮地嘲笑王室。' },
      { at: 8.65, en: 'March north to save Yan—', zh: '此时北上救燕——' }, { at: 10.85, en: 'and every realm under heaven will see that', zh: '天下诸侯便会亲眼看见，' }, { at: 14.45, en: 'Honor the Emperor, Repel the Raiders is no empty slogan!', zh: '尊王攘夷绝非一句空话！' }] },
];
