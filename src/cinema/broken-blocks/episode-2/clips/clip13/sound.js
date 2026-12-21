import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, SB, LEN, SHOTS, fOf, beat } from './timeline.js';

// Clip 13's sound (the full order, 2026-12-12; the re-made Longspoon, III.4 the first drum). No voice line is in this beat: the story is told by the drums, the roar, the charge, the mud, the boards and the bows.
// The drums are the drumming skill's own (cineDrum.playDrums on each drummer's list: the list the mallets are keyed to, so every stroke is on the frame of its sound), a recorded boom under each of the three great
// blows; they are near in Qi's shots, far over the plain in the mud's, and stop as the charge founders: Luvale's CLACK answers them. Each volley is the record's (timeline.js E.LOOSE, E.LAND): bows, then hits.
// Takes: sfx-ls13-* recorded for this clip (clip13/sfxTakes.mjs), the rest the episode's library. Nothing of the old Longspoon clips' takes (sfx-c12-*, sfx-c13-*). Never more than 3 s without a meaningful
// sound (a bed that tells the story is under every second); no fade at either seam.
RECIPES.ls13Drums = (M, c) => { const strikes = beat(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(M.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); M.cues.push({ from: c.from, to: Math.min(M.dur, c.to), what: c.what }); };
// (B-25, 2026-12-14: film time is no longer battle time after `clack`: each shot has its own battle clock (timeline.js SB). A cue of a battle moment is placed at the film second of the shot that shows
//  it: at(name, bt) in that shot, or late(bt), the LAST shot whose battle seconds hold it)
const at = (name, bt) => fOf(name, bt);
const late = bt => { const sh = SHOTS.findLast(q => bt >= SB[q.name] - 1e-6 && bt < SB[q.name] + LEN[q.name]); return sh ? fOf(sh.name, bt) : bt; };
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));    // (a cue must end inside the clip: the joining rule)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, meaningful: true, ...extra });
const DRUMS = [[0, .62, -.5], [1, .7, -.2], [2, .66, .1], [3, .74, .35], [4, .64, .55], [5, .78, -.35]];   // [drummer, pitch, pan]
// how loud a volley's bows and its hits are for the lens of the moment: [bows, hits] in dB
const VOL = [[-3, -9], [-5, -4], [-2, -2], [-7, -10], [-10, -2], [-6, -12], [-9, -14]];   // (re-timed on the record's change 2: seven volleys, 2026-12-12)
export function makeSound() {
  return [
    // ---- Qi's side: the host, the roar, the gallop
    bed(0, S.charge, 'sfx-ls12-host', -12, 'Qi\'s host: horses, barding, banners (clip 12\'s bed carried over the cut)'),
    fx(E.ROAR - .1, 'sfx-ls13-roar', 7.6, -3, 'The host roars at full lungs and goes'),
    fx(E.ROAR + .3, 'sfx-c26-roarbed', 6.4, -9, 'The roar, beneath'),
    bed(E.ROAR, S.charge, 'sfx-ls13-gallop', -7, 'The horse leaps off: hooves and barding'),
    bed(S.charge, S.mud, 'sfx-ls13-gallop', -2, 'Four ranks of heavy horse at the gallop'),
    fx(S.corps + .2, 'sfx-banners', 2.4, -8, 'The banners streaming'),
    fx(S.charge + .1, 'sfx-banners', 2.0, -9, 'Banners over the charge'),
    // ---- the mud and the pile
    bed(S.mud - .15, S.clack, 'sfx-ls13-mud', -2, 'The horses flounder into the mud'),
    fx(at('mud', E.PILE - .35), 'sfx-ls13-pileup', 4.2, -1, 'The second rank slides into the first: the pileup'),
    fx(at('mud', E.PILE + .1), 'sfx-c26-neigh', 2.6, -6, 'Horses scream', { offset: 2.2 }),
    // (B-28: the roar seen: the riders' faces from ahead, the footman the whip lands on, then low among the hooves)
    fx(S.ahead + .1, 'sfx-ls13-roar', 1.3, -2, 'The front rank roars at the lens', { offset: 1.2 }),
    fx(S.whip, 'sfx-ls13-roar', 1.1, 0, 'The footman roars as he runs, close', { offset: 3.1 }),
    fx(S.under, 'sfx-ls13-gallop', LEN.under + .25, 2, 'Low among the hooves: they thunder past on both sides', { offset: .8 }),
    bed(S.mud, S.clack, 'sfx-ls13-gallop', -12, 'The ranks behind still coming', { lp: 3000 }),
    // ---- Luvale: the boards, the bows
    bed(S.clack, S.volley, 'sfx-ls13-pileup', -14, 'The pile, fifty paces off', { lp: 2600 }),
    fx(at('clack', E.CLACK) - .02, 'sfx-ls13-clack', 1.6, 7, 'CLACK: Luvale\'s boards lock'),
    // (B-25: the volley seen from its start: the rank draws, its captain calls it (his line is the voice), they loose round the order, the arrows go over the stakes and come down on the pile)
    fx(S.rank + .05, 'sfx-ls12-bows', S.order - S.rank + .9, -4, 'The rank draws: bows creaking under the pull, shafts ticking on the staves'),
    fx(at('order', E.ORDER + .18), 'sfx-ls13-volley', 2.2, -2, 'The north flank looses round the order, each man at his own moment', { pan: -.25 }),
    fx(at('order', E.ORDER + .45), 'sfx-ls13-volley', 2.0, -12, 'The south flank looses, across the funnel', { offset: .05, pan: .6, lp: 3500 }),
    fx(S.sky, 'sfx-ls13-volley', LEN.sky + .3, -5, 'Under the arc: the arrows hiss over the stakes', { offset: .55 }),
    fx(at('sky', E.LAND[0]) - .1, 'sfx-ls13-hits', 1.4, -9, 'They come down on the pile, far off'),
    // the volley's rider, close: the arrow in him, the fall, his horse
    fx(at('volley', E.HIT1) - .05, 'sfx-ls13-hits', 1.0, -3, 'The arrow into his chest', { offset: .4 }),
    fx(at('volley', E.HIT1) + .15, 'sfx-c26-neigh', 1.6, -7, 'His horse screams and lurches on', { offset: 2.2 }),
    fx(at('volleyD', E.LAND1) - .25, 'sfx-c17-fall', 1.6, -3, 'He lands on his back in the mud'),
    // the later volleys of the record, each in the shot that holds it (the first is the rank's, above)
    ...E.LOOSE.slice(1).flatMap((t, k) => [-.7, .7].map((pan, h) => fx(late(t) + .04 * h, 'sfx-ls13-volley', 2.2, VOL[k + 1][0] - 3, 'Luvale\'s archers loose, ' + (h ? 'south' : 'north') + ' flank', { offset: (k + h) % 2 ? .05 : 0, pan }))),
    ...E.LAND.slice(1).map((t, k) => fx(late(t) - .1, 'sfx-ls13-hits', 3.0, VOL[k + 1][1], 'The arrows strike: riders, horses, mud', { offset: (k + 1) % 3 * .4 })),
    // ---- the four through the boards
    bed(S.burst, at('breach', E.RAM), 'sfx-ls13-mud', -3, 'Four horses driving on through the mud', { offset: 1.5 }),
    fx(S.burst + .1, 'sfx-ls13-roar', 1.8, -9, 'The four roar as they come', { offset: 2.5, lp: 5000 }),
    fx(at('breach', E.RAM) - .08, 'sfx-ls13-breach', 3.0, 5, 'They smash through the boards'),
    fx(late(E.RAM + .5), 'sfx-c26-neigh', 2.0, -5, 'Horses inside the line', { offset: 5 }),
    // (the Opus builder, 2026-12-13: the four stay slumped in the saddle while their horses wheel, and go off backwards as they bolt: they land at 18.22-18.88 (the build's console))
    fx(late(18.55), 'sfx-c17-fall', 1.6, -3, 'The four fall from their saddles as the horses wheel (the build\'s console, B-25: they land 18.60-19.32)'),
    fx(late(19.0), 'sfx-c16-thrown', 1.4, -5, 'Armour on the ground'),
    // ---- their horses wheel and bolt back out through the hole
    fx(late(E.BOLT - .7), 'sfx-c26-neigh', 2.0, -4, 'The riderless horses scream and wheel', { offset: 3.1 }),
    fx(late(E.BOLT - .1), 'sfx-ls13-gallop', 1.8, -6, 'They bolt back out through the hole', { offset: 2.0 }),
    // ---- the hole closed
    fx(S.bolt + .9, 'sfx-armor-run', 3.2, -4, 'The fill men run to the hole'),
    fx(late(E.CLACK2) - .02, 'sfx-ls13-clack', 1.4, -1, 'The boards lock again'),
    // ---- the horses at the oak
    fx(late(21.8), 'sfx-ls13-rear', 2.6, -9, 'The first horses rear at the boards, beyond the hole', { lp: 4000 }),
    fx(at('down', E.GET_DOWN + .95), 'sfx-armor-run', 1.4, -9, 'The duke drops down and runs', { offset: 1.0 }),
    fx(at('down', 23.03) - 1.48, 'sfx-ls16-leap', 2.3, -5, 'The duke swings down off his horse: leather, two boots into the mud (on the frame he lands, 23.03)'),   // (the sound pass, 2026-12-14: the landing drawn at 23.03; the take's boots are at 1.48 s, as clip 16 uses it)
    fx(at('rear', 24.2), 'sfx-ls13-rear', 3.0, -1, 'Horses rear and scream at the wall'),
    fx(at('rear', 24.65), 'sfx-ls13-rear', 2.4, -5, 'Another rears beside it', { offset: .6 }),
    // (the rider of `rear` now stays up on his rearing horse, ARMY_RUSH S23: no fall of his; the falls beyond, below, stay)
    fx(at('rear', 25.12), 'sfx-c17-fall', 1.4, -7, 'Two more riders fall at the boards', { offset: .3 }),
    // (B-25: Corin gets down unseen; the duke runs in to the drum, Corin after him)
    fx(S.drum + .05, 'sfx-armor-run', 1.2, -8, 'The duke runs in to the drum', { offset: .4 }),
    fx(at('drum', 25.79), 'sfx-armor-run', .9, -12, 'Corin comes after him (the build\'s console: coGo 25.79)', { offset: 1.4 }),
    // ---- the field stopped; the two who lead Luvale
    bed(S.volley, S.stopped, 'sfx-ls13-stalled', -11, 'The stalled charge: horses, men, mud'),
    bed(S.stopped, S.drum, 'sfx-ls13-stalled', -4, 'The charge stopped dead: riderless horses, groans, the wind'),
    bed(S.drum, END, 'sfx-ls13-stalled', -9, 'The field beyond the boards'),
    fx(S.stopped + .3, 'sfx-c26-neigh', 2.0, -10, 'A riderless horse', { offset: 8 }),
    fx(at('reach', E.CATCH) - .44, 'sfx-ls13-grip', 2.6, 3, 'Corin\'s fist closes on the duke\'s wrist'),
    fx(S.hold + .5, 'sfx-ls12-blow', 2.0, -12, 'Corin\'s horse blows', { offset: .2 }),
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -27, lp: 1600, what: 'The morning wind' },
    // ---- Qi's first drum: near in Qi's shots, over the plain in the charge's, far in the mud's (the sound pass, 2026-12-14, B-06 "the drumming is not intense at all": near .8/.5 -> 1.1/.85, the charge's .9 -> 1.05, the booms +2 dB)
    ...DRUMS.map(([corps, pitch, pan]) => ({ kind: 'SFX', recipe: 'ls13Drums', corps, from: 0, to: S.charge - .01, gain: corps < 3 ? 1.1 : .85, pitch, pan, what: `Qi's first drum: drum ${corps + 1} of six`, meaningful: true })),
    ...DRUMS.map(([corps, pitch, pan]) => ({ kind: 'SFX', recipe: 'ls13Drums', corps, from: S.charge - .01, to: S.mud - .01, gain: 1.05, pitch, pan: pan * .5, what: `The drums behind the charge: drum ${corps + 1}`, meaningful: true })),
    ...DRUMS.map(([corps, pitch, pan]) => ({ kind: 'SFX', recipe: 'ls13Drums', corps, from: S.mud - .01, to: E.DRUM_END + .2, gain: .3, pitch, pan: pan * .3, what: `The drums far across the plain: drum ${corps + 1}`, meaningful: true })),
    ...E.GREAT.map((t, k) => fx(t - .02, 'sfx-ls13-boom', 1.3, 3 + k, 'BOOM: the colossal drums, felt')),
    // (the sound pass, B-06: the roll's accents (every fourth stroke of the leading drum, power 1.45+) get the great boom under them too, so the driving beat keeps the weight of the three great blows; 1.6 s apart, never stacked)
    ...beat(0).filter(x => x.t >= E.ROLL - .01 && x.t < S.mud && x.power >= 1.4).map(x => fx(x.t - .02, 'sfx-ls13-boom', 1.2, x.t < S.charge ? -3 : -5, 'BOOM under the accented stroke of the driving beat')),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .3, release: .8, bright: .4,
      chords: [[.1, S.mud - .2, ['C2', 'G2', 'E3']], [S.mud, S.burst - S.mud - .1, ['A1', 'E2', 'C3']], [S.burst, S.stopped - S.burst - .1, ['D2', 'A2', 'F3']], [S.stopped, END - S.stopped - .1, ['D2', 'A2', 'D3'], ['A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
