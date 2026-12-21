import { E, END, S } from './timeline.js';

// Clip 21's sound (the speed process, 2026-12-09; VIII.9 re-planned by B-61: no map): the fortress (lava bubbling, the summons caught in it with a hiss and a flare, the cold road), the ruins of the Citadel
// (clip 19's cold wind and embers), then each realm's training under the narrator's line (feet, bows and arrows in hay, wooden swords, wolves, axes: existing takes), Ignis's line and the narrator's last line; the score: a low pedal, then the theme "broken and alone" (single notes), then one last
// full chord, then the end titles' full theme under the cards (exempt from the 3-second rule). No cue runs past the end; no fade at the seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    // VIII.8 the fortress
    bed(0, S.road, 'sfx-c21-lava', -10, 'The lava channel: slow bubbling, a low crackle', { lp: 4500 }),
    fx(.1, 'sfx-c20-parchment', 1.7, -9, 'The summons unrolled and read', { offset: .3, ...M }),
    fx(E.SCOFF, 'sfx-c15r4-feet', .8, -14, 'A boot shifts; the scoff', { offset: .2, ...M }),
    fx(E.FLARE - .1, 'sfx-c21-flare', 2.8, -4, 'The paper catches in the lava with a hiss and a flare', M),
    fx(S.face + .2, 'sfx-c21-lava', 2.2, -11, 'The lava under his face', { offset: 3.0, ...M }),
    bed(S.road, S.ruins, 'sfx-c21-road', -8, 'The cold wind on his own road', { lp: 3500 }),
    // VIII.9 the ruins of the Hallowed Citadel (clip 19's wind and embers), then the five realms, each with its own sound
    bed(S.ruins, S.chord, 'sfx-c19-wind', -11, 'Cold wind through the burnt city; it goes on under the realms'),
    fx(S.ruins + .4, 'sfx-ember-sizzle', 1.3, -13, 'Embers tick on the avenue', M),
    // B-65: each realm's training sounds under the line (existing takes: the army's feet, the bow's draw and loose, the arrow in its target, wood on wood, steel, hooves)
    fx(S.qin, 'sfx-c15r4-feet', .95, -6, 'Qin: the column marches', { offset: .5, ...M }),
    fx(S.chu, 'sfx-c15r4-draw', .45, -7, 'Chu: the rank at its draw, bows creaking', M),
    fx(S.chu + .3, 'sfx-c15r4-loose', .35, -4, 'Chu: the strings let go, one after another', M),
    fx(S.chu + .45, 'sfx-c15r4-loose', .3, -6, 'Chu: more strings let go', { offset: .1, ...M }),
    fx(S.chu + .52, 'sfx-c15r4-thock', .35, -6, 'Chu: arrows into the hay', M),
    fx(S.chu + .68, 'sfx-c15r4-thock', .3, -7, 'Chu: the last arrows in', { offset: .05, ...M }),
    fx(S.qi, 'sfx-c15r4-cheer', .8, -8, 'Qi: the captain order is answered, swords up, a cheer', { offset: .6, ...M }),
    fx(S.yan, 'sfx-armor-run', .95, -6, 'Yan: the wolves at a gallop on the snow, the troop wheeling', { offset: .4, ...M }),
    fx(S.jin, 'sfx-c15r4-cheer', .95, -9, 'Jin: the host answers, axes up', { offset: 1.2, ...M }),
    fx(S.jin + .3, 'sfx-c15r4-steel', .5, -10, 'Jin: axes lifted, steel against steel', M),
    fx(E.CHORD, 'sfx-ember-hiss', 1.4, -13, 'An ember hisses in the ruins under the last chord', M),
    // the score
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .9, release: 1.2, bright: .3,
      chords: [[.0, S.ruins - .1, ['D2', 'A2']],
        [S.ruins, 3.0, ['D4']], [S.ruins + 3.0, 2.6, ['F4']], [S.qin, 1.5, ['E4']], [S.qi, 1.4, ['A3']], [S.jin, 1.0, ['D4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -8, attack: .12, release: 2.4, bright: .5,
      chords: [[E.CHORD, 2.35, ['D2', 'A2', 'D3', 'F3', 'A3', 'D4', 'F4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: .9, release: 2.0, bright: .55,
      chords: [[S.card1, 3.9, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.card2, END - S.card2 - .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -11, master: -1.2 }, duck: { amb: -6, music: -7 }, ceil: -1.9 };
