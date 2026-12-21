import { E, END, S } from './timeline.js';

// Clip 15's sound (III.3 The Rush, part 1; the full order, round 03, 2026-12-19): the din of the hosts, Chu's war-drums (clip15's own take, with a prompt, looped) under it, the men leaping the bank, the charge,
// the hoglins, Tusker's landing and the rein caught, the beast over the lens, the dragon's wings and its roar. The voice is Tusker's ep3-tusker (voices.js), 6.1-15.8 s; the story takes under it are held down
// so that his words stay clear. New takes sfx-e3r-* (clip15/sfxTakes.mjs: a prompt each, nothing else sent); a take is used only where its prompt fits. Never more than 3 s without a meaningful sound
// (the ambience is not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - Math.max(0, at) - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: Math.max(0, at), take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-din', gain: -17, lp: 5200, what: 'The far din of the hosts on the meadow, horns and drums, wind' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-wardrums', gain: -15, lp: 6000, what: 'Chu\'s war-drums beat on behind the levee, steady (looped)' },
    fx(S.crest - .1, 'sfx-e3r-leap', 3.0, -5, 'Chu\'s men leap down the bank one after another and run on', { offset: 0 }),
    fx(S.surge - .15, 'sfx-e3r-charge', 6.0, -7, 'The charge: boots, shields, a ragged roar from the vanguard', { offset: 0 }),
    fx(S.chuRun + 2.6, 'sfx-e3r-charge', 4.6, -9, 'The coalition goes with them: both hosts at the run', { offset: 1.2 }),
    fx(S.stream - .3, 'sfx-e3r-hoglin', 4.0, -9, 'The hoglins run with Qi\'s foot, Tusker on the great one, laughing', { offset: 0 }),
    fx(E.OFF + .5, 'sfx-e3r-land', 2.0, -4, 'Tusker lands off the running hoglin and breaks into a run', { offset: 0 }),
    fx(E.CATCH - .05, 'sfx-e3r-catch', 1.5, -5, 'The rein is caught with a slap in George\'s hand, his horse beside', { offset: 0 }),
    fx(S.tuskOff + 1.0, 'sfx-e3r-hoglin', 3.6, -10, 'Jin\'s hoglins and piglins run on behind Tusker', { offset: 1.0 }),
    fx(S.tuskRun + 1.8, 'sfx-e3r-charge', 4.0, -11, 'The host runs on behind him', { offset: 1.5 }),
    fx(S.chuDragon - .1, 'sfx-e3r-charge', 3.6, -8, 'Chu\'s front rank at the run, the dragon behind it', { offset: 2.0 }),
    fx(S.hoglinOver - .2, 'sfx-e3r-hoglin', 3.0, -7, 'Jin\'s hoglins among the piglins', { offset: .6 }),
    fx(S.hoglinOver + 1.55, 'sfx-e3r-over', 2.0, -3, 'A hoglin runs over the lens', { offset: 0 }),
    fx(S.chuLift + .05, 'sfx-e3r-wing', 3.2, -5, 'The dragon takes wing beside Vira', { offset: 0 }),
    fx(E.ROAR, 'sfx-e3m-dragonroar', 2.5, -4, 'THE DRAGON ROARS as it lifts', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: 1.2, release: 1.2, bright: .32,
      chords: [[.1, S.stream - .2, ['C2', 'G2', 'Eb3']], [S.stream, S.chuDragon - S.stream - .1, ['C2', 'G2', 'C3', 'Eb3']], [S.chuDragon, S.chuLift - S.chuDragon - .1, ['Bb1', 'F2', 'Db3', 'F3']], [S.chuLift, END - S.chuLift - .1, ['C2', 'G2', 'Eb3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
