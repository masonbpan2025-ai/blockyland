import { E } from './timeline.js';
import { RECIPES } from '../sound.js';

RECIPES.clip09Choir = (mix, cue) => mix.K.music.choir(cue.at, cue.len, cue.notes,
  { vowel: 'a', gain: .13, a: .58, r: 1.13 });

const effect = (take, at, len, gain, what, options = {}) => ({
  kind: 'SFX', recipe: 'takeTone', take, at, len, gain, what, ...options,
});
const bed = (take, from, to, gain, what) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', take, from, to, gain, what });
export const SOUND = [
  bed('sfx-summit-wind', 0, 23.17, -19, 'Exposed mountain slope'),
  bed('sfx-ember-hiss', 23.17, E.END, -21, 'Qin lava and braziers'),
  effect('sfx-c07-steps', .12, 2.3, -5, 'Boots scuff the uphill path', { offset: .34, rate: .86 }),
  effect('sfx-breath-shame', 2.47, 1.03, -10, 'The messenger catches his breath'),
  effect('sfx-c07-steps', 3.05, 2.35, -7, 'The messenger reaches the summit hut', { offset: .06 }),
  effect('sfx-c07-gate-knock', E.KNOCK, .37, -6, 'A hard knock at Pell’s door', { meaningful: true }),
  effect('sfx-c07-hinge', 6.01, .48, -11, 'The hut opens'),
  effect('sfx-gold-crumb', E.OPEN_SEAL, .24, -9, 'The wax seal breaks'),
  effect('sfx-silk-rustle', E.OPEN_SEAL + .16, .51, -11, 'Pell spreads the parchment'),
  effect('sfx-ember-hiss', E.IGNITE, 1.4, -1, 'Oil catches with a rushing crackle', { meaningful: true }),
  ...[17.05, 17.56, 18.20, 19.14, 20.23].map((at, i) =>
    effect('sfx-ember-sizzle', at, .71, -12 - i * 1.6, 'A relay beacon catches', { offset: .17, room: .3 })),
  effect('sfx-anvil', E.ALARM, .79, -3, 'The iron alarm rings in the basalt passage', { meaningful: true, room: .35 }),
  effect('sfx-anvil', E.ALARM + .49, .65, -7, 'The second alarm stroke', { room: .35 }),
  effect('sfx-armor-run', 24.87, 3.65, -7, 'The Legion forms on stone', { offset: .04, rate: .91, room: .26 }),
  effect('sfx-pig-snort', E.SNORT, .71, -6, 'The first ravager snorts', { rate: .65, meaningful: true }),
  effect('sfx-pig-snort', E.SNORT + .51, .55, -9, 'The second ravager answers', { rate: .72 }),
  effect('sfx-hall-cheer', E.ROAR, 1.02, -3, 'The Legion answers in one roar', { offset: .36, meaningful: true, room: .22 }),
  { kind: 'MUSIC', recipe: 'pulse', gain: -9, plucks: [[1.0, 'D3'], [2.45, 'A3'], [4.40, 'C4'], [8.83, 'D4'], [12.18, 'Eb4']] },
  { kind: 'MUSIC', recipe: 'clip09Choir', at: E.IGNITE + .14, len: 4.2, notes: ['D4', 'A4', 'D5'], what: 'High wordless choir as the pillar rises' },
  { kind: 'MUSIC', recipe: 'strings', gain: -4, attack: .63, release: 1.03, bright: .72,
    chords: [[E.IGNITE, 3.2, ['A4', 'D5', 'F5']], [18.5, 4.3, ['G4', 'A4', 'D5']], [23.3, 6.5, ['D3', 'A3'], ['D4']]] },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -12, music: -15, master: -1.3 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
