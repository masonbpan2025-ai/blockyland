import { E, END, S, film } from './timeline.js';

// Clip 5's sound (2026-12-27, the re-made double coup, B-55). Every sound is put on the thing that makes it: film(scene time) of the event, less the take's own time to its loudest point (measured:
// soundMeasure.py --onsets). The takes are the episode's library (public/cinema-broken-e2/sfx/) and four of the clip's own (sfxTakes.mjs). The plan: the court's murmur stops dead when Wylan's smile does;
// two seconds of nothing but the fires before "Anyone?"; the uproar is cut off on the five ministers. Plucked strings carry the comedy, bowed ones and the drum the two attacks.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, room: .25, ...extra });
const M = { meaningful: true };
// the picture's own moments, in scene time (window.pilot.debug.marks(): the bodies flat, the crown jammed on, the crown on the cushion)
const FLAT1 = E.T1 + .433, JAM = E.CAT + 1.067, FLAT2 = E.T2 + .433, CROWN = E.T2 + .76;
const SMILE_OUT = film(E.WN + 2.05);
/** a take whose loudest point, `peak` s into it, falls on film time t (played from `offset`) */
const on = (t, peak, take, len, gain, what, { offset = 0, ...o } = {}) => fx(t - (peak - offset), take, len, gain, what, { offset, ...o });
const plucks = (t0, step, notes, len = .5, db = 0) => notes.flatMap((n, i) => (n ? [[+(t0 + i * step).toFixed(3), 'pluck', n, len, db]] : []));
export function makeSound() {
  const guardsIn = S.doors - .1, chaos = S.chaos, spat = film(E.SPAT);
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c15-brazier', gain: -20, lp: 3200, what: 'The braziers crackle' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: SMILE_OUT, take: 'sfx-court-murmur', offset: 6.2, gain: -13, lp: 1800, what: 'The court murmurs, and stops dead as the smile goes' },
    // the first attack
    fx(film(E.DRAW) - .04, 'sfx-c15r3-draw-sword', .9, -2, 'SHING! Wylan draws', { offset: .3, ...M }),
    on(film(E.DRAW) + .55, .94, 'sfx-c05-gasp', 1.4, -8, 'The whole court gasps', { offset: .46, ...M }),
    fx(film(E.GO), 'sfx-c15r3-feet', film(E.T1) - film(E.GO) - .1, -7, 'Wylan runs up the steps', M),
    fx(film(E.RISE), 'sfx-silk-rustle', .9, -9, 'Xander out of his seat', { offset: .5 }),
    on(film(E.T1), .27, 'sfx-c16-steel', .5, -3, 'Wylan\'s cut', M),
    fx(film(E.T1) + .02, 'sfx-c16-grunt', .55, -9, 'Xander is struck', { offset: 1.1, fade: .25, ...M }),
    on(film(FLAT1), .38, 'sfx-c17-fall', .75, -5, 'Xander hits the floor', M),
    on(film(E.CAT), .25, 'sfx-gold-tink', .45, 6, 'Wylan catches the crown', M),
    on(film(JAM), .2, 'sfx-c07-circlet', .6, -7, 'He jams it on sideways', M),
    // the refusal, the guards
    fx(S.mins + .05, 'sfx-court-whisper', 2.3, -12, 'The ministers mutter no', { offset: 1.2, fadeIn: .1, fade: .4, ...M }),
    fx(guardsIn, 'sfx-c05-guards', S.wait + 1.0 - guardsIn, -2, 'The doors bang open; the guards charge in', { fade: .9, ...M }),
    fx(film(E.FLEE) + .5, 'sfx-armor-run', 1.4, -9, 'The two captains bolt', { offset: .55, ...M }),
    // the second attack
    on(film(E.T2), .71, 'sfx-c16-steel', .45, -3, 'The guard\'s cut', { offset: .55, ...M }),
    fx(film(E.T2) + .02, 'sfx-c16-grunt', .5, -9, 'Wylan is struck', { offset: 2.3, fade: .25, ...M }),
    on(film(FLAT2), .38, 'sfx-c17-fall', .75, -5, 'Wylan hits the floor', M),
    on(film(CROWN), 1.14, 'sfx-c18-crown', 1.5, -5, 'The crown rings on the throne and rolls to rest', { offset: 1.05, fade: .4, ...M }),
    // the chaos, cut off on the five ministers
    fx(chaos, 'sfx-c05-uproar', S.ring - chaos, -10, 'The palace in uproar', { fade: .02, fadeIn: .03, ...M }),
    fx(film(E.BACK) - .03, 'sfx-c05-shuffle', 1.0, -7, 'Five ministers step back', { offset: .36, ...M }),
    fx(S.crown, 'sfx-hall-hush-2', END - S.crown, -16, 'The hall holds its breath round the crown', { fadeIn: .2, fade: .05 }),
    // the music
    { kind: 'MUSIC', recipe: 'strings', gain: -3, attack: .5, release: .5, bright: .45, chords: [
      [.05, SMILE_OUT - .5, ['D2', 'A2']],
      [film(E.WY) - .3, 3.0, ['D2', 'A2', 'F3']], [film(E.WY) + 2.9, 3.3, ['F2', 'C3', 'A3']],
      [film(E.NE) - .05, 3.1, ['D2', 'A2', 'F3']], [film(E.NE) + 3.1, 3.0, ['A2', 'E3', 'A3']],
      [S.crown, END - S.crown - .6, ['D3', 'A3', 'F4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: 2, attack: .05, release: .5, bright: .9, chords: [
      [film(E.DRAW), film(E.T1) - film(E.DRAW), ['D2', 'D3', 'G#3']], [film(E.T1), 1.0, ['D2', 'A2']],
      [guardsIn, film(E.T2) - guardsIn, ['D2', 'D3', 'F3']], [film(E.T2), 1.0, ['D2', 'A2']]] },
    { kind: 'MUSIC', recipe: 'pulse', gain: -3, drums: [film(E.GO), film(E.GO) + .4, film(E.GO) + .8, film(E.GO) + 1.2, film(E.T1),
      ...Array.from({ length: 13 }, (_, i) => guardsIn + .45 * i), film(E.T2)].map(t => +t.toFixed(3)), what: 'The hide drum under each attack' },
    { kind: 'MUSIC', recipe: 'tune', gain: -3, what: 'Plucked strings', notes: [
      ...plucks(film(E.WH) - .1, .36, ['D3', 'F3', 'A3', 'F3', 'D3'], .5, -3),
      ...plucks(chaos, .15, Array.from({ length: Math.floor((S.ring - chaos - .1) / .15) }, (_, i) => ['D4', 'F4', 'E4', 'G4', 'F4', 'A4', 'G#4', 'E4'][i % 8]), .3),
      ...plucks(film(E.BACK) + .62, .2, ['A3', 'F3', 'D3'], .5),
      [spat - .08, 'pluck', 'D3', .4, 0], [spat + E.J2 - .08, 'pluck', 'F3', .4, 0], [spat + E.H3 - .08, 'pluck', 'A3', .4, 0], [spat + E.J3 - .08, 'pluck', 'D4', .4, 0],
      [film(E.NR) + 3.35, 'pluck', 'D3', .5, 0], [film(E.NY) + 1.8, 'pluck', 'F3', .5, 0],
      ...plucks(film(E.NO) + 1.15, .17, ['D3', 'F3', 'A3', 'D4'], .7)] },
  ];
}
export const MIX = { levels: { voice: 0, story: 3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9, lineGain: { 'n-jas': 1.5, 'n-jas2': 4, 'n-jas3': 7, 'n-guards': -1.5 } };   // (the quarrel climbs: the last "JASPER!" tops "HALDOR!")
