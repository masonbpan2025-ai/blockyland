# Episode 4 · The Exiled Hegemon · the plan

*(2026-12-18, from the revised `STORY.md` (R1-R27) and `REVIEW.md`.)*

**What this plan is.** It is the cut into clips and what each clip is made from. It is not a clip's plan: each clip's `ANNOTATED_STORY.md` is written only when its turn comes, after the user has seen the clip before it (`GUIDELINE.md` §0).

**The menu pass, 2026-12-18.** The user asked to "maximize the skill usage as dictated in our guideline. Maximization of skill usage must be prioritized over being historically accurate" (`clips/NOTES.md` B-01). Every clip was gone through against `film/guides/SCENE_MENU.md`:
- §4.1 lists each clip's scenes;
- §4.2 lists what was left out and why;
- §4.4 lists the flashes;
- the story's bends are `STORY.md` R1-R27.

**37 clips, clip 0 to clip 36, about 24 minutes** (1455 s for clips 1-36, plus about 18 s of clip 0). No clip passes 60 s, so none splits (§4.5).

**Lengths.** Each is estimated from the lines and the action under them, and set generously: the first plans of episodes 1-2 ran 35-45% short. A clip that runs past 60 s when its plan is timed is split on a shot boundary (§4.5).

**One place per clip.** The exceptions:
- clip 19 (the reform montage: Copper Keep's yard and the road out of it);
- clip 23 (Sorrel's siege, then Copper Keep's yard).

A flash of another place builds that place too (§4.4).

**Battles are fought wide, then in single fights** (`film/README.md` guideline 12; episode 2's B-18 and B-19):
- A big view is short and turning, and after it at most five people are in focus.
- Every arrow does something.
- Cavalry hold their weapons.
- A rider shot from the front falls backwards.
- Flags are held by bearers.

**A hero beat is a hero scene** (`film/guides/SKILL_CALLS.md` rule 6a). Every moment one man does a skill's verb (marked **HERO** below) is that man as a full figure, staged by the test's own kit and copied from its test.

**Movement and spacing.**
- Men on foot run at 5.6-6.5 m/s (episode 2's B-26), and horses gallop.
- **Nobody vanishes or pops in** (`film/README.md`, next to "Leave a safe distance": none of its five banned ways).
- Bodies keep 0.5 m apart, and 1 m round runners, riders and processions.

**No arm move the story does not name** (guideline 17). Every gesture here has its line in `STORY.md`.

**Captions** name each new place and each new person when first seen, in English and Chinese (`STORY.md`'s ON SCREEN (caption) lines; episode 2's B-24). *(The lead, 2026-12-19: every caption goes in the top left, the English at (56, 90) and the Chinese at (56, 124) on the 1280×720 overlay, as clip 2 has it, so it never sits on a subtitle row. Clips 1 and 3 were moved there; each caption is shown one at a time, for at least 2.5 s.)*

**No checks in the rounds.** No scout, no measure and no check scripts until the full-movie render (`film/BUILDER_CRITIC.md` §0; memory "no script checks in rounds"). Each clip's bundle goes to the user as soon as its code is done (`film/CLIP_SPEED_PROCESS.md`).

---

## 1. Where everything comes from

### The skills

The skills are the closed tests in `src/cinema/skillTests/`:
- their scene lists are in `film/references/skill-tests/<SKILL>/NOTES.md`;
- every scene, by what a story needs, is in `film/guides/SCENE_MENU.md`;
- each test has a contact sheet in `film/references/skill-tests/menu/`.

The battles are the battle tests:

**Chapter I (the Redwater)** has three parts:
- **Before the rush: the wade and the forming-up.** A column (`crowd-shots` S10) wades the river set with the water kit's wakes (`clips/INVENTIONS.md` I-1). Chu forms up as `crowd-shots` S1 and `body-acting` S1, and its drums roll as `drumming` S5-S8.
- **The rush and the meeting.** This is the alliance-rush test's Acts II-III, with Sorrel in the alliance's place and no beasts (`allianceRushActsA.js`, `allianceRushActsB.js`).
- **The rout.** This is `army-rush-battle` S24-S25.

**Chapter IV (Wallsford)** is three tests joined, each part copied act by act. Look at each shot in the test's Theater bundle before making it here: `film/guides/tests/ARMY_RUSH_BATTLE/skilltest-hammer-anvil-theater/` and `.../skilltest-alliance-rush-theater/`.
- **The hosts, the orders, the volley, the hammer and the rout.** These are the hammer-and-anvil test's (**T**: `hammerAnvilFilm.js`, `hammerAnvilShots.js`, `hammerAnvilDuels.js`, `hammerAnvilChase.js`, `hammerAnvilClash.js`; scene ids T S01-S46 of `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`). Jin is the test's Qi: the anvil, its archers and its hammer. Chu is the test's raiders.
- **The beasts at Chu's right wing.** These are the alliance-rush test's hoglins and terrace (`allianceRushActsA/B/C.js`, `allianceRushCast.js`, `allianceRushField.js`).
- **The feigned flight.** This is `horse-riding` S8-S9, the shot to the rear in the troop's dust.

**Every other beat** uses these skills:
- `sword-fight`, `fight-scenes`, `horse-riding`, `archery`, `body-acting`;
- `arm-acting` (G1-G21);
- `camera-shots`, `crowd-shots`, `facial-acting`, `drumming`;
- `cinematic-look`, `character-surface`.

### Episodes 1-3, the game, hand-made and sound

**Episode 3** (`../episode-3/`):
- its cast and builders (`cast.js`, `castIndex.js`): Sorin, Yorick, Slythe, the Dire Horde, Chu's swordsmen and archers, the Westmarch villagers, George, Tusker and his hoglin, Jin's piglins and hoglins, the Duke of Westmarch;
- its sets' way of building (`sets.js`);
- its clip 30 (row 26, VI.1b, the war room of excess): Haldor among the red cushions, for clip 35's flash.

**Episode 2** (`../episode-2/`):
- Goldport (`sets.js`);
- Emperor Ilian, the courier, the donkey and the llama;
- the banners on poles (its P-4) and the gold barding (`barding.js`);
- its clip 26's swords beaten on boards (`sh`).

**Episode 1** (through its modules, never opened):
- Jin's Grand Citadel (`jin`, Copper Keep's outside);
- Chu's stilt fortress (`chu`), Qin's blackstone fortress (`qin`), East-Hollow (`eastPalace`);
- Jin's wardens and riders, the Qin soldiers, the bog boatmen, the crown, the silver tray.

**The game.** Every prop named in `STORY.md`:
- the bowl, the dirt block, bread, the book and the written book, paper, the emerald, the bow, the iron and golden swords and axes;
- the water bucket, the hay bale, the oak door and trapdoor;
- fire and the campfire, rain, the game's chests;
- horses (with copper or iron barding), donkeys, llamas, piglins, hoglins, the plains houses.

**Hand-made:** only `clips/INVENTIONS.md`'s rows.

**Sound:**
- `AUDIO_DIR` is `cinema-broken-e4`, and every voice and take gets a new id.
- The returning voices are as `REVIEW.md` §3 lists them.
- Each new speaker gets a Gemini voice no earlier episode uses (`CONTINUITY.md` §1).
- A flash has its own short sound under the line it illustrates, never a fade at a seam.

## 2. The places

Each place is measured in `CONTINUITY.md` §2 and shown on `structure.html`.

**Reused**, each in its own episode's world position:
- `jin`: Copper Keep's outside and yard, episode 1's;
- `chu` and `qin`, episode 1's;
- `eastPalace`: East-Hollow, episode 1's as episode 2 dressed it;
- `goldport`, episode 2's.

**New:**
- `fivedeer`
- `cairnhold`
- `qiGarden`
- `yellowRiver`
- `redwater`
- `copperHall`: Copper Keep's throne hall, the old duke's chamber, the night garden and its lane
- `sorrelWalls`: the yard inside the gate, the wall and the siege field
- `wallsford`
- `earthmound`

Each clip's set is its place in `sets.js` `PLACES4`, built by `buildWorld({ places: [<its place>] })`. A second place is added only for a flash (§4.4).

## 3. The cast

The cast is in `CONTINUITY.md` §1 and `cast.html`. Each clip builds its figures from `castIndex.js`'s builders (`buildEntry`), and the crowds from the templates by index.

No other figure is new. The nameless people are copies of the cast:
- the grooms of II.2 are `westmarchVillager` copies in Sorrel's colours;
- the servant at the Chu banquet is a `chuSwordsman0` without his board;
- the farmers who take the grain are `westmarchVillager` copies;
- Livia's guards on the wall are `jinArcher0` copies.

## 4. The clips

**What each row names.** Each row names the scenes the clip is made from, in story order, with the file and line to copy. A file is in `src/cinema/skillTests/` unless a path is given, and the lines are `SCENE_MENU.md`'s.

**How a scene is marked.**
- Each scene is a **copy** of a test scene unless it is marked **crowd** (an army path, a walk, a held line) or **invented** (an `INVENTIONS.md` row).
- **HERO** is rule 6a's hero scene.
- **FLASH** is `camera-shots` S12's 9-frame cut (`cameraShotsFilm.js:370`) under the line that names what it shows (§4.4).
- **Copies** is the share of the clip's shots expected to be copies of a test scene. The clip's own plan names every shot's scene and calls (SKILL_CALLS rules 0-1).

**File abbreviations:**

| Short | File |
| --- | --- |
| ARMY | `armyRushBattleMoves.js` (-F `Film`, -D `Duels`) |
| T | the hammer-and-anvil test (`hammerAnvilFilm.js`, `hammerAnvilShots.js`, `hammerAnvilDuels.js`, `hammerAnvilChase.js`; ids T S01-S46) |
| HORSE | `horseRidingMoves.js` |
| ARCH | `archeryMoves.js` |
| SWORD | `swordFightMoves.js` |
| FIGHT | `fightScenesMoves.js` |
| BODY | `bodyActingMoves.js` (-B `bodyActingBasics.js`) |
| ARM | `armActingMoves.js` |
| FACE | `facialActingFilm.js` |
| CAM | `cameraShotsFilm.js` |
| CROWD | `crowdShotsFilm.js` |
| DRUM | `drummingMoves.js` |
| MAGIC | `magicVfxMoves.js` |
| ALLY-A/B/C | `allianceRushActsA/B/C.js` |
| LOOK | `cinematicLookFilm.js` |

### 4.1 The table

| Clip | Beats | Place | About | Lines and story sounds | Scenes, in order | Copies | Inventions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **0** | the studio logo; the hooks: the dirt into the bowl, the book on Milo's helmet, the arrow into Sorin, the bucket through the window, a hoglin over the lens, the red bow raised, each with its own sound. **Built last**, from the clips it copies | the studio stage; the copied clips' places | 18 s | the logo's sound; each hook's own | `block-studio-logo` (`blockStudioLogoFilm.js`); each hook is its clip's shot (1, 3, 6, 12, 28, 34) | 100% | none |
| **1** | P.1-P.2: the bowl held out; the farmer drops the dirt into it; Caspian's fist; Hugh grabs his forearm, kneels, raises the block; the block handed to Caspian; the title | fivedeer (the fence, the rain) | 40 s | `ep4-open-ca`, `ep4-open-hu`; `ep4-open-sfx` | ARM G6-G7 the pick-up and the drop into the bowl (ARM:111; **invented**, I-3); FACE S1 Caspian's eyes on the block, then fury (FACE:169); ARM G14 his guard, the fist up (ARM:153); BODY S11 the forearm grab (BODY:378); the kneel (`cineActing.js` `kneelBeside`); **HERO** BODY S7 the block held up to the sky, straight arm (BODY:378) under CAM S4's low lens (CAM:347); ARM G7 the hand-over (ARM:111); FACE S3c Caspian's face turning to thought (FACE:186); LOOK N2 overcast, rain (LOOK:367) | 85% | I-3 |
| **2** | I.1: two sons wrestle for the buckle; the brawl across the yard, a son kicked on his back; Yorick and Slythe run to their horses, `ep4-yo-flee` (FLASH episode 3's bricks into Haldor's doorway), `ep4-sl-flee`, vault on, gallop out of the gate. *(B-06, 2026-12-18: the two speak, and I.1b is added.)* I.1b, a year later in the same yard (642 BC): Sorrel's column through the gate; Sorin and Prince Zane; the sons kneel; the wrestler hands up the buckle, Sorin hands it to Zane; the court bows; Sorin's book held up to the sky, `ep4-so-claim`; the soldiers' cheer, `ep4-sorrel-cheer` (captions: the year, Sorin, Zane) | goldport (the palace yard and gate, episode 2's; 643 BC, then 642 BC) | 55 s | `CROWD` the sons; `ep4-yo-flee`, `ep4-sl-flee`, `ep4-so-claim`; `CROWD` Sorrel's soldiers; `ep4-qi-chaos` | BODY S11 the grab and struggle, the buckle as the weapon (BODY:378); FIGHT IV-V the brawl, the shove, the step back (FIGHT:92, :114); SWORD S7 the kick onto his back (SWORD:170); HORSE S2 `hurry`, `hurry2` (HORSE:174, :594-595); HORSE S4 the gallop out (HORSE:183); CAM S12 the FLASH (CAM:370); I.1b: CROWD S10 the column through the gate (CROWD:310); the kneel (`cineActing.js` `kneelBeside`); ARM G6-G7 the buckle held up, taken, handed on (ARM:111); ARM G20 the court's bowed heads (ARM:182); **HERO** BODY S7 the book to the sky (BODY:378) under CAM S4's low lens (CAM:347); ARM G21 the fists, no two together (ARM:182); LOOK N1 plain day | 90% | I-8 (the buckle) |
| **3** | *(B-06, 2026-12-18: the clip opens on Chu's deck by day, the background the user asked for: King Cyrus laughs, Vira's staff in his fist, Zoltan at his shoulder; `ep4-cy-north` with a FLASH of Sorin's book held up (clip 2's shot) and, under "the whole north", Chu's host marching north; `ep4-zo-north`; captions: Chu's fortress and the year, Cyrus, Zoltan; then the Redwater, its holds trimmed so the clip stays under 60 s; Sorin's and Zoltan's captions are gone from the Redwater, first seen earlier)* I.2a: Sorrel's line; Sorin and Milo; Chu wading the Redwater, boards over heads; Zoltan on the far bank; `ep4-milo1`; Sorin points at the page and bonks Milo's helmet; `ep4-so1` *(built 2026-12-18, the full order: 13 shots, 50.5 s; the lead's look round, 2026-12-18: 14 shots, 49.6 s, Chu's host on the far bank, Sorrel's line at z -90; the battle's field, hosts and clock are the shared module `clips/redwater/` (field.js, hosts.js, battle.js, props.js) that clips 3-6 import: Chu 225 (the alliance-rush test's blocks, wing, second wave), Sorrel 78, one clock `rw`, the battle played once by `cineArmyBattle` from the order to charge; the critics' round 2026-12-18: the few at the column's head in `redwater/waders.js`, Milo 1.25 m from Sorin, the end from behind Sorrel's back ranks; the shot table with its marks in `clips/clip03/ANNOTATED_STORY.md`)* | chu (the deck, by day), then redwater | 58 s (B-06; was 49.6 s) | `ep4-cy-north`, `ep4-zo-north`; `ep4-milo1`, `ep4-so1`; the river, the book's CLONK | FACE S6 Cyrus and Zoltan, a ruler and his marshal (FACE:197); ARM G3 the point with Vira's staff (ARM:82); CAM S12 the FLASH (CAM:370); CROWD S10 the host on the march (CROWD:310); then CAM S2 Sorrel's line from below the knee (CAM:339); CROWD S10-S11 Chu's column wading, from high and off the bank, the crane down into a few (CROWD:310; **crowd** in the river, **invented** I-1 the wade); ARCH S4 `peek` as a man looks out from under his raised board (ARCH:92); FACE S6 ruler and wary counsellor, Sorin and Milo (FACE:197); ARM G3 Milo's point (ARM:82); ARM G4 Sorin's point at the page (ARM:96; **invented** I-2 the open book); **HERO** ARM G14 the jab with the book (ARM:153) | 75% | I-1, I-2 *(built 2026-12-19, B-06: 58.93 s, the deck 18.03 s (deck 2.6, cyrus 2.73, the flash 9 frames, cyrus2 4.1, staff 1.8, march 1.5, zoltan0 5.0), the Redwater 40.9 s (open 3.6, line 2.9, knoll 3.0, crane 5.2, peek 2.7, zoltan 3.0, the rest as before, the end 2.3); `ep4-cy-laugh`, `ep4-cy-north`, `ep4-zo-north2`; RW0 -7.33, the column's head at the north shelf on the last frame as before)* |
| **4** | I.2b *(from the shared module `clips/redwater/`: the column's men out of the water walk each along his own lane to his place and form the line, its front at z -27 (`battle.js` chuForming, CHU_FOOT, CHU_SUP; moved 3 m north of z -24 in clip 4's build, so the men can walk behind it); after `ep4-so2` the clip cuts across about two minutes of the battle's clock to the line formed (rw 70.9 to 181.2), and its last frame is the order, rw 210 (`battle.js` RW_ORDER); the drummers stand on the far bank beside Zoltan; built 2026-12-18, 48.1 s, theater4)*: Chu clambers up the bank in a tangle; `ep4-milo2`; Sorin's big wave; `ep4-so2`; Chu forms its line, a captain shoving a straggler in; Zoltan's fist; Chu's drums, then doubled | redwater | 45 s | `ep4-milo2`, `ep4-so2`; `ep4-chu-drums` | CROWD S11-S12 up the bank, the few at the head (CROWD:310); ARM G2 the big wave (ARM:82); FACE S4 Milo's despair (FACE:191); CROWD S1 `standArc` along Chu's forming line (CROWD:127, :310); BODY S1 each his own stance (BODY:48); BODY S11 the shove of the straggler (BODY:378); DRUM S5 the corps out to their drums (`drums`), S6 Zoltan's sword raised (`fist`, with BODY S7's salute), S1/S3 the lead drummer (`beat`), S7 the beat doubled down the line (`double`) (DRUM:51, :56; `drummingMoves.js:97-113`; labels corrected in round 02) | 90% | I-1 |
| **5** | I.2c *(from the shared module: `battle.js` `battle()`, the engine played once from the order (rw 110, provisional; rw 210 from clip 4's build, where Chu's line is formed); the fronts 66 m apart (Sorrel's line moved north to z -90, the lead's decision 2026-12-18), run at 5.8 m/s, so they meet 6.1 s after the order at z -58.7, abreast of Sorin's knoll; from clip 4's build, Chu's front at z -27: 63 m, met 5.8 s after the order at z -60.2, the engine's first second 8 s before the order (`battle.js` PT.from), after the last man is in his place; *(round 02, 2026-12-19: the battle's second 0 is the BOOM (film 0.40), the fronts meet at film 6.23, the line breaks at film 16.85 (PT.rout 16.45); the clip is 27.87 s, 20 shots: `clips/clip05/ANNOTATED_STORY.md`)*)*: Chu charges; Sorrel runs to meet it; the lines meet blade on blade; a pair trades cuts; Milo's fight; Sorrel borne back, breaks, runs; `CROWD` "They're through!" | redwater (the north bank's flat) | 35 s | `CROWD` Sorrel's soldiers; the lines' meeting | ALLY-A `stream` at the run, man after man (ALLY-A:160-266); CROWD S4-S6 the hosts closing from high, the grass, one man (CROWD:310); ALLY-B `meet`, `parry`, `bind` (ALLY-B:224, :232, :243); **HERO** ARMY S16-S17 Milo's fight, a cut across the board leant out of, the bash (ARMY-D:77, :131; ARMY:197); ARMY S24-S25 the rout from above, three at the lens (ARMY:215, :221); LOOK L5 overcast battle | 95% | none |
| **6** | I.2d *(from the shared module: Sorrel's rout runs north past the knoll, `battle.js` PT.rout; the open book is `redwater/props.js`)*: Sorin reading aloud on his knoll; the Chu archer draws; the slow arrow; THWACK into his thigh, `ep4-so3`; the stagger; Milo gallops up with his horse; Sorin scrambles on; the flight, ducking, the arrow in the ground; `ep4-so4`; Zoltan's brow and scowl; `ep4-zo-rules` | redwater (the knoll; the far bank) | 45 s *(built 41.7 s, 2026-12-19, theater6; round 02 the same day: 15 shots, `fly` and `go` added)* | `ep4-so3` (with `ep4-so3-page`, "Page one hundred:"), `ep4-so4`, `ep4-zo-rules` (the take `ep4-zo-rules2`); `ep4-so-sfx` | **HERO** ARCH S2 `draw`, `slow`, `hit2` (ARCH:55, :272; the arrow into the thigh), the flight followed by `arrowCam` with `createArrowTrail` (CAM S13); the struck body (`AR.stagger`); HORSE S5 Milo's sliding stop (HORSE:191, :544-548); HORSE S1 `onSeat` on the climb by the stirrup, slow and clumsy (HORSE:174, :533); **HERO** HORSE S6 `hunted` to `stuck` (HORSE:200, :550-554); FACE S2 Zoltan's brow, then scowl (FACE:176); CROWD S1 `passAndRise` on the field Chu holds; CAM S14 the tilted push-in on Zoltan (CAM:380) | 90% | I-2 |
| **7** | II.1a: "Nineteen years earlier"; the old duke's chamber by one brazier; Livia whispers; his face hardens | copperHall (the old duke's chamber) | 20.5 s, as built 2026-12-19 (theater7: title 3.0, room 4.2, whisper 2.3, garden 2.6, livia 3.0, face 5.4; `ep4-livia` 10.49 s from 7.4 s) | `ep4-livia`; the brazier, her silk | FACE S7 a queen and her consort (FACE:197); CAM S1 the held two-shot pushing in with a rack (CAM:337); LOOK N5 night, one fire (LOOK:367) | 100% | none |
| **8** | II.1b: three assassins over the garden wall; Xavier meets them, front, left, behind, each down to a different blow; the fourth's cut at Caspian, the lean; Hugh opens the gate; Jorah with the horses; the vault on; arrows THUNK into the gate; the duck; `ep4-flee`, `ep4-flee2` | copperHall (the night garden, its gate, the lane) | 55 s | `ep4-flee`, `ep4-flee2`; `ep4-flee-sfx` | **HERO** FIGHT II one against three (FIGHT:69); BODY S14 the lean (BODY:637, -B); the game's oak door; HORSE S2 `hurry`, `hurry2` (HORSE:174); ARCH S3 the guards on the wall loose, each at his own moment (ARCH:92); ARCH S1 the arrow in wood (ARCH:55); HORSE S6 the duck beside the neck (HORSE:200); CAM S7 travelling with the riders (CAM:352-358); LOOK N5 | 90% | none |
| **9** | II.2a: FLASH the dirt into the bowl; Five-Deer at night, the fire under a tree in the rain; Jorah breaks the last bread and hands it over; Caspian eats; `ep4-jorah` | fivedeer (a tree by the road, at night) | 25 s (built 2026-12-19: 25.0 s; the loaf is handed whole, the kit has no break) | `ep4-jorah`; the rain, the fire | FLASH clip 1's drop (CAM:370); FACE S9 an old regent and a lord, Jorah and Caspian by age (FACE:197); ARM G6-G7 the bread handed (ARM:111); ARM G8-G10 the eating, the bread in the cup's place (ARM:122); LOOK N5 the campfire (the game's) | 90% | none |
| **10** | II.2b: Qi's rose garden, the pavilion; Caspian at ease with Jessamine; Hugh and Jessamine trade a look; she fills and hands the cup; he drinks; `ep4-jess` | qiGarden (the pavilion, the table and bench) | 30 s | `ep4-jess`; the garden's birds, the cup | FACE S7 a couple, Jessamine and Caspian (FACE:197); FACE S3e the cheated two-shot, Hugh and Jessamine's look (FACE:186); ARM G7 the cup handed (ARM:111); ARM G8-G10 drunk, the mouth wiped, set down (ARM:122); LOOK L1 golden hour | 100% | none | *(as built 2026-12-19, after the lead's look: 23.0 s, bundle theater10: couple 0, arch 5.5, pour 8.2, hand 11.4, drink 13.3, aside 16.8, Hugh's nod 18.4, end 19.9; `ep4-jess` from 12.32 s)*
| **11** | II.2c: on the hay bales by the road; groggy, the road, the horror; `ep4-wake`; he snatches up his sword and swings; Hugh leans away and ducks behind a horse; `ep4-wake2` | qiGarden (the road outside the garden gate, the hay bales) | 35 s | `ep4-wake`, `ep4-wake2`; hooves, the swish | **HERO** FACE S1 the waking, one face (FACE:169); BODY S12 the cut (BODY:637); BODY S14 the lean (BODY:637, -B); the horse grazing (`cineRide.js` idle); FACE S3a-S3c over the shoulder, Hugh deadpan (FACE:186) | 85% | none |
| **12** | II.2d: Caspian waist-deep in the bathhouse pool; the feeling of being watched; the duke's face at the open window a block up (he stands on a barrel); Caspian bare to the waist, washing with cupped hands; `ep4-cairn-peek`; the bucket picked up; the throw; the splash; the squeal; the trapdoor bangs shut; Caspian out through the gate; the doors slam | cairnhold (the bathhouse, the town gate) | 36.3 s | `ep4-cairn-peek`; `ep4-cairn-sfx` | FACE S1 Caspian's eyes find the window (FACE:169); FACE S4 the duke's joy, then shock (FACE:191); ARM G6 the bucket picked up (ARM:111); **HERO** ARM G12-G13 the overarm throw at a target, from the side, the front and behind (ARM:130, :141); the water kit's splash; CAM S11 the snap zoom onto the duke's soaked face (CAM:364); the game's door shutting | 85% | I-1 (waist-deep in the pool) | Built 2026-12-19 (34.7 s, `clips/clip12.js`; bundle `theater12`); I-24..I-28 |
| **13** | II.2e: the yard inside Sorrel's gate; Sorin seated, his bound leg up; the book closed; his point; the grooms lead in the horses; Caspian mounts; `ep4-sorin-gift`, `ep4-ca-gift` | sorrelWalls (the yard inside the gate) | 30.6 s | `ep4-sorin-gift`, `ep4-ca-gift`; `ep4-sorin-sfx` | FACE S6 a ruler and a wary guest (FACE:197); ARM G3 the point (ARM:82); HORSE S3 three horses abreast led in (HORSE:133, :534); **HERO** HORSE S1 `on`, `onSeat` (HORSE:144, :532-533); FACE S3c Caspian's reply from the saddle (FACE:186) | 90% | I-4 (the bound thigh) |
| **14** | II.3a: Chu's stilt fortress at night, the feast; Cyrus and Zoltan; the cup; `ep4-chu-ask`; Caspian sets his cup down; `ep4-three-she` (FLASH Jin's column marching back) | chu (episode 1's deck) | 55.4 s, as built 2026-12-19 (theater14: the deck module `clips/chuFeast.js` shared with clip 15; a 9-frame flash of four Jin riders, clip 26 may replace it) | `ep4-chu-ask`, `ep4-three-she`; the frogs, the cup | FACE S5 Chu's court along the table (FACE:197); FACE S6 Cyrus and Zoltan (FACE:197); ARM G7-G10 the cup handed, drunk, set down (ARM:111, :122); FACE S3a-S3d the talk, the firm reply, the smile (FACE:186); FLASH clip 26's column (CAM:370); LOOK L4 blue night with torches | 95% | none |
| **15** | II.3b: Zoltan's hand on his hilt; `ep4-zo-seize`; Cyrus laughs and lifts his cup; `ep4-cyrus-laugh` | chu | 25.5 s, as built 2026-12-19 (theater15, on clip 14's shared chuFeast.js) | `ep4-zo-seize`, `ep4-cyrus-laugh`; `ep4-three-she-sfx` | FACE S2 Zoltan's scowl (FACE:176); CAM S14 the tilted push-in (CAM:380); ARM G8 the cup lifted (ARM:122); FACE S4 Cyrus's joy (FACE:191) | 100% | none |
| **16** | II.4a: Qin's parade ground; Magnus; his hand on the shoulder, two pats; Qin's three thousand riders in rank; `ep4-qin` | qin (episode 1's fortress and parade ground) | 28.6 s | `ep4-qin`; `ep4-qin-sfx` (the gates, the riders) | CROWD S1 `standArc`, `standThree` along the riders (CROWD:127, :310); FACE S6 Magnus and Caspian (FACE:197); **HERO** ARM G17-G18 the hand on the shoulder, the pats (ARM:169); CAM S3 the company from above (CAM:341) | 100% | none |
| **17** | II.4b: the riders in a wedge down to the Yellow River; the column through the ford; Hugh reins in and bows his head; `ep4-hugh-leave`; the emerald held up, thrown far out; `ep4-ca-oath` | yellowRiver (the ford, the bank) | 41.6 s | `ep4-hugh-leave`, `ep4-ca-oath`; the ford's splashing, the emerald | HORSE S9 `ahead4`, `among4` the wedge (HORSE:259, :563-569); CROWD S10-S12 the column through the ford (CROWD:310; the water kit's splashes); HORSE S13 the rein-in (HORSE:437); ARM G20 Hugh's bowed head (ARM:182); **HERO** ARM G12 the overarm throw (ARM:130); the splash | 90% | none |
| **18** | III.1a: Copper Keep's throne hall; white-bearded Caspian by the hearth; George with the fat book; `ep4-revenge`; the book taken, weighed, tossed into the fire; `ep4-reform` | copperHall (the throne hall, the hearth) | 37 s, as built 2026-12-20 (theater18, on the shared clips/copperHall.js) | `ep4-revenge`, `ep4-reform`; the fire | FACE S9 an old regent and a lord, George and Caspian (FACE:197); ARM G6 the book taken (ARM:111); **HERO** ARM G11 the toss into the fire (ARM:130); FACE S3c the firm reply (FACE:186); LOOK N6 a room by a window with the hearth's fire | 100% | none |
| **19** | III.1b: the montage: the granary chests on donkeys and llamas to the cheering farmers; Xavier's foot at the post; George's archers loose; Tusker's piglins raise their axes; the riders' wedge; the Three Armies from above | jin (Copper Keep's yard and road) | 37.2 s | `ep4-reform-sfx` | the donkey and llama with the game's chests (episode 2's, **crowd** on the road); ARM G21 the farmers' fists, no two together (ARM:182); **HERO** BODY S12-S13 the point and the cut on the cane, four chained cuts (BODY:637, -B), the line copying; ARCH S3 `rank`, `order` (ARCH:92); ARM G21 the piglins' axes (ARM:182); HORSE S9 `over4` (HORSE:259); CAM S2-S3 the line-up and the company from above (CAM:339, :341); CROWD S1 (CROWD:127) | 95% | none |
| **20** | III.1c: the rewards in the hall, an emerald to Hugh, a sword to Xavier; Jorah's empty place; `ep4-hugh-jorah`; Caspian at the window, his hand over his eyes; `ep4-ca-jorah` | copperHall (the throne hall) | 41 s | `ep4-hugh-jorah`, `ep4-ca-jorah`; the wind at the window | ARM G6-G7 the rewards handed (ARM:111); FACE S5 the companions in a line, one place empty (FACE:197); FACE S3b Caspian's reaction held (FACE:186); **HERO** ARM G5 the hand over the eyes, looking far (ARM:96); CAM S14 the tilted push-in (CAM:380) | 100% | none |
| **21** | III.2a: the courier up the road into the yard, the sliding stop, the dismount; `ep4-courier`; Hugh takes the book and taps it; `ep4-king` | jin (the yard) | 38.1 s | `ep4-courier`, `ep4-king`; hooves | HORSE S4 `hooves` (HORSE:183); **HERO** HORSE S5 `start` to `stop` (HORSE:191); HORSE S13 `off` (HORSE:437); ARM G6-G7 the book handed (ARM:111); ARM G4 the tap on the page (ARM:96); FACE S6 Hugh and Caspian (FACE:197) | 100% | none |
| **22** | III.2b: Jin's riders into East-Hollow's square; the Horde's boards; the cut from the saddle, a raider bowled over, a rider pulled up to a rear; Tusker seizes Dorian; `ep4-dorian`, `ep4-tu-dorian`; Ilian escorted up to his throne; `ep4-ilian-thanks` | eastPalace (the square and the hall) | 57.0 s, as built 2026-12-20 (theater22, the full order) | `ep4-dorian`, `ep4-tu-dorian`, `ep4-ilian-thanks`; `ep4-ilian-sfx` | **HERO** HORSE S12 `line5` to `held5` (HORSE:324, :583-599); BODY S11 the forearm grab and struggle (BODY:378); FACE S3a-S3b Dorian and Tusker (FACE:186); CROWD S12 the three at the head up the steps (CROWD:310); FACE S4 Ilian's surprise (FACE:191) | 90% | none |
| **23** | IV.1a: Chu's archers loose at Sorrel's walls (633 BC); Milo gallops into Copper Keep's yard, stops, swings down, kneels; `ep4-milo-plea`; Caspian lifts him; `ep4-ca-sorrel` (FLASH the twenty horses) | sorrelWalls (the siege field), then jin (the yard) | 30.2 s | `ep4-milo-plea`, `ep4-ca-sorrel`; the volley, hooves | ARCH S3 Chu's rank under the wall (ARCH:92); ARCH S4 `rain` on the battlements (ARCH:92); HORSE S5 (HORSE:191); HORSE S13 (HORSE:437); the kneel (`kneelBeside`); FACE S9 Milo and Caspian (FACE:197); FLASH clip 13's horses led in (CAM:370) | 95% | none |
| **24** | IV.1b (kept by the user 2026-12-18, B-03): Jin's riders through Cairnhold's gate; Tusker drags out the duke by the forearm; `ep4-cairn-duke`; Caspian waves him away; `ep4-ca-bath` | cairnhold (the gate and the square) | 24.0 s (built 2026-12-20: 24.0 s) | `ep4-cairn-duke`, `ep4-ca-bath`; hooves, the duke's whimper | HORSE S9 the troop through the gate (HORSE:259); BODY S11 the forearm grab (BODY:378); FACE S4 the duke's fear (FACE:191); ARM G1 the wave (ARM:82) | 100% | none |
| **25** | IV.1c: Chu's siege camp before Sorrel's wall; Cyrus's courier hands Zoltan the letter; he reads, snorts, throws it in the mud; `ep4-zo-letter` | sorrelWalls (the siege field) | 27.4 s | `ep4-zo-letter`; hooves, the paper | HORSE S5 the courier's stop (HORSE:191); ARM G7 the letter handed up to the saddle (ARM:111); FACE S2 Zoltan's brow and scowl (FACE:176); **HERO** ARM G12 the throw into the mud (ARM:130) | 100% | none |
| **26** | IV.1d: outside Cairnhold, Chu's host up the road with its drums; Tusker's axe; Caspian's point backward; `ep4-tu-what`, `ep4-retreat`; Jin's column marching back, from high, the crane down to the three at its head; Zoltan laughing from the saddle; `ep4-zo-laugh`; Chu following to its drums | cairnhold (the road outside the walls) | 50 s | `ep4-tu-what`, `ep4-retreat`, `ep4-zo-laugh`; `ep4-retreat-sfx` | DRUM S5 Chu's corps at a march (DRUM:51); ARM G3 the point backward (ARM:82); FACE S3a-S3c Tusker and Caspian (FACE:186); **HERO** CROWD S10-S12 `marchCrane` (CROWD:310); FACE S4 Zoltan's joy (FACE:191); DRUM S7-S8 the beat doubled behind Chu (DRUM:56) | 100% | none |
| **27** | IV.2a: Wallsford at dawn from above, the lines of what is to come; Chu's host comes on across its terrace and halts; Zoltan's order, `ep4-zo-order`; on the ridge Hugh points, `ep4-plan`; Caspian's face and his sword up; George's straight arm, the archers draw and loose; the volley on Chu's centre, the boards up, a man peeks | wallsford (the plain, the ridge, Chu's terrace) | 55 s | `ep4-zo-order`, `ep4-plan`; the volley, the boards | T S01 `plan` (`hammerAnvilFilm.js:89`, :1224); ALLY-A `chuHost`, `staff` with Zoltan's sword for the staff (ALLY-A:160, :166); ARMY S2 `chief`, Zoltan's sword up and held (ARMY-F:600, :684); ARM G3 Hugh's point (ARM:82); T S02-S03 `haldorFace`, `order`, Caspian's (`hammerAnvilShots.js:41`, :51); T S06-S07 `archersReady`, `firstVolley`, George as the captain (`hammerAnvilShots.js:44-49`); T S09-S11 `volleySky`, `volleyLands`, `peek` (`hammerAnvilFilm.js:570`); LOOK L1 golden hour, dawn | 100% | none |
| **28** | IV.2b: the Lower Army out of the north-west hills, Tusker on his hoglin, `ep4-tu-charge`; a hoglin over the lens; the horses of Chalkmere and Cinderfen rear, throw their riders back over the croup, bolt; `CROWD` "HOGLINS?!"; the hoglins through the foot: one tossed, one bowled, one aside who runs; the right wing breaks, from above | wallsford (the north-west hills; Chu's right wing) | 55 s | `ep4-tu-charge`, the CROWD; `ep4-hoglin-sfx` | ALLY-A `stream` (ALLY-A:160-266), Tusker's hoglin at arm's length; **HERO** ALLY-A `hoglinOver` (ALLY-A:160-266); **HERO** HORSE S5 `rear` (HORSE:191, :548) for each horse; HORSE S10 `back`, `on6`, the rider over the croup and the horse running on (HORSE:274, :571-575); ALLY-B `tossed`, `tossedDown` (ALLY-B:261, :267); ARMY S24 `rout` from above (ARMY:215); LOOK L5 overcast battle, the dust | 95% | none |
| **29** | IV.3: Zoltan screams at his left wing; Hugh's fist to Jin's drummers, the beat changes; the Upper Army wheels and "flees" in its dust; the shot to the rear; the Chu rider struck from his horse, the horse running on; `ep4-zo-bait`; Chu's left runs after them into the dust, man after man past the lens | wallsford (the north half) | 50 s | `ep4-zo-bait`; `ep4-bait-sfx` | DRUM S5-S6 the drummers, the commander's fist (DRUM:51, :56), Hugh the commander; HORSE S9 `wheel4` and its `dustEvents` (HORSE:259); **HERO** HORSE S8 `rear3`, `struck4`, `down4` (HORSE:232, :404, :559-561); T S21-S23 `chaseDraw`, `chaseHit`, `chaseDown` reversed, the pursuer shot (`hammerAnvilChase.js`); FACE S2 Zoltan (FACE:176); CROWD S7-S9 the chase, over the runners, a whip onto a face, one (CROWD:310); CAM S7 travelling beside the runners (CAM:352-358) | 95% | none |
| **30** | IV.4a: on the ridge Caspian's sword up, held, levelled, the lens below the knee; `ep4-hammer`; Xavier's wedge out of the fold; `ep4-xavier`; the wedge on braced boards: the cut from the saddle, a man bowled over, a rear; the Upper Army wheels back | wallsford (the ridge; Chu's left flank) | 45 s | `ep4-hammer`, `ep4-xavier`; the impact | **HERO** CAM S4 `hero` (CAM:347); BODY S2-S3 the flourish and the levelled order (BODY:77); MAGIC S17-S19 `horse`, from above, at the lens (MAGIC:349, :1104-1131); **HERO** T S40-S43 `wheel`, `saddleCut`, `bowl`, `pullUp` (`hammerAnvilFilm.js:282`); HORSE S9 `wheel4` (HORSE:259) | 100% | none |
| **31** | IV.4b: Tusker off his hoglin, the run at the lens, the leap, the board in planks, the man on his back; `ep4-tu-smash`; the lines mix: a pair meets and circles, a cut leant out of, a sweep, the bash, the kick; a ducked head cut, the cut across the chest, down where he stands; Chu's drums tire, Zoltan hears it, doubt to fury; the bearer cut down, the banner in the dust; `ep4-zo-end` | wallsford (the centre) | 55 s | `ep4-tu-smash`, `ep4-zo-end`; `ep4-hammer-sfx` | **HERO** BODY S4 the run at the lens (BODY:221); **HERO** ALLY-B `leap`, `onBack` (ALLY-B:273); T S27-S38 `footMeet` to `f3c` (`hammerAnvilDuels.js:94`, :129; `hammerAnvilShots.js:192`), two fights in focus; **HERO** DRUM S9-S12 the drums tiring, the commander's face, Zoltan in the commander's place (DRUM:35, :56); ARMY S22 the cut from the saddle on the bearer (ARMY-F:274, :318) | 100% | none |
| **32** | IV.4c: Chu's blocks break from above; three run at the lens, riders behind; Zoltan wheels and flees, ducking, the arrow past; Caspian's sword up over the field; the host's answer; `CROWD` "JIN!" | wallsford | 30 s | the CROWD; `ep4-victory-sfx` | T S44-S45 `rout`, `lastOfRout` (`hammerAnvilFilm.js:89`, :1224); ARMY S25 the three at the lens (ARMY:221); HORSE S6 Zoltan hunted (HORSE:200); **HERO** T S46 `haldorEnd` / ARMY S26 `end` (ARMY-F:600, :684); DRUM S16 the host, swords up, no two together (DRUM:94) | 100% | none |
| **33** | V.1a: the lords dismount at the foot of the terrace and climb; the lords in a line; Ilian at the top of the steps; Caspian climbs and kneels; Ilian takes the red bow from the tray and hands it over; `ep4-crown` | earthmound (the steps, the plaza, the hall's front) | 53.5 s (built 2026-12-20: 53.5 s) | `ep4-crown`; trumpets, the steps | HORSE S13 `off` (HORSE:437); CROWD S10-S12 the column up the steps (CROWD:310); **HERO** FACE S5 the lords in a line (FACE:197); the kneel (`kneelBeside`); ARM G6-G7 the bow from the tray, handed over (ARM:111) | 95% | none |
| **34** | V.1b: Caspian rises and raises the red bow, the lens below; Xavier's sword on his board and the rolling ring round the plaza; `CROWD` "HAIL THE LEADER OF ALL LORDS!"; Hugh at the great drum, one stroke an oath; the lords' heads bowed, then their swords to the sky | earthmound (the plaza) | 34.8 s (built 2026-12-20: 34.8 s) | the CROWD; `ep4-crown-sfx` | **HERO** BODY S7 the bow to the sky (BODY:378) under CAM S4 (CAM:347); episode 2's clip 26 `sh`, swords on boards; **HERO** DRUM S14 the great drum, one stroke a command (DRUM:56, :94); ARM G20 three praying, no two together (ARM:182); BODY S7 the swords to the sky; LOOK L1 golden hour | 100% | none |
| **35** | V.2a: dusk on the balcony; the block set on the rail (FLASH the cold open); `ep4-end-ge`; `ep4-lesson` (FLASH Haldor among the cushions; FLASH Sorin with his book) | earthmound (the balcony, the rail) | 43.0 s (built 2026-12-20) | `ep4-end-ge`, `ep4-lesson`; the evening wind | ARM G7 the block set down (ARM:111); FACE S9 an old regent and a lord, George and Caspian (FACE:197); FLASH clip 1 (CAM:370); FLASH episode 3's clip 30 (the cushions); FLASH clip 3 (Sorin's book); LOOK L1 going to N3 dusk | 90% | none |
| **36** | V.2b: `ep4-lesson2`; `ep4-lesson3` (FLASH Jorah's bread; FLASH the column marching back); the hand on the block; the walk into the lantern light; the fade; the lesson on screen; END and "Next time" | earthmound (the balcony) | 55.2 s (built 2026-12-20) | `ep4-lesson2`, `ep4-lesson3`; `ep4-lesson-sfx` | FACE S3d the smile cut-in (FACE:186); CAM S14 the tilted close-up pushing in on Caspian (CAM:380); FLASH clip 9 (CAM:370); FLASH clip 26 (CAM:370); BODY S1 the three walking off (BODY:48); LOOK N3 dusk with the lanterns | 90% | none |

### 4.2 The menu pass: what was left out, and why

Every group of `SCENE_MENU.md` was gone through for each clip's kinds. Below are the scenes that fit a beat's kind and were left out.

**Left out of the whole episode:**
- `magic-vfx` S2-S16, S24-S28 and `camera-shots` S19-S23: there is no magic in this episode. Chu has no sorceress here and its dragon is left out (`STORY.md` R22). Its wedge, S17-S23, is used.
- `archery-piglin`: Jin's piglins carry axes.
- `horse-archery`: there is no chase in a pass.
- `sword-fight` S2-S5 and S8-S10: there is no formal duel. The battles' single fights are the army-rush and hammer-and-anvil duels.
- `body-acting` S6: there is no two-handed shield-breaker.
- `character-surface`: it is already in the cast page's figures.

| Clip | Left out | Why |
| --- | --- | --- |
| 1 | ARM G16 | the farmer's drop is no thunderclap; Caspian is furious, not afraid |
| 2 | FIGHT I-II | FIGHT IV-V's brawl is the fit: sons scuffling, nobody down for good |
| 3 | ARCH S6 `duck` | Chu is not shot at while wading: that is Sorin's whole mistake |
| 5 | CROWD S7-S9; HORSE S11-S12 | Chu has no horse at the Redwater; the alliance-rush meeting does the rush at the knee |
| 6 | CAM S13 | ARCH S2 is the same four beats with the archer's own kit |
| 8 | SWORD S6; BODY S15 | FIGHT II already gives each assassin a different blow; Caspian is unarmed in the garden, so the lean alone is his |
| 9 | ARM G19 | nobody prays; the bread is the beat |
| 11 | BODY S12-S13 as a flurry | one cut only: he means to scare Hugh, not to fight him |
| 12 | ARM G11 | the bucket is thrown overarm at a target, not tossed to be caught |
| 14 | FACE S8 | Cyrus and Zoltan are a ruler and his counsellor (S6), not a veteran and a recruit |
| 16 | HORSE S9 | the riders stand in rank before Magnus; the wedge is clip 17's |
| 19 | FIGHT III | the drill is at the post (BODY S12-S13), not axe on board |
| 22 | FIGHT II | HORSE S12 does the Horde's line; the raiders are many, not three round one man |
| 26 | CROWD S1-S3 | the hosts are on the march, not drawn up (clip 26, built 2026-12-20, 55.8 s: Chu's host with its standing drum corps, Jin's column marching back, Zoltan laughing on a dark bay) |
| 27 | ARMY S4-S6 | the hammer-and-anvil test's own volley (T S06-S11) is the longer cut of the same |
| 28 | ALLY-A `chuLift`, ALLY-B `breath` | no dragon (R22) |
| 29 | HORSE S7 | the shot is to the rear (S8), not forward |
| 31 | FIGHT III; SWORD S8 | Tusker's leap is the alliance-rush test's; the board in planks is already in it |
| 33 | CROWD S1 | the guards stand below as a held crowd; FACE S5 is the lords |
| 35-36 | ARM G17 | Hugh's hand is not on Caspian's shoulder: the block is the hand's beat |

### 4.3 The hero beats, and what they rest on

| Beat | Clip | Hero scene |
| --- | --- | --- |
| Hugh holds the dirt block up to the sky | 1 | BODY S7, CAM S4 |
| Sorin's book on Milo's helmet | 3 | ARM G14 |
| Milo's fight at the meeting | 5 | ARMY S16-S17 |
| The arrow into Sorin; the hunted flight | 6 | ARCH S2; HORSE S6 |
| Xavier against three assassins | 8 | FIGHT II |
| The waking on the hay | 11 | FACE S1 |
| The bucket through the window | 12 | ARM G12-G13 |
| Caspian mounts Sorin's gift | 13 | HORSE S1 |
| Magnus's hand on his shoulder | 16 | ARM G17-G18 |
| The emerald into the river | 17 | ARM G12 |
| The grudge book into the fire | 18 | ARM G11 |
| Xavier's drill at the post | 19 | BODY S12-S13 |
| The hand over the eyes, toward Jorah's mountain | 20 | ARM G5 |
| The courier's sliding stop | 21 | HORSE S5 |
| Jin's riders break the Horde's line | 22 | HORSE S12 |
| Zoltan's letter into the mud | 25 | ARM G12 |
| The column marching back | 26 | CROWD S10-S12 |
| The hoglin over the lens; the horses rear | 28 | ALLY-A `hoglinOver`; HORSE S5 |
| The shot over the croup | 29 | HORSE S8 |
| Caspian's order; the hammer's cut, bowl, rear | 30 | CAM S4; T S40-S43 |
| Tusker's leap; Chu's drums tiring | 31 | BODY S4, ALLY-B `leap`; DRUM S9-S12 |
| Caspian's sword over the field | 32 | T S46 / ARMY S26 |
| The lords' line | 33 | FACE S5 |
| The red bow raised; Hugh at the great drum | 34 | BODY S7, CAM S4; DRUM S14 |

### 4.4 The flashes: built once, used twice

**What a flash is.** A flash is `camera-shots` S12's cut (`cameraShotsFilm.js:370`): 9 frames, one action, under the words that name it, with its own short sound.

**What it copies.** It copies the shot that made the thing (episode 2's B-24; its scene-max audit, "built once, used twice"). A flash of another place builds that place too, in the same `buildWorld`, and stages the copied shot's calls there.

**Episode 3's clip.** A flash of episode 3's clip is staged with episode 3's figures from this cast page, after its builder has looked at episode 3's delivered clip.

| Flash | Made in | Flashed in |
| --- | --- | --- |
| the dirt block dropped into the bowl | 1 | 9 (the montage's Five-Deer), 35 (`ep4-end-ge`'s "Westmarch mud") |
| Sorin with his book open on the knoll | 3 | 35 (`ep4-lesson`'s "Duke Sorin") |
| Jorah handing over the bread | 9 | 36 (`ep4-lesson3`'s "who was truly loyal") |
| Sorin's horses led into the yard | 13 | 23 (`ep4-ca-sorrel`'s "twenty horses") |
| Jin's column marching back | 26 | 14 (`ep4-three-she`'s "fall back three full days' march"), 36 (`ep4-lesson3`'s "keeping your promises") |
| episode 3's: Haldor among the red cushions | episode 3, clip 30 (row 26) | 35 (`ep4-lesson`'s "Duke Haldor") |
| episode 3's: the three setting the bricks into Haldor's doorway *(B-06)* | episode 3, clip 1 (P.2, `episode-3/clips/clip01.js`) | 2 (`ep4-yo-flee`'s "bricked up their father's door") |
| Sorin lifting his book to the sky in Goldport's yard *(B-06)* | 2 (I.1b) | 3 (`ep4-cy-north`'s "Sorrel's little duke") |

**Clip 26 before clip 14.** The column is made in clip 26 but flashed first in clip 14. Clip 14's builder stages the flash from the plan of clip 26's row, and clip 26 then copies clip 14's flash shot as its first view of the column, so the two agree.

### 4.5 The total, and the splits

Clips 1-36, in seconds:

| Clips | Seconds | Subtotal |
| --- | --- | --- |
| 1-6 | 40, 55, 58, 45, 35, 45 | 278 |
| 7-12 | 25, 55, 25, 30, 35, 40 | 210 |
| 13-18 | 35, 55, 25, 35, 45, 35 | 230 |
| 19-24 | 40, 35, 30, 55, 35, 25 | 220 |
| 25-30 | 30, 50, 55, 55, 50, 45 | 285 |
| 31-36 | 55, 30, 55, 40, 40, 45 | 265 |

That makes **1488 s, about 25 minutes** *(B-06, 2026-12-18: clips 2 and 3 carry the background, +33 s)*, plus clip 0's 18 s.

By chapter:

| Part | Seconds |
| --- | --- |
| Cold open | 40 |
| Chapter I | 238 |
| Chapter II | 405 |
| Chapter III | 195 |
| Chapter IV | 430 |
| Chapter V | 180 |

**No clip is past 60 s.** If a clip's timed plan runs over, it splits on a shot boundary, the second half takes the next number, and every later clip moves up. The likely seams:

| Clip | Splits after |
| --- | --- |
| 8 | Xavier's third assassin |
| 14 | `ep4-chu-ask` |
| 22 | the rear |
| 27 | Zoltan's order |
| 28 | the horses bolting |
| 31 | the second single fight |
| 33 | the lords' line |

## 5. Before the first clip

1. The user approves `STORY.md`, this plan and `REVIEW.md` §5's answers, and looks at `cast.html` and `structure.html`. *(§5 answered 2026-12-18, B-03: every suggestion taken.)*
2. Each clip gets its brief and its `CONTEXT.md` slice from the coordinator (`film/CLIP_SPEED_PROCESS.md`).
   - Its `ANNOTATED_STORY.md` is written when its turn comes.
   - Its menu-pass table (SKILL_CALLS rule 0) is taken from its row here and in §4.2.
3. **The order of making:** clip 1 first, then the clips in story order by the speed process, one at a time with the user's review between them; clip 0 last.
4. **The voices:** returning speakers keep their voices; a new Gemini voice for each new speaker, from those no episode uses (`CONTINUITY.md` §1), chosen in the clip that first hears him and written into `GUIDELINE.md`'s voice table.
