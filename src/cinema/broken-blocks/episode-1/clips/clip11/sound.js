import { E } from './timeline.js';

const fx = (at, take, len, gain, what, rest = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...rest });
const bed = (from, to, take, gain, what) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what });
export const SOUND = [
  fx(0, 'sfx-procession', 2.94, -4, 'Jin’s horse and hoglin carry their gallop across the cut', { offset: .43, rate: 1.21, meaningful: true }),
  fx(1.03, 'sfx-pig-snort', .85, -10, 'The hoglin snorts beside George’s horse', { rate: .71 }),
  fx(2.94, 'sfx-armor-run', 1.90, -3, 'Qin’s boots and ravager hooves on basalt', { offset: .17 }),
  fx(4.86, 'sfx-rowing', .77, -5, 'Poles bite into the swamp and the frogs splash', { offset: .38 }),
  fx(5.63, 'sfx-rigging', .87, -5, 'Qi’s sails and waves slap the hull', { offset: .42 }),
  fx(6.51, 'sfx-wolf-howl-2', 1.31, -8, 'The Yan wolves cut through the blizzard', { offset: .17 }),
  bed(6.48, 8.04, 'sfx-summit-wind', -14, 'Wind on the northern road'),
  bed(8.04, E.END, 'sfx-cherry-birds', -27, 'Birds at dawn on the quiet Citadel wall'),
  bed(8.11, 21.59, 'sfx-host-murmur', -21, 'Travel-worn armies breathe and shift'),
  fx(8.05, 'sfx-procession-2', 2.60, -7, 'The hosts pull up before the moat', { offset: .05, room: .16 }),
  fx(10.10, 'sfx-banners', 1.84, -10, 'Banners luff in the morning air'),
  fx(12.67, 'sfx-c07-steps', 1.4, -8, 'Florin’s single shoe on the road', { offset: .31, rate: .92 }),
  fx(E.SIP + .09, 'sfx-gulp', .63, -5, 'Two small sips of cocoa', { offset: .09, rate: 1.28, meaningful: true }),
  fx(E.SIP + .74, 'sfx-gold-tink', .34, -9, 'A cup taps the stone ledge', { hp: 640 }),
  { kind: 'MUSIC', recipe: 'pulse', gain: -3, plucks: Array.from({ length: 23 }, (_, i) => [.22 + i * .322, ['D3', 'A3', 'D4', 'F4'][i % 4], .29]),
    drums: [.20, .84, 1.48, 2.14, 2.94, 3.58, 4.22, 4.86, 5.61, 6.52, 7.17] },
  { kind: 'MUSIC', recipe: 'strings', gain: -4, attack: .36, release: .37, bright: .72,
    chords: [[.17, 2.76, ['D3', 'A3', 'D4'], ['A4']], [2.94, 2.65, ['F3', 'Ab3', 'C4'], ['C5']], [5.59, 2.44, ['D3', 'A3', 'F4'], ['A4']]] },
  { kind: 'MUSIC', recipe: 'pulse', gain: -10, plucks: [[20.43, 'D4'], [22.08, 'A3'], [23.96, 'C4'], [26.32, 'F4'], [28.35, 'D4'], [31.21, 'A3']] },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -12, music: -15, master: -1.30 }, duck: { amb: -7, music: -8 }, ceil: -1.90 };
