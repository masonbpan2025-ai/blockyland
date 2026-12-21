import { END, S } from './timeline.js';

// Clip 17's sound (III.4, the full order, 2026-12-19; round 03, the lead's fix round): the far din of the battle under the ridge; the cloth torn off the great drum; before each of the great drum's
// three strokes the mallet's swish and Galen's grunt (the test's, drummingFilm.js:148), the stroke; the corps' answer, a take on every stroke the drummers' arms are keyed by (T.booms, T.strikes,
// the corps' four drums one take where they strike together); the host's swords, carried on into `host`; Galen's ep3-signal; the bows drawn and loosed in `archers`, the second volley in `dragonHit`;
// the arrows in the dragon's hide; its fall (the swoop's wind and the boards from the cut to `dragonLands`) and the crash; its roar; one hoglin's charge, the jaws, the throw. New takes sfx-e3q-*
// (clip17/sfxTakes.mjs, a prompt each, nothing else sent); clip 13's dragon roar and clip 15's din were recorded for this river meadow. Never more than 3 s without a meaningful sound; no fade at
// a seam; no cue past the end. Each take is laid so that its loudest moment (film/scripts peaks: boom .06, drumhit .04, swish .22, grunt .32, swoop's crash 2.32, hogthrown's crunch 1.24,
// hogone .5, the roar's onset .4) falls on its frame.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain, what, meaningful: true, offset: 0, ...extra });
export function makeSound(T) {
  const swoopAt = Math.max(S.dragonLands, T.touch - 2.32);
  const out = [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-din', gain: -19, lp: 5200, what: 'The far din of the battle on the meadow below the ridge' },
    fx(T.grab - .26, 'sfx-e3q-cloth', 1.97, -6, 'The cloth torn off the great drum and flung down off the ridge'),
    ...T.booms.flatMap((t, i) => [fx(t - .35, 'sfx-e3q-swish', .5, -9, `The mallet swung down: stroke ${i + 1}`), fx(t - .35, 'sfx-e3q-grunt', .6, -11, `Galen's grunt on stroke ${i + 1}`),
      fx(t - .06, 'sfx-e3q-boom', i < 2 ? 2.9 : 3.0, -1 + .5 * i, `The great drum: stroke ${i + 1} (DOOM)`)]),
    ...T.strikes.map(s => fx(s.t - .04, 'sfx-e3q-drumhit', .9, -9 + 1.6 * Math.min(4, s.n), `The corps answer: ${s.n} drum${s.n > 1 ? 's' : ''} on the beat`)),
    fx(T.swords - .5, 'sfx-e3q-swords', 3.0, -11, 'Along the ridge the host lifts its swords, a roar'),
    fx(S.host - .2, 'sfx-e3q-swords', 1.6, -14, 'The host\'s roar carried on under its swords in `host`', { offset: 1.2 }),
    fx(T.draw - .1, 'sfx-e3q-draw', 1.25, -12, 'Behind the shield line the bows are drawn'),
    fx(T.loose - .08, 'sfx-e3q-loose', 1.3, -6, 'They loose, one after another; the volley climbs'),
    fx(T.loose2 - .08, 'sfx-e3q-loose', 1.6, -10, 'Volley after volley: the second loosed from the meadow under it'),
    fx(T.hit - .2, 'sfx-e3q-hide', 2.4, -5, 'Arrows into the dragon\'s hide; its cry'),
    fx(swoopAt, 'sfx-e3q-swoop', 4.0 - (swoopAt - (T.touch - 2.32)), -4, 'It falls over the second line, the boards go up; the crash and the ground shaking', { offset: +(swoopAt - (T.touch - 2.32)).toFixed(3) }),
    fx(T.rear + .32 - .4, 'sfx-e3m-dragonroar', 3.0, -3, 'It rears and roars'),
    fx(T.snatch - 1.0 - .5, 'sfx-e3q-hogone', 1.4, -9, 'One hoglin charges it, hooves pounding'),
    fx(T.snatch - 1.24, 'sfx-e3q-hogthrown', 3.0, -4, 'The jaws close on the hoglin, its squeal, the throw and the thud'),
    { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: 1.4, release: 1.4, bright: .3,
      chords: [[.1, S.answer - .2, ['D2', 'A2', 'F3']], [S.answer, S.galen - S.answer - .1, ['D2', 'A2', 'D3', 'F3']], [S.galen, S.dragonHit - S.galen - .1, ['Bb1', 'F2', 'D3', 'F3']],
        [S.dragonHit, S.dragonGround - S.dragonHit - .1, ['C2', 'G2', 'Eb3', 'G3']], [S.dragonGround, END - S.dragonGround - .1, ['D2', 'A2', 'F3', 'A3']]] },
  ];
  return out;
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
