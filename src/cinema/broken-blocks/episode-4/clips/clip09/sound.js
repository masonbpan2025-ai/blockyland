import { E, END, S } from './timeline.js';

// Clip 9's sound (the speed process, 2026-12-19): Five-Deer's night in the rain. The game's rain (sfx-e3-rain) and the small fire's crackle (sfx-e4-fire) are the bed (ambience: they do not count); the story's own sounds carry every second: under the
// flash the squelch of the block in the bowl (clip 1's sfx-e4-squelch), a tethered horse blowing in the dark (sfx-e4-horsenight), the cloth as Jorah shifts and takes up the bread, his quiet line (ep4-jorah, the voice), Caspian's sleeve as he reaches,
// the crust, the chewing and the swallow (sfx-e4-bite), Jorah's stomach (sfx-e4-growl: the small joke, quiet so the moment stays tender), a log settling in the fire, and Caspian's slow grateful breath (sfx-e4-thanks). New takes are
// public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip09/sfxTakes.mjs: an SFX prompt only); the rest are the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-rain', gain: -14, lp: 7000, what: 'The game\'s rain on leaves and grass, all clip' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.camp, to: END, take: 'sfx-e4-fire', gain: -17, lp: 6000, what: 'The small campfire\'s steady crackle in the rain' },
    fx(.2, 'sfx-e4-squelch', 1.8, -3, 'Under the flash: the heavy wet SQUELCH of the dirt block in the bowl (clip 1\'s sfx-e4-squelch)', { offset: 0, ...M }),
    fx(E.SNORT, 'sfx-e4-horsenight', 3.0, -8, 'A tethered horse blows softly in the dark, a hoof shifts on the wet ground, a bridle jingles (sfx-e4-horsenight)', { offset: 0, ...M }),
    fx(S.two - .05, 'sfx-ls15-cloth', 1.4, -10, 'Jorah\'s cloak shifting as he reaches to the bread by his knee', { offset: .3, ...M }),
    fx(E.PICK + .55, 'sfx-ls15-cloth', 1.2, -12, 'The bread taken up in his hand, a small rustle', { offset: .9, ...M }),
    fx(10.0, 'sfx-ls15-cloth', 1.2, -11, 'Caspian\'s sleeve as he reaches for the bread', { offset: .6, ...M }),
    fx(E.GRAB + .3, 'sfx-e4-bite', 4.0, -4, 'The crust crunches; he chews slowly and swallows (sfx-e4-bite)', { offset: 0, ...M }),
    fx(E.GROWL - .15, 'sfx-e4-growl', 2.0, -9, 'Jorah\'s empty stomach growls, small and a little comic (sfx-e4-growl)', { offset: 0, ...M }),
    fx(S.jorahEnd + 2.9, 'sfx-e4-logsettle', 3.0, -9, 'A log settles in the fire as Jorah looks at it, smiling', { offset: 0, ...M }),
    fx(E.SIGH - .3, 'sfx-e4-thanks', END - (E.SIGH - .3), -6, 'Caspian lets out one slow shaky breath of gratitude, a soft swallow (sfx-e4-thanks)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .9, release: 1.4, bright: .25,
      chords: [[S.camp, 4.4, ['D2', 'A2', 'F3']], [S.two, 5.2, ['Bb1', 'F2', 'D3']], [S.eat - .6, 6.0, ['G1', 'D2', 'Bb2']], [S.jorahEnd, END - S.jorahEnd - .1, ['A1', 'E2', 'C3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
