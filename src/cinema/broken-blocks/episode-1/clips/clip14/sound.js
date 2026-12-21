import { END, E, S } from './timeline.js';

const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
export const SOUND = [
  bed(0, END, 'sfx-summit-wind', -14, 'Wind over the ash', { lp: 1800 }),
  bed(0, E.FILL, 'sfx-ember-hiss', -27, 'The camp brazier', { lp: 2600 }),
  fx(2.2, 'sfx-water-drip', 1.2, -9, 'Crying obsidian drips', { meaningful: true }),
  fx(5.6, 'sfx-water-drip-2', 1.2, -15, 'Crying obsidian drips again'),
  fx(8.6, 'sfx-water-drip', 1.2, -15, 'A slow drip from the Door'),
  fx(E.STRIKE1, 'sfx-gold-tink', .32, -6, 'Steel strikes flint', { hp: 1400, rate: 1.25, meaningful: true }),
  fx(E.STRIKE1 + .02, 'sfx-ember-pinch', .45, -8, 'A spark', { meaningful: true }),
  fx(E.STRIKE2, 'sfx-gold-tink', .32, -5, 'Steel strikes flint again', { hp: 1400, rate: 1.4, meaningful: true }),
  fx(E.STRIKE2 + .02, 'sfx-ember-pinch', .5, -7, 'The spark catches', { rate: .9 }),
  fx(E.FILL, 'sfx-silk-swish', 1.9, -6, 'Sand poured over stone as the Door fills', { rate: .62, lp: 3200, meaningful: true }),
  bed(E.FILL + .2, END, 'sfx-host-murmur', -17, 'Many voices breathing in the Door', { lp: 2200 }),
  bed(E.OUT, END, 'sfx-procession-2', -17, 'The host streams east, black blades and steady feet', { lp: 900 }),
  fx(E.VEX_OUT, 'sfx-staff-crack', .5, -12, 'Vex-Ahl’s blade tip grinds on the plinth', { lp: 900, rate: .8 }),
  fx(E.RISE + .25, 'sfx-silk-rustle', 1.3, -8, 'Maren’s gown as she rises', { meaningful: true }),
  fx(E.RISE + 1.5, 'sfx-c07-steps', 1.5, -8, 'Maren and Ilian step back', { rate: .95, meaningful: true }),
  fx(E.RISE + 2.6, 'sfx-host-murmur-2', 2.8, -10, 'The host’s breath surges past', { lp: 2400, meaningful: true }),
  fx(END - 1.2, 'sfx-water-drip-2', 1.1, -10, 'One last drip from the Door', { meaningful: true }),
  { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: 1.1, release: 1.2, bright: .38,
    chords: [[.3, 9.6, ['D2', 'A2', 'F3']], [10.4, 9.6, ['Bb1', 'F2', 'D3']], [E.FILL - .2, 5.8, ['G1', 'D2', 'Bb2', 'F3']],
      [E.VOID - .6, 6.7, ['D2', 'A2', 'F3']], [E.RISE - .2, END - E.RISE + .2, ['D2', 'A2', 'F3', 'D4'], ['D3', 'A3']]] },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -12, master: -1.2 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
