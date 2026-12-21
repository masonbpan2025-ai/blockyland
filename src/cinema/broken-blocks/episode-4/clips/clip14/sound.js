import { E, END, S } from './timeline.js';

// Clip 14's sound (the speed process, 2026-12-19): Chu's deck at night. The beds under everything (they do not count for the 3 s rule): frogs and water under the deck (sfx-e4-frogs), the torches' crackle (sfx-e4-torches), the court's murmur (sfx-e4-murmur,
// low under the voices); the story's own sounds carry the rest: cups on the table and in the hand (sfx-e4-claycup, sfx-e4-cupdown), cloth, the hoofbeats under the flash (sfx-e6-gallop, a story sound across the cut), Zoltan's glove on the grip at the end. Cyrus's and Caspian's
// voices are ep4-chu-ask and ep4-three-she. No gap over 3 s, no fade at a seam, no cue runs past the end. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip14/sfxTakes.mjs: an SFX prompt only).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-frogs', gain: -16, lp: 9000, what: 'Frogs and water under the stilt deck, night insects' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-torches', gain: -22, lp: 8000, what: 'The torches crackling along the table' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.askA, take: 'sfx-e4-murmur', gain: -17, lp: 5000, what: 'The court murmuring and the clink of cups down the table, before the king speaks' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.askA, to: END, take: 'sfx-e4-murmur', gain: -27, lp: 4000, what: 'The court hushed, a murmur under the voices' },
    fx(.35, 'sfx-e4-claycup', 1.6, -9, 'A cup set down somewhere down the table: the feast in full swing (sfx-e4-claycup)', { offset: 0, ...M }),
    fx(S.cupIns - 1.0, 'sfx-ls15-cloth', 1.6, -10, 'The servant\u2019s robe as he steps up to Caspian\u2019s side', { offset: .3, ...M }),
    fx(E.SERVE + .42, 'sfx-e4-cupdown', 1.4, -6, 'The servant sets the full cup before Caspian (sfx-e4-cupdown)', { offset: 0, ...M }),
    fx(E.TAKE + .6, 'sfx-e4-claycup', 1.3, -9, 'Caspian\u2019s hand closes on the cup and lifts it', { offset: .2, ...M }),
    fx(E.CYPICK + .6, 'sfx-e4-claycup', 1.3, -9, 'Cyrus takes up his own cup', { offset: .5, ...M }),
    fx(S.cyrus + 1.8, 'sfx-ls15-cloth', 1.0, -13, 'Zoltan shifts at the king\u2019s shoulder, mail and cloak', { offset: 1.0, ...M }),
    fx(E.CASDOWN + .42, 'sfx-e4-cupdown', 1.5, -7, 'Caspian sets his cup down, calm and unhurried (sfx-e4-cupdown)', { offset: 0, ...M }),
    fx(E.FLASH - .45, 'sfx-e6-gallop', 1.5, -6, 'Hoofbeats of Jin\u2019s host riding back, under the flash and across the cut', { offset: 0, ...M }),
    fx(S.zoltan - .2, 'sfx-ls15-cloth', 1.4, -9, 'Zoltan\u2019s cloak and mail as he draws himself up at the king\u2019s back', { offset: .4, ...M }),
    fx(S.zoltan + 1.0, 'sfx-e4-creak', Math.max(1, END - S.zoltan - 1.1), -12, 'Leather creaks as his glove tightens on the grip (sfx-e4-creak)', { offset: 0, ...M }),
    fx(S.rich + .1, 'sfx-gold-tink', .6, -9, 'A gold goblet touched on the board: the riches of Chu (the lead\u2019s cutaway)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: 1.2, release: 1.6, bright: .25,
      chords: [[0, 9.1, ['D2', 'A2', 'F3']], [S.askA, 13.2, ['A1', 'E2', 'C3', 'G3']], [LS_R_(), 28, ['D2', 'A2', 'F3', 'A3']], [S.zoltan - .5, END - S.zoltan + .5, ['G1', 'D2', 'Bb2', 'F3']]] },
  ];
}
function LS_R_() { return S.rA; }
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
