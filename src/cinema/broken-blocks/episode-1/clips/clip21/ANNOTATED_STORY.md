# Clip 21 · The summons, and the end · ANNOTATED STORY (the speed process, 2026-12-09)

Beats VIII.8-VIII.10 (`STORY.md` here), 30.6 s, 918 frames: the film's last clip. One table: the shot, the time, the beat, the skill (test scene in `film/references/skill-tests/NOTES.md`) and the code.

| Shot | At (s) | Beat | Skill and test scene | Made by |
| --- | --- | --- | --- | --- |
| read | 0.0 | VIII.8 Ignis reads the summons on Qin's land by one of its real lava pools, in clip 16's Qin night (2 s); B-63 | facial-acting (contempt), body-acting (a living idle), camera-shots (a move on every hold) | `ignisAct`, `faceScript`, `sets.js` fort |
| drop | 2.0 | he scoffs (2.1) and opens his hand (2.5): the summons falls; `ignis-strongest` starts (2.8) | arm-gestures (the carried scroll, `toRest`), body-acting (a scoff) | `G.hold`, `G.toRest`, `bump` |
| lava | 3.4 | it meets the game's lava: a hiss and a flare, it curls and burns | magic-vfx (`createMagicFx` `fire`: its colours, blast light and smoke; no scar, no clods) | `fx.fire` in `clip21.js`, the scroll's own curl |
| face | 4.9 | "From now on, the strongest makes the rules": contempt into ambition, a push-in | facial-acting (contempt into resolve), camera-shots (`frameFor` closeUp, a push-in) | `faceCam`, `faceScript` |
| road | 7.6 | the look east across Qin's land to the dark horizon (2.4 s) | camera-shots (a slow push east from the pool) | `road` lens |
| ruins | 10.0 | VIII.9 "And so began the Age of Broken Blocks": the Hallowed Citadel's ruins as clip 19 builds them (the broken city, the smoke), one slow crane up and in; the line starts 1.5 s in (11.5); B-61 | camera-shots (a crane over the ruins, test scene: a move on every hold), cinematic-look (the first grey light, the clip's Ignis scene before it is lava-lit, the dawn light of clip 19) | `citadelRuins`, `clip20/sets.js` `makeSets({ ruins: true })` |
| qin | 16.3 | "when every realm": Qin trains: a column of crossbowmen (carried) marches four abreast toward the captain (0.9 s) | crowd-shots D (skillTests/crowdShotsFilm.js 257-276: CS.pathOf, AB.makeUnit, CS.marching at WALK 1.5), camera-shots | `drills.js` qin |
| chu | 17.2 | Chu trains: six bog archers on the deck loose at the game's hay blocks, arrows standing in them (0.9 s) | archery Act III (skillTests/archeryMoves.js 91-117: standBody, AR.rankOrder with since, AR.createArcher, shots with stick, AR.solveShots; seatArrow for the arrows already standing) | `drills.js` chu |
| qi | 18.0 | Qi trains: the captain's order, the swords (the game's wooden sword, in the fist) lifted in answer, each on his own beat (0.8 s) | crowd-shots A / body-acting order (crowdShotsFilm.js 183-197: orderMan by A.act and A.reach, the answers, the host's cheer brandish through CS.standing; arm + bladeAhead for the sword) | `drills.js` qi |
| yan | 18.8 | Yan trains: three scouts on their wolves wheel as a troop over the snow (0.9 s) | horse-riding Act V (skillTests/horseRidingMoves.js 228-241: R.wedge, R.troopKeys on the test's lead route scaled by the gait, ridePath, createMount) | `drills.js` yan |
| jin | 19.7 | Jin trains: the wardens answer the order, axes (the game's iron axe) up, each on his own beat; "the First Hegemon" (1.0 s) | crowd-shots A (the same cheer, crowdShotsFilm.js 190-191, armyRushBattleFilm.js 582; arm + bladeAhead) | `drills.js` jin |
| chord | 20.7 | the line ends; the ruins again from high, the crane going on out; the main theme alone, then one last full chord (21.5) | camera-shots, sound: `strings` | `sound.js` |
| card1 | 23.1 | VIII.10 the moral card (EN over ZH) over the black the picture has gone to | the story's own words | `endCard` |
| card2 | 27.1 | "Next time: *Honor the Emperor*" (EN over ZH; B-67), the end titles' theme full | the story's own words | `endCard` |

Lines: `ignis-strongest` 2.8 (7.00 s), `n-age` 11.5 (9.87 s). END 30.6 s. The cards are exempt from the 3-second rule.

Story bends (dated):
- 2026-12-09 (B-65, the user): the five realm shots are no longer clip 20's summons moments: each realm trains its own army, one drill a shot (see the rows), the game's hay blocks and wooden sword, no invented thing; nothing needed an INVENTIONS row.
- 2026-12-09 (B-66, the user): the Qi swords went through arms (a hand-made swing and a second sword on the hand): every drill is now a copy of its test scene with the test's own calls (the rows).
- 2026-12-09 (B-63, the user): no fortress room: Ignis reads on Qin's own land beside one of its real lava pools (Qin place, x -74..-70, z -30..-27) at clip 16's night, the pool's glow declared as two lamps; the burning is magic-vfx's own fire. Nothing of this clip's own is built but the scroll prop.
- 2026-12-09: the main theme is the `strings` recipe (single notes, then a full chord): the film has no recorded theme take. The end titles' "main theme, full" is a full chord progression of the same recipe.
- 2026-12-09 (B-61, the user): the invented map is out (and the realms drifting, the beacon towers going dark, Jin's banner tearing in three, their sounds and sets): VIII.9 is the Citadel's ruins and one quick shot of each realm in its own place with its own people (clip 20's set and acts, shortened to about a second each). The ruins are clip 19's, built again in this clip (`makeSets({ ruins: true })`).
- 2026-12-09: Ignis's crossbow is put aside while he reads.
