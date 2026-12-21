import { E, END, S } from './timeline.js';

// Clip 12's sound (the speed process, 2026-12-19): Cairnhold's bathhouse and street. The bathhouse's lapping water and the town's murmur are the beds (ambience: they do not count); the story's own sounds carry every second:
// Caspian's scooping and sloshing, the shutter's creak and a stifled giggle outside, the duke's whispered line (ep4-cairn-peek), the bucket lifted, the whoosh of the throw, the splash on his face and his squeal, the shutter's bang,
// Caspian's wry chuckle, his sandals on the street, the gate's slam. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip12/sfxTakes.mjs: an SFX prompt only); the cloth is the library's.
// Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.walk, take: 'sfx-e4-bathamb', gain: -15, lp: 8000, what: 'Water lapping in the wooden bathhouse' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.walk, to: END, take: 'sfx-e4-townday', gain: -16, lp: 8000, what: 'A small walled town on a bright day' },
    fx(.2, 'sfx-e4-bathslosh', 4.2, -7, 'Caspian scoops water over his shoulders, waist-deep in the pool (sfx-e4-bathslosh)', { offset: 0, ...M }),
    fx(4.5, 'sfx-e4-content', 2.4, -10, 'Caspian\'s long relaxed exhale in the warm water (sfx-e4-content)', { offset: .3, ...M }),
    fx(6.4, 'sfx-e4-bathslosh', 1.3, -9, 'He rubs the water over his neck, a trickle (sfx-e4-bathslosh)', { offset: 1.2, ...M }),
    fx(E.OPEN0 - .3, 'sfx-e4-creak', 2.2, -8, 'A shutter creaks open outside and someone stifles a giggle (sfx-e4-creak)', { offset: 0, ...M }),
    fx(E.WADE0 + .5, 'sfx-e4-bathslosh', 3.2, -9, 'Caspian wades through the water to the pool\'s edge (sfx-e4-bathslosh)', { offset: .5, ...M }),
    fx(E.PICK + .35, 'sfx-e4-bucketlift', 1.9, -6, 'The heavy bucket lifted off the planks, water slopping (sfx-e4-bucketlift)', { offset: 0, ...M }),
    fx(E.RELEASE - .3, 'sfx-e4-bucketwhoosh', 1.4, -4, 'The bucket whooshes through the air (sfx-e4-bucketwhoosh)', { offset: 0, ...M }),
    fx(E.HIT - .05, 'sfx-e4-bucketsplash', 1.9, -3, 'The bucket\'s water bursts over the duke\'s face (sfx-e4-bucketsplash)', { offset: 0, ...M }),
    fx(E.HIT + .25, 'sfx-e4-squeal', 1.9, -4, 'The duke squeals and splutters (sfx-e4-squeal)', { offset: 0, ...M }),
    fx(E.SHUT1 - .08, 'sfx-e4-shutterbang', 1.9, -3, 'The shutter bangs shut (sfx-e4-shutterbang)', { offset: 0, ...M }),
    fx(S.after + .1, 'sfx-e4-content', 2.4, -9, 'Caspian\'s wry chuckle and satisfied exhale (sfx-e4-content)', { offset: .35, ...M }),
    
    fx(S.walk + .1, 'sfx-e4-streetsteps', 5.1, -6, 'His sandals striding on the packed street (sfx-e4-streetsteps)', { offset: 0, ...M }),
    fx(S.gate + .1, 'sfx-e4-streetsteps', 4.0, -7, 'His sandals through the gate (sfx-e4-streetsteps)', { offset: 1.0, ...M }),
    fx(E.SLAM0 + .08, 'sfx-e4-gateslam', END - E.SLAM0 - .1, -3, 'The town gate\'s oak doors slam shut behind him (sfx-e4-gateslam)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .4,
      chords: [[.3, 8.0, ['G2', 'D3', 'B3']], [S.peek, 6.0, ['E2', 'B2', 'G3']], [S.throwS - .3, 5.0, ['A2', 'E3', 'C4']], [S.after + .6, 3.6, ['D3', 'A3', 'F#4']], [S.walk, END - S.walk - .1, ['D3', 'A3', 'F#4', 'C5']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
