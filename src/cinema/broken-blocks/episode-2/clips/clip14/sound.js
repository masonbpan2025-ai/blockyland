import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, LEN, drumList } from './timeline.js';

// Clip 14's sound (the full order; the re-made Longspoon, III.4; rebuilt on the battle's change 2, 2026-12-12 evening): Haldor's host behind him, the sword's flat on the saddle, Qi's second drum (the
// drum kit's own strokes, each drummer's tired list: close and hard in `drum`, far and dull under the assault, gone as it ebbs), the bogged horse alive (sucking mud, a rider's sword flat on its quarters and
// his shouts, a horse screaming as it rears), the foot in the mud, Luvale's bows and their arrows (each on the frame the record looses or lands it), riders struck out of the saddle and falling into the mud,
// riders getting down into it, swords on oak boards (each seen blow on its frame), the falls, then the spent men giving back. Luvale's men never shout (STORY III.4): nothing of theirs but bows, boards and
// blades. Takes: sfx-ls14-* recorded for this clip (clip14/sfxTakes.mjs), sfx-ls12/13/15-* (the other Longspoon clips'), the rest the episode's library; nothing of the old Longspoon clips' takes
// (sfx-c12-*, sfx-c13-*). Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));    // (a cue must end inside the clip: the joining rule)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +at.toFixed(3), take, len: room(at, len), gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
RECIPES.drumStrikes14 = (Mx, c) => { const strikes = drumList(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(Mx.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); Mx.cues.push({ from: c.from, to: Math.min(Mx.dur, c.to), what: c.what }); };
const drums = (from, to, gains, what, pitchBy = 1) => [[0, .74, -.5], [1, .86, -.2], [2, .8, .1], [3, .92, .3], [4, .78, .5], [5, .84, .7]].map(([corps, pitch, pan]) => ({ kind: 'SFX', recipe: 'drumStrikes14', corps, from, to, gain: gains[corps] ?? gains.at(-1), pitch: pitch * pitchBy, pan, what: `${what}: drum ${corps + 1}`, meaningful: true }));
const within = (list, a, b) => list.filter(x => (x.t ?? x) >= a && (x.t ?? x) < b);
// (the sound pass, 2026-12-14: one bow cue every `gap` seconds at most: the record looses 19 bows in a second in `loose` and 43 under Corin's first words, the same take stacked into a wash)
const spaced = (list, gap) => { let last = -9; return list.filter(t => { if (t - last < gap) return false; last = t; return true; }); };

/** ev: the record's moments this clip shows, in film seconds (clip14.js reads them off the battle): { loose, looseC: [t], picks: [{ t, id, far }], hits: [{ t, body }], downs: [t], lash: [{ t, to, id }], rears: [t], blows: [{ t, on, near }], falls: [t] }. */
export function makeSound(ev = {}) {
  const thuds = ev.thuds ?? [], loose = ev.loose ?? [], looseC = ev.looseC ?? [], picks = ev.picks ?? [], hits = ev.hits ?? [], downs = ev.downs ?? [], lash = ev.lash ?? [], rears = ev.rears ?? [], blows = ev.blows ?? [], falls = ev.falls ?? [];
  // (each take's own onsets, measured with builder/envelope.mjs: [take, offset, len, gain])
  const BLOW = { board: ['sfx-c15r4-thock', 0, .55, -5], blade: ['sfx-c16-steel', .1, .45, -9], body: ['sfx-c15r4-steel', .65, .45, -8], heavy: ['sfx-c15r4-bash', .25, .55, -4], kick: ['sfx-c15r4-bash', .25, .5, -8] };
  const GROAN = [0, 1.0, 3.8], FALL = [.15, 1.15];
  // a lash heard where it is seen: each lashing in view gets the take from a different place in it (no two alike), never two at once
  const lashes = []; { let last = -9; lash.forEach((l, i) => { if (l.t - last < .9) return; last = l.t; lashes.push(fx(l.t, 'sfx-ls14-lash', min(1.5, l.to - l.t + .3), -6, 'A rider lays the flat of his sword on his stuck horse and shouts at it', { ...M, offset: (i * 1.7) % 6 })); }); }
  const screams = []; { let last = -9; rears.forEach((t, i) => { if (t - last < 2.2) return; last = t; screams.push(fx(t + .1, i % 2 ? 'sfx-ls13-rear' : 'sfx-ls15-rear', 1.3, -9, 'A stuck horse rears and screams', { ...M, offset: .1 })); }); }
  // a rider struck out of the saddle: the arrow into him, his cry, the fall into the mud, his horse squealing
  const struck = picks.flatMap((p, i) => [fx(p.t - .02, 'sfx-c15r4-thock', .5, p.far ? -8 : -2, 'An arrow strikes a rider', { ...M, rate: 1.1 }), fx(p.t + .08, 'sfx-c16-groan', .8, p.far ? -12 : -6, 'He cries out', { ...M, offset: GROAN[i % 3] }),
    fx(p.land !== undefined ? p.land - .05 : p.t + .48, 'sfx-c17-fall', .7, p.far ? -10 : -4, 'He falls from the saddle into the mud', { ...M, offset: FALL[i % 2] }), ...(p.far ? [] : [fx(p.t + .2, 'sfx-ls15-rear', 1.2, -10, 'His horse squeals and plunges', { offset: .3 })])]);
  return [
    // ---- Haldor's side: the host's noise behind him; the bogged horse he shouts at
    bed(0, S.go, 'sfx-ls12-host', -10, 'Qi\'s host behind Haldor: horses, bits, banners', { lp: 7000, ...M, dips: [[S.stuck, S.slam, -8, .05]] }),
    fx(.05, 'sfx-banners', 2.2, -12, 'A banner snaps behind him', M),
    fx(S.stuck, 'sfx-ls14-bogged', LEN.stuck + .25, -5, 'The gold horse bogged in the mud: sucking mud, strained snorts, harness', M),
    fx(E.SLAM - .05, 'sfx-ls14-slam', .42, 5, 'The flat of the golden sword slammed on the saddle', { ...M, offset: .15, fade: .1 }),
    fx(E.SLAM - .02, 'sfx-c15r4-bash', .5, -2, 'The saddle takes the blow', { ...M, offset: .25, lp: 900 }),
    fx(E.SLAM + .25, 'sfx-ls12-blow', 1.8, -9, 'His horse snorts and throws its head', { ...M, offset: 4.4 }),
    // ---- the second drum: close in `drum`, then far and dull under the assault, the strokes later and weaker (timeline.js drumList)
    ...drums(E.DRUM - .01, S.go, [1.8, 1.6, 1.3, 1.1, 1.1, 1.1], 'Qi\'s second drum, flatter'),   // (the sound pass, B-06: was .8/.68/.4/.28 (1.3/1.15/.9/.75 measured only -23.8 dB RMS, so +3 dB more): the drum shot measured -25 dB RMS against clip 13's -18; the strokes are weaker (power .75-.97) and slower, so the gain carries the loudness)
    ...drumList(0).filter(x => x.t >= E.DRUM - .05 && x.t < S.go && x.power >= .9).map((x, k) => fx(x.t - .02, 'sfx-ls13-boom', 1.3, k ? -4 : -1, 'BOOM under the leading drum\'s heavy stroke, felt', M)),
    ...drums(S.go, S.loose, [.32, .28, .24], 'The drums behind the running foot', .96),
    ...drums(S.loose, S.c1, [.2, .18, .16], 'The drums, far', .94),
    ...drums(S.c1, S.wide, [.2, .18, .16], 'The drums, far, under Corin', .94),
    ...drums(S.wide, E.DRUM_END, [.25, .22, .19], 'The drums, tiring', .92),
    // ---- the bogged horse alive: in every shot that sees it
    ...lashes.filter(c => c.at >= S.stuck && c.at < S.c1), ...screams.filter(c => c.at >= S.stuck && c.at < S.c1),
    // ---- the foot in the mud
    bed(S.go, S.loose, 'sfx-ls14-mudrun', -4, 'The foot runs through the mud: boots, mail, panting', M),
    fx(S.go + 1.1, 'sfx-ls12-blow', 1.6, -6, 'A stuck horse blows as they pass', M),
    // ---- behind the boards: the bows
    bed(S.loose, S.duck, 'sfx-ls14-mudrun', -17, 'The foot, beyond the boards', { lp: 1500 }),
    bed(S.loose, S.duck, 'sfx-ls12-bows', 7, 'Bows creak at the full draw', M),
    ...spaced(loose, .07).map((t, i) => fx(t - .03, 'sfx-c15r3-loose', .9, -5 - (i % 3), 'A bow is loosed', { ...M, rate: 1 + .06 * ((i % 3) - 1) })),
    // ---- (B-26) `duck`: one of the foot runs at the stakes, his board up; each arrow thuds into it on the kit's own arrival
    bed(S.duck, S.pick, 'sfx-ls14-mudrun', -4, 'He runs at the stakes: boots in the mud, mail, his breath', M),
    ...thuds.flatMap((t, i) => [fx(t - .22, 'sfx-c15-whiz', .4, -10, 'An arrow comes at him', M), fx(t - .02, 'sfx-c15r4-thock', .5, i ? 0 : -1, 'An arrow thuds into his board', { ...M, rate: 1 + .08 * (i - 1) })]),
    fx(S.pick - .55, 'sfx-c15-whiz', .8, -8, 'The arrows go over the boards', M),
    // ---- the arrows into the bogged horse: two riders struck out of the saddle
    bed(S.pick, S.c1, 'sfx-ls15-flounder', -14, 'The stuck horse floundering, whinnying', { lp: 3200 }),
    fx(S.pick + .05, 'sfx-c15-whiz', .7, -6, 'Arrows come down', M),
    ...within(hits, S.pick, S.c1).filter(h => !h.body).slice(0, 6).map((h, i) => fx(h.t - .02, 'sfx-c15-arrows-land', .6, -11, 'An arrow into the mud', { ...M, offset: (i % 3) * .3 })),
    ...struck,
    // ---- riders get down into the mud
    bed(S.down, S.back, 'sfx-ls14-bogged', -12, 'The stuck horses, close', { lp: 2600 }),
    ...downs.map((t, i) => fx(t - .05, 'sfx-ls14-down', 1.6, -3, 'A rider swings down from his saddle into the mud and wades', { ...M, offset: i % 2 ? .4 : 0 })),
    // ---- the riders turned back, shot in the back
    fx(S.back + .05, 'sfx-c15-whiz', .7, -6, 'The volley comes after them', M),
    // ---- Corin and Lucian on foot behind the archers: the fight at the wings beyond, bows, wind
    bed(S.c1, S.wide, 'sfx-ls14-hack', -15, 'Swords on the boards at the wings', { lp: 2600, ...M }),
    bed(S.c1, S.wide, 'sfx-c19-wind', -22, 'The morning wind', { lp: 1600 }),
    ...spaced(looseC, .16).map((t, i) => fx(t - .03, 'sfx-c15r3-loose', .8, -13 - (i % 2), 'An archer looses before them', { ...M, rate: 1 + .06 * ((i % 3) - 1) })),
    fx(S.c2 + 2.95, 'sfx-ls12-blow', 1.4, -9, 'A riderless horse blows', { ...M, offset: .2 }),   // (after Corin's last word)
    // ---- the outer column across the mud, into the volley; two more riders out of the saddle, far
    bed(S.wide, S.hack, 'sfx-ls14-mudrun', -6, 'The outer column across the front of the stuck horses', M),
    bed(S.wide, S.hack, 'sfx-ls14-hack', -12, 'The wings at the boards', M),
    fx(S.wide + .9, 'sfx-c15-whiz', .8, -6, 'The volley comes over', M),
    ...within(hits, S.wide, S.hack).map((h, i) => fx(h.t - .02, h.body ? 'sfx-c15r4-thock' : 'sfx-c15-arrows-land', h.body ? .5 : .6, h.body ? -6 : -12, h.body ? 'An arrow strikes a man' : 'Arrows into the mud', { ...M, offset: h.body ? 0 : (i % 3) * .3, rate: h.body ? 1.12 : 1 })),
    // ---- swords on oak: the bed, and every seen blow on its frame
    bed(S.hack, S.ebb, 'sfx-ls14-hack', -7, 'Swords hacking at the oak boards', { ...M, dips: [[S.rim, S.ebb, -3, .1]] }),
    ...blows.map((b, i) => { const [take, offset, len, g] = BLOW[b.on] ?? BLOW.board; return fx(b.t - .03, take, len, g + (b.near ? 3 : -3), `A blow on a ${b.on === 'body' ? 'man' : b.on}`, { ...M, offset, rate: 1 + .07 * ((i % 4) - 1.5) }); }),
    ...falls.filter(t => t >= S.hack && t < S.ebb).flatMap((t, i) => [fx(t + .08, i % 2 ? 'sfx-c16-groan' : 'sfx-c16-grunt', .6, -6, 'A man is cut down', { ...M, offset: i % 2 ? GROAN[i % 3] : 1.3 }), fx(t + .4, 'sfx-c17-fall', .65, -5, 'He falls where he stood', { ...M, offset: FALL[i % 2] })]),
    // (B-28: the rim's finisher, in slow motion: his grunt on the cut, his body on the mud when the slowed scene lays him there (film time, not the scene's))
    ...(ev.rimFall ? [fx(ev.rimFall.t + .08, 'sfx-c16-grunt', .6, -5, 'The Qi man is cut down over the rim', { ...M, offset: 1.3 }), fx(ev.rimFall.land - .05, 'sfx-c17-fall', .65, -4, 'He folds onto the mud', { ...M, offset: FALL[0] })] : []),
    // ---- the assault ebbs, spent
    bed(S.ebb, END, 'sfx-ls14-gasp', -4, 'The foot gives back: gasping, feet dragging through the mud, the wounded', { ...M, dips: [[S.end, END, -1, .1]] }),
    fx(S.ebb + 1.5, 'sfx-c16-groan', .9, -6, 'A wounded man', { ...M, offset: 1.0 }),
    bed(S.end, END, 'sfx-ls12-mist', -15, 'The neck: wind over the mud', { lp: 5200 }),
    fx(S.end + .7, 'sfx-ls12-blow', 2.0, -4, 'A stuck horse blows', { ...M, offset: .2 }),
    fx(S.end + 1.7, 'sfx-c16-groan', .9, -4, 'A groan from the mud', { ...M, offset: 3.8 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -20, attack: .8, release: 1.2, bright: .35,
      chords: [[.1, S.drum - .3, ['D2', 'A2', 'F3']], [S.drum, S.ebb - S.drum - .2, ['A1', 'E2', 'C3']], [S.ebb - .1, END - S.ebb - .05, ['D2', 'A2', 'F3'], ['A3']]] },
  ];
}
const min = Math.min;
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
