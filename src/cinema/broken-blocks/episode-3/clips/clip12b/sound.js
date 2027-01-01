import { E, END, S, SHOTS } from './timeline.js';

// Clip 12b's sound (row 11b, II.4; 2026-12-28): `ep3-bargain-sfx`: the door flung open, the courier's boots and breath, the standard's foot on the map, the emerald block grinding along and the little flags knocked over, the flags
// swept together, Haldor's hand on his buckle. The room's beds only under the room's shots, each cutaway its own place's sound (episode 2 clip 22's way). The takes are the library's, none newly recorded.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const bed = (take, from, to, gain, lp, what, meaningful = true) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to: Math.min(to, END), take, gain, lp, what, meaningful });
const WAR = []; SHOTS.forEach((s, i) => { if (s.scene !== 'war') return; const end = SHOTS[i + 1]?.at ?? END, last = WAR.at(-1); if (last && Math.abs(last[1] - s.at) < 1e-3) last[1] = end; else WAR.push([s.at, end]); });
const next = n => SHOTS[SHOTS.findIndex(s => s.name === n) + 1].at, span = n => next(n) - S[n];
const grind = ([a, b], i) => fx(a, 'sfx-e3-bricks', b - a + .15, -9, 'The emerald block grinds along the map', { offset: [0, 2.7, 4.0][i], rate: 1.25 });
export function makeSound() {
  return [
    ...WAR.map(([a, b]) => bed('sfx-c20-hall', a, b, -26, 2600, 'The stone war room by day', false)),
    ...WAR.map(([a, b]) => bed('sfx-c19-wind', Math.max(a, E.BANG), b, -30, 1600, 'Air through the open north door', false)),
    fx(.05, 'sfx-cloth-squeaks', .6, -22, 'Two men lean over a map', { offset: 1.8 }),
    fx(E.BANG - .04, 'sfx-c07-gate-bar', 1.4, -3, 'The north door is flung open', { offset: .02 }),
    fx(E.BANG + .02, 'sfx-c15-thock-2', .8, -7, 'The leaves strike the wall', { offset: 0 }),
    fx(E.BANG + .3, 'sfx-c16-boots', 1.7, -10, 'The courier runs in over the stone', { offset: 0, rate: 1.15 }),
    fx(E.BANG + .5, 'sfx-ls16-pant', 2.0, -16, 'Out of breath', { offset: 1.6 }),
    fx(E.KNEEL - .03, 'sfx-knee-stone', .9, -6, 'The courier\'s knees on the stone', { offset: .02 }),
    fx(S.cf + 1.4, 'sfx-ls16-pant', .5, -20, 'A gasp between the words', { offset: 2.0 }),
    fx(S.chu1 - .05, 'sfx-e3m-swords', span('chu1') + .1, -11, 'Chu\'s host: the swords go up', { offset: 1.2 }),
    fx(S.cf2 + .1, 'sfx-hall-hush', 1.4, -20, 'The room, stunned', { offset: .4 }),
    fx(S.yan - .05, 'sfx-e3b-swords', span('yan') + .1, -11, 'Yan\'s men cheer in the snow', { offset: 1.9 }),
    fx(S.west - .05, 'sfx-e3-cheer', span('west') + .1, -11, 'Westmarch\'s families cheer before their houses', { offset: 5.0 }),
    fx(S.chu2 - .05, 'sfx-e3-host', span('chu2') + .1, -14, 'Chu\'s host', { offset: .6 }),
    ...[12, 21].map((f, i) => fx(E.PAT + f / 30 - .02, 'sfx-e3-buckle', .7, -11 - 2 * i, 'Haldor pats his dented buckle', { offset: 0, rate: 1.1 })),
    fx(S.two + 1.3, 'sfx-hall-hush', 1.6, -21, 'The question hangs in the room', { offset: 1.0 }),
    fx(E.STD - 1.6, 'sfx-silk-swish', 1.0, -13, 'Galen takes up the Emperor\'s standard', { offset: .05 }),
    fx(E.STD - .02, 'sfx-c15r4-thock', .5, -5, 'The standard\'s foot set on the map', { offset: .05 }),
    fx(E.STD, 'sfx-gold-tink', .45, -10, 'Its brass foot rings', { offset: 0 }),
    ...E.PUSH.map(grind),
    fx(E.PUSH[0][1] - .3, 'sfx-c13-clack', .5, -8, 'Zephyrhold\'s flag falls', { offset: 0, rate: 1.15 }),
    fx(E.PUSH[1][1] - .2, 'sfx-c13-clack', .5, -8, 'Sorrel\'s flag falls', { offset: 2.2, rate: 1.15 }),
    fx(E.PUSH[2][1] - .03, 'sfx-c15r4-thock', .6, -7, 'The block stops before Qi\'s flag', { offset: .05, rate: .8 }),
    fx(S.haD + .1, 'sfx-hall-hush', 1.6, -20, 'Haldor sees where it stopped', { offset: 2.0 }),
    fx(S.haE + .1, 'sfx-armor-run', 1.2, -23, 'His plates shift', { offset: .4 }),
    fx(E.SWEEP[0], 'sfx-silk-swish', 1.0, -15, 'The pointer sweeps over the map', { offset: 0, rate: .6 }),
    ...[.15, .8, 1.4, 1.95].map((d, i) => fx(E.SWEEP[0] + d, 'sfx-c13-clack', .4, -15 + i, 'A flag\'s foot slides against the next', { offset: [0, 2.2, .5, 2.6][i], rate: 1.35 })),
    fx(S.pins, 'sfx-hall-hush', 1.8, -21, 'Haldor counts his friends', { offset: 3.0 }),
    fx(S.two3 + 2.45, 'sfx-c07-laugh', .55, -15, 'Haldor chuckles', { offset: 2.6, rate: .88 }),
    fx(E.BOW, 'sfx-cloth-squeaks', 1.0, -19, 'Galen bows a little', { offset: 1.2 }),
    fx(S.end + 1.6, 'sfx-c07-laugh', 1.1, -10, 'Haldor laughs aloud', { offset: 2.2, rate: .88 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .35,
      chords: [[S.haA, S.gaA - S.haA - .1, ['D2', 'A2', 'F3']], [S.gaA, E.STD - S.gaA - .1, ['G2', 'D3', 'B3']], [E.STD, S.ga1 - E.STD - .1, ['C3', 'G3', 'E4', 'G4']], [S.ga1, S.ga2 - S.ga1 - .1, ['A2', 'E3', 'C4']],
        [S.ga2, S.map2 - S.ga2 - .1, ['F2', 'C3', 'A3']], [S.map2, S.haF - S.map2 - .1, ['G2', 'D3', 'B3', 'D4']], [S.haF, S.two3 - S.haF - .1, ['A2', 'E3', 'C4', 'E4']], [S.two3, END - S.two3 - .1, ['C3', 'G3', 'C4', 'E4', 'G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.4 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
