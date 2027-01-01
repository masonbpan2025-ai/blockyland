import { sequence } from '../../../../cineShots.js';

// Clip 21 (III.6, "The Covenant of Reedford", PLAN row 17, R41), the speed process, 2026-12-17: the shots, the times of what happens, the lines. Reedford's bank after the battle: the five banners; Vira's boat mid-river; vi-wall with a cutaway to
// Fenwall's cliffs; ga-wall with Galen's point at the broken boards and three flashes; the silence, Vira's laugh; the treaty thrown, picked up and held to the banners; the swords on the boards; vi-yield; the end of the chapter.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e3/audio/manifest.json): vi-wall-2 16.807, ga-wall-3 17.962, vi-yield-3 10.51
export const TAKE = { wall: 16.807, ga: 17.962, yield: 10.51 };
// the phrases (seconds into each take, from its envelope): vi-wall "You won the bank, little merchant" .3-3.3 | "not the south!" 3.65-4.8 | "Chu still has Fenwall Ridge ... for a moat!" 5.25-11.4 | "Try crossing and see what's left" 12.25-15.7 | "of your five banners" 16-16.8
//   ga-wall "We don't need to cross, Spymaster Vira." 0-2.7 | "Your vanguard already tasted what five united realms can do." 3.3-7.8 | "Stay south of the Heron" 9-10.1 | "stop mocking the Emperor" 10.65-12.3 | "and resume the sacred tribute potions" 12.75-14.7 | "or we build rafts tonight." 15.9-18
//   vi-yield "Clever scholar..." 0-1.35 | "Fine." 2-2.65 | "Chu stays south of the river," 3.1-5.1 | "and your Emperor gets his precious tribute potions." 5.55-9.2 | "Sign the deal!" 9.7-10.5
export const PH = { wall: { cliffs: 5.25, back: 11.4, cross: 12.25 }, ga: { point: 3.3, vanguard: 3.3, south: 9.0, mock: 10.65, reeds: 12.75, rafts: 15.9 }, yield: { clever: 0, fine: 2.0, chu: 3.1, emperor: 5.55, sign: 9.7 } };
const parts = [
  ['banners', 5.0], ['river', 3.2],                                   // the five banners on the bank; Vira's boat mid-river
  ['vira1', 5.4], ['cliffs', 6.2], ['vira2', 5.9],                    // vi-wall (16.8 s): her face; Fenwall's cliffs over the Heron (the cutaway); her face again
  ['galenA', 3.3], ['point', 2.0], ['flashC', .3], ['boards', 1.3], ['flashP', .3], ['boards2', 1.8],   // ga-wall (18 s): Galen; his point at the broken boards (ARM G4) and two flashes: Chu split, the board in planks
  ['pair', 3.3], ['galenB', 3.6], ['flashM', .3], ['galenC', 2.3],  // Haldor beside him (FACE S6); his terms; the third flash (Qi's masons with timber) under "rafts tonight"
  ['water', 2.4], ['laugh', 2.8],                                     // the silence, the hulls on the water; her brow and her dry laugh (FACE S2); the boat noses in
  ['throw', 2.6], ['pick', 3.2],                                      // the treaty thrown overarm (ARM G12-G13); Galen stoops and picks it up (ARM G6) and holds it to the banners
  ['sh', 2.8],                                                        // the swords begin on the boards (episode 2's `sh`, BODY S3's answers)
  ['viraC', 5.4], ['held', 4.6], ['endw', 3.4],                       // vi-yield (10.5 s): her face; Galen with the book up under the banners; the bank, the host beating, the end
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'reedford', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const LEN = Object.fromEntries(parts);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  WALL: S.vira1 + .1,                  // vi-wall-2 (16.8 s)
  GA: S.galenA,                        // ga-wall-3 (18 s)
  YIELD: S.viraC + .1,                 // vi-yield-3 (10.5 s)
  POINT: S.point + .25,                // Galen's point at the broken boards (ARM G4): "Your vanguard already tasted..."
  STEP: S.water + .3,                  // the boat begins to come in
  LAUGH: S.laugh + .1,                 // her brow, then the dry laugh (vi-laugh, 2.6 s: a new take on her voice, the 3 s rule)
  THROW: S.throw + .1,                 // ARM G12-G13 (the book leaves her hand 17 frames in)
  PICK: S.pick + .15,                  // ARM G6: Galen stoops for it
  BEAT: S.sh + .1,                     // the first stroke on the boards (and every beat after, each man in his own time)
};
export const LINES = [
  { id: 'vi-wall-2', who: 'vira', face: 'vira', start: E.WALL, en: 'You won the bank, little merchant\u2014not the south! Chu still has Fenwall Ridge for a wall and the Heron River for a moat! Try crossing and see what\u2019s left of your five banners!', zh: '精明的商贾，你们只赢了北岸——没赢江南！楚国仍有方城为城、汉水为池！有本事渡河来攻，看你五国联军还能剩几人！',
    parts: [{ at: 0, en: 'You won the bank, little merchant\u2014not the south!', zh: '精明的商贾，你们只赢了北岸——没赢江南！' }, { at: 5.2, en: 'Chu still has Fenwall Ridge for a wall and the Heron River for a moat!', zh: '楚国仍有方城为城、汉水为池！' }, { at: 12.2, en: 'Try crossing and see what\u2019s left of your five banners!', zh: '有本事渡河来攻，看你五国联军还能剩几人！' }] },
  { id: 'ga-wall-3', who: 'galen', face: 'galen', start: E.GA, en: 'We don\u2019t need to cross, Spymaster Vira. Your vanguard already tasted what five united realms can do. Stay south of the Heron, stop mocking the Emperor, and resume the sacred tribute potions\u2014or we build rafts tonight.', zh: '我们不必渡河，楚使。你的先锋刚才已经尝过五国合力的滋味了。安分守在汉水以南，不再轻慢天子，照旧进贡友谊药水——否则今夜咱们便扎筏渡江。',
    parts: [{ at: 0, en: 'We don\u2019t need to cross, Spymaster Vira.', zh: '我们不必渡河，楚使。' }, { at: 3.3, en: 'Your vanguard already tasted what five united realms can do.', zh: '你的先锋刚才已经尝过五国合力的滋味了。' }, { at: 9.0, en: 'Stay south of the Heron, stop mocking the Emperor, and resume the sacred tribute potions\u2014', zh: '安分守在汉水以南，不再轻慢天子，照旧进贡友谊药水——' }, { at: 15.9, en: 'or we build rafts tonight.', zh: '否则今夜咱们便扎筏渡江。' }] },
  { id: 'vi-laugh', who: 'vira', face: 'vira', start: E.LAUGH, en: 'Ha... ha. Hah!', zh: '哈……哈。哈！', parts: [{ at: 0, en: 'Ha... ha. Hah!', zh: '哈……哈。哈！' }] },
  { id: 'vi-yield-3', who: 'vira', face: 'vira', start: E.YIELD, en: 'Clever scholar... Fine. Chu stays south of the river, and your Emperor gets his precious tribute potions. Sign the deal!', zh: '好个厉害的书生……也罢。楚国退守汉南，周天子的友谊药水照旧进贡。签盟约吧！',
    parts: [{ at: 0, en: 'Clever scholar...', zh: '好个厉害的书生……' }, { at: 2.0, en: 'Fine.', zh: '也罢。' }, { at: 3.1, en: 'Chu stays south of the river, and your Emperor gets his precious tribute potions.', zh: '楚国退守汉南，周天子的友谊药水照旧进贡。' }, { at: 9.7, en: 'Sign the deal!', zh: '签盟约吧！' }] },
];
