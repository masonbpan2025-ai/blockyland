// Clip 25's sound (B-19, 2026-12-21; on from clip 23 since B-46, 2026-12-28): clip 23's last sound carried on (its swords on the boards from the same place in the take, the cheer, the wind, the braziers, the strings' chord), the cheer rolling out in three steps and the evening wind coming in, a few cloth and fire sounds, then the
// cards under a low chord, the wind and the fires. Never more than 3 s without a meaningful sound (the wind and the fires run through the whole clip); no fade at the seam.
import { E, END, S } from './endTimeline.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 4200, what: 'the river wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c16-brazier', gain: -26, lp: 3600, what: 'the fire in the eight bronze braziers, crackling on the pillars', meaningful: true },
    fx(0, 'sfx-e3-end-sfx', 22.3, -6, 'ep3-end-sfx: the cheer rolling round the bluff and dying into the evening wind, the fires crackling on the pillars (the new take)', { offset: 0 }),
    fx(0, 'sfx-e3-ku-meat-sfx', 3.4, -2, 'the swords beaten on the shields and the cheer (the take of clip 23, carried on from where it stops)', { offset: 9.4 }),
    fx(0, 'sfx-e3-cheer', 3.6, -9, 'the hosts cheer under it', { offset: 17.0 }),
    ...[0, 1, 2, 3, 4].map(k => fx(.2 + k * .55, 'sfx-c15-shield', 1.0, -8, 'a board struck in the ring', { offset: 0 })),
    fx(1.2, 'sfx-cloth-squeaks', 2.4, -17, 'the banners settle on the pillars', { offset: 3.0 }),
    // the bow goes up (B-44): his sleeve, a bright ring as it stands over his head, and every host answers; Qi's horns over it
    fx(E.RAISE - .05, 'sfx-c07-robe', .9, -8, 'Haldor\u2019s sleeve as the arm goes up', { offset: 4.0 }),
    fx(E.RAISE + .42, 'sfx-e3b-ping', 1.4, -3, 'the red bow stands over his head: a bright ring', { offset: 0 }),
    fx(E.RAISE + .5, 'sfx-e3-cheer', S.fade - E.RAISE + .5, 1, 'every host roars for the raised bow', { offset: 4.0 }),
    fx(S.army, 'sfx-e3-horns', 4.2, -4, 'Qi\u2019s horns answer over the fields', { offset: 0 }),
    fx(S.sky + 3.4, 'sfx-e3-windfade', 4.0, -15, 'the evening wind comes in over the bluff', { offset: 0 }),
    fx(S.sky + 1.2, 'sfx-c07-robe', 1.6, -17, 'Haldor\u2019s robe in the evening wind', { offset: 4.0 }),
    fx(S.fade - .6, 'sfx-e3j-windgrass', 3.0, -16, 'the wind in the grass below the bluff', { offset: 0 }),
    fx(S.c1 + .2, 'sfx-c16-brazier', 3.0, -14, 'a log settles in the fire', { offset: 6.0 }),
    fx(S.c2 + .1, 'sfx-c19-wind', 3.0, -19, 'the wind, alone', { offset: 2.0 }),
    fx(S.c3 + .1, 'sfx-c16-brazier', 3.0, -15, 'the fires crackle on', { offset: 12.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.8, release: 2.8, bright: .45,
      chords: [[.1, S.lift, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4', 'E4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -5, attack: .5, release: 2.0, bright: .65, meaningful: true,      // (the theme's rise under the raised bow)
      chords: [[E.RAISE, S.army - E.RAISE + .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3'], ['Bb3', 'D4']], [S.army, S.sky - S.army + .1, ['C2', 'G2', 'C3', 'E3', 'G3'], ['C4', 'E4']], [S.sky, S.c1 - S.sky - .3, ['D2', 'A2', 'D3', 'F#3', 'A3'], ['D4', 'F#4', 'A4']]] },
    // the end titles (B-33, 2026-12-21): the main theme, full, under the cards (episode 2's clip26 cue, the strings in D minor, then B-flat with D and F above), as under the lesson and the next-time card of episodes 1 and 2
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: .9, release: 2.0, bright: .55, meaningful: true,
      chords: [[S.c1, S.c3 - S.c1 - .1, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.c3, END - S.c3 - .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
