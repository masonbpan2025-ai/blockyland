// Skill test story for film/guides/SWORD_FIGHT.md (src/cinema/cineSwordFight.js on the body-acting tools of
// cineActing.js). Two of the series' own fighters: Balin of Qi (navy and bronze, a sword in the right hand, a shield
// from Act III) and a mountain raider of the Yan siege (pelts, horns, a sword in the left hand, so both blades are on
// the lens's side of the fight). Both are regular soldiers: neither is a hero of the story.
//
// ROUND 03 (2026-11-27): re-staged to the user's rules for what swords do, and to two reference fights read at 30 fps
// (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md): HR = outputs/references/herobrine-revenge
// 1:55-2:20, HS = outputs/references/herobrine-vs-steve 1:00-1:15. Each exchange is modelled on one of the study's
// phrases; the moves and the cameras are in swordFightMoves.js. (Act I is PI = the pillager trailer's shot 16.)
//   Act I   (0.0 - 3.6 s)    one swing, a flourish at nobody: kept from round 02 -> PI shot 16 (34.3-35.6 s)
//   Act II  (3.6 - 10.2 s)   the duel. The clash run: his diagonal on an upright blade, a level cut on his low blade,
//                            his backhand on a hanging blade: three contacts in half a second, each cut out of the
//                            last parry -> HS 1:03.400-1:04.000. Then: his overhead on a blade held level over the
//                            head, the knees giving; a bind of 9 frames; thrown off; his rising cut, which Balin has
//                            stepped back a pace from -> HR 1:57.200-.967. And the test's one thrust: Balin's lunge,
//                            swept up and past by a rising blade -> HR 2:18.067
//   Act III (10.2 - 15.2 s)  sword and shield: his diagonal LAID ACROSS the board's face (the middle of the blade, the
//                            point past its edge), Balin driven back 0.35 m; Balin's level cut at the neck, which he
//                            leans back from; his sweep at the legs, on the board dropped to it -> HR 2:06.267-2:08.367
//                            (an axe's haft there, a board here). Then what MOVES a man: the board in his chest
//                            drives him a metre, and a kick throws him 2.6 m -> HR 2:19.100-.567
//   Act IV  (15.2 - 20.0 s)  one shot through the blow: a run, a leap over the guard, a landing skid, a rise that
//                            turns (PI shots 18-19), and an overhead onto the board turned up to it: a heavy blow on
//                            a guard knocks its bearer onto his back WHERE HE STOOD, in 7 frames, the board broken;
//                            he was not cut, and he gets up -> HR 2:17.200-.700, 2:03.867-2:04.200
//   Act V   (20.0 - 26.6 s)  the end: his cut at the head, which Balin is under (ducked: the duck is the wind-up,
//                            held 5 frames); out of it a LONG level cut across his chest, the blade broadside to the lens,
//                            and on through, in slow motion (15 frames at a fifth) -> HS 1:08.400-1:10.700. It is the one
//                            blade that reaches a body, and that man, a regular soldier, stumbles one step back and goes
//                            over on his back: his sword out of his hand, flat 13 frames after -> HR 2:14.400-.833. The
//                            winner steps on after him and stands over him. Nobody is thrown by a blade; nobody fights on.
export const FPS = 30;
export const T = { swing: 0, duel: 3.6, shield: 10.2, oneShot: 15.2, down: 20.0, end: 26.6 };
export const SWORD_FIGHT_STORY = {
  id: 'skilltest-sword-fight',
  title: '刀兵',
  englishTitle: 'STEEL',
  tagline: 'Swings · Parries · Down where he stands',
  brand: 'BLOCKYLAND PICTURES  ·  SWORD FIGHT SKILL TEST',
  duration: T.end,
  fps: FPS,
  posterTime: 8.1,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: T.swing + .1, to: T.duel - .1, text: 'I · One swing (a flourish at nobody): out through the side, the fist stops by the head, the hand turns the blade over · ref PI shot 16' },
    { from: T.duel + .1, to: T.duel + 2.6, text: 'II · Guards that live: feet that step, eyes on the other man' },
    { from: T.duel + 2.7, to: T.duel + 4.0, text: 'II · Three cuts on three parries in half a second: diagonal on an upright blade, level on a low blade, backhand on a hanging blade · ref HS 1:03.4' },
    { from: T.duel + 4.1, to: T.duel + 5.25, text: 'II · An overhead on a blade held over the head: the knees give, a bind of 9 frames, thrown off; his rising cut, a pace back · ref HR 1:57.2' },
    { from: T.duel + 5.3, to: T.shield - .1, text: 'II · The one thrust of the fight, swept up and past by a rising blade · ref HR 2:18.07' },
    { from: T.shield + .1, to: T.shield + 2.8, text: 'III · A cut is LAID ACROSS the board: the middle of the blade on its face, the point past its edge · a level cut, leant out of · a sweep, on the board · ref HR 2:06.3' },
    { from: T.shield + 2.9, to: T.oneShot - .1, text: 'III · What moves a man: the board in his chest drives him 1 m, a kick throws him 2.6 m · ref HR 2:19.1' },
    { from: T.oneShot + .1, to: T.down - .1, text: 'IV · One shot: leap, skid, a rise that turns, an overhead on the board: a heavy blow on a guard puts him on his back where he stood; he gets up · ref HR 2:17.2, 2:03.9' },
    { from: T.down + .1, to: T.down + 2.3, text: 'V · His cut at the head, ducked: the duck is the wind-up, held 5 frames · ref HS 1:09.1' },
    { from: T.down + 2.35, to: T.end - .1, text: 'V · The cut across his chest, in slow motion: a blade in a soldier\'s body puts him down where he stands, his sword out of his hand; nobody is thrown · ref HS 1:09.4, HR 2:14.4' },
  ],
  moral: { zh: '', en: '' },
};
