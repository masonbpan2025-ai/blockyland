import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, SHOTS, drillBeat } from './timeline.js';

// Clip 23's sound (the speed process, 2026-12-12): the war room's tone and murmur, a held silence with a breath and the table's creak, Bors's boots at the north door and the two men's steps along the rim, the banner's silk from the belt,
// the slam (a thud and a clack on its landing frame, the emeralds' and markers' small rattle after), steel under a hand closing on a hilt, the quiet of a room that listens, and under the last banners the forge's hammers and the drill drums
// swelling into clip 24. The takes are the library's (public/cinema-broken-e2/sfx/ and the old film's anvil), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
// Round B-28 (2026-12-14): the room's beds only under the room's shots. Under col the relief column's tramp, its banners and a march drum; the drill drums are the corps' own strokes now (cineDrum.playDrums on the
// four drummers' lists, as clip 22's drill and clip 26's corps), far and soft from 33.6 and swelling to full as they are seen (dril, 35.8) and on into clip 24, with the block's tramp under them.
RECIPES.drillStrikes23 = (M, c) => { const strikes = drillBeat(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(M.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); M.cues.push({ from: c.from, to: Math.min(c.to, END), what: c.what, meaningful: true }); };
const WAR = []; for (const s of SHOTS) { const end = s.at + s.frames / 30; if (s.scene !== 'war') continue; const last = WAR[WAR.length - 1]; if (last && Math.abs(last[1] - s.at) < 1e-3) last[1] = end; else WAR.push([s.at, end]); }
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    ...WAR.flatMap(([from, to]) => [
      { kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take: 'sfx-c20-hall', gain: -26, lp: 2600, what: 'A stone room by morning', meaningful: false },
      { kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take: 'sfx-court-murmur', gain: -29, lp: 2200, what: 'The palace murmurs beyond the doors', meaningful: true }]),
    fx(0, 'sfx-hall-hush', 2.4, -19, 'The silence of a room after a great argument', { offset: .3 }),
    fx(.2, 'sfx-cloth-squeaks', 1.4, -22, 'A breath, Haldor\'s plates, the creak of the table', { offset: 1.8 }),
    fx(1.2, 'sfx-c16-boots', 3.6, -15, 'Bors\'s boots across the stone from the north door', { offset: .3 }),
    fx(1.4, 'sfx-court-whisper', 2.2, -24, 'Murmurs at the door as he comes in', { offset: .5 }),
    fx(2.5, 'sfx-c16-boots', 2.6, -19, 'Haldor and Galen change places along the table', { offset: 2.0 }),
    fx(2.6, 'sfx-armor-run', 1.8, -23, 'Plates and cloth as they pass', { offset: .4 }),
    fx(5.0, 'sfx-hall-hush', 2.4, -21, 'The room waits for the prince', { offset: .6 }),
    fx(E.SLAM - 1.05, 'sfx-silk-swish', 1.0, -16, 'Haldor\'s hand to the banner lying on the table (B-33: no longer at his belt)', { offset: .1 }),
    fx(E.SLAM - .7, 'sfx-cloth-squeaks', 1.0, -20, 'His arm goes up', { offset: 2.4 }),
    fx(E.SLAM - .03, 'sfx-c15r4-thock', .6, -1, 'The azure banner\'s foot comes down on the map: a thud', { offset: .02 }),
    fx(E.SLAM - .02, 'sfx-c13-clack', .6, -8, 'Wood and brass on the map', { offset: 0 }),
    fx(E.SLAM + .05, 'sfx-gold-tink', .45, -11, 'The emeralds jump and rattle', { offset: 0 }),
    fx(E.SLAM + .2, 'sfx-gold-tink', .45, -15, 'The markers settle', { offset: .02 }),
    fx(E.SLAM + 1.4, 'sfx-hall-hush', 2.4, -20, 'The two banners stand', { offset: .5 }),
    fx(12.7, 'sfx-hall-hush-2', S.col - 12.7, -21, 'The room listens', { offset: .4 }),
    // ---- col (B-28): the relief column on Luvale's highway
    fx(S.col, 'sfx-c15r10-march1', S.b2 - S.col, -14, 'The relief column\'s tramp on the highway', { offset: 1.5 }),
    fx(S.col, 'sfx-banners', S.b2 - S.col, -19, 'The azure banner and the crimson standard snapping', { offset: 3.0 }),
    fx(S.col + .15, 'sfx-c15r10-wardrums', S.b2 - S.col - .15, -24, 'The column\'s march drum', { offset: 1.0 }),
    fx(E.HILT + .05, 'sfx-c16-steel', .9, -19, 'Bors\'s hand closes on his sword\'s hilt', { offset: .1 }),
    fx(E.BA + 2.5, 'sfx-cloth-squeaks', 1.2, -23, 'Bors\'s sleeve as he stands proud', { offset: .5 }),
    fx(E.GA + 5.4, 'sfx-hall-hush', 1.2, -21, 'The room, listening', { offset: .5 }),
    ...[[0, 1.22, -.5, .42], [1, 1.3, -.2, .44], [2, 1.16, .2, .44], [3, 1.26, .5, .42]].map(([corps, pitch, pan, gain]) => ({ kind: 'SFX', recipe: 'drillStrikes23', corps, from: E.DRUM0, to: END, gain, pitch, pan, what: `The drill's drum ${corps + 1}: far and soft under the banners, swelling to the cut` })),
    fx(35.0, 'sfx-anvil', 1.4, -17, 'The forge: a hammer on the anvil', { offset: 0 }),
    fx(36.6, 'sfx-anvil', 1.4, -14, 'The hammer again, nearer', { offset: 0 }),
    fx(S.dril, 'sfx-c15r10-march2', END - S.dril, -16, 'The citizen-soldiers\' tramp across the parade square', { offset: 2.0 }),
    fx(38.0, 'sfx-anvil', 1.5, -11, 'The hammers ring into the next scene', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .3,
      chords: [[.1, E.SLAM - .3, ['D3', 'A3', 'F4']], [E.SLAM - .1, E.BA - E.SLAM, ['G2', 'D3', 'B3'], ['D4']], [E.BA, 12.0, ['C3', 'G3', 'E4', 'G4']], [33.2, END - 33.3, ['G2', 'D3', 'G3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -3.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
