import { E, END, S, T0 } from './timeline.js';

// Clip 9's sound (II.1, B-10, 2026-12-18): `ep3-westmarch-raid` is the story's own: a pig squealing, cut off by splintering oak (the ram's blows and the burst gate), roaring flames
// (the roofs), timbers cracking, terrified shouts (the cries). The village at peace, the Horde waiting, the Horde pouring in and the cries are new takes sfx-e3h-* (clip09/sfxTakes.mjs,
// a prompt each, nothing else sent); the library's: sfx-e3-pig, sfx-e3-ram-boom, sfx-e3-gate-burst, sfx-e3-villagefire, sfx-e3-torch, sfx-e3-fall, and the fights' own steel and boards
// (sfx-e3f-*, clip 4-7's). The voices (ep3-wm-raider, ep3-wm-villager) are the lines' own takes. Each blow of the fights has its cue, on the second the fights' own code puts it
// (westmarchBattle/fights.js: frames of the test's clock from T0). Never more than 3 s without a meaningful sound (the ambience is not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const f = n => T0 + n / 30, f3 = n => T0 + 9.6 + n / 30;
// the fights' blows, [clock second, kind]: the test's own frames (fights.js): west pair, centre pair, east pair, then axe and shield
const BLOWS = [
  [f(36), 'board'], [f(66), 'bash'], [f(110), 'parry'], [f(146), 'meet'], [f(198), 'board'], [f(250), 'down'],
  [f(28), 'board'], [f(80), 'parry'], [f(124), 'void'], [f(166), 'bash'], [f(208), 'parry'], [f(250), 'down'],
  [f(30), 'board'], [f(66), 'bash'], [f(110), 'meet'], [f(152), 'void'], [f(188), 'bash'], [f(232), 'down'],
  [f3(30), 'axe'], [f3(70), 'axe'], [f3(82 + 30), 'down'],
].sort((a, b) => a[0] - b[0]);
const TAKE = { board: ['sfx-e3f-board', 1.2, -9], bash: ['sfx-e3f-bash', 1.3, -9], parry: ['sfx-e3f-parry', 1.2, -10], meet: ['sfx-e3f-meet', 1.4, -9], down: ['sfx-e3f-meet', 1.6, -8], axe: ['sfx-e3f-board', 1.4, -6], void: ['sfx-e3f-parry', .8, -16] };
export function makeSound() {
  const blows = BLOWS.map(([t, k], i) => fx(t - .04, TAKE[k][0], TAKE[k][1], TAKE[k][2] - (t < f(100) ? 0 : 0), `A blow of the gate guards' fight (${k})`, { offset: k === 'void' ? 0 : .12 * (i % 3) }));
  const falls = [f(250), f(250) + .16, f(232), f3(82 + 30)].map((t, i) => fx(t + .22, 'sfx-e3j-fallgrass', 2.2, -8, 'A guard of the gate falls where he stood', { offset: .12 * i }));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.ram, take: 'sfx-e3h-peace', gain: -24, lp: 4800, what: 'The village on a warm afternoon: birds, hens, wheat in the breeze' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.host - .3, to: END, take: 'sfx-e3h-host', gain: -26, lp: 4200, what: 'The Horde: a low murmur and growling outside the palisade, then inside the village' },
    fx(.05, 'sfx-e3h-peace', 5.2, -9, 'The village at peace: children laughing along the lane, hens, a cart (ep3-westmarch-raid)', { offset: .3 }),
    fx(.35, 'sfx-e3-pig', 3.4, -7, 'The pig squeals, running down the lane (ep3-westmarch-raid)', { offset: 0 }),
    fx(S.elder - .1, 'sfx-e3h-host', 3.6, -13, 'Far off beyond the palisade a low growl of men: the elder hears it', { offset: 4.2 }),
    fx(S.host + .05, 'sfx-e3h-host', 6.2, -7, 'The Horde waits at the palisade: murmur, howls, axes on boards, the ram creaking', { offset: 0 }),
    fx(E.LEADER_DOWN - .25, 'sfx-e3h-pour', 2.6, -8, 'The Horde roars as the leader\u2019s axe comes down', { offset: 2.4 }),
    fx(S.ram + .1, 'sfx-e3h-host', 1.8, -14, 'The crew set their shoulders; the ram creaks', { offset: 6.5 }),
    ...E.BLOWS.map((t, i) => fx(t - .06, 'sfx-e3-ram-boom', i === 2 ? 2.6 : 2.2, i === 2 ? -1 : -4, `Blow ${i + 1} of the ram on the oak gate: BOOM (ep3-westmarch-raid)`, { offset: 0 })),
    fx(E.BURST - .02, 'sfx-e3-gate-burst', 5.2, -2, 'The gate bursts: splintering oak, the leaves flung in (ep3-westmarch-raid)', { offset: 0 }),
    fx(E.BURST + .5, 'sfx-e3h-pour', 9.5, -10, 'The Horde pours through the broken gate: boots, howls, axes', { offset: 0 }),
    ...blows, ...falls,
    fx(S.yard + 9.7, 'sfx-e3h-pour', 6.2, -12, 'More of the Horde run in behind the fights', { offset: 3.0 }),
    fx(S.pour, 'sfx-e3h-pour', 3.4, -9, 'The Horde fills the lanes toward the square', { offset: 5.0 }),
    fx(S.pour + .4, 'sfx-e3-villagefire', 6.0, -9, 'The first roofs catch: roaring flames, timbers cracking (ep3-westmarch-raid)', { offset: 0 }),
    fx(E.RAIDER_LINE + .35 + .3, 'sfx-e3j-torchthrow', 3.0, -7, 'The torch is thrown overarm: a whoosh through the air and its landing on the roof, flames catching (a new outdoor take: sfx-e3-torch was a quiet corridor take)', { offset: 0 }),
    fx(S.burn + 3.2, 'sfx-e3-villagefire', 6.0, -9, 'The roofs burn: flames roaring, timbers cracking', { offset: 0 }),
    fx(S.raider + 3.0, 'sfx-e3h-cry', 8.0, -13, 'Terrified shouts and crying from the square (ep3-westmarch-raid)', { offset: 0 }),
    fx(S.cower + 1.4, 'sfx-e3-villagefire', 5.0, -12, 'The fire behind the families as they run', { offset: 1.0 }),
    fx(E.BREAK, 'sfx-e3h-pour', 6.0, -8, 'The Horde breaks into a run after the families: boots, howls, axes', { offset: 1.0 }),
    fx(S.mother + 2.5, 'sfx-e3h-cry', 7.0, -12, 'The families\u2019 cries as they run, the Horde at their heels', { offset: 1.5 }),
    fx(S.flee + .1, 'sfx-e3h-pour', 4.0, -8, 'The Horde runs on after the families down the street: boots, a roar', { offset: 4.0 }),
    fx(f3(80) - .02, 'sfx-e3f-board', 1.2, -6, 'The board of the guard splits under the axe (a crack of wood)', { offset: .05 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -8, attack: 1.2, release: 1.4, bright: .3,
      chords: [[.1, S.host - .3, ['G2', 'D3', 'B3']], [S.host, S.ram + 3.9 - S.host, ['D2', 'A2', 'C3']], [S.ram + 4.0, E.BURST - S.ram - 4.0, ['D2', 'A2', 'D3', 'F3']], [E.BURST, S.pour - E.BURST - .1, ['Bb1', 'F2', 'Db3', 'F3']], [S.pour, END - S.pour - .1, ['C2', 'G2', 'Eb3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
