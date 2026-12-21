import { sequence } from '../../../../cineShots.js';

// Clip 12 (III.3, the two hosts at Longspoon; the re-made battle, 2026-12-12): the shots, the times of what happens, the lines. All of it is before Qi's first drum (the battle's clock: clip12/battle.js PT.drum1),
// so both hosts stand. The plan is clips/clip12/ANNOTATED_STORY.md.
// (round 05, 2026-12-14, the Opus builder: the shots before Bors's line re-cut as copies of test scenes; the plan's table in clip12/ANNOTATED_STORY.md, round 05)
//   0-3.0      wall    the Kill Zone from high behind Luvale's south wing, turning (Hammer and Anvil S01 `plan`)
//   3.0-5.0    line    three archers behind the stakes, nocked, the stakes going away (ARCHERY S7 shot 16 `line`)
//   5.0-7.2    faces   three of the wall, the boards braced low (Hammer and Anvil S04 `chief`'s five; CROWD S3)
//   7.2-9.2    hollow  the hidden horse in the hollow, riders low over the necks (HORSE_RIDING standing riders)
//   9.2-11.8   host    Qi's parade host: the pass along the horse, smeared, out and up (CROWD S1)
//   11.8-16.2  buckle  Haldor's face, then down to the buckle he polishes (Hammer and Anvil S02 `haldorFace`; framedShot)
//   16.5-25.45 ba-scout (8.95 s): b1 Bors squints at the wet ground; b2 what he sees: the neck, the mud, the silent wall; b3 the two of them, "Let me send scouts"
//   (B-28) 17.9-19.2 mud: under "thick mud ahead", low at Haldor's barded forefoot: it stamps, steps on and sinks into the wet clay, water standing in the print it left (HORSE_RIDING I `hooves`); b1b: Bors again
//   26.2-39.7  ha-drum1 (13.49 s): h1 Haldor laughs; h2 Bors, uneasy; h3 the golden sword thrown up and answered (Hammer and Anvil S03 `order`); drum (37.0-40.1): the great drum's drummer makes ready (DRUMMING S5/S6), clip 13 opens on his first blow
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ba: 8.952, ha: 13.493 };              // public/cinema-broken-e2/audio/manifest.json
const parts = [['wall', 3.0], ['line', 2.0], ['faces', 2.2], ['hollow', 2.0], ['host', 2.6], ['buckle', 4.4], ['b1', 1.7], ['mud', 1.3], ['b1b', 1.0], ['b2', 2.4], ['b3', 3.3], ['h1', 4.0], ['planks', 1.4], ['rabbit', 1.0], ['h2', 1.4], ['h3', 3.3], ['drum', 3.1]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
const BA = 16.5, HA = 26.2;
export const E = {
  BA, HA,
  POLISH: 8.2,              // Haldor's left hand is on the buckle from before he is first seen close; it leaves it as he laughs
  POLISH_END: HA + .2,
  RIDGE_N: BA + 1.3,        // Bors: the mud ahead (the line's first words), then the north ridge, the south ridge, and to his lord
  RIDGE_S: BA + 4.0, LORD: BA + 6.1,
  TURN: BA + 6.6,           // Haldor's head comes round to him
  LAUGH: HA + .2,           // "Scouts?!"
  PLANKS: HA + 2.0,         // "Against farmers hiding behind wooden planks?!"
  RABBITS: HA + 5.35,       // "Look at them shivering like rabbits!"
  SWORD: HA + 7.72,         // the golden sword goes up (it is up 10 frames later, on "Sound the war drums")
  SMASH: HA + 9.66,         // "smash straight through the center": the sword is pumped once
  BLOW: [8.5, 11.3, 14.3, 19.0, 23.6, 28.4, 32.2, 37.0],   // a horse blows (the two close horses in turn, and the host's)
  MUD: 18.35,               // (B-28) Haldor's horse stamps its fore hoof on into the clay, under "thick mud ahead"
  STAMP: [9.7, 13.1, 15.5, 17.9, 21.0, 24.6, 30.2, 33.2, 36.1, 38.6],   // a hoof stamps
};
// the captions (STORY_CONSISTENCY rule 16; CONTINUITY section 7): the battlefield on its first wide, before any line (the first starts at 16.5)
export const LABELS = [{ from: .1, to: 3.4, text: 'Longspoon · dawn  /  长勺 · 拂晓' }];
export const LINES = [
  { id: 'ba-scout', who: 'bors', face: 'bors', start: BA, en: "My lord, the valley narrows into thick mud ahead, and Luvale hasn't even lit a signal fire. Let me send scouts up the ridges first!",
    parts: [{ at: 0, en: 'My lord, the valley narrows into thick mud ahead,', zh: '君上，前方谷口狭窄、泥泞湿滑，' }, { at: 3.6, en: "and Luvale hasn't even lit a signal fire.", zh: '鲁军连烽火都不点，透着古怪。' }, { at: 6.2, en: 'Let me send scouts up the ridges first!', zh: '让臣先派斥候上山搜查吧！' }] },
  { id: 'ha-drum1', who: 'haldor', face: 'haldor', start: HA, en: 'Scouts?! Against farmers hiding behind wooden planks?! Look at them shivering like rabbits! Sound the war drums—smash straight through the center and sweep them off the earth!',
    parts: [{ at: 0, en: 'Scouts?! Against farmers hiding behind wooden planks?!', zh: '斥候？！对付躲在木板后面的庄稼汉还要派斥候？！' }, { at: 5.2, en: 'Look at them shivering like rabbits!', zh: '瞧他们吓得像群缩头兔子！' }, { at: 7.85, en: 'Sound the war drums—smash straight through the center and sweep them off the earth!', zh: '擂响战鼓——中军直接碾过去，把鲁军踏成平地！' }] },
];
