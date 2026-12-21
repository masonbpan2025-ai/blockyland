import { E, END, MEN_PLAN, S } from './timeline.js';

// Clip 1's sound (the speed process, 2026-12-14): the dark bedchamber (wind round the shutter, the old man's laboured breath, his slippers, the buckle's tink in his fist, his knees on the boards, the weak knock twice
// with the line, and once more heard from the corridor), then the torchlit corridor (the torches, three men's soft steps, the stone lifted and scraped, set down one after another), and under the title the knocking, muffled
// by the bricks (`ep3-open-sfx`); the line; a thin low score. New takes are public/cinema-broken-e3/sfx/sfx-e3-*.wav (clip01/sfxTakes.mjs: an SFX prompt only); the rest are episode 1's and 2's library, copied there.
// Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  const bricks = MEN_PLAN.flatMap((m, i) => [
    fx(m.grab - .1, 'sfx-e3-bricks', .9, -9, `${m.id}'s hands lift a stone brick off the stack: a gritty scrape`, { offset: 0, ...M }),
    fx(m.down - .55, 'sfx-e3-bricks', 1.3, -3, `${m.id}'s brick is set down on the row in front of the door: a drag and a dull stone thump`, { offset: [0, 2.2, 3.4][i], ...M }),
  ]);
  const steps = MEN_PLAN.map((m, i) => fx(m.walk0, 'sfx-e3-slippers', m.arrive - m.walk0, -7, `${m.id}'s soft shoes up the corridor`, { offset: 7.6 + i * .2, ...M }));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -24, lp: 900, what: 'Night wind round the shutter and the corridor' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.corr - .2, take: 'sfx-c20-hall', gain: -19, lp: 800, what: 'The dark bedchamber: boards and beams settling' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.corr - .3, to: END, take: 'sfx-e3-torch', gain: -17, what: 'The corridor\'s wall torches' },
    fx(0, 'sfx-e3-breath', 20.5, -9, 'The old man\'s laboured breath, all through the dark room', M),
    fx(20.5, 'sfx-e3-breath', S.corr - 20.5 + .3, -12, 'His breath, a little shallower', { offset: 8, ...M }),
    fx(E.WALK - .35, 'sfx-gold-tink', .45, -21, 'The buckle knocks in his fist as he lets go of the bed', { lp: 3500, rate: .8, ...M }),
    fx(E.WALK, 'sfx-e3-shuffle', E.ARRIVE - E.WALK + .4, -4, 'His slippers dragging across the boards, a step a second', M),
    fx(E.KNEEL + .95, 'sfx-knee-stone-2', 1.2, -5, 'His knees go down on the boards against the door', M),
    fx(E.KNOCK1 - .35, 'sfx-e3-knock', 1.6, -3, 'His fist knocks weakly on the oak (ep3-open-sfx)', M),
    fx(E.KNOCK2 - .35, 'sfx-e3-knock', 1.6, -3, 'And again, weaker (ep3-open-sfx)', { offset: 3.0, ...M }),
    fx(S.corr + .1, 'sfx-e3-knock', 2.4, -9, 'The knocking heard from the corridor, thin through the oak (ep3-open-sfx)', { offset: 6.0, lp: 900, ...M }),
    ...steps, ...bricks,
    fx(S.title + .3, 'sfx-e3-knock', 1.6, -11, 'The knocking behind the first row, muffled by the bricks', { offset: 3.0, lp: 600, ...M }),
    fx(S.title + 2.7, 'sfx-e3-knock', 1.7, -12, 'And once more, fainter', { offset: 6.0, lp: 500, ...M }),
    fx(S.title + 1.5, 'sfx-knee-stone', 1.2, -14, 'A last brick settles in the dark (the title)', { lp: 500, rate: .8, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -15, attack: .8, release: 1.4, bright: .3,
      chords: [[.1, S.line1 - .1, ['D2', 'A2', 'F3']], [S.line1, S.corr - S.line1, ['Bb1', 'F2', 'Db3'], ['F3', 'A3']], [S.corr, S.title - S.corr, ['G1', 'D2', 'Bb2']], [S.title, END - S.title - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
