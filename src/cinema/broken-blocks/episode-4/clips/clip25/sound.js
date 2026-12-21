import { E, END, S } from './timeline.js';

// Clip 25's sound (the speed process, 2026-12-20): Chu's camp by day (the bed sfx-e4-campday, new; the siege's far edge sfx-e4-siegefar from clip 23), the king's courier's hooves, the skid, the horse blowing, the saddle, his running steps, the cloth as he holds the letter up,
// the paper crackling as it is read, Zoltan's snort, the cloth of the overarm throw, the slap of paper in the mud (sfx-e4-mudslap, new), the banner's wind in the flash, the horse standing under the sneer. The voice ep4-zo-letter carries the middle (17.0-25.3 s).
// The camp's bed is ambience (it does not count); every other second is a story sound. No fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound({ land = 0, tk = 0 } = {}) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-campday', gain: -17, lp: 8000, what: 'Chu\u2019s camp by day: a far drum, canvas, gear, a horse shifting (sfx-e4-campday)' },
    fx(0, 'sfx-e4-siegefar', 5.0, -12, 'The siege\u2019s far edge beyond the camp: a slow drum, shouts (sfx-e4-siegefar)', { offset: 1.0 }),
    fx(E.T0 - 1.3, 'sfx-e6-gallop', 5.4, -5, 'The king\u2019s courier galloping in along the camp\u2019s lane (sfx-e6-gallop)', { offset: .4 }),
    fx(E.T0 + 2.85 - .1, 'sfx-e6-skid', 3.0, -5, 'The horse slides to a stop (sfx-e6-skid)', { offset: 0 }),
    fx(E.T0 + 3.95 + .4, 'sfx-e4-snort', 2.0, -9, 'The courier\u2019s horse blowing after the gallop (sfx-e4-snort)', { offset: 0 }),
    fx(E.OFF - .05, 'sfx-e4-saddle', 3.0, -8, 'The saddle creaking, his boots landing (sfx-e4-saddle)', { offset: 0 }),
    fx(land + .1, 'sfx-armor-run', 2.4, -10, 'His steps and gear on the run to Zoltan (sfx-armor-run)', { offset: 0 }),
    fx(E.GIVE + .1, 'sfx-ls15-cloth', 1.6, -9, 'The courier\u2019s arm up with the letter, cloth (sfx-ls15-cloth)', { offset: .3 }),
    fx(E.TAKE + .4, 'sfx-e4-bookflip', 1.6, -9, 'The paper taken and opened (sfx-e4-bookflip)', { offset: 1.2 }),
    fx(S.hand + .6, 'sfx-e4-horsestand', 3.6, -14, 'Zoltan\u2019s horse standing, tack and breath (sfx-e4-horsestand)', { offset: .3 }),
    fx(S.insert + .2, 'sfx-e4-pagetap', 1.9, -9, 'The letter held up, the paper crackling (sfx-e4-pagetap)', { offset: 0 }),
    fx(S.insert + 1.9, 'sfx-ls15-cloth', 1.8, -11, 'His glove closing on the paper, leather and cloth (sfx-ls15-cloth)', { offset: .6 }),
    fx(E.SNORT, 'sfx-e4-snort', 1.4, -8, 'Zoltan snorts (sfx-e4-snort)', { offset: .3 }),
    fx(E.THROW0 - .1, 'sfx-ls15-cloth', 1.5, -8, 'The overarm throw: his cloak and arm (sfx-ls15-cloth)', { offset: .5 }),
    fx(E.LAND - .08, 'sfx-e4-mudslap', 1.84, -3, 'The letter lands flat in the mud: a papery slap and a squelch (sfx-e4-mudslap)', { offset: 0 }),
    fx(S.mud + .5, 'sfx-e4-horsestand', 2.6, -14, 'The horse shifting above the letter (sfx-e4-horsestand)', { offset: 1.0 }),
    fx(S.flash - .05, 'sfx-c19-wind', .5, -8, 'FLASH: the banner cracking in the wind (sfx-c19-wind)', { offset: 2.0 }),
    fx(S.last + .1, 'sfx-e4-snort', 1.6, -11, 'The horse blowing, the camp waiting (sfx-e4-snort)', { offset: .2 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.8, release: 2.2, bright: .25,
      chords: [[0, S.read, ['D2', 'A2', 'F3']], [S.read - .2, END - S.read + .2, ['Bb1', 'F2', 'Db3', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
