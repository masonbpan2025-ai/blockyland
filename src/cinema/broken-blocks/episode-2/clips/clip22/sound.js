import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, SHOTS, drillBeat } from './timeline.js';

// Clip 22's sound (the speed process, 2026-12-11): the same room tone and murmur as clip 21, Galen's plate and sleeves as he leans over the map, the belt's silk, the standard's brass foot and wood on the map (a thock and a ring on its
// landing frame), two quiet taps as the pointer turns the pins, Haldor's armour as he leans in, and the three emeralds each on its own clack on the frame it lands (a wood-on-wood thock with the gem's ring). The takes are the
// library's (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
// Round B-28 (2026-12-14): the room's beds only under the room's shots; under each cutaway its own place's sound: the drill's four drums, each stroke at its own time (cineDrum.playDrums on the drummers' own lists,
// as clip 26's corps; the drums come in a quarter second before the cut) and the block's tramp; at Luvale's gate the street's bustle, the envoy's steps, the captain's sleeve as he waves, the gift held out and
// its gold in the captain's hand; in the Emperor's hall the torches; the relief column's tramp, a march drum and the banners; on the rescued wall the cheer. The music runs on under all of it.
RECIPES.drillStrikes22 = (M, c) => { const strikes = drillBeat(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(M.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); M.cues.push({ from: c.from, to: Math.min(M.dur, c.to), what: c.what }); };
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
// the room's own spans: each run of 'war' shots
const WAR = []; for (const s of SHOTS) { const end = s.at + s.frames / 30; if (s.scene !== 'war') continue; const last = WAR[WAR.length - 1]; if (last && Math.abs(last[1] - s.at) < 1e-3) last[1] = end; else WAR.push([s.at, end]); }
const bed = (take, gain, lp, what, meaningful) => WAR.map(([from, to]) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to: Math.min(to, END), take, gain, lp, what, meaningful }));
export function makeSound(marks = {}) {
  const give = marks.mGive ?? { out: E.GIVE + .5, taken: E.GIVE + .8 };
  return [
    ...bed('sfx-c20-hall', -26, 2600, 'A stone room by morning', false),
    ...bed('sfx-court-murmur', -29, 2200, 'The palace murmurs beyond the doors', true),
    fx(.05, 'sfx-court-whisper', 2.4, -24, 'Murmurs from the corridor, a messenger waiting at the open door', { offset: .5 }),
    fx(2.6, 'sfx-armor-run', 1.2, -24, 'Galen leans over the map', { offset: .4 }),
    fx(4.8, 'sfx-cloth-squeaks', 1.4, -22, 'Galen\'s sleeve as he counts the points', { offset: 1.2 }),
    // ---- the drill (B-28): the four drums, a march of 90, each its own list; the block's tramp
    ...[[0, 1.22, -.5, .42], [1, 1.3, -.2, .44], [2, 1.16, .2, .44], [3, 1.26, .5, .42]].map(([corps, pitch, pan, gain]) => ({ kind: 'SFX', recipe: 'drillStrikes22', corps, from: S.dril - .25, to: S.wave, gain, pitch, pan, what: `The drill's drums: drum ${corps + 1}`, meaningful: true })),
    fx(S.dril, 'sfx-c15r10-march2', S.wave - S.dril, -17, 'The citizen-soldiers\' tramp across the square', { offset: 2.0 }),
    // ---- the gate (B-28)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.wave, to: S.gl2, take: 'sfx-avenue-bustle', gain: -27, lp: 3200, what: 'Luvale\'s gate street', meaningful: false },
    fx(S.wave, 'sfx-c07-steps', E.ARRIVE - S.wave, -20, 'The envoy\'s steps on the highway', { offset: .6 }),
    fx(E.WAVE + .05, 'sfx-silk-rustle', 1.2, -22, 'The captain\'s sleeve as he waves', { offset: .3 }),
    fx(give.out - .35, 'sfx-silk-swish', 1.0, -18, 'The envoy holds out the gift', { offset: .1 }),
    fx(give.taken - .02, 'sfx-gold-tink', .45, -12, 'The gold ingot in the captain\'s hand', { offset: 0 }),
    fx(14.2, 'sfx-hall-hush', 2.2, -20, 'The room holds still', { offset: .6 }),
    fx(E.STD_LAND - 1.05, 'sfx-silk-swish', 1.2, -16, 'Galen\'s hand to the standard lying on the rim (B-33)', { offset: .1 }),
    fx(E.STD_LAND - .03, 'sfx-c15r4-thock', .5, -7, 'The standard\'s foot set on the map', { offset: .05 }),
    fx(E.STD_LAND, 'sfx-gold-tink', .45, -13, 'The brass foot rings', { offset: 0 }),
    fx(E.FLICK1 - .02, 'sfx-c15r4-thock', .5, -17, 'The pointer turns a pin outward', { offset: .05 }),
    fx(E.FLICK2 - .02, 'sfx-c15r4-thock', .5, -17, 'The pointer turns another pin outward', { offset: .05 }),
    fx(20.6, 'sfx-hall-hush', 2.6, -20, 'The room, listening', { offset: .5 }),
    fx(E.ASK + 3.4, 'sfx-cloth-squeaks', 1.2, -22, 'Haldor\'s plates shift', { offset: .4 }),
    fx(E.LEAN - .2, 'sfx-armor-run', 1.6, -22, 'Haldor leans in over the map', { offset: .6 }),
    fx(E.E1 - 1.05, 'sfx-silk-swish', 1.2, -17, 'Galen\'s hand to his belt for an emerald', { offset: .1 }),
    fx(E.E1 - .03, 'sfx-c15r4-thock', .5, -4, 'First emerald on the map: a clack', { offset: .05 }),
    fx(E.E1, 'sfx-gold-tink', .45, -10, 'The emerald rings', { offset: 0 }),
    // ---- the Emperor's hall (B-28)
    // (B-33: the hall now under "Emperor Ilian in his wooden hall", 22.4-24.8, and clip 1's raid under "neighbors from raiders", 27.2-28.4, with clip 1's own two takes, clip01/sound.js:23-24)
    fx(S.raid, 'sfx-ls16-rout', S.hal2 - S.raid, -11, 'The raid flash: the hamlet overrun, people running, shouting', { offset: 0 }),
    fx(S.raid, 'sfx-armor-run', S.hal2 - S.raid, -14, 'The raid flash: the raiders\' boots at a run', { offset: 0 }),
    fx(S.emp, 'sfx-c16-brazier', S.hal1b - S.emp, -19, 'The torches in Emperor Ilian\'s wooden hall', { offset: 2.0 }),
    fx(S.emp + .3, 'sfx-hall-hush-2', 1.9, -25, 'The small hall\'s hush', { offset: .4 }),
    fx(E.E2 - 1.05, 'sfx-silk-swish', 1.2, -17, 'Galen\'s hand to his belt again', { offset: .1 }),
    fx(E.E2 - .03, 'sfx-c15r4-thock', .5, -4, 'Second emerald: a clack', { offset: .05 }),
    fx(E.E2, 'sfx-gold-tink', .45, -9, 'The emerald rings', { offset: 0 }),
    // ---- the relief column (B-28)
    fx(S.col, 'sfx-c15r10-march1', S.tbl3 - S.col, -14, 'The relief column\'s tramp on the highway', { offset: 1.5 }),
    fx(S.col, 'sfx-banners', S.tbl3 - S.col, -20, 'The azure banners snapping', { offset: 3.0 }),
    fx(S.col + .2, 'sfx-c15r10-wardrums', S.tbl3 - S.col - .2, -24, 'The column\'s march drum', { offset: 1.0 }),
    fx(E.E3 - 1.05, 'sfx-silk-swish', 1.2, -17, 'Galen\'s hand to his belt a third time', { offset: .1 }),
    fx(E.E3 - .03, 'sfx-c15r4-thock', .5, -4, 'Third emerald: a clack', { offset: .05 }),
    fx(E.E3, 'sfx-c07-circlet', .8, -10, 'The third emerald rings, the last', { offset: .1 }),
    // ---- the rescued wall (B-28)
    fx(S.wall, 'sfx-summit-wind', S.gt - S.wall, -27, 'The wind on the wall\'s top', { offset: 3.0, meaningful: false }),
    fx(E.CHEER - .15, 'sfx-ls16-cheer', S.gt - E.CHEER + .1, -13, 'The rescued wall cheers', { offset: .3 }),
    fx(E.GRIN - .5, 'sfx-cloth-squeaks', 1.2, -22, 'Haldor straightens, the grin beginning', { offset: 2.0 }),
    fx(END - 1.9, 'sfx-hall-hush-2', 1.85, -19, 'The room after the third clack', { offset: .4 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .3,
      chords: [[.1, E.ASK - .2, ['G2', 'D3', 'B3'], ['D4']], [E.ASK, E.HON - E.ASK - .1, ['A2', 'E3', 'C4']], [E.HON, END - E.HON - .1, ['C3', 'G3', 'E4', 'G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -1.6 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
