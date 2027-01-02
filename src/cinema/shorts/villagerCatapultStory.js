// "POV: You Raised Emerald Prices": a 29 s vertical (9:16) short on the Opus CATAPULT skill. This file says what happens when.
// One flight list drives the arms, the boulders, the breaks, the sound and the lens; nothing else is timed by hand.
// `n` of a shot is the skill test's scene id (C1-C15, film/references/skill-tests/CATAPULT/NOTES.md); 16 is the punchline tag.
import { solveThrow, arrival } from '../cineCatapultOpusFlight.js';
import { GY, ENGINE_Z, TOWERS } from '../skillTests/catapultOpusSet.js';

export const DURATION = 29.0;
export const SHOTS = [ // [C-id, at, name]
  [1, 0, '1 the merchant on the parapet'], [2, 3.2, '2 the brute brings a boulder'], [3, 5.7, '3 set down in the cup'], [4, 7.9, '4 the whip'], [5, 10.0, '5 two more over the army'],
  [6, 12.0, '6 the watchtower is struck'], [7, 15.2, '7 villagers run'], [8, 16.8, '8 the old villager'], [10, 18.4, '9 the next volley'], [11, 21.4, '10 the balcony'],
  [14, 23.4, '11 the street'], [15, 25.4, '12 by the pillar'], [16, 27.0, '12b still 32 emeralds'],
].map(([n, at, name], i, a) => ({ n, at, end: a[i + 1]?.[1] ?? DURATION, name }));
/** A shot by its scene id. */
export const shotBy = n => SHOTS.find(s => s.n === n);

export const PIVOT = GY + 5.1;
/** The engines, west to east along z = +46. A throws in shot 4, B and C in shot 5, D and F in shot 9; E stands by. */
export const ENGINES = { F: -74, C: -52, B: -30, A: -8, D: 20, E: 44 };
const { west } = TOWERS, AZ = 38 * Math.PI / 180;
const throwOf = (id, engine, target, hit, flight, spin) => ({ ...solveThrow({ id, pivot: [ENGINES[engine], PIVOT, ENGINE_Z], target, hit, flight, spin }), engine });
/** Where the boulders strike: the same points as villagerCatapultSet.breakPlans. */
export const HIT = { west: [west.x + Math.sin(AZ) * west.r, GY + 27.5, west.z + Math.cos(AZ) * west.r], balcony: [5.2, GY + 25.2, -125], terrace: [66.5, GY + 21.6, -127.6] };
export const THROWS = {
  A: throwOf('A', 'A', HIT.west, 12.66, 3.8, 2.4),
  B: throwOf('B', 'B', [-61, GY + 21, -130], 15.4, 4.8, 3.1), // on the terrace over the garden lane: shot 7 runs from it
  C: throwOf('C', 'C', [-63.5, GY + 28.2, -101.4], 15.18, 4.25, 2.2),
  D: throwOf('D', 'D', HIT.balcony, 22.02, 3.3, 2.7),
  E: throwOf('E', 'F', HIT.terrace, 22.62, 4.1, 2.0), // it shakes the cornice off the house under it
};
const pushOf = thr => arrival(thr).v;
export const HITS = { west: { t: THROWS.A.hit, push: pushOf(THROWS.A) }, balcony: { t: THROWS.D.hit, push: pushOf(THROWS.D) }, cornice: { t: THROWS.E.hit, push: [0, -.45, -1] } };
/** The loading (shots 2 and 3): the boulder set down in A's cup, his hands off it, upright again. */
export const LOAD = { down: 6.62, open: 6.95, up: 7.5 };

/** The only words on the screen. y: the middle of the lines on the 1920-high frame, each caption its own (safe zone: under 180, over 1540): clear of the man, his emerald and the host. */
export const CAPTIONS = [
  { from: .1, to: 3.0, y: 440, lines: ['POV: You raised', 'emerald prices.'] },
  { from: 27.1, to: 28.9, y: 1430, lines: ['Still 32 emeralds', 'for 1 stick.'] },
];
export const CAPTION_BOX = { x: 150, width: 780, y: 1340, size: 66, leading: 78 }; // centred: 150 px free on both sides

export const VILLAGER_STORY = {
  id: 'short-villager-catapult', title: 'POV: You Raised Emerald Prices', englishTitle: 'POV: You Raised Emerald Prices', tagline: 'A Blockyland short', brand: 'Blockyland', english: true, chrome: false,
  duration: DURATION, fps: 30, posterTime: 28.2, noTitle: true, fadeIn: 0, fadeOut: 0, noEndCard: true, audioDir: null, lens: { fstop: 3.2 }, lines: [], labels: [], moral: '',
};
