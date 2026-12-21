import { END, E, S } from './timeline.js';

const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what });
export const SOUND = [
  bed(0, S.halfTheHosts, 'sfx-summit-wind', -15, 'Wind around the summit'),
  fx(E.CATCH, 'sfx-ember-hiss', .96, -4, 'The second fire catches', { meaningful: true }),
  fx(E.THIRD_LIGHT, 'sfx-ember-hiss', .83, -7, 'The third fire catches', { rate: 1.13, meaningful: true }),
  bed(S.halfTheHosts, S.onlyFlorin, 'sfx-host-murmur', -18, 'Two hosts stand below the gate'),
  { kind: 'SFX', recipe: 'voiceCut', id: 'k-dawn-laugh', at: S.thinSmile + .20, len: 1.03, gain: -9, what: 'Aurelian laughs at the second dawn' },
  bed(S.onlyFlorin, S.emptyPlain, 'sfx-cherry-birds', -26, 'The quiet road'),
  fx(S.onlyFlorin + .11, 'sfx-procession-2', 4.73, -12, 'The pig trots toward the gate', { rate: 1.26, lp: 630 }),
  fx(S.carrot + .40, 'sfx-pig-snort', .85, -5, 'The pig follows the carrot', { meaningful: true }),
  fx(E.STOP + .08, 'sfx-pig-snort', .65, -9, 'The pig stops and grunts', { rate: 1.11 }),
  fx(E.SWING + .28, 'sfx-procession-2', 1.98, -9, 'Trotters turn back down the road', { rate: 1.35, lp: 690 }),
  bed(S.emptyPlain, END, 'sfx-summit-wind', -15, 'Wind over the empty Citadel plain'),
  { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: .62, release: .65, bright: .56,
    chords: [[.29, 4.87, ['D3', 'A3', 'F4']], [5.17, 2.61, ['Bb2', 'F3', 'D4']], [S.emptyPlain, 4.09, ['G2', 'D3', 'Bb3']],
      [S.pellWaits + .7, END - S.pellWaits - .7, ['D3', 'A3', 'F4']]] },
];
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -14, master: -1.2 }, duck: { amb: -7, music: -8 }, ceil: -1.9 };
