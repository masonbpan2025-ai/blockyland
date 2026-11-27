// Skill test story for film/guides/FIGHT_SCENES.md (src/cinema/cineMelee.js on cineSwordFight.js and the body-acting
// tools of cineActing.js): the fight as a scene. Qi's men (navy and bronze) against the mountain raiders of the Yan
// siege (pelts and hoods) in a farmyard below a broken wall: the series' own soldiers, in the dress of its own story.
// The references are read at 30 fps (outputs/skill-tests/fight-scenes/round-01/REFERENCE.md): PI =
// outputs/references/pillager-invasion (seconds of the trailer), FR = outputs/references/fight-reference. Each act
// plays the same kind of moment at the same frame counts; the fights and the cameras are in fightScenesMoves.js.
//   Act I   (0.0 - 9.6 s)    three fights in one yard: the lens passes from pair to pair on a blow (a cut on a blow,
//                            a whip of 6 frames, a body thrown from one fight toward another), and the fights it has
//                            left go on behind -> PI 36.0-38.4 s (a fighter crosses a field of pairs, each mid-exchange),
//                            FR 10:04.1-10:05.9 (the lens goes with a thrown body and stays on it), 10:46.2 (a pair
//                            acts a wind-up, a blow and a fall behind a held figure)
//   Act II  (9.6 - 16.8 s)   one against three: they run in from three sides at offsets, each already coming before
//                            the last is down; ended by a cut, a bash and a thrust -> FR 10:07.2-10:09.4 (three men
//                            in 2.2 s: a thrust held 9 frames, a two-handed thrust held 17, a blow that throws the
//                            third out of the frame; a whip of 4-5 frames between)
//   Act III (16.8 - 22.4 s)  axe and shield: the head comes down on a board turned up to it, pressed 10 frames; again,
//                            and the board splits; the answer with the sword -> PI 39.47-40.50 s (up 4, at the top 5,
//                            down 3, the head on the shield, pressed 10, the shield in pieces 11-13 frames later)
//   Act IV  (22.4 - 28.4 s)  through the set: a shove with the empty hand, a cut that throws him through the fence:
//                            it breaks on the frame he reaches it and stays broken; the next man comes over the wreck
//                            -> FR 10:03.2 (the ground broken on the landing frame, there in every later shot),
//                            10:13.2 (a swordsman through the gap 7 frames after the man in front of him falls)
//   Act V   (28.4 - 37.6 s)  a duel in the middle of a melee: ten fighters behind it, all fighting, each pair at its
//                            own moment of its exchange; it ends on a held pose with the field in the frame -> FR
//                            10:44.2-10:45.8 (the wide of the field, 30 small figures fighting along a band, the
//                            marks of every blow on the grass), 10:09.4 (the pose after: 10 frames, two dead in the grass)
export const FPS = 30;
export const T = { yard: 0, three: 9.6, axe: 16.8, set: 22.4, field: 28.4, end: 37.6 };
export const FIGHT_SCENES_STORY = {
  id: 'skilltest-fight-scenes',
  title: '混戰',
  englishTitle: 'MELEE',
  tagline: 'Everybody fights',
  brand: 'BLOCKYLAND PICTURES  ·  FIGHT SCENES SKILL TEST',
  duration: T.end,
  fps: FPS,
  posterTime: 12.2,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: T.yard + .1, to: T.three - .1, text: 'I · Three fights in one yard: the lens goes from pair to pair on a blow (a cut, a whip, a thrown body); the fights it leaves go on behind · ref PI 36.0-38.4 s, FR 10:04.1' },
    { from: T.three + .1, to: T.axe - .1, text: 'II · One against three: they come from three sides, nobody waits; a cut, a bash, a thrust · ref FR 10:07.2-10:09.4' },
    { from: T.axe + .1, to: T.set - .1, text: 'III · Axe and shield: the head on a board turned up to it, pressed 10 frames; the board splits; the answer · ref PI 39.5-40.5 s' },
    { from: T.set + .1, to: T.field - .1, text: 'IV · Through the set: a shove, a cut, and he goes through the fence: it stays broken; the next man comes over it · ref FR 10:03.2, 10:13.2' },
    { from: T.field + .1, to: T.end - .1, text: 'V · A duel in a melee: ten fighters behind it, each pair at its own moment; a held pose with the field · ref FR 10:44.2, 10:09.4' },
  ],
  moral: { zh: '', en: '' },
};
