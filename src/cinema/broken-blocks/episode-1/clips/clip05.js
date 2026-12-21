import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 5: the Great Beacon (story beats II.1-II.4): the chapter
// card over the beacon on its tower; the chain of towers to every realm; Old Pell polishing the glass ("Forty years I've
// polished this beacon. Forty years! Never lit it once."); his breath on the glass and his grin in it ("...Lovely shine on
// it, though."); and one picture of him at sunset on his bench, the Citadel's lamps below, his wish and his shame. Built from its
// plan, clip05/ANNOTATED_STORY.md beside this file (PLAN §n below), the movie's ANNOTATED_COMMON.md (COMMON §n) and clip 4,
// whose structure it follows. Never from the old episode (NOTES.md B-01). The faces are untouched.
//
// The summit is the Citadel place's own mountain (CONTINUITY 3.7): the tower (x -85..-79, z -85..-79, platform floor y 44),
// the iron ring (x -83..-81, top y 45) and the beacon block at (-82, 45, -82) (top y 46), the stair on the east face, the
// hut. The clip tiles the movie (NOTES B-08): it starts where clip 4 ends (the avenue, George cut off mid-word; clip 4's
// last sound runs to its last frame, so at most 2.98 s may open this clip: the first voice is at 2.59) and ends on Pell at
// sunset, the feast's music carrying the cut into clip 6 (III.1).
//
// What a frame does (PLAN §6.8): reset (every loose prop hidden); light the scene; Pell; the props he uses (the cloth, the
// breath, the lantern); faces; the lens.
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS as FACE_EMOTIONS } from '../../../cineFaceAct.js';
import { compactCast } from '../../../cineCompact.js';
import { sequence } from '../../../cineShots.js';
import { route } from '../../../cineGait.js';
import { blockTex, blockMaterial } from '../../../claudeStage.js';
import { wavBase64 } from '../../../claudeSound.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mixClip, RECIPES } from './sound.js';
import * as K from './common.js';
import { BLOCKS } from '../../../../blocks.js';
import { gameTerrain, gameAnimals } from '../../../cineGameLand.js';

const PI = Math.PI, FPS = K.FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI;

// ================================================================== the cut, the times, the words (PLAN §4, §6.1, §6.2)
// 1182 frames = 39.4 s, 18 shots (B-14: the first build ran 23.8 s and was too short), by the recordings (public/cinema-broken-g4/audio/manifest.json): n-beacons 7.766 s,
// pell-forty 6.999 s, pell-shine 2.538 s. Every stretch without a meaningful sound under 3 s (PLAN §6.7; measured from the
// bundle by round-01/builder/wordless.mjs).
export const CUT = [
  { id: 'summit', frames: 69, scene: 'peak' },        // II.1: the card over the beacon on its tower
  { id: 'highAbove', frames: 66, scene: 'peak' },     // "High above the Citadel": the tower, its hut and its stair, on the mountain
  { id: 'greatBeacon', frames: 63, scene: 'peak' },   // "stood the Great Beacon,": the glass and its crystal heart in the sun
  { id: 'chainEast', frames: 54, scene: 'peakFar' },     // "linked by stone towers": the chain toward the northern and eastern realms
  { id: 'chainWest', frames: 54, scene: 'peakFar' },     // "to every realm.": the chain toward the sun, west and southwest
  { id: 'chainFar', frames: 66, scene: 'peakFar' },      // the eye runs on along the chain, hill after hill, until the last are specks
  { id: 'ladderUp', frames: 72, scene: 'peak' },      // II.2: up the ladder (it creaks), a hawk's cry he looks up at, onto the ring
  { id: 'roundGlass', frames: 78, scene: 'peak' },    // round the glass, the cloth squeaking on each face
  { id: 'pellPolish', frames: 99, scene: 'peak' },    // "Forty years I've polished this beacon.": Pell polishing in slow circles
  { id: 'fortyYears', frames: 54, scene: 'peak' },    // "Forty years!": proud, up, his chin up
  { id: 'neverLit', frames: 60, scene: 'peak' },      // the comic sigh; "Never lit it once."
  { id: 'stepBack', frames: 36, scene: 'peak' },      // II.3: he steps back, bends in and breathes on the glass's top
  { id: 'rub', frames: 22, scene: 'peak' },           // one more rub over his breath: the squeak
  { id: 'shine', frames: 77, scene: 'peak' },         // "...Lovely shine on it, though.": his grin over the glass
  { id: 'sunDown', frames: 66, scene: 'peakLate' },   // II.4: the sun going down; Pell on his bench, humming
  { id: 'lampsPan', frames: 114, scene: 'peakDusk' }, // the Citadel's lamps coming on below, the feast far off; then along the chain
  { id: 'wish', frames: 66, scene: 'peakDusk' },      // his look along the chain; the wish on his face
  { id: 'shame', frames: 66, scene: 'peakDusk' },     // and the shame at it
]; // 1182 frames = 39.4 s
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// The lines' starts (file starts; each voice's first word a little later: n-beacons 0.29 s, pell-forty 0.08 s, pell-shine
// 0.33 s) and the business's beats, from the lines' own phrases (PLAN §3.4). SHINE and WISH are shot starts (S_ below).
export const E = {
  CARD: [0, 2.6], NARR: 2.30, FORTY: 17.45, SHINE: 26.4333, SUN: 29.0, LAMPS: 31.2, WISH: 35.0,
  CLIMB: [12.4, 14.3], STEPON: [14.3, 15.2], ROUND: [15.2, 17.4], RUNG: [12.55, 13.15, 13.75, 14.35], HAWK: 14.55, ROUNDSTROKE: [15.3, 16.1, 16.9],
  CIRCLE_A: [17.4, 20.75], PRIDE: 20.80, SIGH: [22.25, 23.05], NEVER: 23.12, RESUME: 23.15,
  BACK: [24.50, 25.00], BREATH: [25.15, 25.65], RUB: [25.70, 26.40], BEND: [26.30, 26.75], GRIN: [26.75, 27.50],
  STROKE: [18.03, 19.70, 23.35, 24.15], HUM: 29.35, CHEER1: 32.2, LAUGH1: 33.5, HUM2: 35.2, LAUGH2: 36.7, SHAME: [38.0, 39.4], END: 39.4,
};

export const LINES = [
  { id: 'n-beacons', start: E.NARR, who: 'narrator', en: 'High above the Citadel stood the Great Beacon, linked by stone towers to every realm.',
    zh: '镐京城外的骊山之巅，矗立着大烽火台，一座座石塔将它与各国诸侯相连。',
    parts: [{ at: 0, en: 'High above the Citadel stood the Great Beacon,', zh: '镐京城外的骊山之巅，矗立着大烽火台，' }, { at: 4.43, en: 'linked by stone towers to every realm.', zh: '一座座石塔将它与各国诸侯相连。' }] },
  { id: 'pell-forty', start: E.FORTY, face: 'pell', who: 'pell', en: "Forty years I've polished this beacon. Forty years! Never lit it once.", zh: '我擦这座烽火台擦了四十年。四十年！一次也没点过。',
    parts: [{ at: 0, en: "Forty years I've polished this beacon.", zh: '我擦这座烽火台擦了四十年。' }, { at: 3.35, en: 'Forty years!', zh: '四十年！' }, { at: 5.55, en: 'Never lit it once.', zh: '一次也没点过。' }] },
  { id: 'pell-shine', start: E.SHINE, face: 'pell', who: 'pell', en: '...Lovely shine on it, though.', zh: '……不过擦得可真亮。' },
];

// no fade at either seam (film/README.md, "Making a movie clip by clip"; PLAN D1): a straight cut in from clip 4's avenue
// and a straight cut out into clip 6's East Garden. The chapter card plays over the first picture (E.CARD).
const story = { id: 'broken-blocks-1-clip05', title: '大烽火台', englishTitle: 'The Great Beacon',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 27.4, lines: LINES, labels: [] };

// Sound as data (PLAN §6.7; ANNOTATED_COMMON.md §10), mixed by clips/sound.js. One row a cue. `meaningful`: a story sound
// for the 3-second rule. MIX and the soundtrack are the sound agent's: a row whose recipe does not exist yet (`make` /
// `record` in `what`) is left out of the builder's draft mix. Every time is an event of E or a shot's start in S_.
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
// ---- the music (the sound agent, 2026-12-04; epicSound's plucked strings, a pipe and a hand drum, as notes: `tune` in sound.js).
// Pell's theme: G major, 66 a minute (a beat 0.909 s, four to a bar), the chords G | Em | C | D, a lute's arpeggio under a
// slow melody. The feast's tune is clip 6's III.1 begun far below: D major, 6/8, a dotted beat of 0.575 s (104.3 a minute),
// a lute, a pipe and a hand drum; its bar is 1.15 s and it is laid so that the CUT falls on the downbeat of bar 3 (E.END
// less two bars is its start): clip 6 goes on with bar 3 of the tune below (SOUND.md, "What the music must hand to clip 6").
const BEAT = 60 / 66, BAR = 4 * BEAT, N8 = .575 / 3, B68 = 6 * N8;
const CH = { G: ['G3', 'D4', 'B3'], Em: ['E3', 'B3', 'G3'], C: ['C3', 'G3', 'E3'], D: ['D3', 'A3', 'F#3'] };
const THEME = [['G', [[0, 'B4', 1.5], [1.5, 'A4', .5], [2, 'G4', 2]]], ['Em', [[0, 'E4', 1], [1, 'G4', 1], [2, 'B4', 1.5], [3.5, 'A4', .5]]],
  ['C', [[0, 'G4', 1.5], [1.5, 'E4', .5], [2, 'C5', 2]]], ['D', [[0, 'A4', 1], [1, 'D5', 1], [2, 'F#4', 1], [3, 'A4', 1]]]];
const CAD = 9 * BAR; // the bar line (32.73 s) where the theme closes: its bar 9 starts just after the feast's first note (E.END - 6.9 = 32.5)
const pellNotes = [];
for (let bar = 0; bar * BAR < CAD - .01; bar++) { // (A-05) bar 8 is D, the dominant, so the closing G chord at CAD is a cadence
  const [ch, mel] = bar === 8 ? THEME[3] : THEME[bar % 4], t0 = S_.summit[0] + bar * BAR, [r, f, th] = CH[ch];
  [r, f, th, f, r, f, th, f].forEach((n, k) => pellNotes.push([t0 + k * BEAT / 2, 'pluck', n, 1.6, k % 4 ? -9 : -6]));
  for (const [b, n, l] of mel) pellNotes.push([t0 + b * BEAT, 'pluck', n, 1.8, 0]);
}
for (const [dt, n, l, db] of [[0, 'G3', 3.2, -3], [.04, 'D4', 3.2, -6], [.08, 'B4', 3, -5], [.12, 'G4', 3.4, -2]]) pellNotes.push([CAD + dt, 'pluck', n, l, db]); // the cadence: a rolled G chord that rings out under the feast
// (A-01) the beds and the theme give way 7 dB under each small cloth sound: the three strokes round the glass, the four on the east face, the two rubs
const GIVE = [[E.ROUNDSTROKE[0] - .12, E.ROUNDSTROKE[0] + .5, -7, .08], [E.ROUNDSTROKE[1] - .12, E.ROUNDSTROKE[1] + .5, -7, .08], [E.ROUNDSTROKE[2] - .12, E.ROUNDSTROKE[2] + .5, -7, .08],
  [E.STROKE[0] - .12, E.STROKE[0] + .5, -7, .08], [E.STROKE[1] - .12, E.STROKE[1] + .5, -7, .08], [E.STROKE[2] - .12, E.STROKE[2] + .5, -7, .08], [E.STROKE[3] - .12, E.STROKE[3] + .5, -7, .08],
  [E.RUB[0] - .02, E.RUB[0] + 1.2, -7, .08]];
const FEAST0 = E.END - 6 * B68; // (six bars: the 4-bar tune through, then its bars 1-2, so the cut falls on the downbeat of bar 3)
const FEAST = [ // [eighth in the 4-bar tune, pipe note, eighths]; the lute plays a chord on each dotted beat, the drum beats the dotted beats
  [0, 'D5', 1], [1, 'F#5', 1], [2, 'A5', 1], [3, 'A5', 2], [5, 'F#5', 1], [6, 'E5', 1], [7, 'A5', 1], [8, 'E5', 1], [9, 'C#5', 2], [11, 'E5', 1],
  [12, 'D5', 1], [13, 'G5', 1], [14, 'B5', 1], [15, 'A5', 2], [17, 'G5', 1], [18, 'F#5', 1], [19, 'E5', 1], [20, 'C#5', 1], [21, 'D5', 3]];
const FEAST_CH = [['D3', 'A3', 'F#4'], ['A2', 'E3', 'C#4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']]; // bar 4's second half goes home to D
const feastNotes = [];
for (const rep of [0, 1]) for (const [k, n, l] of FEAST) if (k + rep * 24 < 36) feastNotes.push([FEAST0 + (k + rep * 24) * N8, 'flute', n, l * N8 * .95, -2]);
for (let q = 0; q < 12; q++) {
  const bar = (q >> 1) % 4, half = q & 1, ch = bar === 3 && half ? ['D3', 'A3', 'F#4'] : FEAST_CH[bar], t = FEAST0 + q * 3 * N8;
  ch.forEach((n, i) => feastNotes.push([t + i * .03, 'pluck', n, 1.2, half ? -7 : -4]));
  feastNotes.push([t, 'drum', null, .2, half ? -6 : -2]);
}
export const SOUND = [
  // ---- music (STORY II.1 "plucked strings, a gentle theme for Pell"; II.4: the feast's music carries the cut into III.1)
  { kind: 'MUSIC', recipe: 'tune', from: S_.summit[0], to: CAD + .2, gain: -3, bright: .45, dips: GIVE, notes: pellNotes, what: 'plucked strings, a gentle theme for Pell: G major, 66 a minute, G | Em | C | D, a lute\'s arpeggio under a slow melody (the card, the chain, the ladder, the polishing, the sunset, to the lamps\' cut)' },
  { kind: 'MUSIC', recipe: 'tune', from: E.END - 6.9 /* = FEAST0: six bars of 1.15 s */, to: E.END, gain: -12, lp: 1400, bright: .6, notes: feastNotes, what: 'far below, the faint music of a feast: the III.1 dance tune begun (D major, 6/8, lute, pipe and hand drum, 104 a minute), begun six bars before the cut (bars 1-4, then 1-2), so the cut falls on the downbeat of bar 3' },
  { kind: 'MUSIC', recipe: 'tune', from: E.LAMPS, to: E.LAMPS + 3, gain: -9, bright: .8, notes: [[E.LAMPS + .15, 'pluck', 'G5', 1.2, 0], [E.LAMPS + .475, 'pluck', 'A5', 1.2, -1], [E.LAMPS + .8, 'pluck', 'B5', 1.2, -1], [E.LAMPS + 1.125, 'pluck', 'D6', 1.2, -2], [E.LAMPS + 1.45, 'pluck', 'E6', 1.2, -2], [E.LAMPS + 1.775, 'pluck', 'D6', 1.2, -3], [E.LAMPS + 2.1, 'pluck', 'B5', 1.4, -3], [E.LAMPS + 2.425, 'pluck', 'G5', 1.8, -4]], what: 'the lamps come on in eight groups (E.LAMPS + .15 and every .325 s after): eight soft high plucks of the G pentatonic, one for each, under the theme and the far feast (not a story sound)' },
  // ---- ambience: high wind over rock from the first frame (clip 4 ends in the avenue's wind, so it carries across); a hawk far off
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: S_.lampsPan[0], to: E.END, offset: 2.3, loopAt: 10.4, loopTo: 2.3, xf: .6, lp: 1200, gain: -15, what: 'the far feast as one continuous bed: the court murmur of clip 3 low-passed at 1.2 kHz, from the cut to the lamps to the end (A-02); the laughs and the hurrah ride on it' },
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.summit[0], to: E.END, gain: -6, high: .9, gust: .3, dips: GIVE, what: 'high wind over rock (the summit)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-summit-wind', from: S_.summit[0], to: E.END, offset: .5, loopAt: 15.8, loopTo: 1.5, xf: .8, gain: -11, dips: GIVE, what: 'the wind on the rock, a recording (Seed Audio)' },
  // ---- the story sounds (meaningful; the sound agent). Each take's first loud sample on its event: `offset` is its onset in the take, less 2 ms
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.STROKE[0], offset: 0.150, len: 0.5, fadeIn: .02, fade: .12, hp: 300, gain: 8, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, stroke 1 of 4 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.STROKE[1], offset: 0.450, len: 0.5, fadeIn: .02, fade: .12, hp: 300, gain: 8, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, stroke 2 of 4 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.STROKE[2], offset: 1.900, len: 0.5, fadeIn: .02, fade: .12, hp: 300, gain: 8, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, stroke 3 of 4 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.STROKE[3], offset: 3.100, len: 0.5, fadeIn: .02, fade: .12, hp: 300, gain: 8, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, stroke 4 of 4 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  // ---- B-14 (the longer cut): the ladder, the hawk he looks up at, the cloth round the glass, his hum, the feast's laughter and cheers (takes to make unless named)
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak-2', at: E.RUNG[0], offset: 1.955, len: .45, fadeIn: .004, fade: .12, hp: 120, gain: 0, meaningful: true, who: 'Pell', what: `his boot on the ladder rung, wood taking his weight, rung 1 of 4 (STORY II.2 "up the ladder"; Seed Audio, 10 of 10)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak', at: E.RUNG[0] + .02, offset: 0.05, len: .5, fadeIn: .02, fade: .2, hp: 120, gain: -8, who: 'Pell', what: `the rung's creak under it, rung 1 of 4 (sfx-ladder-creak, the hinge-like creak laid under the step)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak-2', at: E.RUNG[1], offset: 2.815, len: .45, fadeIn: .004, fade: .12, hp: 120, gain: 7, meaningful: true, who: 'Pell', what: `his boot on the ladder rung, wood taking his weight, rung 2 of 4 (STORY II.2 "up the ladder"; Seed Audio, 10 of 10)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak', at: E.RUNG[1] + .02, offset: 0.55, len: .5, fadeIn: .02, fade: .2, hp: 120, gain: -8, who: 'Pell', what: `the rung's creak under it, rung 2 of 4 (sfx-ladder-creak, the hinge-like creak laid under the step)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak-2', at: E.RUNG[2], offset: 3.725, len: .45, fadeIn: .004, fade: .12, hp: 120, gain: 0, meaningful: true, who: 'Pell', what: `his boot on the ladder rung, wood taking his weight, rung 3 of 4 (STORY II.2 "up the ladder"; Seed Audio, 10 of 10)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak', at: E.RUNG[2] + .02, offset: 1.05, len: .5, fadeIn: .02, fade: .2, hp: 120, gain: -8, who: 'Pell', what: `the rung's creak under it, rung 3 of 4 (sfx-ladder-creak, the hinge-like creak laid under the step)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak-2', at: E.RUNG[3], offset: 4.525, len: .45, fadeIn: .004, fade: .12, hp: 120, gain: 0, meaningful: true, who: 'Pell', what: `his boot on the ladder rung, wood taking his weight, rung 4 of 4 (STORY II.2 "up the ladder"; Seed Audio, 10 of 10)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ladder-creak', at: E.RUNG[3] + .02, offset: 1.55, len: .5, fadeIn: .02, fade: .2, hp: 120, gain: -8, who: 'Pell', what: `the rung's creak under it, rung 4 of 4 (sfx-ladder-creak, the hinge-like creak laid under the step)` },
  { kind: 'SFX', recipe: 'takeTone', stem: 'story', take: 'sfx-hawk-7', at: E.HAWK, offset: .018, len: 1.9, fadeIn: .03, fade: .35, hp: 500, lp: 9000, gain: -3, meaningful: true, who: 'a hawk', what: "a hawk's cry high over the summit, which he looks up at (STORY II.2; Seed Audio, a red-tailed hawk's descending scream, 1.5 s; the listener alone: an animal shriek, a raptor or bird of prey; the far hawk at 0.9 s is gone: the critic heard a man saying 'Hi')" },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.ROUNDSTROKE[0], offset: 0.200, len: .45, fadeIn: .02, fade: .12, hp: 300, gain: 8, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, round the glass, face 1 of 3 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.ROUNDSTROKE[1], offset: 0.500, len: .45, fadeIn: .02, fade: .12, hp: 300, gain: 12, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, round the glass, face 2 of 3 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-window-cloth', at: E.ROUNDSTROKE[2], offset: 1.900, len: .45, fadeIn: .02, fade: .12, hp: 300, gain: 11, meaningful: true, who: 'Pell', what: `the cloth rubbing the glass, round the glass, face 3 of 3 (STORY II.2; Seed Audio, sfx-window-cloth: the listener alone, a sweeping stroke of fabric on a hard surface)` },
  { kind: 'SFX', recipe: 'voiceCut', id: 'pell-hum-5', at: E.HUM, len: 2, fade: .3, room: .25, gain: -3, meaningful: true, who: 'Pell', what: 'Pell humming a few slow notes as the sun goes down (a wordless hum in his own voice, Gemini Algenib; the listener: a man humming in contemplation; STORY II.4)' },
  { kind: 'SFX', recipe: 'takeTone', stem: 'story', take: 'sfx-hall-cheer', at: E.CHEER1, offset: 1.2, len: 1.5, fadeIn: .15, fade: .6, lp: 1400, room: .9, gain: -12, meaningful: true, who: 'the feast', what: 'a far hurrah from the feast below (STORY II.4; the first cheer take of the hall, sfx-hall-cheer, its big cheer from 1.2 s: low-passed at 1.4 kHz, a long room; counted for the 3-second rule: B-06, a cry or a laugh counts)' },
  { kind: 'CROWD', recipe: 'crowdVoices', ids: ['court-laugh-1', 'court-laugh-2', 'court-laugh-3'], at: E.LAUGH1, spread: .3, lp: 1200, room: .9, gain: -4, meaningful: true, who: 'the feast', what: "the feast's laughter drifting up from far below: clip 4's court-laugh takes low-passed at 1.8 kHz, with a room (STORY II.4)" },
  { kind: 'SFX', recipe: 'voiceCut', id: 'pell-hum-5', at: E.HUM2, from: 3.72, len: 1.3, fade: .5, room: .25, gain: -2, meaningful: true, who: 'Pell', what: 'his hum again, slower, trailing off as his look goes down the chain (his own voice; STORY II.4)' },
  { kind: 'CROWD', recipe: 'crowdVoices', ids: ['court-laugh-1', 'court-laugh-2', 'court-laugh-3'], at: E.LAUGH2, spread: .3, lp: 1200, room: .9, gain: -4, meaningful: true, who: 'the feast', what: "the feast's laughter drifting up from far below: clip 4's court-laugh takes low-passed at 1.8 kHz, with a room (STORY II.4)" },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-breath-glass', at: E.BREATH[0], offset: .07 - .002, len: E.BREATH[1] - E.BREATH[0], fadeIn: .02, fade: .15, hp: 200, gain: 0, meaningful: true, who: 'Pell', what: 'a long breath on the glass, a soft "haaa", fogging it (STORY II.3; Seed Audio, 10 of 10)' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-glass-rub-3', at: E.RUB[0] + .1, offset: 1.900, len: .5, fadeIn: .02, fade: .12, hp: 300, gain: 5, meaningful: true, who: 'Pell', what: 'the cloth rubbing the fogged glass, one more rub (STORY II.3; Seed Audio, sfx-glass-rub-3)' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-glass-rub-3', at: E.RUB[0] + .55, offset: 4.200, len: .5, rate: 1.1, fadeIn: .02, fade: .12, hp: 300, gain: 3, meaningful: true, who: 'Pell', what: 'the second rub, higher (STORY II.3; Seed Audio, sfx-glass-rub-3)' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-breath-shame', at: E.SHAME[0] + .2, offset: .03 - .002, len: .6, fadeIn: .02, fade: .2, hp: 200, gain: 3, meaningful: true, who: 'Pell', what: 'a small breath out, ashamed, as his eyes drop (STORY II.4; Seed Audio, 10 of 10)' },
];

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
// (B-21, the user at 0:04 of highAbove: "the cloud is not realistic and there are a lot of grey blocks in the background ... use fog to cover objects that are too far away ...
// use the shader in the game"; film/README.md guideline 15.) The background is the game's: its sky shader (Sky, src/sky.js), its fog (overworldFogRange, src/atmosphere.js) and its terrain
// (the generator and biomes, src/world.js), cineGameLand.js. The authored mountain's land and pines (the Citadel place's) are taken out of the blocks; the tower, its stair and the hut stay,
// and a hill of the game's terrain is set under them. The film's sky sphere, box clouds, far hills and ground plane are hidden.
const GROUND_Y = 31; // the top block of the land at the tower's foot (the tower's first course is y 32)
const NATURAL = new Set([BLOCKS.GRASS_BLOCK, BLOCKS.DIRT, BLOCKS.STONE, BLOCKS.SPRUCE_LOG, BLOCKS.SPRUCE_LEAVES, 568]);
function carveSummit(st) {
  const w = st.world;
  for (let x = -144; x < 128; x++) for (let z = -144; z < 128; z++) for (let y = 0; y < 64; y++) { const id = w.getVoxel(x, y, z); if (!id) continue;
    const inSummit = x >= -92 && x <= -68 && z >= -92 && z <= -68, inCity = x >= -34 && z >= -24; // (the tower's, stair's and hut's box; the Citadel's)
    if (NATURAL.has(id) || !(inSummit || inCity)) st.put(x, y, z, 0); } // (what else the authored plain holds, flowers and grass tufts at its height, would float on the game's land) // all the authored ground and the mountain and its pines out (the game's terrain is the land); the tower, stair, hut and the Citadel's own blocks stay
  for (let z = -86; z <= -76; z++) for (const x of [-78, -77]) { let low = -1; for (let y = GROUND_Y + 1; y < 64; y++) if (w.getVoxel(x, y, z)) { low = y; break; } for (let y = GROUND_Y + 1; y < low; y++) st.put(x, y, z, BLOCKS.STONE_BRICKS); } // the stair stands on the land
  for (let x = -77; x <= -73; x++) for (let z = -79; z <= -75; z++) st.put(x, GROUND_Y + 1, z, BLOCKS.DIRT); // the hut's floor
}
const W = await K.buildWorld({ places: ['citadel'], edit: carveSummit });
const { stage } = W, { scene } = stage;
const RENDER_DISTANCE = 16; // chunks: a long view, as a player may choose: the game's fog runs 184-253 m (overworldFogRange(16)); the land and the sky read clearly to the middle distance and fade only at the end
// (B-21 round 2) where the Citadel stands for this clip: far and low on its own bearing (136 degrees), a third of its size (INVENTIONS I-226), on a plain of the game's land
const CITY_S = .42, CITY_AT = { x: -82 + Math.sin(136 * PI / 180) * 232, z: -82 - Math.cos(136 * PI / 180) * 232, y: 16 }, CITY_LOCAL = { x: 46.5, z: 51.5, y: 4 }; // (its centre and its ground surface, in the packed world)
const TERRAIN = gameTerrain(stage, { seed: 1066, biome: 'windswept_forest', source: [100, -72], at: [-82, -82, GROUND_Y], chunks: 16, flat: { inner: 9, outer: 70, drop: 8 }, plains: land => { // the plain is levelled at the lowest height from which the Citadel is seen over the land between (the eye at the summit's 47.5 m, trees 6 m)
    let need = 0; for (const b of [131, 136, 141]) for (let d = 24; d < 215; d += 2) { const a = b * PI / 180, h = land.heightAt(-82 + Math.sin(a) * d, -82 - Math.cos(a) * d) + 6; need = Math.max(need, 47.5 + (h - 47.5) * 232 / d - 3); }
    CITY_AT.y = Math.round(Math.min(46, Math.max(14, need))); return [{ x: CITY_AT.x, z: CITY_AT.z, r: 34, blend: 40, y: CITY_AT.y - 1 }]; }, flora: { r: 105, grass: .2, flowers: .07, seed: 11 } }); // (the plains: the Citadel's site, levelled to its own ground (G0 4: the top block y 3), where its blocks stand)
console.info('clip05 terrain', JSON.stringify(TERRAIN.stats), 'cityY', CITY_AT.y, 'dx dy dz', TERRAIN.dx, TERRAIN.dy, TERRAIN.dz);
for (const o of [stage.sky, stage.mountains, stage.clouds, stage.groundPlane]) if (o) o.visible = false;
for (const h of Object.values(W.horizons ?? {})) for (const o of [h.ground, h.sea, h.clouds, ...(h.rings ?? [])]) if (o) o.visible = false;
scene.traverse(o => { if (/^(the ground of|the sea of|the hills of|far range|clouds)/.test(o.name)) o.visible = false; });
// (the game's sky, fog, shader passes and wind: the shared call K.gameLook, with this clip's sun and wind; no sky of the film's is drawn)
const LOOK = K.gameLook(stage, { renderDistance: RENDER_DISTANCE, wind: 1, sunDirection: t => skySunDir(t) }), SKY = LOOK.sky;
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_II, 'peak');
const rig = createLookRig(stage, { default: 'natural' });
// the game's own sheep and cows, standing on the slopes round the summit (INVENTIONS I-227)
const ANIMALS = (() => { let a = 7; const rnd = () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296, out = [];
  const spots = [[-58, -72], [-52, -66], [-62, -62], [-55, -79], [-66, -68], [-48, -74], [-100, -96], [-96, -104], [-106, -88], [-70, -112], [-82, -116], [-60, -100]]; // (clusters under the highAbove lens, east of the summit, and on the west and north slopes)
  for (let tries = 0; tries < 500 && out.length < 24; tries++) { const sp = spots[tries % spots.length], ang = rnd() * 2 * PI, r = tries < 60 ? rnd() * 8 : 17 + rnd() * 50, x = tries < 60 ? sp[0] + Math.cos(ang) * r : -82 + Math.cos(ang) * r, z = tries < 60 ? sp[1] + Math.sin(ang) * r : -82 + Math.sin(ang) * r, h = TERRAIN.heightAt(x, z);
    if (h < 7 || Math.abs(TERRAIN.heightAt(x + 2.5, z) - h) > 1.1 || Math.abs(TERRAIN.heightAt(x, z + 2.5) - h) > 1.1 || (x > -92 && x < -68 && z > -92 && z < -68)) continue;
    if (out.some(o => Math.hypot(o.x - x, o.z - z) < 7)) continue; out.push({ type: out.length % 3 === 2 ? 'cow' : 'sheep', x, z, ry: rnd() * 2 * PI }); }
  return gameAnimals(stage, TERRAIN, out); })();
const groundTop = (x, z) => TERRAIN.heightAt(x, z); // (the top of the land at a column: the game's terrain's)

// ---- the summit's marks (CONTINUITY 3.7): the beacon block's centre, the ring's edge, the platform and the bench's place
const BEACON = V(-81.5, 45.5, -81.5), RING_TOP = 45, FLOOR = 44;
const PELL_AT = { x: -80.8, z: -81.5 }, PELL_BACK = { x: -80.4, z: -81.5 };
const POLISH_AT = { x: -81.1, z: -80.42 }; // (round-01 fix, F-03: II.2's circles are on the glass's SOUTH face, seen from the south-west: he stands at its east end)
// the bench (INVENTIONS I-206): on the platform's east lane, its back to the ring and the beacon, its front through the
// gap in the east crenels at z -82 (the lane x -80..-79, y 44)
const BENCH = { x: -79.55, z: -81.5, seat: FLOOR + .46 };

// ---- the chain of towers (INVENTIONS I-207; STORY II.1 "the chain of beacon towers, hill after hill, each smaller than the
// last. One line of them runs toward each realm"; the places stand days apart, so no realm is in view, but the chain is):
// one line of smaller stone towers on the land from the summit toward each realm's true bearing, each farther one spaced
// wider, with the game's iron base and a pale glass cap that catches the sun; merged into three meshes
const SUMMIT = V(-82, 0, -82);
const REALM_BEARING = { jin: 2.5, yan: 48, qi: 92, chu: 222, qin: 267 }; // (degrees from the summit, from PLACES' offsets)
const CHAIN_R = [50, 82, 118, 158, 205]; // (B-21: the land runs out to where the game's fog closes, 253 m)
const CHAIN = [];
// (round-01 fix, F-05: each tower stands 10-25 m off its bearing, one side then the other, so a level lens separates them)
for (const [realm, b] of Object.entries(REALM_BEARING)) CHAIN_R.forEach((r, k) => { const a = b * PI / 180, off = (k % 2 ? 1 : -1) * (10 + ((k * 13 + b) % 4) * 5), x = SUMMIT.x + Math.sin(a) * r + Math.cos(a) * off, z = SUMMIT.z - Math.cos(a) * r + Math.sin(a) * off, hh = 0, g = Math.max(...[[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]].map(([i, j]) => groundTop(x + i, z + j))); CHAIN.push({ realm, k, x, z, g, hh, y: g, s: 1 - .04 * k }); });
const chainMeshes = await (async () => {
  const [stoneT, ironT, glassT] = await Promise.all(['stone_bricks.png', 'iron_block.png', 'glass.png'].map(blockTex));
  const geos = { stone: [], iron: [], glass: [] };
  const box = (list, w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); list.push(g); };
  for (const c of CHAIN) { // (the towers stand on the game's land: no hill of boxes under them; a stone foot down into the slope)
    const s = c.s * 2.0; // (a 1.6 m scale makes the tower 8.6 m tall: the summit's own is 12)
    box(geos.stone, 2.7 * s, 6, 2.7 * s, c.x, c.y - 2, c.z); box(geos.stone, 2.6 * s, 4.6 * s, 2.6 * s, c.x, c.y + 2.3 * s, c.z); box(geos.stone, 3.2 * s, .5 * s, 3.2 * s, c.x, c.y + 4.85 * s, c.z);
    box(geos.iron, 1.9 * s, .5 * s, 1.9 * s, c.x, c.y + 5.35 * s, c.z); box(geos.glass, 1.0 * s, 1.0 * s, 1.0 * s, c.x, c.y + 6.1 * s, c.z); }
  const mk = (list, mat, name) => { const m = new T.Mesh(mergeGeometries(list, false), mat); m.name = name; m.castShadow = name !== 'relay towers (hills)'; m.receiveShadow = true; scene.add(m); return m; };
  const gl = blockMaterial(glassT).clone(); if (gl.emissive) { gl.emissive.set(0xffd890); gl.emissiveIntensity = 1.3; } gl.transparent = false; gl.color?.set(0xf4f0d8);
  const hillMat = new T.MeshStandardMaterial({ color: 0x6a8a46, roughness: 1, metalness: 0 });
  return [mk(geos.stone, blockMaterial(stoneT), 'relay towers (stone)'), mk(geos.iron, blockMaterial(ironT), 'relay towers (iron)'), mk(geos.glass, gl, 'relay towers (glass)')];
})();
// ---- Pell's props: the cloth, the breath on the glass, the bench and its lantern
const CLOTH = await (async () => { const g = new T.Group(); scene.add(g);
  const wool = await blockTex('white_wool.png'), m = blockMaterial(wool).clone(); m.color?.set(0xe6d8b8);
  g.add(new T.Mesh(new T.BoxGeometry(.016, .17, .21), m)); return g; })();
const BENCH_MESH = await (async () => { const g = new T.Group(); scene.add(g);
  const planks = await blockTex('spruce_planks.png'), log = await blockTex('spruce_log.png');
  const seat = new T.Mesh(new T.BoxGeometry(.42, .07, 1.5), blockMaterial(planks)); seat.position.y = .43; g.add(seat);
  for (const z of [-.62, .62]) { const leg = new T.Mesh(new T.BoxGeometry(.38, .4, .09), blockMaterial(log)); leg.position.set(0, .2, z); g.add(leg); }
  g.position.set(BENCH.x, FLOOR, BENCH.z); g.rotation.y = 0; return g; })();
// the ladder (INVENTIONS I-218; STORY II.2 "up the ladder"): two spruce rails and six rungs against the ring's east face, by the
// platform's north-east, floor y 44 to the ring's top and past it
const LADDER_X = -79.93, LADDER_Z = -82.8;
const LADDER_MESH = await (async () => { const g = new T.Group(); scene.add(g);
  const planks = await blockTex('spruce_planks.png'), log = await blockTex('spruce_log.png');
  for (const dz of [-.22, .22]) { const rail = new T.Mesh(new T.BoxGeometry(.1, 1.7, .1), blockMaterial(planks)); rail.position.set(0, .85, dz); g.add(rail); }
  for (let i = 0; i < 6; i++) { const rung = new T.Mesh(new T.BoxGeometry(.07, .07, .5), blockMaterial(log)); rung.position.set(.0, .22 + i * .27, 0); g.add(rung); }
  g.position.set(LADDER_X, FLOOR, LADDER_Z); return g; })();
// the Citadel's lamps (INVENTIONS I-219; STORY II.4 "the Citadel's lamps are coming on"): a soft additive glow at each of the 480 lit
// blocks of the Citadel (its yellow window panes, its end rods and its 28 lanterns, found by scanning the world), in eight
// groups of points (eight draws) that come on one after another over the lamps' shot
const LIT = [-20,21,-16,40,27,-15,12,9,61,59,8,35,14,8,43,33,47,-28,33,34,-19,24,7,38,12,8,41,60,8,48,42,8,32,14,8,66,40,9,37,78,17,22,24,27,-17,22,12,-15,50,9,35,15,17,-12,63,8,62,24,17,-13,15,8,54,78,21,-14,52,9,51,59,9,60,43,32,-18,59,9,32,15,27,-18,43,9,43,-20,21,76,0,7,-14,52,8,51,46,22,-15,-2,9,44,26,8,-6,56,9,60,58,12,-16,32,8,-6,23,7,98,12,8,61,46,27,-15,5,8,63,6,9,30,32,7,-15,58,17,-16,36,32,-15,24,27,-13,24,7,28,33,5,82,54,8,46,43,27,-18,37,8,53,45,9,-1,24,32,-13,15,22,-12,5,8,60,40,12,-15,42,8,25,14,8,36,58,7,-16,29,8,-13,-18,12,22,46,7,-15,59,8,32,42,8,55,15,32,-12,40,32,-15,25,37,-28,19,9,38,24,22,-13,12,27,-15,52,8,37,12,12,-15,29,42,-24,-3,9,60,6,8,30,45,9,62,76,30,50,0,9,35,20,8,50,31,8,4,56,8,60,63,9,62,40,8,60,41,8,-6,20,8,28,39,9,25,15,9,-28,45,9,53,24,7,68,-1,8,66,78,12,22,50,8,35,18,8,48,19,34,-21,58,12,-12,25,42,-28,22,27,-15,60,8,51,37,9,30,15,17,-18,29,8,-6,-20,7,20,40,9,60,6,9,33,15,12,-18,43,22,-12,43,7,-12,52,9,48,27,34,-19,12,9,64,39,9,32,78,7,22,2,30,-14,34,7,-17,17,8,59,14,9,26,22,10,79,14,8,-6,37,8,50,43,9,37,-20,30,50,25,5,80,17,8,36,12,9,41,74,21,-14,43,17,-12,4,7,-14,74,17,50,46,32,-15,15,7,-18,39,34,-27,32,12,-15,-2,8,51,12,9,38,50,9,32,1,9,44,76,17,24,-20,21,-12,22,31,77,-2,8,30,-3,8,63,22,17,-15,74,12,50,40,17,-15,18,9,48,33,42,-28,74,17,22,59,9,67,52,9,37,76,12,48,-20,30,22,5,8,46,42,9,55,-3,8,60,2,7,-16,18,22,-15,-4,8,49,39,8,55,36,31,77,0,17,-14,58,7,-12,34,22,-13,4,17,-14,18,7,-15,58,30,-14,36,27,-15,21,34,-19,1,8,51,0,12,-14,-4,9,46,14,8,32,-20,7,52,57,8,54,54,9,65,5,9,46,39,8,25,3,8,35,26,27,-15,40,8,37,17,9,43,60,7,-14,17,9,59,1,8,44,43,9,60,5,9,63,34,27,-13,33,37,-28,33,5,80,26,32,-15,17,9,32,-1,9,58,26,12,-15,18,32,-15,1,9,51,45,9,30,61,4,106,-3,9,63,23,8,-6,57,8,46,39,34,-21,34,27,-17,36,7,-15,38,9,39,20,9,28,25,5,82,12,17,-15,2,12,-12,74,7,50,76,21,76,-20,21,80,54,8,54,52,8,30,32,27,-15,52,8,48,20,8,-6,36,12,-15,14,9,36,13,8,50,57,9,54,34,7,28,34,32,-13,19,8,41,15,12,-12,76,21,-12,45,9,27,2,9,66,20,8,64,29,9,-15,-1,8,58,54,9,62,-18,17,22,0,8,35,2,8,66,20,8,61,2,12,-16,-20,17,20,38,8,39,22,22,-15,-20,17,24,57,9,46,43,9,-22,32,22,-15,-2,8,33,19,9,41,17,9,66,52,9,30,-2,9,51,20,9,61,38,9,62,15,22,-18,15,9,-22,34,7,38,34,17,-13,-18,21,78,78,7,50,43,12,-12,4,12,-14,43,9,-19,39,8,32,42,8,48,12,22,-15,43,22,-18,24,44,-15,30,34,-19,56,12,-14,24,7,48,43,50,-15,55,8,30,2,17,-16,12,8,64,43,27,-12,18,12,-15,42,9,25,78,17,50,54,9,46,43,32,-12,12,7,-15,19,34,-30,34,7,68,2,9,58,2,8,58,38,8,-13,-20,12,48,14,8,59,58,17,-12,60,9,51,-18,17,50,19,8,38,32,17,-15,56,9,67,76,12,52,22,14,79,43,9,66,34,12,-13,20,9,50,0,8,28,34,7,58,26,17,-15,25,47,-28,76,34,-14,15,9,-19,24,17,-17,39,9,55,-20,34,78,-20,7,48,39,34,-24,13,9,50,15,8,48,-18,12,50,3,8,28,43,8,60,76,12,24,40,8,43,-20,17,52,40,9,66,54,8,65,15,50,-15,43,12,-18,-20,12,52,3,9,35,36,14,79,38,8,-6,56,7,-14,76,7,48,15,7,-12,43,9,-28,45,8,62,34,7,48,22,32,-15,24,7,-13,18,27,-15,56,8,67,45,8,50,17,9,36,54,8,62,35,8,-6,-2,9,33,-20,12,20,43,17,-18,18,17,-15,37,8,27,13,9,-1,22,7,-15,42,9,48,-20,7,24,63,9,65,-20,12,24,63,8,65,20,9,64,76,30,22,12,8,38,24,32,-17,34,22,-17,17,8,32,59,8,67,15,32,-18,55,8,37,20,9,-15,23,7,112,26,22,-15,43,7,-18,34,17,-17,37,8,30,45,9,39,43,8,66,5,8,49,76,34,78,60,17,-14,37,9,50,38,9,-15,34,7,-13,56,17,-14,44,8,-6,-18,7,22,27,8,4,54,9,54,42,9,32,78,12,50,43,8,37,76,17,20,74,12,22,76,17,52,-20,17,48,5,9,60,76,12,20,39,9,48,24,34,-19,45,8,30,76,21,80,59,9,35,-4,9,49,35,7,112,76,7,52,78,21,78,34,32,-17,74,7,22,45,8,53,17,8,-6,2,17,-12,76,17,48,45,8,39,76,7,20,59,8,60,46,8,-8,76,21,-16,38,8,62,19,34,-27,39,34,-30,40,7,-15,5,9,49,-2,8,44,74,21,78,14,8,26,17,8,43,36,10,79,15,9,54,35,7,98,12,8,-11,12,8,28,17,8,66,12,8,-8,15,9,48,14,9,32,40,9,43,24,12,-13,39,8,48,14,9,66,43,8,43,2,7,-12,12,9,28,45,9,50,60,12,-14,-4,8,46,-1,9,66,24,12,-17,-5,4,104,14,9,43,24,7,-17,37,9,53,19,34,-24,15,27,-12,45,8,27,-20,34,-14,40,22,-15,12,32,-15,14,9,59,-18,21,-14,-18,7,50,34,12,-17,0,9,28,29,47,-24,-2,9,30,3,9,28,46,8,-11,24,7,58,20,8,-13,40,8,66,46,12,-15,17,9,26,46,17,-15,43,9,-25,37,9,27,50,8,32,36,17,-15,24,22,-17,55,9,37,34,44,-15,55,9,30,15,9,-25,76,7,24,29,37,-24,36,22,-15,18,8,54,36,34,-19,17,8,26,60,9,48,32,32,-15,26,7,-15,18,9,54,6,8,33];
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,226,150,1)'); r.addColorStop(.3, 'rgba(255,184,96,.55)'); r.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
// (round-01 fix, F-01; GUIDELINE section 0, "Places far apart": what is seen from far off is drawn as that, a far light at its true bearing,
// never by bringing the places closer. The summit stands 158 m from the city; the lamps are drawn 300 m out (in front of the hill ring, which stands farther) along the city's bearing (136 degrees,
// the camera's far plane is 700 m) on the dark plain, the city's 3 m lamps scaled to a third of their spread, so they read as lights 1.5-2 km away)
const FAR_B = 136 * PI / 180, FAR_D = 300;
const FAR_X = -82 + Math.sin(FAR_B) * FAR_D, FAR_Z = -82 - Math.cos(FAR_B) * FAR_D;
const LAMP_GLOW = Array.from({ length: 8 }, (_, gI) => { const pos = []; for (let i = gI * 3; i < LIT.length; i += 24) pos.push(LIT[i] + .5, LIT[i + 1] + .5, LIT[i + 2] + .5); // (the Citadel's own lit blocks, where they stand: B-21, the real city at its real distance, in the game's fog)
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const m = new T.Points(geo, new T.PointsMaterial({ map: glowTex, size: 14 * CITY_S * 1.5, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; scene.add(m); return m; });
const LAMP_ON = LAMP_GLOW.map((_, i) => E.LAMPS + .15 + ((i * 5) % 8) / 8 * 2.6);
// the city's own land and water meshes (the merged cells east of x -64) are hidden in the lamps' shot, and a dark plain stands in their place
// the Citadel's own meshes (its land, walls, towers, windows, water), in one group set far off and low at a quarter of its size, standing on the game's land (a plain levelled for it)
const CITY = new T.Group(); CITY.name = 'the Citadel (far)';
const CITY_LAND = scene.children.filter(m => m.isMesh && !/^(relay|look-)/.test(m.name) && m !== stage.sky && (m.geometry.computeBoundingBox(), m.geometry.boundingBox.min.x >= -64 && m.geometry.boundingBox.max.x <= 130 && m.geometry.boundingBox.max.z <= 130 && m.geometry.boundingBox.min.y >= 0));
for (const m of CITY_LAND) CITY.add(m);
CITY.scale.setScalar(CITY_S); CITY.position.set(CITY_AT.x - CITY_S * CITY_LOCAL.x, CITY_AT.y - CITY_S * CITY_LOCAL.y, CITY_AT.z - CITY_S * CITY_LOCAL.z); scene.add(CITY); for (const g of LAMP_GLOW) CITY.add(g); CITY.updateMatrixWorld(true);
const FOG = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.5, 'rgba(240,246,250,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false }));
  m.rotation.x = -PI / 2; m.position.set(-81.5, 46.03, -81.5); m.visible = false; m.renderOrder = 3; scene.add(m); return m; })();

// ================================================================== the cast (COMMON §3): Pell only
const pell = await K.makeFigure('pell', null, { name: 'pell' });
const hide = p => { if (p) p.visible = false; };
hide(pell.props.broom); hide(pell.props.torch);
const LANTERN = pell.props.lantern;
if (LANTERN) { scene.attach(LANTERN); LANTERN.visible = false; LANTERN.traverse(o => { if (o.material?.emissive) { o.material = o.material.clone(); o.material.emissiveIntensity = Math.min(o.material.emissiveIntensity ?? 1, .25); } }); } // (F-06: its glass is not to bloom into a white slab)
// F-06 (the real cause): the lens-facing (east) faces of the beacon ring, x -80, y 44-45, are white blocks lit square-on by the lens's fill and burn to a white slab
// in the low-sun wish shots (a ray from the lens hits them, not the lantern); the world's merged land is darkened there, on those faces only.
scene.children.forEach(o => { if (!o.isMesh || !/^near land/.test(o.name) || !o.geometry?.attributes?.color || !o.geometry?.attributes?.normal) return; const g = o.geometry, P3 = g.attributes.position, N3 = g.attributes.normal, C3 = g.attributes.color;
  const mat = o.matrixWorld; if (Math.abs(mat.elements[12]) + Math.abs(mat.elements[13]) + Math.abs(mat.elements[14]) > 1e-6) return;
  for (let i = 0; i < P3.count; i++) if (N3.getX(i) > .5 && Math.abs(P3.getX(i) + 80) < .02 && P3.getY(i) > 43.98 && P3.getY(i) < 45.02 && P3.getZ(i) > -83.02 && P3.getZ(i) < -79.98) { C3.setXYZ(i, C3.getX(i) * .42, C3.getY(i) * .42, C3.getZ(i) * .42); C3.needsUpdate = true; } });
const people = [pell];
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const fistOf = (fig, side = 'R') => fig['hand' + side].getWorldPosition(new T.Vector3());
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const REST = A.POSES.restStand;
const mk = (x, z, yaw) => ({ x, z, yaw });

// ---- Pell (PLAN §3.5, B-14): up the ladder (hands on the rungs, a boot lifted at each, the rung creaking), onto the ring and
// round the glass (walking, the right hand on each face in turn), the circles on the east face; up proud on "Forty years!"; the
// sigh; the circles slower; one step back, bent over the glass's top, the breath, the rub; bent low to admire himself; and,
// seated on his bench, the sunset, the lamps, the wish and the shame
const P0 = A.addPose(REST, { lean: .05, spine: .05, headPitch: .03, headYaw: 0 });
const idlePell = A.idle(61, { base: P0, energy: .07, kinds: ['adjust', 'glance'] });
const upper = p => { const { footL, footR, hips, x, z, yaw, ...rest } = p; return rest; };
const GLASS_FACE = -80.99, GLASS_C = V(GLASS_FACE, 45.78, -81.5);
const fwdOf = yaw => V(-Math.sin(yaw), 0, -Math.cos(yaw)), sideOf = (yaw, s) => V(s * Math.cos(yaw), 0, -s * Math.sin(yaw)); // s +1 his right, -1 his left
const hipAt = (m, yaw, s) => { const f = fwdOf(yaw), r = sideOf(yaw, s); return V(m.x - .1 * f.x + .27 * r.x, 45.95, m.z - .1 * f.z + .27 * r.z); };
const SOUTH_Z = -80.97;
const circleS = (t, hz, r) => { const a = t * hz * 2 * PI; return V(-81.45 + r * Math.cos(a), 45.78 + .8 * r * Math.sin(a), SOUTH_Z); }; // slow circles on the south face, 0.2 m wide
const topCircle = (t, hz, r = .2) => { const a = t * hz * 2 * PI; return V(-81.5 + r * Math.cos(a), 46.04, -81.5 + r * Math.sin(a)); };
const tuck = (t0, t1, t) => smooth(t0, t0 + .35, t) * (1 - smooth(t1 - .3, t1, t)); // a pulse inside a window
const ROUND_ROUTE = route([[E.STEPON[0], -79.5, LADDER_Z, { yaw: WEST }], [E.STEPON[1], -80.6, -82.6], [lerp(E.ROUND[0], E.ROUND[1], .62), -80.6, -80.8], [E.ROUND[1] - .05, -81.5, -80.6]]);
/** the nearest point of the glass to a place on the ring, the cloth's strokes wandering along the face */
function glassPoint(px, pz, t) { const cx = clamp(px, -82, -81), cz = clamp(pz, -82, -81), eastWest = Math.abs(px - cx) > Math.abs(pz - cz), w = .07 * Math.sin(t * 5);
  return V(cx + (eastWest ? 0 : w), 45.72 + .06 * Math.sin(t * 3.1), cz + (eastWest ? w : 0)); }
const polishYaw = t => t < E.PRIDE - .3 ? .95 : t < E.RESUME ? lerp(.95, 1.4, smooth(E.PRIDE - .3, E.PRIDE + .2, t)) : lerp(1.4, 1.25, smooth(E.RESUME, E.RESUME + .5, t));
function climbFrame(t) {
  const u = clamp((t - E.CLIMB[0]) / (E.CLIMB[1] - E.CLIMB[0])), y = FLOOR + 1.0 * smooth(0, 1, u), sw = Math.sin((t - E.CLIMB[0]) * 2 * PI / 1.2), look = smooth(E.HAWK - .3, E.HAWK, t) * (1 - smooth(E.HAWK + .8, E.HAWK + 1.1, t));
  const pose = { ...upper(idlePell(t)), lean: .1, spine: .04, headPitch: -.2 - .25 * look,
    footL: [-.07, .1, .14 * Math.max(0, -sw)], footR: [.07, .1, .14 * Math.max(0, sw)],
    reachR: [LADDER_X, y + 1.22 + .17 * sw, LADDER_Z + .13, 1], poleR: [.6, -.6, .2], reachL: [LADDER_X, y + 1.22 - .17 * sw, LADDER_Z - .13, 1], poleL: [-.6, -.6, .2] };
  const r0 = A.resolve(pell, mk(-79.5, LADDER_Z, WEST), pose); D.act(pell, r0, t, { ...r0.q, y });
  CLOTH.visible = false; FOG.visible = false;
}
function walkFrame(t) {
  const w = ROUND_ROUTE(t), pose = { ...upper(idlePell(t)), lean: .1, headPitch: .04 }; let h = null;
  if (t >= E.STEPON[1]) { h = glassPoint(w.x, w.z, t); pose.reachR = [h.x, h.y, h.z, 1]; pose.poleR = [.7, -.6, .3]; }
  const r0 = A.resolve(pell, { x: w.x, z: w.z, yaw: w.yaw }, pose); D.act(pell, w, t, { ...r0.q, y: RING_TOP });
  pell.updateMatrixWorld(true); const f = fistOf(pell, 'R');
  CLOTH.visible = true; CLOTH.position.copy(h ?? f); CLOTH.rotation.set(.25 * Math.sin(t * 3.6), 0, .2 * Math.sin(t * 2.2)); CLOTH.updateMatrixWorld(true); FOG.visible = false;
}
/** II.2's polishing (F-03): at the glass's south face, his LEFT hand and the cloth in 0.23 m circles on the face the lens sees; proud on "Forty years!"; the sigh; the slower circles */
function polishFrame(t) {
  const yaw = polishYaw(t), mark = mk(POLISH_AT.x, POLISH_AT.z, yaw);
  const sigh = tuck(E.SIGH[0], E.SIGH[1], t), proud = smooth(E.PRIDE, E.PRIDE + .3, t) * (1 - smooth(E.SIGH[0] - .2, E.SIGH[0], t));
  const bent = t < E.PRIDE ? .22 : t < E.RESUME ? lerp(.22, .0, smooth(E.PRIDE, E.PRIDE + .4, t)) + .1 * smooth(E.SIGH[0], E.SIGH[1], t) : .18;
  const hipL = hipAt(mark, yaw, -1), hipR = hipAt(mark, yaw, 1);
  const hand = t < E.PRIDE ? circleS(t, .6, .23) : t < E.SIGH[0] ? hipL : t < E.RESUME ? hipL.clone().lerp(circleS(E.RESUME, .5, .18), smooth(E.SIGH[1] + .02, E.RESUME, t)) : circleS(t, .5, .18);
  const polishing = t < E.PRIDE || t >= E.RESUME;
  const pose = { ...upper(idlePell(t)), lean: bent - .12 * sigh, spine: .05 + .04 * sigh, headYaw: .16 * Math.sin((t - E.NEVER) * 8) * tuck(E.NEVER, E.NEVER + 1.2, t), headPitch: .03 - .22 * proud + .25 * sigh };
  pose.reachL = [hand.x, hand.y, hand.z, 1]; pose.poleL = [-.7, -.6, .3];
  pose.reachR = [hipR.x, hipR.y, hipR.z, proud]; pose.poleR = [.8, -.2, -.4];
  const r0 = A.resolve(pell, mark, pose); D.act(pell, r0, t, { ...r0.q, y: RING_TOP });
  pell.updateMatrixWorld(true); const f = fistOf(pell, 'L');
  CLOTH.visible = true; CLOTH.position.copy(polishing ? hand : f); CLOTH.position.z += polishing ? .008 : 0; CLOTH.rotation.set(.15 * Math.sin(t * 3.6), PI / 2, .2 * Math.sin(t * 2.2)); CLOTH.updateMatrixWorld(true); FOG.visible = false;
}
/** the right fist's target from the breath to the grin (F-02): over the glass's top for the breath and the rub, then it leaves the glass for his hip so the face is clear */
function handR(t, mark) {
  const hip = hipAt(mark, WEST, 1), k = smooth(E.RUB[0] + .55, E.RUB[0] + .85, t);
  return t < E.BREATH[0] ? hip : topCircle(t, 1.5, .2).lerp(hip, k);
}
/** II.3: the step back, the breath on the glass's top, the rub, the bend to his reflection and the grin: east of the glass, facing west */
function postFrame(t) {
  const mark = mk(lerp(PELL_AT.x, PELL_BACK.x, smooth(E.BACK[0], E.BACK[1], t)), PELL_AT.z, WEST);
  const bent = t < E.BREATH[0] ? .12 : t < E.BEND[0] ? lerp(.12, .4, smooth(E.BREATH[0] - .3, E.BREATH[0] + .3, t)) : lerp(.4, .5, smooth(E.BEND[0], E.BEND[1], t));
  const grinH = smooth(E.GRIN[0], E.GRIN[1], t), p = upper(idlePell(t));
  const pose = { ...p, lean: (p.lean ?? 0) + bent, headPitch: (p.headPitch ?? 0) - .1 * grinH + .1 * smooth(E.BEND[0], E.BEND[1], t), crouch: .06 * smooth(E.BEND[0], E.BEND[1], t) };
  const h = handR(t, mark), polishing = t >= E.RUB[0] && t < E.RUB[0] + .55;
  pose.reachR = [h.x, h.y, h.z, 1]; pose.poleR = [.7, -.6, .3];
  const hipL = hipAt(mark, WEST, -1); pose.reachL = [hipL.x, hipL.y, hipL.z, smooth(E.RUB[0] + .45, E.RUB[0] + .85, t)]; pose.poleL = [-.8, -.2, -.4];
  const r0 = A.resolve(pell, mark, pose); D.act(pell, r0, t, { ...r0.q, y: RING_TOP });
  pell.updateMatrixWorld(true); const f = fistOf(pell, 'R');
  CLOTH.visible = true; CLOTH.position.copy(polishing ? h : f).add(V(polishing ? 0 : -.012, polishing ? .012 : 0, 0)); CLOTH.rotation.set(.25 * Math.sin(t * 3.6), 0, .2 * Math.sin(t * 2.2)); CLOTH.updateMatrixWorld(true);
  // the breath on the glass's top (I-208): it blooms as he breathes out over it, then the cloth wipes it away
  const bloom = smooth(E.BREATH[0] + .1, E.BREATH[0] + .5, t), wipe = smooth(E.RUB[0] + .25, E.RUB[1], t);
  FOG.visible = bloom > .01 && wipe < .99; FOG.material.opacity = .62 * bloom * (1 - wipe); FOG.scale.setScalar(.75 + .3 * bloom);
}
function benchFrame(t) {
  // II.4: seated on the bench, its back to the ring: the sunset, the lamps, the chain, the wish, then the shame
  const yaw = EAST - .55, sit = mk(BENCH.x, BENCH.z, yaw), u = smooth(E.SHAME[0], E.SHAME[0] + .4, t), neck = tuck(E.SHAME[0] + .1, E.SHAME[1], t);
  const back = fwdOf(yaw).multiplyScalar(-1), left = sideOf(yaw, -1);
  const nk = headOf(pell, -.02).add(back.clone().multiplyScalar(.2)).add(left.clone().multiplyScalar(.1));
  const p = upper(idlePell(t));
  const pose = { ...p, lean: .1 + .1 * u, headPitch: .02 + .3 * u, headYaw: -.1 * (1 - u) + .2 * u + .06 * Math.sin((t - E.SHAME[0]) * 11) * neck };
  // (F-09: the hand to the back of his neck is his LEFT, the far side from the lens, so the sleeve does not cross his mouth; the right rests on his knee)
  const lapL = V(BENCH.x + .02, BENCH.seat + .18, BENCH.z - .32), lapR = V(BENCH.x + .02, BENCH.seat + .18, BENCH.z + .32);
  const hl = lapL.clone().lerp(nk, neck);
  pose.reachR = [lapR.x, lapR.y, lapR.z, 1]; pose.poleR = [.6, -.8, .3];
  pose.reachL = [hl.x, hl.y, hl.z, 1]; pose.poleL = [-.9, .2, -.5];
  const r = A.resolve(pell, sit, pose); D.act(pell, r, t, { ...r.q, sit: true, seat: BENCH.seat, y: FLOOR });
  CLOTH.visible = false; FOG.visible = false;
  if (LANTERN) { LANTERN.visible = !globalThis.__scout?.noLantern; LANTERN.position.set(LANTERN_AT.x, FLOOR, LANTERN_AT.z); LANTERN.rotation.set(0, 0, 0); LANTERN.updateMatrixWorld(true); }
}
function pellFrame(t) {
  if (t < E.CLIMB[1]) return climbFrame(t);
  if (t < E.CIRCLE_A[0]) return walkFrame(t);
  if (t < E.BACK[0]) return polishFrame(t);
  if (t < E.SUN) return postFrame(t);
  return benchFrame(t);
}

// ---- faces (PLAN §3.7, §6.4): the acting face by faceScript, built beat by beat (N-29: never suddenly happy): proud on the line, the
// comic sigh, the vanity, the wish and the shame
const acting = Object.fromEntries(people.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const has = n => !!acting[n];
const at = (x, y, z) => () => V(x, y, z);
const glassLook = at(-81.3, 45.75, -81.5), southLook = at(-81.45, 45.8, -80.9), lowLook = at(-82.6, 45.3, -80.2), chainLook = at(213, 41, -30), lampsLook = at(40, 8, 30), meLook = at(-83.5, 46.1, -80.9);
const skyLook = at(-100, 80, -130), ladderLook = at(LADDER_X, 45.6, LADDER_Z);
// F-02: a grin with the eyes open on himself (the 'joy' pose's lids are half closed, which read as a doze); F-09: the wish, the eyes lifting to the chain
const GRIN = { ...FACE_EMOTIONS.joy, lidU: .08, lidL: .12, browY: .5, gazeY: -.12 };
const WISHFACE = { ...FACE_EMOTIONS.calm, lidU: .1, lidL: 0, browY: .4, smile: .3, gazeY: .12, headPitch: .04 };
const beats = [
  ...(has('pell') ? [
    { t: 0, who: 'pell', emotion: 'calm', amount: .4, look: ladderLook },
    { t: E.HAWK - .15, who: 'pell', emotion: 'notice', amount: .4, look: skyLook },                                // the hawk: he looks up at it
    { t: E.HAWK + .9, who: 'pell', emotion: 'smile', amount: .35, look: southLook },                                 // and back to his work, content
    { t: E.FORTY - .3, who: 'pell', emotion: 'smile', amount: .45, look: southLook },
    { t: E.PRIDE - .25, who: 'pell', emotion: 'joy', amount: .55, look: at(-84, 47.6, -80.9) },                  // "Forty years!": proud, the chin up
    { t: E.PRIDE + .85, who: 'pell', emotion: 'smile', amount: .35, look: at(-84, 47.2, -80.9) },                // the pride settling: forty years
    { t: E.SIGH[0] - .3, who: 'pell', emotion: 'neutral', amount: .3, look: lowLook },                         // the breath going out of him
    { t: E.SIGH[0], who: 'pell', emotion: 'grief', amount: .42, look: lowLook },                               // the comic sigh
    { t: E.NEVER, who: 'pell', emotion: 'grief', amount: .3, look: lowLook },
    { t: E.BACK[0] + .1, who: 'pell', emotion: 'notice', amount: .35, look: glassLook },                         // a thought: one more rub
    { t: E.BREATH[0], who: 'pell', emotion: 'neutral', amount: .5, look: glassLook },
    { t: E.RUB[0] + .2, who: 'pell', emotion: 'smile', amount: .3, look: glassLook },
    { t: E.BEND[0] + .2, who: 'pell', emotion: 'smile', amount: .5, look: meLook },                              // sees himself in it
    { t: E.GRIN[0], who: 'pell', emotion: GRIN, amount: .65, look: meLook },                                    // "...Lovely"
    { t: E.SHINE + 1.45, who: 'pell', emotion: GRIN, amount: .95, look: meLook },                                // "shine on it, though.": the grin
    { t: E.SUN, who: 'pell', emotion: 'calm', amount: .5, look: chainLook, snap: true },                         // II.4: the sun going down; he hums
    { t: E.LAMPS - .2, who: 'pell', emotion: 'notice', amount: .3, look: lampsLook },                            // the lamps come on below
    { t: E.LAMPS + 2.2, who: 'pell', emotion: 'thinking', amount: .35, look: chainLook },                        // his look along the chain
    { t: E.WISH, who: 'pell', emotion: WISHFACE, amount: .8, look: chainLook, snap: true },                       // the wish: far, soft
    { t: E.WISH + .9, who: 'pell', emotion: 'thinking', amount: .5, look: chainLook },
    { t: E.SHAME[0] - .7, who: 'pell', emotion: 'grief', amount: .3, look: chainLook },
    { t: E.SHAME[0], who: 'pell', emotion: 'grief', amount: .5, look: at(-79.4, 43.4, -81.0) },                  // and a little shame at it: eyes down
  ] : []),
];
const LINE_FACE = { 'pell-forty': { emotion: 'smile', amount: .5 }, 'pell-shine': { emotion: 'joy', amount: .6 } };
const FACES = faceScript({ cast: acting, opening: Object.fromEntries(Object.keys(acting).map(n => [n, 'calm'])), beats,
  lines: LINES.filter(l => l.face && acting[l.face]).map(l => ({ ...l, ...(LINE_FACE[l.id] ?? { emotion: 'speaking' }) })), duration: story.duration, cuts: CUT_TIMES });

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const scouted = (id, own) => t => { const s = globalThis.__scout?.[id]; if (!s) return own(t);
  return fl([[AT[id], s.p0, s.l0, s.f0], [END[id], s.p1 ?? s.p0, s.l1 ?? s.l0, s.f1 ?? s.f0]])(t); };
const two = (id, p0, l0, f0, p1, l1, f1) => scouted(id, fl([[AT[id], p0, l0, f0], [END[id], p1, l1, f1]]));
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const sharpOn = (cam, atP, fstop) => t => CS.deepLens(cam(t), atP(t), fstop);
const faceAt = (up = .2) => () => headOf(pell, up);
const cams = {};
// A1 summit: low from the west, looking up the tower to the beacon at its top (the card over the sky above it); F-10: a 6 m move, 2.7 m/s
cams.summit = deep(two('summit', [-103, 36, -68], [-81.5, 44, -81.5], 36, [-100.5, 41.5, -69.5], [-81.5, 45.5, -81.5], 31), 12);
// A2 highAbove (F-05): from the mountain's south-east flank, looking up: the hut's roof in front, the tower rising over it, the land falling away
cams.highAbove = deep(two('highAbove', [-62, 51, -40], [-80, 43, -82], 40, [-60, 54, -38], [-80, 44, -82], 36), 14);
// A3 greatBeacon: the glass and its crystal heart in the sun, from the west across the platform
cams.greatBeacon = deep(two('greatBeacon', [-79.0, 46.0, -84.6], [-81.6, 45.7, -81.7], 26, [-78.4, 46.2, -79.4], [-81.6, 45.7, -81.7], 24), 10);
// A4 chainEast (F-05): from high above the tower, the lines to Yan and Qi running away over the plain, tower after tower, each smaller
cams.chainEast = deep(two('chainEast', [-82, 72, -84], [200, 4, -187], 50, [-82, 72, -84], [215, 4, -150], 50), 40);
// A5 chainWest: the lines to Chu and Qin toward the low sun, from the same height
cams.chainWest = deep(two('chainWest', [-82, 72, -80], [-330, 4, 20], 50, [-82, 72, -80], [-340, 4, -40], 50), 40);
// A6 chainFar: a crane rising from the platform's height to 100 m, looking down the line to Qi until the last towers are specks
cams.chainFar = deep(two('chainFar', [-80, 50, -83], [150, 6, -150], 40, [-80, 104, -83], [217, -14, -110], 34), 40);
// II.2 ladderUp (F-04): in profile from the north, through the gap in the tower's north parapet: the boots on the rungs, the hands, headroom for the hawk
cams.ladderUp = sharpOn(two('ladderUp', [-79.6, 49.0, -76.8], [-79.9, 45.5, -82.8], 32, [-79.6, 49.0, -77.2], [-79.9, 46.0, -82.8], 30), faceAt(), 8);
// II.2 roundGlass: high from the south-west: he walks the ring, the cloth on each face, toward the lens
cams.roundGlass = deep(two('roundGlass', [-86.5, 48.4, -78.4], [-81.4, 45.7, -81.4], 34, [-86.2, 48.2, -78.8], [-81.4, 45.7, -81.4], 32), 8);
// B1 pellPolish (F-03): from the south-west: the south face, the cloth circling on it with nothing between, and his face
cams.pellPolish = sharpOn(two('pellPolish', [-84.4, 46.5, -77.6], [-81.3, 45.75, -80.8], 46, [-84.2, 46.4, -77.8], [-81.3, 45.75, -80.8], 42), faceAt(), 8);
// B2 fortyYears: low, looking up: proud, the chin up, turned to the sun
cams.fortyYears = sharpOn(two('fortyYears', [-83.6, 46.1, -79.5], [-81.1, 46.55, -80.45], 26, [-83.5, 46.1, -79.6], [-81.1, 46.6, -80.45], 24), faceAt(), 4);
// B3 neverLit: the sigh and "Never lit it once."
cams.neverLit = sharpOn(two('neverLit', [-83.4, 46.8, -79.0], [-81.1, 46.5, -80.45], 24, [-83.3, 46.75, -79.1], [-81.1, 46.45, -80.45], 22), faceAt(), 4);
// B4 stepBack: from the west and above: the step, the breath
cams.stepBack = deep(two('stepBack', [-84.6, 48.2, -80.4], [-81.0, 45.9, -81.5], 36, [-84.2, 48.0, -80.6], [-81.0, 45.9, -81.5], 33), 8);
// B5 rub: the cloth over the breath on the glass
cams.rub = sharpOn(two('rub', [-84.2, 48.4, -80.6], [-81.4, 46.1, -81.5], 26, [-84.0, 48.2, -80.8], [-81.4, 46.1, -81.5], 24), () => V(-81.4, 46.05, -81.5), 5);
// B6 shine (F-02): beyond the glass, low over its top: his face over it, the hand off the glass, the grin held
cams.shine = sharpOn(two('shine', [-83.4, 46.95, -81.0], [-80.9, 46.47, -81.5], 30, [-83.35, 46.93, -81.02], [-80.9, 46.45, -81.5], 29), faceAt(), 4);
// C0 sunDown (F-07): through the crenel gap, level with the bench, looking west: Pell on his bench, the beacon, the low sun behind him
cams.sunDown = deep(two('sunDown', [-75.6, 45.6, -80.4], [-83.5, 46.3, -81.9], 34, [-76.2, 45.5, -80.5], [-83.5, 46.2, -81.9], 30), 12); // (the lens 1 m north of his line, so the sun's disc stands beside his head, not behind it: the glare no longer washes his face)
// C1 lampsPan (F-01): over his shoulder: from behind his head the city's lamps far away on the dark plain, then the pan along the chain
cams.lampsPan = deep(two('lampsPan', [-86.5, 54, -90.5], [-35, 40, 50], 38, [-86.5, 54, -90.5], [CITY_AT.x, CITY_AT.y + 6, CITY_AT.z], 36), 60); // (round 2b: from 6 m up and back on the north-west, over the land alone: Pell's head, back and the beacon are below the frame) // (a three-quarter from behind and to his left, 2 m back and 2.8 m to the side, so what is seen of his head is the left side: the grey hair, the ear, the cheek, not the bare back plate)
// C2 wish: Pell on his bench at sunset, through the crenel gap
cams.wish = sharpOn(two('wish', [-75.0, 46.0, -81.5], [-79.5, 45.55, -81.5], 24, [-75.4, 45.9, -81.5], [-79.5, 45.5, -81.5], 20), faceAt(), 4);
// C3 shame: closer, from the south-east: the eyes drop, the far hand to his neck
cams.shame = sharpOn(two('shame', [-76.8, 45.5, -79.0], [-79.6, 45.6, -81.5], 20, [-77.0, 45.4, -79.2], [-79.6, 45.5, -81.5], 17), faceAt(), 4);

// ---- the looks: every shot under `natural` (the summit's own sun); the faces exposed with a warm bounce; the wish declares
// Pell's lantern on his bench (the draft's source)
const BOUNCE = (k, color = '#f2c8a8') => ({ bounce: { color, intensity: k, az: 20, el: -8 } });
const LANTERN_AT = { x: BENCH.x, z: BENCH.z + .98 }; // (F-06: .5 m off the iron ring, on the floor at the bench's south end)
const LANTERN_SRC = [{ kind: 'lamp', at: [LANTERN_AT.x, FLOOR + .35, LANTERN_AT.z], color: 0xffa444, intensity: .06, distance: 3 }];
const FACE_SHOTS = new Set(['ladderUp', 'roundGlass', 'pellPolish', 'fortyYears', 'neverLit', 'stepBack', 'rub', 'shine', 'sunDown', 'wish', 'shame']);
const LANTERN_SHOTS = new Set(['sunDown', 'wish', 'shame']);
const lookOf = id => FACE_SHOTS.has(id)
  ? { name: 'natural', subject: pell, expose: true, ...BOUNCE(id === 'wish' || id === 'shame' ? .5 : id === 'sunDown' ? .45 : .5) }
  : { name: 'natural', subject: t => cams[id](t).look };
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id) })));

// ================================================================== a frame (PLAN §6.8)
const LOOSE = [CLOTH, FOG, ...LAMP_GLOW];
function reset() { for (const o of LOOSE) o.visible = false; }
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
const COLOR_KEYS = ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'];
function mixLight(a, b, k) { const o = { ...a }; for (const key of Object.keys(a)) { const x = a[key], y = b[key];
  if (key === 'sun') o.sun = x.map((v, i) => lerp(v, y[i], k)); else if (COLOR_KEYS.includes(key)) o[key] = new T.Color(x).lerp(new T.Color(y), k).getHex(); else if (typeof x === 'number') o[key] = lerp(x, y, k); }
  return o; }
// the sun goes down from the sunDown shot to the lamps: the afternoon's light before it, 0.35 of the way to the dusk at its cut, the dusk at the lamps
const sunK = t => t < E.SUN ? 0 : lerp(.35, 1, smooth(E.SUN, E.LAMPS, t));
const FAR_SHOTS = new Set(['chainEast', 'chainWest', 'chainFar']);
const DUSK = { ...K.LIGHT_II_DUSK, top: 0x5c70a8 }; // (F-12: one dusk end state for the four shots of II.4, a cool sky over the warm horizon)
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;
  const k = sunK(t); rig.off(); K.applyLight(stage, mixLight(K.LIGHT_II, DUSK, k), FAR_SHOTS.has(SHOT_OF(t).id) ? 'peakFar' : k < .3 ? 'peak' : k < .7 ? 'peakLate' : 'peakDusk'); if (SHOT_OF(t).id === 'lampsPan') stage.hemi.intensity *= 1.7; /* (the land seen away from the low sun is lit by the sky: a little more of it) */ // (B-21: the game's fog and sky have the last word: applyLight set the film's own fog colour)
}
const lampsFrame = t => LAMP_GLOW.forEach((g, i) => { const k = smooth(LAMP_ON[i], LAMP_ON[i] + .6, t); g.visible = t >= E.LAMPS - .1 && k > .01; g.material.opacity = k * .75; });
const cityFrame = t => { chainMeshes[2].material.emissiveIntensity = FAR_SHOTS.has(SHOT_OF(t).id) ? 1.3 : .2; };
// (B-21) the game's sky at the film's sun, and the game's fog in the colour the game gives it (the sky's horizon), each frame
// the sky's sun stands where the story has it, lower than the lights' (the game's sky is golden only with the sun near the horizon): 7 degrees in the afternoon, 5 at the sun's going, below the horizon at the lamps
const SKY_SUN_Y = t => lerp(.08, .012, sunK(t));
const skySunDir = t => { const L = mixLight(K.LIGHT_II, DUSK, sunK(t)), y = SKY_SUN_Y(t), v = new T.Vector3(L.sun[0], 0, L.sun[2]).normalize().multiplyScalar(Math.sqrt(1 - y * y)); v.y = y; return v; };
const onPell = t => { cityFrame(t); pellFrame(t); pell.updateMatrixWorld(true); FACES.apply(t, Object.keys(acting), { headShare: .45 }); A.uprightHead(pell); A.uprightInPicture(pell, stage.camera); pell.updateMatrixWorld(true); lampsFrame(t); };
const directors = {
  // (II.1 has no Pell: he is in his hut; he comes up the ladder from the ladder's shot)
  peak: t => { if (t < AT.ladderUp - .01) { pell.visible = false; return; } onPell(t); },
  peakFar: t => { pell.visible = false; cityFrame(t); },
  peakLate: t => onPell(t),
  peakDusk: t => onPell(t),
};

// ================================================================== the chapter card (STORY II.1: "ON SCREEN · II · The Great Beacon · 二 · 大烽火台")
const overlay = (ink, t) => K.chapterCard(ink, t, { at: E.CARD[0], len: E.CARD[1] - E.CARD[0], fade: .4, en: 'II · The Great Beacon', zh: '二 · 大烽火台', band: [.055, .265] });

// ================================================================== sound (ANNOTATED_COMMON.md §10; PLAN §6.7)
// The mix is the sound agent's: clip 1's balance (B-09), exactly the picture's 714 frames; no `open` (straight cuts)
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: 1.0 }, duck: { amb: -6, music: -8 }, ceil: -2.2, lineGain: { 'pell-forty': -1.5, 'pell-shine': -1.5 } };
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES, sound: SOUND.filter(c => RECIPES[c.recipe]), seed: 105, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figure drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, overlay, watch: [] });
K.glareGuard(stage, { greatBeacon: { exposure: 0.75, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: greatBeacon washed white by the Cinema bloom and the exposure; common.js glareGuard)
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES, sound: SOUND,
  debug: { terrain: TERRAIN, sky: SKY, stage, meshed: W.meshed, rig, cams, people, pell, ladder: LADDER_MESH, lamps: LAMP_GLOW, cloth: CLOTH, fog: FOG, chain: CHAIN, bench: BENCH_MESH, groundTop,
    acting: () => Object.keys(acting),
    ndc(t, p) { window.pilot.renderFrame(t); const v = V(...p).project(stage.camera); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360), +v.z.toFixed(3)]; },
    solid: p => !!stage.world?.getVoxel?.(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])),
    ground: (x, z) => groundTop(x, z),
    heads(t) { window.pilot.renderFrame(t); return headOf(pell, 0).toArray().map(v => +v.toFixed(2)); },
    where(t) { window.pilot.renderFrame(t); const r = v => v.toArray().map(x => +x.toFixed(2)); const a = A.armOf(pell, 'R'); return { fistR: r(fistOf(pell)), head: r(headOf(pell, 0)), cloth: r(CLOTH.position), extendR: +a.extend.toFixed(2), elbowR: +a.elbow.toFixed(0) }; } },
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    return { calls, main, triangles }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: [] }); },
});
