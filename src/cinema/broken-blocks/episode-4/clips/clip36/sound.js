import { E, END, S } from './timeline.js';

// Clip 36's sound (the speed process, 2026-12-20): Earthmound's balcony at dusk, then the end cards. The bed is the evening wind (sfx-e4-eveningwind, clip 35's: it does not count). Story sounds (`ep4-lesson-sfx`): the banners' cloth stirring, a far horn
// answering over the plains (sfx-e4-duskhorn), the block patted (sfx-e4-dirtset), the flashes' own sounds (a cloth for the bread, the column's tramp), the three's steps as a bed, warm strings quiet under the voices and swelling into a quiet fade under the cards
// (the fanfare, a far horn and the trumpets, each soft, so no more than 3 s passes without a meaningful sound).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END - 3.0, take: 'sfx-e4-eveningwind', gain: -15, lp: 7000, what: 'The evening wind over the darkening plains (sfx-e4-eveningwind)' },
    fx(0.0, 'sfx-ls15-cloth', 1.8, -13, 'Hugh\u2019s cloak as he turns to his nephew (sfx-ls15-cloth)', { offset: .3 }),
    fx(S.a1 + 4.3 - 3.9 + 3.0, 'sfx-ls15-cloth', 2.0, -15, 'The banners\u2019 cloth stirring below (sfx-ls15-cloth)', { offset: 0 }),
    fx(E.FLASH1, 'sfx-ls15-cloth', 1.0, -10, 'The flash: the loaf passed across at Five-Deer (sfx-ls15-cloth)', { offset: .4 }),
    fx(S.a4 + 1.2, 'sfx-e4-duskhorn', 3.2, -14, 'A far horn over the plains (sfx-e4-duskhorn)', { offset: .5 }),
    fx(E.FLASH2, 'sfx-armor-run', 1.0, -9, 'The flash: the column\u2019s tramp (sfx-armor-run)', { offset: 0 }),
    fx(E.PAT - .05, 'sfx-e4-dirtset', 1.4, -8, 'His hand patting the dirt block on the rail (sfx-e4-dirtset)', { offset: .25 }),
    fx(E.LEAVE, 'sfx-ls15-cloth', 1.8, -11, 'Cloaks as the three turn from the rail (sfx-ls15-cloth)', { offset: .3 }),
    fx(S.walk + .3, 'sfx-e4-hallsteps', 4.6, -15, 'The three\u2019s steps along the terrace (sfx-e4-hallsteps)', { offset: 1.2, meaningful: false }),
    fx(S.walk + 2.7, 'sfx-e4-duskhorn', 3.8, -11, 'The far horn answers as they walk into the lantern light (sfx-e4-duskhorn)', { offset: .2 }),
    fx(S.ban + .05, 'sfx-ls15-cloth', 2.4, -10, 'Jin\u2019s banners stirring over the darkening plains (sfx-ls15-cloth)', { offset: .1 }),
    fx(S.fade - .2, 'sfx-e4-fanfare', 5.0, -12, 'The fanfare, soft, as the picture fades and the first card comes (sfx-e4-fanfare)', { offset: 0 }),
    fx(S.c2 + 2.2, 'sfx-e4-duskhorn', 4.8, -12, 'A far horn under the lesson card (sfx-e4-duskhorn)', { offset: .1 }),
    fx(S.c3 + 2.0, 'sfx-e22-trumpets', 3.2, -17, 'The trumpets, very soft, into the quiet fade (sfx-e22-trumpets)', { offset: 1.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 2.0, release: 3.0, bright: .35,
      chords: [[0, S.a5, ['G2', 'D3', 'B3']], [S.a5 - .2, S.walk - S.a5 + .2, ['E2', 'B2', 'G3', 'B3']], [S.walk - .2, END - S.walk + .2, ['G2', 'D3', 'G3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
