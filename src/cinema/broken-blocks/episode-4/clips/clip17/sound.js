import { E, END, S } from './timeline.js';

// Clip 17's sound (the speed process, 2026-12-19): the host's gallop east over the badlands, then the Yellow River by late afternoon: the ford's splashing under a long column (hooves in knee-deep water, gravel), the two horses reined in, Hugh's quiet leave, the pouch,
// the arm's whoosh, the emerald's small splash far out on the water and the oath over it, the column crossing to the end. The river itself is the bed (ambience: it does not count); the story's own sounds carry every second. Voices: ep4-hugh-leave (Sadaltager),
// ep4-ca-oath (Alnilam). New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip17/sfxTakes.mjs: an SFX prompt only); sfx-e4-snort is the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-river', gain: -16, lp: 9000, what: 'The Yellow River flowing, a breeze over the sand' },
    fx(0, 'sfx-e4-wedge', 5.0, -7, 'The host gallops east over the badlands (sfx-e4-wedge)', { offset: 0 }),
    fx(3.5, 'sfx-e4-wedge', 5.0, -8, 'The wedge from above, the gallop and its dust (sfx-e4-wedge)', { offset: 0 }),
    fx(8.0, 'sfx-e4-fordwalk', 6.0, -8, 'The column wades into the ford (sfx-e4-fordwalk)', { offset: 0 }),
    fx(12.9, 'sfx-e4-fordwalk', 6.0, -8, 'Hooves splashing through the shallows (sfx-e4-fordwalk)', { offset: 0 }),
    fx(E.CASPIAN_STOP - .6, 'sfx-e4-reinin', 3.0, -8, 'Caspian reins in at the bank (sfx-e4-reinin)', { offset: 0 }),
    fx(E.HUGH_STOP - 1.3, 'sfx-e4-reinin', 3.0, -7, 'Hugh rides in and reins in beside him (sfx-e4-reinin)', { offset: 0 }),
    fx(19.0, 'sfx-e4-fordwalk', 6.0, -14, 'The column still crossing behind them (sfx-e4-fordwalk)', { offset: 0 }),
    fx(E.PICK + .3, 'sfx-e4-pouch', 1.0, -6, 'Caspian\u2019s hand to the pouch and the emerald out (sfx-e4-pouch)', { offset: 0 }),
    fx(E.PICK + 1.8, 'sfx-e4-snort', 1.5, -11, 'A horse snorts (sfx-e4-snort)', { offset: 0 }),
    fx(25.9, 'sfx-e4-fordwalk', 6.0, -12, 'The column crossing (sfx-e4-fordwalk)', { offset: 0 }),
    fx(E.RELEASE - .45, 'sfx-e4-gemthrow', 2.0, -5, 'The overarm throw and the emerald flying out over the river (sfx-e4-gemthrow)', { offset: 0 }),
    fx(E.SPLASH - .12, 'sfx-e4-gemsplash', 2.0, -5, 'The emerald\u2019s small splash far out on the water (sfx-e4-gemsplash)', { offset: 0 }),
    fx(31.9, 'sfx-e4-fordwalk', 6.0, -12, 'The column crossing (sfx-e4-fordwalk)', { offset: 0 }),
    fx(34.9, 'sfx-e4-reinin', 3.0, -12, 'A horse shifts on the bank (sfx-e4-reinin)', { offset: 0 }),
    fx(37.8, 'sfx-e4-fordwalk', END - 37.8, -12, 'The last of the column wading across (sfx-e4-fordwalk)', { offset: 0 }),
    fx(39.0, 'sfx-e4-snort', 1.5, -11, 'One more horse snorts (sfx-e4-snort)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .4,
      chords: [[.2, 7.4, ['D2', 'A2', 'F3']], [S.river - .2, 11.2, ['Bb2', 'F3', 'D4']], [E.LEAVE - .4, 11.8, ['G2', 'D3', 'Bb3']], [E.OATH - .6, END - E.OATH + .6, ['G2', 'D3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
