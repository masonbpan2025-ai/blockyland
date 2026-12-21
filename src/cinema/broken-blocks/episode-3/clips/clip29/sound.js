import { E, END, S } from './timeline.js';

// Clip 29's sound (row 25, VI.1a; the speed process, 2026-12-17): the hall's air and murmur (sfx-c20-hall, sfx-e3-court) and slippers, Haldor's point and the five's boots down the hall, the gate (sfx-e3-gateout; the avenue's wind),
// the boots on the cobbles and the grab, the soup (the sip and the spit: sfx-e3-spit), the wiped mouth, the buckle joke's clink (sfx-e3-buckle) and the dead silence that follows (the hall's hush, a far cough of the draught, a slipper's shuffle,
// never 3 s with nothing), `ep3-cave` (14.45 s) and `ep3-cave-sfx` (sfx-e3-cave: the bowl flung down), the flash of the gate (sfx-e3-gatein). No fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -23, lp: 3200, what: 'The big hall: air and a faint echo', meaningful: true },
    fx(0, 'sfx-e3-court', 4.0, -9, 'the hall, a few courtiers', { offset: 0 }),
    fx(.3, 'sfx-e3-slippers', 2.6, -12, 'slippers on the marble', { offset: 3.0 }),
    fx(E.POINT, 'sfx-cloth-squeaks', 1.6, -11, 'a sleeve: Haldor points', { offset: 1.0 }),
    fx(E.GO, 'sfx-c15r3-feet', 4.4, -8, 'the five turn and walk the hall: boots', { offset: 0 }),
    fx(S.gateIdle - .05, 'sfx-summit-wind', 6.4, -16, 'the gate: wind on the avenue', { offset: 2.0 }),
    fx(S.gateIdle, 'sfx-e3-gateout', 2.6, -8, 'the two gate guards shift their spears', { offset: 4.0 }),
    fx(S.gate - .3, 'sfx-e3-gateout', 8.4, -6, 'the five walk out through the gate: boots, the gate groaning', { offset: 0 }),
    fx(S.grab + .3, 'sfx-cloth-squeaks', 1.4, -10, 'a guard’s glove closes on a sleeve', { offset: 0 }),
    fx(S.grab + 1.4, 'sfx-c15r3-feet', 1.8, -9, 'they go on, boots on the cobbles', { offset: 1.0 }),
    fx(S.sip - .1, 'sfx-hall-hush', 1.2, -15, 'the hall, then the sip', { offset: 0 }),
    fx(E.SIP + .9, 'sfx-e3-spit', 5.0, -6, 'the sip, the spit, the sleeve across the mouth', { offset: 0 }),
    fx(S.wipe + .3, 'sfx-cloth-squeaks', 1.2, -11, 'his sleeve across his mouth', { offset: 2.0 }),
    fx(S.joke + .2, 'sfx-e3-buckle', 1.4, -8, 'the buckle joke: a clink', { offset: 0 }),
    fx(S.joke + 1.6, 'sfx-hall-hush', 3.6, -12, 'dead silence', { offset: 0 }),
    fx(S.joke + 2.6, 'sfx-e3-slippers', 1.0, -14, 'one slipper shuffles', { offset: 5.0 }),
    fx(S.blank + .6, 'sfx-e3-shuffle', 1.2, -15, 'the minister blinks; a courtier shifts far off', { offset: 0 }),
    fx(S.blank + 2.2, 'sfx-hall-hush', 1.4, -13, 'the silence goes on', { offset: 3.0 }),
    fx(E.PICK, 'sfx-gold-tink', .5, -10, 'he takes the bowl up', { offset: 0, rate: .9 }),
    fx(E.TOSS - 1.0, 'sfx-e3-cave', 7.5, -4, 'the bowl flung down on the throne’s arm and rattling (ep3-cave-sfx)', { offset: 0 }),
    fx(E.FLASHIN - .08, 'sfx-e3-gatein', 1.0, -7, 'FLASH: the gate, boots coming back in', { offset: .6 }),
    fx(S.cave3 + 1.4, 'sfx-e3-slippers', 1.8, -12, 'slippers stamp', { offset: 1.0 }),
    fx(S.end, 'sfx-hall-hush', 2.4, -15, 'the hall holds', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.0, release: 2.0, bright: .6,
      chords: [[.1, S.gateIdle - .1, ['A2', 'E3', 'A3', 'C4']], [S.gateIdle, S.sip - S.gateIdle - .1, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.sip, S.cave1 - S.sip - .1, ['G2', 'D3', 'G3', 'Bb3']], [S.cave1, END - S.cave1 - .1, ['C2', 'G2', 'C3', 'E3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -1.7 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
