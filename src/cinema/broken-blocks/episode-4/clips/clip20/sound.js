import { E, END, S } from './timeline.js';

// Clip 20's sound (the speed process, 2026-12-20): Copper Keep's hall by day. The beds (the hearth far off, the wind at the window) do not count for the 3 s rule: the story's own sounds carry it: the line shifting and the plate (library cloth and helmet), the emerald put in a palm
// and the sword handed over (sfx-e4-gemhand, sfx-e4-swordhand, new), Caspian's steps along the line and to the window (sfx-e4-hallsteps), the voice ep4-hugh-jorah, the far path (sfx-e4-mountpath, new, under the cutaway), a log settling,
// the wind at the sill (sfx-e4-windsill, new, and the library's high wind), the voice ep4-ca-jorah. New takes: clip20/sfxTakes.mjs (OpenRouter, an SFX prompt only). No gap over 3 s, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-fire', gain: -22, lp: 6000, what: 'The hearth far off and the hall\u2019s hush' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.winA - .5, to: END, take: 'sfx-c19-wind', gain: -19, lp: 5000, what: 'The wind at the window, rising as he reaches the sill' },
    fx(.1, 'sfx-ls15-cloth', 1.5, -11, 'The line of companions settling, cloth and a shifted foot', { offset: .3, ...M }),
    fx(1.5, 'sfx-e4-helmet', 1.3, -12, 'Xavier\u2019s plate shifting as he stands to attention', { offset: .2, ...M }),
    fx(E.G1 + .3, 'sfx-e4-gemhand', 2.0, -7, 'The emerald pressed into Hugh\u2019s palm (sfx-e4-gemhand)', { offset: 0, ...M }),
    fx(S.hughF - .2, 'sfx-ls15-cloth', 1.4, -12, 'Caspian\u2019s robe as he turns along the line', { offset: .6, ...M }),
    fx(E.WALK1[0], 'sfx-e4-hallsteps', 1.3, -8, 'His steps to the next place (sfx-e4-hallsteps)', { offset: 1.2, ...M }),
    fx(E.G2 + .15, 'sfx-e4-swordhand', 3.0, -6, 'The sword handed over, leather creaking, metal ringing faintly (sfx-e4-swordhand)', { offset: 0, ...M }),
    fx(S.xavF + .1, 'sfx-e4-helmet', 1.3, -12, 'Xavier\u2019s plate as he draws himself up, proud', { offset: .5, ...M }),
    fx(E.WALK2[0], 'sfx-e4-hallsteps', 1.7, -8, 'Caspian\u2019s steps on to the empty place (sfx-e4-hallsteps)', { offset: 2.2, ...M }),
    fx(S.gap + .3, 'sfx-e4-logsettle', 2.4, -13, 'A log settling in the far hearth under the silence', { offset: .4, ...M }),
    fx(S.hughA + 2.0, 'sfx-ls15-cloth', 1.2, -13, 'Hugh\u2019s sleeve as he lowers his eyes', { offset: 1.0, ...M }),
    fx(S.path, 'sfx-e4-mountpath', 4.0, -9, 'The far path: two climbers on loose stones, mountain wind (sfx-e4-mountpath)', { offset: 0, ...M }),
    fx(S.hughB + 1.4, 'sfx-e4-helmet', 1.2, -13, 'Xavier\u2019s plate as he bows his head', { offset: .8, ...M }),
    fx(S.casReact + .3, 'sfx-e4-logsettle', 2.4, -13, 'A log settling as the duke holds his face still', { offset: .6, ...M }),
    fx(E.WALKW[0] + .1, 'sfx-e4-hallsteps', 4.2, -7, 'Caspian\u2019s steps across the hall to the window (sfx-e4-hallsteps)', { offset: .4, ...M }),
    fx(E.SHADE, 'sfx-ls15-cloth', 1.4, -12, 'His sleeve as the hand goes up to his brow', { offset: .5, ...M }),
    fx(S.winA - .3, 'sfx-e4-windsill', 8.0, -11, 'Soft wind through the opening and a far bird (sfx-e4-windsill)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.6, release: 2.0, bright: .28,
      chords: [[0, S.hughA, ['D3', 'A3', 'F4']], [S.hughA - .2, S.walkW - S.hughA + .4, ['Bb2', 'F3', 'D4']], [S.walkW, END - S.walkW, ['G2', 'D3', 'Bb3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
