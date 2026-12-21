# The scene menu: every scene the skill tests already make, by what a story needs

The user, 2026-12-14: "overall skill usage are still far from maximized as I pointed out. Can you find out ways to
improve skill usage and use the scenes in the skill tests as much as possible?" The same day, clip after clip in
episode 2, test scenes that fitted the story were not used: the archery test's captain-and-rank volley, the rider struck
from his horse, the runner taking arrows on his board, two cavalry troops meeting, mounted archers, body-acting moves.

This page goes from the scenes to the story. Its other two directions:
- from a story's **verb** to the call that makes it and the check that fails without it: `film/guides/SKILL_CALLS.md`;
- from a **situation** to the scenes and their time windows: `film/references/skill-tests/NOTES.md`, "Find a Reusable
  Scene by Movie Situation", and each skill's own `NOTES.md` (frame by frame, critic bars).

**How it is used: the menu pass** (`SKILL_CALLS.md` rule 0). Before a clip's plan is written, the builder goes through the
groups below for the clip's kinds and looks at their contact sheets. In the clip's `ANNOTATED_STORY.md` goes a table:
the scene, the beat it fits, used or not, and why not. The default is to use it, bending the story slightly to fit (the
story and the plan are written for the skills). Every shot of the plan is marked `copy of <scene>`, `crowd` or
`invented`; in a battle, every moment one man does a skill's verb is a copy (`SKILL_CALLS.md` 6a). The critic reads the
table and looks at the sheets for scenes left out (`film/BUILDER_CRITIC.md` §1).

## The contact sheets

One frame per shot of each test, drawn from its Theater page on 2026-12-14 (fresh bundles of today's code), labelled
`<TEST> <scene> · <act> <shot id>` with the shot's start in the test (seconds) and a caption. The ids are the test's own:
the S-number (or G, N, L) of its `NOTES.md` and the shot's id in its story's `CUT`; a test without ids in its code is
numbered by shot (`shot 12`). BEFORE controls (anti-patterns) are left off the sheets.

| Test | Page | On the sheet | Sheet |
| --- | --- | --- | --- |
| ARCHERY | `skilltest-archery.html` | 21 shots, S1-S9 | [ARCHERY.jpg](../references/skill-tests/menu/ARCHERY.jpg) |
| ARCHERY_PIGLIN (a crossbow at a golem) | `skilltest-archery-piglin.html` | 13 shots | [ARCHERY_PIGLIN.jpg](../references/skill-tests/menu/ARCHERY_PIGLIN.jpg) |
| HORSE_RIDING | `skilltest-horse-riding.html` | 50 shots, S1-S14 | [HORSE_RIDING.jpg](../references/skill-tests/menu/HORSE_RIDING.jpg) |
| HORSE_ARCHERY (a canyon chase) | `skilltest-horse-archery.html` | 17 shots, acts I-III | [HORSE_ARCHERY.jpg](../references/skill-tests/menu/HORSE_ARCHERY.jpg) |
| SWORD_FIGHT | `skilltest-sword-fight.html` | 28 shots, S1-S10 | [SWORD_FIGHT.jpg](../references/skill-tests/menu/SWORD_FIGHT.jpg) |
| BODY_ACTING | `skilltest-body-acting.html` | 19 shots, S1-S17 | [BODY_ACTING.jpg](../references/skill-tests/menu/BODY_ACTING.jpg) |
| ARM_ACTING | `skilltest-arm-acting.html` | 21 shots, G1-G21 | [ARM_ACTING.jpg](../references/skill-tests/menu/ARM_ACTING.jpg) |
| CAMERA_SHOTS | `skilltest-camera-shots.html` | 35 shots, S1-S23 | [CAMERA_SHOTS.jpg](../references/skill-tests/menu/CAMERA_SHOTS.jpg) |
| CROWD_SHOTS | `skilltest-crowd-shots.html` | 13 frames of 10 shots, S1-S12 | [CROWD_SHOTS.jpg](../references/skill-tests/menu/CROWD_SHOTS.jpg) |
| FACIAL_ACTING | `skilltest-facial-acting.html` | 15 frames, S1-S9 | [FACIAL_ACTING.jpg](../references/skill-tests/menu/FACIAL_ACTING.jpg) |
| FIGHT_SCENES (older: read its Known limits) | `skilltest-fight-scenes.html` | 26 shots, acts I-V | [FIGHT_SCENES.jpg](../references/skill-tests/menu/FIGHT_SCENES.jpg) |
| DRUMMING | `skilltest-drumming.html` | 16 shots, S1-S16 | [DRUMMING.jpg](../references/skill-tests/menu/DRUMMING.jpg) |
| ARMY_RUSH_BATTLE (round 15, "Two Hosts on the Snow") | `skilltest-army-rush-battle.html` | 42 shots, S1-S26 | [ARMY_RUSH_BATTLE.jpg](../references/skill-tests/menu/ARMY_RUSH_BATTLE.jpg) |
| HAMMER_ANVIL (the hammer and anvil) | `skilltest-hammer-anvil.html` | 46 shots | [HAMMER_ANVIL.jpg](../references/skill-tests/menu/HAMMER_ANVIL.jpg) |
| ALLIANCE_RUSH (a rush with a dragon and beasts) | `skilltest-alliance-rush.html` | 36 shots | [ALLIANCE_RUSH.jpg](../references/skill-tests/menu/ALLIANCE_RUSH.jpg) |
| MAGIC_VFX (the battle of Reedford) | `skilltest-magic-vfx.html` | 48 shots, S1-S29 | [MAGIC_VFX.jpg](../references/skill-tests/menu/MAGIC_VFX.jpg) |
| CINEMATIC_LOOK | `skilltest-cinematic-look.html` | 13 frames, one a look | [CINEMATIC_LOOK.jpg](../references/skill-tests/menu/CINEMATIC_LOOK.jpg) |
| CHARACTER_SURFACE | `skilltest-character-surface.html` | 6 frames, one a part | [CHARACTER_SURFACE.jpg](../references/skill-tests/menu/CHARACTER_SURFACE.jpg) |

Every frame of a test at 30 fps, for reading a moving moment: `outputs/references/skill-tests/<TEST>/frames30/` (the
skill's `NOTES.md` says which). Redrawn after a test changes: `film/scripts/scene-menu.mjs` (its header: a detached page
job, then `--compose`; captions, picks and scene windows are in `film/references/skill-tests/menu/menu.json`). The
2026-12-14 drawing: bundles in `outputs/references/skill-tests/menu-bundles/`, frames in
`outputs/references/skill-tests/menu/<TEST>/frames/` (three a shot, at a quarter, a half and three quarters: a frame
of a moving moment can be swapped by a pick in `menu.json` and `--compose`, no page), the job
`outputs/references/skill-tests/menu/menu-job.sh` (a build, then the frames, one page job at a time; about 20-150 s a
test).

## The groups

In the "Copy from" column a file is in `src/cinema/skillTests/`; `:N` is a line in the same file. "Moves" files hold
each act's set-up and kit calls and, at the end, the cameras keyed by shot id; open the act's block and the shot's
camera line. A scene listed in one group is not repeated in another: look in the neighbouring group too.

### 1. A fight on foot

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| SWORD_FIGHT S2 (II shots 2-4) | Two men circle in low guard; a close face for each | a stand-off before a duel; a challenge taken up; two champions size each other up | `swordFightMoves.js:106` (Act II) | SWORD_FIGHT |
| SWORD_FIGHT S3 (shots 5-6) | Three cuts and three parries in half a second | a duel between equals opens; a hero tested; a quick exchange inside a melee | `swordFightMoves.js:106` | SWORD_FIGHT |
| SWORD_FIGHT S4 (shots 7-9) | An overhead caught on a high parry, a bind, thrown off; the answering cut avoided by a step back | a test of strength; a stronger enemy; the turn of a duel | `swordFightMoves.js:106` | SWORD_FIGHT |
| SWORD_FIGHT S5 (shot 10) | The one thrust, swept up and past the chest | a treacherous lunge; the only thrust of a fight; a parry that saves him | `swordFightMoves.js:106` | SWORD_FIGHT |
| SWORD_FIGHT S6 (shots 12-15) | Cuts laid across a board; a level cut leant out of; a sweep at the legs | a shield man holds a gate; sword against shield; a guard who will not give way | `swordFightMoves.js:170` (Act III) | SWORD_FIGHT |
| SWORD_FIGHT S7 (shots 16-18) | The shield bash drives him a metre; the front kick throws him on his back | breaking a stand-off; a brawl; the only way a man is thrown | `swordFightMoves.js:170` | SWORD_FIGHT |
| SWORD_FIGHT S8 (shots 19-21) | A run in, a leap over a ducked guard, a skid, the overhead that breaks the board; he gets up | a hero's set piece; storming one defender; the board broken before the end | `swordFightMoves.js:234` (Act IV) | SWORD_FIGHT |
| BODY_ACTING S4 | A heavy runs at the lens, sprints, leaps flat and slams with both hands | a brute charges; a boss joins the fight; a leap onto an enemy | `bodyActingMoves.js:221` (Act III) | BODY_ACTING |
| BODY_ACTING S6 | A probing thrust, both hands raised, the chop, the press on the board, torn away | a hero breaks a shield-bearer; a heavy blow on a defence | `bodyActingMoves.js:313` (Act V) | BODY_ACTING |
| BODY_ACTING S12-S13 | A point beside a cut on a cane; four chained cuts in four planes | a swordsman shows his skill; practice in a yard; a flurry that ends a fight | `bodyActingMoves.js:637` (Act VII), `bodyActingBasics.js` | BODY_ACTING |
| BODY_ACTING S14 | Three dodges from a mace: a lean, a turn, a step | agile against strong; avoiding a heavy weapon; a hero playing for time | `bodyActingBasics.js`, `bodyActingMoves.js:637` | BODY_ACTING |
| BODY_ACTING S15 | A duck, a step in, a kick in the gut; the man answers on the contact frame | a disarmed man fights back; a brawl; a kick that opens a guard | `bodyActingBasics.js`, `bodyActingMoves.js:637` | BODY_ACTING |
| BODY_ACTING S11 | A straight-arm shove, then a forearm grab and a struggle | a scuffle; an arrest; a disarm; two men wrestling for a weapon | `bodyActingMoves.js:378` (Act VI) | BODY_ACTING |
| FIGHT_SCENES II (shots 6-11) | One man against three, each from another side, each ended by a different blow | a hero alone against several; a last stand; a bodyguard | `fightScenesMoves.js:69` | FIGHT_SCENES |
| FIGHT_SCENES III (shots 12-15) | An axe on a board, again until it splits; the answer; the axe man folded | an axe against a shield; a defence broken by weight | `fightScenesMoves.js:79` | FIGHT_SCENES |
| FIGHT_SCENES IV-V (shots 16-26) | They walk round; a shove with the empty hand; a step back from an axe; a duel inside the melee, the board broken, the cut that ends it | a brawl in a yard; a duel inside a battle; a fight with depth behind it | `fightScenesMoves.js:92`, `:114` | FIGHT_SCENES |
| FIGHT_SCENES I (shots 1-4) | Three fights in one yard, the lens whipping from one to the next on a blow (shot 5 throws a man with a sword: never copy it) | a melee with depth; a camp attacked; a yard fight | `fightScenesMoves.js:39` | FIGHT_SCENES |
| CAMERA_SHOTS S10 | One shot that orbits a single blow | the blow that decides a duel; a strike worth one long look | `cameraShotsFilm.js:362` | CAMERA_SHOTS |
| CAMERA_SHOTS S11-S12 | A snap zoom onto a heavy; a montage of four 9-frame flashes (sword up, mace down, thrust, shield up) | a heavy enters; a fight's tempo told in flashes | `cameraShotsFilm.js:364`, `:370` | CAMERA_SHOTS |
| CAMERA_SHOTS S15-S18 | Both fighters sharp in a three-quarter two-shot; short whips; close sword-fight pace with a slow finisher; a blade across a board, the angle visible | filming any duel close; the cut on a shield shown clearly | `cameraShotsFight.js:44` (the exchange), `:183` (lenses) | CAMERA_SHOTS |
| ARMY_RUSH_BATTLE S14-S17 (`footMeet` to `f2e`) | On the snow single men meet, circle, fight: a diagonal on an upright blade, a cut across the board, leant out of, a sweep, the bash, the kick | the lines mix; man against man inside a battle; the sword test inside a host | `armyRushBattleDuels.js:77` (createDuels), `:131` (lenses); `armyRushBattleMoves.js:197` | ARMY_RUSH_BATTLE |
| HAMMER_ANVIL `footCharge` to `f2e` | The same fights after the anvil's charge, with the charge at the lens first | a foot charge that ends in single fights | `hammerAnvilDuels.js:94`, `:129`; `hammerAnvilShots.js:192` | HAMMER_ANVIL |
| MAGIC_VFX S25-S27 | Runners into a breach at the knee; two pairs meet on the grass; one fight with the whole sword test; sword on a board | a breach stormed; a duel in the middle of a battle | `magicVfxMoves.js:537` (V), cameras `:1146`-`:1168` | MAGIC_VFX |
| ALLIANCE_RUSH `meet` to `bind`, `bash` to `back` | Blades cross at knee height as two lines meet; cut on parry; a bind; a board in the chest, the kick | the meeting of two rushing lines; fights as the lines mix | `allianceRushActsB.js:224`, `:232`, `:243`, `:250` | ALLIANCE_RUSH |
| ALLIANCE_RUSH `leap`, `onBack` | A piglin leaps, his axe on a board; the board in planks, the man under him | a beast-like fighter; a shield smashed by a leap | `allianceRushActsB.js:273` | ALLIANCE_RUSH |

### 2. Archers and arrows

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| ARCHERY S1 (`take` to `again`) | An arrow from the quiver, drawn in 9 frames, held, loosed; it lands in a board 20 m off; the next arrow | a sentry's warning shot; an archery contest; a marksman's demonstration | `archeryMoves.js:55` (Acts I-II), cameras `:267` | ARCHERY |
| ARCHERY S2 (`draw`, `slow`, `hit2`) | The lens goes in as he pulls; the release again in slow motion, the lens pulling out; the arrow arrives | THE arrow of an episode: a commander shot, a boast cut short, a rescue at range | `archeryMoves.js:55`, `:272`; the same 4 beats as `CAMERA_SHOTS` S13 (`cameraShotsFilm.js:377`) | ARCHERY |
| ARCHERY S3 (`rank`, `order`) | Twelve archers, six kneeling, each drawing at his own moment; the captain's straight arm; they loose | "Ready... loose!"; a battle's first volley; a wall defended; a captain's command | `archeryMoves.js:92` (Act III), cameras `:274`-`:275` | ARCHERY |
| ARCHERY S4 (`sky`, `rain`, `peek`) | The volley under its arc; a shield wall takes the arrows one after another; a man peeks over the rim | the receiving end of a volley; men sheltering; the pause after the rain | `archeryMoves.js:92`, `:276`-`:278` | ARCHERY |
| ARCHERY S5 (`walk`) | Three archers walk forward while aiming, each loosing at his own moment | skirmishers pressing; archers covering an advance; hunters closing in | `archeryMoves.js:127` (Act IV), `:280` | ARCHERY |
| ARCHERY S6 (`duck`) | A runner with his board up runs onto their arrows; they stick in his board | storming a position under fire; a messenger through arrows; a charge into a volley | `archeryMoves.js:127`, `:281` | ARCHERY |
| ARCHERY S7-S9 (`comes` to `after`) | A champion in iron comes on through arrow after arrow, the kneeling line in profile, to his knees and up; the captain's last shot; he falls back, axe flying; the still ground | a giant, a boss or a beast brought down by arrows; any kneeling line in profile (`line`) | `archeryMoves.js:149` (Act V), `:283`-`:292` | ARCHERY |
| ARCHERY_PIGLIN | A piglin shoulders a crossbow and shoots three bolts into an iron golem that walks in, shoved back at each, and falls | a crossbow; a monster or a golem shot down; a mob of the game in a story | `archeryPiglinFilm.js:179` (the golem), `:262` (the crossbow), `:363` (the shots) | ARCHERY_PIGLIN |
| ARMY_RUSH_BATTLE S4-S6 (`cavGo` to `rdCav`) | A captain and four archers make ready, his sword up, then down level: loose; the enemy's boards go up; the volley in the sky, then on their line, one falls | a volley on an order inside a battle; the anvil marching under arrows | `armyRushBattleMoves.js:127`-`:140`; `armyRushBattleFaces.js` | ARMY_RUSH_BATTLE |
| ARMY_RUSH_BATTLE S12-S13 (`archers`, `struck`) | The rank looses again on the order, each at his own moment; men crouched under their boards as the arrows strike | the second volley; a block pinned by arrows | `armyRushBattleFilm.js:60` (the battle), `armyRushBattleFaces.js:22` | ARMY_RUSH_BATTLE |
| HAMMER_ANVIL `archersReady` to `peek`, `archersOrder`, `volley2Lands` | The same volleys re-timed, with a look out from under the boards | the same, in a longer battle | `hammerAnvilShots.js:44`-`:49`; `hammerAnvilFilm.js:570` | HAMMER_ANVIL |
| MAGIC_VFX S9-S11 (`behind`, `galen`, `loose`) | Close behind a board with an arrow in it, men peering over; the sword up then pointed down; the rank looses | sheltering then answering; a commander turns defence into attack | `magicVfxMoves.js:228` (II), cameras `:1001`-`:1008` | MAGIC_VFX |
| MAGIC_VFX S12 (`draw`, `slow`, `hit2`) | One archer of a rank draws; his arrow in slow motion with the lens rising; into a man's chest | one arrow that matters inside a battle | `magicVfxMoves.js:228`, `:1013`-`:1041` | MAGIC_VFX |
| MAGIC_VFX S13-S15 (`sky` to `thin`) | A sky full of arrows; the struck, the front man on his knees; volley after volley with a fire behind; from above, turning | a barrage on a mass; a siege's arrow storm | `magicVfxMoves.js:228`, `:1062`-`:1074` | MAGIC_VFX |
| ALLIANCE_RUSH `archers`, `dragonHit` | Archers loose at a dragon; arrows stand in its hide | shooting a beast or a monster; a dragon wounded | `allianceRushActsC.js:86` | ALLIANCE_RUSH |

Archers on horseback are in group 3 (HORSE_RIDING S6-S8, HORSE_ARCHERY, ARMY_RUSH_BATTLE S11).

### 3. Riders and horses

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| HORSE_RIDING S3 (`sizes`, `pace`) | Three horses of three sizes abreast under riders of one height; one pace, three gaits | factions' mounts compared; a lord on a tall horse among his men | `horseRidingMoves.js:133` (Act 0), `:534` | HORSE_RIDING |
| HORSE_RIDING S4 (`walk` to `hooves`) | One horse through walk, trot, canter and gallop; low at the hooves | a courier spurs on; travel gathering speed; a cutaway of speed | `horseRidingMoves.js:183` (Act I), `:538`-`:542` | HORSE_RIDING |
| HORSE_RIDING S5 (`start` to `rear`) | A start from still, a gallop at the lens, a turn leaning in, a sliding stop, a held rear | a rider arrives; a dramatic halt; a rally on a rearing horse | `horseRidingMoves.js:191` (Act II), `:544`-`:548` | HORSE_RIDING |
| HORSE_RIDING S6 (`hunted` to `stuck`) | A hunted rider looks back; the pursuer draws and looses; he ducks beside the neck; the arrow in the ground | an escape on horseback; a courier chased; a near miss | `horseRidingMoves.js:200` (Act III), `:550`-`:554` | HORSE_RIDING |
| HORSE_RIDING S7 (`draw3` to `hit3`) | A mounted archer draws over a galloping horse and looses at the top of the stride; the arrow in the mark | mounted archers on a flank; a rider shooting a sentry in passing | `horseRidingMoves.js:232` (Act IV), `:556`-`:558` | HORSE_RIDING |
| HORSE_RIDING S8 (`rear3`, `struck4`, `down4`) | The shot to the rear; the pursuer shot from his horse; he falls, the horse runs on | a feigned retreat; a rider struck from the saddle; any cavalryman shot down | `horseRidingMoves.js:232`, `:404` (arrows and falls), `:559`-`:561` | HORSE_RIDING |
| HORSE_RIDING S9 (`ahead4` to `wheel4`) | A troop of ten in a wedge: ahead of it, among the hooves, from above as it wheels | a cavalry charge; reinforcements arriving; a flank manoeuvre | `horseRidingMoves.js:259` (Act V), `:563`-`:569` | HORSE_RIDING |
| HORSE_RIDING S10 (`closing6` to `on6`) | Two riders at each other; the board comes up; a blow on the board; back over the croup; his horse runs on | champions joust; a duel of riders; a leader unhorsed | `horseRidingMoves.js:274` (Act VI), `:480` (solveBlow), `:571`-`:575` | HORSE_RIDING |
| HORSE_RIDING S11 (`groups7` to `after7`) | Two troops come on, meet and ride through each other: one unseated by a board, one ducks, one cut, one shot; the ground after | two cavalry forces meet; a skirmish of riders; riders knocked off | `horseRidingMoves.js:293` (Act VII), `:421` (clash), `:577`-`:581` | HORSE_RIDING |
| HORSE_RIDING S12 (`line5` to `held5`) | A line of boards; an arrow in a board; the cut from the saddle; a man bowled over by the horse; pulled up to a rear | cavalry breaks a shield line; a rider among foot; a victory rear | `horseRidingMoves.js:324` (Act VIII), `:438` (foot), `:583`-`:599` | HORSE_RIDING |
| HORSE_ARCHERY | A canyon chase: an ambush archer on a ridge, the hero on a white horse turning his board, a raider archer and a spearman; a cross-pass knock-off | mounted archers in a chase; an ambush in a pass; a rider knocked off in passing | `horseArcheryFilm.js:487` (ambush archer), `:533` (hero), `:594` (raider bow), `:650` (cross-pass knock-off) | HORSE_ARCHERY |
| ARMY_RUSH_BATTLE S7-S8 (`cavRide` to `unseat`) | A champion rides out, sword up; the champions ride at each other; his board comes up; a blade ridden into it with a hit-stop; back over the croup | champions meet before the hosts; a single combat on horseback | `armyRushBattleJoust.js:49` (createJoust); `armyRushBattleMoves.js:153` | ARMY_RUSH_BATTLE |
| ARMY_RUSH_BATTLE S9-S10 (`cavLens`, `ridersAfter`) | The hammer's five riders at a low lens; the two cavalries ride through each other, seen high and turning | a cavalry charge in a battle; two horse forces meet | `armyRushBattleRiders.js:22`; `armyRushBattleMoves.js:156`, `:166` | ARMY_RUSH_BATTLE |
| ARMY_RUSH_BATTLE S11 (`driven` to `chaseDown`) | Horse-archers on the flank of a broken horse; drawn over the gallop; shot from his horse; his horse runs on | mounted archers in a battle; a rout's pursuit | `armyRushBattleChase.js:34`; `armyRushBattleMoves.js:169`-`:186` | ARMY_RUSH_BATTLE |
| ARMY_RUSH_BATTLE S20-S23 (`wheel` to `rear`) | The hammer wheels round their line, from above; the cut from the saddle into braced boards; bowled over by a horse; pulled up to a rear among them | cavalry hits the flank; a rider among foot; the rider who turns the battle | `armyRushBattleFilm.js:274` (riders), `:318`, `:713` | ARMY_RUSH_BATTLE |
| HAMMER_ANVIL `champOut` to `chaseDown`, `wheel` to `pullUp` | The same riders' set pieces re-timed, with the two troops closing and passing through | the same, in a longer battle | `hammerAnvilFilm.js:282` (riders), `hammerAnvilJoust.js`, `hammerAnvilChase.js`, `hammerAnvilClash.js` | HAMMER_ANVIL |
| MAGIC_VFX S17-S23 (`horse` to `through`) | A wedge of five pushes off, hooves throwing clods; from above into the gallop; at the lens; the shock on braced boards; the cut; bowled over; a rear in the centre | a wedge charge into foot; a breakthrough | `magicVfxMoves.js:349` (IV), `:1104`-`:1131` | MAGIC_VFX |
| ALLIANCE_RUSH `cavalry`, `saddleCut`, `bowl` | Horse at the gallop, the captain at its head; riders through the backs of a wing: a cut, a man bowled over | cavalry in a rush battle; riders from behind | `allianceRushActsA.js:259`; `allianceRushActsC.js:32` | ALLIANCE_RUSH |

Getting on and off are in group 12 (travel).

### 4. A big host and its view

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| CROWD_SHOTS S1-S3 (`standArc`, `standFace`, `standThree`) | A host standing: a pass along the rank, out and up in an arc; a hard cut onto one face; the three who lead, the order and each answer | a host drawn up; a muster before a battle; a king's army reviewed | `crowdShotsFilm.js:127` (the crowds), `:310` (lenses) | CROWD_SHOTS |
| CROWD_SHOTS S4-S6 (`rushWide` to `rushOne`) | Two hosts closing, from high over the gap, turning; the cut to the grass, five each in his room; one man alone behind a wipe | two armies charge; the moment before contact; one soldier in the mass | `crowdShotsFilm.js:310` | CROWD_SHOTS |
| CROWD_SHOTS S7-S9 (`chaseOver` to `chaseRider`) | Horse after a rout, over the riders from behind; a whip onto a face, three who run; one rider | a pursuit; a rout; cavalry hunting the broken | `crowdShotsFilm.js:310` | CROWD_SHOTS |
| CROWD_SHOTS S10-S12 (`marchCrane`) | A column on the march from high and off the road; the crane down into a few without a cut; the three at its head | an army on the march; a journey of a host; leaders at the head of a column | `crowdShotsFilm.js:310` | CROWD_SHOTS |
| CAMERA_SHOTS S2-S3 (`line`, `crowd`) | A line-up from below the knee, a dolly; the company from above on a crane | a squad introduced; a muster; waiting ranks | `cameraShotsFilm.js:339`, `:341` | CAMERA_SHOTS |
| CAMERA_SHOTS S6-S9 (`whip` to `atLens`) | A whip-pan onto a face, the charge passes; a runner close, a whip, side travel; ahead of the front rank at the ground; a run at the lens | a charge; a run with the men; the front rank's view | `cameraShotsFilm.js:352`-`:358` | CAMERA_SHOTS |
| ARMY_RUSH_BATTLE S1, S3 (`plan`, `stepOff`) | Both hosts on the snow from high up, turning; the foot steps off beside its general, swords up one by one | a battle's opening; the plan of a battle; an advance begins | `armyRushBattleMoves.js:114`, `:122`; the battle `armyRushBattleFilm.js:60` | ARMY_RUSH_BATTLE |
| ARMY_RUSH_BATTLE S24-S25 (`rout`, `wide`) | Their blocks break, seen steeply from above; the last of the rout, a whip onto a frightened face, three run at the lens, riders behind | a rout; a host breaks; the defeated flee | `armyRushBattleMoves.js:215`, `:221` | ARMY_RUSH_BATTLE |
| MAGIC_VFX S1, S16, S24, S28 (`open`, `march`, `pour`, `split`) | Both hosts drawn up; the foot runs on past a scorch, five at the lens, then halting in lanes; the foot pours into a breach from high and turning; the army split in two from above | the battle's map in pictures: before, the advance, the breach, the end | `magicVfxMoves.js:346` (III), `:537` (V); `magicVfxFilm.js:362` (the crowds) | MAGIC_VFX |
| HAMMER_ANVIL `plan`, `rout`, `lastOfRout` | The two hosts and the lines of attack; the blocks break; the last of the rout | the same, a longer cut | `hammerAnvilFilm.js:89`, `:1224` (the battle from above) | HAMMER_ANVIL |
| ALLIANCE_RUSH `chuHost` to `aerial` | A host comes on at shin height with its dragon behind; the staff set down; the allies and their beasts; a man leaps a bank and the wing follows; at the run, man after man; the alliance streams past; a hoglin over the lens; the dragon takes wing; the gap closes from above | a rush battle like the pillager invasion; armies with beasts; a charge seen from inside | `allianceRushActsA.js:160`-`:266` (one block a shot) | ALLIANCE_RUSH |

### 5. Drums

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| DRUMMING S1-S4 | One drummer and her drum; the sticks on the skin; her face and a shout on the accent; the same beat between her neighbours | a war drum begins; a signal drummer; a ritual | `drummingMoves.js:29` (drums), `:35` (strikes), `:94` (lenses) | DRUMMING |
| DRUMMING S5-S8 | A corps before its host at a march; the commander's fist and shout; the beat doubled down the line, two of them doubled | the march to battle; a signal to advance; the pace quickens | `drummingMoves.js:51` (corps), `:56` (commander); `drummingFilm.js:79` (the host) | DRUMMING |
| DRUMMING S9-S12 | Three drums tiring: full, flatter, late and weak; the commander sees it, doubt to fury | morale failing; a long siege; exhaustion before a rally | `drummingMoves.js:35`, `:56` | DRUMMING |
| DRUMMING S13-S16 | The cloth torn off the great drum, the mallet taken up; the commander beats it himself; the drums answer as one; the host, swords up | a leader rallies his men; the turn of a battle; a last stand begun | `drummingMoves.js:56`, `:94` | DRUMMING |

### 6. A death or a fall

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| SWORD_FIGHT S9-S10 (shots 22-28) | Faces before the end; a head cut ducked into a wind-up; the cut across the chest; slow motion, he folds where he stands, the sword let go; the victor steps over him | a duel's end; a soldier killed; the death of a named enemy | `swordFightMoves.js:281` (Act V) | SWORD_FIGHT |
| BODY_ACTING S16 | Down where he stands, folded forward; the sword drops flat | a soldier cut down; any death by a blade | `bodyActingBasics.js`, `bodyActingMoves.js:637` | BODY_ACTING |
| BODY_ACTING S17 | Down where he stands, stumbling backward, the axe dropped; the victor lowers his sword | a death by a blade, the victor's ending move | `bodyActingBasics.js`, `bodyActingMoves.js:637` | BODY_ACTING |
| ARMY_RUSH_BATTLE S18 (`f3a` to `f3c`) | Inside a battle: a ducked head cut, the cut across the chest, slow motion, down where he stands | a death in the melee; the finisher of a fight | `armyRushBattleDuels.js:77`, `armyRushBattleFilm.js:720` (faces at a blow) | ARMY_RUSH_BATTLE |
| MAGIC_VFX S6, S8 (`strike`, `face`, `landing`) | Lightning among five archers, two thrown, scorched ground; one face thrown in slow motion, landing on his side with the fire's column behind | men thrown by magic; a blast; the survivor who lands | `magicVfxMoves.js:125` (I), `:1196`, `:1253`; `magicVfxFilm.js:604` | MAGIC_VFX |
| ALLIANCE_RUSH `tossed`, `tossedDown` | A hoglin through the line throws men aside; the man where he fell | a beast in a battle; men thrown by an animal | `allianceRushActsB.js:261`, `:267` | ALLIANCE_RUSH |

Falls elsewhere: arrows (ARCHERY S8-S9, ARMY_RUSH_BATTLE S6 and S13, MAGIC_VFX S12-S13: group 2); from a horse (HORSE_RIDING
S8, S10-S12, ARMY_RUSH_BATTLE S8, S11, S22: group 3); thrown by a kick or a bash (SWORD_FIGHT S7: group 1).

### 7. An order or a speech

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| BODY_ACTING S2-S3 (shots 4-5) | A captain's sword flourish, the helmet stop; the straight-arm levelled order; four men, four different answers | a commander gives the charge; an objective pointed out; men cheer, not in unison | `bodyActingMoves.js:77` (Act II) | BODY_ACTING |
| BODY_ACTING S7-S8 | A salute with the sword at the sky, arm and blade in one line; a beckon | an oath; a challenge; "come here" | `bodyActingMoves.js:378` (Act VI) | BODY_ACTING |
| CAMERA_SHOTS S4-S5 (`hero`, `answer`) | A knee-height low hero raising his weapon; the answer, low and tilted, a dolly | a leader's call to arms; the men's answer | `cameraShotsFilm.js:347`, `:349` | CAMERA_SHOTS |
| ARMY_RUSH_BATTLE S2, S26 (`haldor`, `chief`, `end`) | Two leaders' orders, one face each: a sword up in 3 frames and held; an axe up and down; at the end the general holds his sword up | the two sides' orders before battle; the victor at the end | `armyRushBattleFilm.js:600` (the leaders), `:684` (the lenses) | ARMY_RUSH_BATTLE |
| HAMMER_ANVIL `haldorFace`, `order`, `chief`, `haldorEnd` | The general's face, his order; the raider chief; the general at the end | the same, with a face before the order | `hammerAnvilShots.js:41`, `:51`; `hammerAnvilFaces.js` | HAMMER_ANVIL |
| MAGIC_VFX S10 (`galen`) | A commander's sword up, then pointed down; the archers drawing behind him | an order to loose; a defence turned to attack | `magicVfxMoves.js:228`, `:1004` | MAGIC_VFX |
| ALLIANCE_RUSH `staff`, `heroFace`, `order` | A staff set down to halt a host; the captain mounted before his riders; the staff up, held, levelled, a dragon roaring behind her | a leader stops a host; a mounted captain; a sorceress orders the attack | `allianceRushActsA.js:166`, `:191`, `:198` | ALLIANCE_RUSH |

Orders elsewhere: the archery captain's straight arm (ARCHERY S3, group 2); the drummers' commander (DRUMMING S6, group 5);
the three who lead (CROWD_SHOTS S3, group 4); three fists raised (ARM_ACTING G21, group 10).

### 8. A dialogue

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| FACIAL_ACTING S1 | A low two-shot: groggy, the eyes notice first, alarm; the other follows a beat later | waking to danger; spotting a threat; a quiet opening that turns | `facialActingFilm.js:169` (Act I) | FACIAL_ACTING |
| FACIAL_ACTING S2 | A low Dutch-tilt close-up: a cocked brow, then the drop into a scowl | "game on"; a villain decides; a hero's resolve | `facialActingFilm.js:176` (Act II) | FACIAL_ACTING |
| FACIAL_ACTING S3 (S3a-S3e) | Five cuts: over the shoulder, the listener's reaction held, a firm reply in close-up, a cut-in of a smile, a cheated two-shot | any two-person talk: a briefing, a warning, an argument, a reconciliation | `facialActingFilm.js:186` (Act III), `:300` (`act3two`) | FACIAL_ACTING |
| FACIAL_ACTING S4 | The 13 emotions, one after another, on one face | checking how an emotion should read; choosing a face for a beat | `facialActingFilm.js:191` (Act IV), `:301` | FACIAL_ACTING |
| CAMERA_SHOTS S1, S14 (`watch`, `last`) | A held two-shot that pushes in with a rack focus; a tilted close-up pushing in | suspense; a scout's look; a decision taken | `cameraShotsFilm.js:337`, `:380` | CAMERA_SHOTS |

### 9. A court

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| FACIAL_ACTING S5 | Eight people of rank in a line, every face its own, a chest-height dolly, braziers | a court; a council; a war room; nobles waiting on a ruler | `facialActingFilm.js:197` (Acts VI-VII); the faces `:131` | FACIAL_ACTING |
| FACIAL_ACTING S6-S9 | Four two-shots of rank and age: a ruler and a wary counsellor; a queen and her consort; a veteran and a recruit; an old regent and a lord | a ruler and an adviser; a royal couple; an old soldier and a young one; a regency | `facialActingFilm.js:197` | FACIAL_ACTING |
| BODY_ACTING S1 (shots 2-3) | Five figures in a line, each his own stance and living idle, a dolly at the ground, then closer | a squad or a party introduced; a briefing line; guards at a door | `bodyActingMoves.js:48` (Act I) | BODY_ACTING |

### 10. A crowd's reaction

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| ARM_ACTING G16 | Hands over the head in fear at a thunderclap, a look out, slowly down | thunder, a blast, a dragon's roar; fear in a crowd | `armActingMoves.js:169` (Acts IX-X) | ARM_ACTING |
| ARM_ACTING G19-G20 | Prayer: one person, hands together, head bowed; three praying, no two starting together | a temple; mourning; before a battle; a vigil | `armActingMoves.js:182` (Acts XI-XII) | ARM_ACTING |
| ARM_ACTING G21 | Three fists raised, no two together | a cheer; a vow; a crowd agrees with a speech | `armActingMoves.js:182` | ARM_ACTING |
| ARMY_RUSH_BATTLE S19 (`turn`) | One raider at the back turns, a worried face coming round with his board | the moment a host senses it is lost; a soldier hears riders behind | `armyRushBattleFilm.js:97`, `armyRushBattleFaces.js` | ARMY_RUSH_BATTLE |

Reactions elsewhere: four men, four answers (BODY_ACTING S3, group 7); the three who lead answer (CROWD_SHOTS S3) and three
who run (CROWD_SHOTS S8, ARMY_RUSH_BATTLE S25: group 4); the host's swords up (DRUMMING S16, group 5).

### 11. A meal, an object handed over, the hands' everyday moves

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| ARM_ACTING G6-G7 | A reach across a table, a thing picked up, handed over, taken in the other's hand, set down | a letter, a seal, a cup, a weapon handed over; a gift; a trade | `armActingMoves.js:111` (Act IV) | ARM_ACTING |
| ARM_ACTING G8-G10 | A cup taken off the table, drunk with cup and head tipped together, the mouth wiped, the cup set down | a meal; a toast; a drink before a hard word; a tavern | `armActingMoves.js:122` (Act V) | ARM_ACTING |
| ARM_ACTING G11-G13 | An underarm toss caught in two hands; an overarm throw at a target, from the side and from the front | a key, a pouch, a fruit thrown to someone; a stone or a torch thrown | `armActingMoves.js:130`, `:141` (Acts VI-VII) | ARM_ACTING |
| ARM_ACTING G17-G18 | A hand laid on a frightened man's shoulder; two pats, the hand staying as he moves | comfort; a farewell; a leader reassuring a soldier | `armActingMoves.js:169` | ARM_ACTING |
| ARM_ACTING G1-G4 | A wave beside the head and a small answer; a big wave from far off; a point at a far thing on a straight arm; at a near thing on a bent arm | a greeting; a signal across a field; "there!"; showing a thing on a map or a table | `armActingMoves.js:82`, `:96` (Acts I-III) | ARM_ACTING |
| ARM_ACTING G14-G15 | A guard and a jab; the cross | a brawl with fists; a tavern fight; a training bout | `armActingMoves.js:153` (Act VIII) | ARM_ACTING |

### 12. Travel

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| HORSE_RIDING S1 (`on`, `onSeat`) | He walks up to his horse: foot in the stirrup, the spring, the leg over, the reins | a calm departure; an envoy sets out; mounting before a journey | `horseRidingMoves.js:144` (getOn), cameras `:532`-`:533` | HORSE_RIDING |
| HORSE_RIDING S2 (`hurry`, `hurry2`) | He runs to his horse and vaults on; another vaults onto a horse already walking | "to horse!"; an ambush scramble; a scout flees | `horseRidingMoves.js:174` (quick getOn), `:594`-`:595` | HORSE_RIDING |
| HORSE_RIDING S13 (`off`, `offClose`) | Off a tall horse: the leg back over the croup, down its side, he stands by his horse with the reins | arriving at a camp; a parley; entering a hall | `horseRidingMoves.js:437` (getOff), `:590`-`:591` | HORSE_RIDING |
| HORSE_RIDING S14 (`hurryOff`, `hurryOff2`) | Off a moving horse and away at a run; a captain slides down his horse's side, sword out | riding into a fight; a breach; a rescue | `horseRidingMoves.js:459`, `:462`, `:597`-`:598` | HORSE_RIDING |
| ARM_ACTING G5 | A hand over the eyes, looking far | a lookout; the first sight of a city or an army | `armActingMoves.js:96` (Acts II-III) | ARM_ACTING |

Travel elsewhere: the gaits (HORSE_RIDING S4) and the hunted rider (S6) in group 3; a column on the march (CROWD_SHOTS
S10-S12) and travelling beside a runner (CAMERA_SHOTS S7) in group 4.

### 13. Magic

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| MAGIC_VFX S2-S4 (`shamans`, `arc`, `glowhit`) | Masked shamans draw glowing arrows, a star and a streak at each release; the glowing volley over the field; it strikes boards with sparks | enchanted arrows; a magic volley; sorcerers in a host | `magicVfxMoves.js:125` (I), `:985`-`:996` | MAGIC_VFX |
| MAGIC_VFX S5 (`staff`) | A witch's staff: two turns, the crystal drawn as an arc, a burst of thin rays | a spell cast; a sorceress shows her power | `magicVfxFilm.js:527`; `magicVfxMoves.js:125` | MAGIC_VFX |
| MAGIC_VFX S6-S8 (`strike` to `landing`) | Lightning among five archers, two thrown; fire thrown and followed to the shield men, a white flash; one face in slow motion, the landing | an attack spell; a fireball; a blast in a battle | `magicVfxMoves.js:125`, `:1196`, `:1253`; `magicVfxFilm.js:604` | MAGIC_VFX |
| CAMERA_SHOTS S19-S23 (`staff` to `land`, acts G-H) | The caster alone, a staff twirled from the knee; lightning among five, slowed; fire thrown, the lens with the fireball; one face in slow motion; the landing | the same attack filmed with at most five in focus | `cameraShotsAttack.js:108` (cut list), `:323` (the scene), `:338` (lenses) | CAMERA_SHOTS |
| ALLIANCE_RUSH `chuDragon`, `chuLift`, `breath`, `dragonLands`, `dragonGround` | A dragon runs behind a host, takes wing, breathes on men under their boards, comes down among them, rears, throws a hoglin | a dragon in a battle; a monster among soldiers | `allianceRushActsA.js:232`, `:251`; `allianceRushActsB.js:237`; `allianceRushActsC.js:132`; `allianceRushDragon.js` | ALLIANCE_RUSH |

### 14. Light and surfaces

| Scene | What the viewer sees | Use when | Copy from | Sheet |
| --- | --- | --- | --- | --- |
| CINEMATIC_LOOK N1-N7 (`natural`) | The default look: plain day, overcast, dusk, night with no source, night with one torch, a room by a window, the film's own light kept | every scene first: pick the one that matches the story's hour and place | `cinematicLookFilm.js:367` | CINEMATIC_LOOK |
| CINEMATIC_LOOK L1-L6 | Named looks: golden hour; dusk smoke and pink dusk; backlit fire; blue night with lamps; overcast battle; neutral | only on a strong physical match: a sunset, a burning camp, a night watch, a misty field | `cinematicLookFilm.js` (its `ACTS`) | CINEMATIC_LOOK |
| CHARACTER_SURFACE S1-S3 | Skin, hair and a circlet; plaid cloth, a hood and a cape; bevelled steel armour | designing a lead's look; a noble; a knight | `characterSurfaceCast.js`, `characterSurfaceFilm.js` | CHARACTER_SURFACE |
| CHARACTER_SURFACE S4-S6 | An ensemble against its set; a rank of 14 in two steel colours; a series cast surfaced with one call | a group that must separate from the backdrop; a surfaced army; old figures made finer | `characterSurfaceCast.js`; `createSurfacedArmy` | CHARACTER_SURFACE |
