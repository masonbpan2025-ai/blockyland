import { E, END, S } from './timeline.js';

// Clip 34's sound (the speed process, 2026-12-20): Earthmound's palace court on the golden afternoon, the plaza's hush as the bed (sfx-e4-plazahush: it does not count).
// Story sounds: the imperial trumpets as the leader rises and raises the bow (sfx-e22-trumpets), the thunder of swords on boards rolling round the plaza (sfx-e4-swordsboards, new), the realms' cheer (ep4-hail), Hugh's steps to the drum
// (sfx-e4-hallsteps), the great drum's one stroke an oath (sfx-e4-drumstroke, new: its attack is its first frame, laid on the frame the mallet lands), the lords' cloth as they bow, the swords drawn and lifted (sfx-e4-swordsup, new), the trumpets at the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-plazahush', gain: -16, lp: 8000, what: 'Earthmound\u2019s plaza: banners, leather, ranks standing (sfx-e4-plazahush)' },
    fx(0, 'sfx-e22-trumpets', 6.2, -8, 'Imperial trumpets as the leader rises and raises the red bow (sfx-e22-trumpets)', { offset: .2 }),
    fx(E.KNEEL0 - .1, 'sfx-ls15-cloth', 1.8, -9, 'His robe as he rises from the knee (sfx-ls15-cloth)', { offset: .2 }),
    fx(E.TURNED - .3, 'sfx-e4-helmet', 1.6, -12, 'Armour and cloth as he turns to the host (sfx-e4-helmet)', { offset: 1.2 }),
    fx(E.BEAT0 - .15, 'sfx-e4-swordsboards', 8.0, -6, 'Xavier beats his sword on his board; the thunder of swords on boards rolls round the plaza (sfx-e4-swordsboards)', { offset: 0 }),
    fx(E.BEAT0 + 7.85, 'sfx-e4-swordsboards', 4.9, -6, 'The thunder rolls on, ebbing as the drum is brought up (sfx-e4-swordsboards)', { offset: 1.5 }),
    fx(E.HAIL - .05, 'sfx-ls15-cloth', 1.2, -14, 'The host draws breath (sfx-ls15-cloth)', { offset: 1.0 }),
    fx(S.hugh + .1, 'sfx-e4-hallsteps', 2.4, -9, 'Hugh\u2019s steps across the plaza to the great drum (sfx-e4-hallsteps)', { offset: 1.5 }),
    ...E.STROKES.map((t, i) => fx(t - .02, 'sfx-e4-drumstroke', i < 4 ? 2.5 : 3.0, i === 0 ? -3 : -3.5, `The great drum, stroke ${i + 1} of five: one for each oath (sfx-e4-drumstroke)`, { offset: 0 })),
    fx(E.STROKES[0] + .1, 'sfx-ls15-cloth', 2.2, -10, 'The lords\u2019 heads bow, hands together, cloth (sfx-ls15-cloth)', { offset: .4 }),
    fx(E.STROKES[1] + .4, 'sfx-e4-helmet', 1.8, -12, 'A buckle, a scabbard in the line (sfx-e4-helmet)', { offset: 1.0 }),
    fx(E.STROKES[3] + .3, 'sfx-ls15-cloth', 1.8, -11, 'Cloth stirring as the lords hold (sfx-ls15-cloth)', { offset: 1.0 }),
    fx(E.STROKES[4] + .05, 'sfx-e4-swordsup', 3.0, -5, 'At the last stroke the lords draw and lift their swords to the sky (sfx-e4-swordsup)', { offset: 0 }),
    fx(S.end - .8, 'sfx-e22-trumpets', 8.0, -8, 'The trumpets over the raised swords, held (sfx-e22-trumpets)', { offset: .2 }),
    fx(S.end + 1.4, 'sfx-e4-fanfare', 5.0, -8, 'The fanfare answers the raised swords, held to the end (sfx-e4-fanfare)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.8, release: 2.2, bright: .4,
      chords: [[0, S.hugh, ['D2', 'A2', 'F#3']], [S.hugh - .2, S.up - S.hugh + .2, ['G2', 'D3', 'G3']], [S.up - .2, END - S.up + .2, ['D2', 'A2', 'D3', 'F#3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
