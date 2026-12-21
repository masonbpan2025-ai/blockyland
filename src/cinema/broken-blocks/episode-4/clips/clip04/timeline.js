import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';
import { RW_ORDER } from '../redwater/battle.js';

// Clip 4 (I.2b, the Redwater: Chu up the bank, ep4-milo2, Sorin's big wave, ep4-so2, Chu forms its line, the straggler shoved in, Zoltan's fist, the drums
// doubled), the full order, 2026-12-18: the shots, the times of what happens, the lines, the drums' strikes. The battle's own clock (redwater/battle.js rw):
// from clip 3's last frame on (rw = t + RW0) to the cut after ep4-so2; that cut is a lapse of time ("Take your time, Chu!": they take it), and from it the clock
// runs to the order to charge on the clip's last frame (rw = RW_ORDER - (END - t)), the line formed.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e4/audio/manifest.json): ep4-milo2 3.81 ("They're tangled in a heap!" 0-1.25, "Charge now, before they form
// ranks!" 1.7-3.81); ep4-so2 8.77 ("Patience!" 0-0.6, "Page eighty-eight:" 1.1-2.1, the rule 2.35-5.4, "Take your time, Chu!" 6.05-7.35, "Fix your helmets!" 7.8-8.77)
export const TAKE = { milo: 3.81, so: 8.77 };
export const RW0 = 51.6;                           // (clip 3 ends at rw 51.6: the column's head at the north shelf)
export const SLOW = 66, P = 60 / SLOW;             // the slow march (two strikes a beat, right and left), then doubled; P: a beat
const head = [
  ['bank', 5.4],     // CROWD S11-S12: the few at the column's head clamber up the north bank, tangled: one stops dead, one bumps into him, boards out of line
  ['milo', 4.2],     // FACE S4: ep4-milo2 from the front, practically weeping
  ['wave', 3.0],     // ARM G2: Sorin's big wave over his head, his free (left) hand, the book shut in his right fist; ep4-so2 "Patience! Page eighty-eight:"
  ['helmet', 3.6],   // the rule, over what it tells: on the bank top three of Chu dress into a line, facing the lens (round 02: each his own stance)
  ['so2b', 3.1],     // "Take your time, Chu! Fix your helmets!", a second wave; Milo despairs
  ['fix', 1.2],      // (round 02) the insert: on "Fix your helmets!" one of the three pushes his helmet straight (its 1.2 s from form's opening)
  ['form', 4.4],     // (time passes) CROWD S1 standArc: along the back of Chu's middle block, formed on the north bank (the backs of the heads), then up and back over the whole line
  ['shove', 4.0],    // BODY S11: a captain shoves a straggler into his place in the back rank
  ['drums', 3.6],    // DRUM S5: the drummers come out before the host on the far bank and take their places at the drums
  ['fist', 3.2],     // DRUM S7: Zoltan raises his fist from the saddle; the drums begin, a slow march
];
const tail = [['beat', 0], ['double', 3.6], ['ratio', 4.4]];
// the beat's length is set so the doubled beat starts on the cut to `double` (DRUMMING.md §8: the doubled beat starts on the cut)
const S0 = Object.fromEntries(sequence(0, head.map(([name, len]) => ({ name, scene: 'redwater', frames: fr(len) })), { fps: FPS }).map(s => [s.name, s.at]));
const FIST_AT = S0.fist + .5, UP_F = 10;           // (cineGesture cheer: the fist up 10 frames after it starts)
const DOUBLE_AT = Math.round((FIST_AT + UP_F / FPS + .45 + 7 * P) * FPS) / FPS;
tail[0][1] = DOUBLE_AT - (S0.fist + fr(3.2) / FPS);
const parts = [...head, ...tail];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'redwater', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The Redwater's clock at film time t. */
export const rwOf = t => (t < S.form ? RW0 + t : RW_ORDER - (END - t));

// what happens, in film time
export const E = {
  BUMP: S.bank + 3.9,                              // the right-hand man, coming up late, runs into the middle one's back: boards knock, the middle one lurches a step
  LINE_MILO: S.milo + .2,                          // ep4-milo2 (3.81 s)
  WAVE: S.wave + .2,                               // G2: the big wave (three swings, the hand over his head), toward Chu's line
  LINE_SO: S.wave + .8,                            // ep4-so2 (8.77 s): "Patience!" while the hand is still up
  HELM: S.fix + .1,                                // the hand up to the helmet's brim (9 frames), pushed straight, down: in the insert after "Fix your helmets!" (round 02)
  SHOVE: S.shove + 1.6,                            // the captain's hand lands on the straggler's back: he lurches into his place on that frame
  FIST: FIST_AT,                                   // Zoltan's fist (cheer: drawn in 6 frames, up at 10, held, down)
  DRUM0: DOUBLE_AT - 7 * P,                        // the first strike: the slow march, the fist up
  DOUBLE: DOUBLE_AT,                               // the first drum doubles on the cut; each drum down the line a beat after the one before
};
E.WAVE2 = E.LINE_SO + 5.85;                        // a second wave, smaller (the hand beside his head), on "Take your time, Chu!"
E.FIST_UP = E.FIST + UP_F / FPS;

// the drums: four, one list of strikes each (humanize: each drummer his own few milliseconds off the beat); the arms are keyed by these lists and the
// sound is placed by them (cineDrum.drummer, playDrums)
export const DRUMMERS = 4;
export const DRUMS = Array.from({ length: DRUMMERS }, (_, i) => {
  const at = E.DOUBLE + i * P, power = i === 0 ? [1.15, 1.05] : [1.05, 1];
  const beat = DR.drumBeats([{ from: E.DRUM0, to: at, bpm: SLOW, power, accent: 4, accentBy: .15 }, { from: at, to: END + .4, bpm: 2 * SLOW, power: 1.05, accent: 4, accentBy: .15 }]);
  return { strikes: DR.humanize(beat, { seed: 41 + 7 * i, spread: .01 }).filter(s => s.t < END + .3), doubles: at, pitch: [1.14, 1.2, 1.25, 1.3][i], pan: [-.25, -.08, .08, .25][i] };
});

const phr = (at, en, zh) => ({ at, en, zh });   // (a line's part: its time from the line's start, as clip 3's)
export const LINES = [
  { id: 'ep4-milo2', who: 'milo', face: 'milo', start: E.LINE_MILO, en: 'They\u2019re tangled in a heap! Charge now, before they form ranks!', zh: '楚军还没列阵，乱成一团！快冲啊！' },
  { id: 'ep4-so2', who: 'sorin', face: 'sorin', start: E.LINE_SO, en: 'Patience! Page eighty-eight: \u201cNever strike an enemy before they straighten their battle lines!\u201d Take your time, Chu! Fix your helmets!', zh: '别急！第八十八页：\u201c不鼓不成列！\u201d楚军慢慢整队，把头盔戴歪的扶正了再开打！',
    parts: [phr(0, 'Patience! Page eighty-eight:', '别急！第八十八页：'), phr(2.3, '\u201cNever strike an enemy before they straighten their battle lines!\u201d', '\u201c不鼓不成列！\u201d'), phr(6.0, 'Take your time, Chu! Fix your helmets!', '楚军慢慢整队，把头盔戴歪的扶正了再开打！')] },
];
