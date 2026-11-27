// Skill test story for film/guides/CHARACTER_SURFACE.md ("smooth skin": clean flat pixels, materials that shade
// smoothly, armour as bevelled pieces with thickness, trims that glow, palettes that stand off the set).
// Three of our own figures turn in place in close-up, each under two looks, then stand together against a set, then a
// rank of fourteen soldiers, then three figures of The Age of Broken Blocks as the series builds them and after the one
// call. Every act is paired with a shot of the reference outputs/references/pillager-invasion
// (NOTES.md; seconds of the trailer), named on screen; three acts open on the plain control (the cast kit as the films
// used it) before the surfaced figures:
//   0.0 -  4.4  bare skin and hair   goldenHour, then neutral: a close turn        (ref shot 11, 24.7-25.5 s: skin)
//   4.4 -  8.8  cloth, hood, cape    goldenHour, then neutral: a close turn        (ref shot 16, 34.3-35.6 s: cloth)
//   8.8 - 11.0  BEFORE: armour       the plain control, goldenHour, the same lens
//  11.0 - 15.4  full armour          goldenHour, then neutral: a close turn        (ref shot 1, 0.67-4.5 s; shot 17, 35.6-36.7 s: steel, trims)
//  15.4 - 20.4  the three, medium    BEFORE (1.6 s) then AFTER, goldenHour         (ref shot 16, 34.3-35.6 s; shot 20, 40.5-41.2 s)
//  20.4 - 26.0  a rank of fourteen   BEFORE (1.6 s) then AFTER, overcastBattle     (ref shot 10, 22.4-24.7 s: a rank in one armour, two colourways)
//  26.0 - 32.0  the series' own cast  BEFORE (1.8 s, the kit), AFTER (the one call, neutral), Haldor close, goldenHour  (ref shot 7, 13.0-15.8 s; shot 11, 24.7-25.5 s)
// Surfaces are judged, not the acting: the figures turn, shift and look round. ?surface=plain shows every act with
// the plain control (what check-film-surface.mjs must fault).
export const CHARACTER_SURFACE_STORY = {
  id: 'skilltest-character-surface',
  title: '膚',
  englishTitle: 'SKIN, CLOTH AND STEEL',
  tagline: 'Pixel · Material · Thickness · Edge · Glow',
  brand: 'BLOCKYLAND PICTURES  ·  CHARACTER SURFACE SKILL TEST',
  duration: 32,
  fps: 24,
  posterTime: 12.2,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  gestures: true,
  lens: { fstop: 0 },
  lines: [],
  labels: [],
  moral: { zh: '', en: '' },
};

/** What each act is and which reference shot it is held against (drawn on screen). `ref`: the second of the trailer
 *  the side-by-sides use; tag 'before': the plain control. */
export const ACTS = [
  { from: 0.0, to: 2.2, title: 'bare skin and hair', note: 'goldenHour · reference shot 11 (0:24.7)', shot: 11, ref: 25.3 },
  { from: 2.2, to: 4.4, title: 'bare skin and hair', note: 'neutral · reference shot 11 (0:24.7)', shot: 11, ref: 25.3 },
  { from: 4.4, to: 6.6, title: 'cloth, a hood, a cape', note: 'goldenHour · reference shot 16 (0:34.3)', shot: 16, ref: 35.0 },
  { from: 6.6, to: 8.8, title: 'cloth, a hood, a cape', note: 'neutral · reference shot 16 (0:34.3)', shot: 16, ref: 35.0 },
  { from: 8.8, to: 11.0, title: 'BEFORE', note: 'armour from the cast kit: block textures, polished neutral metal, a painted gem', tag: 'before' },
  { from: 11.0, to: 13.2, title: 'full armour', note: 'AFTER · goldenHour · reference shot 1 (0:00.7)', tag: 'after', shot: 1, ref: 3.5 },
  { from: 13.2, to: 15.4, title: 'full armour', note: 'neutral · reference shot 17 (0:35.6)', shot: 17, ref: 36.3 },
  { from: 15.4, to: 17.0, title: 'BEFORE', note: 'the three as the films had them', tag: 'before' },
  { from: 17.0, to: 20.4, title: 'the three against the set', note: 'AFTER · goldenHour · reference shot 16 (0:34.3)', tag: 'after', shot: 16, ref: 35.0 },
  { from: 20.4, to: 22.0, title: 'BEFORE', note: 'a rank of fourteen from the cast kit', tag: 'before' },
  { from: 22.0, to: 26.0, title: 'a rank of fourteen', note: 'AFTER · three men dealt in turn · overcastBattle · reference shot 10 (0:22.4)', tag: 'after', shot: 10, ref: 23.5 },
  { from: 26.0, to: 27.8, title: 'BEFORE', note: 'Haldor, Galen and a guard as The Age of Broken Blocks builds them', tag: 'before' },
  { from: 27.8, to: 30.0, title: 'the series’ own cast', note: 'AFTER · one call each: surfaceFigure(fig, { skin }) · neutral · reference shot 7 (0:13.0)', tag: 'after', shot: 7, ref: 14.5 },
  { from: 30.0, to: 32.0, title: 'the series’ own cast', note: 'AFTER · goldenHour · reference shot 11 (0:24.7)', shot: 11, ref: 24.9 },
];
