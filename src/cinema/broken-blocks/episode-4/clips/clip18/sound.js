import { E, END, S } from './timeline.js';

// Clip 18's sound (the speed process, 2026-12-19): Copper Keep's throne hall in the evening. The hearth's fire is the bed (ambience: it does not count); the story's own sounds carry the 3 s rule: old George's steps across the stone
// (sfx-e4-hallsteps, new, twice end to end), his robe and the book (library cloth and sfx-e4-bookclose), the voice ep4-revenge, the book changing hands (sfx-e4-bookflip), the duke's sleeve and the weighing, the toss, the book on the coals
// and burning (sfx-e4-bookburn, new), the voice ep4-reform, a log settling (sfx-e4-logsettle), George's mail as he nods. New takes: clip18/sfxTakes.mjs (OpenRouter, an SFX prompt only). No gap over 3 s, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-fire', gain: -17, lp: 7000, what: 'The hearth\u2019s steady crackle and the hall\u2019s hush' },
    fx(.1, 'sfx-e4-logsettle', 2.4, -9, 'A log settles in the hearth with a soft crunch, the sparks flying', { offset: .4, ...M }),
    fx(.0, 'sfx-e4-hallsteps', 6.0, -6, 'Old George\u2019s boots across the stone hall, each step echoing (sfx-e4-hallsteps)', { offset: 0, ...M }),
    fx(S.cas + .3, 'sfx-ls15-cloth', 1.4, -11, 'The duke\u2019s robe as he settles to watch the door', { offset: .3, ...M }),
    fx(5.5, 'sfx-e4-hallsteps', 2.6, -6, 'George\u2019s steps nearer, then slower, then stopping (sfx-e4-hallsteps)', { offset: 2.6, ...M }),
    fx(S.gIn + .05, 'sfx-e4-bookclose', 1.4, -8, 'The fat book comes up in his fist, its cover creaking', { offset: .2, ...M }),
    fx(S.court + .2, 'sfx-ls15-cloth', 1.4, -10, 'The old court shifting uneasily outside the doors', { offset: .6, ...M }),
    fx(S.gOTS + 2.6, 'sfx-ls15-cloth', 1.4, -12, 'George\u2019s mail as he holds the book out', { offset: .4, ...M }),
    fx(E.TAKE + .45, 'sfx-e4-bookflip', 1.6, -7, 'The book changes hands: a cover slapped, a thumb on the pages', { offset: .2, ...M }),
    fx(E.WEIGH + .2, 'sfx-ls15-cloth', 1.6, -11, 'The duke\u2019s sleeve as the book bobs in his hand, weighed', { offset: .8, ...M }),
    fx(E.TOSS + .35, 'sfx-e4-swish', 1.0, -10, 'His arm swinging underhand', { offset: .1, ...M }),
    fx(E.LAND - .05, 'sfx-e4-bookburn', 4.0, -4, 'The book lands on the coals, catches, and burns: a rising crackle and flare (sfx-e4-bookburn)', { offset: 0, ...M }),
    fx(S.casFirm + 2.6, 'sfx-e4-logsettle', 2.4, -11, 'A log settling in the fire under the duke\u2019s words', { offset: .4, ...M }),
    fx(S.gNod + .35, 'sfx-ls15-cloth', 1.2, -12, 'George\u2019s mail as he nods', { offset: 1.0, ...M }),
    fx(S.gNod2 + .1, 'sfx-ls15-cloth', 1.2, -12, 'George\u2019s mail as he nods again', { offset: 1.0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: 1.4, release: 1.8, bright: .3,
      chords: [[0, S.gIn + .4, ['D2', 'A2', 'F3']], [S.gIn, S.takeIns - S.gIn + 1.4, ['Bb1', 'F2', 'D3']], [E.TOSS, END - E.TOSS, ['G2', 'D3', 'Bb3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
