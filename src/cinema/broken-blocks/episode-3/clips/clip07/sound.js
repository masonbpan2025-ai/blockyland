import { E, END, S } from './timeline.js';

// Clip 7's sound (I.4b, 2026-12-18). The battle's own and four lines (Aaron's sally, Bors's charge, Haldor's grin, the Chief's retreat). Every contact has its cue on
// its own frame (as the test's sound and clip 6's round 02 lay them): `hits` (clip07.js) gives the clip seconds of the buckle's CLANG, the golden sword on the axe, the
// bash, each landing, the two Bors rides down, the feet coming down off the horses, Aaron's loose and the arrow going in; without it (a static read of the plan) the
// planned marks of E stand. Each cue is cut out of a take already made, its offset on the take's own transient, so the transient plays on the frame. The new takes
// (clip07/sfxTakes.mjs): the hammer coming round, the garrison's roar, the rout, the cheer. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const LIFT = 6;
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain: gain + LIFT, what, meaningful: true, ...extra });
const hit = (t, take, peak, len, gain, what, o = {}) => fx(t - .03, take, len, gain, what, { offset: +(peak - .03).toFixed(3), ...o });
const FALLBACK = { blows: [{ t: E.CLANG, kind: 'clang' }, { t: E.BEAT, kind: 'beat' }, { t: E.BASH, kind: 'bash' }, { t: E.FLAT, kind: 'land' }, { t: E.RIDE1, kind: 'bowl' }, { t: E.RIDE2, kind: 'bowl' },
  { t: E.OFF + .6, kind: 'feet' }, { t: E.LOOSE, kind: 'loose' }, { t: E.HIT, kind: 'arrow' }], cutT: S.saddleCut + .53, bowlT: S.bowl + .07 };
export function makeSound(hits = null) {
  const H = hits ?? FALLBACK, B = H.blows;
  const per = { clang: b => [hit(b.t, 'sfx-e3y-clang', .20, 1.3, -6, 'The CLANG: the axe on the gold buckle, ringing')],   // (2026-12-19: the battle's own take; was sfx-e3-buckle, a buckle dropped on a flagstone floor)
    beat: b => [hit(b.t - .1, 'sfx-e3f-board', 1.25, .2, -14, 'the golden sword cuts the air'), hit(b.t, 'sfx-e3f-parry', .21, .45, -4, 'the golden sword on the axe: steel on steel')],
    bash: b => [hit(b.t, 'sfx-e3f-bash', .30, .45, -4, 'the bash: Bors\'s board into the Chief'), hit(b.t + .02, 'sfx-e3y-grunt', .39, .5, -5, 'the Chief\'s breath knocked out')],   // (2026-12-19: the battle's own take; was sfx-c16-grunt, four men hauling a ram on stone)
    land: b => [hit(b.t, 'sfx-e3y-fall', .80, .45, -3, 'a body thrown down on the snow')],   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
    bowl: b => [hit(b.t, 'sfx-e3f-bash', 1.08, .4, -5, 'a horse\'s shoulder throws a raider'), hit(b.t + .06, 'sfx-e3y-grunt', 1.09, .45, -7, 'his cry')],   // (2026-12-19: the battle's own take; was sfx-c16-grunt, four men hauling a ram on stone)
    feet: b => [hit(b.t, 'sfx-e3y-land', .20, .3, -17, 'boots come down hard on the snow off the horse')],   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
    loose: b => [hit(b.t, 'sfx-c15r3-loose', .16, .45, -6, 'Aaron looses on the move')],
    arrow: b => [hit(b.t, 'sfx-e3c-thuds', .05, .3, -7, 'the arrow goes in his back')],
    fall: b => [hit(b.t, 'sfx-e3y-fall', .80, .4, -11, 'he falls')] };   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
  const blows = B.flatMap(b => per[b.kind]?.(b) ?? []);
  const dropT = H.drop ?? (B.find(b => b.kind === 'beat')?.t ?? E.BEAT) + .45;   // (round 02, B-06: the axe's own landing, cineActing.dropPath's)
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 3000, what: 'The wind over the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3b-host2', gain: -24, lp: 5000, what: 'Two hosts on the field: horses, harness, banners in the wind' },
    fx(.05, 'sfx-e3e-cryr', 1.4, -8, 'The turner cries out as the hammer comes', { offset: 0 }),
    fx(S.aaronSees + .1, 'sfx-e3g-ride', 1.75, -7, 'The hammer coming round: hooves and a horn', { offset: 0 }),
    fx(E.BURST - .05, 'sfx-e3g-sally', 3.6, -10, 'The garrison roars out of the gate', { offset: 0 }),
    fx(S.wheel + .05, 'sfx-e3e-clash', 1.8, -6, 'The hammer wheels into the raiders\' rear: the crash', { offset: 2.2 }),
    hit(H.cutT, 'sfx-e3f-bash', .30, .4, -6, 'the cut from the saddle: a blow on helmet and shoulder'), hit(H.cutT + .5, 'sfx-e3y-fall', .80, .4, -6, 'he goes down'),   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
    hit(H.bowlT, 'sfx-e3f-bash', .30, .45, -5, 'the horse bowls a raider over'), fx(H.bowlT + .3, 'sfx-e3c-thuds', .9, -9, 'the blocks break', { offset: .3 }),
    fx(S.pullUp + .55, 'sfx-e3y-neigh', 1.4, -8, 'A horse rears as its rider pulls it up', { offset: .15 }),   // (2026-12-19: the battle's own take; was sfx-c26-neigh, horses on a stone parade square)
    fx(E.CLANG - .5, 'sfx-e3e-cryr', 1.2, -9, 'The Chief roars as he lunges', { offset: 0 }),
    ...blows,
    hit(dropT, 'sfx-e3f-slow', 2.34, .25, -7, 'the axe lands in the snow'),
    fx(S.rout + .05, 'sfx-e3g-rout', 4.6, -5, 'The rout: the raiders break for the crags', { offset: 0 }),
    fx(E.CHEER - .15, 'sfx-e3g-cheer', 2.5, -6, 'Qi\'s host cheers', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: .8, release: 1.0, bright: .45,
      chords: [[.05, S.sally - .05, ['G2', 'D3', 'G3', 'Bb3']], [S.sally - .05, S.borsRide - S.sally, ['Eb2', 'Bb2', 'G3', 'Bb3']], [S.borsRide - .05, S.rout - S.borsRide, ['C2', 'G2', 'C3', 'Eb3']], [S.rout - .05, END - S.rout - .05, ['G2', 'D3', 'G3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
