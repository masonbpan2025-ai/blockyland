import { E, END, S } from './timeline.js';

// Clip 24's sound (the speed process, 2026-12-20): Cairnhold's gate and street at midday. The town's murmur is the bed (ambience: it does not count); the story's own sounds carry every second: the column's hooves through the
// gate and under the lens, the horses reined in; the march and the drag (boots, a dragged heel, a whimper); the duke's line; his whimper after it; the flash's giggle at the window; the horses' snort and stamp while Caspian looks;
// the cloth of the wave and Caspian's line; the scurry; Tusker's laugh. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip24/sfxTakes.mjs: an SFX prompt only); the rest are the library's.
// Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-townday', gain: -17, lp: 8000, what: 'A small walled town on a bright day (sfx-e4-townday)' },
    fx(0, 'sfx-e4-wedge', 2.9, -5, 'Jin\u2019s riders gallop in at the gate (sfx-e4-wedge)', { offset: 0 }),
    fx(S.through - .05, 'sfx-e4-wedge', 2.4, -5, 'The column thunders out of the tunnel and past the lens (sfx-e4-wedge)', { offset: 1.6 }),
    fx(S.through + 1.3, 'sfx-e4-reinin', 2.6, -8, 'The horses are reined in, hooves skidding (sfx-e4-reinin)', { offset: 0 }),
    fx(S.drag - .1, 'sfx-e4-drag', 4.0, -6, 'Tusker marches the duke out by the forearm, heels dragging, a whimper (sfx-e4-drag)', { offset: 0 }),
    fx(E.ARRIVE + .1, 'sfx-e4-shove', 1.0, -8, 'Tusker sets him down hard before Caspian (sfx-e4-shove)', { offset: 0 }),
    fx(E.LINE + TAKE_DUKE() - .15, 'sfx-e4-whimper', 1.5, -7, 'The duke whimpers after his words (sfx-e4-whimper)', { offset: 0 }),
    fx(S.flash - .04, 'sfx-e4-creak', .5, -5, 'The peek: the shutter creaks and a giggle at the window (sfx-e4-creak)', { offset: .7 }),
    fx(S.look + .1, 'sfx-e4-snort', 1.5, -9, 'A horse snorts behind them (sfx-e4-snort)', { offset: 0 }),
    fx(S.look + 1.3, 'sfx-e4-horsestand', 2.0, -9, 'The column stands, hooves stamping and leather creaking (sfx-e4-horsestand)', { offset: 0 }),
    fx(E.WAVE - .05, 'sfx-e4-swish', 1.3, -9, 'Caspian\u2019s cloak swishes as his hand waves (sfx-e4-swish)', { offset: 0 }),
    fx(S.scurry - .1, 'sfx-e4-scurry', 3.1, -6, 'The duke scurries away down the street (sfx-e4-scurry)', { offset: 0 }),
    fx(E.GRIN - .1, 'sfx-e4-tuskerlaugh', 2.2, -6, 'Tusker-Khan\u2019s deep chuckle (sfx-e4-tuskerlaugh)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .45,
      chords: [[.1, 4.7, ['D2', 'A2', 'F3']], [S.drag - .2, 7.4, ['G2', 'D3', 'Bb3']], [S.look - .2, 6.5, ['E2', 'B2', 'G3']], [S.scurry - .2, END - S.scurry + .1, ['A2', 'E3', 'C#4', 'G4']]] },
  ];
}
function TAKE_DUKE() { return 2.55; }
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
