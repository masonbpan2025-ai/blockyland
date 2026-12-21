import { E, END, S } from './timeline.js';

// Clip 12's sound (the full order, 2026-12-12; the re-made Longspoon): Luvale's side is the valley's own silence (a cold wind over the mud, drips, a far crow) and, far across the plain, Qi's host: STORY III.3 says
// "not a sound from Luvale's lines", so nothing of Luvale's own is heard, not a board, not a bow (the takes sfx-ls12-boards and sfx-ls12-bows were recorded and are not used). The cut to Qi is a cut to noise: heavy horses blowing and stamping, bits and barding, banners snapping (STORY III.3's own sounds), each close blow
// and stamp on the frame its horse makes it (timeline.js E.BLOW, E.STAMP); the buckle polished; the golden sword thrown up (the take keeps the id it was recorded under, sfx-ls12-mace: plate rattling and a short heavy whoosh). Takes: sfx-ls12-* recorded for this clip (clip12/sfxTakes.mjs), the rest the episode's
// library. Nothing of the old Longspoon clips' takes (sfx-c12-*, sfx-c13-*). Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));    // (a cue must end inside the clip: the joining rule)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.host, take: 'sfx-ls12-mist', gain: -14, lp: 5200, what: 'The valley at dawn: wind over the mud, drips, a far crow; not a voice', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.host, to: S.b2, take: 'sfx-ls12-host', gain: -7, lp: 7000, what: 'Qi\'s host: heavy horses blowing and stamping, bits and barding, banners', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.b2, to: S.b3, take: 'sfx-ls12-mist', gain: -14, lp: 5200, what: 'The valley Bors looks into: silent', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.b2, to: S.b3, take: 'sfx-ls12-host', gain: -25, lp: 2400, what: 'The host, behind him', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.b3, to: END, take: 'sfx-ls12-host', gain: -8, lp: 7000, what: 'Qi\'s host: heavy horses blowing and stamping, bits and barding, banners', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -27, lp: 1600, what: 'The morning wind' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.host, take: 'sfx-ls12-host', gain: -22, lp: 1500, what: 'Qi\'s host, far across the plain: the only noise in the valley', meaningful: true },
    fx(1.1, 'sfx-water-drip', 1.2, -6, 'Water drips off the boards into the mud', M),
    fx(2.5, 'sfx-c26-neigh', 2.0, -17, 'A horse of Qi\'s, far across the plain', { ...M, lp: 1800 }),
    fx(3.9, 'sfx-water-drip', 1.2, -7, 'Water drips in the mud', M),
    fx(5.6, 'sfx-banners', 2.2, -19, 'Qi\'s banners, far off', { ...M, lp: 1800 }),
    fx(6.5, 'sfx-water-drip', 1.2, -6, 'A drip', M),
    fx(8.3, 'sfx-water-drip', 1.2, -8, 'A drip in the mist hollow where Luvale\'s horse waits, silent', M),   // (the sound pass, 2026-12-14: the hollow 7.2-9.2 had no cue of its own)
    fx(S.host, 'sfx-banners', 3.0, -20, 'Qi\'s banners, a far flutter (the near cloth does not move: the sound pass, B-review m2/m5)', { ...M, lp: 2000 }),
    fx(S.host + 1.4, 'sfx-c26-neigh', 2.0, -8, 'Horses in the host', M),   // (the sound pass: at +2.6 it fell on the cut to Haldor's face)
    fx(S.buckle + .15, 'sfx-ls12-polish', 3.2, -7, 'Haldor polishes the buckle', M),
    fx(S.b1 - .1, 'sfx-banners', 2.2, -24, 'A banner flutters far behind them', { ...M, lp: 2000 }),
    fx(S.b3 + .1, 'sfx-banners', 2.4, -24, 'Banners, a far flutter', { ...M, lp: 2000 }),
    fx(S.b3 + 1.4, 'sfx-ls12-polish', 1.8, -12, 'He is still polishing', M),
    fx(S.h1 + 2.3, 'sfx-banners', 2.4, -24, 'Banners, a far flutter', { ...M, lp: 2000 }),
    fx(E.SWORD + .17, 'sfx-ls12-mace',   /* (round 05, m1: on the strike frames, 34.12-34.25) */ 1.6, -4, 'The golden sword goes up', M),
    // (the sound pass: 'The banners crack over the host' at 34.82 dropped: no cloth moves; the riders' roar answers the sword)
    fx(E.SWORD + 24 / 30 - .05, 'sfx-ls13-roar', 1.5, -12, 'The host answers the raised sword: the nearest riders brandish and roar', { ...M, offset: 2.5, lp: 4500 }),   // (the sound pass: the riders' brandish, frames 24-35 after the sword, had no sound)
    fx(E.SMASH + .1, 'sfx-c26-neigh', 3.2, -10, 'The horses answer the shout', M),
    // (the sound pass, 2026-12-14: a host blow or stamp before S.host falls on Luvale's shots (the hollow since round 05): Luvale is silent, so none is played there)
    ...E.BLOW.map((t, i) => [t, i]).filter(([t]) => t >= S.host).map(([t, i]) => fx(t, 'sfx-ls12-blow', 2.4, t > S.b2 && t < S.b3 ? -22 : (t >= E.BA && t < E.BA + 8.95) || t >= E.HA ? -11 : -4, 'A heavy horse blows', { ...M, offset: i % 2 ? 4.4 : .2 })),
    fx(E.MUD + .06, 'sfx-c07-squelch', .9, -7, 'The barded hoof comes down and sinks into the wet clay (B-28)', M),
    fx(E.MUD + .1, 'sfx-ls12-stamp', 1.1, -12, 'The hoof stamps', M),
    ...E.STAMP.filter(t => t >= S.host).map(t => fx(t, 'sfx-ls12-stamp', 1.1, t > S.b2 && t < S.b3 ? -24 : (t >= E.BA && t < E.BA + 8.95) || t >= E.HA ? -10 : -4, 'A hoof stamps', M)),
    { kind: 'MUSIC', recipe: 'strings', gain: -20, attack: .8, release: 1.2, bright: .35,
      chords: [[.1, S.host - .3, ['D2', 'A2', 'F3']], [S.host, E.HA - S.host - .2, ['G2', 'D3', 'B3']], [E.HA - .1, END - E.HA - .1, ['C3', 'G3', 'E4'], ['G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
