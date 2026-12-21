import { END, E, S } from './timeline.js';

// Clip 12, round 03 (Claude, 2026-12-07). Every take a new id (EP/sound/clip12/SOUND.md); `meaningful` marks the
// story's own sounds (CLIP_PROCESS.md §4.2: never more than 3 s without one, the seams included).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const hit = (at, take, len, gain, what, extra = {}) => fx(at, take, len, gain, what, { meaningful: true, ...extra });
const bed = (from, to, take, gain, what) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what });
const voice = (id, at, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'voiceCut', id, at, gain, what, meaningful: true, ...extra });
const squelches = [35.67, 36.17, 36.69, 37.21, 37.75, 38.29];
export const SOUND = [
  bed(0, END, 'sfx-cherry-birds', -24, 'Morning birds along the moat, to the last frame (no drop before the seam)'),
  bed(0, 13.2, 'sfx-host-murmur', -9, 'Five armies milling in confusion'),
  bed(22.2, 36.8, 'sfx-host-murmur-2', -16, 'The ranks muttering under the lords'),
  // V.15 the chaos, under the narrator
  voice('c12-shout-3', .10, -10, 'A soldier: "Whoa! Whoa there!"', { room: .5 }),
  voice('c12-shout-1', 1.30, -12, 'A soldier: "Hey! Hey! Get back!"', { room: .5 }),
  voice('c12-shout-2', 2.55, -13, 'A captain: "Hold the line! Hold it!"', { room: .55 }),
  hit(E.BOLT - .05, 'sfx-c12-squeal', 1.1, -6, 'The piglins squeal and bolt'),
  hit(3.22, 'sfx-c12-wolves', 1.0, 0, 'The wolves bark and give chase', { offset: .6 }),
  hit(E.SNAP - .06, 'sfx-c12-snarl', .42, -2, 'The lead wolf snaps at a heel', { offset: .5 }),
  hit(E.SNAP + .02, 'sfx-c12-squeal', .7, -4, 'The piglin squeals as it leaps', { offset: .6, rate: 1.12 }),
  hit(5.36, 'sfx-c12-squeal', 1.0, -7, 'The squealing circle', { offset: 1.0 }),
  hit(5.50, 'sfx-c12-wolves', .8, -1, 'The wolves yelping round the loop', { offset: 1.1 }),
  hit(6.20, 'sfx-c12-snarl', .95, -5, 'A wolf snarls at the ravager'),
  hit(6.05, 'sfx-c12-ravager', .8, -8, 'The ravager snorts in alarm as it backs'),
  hit(E.SQUASH - .10, 'sfx-c12-squash', 1.0, -1, 'The ravager sits on the frog: a soft heavy squash'),
  hit(E.RISE, 'sfx-c12-ravager', .7, -10, 'The ravager heaves itself up', { offset: 2.16, rate: .92 }),
  hit(E.CROAK - .05, 'sfx-c12-croak', 1.25, -3, 'The flattened frog croaks, dazed'),
  hit(E.SNARL - .04, 'sfx-c12-snarl', 1.05, -4, 'The wolf snarls at Florin'),
  hit(10.35, 'sfx-c12-snarl', .55, -9, 'It growls again at the edge'),
  voice('florin-whoa', E.WHOA, -5, 'Florin: "Whoa, whoa, whoaaa!" as he windmills', { room: .2 }),
  hit(E.SPLASH - .02, 'sfx-c07-splash', 2.2, 1, 'Florin goes headfirst into the moat'),
  // V.17 the emperor's whoop and the chest
  voice('k-whoop', E.WHOOP, -2, 'Aurelian: "Ha-HA!"', { len: .85 }),
  hit(E.CHEST - .02, 'sfx-chest-drop', .55, -3, 'The chest set down on the stone'),
  hit(E.CHEST + .06, 'sfx-chest-coins', 1.3, -5, 'A rich rattle of emeralds', { hp: 520 }),
  // V.19 Aaron's wolf panting
  hit(S.aaron + .05, 'sfx-c12-pant', 3.4, -2, 'Aaron’s wolf panting'),
  hit(S.aaronClose - .25, 'sfx-c12-pant', 2.3, -3, 'The wolf still panting', { offset: .5 }),
  // V.20-V.21 Florin wades out behind Vira, spits and squelches off; the armies leave
  hit(E.SLOSH, 'sfx-c12-slosh', 1.55, -9, 'Florin wades out of the moat behind Vira'),
  voice('florin-splutter', E.SPIT, -3, 'Florin spits out the moat', { from: .55, len: .85 }),
  ...squelches.map((at, i) => hit(at, 'sfx-c07-squelch', .36, i < 3 ? -5 : -9 - (i - 3) * 2, 'Squelch: Florin’s one wet shoe')),
  hit(37.45, 'sfx-procession-2', END - 37.45, -9, 'The five armies march off down the roads'),
  voice('k-cackle', E.CACKLE, -3, 'Aurelian, still laughing on the gatehouse'),
  voice('k-cackle', END - 1.15, -13, 'His laugh, far behind Bram, loud to the last frame (the seam into clip 13)', { from: 1.32, len: 1.15, room: .6 }),
  // the score: plucked strings for the gags, low strings under the lords, the main theme in a minor key to the end
  { kind: 'MUSIC', recipe: 'pulse', gain: -12,
    plucks: [[.05, 'D4'], [.55, 'F4'], [1.05, 'A4'], [2.30, 'D5'], [3.20, 'C5'], [3.55, 'A4'], [3.90, 'F4'], [4.95, 'Bb4'],
      [5.30, 'G4'], [5.65, 'E4'], [6.00, 'C4'], [6.72, 'D3'], [7.62, 'F3'], [8.10, 'A3'], [8.47, 'D4'], [9.80, 'E4'],
      [10.20, 'F4'], [10.60, 'G4'], [11.05, 'A4'], [11.80, 'D3'], [16.40, 'D5'], [17.45, 'A4'], [21.35, 'F5']] },
  { kind: 'MUSIC', recipe: 'strings', gain: -8, attack: .9, release: .8, bright: .5,
    chords: [[S.ignis, 4.1, ['D3', 'A3', 'F4']], [S.aaron, 5.2, ['Bb2', 'F3', 'D4']], [S.vira, 2.9, ['G2', 'D3', 'Bb3']],
      [S.climbOut, 3.0, ['D3', 'A3', 'F4']], [S.armiesLeave, 2.7, ['Bb2', 'F3', 'D4'], ['F4']],
      [S.stillLaughing, 2.2, ['G2', 'D3', 'Bb3']], [S.bram, END - S.bram - .35, ['A2', 'E3', 'C#4'], ['A3']]] },
];
export const MIX = { levels: { voice: 0, story: -3, amb: -14, music: -13, master: -.5 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
