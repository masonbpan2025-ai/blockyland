import { E, END, S } from './timeline.js';

// Clip 1's sound (the speed process, 2026-12-18): the game's rain all clip (the bed: rain alone is no story sound), and under it every beat has its own: the exile's knee in the mud, the farmer's snort, the shaking breath,
// the clod lifted off the rail, the cloth of the hand-over, the heavy wet SQUELCH of the block in the bowl (ep4-open-sfx), the bowl set on the wood, the boots dragged out of the mud, Hugh's quick steps and the sleeve on the
// forearm, his knee in the mud, the clod taken out of the bowl; the two lines; a low score; under the title the last crumb and the wind. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip01/sfxTakes.mjs: an
// SFX prompt only); the rain, the cloth and the wind are episode 2's and 3's, copied there. Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-rain', gain: -13, lp: 7000, what: 'The game\'s rain on mud and wet wheat, all clip' },
    fx(.1, 'sfx-e4-knee', 1.3, -9, 'Caspian\'s knee settles in the mud at the fence', { offset: 1.2, ...M }),
    fx(E.SNORT, 'sfx-e4-snort', 2.0, -3, 'The farmer\'s snort at the held-out bowl (ep4-open-sfx)', M),
    fx(3.1, 'sfx-e4-breath', 1.6, -11, 'Caspian\'s breath, thin with hunger, in the rain', { offset: 0, ...M }),
    fx(E.PICK + .45, 'sfx-e4-clod', 1.8, -7, 'The clod lifted off the rail: a wet scrape and a thud', { offset: 0, ...M }),
    fx(E.GIVE - .1, 'sfx-ls15-cloth', 1.0, -13, 'The farmer\'s sleeve as his arm swings over the bowl', { offset: .6, ...M }),
    fx(E.SQUELCH - .08, 'sfx-e4-squelch', 2.1, -1, 'The heavy wet SQUELCH of the dirt block in the bowl (ep4-open-sfx)', { offset: 0, ...M }),
    fx(8.4, 'sfx-e4-breath', 3.0, -9, 'Caspian\'s breath through his teeth, shaking, over the block', { offset: 2.6, ...M }),
    fx(E.PUT + .35, 'sfx-e4-clod', 1.3, -9, 'The bowl set down on the wooden rail', { offset: 2.6, ...M }),
    fx(E.LEAP + .02, 'sfx-e4-mudsteps', 1.0, -4, 'His boots dragged out of the mud as he leaps up', { offset: 0, ...M }),
    fx(E.LEAP, 'sfx-ls15-cloth', 1.2, -10, 'His cloak flung out as he rises', { offset: 1.0, ...M }),
    fx(E.WALK, 'sfx-e4-mudsteps', E.ARRIVE - E.WALK + .2, -6, 'Hugh\'s quick steps through the mud', { offset: 1.2, ...M }),
    fx(E.GRAB + .2, 'sfx-ls15-cloth', 1.2, -6, 'Hugh\'s hand closes on the sleeve: leather and cloth', { offset: .3, ...M }),
    fx(17.1, 'sfx-e4-breath', 1.6, -9, 'Caspian panting, held', { offset: 4.2, ...M }),
    fx(E.KNEEL_H + .28, 'sfx-e4-knee', 1.6, -3, 'Hugh\'s knee in the mud (ep4-open-sfx)', M),
    fx(E.TAKE + .65, 'sfx-e4-clod', 1.4, -8, 'The clod taken out of the bowl', { offset: .6, ...M }),
    fx(E.GIVE_H + .1, 'sfx-ls15-cloth', 1.2, -10, 'Hugh\'s sleeve as the block comes down', { offset: .2, ...M }),
    fx(E.GIVE_H + .55, 'sfx-e4-clod', 1.2, -10, 'The block settles into Caspian\'s hand', { offset: 3.0, ...M }),
    fx(27.4, 'sfx-e4-breath', 1.8, -12, 'Caspian\'s breath, slower', { offset: 5.0, ...M }),
    fx(E.THINK + .4, 'sfx-e4-clod', 1.0, -11, 'Crumbs from the block under his thumb', { offset: 3.2, ...M }),
    fx(31.0, 'sfx-ls15-cloth', 1.4, -15, 'His cloak settles', { offset: .8, ...M }),
    fx(32.2, 'sfx-e4-breath', 1.5, -13, 'One long breath out', { offset: 1.0, ...M }),
    fx(S.title + .6, 'sfx-e4-clod', 1.0, -13, 'A last crumb falls (the title)', { offset: 3.3, ...M }),
    fx(S.title + 1.6, 'sfx-e3-windfade', 3.0, -17, 'Wind over the field under the card', { offset: 0, ...M }),
    fx(S.title + 3.0, 'sfx-e4-breath', 1.5, -15, 'And one breath more', { offset: 5.2, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -15, attack: .8, release: 1.4, bright: .3,
      chords: [[1.0, 7.2, ['D2', 'A2', 'F3']], [S.eyes, S.leap - S.eyes + 2.8, ['Bb1', 'F2', 'Db3']], [S.grab + .6, 5.0, ['G1', 'D2', 'Bb2']], [S.hero, 5.8, ['Eb2', 'Bb2', 'G3'], ['Bb3']], [S.give, 3.4, ['D2', 'A2', 'F3']], [S.think, 3.8, ['G1', 'D2', 'Bb2']], [S.title, END - S.title - .1, ['D2', 'A2', 'F3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
