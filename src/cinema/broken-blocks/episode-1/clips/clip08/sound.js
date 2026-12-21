import { E } from './timeline.js';

const foley = (at, take, len, gain, what, options = {}) => ({
  kind: 'SFX', recipe: 'takeTone', take, at, len, gain, what, ...options,
});
const bed = (from, to, take, gain, what, options = {}) => ({
  kind: 'AMBIENCE', recipe: 'takeLoopTone', take, from, to, gain, what, ...options,
});

export const SOUND = [
  bed(0, .44, 'sfx-fountain', -26, 'The last trace of the garden', { offset: .4, xf: .11 }),
  bed(0, E.END, 'sfx-ember-sizzle', -29, 'The braziers in the night hall', { offset: .3, loopAt: 2.2, loopTo: .32, xf: .22, lp: 2200 }),
  foley(E.PLAN + .25, 'sfx-silk-swish', .63, -10, 'Vesper slips from behind a pillar', { offset: .13, room: .21 }),
  foley(E.BRAM + .22, 'sfx-armor-run', 2.9, -7, 'Bram’s boots and armour, approaching on marble', { offset: .1, rate: .8, room: .25 }),
  foley(E.BRAM + 3.10, 'sfx-armor-run', 2.3, -6, 'Bram’s boots draw nearer', { offset: .33, rate: .82, room: .2 }),
  foley(E.HALT, 'sfx-armor-run', .53, -9, 'Bram plants his feet and the harness settles', { offset: 2.0, room: .23, meaningful: true }),
  foley(E.RISE, 'sfx-silk-swish', .53, -10, 'The imperial mantle shifts as Aurelian rises', { offset: .11, room: .19 }),
  { kind: 'MUSIC', recipe: 'pulse', gain: -7, plucks: [[.68, 'D3'], [2.44, 'A3'], [4.22, 'C4'], [6.35, 'D3'],
    [8.50, 'F3'], [10.31, 'A3'], [12.34, 'Db4'], [14.02, 'D3'], [19.56, 'A3'], [23.36, 'A3']] },
  { kind: 'MUSIC', recipe: 'strings', chords: [[E.LIGHT_IT + .31, 2.2, ['D4'], ['A4']]], gain: -7,
    attack: .54, release: .4, bright: .74 },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -12, music: -15, master: -1.4 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
