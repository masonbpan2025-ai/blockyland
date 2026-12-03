// Skill test story for film/guides/CAMERA_SHOTS.md, sections 20-21: HOW A LARGE GROUP IS FILMED, AND HOW THE LENS GOES
// FROM IT TO A FEW (the user, 2026-11-30: "The key is to not show details on the people and move the camera to create
// the sense of motion to avoid the feeling that some people are idle/oblivious to the surroundings ... Show how you
// switch from large group people view to zoomed in view in each of the test case above following the no more than 5
// people in focus rule"). Four cases, each a short act of two parts: the BIG VIEW (section 21's one exception: everyone
// doing one thing, nobody readable, the lens moving on every frame, short), then THE SWITCH and THE FEW (at most five
// in focus, each acting the moment). Each case uses another switch. The references, read at 30 frames a second:
//   VP  outputs/references/villager-vs-pillager-history/frames30/  13:55.000-14:00.800 (an army standing; a hard cut to one face)
//   FR  outputs/references/fight-reference/frames30/               9:40-9:59 (hosts on the move; the cut to the grass; one man alone)
//   A  a host standing in its layout   VP's shot, frame for frame in its timing: 24 frames along the nearest rank,
//                                      smeared; out and up by frame 43; level by 70; an arc that slows and never stops
//                                      -> A HARD CUT TO ONE FACE (VP 14:00.833) -> the three who lead it: the order
//   B  two hosts rush at each other    FR 9:53.167-9:55.867: high, far, turning all the way, 82 frames
//                                      -> A CUT ON ACTION TO THE GRASS (FR 9:55.900): five runners, each in his own
//                                      room, the hosts a far band; the lens closes; A RUNNER WIPES THE LENS (FR 9:57.9)
//                                      -> one man alone (FR 9:58.0)
//   C  horse chases, the enemy runs    FR 9:46.933-9:48.933: over the riders from behind, overtaking them, down toward
//                                      the men who run -> A WHIP THAT LANDS ON A FACE (whipIn) -> three who run, each
//                                      his own fear, the riders soft and growing behind -> one rider
//   D  a column on the march           VP's arc on a column: high and off the road, the column winding back to the fort
//                                      -> A CRANE DOWN INTO A FEW, ONE SHOT, NO CUT -> the three at its head
import { sequence } from '../cineShots.js';

export const FPS = 30;
/** The shots, in order, in frames. The big views keep their references' lengths (VP 175 frames, after 12 the film fades in over; FR 82 and 61). */
export const LEAD_IN = 12;
export const CUT = sequence(0, [
  { frames: 187, id: 'standArc', scene: 'stand', act: 'A', big: true, name: 'A1 A host standing: a pass along the rank, then up and back in an arc', ref: 'VP 13:55.000-14:00.800' },
  { frames: 40, id: 'standFace', scene: 'stand', act: 'A', name: 'A2 The cut lands on one face', ref: 'VP 14:00.833' },
  { frames: 76, id: 'standThree', scene: 'stand', act: 'A', name: 'A3 The three who lead it: the order', ref: 'FR 9:41.5-9:43.8 (a leader, his host a soft band)' },
  { frames: 82, id: 'rushWide', scene: 'rush', act: 'B', big: true, name: 'B1 Two hosts closing: high, far, turning all the way', ref: 'FR 9:53.167-9:55.867' },
  { frames: 58, id: 'rushGrass', scene: 'rush', act: 'B', name: 'B2 The cut to the grass: five, each in his own room', ref: 'FR 9:55.900-9:57.967' },
  { frames: 36, id: 'rushOne', scene: 'rush', act: 'B', name: 'B3 Behind the wipe: one man alone', ref: 'FR 9:58.000-9:59.167' },
  { frames: 76, id: 'chaseOver', scene: 'chase', act: 'C', big: true, name: 'C1 Horse after a rout: over the riders, overtaking', ref: 'FR 9:46.933-9:48.933' },
  { frames: 78, id: 'chaseFace', scene: 'chase', act: 'C', name: 'C2 A whip that lands on a face; three who run', ref: 'FR 9:48.967 (a cut to three at the lens); whipIn' },
  { frames: 40, id: 'chaseRider', scene: 'chase', act: 'C', name: 'C3 One rider', ref: 'FR 9:41.5 (one, the mass soft behind)' },
  { frames: 204, id: 'marchCrane', scene: 'march', act: 'D', big: true, name: 'D1 A column on the march: one shot from the big view down into three', ref: 'VP 13:57.5-14:00.8 (the arc); the crane down is ours' },
], { fps: FPS });
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
/** Inside D's one shot: the big view until `down`, the crane until `with`, then the three. */
export const MARCH = { down: T.marchCrane + 84 / FPS, with: T.marchCrane + 132 / FPS };

// One caption for each part of an act (a caption a shot could not be read: three of the shots are 1.2-1.4 s).
const L = (from, to, text) => ({ from: from + .03, to: to - .03, text });
export const LABELS = [
  L(T.standArc, T.standFace, 'A · A host standing · THE BIG VIEW: along the nearest rank (smeared), out and up, an arc that never stops · VP 13:55.0-14:00.8'),
  L(T.standFace, T.rushWide, 'A · THE SWITCH: a hard cut to ONE face · then three in focus, the host a soft band · VP 14:00.833'),
  L(T.rushWide, T.rushGrass, 'B · Two hosts rush at each other · THE BIG VIEW: high and far, turning all the way · FR 9:53.167-9:55.867'),
  L(T.rushGrass, T.chaseOver, 'B · THE SWITCH: a cut to the grass, a few runners in open ground; one crosses the lens, then ONE man · FR 9:55.9-9:59.2'),
  L(T.chaseOver, T.chaseFace, 'C · Horse chases, the enemy runs · THE BIG VIEW: over the riders from behind, overtaking them · FR 9:46.933-9:48.933'),
  L(T.chaseFace, T.marchCrane, 'C · THE SWITCH: a whip that lands on a face · three in focus, the riders soft behind · then one rider'),
  L(T.marchCrane, MARCH.down, 'D · A column on the march · THE BIG VIEW: high and off the road, drifting round · VP 13:57.5-14:00.8'),
  L(MARCH.down, T.end - .1, 'D · THE SWITCH: a crane down into a few, one shot, no cut · three in focus, the ranks behind soft'),
];

export const CROWD_SHOTS_STORY = {
  id: 'skilltest-crowd-shots',
  title: '千军',
  englishTitle: 'A THOUSAND MEN, THEN FIVE',
  tagline: 'The big view moves · the few act',
  brand: 'BLOCKYLAND PICTURES  ·  CAMERA SHOTS SKILL TEST: A LARGE GROUP',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.standArc + 3.4,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: LABELS,
  moral: { zh: '', en: '' },
};
