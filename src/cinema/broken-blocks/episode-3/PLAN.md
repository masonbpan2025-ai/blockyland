# Episode 3 · The First Hegemon · the plan

*(2026-12-14, from the reviewed `STORY.md` (R1-R48) and `REVIEW.md`. This is the cut into clips and what each clip is
made from. It is not a clip's plan: each clip's `ANNOTATED_STORY.md` is written only when its turn comes, after the
user has seen the clip before it (`GUIDELINE.md` §0). Nothing in it comes from the discarded episode 3 (`REVIEW.md` §1).
**The menu pass, 2026-12-14** (the user on episode 2, B-28: "use the scenes in the skill tests as much as possible"):
every clip was gone through against `film/guides/SCENE_MENU.md` and its contact sheets; §4.1 lists each clip's scenes,
§4.2 what was left out and why, §4.4 the flashes; the story's bends are `STORY.md` R29-R48; `REVIEW.md` §7.)*

**30 clips as numbered, clip 0 to clip 29, about 27 minutes** (1605 s for clips 1-29, and about 18 s of clip 0). Four
clips now pass 60 s (4, 14, 15, 16) and split into two each (§4.5): **34 clips** once they are split and renumbered.
- **Lengths** are estimated from the lines and the action under them, and set generously: the first plans of episodes
  1-2 ran 35-45% short. A clip that runs past 60 s when its plan is timed is split on a shot boundary (§4.5).
- **One place per clip**, except clips 11 (the montage at Stonehill: one place, many hours) and 25 (the banishment
  montage: the palace gate and two rooms of the palace). A flash of another place builds that place too (§4.4).
- **Battles are fought wide, then in single fights** (`film/README.md` guideline 12; episode 2's B-18 and B-19): a big
  view is short and turning, and after it at most five people are in focus. Every arrow does something; cavalry hold
  their weapons; a rider shot from the front falls backwards; flags are held by bearers.
- **A hero beat is a hero scene** (`film/guides/SKILL_CALLS.md` rule 6a): every moment one man does a skill's verb
  (marked **HERO** below) is that man as a full figure staged by the test's own kit, copied from its test.
- **Men on foot run at 5.6-6.5 m/s** (episode 2's B-26); horses gallop. **Nobody vanishes or pops in** (`film/README.md`,
  next to "Leave a safe distance": none of its five banned ways), and bodies keep 0.5 m apart, 1 m round runners, riders
  and processions.
- **No arm move the story does not name** (guideline 17): every gesture the menu pass added has its line in `STORY.md`.
- **Captions** name each new place and each new person when first seen (episode 2's B-24); a few plots of crops at most.

---

## 1. Where everything comes from

- **The skills** (the closed tests in `src/cinema/skillTests/`, with their scene lists in
  `film/references/skill-tests/<SKILL>/NOTES.md`; every scene by what a story needs in `film/guides/SCENE_MENU.md`, with
  a contact sheet per test in `film/references/skill-tests/menu/`). The two battles are the battle tests:
  - **Chapter I (Yan)** is the army-rush-battle test, *Two Hosts on the Snow*, nearly shot for shot (its S1-S26): the
    plan from above, the two leaders' orders, the volley and the raised boards, the champions' joust, the riders through
    each other, the horse archers, the single fights, the wheel, the cut, the bowled man, the rear, the rout, the three
    who run at the lens, the general's sword held up (`armyRushBattleMoves.js`, `armyRushBattleDuels.js`,
    `armyRushBattleFilm.js`, `armyRushBattleJoust.js`, `armyRushBattleRiders.js`, `armyRushBattleChase.js`).
  - **Chapter III (Reedford)** is the magic-vfx test, *The Battle of Reedford* (`magicVfxMoves.js`, `magicVfxDuels.js`),
    and the alliance-rush test (`allianceRushActsA.js`, `allianceRushActsB.js`, `allianceRushActsC.js`,
    `allianceRushDragon.js`, `allianceRushCast.js`), followed closely, act by act (the user, 2026-12-14, B-03; `STORY.md`
    R27). Their Theater bundles: `film/guides/tests/MAGIC_VFX/skilltest-magic-vfx-theater/` and
    `film/guides/tests/ARMY_RUSH_BATTLE/skilltest-alliance-rush-theater/`; look at the shot there before making it here.
  - Every other beat: `sword-fight`, `fight-scenes`, `horse-riding`, `archery`, `body-acting`, `arm-acting` (G1-G21),
    `camera-shots`, `crowd-shots`, `facial-acting`, `drumming`, `cinematic-look`, `character-surface`.
- **Episode 2** (`../episode-2/`): its cast and its builders (`cast.js`, `castIndex.js`), Goldport (`sets.js`), its props
  (the gold buckle P-7, the banners on poles P-4, the donkey and llama P-5/P-6, the gold barding), its clip 26's swords
  beaten on boards (`sh`), its voices; its delivered clips for the four flashes of episode 2 (§4.4).
- **Episode 1** (through its modules, never opened): Yan's keep, Vira, George, Tusker and his hoglin, Chu's bog boatmen
  and assassins, the long boats (its I-167), the ram and the gate (I-244), the burning roofs (I-247), the silver tray,
  the bed, the `mist` light.
- **The game**: every prop named in `STORY.md` (the map, the written book, paper, the trial key, the emerald, the cake,
  golden apples and carrot, cooked porkchop and chicken, beetroot soup, the bow, the carved pumpkin, the bell, stone
  bricks, the oak door and trapdoor, the red bed, the water cauldron, the soul lantern, fire on netherrack, sugar cane,
  mangroves, the plains houses).
- **Hand-made**: only `clips/INVENTIONS.md`'s rows (the menu pass took out I-3, I-4 and I-6).
- **Sound**: `AUDIO_DIR` `cinema-broken-e3`; every voice and take a new id; the returning voices as `REVIEW.md` §3. A
  flash has its own short sound under the line it illustrates, never a fade at a seam.

## 2. The places

Measured in `CONTINUITY.md` §2 and on `structure.html`: the palace's rooms (`chambers`), Goldport (`goldport`, episode
2's), Yan (`yan`), the border stone (`yanBorder`), Westmarch (`westmarch`), Stonehill (`stonehill`), Reedford
(`reedford`), Suncrown Bluff (`suncrown`). Each clip's set is its place in `sets.js` `PLACES3`, built by `buildWorld({
places: [<its place>] })`, with a second place only for a flash (§4.4).

## 3. The cast

`CONTINUITY.md` §1 and `cast.html` (51 people, 7 beasts, `cast checks: clean`, rebuilt 2026-12-14 after the menu pass
added episode 2's Jasper for the ep3-joke flash). Each clip builds its figures from `castIndex.js`'s builders
(`buildEntry`), the crowds from the templates by index. No other figure is new: the raiders' riders of clip 4 are the
cast's raiders on its `horse`, Qi's horse archers are `qiArcher0` on `horse`, the raiders' champion is
`raiderVindicator0`, and the nameless people of the V.2 flashes (Yorick's family, Kaelen's parents) are the Westmarch
villagers.

## 4. The clips

Each row names the scenes the clip is made from, in story order, with the file and line to copy (in
`src/cinema/skillTests/` unless a path is given; the lines are `SCENE_MENU.md`'s). Each is a **copy** of a test scene
unless marked **crowd** (an army path, a walk, a held line) or **invented** (an `INVENTIONS.md` row). **HERO** is rule
6a's hero scene; **FLASH** is `camera-shots` S12's 9-frame cut (`cameraShotsFilm.js:369`) under the line that names
what it shows (§4.4). **Copies** is the share of the clip's shots expected to be copies of a test scene. Its own plan
names every shot's scene and calls (SKILL_CALLS rules 0-1). Files:
ARMY `armyRushBattleMoves.js` (-F `Film`, -D `Duels`, -J `Joust`, -R `Riders`, -C `Chase`); HORSE `horseRidingMoves.js`;
ARCH `archeryMoves.js`; SWORD `swordFightMoves.js`; FIGHT `fightScenesMoves.js`; BODY `bodyActingMoves.js` (-B
`bodyActingBasics.js`); ARM `armActingMoves.js`; FACE `facialActingFilm.js`; CAM `cameraShotsFilm.js` (-A `Attack`, -F
`Fight`); CROWD `crowdShotsFilm.js`; DRUM `drummingMoves.js`; MAGIC `magicVfxMoves.js` (-F `magicVfxFilm.js`, -D
`magicVfxDuels.js`); ALLY-A/B/C `allianceRushActsA/B/C.js`, ALLY-D `allianceRushDragon.js`; LOOK `cinematicLookFilm.js`.

### 4.1 The table

| Clip | Beats | Place | About | Lines and story sounds | Scenes, in order | Copies | Inventions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **0** | the studio logo; the hooks: Qi cresting the ridge, the axe on the buckle, Chu's boats and the dragon out of the mist, Galen at the great drum, the red bow raised, the brick into the doorway, each with its own sound. **Built last**, from the clips it copies | the studio stage; the copied clips' places | 18 s | the logo's sound; each hook's own | `block-studio-logo` (`blockStudioLogoFilm.js`); each hook its clip's shot (3, 6, 12, 15, 19, 1) | 100% | none |
| **1** | P.1-P.2 (R29): Haldor wakes, staggers to the door, sinks to his knees, knocks; the three in a line set the bricks; the title | chambers (bedchamber, corridor) | 40 s | `ep3-open`; `ep3-open-sfx` (knocking, bricks scraping) | FACE S1 the waking, one face (FACE:124); **HERO** ARCH S8 driven to the knees (ARCH:148) after walked steps; ARM G14 the jab, slowed, the knock (ARM:153); CAM-A S22 the slow face (CAM-A:319); BODY S1 the three in a line (BODY:48) under CAM S1's push-in and rack (CAM:336); ARM G6-G7 the bricks (ARM:111) and the set brick (**invented**, I-5); LOOK N6 the moon bar, N5 the corridor's torch (LOOK:367). *In draft since 2026-12-14, made before this pass: the waking and the line are offered for its notes round.* | 80% | I-5 |
| **2** | I.1 (R30; *re-made 2026-12-18, B-10, by the full order on the Yan battle's world*): the whole raider host (234) before the gate in the blizzard; the ram's two blows; the garrison on the wall (the archery test's rank of twelve, six kneeling in the crenels) looses into the rammers' four raised boards; the Chief's axe orders the third run; the gate bursts, the host roars, axes up; Aaron walks up into the breach; the Chief's strongest axeman comes on through the wall's arrows, to his knees and up; Aaron's slow arrow; he falls back, axe flying; the Chief strides up past him; `ep3-taunt`; `ep3-stand`, the next arrow nocked; boards up, Aaron steps back behind his guards, the boards locked | Yan, the south gate and the field before it (the Yan battle's world, `clips/yanBattle/`, its raiders only; the archery test laid on the gate, `clip02/archery.js`, its rank on the wall-walk at y 12) | 55 s | `ep3-taunt`, `ep3-stand`; `ep3-stand-sfx`; new takes `sfx-e3a-*` (`clip02/sfxTakes.mjs`) | ARMY's big view `host` (the world's 234); the ram and the gate (I-8) `ram`; ARCH S4 `sky`, `rain`, `peek` on the rammers' boards; ARMY S2 `chief`, the axe up and down; `burst` (I-8); **HERO** ARCH S7-S9 `comes`, `line` (the kneeling line on the wall-walk), `through`, `knee`; **HERO** ARCH S9 `last` as `draw`, ARCH S2 `slow`; ARCH S9 `falls`, `after`; CAM S11 `chiefIn`; FACE S2 `tauntA`; FACE S3a `over`; `tauntB`; FACE S3c `stand` with ARCH S1 `again`; ARMY S5 boards up `lock`; `end` | the Yan battle's raider host, all 234, every one in `host`; the archery test's Acts III and V (its rank, its four boards, its champion, its captain) on their own clock | I-8; I-44 (the scroll) |
| **3** | I.2 (B-07, 2026-12-18): the horn; the Chief freezes at the breach, his man a beat later; the whole raider host turns about from the gate; the dawn breaks and Qi's whole host stands on the field; both hosts from high above; Aaron's hand over his eyes, `ep3-qi`; Haldor before his centre; the PING; the sword up and the four answers; the Chief, `ep3-shock-line` (B-08: "Hold the line!", re-recorded for the flat field; `ep3-shock` unused), his axe up and the boards | Yan, the field before the south gate (the hammer-and-anvil test (`film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`, `src/cinema/skillTests/hammerAnvilFilm.js`; its whole world taken over as `clips/yanBattle/world.js`, generated by `clips/yanBattle/gen-world.mjs`), turned -90 degrees: Qi south, the raiders' backs to the gate) | 30 s | `ep3-qi`, `ep3-shock`; `ep3-qi-sfx` (horns, sunrise swell, the PING, hooves pawing, boards) | FACE S1 the two-shot at the breach (new: `freeze`); the host's about-face (new: `turn`, the copies of T); the dawn over the hosts (new: `dawn`); T S01 `plan`; ARM G5 `shade` (Aaron, over his shoulder, then his face); CAM S4 hero low (Haldor, the banners); T S02 `haldorFace`; the PING (new insert); T S03 `order`; the Chief's face (new: `chiefShock`); T S04 `chief` | the test's 475 men, every one in every big view; clip 2's gate party and guards | the PING (the buckle catching the sun) |
| **4** | I.3 (B-07, 2026-12-18): 4a (clip 4): `ha-loose` before the anvil (FLASH the scroll), the roar; T S05-S11: the anvil steps off, Galen's archers make ready and loose, the anvil marches, the volley in the sky and on the boards, a man down, under the boards. 4b (clip 5): T S12-S23: Bors rides out as Qi's champion, the champions' pass, the raider over his croup, the hammer charges, the cavalries through each other, the raider horse breaks, the horse-archers, the raider shot from his horse | Yan, the field before the south gate (the hammer-and-anvil test (`film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`, `src/cinema/skillTests/hammerAnvilFilm.js`; its whole world taken over as `clips/yanBattle/world.js`, generated by `clips/yanBattle/gen-world.mjs`)) | 50 s | `ha-loose`, the CROWD roar; `ha-loose-sfx` | T S05 to S23 in order, each its own lens at its own second; Galen is T's `CAP`, Bors T's `QC` | the test's hosts | 4a: I-41 (clip 4, 2026-12-18: the flash under "the Emperor's name" is clip 2's close-up of the Chief laughing (`ch2`; round 02: was its wide), as clip 2 has no shot of the scroll; a user decision). 4b (clip 5, 2026-12-18): no invention; three parallel cuts of its own at the test's seconds (Bors at the hammer's head, the raiders' champion spurring, the raider horse spurring); 15.6 s, not 25 (T's S12-S23 are 12.1 s) |
| **5** | I.4a (B-07, 2026-12-18; clip 6): T S24-S38: Galen's second volley into the outer blocks; the anvil charges; the lines meet; pairs circle; the single fights in the test's order, to the cut across the chest in slow motion | Yan, the field before the south gate (the hammer-and-anvil test (`film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`, `src/cinema/skillTests/hammerAnvilFilm.js`; its whole world taken over as `clips/yanBattle/world.js`, generated by `clips/yanBattle/gen-world.mjs`)) | 12.4 s (built 2026-12-18: the test's own seconds for S24-S38, no padding) | none (the fights' own sounds) | T S24 to S38 in order | the test's hosts | none new |
| **6** | I.4b (B-07, 2026-12-18; clip 7): T S39 the man who turns, between the raiders and the gate; Aaron sees the banner, points (ARM G3), `ep3-sally`, the garrison out of the gate into the raiders' backs, shooting; T S40-S43 the wheel, the cut from the saddle, bowled over, pulled up; `ep3-yan-charge`; Haldor and Bors off at a run (HORSE S14); the Chief's axe on the buckle (I-1), `ep3-buckle-win`; the bash; the Chief runs, `ep3-retreat`; T S44-S46 the rout round the keep, the last of it, Haldor over the field | Yan, the field before the south gate (the hammer-and-anvil test (`film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`, `src/cinema/skillTests/hammerAnvilFilm.js`; its whole world taken over as `clips/yanBattle/world.js`, generated by `clips/yanBattle/gen-world.mjs`)) | 42.6 s (built 2026-12-18: T's own seconds for S39-S46, the gate's three on T's 41.00-41.58 and the riders' seven on 45.94-46.88; `clips/clip07/ANNOTATED_STORY.md`) | `ep3-sally`, `ep3-yan-charge`, `ep3-buckle-win`, `ep3-retreat`; a cue on every blow's frame (the CLANG `sfx-e3-buckle`, the sword on the axe, the bash, each landing, the loose and the arrow in); new `sfx-e3g-ride`, `-sally`, `-rout`, `-cheer` | T S39 to S46 in order, with the sally, the dismount and the buckle set in among the pulled-up riders | the test's hosts; Yan's garrison | I-1 (the axe on the buckle) |
| **7** | I.5 (R34): the column from high, the crane down to Haldor riding, Aaron at his stirrup; the dismount; the point at the stone; `ha-valley`; Aaron kneels; `ep3-aaron-awe` (FLASH ×3); the hand on his shoulder; the remount; Aaron's wave and Haldor's answer; the cheer | the border stone | 55 s | `ha-valley`, `ep3-aaron-awe`; `ha-valley-sfx` | CROWD S10-S12 `marchCrane` (CROWD:309); HORSE S13 `off` (HORSE:404); ARM G4 the bent-arm point (ARM:96); FACE S3a-S3e on the two lines (FACE:136, :205); the kneel (`cineActing.js` `POSES.kneelBeside`); FLASH ×3: Qi on the ridge (clip 3), the charge (clip 4b), the axe on the buckle (clip 6); ARM G17 (ARM:169); HORSE S1 `on` (HORSE:115); ARM G2, G1 (ARM:82); BODY S3 the column's cheer, no two together (BODY:75); LOOK N1 plain day on the snow | 80% | none |
| **8** | II.1 (R35): Westmarch at peace (a few plots by the palisade, children after the pig); the Horde's leader's axe; the ram bursts the gate; the three gate guards fight and fall; the Horde, hundreds of them, pours in with torches and axes; roofs burn; the families RUN east down the main street to the last frame, the elder with them, the mother's cry, the Horde at their heels (round 03, B-12) | Westmarch | 52 s | CROWD a villager, CROWD a raider; `ep3-westmarch-raid` (the pig's squeal, the gate, flames) | captions: Westmarch, the elder; the game's pig walked; CAM S7 `travel` beside the running children (CAM:351-357); FACE S1 a villager and the elder at a door (FACE:124); ARMY S2 `chief`, the leader's order (ARMY-F:591); the ram (I-8); **HERO** FIGHT I three fights in the yard, the lens whipping from one to the next, never its shot 5 (FIGHT:39), and FIGHT III the axe on the captain's board, again, the board splits (every ending changed so that the guards fall, *Changed 2026-12-18, B-10*); ARMY (the army engine: the Horde's 330 in 22 units, the test's raiders 234 its floor, S2's order); BODY S16-S17 the guards' falls (BODY:635, BODY-B); CROWD S4-S6 `rushWide` to `rushOne` (CROWD:309); CAM S6 `whip` onto a villager as the run passes (CAM:351); burning roofs (I-9); ARM G16 (ARM:169); ARM G19 the elder (ARM:182); LOOK L3 backlit fire once the roofs burn | 75% | I-8, I-9; B-10 (2026-12-18): re-made by the full order, `EP/build-critic/clip09/round-01/` |
| **9** | II.2 (R36; *Changed 2026-12-18, B-10: re-told on the tests, STORY II.2; the Horde is the clip 9's 330, `westmarchBattle/`; the foot block of boards joins the riders as `horse-riding` Act VIII has them*): the run goes on (the families down the road out of the east gate, the Horde at their heels); the horns ahead; the head of the pursuit turns; Qi's cavalry in force cuts in between them, a man cut, a man ridden over; `ba-charge`, Bors's flourish and order, the boards up; Bors against three; Haldor's gallop and rear, `ep3-westmarch-win`; his sword knocks the torch into the cauldron; the Horde breaks, three at the lens; Bors's hand on a mother's shoulder | Westmarch, the square | 60 s | `ba-charge`, `ep3-westmarch-win`; `ba-charge-sfx` | ARMY S19 `turn` (ARMY-F:96); CROWD S9 `chaseRider` (CROWD:309); **HERO** HORSE S12 `cut5`, `bowl8` (HORSE:293, :405); BODY S2-S3 Bors's flourish and order, the answers (BODY:75); ARMY S5 boards up; **HERO** FIGHT II one against three (FIGHT:69), SWORD S7's bash in it; **HERO** HORSE S5 `charge`, `rear` (HORSE:162); **HERO** BODY S12 the cut on a held stick, its `dropPath` ending in the game's water cauldron (BODY:635, BODY-B); ARMY S24-S25 (ARMY:215, :221); ARM G17-G18 (ARM:169) | 85% | none |
| **10** | II.3a (R37): the families on the hill; Haldor and Galen ride up and dismount; Galen shows the elder the map and points down the road; the convoy from high; the elder's tears; Haldor heaves up the ram as the roof-beam, Bors takes the other end | Stonehill | 55 s | CROWD the elder, `ep3-beam` | FACE S4 the families' faces, each its own (FACE:141); HORSE S13 `off` (HORSE:404); ARM G6 the map, G4 a place on it, G3 down the road (ARM:111, :96); CROWD S10-S12 `marchCrane`, the convoy (CROWD:309), the donkey and llama led (I-12, **crowd**); FACE S4 `grief` to `joy` on the elder; **HERO** BODY S10 the two-handed lift (BODY:376) into guideline 10's `CARRY_BETWEEN` with episode 1's ram (I-8); FACE S4 `pain` on the groan | 70% | I-8, I-12 |
| **11** | II.3b: the montage: walls rise, a block tossed up and caught; roofs close; families carry bundles in; `ep3-rebuild` (FLASH the burning roofs); the cheer; the new village from above | Stonehill (one place, many hours) | 50 s | `ep3-rebuild`, CROWD villagers; `ep3-rebuild-sfx` | ARM G6-G7 (ARM:111) and the house rising (**invented**, I-5); ARM G11 the toss and two-hand catch (ARM:130); bundles carried as `cast.html` shows a carry (**crowd**); FLASH Westmarch's roofs burning (clip 8) under "conquer a neighbor"; BODY S3 with ARM G21, no two together (BODY:75; ARM:182); CAM S3 `crowd`, the village from above, short (CAM:340); LOOK L1 golden hour at the end | 70% | **I-5** |
| **12** | III.1 (R38): the mist; the five banners on the ridge and the coalition drawn up; Haldor rides up between George and Tusker; Chu's drums; the boats and the dragon out of the mist; Chu forms on the levee; `ga-reed` (FLASH the tribute reeds); Vira's brow and scowl; her order with her staff, the dragon's roar; the young shield-bearer's fear and Bors's hand; `vi-scoff` | Reedford, the ridge, the meadow and the river | 60 s | `ga-reed`, `vi-scoff`; `ga-reed-sfx` | captions: Reedford, Vira, George, Tusker; MAGIC S1 `open` (MAGIC:346); ALLY Act I `chuHost`, `staff`, `rollCall`, `heroFace`, `order` (ALLY-A:160, :166, :191, :198) and the dragon's roar (ALLY-D); HORSE S3 `sizes`: George's white horse, Tusker's hoglin, Haldor's warhorse (HORSE:104); DRUM S2-S3 a Chu drummer close, S5 the corps (DRUM:29, :35, :51); the boats (I-7) with the game's soul lanterns; FLASH the reeds (the game's sugar cane) in Vira's boat; FACE S2 Vira (FACE:131); ARM G16 the boy at the roar, G17 Bors's hand (ARM:169), FACE S8 the veteran and the recruit (FACE:147); FACE S3a Galen and Vira across the water (FACE:136); the banners held by bearers (I-11); the film's `mist` look. *(Re-made 2026-12-18, B-10, the full order: clip 13 is the alliance-rush test's Act I on the Reedford field (`clips/reedBattle/`): `ridge`, `host`, `boats`, `drummer` (DRUM S2-S3), `dragon` (the test's walk-in begun from the river), ALLY `chuHost`, `heroFace`, `staff`, `rollCall`, `order`; Galen's and Vira's faces on their lines; the flash of the reeds. Not built: Haldor-George-Tusker abreast (HORSE S3), the boy and Bors (ARM G16-G17, FACE S8), Chu leaping from the boats. `clip13/ANNOTATED_STORY.md` has the table.)* | 85% | I-7, I-11 |
| **13** | III.2: Chu strikes first: the shamans' glowing volley into the shield line, `ep3-reed-hold`; Vira's staff and the bolt among the archers; her green fireball, a face in slow motion, the blast; behind the boards | Reedford, the meadow and the slope | 50 s | `ep3-reed-hold`; `ep3-reed-hold-sfx` | MAGIC S2-S9 beat for beat (MAGIC:125, :985-996, :1196, :1253; MAGIC-F:516, :593; :228, :1001-1008), S5-S8 as CAM-A's attack act on this field (CAM-A:104, :319, :334): **HERO** the man struck beside Bors (S4), **HERO** the face in slow motion and the landing (S8); ARCH S4 `peek` inside S9; Bors: FACE S4 `shout` | 95% | none |
| **14** | III.3 (R39): the rush: Chu leaps down off the levee, the line goes with one man; Tusker down off his hoglin at the run, the rein tossed to George and caught, `ep3-tusker`; the hoglin over the lens; the meeting and the Luvale swordsman's duel; the hoglin through Chu's second rank; Tusker runs at the lens and leaps, the board in planks; the dragon's fire over the second line; `ep3-vira-push`, the drums double | Reedford, the meadow | **65 s**: splits at the meeting (§4.5) | `ep3-tusker`, `ep3-vira-push`; `ep3-vira-push-sfx` | ALLY Acts II-IV beat for beat (ALLY-A:160-266; ALLY-B:224-273); **HERO** HORSE S14 `hurryOff`, Tusker off his hoglin (HORSE:426); ARM G11 the rein caught (ARM:130); **HERO** ALLY `meet` to `bind`, the duel (ALLY-B:224, :232, :243, :250); **HERO** ALLY `tossed`, `tossedDown` (ALLY-B:261, :267); **HERO** BODY S4 Tusker's run at the lens (BODY:219) into ALLY `leap`, `onBack` (ALLY-B:273); ALLY `breath` (ALLY-B:237); DRUM S6-S7 Vira's fist and the doubled drums (DRUM:56) | 95% | none |
| **15** | III.4 (R40): Galen tears the cloth off the great drum and strikes it three times, the drums answer, the host's swords go up; `ep3-signal`; the archers' volleys into the dragon; it comes down and throws a hoglin; Corin's flourish and order, `ep3-luvale-lock` (FLASH Longspoon); Luvale's wall at a run; Haldor's horse rears, his sword levelled, four past him; `ep3-reed-charge` (FLASH ×5 the banners); the cavalry down the slope | Reedford, the ridge and the slope | **70 s**: splits after the hoglin is thrown (§4.5) | `ep3-signal`, `ep3-luvale-lock`, `ep3-reed-charge`; `ep3-reed-charge-sfx` | **HERO** DRUM S13-S15 `coverPull`, the strokes, the answer (DRUM:56, :94), S16 the host's swords (`drummingFilm.js:79`); MAGIC S10-S15 the order and the volleys (MAGIC:228, :1001-1074); ALLY Act VI `archers`, `dragonHit`, `dragonLands`, `dragonGround` (ALLY-C:86, :132), **HERO** the hoglin in the dragon's jaws; BODY S2 Corin's flourish and order (BODY:75); FLASH Luvale's wall closing at Longspoon (episode 2's); CROWD S4 `rushWide` (CROWD:309) and ARMY S14 the wall meeting (ARMY-D:77); **HERO** HORSE S5 `rear` (HORSE:162) with ALLY Act VI's levelled sword and four past him (ALLY-C); CAM S4 `hero` on the cry; FLASH ×5 the banners (clip 12); MAGIC S17-S19 the wedge (MAGIC:349, :1104-1131), HORSE S9 (HORSE:228) | 90% | none |
| **16** | III.5 (R40): IMPACT: the wedge through Chu's centre; a Chu man turns at the riders behind; the riders through the rear of the wing; the foot into the breach; Bors's fight; Chu split in two; the dragon flies off wounded; Haldor dismounts, parries, takes the standard and sets it by Vira's boat; Chu's drums tire, Vira's fury, `ep3-chu-retreat`; three at the lens; Chu rows away; Bors over his man; the coalition's roar | Reedford, the meadow, the bank and the shallows | **80 s**: splits after Chu is split (§4.5) | `ep3-chu-retreat`, CROWD coalition; `ep3-chu-retreat-sfx` | MAGIC S20-S29 beat for beat (MAGIC:349, :537, :1104-1168; MAGIC-D:25-73): **HERO** S21 the cut from the saddle, S22 bowled, S23 the rear; ARMY S19 `turn` (ARMY-F:96); ALLY `saddleCut`, `bowl` (ALLY-C:32); **HERO** S27 Bors in Balin's fight; S28 split from above, short; the dragon's flight (ALLY-D); **HERO** HORSE S14 `hurryOff2` (HORSE:429); **HERO** SWORD S5 the rising parry (SWORD:106); ARM G7 the standard taken and set down (ARM:111); DRUM S9-S12 the drums tiring, Vira's doubt to fury (DRUM:35, :56); ARMY S24-S25 (ARMY:215, :221); CROWD S7 `chaseOver` (CROWD:309); the boats rowed as episode 1's (I-7); MAGIC S29 Bors over his man; ARM G21 with BODY S3 the roar (ARM:182; BODY:75) | 90% | I-7 |
| **17** | III.6 (R41): the five banners on the bank; Vira's boat mid-river; `vi-wall` (cutaway: Fenwall's cliffs over the Heron); `ga-wall` with Galen's point at the broken boards (FLASH ×3); Vira's brow, her laugh; the treaty thrown; Galen picks it up; `vi-yield`; swords on boards | Reedford, the bank | 60 s | `vi-wall`, `ga-wall`, `vi-yield`; `vi-yield-sfx` | FACE S3a-S3e the exchange across the water (FACE:136, :205); FACE S6 Haldor and Galen on the bank (FACE:147); ARM G4 Galen's point (ARM:96); the cutaway to the far bank's cliffs (**crowd**); FLASH ×3: Chu split (clip 16), the board in planks (clip 14), Qi's masons with timber (clip 11); FACE S2 Vira's "Clever scholar" (FACE:131); ARM G12-G13 the book thrown (ARM:141); ARM G6 picked up (ARM:111); episode 2's `sh` with BODY S3's answers (BODY:75); CROWD S1 `standArc` along the bank, short | 75% | none |
| **18** | IV.1a (R42): Suncrown Bluff; the banners on the pillars; the lords dismount at the foot; the climb from high; the guards' ring; the lords in a line at the top; Haldor on the altar with Galen and Bors; the fanfare; the Envoy climbs with the tray; `ep3-ku-aaron` (FLASH Yan's gate); `ep3-ku-lucian` (FLASH ×4) | Suncrown Bluff | 60 s | `ep3-ku-aaron`, `ep3-ku-lucian` | captions: Suncrown Bluff, each lord; HORSE S13 `off`, `offClose`, George first (HORSE:404); CROWD S10-S12 `marchCrane` up the steps (CROWD:309); CROWD S1 `standArc`, the ring of shields, short and turning (CROWD:127, :309); FACE S5 the court of eight: Lucian, Corin, Aaron, the Duke of Westmarch, Sorin, George, Tusker, the Envoy, the fire pillars for braziers (FACE:147, faces :94); Tusker's axe carried upright (guideline 10); FACE S6 Haldor and Galen (FACE:147); the tray up the steps (I-10, walked); FLASH Yan's gate bursting (clip 2); FLASH ×4 (CAM:369): Kestrel (episode 2's), Qi on the ridge (clip 3), the houses rising (clip 11), Chu rowing away (clip 16) | 80% | I-10, I-11 |
| **19** | IV.1b: `ku-meat`; the Envoy lifts the red bow off the tray and gives it; Haldor raises it into the sun; `ha-hegemon-rise` (FLASH no neighbor alone); Bors beats his sword on his board, the six armies answer | Suncrown Bluff, the altar | 50 s | `ku-meat`, `ha-hegemon-rise`; `ku-meat-sfx` (fanfare, the shields) | ARM G6-G7 `pickUp`, `give`, `take` (ARM:111); **HERO** BODY S7 the straight-arm salute at the sky, with the bow (BODY:376); CAM S4 `hero` (CAM:346); FLASH Qi's riders cresting at Yan (clip 3); CAM S5 `answer` and BODY S3 the answers (CAM:348; BODY:75), episode 2's `sh`; CROWD S1 `standArc`, the ring, short | 80% | **I-2**, I-10 |
| **20** | IV.1c (R43): Galen at the great drum, one stroke a command; the lords bow at the first stroke; `ga-five`, a cut at each command; the six realms swear, swords to the sky | Suncrown Bluff, the altar | 50 s | `ga-five`, CROWD the six realms | **HERO** DRUM S14 the commander's strokes on DRUM S13's great drum (DRUM:35, :56); ARM G20 three bow, no two together (ARM:182); the commands: FLASH the Heron (clip 12), FLASH the grain in the llamas' chests (clip 10), in place Sorin's face and Galen's (FACE S5's faces, FACE:94); BODY S7 the lords' salute (BODY:376); ARM G21 and CROWD S3 `standThree` (ARM:182; CROWD:309) | 85% | none |
| **21** | IV.2 (R44): the feast at evening; the three step in as a line; Yorick sets the tray; Slythe hands the cup; Haldor drains it, wipes his mouth, sets it down; Kaelen's bow; `ep3-yo1`; `ha-first` (FLASH the bow raised); Galen coughs; `ga-last` (FLASH Haldor under the beam) | Suncrown Bluff, the plaza at evening | 55 s | `ep3-yo1`, `ha-first`, `ga-last`; `ga-last-sfx` | captions: Yorick, Slythe, Kaelen; BODY S1 the three in a line (BODY:48); ARM G7 the tray set down, the cup handed over (ARM:111); ARM G8-G10 (ARM:122); ARM G19 Kaelen's bow (ARM:182); FLASH ×2 (clips 19, 10); FACE S6 Haldor and Galen (FACE:147); FACE S3 on `ga-last` (FACE:136); CAM S1 `watch`, the push-in with the rack from Haldor to Galen (CAM:336); LOOK L4 blue night with lamps | 80% | I-10 |
| **22** | V.1 (R45): the soft court; Yorick holds out the soup; `ep3-joke` (FLASH Jasper and his tea); Kaelen's laugh; Bors at the door on a whip; `ep3-bors-urgent` (FLASH Galen in his sickbed); the cup set down hard | Goldport, the Gilded Throne Hall | 45 s | `ep3-joke`, `ep3-ka1`, `ep3-bors-urgent`; `ep3-bors-urgent-sfx` | FACE S5 the court lineup (FACE:147); ARM G7 the bowl held out (ARM:111); FLASH Jasper on his donkey with his tea chests (Jasper on the cast page; I-12); FACE S4 `joy` on Kaelen (FACE:141); CAM S6 `whip` onto Bors (CAM:351); FLASH Galen in bed (clip 23's room); FACE S6 Haldor and Bors (FACE:147); ARM G10 the cup set down hard (ARM:122) | 75% | I-12 |
| **23** | V.2a (R46): the sickroom; Haldor kneels, his hand on Galen's shoulder; `ep3-who` (FLASH Yorick takes the blocks off his own roof), `ep3-warn-yo` (FLASH the family in the rain), `ep3-who2` (FLASH Slythe at the door, day and night), `ep3-warn-sl` (FLASH the brick into the doorway) | the chambers, Galen's sickroom | 55 s | the four lines; the rain | the kneel (`POSES.kneelBeside`); ARM G17-G18 (ARM:169); FACE S9 the old regent and the lord (FACE:147); FACE S3 the exchange (FACE:136, :205); FLASH ×4 (CAM:369): ARM G6 a roof block lifted out (ARM:111; I-5 run backwards), the family under the open rafters, ARM G16 against the rain (ARM:169), BODY S1 Slythe's idle at a door (BODY:48), the brick set (clip 1); LOOK N6 a room by a window, rain | 75% | I-5 (the flash) |
| **24** | V.2b (R46): `ep3-who3` (FLASH Kaelen rides away, his parents wave), `ep3-warn-ka` (FLASH the three walked out of the gate), `ep3-promise`; Galen's last smile; the emerald falls; Haldor's bowed head and hands | the chambers, Galen's sickroom | 55 s | the three lines; `ep3-promise-sfx` (the click, the silence) | FLASH ×2: HORSE S1 `on`, Kaelen mounting (HORSE:115), ARM G2 his parents' big wave, unanswered (ARM:82); FLASH the three at the gate (clip 25); FACE S3c the firm reply (FACE:136); CAM S14 `last` on the smile (CAM:379); the emerald's `dropPath` (BODY-B) with CAM-A S22 slow (CAM-A:319); ARM G19 (ARM:182) | 75% | none |
| **25** | VI.1a (R47): Haldor points the three out; the guards at the gate; the three walked out, Slythe's forearm taken; the soup sipped and spat, the mouth wiped; the joke and the blank face; `ep3-cave` (FLASH the three walking back in) | Goldport: the throne hall, the front gate, the hall again | 50 s | `ep3-cave`; `ep3-cave-sfx` | ARM G3 (ARM:96); BODY S1 the guards at the gate (BODY:48); the three walked out between guards (**crowd**, guideline 2); BODY S11 the forearm grab (BODY:376); ARM G8-G10 the sip, the wipe, the bowl down hard (ARM:122); FACE S3b the listener held, the minister's blank face (FACE:136); FLASH the gate again, the three walking in | 75% | none |
| **26** | VI.1b (R47): the war room of excess; Yorick's ten cakes, `ep3-excess-yo` (FLASH a watch-bell taken down); Slythe tosses the dispatches into the fire, `ep3-excess-sl` (FLASH a border village burning); **Kaelen in the pumpkin: the snap, the slow-motion charge, the carrot's poke, the fall** | Goldport, the war room | 60 s | `ep3-excess-yo`, `ep3-excess-sl`, `ep3-excess-ka` | ARM G7 the last cake set down (ARM:111); FLASH ARM G6 the game's bell taken off its post; ARM G11 the dispatches tossed into the game's fire (ARM:130); FLASH Westmarch's roofs (clip 8); CAM S11 the snap onto Kaelen (CAM:363); **HERO** BODY S4 the run (BODY:219), slowed as CAM-A S22 (CAM-A:319); ARM G14 the poke (ARM:153); BODY S17 the fall (BODY:635, BODY-B); FACE S4 `joy` on Haldor; LOOK L3 backlit fire | 80% | none |
| **27** | VI.1c (R47): `ep3-excess-ha`, the keys tossed and caught; `ep3-bors-door`; Slythe's straight arm on Bors's chest; the door shut (FLASH the bricks) | Goldport, the war room's door | 35 s | `ep3-excess-ha`, `ep3-bors-door` | ARM G11 the toss and two-hand catch (ARM:130); FACE S6 Bors and Haldor (FACE:147), FACE S2 Slythe (FACE:131); BODY S11 the shove, gentle (BODY:376); the game's oak door shutting; FLASH the brick wall (clip 1) | 70% | none |
| **28** | VI.2 (R48): two years later; Haldor in bed; the sons heard in the courtyard; the three in a line drop their smiles; they shut the door and brick the doorway | the chambers, the corridor | 40 s | `ep3-betray1`, `ep3-betray2`; `ep3-betray2-sfx` | CAM S1 `watch` from the bed through the door (CAM:336); BODY S1 the three in a line (BODY:48), clip 1's line again; FACE S2 the brow and the scowl, each in turn (FACE:131); ARM G6-G7 the bricks (ARM:111) and the set brick (**invented**, I-5); the sons' swords heard only (R28); LOOK N5 night, one torch | 75% | **I-5** |
| **29** | VI.3 (R48): Haldor slumped against the door; the maid at the hatch (FLASH the bricked doors); the buckle; the canyon arrow (FLASH); his hand over his eyes; `ep3-death` (FLASH ×3 Galen's warnings); the buckle falls into the moonlight; END | the chambers, the bedchamber | 55 s | CROWD the maid, `ep3-death`; `ep3-death-sfx`; the END card | FACE S4 `grief`, the maid's `fear` (FACE:141); FLASH the bricks (clip 28); FLASH ARCH S2 `slow`, `hit2` into the buckle (ARCH:54, :266), as episode 2's clip 7 made it; ARM G5 (ARM:96); FLASH ×3 Galen on each name (clips 23-24); CAM S14 `last` (CAM:379); the buckle's `dropPath` (BODY-B) with CAM-A S22 slow; LOOK N6, the same moon bar as clip 1 | 75% | none |

### 4.2 The menu pass: what was left out, and why

Every group of `SCENE_MENU.md` was gone through for each clip's kinds. Below, the scenes that fit a beat's kind and
were left out. Not used anywhere, for the whole episode: `archery-piglin` (a crossbow against a golem; Jin's piglins
carry axes), `horse-archery` (a canyon chase; no chase in a pass here), `hammer-anvil` (the army-rush test's scenes
re-timed: the army-rush originals are copied instead), `character-surface` (already in the cast page's figures),
`sword-fight` S2-S3 and S9-S10 (no formal duel and no duel to the death at a named hand: the battles' single fights are
the army-rush and alliance-rush duels), `body-acting` S6, S13-S14 (no shield-breaker with two hands, no flurry, no mace).

| Clip | Left out | Why |
| --- | --- | --- |
| 1 | ARM G16; CAM S14 | the knock is the beat, not fear; CAM S14 is kept for clip 29, the bookend |
| 2 | CROWD `standFace`; ARCH S6 `duck`; ARCH S5 `walk` | CAM S11's snap does the Chief's entrance; the archers shoot from the wall, so none walks out to the flank (S5) and nobody ducks (S6) *(Changed 2026-12-18, B-10: the arrows stand in the axeman, not in a board)* |
| 3 | BODY S3; CAM S10 | the turn is to a sound: FACE S1 and ARMY S19 do it; no blow to orbit |
| 4 | ARMY S3 `stepOff`; HORSE S7-S8, S10-S11 | Qi's charge is all horse (S3 is the garrison's, clip 5); ARMY S8 and S11 are the same joust and horse archers inside this battle |
| 5 | ARMY S15 `mass`, S16 `f1a`-`f1b`; BODY S4 | a ring of guards would stand between the Chief and Haldor in clip 6; two fights keep five in focus; BODY S4 is a heavy's slam, and Aaron is an archer |
| 6 | FIGHT III | the axe's blow is on the buckle (I-1), not on a board |
| 7 | FACE S6-S9; BODY S7 | Haldor and Aaron are two lords of an age: FACE S3's set fits; Aaron kneels, he does not salute |
| 8 | ARM G20; HORSE | one elder prays (G19); the raid has no riders |
| 9 | FIGHT III; HORSE S11; MAGIC S20-S22 | one more fight beside Bors's would pass five in focus; the Horde has no riders; HORSE S12 is the same in a square |
| 10 | BODY S16 | it is a death: FACE S4 `pain` does the groan under the beam |
| 11 | CROWD S10-S12 | the column is clip 10's convoy |
| 12 | CROWD S1 `standArc`; a flash under `vi-scoff` | ALLY `rollCall` does the pass along this host; "an Emperor in a wooden shack" is a sneer with nothing of this episode to show |
| 13 | CAM S19-S23 as separate shots | MAGIC S5-S8 is that act |
| 14 | CROWD S4-S6 | ALLY Act II is the same rush, with the beasts |
| 15 | ARCH S3, S7-S9 | MAGIC S10 is the coalition's order on this field; ALLY Act VI brings the dragon down (ARCH S7-S9 is Yan's champion, clip 2) |
| 16 | HORSE S12; CROWD S4; SWORD S3-S10; SWORD S8 (Tusker's leap and the board in planks); DRUMMING section 8 | the alliance-rush test's Acts II-IV (cavalry, aerial, meet..bind, duck, cut, slow, tossed, tossedDown, leap, onBack, breath) and Vira's order (re-told 2026-12-19) |
| 17 | FACE S7 | no royal couple at Reedford |
| 18 | BODY S1 | FACE S5's line of eight is the same idea with the faces |
| 19 | a flash under `ku-meat`'s "nine assemblies" | no assembly was filmed: nothing to show |
| 20 | a flash for "do not raise a concubine above a wife" (FACE S7) | no wife or concubine in the story: a nameless couple would invent one; the cut is to the lords' faces |
| 21 | FACE S8 (the old plan's label) | FACE S6, the ruler and the wary counsellor, is the fit |
| 22 | ARM G8-G9 | the soup is held out, not drunk: clip 25 drinks it |
| 23-24 | ARM G5 | kept for clip 29 |
| 25 | BODY S11's shove | the grab only: a shove at the gate is more than the beat |
| 27 | BODY S8 beckon | the keys are tossed (G11); a beckon first is an arm move the beat does not need |
| 28-29 | FIGHT IV-V for the sons | R28: the sons are heard only |

### 4.3 The hero beats, and what they rest on

| Beat | Clip | Hero scene |
| --- | --- | --- |
| The raiders' champion through Yan's arrows; Aaron's slow arrow | 2 | ARCH S7-S9; ARCH S2 |
| Haldor against the dawn, the sword raised | 3 | CAM S4 `hero`; ARMY S2 `haldor` |
| Bors unhorses the raiders' champion; the horse archers' struck rider | 4 | ARMY S7-S8; ARMY S11 |
| The cut from the saddle, the bowled man, the rear; the garrison's single fights | 5 | ARMY S21-S23; ARMY S17-S18 |
| The axe on the buckle; the bash | 6 | SWORD S6 (rebound) with I-1 under CAM S10; SWORD S4, S7 |
| Westmarch's gate guards; Bors against three; Haldor's torch | 8, 9 | FIGHT I; FIGHT II; HORSE S12, S5; BODY S12 |
| The ram heaved up as the beam | 10 | BODY S10 with `CARRY_BETWEEN` |
| The struck man beside Bors; the face in slow motion | 13 | MAGIC S4, S8 |
| Tusker's run and leap, the board in planks; the hoglin through the rank | 14 | BODY S4, ALLY `leap`; ALLY `tossed` |
| Galen at the great drum; the dragon brought down | 15 | DRUM S13-S15; ALLY Act VI |
| The wedge's cut, bowled, rear; Bors in Balin's fight; Haldor's parry and the standard | 16 | MAGIC S21-S23, S27; HORSE S14, SWORD S5, ARM G7 |
| The red bow raised | 19 | BODY S7, CAM S4 |
| Galen at the great drum, one stroke a command | 20 | DRUM S14 |
| Kaelen's slow-motion charge | 26 | BODY S4, CAM-A S22, BODY S17 |
| The buckle falls into the moonlight | 29 | FACE S4, ARM G5, `dropPath` |

### 4.4 The flashes: built once, used twice

A flash is `camera-shots` S12's cut (`cameraShotsFilm.js:369`): 9 frames, one action, under the words that name it,
with its own short sound. It copies the shot that made the thing (episode 2's B-24: "show the relevant scene of each of
the conversation"; its scene-max audit, "built once, used twice"). A flash of another place builds that place too, in
the same `buildWorld`, and stages the copied shot's calls there; a flash of episode 2 is staged with episode 2's figures
from this cast page after its builder has looked at episode 2's delivered clip.

| Flash | Made in | Flashed in |
| --- | --- | --- |
| the Emperor's scroll in the slush | 2 | 4 (`ha-loose`) |
| Yan's gate bursting | 2 | 18 (`ep3-ku-aaron`) |
| Qi's host in the dawn (B-07: was "Qi on the ridge at dawn"; clip 3's `dawn` and `plan`) | 3 | 7 (`ep3-aaron-awe`), 18 (`ep3-ku-lucian`), 19 (`ha-hegemon-rise`) |
| the hammer's charge (B-07: was "the charge through the snow"; T S17, clip 5) | 4 | 7 |
| the axe on the buckle | 6 | 7 |
| Westmarch's roofs burning | 8 | 11 (`ep3-rebuild`), 26 (`ep3-excess-sl`) |
| the grain in the llamas' chests; Haldor under the beam | 10 | 20 (`ga-five`); 21 (`ga-last`) |
| the houses rising; the masons' timber | 11 | 18; 17 (`ga-wall`) |
| the Heron; the five banners; the tribute reeds | 12 | 20; 15 (`ep3-reed-charge`); 12 (`ga-reed`) |
| the board in planks | 14 | 17 |
| Chu split from above; Chu rowing away | 16 | 17; 18 |
| the red bow raised | 19 | 21 (`ha-first`) |
| Galen in his sickbed | 23 | 22 (`ep3-bors-urgent`) |
| the three walked out of the gate | 25 | 24 (`ep3-warn-ka`), 25 (`ep3-cave`, walking back in) |
| the brick set into the doorway | 1, 28 | 23 (`ep3-warn-sl`), 27 (`ep3-bors-door`), 29 (the maid) |
| Galen on each name | 23-24 | 29 (`ep3-death`) |
| made for the flash only | 12, 23, 24, 26 | the reeds; Yorick's roof and his family in the rain; Slythe at the door; Kaelen and his parents; the watch-bell taken down |
| episode 2's: Kestrel; Luvale's wall at Longspoon; Jasper with his tea; the canyon arrow into the buckle | episode 2 | 18; 15; 22; 29 |

### 4.5 The total, and the splits

Clips 1-29: 40 + 60 + 45 + 75 + 60 + 55 + 55 + 55 + 60 + 55 + 50 + 60 + 50 + 65 + 70 + 80 + 60 + 60 + 50 + 50 + 55 + 45 +
55 + 55 + 50 + 60 + 35 + 40 + 55 = **1605 s, about 27 minutes** (1375 s before the menu pass), and clip 0's 18 s. By
chapter: cold open 40 s; I 350 s; II 220 s; III 385 s; IV 215 s; V 155 s; VI 240 s.

*(Changed 2026-12-18, B-07: the battle of Yan is the hammer-and-anvil test's: rows 3-6 are about 30 + 50 + 25 + 45 = 150 s, not 235; row 4 splits at T S12 (4a: `ha-loose` and T S05-S11, about 25 s; 4b: T S12-S23, about 25 s). Chapter I is about 265 s. The numbers below are the menu pass's.)*

**Past 60 s, and where they split** (on a shot boundary; the second half takes the next number, and every later clip
moves up, so the split is made before clip 4 is planned):
- **4** (75 s): 4a, Haldor along the rank to the second volley (40 s); 4b, the charge, the raiders' riders, the joust,
  through each other, the horse archers (35 s).
- **14** (65 s): 14a, the rush, `ep3-tusker` (the alliance-rush Act II, 30 s); 14b, the meeting, the duel, the hoglin,
  Tusker's leap, the dragon's fire, `ep3-vira-push` (Acts III-IV, 35 s).
- **15** (70 s): 15a, Galen's drum to the hoglin thrown (35 s); 15b, Luvale's wall to the charge down the slope (35 s).
- **16** (80 s): 16a, the wedge through to Chu split from above (40 s); 16b, the dragon away, the standard, the drums
  failing and the retreat, the rout, the roar (40 s).

Split and renumbered: clips 1-3 stay; 4a-4b are 4-5; 5-13 become 6-14; 14a-14b 15-16; 15a-15b 17-18; 16a-16b 19-20;
17-29 become 21-33. **At 60 s, the limit** (they split only if their timed plan runs over): 2 at the champion's fall,
5 after the rear, 9 after Bors's fight, 12 after the boats land, 17 after `ga-wall`, 18 after the lords' line, 26 after
the dispatches.

## 5. Before the first clip

1. The user approves `STORY.md`, this plan and `REVIEW.md` §5's answers, and looks at `cast.html` and `structure.html`.
   Done 2026-12-14 (B-03): all eight answered; R26-R28 in `STORY.md`. **The menu pass's decisions** are `REVIEW.md` §7.
   **Before clip 12** (B-03, R26-R27): the cast page loses the lords and guards of Chalkmere, Zephyrhold, Xanthmoor and
   Cairnhold and gains what the Reedford tests bring (Jin's piglins and the hoglins, Chu's masked shamans, Vira's two
   attendants, the dragon), each built as its test builds it; Reedford's set (`sets.js` `reedford`) gains the levee, a
   bank of mud two blocks above the meadow, for Chu to form on and leap down from, and Fenwall's cliffs on the far bank
   for clip 17's cutaway.
2. Each clip gets its brief and its `CONTEXT.md` slice from the coordinator (`film/CLIP_SPEED_PROCESS.md`), and its
   `ANNOTATED_STORY.md` is written when its turn comes, with the menu-pass table of SKILL_CALLS rule 0 taken from its row
   here and in §4.2.
3. **The order of making:** clip 1 first, then in story order by the speed process; clip 0 last.
4. **The voices:** a new Gemini voice for each new speaker (Yorick, Slythe, Kaelen, the Envoy, the elder, the maid, the
   villager, the raider), chosen in the clip that first hears him and written into `GUIDELINE.md`'s voice table.
