import { E, END, S } from './timeline.js';

// Clip 1's sound (the speed process, 2026-12-09): the hall at grey dawn (its candles and a faint wind), the Herald's boots, the scrolls set down on the pile and sliding over, the signet
// thumping wax (the story's own SFX, `il-seal`), a chair's creak; the two lines; a thin low score. The takes are episode 1's library (public/cinema-broken-e2/sfx/ holds the ones
// used: sfx-c20-hall, sfx-c15r4-feet, sfx-c20-parchment, sfx-c15-thock-2, sfx-gold-tink, sfx-c15-creak, sfx-c19-wind), none newly recorded.
// Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const DOWN = .5; // putDown's `down`: 15 frames after its start
// the signet on the wax: a dull thump (the take's one thock, low-passed) and a small bronze tink with it
const seal = (t, what) => [fx(t, 'sfx-c15-thock-2', .9, -3, what, { lp: 1500, rate: .92, ...M }), fx(t + .01, 'sfx-gold-tink', .45, -14, 'its bronze ring', { lp: 3500, rate: .8, ...M })];
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -22, lp: 900, what: 'A faint wind round the hall' },
    fx(0, 'sfx-c20-hall', 3.0, -11, 'The hall at dawn: candles and torches, the timber ticking', { offset: 1.0, ...M }),
    ...seal(E.STAMP1 + DOWN, 'The signet thumps the first decree'),
    fx(E.WALK + .1, 'sfx-c15r4-feet', 2.5, -6, 'The Herald\'s boots on the boards, coming in', { offset: .4, ...M }),
    fx(E.DUMP + DOWN - .15, 'sfx-c20-parchment', 2.5, -5, 'The armload of scrolls set down; the stack slides over', M),
    fx(E.GO + .1, 'sfx-c15r4-feet', 1.5, -6, 'His boots round to the desk', { offset: 1.6, ...M }),
    // B-28: the flashes under the news, each its own story sound, under the voice (clip01/flash.js)
    fx(S.toss + .5, 'sfx-silk-swish', .5, -12, 'The sealed decree tossed back, unopened', { rate: 1.2, ...M }),
    fx(S.toss + 1.08, 'sfx-ls16-catch', .5, -10, 'The Herald catches it in both hands', M),
    fx(S.raidOver, 'sfx-ls16-rout', S.chuFace - S.raidOver, -9, 'The hamlet overrun: people running, shouting', M),
    fx(S.raidOver, 'sfx-armor-run', S.chuFace - S.raidOver, -12, 'The raiders\' boots at a run', M),
    fx(E.RAID_FACE, 'sfx-ls15-gasp', .8, -10, 'A villager\'s gasp as he looks back', M),
    fx(S.chuFace, 'sfx-c15r10-warhorn', 1.1, -14, 'Chu\'s horn over the host', M),
    fx(E.ORDER + .3, 'sfx-ls16-cheer', S.news3 - E.ORDER - .3, -9, 'The host acclaims its crowned ruler, weapons up', M),
    fx(S.news3 + .3, 'sfx-c20-hall', 2.4, -13, 'The hall holds its breath', { offset: 5.0, ...M }),
    fx(E.STAMP2 - .5, 'sfx-c15-creak', 1.2, -7, 'His chair creaks as he leans to the desk', M),
    ...seal(E.STAMP2 + DOWN, 'The signet thumps another decree'),
    ...seal(E.STAMP3 + DOWN, 'And one more'),
    fx(E.STAMP3 + DOWN + .9, 'sfx-c20-hall', END - (E.STAMP3 + DOWN + .9) - .05, -11, 'The hall, as the line ends', { offset: 7.0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -15, attack: .8, release: 1.4, bright: .35,
      chords: [[.1, 8.4, ['D2', 'A2', 'F3']], [S.news1, 8.4, ['Bb1', 'F2', 'D3'], ['F3', 'A3']], [S.news3, 8.0, ['G2', 'D3', 'Bb3']], [S.seal2, END - S.seal2 - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
