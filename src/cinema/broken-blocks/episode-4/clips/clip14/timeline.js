import { sequence } from '../../../../cineShots.js';

// Clip 14 (II.3a, the banquet in Chu, Caspian's promise, 637 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines. Voices (public/cinema-broken-e4/audio/manifest.json, clip02/takeParts.mjs gap 3):
// ep4-chu-ask 13.16 s: "Everyone else mocked you, ... a king's equal." 0.02-6.58; "Tell me:" 7.06; "if you ever reclaim Jin's throne..." to 11.10; "how will you repay Chu?" 11.52-13.14
// ep4-three-she 27.73 s: 0.28-5.74 "...under heaven-"; 6.34-8.12 "I have nothing to gift you."; 9.64-11.92 "Yet if Heaven ever returns me to Jin, and"; 12.28-15.16 "Jin and Chu ever meet on the battlefield..."; 16.02-20.26 "I will order my army to fall back three full days' march,";
//   20.44-21.40 "out of gratitude."; 22.30-24.34 "If you still pursue me after that..."; 25.20-27.62 "then I'll meet you with sword and bow!"
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ask: 13.16, three: 27.73 };
const parts = [
  ['outside', 2.2, 'deck'],     // the stilts over the swamp, the black water, the torches above; frogs
  ['wide', 2.8, 'deck'],        // the feast on the deck at night, torchlit, frogs and water below
  ['cupIns', 1.7, 'deck'],      // INSERT: the servant's hand sets a full cup before Caspian (ARM G7), the clink
  ['cup', 2.1, 'deck'],         // Caspian takes it up
  ['cyrus', 2.7, 'deck'],       // Cyrus lifts his own (ARM G8), eyeing his guest (FACE S6); Zoltan scowls at his shoulder
  ['askA', 3.7, 'deck'],        // ep4-chu-ask, over Caspian's shoulder (FACE S3a)
  ['askB', 3.2, 'deck'],
  ['askC', 4.4, 'deck'],
  ['askD', 2.1, 'deck'],        // Caspian listening, over the king's shoulder: "how will you repay Chu?"
  ['downIns', 1.7, 'deck'],     // INSERT: Caspian sets his cup down calmly (ARM G10), his hand still on the table a beat, from the side away from the cup hand
  ['down', .9, 'deck'],         // then his face
  ['rA', 2.5, 'deck'],          // ep4-three-she: the reply, Caspian close, calm, his eyes on Cyrus (FACE S3c)
  ['rich', 1.5, 'deck'],        // CUTAWAY under "the gold, jade and ivory under heaven": Chu's riches on the board, Vira's gem (the lead, 2026-12-19)
  ['rA2', 2.0, 'deck'],         // back to him: "I have nothing to gift you."
  ['rB', 2.7, 'deck'],
  ['rC', 1.3, 'deck'],          // Cyrus's reaction held between the parts (FACE S3d)
  ['rD1', 2.4, 'deck'],
  ['rD2', 3.5, 'deck'],
  ['rE', 2.5, 'deck'],
  ['flash', 9 / FPS, 'flash'],  // CAMERA S12: 9 frames of Jin's host riding back by day, under "fall back three full days' march" (clip 14's own flash module; clip 26 may replace it)
  ['rE2', 2.9, 'deck'],
  ['rF', 1.2, 'deck'],          // Cyrus again, quiet
  ['rH', 5.5, 'deck'],          // "...with sword and bow!": Caspian's face held, no arm move
  ['zoltan', 2.5, 'deck'],      // Zoltan's face darkening behind the king; clip 15 opens on his hand going to the hilt
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const LS_A = S.askA, LS_R = S.rA;                  // the two lines start
export const E = {
  SERVE: S.cupIns,                                           // the servant's cup comes down on the cut (his arm is at the carry from the first frame of the shot)
  TAKE: S.cup + .35,                                     // Caspian takes his cup up (G.pickUp: grab +.67 s, carried +1.07 s)
  CYPICK: S.cyrus + .15,                                  // Cyrus lifts his (grab +.67 s, carried +1.07 s)
  CASDOWN: S.downIns + .15, CASREST: S.downIns + .15 + 18 / .8 / 30 + .75,                                   // Caspian sets it down as the question ends (G10)
  FLASH: S.flash, FLASH_END: S.flash + 9 / FPS,
  LS_A, LS_R,
};
const A_ = [0, 6.9], R_ = [0, 8.9, 15.6, 21.9];
export const LINES = [
  { id: 'ep4-chu-ask', who: 'cyrus', face: 'cyrus', start: LS_A, en: 'Everyone else mocked you, Prince Caspian, yet I treat you as a king\u2019s equal. Tell me: if you ever reclaim Jin\u2019s throne... how will you repay Chu?', zh: '诸侯都轻慢你，寡人却以国君之礼待你。说吧：若他日你真能重返晋国……拿什么报答楚国？',
    parts: [{ at: A_[0], en: 'Everyone else mocked you, Prince Caspian, yet I treat you as a king\u2019s equal.', zh: '诸侯都轻慢你，寡人却以国君之礼待你。' }, { at: A_[1], en: 'Tell me: if you ever reclaim Jin\u2019s throne... how will you repay Chu?', zh: '说吧：若他日你真能重返晋国……拿什么报答楚国？' }] },
  { id: 'ep4-three-she', who: 'caspian', face: 'caspian', start: LS_R, en: 'Your Majesty already has all the gold, jade and ivory under heaven\u2014I have nothing to gift you. Yet if Heaven ever returns me to Jin, and Jin and Chu ever meet on the battlefield... I will order my army to fall back three full days\u2019 march, out of gratitude. If you still pursue me after that... then I\u2019ll meet you with sword and bow!',
    zh: '楚国金玉羽革应有尽有，重耳无物可赠。若托君王之福重返晋国，他日晋楚不幸相遇于中原……寡人愿先令晋军退避三舍，以报今日大恩。若退避三舍后贵国仍不肯罢兵……那便只好左手执弓、右手按剑，与君周旋！',
    parts: [{ at: R_[0], en: 'Your Majesty already has all the gold, jade and ivory under heaven\u2014I have nothing to gift you.', zh: '楚国金玉羽革应有尽有，重耳无物可赠。' },
      { at: R_[1], en: 'Yet if Heaven ever returns me to Jin, and Jin and Chu ever meet on the battlefield...', zh: '若托君王之福重返晋国，他日晋楚不幸相遇于中原……' },
      { at: R_[2], en: 'I will order my army to fall back three full days\u2019 march, out of gratitude.', zh: '寡人愿先令晋军退避三舍，以报今日大恩。' },
      { at: R_[3], en: 'If you still pursue me after that... then I\u2019ll meet you with sword and bow!', zh: '若退避三舍后贵国仍不肯罢兵……那便只好左手执弓、右手按剑，与君周旋！' }] },
];
