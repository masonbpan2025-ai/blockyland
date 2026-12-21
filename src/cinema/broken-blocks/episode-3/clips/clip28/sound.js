import { E, END, S } from './timeline.js';

// Clip 28's sound (row 24, V.2b; the speed process, 2026-12-17): ep3-who3 (7.60 s), ep3-warn-ka (14.23 s), ep3-promise (7.68 s) over the rain on the shutters (sfx-e3-rain, all clip) and the sickroom's lantern and boards (sfx-e3-lantern), Galen's laboured breath
// and a soft cough, a sound under each FLASH (Kaelen's saddle and horse; the gate and boots), the emerald's click on the floor and the hush after it (`ep3-promise-sfx`: sfx-e3-emerald). The hush is never silent: the rain bed and the lantern run under it,
// so never more than 3 s without a meaningful sound. No fade at a seam.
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
    fx(49.0, 'sfx-e3-lantern', 5.4, -18, 'the lantern, the boards', { offset: 0 }),
    fx(E.HAND + .3, 'sfx-cloth-squeaks', 1.4, -13, 'his sleeve, his hand settling on Galen’s shoulder', { offset: 1.2 }),
    fx(.5, 'sfx-e3-breath', 1.8, -14, 'Galen’s slow breath', { offset: 3.0 }),
    fx(S.galen1 - .6, 'sfx-e3-breath', 1.6, -15, 'Galen draws a breath to speak', { offset: 4.0 }),
    fx(E.WARN + 4.2, 'sfx-e3-breath', .8, -11, 'Galen coughs softly between the phrases', { offset: 1.0, rate: 1.15 }),
    fx(S.galen4 - .4, 'sfx-e3-breath', 1.4, -14, 'Galen draws a breath to say “Promise me”', { offset: 1.0 }),
    fx(S.lord3 - .5, 'sfx-e3-breath', 1.6, -14, 'Haldor’s breath, close to tears', { offset: 6.0 }),
    fx(S.lord4 + .2, 'sfx-cloth-squeaks', 1.4, -14, 'Haldor’s hand tight on the shoulder', { offset: 0 }),
    fx(E.SMILE, 'sfx-e3-breath', 2.2, -15, 'Galen’s last breath, out', { offset: 3.0, rate: .9 }),
    fx(S.flashK - .06, 'sfx-e3-hooves', .8, -7, 'FLASH: the saddle creaks, the horse snorts', { offset: .5 }),
    fx(S.flashG - .06, 'sfx-e3-gateout', .8, -7, 'FLASH: boots and the gate groaning', { offset: .5 }),
    fx(E.LAND - .05, 'sfx-e3-emerald', 7.8, -7, 'the emerald clicks once on the floor and rests; the hush (ep3-promise-sfx)', { offset: 0 }),
    fx(E.PRAY, 'sfx-cloth-squeaks', 1.4, -14, 'his hands come together', { offset: 0 }),
    fx(S.end, 'sfx-e3-lantern', 7.4, -16, 'the room holds still, the rain', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -24, attack: 1.6, release: 3.4, bright: .3,
      chords: [[.2, S.galen1 - .3, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.galen1, S.lord3 - S.galen1 - .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3']], [S.lord3, S.smile - S.lord3 - .1, ['G2', 'D3', 'G3', 'Bb3', 'D4']], [S.smile, END - S.smile - .1, ['D2', 'A2', 'D3', 'F3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: -2.3 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
