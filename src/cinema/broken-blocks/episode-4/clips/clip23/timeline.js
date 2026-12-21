import { sequence } from '../../../../cineShots.js';

// Clip 23 (IV.1a, Chu's siege of Sorrel; Milo's plea in Copper Keep's yard; "Jin rides", 632 BC), the speed process, 2026-12-20: the shots, the times of what happens, the two lines. Voices (public/cinema-broken-e4/audio, the voice's own envelope):
// ep4-milo-plea 5.87 s: "Sorrel's walls won't hold another month, my lord." 0.0-2.35 ("walls won't hold" 0.4-1.2); "Duke Sorin is gone." 3.4-4.6; "Who else will come?" 4.9-5.8
// ep4-ca-sorrel 7.36 s: "When I had nothing," 0.1-1.3; "Sorrel gave me" 2.1-3.1, "twenty horses." 3.3-4.5; "Jin rides." 5.9-7.2
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { milo: 5.87, ca: 7.36 };
const parts = [
  ['siege', 2.6],      // FLASH of Chu's siege (ARCH S3): the rank looses at the battlements, each at his own moment; caption 1
  ['rain', 3.0],       // ARCH S4: the arrows come down on the battlements and stay in the stone
  ['gallop', 2.6],     // Milo gallops into Copper Keep's yard (HORSE S4)
  ['slide', 1.9],      // the sliding stop (HORSE S5), dust
  ['off', 2.6],        // he swings down (HORSE S13), runs to Caspian and drops to one knee
  ['pleaA', 1.0],      // ep4-milo-plea begins, kneeling
  ['siege2', 1.2],     // under "walls won't hold another month": the second flash of the siege
  ['pleaB', 1.6],
  ['pleaC', 1.6],      // "Duke Sorin is gone."
  ['casL', 1.6],       // "Who else will come?": Caspian's face
  ['lift', 3.6],       // Caspian lifts him to his feet (ARM: the hand to the forearm) and begins ep4-ca-sorrel
  ['horsesF', .3],     // FLASH (CAM S12), 9 frames, under "twenty horses": clip 13's horses led into Sorrel's yard
  ['casF', 1.4],
  ['miloUp', 1.0],     // FACE S9: Milo's worn hope
  ['rides', 4.2],      // "Jin rides." Caspian's face set; end
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'horsesF' ? 'sorrel' : name === 'siege' || name === 'rain' || name === 'siege2' ? 'siege' : 'yard', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_M = S.pleaA + .2, L_C = S.lift + .5;
export const E = {
  ORDER1: S.siege + 1.5, ORDER2: S.rain + 1.2, ORDER3: S.siege2 - .35,                     // the rank's two orders
  T0: S.slide - 3.3,                                                  // the ride's clock (the path's keys are relative to it)
  OFF: S.slide + 1.05,                                                // his hands to the saddle
  GRIP: S.lift + .15, RISE: S.lift + .55, L_M, L_C,
  HORSES: S.horsesF, NOD: S.rides + .9,
};
export const LINES = [
  { id: 'ep4-milo-plea', who: 'milo', face: 'milo', start: L_M, en: 'Sorrel\u2019s walls won\u2019t hold another month, my lord. Duke Sorin is gone. Who else will come?', zh: '宋国的城墙撑不过一个月了，君上。先君已经不在了。除了晋国，还有谁肯来？',
    parts: [{ at: 0, en: 'Sorrel\u2019s walls won\u2019t hold another month, my lord.', zh: '宋国的城墙撑不过一个月了，君上。' }, { at: 3.4, en: 'Duke Sorin is gone.', zh: '先君已经不在了。' }, { at: 4.9, en: 'Who else will come?', zh: '除了晋国，还有谁肯来？' }] },
  { id: 'ep4-ca-sorrel', who: 'caspian', face: 'caspian', start: L_C, en: 'When I had nothing, Sorrel gave me twenty horses. Jin rides.', zh: '当年我一无所有，是宋国送了我二十乘马。晋军出发。',
    parts: [{ at: 0, en: 'When I had nothing,', zh: '当年我一无所有，' }, { at: 2.1, en: 'Sorrel gave me twenty horses.', zh: '是宋国送了我二十乘马。' }, { at: 5.8, en: 'Jin rides.', zh: '晋军出发。' }] },
];
