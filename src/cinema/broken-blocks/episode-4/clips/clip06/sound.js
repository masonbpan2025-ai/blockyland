import { DRUMS, E, END, FPS, S, TM } from './timeline.js';

// Clip 6's sound (the full order, 2026-12-19): Chu's war drums beating on from clip 5 on the far bank (each drum's own strikes, in the scene's time: in the
// slow motion they drop out and the slowed flight is heard instead; after the hit-stop they run on, the scene a fixed lag behind the film), the rout running
// past the knoll and its cries, the book flipped open, the bow drawn and loosed, the arrow's slowed hiss over the river, the THWACK in Sorin's thigh on the
// hit frame (its own onset on it), Milo's horses at the gallop and the sliding stop, the mount, the gallop away, an arrow hissing over Sorin into the turf,
// a wet page turned, Zoltan's horse. New takes (clip06/sfxTakes.mjs, a prompt only, every one a new id): sfx-e6-bow, -thwack, -skid, -gallop, -whiz; each
// blow placed by its loudest moment or onset (clip06/onsets.mjs) on its frame. Never more than 3 s without a meaningful sound (the drums all clip).
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const F = 1 / FPS, S_HIT = TM.release + TM.flight, LAG = TM.hit + 3 * F - S_HIT;   // (the kit's hit-stop is 3 frames; after it the scene is LAG behind the film)
const ON = { bow: 1.5, thwack: .38, whiz: .62, skid: .2 };                        // (onsets.mjs: the twang, the THWACK's onset, the whiz's peak, the slide's start)
/** A drum strike's film time: the scene's own before the cut into the slow motion, none in it, the scene's plus the lag after the hit-stop. */
const filmOf = sc => (sc < TM.cut ? sc : sc >= S_HIT + .05 ? sc + LAG : null);
const drumsIn = (from, to) => DRUMS.map(d => ({ ...d, strikes: d.strikes.map(s => ({ ...s, t: filmOf(s.t) })).filter(s => s.t !== null && s.t >= Math.max(from, .012) && s.t < to) }));
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-river-bank', gain: -19, lp: 7000, what: 'The Redwater, all clip' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.read, to: END, take: 'sfx-c19-wind', gain: -18, lp: 6000, what: 'The wind over the knoll and the flat' },
    { kind: 'SFX', recipe: 'drumCorps', drums: drumsIn(0, TM.cut), gain: -9, until: TM.cut - .02, what: 'Chu\'s drums beating on from the far bank (clip 5\'s strikes run on)', ...M },
    { kind: 'SFX', recipe: 'drumCorps', drums: drumsIn(S.hit2, S.brow), gain: -11, until: S.brow - .02, what: 'The drums behind the hit and the flight', ...M },
    { kind: 'SFX', recipe: 'drumCorps', drums: drumsIn(S.brow, END), gain: -6, until: END - .05, what: 'The drums close by Zoltan on the far bank', ...M },
    // the read: the rout running past, the book
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: TM.cut - .05, take: 'sfx-e5-rout', gain: -13, what: 'The rout running past the knoll (clip 5\'s bed runs on, looped)', ...M },
    fx(.35, 'sfx-e5-cry2', 1.5, -9, 'A runner gasping past below the knoll', { offset: .2, ...M }),
    fx(2.7, 'sfx-e5-cry3', 1.2, -10, 'Another\'s yell, further off', { offset: .3, ...M }),
    fx(E.OPENED - .15, 'sfx-e4-bookflip', .7, -6, 'The book flipped open on his palm', { offset: 0, ...M }),
    // the shot
    fx(TM.release - ON.bow, 'sfx-e6-bow', 2.0, -3, 'The Chu archer draws: the bow creaks, the twang on the release', { offset: 0, ...M }),
    fx(TM.cut + .05, 'sfx-e4-hiss', S.hit2 - TM.cut - .1, -8, 'The arrow\'s hiss over the river, slowed with the picture', { offset: 0, rate: .3, lp: 2400, ...M }),
    fx(TM.cut, 'sfx-e5-rout', S.hit2 - TM.cut - .05, -24, 'The battle far off, slowed and dull', { offset: 1, rate: .5, lp: 900 }),
    fx(E.HIT - ON.thwack, 'sfx-e6-thwack', 1.0, 0, 'THWACK: the arrow into his thigh, on the hit frame', { offset: 0, ...M }),
    // Milo and the horses
    fx(S.milo + .1, 'sfx-e6-gallop', E.SKID - S.milo - .1, -5, 'Two horses galloping up the knoll\'s far side', { offset: 1.5, ...M }),
    fx(E.SKID - ON.skid, 'sfx-e6-skid', 2.8, -3, 'The sliding stop: hooves tearing the turf, a snort, the harness', { offset: 0, ...M }),
    fx(E.ON - .1, 'sfx-e4-mount', 1.6, -6, 'Sorin climbing up by the stirrup, leather creaking', { offset: 0, ...M }),
    fx(E.SEAT - .05, 'sfx-e3d-saddle', 1.0, -8, 'Down in the saddle', { offset: 0, ...M }),
    fx(E.GO - .1, 'sfx-e6-gallop', S.away - E.GO + .1, -4, 'The two horses breaking into the gallop away', { offset: 0, ...M }),
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.away, to: S.brow, take: 'sfx-ls13-gallop', gain: -6, what: 'The gallop, all the flight', ...M },
    fx(E.PASS - ON.whiz, 'sfx-e6-whiz', 1.4, -1, 'An arrow hissing over Sorin\'s back and THUNK into the turf', { offset: 0, ...M }),
    fx(E.FLIP - .1, 'sfx-e4-bookflip', .6, -7, 'A wet page turned at the gallop', { offset: .1, ...M }),
    fx(S.brow + .25, 'sfx-c12-snort', 1.0, -10, 'Zoltan\'s black horse snorts', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .9, release: 1.2, bright: .2,
      chords: [[.2, TM.cut - .4, ['D2', 'A2', 'F3']], [TM.cut, S.hit2 - TM.cut, ['C#2', 'G#2', 'E3']], [S.milo, S.brow - S.milo - .2, ['A1', 'E2', 'C#3']], [S.brow, END - S.brow - .3, ['G1', 'D2', 'Bb2']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
