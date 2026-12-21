// Clip 22's sound (row 18, IV.1a; the speed process, 2026-12-15): the river wind and the braziers under all of it, the banners' cloth, the lords' horses at the foot and their dismount, the march up the steps, the shields of the ring, the hush of the line, the imperial fanfare (new take sfx-e3-fanfare),
// the Envoy's steps and the tray's tink, `ep3-ku-aaron` and `ep3-ku-lucian` (the voices; the assembly's murmur under them, sfx-e3-assembly), and the flashes' own short sounds (the gate bursting, Qi's horn from the ridge, a blade slipping out at Kestrel, the bricks, an oar creaking away, sfx-e3-oars).
// Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end or past its take.
import { E, END, S } from './timeline.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 4200, what: 'the river wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c16-brazier', gain: -27, lp: 3600, what: 'the fire in the eight bronze braziers', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.ring - .5, to: END, take: 'sfx-e3-assembly', gain: -21, lp: 5000, what: 'the murmur of the assembly', meaningful: true },
    fx(.2, 'sfx-cloth-squeaks', 3.0, -13, 'the banners snap on the pillars', { offset: 1.0 }),
    fx(S.banners + 1.5, 'sfx-c19-wind', 3.0, -14, 'a gust fills the banners', { offset: 2.0 }),
    fx(S.foot - .3, 'sfx-c12-horses', 8.0, -10, 'the lords’ horses come in at the foot', { offset: 0 }),
    fx(E.ARRIVE - .8, 'sfx-ls16-gallop', 2.4, -17, 'hooves on the stone, at a walk', { offset: 0, rate: .7 }),
    fx(E.OFF_G, 'sfx-c07-robe', 1.8, -11, 'George swings down', { offset: 1.0 }),
    fx(E.OFF_G + .55, 'sfx-c15r3-feet', 1.0, -10, 'his boots land on the stone', { offset: 0 }),
    fx(E.OFF_G + .6, 'sfx-gold-tink', .5, -10, 'armour settles', { offset: 0 }),
    fx(E.OFF_L, 'sfx-c07-robe', 1.6, -12, 'Lucian dismounts', { offset: 2.0 }),
    fx(E.OFF_L + .6, 'sfx-c15r4-feet', 1.0, -11, 'his boots land', { offset: 0 }),
    fx(E.OFF_C + .1, 'sfx-c07-robe', 1.6, -13, 'Corin dismounts', { offset: 3.0 }),
    fx(E.OFF_C + .7, 'sfx-gold-tink', .5, -9, 'a buckle', { offset: 0 }),
    fx(E.OFF_A, 'sfx-c07-robe', 1.4, -14, 'Aaron dismounts', { offset: 4.0 }),
    fx(E.CLIMB - .3, 'sfx-c15r10-march1', 8.0, -11, 'the lords march up the steps', { offset: 0 }),
    fx(E.CLIMB + 2.0, 'sfx-gold-tink', .5, -12, 'a chain of office', { offset: 0 }),
    fx(E.CLIMB + 4.5, 'sfx-c15r3-feet', 3.0, -14, 'boots on the sandstone', { offset: 0 }),
    fx(S.ring + .2, 'sfx-c15-shield', 1.3, -9, 'the guards ground their shields', { offset: 0 }),
    fx(S.ring + 1.4, 'sfx-c15r3-shield', 1.6, -12, 'a ripple of shields round the ring', { offset: 0 }),
    fx(S.line - .1, 'sfx-hall-hush', 3.6, -14, 'a hush as the lords take their line', { offset: 3.0 }),
    fx(S.line + .5, 'sfx-cloth-squeaks', 2.4, -16, 'robes settle', { offset: 2.0 }),
    fx(S.altar + .1, 'sfx-gold-tink', .5, -9, 'the buckle gleams', { offset: 0 }),
    fx(S.altar + .5, 'sfx-c07-robe', 1.6, -17, 'Haldor’s robes in the wind', { offset: 3.0 }),
    fx(E.FANFARE, 'sfx-e3-fanfare', 8.0, -2, 'THE IMPERIAL FANFARE of horns over the bluff', { offset: 0 }),
    fx(E.ENVOY, 'sfx-c15r3-feet', 4.0, -13, 'the Envoy climbs the central steps', { offset: 0 }),
    fx(E.ENVOY + 2.2, 'sfx-gold-tink', .5, -13, 'the tray’s tink', { offset: 0 }),
    fx(E.ENVOY + 4.0, 'sfx-c15r4-feet', 1.8, -14, 'his last steps', { offset: 0 }),
    fx(S.aaronA, 'sfx-hall-hush', 7.0, -19, 'the hush under Aaron’s whisper', { offset: 4.0 }),
    fx(S.flashG - .08, 'sfx-e3-gate-burst', 1.6, -4, 'Yan’s gate bursting (a flash)', { offset: 4.8 }),
    fx(S.aaronB + .2, 'sfx-c15-breath', 2.4, -17, 'a breath', { offset: 0 }),
    fx(S.flashK - .05, 'sfx-c07-slip', 1.0, -5, 'a blade out at Kestrel (a flash)', { offset: 0 }),
    fx(S.flashQ - .1, 'sfx-ls16-horn', 1.6, -6, 'Qi’s horn from the ridge (a flash)', { offset: 0 }),
    fx(S.flashH - .05, 'sfx-e3-bricks', 1.2, -7, 'the first course of bricks (a flash)', { offset: 0 }),
    fx(S.flashC - .05, 'sfx-e3-oars', 1.4, -8, 'oars creaking away (a flash)', { offset: 0 }),
    fx(S.luc4, 'sfx-hall-hush', 4.0, -20, 'the hush under Lucian’s last words', { offset: 6.0 }),
    fx(S.lucEnd + .3, 'sfx-cloth-squeaks', 2.4, -17, 'banners in the last light', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.8, release: 2.6, bright: .5,
      chords: [[.1, S.fanfare - .1, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']], [S.fanfare + 6.0, S.aaronA - S.fanfare - 6.0, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4']], [S.aaronA, S.luc0 - S.aaronA, ['A1', 'E2', 'A2', 'C3', 'E3', 'A3']], [S.luc0, END - S.luc0 - .2, ['F2', 'C3', 'F3', 'A3', 'C4', 'E4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
