import { E, END, LOGO, S } from './timeline.js';

// Clip 0's sound (2026-12-14), on episode 1's clip 0 (B-64): the logo's own soundtrack over its 4 s (cineStudioLogo.js studioLogoSoundtrack, added by clip00.js); then every hook
// brings its own clip's sound at its own times (the source's voice, story and ambience stems: clip00/hooks.mjs bakes them into hooks/hooks-<stem>.wav, added by clip00.js stem by stem);
// the sources' music is left out and one bed of strings runs under all the hooks instead (it would change key at every cut); the title lands on the buckle's CLANG again (clip 7's own take,
// sfx-gold-tink) with the theme alone under the card. Never more than 3 s without a meaningful sound: the hooks' cries, blows and words, the CLANG under the card (it is 3.0 s).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    fx(E.CLANG, 'sfx-gold-tink', 1.2, -2, 'The CLANG on the gold buckle, again, as the title comes up', M),
    // the bed under the hooks, already at full cry (episode 1's clip 0), D minor, turning to the relative major at Longspoon and back for the last two
    { kind: 'MUSIC', recipe: 'strings', gain: -11, attack: .08, release: 1.0, bright: .55,
      chords: [[LOGO - .02, S.pileup - LOGO + .1, ['D2', 'A2', 'D3', 'F3'], ['A3', 'D4']],
        [S.pileup, S.choose - S.pileup + .1, ['F2', 'C3', 'F3', 'A3'], ['C4', 'F4']],
        [S.choose, S.title - S.choose + .2, ['D2', 'A2', 'D3', 'F3'], ['A3', 'D4', 'F4']]] },
    // the theme alone, slow, under the title card
    { kind: 'MUSIC', recipe: 'strings', gain: -12, attack: .5, release: 1.4, bright: .5, chords: [[S.title + .05, END - S.title - .1, ['D2', 'A2', 'D3', 'F3', 'A3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -8, master: -1.2 }, duck: { amb: -6, music: -7 }, ceil: -1.9 };
