import { E, END, S } from './timeline.js';

// Clip 22's sound (the full order, 2026-12-20): East-Hollow by day. The bed (the town by day, sfx-e4-townday; under the yard the square's far murmur, sfx-e4-murmur) does not count for the 3 s rule; the story's own
// sounds carry it (`ep4-ilian-sfx`): the hooves on the square (sfx-e22-hoovestone, new), the raiders' cries (clip 5's), the cut from the saddle on a board (sfx-e5-board), a raider thudding down (sfx-e22-thud,
// new) twice, the shoulder that bowls a man over (sfx-e4-shoulder), the slide and the rear (sfx-e6-skid, sfx-e22-rear, new), Dorian's running steps and breath, the grab and the struggle (sfx-e4-wrestle),
// the rebel standard torn down (sfx-e22-banner, new), the three's steps up to the hall (sfx-e4-hallsteps), the throne's creak, imperial trumpets (sfx-e22-trumpets, new), grateful cheers (sfx-e22-cheers, new).
// The heavy blows (the cut, the bowl) have their lens's impact shake (clip22/charge.js cams). No gap over 3 s, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, ...extra });
const M = { meaningful: true };
export function makeSound({ fall = null, rear = null, landBowl = null } = {}) {
  const FALL = fall ?? E.CUT + .45, REAR = rear ?? E.CUT + 3.08, LANDB = landBowl ?? E.BOWL + .6;
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.banner, take: 'sfx-e4-townday', gain: -22, lp: 6000, what: 'East-Hollow by day: the town round the square' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.banner, to: END, take: 'sfx-e4-murmur', gain: -24, lp: 5000, what: 'The square\u2019s murmur beyond the keep\u2019s wall' },
    fx(.15, 'sfx-e22-hoovestone', 5.0, -10, 'Jin\u2019s riders coming on, far off, on the stones (sfx-e22-hoovestone)', { offset: 0, ...M }),
    fx(S.square + 1.1, 'sfx-e5-cry1', 1.8, -13, 'A raider shouts the line together', { offset: 0, ...M }),
    fx(S.charge - .05, 'sfx-e22-hoovestone', 5.0, -3, 'HERO: the gallop across the square, beside the captain (sfx-e22-hoovestone)', { offset: 0, ...M }),
    fx(S.line5 + .4, 'sfx-e5-cry2', 1.8, -10, 'The raiders shout as the boards come up', { offset: 0, ...M }),
    fx(E.CUT - .3, 'sfx-e4-hoovesmany', 3.0, -6, 'The horses through the line', { offset: 1.6, ...M }),
    fx(E.CUT - .04, 'sfx-e5-board', 1.7, -2, 'The cut from the saddle on a board (sfx-e5-board)', { offset: 0, ...M }),
    fx(FALL, 'sfx-e22-thud', 1.9, -5, 'The struck raider thudding down on the stones (sfx-e22-thud)', { offset: 0, ...M }),
    fx(E.BOWL - .05, 'sfx-e4-shoulder', 1.8, -4, 'A horse\u2019s shoulder bowls a raider over (sfx-e4-shoulder)', { offset: 0, ...M }),
    fx(LANDB, 'sfx-e22-thud', 1.9, -6, 'He lands on the stones (sfx-e22-thud)', { offset: 0, ...M }),
    fx(REAR - .85, 'sfx-e6-skid', 1.6, -7, 'The captain\u2019s horse slides to a stop', { offset: .3, ...M }),
    fx(REAR - .1, 'sfx-e22-rear', 3.0, -4, 'The horse rears among them, its hooves down on the stones (sfx-e22-rear)', { offset: 0, ...M }),
    fx(REAR + 1.9, 'sfx-e4-snort', 2.0, -10, 'The horse blowing after the rear', { offset: 0, ...M }),
    fx(E.RUN0, 'sfx-e4-streetsteps', 3.1, -7, 'Dorian\u2019s running steps out of the gate', { offset: .4, ...M }),
    fx(S.flee + .4, 'sfx-e4-breath', 2.2, -12, 'Dorian panting as he runs', { offset: .5, ...M }),
    fx(E.GRAB - .06, 'sfx-e4-wrestle', 3.4, -6, 'Tusker\u2019s grip on his forearm; the struggle (sfx-e4-wrestle)', { offset: 0, ...M }),
    fx(S.grin1 + .3, 'sfx-e4-wrestle', 2.6, -14, 'Dorian still pulling against the grip', { offset: 2.0, ...M }),
    fx(S.fury + .05, 'sfx-e4-wrestle', 1.3, -11, 'Dorian wrenches at the grip under Tusker\u2019s words', { offset: .9, ...M }),
    fx(S.tusker2 + 2.7, 'sfx-e4-shove', 1.6, -12, 'Dorian wrenching at the arm once more', { offset: .4, ...M }),
    fx(E.PULL - .1, 'sfx-e22-banner', 3.0, -4, 'The rebel standard torn down: the pole cracks over, the cloth rips, it crashes flat (sfx-e22-banner)', { offset: 0, ...M }),
    fx(S.steps + .1, 'sfx-e4-hallsteps', 5.7, -8, 'The three\u2019s steps up the path and the stair', { offset: .3, ...M }),
    fx(S.steps + 2.2, 'sfx-ls15-cloth', 1.6, -12, 'Robes as they walk', { offset: .4, ...M }),
    fx(E.SIT - 1.6, 'sfx-ls15-cloth', 1.4, -11, 'Ilian\u2019s robe as he turns at the throne', { offset: .1, ...M }),
    fx(E.SIT - .35, 'sfx-ls15-cloth', 1.6, -10, 'Ilian\u2019s robe as he sits', { offset: .2, ...M }),
    fx(E.SIT, 'sfx-e4-creak', 1.4, -9, 'The wooden throne takes his weight (sfx-e4-creak), as he comes down on it', { offset: 0, ...M }),
    fx(S.flash - .02, 'sfx-e22-hoovestone', .42, -7, 'The flash: Jin\u2019s riders on the stones, under his words', { offset: 3.3, ...M }),
    fx(E.TRUMPET, 'sfx-e22-trumpets', 3.95, -4, 'Imperial trumpets (sfx-e22-trumpets)', { offset: 0, ...M }),
    fx(E.BOW - .1, 'sfx-ls15-cloth', 1.4, -11, 'Caspian\u2019s robe as he bows', { offset: .3, ...M }),
    fx(E.CHEER, 'sfx-e22-cheers', 5.0, -6, 'Grateful cheers from the square (sfx-e22-cheers)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.2, release: 2.0, bright: .4,
      chords: [[0, S.flee, ['D3', 'A3', 'F4', 'A4']], [S.flee - .2, S.banner - S.flee + .4, ['G2', 'D3', 'Bb3', 'D4']], [S.banner - .2, S.end - S.banner + .4, ['C3', 'G3', 'E4']], [S.end - .2, END - S.end + .2, ['F2', 'C3', 'A3', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
