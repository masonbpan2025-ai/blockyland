// Clip 23's sound (row 19, IV.1b; the speed process, 2026-12-15): the river wind and the braziers under all of it, the banners' cloth, the Envoy's climb and the tray's tink, `ku-meat` (21.32 s) and `ha-hegemon-rise` (14.35 s) the voices, the bow lifted and given (a tink, cloth),
// the horn as the bow goes up, Qi's horn from the ridge (the flash), Bors's sword on his board (CLANG), the ring of six armies answering (the take `sfx-e3-ku-meat-sfx`: swords on shields rolling round the amphitheatre, the cheer, STORY SFX) and a few single boards.
// Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end or past its take.
import { E, END, S } from './timeline.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 4200, what: 'the river wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c16-brazier', gain: -27, lp: 3600, what: 'the fire in the eight bronze braziers', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.bors, take: 'sfx-e3-assembly', gain: -22, lp: 5000, what: 'the hush of the assembly', meaningful: true },
    fx(.2, 'sfx-cloth-squeaks', 3.0, -13, 'the banners snap on the pillars', { offset: 1.0 }),
    fx(E.CLIMB + .1, 'sfx-c15r3-feet', 3.4, -12, 'the Envoy climbs the altar’s steps', { offset: 0 }),
    fx(E.CLIMB + 2.0, 'sfx-gold-tink', .5, -12, 'the tray’s tink', { offset: 0 }),
    fx(S.lords + .3, 'sfx-hall-hush', 3.6, -17, 'a hush along the line of lords', { offset: 3.0 }),
    fx(S.ring + .2, 'sfx-c15-shield', 1.3, -14, 'a shield grounded in the ring', { offset: 0 }),
    fx(S.envC + .4, 'sfx-cloth-squeaks', 2.4, -17, 'robes settle', { offset: 2.0 }),
    fx(S.alt + .5, 'sfx-c07-robe', 1.6, -17, 'Haldor’s robes in the wind', { offset: 3.0 }),
    fx(E.PICK + .3, 'sfx-c07-robe', 1.2, -12, 'the Envoy’s sleeve as his hand goes to the tray', { offset: 1.0 }),
    fx(E.PICK + 1.0, 'sfx-gold-tink', .5, -9, 'the red bow lifted off the silver tray', { offset: 0 }),
    fx(E.GIVE + .6, 'sfx-c07-robe', 1.4, -13, 'the bow passes from hand to hand', { offset: 2.0 }),
    fx(E.EXIT + .1, 'sfx-c15r4-feet', 2.4, -14, 'the Envoy steps down', { offset: 0 }),
    fx(E.EXIT + 1.2, 'sfx-c15-breath', 1.8, -16, 'a breath as the bow rises', { offset: 0 }),
    fx(E.RAISE - .1, 'sfx-ls16-horn', 2.2, -9, 'a horn as the bow goes up into the sun', { offset: 0 }),
    fx(S.hero + 3.0, 'sfx-c19-wind', 2.4, -17, 'the wind in the banners', { offset: 2.0 }),
    fx(S.lords2, 'sfx-hall-hush', 3.0, -19, 'the lords hold their breath', { offset: 5.0 }),
    fx(S.ringB + .3, 'sfx-c15r3-shield', 1.6, -15, 'boards shift in the ring', { offset: 0 }),
    fx(S.flashQ - .1, 'sfx-ls16-horn', 1.6, -6, 'Qi’s horn from the ridge (a flash)', { offset: 0 }),
    fx(E.BORS, 'sfx-c15-shield', 1.4, -3, 'CLANG: Bors’s sword on his board', { offset: 0 }),
    fx(E.BORS + .6, 'sfx-c15r3-shield', 1.8, -8, 'a second blow on the board', { offset: 0 }),
    ...[0, 1, 2, 3, 4, 5].map(k => fx(E.BEAT0 + k * .55, 'sfx-c15-shield', 1.0, -10 + k * .4, 'a board struck in the ring', { offset: 0 })),
    fx(E.BEAT0 - .3, 'sfx-e3-ku-meat-sfx', 6.35, -2, 'the swords beaten on the shields, rolling round the amphitheatre, the six-realm cheer (the take ku-meat-sfx)', { offset: 3.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.8, release: 2.6, bright: .5,
      chords: [[.1, S.hero - .1, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']], [S.hero, E.BORS - S.hero, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4']], [E.BORS, END - E.BORS - .2, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4', 'E4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
