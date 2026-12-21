// Skill test story for film/guides/BODY_ACTING.md (poses, timing, weight, overlap: src/cinema/cineActing.js).
// The reference is outputs/references/pillager-invasion (film/references/pillager-invasion/NOTES.md, read at 30 fps in frames30/); each act is paired
// with one of its shots and plays the same kind of moment with our own figures, at the same frame counts (the moves
// and the cameras are in bodyActingMoves.js). Round 02: no pose is held longer than the reference holds it, and every
// hold ends in a move.
//   Before  (0.0 - 2.4 s)   the line-up as the rig stands by itself: upright, symmetric, still
//   Act I   (2.4 - 7.8 s)   a line-up of five at three heights, shoulder to shoulder, every one with its own stance
//                           and an idle that is never parked; two passes of 2.7 s at ground level -> shot 7 (13.0-15.8 s)
//   Act II  (7.8 - 11.8 s)  round 06: a captain's swing of the sword and his order, from below his knees. The stand (bowed
//                           over the lens, the sword low at his thigh); the arm out with the blade hanging behind it, up in
//                           4 frames, the fist stopping beside his helmet (8.5 s) with the blade still 45 degrees behind;
//                           the hand turns the sword over at an even 15 degrees a frame for 5 frames, through the arm's
//                           line, to a cock 25 degrees past it; held; out to the side; down into both hands (8.93 s); the
//                           crouch; then the blade levelled at the enemy on a straight arm (9.33 s), held 9, swept down;
//                           his men, whole figures at the lower left, answer 7, 11, 16 and 22 frames after the sword is
//                           up, each in his own way; then the men from the front -> shot 16 (34.3-35.6 s, frames 1030-1067)
//   Act III (11.8 - 14.6 s) a heavy runs at the lens until he fills it, three runners spread behind him at their own
//                           phases; then from the side: sprint, a long flat leap of 16 frames (arms wide 6, up 4,
//                           cocked back 4), a slam of 4 frames onto a man who sees it coming and is thrown off his
//                           feet -> shots 17-18 (35.6-38.5 s)
//   Before  (14.6 - 16.6 s) a fall with even timing and an upright body
//   Act IV  (16.6 - 18.9 s) the fall-in: 8 frames of fall opening into an X across the lens, contact, lowest 2 frames
//                           later, a low skid of 10 frames, a rise turning on one foot in 7, the weapon whipped round
//                           in 4, the pose held while cape and plume swing on, then down into a guard
//                           -> shot 23 (44.0-46.0 s)
//   Before  (18.9 - 20.9 s) an overhead blow with even timing and an upright body
//   Act V   (20.9 - 24.3 s) one shot: a thrust the board stops, then a two-handed raise of 9 frames held 5 over the
//                           shoulder and a 3-frame strike onto a shield, pressed 10 frames, torn away into a guard;
//                           the camera comes round to her face -> shot 19 (38.5-40.5 s)
//   Before  (25.3 - 27.1 s) round 05: the user's two examples as round 03 played them: the sword at the sky on an elbow
//                           bent 62 degrees, a thrust on an elbow bent 83 with the blade 45 degrees off the forearm
//   Act VI  (27.1 - 36.1 s) arms, as a scene (round 05; the user's note: "the elbow is always bent at the same degree"):
//                           a drill in the yard, a sergeant and a recruit, five shots. The salute: the sword at the sky on
//                           a straight arm, arm and blade one line on the frame the fist stops (round 06). The answer: a beckon at
//                           a gesture's rate -> shot 7 (frames 440-452). The thrust: cocked, straight in 3 frames, held 8,
//                           recovered, the other giving ground -> shot 22 (frames 1295-1316). The two-handed lift: both
//                           arms long at the top for 5 frames -> shot 19 (frames 1186-1193). The shove on a straight arm
//                           and the grab, the fist staying while the elbow folds: the reference has neither. The film
//                           fades over its last 1.2 s while the two go on struggling
//                           (round 08: the film no longer ends there, so that fade is gone; the cut to Act VII is a cut)
//   Act VII (36.1 - 49.2 s) round 08: the basics that the sword-fight rework of 2026-11-27 put into cineActing.js, each on
//                           its own (bodyActingBasics.js): a POINT beside a CUT on one cane (the cut's contact at a fifth);
//                           four cuts in four planes with no guard between; a lean, a turn and a step out of the way of
//                           a mace; a duck, a step in and a kick, and the kicked man's answer on the contact frame;
//                           BEFORE: a body thrown by a blade as Act III throws one; then down where he stands, folded,
//                           and over backwards. The references are the two fights of the sword-fight skill
//                           (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md)
/** Act VII's shots, in frames (30 a second), in order: bodyActingBasics.js cuts the act by these. */
export const BASICS_FRAMES = { point: 80, chain: 50, dodge: 70, kick: 54, thrown: 32, fold: 38, knees: 70 };
const B7 = (() => { const at = {}; let n = 0; for (const [k, len] of Object.entries(BASICS_FRAMES)) { at[k] = 36.1 + n / 30; n += len; } at.finish = 36.1 + n / 30; return at; })();
// (`end` is where Act VI ends and stays 36.1: Act V's lens and the strings are written to it. The film ends at `finish`.)
export const T = { lineBefore: 0, line: 2.4, line2: 5.1, command: 7.8, command2: 10.2, run: 11.8, run2: 12.8, fallBefore: 14.6, fall: 16.6, blowBefore: 18.9, blow: 20.9, armsBefore: 25.3, arms: 27.1, end: 36.1, basics: 36.1, finish: B7.finish };
export const BODY_ACTING_STORY = {
  id: 'skilltest-body-acting',
  title: '身段',
  englishTitle: 'WEIGHT AND TIMING',
  tagline: 'Pose · Anticipation · Strike · Hold',
  brand: 'BLOCKYLAND PICTURES  ·  BODY ACTING SKILL TEST',
  duration: T.finish,
  fps: 30,
  posterTime: 17.9,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: T.lineBefore + .1, to: T.line - .05, kind: 'before', text: 'BEFORE · the rig standing by itself: upright, symmetric, still' },
    { from: T.line + .1, to: T.command - .1, kind: 'after', text: 'I · A line-up: five stances at three heights, five idles, nobody parked, nobody in step · ref shot 7 (13.0-15.8 s)' },
    // (the Theater makes its chapter marks from these labels, one for each that starts 4 s or more after the last: this one is the swing's)
    { from: T.command, to: T.command + 1.5, text: 'II · The swing: the blade behind the travelling arm, the fist stops beside the helmet, the hand turns the sword over at an even rate to a cock, down into both hands · ref shot 16 (frames 1030-1061)' },
    { from: T.command + 1.55, to: T.run - .1, text: 'II · The order: out of the crouch the blade is levelled on a straight arm, arm and blade one line as the fist stops; four men, four answers, 7-22 frames after the sword is up' },
    { from: T.run + .1, to: T.fallBefore - .1, text: 'III · Run at the lens; a long flat leap of 16 frames: arms wide 6, up 4, cocked 4, slam 4 onto a man who saw it coming · ref shots 17-18 (35.6-38.5 s)' },
    { from: T.fallBefore + .1, to: T.fall - .05, kind: 'before', text: 'BEFORE · a fall with even timing and an upright body' },
    { from: T.fall + .1, to: T.blowBefore - .1, kind: 'after', text: 'IV · Fall-in: an X that opens, squash in 2 frames, low skid 10, rise turning 7, whip 4, a pose that goes on moving, then a guard · ref shot 23 (44.0-46.0 s)' },
    { from: T.blowBefore + .1, to: T.blow - .05, kind: 'before', text: 'BEFORE · a blow with even timing and an upright body' },
    // (the user, 2026-11-26: this label ran to T.arms and stood over the "before" arms, so the bent elbow read as Act V's)
    { from: T.blow + .1, to: T.armsBefore - .1, kind: 'after', text: 'V · One shot: a thrust on a straight arm, raise 9 frames, held 5, strike 3 onto the shield, pressed 10, torn away · ref shot 19 (38.5-40.5 s)' },
    { from: T.armsBefore + .05, to: T.arms - .05, kind: 'before', text: 'BEFORE · the two arms the user pointed at, as round 03 played them: the sword at the sky on an elbow bent 62°, a thrust on an elbow bent 83° with the blade 45° off the forearm' },
    { from: T.arms + .05, to: T.arms + 1.65, kind: 'after', text: 'VI · Arms · The salute: the sword at the sky on a straight arm, arm and blade one line on the frame the fist stops; the free arm 5 frames later' },
    { from: T.arms + 1.75, to: T.arms + 2.75, kind: 'after', text: 'VI · The answer: a beckon at a gesture\'s rate, out in 11 frames, curled back in 9 · ref shot 7 (frames 440-452)' },
    { from: T.arms + 2.85, to: T.arms + 4.5, kind: 'after', text: 'VI · The thrust: cocked 105°, the point on its line, straight in 3 frames, held 8, recovered; he gives ground · ref shot 22 (frames 1295-1316)' },
    { from: T.arms + 4.6, to: T.arms + 5.95, kind: 'after', text: 'VI · The two-handed lift: both arms long at the top for 5 frames, the elbows first on the way down · ref shot 19 (frames 1186-1193)' },
    { from: T.arms + 6.05, to: T.end - .1, kind: 'after', text: 'VI · A shove on a straight arm (120° to 5° in 3 frames), then a grab: the fist stays, the elbow folds as he steps in · no ref shot' },
    // Act VII (round 08). No two of these are up together, and the one stretch that shows the older way is badged BEFORE.
    { from: B7.point + .05, to: B7.point + 1.25, text: 'VII · Basics · A POINT: the thrust on a straight arm, the blade in its line, the point ON the cane, held 10 frames' },
    { from: B7.point + 1.3, to: B7.chain - .05, text: 'VII · A CUT on the same cane, its contact shown at a fifth: the MIDDLE of the blade meets it, edge first, the point half a blade past it; then on through · swing()' },
    { from: B7.chain + .05, to: B7.dodge - .05, text: 'VII · Four cuts in four planes, 7 frames apart, no guard between: level, backhand, rising, diagonal; the far side of each is the wind-up of the next · chain()' },
    { from: B7.dodge + .05, to: B7.kick - .05, text: 'VII · Out of the way of a mace: a lean, a turn off the line, a step back; each starts on the first frame of the strike, none before · dodge()' },
    { from: B7.kick + .05, to: B7.thrown - .05, text: 'VII · A duck, a step in, a kick: the standing foot stays on the ground; the man kicked does not move until the sole is on him · kick(), answer' },
    { from: B7.thrown + .05, to: B7.fold - .05, kind: 'before', text: 'BEFORE · a body THROWN by a blade, as Act III throws one: a metre and a half, his feet off the ground. A blade does not throw a body' },
    { from: B7.fold + .05, to: B7.knees - .05, kind: 'after', text: 'VII · Down where he stands: folded over the blow, what he held dropped, flat 14 frames after it, no frame in the air · collapse()' },
    { from: B7.knees + .05, to: B7.finish - .1, kind: 'after', text: 'VII · ... or a stumbled step and over backwards, flat 13 frames after the blow: within one body height of where he stood; the first man lies where he fell' },
  ],
  moral: { zh: '', en: '' },
};
