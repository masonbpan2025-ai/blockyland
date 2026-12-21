import { E, END, S } from './timeline.js';

// Clip 19's sound (the speed process, 2026-12-08): the wind through the ruins, the last crackle and the embers, the three's boots through the broken gate, Maren's
// knee, the laurel set on a head, the thin cheer, the column on the road (sfx-c19-*, CLIP19_SFX; the embers and the knee are earlier takes); the narrator's three lines;
// a lament in strings. Never more than 3 s without a meaningful sound, and no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    fx(.0, 'sfx-c19-wind', 4.0, -7, 'Cold dawn wind through the burnt city, ash stirring', M),
    fx(3.8, 'sfx-c19-wind', 4.2, -7, 'The wind goes on over the ruins', { offset: 3.8, ...M }),
    fx(.9, 'sfx-ember-pinch', .9, -14, 'A last crackle of fire', M),
    fx(2.9, 'sfx-ember-sizzle', 1.3, -15, 'Embers tick on the avenue', M),
    fx(5.3, 'sfx-ember-drip', 1.2, -14, 'Ash settles', M),
    bed(0, END, 'sfx-c19-wind', -15, 'Wind through ruins; ash stirring', { lp: 2200 }),
    fx(S.avenue + 2.2, 'sfx-c15r4-feet', 2.4, -7, 'Three pairs of boots through the broken gate', M),
    fx(E.KNEEL - .05, 'sfx-knee-stone', 1.0, -6, 'Maren kneels beside Bram on the stones', M),
    fx(S.horror + .05, 'sfx-ember-hiss', 1.0, -13, 'An ember hisses in the silence', M),
    fx(S.hosts + .1, 'sfx-c19-wind', 2.8, -9, 'Wind over the ranks in the forum', { offset: 2.0, ...M }),
    fx(S.ignis + .2, 'sfx-ember-pinch', .9, -15, 'The ash shifts', M),
    fx(S.maren + .3, 'sfx-c19-wind', 1.8, -10, 'Wind', { offset: 5, ...M }),
    fx(E.LAUREL - .08, 'sfx-c19-laurel', 2.0, -4, 'The blackened laurel set on his head: a soft clink, a hush', M),
    fx(S.laurel + 2.2, 'sfx-ember-drip', 1.0, -15, 'Ash drifts', M),
    fx(E.CHEER - .05, 'sfx-c19-cheer', 2.2, -5, 'A thin, ragged cheer of a few survivors', M),
    fx(S.column - .1, 'sfx-c19-road', 3.6, -6, 'Hooves and feet on the east road, harness creaking', M),
    fx(S.column + 3.5, 'sfx-c19-road', 3.6, -6, 'The column goes on', { offset: 3.6, ...M }),
    fx(S.head + 3.4, 'sfx-c19-road', 2.3, -7, 'The column goes on', { offset: 1.0, ...M }),
    fx(S.back + 1.5, 'sfx-c19-wind', 1.0, -9, 'Wind behind them, over the ruins', { offset: 6, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -13, attack: .8, release: 1.4, bright: .35,
      chords: [[.1, 5.2, ['D2', 'A2', 'F3']], [5.4, 5.3, ['Bb1', 'F2', 'D3'], ['F3', 'A3']], [10.9, 6.4, ['G1', 'D2', 'Bb2', 'D3']], [17.1, 5.1, ['D2', 'A2', 'F3']], [22.4, 4.4, ['Bb1', 'F2', 'D3']], [27.0, END - 27.1, ['D2', 'A2']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
