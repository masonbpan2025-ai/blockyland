import { E, END, S } from './timeline.js';

// Clip 10's sound (the speed process, 2026-12-19): Qi's walled rose garden at golden hour. The birds are the bed (ambience: they do not count); the story's own sounds carry every second: Caspian's content sigh and chuckle, her soft laugh,
// Hugh's dry hum under the arch, her silk as she reaches for the jug, the pour (sfx-e4-pour), the clay cup lifted and handed over, his deep drink (sfx-e4-gulp), the sleeve across his mouth, the cup set down on the wood and his drowsy sigh
// (sfx-e4-cupdown), her line (ep4-jess, the voice), and a last slow contented breath as he goes heavy. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip10/sfxTakes.mjs: an SFX prompt only); the cloth is the library's.
// Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-qibirds', gain: -15, lp: 9000, what: 'Songbirds in the walled rose garden at golden hour' },
    fx(.3, 'sfx-e4-content', 3.0, -7, 'Caspian lets out a long contented sigh and a low easy chuckle at the table (sfx-e4-content)', { offset: 0, ...M }),
    fx(3.1, 'sfx-e4-jesslaugh', 2.4, -8, 'Jessamine\'s soft, amused laugh beside him (sfx-e4-jesslaugh)', { offset: 0, ...M }),
    fx(S.arch + .2, 'sfx-e4-hughhm', 2.0, -7, 'Hugh\'s dry, knowing hum under the arch (sfx-e4-hughhm)', { offset: 0, ...M }),
    fx(S.pour + .1, 'sfx-ls15-cloth', 1.3, -9, 'Her silk as she reaches across for the jug', { offset: .3, ...M }),
    fx(E.POUR + .15, 'sfx-e4-pour', 3.0, -5, 'Wine poured from the clay jug into the clay cup, the jug set down (sfx-e4-pour)', { offset: 0, ...M }),
    fx(11.95, 'sfx-e4-claycup', 1.48, -6, 'The clay cup lifted and handed across, a soft clink and slosh (sfx-e4-claycup)', { offset: 0, ...M }),
    fx(E.DRINK + .6, 'sfx-e4-gulp', 2.8, -5, 'Caspian drinks deep: slow swallows and a satisfied "ahh" (sfx-e4-gulp)', { offset: 0, ...M }),
    fx(15.4, 'sfx-ls15-cloth', 1.0, -8, 'His sleeve across his mouth', { offset: .4, ...M }),
    fx(E.CUPDOWN - .05, 'sfx-e4-cupdown', 4.2, -5, 'The cup set down on the wood with a soft knock, then his slow drowsy sigh (sfx-e4-cupdown)', { offset: 0, ...M }),
    fx(20.4, 'sfx-e4-content', 2.4, -11, 'A last slow contented breath as he goes heavy-eyed (sfx-e4-content)', { offset: .15, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: 1.0, release: 1.6, bright: .35,
      chords: [[.3, 5.6, ['D3', 'A3', 'F#4']], [S.arch + .2, 4.4, ['G2', 'D3', 'B3']], [S.pour, 5.2, ['A2', 'E3', 'C#4']], [S.drink - .4, 5.0, ['D3', 'A3', 'F#4']], [S.end - .6, END - S.end + .5, ['Bb2', 'F3', 'D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
