import { sequence } from '../../../../cineShots.js';

// Clip 25 (IV.1c, Chu's siege camp before Sorrel's wall, the king's letter, 633 BC), the speed process, 2026-12-20: the shots, the times of what happens, the line. Voice (public/cinema-broken-e4/audio, the voice's own envelope):
// ep4-zo-letter 8.30 s: "The old exile runs from shadows," 0.0-2.8; "and so does my king." 3.1-4.5; "I'll bring Your Majesty Jin's banner instead!" 5.0-8.3 ("Jin's banner" about 6.7-7.4)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { zo: 8.30 };
const parts = [
  ['camp', 4.4, 'camp'],      // the camp before Sorrel's wall: tents, banners, the rank at rest; Zoltan on his horse; the courier's hooves begin
  ['gallop', 2.2, 'camp'],    // the king's courier gallops in (HORSE S4)
  ['slide', 1.6, 'camp'],     // the sliding stop (HORSE S5)
  ['off', 2.4, 'camp'],       // he swings down and runs to Zoltan's stirrup
  ['hand', 2.0, 'camp'],      // ARM G7: the letter held up to the saddle, taken
  ['insert', 3.4, 'camp'],    // the letter large in frame: the king's words
  ['read', 2.4, 'camp'],      // FACE S2: his brow, his scowl; a snort; the line begins
  ['throw', 3.2, 'camp'],     // HERO ARM G12: the overarm throw into the mud
  ['mud', 2.0, 'camp'],       // the paper lands flat in the mud; the lens holds
  ['flash', .3, 'flag'],      // FLASH (CAM S12), 9 frames, under "Jin's banner": Jin's banner in the wind
  ['sneer', 1.85, 'camp'],    // Zoltan's sneer
  ['last', 1.6, 'camp'],      // the letter in the mud, Zoltan above it
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_Z = S.read + 1.0;
const REL = L_Z + 4.3, FLY = .6;
export const E = {
  T0: S.slide - 3.3,                                                  // the ride's clock
  OFF: S.slide + 1.05,                                                // his hands to the saddle
  GIVE: S.hand - .1, TAKE: S.hand + .45,
  READ: S.insert - .35,                                               // the letter comes up to read
  SNORT: S.read + .45, L_Z,
  THROW0: REL - 17 / FPS, REL, FLY, LAND: REL + FLY,
  BANNER: L_Z + 6.7,
};
export const LINES = [
  { id: 'ep4-zo-letter', who: 'zoltan', face: 'zoltan', start: L_Z, en: 'The old exile runs from shadows, and so does my king. I\u2019ll bring Your Majesty Jin\u2019s banner instead!', zh: '那老流亡犯见了影子就跑，咱们大王也一样。我偏要把晋国的大旗给大王扛回来！',
    parts: [{ at: 0, en: 'The old exile runs from shadows,', zh: '那老流亡犯见了影子就跑，' }, { at: 3.1, en: 'and so does my king.', zh: '咱们大王也一样。' }, { at: 5.0, en: 'I\u2019ll bring Your Majesty Jin\u2019s banner instead!', zh: '我偏要把晋国的大旗给大王扛回来！' }] },
];
