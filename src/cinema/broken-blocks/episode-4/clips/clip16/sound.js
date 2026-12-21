import { E, END, S } from './timeline.js';

// Clip 16's sound (the speed process, 2026-12-19): Qin's parade ground at the end of a clear day. The dry wind and the banners are the bed (ambience: it does not count); the story's own sounds carry every second: the iron gates grinding open, the host standing in its
// ranks (hooves, tack, a snort or a blow), Magnus's armoured stride, the heavy gloved hand clasping the shoulder and the two pats on "kings", the riders under "Take Qin's riders", the horses at the end. Voice: ep4-qin (Rasalgethi). New takes are
// public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip16/sfxTakes.mjs: an SFX prompt only); sfx-e4-snort is the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-qinwind', gain: -14, lp: 9000, what: 'Dry wind over the badlands and the banners snapping on Qin\u2019s wall' },
    fx(.3, 'sfx-e4-qingate', 4.0, -7, 'Qin\u2019s iron gates grinding open (sfx-e4-qingate)', { offset: 0 }),
    fx(2.0, 'sfx-e4-qinhost', 6.0, -9, 'Three thousand riders standing their horses in ranks: hooves, tack, snorts (sfx-e4-qinhost)', { offset: 0 }),
    fx(4.7, 'sfx-e4-qinblow', 3.0, -8, 'Horses blowing and tossing their heads close by (sfx-e4-qinblow)', { offset: 0 }),
    fx(7.1, 'sfx-e4-qintack', 4.0, -9, 'Riders settle in their saddles: leather and stirrups (sfx-e4-qintack)', { offset: 0 }),
    fx(8.4, 'sfx-e4-qinwalk', 3.0, -8, 'Magnus strides across the field in his armour (sfx-e4-qinwalk)', { offset: 0 }),
    fx(11.1, 'sfx-e4-qinwalk', 3.0, -9, 'Magnus\u2019s last steps to Caspian (sfx-e4-qinwalk)', { offset: 0 }),
    fx(E.HAND + .52, 'sfx-e4-shoulder', .8, -5, 'The heavy hand clasps Caspian\u2019s shoulder (sfx-e4-shoulder)', { offset: 0 }),
    fx(E.HAND + 4.25, 'sfx-e4-shoulder', 1.4, -5, 'Two pats on the shoulder (sfx-e4-shoulder)', { offset: .6 }),
    fx(E.RIDERS - .6, 'sfx-e4-qinhost', 6.0, -10, 'Qin\u2019s riders in their ranks (sfx-e4-qinhost)', { offset: 0 }),
    fx(S.face + 2.4, 'sfx-e4-qinblow', 3.0, -10, 'A horse blows beyond Caspian (sfx-e4-qinblow)', { offset: 0 }),
    fx(S.face + 4.4, 'sfx-e4-snort', 1.5, -10, 'One more horse snorts (sfx-e4-snort)', { offset: 0 }),
    fx(S.face + 3.6, 'sfx-e4-qintack', END - S.face - 3.6, -10, 'The host shifts in its saddles (sfx-e4-qintack)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .4,
      chords: [[.5, 9.0, ['D2', 'A2', 'F3']], [S.walk - .5, 7.0, ['G2', 'D3', 'Bb3']], [E.LINE - .4, 8.8, ['Bb2', 'F3', 'D4']], [S.face - .5, END - S.face + .5, ['G2', 'D3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
