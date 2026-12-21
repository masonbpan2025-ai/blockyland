// Skill test story for film/guides/CAMERA_SHOTS.md (the shot grammar of src/cinema/cineShots.js, exported by
// cineCamera.js). The reference is outputs/references/pillager-invasion (film/references/pillager-invasion/NOTES.md; read at 30 fps in frames30/ and
// measured on full-size frames: the guide's section 10). Sixteen shots in 22.6 s, cut at the reference's pace (median
// 1.2 s; three holds of 2.4 s or more; four flashes of 9 frames), each paired with one of its shots and filmed the
// way that shot is: the same size, lens height, tilt, move and length, with our own company on our own field.
//   1  the watch        2.6 s   a two-shot from under the chins, a push of 9% a second, focus pulled from her to him
//                               in 12 frames, and only then he looks up                      -> shot 1 (0.67-4.5 s)
//   2  the line         2.8 s   a line-up from below the knee, level, whole figures 67% of the height, a dolly of
//                               11.6% of the width a second                                  -> shot 7 (12.97-15.8 s)
//   3  the company      2.3 s   from above the heads, a crane                                -> shot 8 (15.8-19.6 s)
//   4  the order        1.3 s   a low hero: from his knee, the sword inside the picture      -> shot 16 (34.33-35.6 s)
//   5  the answer       0.8 s   his men, low, tilted, the lens passing along them            -> shot 14 (32.07-33.17 s)
//   6  the charge       1.6 s   a whip-pan cut: opens smeared, settles in 11 frames, runners pass the lens -> shot 3 (8.1-10.1 s)
//   7  beside them      2.5 s   a close-up tilted 10 degrees for 16 frames, a 5-frame whip out, then travelling with
//                               the charge from the knee, posts passing the lens             -> shots 11-12 (24.73-28.9 s)
//   8  in front         1.2 s   ground level ahead of the front rank                         -> shot 13 (30.87-32.07 s)
//   9  at the lens      1.07 s  a run at a lens on the ground, 11 degrees over, to 86%       -> shot 17 (35.6-36.67 s)
//  10  the blow         2.07 s  one shot: round her 66 degrees in 10 frames, out to a ground-level wide for the raise
//                               (the whole blade in the picture), in on the 3-frame strike   -> shot 19 (38.47-40.53 s)
//  11  the heavy        1.2 s   a hard cut, then a snap zoom of 15% in 2 frames              -> shot 27 (48.4-49.83 s)
//  12-15 four flashes   9 frames each, one action each that ends on the cut                  -> shots 31-34 (54.03-55.23 s)
//  A1-A4 the archer (round 02, the user's request): Galen draws on an armoured Haldor 18 m off. The lens goes in while he
//                       pulls (10 frames at full draw, the release on the 11th, the cut 5 frames after it); the wide
//                       takes the scene back to the release and runs it at 1/18 to 1/12 for 53 frames (the archer 62%
//                       of the height in the left third, focus going to the arrow, sparks hanging in the air); the lens
//                       pulls out to show where the arrow is going; the arrow arrives at full speed -> shot 35 (55.23-57.47 s)
//  16  the scout        2.0 s   a close-up, tilted, pushing in (until round 03 its last 0.8 s was the film's fade)              -> shot 11 (24.73-25.27 s)
//  F   the fight act (round 03, 2026-11-27; cameraShotsFight.js): what the sword-fight rework put into the camera modules, each on its
//                       own. One exchange of four blows between the scout and the shield-bearer, filmed for comparison: a two-shot
//                       three-quarter with the look's own lens and under twoSharp; the exchange at the battle pace with a 2-frame
//                       stop on every contact, then at FIGHT_PACE with no stop on steel (fightTier) and slow motion on the blow that
//                       decides (finisherSlowMo); a blade laid across a board from the side, over the sword shoulder, and from the
//                       side it points to; a whip between two set-ups smeared on its own frames only (whipSmear). Its references are
//                       the two fights of the sword-fight skill (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md)
//  G-H the attack act (round 04, 2026-11-30; cameraShotsAttack.js): CAMERA_SHOTS.md section 21, "an attack among many: at most five
//                       in focus, the camera shows the effect". The magic-vfx test's lightning attack and its fireball attack, each
//                       staged again the way Tricky Trials films a blast (outputs/references/tricky-trials/frames30/, TT):
//                       G  the witch's staff (one figure, the lens in and under); the bolt among five archers: the lens tilts down
//                          with the stroke, the strike at a quarter speed, every man thrown or knocked out of the picture, the lens
//                          holds on the scorched ground                                              -> TT 1:57.633-1:59.433
//                       H  the fire thrown (one figure); the lens travels with the fireball; the burst white; 1.9 s of slow motion
//                          on one face, low and tilted, his sword and board leaving his hands; a smeared push-in back to speed;
//                          the landing at full speed                                                 -> TT 1:37.733-1:41.967
// Shots 1-15 are at round 01's times (the archer's act is after them), so its review's frame numbers still hold.
// ?camera=plain is the control: the same action from eye level, level and locked, one long shot per staging. The camera
// check must find it.
import { sequence } from '../cineShots.js';
import { archerShotTimes } from '../cineArcherShot.js';

/** The archer's act: how far the arrow flies and how fast; its shots' lengths come from these (archerShotTimes). */
export const ARCHER = { distance: 18, speed: 55 };
const ARCH = archerShotTimes({ at: 0, ...ARCHER }).shots;

export const FPS = 30;
/** The fight act's shots (round 03, cameraShotsFight.js), in frames, in order: it comes after shot 16 and is cut by these. */
// (the whip comes second: last, as it was in the first build, it lay under the film's fade-out. The last shot is 36 frames longer than its blow needs: the fade is over those)
export const FIGHT_FRAMES = { two1: 32, two2: 32, whip1: 12, whip2: 28, battle1: 45, battle2: 49, fight1: 13, fight2: 13, fight3: 16, fight4: 18, fight5: 42, board1: 24, board2: 24, board3: 62 };
/** The attack act's shots (round 04, cameraShotsAttack.js), in frames, in order: it comes after the fight act and is cut by these.
 *  (throw: the release is its 20th frame and the cut 4 after it; follow: the 26 frames left of the fire's flight and 4 of its burst; slow: 56
 *  frames of slow motion and 6 back to speed; land: 36 frames longer than the landing needs: the film's fade is over those.) */
export const ATTACK_FRAMES = { staff: 44, strike: 72, throw: 24, follow: 30, slow: 62, land: 68 };
export const CUT = sequence(0, [
  { frames: 78, id: 'watch', scene: 'watch', name: '1 The watch: a hold that pushes in, a rack focus', ref: 'ref shot 1 (0.67-4.5 s)', what: 'A hold is never still: push in 9% a second; focus pulled from her to him in 12 frames, then he looks up' },
  { frames: 84, id: 'line', scene: 'muster', name: '2 The line: from below the knee, a dolly', ref: 'ref shot 7 (12.97-15.8 s)', what: 'A line-up: the lens below the knee, level, whole figures 67% of the height, a dolly of 11.6% of the width a second' },
  { frames: 69, id: 'crowd', scene: 'muster', name: '3 The company: from above, a crane', ref: 'ref shot 8 (15.8-19.6 s)', what: 'A crowd from above the heads, craning: the slowest camera of the reference still moves 2.5% a second' },
  { frames: 39, id: 'hero', scene: 'order', name: '4 The order: a low hero', ref: 'ref shot 16 (34.33-35.6 s)', what: 'A low hero: the lens at his knee, the body over a frame high, the sword inside the picture' },
  { frames: 24, id: 'answer', scene: 'order', name: '5 The answer: low and tilted', ref: 'ref shot 14 (32.07-33.17 s)', what: 'His men from below, the lens passing along them' },
  { frames: 48, id: 'whip', scene: 'charge', name: '6 The charge: a whip-pan cut', ref: 'ref shot 3 (8.1-10.1 s)', what: 'A whip-pan cut: the cut on the first frame of the whip, settled in 11; runners pass the lens' },
  { frames: 75, id: 'travel', scene: 'charge', name: '7 Beside them: a close-up, a whip, travelling', ref: 'ref shots 11-12 (24.73-28.9 s)', what: 'A close-up tilted 10 degrees for 16 frames, a 5-frame whip out, then travelling with the charge from the knee' },
  { frames: 36, id: 'inside', scene: 'charge', name: '8 In front of the front rank', ref: 'ref shot 13 (30.87-32.07 s)', what: 'Ground level ahead of the charge: the front rank fills the frame' },
  { frames: 32, id: 'atLens', scene: 'charge', name: '9 A run at the lens', ref: 'ref shot 17 (35.6-36.67 s)', what: 'A run at a lens on the ground, 11 degrees over: he grows to 86% of the height' },
  { frames: 62, id: 'duel', scene: 'duel', name: '10 The blow: one shot round it', ref: 'ref shot 19 (38.47-40.53 s)', what: 'One shot: round her 66 degrees in 10 frames, out for the raise with the whole blade in the picture, in on the strike' },
  { frames: 36, id: 'snap', scene: 'gang', name: '11 The heavy: a snap zoom', ref: 'ref shot 27 (48.4-49.83 s)', what: 'A hard cut, 10 frames, then a snap zoom of 15% in 2 frames' },
  { frames: 9, id: 'flashA', scene: 'flashA', name: '12 Flash: the sword up', ref: 'ref shots 31-34 (54.03-55.23 s)', what: 'A flash montage: four shots of 9 frames, one action each, ending on the cut' },
  { frames: 9, id: 'flashB', scene: 'flashB', name: '13 Flash: the mace down', ref: 'ref shots 31-34 (54.03-55.23 s)', what: 'A flash montage: four shots of 9 frames, one action each, ending on the cut' },
  { frames: 9, id: 'flashC', scene: 'flashC', name: '14 Flash: the thrust', ref: 'ref shots 31-34 (54.03-55.23 s)', what: 'A flash montage: four shots of 9 frames, one action each, ending on the cut' },
  { frames: 9, id: 'flashD', scene: 'flashD', name: '15 Flash: the shield up', ref: 'ref shots 31-34 (54.03-55.23 s)', what: 'A flash montage: four shots of 9 frames, one action each, ending on the cut' },
  { frames: 36, id: 'aim', scene: 'archer', name: 'A1 The archer and his mark', ref: 'ref shot 35 (55.23-57.47 s); the establishing shot is ours', what: 'Over the archer to what he will shoot: the target on screen before the release' },
  { frames: ARCH[0].frames, id: 'draw', scene: 'archer', name: 'A2 The draw: the lens goes in as he pulls', ref: 'ref shot 35, close-up (55.23-55.73 s)', what: 'The lens goes in on bow hand, arrow and eye while he pulls; 10 frames at full draw, the release on the 11th, the cut 5 frames after' },
  { frames: ARCH[1].frames, id: 'loose', scene: 'archer', name: 'A3 The release again, slow; the lens pulls out', ref: 'ref shot 35, wide (55.73-57.47 s)', what: 'Back to the release at 1/18 to 1/12 speed for 53 frames, focus to the arrow; then the lens pulls out to where it is going' },
  { frames: ARCH[2].frames, id: 'hit', scene: 'archer', name: 'A4 The arrow arrives', ref: 'ours: the reference never shows the target', what: 'Cut 2 frames before it lands: full speed, a hit-stop of 3 frames, the lens kicked along the arrow' },
  { frames: 60, id: 'last', scene: 'last', name: '16 The scout: a close-up, tilted', ref: 'ref shot 11 (24.73-25.27 s)', what: 'A close-up from the chest, tilted 10 degrees, pushing in 8% a second' },
], { fps: FPS });
/** Each shot's start by its id, and the film's end. */
const FIGHT_AT = (() => { const at = {}; let n = 0; for (const [k, len] of Object.entries(FIGHT_FRAMES)) { at[k] = CUT.end + n / FPS; n += len; } at.finish = CUT.end + n / FPS; return at; })();
const ATTACK_AT = (() => { const at = {}; let n = 0; for (const [k, len] of Object.entries(ATTACK_FRAMES)) { at[k] = FIGHT_AT.finish + n / FPS; n += len; } at.close = FIGHT_AT.finish + n / FPS; return at; })();
// (`end` is where shot 16 ends and stays there: the strings are written to it. The fight act runs from `fight` (the same time) to `finish`;
//  since round 04 the attack act runs from `attack` (the same time as `finish`) to `close`, where the film ends.)
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end, fight: CUT.end, finish: FIGHT_AT.finish, attack: FIGHT_AT.finish, close: ATTACK_AT.close };
/** The fight act's captions: one for each stretch (its shots are 0.4-1.6 s: a caption a shot could not be read), the older way badged BEFORE. */
const FIGHT_LABELS = [
  ['two1', 'two2', 'before', 'BEFORE · a two-shot seen three-quarter with the look’s own lens: it is focused on her and opened up, so his head, a metre nearer, is soft'],
  ['two2', 'whip1', 'after', 'F · The same shot under twoSharp: focused where the two are equally out of focus and stopped down until both are sharp'],
  ['whip1', 'battle1', 'after', 'F · A whip of 6 frames from her face onto him: smeared on the whip’s own frames only; the blow that lands 14 frames later is drawn sharp · fightWhip, whipSmear'],
  ['battle1', 'fight1', 'before', 'BEFORE · the exchange at the battle pace: two shots of 1.5 s, the bodies frozen 2 frames on each of the four contacts'],
  ['fight1', 'board1', 'after', 'F · The same exchange at the fight’s pace: five shots of 0.4-0.6 s (the last 1.4), no stop on steel, slow motion on the blow that decides · FIGHT_PACE, fightTier, finisherSlowMo'],
  ['board1', 'board2', 'before', 'BEFORE · a blade laid across a board, from the side: it lies across the line of the fight, so the lens sees it end-on'],
  ['board2', 'board3', 'before', 'BEFORE · the same blow over the sword shoulder: her back and arm are in front of it'],
  ['board3', 'finish', 'after', 'F · The same blow from the side the blade points to, behind her and 40 degrees off the line: the whole blade across the board'],
].map(([a, b, kind, text]) => ({ from: FIGHT_AT[a] + .03, to: FIGHT_AT[b] - (b === 'finish' ? .1 : .03), kind, text }));
/** The attack act's captions: one for each scene (its shots are 0.8-2.4 s: a caption a shot could not be read). No badge: nothing here is a "before". */
const ATTACK_LABELS = [
  ['staff', 'throw', 'G · An attack among many (section 21): lightning. The witch alone; then five archers, the lens up at the bolt (a quarter speed), down with it, every man thrown out of the picture, the scorched ground · ref Tricky Trials 1:57.6-1:59.4'],
  ['throw', 'close', 'H · An attack among many: fire. The lens travels with the fireball; the burst white; slow motion on ONE face, low and tilted, his sword and board leaving his hands; a smeared push-in; the landing at full speed · ref Tricky Trials 1:37.7-1:42.0'],
].map(([a, b, text]) => ({ from: ATTACK_AT[a] + .03, to: ATTACK_AT[b] - (b === 'close' ? .1 : .03), text }));
const endOf = i => CUT[i + 1]?.at ?? CUT.end;

export const CAMERA_SHOTS_STORY = {
  id: 'skilltest-camera-shots',
  title: '镜头',
  englishTitle: 'THE LENS GOES WITH THEM',
  tagline: 'Low · Tilted · Travelling · Never still',
  brand: 'BLOCKYLAND PICTURES  ·  CAMERA SHOTS SKILL TEST',
  duration: ATTACK_AT.close,
  fps: FPS,
  posterTime: T.hero + .9,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [...CUT.map((s, i) => ({ from: s.at + .02, to: endOf(i) - .02, text: `${s.what} · ${s.ref}` })), ...FIGHT_LABELS, ...ATTACK_LABELS],
  moral: { zh: '', en: '' },
};
