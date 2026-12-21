# Episode 3 · The First Hegemon · the story's review

*(2026-12-14, by the story planner, before any clip's plan or code. The user: "which guideline should an agent read when
reading a new episode story in order to properly revise the story to maximize skill usage, and create cast and structure
html, and break the story into clips so that each clip can actually maximize the skill usage? Generate a prompt for a new
agent to do such work on @src/cinema/broken-blocks/episode-3/STORY.md", then "launch it for episode 3"; and, relayed the
same day: "you should completely discard any existing implementation/output for episode 3 and start fresh".)*

The edits are already made in `STORY.md` ("Changes from the review", R1-R25), each with a dated note at its beat. This
file says what the story was checked against, what it takes from what already exists, why each change was made, and
what is left for the user to decide. The cut into clips is `PLAN.md`; what must stay the same across clips is
`CONTINUITY.md`; the hand-made things the plan still needs are `clips/INVENTIONS.md`; the user's notes are
`clips/NOTES.md` (B-01, B-02).

---

## 1. The earlier episode 3 is discarded

The new episode 3 is made from `STORY.md` alone, as episode 2's restart was (its REVIEW §1; here `clips/NOTES.md` B-02).
No planner, builder or critic opens any of these, and nothing is taken from them:

- **Left in place, because other pages import them, but forbidden:** `broken-blocks-3.html`;
  `src/cinema/brokenFilmEp3.js`, `brokenStoryEp3.js`, `brokenSetsEp3.js`, `brokenCastEp3.js`. Their ids are not reused:
  no `brokenFilmEp3`, no `broken-blocks-3`, no `cinema-broken-ep3`. The new episode's page keys are `broken-blocks-ep3`
  (the cast and structure pages' FILMS rows), its audio folder will be `cinema-broken-e3`, its indexes
  `episode-3/castIndex.js` and `episode-3/structures.js`, as episode 2's are.
- **The old run output:** `outputs/broken-blocks/(old) episode 3 - Cracks in the Gold/` (its voices from
  `public/cinema-broken-ep3`, its `dist` build) and `outputs/broken-blocks/(old) episode 2 - The First Hegemon/`. The new
  episode's output is `outputs/broken-blocks/episode 3 - The First Hegemon/`.
- **The one way old work may still come in:** through a closed skill used as its test uses it, or through episodes 1-2's
  own modules (their cast, their sets), which is the series, not the old episode 3.
- **This review opened none of the forbidden files.** Nothing in the files written for episode 3 comes from them.

## 2. What the story was checked against

- **The first rule** (`film/README.md`; `GUIDELINE.md` §0, "The story is written for the skills"): every deed is a skill
  scene or a game thing; where neither makes it, the detail changes and the meaning stays; an invention only when nothing
  else can, written in `clips/INVENTIONS.md`.
- **The skills' scene lists**: `film/guides/SKILL_CALLS.md` (verb → call) and the routing table and scene inventories in
  `film/references/skill-tests/` (ARMY_RUSH_BATTLE S1-S26, MAGIC_VFX S1-S29, SWORD_FIGHT S1-S10, HORSE_RIDING S1-S14,
  ARCHERY S1-S9, BODY_ACTING S1-S17, ARM_ACTING G1-G21, CAMERA_SHOTS S1-S23, CROWD_SHOTS S1-S12, FACIAL_ACTING S1-S9,
  DRUMMING S1-S16). Every beat in `PLAN.md` names its scene with the file and line of the test that plays it.
- **The two battle tests are this episode's battles.** The army-rush-battle test *Hammer and Anvil* is Qi against the
  raiders on the snow at Yan (Chapter I); its *Alliance Rush* and the magic-vfx test *The Battle of Reedford* are the
  coalition against Chu at Reedford (Chapter III), with Galen, Bors's shield, Tusker and Chu's witch. The chapters are cut
  to fit them.
- **The standing rules** (`film/README.md` general guidelines 1-17, `GUIDELINE.md` §4, the user's battle rules in
  `ARMY_RUSH_BATTLE.md`): only three ways to fight; battles hard, not one-sided, at a run, horses at a gallop; one wide,
  then single fights; at most five in focus; every arrow does something; cavalry hold their weapons; a rider shot from
  the front falls backwards; flags held by bearers; never 3 s without a meaningful sound; lords look like lords; faces
  varied; people have hair; no arm move the story does not name; walked, never slid; places days apart 1.5 km apart.
- **Episode 2's continuity** (`../episode-2/CONTINUITY.md`, its STORY's R-table, its clips' NOTES B-01..B-22): Haldor's
  golden sword (B-10), the dented buckle (R3), the raiders as the game's illagers in snow cloaks (R13), Qi's gold barding
  (R2, B-05), Aaron's bow, Yan's gate facing south (its contradiction 1), the clip 0 of hooks (R15).
- **History** (the Zuo zhuan and the Shiji for 663-643 BC): what the story keeps and where it departs is in §5.

## 3. What the story keeps, and what it takes from what exists

**The story keeps** every line's meaning, every beat, who wins and who dies: Yan saved and the border gift; Westmarch
saved and rebuilt; Chu beaten at Reedford and the covenant across the water; the First Hegemon named on Suncrown Bluff;
Galen's three warnings; the flatterers recalled; the bricked door; Haldor's death with the buckle.

**Sets.** Episode 2's Goldport (the Gilded Throne Hall, the war room, the front gate) and Yan's keep (episode 1's, with
episode 2's watchtower) are built by their own sets, unchanged. New: the palace's bedchamber and Galen's sickroom
(interiors), the border stone's valley, Westmarch, Stonehill, Reedford and Suncrown Bluff, each its own place far from the
others (`sets.js`, `CONTINUITY.md` §2). The game gives them: its plains village houses (Westmarch, Stonehill), its oak
door and trapdoor, its water and water cauldron, its sugar cane (the reeds), mud and mangroves, sandstone and quartz, its
fire on netherrack, its snow and spruce.

**Cast.** Episode 2's: Haldor in gilded armour and in his robes, Galen, Bors, Lucian, Corin, Aaron (and barefoot), Yan's
defenders, the Raider Chief, the raiders, Qi's cavalry, swordsmen, archers and nobles, Luvale's and Sorrel's men, the
warhorse in gold barding, the horse, the donkey, the llama. Episode 1's: Vira, George, Tusker-Khan and his hoglin, Chu's
bog boatmen and assassins. New (`cast.js`): old Haldor, old Galen, aging Bors; Yorick, Slythe, Kaelen (and Kaelen in the
game's carved pumpkin); the Royal Envoy; the Duke of Westmarch, young Sorin, the lords of Chalkmere, Zephyrhold,
Xanthmoor and Cairnhold and their guards; Westmarch's elder, villagers and children; the Dire Horde; Qi's masons; a palace
maid; the game's pig.

**Props from the series.** The gold buckle (episode 2's P-7) with its dent; Haldor's golden sword (episode 2's C-2); the
gold barding (`barding.js`); banners on poles (episode 2's P-4); the donkey and llama with chests (P-5, P-6); episode 1's
siege ram and the gate it bursts (I-244 there), its burning roofs (I-247), Chu's long boats (I-167), the silver tray, the
game bed (I-269), the arm-acting test's cup.

**Voices.** A returning character keeps his voice (`GUIDELINE.md`, voices): Vira `Kore`, Aaron `Orus`, George `Schedar`,
Tusker `Zubenelgenubi`, and episode 2's people their episode 2 voices. Each new speaker (Yorick, Slythe, Kaelen, the
Envoy, the elder, the maid, the villager, the raider) gets a voice nobody else has, chosen in the clip that first hears him.

## 4. The changes (R1-R25)

Each in full in `STORY.md`'s table, with its note at its beat. The reasons:

- **Fighting (R1, R3, R5, R7, R10, R13).** The draft fought with lances, pikes, halberds and a spear-wall; only the horse,
  the bow and the sword or axe with a shield have skills. The raiders become episode 2's (the game's illagers, the raid
  captain's iron axe); Aaron keeps his bow; Chu's vanguard is the alliance-rush test's bog boatmen with swords and teal
  boards. The buckle fight is moved onto the ground, because no skill has a man on foot cut at a rider: Haldor and Bors
  dismount (`horse-riding` S14), and the axe is laid across the buckle as `sword-fight` S6 lays a cut across a board,
  with its rebound. That one mark (the buckle in place of a board) is the only new thing in it (`clips/INVENTIONS.md` I-1).
- **Chariots (R2).** None in the game or the skills; Qi's heavy cavalry in gold barding takes their place everywhere, as
  in episode 2. The Envoy's line drops "the gilded chariot of the realm" (§5, question 2).
- **What no hand needs to do (R4, R8, R18, R19, R21, R22).** Polishing a buckle, sweeping an arm, fanning soup, warming
  slippers, slapping a knee, a hand on a dagger, wiping a cleaver: none is in `arm-acting`, and guideline 17 keeps arms
  at rest unless the story needs the move. Each is cut or turned into a move the test makes (a point, a hand over the
  eyes, a cup to the mouth, a toss, a jab, a hand on a shoulder, hands together in a bow).
- **The volley (R6).** Every arrow ends in a board, a man or the snow; the fire is the magic-vfx kit's arrow glow.
- **Westmarch (R9, R10, R11).** The burning trunk is episode 1's ram; the roofs burn as episode 1's do; the plunder carts,
  the collapsing granary, sheep and cattle are cut (no skill or game model in the cinema makes them); the convoy is
  episode 2's donkey and llama; the rebuilding is the game's own block placing, masons carrying and setting blocks
  (`arm-acting` G6-G7) and two men carrying the beam (guideline 10).
- **Reedford (R12-R16).** The barges are the game's mangrove boats as episode 1 made Chu's; boarding ramps are cut and
  the men leap into the shallows as the alliance-rush test's leap down a bank; the fire-pots are the game's lingering
  potions of poison thrown overarm, bursting in the magic-vfx kit's fire and smoke with its own `ramp` turned green; the
  signal flags become the great drum of `drumming` S13-S15 (a hero scene for Galen); Luvale's pike wall is its shield
  wall of Longspoon; the chariot sweep is the cavalry wedge; the retreat horn becomes Chu's drums breaking off; the treaty
  is the game's written book, thrown.
- **Suncrown Bluff (R17).** Sandstone first, quartz only as trim, so the bluff does not bloom (`GUIDELINE.md` §4); the
  fire-tripods are the game's fire on netherrack; the chime-stone is the game's bell struck as `drumming` S14's commander
  strikes the great drum, once for each command; the nine armies beat swords on boards as episode 2's clip 26 does
  (`sh`); the sash and the dipping banners are cut.
- **The court (R18-R23).** Every prop is a game item: the beetroot soup in its bowl, cakes stacked ten high, golden
  apples, cooked chicken, paper into the fire, the carved pumpkin worn as the game lets a player wear it, the golden
  carrot for the breadstick, the trial key for the palace keys, the game's oak door shut in Bors's face, stone bricks set
  in the doorway, an emerald for the abacus (episode 2 counts with emeralds). Bors's words, written into a paragraph, were
  never heard; they are now a line (`ep3-bors-door`).
- **Clip 0 (R24).** As episode 2's R15: the logo and the hooks first, made last; the cold open after them, then the title.
- **The marks and the names (R25).** Every heard line is its own block; no Pinyin in English: Song → Sorrel, Chen →
  Chalkmere, Zheng → Zephyrhold, Xu → Xanthmoor, Cao → Cairnhold, the Han → the Heron River, Mount Fangcheng → Fenwall
  Ridge, Kuiqiu → Suncrown Bluff; the Chinese keeps the historical names. Vira keeps her episode 1 Chinese name (楚国，
  维拉), as `GUIDELINE.md` §1 has it, where the draft wrote 屈完; Tusker-Khan keeps 獠牙汗.

## 5. Decisions for the user

**Settled here** (the planner's, from the rules; the user can overrule any): the speed process for every clip
(`film/CLIP_SPEED_PROCESS.md`), as episode 2's user settled it; returning figures keep their earlier looks; the dented
buckle from the first beat; the hooks of clip 0 made last.

**Answered by the user, 2026-12-14** (`clips/NOTES.md` B-03): "1. yes, keep the invented battle; 2. you can leave it out; 3. doesn't need 9 realm. A few is good. Reference the magic-vfx and the film\guides\tests\ARMY_RUSH_BATTLE\skilltest-alliance-rush-theater for the Reedford battle closely; 4. George keeps his episode 1 look; 5. keep Lucian and Aaron; 6. yes, the opening order is good; 7. you can decide whether you want to show the sons or not; 8. ok. You can proceed to make all the clips 1 at a time using @film/CLIP_SPEED_PROCESS.md"

So: 1 the battle is kept, and built closely on the two tests (`STORY.md` R27); 2 the chariot is left out; 3 **five realms at Reedford** (Qi, Luvale, Sorrel, Westmarch, Jin) and **six on Suncrown Bluff** (and Yan), R26; 4 episode 1's George; 5 Lucian and Aaron stay; 6 clip 0, then the cold open, then the title; 7 the sons heard only (the coordinator's choice, R28); 8 the softened Yorick. Every clip by the speed process, one at a time.

**The questions as they were asked** (each with the planner's suggestion first):

1. **Reedford has a battle; history does not.** In 656 BC the coalition broke Cai, faced Chu, and the two sides made a
   covenant at Zhaoling without fighting (Qu Wan's "方城以为城，汉水以为池" is history). *Suggested: keep the battle*: it is
   the magic-vfx and alliance-rush tests' own battle, the episode's biggest skill scene, and the covenant still follows.
   The other way: cut III.2-III.4 to a standoff on the bank (about 2.5 minutes shorter).
2. **The Envoy's chariot (大路).** The Shiji gives the king's gifts as sacrificial meat, the red bow and arrows, and a
   state carriage. *Suggested: leave the carriage out of the line* (done, R2). The other way: say it, and show a white
   horse in the game's gold barding led up on the rein (no led-horse scene in `horse-riding`; it would be an invention).
3. **Which realms are "the nine".** The draft names ten at Suncrown Bluff (Luvale, Yan, Westmarch, Jin, Sorrel, Zephyrhold,
   Chalkmere, Xanthmoor, Cairnhold, and Qi); history has seven there (Qi, Lu, Song, Wei, Zheng, Xu, Cao), Jin's duke
   turned back, and Yan's lord was dead (658 BC). *Suggested: the nine are Qi, Luvale, Sorrel, Westmarch, Chalkmere,
   Zephyrhold, Xanthmoor, Cairnhold and Yan; George and Tusker-Khan stand as Jin's guests* (CONTINUITY §6, C-3).
4. **George's look.** The draft dresses him in "slate-and-amber travel armour"; episode 1 made him in a purple robe under
   gold-checker armour. *Suggested: episode 1's look* (done on the cast page).
5. **Lucian and Aaron live on past history** (Lu's Duke Zhuang died in 662 BC, Yan's in 658 BC). *Suggested: keep them*:
   they are the series' characters, and Lucian's "He kept his word at Kestrel" needs him.
6. **The order of the opening.** *Suggested:* clip 0 (the logo and the hooks), then the cold open (clip 1), then the
   title. The other way: the cold open first, the logo after it.
7. **Haldor's sons are heard, not seen** (VI.2). *Suggested: heard only* (two new figures and a sword fight saved).
8. **Yorick's history** (易牙 cooked his own son for the duke): the draft softens it to "tore down his own family's roof".
   *Suggested: keep the draft's softening.*

## 6. What comes next

1. The user looks at this review, `PLAN.md` and the two pages (`cast.html`, `structure.html` in
   `outputs/broken-blocks/episode 3 - The First Hegemon/theater_mode_clips/`), and answers §5.
2. Clip 1 (the cold open) is planned and made first by the speed process, one clip at a time, each built around its skill
   scenes (`PLAN.md` §4); clip 0 is made last.

## 7. The menu pass (2026-12-14)

The user, on episode 2 (its `clips/NOTES.md` B-28): "overall skill usage are still far from maximized as I pointed out.
Can you find out ways to improve skill usage and use the scenes in the skill tests as much as possible?" Before the
user reviewed this plan, every clip (1-29) was gone through against `film/guides/SCENE_MENU.md`'s fourteen groups and
the contact sheets in `film/references/skill-tests/menu/` (`film/guides/SKILL_CALLS.md` rule 0): every scene that fits a
beat is used, bending the story slightly where needed; what is left out is listed with its reason.

- **The story:** twenty bends, R29-R48, each with its dated note at the beat. Every new gesture has its line in the
  story (guideline 17). Chapter I now follows the army-rush test nearly shot for shot; every dialogue line that names a
  deed, a place, a past event or a threat has a cutaway or a 9-frame flash (`camera-shots` S12) under it (episode 2's
  B-24), most of them built once in an earlier clip and used again.
- **The plan:** `PLAN.md` §4.1 lists each clip's scenes in order with the file and line to copy and the share expected
  to be copies (70-95%, most clips 75-85%); §4.2 what was left out and why; §4.3 the hero beats (rule 6a); §4.4 the
  flashes; §4.5 the lengths: 1375 s → **1605 s** (about 27 minutes), and four clips past 60 s (4, 14, 15, 16) that
  split, 34 clips in all.
- **The inventions:** three are out, each replaced by a test's or an earlier episode's own thing (`clips/INVENTIONS.md`):
  the gilt cup (the arm-acting test's cup), the bell on its stand (the drumming test's great drum, Galen's at Reedford),
  the oak beam (episode 1's ram, the trunk the Horde left in Westmarch's gate).
- **The cast:** episode 2's Jasper added for the ep3-joke flash (51 people; `cast checks: clean`). No other figure is new.
- **A correction:** the first plan named `facial-acting` S6-S9 wrongly. They are S6 a ruler and a wary counsellor, S7 a
  queen and her consort, S8 a veteran and a recruit, S9 an old regent and a lord.

**Decisions for the user from the menu pass** (each with the planner's suggestion first):

1. **The raiders get riders** (R32). The story's raiders were all on foot, so the army-rush test's champions' joust, the
   two cavalries riding through each other and the horse archers riding down a broken band could not be used; the user
   asked for exactly these on episode 2 (B-27). *Suggested: keep them*: a band of the Chief's raiders on horses rides out
   at Qi's charge, Bors unhorses their champion, and Qi's horse archers shoot one from his saddle. The other way: cut the
   riders, and clip 4 is 40 s with no joust.
2. **The four splits** (clips 4, 14, 15, 16 pass 60 s; `PLAN.md` §4.5). *Suggested: split them*, renumbering once before
   clip 4 is planned (34 clips, about 27 minutes). The other way: hold each to 60 s by dropping its flashes and the
   scenes added last.
3. **Aaron's arrow kills** (R30): it brought down the raiders' champion in the breach, `archery` S7-S9's champion and S2's
   slow arrow, where the story had it stand in a board. *Suggested: keep it*; it is the chapter's one slow arrow.
4. **Episode 2 in flashes**: Kestrel, Luvale's wall at Longspoon, Jasper with his tea and the canyon arrow into the buckle
   are staged again in this episode's world with episode 2's figures (9 frames each). *Suggested: yes.* The other way:
   leave those four lines without a picture.
5. **Clip 1 was in draft before this pass.** The waking (`facial-acting` S1) and the three in a line (`body-acting` S1)
   are offered for its notes round, not forced on the draft.
