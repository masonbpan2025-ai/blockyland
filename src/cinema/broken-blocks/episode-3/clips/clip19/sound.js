import { END, S, E } from './timeline.js';

// Clip 19's sound (III.5 first half, the full order, 2026-12-19): the far din of the battle; the wedge at the gallop into Chu's backs; the cut from the saddle; a man bowled by a horse's shoulder; Haldor's horse hauling in
// and rearing; Chu's centre breaking and running; the alliance's foot at the run into the breach; Bors's board fight (his cut across the board, the level cut, the sweep, the bash, the kick, the man falling on the grass).
// New takes sfx-e3p-* (clip19/sfxTakes.mjs, a prompt each, nothing else sent). Other clips' takes, their prompts read (2026-12-19): sfx-e3r-din (clip 15, the battle on this meadow), sfx-e3s-gallop (clip 16: heavy
// warhorses at the gallop on a grass meadow), sfx-e3k-rear (clip 18: a warhorse rearing on a grass battlefield), sfx-e3k-wallrun (clip 18: a wall of soldiers charging at a run across a dry grass meadow),
// sfx-e3j-routgrass (clip 10: a beaten band breaks and runs across a grassy meadow), sfx-e3j-bashwood (clip 10: a shield driven into a man, outdoors), sfx-e3j-fallgrass (clip 10: a soldier struck and falling on grass),
// sfx-e3k-flourish (clip 18: a sword swung fast through the air). Each take is laid so that its onset falls on its frame. Never more than 3 s without a meaningful sound; no fade at a seam; no cue past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain, what, meaningful: true, offset: 0, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-din', gain: -17, lp: 5200, what: 'The din of the battle on the meadow' },
    fx(S.into - .05, 'sfx-e3s-gallop', 3.0, -4, 'The wedge at the gallop into the backs of Chu\'s line'),
    fx(E.CUT - .12, 'sfx-e3p-ridecut', 1.6, -3, 'The cut from the saddle: the blade on the braced man, he goes down'),
    fx(E.BOWL - .1, 'sfx-e3p-bowl', 1.6, -3, 'The horse\'s shoulder takes the running man and throws him'),
    fx(S.through + .05, 'sfx-e3s-gallop', 2.4, -7, 'The riders on through the broken line', { offset: .6 }),
    fx(S.through + .2, 'sfx-e3j-routgrass', 5.0, -8, 'Chu\'s centre breaks and runs: shouts, boots, boards and axes dropped'),
    fx(E.REAR - .35, 'sfx-e3k-rear', 2.0, -4, 'Haldor hauls in; the horse rears, whinnies, comes down'),
    fx(S.pour - .2, 'sfx-e3k-wallrun', 3.0, -5, 'The alliance\'s foot at the run into the breach'),
    fx(S.runin - .15, 'sfx-e3k-wallrun', 3.0, -7, '... five at the run, close', { offset: .4 }),
    fx(E.BLOCK - .05, 'sfx-e3p-swordboard', 1.4, -3, 'A Chu sword cut laid across Bors\'s board'),
    fx(E.LEAN - .15, 'sfx-e3k-flourish', .96, -7, 'The level cut he leans out of: the blade through air'),
    fx(E.SWEEP - .1, 'sfx-e3p-swordboard', 1.2, -5, 'The sweep at the legs caught on the dropped board'),
    fx(E.BASH - .08, 'sfx-e3j-bashwood', 1.3, -3, 'The board driven into his chest'),
    fx(E.KICK - .06, 'sfx-e3p-kick', 1.4, -3, 'The sole in his belly'),
    fx(E.FALL - .1, 'sfx-e3j-fallgrass', 3.0, -5, 'He lands on his back on the grass'),
    { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: 1.2, release: 1.2, bright: .35,
      chords: [[.1, S.through - .1, ['D2', 'A2', 'D3', 'F3']], [S.through, S.pour - S.through - .1, ['Bb1', 'F2', 'D3', 'F3']], [S.pour, S.block - S.pour - .1, ['F2', 'C3', 'F3', 'A3']], [S.block, END - S.block - .1, ['D2', 'A2', 'D3', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
