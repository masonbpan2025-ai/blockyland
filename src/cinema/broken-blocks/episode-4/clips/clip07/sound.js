import { E, END, S } from './timeline.js';

// Clip 7's sound (the speed process, 2026-12-19): the old duke's chamber at night. The brazier's steady crackle is the bed (ambience: it does not count); the story's own sounds carry every second: Livia's gown at the dark door and her slippered
// steps across the stone to his side (sfx-e4-slippers), the silk as she leans, a log settling in the brazier (shown in the wide), her whisper (ep4-livia, the voice) with, under "friends in every realm", the companions' low laughter in the garden
// (sfx-e4-laugh), then after the line the cloth as she eases back and the old duke's slow exhale ending in a grunt (sfx-e4-exhale). New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip07/sfxTakes.mjs: an SFX prompt only); the cloth
// and the wind are the library's. Never more than 3 s without a meaningful sound (the marks are story sounds only), no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.garden, take: 'sfx-e4-fire', gain: -16, lp: 7000, what: 'The brazier\'s steady crackle in the chamber' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.garden, to: S.livia, take: 'sfx-c19-wind', gain: -22, lp: 5000, what: 'A faint night wind over the garden' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.livia, to: END, take: 'sfx-e4-fire', gain: -16, lp: 7000, what: 'The brazier\'s steady crackle in the chamber' },
    fx(.0, 'sfx-ls15-cloth', 1.3, -9, 'Her silk gown stirring at the dark door', { offset: .4, ...M }),
    fx(1.4, 'sfx-e4-slippers', 4.0, -6, 'Her slippered steps across the stone to his side: four soft steps, the swish of heavy silk, a halt (sfx-e4-slippers)', { offset: 0, ...M }),
    fx(E.LEAN0, 'sfx-ls15-cloth', 1.4, -8, 'The silk as she leans close to his ear', { offset: .3, ...M }),
    fx(E.LOG, 'sfx-e4-logsettle', 3.0, -5, 'A log settles in the brazier with a soft crunch and a spray of sparks (sfx-e4-logsettle)', { offset: 0, ...M }),
    fx(E.LAUGH, 'sfx-e4-laugh', S.livia - E.LAUGH + .3, -9, 'The four friends\' low laughter in the night garden, under "friends in every realm" (sfx-e4-laugh)', { offset: .2, ...M }),
    fx(S.livia + 1.2, 'sfx-ls15-cloth', 1.2, -13, 'Her silk shifting as she holds the lean', { offset: 1.2, ...M }),
    fx(E.LINE_END + .55, 'sfx-ls15-cloth', 1.4, -9, 'The silk as she eases back from his ear', { offset: .3, ...M }),
    fx(E.EXHALE, 'sfx-e4-exhale', END - E.EXHALE, -3, 'The old duke\'s slow exhale through his nose, ending in a deep displeased grunt (sfx-e4-exhale)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .9, release: 1.4, bright: .3,
      chords: [[.4, 4.0, ['D2', 'A2', 'F3']], [S.room + 1.0, 4.2, ['Bb1', 'F2', 'D3']], [E.LINE, 5.2, ['G1', 'D2', 'Bb2']], [S.livia, 3.6, ['A1', 'E2', 'C3']], [S.face, END - S.face - .1, ['D2', 'A2', 'F3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
