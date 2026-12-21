import { E, END, S } from './timeline.js';

// Clip 27's sound (row 23, V.2a; the speed process, 2026-12-15): ep3-who (13.78 s), ep3-warn-yo (15.26 s), ep3-who2 (7.87 s), ep3-warn-sl (9.74 s) over the rain on the shutters (sfx-e3-rain, all clip), the sickroom's lantern and creaking boards (sfx-e3-lantern),
// Galen's laboured breath, Haldor's knee on the boards and the cloth of his sleeve, and a sound under each FLASH (the roof boards, the family and the rain, the door by day and by night, the bricks). No fade at a seam; never more than 3 s without a meaningful sound.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-rain', gain: -17, lp: 5200, what: 'Rain on the shutters and the roof, all through the room', meaningful: true },
    fx(0, 'sfx-e3-rain', 1.6, -13, 'rain on the shutters from the first frame', { offset: 2.0 }),
    fx(0, 'sfx-e3-lantern', 10, -17, 'the lantern, the boards', { offset: 0 }),
    fx(9.8, 'sfx-e3-lantern', 10, -18, 'the lantern, the boards', { offset: 0 }),
    fx(19.6, 'sfx-e3-lantern', 10, -18, 'the lantern, the boards', { offset: 0 }),
    fx(29.4, 'sfx-e3-lantern', 10, -18, 'the lantern, the boards', { offset: 0 }),
    fx(39.2, 'sfx-e3-lantern', 10, -18, 'the lantern, the boards', { offset: 0 }),
    fx(49.0, 'sfx-e3-lantern', 8, -18, 'the lantern, the boards', { offset: 0 }),
    fx(E.KNEEL + .9, 'sfx-knee-stone', 1.4, -9, 'Haldor’s knee on the boards', { offset: 0, rate: .9 }),
    fx(E.HAND, 'sfx-cloth-squeaks', 1.6, -12, 'his sleeve, his hand on Galen’s shoulder', { offset: 1.2 }),
    fx(2.4, 'sfx-e3-breath', 1.8, -14, 'Galen’s slow breath', { offset: 3.0 }),
    fx(S.galen1 - .6, 'sfx-e3-breath', 1.6, -15, 'Galen draws a breath to speak', { offset: 4.0 }),
    fx(S.galen4 - .6, 'sfx-e3-breath', 1.6, -15, 'Galen draws a breath to speak', { offset: 1.0 }),
    fx(S.hal2 + .4, 'sfx-cloth-squeaks', 1.6, -14, 'Haldor shifts on his knee', { offset: 0 }),
    fx(S.hal3, 'sfx-e3-breath', 2.4, -14, 'Haldor’s breath, close to tears', { offset: 6.0 }),
    fx(S.flashY - .06, 'sfx-e3-boards', .6, -7, 'FLASH: a roof board lifted off, the hammer-knock', { offset: 0 }),
    fx(S.flashF - .06, 'sfx-e3-breath', .6, -9, 'FLASH: the family huddled, a child’s breath', { offset: 1.0 }),
    fx(S.flashF - .06, 'sfx-e3-rain', .6, -4, 'FLASH: the rain, loud, on the open roof', { offset: 0 }),
    fx(S.flashS1 - .04, 'sfx-c15-creak', .3, -8, 'FLASH: the palace door by day', { offset: 0 }),
    fx(S.flashS2 - .04, 'sfx-e3-torch', .3, -8, 'FLASH: the same door by night, the torch', { offset: 0 }),
    fx(S.flashB - .06, 'sfx-e3-bricks', .6, -6, 'FLASH: a brick set on the row', { offset: 0 }),
    fx(S.end, 'sfx-e3-lantern', 4.4, -15, 'the room holds still, the rain', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -24, attack: 1.6, release: 2.6, bright: .35,
      chords: [[.2, S.galen1 - .3, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.galen1, S.lord4 - S.galen1 - .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3']], [S.lord4, S.end - S.lord4 - .1, ['G2', 'D3', 'G3', 'Bb3', 'D4']], [S.end, END - S.end - .1, ['D2', 'A2', 'D3', 'F3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -2.3 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
