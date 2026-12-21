import { E, END, S } from './timeline.js';

// Clip 26's sound (row 22, V.1; the speed process, 2026-12-15): ep3-joke (6.78 s), ep3-ka1 (8.40 s) and ep3-bors-urgent (6.03 s) over the soft court (sfx-e3-court, the hall's murmur, slippers, a spoon in a bowl), the laughter, the donkey and the breath of the two
// flashes, Bors's boots on the marble, and `ep3-bors-urgent-sfx` (sfx-e3-bors-urgent: laughter that stops, the awkward silence, a cup set down hard on the throne's arm at 7.5 s of the take). Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -24, lp: 3200, what: 'The big hall: air and a faint echo', meaningful: true },
    fx(0, 'sfx-e3-court', 6.4, -4, 'the soft court: murmur, a spoon in a bowl', { offset: 0 }),
    fx(6.2, 'sfx-e3-court', 4.6, -5, 'the court goes on', { offset: 5.0 }),
    fx(.4, 'sfx-e3-slippers', 5.6, -9, 'slippers shuffling on the marble', { offset: 7.0 }),
    fx(2.5, 'sfx-cloth-squeaks', 4.0, -9, 'silk and cushions', { offset: 0 }),
    fx(E.BOWL + .6, 'sfx-gold-tink', .5, -9, 'the bowl held out: a spoon tinks on it', { offset: 0 }),
    fx(S.bowl + 2.6, 'sfx-cloth-squeaks', 1.4, -12, 'a sleeve on the cushion', { offset: 1.0 }),
    fx(S.haha - .1, 'sfx-c07-laugh', 3.0, -10, 'Haldor laughs, the court with him', { offset: 0 }),
    fx(S.flashJ - .08, 'sfx-e3-donkey', .5, -8, 'FLASH: Jasper’s donkey', { offset: 0 }),
    fx(S.ka + .2, 'sfx-c07-laugh', 3.6, -12, 'the court roars', { offset: 2.0, rate: 1.1 }),
    fx(S.laugh, 'sfx-c07-laugh', 2.8, -11, 'the court laughs with him', { offset: 3.0 }),
    fx(S.ka + 3.6, 'sfx-e3-court', 2.4, -13, 'laughter and chatter', { offset: 2.0 }),
    fx(S.roar, 'sfx-c07-laugh', 2.0, -11, 'the court roars', { offset: 1.0, rate: 1.15 }),
    fx(E.DOOR, 'sfx-c15r3-feet', 4.0, -8, 'Bors’s boots in the doorway', { offset: 0 }),
    fx(E.DOOR + 3.8, 'sfx-c15r3-feet', 4.0, -9, 'Bors’s boots on the marble', { offset: 0 }),
    fx(E.DOOR + 7.6, 'sfx-c15r3-feet', 3.6, -10, 'his boots, nearer', { offset: 0 }),
    fx(S.flashG - .08, 'sfx-e3-breath', .5, -8, 'FLASH: Galen’s breath', { offset: 2.0 }),
    fx(S.pair - .6, 'sfx-hall-hush', 2.6, -15, 'the court falls silent', { offset: 0 }),
    fx(E.CLACK - 4.0, 'sfx-e3-bors-urgent', 6.5, -5, 'the awkward silence; the cup set down hard on the throne’s arm', { offset: 3.5 }),
    fx(E.CLACK - .02, 'sfx-gold-tink', .5, -6, 'the gilt cup on the gold arm', { offset: 0, rate: .8 }),
    fx(S.end, 'sfx-hall-hush', 4.4, -17, 'the hush of the hall', { offset: 3.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.4, release: 2.4, bright: .5,
      chords: [[.1, S.ka - .2, ['G2', 'D3', 'G3', 'B3', 'D4']], [S.ka, S.hall - S.ka - .1, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']], [S.hall, S.pair - S.hall - .1, ['E2', 'B2', 'E3', 'G3', 'B3']], [S.pair, END - S.pair - .1, ['A1', 'E2', 'A2', 'C3', 'E3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.7 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
