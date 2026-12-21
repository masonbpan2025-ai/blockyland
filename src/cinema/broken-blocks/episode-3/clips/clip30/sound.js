import { E, END, S } from './timeline.js';

// Clip 30's sound (row 26, VI.1b; the speed process, 2026-12-17): the hall's air and a revelling murmur (sfx-c20-hall, sfx-e3-court) with the hearth's crackle (sfx-e3-torch) under everything; slippers and cloth; the cake tower (sfx-e3-cakes) set to Yorick's line; the bell lifted
// off its post in the flash (sfx-e3-bell); the dispatches into the fire (sfx-e3-paperfire); the village burning in the flash (sfx-e3-villagefire); Kaelen's slow-motion charge (sfx-e3-charge: stretched drums and boots) and his fall (sfx-e3-fall). Never 3 s with nothing; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -24, lp: 3200, what: 'The big hall: air and a faint echo', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-torch', gain: -22, lp: 4200, what: 'the hearth crackles', meaningful: true },
    fx(0, 'sfx-e3-court', 4.2, -10, 'a revelling court murmur', { offset: 0 }),
    fx(3.4, 'sfx-e3-court', 3.4, -11, 'the court, the table', { offset: 4.0 }),
    fx(.4, 'sfx-e3-slippers', 2.6, -13, 'slippers on the marble', { offset: 2.0 }),
    fx(E.YO - .4, 'sfx-e3-cakes', 6.0, -7, 'the cake tower: plates, and the tenth set down', { offset: 0 }),
    fx(E.BELL - .1, 'sfx-e3-bell', 1.2, -4, 'FLASH: the bell lifted off its post', { offset: 1.2 }),
    fx(S.yo3 + 1.0, 'sfx-cloth-squeaks', 1.4, -12, 'Haldor shifts on his cushions', { offset: 0 }),
    fx(S.yo4 + .6, 'sfx-e3-court', 2.8, -11, 'the court applauds', { offset: 8.0 }),
    fx(S.lounge, 'sfx-e3-buckle', 1.2, -10, 'a goblet, a chuckle', { offset: 0 }),
    fx(S.lounge + 1.0, 'sfx-e3-slippers', 1.6, -13, 'slippers', { offset: 5.0 }),
    fx(E.SL - .1, 'sfx-cloth-squeaks', 1.2, -12, 'Slythe at the fire', { offset: 2.0 }),
    fx(E.VIL - .1, 'sfx-e3-villagefire', 1.2, -4, 'FLASH: the village burning', { offset: 1.5 }),
    fx(E.TOSS - .35, 'sfx-e3-paperfire', 5.0, -6, 'the dispatches into the fire', { offset: 0 }),
    fx(S.sl3 + 2.8, 'sfx-hall-hush', 1.6, -14, 'the hall, a beat', { offset: 0 }),
    fx(S.bored, 'sfx-e3-slippers', 2.0, -13, 'slippers, a yawn', { offset: 8.0 }),
    fx(S.bored + 1.5, 'sfx-gold-tink', .6, -10, 'the golden carrot taken up', { offset: 0, rate: .95 }),
    fx(S.ka1, 'sfx-hall-hush', 2.0, -12, 'a hush: the pumpkin helmet', { offset: 0 }),
    fx(E.RUN - .1, 'sfx-e3-charge', 6.4, -5, 'the slow-motion charge: stretched drums, slow boots', { offset: 0 }),
    fx(S.poke - .1, 'sfx-cloth-squeaks', 1.0, -11, 'a golden carrot flicked', { offset: 1.0 }),
    fx(S.poke + .4, 'sfx-e3-fall', 4.0, -4, 'the flop, the pumpkin rolling', { offset: 0 }),
    fx(S.ka2 + 1.4, 'sfx-e3-court', 2.4, -12, 'the court sniggers', { offset: 3.0 }),
    fx(S.joy, 'sfx-e3-buckle', 1.2, -10, 'Haldor laughs, a clink', { offset: 0 }),
    fx(S.end, 'sfx-hall-hush', 2.6, -14, 'the room, the fire', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -24, attack: 1.0, release: 2.0, bright: .8,
      chords: [[.1, S.sl1 - .2, ['C3', 'G3', 'C4', 'E4']], [S.sl1, S.ka1 - S.sl1 - .1, ['F2', 'C3', 'F3', 'A3', 'C4']], [S.ka1, S.fall - S.ka1 - .1, ['G2', 'D3', 'G3', 'B3']], [S.fall, END - S.fall - .1, ['C2', 'G2', 'C3', 'E3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.7 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
