import { sequence } from '../../../../cineShots.js';

// Clip 17 (III.7, "Fluke!" and the war speedrun, about 34 s), the speed process, 2026-12-11. Smash-cut from Longspoon to Goldport's Gilded Throne Hall: Haldor, red mud caked on his gilded armour, storms in and throws his dented helmet
// across the floor; the court stands frozen, eyes down; he wipes the mud off his face and rages (ha-more); Galen's sharp warning with Haldor's answer on his face (ga-ruin). The war speedrun at Goldport's front gate (ha-again):
// out beside Sorrel's army, roaring, on the first half of the line; a whip-pan; the same gate and the same lens, and he gallops back, arrows in his shield and cape, Luvale's banners on his heels, on "Ow! Wait, why is Sorrel running away?!".
// PLAN (film seconds; the one table the clip is built from).
//   0-2.3 door     the hall's door, he storms in               2.3-4.1 helmet he throws it, it skids and clangs                  4.1-5.3 court the court, frozen, eyes down
//   5.3-8.7 rage   ha-more from 5.3, he wipes the mud off his face   8.7-11.7 rage2 wider, the court behind     11.7-15.0 rage3 "Raise taxes! Double the swords!"
//  (B-28) 29.7-30.4 hunt: over a Luvale horse-archer at the gallop behind Haldor (HORSE_RIDING III hunted), he draws and looses; Haldor looks back; back from 30.4: the arrow thuds into his shield on "Ow!"
//  15.0-19.4 galen ga-ruin from 15.1, Galen sharp               19.4-24.8 two the two-shot, Haldor's answer on his face
// (B-41, 2026-12-16: the war speedrun restaged on the user's note; STORY.md III.7 rewritten; clip17/ANNOTATED_STORY.md "Round B-41")
//  24.8-30.4 out    Goldport's gate: Qi's and Sorrel's hosts march out side by side under both banners, Haldor at their head (ha-again-out2 from 25.3)
//  30.4-32.0 hill   whip-pan to Chariot Hill (Luvale): the two camps apart, Luvale's riders fall on Sorrel's camp (caption 30.55-33.05)
//  32.0-33.6 rout   over the riders: Sorrel's host breaks and runs, its banners thrown down        33.6-34.3 hunt  the horse-archer behind Haldor looses
//  34.3-35.4 ow     the arrow in his shield, "Ow!" (ha-again-hill2 from 34.55)                         35.4-37.1 wait  over his shoulder at the rout: "Wait—why is Sorrel running away?!"
//  37.1-38.3 fall   Qi's host, left alone, falls back after Sorrel                                    38.3-41.1 back  whip-pan back to the same gate: he gallops in, arrows in shield and cape, the remains behind
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['door', 2.3], ['helmet', 1.8], ['court', 1.2], ['rage', 3.4], ['rage2', 3.0], ['rage3', 3.3], ['galen', .8], ['ruin', 1.5], ['galen2', 2.1], ['two', 5.4], ['out', 5.6], ['hill', 1.6], ['rout', 1.6], ['hunt', .7], ['ow', 1.1], ['wait', 1.7], ['fall', 1.2], ['back', 2.8]];
export const GATE_SHOTS = ['out', 'back'], HILL_SHOTS = ['hill', 'rout', 'hunt', 'ow', 'wait', 'fall'];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: GATE_SHOTS.includes(name) ? 'gate' : HILL_SHOTS.includes(name) ? 'hill' : 'hall', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { hm: 9.463, ga: 9.61, ha: 8.87, haOut: 5.25, haHill: 3.264 };   // (B-41: ha-again cut in two in its pause, 5.12-5.82 s: ha-again-out2 its first 5.25 s, ha-again-hill from 5.30 s)    // the real takes (OpenRouter, 2026-12-11)
export const E = {
  TH: 2.6,                 // his throwing arm starts (the helmet leaves the hand 17 frames on)
  HM: 5.3,                 // ha-more starts
  WIPE: 5.4,               // his left hand to his face
  GA: 15.1,                // ga-ruin starts
  HA: 25.3,                // ha-again starts ("back to Luvale!" ends 29.9; "Ow!" at 30.75, "Wait" at 31.75). (B-33: 0.2 s later, and `out` 0.2 s longer, so Sorrel's caption has 2.5 s before the line's first part changes; everything after moves with it)
  HA2: 34.55,              // (B-41) ha-again-hill2 starts (ha-again from 5.75 s): "Ow!" 0.10 s in, "Wait" 1.05, "why is Sorrel running away?!" 1.70-3.05; its parts start at 0, so no subtitle before "Ow!"
  OW: 34.65,
};
// the captions (STORY_CONSISTENCY rule 16; CONTINUITY section 7): Sorrel, a new realm, on its army's first sight behind Haldor at the gate
export const LABELS = [{ from: 25.15, to: 27.65, text: 'Sorrel · Qi\'s ally  /  宋国 · 齐之盟军' }, { from: 30.55, to: 33.05, text: 'Chariot Hill · Luvale  /  乘丘 · 鲁国' }];   // (B-41: the new place on its first sight)
export const LINES = [
  { id: 'ha-more', who: 'haldor', face: 'haldor', start: E.HM, en: "Fluke! Pure luck! My soldiers weren't trained enough and my army wasn't big enough! Raise taxes! Double the swords!",
    parts: [{ at: 0, en: 'Fluke! Pure luck!', zh: '意外！纯粹是运气！' }, { at: 2.65, en: "My soldiers weren't trained enough and my army wasn't big enough!", zh: '寡人的兵练得不够、人数太少！' }, { at: 7.25, en: 'Raise taxes! Double the swords!', zh: '加税！扩军！刀剑翻倍！' }] },
  { id: 'ga-ruin', who: 'galen', face: 'galen', start: E.GA, en: "Bleed your own farmers to fund reckless wars, my lord, and you won't conquer the world—you'll burn Qi down from the inside!",
    parts: [{ at: 0, en: 'Bleed your own farmers to fund reckless wars, my lord,', zh: '对内横征暴敛、对外穷兵黩武——' }, { at: 4.75, en: "and you won't conquer the world—", zh: '这不叫称霸，' }, { at: 6.8, en: "you'll burn Qi down from the inside!", zh: '这叫把自家江山往火坑里推！' }] },
  // (B-41) ha-again, cut in two at the "..." (the words unchanged): the first part at Goldport's gate, the second at Chariot Hill
  { id: 'ha-again-out2', who: 'haldor', face: 'haldor', start: E.HA, en: 'Sorrel marches with us this time—sound the horns, back to Luvale!',
    parts: [{ at: 0, en: 'Sorrel marches with us this time—', zh: '这回宋国跟咱们一起——' }, { at: 2.45, en: 'sound the horns, back to Luvale!', zh: '吹号，再伐鲁国！' }] },
  { id: 'ha-again-hill2', who: 'haldor', face: 'haldor', start: E.HA2, en: 'Ow! Wait—why is Sorrel running away?!',
    parts: [{ at: 0, en: 'Ow!', zh: '哎哟！' }, { at: 1.0, en: 'Wait—why is Sorrel running away?!', zh: '等等——宋军怎么先跑了？！' }] },
];
