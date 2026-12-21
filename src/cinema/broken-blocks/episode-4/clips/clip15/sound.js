import { E, END, L_C, S } from './timeline.js';

// Clip 15's sound (the speed process, 2026-12-19): Chu's deck at night, on from clip 14's beds (frogs and water, the torches, the court hushed under the voices, then easing up for the end). The story's own sounds carry
// the 3 s rule: the creak of Zoltan's grip, his hiss (ep4-zo-seize), cloth, Cyrus's laugh and toast (ep4-cyrus-laugh), the cups. Library and clip 14's takes only (frogs, torches, murmur, creak; claycup, cloth). No gap over 3 s, no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-frogs', gain: -16, lp: 9000, what: 'Frogs and water under the stilt deck, night insects' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-torches', gain: -22, lp: 8000, what: 'The torches crackling along the table' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.wide, take: 'sfx-e4-murmur', gain: -26, lp: 4000, what: 'The court hushed, a murmur under the voices' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.wide, to: END, take: 'sfx-e4-murmur', gain: -17, lp: 5000, what: 'The court easing back into its feast' },
    fx(.2, 'sfx-ls15-cloth', 1.4, -10, 'Zoltan\u2019s cloak and mail as his hand starts down', { offset: .3, ...M }),
    fx(S.hilt + .6, 'sfx-e4-creak', 1.7, -7, 'The leather of the grip creaks as his hand closes on the hilt (sfx-e4-creak)', { offset: 0, ...M }),
    fx(E.STEP + .1, 'sfx-ls15-cloth', 1.3, -10, 'Zoltan\u2019s mail as he steps in to the king\u2019s ear', { offset: .8, ...M }),
    fx(E.BACK + .2, 'sfx-ls15-cloth', 1.3, -11, 'Zoltan draws himself back up', { offset: .2, ...M }),
    fx(L_C + .2, 'sfx-ls15-cloth', 1.2, -11, 'Cyrus\u2019s robe shaking with his laugh', { offset: .5, ...M }),
    fx(E.TOAST + .15, 'sfx-e4-claycup', 1.3, -8, 'Cyrus\u2019s cup goes out across the table', { offset: .4, ...M }),
    fx(E.CASLIFT + .6, 'sfx-e4-claycup', 1.4, -8, 'Caspian\u2019s hand closes on his cup and lifts it in answer', { offset: .2, ...M }),
    fx(S.zEnd + .15, 'sfx-e4-creak', 1.7, -9, 'The grip creaks again, held', { offset: .2, ...M }),
    fx(S.zEnd + 1.7, 'sfx-ls15-cloth', 1.0, -13, 'Cloth, a breath behind the king', { offset: 1.0, ...M }),
    fx(S.wide + .5, 'sfx-e4-claycup', 1.3, -10, 'A cup set down somewhere down the table: the feast goes on', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: 1.2, release: 1.6, bright: .25,
      chords: [[0, S.cas + .5, ['G1', 'D2', 'Bb2', 'F3']], [S.laugh - .3, S.zEnd - S.laugh + .6, ['D2', 'A2', 'F3', 'A3']], [S.zEnd - .2, END - S.zEnd + .2, ['G1', 'D2', 'Bb2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
