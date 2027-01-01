// The new clip 1's sound (B-19, 2026-12-21; the cold open at Suncrown Bluff): the river wind and the braziers under all of it; the new take `sfx-e3-open2-sfx` (ep3-open2-sfx: the imperial horns, then the swords beaten on shields round the
// amphitheatre, the cheer) from the first frame; the banners' cloth; the Envoy's `ep3-open-envoy` (8.17 s); a horn as the bow goes up; the PING on the buckle (clip 3's `sfx-e3b-ping`); the library's ring take (`sfx-e3-ku-meat-sfx`,
// the roll of swords on boards) and boards struck one by one as the beat rolls round; the banners dipped; the cheer; the smash cut to black, and under the title card a low chord and the wind. Never more than 3 s without a meaningful
// sound; no fade at a seam; no cue runs past the end or past its take.
import { E, END, S } from './openTimeline-open19.js';
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.title, take: 'sfx-summit-wind', gain: -21, lp: 4200, what: 'the river wind on the bluff', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.title, take: 'sfx-c16-brazier', gain: -27, lp: 3600, what: 'the fire in the eight bronze braziers', meaningful: true },
    fx(.15, 'sfx-e3-open2-sfx', S.title - .15, -7, 'ep3-open2-sfx: the imperial horns, the swords beaten on the shields round the amphitheatre, the cheer (the new take, whole)', { offset: 0 }),
    fx(.3, 'sfx-e3-horns', 3.6, -8, 'the imperial horns over the bluff', { offset: 0 }),
    fx(.6, 'sfx-cloth-squeaks', 2.6, -14, 'the banners snap on the pillars and in the bearers\u2019 hands', { offset: 1.0 }),
    fx(S.envoy + .2, 'sfx-c07-robe', 1.6, -17, 'the Envoy\u2019s robes in the wind', { offset: 2.0 }),
    fx(S.haldorF + .3, 'sfx-c07-robe', 1.6, -16, 'Haldor\u2019s robes in the wind', { offset: 3.0 }),
    fx(E.RAISE - .15, 'sfx-ls16-horn', 2.4, -8, 'a horn as the bow goes up into the sun', { offset: 0 }),
    fx(S.hero + 1.4, 'sfx-c15-breath', 1.4, -17, 'a breath held on the altar', { offset: 0 }),
    fx(E.PING - .03, 'sfx-e3b-ping', 1.4, -2, 'PING! the low sun on Haldor\u2019s gold buckle', { offset: 0 }),
    fx(E.BEAT0 - .3, 'sfx-e3-ku-meat-sfx', 6.35, -3, 'the swords beaten on the shields, rolling round the amphitheatre (the library\u2019s ring take)', { offset: 3.0 }),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => fx(E.BEAT0 + k * .26, k % 2 ? 'sfx-c15r3-shield' : 'sfx-c15-shield', 1.0, -9 + k * .3, 'a board struck as the beat rolls round', { offset: 0 })),
    ...E.DIP0.map((t, k) => fx(t - .05, 'sfx-cloth-squeaks', 1.4, -11, `bearer ${k + 1} dips his banner toward the altar`, { offset: .4 * k })),
    fx(S.banners + .2, 'sfx-e3-cheer', S.title - S.banners - .2, -6, 'the cheer shakes the cliffs', { offset: 6.0 }),
    fx(S.wide - .2, 'sfx-e3-cheer', S.title - S.wide + .2, -4, 'the cheer, wide', { offset: 10.0 }),
    fx(S.title + .05, 'sfx-c19-wind', 4.2, -22, 'the wind, alone, under the card', { offset: 1.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.4, release: 2.2, bright: .5,
      chords: [[S.title + .05, END - S.title - .25, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
