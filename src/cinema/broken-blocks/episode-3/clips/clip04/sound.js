import { E, END, S } from './timeline.js';

// Clip 4's sound (I.3a, B-08, 2026-12-18): Haldor's speech over the waiting host (the wind, the host's murmur, his warhorse), the flash's own short sound (the
// blizzard's gust and the raiders' laugh from clip 2's breach, 9 frames), the hammer's roar (the line ha-loose-roar) with its horses, then `ha-loose-sfx` as
// the test's S05-S11 make it: the anvil's feet and boards, the bows drawn, the loose, the volley overhead, the arrows into boards and snow, a man down.
// New takes sfx-e3c-* (clip04/sfxTakes.mjs, a prompt each, nothing else sent); the rest are the episode's library. Never more than 3 s without a meaningful
// sound (the wind and the host under all of it); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 3000, what: 'The wind over the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3b-host2', gain: -24, lp: 5000, what: 'Two hosts on the field: horses snorting and pawing, harness, banners in the wind' },
    fx(.1, 'sfx-c12-horses', 1.8, -17, 'Haldor\'s warhorse stamps under him', { offset: 5.0, meaningful: false }),
    fx(E.FLASH, 'sfx-c19-wind', .3, -12, 'The flash: the blizzard\'s gust at Yan\'s breach (clip 2)', { offset: 3.5 }),
    fx(E.FLASH, 'sfx-c07-laugh', .3, -9, 'The flash: the raiders laughing at the breach (clip 2\'s wide2)', { offset: 2.25 }),
    fx(S.haldorHero + .2, 'sfx-c12-horses', 1.6, -18, 'The warhorse tosses its head', { offset: 1.0, meaningful: false }),
    fx(S.roar + .05, 'sfx-e3-hooves', 3.4, -15, 'The hammer\'s horses stamp and wheel as the riders roar', { offset: .5, meaningful: false }),
    fx(S.stepOff + .05, 'sfx-c15r10-march1', END - S.stepOff - .1, -13, 'The anvil steps off: boots in the snow, mail, at the double', { offset: 1.0, meaningful: false }),
    fx(S.stepOff + .1, 'sfx-e3b-boards', 1.4, -11, 'The anvil\'s boards come up as it moves', { offset: 0 }),
    fx(S.archersReady + .35, 'sfx-e3c-draw', 1.5, -9, 'Galen\'s archers make ready: the bows drawn, creaking', { offset: 0 }),
    fx(S.archersReady + .6, 'sfx-c15-creak', .9, -14, 'A bow drawn close to the lens', { offset: .5 }),
    fx(E.RELEASE, 'sfx-c15r3-loose', .8, -5, 'The first bows loose', { offset: 0 }),
    fx(E.RELEASE + .28, 'sfx-c15r3-loose', .8, -8, 'The rest loose, each on his own frame', { offset: 0 }),
    fx(S.firstVolley + 1.3, 'sfx-e3c-volley', 3.0, -7, 'The volley rushes overhead as the anvil marches under it', { offset: .4 }),
    fx(E.LAND - .05, 'sfx-e3c-thuds', 1.6, -5, 'The volley comes down: arrows into the boards and the snow', { offset: 0 }),
    fx(E.LAND, 'sfx-c15-arrows-land', 1.6, -8, 'Arrows into the snow round the boards', { offset: 0 }),
    fx(E.LAND + .2, 'sfx-c15r4-thock', .6, -6, 'One arrow hard into a board by the lens', { offset: 0 }),
    fx(E.DOWN, 'sfx-c16-grunt', .9, -10, 'A raider hit, going down', { offset: 1.2 }),
    fx(S.peek + .05, 'sfx-c15-breath', .75, -13, 'The raider\'s breath behind his bristling board', { offset: .5 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -8, attack: 1.0, release: 1.2, bright: .35,
      chords: [[.05, S.roar - .3, ['C2', 'G2', 'Eb3', 'G3']], [S.roar - .2, S.stepOff - S.roar, ['Ab1', 'Eb2', 'C3', 'Eb3']], [S.stepOff - .05, END - S.stepOff - .05, ['F2', 'C3', 'F3', 'Ab3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
