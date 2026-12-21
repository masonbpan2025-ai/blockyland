import { E, END, S } from './timeline.js';

// Clip 19's sound (the speed process, 2026-12-20): the montage's work, no voices. The granary doors and the chests thumped onto the packsaddles, the train along the road and the farmers cheering as it reaches each; Xavier's boots and the cuts on the post, each cut's thock on its
// contact frame (the take's own first hit 0.12 s in), the four chained ones on theirs, the foot copying him each on his own; George's rank, a bowstring and an arrow's thud into the straw at each man's own release and arrival; the piglins' roars and the axes; the wedge at a gallop;
// the three armies standing, a banner in the wind. The air is the bed (ambience: it does not count); every other second is a story sound. Takes: public/cinema-broken-e4/sfx (clip19/sfxTakes.mjs: an SFX prompt only; the rest the library's). No fade at a seam, nothing runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound({ rel = [], hit = [], farm = [], pig = [] } = {}) {
  const TC = [E.CUT1, ...[0, 1, 2, 3].map(i => E.CHAIN0 + i * E.EVERY / 30)];
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-townday', gain: -19, lp: 8000, what: 'The yard of Copper Keep on a bright morning, a breeze (sfx-e4-townday)' },
    fx(0, 'sfx-e4-granary', 4.8, -6, 'The granary doors dragged open, the chests thumped onto the packsaddles (sfx-e4-granary)', { offset: 0 }),
    fx(S.road - .2, 'sfx-e4-packwalk', 6.0, -9, 'The pack train along the road, chests knocking on the saddles (sfx-e4-packwalk)', { offset: 0 }),
    ...farm.map((t, i) => fx(t - .1, i % 2 ? 'sfx-c07-cheer' : 'sfx-e3g-cheer', 2.4, -12 - (i % 3), `Farmer ${i + 1} cheers as the train reaches him`, { offset: 0 })),
    fx(S.cut - .1, 'sfx-c07-steps', 1.9, -9, 'Xavier\u2019s boots stepping in to the post (sfx-c07-steps)', { offset: 0 }),
    ...TC.map((t, i) => fx(t - .12, 'sfx-e4-postcut', i ? .6 : 1.3, i ? -6 - i * .4 : -5, `The cut ${i ? 'chained ' + i : 'first'} meets the post: a thock of steel in wood on its contact frame (sfx-e4-postcut)`, { offset: 0 })),
    fx(S.cut + 1.3, 'sfx-e4-linewait', 3.0, -12, 'The men of the foot waiting in the yard, a shifting of boots (sfx-e4-linewait)', { offset: 0 }),
    ...E.LINE.map((t, i) => fx(t - .12, 'sfx-e4-postcut', .8, -8 - (i % 2), `Man ${i + 1} of the foot cuts his post (sfx-e4-postcut)`, { offset: 0 })),
    fx(S.rank - .15, 'sfx-e4-volley', 6.0, -7, 'George\u2019s rank looses, bowstrings and arrows (sfx-e4-volley)', { offset: 0 }),
    ...rel.map((t, i) => fx(t - .05, 'sfx-e6-bow', 1.0, -8, `Archer ${i + 1}\u2019s bowstring (sfx-e6-bow)`, { offset: 0 })),
    ...hit.map((t, i) => fx(t - .02, 'sfx-e4-thunk', .6, -9, `Arrow ${i + 1} thuds into the straw (sfx-e4-thunk)`, { offset: 0 })),
    fx(S.roar - .1, 'sfx-e4-pigroar', 5.0, -6, 'The piglins roar and lift their axes (sfx-e4-pigroar)', { offset: 0 }),
    ...pig.map((t, i) => fx(t - .05, 'sfx-e4-growl', 1.6, -10 - (i % 2), `Piglin ${i + 1} roars (sfx-e4-growl)`, { offset: 0 })),
    fx(S.gallop1 - .3, 'sfx-e4-wedge', 5.2, -6, 'Jin\u2019s riders gallop past in a wedge (sfx-e4-wedge)', { offset: 0 }),
    fx(S.gallop1 + 2.3, 'sfx-e4-wedge', 5.0, -8, 'The wedge thunders by again (sfx-e4-wedge)', { offset: 0 }),
    fx(S.army - .1, 'sfx-e4-armywait', 6.8, -6, 'The three armies stand drawn up, a banner in the wind (sfx-e4-armywait)', { offset: 0 }),
    fx(E.STAMP, 'sfx-e4-armystamp', 3.9, -5, 'The ranks stamp their boots in time as the lens rises over them (sfx-e4-armystamp)', { offset: 0 }),
    fx(E.SHOUT + 1.9, 'sfx-e4-armyroll', END - E.SHOUT - 2.0, -8, 'The roar of the armies rolls away after the shout (sfx-e4-armyroll)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -15, attack: 2.4, release: 2.0, bright: .7, chords: [[S.army + 2.4, END - S.army - 2.5, ['D3', 'A3', 'F#4', 'D5']]] },   // (the swell under the shout)
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.2, release: 1.8, bright: .45,
      chords: [[.2, 9.6, ['D2', 'A2', 'F3']], [S.chain - .2, S.rank - S.chain + .2, ['G2', 'D3', 'Bb3']], [S.rank - .2, S.gallop1 - S.rank + .4, ['Bb1', 'F2', 'D3']], [S.gallop1 - .3, S.army - S.gallop1 + .5, ['D2', 'A2', 'F3', 'D4']], [S.army - .2, END - S.army + .2, ['D2', 'A2', 'D3', 'F#3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
