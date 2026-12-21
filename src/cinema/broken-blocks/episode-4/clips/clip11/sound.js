import { E, END, S } from './timeline.js';

// Clip 11's sound (the speed process, 2026-12-19): a dirt road in the middle of nowhere on a bright morning. The birds are the bed (clip 10's sfx-e4-qibirds: ambience, it does not count); the story's own sounds carry every second: the groan and smack of
// the lips as he wakes (sfx-e4-groan), the horses cropping grass (sfx-e4-graze), the hay under him as he rises and lurches along it (sfx-e4-hayrustle), his furious line (ep4-wake, the voice), his sleeve and the sword taken up (the library's cloth and
// grip), the hay and the boots as he drops off the heap and runs (sfx-e4-hayrustle), the swish of the blade at the cut (sfx-e4-swish), the horse's snort as Hugh ducks behind it (the library's sfx-e4-snort), Hugh's dry line (ep4-wake2) and the
// grazing again under the last shot. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip11/sfxTakes.mjs: an SFX prompt only). Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound({ cut = 14.5 } = {}) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-qibirds', gain: -17, lp: 9000, what: 'Songbirds far off over open country, a light breeze in the grass' },
    fx(E.GROAN, 'sfx-e4-groan', 3.0, -6, 'He wakes badly: a long low groan, a dry smack of the lips, a cough, the hay crackling as he shifts (sfx-e4-groan)', { offset: 0, ...M }),
    fx(3.15, 'sfx-e4-graze', 3.0, -9, 'The horses cropping grass beside the heap, a hoof shifting (sfx-e4-graze)', { offset: .4, ...M }),
    fx(S.rise - .05, 'sfx-e4-hayrustle', 3.0, -7, 'He is up and lurching along the hay: straw crunching under his boots (sfx-e4-hayrustle)', { offset: 0, ...M }),
    fx(8.2, 'sfx-ls15-cloth', 1.4, -11, 'His sleeve and cloak as he sways, furious', { offset: .5, ...M }),
    fx(E.PICK + .2, 'sfx-ls15-cloth', 1.3, -9, 'His sleeve as he stoops for the sword', { offset: .3, ...M }),
    fx(E.PICK + .75, 'sfx-ls13-grip', 1.4, -8, 'The hand closes on the sword\'s grip and lifts it', { offset: 0, ...M }),
    fx(E.RUN0 + .25, 'sfx-e4-hayrustle', 2.6, -7, 'He leaps off the heap and runs: straw and boots on the dirt (sfx-e4-hayrustle)', { offset: .35, ...M }),
    fx(cut - .22, 'sfx-e4-swish', 1.74, -4, 'The sword\'s swish through the air at Hugh\'s head (sfx-e4-swish)', { offset: 0, ...M }),
    fx(E.SNORT, 'sfx-e4-snort', 2.0, -6, 'The horse snorts, startled, as Hugh ducks in behind it', { offset: 0, ...M }),
    fx(S.peek + .05, 'sfx-e4-graze', 3.0, -12, 'The horse settles and crops grass again, Hugh peeking out behind it', { offset: 1.0, ...M }),
    fx(S.end + .1, 'sfx-e4-graze', END - S.end - .1, -9, 'The horses crop grass; the road is quiet again (sfx-e4-graze)', { offset: 0, ...M }),
    fx(S.end + .6, 'sfx-e4-breath', 1.6, -8, 'Caspian lets out a long breath, sword low: it is not over', { offset: 0, ...M }),
    fx(S.end + 2.3, 'sfx-e4-snort', 1.4, -9, 'The horse blows once and goes on grazing', { offset: .2, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: .9, release: 1.4, bright: .3,
      chords: [[.3, 3.9, ['F2', 'C3', 'A3']], [S.rise, 6.6, ['D2', 'A2', 'F3']], [S.snatch, 4.0, ['G1', 'D2', 'Bb2', 'F3']], [S.peek, 8.0, ['C2', 'G2', 'E3']], [S.end - .2, END - S.end + .1, ['F2', 'C3', 'A3', 'C4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
