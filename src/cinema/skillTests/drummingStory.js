// The drumming skill test (film/guides/DRUMMING.md; film/guides/tests/DRUMMING/STORY.md): the cut list, the beats and
// the labels. Four acts and a before/after on one field: a corps of four war drums, a covered great drum in its middle,
// a warden behind it and his host behind him. Every time here is a time of the sound (src/cinema/cineDrum.js: one list
// of strikes is the picture's and the sound's); the cuts inside a stretch of drumming fall on a strike.
import { sequence } from '../cineShots.js';

export const FPS = 30;
/** The shots: { frames, scene (its director in drummingMoves.js), act, name }. */
export const CUT = sequence(0, [
  { frames: 90, scene: 'solo', act: 'I', name: 'solo · the drummer and her drum' },
  { frames: 45, scene: 'solo', act: 'I', name: 'solo · the sticks on the skin' },
  { frames: 60, scene: 'solo', act: 'I', name: 'solo · her face' },
  { frames: 75, scene: 'before', act: 'I', name: 'before · sticks that float and land late' },
  { frames: 75, scene: 'after', act: 'I', name: 'after · the same beat, played' },
  { frames: 90, scene: 'march', act: 'II', name: 'the corps before the host · a march' },
  { frames: 50, scene: 'order', act: 'II', name: 'the warden · the order' },
  { frames: 70, scene: 'double', act: 'II', name: 'down the line · doubled' },
  { frames: 60, scene: 'double', act: 'II', name: 'two of them · doubled' },
  { frames: 90, scene: 'fade', act: 'III', name: 'the first drum' },
  { frames: 90, scene: 'fade', act: 'III', name: 'the second drum' },
  { frames: 105, scene: 'fade', act: 'III', name: 'the third drum' },
  { frames: 45, scene: 'fade', act: 'III', name: 'the warden sees it' },
  { frames: 81, scene: 'great', act: 'IV', name: 'the cloth off the great drum' },
  { frames: 93, scene: 'great', act: 'IV', name: 'the warden beats it' },
  { frames: 120, scene: 'answer', act: 'IV', name: 'the drums answer' },
  { frames: 93, scene: 'answer', act: 'IV', name: 'the host' },
], { fps: FPS });
const at = i => CUT[i].at;
/** When things start (s). */
export const AT = { solo: at(0), solo2: at(1), solo3: at(2), before: at(3), after: at(4), march: at(5), order: at(6), double: at(7), double2: at(8), first: at(9), second: at(10), third: at(11), doubt: at(12), rip: at(13), great: at(14), answer: at(15), host: at(16), end: CUT.end };

/**
 * The beats (cineDrum.js drumBeats sections). The solo's first strike is half a second in; the cuts at 3.0, 4.5, 14.5,
 * 16.167, 18.5, 37.3 and 41.3 s are strikes. The doubling: 90 to the minute, then 180, from the strike at 16.167 s.
 */
export const BEATS = {
  solo: { from: AT.solo + .5, to: 6.4, bpm: 120, accent: 8, accentBy: .3 },
  before: { from: AT.before, to: AT.after - .1, bpm: 120 },
  after: { from: AT.after, to: AT.march - .1, bpm: 120 },
  march: { from: AT.march, to: AT.double - .01, bpm: 90 },
  double: { from: AT.double, to: 20.4, bpm: 180, power: 1.1 },
  first: { from: AT.first + .4, to: AT.first + 2.45, bpm: 150, power: [1.15, 1.25] },
  second: { from: AT.second + .4, to: AT.second + 2.45, bpm: 150, power: [1.0, .85] },
  third: { from: AT.third + .4, to: AT.third + 2.7, bpm: 150, power: [.85, .55] },
  // the warden: three strokes alone, then one every 0.8 s; the corps answers with two strikes to each of his
  alone: [AT.great + .7, AT.great + 1.6, AT.great + 2.5],
  lord: { from: AT.answer, to: AT.end - .65, bpm: 75, hands: 'R', power: 1.3 },
  answer: { from: AT.answer, to: AT.end - .65, bpm: 75, power: 1.05, accent: 2, accentBy: .2 },
};
/** What the warden does besides (s): the order's fist; his hand to the cloth; his hand to the mallet. */
export const CUES = { order: AT.order + .55, pull: AT.rip + .3, take: AT.rip + 1.1 };
/** How spent the corps is at a time (0..1): fresh through the first drum, half spent by the second, spent by the third; up again when the great drum speaks. */
export const TIRED = [[0, 0], [AT.first + 2.4, 0], [AT.second, .4], [AT.second + 2.4, .55], [AT.third, .85], [AT.third + 2.5, 1], [BEATS.alone[0], .92], [BEATS.alone[2] + .1, .25], [AT.answer, 0]];
export const tiredAt = (t, more = 0) => { let i = TIRED.findLastIndex(k => t >= k[0]); if (i < 0) return 0; const a = TIRED[i], b = TIRED[Math.min(TIRED.length - 1, i + 1)]; const k = b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 0, v = a[1] + (b[1] - a[1]) * k; return Math.max(0, Math.min(1, v * (1 + more))); };

export const DRUMMING_STORY = {
  id: 'skilltest-drumming',
  title: '战鼓',
  englishTitle: 'THE DRUMS',
  tagline: 'One drummer · A corps · The drums fading · A commander at the drum',
  brand: 'BLOCKYLAND PICTURES  ·  DRUMMING SKILL TEST',
  duration: CUT.end,
  fps: FPS,
  posterTime: AT.answer + 1.62,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: AT.solo + .1, to: AT.solo2 - .05, text: 'I · One drummer, 120 to the minute: a stick in each fist, each stroke on its sound · drummer()' },
    { from: AT.solo2 + .05, to: AT.solo3 - .05, text: 'I · The whip down in the last third, a frame on the skin, the rebound, the slow lift with the wrist cocking' },
    { from: AT.solo3 + .05, to: AT.before - .05, text: 'I · The body plays the beat, the face is set; a shout on the accent · drumFace()' },
    { from: AT.before + .05, to: AT.after - .05, kind: 'before', text: 'BEFORE · The faults the guide names: sticks beside the hands, 4 frames behind the sound, arms swung from the shoulder' },
    { from: AT.after + .05, to: AT.march - .05, kind: 'after', text: 'AFTER · The same beat: in the fist, on the sound, from the elbow and the wrist' },
    { from: AT.march + .1, to: AT.order - .05, text: 'II · A corps before its host, a march at 90: each his own stance, milliseconds apart · humanize()' },
    { from: AT.order + .05, to: AT.double - .05, text: 'II · The warden\'s order' },
    { from: AT.double + .05, to: AT.first - .05, text: 'II · Doubled on the order, 180: lower strokes, the same whip · drumBeats()' },
    { from: AT.first + .1, to: AT.second - .05, text: 'III · The first drum: full strokes, together' },
    { from: AT.second + .05, to: AT.third - .05, text: 'III · The second drum: flatter, lower, the strokes spreading · humanize({ tired: .5 })' },
    { from: AT.third + .05, to: AT.rip - .05, text: 'III · The third drum: late, weak, strokes dropped; bodies sunk, shoulders heaving · tired: 1' },
    { from: AT.rip + .1, to: AT.great - .05, text: 'IV · The cloth torn off the great drum, the mallet taken up · pullCover(), coverPull()' },
    { from: AT.great + .05, to: AT.answer - .05, text: 'IV · The warden beats it himself: one mallet, from over the shoulder · drummer({ mallet })' },
    { from: AT.answer + .05, to: AT.end - .1, text: 'IV · The drums answer as one: two strokes to each of his' },
  ],
  moral: '',
};
