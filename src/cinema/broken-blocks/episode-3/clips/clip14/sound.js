import { E, END, S } from './timeline.js';

// Clip 14's sound (III.2, the full order, 2026-12-19): Chu's war-drums under the field, the shamans' glowing arrows (new takes sfx-e3m-*: a prompt each, nothing else sent), the arrows in the boards,
// Bors's order (ep3-reed-hold), the staff, the bolt, the fire thrown and its blast, the slow motion's hush, the landing, the men behind their boards. Never more than 3 s without a meaningful
// sound (the ambience is not counted); no fade at a seam; no cue runs past the end. `T` = the attack act's times (cameraShotsAttack: FS the bolt, TR the fire leaves the hand, TF it goes off, LAND_F the landing).
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound(T = { FS: S.strike + 1.0, TR: S.throw + 20 / 30, TF: S.throw + 20 / 30 + 1, LAND_F: S.land + .6, BURST: S.staff + 1.0, TW: S.staff + 4 / 30 }) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-mist', gain: -21, lp: 4200, what: 'Mist and a low wind over the field' },
    fx(0, 'sfx-e3r-wardrums', 12.0, -8, 'Chu\'s war-drums behind the levee', { offset: 0 }),
    fx(12.0, 'sfx-e3r-wardrums', END - 12.0, -12, 'The drums go on', { offset: 0 }),
    fx(E.REL1[0] - .1, 'sfx-e3m-arrowglow', 3.4, -6, 'The shamans loose: glowing arrows hiss up off the levee', { offset: 0 }),
    fx(1.5, 'sfx-e3m-arrowglow', 3.0, -9, 'The volley climbs and turns, a rising whine overhead', { offset: .9 }),
    fx(E.BOARDS - .1, 'sfx-e3m-shieldlock', 2.0, -8, 'The boards go up along the line', { offset: 0 }),
    fx(E.REL1[0] + E.FLIGHT - .1, 'sfx-e3m-boardhit', 3.0, -5, 'Glowing arrows thud into the boards and one into a chest, sparks hissing', { offset: 0 }),
    fx(4.3, 'sfx-e3m-shieldlock', 1.6, -12, 'The line locks again, a rattle of boards and boots', { offset: .2 }),
    fx(T.TW - .3, 'sfx-e3m-staffcharge', 3.2, -5, 'Vira\'s staff twirls twice, the crystal rising to a ringing flare', { offset: 0 }),
    fx(T.FS - .35, 'sfx-e3m-bolt', 3.4, -3, 'Lightning out of the sky among the archers, a crack and a rolling thunder', { offset: 0 }),
    fx(T.FS + 1.4, 'sfx-e3m-bodyfall', 1.8, -9, 'Men thrown down on the grass', { offset: 0 }),
    fx(T.TR - .25, 'sfx-e3m-fireflight', 1.7, -5, 'The fireball thrown: a roaring hiss across the field', { offset: 0 }),
    fx(T.TF - .05, 'sfx-e3m-blast', 3.6, -2, 'The green fire bursts: a boom, the ground torn', { offset: 0 }),
    fx(S.slow + .2, 'sfx-e3m-hush', 2.0, -9, 'The moment stretches: a deep hush, a heartbeat', { offset: 0 }),
    fx(T.LAND_F - .05, 'sfx-e3m-bodyfall', 1.8, -5, 'He lands hard and slides on the grass', { offset: 0 }),
    fx(S.land + .6, 'sfx-e3m-greenburn', 5.0, -9, 'The green fire burns behind him, crackling', { offset: 0 }),
    fx(S.behind + .1, 'sfx-e3m-menbreath', 2.2, -9, 'The men breathe hard behind their boards', { offset: .3 }),
    fx(E.REL2[0] + E.FLIGHT - .1, 'sfx-e3m-boardhit', 1.6, -8, 'The second volley lands: a thunk into a board, two into the grass', { offset: .4 }),
    fx(S.behind + 1.3, 'sfx-e3m-greenburn', 1.0, -12, 'Fire crackles beyond the boards', { offset: 2.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: 1.4, release: 1.4, bright: .3,
      chords: [[.1, S.staff - .2, ['C2', 'G2', 'Eb3']], [S.staff, T.FS - S.staff - .1, ['C2', 'G2', 'Eb3', 'G3']], [T.FS, S.slow - T.FS - .1, ['B1', 'F#2', 'D3', 'F3']], [S.slow, S.behind - S.slow - .1, ['B1', 'F#2', 'C3', 'Eb3']], [S.behind, END - S.behind - .1, ['C2', 'G2', 'Bb2']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
