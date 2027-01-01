import { END, S } from './timeline-hooks.js';

// Clip 0's sound (the speed process, 2026-12-17): each hook with its own sound, from the library's takes of its source clip (public/cinema-broken-e3/sfx); the logo has its skill's own soundtrack (added by the page).
// Never more than 3 s without a meaningful sound: the hooks run into each other (each starts its sound 0.15 s before its cut), the black has the last of the logo's and the first of the ridge's; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    fx(S.black + .1, 'sfx-ls16-horn', 2.2, -10, 'A war horn from the eastern ridge at the dawn (clip 3)', { offset: 0 }),
    fx(S.ridge - .1, 'sfx-e3-hooves', 2.4, -11, 'Qi\'s riders halting on the crest: hooves, harness', { offset: .3 }),
    fx(S.ridge + 1.3, 'sfx-e3-buckle', 1.1, -9, 'The first ray strikes the gold buckle: a bright ring', { offset: 0 }),
    fx(S.axe - .1, 'sfx-c15-shield', 1.2, -12, 'The Chief\'s blow coming in', { offset: 0 }),
    fx(S.axe + .6, 'sfx-e3-buckle', 1.7, -5, 'The axe on the gold buckle: a heavy clang and its ring', { offset: .15 }),
    fx(S.boats - .1, 'sfx-e3-mist', S.drum - S.boats + .1, -15, 'Chu\'s boats coming out of the mist on the Heron', { offset: 0 }),
    fx(S.boats, 'sfx-e3-oars', S.drum - S.boats, -9, 'Oars in the water', { offset: 0 }),
    fx(S.boats + .5, 'sfx-e3-dragon', 1.8, -7, 'The dragon\'s wings out of the grey', { offset: 0 }),
    fx(S.drum - .1, 'sfx-c15r10-wardrums', S.bow - S.drum + .1, -6, 'Galen at the great drum: the beat rolling over the ridge', { offset: 0 }),
    fx(S.bow - .1, 'sfx-e3-fanfare', 1.4, -13, 'A bright fanfare at the altar', { offset: 0 }),
    fx(S.bow + .5, 'sfx-e3-cheer', S.oath - S.bow - .4, -12, 'Six armies answering on the bluff', { offset: 1.0 }),
    fx(S.oath - .1, 'sfx-ls16-horn', 1.6, -9, 'A horn as the swords go up', { offset: 0 }),
    fx(S.oath + .3, 'sfx-c15-shield', 1.4, -10, 'The lords\' blades come up', { offset: 0 }),
    fx(S.oath + .15, 'sfx-e3-ku-meat-sfx', END - S.oath - .15, -4, 'The six realms roar, swords on shields (the library\'s ring take)', { offset: 3.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: .6, release: 1.2, bright: .3, chords: [[S.black, S.drum - S.black, ['D2', 'A2', 'F3']], [S.drum, END - S.drum - .1, ['Bb1', 'F2', 'D3', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 3, story: 0, amb: -10, music: -12, master: 1.6 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
