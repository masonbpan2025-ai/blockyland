import { sequence } from '../../../../cineShots.js';

// Clip 13 (II.2e, Sorin's gift of horses in Sorrel's yard, 637 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines.
// The takes (public/cinema-broken-e4/audio/manifest.json): ep4-sorin-gift 8.15 s: "Page two hundred:" 0-1.18; "A gentleman shares his stable with a prince in need." 1.48-5.62; "Take them" 6.10-6.64; "twenty of my best." 7.04-8.14.
// ep4-ca-gift 7.13 s: "The only man in all the realms who lives by his book..." 0-4.10; (a breath) "I won't forget Sorrel." 5.60-7.06.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { gift: 8.15, gift2: 6.10, ca: 7.13, ca2: 5.60 };
const parts = [
  ['meet', 3.0],       // FACE S6: Sorin warm in his chair, the bound leg up on its block, the book open on his knee; Caspian before him, listening; caption 1
  ['sorin', 3.4],      // closer on Sorin reading his rule aloud
  ['book', 1.9],       // ARM: the book closed (the creak) and tapped; he points to the side lane on "Take them"
  ['lane', 3.7],       // HORSE S3: the ranks of led horses, three abreast, coming in from the side lane
  ['ranks', 2.4],      // the wide of the yard: the ranks fill it (the rest are still in the lane)
  ['on', 3.0],         // HORSE S1 on: Caspian walks to the first horse, hand to the saddle, foot in the stirrup, the spring
  ['onSeat', 1.6],     // HORSE S1 onSeat: the leg over, down into the saddle
  ['moved', 5.4],      // FACE S3c: Caspian moved, from the saddle
  ['smile', 2.2],      // FACE S3c: Sorin's small proud smile answering
  ['end', 4.0],        // the wide of the yard: the gift, the horses standing in their ranks
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'yard', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CAP1: .3,
  LINE: 1.2,                                  // ep4-sorin-gift starts: "Page two hundred:"
  CLOSE: 6.5,                                 // his left hand to the book (contact at +8 f), the book shut, two taps
  POINT: 7.3 - 10 / 30,                       // his right arm out to the lane: straight at "Take them" (7.30)
  LINE_END: 1.2 + 8.15,
  T_STOP: 15.6,                               // the grooms stop, the horses stand
  MOUNT: 15.95,                               // Caspian at the first horse's near shoulder, his hands go to the saddle
  CA: 19.2,                                   // ep4-ca-gift starts (once he is seated): "The only man in all the realms..."
  CA_END: 19.2 + 7.13,
  SMILE: 24.8,                                // Sorin's small proud smile, on "I won't forget Sorrel."
};
export const LINES = [
  { id: 'ep4-sorin-gift', who: 'sorin', face: 'sorin', start: E.LINE, en: 'Page two hundred: \u201cA gentleman shares his stable with a prince in need.\u201d Take them\u2014twenty of my best.', zh: '第二百页：\u201c君子当解囊济困。\u201d请收下——宋国最好的二十乘良马。',
    parts: [{ at: 0, en: 'Page two hundred: \u201cA gentleman shares his stable with a prince in need.\u201d', zh: '第二百页：\u201c君子当解囊济困。\u201d' }, { at: TAKE.gift2, en: 'Take them\u2014twenty of my best.', zh: '请收下——宋国最好的二十乘良马。' }] },
  { id: 'ep4-ca-gift', who: 'caspian', face: 'caspian', start: E.CA, en: 'The only man in all the realms who lives by his book... I won\u2019t forget Sorrel.', zh: '天下唯一真按礼法行事的人……重耳永远不忘宋国。',
    parts: [{ at: 0, en: 'The only man in all the realms who lives by his book...', zh: '天下唯一真按礼法行事的人……' }, { at: TAKE.ca2, en: 'I won\u2019t forget Sorrel.', zh: '重耳永远不忘宋国。' }] },
];
