import { E, END, S } from './timeline.js';

// Clip 13's sound (the speed process, 2026-12-19): Sorrel's yard by day. The yard's own air is the bed (ambience: it does not count); the story's own sounds carry every second: a horse shifting in the yard, the book's leather creak and the two taps, the grooms' clicks and the
// twenty horses' hooves on the stone (a rank, then many), a snort, the saddle's creak and the stirrup as he swings up, Sorin's small proud breath, the horses standing at the end. Voices: ep4-sorin-gift (Puck), ep4-ca-gift (Alnilam). New takes are
// public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip13/sfxTakes.mjs: an SFX prompt only); sfx-e4-snort is the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-sorrelyard', gain: -15, lp: 8500, what: 'The yard of a small walled city on a bright afternoon' },
    fx(.2, 'sfx-e4-horsestand', 3.9, -9, 'A horse shifts its weight on the stones beyond the yard wall, its saddle leather creaking (sfx-e4-horsestand)', { offset: 0, ...M }),
    fx(E.CLOSE + .05, 'sfx-e4-bookclose', 1.95, -6, 'Sorin closes his book with a dry leather creak and taps its cover twice (sfx-e4-bookclose)', { offset: 0, ...M }),
    fx(7.5, 'sfx-e4-hoovesrank', 5.0, -9, 'The first rank of three led horses walks into the yard on the stone, bridles jingling (sfx-e4-hoovesrank)', { offset: 0, ...M }),
    fx(10.4, 'sfx-e4-groomclick', 2.0, -9, 'A groom clicks his tongue softly to his horse (sfx-e4-groomclick)', { offset: 0, ...M }),
    fx(11.5, 'sfx-e4-hoovesmany', 6.0, -8, 'Rank after rank, a dozen horses walking over the cobbles, leather and bits (sfx-e4-hoovesmany)', { offset: 0, ...M }),
    fx(14.0, 'sfx-e4-groomclick', 2.0, -10, 'The grooms murmur and click to their horses as they halt (sfx-e4-groomclick)', { offset: 0, ...M }),
    fx(15.1, 'sfx-e4-snort', 1.5, -9, 'The first horse snorts as it is halted (sfx-e4-snort)', { offset: 0, ...M }),
    fx(E.MOUNT + .55, 'sfx-e4-saddle', 3.0, -6, 'Caspian swings up into the saddle: leather, a stirrup, a horse stamping once (sfx-e4-saddle)', { offset: 0, ...M }),
    fx(E.SMILE + .1, 'sfx-e4-sorinsmile', 1.96, -9, 'Sorin\'s small proud breath of a laugh (sfx-e4-sorinsmile)', { offset: 0, ...M }),
    fx(S.end - .2, 'sfx-e4-horsestand', 3.9, -9, 'The horses stand in their ranks, shifting on the stone (sfx-e4-horsestand)', { offset: 0, ...M }),
    fx(S.end + 2.4, 'sfx-e4-snort', 1.5, -10, 'One more horse snorts (sfx-e4-snort)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .4,
      chords: [[.3, 7.0, ['G2', 'D3', 'B3']], [S.lane - .2, 8.0, ['A2', 'E3', 'C#4']], [S.moved - .4, 6.8, ['D3', 'A3', 'F#4']], [S.end - .6, END - S.end + .5, ['G2', 'D3', 'B3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
