import { E } from './timeline.js';

const fx = (at, take, len, gain, what, rest = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...rest });
const bed = (from, to, take, gain, what) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what });
export const SOUND = [
  bed(0, 6.64, 'sfx-swamp-long', -21, 'Frogs and insects under the deck'),
  bed(6.64, 12.50, 'sfx-harbour', -25, 'Quiet surf and rigging east of the villa'),
  bed(12.50, 15.94, 'sfx-summit-wind', -16, 'Wind on the Yan rampart'),
  bed(15.94, E.END, 'sfx-bellows', -21, 'Jin’s forge at the gate'),
  fx(E.BOATS + .06, 'sfx-rowing', 1.23, -5, 'Hulls slide into the water', { offset: .14 }),
  fx(E.FROGS + .50, 'sfx-c07-splash', .75, -8, 'Two frogs land in the boats', { rate: 1.11 }),
  fx(E.DAGGERS + .15, 'sfx-swords-shields-2', .45, -11, 'Daggers slide into their sheaths', { offset: .36, hp: 720 }),
  fx(E.SNAP, 'sfx-gold-tink', .24, -10, 'Vira snaps her fingers', { rate: 1.3, hp: 900 }),
  fx(E.BELL, 'sfx-funeral-bell-2', 1.35, -9, 'The harbour bell through the window', { rate: 1.23, meaningful: true }),
  fx(E.LEDGER + .13, 'sfx-chest-drop', .55, -9, 'The chair hits the floor'),
  fx(E.LEDGER + .24, 'sfx-silk-rustle', .48, -12, 'The ledger’s pages scatter'),
  fx(E.EXIT, 'sfx-c07-steps', .72, -8, 'One shoe clacks on the sill', { rate: 1.12 }),
  fx(E.WOLF_MOUNT, 'sfx-armor-run-2', .64, -9, 'Leather creaks as Aaron vaults'),
  fx(E.SNOW_HIT, 'sfx-c07-squelch', .47, -8, 'The wolves land in deep snow'),
  fx(E.LEAP + .25, 'sfx-wolf-howl', 1.32, -7, 'The lead wolf howls into the storm', { meaningful: true }),
  fx(E.HOGLIN_MOUNT + .33, 'sfx-pig-snort', .69, -10, 'The hoglin grunts under Tusker’s weight', { rate: .68 }),
  fx(E.RACE, 'sfx-procession', 2.27, -5, 'Hooves and armour through the Jin gate', { offset: .22, rate: 1.13, meaningful: true }),
  fx(E.RACE + .60, 'sfx-pig-snort', .85, -9, 'The hoglin snorts as it draws level', { rate: .72 }),
  { kind: 'MUSIC', recipe: 'pulse', gain: -7, plucks: [[.91, 'D4'], [2.4, 'A3'], [3.42, 'F4'], [4.61, 'D4'], [6.07, 'C4'], [7.5, 'A4'], [8.43, 'F4'], [9.47, 'G4'], [10.8, 'D4']] },
  { kind: 'MUSIC', recipe: 'strings', gain: -7, attack: .43, release: .44, bright: .71,
    chords: [[12.53, 3.3, ['D3', 'A3']], [16.0, 3.2, ['G3', 'D4']], [19.7, 3.9, ['D3', 'A3'], ['D4']]] },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -12, music: -15, master: -1.35 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
