import { E, END, HITS, FA_REL, S, sh } from './timeline.js';

// Clip 24's sound (the speed process, 2026-12-12): the winter wind on the wall, a creak and a breath for the sleeping sentry, the crunch of a white mass of boots in the snow once it runs, a war horn and far drums at the surge, a heavy THUD
// of the ram on the oak every 1.4 s from 19.6 (full for the first three, felt under Aaron's lines after), the fire arrows' hiss and landing, the roof's fire from the moment it catches, Aaron's bare feet on the stone, the raiders' murmur
// of laughter under the Chief's. The takes are the library's (public/cinema-broken-e2/sfx/ and the old film's), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  const out = [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -22, lp: 3000, what: 'The winter wind over the wall and the snowfield', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -27, lp: 2400, what: 'A second gust under it', meaningful: true },
    fx(0, 'sfx-summit-wind', 2.4, -14, 'A gust over the wall at dawn', { offset: 3.0 }),
    fx(.3, 'sfx-cloth-squeaks', 1.6, -16, 'A creak of leather: the sentry shifts in his cloak', { offset: 2.2 }),
    fx(2.0, 'sfx-hall-hush', 1.6, -20, 'A breath, half asleep', { offset: 4.0 }),
    fx(5.0, 'sfx-cloth-squeaks', 1.2, -22, 'He straightens', { offset: .6 }),
    fx(9.7, 'sfx-c15r4-hiss', 1.4, -24, 'A cold hiss of blown snow as he leans out', { offset: .5 }),
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: E.RUN, to: 22.5, take: 'sfx-c20-crunch', gain: -17, lp: 3600, what: 'Hundreds of boots running over the crust of the snow', meaningful: true },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 16.8, to: END, take: 'sfx-c15r10-wardrums', gain: -28, lp: 1400, what: 'Far raider drums', meaningful: true },
    fx(E.RUN + 3.2, 'sfx-c15r10-warhorn', 5.2, -22, 'A raider horn: the mass goes in', { offset: 1.2 }),
    fx(E.RUN + 4.8, 'sfx-c15r10-march1', 4.0, -22, 'The ram’s wheels and the crews’ feet', { offset: 1.5 }),
    // (B-21 follow-up: the volley on the four archers' own releases, timeline FA_REL: a bow's loose each (clip 14's take and its rate spread), the flame's hiss on each volley's first)
    ...FA_REL.flatMap((v, j) => v.map((t, i) => fx(t - .03, 'sfx-c15r3-loose', .9, -8 - (i % 3) - 2 * j, 'A raider looses a fire arrow', { rate: 1 + .06 * ((i % 3) - 1) }))),
    ...FA_REL.map((v, j) => fx(Math.min(...v) + .02, 'sfx-c15r4-hiss', 1.6, -15 - 2 * j, 'The fire arrows hiss away', { offset: j ? 1.0 : 0 })),
    // (B-28: the lens rides one fire arrow, its whistle close, the flame's hiss with it; it lands on IGNITE, the roof catching under the lens)
    fx(S.fol, 'sfx-c15-whiz', E.IGNITE - S.fol + .1, -12, 'The followed fire arrow whistles past the lens', { offset: .2 }),
    fx(S.fol + .05, 'sfx-c15r4-hiss', E.IGNITE - S.fol, -18, 'Its flame hisses in the wind', { offset: .4 }),
    fx(E.IGNITE, 'sfx-c15-arrows-land', 1.8, -11, 'The arrows land in the roof', { offset: 0 }),
    fx(E.IGNITE + .36, 'sfx-c15-arrows-land', 1.8, -15, 'The last fire arrows into the spruce', { offset: .1 }),   // (B-21 follow-up: the four land at IGNITE + .12 i, each in its roof site: the first on IGNITE, the last on this)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: E.IGNITE + .2, to: END, take: 'sfx-c15r4-fire', gain: -16, lp: 3400, what: 'The watchtower roof burning', meaningful: true },
    fx(E.AARON0 + .1, 'sfx-c20-scramble', 1.8, -17, 'Aaron’s bare feet on the cold stone', { offset: 1.2 }),
    fx(E.UNROLL, 'sfx-silk-swish', .98, -14, 'The scroll unrolls', { offset: 0 }),
    fx(E.CT - 1.2, 'sfx-c07-laugh', 3.4, -26, 'The raiders laugh below', { offset: 0 }),
    fx(E.CT + 7.0, 'sfx-c07-laugh', 3.4, -24, 'More laughter from the mass', { offset: 0 }),
    // B-33 (2026-12-15): the toss flash under "Nobody listens to your Emperor" (clip 1's scene, its own two takes, clip01/sound.js:21-22): the decree leaves his hand .3 s into the shot, the catch .62 s later
    fx(S.toss + .26, 'sfx-silk-swish', .5, -12, 'The toss flash: the sealed decree tossed back, unopened', { rate: 1.2 }),
    fx(S.toss + .88, 'sfx-ls16-catch', .5, -10, 'The toss flash: the Herald catches it in both hands'),
    fx(sh(52.5), 'sfx-c16-grunt', 3.0, -24, 'The raiders roar', { offset: 1.0 }),
  ];
  for (let t = sh(29.2), k = 0; t < END - 1.5; t += 3.9, k++) out.push(fx(t, k % 2 ? 'sfx-c15-arrows-land' : 'sfx-c15r4-hiss', 2.0, -20, 'Crossbow bolts loosed at the wall and into it', { offset: k % 2 ? .1 : .6 }));
  HITS.forEach((t, k) => {
    const big = k < 3;
    out.push(fx(t - .03, 'sfx-c15r4-thock', 1.1, big ? -1 : -6, `The ram on the north gate: THUD ${k + 1}`, { offset: .02 }));
    out.push(fx(t, 'sfx-c07-gate-bar', 1.3, big ? -9 : -15, 'The oak groans on its bar', { offset: 0 }));
  });
  out.push({ kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.0, release: 1.6, bright: .25,
    chords: [[.2, 12.0, ['D2', 'A2']], [12.3, E.HIT0 - 12.3, ['D2', 'A2', 'C3', 'F#3']], [E.HIT0 - .1, E.AR - E.HIT0, ['D2', 'A2', 'D3', 'F3']], [E.AR, 30, ['C2', 'G2', 'Eb3', 'G3']], [E.CT, END - E.CT - .1, ['D2', 'A2', 'C3', 'F#3']]] });
  return out;
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -3.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
