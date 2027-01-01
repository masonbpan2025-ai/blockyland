import { E, END, LOGO, S } from './timeline.js';

// Clip 0's sound (B-34, 2026-12-28), as episode 2's clip 0: the logo's own soundtrack (added by clip00.js); each hook with its source clip's voice, story and ambience stems at its own times (hooks.mjs); the sources' music left out and one
// bed of strings under all the hooks; the title lands on the buckle's CLANG again, the theme alone under the card. The hooks-only version of 2026-12-21 is sound-hooks.js, the trailer's score is score.js.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    fx(E.CLANG, 'sfx-e3-buckle', 1.7, -4, 'The axe on the gold buckle again, as the title comes up: a clang and its ring', { offset: .15 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -11, attack: .08, release: 1.0, bright: .55,
      chords: [[LOGO - .02, S.staff - LOGO + .1, ['D2', 'A2', 'D3', 'F3'], ['A3', 'D4']],
        [S.staff, S.charge - S.staff + .1, ['Bb1', 'F2', 'D3', 'F3'], ['Bb3', 'D4']],
        [S.charge, S.title - S.charge + .2, ['F2', 'C3', 'F3', 'A3'], ['C4', 'F4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -12, attack: .5, release: 1.4, bright: .5, chords: [[S.title + .05, END - S.title - .1, ['D2', 'A2', 'D3', 'F3', 'A3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -8, master: -1.2 }, duck: { amb: -6, music: -7 }, ceil: -1.9 };
