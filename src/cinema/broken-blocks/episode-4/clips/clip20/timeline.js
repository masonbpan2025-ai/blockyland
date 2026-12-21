import { sequence } from '../../../../cineShots.js';

// Clip 20 (III.1c, Copper Keep's hall by day: the rewards, Jorah's empty place, the window, 633 BC), the speed process, 2026-12-20: the shots, the times of what happens, the two lines. Voices (public/cinema-broken-e4/audio/manifest.json, clip02/takeParts.mjs gap 3):
// ep4-hugh-jorah 9.33 s: "Jorah took nothing, my lord." 0.02-2.42; "He's gone to the mountains with his mother." 3.10-5.16; "He says the road was its own reward." 6.16-9.22
// ep4-ca-jorah 7.32 s: "Then the mountain is his." 0.02-1.64; "Let it carry his name, so I never forget I gave him nothing." 2.20-7.20
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { hugh: 9.33, ca: 7.32 };
const parts = [
  ['wide', 3.0],       // the hall by day: the companions in a line, one place empty, Caspian before Hugh with the reward in his hand; the window's light and its dust (FACE S5: every face its own)
  ['giveHugh', 2.8],   // INSERT: the emerald from Caspian's hand to Hugh's (ARM G6-G7), from the west, away from his giving hand
  ['hughF', 1.2],      // Hugh's face, moved (Caspian steps along to Xavier)
  ['giveX', 3.0],      // INSERT: the sword to Xavier
  ['xavF', 1.0],       // Xavier's face, proud
  ['toGap', 2.2],      // Caspian walks on along the line, the third reward still in his hand
  ['gap', 2.2],        // he stops before the empty place: the gap in the line, the dust in the light (held)
  ['hughA', 3.1],      // "Jorah took nothing, my lord."
  ['path', 2.4],       // CUTAWAY under "gone to the mountains with his mother": the far mountain path at dawn, two small figures climbing
  ['hughB', 4.3],      // "He says the road was its own reward."
  ['casReact', 2.0],   // Caspian's reaction held (FACE S3b), seen through the empty place; then he turns
  ['walkW', 2.6],      // he walks to the window, through the light
  ['winA', 2.2],       // he reaches the sill
  ['winB', 2.9],       // the hand over his eyes (ARM G5), the tilted push-in begins (CAMERA S14): "Then the mountain is his."
  ['mtn', 3.3],        // what he sees: the far blue mountains through the opening
  ['faceEnd', 3.2],    // his face again, the push-in still going: "...I gave him nothing." (end)
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'hall', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_H = S.hughA + .35, L_C = S.winB + .9;               // the two lines start
export const E = {
  G1: S.giveHugh + .15, T1: S.giveHugh + .5,                       // the emerald held out; Hugh's hand comes to it
  G2: S.giveX + .15, T2: S.giveX + .5,                             // the sword
  WALK1: [S.hughF + .1, S.hughF + 1.1], WALK2: [S.xavF + .7, S.toGap + 1.2],
  WALKW: [S.casReact + 2.0, S.winA + .7],                          // to the window, arriving at the sill
  SHADE: S.winA + .9,                                              // the hand goes up
  PUT: S.walkW - .2,                                               // the third reward put away (in the cut)
  L_H, L_C,
};
export const LINES = [
  { id: 'ep4-hugh-jorah', who: 'hugh', face: 'hugh', start: L_H, en: 'Jorah took nothing, my lord. He\u2019s gone to the mountains with his mother. He says the road was its own reward.', zh: '介子推什么都没要，君上。他背着老母上山去了。他说，追随您走这一路，本身就是赏赐。',
    parts: [{ at: 0, en: 'Jorah took nothing, my lord.', zh: '介子推什么都没要，君上。' }, { at: 3.0, en: 'He\u2019s gone to the mountains with his mother.', zh: '他背着老母上山去了。' }, { at: 6.1, en: 'He says the road was its own reward.', zh: '他说，追随您走这一路，本身就是赏赐。' }] },
  { id: 'ep4-ca-jorah', who: 'caspian', face: 'caspian', start: L_C, en: 'Then the mountain is his. Let it carry his name, so I never forget I gave him nothing.', zh: '那就把那座山封给他。让山记住他的名字，也让我永远记住，我欠他的。',
    parts: [{ at: 0, en: 'Then the mountain is his.', zh: '那就把那座山封给他。' }, { at: 2.15, en: 'Let it carry his name, so I never forget I gave him nothing.', zh: '让山记住他的名字，也让我永远记住，我欠他的。' }] },
];
