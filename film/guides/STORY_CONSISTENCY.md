# Text and picture: show what the words say

Every line of a film (narration and dialogue) makes promises: something happens, someone does something, something is
somewhere, something changes. The picture must keep them, while the line is heard or just after it, in the same order,
done by the right characters, in a setting that fits. Written after *Room 309: The Iron Door*, where the user found the
narration and the picture apart again and again:

| Line | What it promised | What was on screen |
| --- | --- | --- |
| 神激光枪，最大功率！ / 而且我们有两把枪！ | a laser blast, then both guns firing | a thin line hidden behind Pipilu's head; Luxixi never fired; the guns looked like torches |
| 接着是洞穴蜘蛛、岩浆史莱姆，还有一群僵尸矿工…… | three dangers, one after another | the twins standing at the diamond door |
| 有的做饭…有的扫地…有的盖房子…一天就盖了十层楼 | cooking, sweeping, building fast | one golem standing still; a building that was already there |
| 可是卫兵抢先一步，把铁门狠狠关上… | the guards get there first | the twins arrived first and watched the door shut |
| 完了！我们回不去了！ → 嘘！别出声！跟我来。 | (a gap) | a cut from the gate straight into the alley: no chase, no reason to hide |
| 很久以前，铁傀儡和村民快乐地生活在一起。白天帮他们种地、盖房子；夜里…赶走僵尸。后来，来了两个强大的外来者…却偷偷吸走铁傀儡的能量 | village life, farming, building, a night fight, an arrival, a betrayal, a defeat | golems and villagers standing still for 44 s; two Saiyans hovering in place |
| 一大群铁傀儡穿过铁门，来到了人类世界 | golems coming through the door | a camera move over a street with no golems in view |

And from *The Age of Broken Blocks* (the Gemini 4 cut), where the check said clean and the user still found them:

| Line | What it promised | What was on screen |
| --- | --- | --- |
| Around it stood five great realms. In the volcanic west, Warlord Ignis and his Redstone Legion. In the misty southern marshes, Spymaster Vira and her Bog-Benders. | each realm while it is named | the Legion for under 4 s, then the Bog-Benders while Ignis was still being named; the subtitle ran off both sides of the frame |
| The jester tumbled into the fountain. | water | a dry marble basin (the stage did not draw water blocks) |
| Wolves chased piglins, a ravager flattened a frog, and Lord Florin tumbled headfirst into the moat! | three gags in order | the frog squashed while "wolves" was said, too far away to see; Florin lying in a dry ditch |

Why the checks missed them: a claim held if it was true for 0.4 s anywhere in the line, so "the Redstone Legion is on
screen" passed on 3.8 s of a 14.7 s line; no claim was written for the frog or for water; nothing measured the
subtitles. The check now does all three (section 3).

And one the other way round: a scene that needs words. The twins' report to the Bull Demon King was one line
("We found a big secret!"), too thin to carry the story from the Iron World to his plan; it became three, told in turn.

## 1. Rules

1. **Every action a line names is seen.** Read each line and list what it says happens: verbs (ran, slammed, built,
   drained), objects (a laser, a building, zombies), places (the human world, the alley), outcomes (the frame buckled,
   the golem split, ten storeys). Each one must be on screen, recognisable, while it is said or within a second or two
   after. A list ("spiders, slimes and zombies") is a montage: one quick shot per item, in the order said.
2. **In the order told.** "The guards got there first" means the slam comes before the twins arrive. If the words say
   "then", the picture shows the before and the after.
3. **Done by whom the line says.** "Both guns" means both twins fire; "the golems built" means golems doing the work.
4. **The setting fits the words.** Night for "by night"; a field for farming; the human side of the door for "came
   through the door into the human world". A building said to be built in a day must not already be standing before.
5. **Nobody stands still through a story.** When a line tells of events, the characters on screen act them out; when
   characters talk, they move as people do when they tell something (gestures that mime the words, turning to each
   other, listening, reacting). No more than about 3 s of a line with nobody on screen moving more than breathing and
   glances, unless the stillness is the point (a held breath, a shock) and short. A flashback told by a narrator is
   action, never a tableau.
6. **Gaps are scenes too.** Between two lines something has to happen that the second line depends on (a reason to
   hide, a journey): give it screen time (a `pause` in the story file) and stage it (the gate chase).
7. **Make it visible at film scale.** Effects must read in the shot: a laser is bright and thick enough to see, its
   source and target in frame, not hidden behind a head; small creatures are lit and big enough; props look like what
   they are (a ray gun, not a torch).
8. **One sentence, one picture.** A sentence about one place or one thing is told over that place or thing, from its first
   word to its last: the cut comes between sentences, not in the middle of one. Long narration that walks through
   places is split into one line per sentence (each with its own subtitle and its own shot), or given parts (below).
9. **Subtitles fit the frame.** A subtitle wider than the frame is cut off at both edges: split the line, or give it
   `parts` so it is shown a piece at a time as the voice says each piece.
10. **What the words say a thing is, the picture shows it is.** A fountain or a moat holds water (the stage draws water
   only with `meshWorld(stage, { water: true })`); someone who "falls into the moat" ends up in the water, not beside it.
11. **When the picture cannot carry the story, the words must.** If a scene jumps (they explain to someone what
   happened), the dialogue says enough for the next scene to make sense, in the characters' voices.
12. **Show, don't narrate over peak battles.** Ensuring the picture matches the words does *not* mean narrating every
   second of a battle. Continuous voiceover over a clash forces `E.duck` to muffle steel and music and turns the fight
   into documentary B-roll (seen in *Broken Blocks* Ep 2's Yan charge). Put setup narration *before* the collision and
   aftermath narration *after* the rout, giving the peak clash **8-15 s of un-narrated action** (`pause`) told through
   crisp visual turning points (a broken weapon rolling in rack focus, a shattered shield, eyes widening, a falling
   banner) and brief shouted commands (`fight-reference`, `villager-pillager`, `Mounts of Mayhem`).

13. **A thing that moves does its job on screen** (episode 2): a ballista swinging its arm on the rampart with no bolt
   leaving it ("not sure what this swinging thing is doing here; it doesn't throw out any projectiles"): each release
   fires a bolt that lands among the enemy. A ram has its crew; a ladder has men on it. A rider riding at a wall needs
   the gate he rides through ("there should be a door here otherwise the guy is heading toward the wall").
14. **Losers behave like losers**: an army that is beaten gives way where the winners reach it, throws its weapons
   down and runs with fear on its faces; it never stands still while the enemy walks through it.
15. **A conversation is shown, not only heard** (the user, 2026-12-14, on episode 2's clip 11 after it was remade this
   way: "instead of just showing people carrying out conversation, you switch to scenes that shows what the
   conversation is about and trying to convey, this is very good"; the note that asked for it, B-24: "instead of just
   show Corin and Duke of Luvale talking, you should show the relevant scene of each of the conversation. For example,
   when Duke of Luvale says that he will share food and silk with captains, you should show a scene of Duke of Luvale
   sharing food and silk with captains"). When a line of dialogue tells of a deed, a place, a plan, a fear, a promise,
   a past event or a threat, the picture cuts away to it: the duke handing bread and silk to his captains in the
   storehouse, the offering on the temple altar, the farmers' dispute judged, the people at the gate. The speaker's
   face opens the line and may close it (the listener's reaction too); the middle of the line is the thing it is
   about. Each cutaway is a short scene with its own place, people and action, made from a skill test's scene (the menu
   pass, `SKILL_CALLS.md` rule 0), never a still. When a line names several things, each gets its own cutaway in the
   order said; a past event too short for a scene is a 9-frame flash (`CAMERA_SHOTS` S12). Talking heads only for a
   line that is about the people talking (a refusal to their face, a joke between them), and even then they act.
16. **Name who and where on first sight** (the user, 2026-12-14, on the same clip: "You also showed the name and the
   role of important people or location when they first show up. this is very good and useful"; B-24: "when you just
   switch the Luvale palace, in the captions you show a brief intro saying this is Luvale's palace, and give brief
   intro to the new character showing up, like Corin, Duke of Luvale"). The first time an important person or place is
   on screen in an episode, a caption names it, in both languages: a place as `Realm · the place` ("Luvale · the
   Duke's palace / 鲁国 · 公宫"), a person as `Name, role` ("Lucian, Duke of Luvale / 鲁庄公", "Corin, a commoner of
   Luvale / 曹刿"). It shows on that person's or place's first clear shot (the face sharp, the place established), for
   2.5-4 s, one caption at a time and never over another caption or a subtitle's line change. It is not repeated later
   in the episode. A time jump or a new realm gets one too ("Yan · Eighteen years later · 663 BC"). "Important" means
   anyone who speaks, is named in a line, or leads; every realm's seat; every battlefield.

## 2. How to do it

- **Before staging a scene**, write a beat list from its lines: for each phrase, the action, who does it, where, and
  how long the phrase lasts in the voiced clip (`public/cinema-iron/audio/manifest.json`), then one shot per beat.
  In dialogue, the beat list has a "shown" column: for each line, the scene it cuts away to (rule 15) and the test scene
  it is made from, or "the speakers: <why>".
- **Captions (rule 16)** are the story object's `labels`, read by the Theater: `labels: [{ from, to, text }]` in
  seconds of the clip, `text` as `'English  /  中文'`. Episode 2's clip 11 (`src/cinema/broken-blocks/episode-2/clips/
  clip11/timeline.js`, `LABELS`) is the model: the palace on its establishing shot at 5.6-9.5 s, then the duke, then
  Corin, each on his first close shot. Keep a list of who and what has been named in the episode's `CONTINUITY.md`, so a
  later clip does not name them again and an earlier clip does not miss them.
  Name the beat times as constants tied to the line (`V_FARM = X('d-long-ago', 6.8)`), so a re-voiced line moves its
  beats with it.
- **Declare the claims** in the film: for each line that promises something visible, what must be on screen
  (`SHOWS` in ironFilm.js, checked by `claimChecker` in `cineStory.js`):
  `'p-full-power': [['the full-power laser beam', () => seen(laser)], ...]`. A claim may widen its window for an
  action in the pause after its line: `[label, test, { after: 9 }]`.
- **Tie a claim to its words** when the line has several: `[label, test, { words: 'a ravager flattened a frog' }]` must hold
  through most (60%, or `share`) of the time those words are spoken, not just for a moment somewhere in the line.
  When the words are spoken comes from the line's `parts` if it has them, else from their place in its text.
- **Splitting a voiced line** at its sentences, keeping the voice: `node film/scripts/split-voice.mjs
  <audio dir> <id> <newId>=<text> ...` cuts the clip at the quietest moment near each boundary and writes the new
  clips and manifest entries (`--dry` shows the cuts first). Where a line has no clean pause (clauses run together),
  keep it whole and give it `parts` instead: `[[0, en, zh], [3.2, en, zh], ...]`, each part shown from that many seconds
  into the line (`PARTS` in brokenStoryGemini4.js).
- **New lines** go in the story file with a voice direction, then are voiced:
  `node scripts/narrate-claude.mjs <film> <id> <id> --tts=gemini` (ffmpeg on the PATH). Only lines whose text changed
  are voiced again.
- Movement follows a route (`cineGait.js`, `film/README.md` general guideline 2); fights follow `FIGHT_SCENES.md`; nothing goes through anything solid.

## 3. How to check it

```
node film/scripts/check-film-story.mjs <page>                 the claims: each must be on screen long enough; every
                                                          subtitle inside the frame (WIDE); every sentence of a line
                                                          told over one scene, 70% or more (SPLIT)
node film/scripts/check-film-story.mjs <page> --still          also every line told over a still picture (3 s or more)
node film/scripts/check-film-story.mjs <page> --still --from=0 --to=180   only the lines that start in that stretch
node film/scripts/check-film-story.mjs <page> --sheets[=ids]   a sheet per line: stills at its start, middle and end with
                                                          its words, in outputs/<theme>/<film>/story-sheets
```

It also reports, with no flag:
- **UNCLAIMED**: a line whose words state an action (strike, cut down, chase, fight, charge, shoot, spur, ride out,
  smash, drag, storm, rescue, seize...: `ACTION_WORDS` in `src/cinema/cineStory.js`) and that declares no claim. The
  stillness check counts a stroll as motion, so an action line with no claim is never really checked: episode 2's coup
  ("strike Xander down ... cut Wylan down") went out told over people walking. Give it a claim that needs the action
  itself: the two in contact (`near(a, b, 1.6)` while both are on screen), a horse at the gallop, the arrow in the air.
  A line that only mentions an action (a memory, a threat, a hypothetical) is waived in the film's `UNSTAGED` map with
  the reason, so the waiver is read in review.
- **ARROW**: every arrow the film declares (`window.pilot.checkArchery`, `archeryChecker` in `cineStory.js`): on the
  string until its release, released after its setup line ends, the target on screen in the second before, the archer
  at anchor (string hand at the face, the arrow within 20 degrees of the target), a bow's speed in flight, the impact
  within 0.2 s of its cue (`film/guides/ARCHERY.md`).
- **HORSE**: any horse that is not the game's horse model (`window.pilot.checkHorses`; `film/guides/HORSE_RIDING.md`).

Order is part of the story: the arrow comes after "let me borrow a bow" and before "URK!", never during it. Declare the
event with its times and let the check hold it to them.

A run with `--still` is recorded (`film/scripts/checkStamps.mjs`), and `scripts/render-film.mjs` refuses to render frames
that a clean run has not covered on the current sources, with motion, solids, bodies and shots.

The claims and the stillness are measured; neither sees everything (occlusion, the wrong character doing it, a claim
nobody wrote). So **read the sheets**: for every line, compare the words with the three stills and ask the questions of
section 1. Tile them (ffmpeg `xstack`) a scene at a time. Fix what is missing, add a claim for it, check again.

Then the usual: `check-film-motion.mjs`, `check-film-solids.mjs`, `check-film-shots.mjs` must stay clean.

What the stillness check found in Room 309 after the gestures went in, and what fixed each:

- a speaker whose scene posed its arms (a hand held out, a gun) barely moved: the gesture now adds a beat on top;
- a speaker in an aiming stance (legs set): a speaking pose for the line, the gun lowered, the free fist up;
- close-ups where only a head shows ("No lunch" counted nobody on screen): a medium shot, waist up or whole;
- the pinned, the kneeling and the drained: they strain against it (an arm trying to lift and shaking, a head rising
  and dropping), weaker as it goes, never a statue;
- a narration that ends "they stand before the fourth door" over 6 s of two figures standing: the walk in paced to the
  words, arriving as the words do;
- "at last they came to a great door" over figures already there: they walk up to it, heads tipping back;
- an alarm with nobody reacting: a jump, guns to the ready, heads turning to look for it.
