import * as DR from '../../../../cineDrum.js';
import { S } from './timeline.js';

// Luvale's drum corps at the gate (B-28, 2026-12-14; the scene-max audit's clip 6 row 1): DRUMMING S5, a corps on the march (drummingStory.js:15, drummingMoves.js:28-71). Four drummers on
// stands and their leader at the great drum, beside the highway just outside Luvale's gate (the place's own coordinates: the gate at x -17..-16, the road z -3..3), facing east along it, as the
// column files out past them. The test's row runs along x facing -z; here it runs along z facing +x (east), its offsets the test's own (drummingMoves.js:22 ROW), the great drum in the middle.
// One strike list a drummer, the picture's and the sound's (drummingMoves.js:36-45: drumBeats then humanize, each his own seed and spread), the march at 90 to the minute; the leader's mallet
// on every second beat. Shared by clip06.js (the drummers' arms, drummer()) and clip06/sound.js (cineDrum.playDrums on the same lists).
export const CORPS = { x0: -8.0, zc: -9.2, ROW: [-4.2, -2.4, 2.4, 4.2], SEEDS: [11, 23, 37, 53], LIFT: [1.05, 1, .95, 1.08], SHELL: ['#8a2c20', '#7e2a24', '#8e3320', '#84281e'] };
export const MARCH = { from: S.drums - .6, to: S.luWide + .9, bpm: 90 };
export const strikesOf = i => (i < 4 ? DR.humanize(DR.drumBeats([MARCH]), { seed: CORPS.SEEDS[i], spread: .01 }) : DR.drumBeats([{ ...MARCH, bpm: 45, hands: 'R', power: [1.2, 1.3] }]));
