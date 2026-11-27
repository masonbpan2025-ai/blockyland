// Skill test story for film/guides/CINEMATIC_LOOK.md (light and colour as named looks: key, fill and rim on every
// figure, a graded sky, haze with distance, night that reads, bloom on what glows, three depth layers).
// One group of five of our own figures (an old captain, a queen, three guards) on one meadow under mountains, shown
// under each look of src/cinema/cineLook.js in close-up, medium and wide. Every act is paired with shots of the
// reference outputs/references/pillager-invasion (NOTES.md; times in the trailer), named on screen:
//   0.0 -  4.2  BEFORE / AFTER, the same medium shot: the stage's plain day as episodes 1-2 lit it, then goldenHour
//   4.2 -  8.6  goldenHour       close-up (ref shot 11, 24.7-25.5 s), ground-level line-up dolly (ref shot 7, 13.0-15.8 s)
//   8.6 - 14.8  pinkDusk         low two-shot close-up, a fire low behind (ref shot 1, 0.67-4.5 s), low Dutch medium of
//                                a figure coming at the lens, flowers near, mountains in haze (ref shot 17, 35.6-36.7 s), a wide
//  14.8 - 20.8  backlitFire      a rank against the fire, embers (ref shot 9, 19.6-22.4 s), medium, close-up
//  20.8 - 28.6  blueNight        BEFORE (night as episode 2 lit it) / AFTER on one shot of the rank (ref shot 10,
//                                22.4-24.7 s), close-up, low wide with the shadows running at the lens
//  28.6 - 34.6  overcastBattle   a figure walks into fog toward the others (ref shot 24, 46.0-47.2 s), medium, close-up
//  34.6 - 39.0  neutral          the plain day done with a rim and a lens: close-up, medium, wide
// Light and colour are judged, not the acting: the figures only shift, look round and take a few steps.
export const CINEMATIC_LOOK_STORY = {
  id: 'skilltest-cinematic-look',
  title: '光',
  englishTitle: 'SIX LIGHTS ON ONE HILL',
  tagline: 'Key · Fill · Rim · Sky · Haze · Lens',
  brand: 'BLOCKYLAND PICTURES  ·  CINEMATIC LOOK SKILL TEST',
  duration: 39,
  fps: 24,
  posterTime: 9.8,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  gestures: true,
  lens: { fstop: 0 },
  lines: [],
  labels: [],
  moral: { zh: '', en: '' },
};

/** What each act is and which reference shot it is held against: drawn on screen by the film's overlay. `shot` is the
 *  number in outputs/references/pillager-invasion/NOTES.md, `ref` the second of the trailer the side-by-sides use. */
export const ACTS = [
  { from: 0.0, to: 2.0, look: 'BEFORE', note: 'the stage’s plain day: one sun, everything sharp (episodes 1-2)', tag: 'before' },
  { from: 2.0, to: 4.2, look: 'goldenHour', note: 'AFTER · the same shot under the look', tag: 'after' },
  { from: 4.2, to: 6.2, look: 'goldenHour', note: 'close-up · reference shot 11 (0:24.7)', shot: 11, ref: 25.1 },
  { from: 6.2, to: 8.6, look: 'goldenHour', note: 'line-up dolly · reference shot 7 (0:13.0)', shot: 7, ref: 14.4 },
  { from: 8.6, to: 11.0, look: 'pinkDusk', note: 'low two-shot, a fire behind · reference shot 1 (0:00.7)', shot: 1, ref: 3.0 },
  { from: 11.0, to: 13.0, look: 'pinkDusk', note: 'low medium, flowers near, mountains in haze · reference shot 17 (0:35.6)', shot: 17, ref: 36.2 },
  { from: 13.0, to: 14.8, look: 'pinkDusk', note: 'wide' },
  { from: 14.8, to: 17.2, look: 'backlitFire', note: 'a rank against the fire · reference shot 9 (0:19.6)', shot: 9, ref: 21.0 },
  { from: 17.2, to: 19.0, look: 'backlitFire', note: 'medium' },
  { from: 19.0, to: 20.8, look: 'backlitFire', note: 'close-up: the fill keeps the face' },
  { from: 20.8, to: 22.6, look: 'BEFORE', note: 'night as episode 2 lit it', tag: 'before' },
  { from: 22.6, to: 25.0, look: 'blueNight', note: 'AFTER · the same shot · reference shot 10 (0:22.4)', tag: 'after', shot: 10, ref: 23.5 },
  { from: 25.0, to: 26.8, look: 'blueNight', note: 'close-up' },
  { from: 26.8, to: 28.6, look: 'blueNight', note: 'low wide: shadows run at the lens' },
  { from: 28.6, to: 31.0, look: 'overcastBattle', note: 'into the fog · reference shot 24 (0:46.0)', shot: 24, ref: 46.6 },
  { from: 31.0, to: 32.8, look: 'overcastBattle', note: 'medium' },
  { from: 32.8, to: 34.6, look: 'overcastBattle', note: 'close-up' },
  { from: 34.6, to: 36.0, look: 'neutral', note: 'plain day, with a rim and a lens · close-up' },
  { from: 36.0, to: 37.4, look: 'neutral', note: 'medium' },
  { from: 37.4, to: 39.0, look: 'neutral', note: 'wide' },
];
