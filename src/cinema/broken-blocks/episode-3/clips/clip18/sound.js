import { END, S, E } from './timeline.js';

// Clip 18's sound (III.4 second half, the full order, 2026-12-19; round 02 2026-12-20): the far din of the battle; Corin's sword flourish; the boards of Luvale's wall locking at Longspoon
// (the flash); the wall at the run and into Chu's north end (the crash heard first, the dragon's roar on the next cut); Haldor's horse rearing; his sword up (one lift); the banners' cloth in
// the wind under the five flashes; the four running past him (footsteps and cries: sfx-e3k-fourrun); the cavalry gathered and pushing off into the gallop on "CHARGE!"; the lines, one voice per
// shot. New takes sfx-e3k-* (clip18/sfxTakes.mjs, a prompt each, nothing else sent). Other clips' takes, their prompts read (2026-12-19): sfx-e3r-din (clip 15, the battle on this meadow),
// sfx-e3m-shieldlock (clip 14: shields locking together on a grass meadow), sfx-e3m-dragonroar (clip 13: the dragon across this valley), sfx-e3d-banner (clip 3: a heavy war banner snapping in a
// strong wind), sfx-e3m-hostgrass (clip 13: an army in ranks on a grass meadow, horses snorting and stamping).
// Each take is laid so that its onset or its loudest moment (film/scripts peaks) falls on its frame. Never more than 3 s without a meaningful sound; no fade at a seam; no cue past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain, what, meaningful: true, offset: 0, ...extra });
export function makeSound(T) {
  const run2 = E.GO + 2.5;
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-din', gain: -18, lp: 5200, what: 'The din of the battle on the meadow' },
    fx(E.RAISE + .2 - .6, 'sfx-e3k-flourish', .96, -7, 'Corin\'s sword swung up and turned over: the flourish'),
    fx(S.flashL - .04, 'sfx-e3m-shieldlock', 1.0, -8, 'Longspoon: the boards of Luvale\'s wall knock together as it locks'),
    fx(E.GO - .44, 'sfx-e3k-wallrun', 3.0, -6, 'Luvale\'s shield wall at the run, boots and boards, the men\'s shout'),
    fx(run2, 'sfx-e3k-wallrun', Math.min(3.0, E.HIT - .25 - run2), -8, '... the run goes on to Chu\'s flank'),
    ...(T?.alarm ? [fx(T.alarm, 'sfx-e3k-chualarm', 1.45, -8, 'B-18: Chu\'s men cry out as they see the wall coming at their flank'), fx(T.alarm2, 'sfx-e3k-chualarm', 1.0, -13, '... and further along, a yell', { offset: .4 })] : []),
    fx(E.HIT - .22, 'sfx-e3k-wallhit', 1.4, -4, 'The wall slams into Chu\'s north end'),
    fx(E.HIT + .3 - .22, 'sfx-e3k-wallhit', 1.0, -11, '... the deeper files hit, men of Chu thrown back'),
    fx(S.rear, 'sfx-e3m-dragonroar', 3.0, -4, 'The dragon roars (on the cut: the crash is heard first)'),
    fx(S.rear + .3, 'sfx-e3k-rear', 2.0, -5, 'Haldor\'s horse rears, whinnies, comes down'),
    fx(S.end1 + .02, 'sfx-e3k-flourish', .5, -11, 'Haldor\'s golden sword goes up: one lift, from the cut', { offset: .45 }),
    fx(S.ban0 - .3, 'sfx-e3d-banner', 2.0, -8, 'The five banners snapping in the wind'),
    fx(S.end2 - .1, 'sfx-e3k-fourrun', 1.7, -12, 'Four of his men run past him at the dragon: boots and cries'),
    fx(S.hero, 'sfx-e3m-hostgrass', 2.4, -12, 'The cavalry gathered: horses snorting and stamping, harness'),
    fx(E.PUSH - .18, 'sfx-e3k-gallop', 4.0, -4, 'The wedge pushes off into the gallop: the thunder of hooves'),
    fx(E.PUSH + 2.6, 'sfx-e3k-gallop', 2.0, -7, '... at the gallop along the bank', { offset: 1.6 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: 1.2, release: 1.2, bright: .35,
      chords: [[.1, S.rear - .2, ['D2', 'A2', 'D3', 'F3']], [S.rear, S.ban0 - S.rear - .1, ['Bb1', 'F2', 'D3', 'F3']], [S.ban0, S.hero - S.ban0 - .1, ['F2', 'C3', 'F3', 'A3']],
        [S.hero, END - S.hero - .1, ['D2', 'A2', 'D3', 'F3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
