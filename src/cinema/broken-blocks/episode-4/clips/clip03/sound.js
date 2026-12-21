import { E, END, S } from './timeline.js';

// Clip 3's sound (the full order, 2026-12-18): the Redwater's flow and the wind on its banks all clip (the bed: no story sound), and over it what the
// pictures show: Chu's column wading (ep4-c3 "the water breaks white round every man": the wade, the close wade of the few at its head), its murmur,
// Sorrel's line waiting (boards knocking, feet shifting), the wind on the knoll, Zoltan's horse and his banner, Milo's sleeve as his arm goes out, the
// book flipped open (I-2) and a leaf turned, the book snapped shut and the CLONK on Milo's helmet (G14), his flinch; the two lines; a low score. New
// takes are public/cinema-broken-e4/sfx/sfx-e4-* (clip03/sfxTakes.mjs: an SFX prompt only); the river, the host, the shuffle, the banner, the wind,
// the snort, the paper, the cloth, the grip and the saddle are episodes 2's and 3's, copied there. Never more than 3 s without a meaningful sound; no fade at a seam; no cue
// runs past the end.
// (B-06, 2026-12-19) The opening on Chu's deck: the swamp under the deck (episode 1's sfx-swamp, a bed), the three lines and the laugh, Cyrus's sleeve as his
// staff goes out, the march (episode 1's sfx-c15r10-march1: the column's feet and gear, a story sound across the join to the Redwater), a low score in Chu's
// key; the Redwater's cues follow its trimmed holds.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    // ---- Chu's deck (B-06)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.march, take: 'sfx-swamp', gain: -13, lp: 8000, what: 'The mangrove swamp under the stilt fortress: still water, frogs, birds (the bed)' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.zoltan0, to: S.open, take: 'sfx-swamp', gain: -13, lp: 8000, what: 'The swamp under the deck again (the bed)' },
    fx(E.STAFF + .1, 'sfx-ls15-cloth', .9, -10, 'Cyrus\'s sleeve and mantle as his arm and staff go out north', { offset: .3, ...M }),
    fx(S.march, 'sfx-c15r10-march1', S.zoltan0 - S.march, -4, 'Chu\'s host marching north: hundreds of feet in step, gear and armour', { offset: 1.0, ...M }),
    // ---- the Redwater
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.open, to: END, take: 'sfx-e3-river-bank', gain: -12, lp: 9000, what: 'The Redwater flowing past its banks and the reeds' },
    fx(S.open + .05, 'sfx-e4-wade', 4.0, -7, 'Hundreds of legs pushing through the river: the column wading (the first frame on the Redwater: a story sound across the join)', { offset: 0, ...M }),
    fx(S.open + 1.0, 'sfx-e3-host', 2.6, -11, 'The murmur of Chu\'s host packed on the far bank', { offset: 0 }),
    fx(S.line + .15, 'sfx-e4-linewait', 4.6, -6, 'Sorrel\'s line waiting: boards knock, mail clinks, a man coughs', { offset: 0, ...M }),
    fx(S.line + 1.6, 'sfx-e3-shuffle', 2.0, -12, 'Feet shifting in the grass along the line', { offset: 3.0 }),
    fx(S.knoll + .05, 'sfx-c19-wind', 3.0, -14, 'The wind on the knoll', { offset: 0 }),
    fx(S.knoll + 1.6, 'sfx-ls15-cloth', 1.4, -15, 'Sorin\'s cape stirs in the wind', { offset: .4 }),
    // (2026-12-18, the critics: wind, murmur, footsteps and wading off screen are not meaningful sound, guideline 13): the story's own small sounds on what is on screen
    fx(S.knoll + 1.25, 'sfx-ls13-grip', 1.3, -9, 'Milo\'s fist tightens on his sword\'s hilt: the leather grip creaks', { offset: 0, ...M }),
    fx(S.knoll + 2.4, 'sfx-e4-bookflip', .5, -10, 'Sorin\'s fingers tighten on his book: a tap on its cover', { offset: .25, ...M }),
    fx(S.knoll + 2.6, 'sfx-e4-wade', 1.8, -15, 'The wading, far below', { offset: 4.6 }),
    fx(S.crane + .05, 'sfx-e4-wade', 5.1, -6, 'The column in the water, nearer as the lens comes down', { offset: 1.0, ...M }),
    fx(S.crane + 2.4, 'sfx-e4-wadeclose', 2.75, -5, 'The few at the column\'s head: water against their legs, their breath under the boards', { offset: 0, ...M }),
    fx(S.peek + .05, 'sfx-e4-wadeclose', 2.6, -6, 'He wades on, looking out from under his board', { offset: 2.9, ...M }),
    fx(E.PEEK + .15, 'sfx-e3b-host', .48, -12, 'A man of the column grunts', M),
    fx(S.zoltan + .25, 'sfx-c12-snort', 1.1, -6, 'Zoltan\'s black horse snorts on the far bank', { offset: .3, ...M }),
    fx(S.zoltan + 1.0, 'sfx-e3d-banner', 1.9, -11, 'Chu\'s banner flaps over him', { offset: 0 }),
    fx(S.zoltan + 1.6, 'sfx-e3d-saddle', 1.35, -8, 'Zoltan shifts in his saddle: leather, mail, a buckle; his horse blows', { offset: 0, ...M }),
    fx(S.zoltan + 2.2, 'sfx-e4-wade', 1.4, -10, 'His men go past him into the water', { offset: 5.0 }),
    fx(E.POINT + .05, 'sfx-ls15-cloth', 1.0, -11, 'Milo\'s sleeve and mail as his arm goes out at the river', { offset: .3, ...M }),
    fx(S.river + .05, 'sfx-e4-wadeclose', 2.1, -6, 'The waders close: the water breaking round their legs', { offset: 1.0, ...M }),
    fx(E.OPENED - .2, 'sfx-e4-bookflip', 1.2, -3, 'The book flipped open (I-2)', { offset: .9, ...M }),
    fx(E.PAGE + .3, 'sfx-c18-paper', 1.0, -13, 'A leaf of the book under his finger', { offset: 0, ...M }),
    fx(S.page + 1.5, 'sfx-c19-wind', 1.6, -18, 'The wind on the knoll', { offset: 5.0 }),
    fx(E.JAB + .02, 'sfx-e4-bookflip', .45, -6, 'The book snapped shut', { offset: .25, ...M }),
    fx(E.CLONK - .06, 'sfx-e4-clonk', 1.0, 0, 'CLONK: the book on Milo\'s helmet (ep4-c3-sfx)', { offset: 0, ...M }),
    fx(E.CLONK + .1, 'sfx-ls15-cloth', 1.0, -11, 'Milo flinches', { offset: 1.0, ...M }),
    fx(S.end + .05, 'sfx-e4-wade', END - S.end - .1, -7, 'The column wades on toward the north bank', { offset: 2.0, ...M }),
    fx(S.end + 1.2, 'sfx-e3-host', END - S.end - 1.3, -14, 'The host\'s murmur', { offset: 2.5 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .9, release: 1.4, bright: .25,
      chords: [[.4, 4.6, ['C2', 'G2', 'Eb3']], [S.cyrus2, 4.0, ['Ab1', 'Eb2', 'C3']], [S.staff, 3.2, ['F2', 'C3', 'Ab3']], [S.zoltan0, 4.4, ['C2', 'G2', 'Eb3']],
        [S.open + .3, 6.6, ['D2', 'A2', 'F3']], [S.knoll + .3, 2.9, ['Bb1', 'F2', 'D3']], [S.crane, 5.2, ['G1', 'D2', 'Bb2']], [S.peek + .2, 5.6, ['A1', 'E2', 'C#3']],
        [S.milo, 8.6, ['D2', 'A2', 'F3']], [S.gasp + .5, 5.8, ['Bb1', 'F2', 'D3']], [S.bonk + .9, END - S.bonk - 1.0, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
