# Episode 1: what is made by hand, and why

*The Age of Broken Blocks*, episode 1, *Ashes of the Oath* (`broken-blocks-gemini4.html`). The rule is
`film/README.md`, "The first rule: the game and the skills before anything new". Everything on screen comes from the
game (its items, blocks, mobs, models) or from a usable skill's module. Anything made by hand for this movie has a row
here: what it is, where it is built, what was looked for in the game and in the skills, and why none fits. A thing on
screen that is made by hand and has no row is replaced.

The user, 2026-11-27, on a piglin brute's axe built from boxes: "why not use the axe in the game? I mentioned many times
that you must try not to invent things yourself. You need to use the items in the game as much as possible, and for any
actions/camera shots you need to use the skills in film/guides as much as possible."

## Replaced by the game's own (2026-11-27)

`gameItems()` in `brokenDressGemini4.js` puts these in the same hand, at the same length, under the same name. The film
and the cast page both use it.

| Was (the cast kit, `brokenCastGemini4.js`) | Now (the game's item, `minecraftWeapons.js` `createMinecraftSword`) | Who |
| --- | --- | --- |
| `axe()`, a haft and a box head | `golden_axe` for piglins (the game's piglin brutes carry golden axes); `iron_axe` for the rest | piglin brutes, Tusker-Khan, the Wei wardens |
| `spear()` | `iron_spear` | citadel guards, Qin pikemen, Qi mariners, northern scouts, the Zhao rider |
| `trident()` | `trident` | the bog boatmen |
| `redstoneCrossbow()` | `crossbow_standby`, in the game's own colours (a red tint for the story's "five-bolt Redstone Crossbow" was tried and lost it against Ignis's red tunic) | Qin soldiers, northern scouts, Ignis |
| `sword()` | `iron_sword` | the last citadel guard, the Han smith |
| `dagger()` | `iron_sword`, short | the bog assassin |
| `bow()` | `bow` | Aaron, the bog archers |
| `shield()` on the forearm | the game's shield in the fist (`createMinecraftShield`) | the last citadel guard (the first nine already had it: `siegeArms`) |
| Florin's carrot on a stick, three boxes | `carrot_on_a_stick` | Florin on the pig |

## Made by hand, with the reason

| Thing | Built in | Looked for | Why it stays |
| --- | --- | --- | --- |
| ~~The hero archer's bow~~ | replaced (build-critic round 01, clips 9-12): `cineArchery.js` `createArcher` makes his bow, string, quiver and arrows, and `cineArcherShot.js` `archerShot` films his shot | | |
| Staffs with a gem (George, Mordrek, Vira, the wither cultist) | `staff()` | the game's `stick`, `blaze_rod`, `breeze_rod` | The game has no staff. A rod is the nearest shaft, but none has the gem the story's magic needs. |
| Sceptres (the king, Florin) | `sceptre()` | the game's items | The game has no sceptre. |
| Torches carried by hand | `torch()` | the game's `torch` (a block, and its item picture) | The film's torches are light sources declared to the look, with a living flame. The game's torch item is a picture with no flame or light. |
| Lanterns carried by hand | `lantern()` | the game's `lantern` item | **To do**: the game's lantern item could be the body with the film's light kept. Not checked yet. |
| The scroll of the decrees | `scroll()` | the game's `paper`, `book` | The game has no scroll, and a sheet of paper does not read as a royal decree. |
| The cup, the broom | `cup()`, `broom()` | the game's items (`brush`) | The game has neither. |
| The Han smith's hammer | `hammer()` | the game's `mace` | A smith's hammer is not in the game, and the mace is a weapon. |
| People (the cast) | `person()` in `brokenCastGemini4.js`, on the film rig `ironFigure.js` | the player model and skins (`skinManager.js`) | Allowed by `film/README.md` general guideline 1: a film rig built on the player's proportions, with elbows and knees that bend and a face that acts. |

## Not yet checked: replace or justify

These are on screen in episode 1 and built by hand, and the game has its own. Each is replaced when episode 1 is next
worked on, or given a reason above.

| Thing | Built in | The game's own |
| --- | --- | --- |
| Wolves, the pig, the hoglin, ravagers, giant frogs | `beast()` in `brokenCastGemini4.js` | their mob models in `src/mobs.js` (the horse is already the game's: `cineRide.js`) |
| Piglin brutes and Tusker-Khan as people | `piglinBrute()`, `tusker()` | the piglin and piglin brute models in `src/mobs.js` (they would need the film rig's acting to speak) |
| End-Walkers as people | `endWalker()` | the enderman model in `src/mobs.js` |
| The bed, chests | `bed()`, `chest()` in `brokenSetsGemini4.js` | `src/bed.js`, `src/chest.js` |
| Boats | `boat()` in `brokenSetsGemini4.js` | `src/boatModel.js` |
| Fires, braziers | `fire()`, `brazier()` | the game's fire and campfire |
| Banners | `flag()` | not checked: the game's banners |
| The beacon's beam | `beam()` | not checked: the game's beacon beam |

## Made by hand in clips 9-12 (build-critic round 01, 2026-11-28)

What the builder of clips 9-12 wrote that no skill's module or game file has. Everything else in those fixes is a skill's
call (`createArcher`, `archerShot`, `rankOrder`, `pointArm`, `act`, `idle`, `groupRun`, `createRideHorse`,
`createMount`, `ridePath`, `travelCam`, cineGait's turn at a stop, the looks' `side: 'face'` and `bounce`).

| Thing | Built in (`brokenFilmGemini4.js`) | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| A lens over the face of a body lying on its back (Florin's "goodnight") | `overFace()` | camera-shots `frameFor`, `framedShot` | `frameFor` sizes a standing figure; a lying one "comes back short" (CAMERA_SHOTS.md, Known limits). |
| Florin's head laid back on the pillow, the quilt up (10 frames, eased) | `directRealmsNo` | body-acting `act()`, `POSES` | `act()` blends standing poses (a stance, a lean, the hips' sink); a body lying on its back has no pose or move in the skill. |
| The wall rank's arm angles through its first volley | `drawSiegeCrowds` | archery `createArcher`, `rankOrder` | The times are `rankOrder`'s and the kit's frame counts (`AR.shotTimes`); a crowd copy has no wrist to solve, so only its arms' angles are posed (ARCHERY.md 5: "a rank of forty needs a crowd, which has no arms to solve"). |
| The camps scattering at "Pandemonium" (each man 4-8 m every way, then looking about) | `drawCrowd` ('prank') | body-acting `groupRun`, `runStyle`; army-rush-battle | The runners' phases, cadences and leans are `groupRun`'s; where each runs is written here: no skill scatters a crowd (army-rush-battle charges one at another army). |
| The Great Beacon's beam with no ball of light at its foot, its column at full strength in clips 10 and 12 | `beaconLit()` | the game's beacon beam | `beam()` is the series' (above, "not yet checked"); this only takes its foot's glow out (it bloomed into a white disc over Pell's head) where the lens is near. |
| Lenses placed by coordinates for the new shots of these clips ("Will anyone come?", "The world's edge", "Going back to bed!", "No") | the shot list | camera-shots `frameFor` | Not a gap in the skill: the lenses were typed as the film's other shots are. To be moved to `framedShot` with the scene's director. "Let the dark take yours" and "He unlocks the door" were moved (round 01, second builder: `riftLens`, `framedShot` with `directRift`, Mordrek and his staff's head as the subject). "The world's edge" is typed: a wide of four figures and the door from over the camp, placed off the camp's tent (the first lens stood inside it, black for 5.7 s). |
| Where the three cultists stand behind Mordrek | `CULT_AT`, `directRift` | body-acting `lineup` | Staging, not an action: `lineup` spaces a rank in a row; three men in an arc behind a lord, clear of each lens's line to him, are placed by hand. |
| The ground under Ignis's canter eased over 4 m where the flat Qin field steps up a block (x -54) | `IG_RIDE.ground` (read by `ridePathOf`) | horse-riding `ridePath` (`groundAt`) | The kit reads whatever ground it is given for the body and every hoof; a ground of blocks steps 1 m in one frame under the body's centre (check-film-motion: "ignis rises 1.00 m in one frame", 326.9). The easing is an erosion then a mean, so a hoof over the step is in the block for a few frames and never in the air. The riding test rides on flat ground; no skill eases a block step. |
| The End-Walkers' and Vex-Ahl's step down off the Obsidian Door's sill | `offSill` in `directRift` | cineGait routes, body-acting | The walk takes the ground under it, so the 1-block sill was a drop in one frame (check-film-motion, 458-463); no skill steps a walker down a block. Eased over 0.7 m past the sill's edge. |

## Made by hand in clips 9-12 (build-critic round 02, 2026-11-28)

What the round-02 builder of clips 9-12 wrote that no skill's module or game file has. Everything else is a skill's call:
the riding kit for the wolves and the pig (`createRideBeast`, added to `cineRide.js` this round with its tests), the
archery kit for Aaron, the Bog-Benders and five rank archers (`createArcher`, `carry`, `shots` with the volleys' `time`),
body-acting's `act`, `reach`, `pointArm`, `idle` and `runStyle`, cineGait's `route` for every runner of the horde, the
face script's beats and `after`, and `mosaic` for Florin's nightclothes.

| Thing | Built in | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| Florin's lord's bed, 3.3 x 2.2 m, of the game's blocks (dark oak planks and logs, white, blue and yellow wool) | `bed()`, `blockBox()` in `brokenSetsGemini4.js` | `src/bed.js`, the game's bed | The user, N-25: "His bed is too small for a lord anyway. You need to make it much bigger". The game's bed is 2 blocks long, for a player 1.8 m tall; the lords are 2.13 m. Its quilt is three slabs over the body (a middle and two sides falling to the mattress), not a cloth: a draped cloth (`cineBake.js`) was not tried this round. |
| A night table with a candle on it beside the bed | `nightStand()` in `brokenSetsGemini4.js` | the game's candle block | The game's candle picture is a thin sprite on a 16-pixel face; tiled on a box it is mostly empty. The candle is a box of white wool, the flame the series' `fire()`, its light the shot's declared source (12-04). |
| The wolf's reins, tied to the sides of the game's collar, and a pelt on its back where the rider's legs need his hips higher | `createRideBeast` in `cineRide.js` | the game's wolf (no saddle and no reins in the game) | Dire-wolves ridden by the Yan are the story's, not the game's; the collar is the game's (a tamed wolf's), the reins are the riding kit's straps. |
| The pig's saddle as a leather box | `BEASTS.pig.saddle` in `cineRide.js` | the game's saddled pig (`pig_saddle.png`) | The game draws a saddled pig with a sheet of its own; that sheet is not in this project's `public/assets`. |
| The aim of the carrot on a stick from Florin's fist, a little under level, to a point ahead of the pig's head | `holdRod()` in `brokenFilmGemini4.js`; `florinOnPig` on the cast page | the game's `handheld_rod` display | The game holds the rod out and up from a player sitting low on a small pig; from a lord's seat on a pig 1.5 times the game's the carrot would hang a metre over its head. The item and its size (the iron sword's, 0.98) are the game's. |
| A lava channel (magma at its edges) beside Ignis's ride, and snow on the ground where Aaron's wolves run | the film's top, after `buildSets` | the game's blocks | The line names them ("across lava, swamp, sea, and blizzard"); the ground there was grass. The blocks are the game's `LAVA`, `MAGMA_BLOCK` and `SNOW`. |
| The horde pressing at the walls once its runners arrive: treading, leaning in, every third striking at the wall, the rank surging | `hordeGait()` | army-rush-battle, body-acting | Each runner's way to the moat is cineGait's `route` (N-30); a crowd copy massed against a wall has no move in a skill, and only its gait's keys can be posed. |
| Lenses typed: "Goodnight" beside the bed (`bedSide`), "Over sea" on Florin at the ship's bow, "Into the moat" from over the moat, "The burning sky" over the rank's shoulders, the lords' reactions to "Surprise!" (`fr`) | the shot list | camera-shots `frameFor` | `frameFor` sizes standing figures; a lord lying in bed and a rider on a deck are placed by hand and checked by `check-film-crowdcam`. |
| The Qin standard-bearer's grip: the standard set in his right fist each frame, upright, held a metre up its pole | `directRide` | the spear's carry (`carryHeld`) | `flag()` is a set piece in the world, not a prop in a hand (above, "not yet checked": the game's banners); it is stood where his fist is. |
| Where the wall's second fight stands (along the wall walk, a little across it, 0.5 m in from the merlons) and the End-Walker's arms laid in to a third of collapse's 'back' as he lies | `brokenWallPair.js` (`times.axis`, `walker`, `armsIn`) | sword-fight `standCut` (solves the pair from a mark and a line), body-acting `collapse` | The kit solves where the two stand from a mark it is given; the mark and the line were found in `round-02/builder-09-12/studies/wallpair.mjs` so that no corner of either figure is in a merlon or past the walk's inner edge. `collapse`'s back fall throws the arms 0.9 rad out, a span of 3.2 m for a man 2.9 m tall, wider than the 2 m clear between the merlons and the edge: the arms are brought in over the fall. |
| The throw off the wall: out over the parapet at 2.6 m/s, flailing in body-acting's `fall` tipped over by `fly` | `fighterPlace` (L.wall) | sword-fight `throwDown`, body-acting `fall`, `leap` | `throwDown` lands on the ground the man stands on; a fall off a height into water is not in the kit. The pose is the kit's; the arc is the old table's with the speed out raised so he clears the wall's face. |
| The horde's runners whose own route comes within 1.8 m of the arrival's lens left out of the charge for that shot's seconds | `hitClear()` in `drawSiegeCrowds` | camera-shots `archerShot` (the arrival's lens), army-rush-battle (lenses that stand where nobody walks into them) | `archerShot` places the arrival's lens by the target and the archer, not by a crowd; each runner now has a route of his own (N-30), and some ran through it. The army kit's rule is the lens's place; here the lens is the archery shot's, so the few runners in its way are taken out for 0.8 s instead. |
| The horde after the gate bursts: the wedge on the bank, the four files across the bridge beside the ram, the stream through the gate after Bram falls | `hordePour()`, `hordePress()` in `brokenFilmGemini4.js` | army-rush-battle (`cineArmyBattle.js`: two armies meeting), cineGait `route` | The army kit plays two hosts meeting on a field; a horde pouring through a gate held by one man is not in it. Each runner is on a cineGait route of his own; where he goes and when are written here, from the gate, the bridge, the ram and Bram's fall. |

## Made by hand in clips 5-8 (build-critic round 01, 2026-11-28)

What the builder of clips 5-8 wrote that no skill's module or game file has. Everything else is a skill's call: the
bodies through body-acting (`act`, `idle`, `reach`, `pointArm`, `resolve`, `runStyle`, `groupRun`, `POSES.kneelBeside`,
`commandPoint`, `commandRaise`, `cheer`), the speaking shots through camera-shots `framedShot` with the scene's own
director as its `pose` (`framedB` in the film: the way to move the typed lenses above), George's ride through the riding
kit (`ridePath` with a `rears` entry, `createMount`), the light through cinematic-look (`natural` with `time`,
`sources`, `side: 'face'`, `expose`, `bounce`; `blueNight` with the scene's real fire declared).

| Thing | Built in (`brokenFilmGemini4.js`) | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| The emperor's arms acted while he sits (the laurel touched, the cup to his mouth on the couch; his hands on the throne) | `kingCouch`, `kingThrone`, merged into `still(..., { sit })` | body-acting `act()`, `resolve`, `POSES` | The skill's poses are standing poses (a stance solved onto the legs); a seated body has none, so only the arm keys of a performance are laid on the rig's own sit. |
| Florin's head coming up off the pillow as the beacon wakes him (9 frames, eased) | `directRealms` | body-acting `act()`, `POSES` | As clip 12's Florin: a body lying on its back has no pose or move in the skill. He is up and running from the next cut. |
| The toga dance: two courtiers to their own counts, an arm up to one count and the other to the next | `danceOf` | body-acting `POSES`, `act()` | The poses are the skill's (`cheer` and its mirror, with the hips leading); the skill has no dance, so the sequence of beats is written here. |
| The messenger from the tower's stair to its top across the cut into "The order" | `directLight` (`MSG_RUN`, `MSG_MARK`) | the set; the pathfinder | The set's stair (`brokenSetsGemini4.js`, III) ends two blocks under the tower's top and outside its parapet: there is no way up for a route to take. |
| The Legion's arms raised on Ignis's word, each man on his own delay and up in 5 frames | `drawCrowd` ('realms') | body-acting "Timing"; `cineArmy` | The delays (7-22 frames) and the strike are the skill's numbers; a crowd copy has only its `brandish` key, which is eased here instead of switched on one frame. |
| "My other shoe!": the lens pans after Florin from one place in his room | the shot list (`C.follow`) | camera-shots `framedShot` | A runner going round in circles needs a frameFor key every 7 frames and a lens that circles with him; the director's own follow lens holds the room still and keeps him in it. |
| Each speaking lens's side measured clear of the set and the cast (round 01, second builder) | `clearSideB`, `lensScoreB` (used by `framedB`) | camera-shots `bestSide`, `headSeen`; `check-film-crowdcam` | CAMERA_SHOTS.md's known limit says "nothing checks what stands between the lenses and the figures", and `bestSide` looks only at the figure's own arms and the bodies it is given. The skill's own calls do the work (`frameFor` for each side in `bestSide`'s order, `headSeen` past the cast); written here are only the block tests (the lens not inside a block, no block on the line to the eyes, blocks within 2.2 m of the lens under 30% of the picture, as the crowd check counts them). **Round 02 (B2-X-04):** it missed a ledge, a white block and a wall that filled 35-59% of the picture 2.5-6 m off, and it scored one key time. It now counts every block standing on the land (not the slope or the floor) and every figure and the scene's props (the slime, the couch, the throne, the chests, the bed, the boats) over the WHOLE picture up to 0.9 of the way to the face (more than a quarter refuses the side), and a single-key lens is scored at its key and 0.5 and 1 s either side. |
| ~~The speakers' eyes levelled after the face script (clips 5-8)~~ **retired in round 02** | was `LEVEL_B`, `levelClipsB` | | Replaced by the film-wide `headsLast` on body-acting's new `uprightHead` (a skill's call, not an invention): the heads measured at 17-40 degrees were nods stacked on the pose, which `levelHeadWorld` (roll only) left (round-02 `builder-05-08/tools/heads-study.mjs`). |
| The climb on the open north-east slope, its two lenses placed from the set's blocks (round 02) | `MSG_RUN`, the shots "The peak at night", "He climbs" | camera-shots `travelCam` (used for "He climbs"), `frameFor`; the set | No lens stood clear where the climb was staged (round 01's scorer: "NO SIDE CLEAR"); the route and the first lens were found by a study of the set's blocks without a browser (`builder-05-08/tools/climb.mjs`), since `frameFor` does not look at blocks. The ground is the director's `smoothGround` (no skill walks up whole-block steps without a hop). |
| Pell standing on the beacon's iron base to polish the beacon block (round 02) | `PELL_ON_BASE`, `pellPolish` | body-acting `reach` | The game's beacon is a block on a 3x3 iron base a block high: from the tower floor no arm reaches the beacon block, so he stands where a player would. The strokes are the skill's `reach`. |
| "Boats and frogs": an insert of the boats and frogs on the water under Vira's voice (round 02) | the shot list | camera-shots `frameFor` (`facing` for a subject that is not a figure) | The boats and frogs are where she looks: no lens on her face holds them. |

## Made by hand in clips 1-4 and the shared kit (build-critic round 01, group A, 2026-11-28)

Everything else in group A's fixes is a skill's call or the game's: the court's bodies through body-acting (`act` on
`idle`, `lineup`, `reach`, `pointArm`, `resolve`, `POSES.commandRaise`, `recoil`, `blendPose`), the gifts' and the oath's
lenses through camera-shots (`framedShot` with the oath's own director as its `pose`, `shotKind`), Pell's hair through
character-surface (`hairShell`), Vira's potion and Aaron's ice from the game (`potion_of_harming`, the `ice` block's
picture), the cold open's archer from archerShot's own times (`HERO_TM`).

| Thing | Built in | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| The carry beside the head (the fist 0.4 m ahead and 0.6 m out at the belt, the pole leaning 11 degrees out, stood in the torso's frame) | `CARRY_BESIDE` in `ironFigure.js`, worn through `carryAsDesigned` | CHARACTER_DESIGN.md section 2, `CARRY.upright` | The skill's carry (0.6 m ahead, inside the shoulder's line) put every pole across the face from a three-quarter lens (cast-01). The numbers were found against `faceClear` (`cineBodies.js`, new) over the whole armed cast with the game's items. A change of a skill's numbers, opt-in, for the skill's guide to take up. |
| The Praetorians' galea open at the eyes (the bowl shortened to end above the brows, the gold band on it, the cheek guards behind the eyes) | `HELMET_STYLE.open` in `brokenCastGemini4.js`, set by `brokenDressGemini4.js` | character-surface `helmet()`; FACIAL_ACTING.md, "Designing a face that can act" | The kit's own helmet, cut to the face skill's rule (a brim stops 1.5 px from the top of the face). Replacing it with the surface skill's `helmet()` is the better fix, not done this round. |
| The gift crown | `crown()` (the kit's), its gold softened to the surface skill's `KINDS.gold` | the game's items (`golden_helmet`) | The game has no crown; its golden helmet is a helmet, and the story's line is "a crown of pure gold". |
| Tusker eating the crown (his left hand to George's fist by IK, the crown to his snout and into it, two chomps of the head) | `tuskerBite` in `brokenFilmGemini4.js` | body-acting `act()`, `reach`, `resolve`'s `reachL` | The reach is the skill's (`reachL`, an IK target); no skill eats a thing, so the path of the crown and the chomp are written here. |
| Florin's chest on two straight arms, sagging him, set down; a mariner pair carrying it between them | `giftOf(FL)` (`CA.reach` both arms), the chest placed between the fists | CHARACTER_DESIGN.md, "No two-handed carry ... built yet"; `src/chest.js` | The arms are the skill's reaches; the chest is put between the fists each frame (no skill carries a thing in two hands). The chest stays the kit's (`chest()`, "not yet checked"): the game's chest is a world block with a lid, not built as a prop yet. |
| The emperor's seated acting on the throne (the lazy wave, the beckon, the lean in, the shrink from the potion) | `kingSeatA`, merged into `still(..., { sit })` | body-acting `act()`, `POSES` | As clips 5-8's `kingCouch`: the skill's poses are standing ones, so only a performance's upper body is laid on the rig's sit. |
| The side of each lord's shot chosen by the face it shows: of the sides camera-shots' `bestSide` scores best for the head seen, the one the face is most turned to; for a two-shot, the less seen of the two heads; a side whose lens stands in the dais's steps not tried (round 01, second builder) | `faceSideA`, `faceA`, `faceR` in `brokenFilmGemini4.js` | camera-shots `bestSide`, `headSeen`, `frameFor` (CAMERA_SHOTS.md 11) | `bestSide` scores one figure and keeps the first of the best `seen`, though a head turned to the man beside him faces another side (George's accusation stood 60 degrees off its first side); it does not know a set's steps. Both are small options `bestSide` could take (`by: 'facing'`, several figures, a `clear(pos)` test) |
| The courtiers' step back as a walk of 0.8 m with the recoil's upper body on it | `directOath` (courtiers) | body-acting `POSES.recoil`, `act()` | The recoil is the skill's, on each courtier's own delay; the step is the film's walk, since a beat moves no feet. |

## Made by hand in clips 1-4 and the shared kit (build-critic round 02, group A, 2026-11-30)

The rest of this round's group A changes are a skill's call or the game's: every archer of the cast page and Aaron and the
Bog-Benders in clips 2-4 on the archery kit (`createArcher`, `archer.carry`; the bow arm from body-acting's `reach`), the
Yan's dire-wolves and the cast page's wolf and pig the game's (`createRideBeast` on the riding kit's route), Florin's
head over his bend held by body-acting's `uprightHead` and `uprightInPicture` (`HEAD_FREE`), the Legion's lava declared to
the `natural` look as the scene's fires, the emperor's and the realms' lenses by `framedShot`/`frameFor`.

| Thing | Built in | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| The open galea's cheek guards hinged back to the rear of the head's sides (behind the ear's line, 4.5 cm proud, plain steel) and its neck guard hung from the bowl's rim | `galeaHelmet` (`HELMET_STYLE.open`) in `brokenCastGemini4.js` | character-surface `helmet()` (CHARACTER_SURFACE S3) | The skill's helmet is navy steel with a brow plate and azure glows, and would change the Praetorians' look (red crest, gold band, iron); the cast's look is kept and only its pieces are moved off the face: from 0, 30, 45, 60 and 90 degrees no part of the face or the front 60% of the side is hidden (`builder-01-04/tools/study-kit.mjs helmets`) |
| A face's cover measured on the face itself when a lens's side is chosen (25 rays to the head's front, past the others, what they hold and the figure's own arms) | `faceCoverA` in `faceSideA`, `brokenFilmGemini4.js` | camera-shots `bestSide` / `headSeen` | `headSeen` sends five rays to the head's middle plane: George's staff crossed Tusker's face between them. A `rays` option on `headSeen` would let the skill do it |
| George grounds his staff at his right side, a little behind him, while he presents the crown and accuses Tusker | `giftOf(GE)` (`staffBack`) | CHARACTER_DESIGN.md (the carry: a scene that poses the arm owns it), body-acting `act` beats | No skill places a staff that is not used; behind the plane of both faces, no lens before them sees it cross one |
| The porters of Florin's chest each hold it by one end with the hand on its side, the spear in the other (the left porter's in his left hand for the carry) | the mariners in `directOath` | CHARACTER_DESIGN.md, "No two-handed carry"; body-acting `reach` | Two men carrying one chest is not in a skill; with both arms typed forward, each spear stood up through the chest |
| The carrot on a stick held with its picture upright (the rod, the picture's diagonal, 45 degrees up and forward, the carrot hanging straight down from its tip) on the cast page | `florinOnPig` in `brokenCastIndexGemini4.js` | horse-riding's seat (`createMount`), the game's item | No skill holds an item as a fishing rod; the game holds a picture upright in the hand |
| The cold open's stretches chosen by what they show (each ending a frame before the next cut; the ram's heave first; the arrow run on to its hit; the king's line left out while its lens shows his profile; the duel run on to fill it) | the block "clip 1 ... the cold open's stretches", `COLD_LINE_A` | camera-shots, the story's own `coldOpen` | A cold open is a montage of the film's own shots; no skill chooses one |

## Made by hand in clips 13-16 (build-critic round 01, group D, 2026-11-28)

Everything else in group D's fixes is a skill's call: the gate's fights on the sword-fight kit (`swordKit`, `standCut`,
`blowKeys`, `keepBlade`, `footwork`, `markPath`, `parryPose`, `kit.out.bearDown` / `borneDown`, `goDown`, `throwDown`,
`cineActing.dodge` and `kick`), the melee's lenses through camera-shots (`twoSharp`, `fightWhip`, `whipSmear`), the
emperor's death on the same kit (`standCut`, `goDown`, `dropPath`), the bodies of the Jin lines and of Pell through
body-acting (`posesFor`, `idle`, `act`, `reach`, `resolve`), the nights through cinematic-look (`blueNight` with its
sources declared: the gate towers' own lanterns, the beacon's fire).

| Thing | Built in | Looked for | Why it is by hand |
| --- | --- | --- | --- |
| ~~The head rolled level in the world after a body is posed (at most 6 degrees left)~~ **retired in round 02 (group B, N-15): `duelTools().play` calls body-acting's `uprightHead` now, and the film's `headsLast` holds every head last in the frame** | `levelHeadWorld` in `brokenGateDuel.js`, called by `duelTools().play` | body-acting `resolve`, the duel's `levelHead` | A swing's lean and twist on a trunk turned 'YXZ' tip the head whatever `headRoll` says; no skill call levels a head in the world (asked of the skill as an additive call, REVIEW-13-16 13-02) |
| A cut on a blade stood with its parry's distance searched over 0.2-1.1 m | `onBlade` in `brokenGatePairs.js` | sword-fight `standCut` (tries five gaps round `PARRIES[kind].gap`) | An End-Walker's arms are 1.4 m long: the kit's five gaps missed a hanging and a high parry by 25-30 cm; the search is the kit's own call, repeated |
| The two-shots and over-the-shoulder lenses read from the fighters' marks | `pairCam`, `atMark`, `faceAt` (`MLENS`) in `brokenFilmGemini4.js` | sword-fight test `pair()`, camera-shots `frameFor` / `framedShot` | SWORD_FIGHT.md limit 7: there is no two-shot helper; `pairCam` is the test's `pair()` on the film's marks. `frameFor` needs the figures posed when the lens is solved, which the shared shot list cannot do at load |
| The End-Walkers blinking away from the man they cut down and back at the gate's passage for Vex-Ahl | `brokenGatePairs.js` `direct` | the battle table's `blink` | A staging of the film's own blink (the poof), so that Bram holds the gate alone, as the narrator says |
| The boy going down 3 frames after his father on the same sweep | `brokenKingFalls.js` | sword-fight `standCut`, `goDown` | No skill stands one blade through two bodies: the king's contact is stood; the boy's is the sweep going on (unmeasured) |
| The stage's block clouds left out of the nights of clips 13-14 | `light()` in `brokenFilmGemini4.js` | cinematic-look (`boxClouds`) | A named look hides them itself; under `natural` at night they are white boxes lit by their own emissive, and no skill dims them |
| ~~The heads `play()` levelled, levelled again after the face script turns them~~ **retired in round 02 (group B): `relevelHeads` is gone; `headsLast` runs after the faces and the director's looks** (the builder that took over, 15:40) | `relevelHeads` in `brokenGateDuel.js`, called by the film's director after `FACES.apply` | facial-acting `applyFace` (its head turn has no world level), body-acting | `applyFace` turns the head about its own axis after the body is posed; on a trunk leant into a swing or a kneel that turn is a roll in the world (Bram 25-35 degrees in "Run!", the kneeling king about 45) |
| A face lens anchored on the head's own place (a crouch, a lean, a kneel) | `faceHead` in `brokenFilmGemini4.js` ("Run!", "He rises", "Why did no one come") | camera-shots `frameFor` | `frameFor` sizes a standing figure; a crouch or a kneel "comes back short" (CAMERA_SHOTS.md known limits), and a lens aimed at a mark's height put Bram's mouth under the subtitle |
| A walker's height up whole-block steps: a hop over about 7 frames before each block, landing on its edge | `climbY` in `brokenFilmGemini4.js` (the flight, clip 14) | body-acting gaits, `cineGait.js` routes | No skill takes ground that steps: the route is flat and the film set the body on the block under it, a metre's jump in one frame at each step (check-film-motion, 9:31-9:37) |
| A lens ahead of two climbing figures, riding above the ground they climb | `fleeCam` in `brokenFilmGemini4.js` ("Flight") | camera-shots `travelCam` | `travelCam` takes one fixed `ground` height for the whole run: on a route up steps a lens ahead at head height is inside the hill (6.7 s of rock in round 01's first build) |
| Two fires burning before the gate through the siege night (where the defenders' fire arrows fell), declared as the ram shots' light | `RAM_FIRES` in `brokenFilmGemini4.js` (the set's own `fire()`) | cinematic-look `rig.practical`, the set's `fire()` | The ram's night had no light of its own behind the crew (the user's N-13, four turns of exposure); a real source is the skill's method, and the burning city already uses `fire()`. Their place is staging, not the set's |
| The lens searches on the film's own figures (the kit's fights as played, the gatehouse, the gate's open leaves) | `builder-13-16/tools/lens-search*.mjs`, `lens-king.mjs`, `lens-study*.mjs` (tools, not film code) | camera-shots `frameFor`, `twoSharp` | No skill places a lens against several moving figures and the set's walls at once; the film keeps the numbers found |

## Made by hand in clips 13-16 (build-critic round 02, group D, 2026-11-30)

| What | Where | The skill or game item looked at first | Why it is made here |
| --- | --- | --- | --- |
| The emperor's torch on the flight up the peak (the kit's `torch()`, as the film's other torch-bearers carry it) | `FLEE_TORCH` in `brokenFilmGemini4.js` (clip 14, "Flight", "To the beacon") | cinematic-look N5 (a night with one local source), the game's torch | The flight had no light of its own: two looks and two lens moves left it at mean 0.02-0.05. The story's night run needs a light carried; the torch is declared to the shot's look where it is on each frame |
| A lens ahead of a run up steps, low over the steps it stands over (their mean over 0.6 s), the runners gaining on it | `runAtLens` in `brokenFilmGemini4.js` ("Flight") | camera-shots S9 (`travelCam`, a ground-level run at the lens) | `travelCam` takes one ground height; the peak climbs 16 m under the run (round 01's `fleeCam`, riding over the steps, went into the keeper's hut) |
| A lens from below the climbers up past them to the lit beacon | `toBeacon` in `brokenFilmGemini4.js` ("To the beacon") | camera-shots `frameFor` | "fled ... to the Great Beacon": the destination on screen with them; `frameFor` sizes one standing figure, not a figure and a tower 20 m above it |
| Braziers in Jin's yard and on Chu's dock, lit for the realms' refusals only | `REALM_FIRES` in `brokenFilmGemini4.js` (the kit's `brazier()`, as the throne hall's) | cinematic-look N5; the game's campfire (a block the mesher draws as a log cube) | The user's N-12: the realms' night stayed at 0.11-0.15 under blueNight with a lamp nobody could see; the method that closed N-13 is the scene's own fire, declared |
| The battle table's dead in the gate laid flat as body-acting's collapse lays a body on its back | `DEAD_FLAT` in `brokenFilmGemini4.js` (directMelee, from the burst on) | body-acting `collapse` (BACK), the sword kit's `goDown` | The battle table's `fatePose` (brokenBattle.js, the older engine) lays its dead with both arms, swords and shields straight up; its guards are not armed for the kit, so `goDown` cannot take them |
| A second hold on the ram's log for each man's other hand | `RAM_GRIPS2` in `brokenFilmGemini4.js` (Object3Ds beside the set's grips) | the set's `ram()` grips (one a man) | The crew walked with one hand on the beam and the other arm straight out in the air |
| Bram's run in the last charge: a cineGait route with body-acting's `runStyle`, between his rise and his wind-up | `runIn` in `brokenGateDuel.js` | body-acting S4, the sword test's act IV (`route` + `runStyle`) | The duel's marks are walked by the kit's `footwork`, which steps; a run needs the gait. Made as the sword test makes its run-in |
| Bram turned to the emperor for "Majesty, run!" (a turn offset on his mark) and E4 circling out to his left | `RUN_TURN`, `E3a`/`E3b` in `brokenGateDuel.js` | facial-acting (the look), camera-shots `frameFor` | Squared to E4, every lens that saw his face had E4 in front of it (`tools/run-lens.mjs`) |
| Bram's body set 14 cm up, his head on its side, when he lies face down | `direct()` in `brokenGateDuel.js` | `poseFigure`'s `lie: 'front'` (ironFigure.js) | A block head is wider than the chest is deep: lying face down the face sank into the carpet |
| A body-acting pose on a mark at the director's own ground height | `standHere` in `brokenFilmGemini4.js` | `standActing` (the film's) | the ruins' and the quay's ground is the director's `walkY`, not a typed height |
| The summit's ash and the black dome (clip 18) | `makeSets()` in `clips/clip18/sets.js`: 46 small dark boxes where the crown lies; a black back-face sphere around the lens for the black | the game's items and blocks (ash is not a block here), cineFx particles (soft, not a blackout) | A black picture the narrator speaks over, and ash under a fallen crown, need no model: boxes and a sphere with a basic black material | |
| The fallen crown (clip 18) | `crownMesh` in `clips/clip18.js`: four gold bars and five points, .36 m across, dropped with the game's gravity (entities.js `spawnDroppedItem`: 18 m/s2, stops on the stone, no spin) | the emperor's own crown prop (a head-sized clone came out at the wrong scale) | A crown on the ground is a small gold ring; the head prop is not made to lie on stone | |
| Pell's bench at the film's end (clip 18) | `bench` in `clips/clip18/sets.js`, clip 5's bench rebuilt from its dimensions (I-206) | clip 5's own bench | It is the same bench, rebuilt where the summit stands | |
| The ruined ground's height under a figure (clip 19) | `ground(x, z)` in `clips/clip19/sets.js`: a ray down onto the ruined chunks' own meshes, kept per block | `citadelRuins` (brokenSetsGemini4.js) puts the world's blocks back after meshing, so the world no longer knows the rubble | Figures and lenses stand on what the picture shows, to the block | |
| The blackened throne in the forum (clip 19) | `seat` in `clips/clip19/sets.js`: the game kit's `throne` with its colours darkened, turned to face the forum | `throne` (brokenSetsGemini4.js) | "the blackened throne dragged out into the open": the dragging is not shown | |
| The smoke columns over the burnt city (clip 19) | `puffs` in `clips/clip19/sets.js`: 96 soft sprite discs rising and widening (the ruins' own wisp, taller and darker) | `citadelRuins` smoke wisps, magic-vfx smoke (`fx.fire` landed before the clip leaves the scars) | The view from the summit needs columns that read at 100 m | |
| The sooted laurel and Emperor Ilian (clips 19, 20; the next episode's emperor; B-58, 2026-12-09) | `laurelCrown()` and `emperorIlian()` in `src/cinema/brokenCastGemini4.js` (cast.html lists him): clip 18's `crownMesh` (a ring of four bars, five points) darkened with soot, the gold at the rims and tips, fixed to Ilian's head bone | `crown()` (the cast's gold crown) | The story's "blackened laurel": Aurelian's own crown from the ash, on Ilian's head from VIII.3. Carried loose in Mordrek's hand until it is set down, then Ilian's own (`props.laurel`); clip 20 and the next episode use him crowned | |
| The sealed scroll (clip 20) | `makeScroll` in `clips/clip20/sets.js`: a cream roll with a red ribbon and a gold seal, carried in a hand and tossed by `cineGesture` | none (the story's summons) | The prop of VIII.6-VIII.7 | |
| Qi's fish barrel and Florin's ledger (clip 20) | `barrel` and `lectern` in `clips/clip20/sets.js`: an open wooden tub with fish boxes; a lectern with a book and six gold ingots | none | VIII.7 "tosses his into a fish barrel", "counts gold into his ledger" | |
| The end cards (clip 21) | `endCard` in `clips/clip21.js`: wrapped English (Georgia 40 px) over Chinese on the overlay, the picture gone to black | `chapterCard` (common.js: one line each, no wrap) | the moral is two lines long | |

| The keep's throne, fitted to Ilian's sitting pose (clip 20; B-59) | `throne` in `clips/clip20/sets.js`: a seat (top .33 m, ending behind the knees), a back, two arms and a footrest (.15 m), built round the pose's measured thighs and boots (`clip20/seat2.mjs`) | `humbleThrone()` (a solid block the legs sat in) | README guideline 2: a seat is built round the body that sits in it | |
| The keep's door made bigger (clip 20; B-59) | `edit` in `clip20/sets.js`: the world's own blocks cleared at x 66-70, y 4-7 of the hall's south wall | the voxel hall's 3 m x 3 m door | Every head and hat has 1.4 m over it and every body 2 m beside it (README guideline 2); no beams in the hall | |