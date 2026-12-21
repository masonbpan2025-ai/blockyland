import { E, END, S, PH } from './timeline.js';

// Clip 33's sound (the speed process, 2026-12-17): the sealed bedchamber at night (the old man's breath, the boards, the wind round the shutter), the courtyard far off through the stone (his sons: sfx-e3-courtyard, heard only),
// the maid's whisper at the hatch (ep3-maid), the bricks of the flash (clip 32's thump), the arrow's ring on the gold (the library's tink), the rain at Galen's window in each of his three flashes, ep3-death, the buckle's
// ring on the stone (new take sfx-e3-buckle) and the courtyard fading to the wind (new take sfx-e3-windfade: ep3-death-sfx), a thin low score. New takes are public/cinema-broken-e3/sfx/ (clip33/sfxTakes.mjs: an SFX prompt
// only); the rest are the library's. Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const ARROW = S.flashA + .75;                                   // the arrival's time in the flash (canyon.js: the lens goes to the arrival 0.13 s in)
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -24, lp: 900, what: 'Night wind round the shutter and over the roof' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.fade, take: 'sfx-c20-hall', gain: -21, lp: 800, what: 'The dark bedchamber: boards and beams settling' },
    // the old man's breath, small and slow, all through the room's shots
    fx(0, 'sfx-e3-breath', S.maidA - .2, -8, 'The old man\'s laboured breath, slumped against the door', { offset: 3, ...M }),
    fx(S.maidA - .2, 'sfx-e3-breath', S.buckle - S.maidA + .2, -16, 'His breath under the maid\'s whisper', { offset: 9, ...M }),
    fx(S.buckle, 'sfx-e3-breath', S.eyes - S.buckle + .4, -11, 'His breath over the buckle; he stares at the dent', { offset: 14, ...M }),
    fx(S.eyes + .2, 'sfx-cloth-squeaks', .8, -13, 'His hand goes up over his eyes: a sleeve on a brow', { rate: .9, lp: 3500, ...M }),
    fx(S.eyes + .8, 'sfx-e3-breath', E.DEATH - S.eyes - .4, -13, 'A catch in his breath, the shaking of a held-back sob', { offset: 4, ...M }),
    // the courtyard, far off through the stone (his sons, heard only: R28)
    fx(0, 'sfx-e3-courtyard', 7.0, -11, 'Swords clashing far off in the courtyard: his sons, heard only', { lp: 2400, ...M }),
    fx(6.8, 'sfx-e3-courtyard', 7.0, -12, 'The brawl goes on behind the maid\'s whisper', { offset: 0, lp: 2300, rate: .97, ...M }),
    fx(13.6, 'sfx-e3-courtyard', 7.0, -13, 'Still the swords, over the buckle', { offset: 2.0, lp: 2300, ...M }),
    fx(20.4, 'sfx-e3-courtyard', 7.0, -14, 'And still, through the stone, under ep3-death', { offset: 0, lp: 2000, rate: .96, ...M }),
    fx(27.2, 'sfx-e3-courtyard', 5.5, -15, 'Fainter, as the line ends', { offset: 1.0, lp: 1700, ...M }),
    // the flashes: the bricks' thump, the arrow's ring, the rain at Galen's window (three times)
    fx(S.flashB - .05, 'sfx-e3-bricks', .6, -3, 'A brick set hard on the wall (the flash of the bricks)', { offset: 3.4, ...M }),
    fx(S.flashA, 'sfx-e3-hiss', .7, -10, 'The arrow\'s breath in the slow motion', { lp: 900, ...M }),
    fx(ARROW - .02, 'sfx-gold-tink', .8, -2, 'CLANG: the arrow on the gold buckle, remembered', { offset: 0, rate: .85, ...M }),
    fx(ARROW + .1, 'sfx-c15r4-thock', .5, -9, 'The arrow standing in the gold', { offset: 0, ...M }),
    ...['flashG1', 'flashG2', 'flashG3'].map((n, i) => fx(S[n] - .03, 'sfx-e3-rain', .36, -12, `Rain at Galen's window: the sickbed, a warning (${['Yorick', 'Slythe', 'Kaelen'][i]})`, { offset: 1.0 + i * 2.1, lp: 2500, ...M })),
    // the end of the line: the fist opens, the buckle rings on the stone, the courtyard fades into the wind (ep3-death-sfx)
    fx(E.LAND - .08, 'sfx-e3-buckle', 3.4, -3, 'The gold buckle rings once on the flagstone, and again as it settles (ep3-death-sfx)', { ...M }),
    fx(E.LAND + .3, 'sfx-e3-windfade', 8.2, -7, 'The courtyard\'s clamour thins and fades into total, wind-swept silence (ep3-death-sfx)', { lp: 2600, ...M }),
    fx(E.LAND + 8.3, 'sfx-c19-wind', S.end + 1.5 - (E.LAND + 8.3), -17, 'Only the wind over the roof, the last sound of the episode', { lp: 700, ...M }),
    fx(S.end + 1.4, 'sfx-c19-wind', END - S.end - 1.4, -22, 'The wind, thinning under the END card', { offset: 6, lp: 600, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: 1.0, release: 1.8, bright: .25,
      chords: [[.1, S.buckle - .2, ['D2', 'A2', 'F3']], [S.buckle, S.d1 - S.buckle, ['Bb1', 'F2', 'Db3'], ['F3', 'A3']], [S.d1, S.drop - S.d1, ['G1', 'D2', 'Bb2'], ['D3']], [S.drop, END - S.drop - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 3, story: 0, amb: -10, music: -12, master: 2.0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
