import { E, END, S } from './timeline.js';

// Clip 2's sound (the speed process, 2026-12-09): noon on the quay (the crowd's bustle, waves on the stone, a gull's cry), the clerk's running feet, the scroll handed over, Florin's silk, the crown's whoosh and its landing
// on the palace steps (the story's SFX is the chests and the iron door: `fl-retire`), the porters' boots, each chest set down on stone, the iron door slamming; the two lines; a thin score. The takes are episode 1's
// library (public/cinema-broken-e2/sfx/), none newly recorded. The cut from clip 1 is made on a sound: clip 1's last stamp thump and the hall's tail end on 0, the harbour's bustle and a gull open here at 0.
// Never more than 3 s without a meaningful sound, and no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-harbour', gain: -22, lp: 2500, what: 'Waves washing against the stone quay' },
    fx(0, 'sfx-avenue-bustle', 3.4, -12, 'The harbour at noon: porters and traders shouting', { offset: 1.2, ...M }),
    fx(.08, 'sfx-hawk-3', 1.6, -14, 'A gull over the quay', M),
    fx(0, 'sfx-c15r3-feet', 3.4, -7, 'The clerk sprinting down the pier and along the quay', { lp: 3000, ...M }),
    fx(E.GIVE + .3, 'sfx-c20-parchment', 1.4, -9, 'The levy scroll handed over', M),
    fx(S.read + .6, 'sfx-silk-rustle', 1.6, -9, 'Florin\'s silk as he unrolls and reads', M),
    // the flashes (B-28, 2026-12-14): the beacon's fire roaring at midnight; the pig's snort and trotters on the paving
    fx(S.beacon - .05, 'sfx-c16-brazier', .7, -9, 'The beacon fire roars up', M),
    fx(S.pig - .03, 'sfx-c12-snort', .55, -11, 'The pig snorts under him', { rate: 1.45, ...M }),
    fx(S.pig, 'sfx-c20-hooves', .62, -15, 'Its trotters on the paving', { rate: 1.5, ...M }),
    fx(S.read + 1.5, 'sfx-hawk-3', 1.2, -16, 'A gull', { offset: 2.0, ...M }),
    fx(E.TURN, 'sfx-silk-swish', 1.0, -8, 'The silk gown swishes as he turns toward the city', M),
    fx(E.TOSS + .45, 'sfx-c15r4-bash', .7, -9, 'The crown whooshes away', { rate: 1.15, ...M }),
    fx(E.LAND, 'sfx-c18-crown', 2.4, -4, 'The crown lands on the palace steps and rings', M),
    fx(S.steps + .1, 'sfx-court-murmur', 2.0, -20, 'A few courtiers\' murmur on the terrace', { offset: 4, ...M }),
    fx(S.porters + .1, 'sfx-c15r4-feet', 3.2, -8, 'The porters\' boots in file along the quay', { offset: .4, rate: .9, ...M }),
    fx(S.porters + 1.5, 'sfx-avenue-bustle', 1.8, -18, 'The harbour behind them', { offset: 5, ...M }),
    ...E.DOWN.map((t, i) => fx(t, i ? 'sfx-chest-drop' : 'sfx-c17-chest', i ? .9 : 1.6, i ? -4 : -3, `A heavy emerald chest set down on stone (${i + 1})`, M)),
    fx(E.SLAM + .02, 'sfx-c07-gate-bar', 1.3, -2, 'The iron door slams', { rate: .9, ...M }),
    fx(E.SLAM + .02, 'sfx-c07-hinge', .8, -14, 'Its hinge', { rate: .8, ...M }),
    fx(E.SLAM + .7, 'sfx-harbour', END - (E.SLAM + .7) - .05, -14, 'The harbour goes on outside', { offset: 3, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -15, attack: .8, release: 1.4, bright: .5,
      chords: [[.1, 10.8, ['G2', 'D3', 'B3']], [S.read, 10.0, ['E2', 'B2', 'G3']], [S.toss, 9.0, ['C2', 'G2', 'E3'], ['G3', 'B3']], [S.gate, END - S.gate - .1, ['G2', 'D3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
