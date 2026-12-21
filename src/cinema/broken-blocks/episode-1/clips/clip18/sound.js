import { E, END, S } from './timeline.js';

// Clip 18's sound (the speed process, 2026-12-08): every story sound a new take (sfx-c18-*, CLIP18_SFX) or one of clips 15-17's where the
// sound is the same (the blink, the beacon's fire, the giant's stride, the wind, the funeral bell, the embers); the narrator's three lines
// and the emperor's and Pell's. The crown's ring is laid on the frame the game's drop lands it (makeSound is given it by clip18.js).
// Never more than 3 s without a meaningful sound, and no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound({ crownLands, stepIn }) {
  return [
    // VII.23 the climb: gravel, breath, the beacon's roar above, the city's fire below, the End-Walkers coming up
    fx(.0, 'sfx-c18-climb', 3.4, -4, 'Gravel sliding under hurrying boots, ragged breathing', M),
    fx(S.city, 'sfx-c18-climb', 2.6, -4, 'The climb goes on: stones, breath, a long dress', { offset: 3.4, ...M }),
    fx(S.eyes, 'sfx-c15r4-horde', 2.4, -8, 'Far below on the path, the End-Walkers climbing: feet, rasps and clicks', M),
    fx(S.eyes + 1.9, 'sfx-c18-climb', 1.6, -6, 'Gravel and breath', { offset: 6.0, ...M }),
    bed(0, END, 'sfx-c16-brazier', -14, 'The beacon\'s fire roaring above, the city burning below'),
    bed(0, S.black, 'sfx-c16-siege', -22, 'The siege far below', { lp: 1000 }),
    bed(S.top, S.black, 'sfx-summit-wind', -17, 'Wind on the summit', { lp: 1800 }),
    fx(S.top, 'sfx-c15r4-feet', 2.2, -8, 'Boots on the stone steps of the summit', M),
    // VII.24-25 the knees, the line, the answer
    fx(S.kneel + .05, 'sfx-c15r4-beacon', 3.0, -9, 'The beacon roars over the summit', M),
    fx(E.KNEEL - .02, 'sfx-knee-stone', 1.0, -4, 'He falls to his knees on the stone', M),
    fx(S.kneel + 1.7, 'sfx-c15-breath', 1.4, -9, 'His breath, ragged, as he stares out', M),
    fx(S.why - .1, 'sfx-ember-pinch', .9, -16, 'A spark pops in the fire', M),
    // VII.26 the ring: blinks one by one, the steps, the brave step, the blade drawn back
    ...E.BLINK.map((t, i) => fx(t - .06, 'sfx-c15r4-blink', 1.3, -3 - (i % 2) * 2, 'An End-Walker blinks in: a rush of air', { rate: 1 + .04 * i, ...M })),
    fx(E.STEPS + .1, 'sfx-c17-stride', 2.6, -3, 'Vex-Ahl\'s heavy steps climbing the last steps of stone', M),
    fx(S.brave - .1, 'sfx-c17-stride', 2.2, -5, 'His heavy steps along the summit', M),
    fx(stepIn - .05, 'sfx-c15r4-feet', .7, -9, 'The emperor\'s step in front of the boy: a boot scraping stone', M),
    fx(S.selene + .1, 'sfx-c17-stride', 1.5, -6, 'His steps stop', M),
    fx(E.RAISE - .1, 'sfx-c18-raise', 2.0, -3, 'A blade drawn back and raised overhead, then sudden silence', M),
    // VII.27 the black: one low toll under the narrator; then the crown
    fx(S.black, 'sfx-funeral-bell', 3.2, -8, 'One low toll in the black', M),
    fx(crownLands - .03, 'sfx-c18-crown', 1.6, -2, 'The crown on stone: a light metal ring, then it stops in soft ash', M),
    fx(S.crown + .2, 'sfx-ember-sizzle', 1.4, -16, 'The ash settles; embers tick', M),
    // VII.28 down the far side
    fx(S.down, 'sfx-c18-down', 4.3, -5, 'Slow measured steps going down the mountain in the dark', M),
    fx(S.lookBack, 'sfx-c18-down', 3.0, -7, 'The steps go on down; the gravel, a long dress', { offset: 4.3, ...M }),
    // VII.29 he passes; they blink away; the next picture
    fx(S.passes - .1, 'sfx-c17-stride', 2.4, -4, 'Vex-Ahl passes the old man as though he were a stone', M),
    ...[0, 1, 2, 3, 4].map(i => fx(E.OUT + .3 * i - .06, 'sfx-c15r4-blink', 1.3, -4 - i % 2 * 2, 'An End-Walker blinks away after him: a rush of air', { rate: .96 + .04 * i, ...M })),
    fx(S.bench + .1, 'sfx-ember-drip', 1.2, -12, 'The fire sinks: the tick of cooling embers', M),
    fx(S.bench + 1.4, 'sfx-ember-hiss', 1.1, -13, 'An ember hisses', M),
    bed(S.bench, END, 'sfx-summit-wind', -13, 'Dawn wind over the summit; ash stirring', { lp: 1800 }),
    // the score: dark strings under the climb and the summit; one held chord through the black and the crown; nothing under the raised blade
    { kind: 'MUSIC', recipe: 'strings', gain: -13, attack: .6, release: 1.2, bright: .4,
      chords: [[.1, S.kneel - .3, ['D2', 'A2', 'F3']], [S.kneel, S.ring - S.kneel - .2, ['Bb1', 'F2', 'D3'], ['F3', 'A3']], [S.ring, S.blade - S.ring - .1, ['G1', 'D2', 'Bb2', 'D3']],
        [S.black + 1.2, S.down - S.black - 1.4, ['D2', 'A2', 'F3']], [S.down, S.passes - S.down - .2, ['Bb1', 'F2', 'D3']], [S.passes, END - S.passes - .1, ['D2', 'A2']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
