import { E, END, S } from './timeline.js';

// Clip 12's sound (row 11, II.3b; the speed process, 2026-12-15): ep3-rebuild (7.96 s) and ep3-cheer (4.36 s), over `ep3-rebuild-sfx` (the story's one SFX line: sfx-e3-rebuild, the building site: foreman, donkeys, masons' hammers and blocks set one after another) and sfx-e3-cheer (the village cheers),
// with the library's takes: the wind on the hill, a stone block set (thock), boots on the hilltop, cloth, the fire of clip 9's raid under the flash. Never more than 3 s without a meaningful sound; no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound({ downs = [] } = {}) {
  const T0 = [];
  for (const [a, b, off] of [[0, 6.4, 0], [6.0, 4.6, 2.0], [10.4, 4.6, 4.0], [15.0, 5.0, 1.0], [19.8, 5.8, 3.0]]) T0.push(fx(a, 'sfx-e3-rebuild', b + .2, -9, 'The building site: masons, hammers, blocks set one after another, a foreman', { offset: off }));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -27, lp: 2600, what: 'The wind over the hill', meaningful: true },
    ...T0,
    fx(.0, 'sfx-c15r4-feet', 2.0, -14, 'the masons at the piles', { offset: 0 }),
    ...downs.map((d, i) => fx(d - .05, 'sfx-c15r4-thock', .7, -8 - (i % 3), 'a block set by a mason' + (d > S.roofs ? ': a board laid' : ''), { offset: 0, rate: .7 + .06 * ((i * 5) % 7) })),
    fx(S.set + 2.2, 'sfx-cloth-squeaks', 1.0, -15, 'his sleeve on the stone', { offset: 1.0 }),
    fx(E.TOSS - .1, 'sfx-c07-robe', 1.0, -13, 'the block goes up', { offset: 0 }),
    fx(E.TOSS + 1.0, 'sfx-c15r4-thock', .8, -7, 'caught in two hands', { offset: 0, rate: 1.1 }),
    fx(E.TOSS + 1.3, 'sfx-c07-laugh', 1.2, -16, 'a mason laughs on the wall', { offset: 0, rate: 1.1 }),
    fx(S.bundles, 'sfx-c15r4-feet', 5.6, -9, 'the families carry their bundles in', { offset: 3.0 }),
    fx(S.bundles + 1.5, 'sfx-cloth-squeaks', 1.4, -15, 'cloth and sacking', { offset: 2.0 }),
    fx(S.bundles + 3.8, 'sfx-c07-laugh', 1.2, -16, 'a child laughs', { offset: 1.0, rate: 1.3 }),
    fx(E.FLASH - .08, 'sfx-e3-raid', .45, -7, 'FLASH: the burning roofs', { offset: 4.0 }),
    fx(S.keyA, 'sfx-hall-hush', 2.8, -20, 'a hush on the hill', { offset: 0 }),
    fx(S.keyB, 'sfx-c19-wind', 2.8, -22, 'the wind', { offset: 3.0 }),
    fx(E.KEY, 'sfx-c07-robe', 1.2, -12, 'the key changes hands', { offset: 0 }),
    fx(S.keyC, 'sfx-e3-breath', 2.2, -18, 'the elder’s breath, a sob', { offset: 0 }),
    fx(E.CHEER - .3, 'sfx-e3-cheer', 5.2, -11, 'the village cheers', { offset: 2.0 }),
    fx(S.hail - .1, 'sfx-e3-cheer', 7.1, -11, 'the village and the soldiers cheer on', { offset: 9.0 }),
    fx(S.dance + .1, 'sfx-c07-laugh', 1.2, -11, 'the children laugh, hopping', { offset: 1.0, rate: 1.35 }),
    fx(S.slap + .05, 'sfx-c15r4-thock', .4, -15, 'Bors’s hand on the mason’s shoulder', { offset: 0, rate: .6 }),
    fx(S.slap + .1, 'sfx-c07-laugh', 1.4, -11, 'Bors laughs', { offset: 0, rate: .95 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: 1.4, release: 2.6, bright: .6,
      chords: [[.1, S.roofs - .2, ['G2', 'D3', 'G3', 'B3', 'D4']], [S.roofs, S.keyA - S.roofs - .1, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']], [S.keyA, S.cheer - S.keyA - .1, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4']], [S.cheer, S.slap - S.cheer - .1, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']], [S.slap, END - S.slap - .1, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
