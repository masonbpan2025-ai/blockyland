import { E, END, S, NSTAMPS, STAMP_DOWN } from './timeline.js';
import { routSounds } from '../flashes/routs.js';

// Clip 18's sound (the speed process, 2026-12-11): the voices (ba-wait whispered, ga-wait calm); the treasury at night, quiet: the stone room's hush, a lamp's hiss and flutter, Bors's boots crossing the floor, the wooden stamp
// landing on its ledger on each of Galen's stamps (the stamp's own down mark), the ink brush and the paper between them, Haldor's wince and snore, a few strings. Every take is one the library has (clip18/sfxTakes.mjs records the
// four it did not); each is cut inside the clip, no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  const stamps = Array.from({ length: NSTAMPS }, (_, i) => fx(STAMP_DOWN(i) - .04, 'sfx-c18-stamp', .9, i % 2 ? -10 : -9, 'Galen\'s wooden stamp on the ledger', { offset: .55 }));
  const brush = Array.from({ length: NSTAMPS }, (_, i) => fx(STAMP_DOWN(i) + .75, 'sfx-c18-brush', 1.4, -17, 'The ink brush, a line in the margin', { offset: (i * 1.3) % 5.4 })).filter((_, i) => i % 2 === 0);
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-hall-hush', gain: -28, lp: 2200, what: 'The treasury at night, held', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c18-lamp', gain: -30, lp: 4200, what: 'The lamps hiss', meaningful: false },
    fx(0, 'sfx-c16-boots', 4.6, -14, 'Bors crosses the stone floor, soft', { offset: .3 }),
    fx(E.BA + 1.6, 'sfx-c16-boots', 2.4, -17, 'His last steps to the desk', { offset: 1.4 }),
    fx(.4, 'sfx-c18-lamp', 2.2, -17, 'A lamp flutters', { offset: 8.1 }),
    fx(S.twoA + .3, 'sfx-c18-paper', 2.2, -19, 'A ledger page turned', { offset: .2 }),   // (B-28: after the first flash, not under it)
    ...routSounds(fx, S.fR, S.fG),   // (B-28: the two flashes under "Two campaigns, two humiliations")
    fx(E.NURSE + .6, 'sfx-c16-grunt', 0.9, -10, 'Haldor winces, a low grunt', { offset: 1.2 }),
    fx(S.hal + 2.4, 'sfx-c16-snore', 2.4, -15, 'Haldor dozes: a snore', { offset: .25 }),
    fx(S.hal + 4.3, 'sfx-c16-snore', 1.2, -17, 'A second, softer snore', { offset: 2.9 }),
    fx(S.gal + .3, 'sfx-c18-paper', 2.4, -19, 'Paper squared on the desk', { offset: 2.3 }),
    fx(S.two2 + 1.2, 'sfx-c18-lamp', 2.4, -18, 'A lamp hisses', { offset: 10.0 }),
    fx(S.gal2 + 2.4, 'sfx-c18-paper', 2.2, -20, 'A page, turned slowly', { offset: 3.1 }),
    fx(END - 1.9, 'sfx-c18-lamp', 1.8, -19, 'The lamp, as the clip ends', { offset: 8.4 }),
    ...stamps, ...brush,
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.0, release: 1.6, bright: .1,
      chords: [[1.0, E.GA - 1.4, ['D2', 'A2', 'F3']], [E.GA, END - E.GA - .2, ['G2', 'D3', 'Bb3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
