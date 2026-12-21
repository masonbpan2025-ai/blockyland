import { E, END, S } from './timeline.js';

// Clip 8's sound (row 7, I.5; the speed process, 2026-12-15): ha-valley and ep3-aaron-awe, over the library's takes: the cold clear morning (wind), boots and hooves in the snow as the column walks, the horse pulled up, the boots landing,
// the knee in the snow (sfx-knee-stone), the three flashes' stings (the horn, the gallop, the axe on gold), the hand on the cloth, the remount, the horses walking away, the wave's cloth, and the cheer of Yan and Qi together (the cheer is sfx-e3-cheer, a new take, clip08/sfxTakes.mjs).
// Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -26, lp: 2400, what: 'A clear cold morning, a light wind over the snow', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.shoulder, take: 'sfx-c19-wind', gain: -30, lp: 3000, what: 'the valley', meaningful: true },
    fx(0, 'sfx-c15r10-march1', 7.0, -11, 'The column walks: hooves and boots in the snow', { offset: 0 }),
    fx(1.0, 'sfx-c20-crunch', 6.0, -12, 'Aaron’s bare feet crunching at the stirrup', { offset: 0 }),
    fx(3.4, 'sfx-c12-horses', 3.6, -17, 'Horses breathing, bits and harness', { offset: 2.0 }),
    fx(E.STOP - .2, 'sfx-c26-neigh', 1.4, -15, 'The lead horse is reined in', { offset: 0, rate: .85 }),
    fx(E.OFF + .5, 'sfx-cloth-squeaks', 1.0, -14, 'Haldor swings his leg over', { offset: 0 }),
    fx(E.OFF + 1.5, 'sfx-c20-crunch', 1.4, -8, 'His boots land in the snow', { offset: 3.0 }),
    fx(S.off + 3.2, 'sfx-c20-crunch', 1.6, -13, 'A step to the side', { offset: 6.0 }),
    fx(S.point + .1, 'sfx-cloth-squeaks', .9, -15, 'The arm comes up to point', { offset: 2.0 }),
    fx(S.point + 2.8, 'sfx-c12-horses', 3.4, -18, 'Horses shifting behind them', { offset: 5.0 }),
    fx(S.listen + .2, 'sfx-c19-wind', 3.0, -19, 'The quiet under the line', { offset: 1.0 }),
    fx(E.SHIFT + .1, 'sfx-c12-horses', 2.8, -21, 'Haldor’s horse walks a few steps on behind the lens (B-15)', { offset: 1.0 }),
    fx(S.smile + .3, 'sfx-c07-laugh', 1.2, -24, 'A warm low breath', { offset: 0, rate: 1.2 }),
    fx(E.KNEEL - .15, 'sfx-cloth-squeaks', .9, -12, 'Aaron drops', { offset: 0 }),
    fx(E.KNEEL + .3, 'sfx-knee-stone', 1.2, -9, 'The knee in the snow', { offset: 0, rate: 1.0 }),
    fx(S.flashA, 'sfx-c15r10-warhorn', .7, -9, 'FLASH: Qi on the ridge, a horn', { offset: 2.0 }),
    fx(S.flashB, 'sfx-ls13-gallop', .7, -7, 'FLASH: the charge, a gallop', { offset: 3.0 }),
    fx(S.flashC, 'sfx-gold-tink', .7, -5, 'FLASH: the axe on the gold', { offset: 0, rate: .8 }),
    fx(S.kneelD + .4, 'sfx-c12-horses', 3.0, -18, 'The column waits, breathing', { offset: 3.0 }),
    fx(S.face + 1.0, 'sfx-c19-wind', 3.0, -20, 'The wind drops for the vow', { offset: 3.0 }),
    fx(E.HAND - .1, 'sfx-cloth-squeaks', .9, -13, 'The hand on his shoulder', { offset: 4.0 }),
    fx(E.HAND + 1.1, 'sfx-c20-crunch', 1.4, -11, 'Aaron rises out of the snow', { offset: 8.0 }),
    fx(E.MOUNT - 1.6, 'sfx-c20-crunch', 1.8, -10, 'Haldor walks to his horse and steps up onto the drift (B-15)', { offset: 3.0 }),
    fx(E.MOUNT + .8, 'sfx-cloth-squeaks', 1.4, -11, 'and climbs into the saddle', { offset: 1.0 }),
    fx(E.MOUNT + 2.6, 'sfx-c26-neigh', 1.4, -14, 'The horse', { offset: 3.0, rate: .95 }),
    fx(S.remount + 3.4, 'sfx-c15r10-march1', 6.0, -10, 'The column moves off', { offset: 10.0 }),
    fx(S.wave + .2, 'sfx-cloth-squeaks', 1.2, -13, 'Aaron’s arm going up', { offset: 6.0 }),
    fx(S.wave + .3, 'sfx-c12-horses', 3.6, -16, 'The column going away', { offset: 8.0 }),
    fx(S.answer + .3, 'sfx-c15r10-march1', 3.0, -12, 'Hooves', { offset: 16.0 }),
    fx(E.CHEER - .1, 'sfx-e3-cheer', 4.6, -4, 'Yan and Qi cheering together across the valley (the new take, sfx-e3-cheer)', { offset: 0 }),
    fx(S.cheerB - .3, 'sfx-e3-cheer', 2.4, -6, 'and the Yan soldiers at the stone', { offset: 2.0 }),
    fx(E.CHEER + .1, 'sfx-ls16-horn', 4.0, -14, 'Qi\u2019s horn', { offset: 0 }),
    fx(E.CHEER + 1.4, 'sfx-c15r10-march1', 3.2, -10, 'boots crunching snow', { offset: 4.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: 1.2, release: 2.2, bright: .55,
      chords: [[.1, S.off - .1, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4']], [S.off, S.kneelA - S.off, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']], [S.kneelA, S.shoulder - S.kneelA, ['B1', 'F#2', 'B2', 'D3', 'F#3', 'B3']], [S.shoulder, S.wave - S.shoulder, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']], [S.wave, END - S.wave - .1, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
