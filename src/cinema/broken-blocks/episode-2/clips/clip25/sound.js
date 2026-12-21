import { D, E, END, S } from './timeline.js';

// Clip 25's sound (the speed process, 2026-12-12): clip 24's last ram boom dying into the quiet of the war room, the north door's bang and the cold wind through it, the courier's stagger, fall, panting and gasps (his breath and the
// door are the story's sounds: he has no words), the scroll's paper in Haldor's hand, the room holding its breath, Galen's step beside him, the pointer's taps on the map, strings under Galen's last words. The takes are the library's
// (public/cinema-broken-e2/sfx/ and the old film's breaths), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -26, lp: 2600, what: 'A stone room by morning', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 1.7, to: END, take: 'sfx-c19-wind', gain: -27, lp: 1800, what: 'Cold wind through the open north door', meaningful: true },
    fx(0, 'sfx-c15r4-thock', 1.6, -5, 'The last ram boom from Yan, dying away', { offset: 0 }),
    fx(.1, 'sfx-hall-hush', 2.4, -19, 'The quiet of the war room', { offset: .3 }),
    fx(.4, 'sfx-cloth-squeaks', 1.3, -22, 'A breath, the creak of the table', { offset: 1.8 }),
    fx(E.BANG - .04, 'sfx-c07-gate-bar', 1.4, -2, 'The north door bangs open', { offset: .02 }),
    fx(E.BANG, 'sfx-c15-thock-2', .8, -6, 'The leaves strike the wall', { offset: 0 }),
    fx(E.BANG + .15, 'sfx-c16-boots', 2.3, -13, 'The courier\'s boots, stumbling in across the stone', { offset: .4 }),
    fx(E.BANG + .4, 'sfx-ls16-pant', 2.4, -17, 'His ragged breath', { offset: .2 }),
    // (B-46 restaged: he drops onto his knees at E.KNEEL and goes forward onto his face only at E.FALL (12.6), after his line)
    fx(E.KNEEL - .05, 'sfx-c17-fall', 1.3, -9, 'He drops onto his knees on the stone', { offset: .12 }),
    fx(E.KNEEL + .05, 'sfx-c15-thock-2', .7, -8, 'His knees strike the floor', { offset: .05 }),
    fx(E.FALL - .05, 'sfx-c17-fall', 1.7, -7, 'He goes forward onto the floor', { offset: .12 }),
    fx(E.FALL + .15, 'sfx-c15-thock-2', .7, -5, 'The thud of his body', { offset: .05 }),
    // (B-46, the user: the Yan courier says nothing -> ya-help2, his gasped line from E.YA (5.35) to 12.3, the picture's and the mix's voice: his own breath cues stop short of it and come back after it; the cues from Haldor's step on move by D)
    fx(E.KNEEL + .45, 'sfx-ls16-pant', E.YA - E.KNEEL - .5, -14, 'His ragged breath on his knees, before he can speak', { offset: 0 }),
    fx(5.0, 'sfx-c19-gasp', E.YA - 5.0 + .25, -19, 'A gasp for air, a groan of frost and pain, the breath before his words', { offset: .8 }),
    fx(5.75 + D, 'sfx-c16-boots', 1.4, -20, 'Haldor steps to him', { offset: 1.0 }),
    fx(7.0 + D, 'sfx-armor-run', 1.5, -24, 'His plates as he bends', { offset: .3 }),
    fx(E.GRAB - .1, 'sfx-c18-paper', 2.6, -14, 'The scroll taken from his fingers', { offset: .3 }),
    fx(E.FALL + .3, 'sfx-ls16-pant', 2.4, -19, 'His breath on the floor after he has fallen', { offset: .3 }),
    fx(9.2 + D, 'sfx-c16-boots', 1.3, -21, 'Haldor back to the map, reading', { offset: 1.2 }),
    fx(9.5 + D, 'sfx-c18-paper', 2.2, -18, 'The sheet unrolled and read', { offset: 2.4 }),
    fx(10.4 + D, 'sfx-hall-hush', 2.4, -20, 'The room holds its breath', { offset: .6 }),
    fx(10.6 + D, 'sfx-ls16-pant', 2.5, -23, 'The courier\'s breath, far on the floor', { offset: .4 }),
    fx(E.WALK, 'sfx-c16-boots', 1.4, -19, 'Galen steps beside Haldor', { offset: 1.8 }),
    fx(E.TAP1 - .03, 'sfx-c13-clack', .6, -9, 'The pointer taps the crimson standard\'s foot', { offset: 0 }),
    fx(E.TAP2 - .03, 'sfx-c13-clack', .6, -9, 'The pointer taps Qi\'s azure banner\'s foot', { offset: 0 }),
    fx(E.GA + 3.0, 'sfx-hall-hush', 2.4, -23, 'The room listens', { offset: .4 }),
    // (B-33: the two flashes, each with its own scene's takes: the Emperor's hall its torches and hush (clip22/sound.js), clip 1's raid its rout and running boots (clip01/sound.js:23-24))
    fx(S.emp, 'sfx-c16-brazier', S.gs2 - S.emp, -19, 'The flash to East-Hollow: the torches in the Emperor\'s wooden hall', { offset: 2.0 }),
    fx(S.emp, 'sfx-hall-hush-2', S.gs2 - S.emp, -24, 'The small hall\'s hush', { offset: .4 }),
    fx(S.raid, 'sfx-ls16-rout', S.gb - S.raid, -12, 'The raid flash: a hamlet overrun, people running, shouting', { offset: 0 }),
    fx(S.raid, 'sfx-armor-run', S.gb - S.raid, -15, 'The raid flash: the raiders\' boots at a run', { offset: 0 }),
    fx(E.GA + 12.0, 'sfx-hall-hush', 2.4, -24, 'The room, listening', { offset: .8 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .3,
      chords: [[4.6, 7.4 + D, ['D3', 'A3', 'F4']], [E.GA - .2, 9.0, ['G2', 'D3', 'B3'], ['D4']], [E.GA + 9.0, END - E.GA - 9.1, ['C3', 'G3', 'E4', 'G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -1.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
