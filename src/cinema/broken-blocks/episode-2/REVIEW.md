# Episode 2 · Honor the Emperor, Repel the Raiders · the story's review

*(2026-12-09, by the lead, before any plan or code. The user: "now you can take everything you have learned, and start to review, edit and plan for episode 2 based on the @src/cinema/broken-blocks/episode-2/STORY.md. Discard any existing implementation regarding episode 2. Remeber the important rule: you must maximize the usage of skills @film/guides and use the items and mechanisms in the game as much as possible. Any invention must be justified and can happen only when it is absolutely needed.")*

The edits are already made in `STORY.md` ("Changes from the review", R1-R14), each with a dated note at its beat. This file
says what the story was checked against, what it can take from what already exists, and what is left for the user to
decide. The cut into clips is `PLAN.md`; the hand-made things the plan still needs are `clips/INVENTIONS.md`.

---

## 1. The earlier episode 2 is discarded

The new episode 2 is made from `STORY.md` alone, as episode 1's re-make was (B-01, B-39). No planner, builder or critic
opens any of these:

- **Moved away:** `discarded/` (the old work queue and the old battle design). Never open that folder.
- **Left in place, because other pages and closed skill tests import them, but forbidden:**
  - `src/cinema/brokenFilmEp2.js`, `brokenStoryEp2.js`, `brokenSetsEp2.js`, `brokenCastEp2.js`, `BROKEN_BLOCKS_EP2_STORY.md`;
  - `broken-blocks-2.html`;
  - `src/cinema/broken-blocks/episode-2/brokenCastIndexEp2.js` and `brokenStructuresEp2.js` (the cast and structure pages
    load them for the old episode).
  - **The one way they may still come in:** through a closed skill used as its test uses it. For example,
    `army-rush-battle`'s units are built from cast-kit soldiers. That is the skill, not the old episode.
- **The old run output:** `outputs/broken-blocks/(old) episode 2 - Honor the Emperor/` (renamed today) and
  `(old) episode 2 - The First Hegemon/`. The new episode's output is
  `outputs/broken-blocks/episode 2 - Honor the Emperor/`, empty but for the user's draft in `planning/`.

## 2. What the story was checked against

- **The first rule** (`film/README.md`; `GUIDELINE.md` §0, "The story is written for the skills"):
  - every beat is staged by a usable skill's test scene (`film/references/skill-tests/NOTES.md`, "Find a Reusable
    Scene");
  - every object is the game's item, block or mob where the game has one;
  - the story bends slightly to fit, keeping what each beat means.
- **Three ways to fight:** horse, bow, sword or axe with shield. No spear, pike or chariot fighting.
- **History is the skeleton** (`GUIDELINE.md` §1): who rules, betrays, wins and dies, and why, come from the record
  (the 左传 and 史记 for 686-663 BC).
- **The 3-second rule:** no more than 3 s of picture without a sound meaningful to the story.
- **Places far apart,** each with its own land to the horizon, built from the game's own terrain and biomes.
- **Names:** fantasy names in English, the historical names in Chinese. A new realm or person gets a new name.
- **Continuity with episode 1:**
  - East-Hollow is episode 1's Eastern Keep (its `STORY.md`, "The Eastern Keep (洛邑; in episode 2, East-Hollow)").
  - Florin's pig ride in his nightshirt is episode 1's VI.3.
  - Ilian is crowned (`emperorIlian`, B-58) and is still Emperor.
  - Qi's anchor banner, Florin, Aaron and the Herald are episode 1's.
- **The user's notes on episode 1 that apply to every film:**
  - the game's water and splash (B-56, B-63);
  - nothing invented that is not absolutely necessary (B-61);
  - layouts that leave room on every path (B-59);
  - five in focus at most;
  - battles that run and gallop;
  - every face varied and fitted.

## 3. What the story keeps

The story already stands on history and is funny from its characters.

- **True to the record:**
  - Xander's killing of Luvale's duke;
  - the frontier captains and the melon (及瓜而代);
  - Wylan's stipend and his coup, and his death at the nobles' hands;
  - the race of the two princes;
  - Galen's arrow on the belt hook, and Haldor playing dead;
  - Jasper's six slow days;
  - "pickle you alive" (醢);
  - Bors's "five ways";
  - Corin's three questions and "not yet";
  - the three drums;
  - the tracks and the banners;
  - the knife at Kestrel and the kept promise;
  - Yan besieged by the Mountain Raiders in 663 BC.
- **Comedy from character, lightest before the turns:**
  - the buckle and the stage death;
  - the horse licking his cheek;
  - "Six, actually";
  - the chef's soup;
  - the golden pileup;
  - "Thoughts and prayers".

Nothing in those beats was changed beyond the details below.

## 4. What was changed, and why (the R-numbers in `STORY.md`)

**Weapons and mounts, for the skills:**
- **R1, spears to swords:** spears and pikes become swords and shields, with archers behind Luvale's shield wall.
  Only three ways to fight; no spear skill.
- **R2, chariots to horses:** Longspoon was a chariot battle, but no game thing or skill makes a chariot.
  `horse-riding` makes every part of the chariot beats that matters:
  - the charge, and the horses slowing in mud (the gait follows the speed);
  - the sliding stop and the rear;
  - the rider thrown over the neck or the croup;
  - Corin's quick dismount to read the tracks and his vault back up;
  - standing in the stirrups to look, for 登轼而望.

  The wagons become the game's pack llamas and donkey.
- **R3, the arrow stays in the buckle:** `archery`'s arrows end IN what they hit, so the arrow stands in the buckle
  instead of glancing off and snapping. The blow throws Haldor over his horse's rump, as `horse-riding` and
  `army-rush-battle` throw a rider shot from the saddle.

**The game's items and creatures instead of hand-made props:**
- **R4, Haldor's fake death:**
  - the jam is the game's sweet berries;
  - the licking horse lowers its head as the game's horse does to graze (`horseBehavior.js`, `grazeTime`);
  - Haldor gets away on his horse, not on foot under a tarp.
- **R5, Jasper's tea:**
  - his tea-lounge wagon becomes the game's donkey with a chest;
  - his tea set becomes the game's decorated pot;
  - his tea boils in the game's cauldron over a campfire (`cauldrons.js`, `campfireCooking.js`).
- **R6, the crown:** in the coup the crown is caught, by `body-acting`'s catch; the spinning-coin landing is cut.
- **R8, the court and the war room:**
  - the chef's vegetables are the game's carrots, potatoes and beetroots;
  - Haldor slams his own golden helmet on the map instead of a statuette;
  - Galen's tokens and abacus become emeralds set down on the game's map. `src/maps.js` draws the world as the game's
    filled map, so the war room's map is the game's own picture of the episode's world.
- **R13, the raiders:** the Mountain Raiders are the game's illagers in a raid, with pillagers' crossbows, vindicators'
  axes, and the raid captain as the Raider Chief. They are cloaked white for the "running snow". Their antlers are cut,
  and the ram is episode 1's siege ram.

**Cut or carried by a line instead:**
- **R7:** these were unreadable at film size or hand-made, so each is cut or carried by a line or a skill:
  - the doodle and the tea stain;
  - the mud chunk on the nose;
  - the burning cape (arrows stick in his shield and cape instead);
  - the red mark on the neck (his hand goes to his throat instead);
  - the calligraphy on Aaron's scroll (Aaron reads it aloud, `aa-read` **new**).

**History and clarity:**
- **R9, the "ex-wife" war:** it is out of place. The war over the wife Qi sent home was against Cai, in 656 BC, and Qi
  won it. The real second defeat was Shengqiu (乘丘, 684 BC): Qi and Song marched on Lu, Lu routed Song first, and Qi
  went home. The speedrun keeps its joke on the real cause (`ha-again` **new**). Song takes a fantasy name, Sorrel.
- **R10, the years:** Kestrel is 681 BC and Yan's rescue 663 BC, so "Seven years later" becomes "Eighteen years later".
- **R11, Jasper's death:** it was only described, so Haldor now says it in `ha-pickle`. What is neither said nor shown
  does not reach the viewer.
- **R12, the envoys and Chu:**
  - The snap-cut "across the realms" would build new courts for one line. Instead the smaller realms' envoys ride into
    Goldport's own set; history's small realms are the ones that joined Qi at Juan.
  - Only Chu had crowned itself king.

**Form and timing:**
- **R14:**
  - the quote blocks are normalised;
  - the chef's line had been set inside Haldor's;
  - Chapter III's speakers are now in bold;
  - IV.3's "long silence" is held to 3 s.

**Lines that are new or changed:**
- new: `aa-read`, `ha-again`, and `ch-soup`, whose block was moved out of Haldor's;
- changed: `ha-pickle`, `ha-drum2`, `co-tracks` (English only; 辙 stays in the classical Chinese), `co-nod`
  ("in front of his horse"), `ha-more`, `ha-climax`.

**Kept on purpose:**
- **Ilian's youth:** "young" Emperor Ilian in 686 BC is 85 years after episode 1. The series keeps its cast
  (`GUIDELINE.md` §1, "Emperor Ilian stays Emperor"), and the crowned Ilian was made for this episode (B-58).
- **Florin's hand-over to Xander:** the same compression.

## 5. Decisions for the user

**Settled by the user, 2026-12-09:** "1. ask a Fable 5.2 xHigh agent to create a druming skill with theater mode test in @film/guides; 2. yes, episode 2 also should have the same kind of clip 0 as episode 1; 3. keep history fix; 4. default to speed process unless asked otherwise".
1. **The drums:** the `drumming` skill and its Theater test are being built. Longspoon's drum clips wait for it and for the user's review of it.
2. **The opening:** clip 0 is the studio's logo, then hooks from the episode's highlights with the buckle at their core, then the title (`STORY.md` R15). It is built last.
3. **The speedrun:** R9 stands.
4. **The process:** the speed process for every clip, unless the user asks otherwise.

The questions as they were put:

1. **The three drums need the `drumming` skill, which has no test.**
   - **The problem:** the drums are the heart of Longspoon ("一鼓作气，再而衰，三而竭"). `film/guides/DRUMMING.md`
     exists, but with no `film/guides/tests/DRUMMING/` no movie may use it.
   - **Recommended:** close the `drumming` skill (its test, then your review) before the drums' clips, which are
     clips 13-15 in `PLAN.md`.
   - **The other way:** the drums are heard, and the drummers are kept out of focus or off the screen. That loses
     Corin tearing the cloth off Luvale's drum and taking the mallet himself.
2. **The opening.** Episode 1's clip 0 now opens on the Blocky Studio logo (B-64). The plan puts the logo before
   episode 2's cold open too (clip 0). Say if episode 2 should open straight on the gorge.
3. **The speedrun's cause (R9).** It is now history's Shengqiu instead of the "ex-wife". If you want the ex-wife joke
   kept anyway, it goes back, with an INVENTIONS-style note that it moves a later war.
4. **The process for the clips.** `GUIDELINE.md` §0 has one clip at a time, with your review between clips. The plan
   assumes the speed process (`film/CLIP_SPEED_PROCESS.md`), one agent going on from clip to clip, as for episode 1's
   clips 18-21. Say if you want the full order (a critic round per clip) instead.

## 6. What comes next

`GUIDELINE.md` §0, "The order of work":
1. You review `STORY.md` (the R-changes above) and `PLAN.md`, and say to move on.
2. `CONTINUITY.md` for the whole story: the places with their measured marks, every character's look, props and mount,
   the light per chapter, and each clip's join to the next. With it:
   - the episode's `scripts/outputDirs.mjs` row;
   - its cast and structure pages, with the new cast designed by `facial-acting` and `character-surface` (faces varied
     and fitted; lords authoritative).
3. Clip 0, then one clip at a time.

The new lines are recorded with clip 0's and each later clip's sound, never ahead.
