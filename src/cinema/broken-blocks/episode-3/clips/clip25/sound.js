// Clip 25's sound (row 21, IV.2; the speed process, 2026-12-17): the river wind and the braziers under all of it, the feast's hush, the three's steps, the tray set on the table and the cup (the take `sfx-e3-ga-last-sfx`, 7 s: cups, the tray, Galen's cough, the lamps:
// its first seconds at the tray and the cup, its end at the cough), the drain, `ep3-yo1` (12.39 s), `ha-first` (9.78 s), `ga-last` (11.21 s), a flash's own sound (the horn of the investiture; a beam's creak). Never more than 3 s without a meaningful sound; no fade at a seam.
import { E, END, S } from './timeline.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -22, lp: 3600, what: 'the night wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c16-brazier', gain: -25, lp: 3600, what: 'the fire in the eight braziers and the lamps', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-assembly', gain: -24, lp: 4200, what: 'the murmur of the feast', meaningful: true },
    fx(.2, 'sfx-cloth-squeaks', 3.0, -16, 'robes and chairs at the feast', { offset: 1.0 }),
    fx(E.STEP + .1, 'sfx-c15r3-feet', 3.6, -13, 'the three step in behind the chair', { offset: 0 }),
    fx(E.TRAY + 2.0, 'sfx-e3-ga-last-sfx', 2.4, -9, 'the tray set down on the table, cups touching (the take ga-last-sfx, its first seconds)', { offset: 0 }),
    fx(E.CUP + .6, 'sfx-c07-robe', 1.6, -15, 'Slythe’s sleeve as he holds out the cup', { offset: 2.0 }),
    fx(E.DRINK + .8, 'sfx-c15-breath', 2.0, -12, 'Haldor drains the cup', { offset: 1.0 }),
    fx(S.down + .75, 'sfx-gold-tink', .5, -8, 'the cup set down on the table', { offset: 0 }),
    fx(E.BOW + .1, 'sfx-c07-robe', 1.8, -15, 'Kaelen’s silk as he bows', { offset: 3.0 }),
    fx(S.haldorF + .3, 'sfx-hall-hush', 2.4, -19, 'the feast goes quiet round Haldor’s laugh', { offset: 2.0 }),
    fx(S.flashB - .05, 'sfx-ls16-horn', 1.4, -8, 'the horn of the investiture (a flash)', { offset: 0 }),
    fx(S.haldorG + .5, 'sfx-c19-wind', 2.8, -18, 'the wind in the lanterns', { offset: 3.0 }),
    fx(E.COUGH + .1, 'sfx-e3-ga-last-sfx', 2.2, -8, 'Galen coughs, softly (the take ga-last-sfx, its second half)', { offset: 4.2 }),
    fx(S.flashT - .05, 'sfx-c15-creak', .9, -9, 'a beam creaks on a shoulder (a flash)', { offset: 0 }),
    fx(S.galenG + .6, 'sfx-hall-hush', 3.0, -19, 'the courtiers smile on in the lamplight', { offset: 4.0 }),
    fx(S.watch + .2, 'sfx-cloth-squeaks', 2.4, -18, 'cloth, a held breath', { offset: 4.0 }),
    fx(S.watch + 3.2, 'sfx-c15-breath', 1.8, -17, 'Galen’s breath', { offset: 1.0 }),
    fx(E.RACK + .3, 'sfx-c19-wind', 4.5, -17, 'the wind, a lamp flickering', { offset: 2.0 }),
    fx(50.4, 'sfx-e3f-feast-late', 4.6, -13, 'the feast goes on behind Galen: lords murmuring, a cup set down, laughter at a far table, a servant’s steps (B-16/sound sweep, 2026-12-20)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -24, attack: 2.0, release: 3.0, bright: .35,
      chords: [[.1, S.line - .1, ['A1', 'E2', 'A2', 'C3', 'E3']], [S.line, E.COUGH - S.line, ['A1', 'E2', 'A2', 'C3', 'E3', 'A3']], [E.COUGH, END - E.COUGH - .2, ['F1', 'C2', 'F2', 'Ab2', 'C3', 'Eb3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
