import { E, END, S } from './timeline.js';

// Clip 11's sound (row 10, II.3a; the speed process, 2026-12-15): ep3-elder (12.88 s, from the elder's close-up) and ep3-beam (7.20 s, under the beam), over the library's takes: a soft morning (wind), the two horses coming up the road and halted, the boots landing in the grass,
// the convoy (boots and hooves on the road, horses breathing, a neigh slowed for the donkeys), the elder's breath and the hush round him, the beam: set down, the heave (the library's grunt and groan, the breath), the thud of the oak on his shoulder, Bors's boots, the second thud, the creak of the oak as they carry it.
// Three new takes (clip11/sfxTakes.mjs): sfx-e3-donkey, sfx-e3-foreman, sfx-e3-convoy. Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -27, lp: 2600, what: 'A soft morning wind over the hill', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.elderA, take: 'sfx-c19-wind', gain: -31, lp: 3200, what: 'the quiet on the hilltop', meaningful: true },
    fx(0, 'sfx-c15r10-march1', 4.6, -11, 'Two horses climbing the road at a trot', { offset: 6.0 }),
    fx(1.2, 'sfx-c12-horses', 3.4, -17, 'harness and breath', { offset: 1.0 }),
    fx(E.STOP - .2, 'sfx-c26-neigh', 1.4, -15, 'The lead horse is reined in', { offset: 0, rate: .9 }),
    fx(E.OFF_H + .3, 'sfx-cloth-squeaks', 1.0, -14, 'Haldor swings his leg over', { offset: 0 }),
    fx(E.OFF_H + 1.3, 'sfx-c15r3-feet', 1.2, -9, 'his boots land in the grass', { offset: 0 }),
    fx(E.OFF_G + .3, 'sfx-cloth-squeaks', 1.0, -15, 'Galen dismounts', { offset: 3.0 }),
    fx(E.OFF_G + 1.3, 'sfx-c15r3-feet', 1.2, -10, 'his boots land', { offset: 1.5 }),
    fx(S.off + 2.4, 'sfx-c15r4-feet', 2.8, -11, 'They walk to the families', { offset: 0 }),
    fx(S.meet, 'sfx-c15r4-feet', 3.2, -11, 'boots on the hilltop', { offset: 2.0 }),
    fx(S.meet + .4, 'sfx-e3-breath', 2.6, -17, 'the elder’s breath, held', { offset: 0 }),
    fx(S.convoy - .4, 'sfx-c15r10-march1', 6.6, -10, 'the convoy: boots and hooves on the road', { offset: 12.0 }),
    fx(S.convoy + .6, 'sfx-c12-horses', 5.0, -14, 'pack animals breathing', { offset: 6.0 }),
    fx(S.convoy + 2.0, 'sfx-e3-donkey', 3.2, -12, 'a donkey brays in the line', { offset: 0 }),
    fx(S.convoy + .2, 'sfx-e3-convoy', 5.6, -13, 'the convoy: boots, hooves, chests and sacks', { offset: 2.0 }),
    fx(S.chests + .2, 'sfx-e3-foreman', 3.4, -12, 'a foreman calls the line up the hill', { offset: 0 }),
    fx(S.chests + 3.0, 'sfx-e3-convoy', 1.6, -15, 'the line goes by', { offset: 9.0 }),
    fx(S.elderA + .1, 'sfx-e3-breath', 2.8, -18, 'the elder’s breath', { offset: 0 }),
    fx(S.chests - .2, 'sfx-c15r10-march1', 5.2, -9, 'the pack animals and the masons come up the hill', { offset: 20.0 }),
    fx(S.chests + .8, 'sfx-c12-horses', 3.6, -15, 'chests knocking on their flanks, the harness', { offset: 10.0 }),
    fx(S.chests + 2.4, 'sfx-c26-neigh', 1.4, -18, 'a llama’s hum (the neigh, slowed)', { offset: 2.0, rate: .6 }),
    fx(S.plots, 'sfx-c19-wind', 3.6, -21, 'the wind over the empty plots', { offset: 8.0 }),
    fx(S.plots + 1.6, 'sfx-c15r4-feet', 2.4, -14, 'boots passing behind the camera', { offset: 6.0 }),
    fx(S.elderB, 'sfx-e3-breath', 2.0, -17, 'the elder’s breath, a sob and a laugh', { offset: 1.0 }),
    fx(S.lay, 'sfx-c15r4-feet', 1.8, -12, 'Haldor walks to the beam', { offset: 3.0 }),
    fx(S.lay + .6, 'sfx-c15-creak', 1.4, -12, 'the oak creaks on the ground', { offset: 0 }),
    fx(E.HEAVE0, 'sfx-c16-grunt', 1.6, -8, 'he takes hold and heaves', { offset: 0 }),
    fx(E.HEAVE0 + .8, 'sfx-c15-creak', 1.6, -10, 'the beam’s head comes up off the grass', { offset: 0, rate: .9 }),
    fx(E.HEAVE1 - .1, 'sfx-c15r4-thock', .8, -7, 'the oak lands on his shoulder', { offset: 0, rate: .7 }),
    fx(E.HEAVE1 + .3, 'sfx-c16-groan', 1.8, -9, 'a groan under the weight', { offset: 0 }),
    fx(E.BEAM + 2.9, 'sfx-c16-groan', 1.6, -11, 'and another, comic', { offset: 0, rate: 1.15 }),
    fx(E.BORS + .2, 'sfx-c15r4-feet', 1.6, -11, 'Bors steps in', { offset: 5.0 }),
    fx(E.LIFT0 + .4, 'sfx-c16-grunt', 1.2, -12, 'Bors takes the tail and lifts', { offset: 0, rate: .8 }),
    fx(E.LIFT1 - .1, 'sfx-c15r4-thock', .8, -7, 'the oak lands on his shoulder, level', { offset: 0, rate: .6 }),
    fx(E.LIFT1 + .2, 'sfx-c07-laugh', 1.2, -14, 'Haldor’s breath goes out, he laughs', { offset: 0, rate: 1.1 }),
    fx(E.WALK, 'sfx-c15r4-feet', 3.6, -10, 'they carry it off, step for step', { offset: 0 }),
    fx(E.WALK + .3, 'sfx-c15-creak', 3.4, -12, 'the beam creaks across two shoulders', { offset: 2.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.4, release: 2.4, bright: .55,
      chords: [[.1, S.elderA - .1, ['D2', 'A2', 'D3', 'F3', 'A3', 'D4']], [S.elderA, S.chests - S.elderA, ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3']], [S.chests, S.lay - S.chests, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']], [S.lay, E.BORS - S.lay, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']], [E.BORS, END - E.BORS - .1, ['F2', 'C3', 'F3', 'A3', 'C4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
