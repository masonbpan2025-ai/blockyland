import { sequence } from '../../../../cineShots.js';

// Clip 17 (II.4b, the host rides east to the Yellow River, Hugh's leave and the emerald, 636 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines.
// The takes (public/cinema-broken-e4/audio/manifest.json): ep4-hugh-leave 7.25 s: "I've made you sorry a hundred times on this road, my lord." 0-4.0; "Let me leave you here," 5.13-6.33; "at the river." 6.65-7.21.
// ep4-ca-oath 7.76 s: "As long as this river flows," 0.04-2.13; "what is mine is yours," 2.6-3.46; "Uncle." 3.73-4.9; "The river is my witness." 5.79-7.63.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { leave: 7.25, leave2: 5.13, oath: 7.76, oath2: 5.79 };
const parts = [
  ['wedgeA', 3.6],     // HORSE S9 `ahead4`: the host rides east in a wedge, low, from ahead (Qin's badlands)
  ['wedgeB', 3.6],     // the wedge from above and behind, the dust
  ['river', 4.2],      // the Yellow River: the column coming down the road to the ford; caption
  ['ford', 3.6],       // CROWD S10-S12: the column through the shallows, the splashes at the hooves
  ['bank', 3.8],       // the near bank: Caspian waits; Hugh rides in and reins in beside him (HORSE S13)
  ['over', 6.3],       // FACE S3, over Caspian's shoulder: Hugh's leave, his head bowed (ARM G20)
  ['show', 2.4],       // ARM G6-G7: Caspian takes the emerald from his belt pouch and holds it up for Hugh to see
  ['throwS', 1.2],     // HERO ARM G12: the overarm throw, from the side
  ['throwF', .5],      // ... and from the front, the follow-through
  ['flight', .5],      // a lens that follows the emerald out over the river, the glints
  ['splash', 2.2],     // where it lands: the splash and its rings; the oath begins as it lands
  ['hugh', 4.9],       // Hugh moved, then the bow of his head rising
  ['end', 4.8],        // the two at the river, the column still crossing behind them
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: ['wedgeA', 'wedgeB'].includes(name) ? 'ride' : 'river', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CAP1: S.river + .3,                         // the place's caption
  CASPIAN_STOP: 16.9,                         // Caspian reins in at the bank
  HUGH_STOP: 17.6,                            // Hugh reins in beside him
  LEAVE: 17.9,                                // ep4-hugh-leave starts
  LEAVE_END: 17.9 + TAKE.leave,
  BOW0: 17.9 + 3.1, BOW1: 17.9 + 3.9,         // his head goes down on "my lord" and stays down
  PICK: 25.2,                                 // Caspian's hand to the pouch
  THROW: 25.2 + 70 / 30,                      // the wind-up
  RELEASE: 25.2 + 70 / 30 + 17 / 30,          // the emerald leaves his hand (28.3)
  FLIGHT: 1.8,                                // its flight to the water
  SPLASH: 25.2 + 70 / 30 + 17 / 30 + 1.8,     // 30.1
  OATH: 25.2 + 70 / 30 + 17 / 30 + 1.8 - .15, // ep4-ca-oath starts as it lands
  OATH_END: 25.2 + 70 / 30 + 17 / 30 + 1.8 - .15 + 7.76,
  RISE0: 25.2 + 70 / 30 + 17 / 30 + 1.8 - .15 + 5.79, RISE1: 25.2 + 70 / 30 + 17 / 30 + 1.8 - .15 + 6.9,   // the bow rises on "witness"
  ENTRY0: 6.0, ENTRY_GAP: 1.1,                // the column: the first of the fourteen enters the ford at 6.0, a rider every 1.1 s (in two files)
};
export const LINES = [
  { id: 'ep4-hugh-leave', who: 'hugh', face: 'hugh', start: E.LEAVE, en: 'I\u2019ve made you sorry a hundred times on this road, my lord. Let me leave you here, at the river.', zh: '一路上臣得罪公子不下百次。请让臣就此告辞吧。',
    parts: [{ at: 0, en: 'I\u2019ve made you sorry a hundred times on this road, my lord.', zh: '一路上臣得罪公子不下百次。' }, { at: TAKE.leave2, en: 'Let me leave you here, at the river.', zh: '请让臣就此告辞吧。' }] },
  { id: 'ep4-ca-oath', who: 'caspian', face: 'caspian', start: E.OATH, en: 'As long as this river flows, what is mine is yours, Uncle. The river is my witness.', zh: '只要这条大河还在流淌，我所有的一切便与舅舅共享。有河伯为证！',
    parts: [{ at: 0, en: 'As long as this river flows, what is mine is yours, Uncle.', zh: '只要这条大河还在流淌，我所有的一切便与舅舅共享。' }, { at: TAKE.oath2, en: 'The river is my witness.', zh: '有河伯为证！' }] },
];
