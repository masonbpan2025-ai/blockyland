// Skill test story for film/guides/ARCHERY.md (src/cinema/cineArchery.js on the foundations). Our own figures: the
// northern archers in dark blue-grey lamellar and their captain, Wei; against them soldiers of a southern kingdom in
// ochre and red, and their champion. The references are read at 30 fps (outputs/skill-tests/archery/round-01/
// REFERENCE.md): HA = outputs/references/horse-archery, PI = outputs/references/pillager-invasion, FR = outputs/
// references/fight-reference. Each act plays the same kind of moment at the same frame counts; the moves and the
// cameras are in archeryMoves.js (which film/guides/tests/ARCHERY/study.mjs also plays on box figures, no browser).
//   Act I    one shot, every frame: an arrow from the quiver, onto the string, the bow up and the string at the jaw
//            in 9 frames, held 10, loosed; the string hand back past the ear in 2, the bow tipped forward; the arrow
//            in a shield 20 m off 11.5 frames later; the bow down; the next arrow     -> HA 7.53-8.43 s (the draw in 8-9
//            frames, held 10, the arrow a length out on the release frame), FR 10:21.9-10:23.9 (the pose held 14)
//   Act II   the archer's shot: the lens goes in as he pulls, the release again 18 to 12 times slower for 53 frames,
//            the pull-out to where the arrow is going, the arrival at full speed       -> PI 55.23-57.47 s (shot 35)
//   Act III  a rank looses on an order: twelve archers, six kneeling, each at a moment of his own, a captain's straight
//            arm; the arrows from under their arc; a shield line that takes them one after another and ducks
//                                                    -> FR 10:11.63-10:13.60 (a volley is two shots), PI 33.17-34.30 s
//   Act IV   archers inside a fight: three walk at a backing lens while they aim, each at a different moment; a
//            swordsman runs onto their arrows behind his board                         -> FR 10:11.63-10:12.80, 6:46.6-6:48.2
//   Act V    the big target: a champion in iron comes through arrow after arrow, slower with each, goes to his knees
//            at the ninth, gets up, and goes over on his back with them standing in him, his axe out of his hand
//                                          -> FR 1:11.5-1:16 (a big target keeps walking), 10:13.3 (the weapon flies), 10:22.0 (he lies there)
import { sequence } from '../cineShots.js';
import { archerShotTimes } from '../cineArcherShot.js';

export const FPS = 30;
/** Act II: how far the arrow flies and how fast; its shots' lengths come from these (cineArcherShot.archerShotTimes). */
export const SHOT2 = { distance: 20, speed: 52, stay: 40 };
const A2 = archerShotTimes({ at: 0, ...SHOT2 }).shots;

export const CUT = sequence(0, [
  { frames: 66, id: 'take', scene: 'one', act: 'I', name: 'I · The mark, and an arrow from the quiver' },
  { frames: 39, id: 'loose1', scene: 'one', act: 'I', name: 'I · Up, drawn, held, loosed' },
  { frames: 33, id: 'hit1', scene: 'one', act: 'I', name: 'I · The arrow in the board' },
  { frames: 48, id: 'again', scene: 'one', act: 'I', name: 'I · The bow down, the next arrow' },
  { frames: A2[0].frames, id: 'draw', scene: 'two', act: 'II', name: 'II · The lens goes in as he pulls' },
  { frames: A2[1].frames, id: 'slow', scene: 'two', act: 'II', name: 'II · The release again, slow; the lens pulls out' },
  { frames: A2[2].frames, id: 'hit2', scene: 'two', act: 'II', name: 'II · The arrow arrives' },
  { frames: 60, id: 'rank', scene: 'volley', act: 'III', name: 'III · The rank, each at his own moment' },
  { frames: 42, id: 'order', scene: 'volley', act: 'III', name: 'III · The order' },
  { frames: 21, id: 'sky', scene: 'volley', act: 'III', name: 'III · Under the arc' },
  { frames: 54, id: 'rain', scene: 'volley', act: 'III', name: 'III · The shields take them' },
  { frames: 42, id: 'peek', scene: 'volley', act: 'III', name: 'III · Over the rim' },
  { frames: 36, id: 'walk', scene: 'advance', act: 'IV', name: 'IV · Walking, aiming' },             // (round 02: the cut comes 3 frames after the last release, so both arrows land in his board in his own shot)
  { frames: 48, id: 'duck', scene: 'advance', act: 'IV', name: 'IV · Onto the arrows' },
  { frames: 45, id: 'comes', scene: 'champion', act: 'V', name: 'V · He comes' },
  { frames: 42, id: 'line', scene: 'champion', act: 'V', name: 'V · The line looses' },
  { frames: 39, id: 'through', scene: 'champion', act: 'V', name: 'V · Through arrow after arrow' },
  { frames: 42, id: 'knee', scene: 'champion', act: 'V', name: 'V · To his knees, and up' },         // (round 02: the view changes while he comes on; the knee is drawn)
  { frames: 33, id: 'last', scene: 'champion', act: 'V', name: 'V · The captain' },
  { frames: 60, id: 'falls', scene: 'champion', act: 'V', name: 'V · Down' },
  { frames: 36, id: 'after', scene: 'champion', act: 'V', name: 'V · The ground afterwards' },
], { fps: FPS });
/** Each shot's start by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };
const actAt = act => CUT.find(s => s.act === act).at;

export const ARCHERY_STORY = {
  id: 'skilltest-archery',
  title: '弓',
  englishTitle: 'THE BOW',
  tagline: 'Nock · Draw · Hold · Loose',
  brand: 'BLOCKYLAND PICTURES  ·  ARCHERY SKILL TEST',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.loose1 + .9,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: actAt('I') + .05, to: actEnd('I') - .05, text: 'I · One shot: an arrow from the quiver, the bow up and drawn in 9 frames, held 10, loosed; the arrow in a board 20 m off 11.5 frames later · ref HA 7.53-8.43 s' },
    { from: actAt('II') + .05, to: actEnd('II') - .05, text: 'II · The archer\'s shot: the lens goes in as he pulls, the release again 18 to 12 times slower, the pull-out, the arrival · ref PI 55.23-57.47 s' },
    { from: actAt('III') + .05, to: actEnd('III') - .05, text: 'III · A rank looses on an order: each archer 0.2-0.5 s after it, 76 m on a real arc, a shield line that takes them · ref FR 10:11.6-10:13.6' },
    { from: actAt('IV') + .05, to: actEnd('IV') - .05, text: 'IV · Walking while aiming: the legs walk, the aim is steady, each at a different moment · ref FR 10:11.63-10:12.80' },
    { from: actAt('V') + .05, to: actEnd('V') - .05, text: 'V · The big target: he comes through arrow after arrow, slower with each, to his knees, up again, and down · ref FR 1:11.5-1:16' },
  ],
  moral: { zh: '', en: '' },
};
