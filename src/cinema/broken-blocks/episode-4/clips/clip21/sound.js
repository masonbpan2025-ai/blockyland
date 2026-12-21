import { E, END, S } from './timeline.js';

// Clip 21's sound (the speed process, 2026-12-20): Copper Keep's yard by day. The bed (the yard: a far smithy, a breeze, a hen, a horse shifting: sfx-e4-yardday, new) does not count for the 3 s rule; the story's own sounds carry it:
// the gallop and the slide (sfx-e6-gallop, sfx-e6-skid), the horse blowing (sfx-e4-snort), the saddle and the landing (sfx-e4-saddle), his steps in the yard (sfx-e4-streetsteps), the book handed over (sfx-e4-bookflip), the bench and the robe
// as Caspian stands (sfx-e4-creak, sfx-ls15-cloth), the finger on the page twice (sfx-e4-pagetap, new), the flash's hooves and shouts (sfx-e4-hoovesmany), the horse standing and the cloth at the nod. The voices ep4-courier and ep4-king carry the middle.
// No gap over 3 s, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-yardday', gain: -21, lp: 6000, what: 'The yard in the morning: a far smithy, a breeze, a hen' },
    fx(0, 'sfx-e6-gallop', 3.4, -4, 'One horse galloping up a dirt road, coming close (sfx-e6-gallop)', { offset: .6, ...M }),
    fx(E.STOP - .9, 'sfx-e6-skid', 3.0, -5, 'The horse slides to a stop on dust and stone (sfx-e6-skid)', { offset: 0, ...M }),
    fx(E.STOP + .4, 'sfx-e4-snort', 2.0, -9, 'The horse blowing hard after the gallop (sfx-e4-snort)', { offset: 0, ...M }),
    fx(E.OFF - .05, 'sfx-e4-saddle', 3.0, -8, 'The saddle creaking and his boots landing (sfx-e4-saddle)', { offset: 0, ...M }),
    fx(E.LAND + .1, 'sfx-e4-streetsteps', 2.4, -9, 'His running steps to the two at the bench (sfx-e4-streetsteps)', { offset: .6, ...M }),
    fx(S.courier + 3.0, 'sfx-e4-horsestand', 3.0, -13, 'The horse stamping behind him, blowing', { offset: .6, ...M }),
    fx(S.flashA - .02, 'sfx-e4-hoovesmany', .5, -3, 'FLASH: hooves and a roar of raiders in East-Hollow, cut short (sfx-e4-hoovesmany)', { offset: 2.2, ...M }),
    fx(E.TAKE - .15, 'sfx-e4-bookflip', 2.0, -8, 'The book changing hands, its leather and its pages (sfx-e4-bookflip)', { offset: .2, ...M }),
    fx(E.RISE, 'sfx-e4-creak', 1.2, -10, 'The bench creaking as the duke stands (sfx-e4-creak)', { offset: 0, ...M }),
    fx(E.RISE + .1, 'sfx-ls15-cloth', 1.6, -10, 'His robe as he stands', { offset: .5, ...M }),
    fx(E.TAP1 - .1, 'sfx-e4-pagetap', 1.9, -6, 'The finger taps the page twice (sfx-e4-pagetap)', { offset: 0, ...M }),
    fx(S.casL + .8, 'sfx-ls15-cloth', 1.2, -14, 'Caspian shifting his weight', { offset: 1.0, ...M }),
    fx(E.TAP2 - .1, 'sfx-e4-pagetap', 1.9, -6, 'The finger on the page again, on "Honor the Emperor" (sfx-e4-pagetap)', { offset: 0, ...M }),
    fx(S.decision + .2, 'sfx-e4-horsestand', 2.6, -12, 'The courier\u2019s horse standing in the yard behind them', { offset: .8, ...M }),
    fx(E.NOD - .1, 'sfx-ls15-cloth', 1.6, -9, 'His collar and robe as he nods', { offset: .4, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.6, release: 2.0, bright: .3,
      chords: [[0, S.courier, ['E3', 'B3', 'G4']], [S.courier - .2, S.tap - S.courier + .4, ['C3', 'G3', 'Eb4']], [S.tap - .2, END - S.tap + .2, ['A2', 'E3', 'C4', 'E4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
