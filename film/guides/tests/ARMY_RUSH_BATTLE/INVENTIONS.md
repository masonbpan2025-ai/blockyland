# Army rush battle test: what is made by hand

The rule is `film/README.md`, rule 3: anything made by hand gets a row saying what it is, what was looked for in the
game and in the skills, and why none of them fits. This is the list for the skill test (`skilltest-army-rush-battle.html`,
`src/cinema/skillTests/armyRushBattle*.js`) and its engine (`src/cinema/cineArmyBattle.js`), as of round 05 (2026-11-29).

Taken from the skills as they stand, so not listed below: the close fights (`cineSwordFight.js`: `swordKit`, `standCut`,
`keepBlade`, `goDown`, `throwDown`, `auditBlows`; `cineActing.js` for the bodies); the lenses' fight tools
(`twoSharp`, `impactCam`, `fightTier`, `whipIn`, `whipSmear`); the riders, the joust and the falls (`cineRide.js`:
`createRideHorse`, `createMount`, `seatRider`, `unseat`, `passLane`); the close archers (`cineArchery.js`:
`createArcher`, `shots`, `solveShots`); the faces (`cineFaceAct.js`: `replacePaintedFace`, `faceScript`); the surfaces
(`cineFigureSurface.js`: `surfaceFigure`, `floorMaterials`); the light (`cineLook.js`, `natural`); the copies
(`cineArmy.createModelArmy`); the game's horse, swords, axes and shields.

| What, and where | Looked for | Why none fits |
| --- | --- | --- |
| A tactical pattern laid on the field: `SIM`, `MAP`, `T(t)`, `simAt` and the track check (`armyRushBattlePlan.js`, `study.mjs`) | the skills' guides; the simulator itself (`outputs/broken-blocks/combined_arms_tactical_simulator.html`) | no skill reads the simulator; the data is the simulator's, copied, and only the map onto metres and seconds is new |
| The masses played forward once as one record: routes, fronts, pairs, blows, falls, volleys, the rout (`createBattle`, `cineArmyBattle.js`) | `cineMelee.js` (fight-scenes, stopped by the user), `cineArmy.js`, `cineGait.js` | no skill moves a host; cineMelee is many pairs on one ground with the deprecated blows the user rejected |
| A copy's pose from that record (`copyPose`): a parametric blow in one of three planes, the board up, the dead lying | `cineMelee` backdrops, `cineArmy`'s own poses | the crowd can only take arm and leg angles per copy; the sword kit's solve is per full figure |
| Lenses that travel with the fronts, high wides, and `clearSpot` (a lens no man passes within 2.2 m of, with a clear line to its subject) | `cineShots.frameFor`, `pushIn`; `CAMERA_SHOTS.md` section 20 | the camera kit frames figures it is given; it does not know where a mass will walk |
| The check of a mass (`auditArmy`: risen, fights-on, blade-throw, same-pose, in-step, gap, slide, overlap, arrow-air, waiting) | `auditBlows`, `check-film-motion`, `check-film-crowdcam` | `auditBlows` reads full figures only; the others read the picture's bodies, not the battle's record |
| Telling the mass about the kits' fights and passes: `scripted`, `passes`, `hidden`, the rooms round a close fight | none | needed only where a record and full figures share men |
| Horses kept apart in a mass, riderless ones too (`capsules`) | `cineRide.passLane` | `passLane` is for one pair passing |
| The mass's arrows: the volleys' records for the copies | `cineArchery` | the archery kit's shots are per full archer; the three the lens is close to are the kit's |
| The place: relief, rocks, spruce out of the lenses and the rooms, far land, trodden snow, snowfall (`armyRushBattleSet.js`) | the game's terrain (`world.js`), `claudeStage` | the battle needs flat ground where men and lenses go; the blocks are the game's, placed by hand |
| The near land's chunks merged in 64 m blocks for the draw budget (`mergeLand`, round 03) | `meshWorld` (`claudeStage.js`), `cineCompact` | `meshWorld` draws every chunk as its own two meshes with their own materials; compaction is for figures |
| Crowds culled by the lens (`noted`, `cullAll` in the film) | `cineCrowd` | the crowd draws every copy it is handed |
| Two opt-ins in `cineArmy.js` (`armRy` / `armRz`, `seated`) | `createModelArmy` | additive options for an arm's raise to the side and a rider's seat on a baked horse |
| The turner's and the close raiders' face colours (`RAIDER_FACE`, round 03) | the kit's `mountainRaider` face | the kit's warpaint band over a near-black beard read as a dark block; the acting face is the facial-acting skill's, only its colours are chosen here |
| Ported, not invented: the joust's solve (the horse test's act VI `solveBlow`) and the fights' `script` / `settle` (the sword test's own helpers) | `cineRide`, `cineSwordFight` | neither test exports them; copied with their names |
| Ported, round 04: the blow from the saddle's arm (`cutPoses`, `cutAt`, now exported by `armyRushBattleJoust.js`) and act VIII's cut solve (the arm aimed at the head's top, the man put under the blade and moved to 3-7 cm), act IV's shot from the saddle (`armyRushBattleChase.js`: the steady draw, the cant, the carry, the fall) | `horseRidingMoves.js` | the horse test does not export them |
| The pool of full mounts on the copies' tracks (`armyRushBattleRiders.js`: `pick` by a rider's share of the frame, `assign`) | `cineRide` (`createMount`, `ridePath`, `troopKeys`), HORSE_RIDING section 7 | the kit rides the mounts it is given; it does not choose which riders of a record stand in for copies. `troopKeys`/`wedge` would put the full mounts where their copies are not |
| The copies' gait blend, stride read between samples, turn roll and rider lean (`drawRiders`, `strideFrame`, round 04) | `cineRide.gaitAt`, `ridePath`'s roll, `seatRider`'s lean (their numbers are used) | the kit has no riding crowd (critic 1's gap A: it belongs in `cineRide.js`) |
| The cavalry's charge and wheel keys (`charge()`, `wheel()`, `GALLOP` in the plan) and the horse-archers' unit (`qiChase`) | `cineRide.gaitSpeed`, `gaitBand` | the kit's speeds; only laying them on the pattern's places is new; the horse-archers are three riders the pattern does not have, so the shot from the saddle has its archer |
| `cineActing.createDustInstanced` (round 04, an additive export) | `cineActing.createDust` | the same puffs as one instanced mesh: a pool of single meshes is a draw call a puff |
| `cineArmy`'s `f.roll` (round 04, opt-in) | `createModelArmy` | a seated copy's lean into his horse's turn |
| The archers' captain (round 04): a full figure, not a man of the battle, his order an `act` on the volley's own time, his place the free ground nearest a mark behind the close archers | `cineArchery.rankOrder` | `rankOrder` orders a rank of full archers; the battle's ripple is already its release times, so only the captain who gives the order is made here |
| The duck's pair and the rear's rider chosen from the battle's record (`DUCK` in the film, `rearOf` in the moves) | `R.duckKeys`, `ridePath`'s `skids`/`rears` (used) | the kit poses what it is given; choosing which riders of a record do it is the battle's |
| The strike's lens searched round the struck man for a line to his head that no head, rider or horse crosses over the shot (`createCams`, round 04 after hold b3) | `cineArmyBattle.clearSpot` with `sight` (a place nobody walks into, and a level line to the subject nobody stands across) | clearSpot's sight tests the line on the ground; a lens 4-6 m up looks down over the nearer heads, so the line is tested in 3D here (a man under it is no block, a man whose head is on it is) |
| The horse-archer's run through his shot laid as one even arc (`armyRushBattleChase.js`, round 04 after holds b3 and b4) | `cineRide.ridePath` (used) | the kit rides the keys it is given and leans the rider into each turn; a battle's track weaves, so the shot's stretch is laid as one arc through it here |
| ~~The film's own answers to an attack (`shaken`, round 04)~~ | | gone in round 05: the engine's `startle` (magic-vfx's) answers volleys, the anvil's arrival, a champion's fall, arrows and downs, with the copies' faces |
| The faces at a blow (`armyRushBattleFaces.js`, round 05): a struck man's track (the struck face from the hit, slack when he lies still) and a striker's (the effort from 6 frames before his blow to 10 after), for the director's expression tracks | `cineFaceAct.faceScript` (an acting face's beats), `claudeDirector.expressions`, the engine's `startle.hurt` (copies) | faceScript drives the acting faces of the leads; the battle's full figures (fighters, riders, the joust's, the chase's) have the director's tracks, which take any name and draw an unknown one as calm: these helpers give them the blow's beats by names that exist |
| A standing horse copy's idle (round 05: the first tenth of its walk, slowly, each its own beat) | `cineRide` (`standState`: square and still) | the ride kit has no idle for a standing horse; the copies stood in their walk's first frame |
| The archers' copies drawn while they advance and their front row kneeling to loose (round 05) | `cineArchery` (`createArcher`'s walking aim and kneel are a full figure's) | the copies of an archer army take `draw` and `crouch`; the kit's acts are laid on them by time and row |
| The waiting anvil's boards up and "The field"'s cheer (round 05: copies' `guard` and `brandish` by row and place) | `cineArmy`'s copy fields | the battle has no order for a rank to raise its boards or to cheer; the film sets the copies' own fields in those windows |
| The first volley's lens follows its arrows in the air (round 05) | `cineShots` (`frameFor`, `travelCam`), `cineArcherShot` (one archer's shot) | the kits frame a figure or one archer's arrow; this lens looks at the middle of a volley's arrows over time |
| The study's walking check in the lens (round 05) | `cineArmyBattle.auditArmy` (`slide`) | auditArmy has no walking kind; the study counts readable men moving under the run's or the gallop's speed in each shot's lens, outside the plan's declared walks |

## Not yet made by a skill, and not in the test yet

- The archer's shot (`archerShot`, `CAMERA_SHOTS.md` section 17) and the finisher in slow motion (`finisherSlowMo`): round
  04's hitStop warp (`WARP`) shows the way (the record read at the warped time); not built yet.
- A riding crowd in `cineRide.js` (gap A) and an upper body over a gait in `cineActing.js` (gap B): round 05.
