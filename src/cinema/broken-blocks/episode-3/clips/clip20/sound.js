import { END, S, E } from './timeline.js';

// Clip 20's sound (III.5 second part, the full order, 2026-12-20): the dragon's wings going away; the rout from above; hooves skidding on the spit and the rider down in the mud; the parry; the
// standard driven into the mud; Chu's drums steady, then the one drum failing and breaking off on Vira's shout; men splashing into the shallows and aboard; the boats rowed away hard; the
// battle's din dying; the coalition's roar. New takes sfx-e3t-* (clip20/sfxTakes.mjs, a prompt each, nothing else sent). Other clips' takes, their prompts read (2026-12-20): sfx-e3r-wing
// (clip 15: a dragon taking wing from a green field, wings beating slow and heavy), sfx-e3r-wardrums (clip 15: Chu's war drums behind the levee, heard from the meadow), sfx-e3r-din (clip 15:
// the battle on this meadow), sfx-e3d-banner (clip 3: a heavy war banner snapping in a strong wind).
// Each take is laid so that its onset or its loudest moment falls on its frame (work/vpeaks.py). Never more than 3 s without a meaningful sound; no fade at a seam; no cue past the end.
//   sfx-e3t-falter: strokes at 0.00, 0.45, 0.95, 1.40, 1.95, 2.55 (flat), 3.60 (late and weak), then nothing (clip20.js DRUM_AT lays the drummer's strokes on them)
//   sfx-e3t-clang 0.15; sfx-e3t-dismount 0.25 (the skid), 1.2 (the landing); sfx-e3t-plant 0.25 (the thud)
// Round 01 (G, the critic's M11/S-02): three failing strokes, all inside `drums`, cut from the same take (its prompt: steady strong beats, then one flat dull beat, one late, one weak tired beat): the picture's strokes are these.
//   steady: the take's 0.00, 0.45 (before the shot) and its 0.45, 0.95 laid on S.drums + .15, + .65; flat: its 2.55 on E.FLAT; weak: its 1.95 on E.WEAK at -9 dB; late: its 3.60 (late and weak) on E.LATE
export const FALTER = [{ t: S.drums - .8, power: 1 }, { t: S.drums - .35, power: 1.05 }, { t: S.drums + .15, power: 1 }, { t: S.drums + .65, power: 1.05 }, { t: E.FLAT, power: .62 }, { t: E.WEAK, power: .42 }, { t: E.LATE, power: .5 }];
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain, what, meaningful: true, offset: 0, ...extra });
export function makeSound(T) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: E.STOP, take: 'sfx-e3r-din', gain: -19, lp: 5000, what: 'The din of the battle on the meadow, dying as Chu breaks (it stops with the drums, on Vira\'s first word: m1)' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.off, to: S.drums - .8, take: 'sfx-e3r-wardrums', gain: -15, what: 'Chu\'s drums still beating behind the levee' },
    fx(E.LIFT - .2, 'sfx-e3r-wing', 3.9, -4, 'The dragon heaves up and beats away low over the river'),
    fx(S.split - .1, 'sfx-e3t-rout', 4.0, -6, 'Chu broken: thousands running for the river, gear clattering, shouts'),
    fx(E.ARRIVE + .55 - .25 + .4, 'sfx-e3t-dismount', 2.0, -5, 'Haldor\'s horse skids on the mud spit; he drops from the saddle into the mud'),
    fx(S.castoff - .1, 'sfx-e3-oars', 1.9, 1, 'Vira\'s boat rowed off the spit: one boat\'s oars, close (the take\'s strokes at 3.6-4.4 and 5.4)', { offset: 3.4 }),
    fx(E.CUT1 - .15, 'sfx-e3t-clang', 1.0, -3, 'The Chu man\'s cut rings on Haldor\'s upright blade and is thrown aside'),
    fx(E.DIVE - .02, 'sfx-e3t-plunge', 1.9, -5, 'He leaps off the spit: the plunge into the river, then his first strokes toward the boats'),
    fx(E.GIVE - .4, 'sfx-e3d-banner', 2.0, -9, 'The crimson standard\'s cloth snapping as the bearer holds it out'),
    fx(E.PLANT - .25, 'sfx-e3t-plant', 2.0, -4, 'The standard\'s pole driven into the mud at the water\'s edge; its cloth in the wind'),
    fx(S.drums - .8, 'sfx-e3t-falter', .9, -3, 'Chu\'s drum in the lead boat: the steady strokes (the take\'s 0.00 and 0.45)', { offset: 0 }),
    fx(S.drums + .10, 'sfx-e3t-falter', .95, -3, 'two more steady strokes (the take\'s 0.45 and 0.95)', { offset: .40 }),
    fx(E.FLAT - .10, 'sfx-e3t-falter', .9, -3, 'the flat, dull stroke (the take\'s 2.55)', { offset: 2.45 }),
    fx(E.WEAK - .10, 'sfx-e3t-falter', .8, -9, 'the weak, tired stroke (the take\'s 1.95, quieter)', { offset: 1.85 }),
    fx(E.LATE - .10, 'sfx-e3t-falter', .9, -3, 'the late stroke, late and weak (the take\'s 3.60); then the drum is silent', { offset: 3.5 }),
    fx(S.runners - .3, 'sfx-e3t-shallows', 4.2, -4, 'Chu\'s men run into the shallows and scramble aboard', { offset: 0 }),
    fx(S.row - .2, 'sfx-e3t-oars', +(S.last + .3 - S.row + .2).toFixed(2), -5, 'The boats rowed hard away across the Heron, oars churning, from the shot\'s first frame (it ends as the lens leaves the river: m2)', { offset: .15 }),
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.roarA, to: END, take: 'sfx-e3t-oars', offset: 1, loopAt: 5.2, loopTo: 1, gain: -2, lp: 3200, what: 'Low under the roar: Chu\'s fleet rowing away over the river' },
    fx(S.last - .3, 'sfx-e3r-din', 3.0, -16, 'The battle dying away behind Bors', { offset: 2.0 }),
    fx(S.roarB + .3, 'sfx-e3d-banner', 2.0, -12, 'The banners on the bank in the wind'),
    { kind: 'MUSIC', recipe: 'strings', gain: -11, attack: 1.2, release: 1.4, bright: .35,
      chords: [[.1, S.off - .2, ['D2', 'A2', 'D3', 'F3']], [S.off, S.drums - S.off - .1, ['Bb1', 'F2', 'D3', 'F3']], [S.drums, S.runners - S.drums - .1, ['G1', 'D2', 'Bb2', 'D3']],
        [S.runners, S.last - S.runners - .1, ['A1', 'E2', 'A2', 'C#3']], [S.last, END - S.last - .1, ['D2', 'A2', 'D3', 'F#3', 'A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
