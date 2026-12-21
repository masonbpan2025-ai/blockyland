import { DRUMS, E, END, S } from './timeline.js';

// Clip 26's sound (the speed process, 2026-12-20): the road outside Cairnhold at midday. The bed is the wind over the plain (ambience: it does not count); the story's own sounds carry every second: Chu's war drums (the drumming kit's
// own strikes, each drum at its drummer's strikes: a march at 90 behind the first shots, far off under the speeches, the beat doubled on the last cut), the host marching up the road; Tusker's axe hefted and nearly dropped; Caspian's
// sleeve at the point; the three lines; Tusker grumbling as he marches; Jin's column in step; the horse that snorts under Zoltan; Chu's soldiers running at the double. New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav
// (clip26/sfxTakes.mjs: an SFX prompt only); the rest are the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
const part = (a, b) => DRUMS.map(d => ({ ...d, strikes: d.strikes.filter(s => s.t >= a && s.t < b) }));
const drumCue = (a, b, gain, what) => ({ kind: 'SFX', recipe: 'drumCorps', drums: part(a, b), gain, until: Math.min(b, END - .05), what, meaningful: true });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -19, lp: 8000, what: 'Wind over an open plain (sfx-c19-wind)' },
    // Chu's drums: close in the first three shots, far under the speeches, behind Jin's column, then doubled
    drumCue(0, S.what1, -2, 'Chu\u2019s war drums, a march at 90 (ep4-chu-drums: DRUM S5)'),
    drumCue(S.what1, S.march, -13, 'Chu\u2019s drums beating on, far off up the road, under the speeches'),
    drumCue(S.march, S.double, -10, 'Chu\u2019s drums behind Jin\u2019s column, coming on'),
    drumCue(S.double, END, 0, 'The beat doubled: Chu\u2019s drums at 180 as the host runs (DRUM S7-S8)'),
    fx(0, 'sfx-e4-armystamp', 3.4, -8, 'Chu\u2019s host marching up the road behind its drums: boots, mail (sfx-e4-armystamp)', { offset: 0 }),
    fx(E.HEFT - .1, 'sfx-e4-axeheft', 2.0, -4, 'Tusker-Khan hefts his golden axe: leather and plate creak, the haft scrapes (sfx-e4-axeheft)', { offset: 0 }),
    fx(S.point + .05, 'sfx-e4-qinhost', 2.4, -14, 'Jin\u2019s vanguard waiting, its leather and iron (bed)', { offset: .5 }),
    fx(E.POINT - .1, 'sfx-e4-swish', 1.0, -7, 'Caspian\u2019s sleeve as his arm goes out behind him (sfx-e4-swish)', { offset: 0 }),
    fx(E.WHAT - .25, 'sfx-e4-axeslip', 2.4, -5, 'Tusker\u2019s axe slips in his fist and is caught (sfx-e4-axeslip)', { offset: 0 }),
    fx(S.what2 + .4, 'sfx-e4-snort', 1.6, -10, 'Tusker snorts, outraged (sfx-e4-snort)', { offset: 0 }),
    fx(S.ret2 + .2, 'sfx-e4-horsestand', 3.0, -13, 'Jin\u2019s horses stamping behind them (sfx-e4-horsestand)', { offset: 0 }),
    fx(S.ret3 + .4, 'sfx-e4-tugrumble', 3.6, -9, 'Tusker grumbles under his breath as he listens (sfx-e4-tugrumble)', { offset: 0 }),
    fx(S.ret4 + 3.9, 'sfx-e4-armystamp', 2.0, -6, 'The vanguard shifts and turns on the order (sfx-e4-armystamp)', { offset: 1.5 }),
    // the march back
    fx(S.march - .05, 'sfx-c15r10-march1', 6.9, -4, 'Jin\u2019s column marching back in step, boots and mail (sfx-c15r10-march1)', { offset: .5 }),
    fx(S.march + .6, 'sfx-e4-tugrumble', 4.0, -7, 'Tusker grumbling beside them as he walks (sfx-e4-tugrumble)', { offset: 0 }),
    // Zoltan
    fx(S.laugh1 - .05, 'sfx-e4-snort', 1.4, -9, 'Zoltan\u2019s horse snorts under his laughing (sfx-e4-snort)', { offset: .3 }),
    fx(S.laugh2 - .05, 'sfx-e4-armyroll', 3.0, -9, 'Chu\u2019s host marching past behind him (sfx-e4-armyroll)', { offset: 0 }),
    fx(S.laugh2 + 2.8, 'sfx-e4-qinhost', 2.0, -11, 'The host\u2019s mail and boots as the column goes by (sfx-e4-qinhost)', { offset: 2.0 }),
    // the double
    fx(S.double - .02, 'sfx-e4-churun', 5.2, -3, 'Chu\u2019s soldiers running at the double behind the drums, boots and mail (sfx-e4-churun)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.0, release: 1.6, bright: .45,
      chords: [[.1, 8.8, ['D2', 'A2', 'F3']], [S.ret1 - .2, 11.0, ['G2', 'D3', 'Bb3']], [S.ret4 - .2, 4.9, ['E2', 'B2', 'G3']], [S.march - .1, 6.0, ['A2', 'E3', 'C#4']], [S.laugh1 - .1, 9.9, ['D2', 'A2', 'Bb2']], [S.double - .1, END - S.double + .1, ['F2', 'C3', 'Ab3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
