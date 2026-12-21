import { E, END, S, TA, TW } from './timeline.js';

// Clip 31's sound (row 27, VI.1c; the speed process, 2026-12-17): the hall's air, the hearth and the revelling court under Haldor's roar; the key tossed and jingling into Slythe's palm (new take sfx-e3-keytoss); Slythe's even steps down the hall (new take sfx-e3-glide)
// with the court far behind him; Bors's steps into the doorway; the cloth of the shove; the oak door's creak and thud (clip 32's take sfx-e3-doorshut) on the flash of the bricks (clip 1's take sfx-e3-bricks); the hall's hush. Never 3 s with nothing; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -24, lp: 3200, what: 'The big hall: air and a faint echo', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-torch', gain: -23, lp: 4200, what: 'the hearth crackles', meaningful: true },
    fx(0, 'sfx-e3-court', 4.4, -10, 'a revelling court murmur', { offset: 0 }),
    fx(4.2, 'sfx-e3-court', 3.8, -11, 'the court laughs with him', { offset: 4.0 }),
    fx(7.9, 'sfx-e3-court', 3.0, -12, 'the court, a hush for the toss', { offset: 8.0 }),
    fx(E.TOSS - .15, 'sfx-e3-keytoss', 3.0, -5, 'the key tossed, then jingling into Slythe\'s palm', { offset: 0 }),
    fx(10.6, 'sfx-e3-court', 4.8, -12, 'the court, far behind', { offset: 2.0 }),
    fx(TW - .2, 'sfx-e3-glide', 8.0, -9, 'Slythe\'s even steps down the hall', { offset: 0 }),
    fx(TW + 7.7, 'sfx-e3-glide', 5.6, -9, 'his steps, nearer the door', { offset: 1.0 }),
    fx(S.door0 + .2, 'sfx-hall-hush', 2.2, -13, 'the hall, a held breath at the door', { offset: 0 }),
    fx(TA - 1.4, 'sfx-e3-slippers', 2.0, -11, 'Bors steps into the doorway', { offset: 3.0 }),
    fx(TA - .3, 'sfx-cloth-squeaks', 1.4, -11, 'the straight arm on the chest, the cloth', { offset: 1.0 }),
    fx(TA + 1.0, 'sfx-e3-slippers', 1.8, -12, 'Bors is eased back over the threshold', { offset: 6.0 }),
    fx(E.SHUT - .75, 'sfx-e3-doorshut', 2.6, -3, 'the oak door swings shut: a creak, then the thud (ep3-cave-sfx)', { offset: 1.5 }),
    fx(S.flashB - .05, 'sfx-e3-bricks', 1.2, -4, 'FLASH: a stone brick set into the wall', { offset: 0 }),
    fx(S.end, 'sfx-hall-hush', 3.2, -13, 'the room, the fire, the door shut', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -24, attack: 1.0, release: 2.0, bright: .8,
      chords: [[.1, S.catch - .1, ['C3', 'G3', 'C4', 'E4']], [S.catch, S.door0 - S.catch - .1, ['F2', 'C3', 'F3', 'A3', 'C4']], [S.door0, S.shove - S.door0 - .1, ['A2', 'E3', 'A3', 'C4']], [S.shove, END - S.shove - .1, ['D2', 'A2', 'D3', 'F3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.7 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
