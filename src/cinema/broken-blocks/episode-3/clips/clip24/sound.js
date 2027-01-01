// Clip 24's sound (row 20, IV.1c; the speed process, 2026-12-17): the river wind and the braziers under all of it, the hush of the assembly, Galen's steps to the drum and the mallet taken off the skin, `ga-five` (23.16 s) the voice,
// the great drum's five strokes (the library's take `sfx-e3-ram-boom`, 4.8 s, one a command: a heavy boom with its tail), the lords' robes as they bow, a flash's own sound (wind on the river, a llama's creak), `six-swear` (4.44 s),
// the swords raised (a horn and shields), the cheer (`sfx-e3-cheer`, `sfx-e3-ku-meat-sfx`: the take of clip 23's roll round the amphitheatre) and Qi's horns to the end. Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end.
import { E, END, S } from './timeline.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 4200, what: 'the river wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c16-brazier', gain: -27, lp: 3600, what: 'the fire in the eight bronze braziers', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.oathA, take: 'sfx-e3-assembly', gain: -22, lp: 5000, what: 'the hush of the assembly', meaningful: true },
    fx(.2, 'sfx-cloth-squeaks', 3.0, -14, 'the banners snap on the pillars', { offset: 1.0 }),
    fx(E.WALK + .1, 'sfx-c15r4-feet', 2.2, -12, 'Galen walks to the great drum', { offset: 0 }),
    fx(E.WALK + 2.0, 'sfx-c07-robe', 1.6, -16, 'his robes settle at the drum', { offset: 1.0 }),
    fx(E.TAKE + .2, 'sfx-c15-thock-2', .8, -9, 'the mallet lifted off the skin', { offset: 0 }),
    fx(4.3, 'sfx-hall-hush', 3.2, -19, 'the hush before the oath', { offset: 2.0 }),
    fx(S.flashH, 'sfx-c19-wind', .5, -8, 'wind on the Heron (a flash)', { offset: 1.0 }),
    ...E.STROKES.map((t, k) => fx(t - .05, 'sfx-e3-ram-boom', 3.2, -2 - (k === 0 ? 0 : .5), `the great drum, stroke ${k + 1} of five`, { offset: 0 })),
    fx(E.BOW + .1, 'sfx-c07-robe', 1.8, -13, 'the lords bow, robe by robe', { offset: 3.0 }),
    fx(S.flashG, 'sfx-c15-creak', .5, -8, 'a llama’s pack creaks (a flash)', { offset: 0 }),
    fx(S.lordsC + .2, 'sfx-hall-hush', 2.0, -18, 'the lords hold their bow', { offset: 5.0 }),
    fx(S.sorin + .1, 'sfx-cloth-squeaks', 1.6, -18, 'Sorin shifts in his robes', { offset: 1.0 }),
    fx(S.lordsD + .2, 'sfx-hall-hush', 2.4, -19, 'the line of lords, heads bowed', { offset: 8.0 }),
    fx(S.galenF + .3, 'sfx-c19-wind', 2.4, -17, 'the wind in the banners', { offset: 4.0 }),
    fx(S.galenS, 'sfx-c15-breath', 1.2, -16, 'a breath before the oath', { offset: 0 }),
    fx(E.SWORDS - .35, 'sfx-ls16-horn', 2.6, -9, 'a horn as the swords go up', { offset: 0 }),
    fx(E.SWORDS + .1, 'sfx-c15-shield', 1.6, -12, 'swords and boards, the lords raise their blades', { offset: 0 }),
    fx(E.SWORDS + 1.3, 'sfx-c15r3-shield', 1.8, -13, 'the ring’s swords come up', { offset: 0 }),
    fx(E.VOICE_S + 3.4, 'sfx-e3-ku-meat-sfx', 6.35, -2, 'the six realms roar, swords on shields round the amphitheatre (the take ku-meat-sfx)', { offset: 3.0 }),
    fx(S.oathC, 'sfx-e3-cheer', 9.0, -6, 'the cheer rolls on', { offset: 6.0 }),
    fx(S.end - .3, 'sfx-e3-horns', 5.0, -10, 'Qi’s horns over the bluff', { offset: 6.0 }),
    fx(S.end + 4.4, 'sfx-c19-wind', 0.6, -20, 'the wind, last', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.8, release: 2.6, bright: .5,
      chords: [[.1, S.drumA - .1, ['C2', 'G2', 'C3', 'E3', 'G3']], [S.drumA, S.oathA - S.drumA, ['A1', 'E2', 'A2', 'C3', 'E3', 'A3']], [S.oathA, END - S.oathA - .2, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4', 'E4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
