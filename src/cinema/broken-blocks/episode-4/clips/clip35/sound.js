import { E, END, S } from './timeline.js';

// Clip 35's sound (the speed process, 2026-12-20): Earthmound's balcony at dusk. The bed is the evening wind over the plains (sfx-e4-eveningwind, new: it does not count). Story sounds: a far horn from a camp across the plains
// (sfx-e4-duskhorn, new), the banners' cloth, his cloak as the hand goes in, the dirt block set on the stone rail (sfx-e4-dirtset, new), the mud's slap under the first flash (sfx-e4-mudslap, clip 1's), the book's page under the
// third (sfx-e4-pagetap), warm strings quiet under the voices and swelling at the end. The three's steps are a bed (they do not count).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-eveningwind', gain: -15, lp: 7000, what: 'The evening wind over the quiet plains, a banner stirring far below (sfx-e4-eveningwind)' },
    fx(.1, 'sfx-e4-duskhorn', 4.6, -9, 'A far horn from a camp across the plains, one long note at dusk (sfx-e4-duskhorn)', { offset: .1 }),
    fx(.8, 'sfx-e4-hallsteps', 3.2, -17, 'The three\u2019s steps across the balcony to the rail (sfx-e4-hallsteps)', { offset: 1.5, meaningful: false }),
    fx(2.9, 'sfx-ls15-cloth', 2.2, -12, 'The banners\u2019 cloth stirring over the terrace (sfx-ls15-cloth)', { offset: .1 }),
    fx(E.REACH - .05, 'sfx-ls15-cloth', 1.5, -11, 'His cloak as the hand goes in (sfx-ls15-cloth)', { offset: 1.0 }),
    fx(E.DOWN - .08, 'sfx-e4-dirtset', 1.9, -3, 'The dirt block set down on the stone rail (sfx-e4-dirtset)', { offset: 0 }),
    fx(E.FLASH1, 'sfx-e4-mudslap', 1.0, -7, 'The flash: the block\u2019s slap into the bowl at Five-Deer (sfx-e4-mudslap)', { offset: 0 }),
    fx(E.FLASH3, 'sfx-e4-pagetap', 1.0, -10, 'The flash: a page turned in Sorin\u2019s book (sfx-e4-pagetap)', { offset: 0 }),
    fx(S.l3 + .3, 'sfx-ls15-cloth', 1.6, -14, 'Cloth, George shifting as he listens (sfx-ls15-cloth)', { offset: 1.1 }),
    fx(S.end + .35, 'sfx-e4-duskhorn', 2.7, -10, 'The far horn again, answering over the plains (sfx-e4-duskhorn)', { offset: .1 }),
    fx(S.end + 1.9, 'sfx-ls15-cloth', 1.1, -12, 'The banners\u2019 cloth stirring over the darkening plains (sfx-ls15-cloth)', { offset: .6 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 2.0, release: 2.4, bright: .35,
      chords: [[0, E.LESSON, ['G2', 'D3', 'B3']], [E.LESSON - .2, S.l6 - E.LESSON + .2, ['E2', 'B2', 'G3']], [S.l6 - .2, END - S.l6 + .2, ['G2', 'D3', 'G3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
