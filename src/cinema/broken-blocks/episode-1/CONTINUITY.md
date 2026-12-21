# Continuity of the full story: episode 1, *Ashes of the Oath*

*(Written 2026-12-03 after the user's review of clip 1, by the order of `src/cinema/broken-blocks/GUIDELINE.md`
section 0. In git beside `STORY.md` and `PROGRESS.md`.)*

## 0. How to use it

### 0.1 What it holds

As GUIDELINE §0 step 2 asks: the cut into clips (0.6), the places with their measured marks (3), each character's
look, props and mount through the story (4), the light per chapter (5), and how each clip joins the next (6). Also: the
rules condensed (1), where to read in the guides (2), the shared code (7), and the numbers, lines still to record and
contradictions (8).

### 0.2 Who reads it

- The **planner** and the **builder** of the clip whose turn it is.
- The **critic** of that clip's round.
- Only one clip is planned at a time. Nothing is planned ahead (GUIDE §0, "The order of work").

### 0.3 What a planner reads besides it

- Its clip's `clips/clipNN/STORY.md` (the beats and the words), checked against the episode's `STORY.md` where that
  changed later (I.3 changed on 2026-12-03).
- `src/cinema/broken-blocks/GUIDELINE.md` §0: the 3-second rule and the order of work. The rule's wording since
  2026-12-03: `film/README.md`, general guideline 13 (no more than 3 s without a meaningful sound; 1.1 here).
- `clips/ANNOTATED_COMMON.md` §2 (the signs) and §5 (the code layout). Where COMMON disagrees with this file, see 8.4.
- `film/guides/CREATE_ANNOTATED_STORY.md` for the plan's form.
- The guide sections that section 2 names for its kinds of beat, by line range.
- **Not in full:** other clips' plans (a line range only, when a row here says "see cNN"), whole guides, `AGENTS.md`,
  `film/README.md`, `film/BUILDER_CRITIC.md`.

### 0.4 How it is kept current

- **Each clip's plan adds its §11 here when it is written:** the numbers it took, its W-rows, its helpers, and its end
  state for the next clip.
- **A change from the user's review goes into `STORY.md` and this file first,** then into the clips it touches
  (GUIDE §0).
- **A row the code proves wrong is corrected here** and named in 8.3.

### 0.5 How sure each fact is: the tags

| Tag | Means | Stands? |
| --- | --- | --- |
| **[M]** | measured from the world (`brokenSetsGemini4.js` as built) or read from the cast code (`brokenCastGemini4.js`, `brokenDressGemini4.js`, the indexes) | yes: the drafts' measurements stay valid |
| **[S]** | said by `STORY.md` | yes, until the user changes the story |
| **[D]** | a staging choice of a draft plan (clips 2-16 were planned before the 3-second rule): a prop, a mark, a shot, a piece of business | no: **draft, decide when the clip is planned** |
| **[gone]** | cut by the user's review | no |

- **Where a fact comes from:**
  - `cNN §x`: clip NN's `ANNOTATED_STORY.md`.
  - `COMMON §x`: `clips/ANNOTATED_COMMON.md`.
  - `N-xx`, `B-xx`: `clips/NOTES.md`. `BARS`: `clips/BARS.md`.
  - `STORY l.N`: the episode's `STORY.md`, line N. `GUIDE §0`: `src/cinema/broken-blocks/GUIDELINE.md` §0.
  - `code: <file>`: the source file, read.
- **Which wins:** the code, then the newest plan, then older plans, then COMMON.

### 0.6 The state of the clips, and the cut into clips

- **Clip 1:** rebuilt to the new I.3 (round 02) and **approved by the user** ("I approve clip 1", 2026-12-03). Its sound
  track is next. It runs 28.9 s (6.1). Its old Qin shots after the narrator's line are gone (S13-S24's ravager, walk,
  stare and correction).
- **Clips 2-16:** draft plans written before the 3-second rule. Each is re-planned at its turn from `STORY.md` as the
  3-second pass left it (2026-12-03, `STORY-3S-PASS.md`), and most of its business with no meaningful sound will be
  cut. Its measured world and cast facts stand; its staging is [D].
- **Clips 17-21 and 0:** `STORY.md` only.
- **The 3-second pass (2026-12-03)** cut IV.5 and cut I.15 down to one picture of George and Tusker's quarrel. The cut
  into clips is not redone (the user): clip 4 keeps I.15, and clip 8 ends at IV.4. "Story now" is the pass's model of
  each clip's beats (`STORY-3S-PASS.md`). By it, clips 2, 5 and 10 fall under 30 s. **The user's answer (2026-12-03, B-08):** "the clips should be
  non-overlapping at all and also has no gaps. When we render a full movie, rendering each clip and put them together
  should produce the full movie". So each clip ends at the story's break and keeps its length, short or not; no beat
  moves to fill one out, and each beat is in exactly one clip. Clip 0 is its own shots, staged like 15-17, never cut
  out of them. Each clip's soundtrack is exactly its picture's length, and nothing is cut by a join
  (`film/README.md`, "Making a movie clip by clip").

| Clip | Beats | Chapter | Sets | Draft length | Story now (model) |
| --- | --- | --- | --- | --- | --- |
| 0 | P.1-P.7 | prologue (cold open, then the title) | the gate, the south wall, the walk over the gate | built last, from 15-17 | 15.4 s |
| 1 | I.1-I.3 | I · The Hallowed Crown | the Citadel from the air, the five realms, Qin | 50.4 s (the first build) | 28.9 s as built, approved |
| 2 | I.4-I.7 | I | Chu, Qi, Yan, Jin | 39.6 s | 28.9 s as built (13 shots, 868 frames; straight cuts at both seams) |
| 3 | I.8-I.11 | I | the avenue, the forum and dais ("the hall") | 58.5 s | 47.8 s as built (round 01, 2026-12-03: 24 shots, 1434 frames; straight cuts at both seams; fix round 01, 2026-12-04: 25 shots (D4 cut in two on Florin's turn), still 1434 frames; not yet seen by the user) |
| 4 | I.12-I.15 | I | the hall, the avenue | 60.3 s | 39.0 s, built 2026-12-04 (1170 frames; I.15 one picture of 2.9 s) |
| 5 | II.1-II.4 | II · The Great Beacon | the summit | 41.3 s | 39.4 s, longer cut built 2026-12-04 (B-14; 1182 frames, 18 shots; the first build was 23.8 s); B-21: the background is the game's sky, fog and terrain (`cineGameLand.js`) |
| 6 | III.1-III.4 | III · The Consort Who Never Laughed | the garden | 39.0 s | 33.5 s |
| 7 | III.5-III.9 | III | the hall, the gate, the garden | 59.8 s | 37.6 s as built (19 shots, 1128 frames, hard cuts at both seams) |
| 8 | IV.1-IV.4 (IV.5 cut) | IV · The Pale Chancellor's Plan | the hall at night, the unlit Great Beacon | 58.4 s | 29.2 s as built (13 shots, 876 frames). Selene keeps Maren's silver circlet. The shot of Vesper closes on a hard cut. Chapter V opens on the herald's path in clip 9. |
| 9 | V.1-V.5 | V · The False Flame | the path, the summit, the chain of towers, Qin | 60.5 s | 30.87 s as built (17 shots, 926 frames). The chapter card overlays a continuous overhead shot of the herald’s climb. The last image is the Redstone Legion in Qin, before the cut to Chu. |
| 10 | V.6-V.9 | V · The Realms Wake | Chu, Florin's villa, Yan, Jin | 41.0 s | 23.60 s as built (18 shots, 708 frames). George has the western lane and Tusker the eastern lane as they ride south through Jin’s gate. Clip 11 opens on their race. |
| 11 | V.10-V.14 | V · The Ride and the Dawn | the night ride, the plain south of the moat, the gatehouse walk | 39.6 s | 33.60 s as built (16 shots, 1008 frames). The cut starts in Jin, then follows Qin, Chu, Qi and Yan. It ends on Aurelian’s toast from the gatehouse. |
| 12 | V.15-V.21 | V · Selene Laughs | the gate, the moat, the plain | 49.1 s | 35.50 s (14 shots, 1065 frames). Florin has his right shoe and bare left foot. Aurelian still has the cocoa in his right hand. Bram holds the final shot under the chapter VI card. |
| 13 | VI.1-VI.5 | VI · Again, and Again | the gate, the road, the summit | 46.5 s | 32.0 s |
| 14 | VII.1-VII.5 | VII · The Obsidian Door & The Siege | the Ashen March, the Door | 56.0 s | 47.1 s |
| 15 | VII.6-VII.11 | VII | the south wall, the plain, the walk over the gate, the summit | 50.7 s | 47.8 s |
| 16 | VII.12-VII.15 | VII | Qin, Florin's villa, Yan, Jin, Chu, the gate | 49.9 s | 43.2 s |
| 17 | VII.16-VII.22 | VII | the gate passage, the walk over the gate, the avenue | not planned | 57.7 s |
| 18 | VII.23-VII.29 | VII | the path, the summit | not planned | 47.5 s |
| 19 | VIII.1-VIII.4 | VIII · Ashes of the Oath | the summit at dawn, the ruins at dawn, the gate, the forum, the road east | not planned | 31.3 s |
| 20 | VIII.5-VIII.7 | VIII | the Eastern Keep | not planned | 31.5 s |
| 21 | VIII.8-VIII.10 | VIII | Qin's fortress, the map, the end cards | not planned | 33.9 s (with about 8 s of end titles) |

(BARS, the clip table; draft lengths from each draft's header [D]. The chapters now, by `STORY.md`'s headings: the
cold open about 15 s, I about 2½ minutes, II 25 s, III 1¼ minutes, IV 35 s, V 2½ minutes, VI 30 s, VII 4 minutes,
VIII 1½ minutes; the whole story about 13½ minutes.)

## 1. The rules, condensed

### 1.1 How every clip is made (GUIDE §0, the user, 2026-12-03)

- **Invented detail, but never more than 3 s without a meaningful sound** (`film/README.md`, general guideline 13).
  - The story may invent beyond what the narration and dialogue say: how a place looks, what people do while a line is
    spoken, a short beat between two lines.
  - But **no more than 3 s of picture may pass without a meaningful sound.** An invented detail is shown under a line
    or under the sound of its own event, or inside a gap of at most 3 s. Business that needs longer gets a line or an
    event's sound that covers it, or is cut.
  - **The user's widened wording (2026-12-03), which holds:** "I would say other sounds like laugh, cry, sound of
    explosion, sound of ram banging the gate should all count a 'words'. We should generalize words to 'sounds that are
    meaningful to the story', and he 3 second rule means no more than 3 seconds of shots without any meaningful sound."
  - The user's first wording, the same day: "you shouldn't invent so much details outside of the narrated story"; "shots without
    conversation/narrator should be no more than 3 seconds"; "I am not saying the story can't invent anything beyond
    the conversation/narrator, but it can't be that much. The rule is that invented content should lead to no more
    than 3s of picture without words."
  - **Why:** clip 1 ran 20 s with no words (0:30-0:50): the Legion's looks, a ravager stamping that no line named, and
    Ignis staring a soldier down. STORY's I.3 had about 20 s of action under one 5.8 s line.
- **The gaps it covers:** between one meaningful sound and the next, before the first and after the last, across beats,
  chapter cards and clip joins. A chapter card plays inside one of these gaps. **The end titles after the last line
  are exempt** (the user, 2026-12-03).
- **What counts as a meaningful sound:**
  - **every voice:** a line, a shouted order, a laugh, a cry, a scream, a whimper, a gasp, a cheer, an army's roar (so
    Ignis's bark in I.3 counts, and Selene's laugh);
  - **the sound of a story event while it is on screen:** the gate breaking, the ram's blow, a volley, the fire
    catching, a blink, a chest's knock on the marble.
  - **Not:** music, ambience (wind, water, birds, a far fire's crackle, a crowd's murmur) and footsteps. A sound counts
    only for its own event, on screen when it is heard; a sound added only to fill a silence does not count.
  - **The test:** muted, would the viewer miss something that happens in the story?
  - **Animals (the user, 2026-12-03, B-08):** "If the animal sound serves a purpose in the plot, it is a meaningful
    sound. If it is a background sound it doesn't count. You have the discretion to determine based on the story
    whether such a sound is meaningful or not." So the ravagers led out snorting (V.5) and the wolves' howl as they
    leap (V.8) count; hooves, trotters and animals' grunts as they run are background and do not. Each clip's plan
    says, for every animal sound it counts, what it does in the plot (`film/README.md`, general guideline 13).
- **How it is checked:** time each line from its recording (`public/cinema-broken-g4/audio/manifest.json`), or at about
  2.6 English words a second for a new or changed line, and a sound without words at the length its beat gives it on
  screen. Each plan sums shot by shot, **states its longest stretch without a meaningful sound** in seconds, and names
  the sound that ends each stretch near 3 s. The critic measures that stretch on the bundle. The story's own timing,
  beat by beat, is in `STORY-3S-PASS.md` (model: `outputs/broken-blocks/episode 1 - Ashes of the Oath/story-pass/timing2.mjs`).
- **One clip at a time:** STORY.md → the user's review → this file → clip 1's plan, bundle, one builder-critic round
  → the user's review → clip 2 → and so on. No plan or build for a clip until the user has reviewed the one before.
- **Independence (B-01):** never read the old episode's film code, pages or outputs (the list in NOTES B-01). Use the
  cast kit, its dressing, the indexes, the world, the recorded voices, the engine and the closed skills.
- **Order inside a clip (B-02):** its `STORY.md`, then its `ANNOTATED_STORY.md`, then its code, in its own folder.
- **What a clip's agents read (B-12, from clip 4):** the clip's `CONTEXT.md` (`clips/clipContext.mjs <n>`: this file's,
  `NOTES.md`'s and `BARS.md`'s parts for the clip, about 80 KB of their 150 KB), its own `STORY.md` and
  `ANNOTATED_STORY.md`, and the sections its brief names (`film/scripts/md-sections.mjs`). Never this file or the
  episode's `STORY.md` whole (`film/README.md`, "Keeping a clip's token cost down").

### 1.2 The rules every plan repeats, each once

| # | Rule | Source |
| --- | --- | --- |
| R1 | **The game first.** Every item, mob and block the game has is the game's. Every beast in the story is the game's (pig, wolves, ravagers, giant frogs, hoglins, a slime, horses). Anything hand-made gets a row in `clips/INVENTIONS.md`: what was looked for, and why none fits. | STORY l.301; N-06; BARS |
| R2 | **The skills first.** Every action, lens and light comes from a closed skill's module, used as its own test uses it. Each shot names its model scene. | N-16; BARS |
| R3 | **The natural look** on the film's own light: `applyLook(stage, LIGHT_*, { focus, fogNear, fogFar, horizon })`, then `createLookRig(stage, { default: 'natural' })`. A named look only on a very good match, with its sources declared. No rim band unless a declared source stands behind the figure. | COMMON §6; CINEMATIC_LOOK §4 |
| R4 | **Faces lit by blocking.** `side: 'face'` does nothing under the film's light. Turn the face into the key's half and add a ground bounce: `{ color: '#f2c8a8', intensity: .5-1, az: 20, el: -8 }`. Dark skins (Aaron): .9, az 14, el -10. | c01 F-02; CINEMATIC_LOOK limits |
| R5 | **The night rule (N-12).** Mean ≥ .16 (the reference is .21), median ≤ .17, every face > .10 and not blue. Settle in this order: frame a declared source; then `expose: true`; then exposure up .1 at a time, to at most 1.5. Never add a light the scene lacks. | c09 §3.3; BARS |
| R6 | **Five in focus.** At most five figures readable and sharp in a frame. Readable means a head ≥ 40 px at 1080 with blur under 12% of its width. Each one acts and wears the acting face. Five is a ceiling, not a target. A lone figure only when the story isolates him. A copy is never one of the five. | CAMERA_SHOTS §21; BARS |
| R7 | **The acting face** on every `canAct` figure (`installActingFace`). Painted faces: Ignis, Vira, Tusker, the bog assassin, the bog archer, the wither cultist. End-Walkers and Vex-Ahl are too dark to act. Conflict C-1 is open, but for Ignis: **his painted face stays** (the user on clip 1, 2026-12-03). | COMMON §8; the user |
| R8 | **Carries.** The handle in the fist and the working side forward. "In between": in front, but far enough out to pass beside the face (N-18; `CARRY_BETWEEN`). Never through the body (N-03, N-07). The game's size (N-08). | N-03, N-07, N-08, N-18 |
| R9 | **Crossbows and bows.** A crossbow is gripped at its stock (pixel [10, 11]) and carried upright (N-05, N-09). A bow is held as the game's skeleton holds it: on a forward arm, upright, gripped at its middle, its back away from the body (N-22). | N-05, N-09, N-22 |
| R10 | **Swords swing, and a blade drops a man.** Swings, not thrusts: at most one blow in seven is a thrust, never at a board. A cut meets with the blade's middle and goes through. A blade in a regular soldier's body puts him down where he stands, for good. A sword throws nobody; a heavy blow on a board, a kick or a bash may. Only a `hero: true` figure (Bram) fights on wounded, with the wound shown. | SWORD_FIGHT, the user's review of 2026-11-27, and §2 |
| R11 | **Spears, pikes and tridents are hidden** on every figure. The three ways to fight are horse, bow, and sword or axe with a shield. | c02 C9; memory |
| R12 | **The big view of a group.** Only of a group all doing one thing. No face readable, the camera moving on every frame, about 2.7 s, then a switch to five or fewer. Never while an attack lands. Two hosts meeting are one wide, then the single fights. | CAMERA_SHOTS §20, 20b, §21 |
| R13 | **Nothing through anything solid**, unless broken on screen, and then it stays broken. | `film/README.md` general guideline 2 |
| R14 | **Story consistency.** Every action, object, place and outcome a line states is on screen as it is said. A list is a montage. No line over 3 s of still picture. | STORY_CONSISTENCY |
| R15 | **The draw budget.** 700 draws a shot, 60 a figure. `compactCast(cast, { rig, skipHidden: true })` last. Merge the far land (F-16). | COMMON §6; THEATER_MODE l.290-415 |
| R16 | **Shot lengths.** Dialogue 2.5-4.5 s, battle 1.5-2.5 s, a close sword fight 0.3-0.8 s, nothing over 6 s outside a held moment. A move on every hold. | BARS; CAMERA_SHOTS §19 |
| R17 | **Heads and faces.** A head is level (roll < 8°) unless the story tilts it (N-15). Nothing round the neck (N-01). Hair like Steve's (N-04). Short noses on all humans (N-26). Lords look authoritative (N-02): smaller eyes, full brows, no glint, stern. | NOTES |
| R18 | **The cast look stays.** A figure looks as it does on `cast.html` in every clip. It changes only for a strong story reason, designed and added to the cast page. | N-23 |
| R19 | **The camera.** Never inside a body, a crowd, a wall or a tent. Nothing within 2.2 m covering more than 30% of the frame. A crowd lens stands at least 2.6 m from every copy slot (`offLens`). | BARS; c15 §3.5 |
| R20 | **Walks from routes** (`cineGait`): no slide, never a lerp under a standing pose. About 2 steps a second walking, 3-4 running; a hurry is a run. Battles run at 5.6-6 m/s and horses gallop. | BARS |
| R21 | **The depth-of-field cap.** The Theater blurs by a gather of at most 24 px (`cineRender.js`, `GATHER_COC`). A copy near the focus stays readable whatever the f-number, so turn the lens to put it out of the frame. | c01 §5 (D-13); headers c11-c16 |
| R22 | **Mobs and crowds.** Game mobs come through `MobManager` the archeryPiglinFilm way (`gameMob`). Mounts come through `cineRide.createRideBeast`. Armies are `SF.createSurfacedArmy(scene, createModelArmy, {...})` copies of polished cast figures. | COMMON §3.4-3.5 |
| R23 | **One `faceScript` per clip,** with an emotion and a listener's reaction for every line. Each staging is its own director, chosen by the shot's `scene`. A spoken line gets resolve, doubt, speaking or a smile, so teeth do not flash. | FACIAL_ACTING §5; limits |
| R24 | **The look in motion.** Look points slide over 4-8 frames. Inserts are taken off the row's axis. Exposure settles over 6 frames after a cut. | c09 §1 |
| R25 | **No page checks** before the user has seen a clip. Bundles are built with `heavy.mjs` and rebuilt `--in-place`. | BARS; c01 |
| R26 | **Numbering.** Each plan takes the next free I-, U- and W- numbers (8.1) and names them in its header. | c15 header |
| R27 | **Probes.** `planning/clip01/voxels.mjs` and `what.mjs` read the world's blocks. lenskit's `blocked()` stops 0.3 m short, so a one-block target hides itself. | COMMON §1.1; c05 §11 |
| R28 | **Places far apart: each background is its own place's.** The realms are days' ride from the Citadel and from one another (STORY I.2). No lens at the Citadel sees a realm, and no lens in a realm sees the Citadel or another realm: only its own land, its own hills and its own sky to its own horizon. The one thing seen from afar is the Great Beacon's pillar at night (VII.12), drawn as a far light at its true bearing (3.0). A mark is written in its place's own coordinates and moved with `placeAt(place, ...)`. `check-film-scenery.mjs` reports `elsewhere` for a block of another place in view. | GUIDE §0; the user, 2026-12-03; 3.0 |

### 1.3 The user's notes N-01 to N-30 (all open; a note closes only with a still of the new build)

| # | In short | Clips it touches |
| --- | --- | --- |
| N-01 | no scarf or collar the turning head passes through | every close or medium shot |
| N-02 | the five lords authoritative, not cute | 1-4, 9-12, 16, 20-21 |
| N-03 | nothing held passes through the body as it walks | every clip |
| N-04 | hair like Steve's unless the story says otherwise | every figure |
| N-05 | Qin's crossbows held up, not sideways | 1, 3, 9, 12, 21 |
| N-06 | the game's items (Tusker's axe) | 2, 4, 10 and every hand |
| N-07 | everything held carried like the spear | every clip |
| N-08 | the game's size | every item |
| N-09 | crossbows held by the stock, not the tip | 1, 3, 9, 12, 21 |
| N-10 | no flag across a face; flags point away | 11, 1, 2, 12 |
| N-11 | Tusker's face unblocked; his axe arm more forward | 2, 4, 10, 11 |
| N-12 | no night too dark; use the look | 9-11, 13, 15-18 |
| N-13 | the ram not too dark | 16, 0 |
| N-14 | the siege's fights on the SWORD_FIGHT skill (since the 3-second pass the fights on the wall, VII.9, and in the gateway, VII.19, keep their approved length, carried by their own sounds) | 15-17, 0 |
| N-15 | Bram's head not tilted | 4, 6, 8, 15-17 |
| N-16 | apply the skills wherever possible | every clip |
| N-17 | the siege not too dark; no beacon glare; the finisher in focus | 15-18, 0 |
| N-18 | "In between": the carry passes beside the face | everything carried |
| N-19 | the cocoa raised to the mouth, as cocoa | 11-12 |
| N-20 | Florin's nightclothes as on `cast.html` | 10-13 |
| N-21 | Aaron's look on the running wolf natural | 10-11 |
| N-22 | bows held like the game's skeleton | 2, 10, 15, 0 |
| N-23 | no strange weapon in Florin's other hand; the cast look stays | 13 |
| N-24 | Florin furious or pained, not happy | 3, 11-13 |
| N-25 | Florin's bed much bigger; no head in the board | 10 (built), 16 (VII.12) |
| N-26 | short noses on all humans | every human |
| N-27 | the young archer intense: shout or alarm (the sergeant's new "Draw!... Loose!" times his shot, VII.7; clip 0's P.2 has no shout) | 15, 0 |
| N-28 | the fire from the sky explained (not an invented mounted crossbow) (VII.8 as approved: the volleys and the cultists' fire, then `n-walls`) | 15, 0 |
| N-29 | Pell not suddenly happy | 5, 9, 13, 15, 18 |
| N-30 | the End-Walkers rush; they never stand (VII.6 as approved: the horde at a run under the bells) | 15-17, 0 |

### 1.4 What clip 1's round 01 taught (c01 §9 changes, COMMON §9)

- **F-02:** faces turned into the key's half, with a ground bounce (R4).
- **F-03, F-05:** one action per moment. A payoff is a `twoSharp` two-shot plus an insert.
- **F-04:** a crowd's raise is CROWD_SHOTS S3 (the few sharp, the many a soft band).
- **F-07:** the chapter card's band goes over the sky (`band: [.055, .265]`).
- **F-09:** no back of a head filling the frame.
- **F-16:** merge the far land for the draw budget.
- **The 24 px cap** (R21): a copy that read in the Theater was turned out of the frame.
- **The user's review:** 20 s with no words, which gave the 3-second rule (1.1), widened the same day to meaningful
  sound.

## 2. Where to read in the guides

Line numbers are the guides' as of 2026-12-03. A "model scene" is a scene of a closed skill's test bundle
(`film/guides/tests/<NAME>/`). The drafts' choices of model scene per shot are in `planning/continuity/extract-rules.md`
lines 709-900 (in `outputs/broken-blocks/episode 1 - Ashes of the Oath/`).

| Kind of beat | Read | Model scenes | Known limits that bite |
| --- | --- | --- | --- |
| **Dialogue close-ups and reactions** | FACIAL_ACTING §3 catalogue (256-287), §5 `faceScript` (343-396), §6 framing and light (397-452); CREATE_ANNOTATED_STORY §6 faces (400-422); CINEMATIC_LOOK §5 the face (495-531), §8 the Theater close-up (581) | FACIAL S1 (the eyes first), S2 (a change in 4-8 frames with the head), S3b (a listener reacting twice), S3c (a reaction), S3e (a two-shot, both faces open), S4 (a still face that lives) | faces come out bright and flat; teeth flash inside a line; light irises wash out; brows go black in shade; never snap a beat on a cut; a two-shot needs a hand cheat; only two heads have acted so far (FACIAL 17-55) |
| **A crowd or an army: the big view, then the few** | CAMERA_SHOTS §20 (931-967), 20b (968-1122), §21 (1123-1348); CREATE §4.3 in focus (273-294); ARMY_RUSH_BATTLE §2 (311-361), §3 recipe (362-454) | CROWD_SHOTS S1 (the big view), S2 (a hard cut onto one face), S3 (the few sharp, the many a soft band; the raise), S4 (`turningWide`), S5 (runners at the lens), S12 (a lens following one man); CAMERA_SHOTS S20 | no crowd-shot or aerial tool in CAMERA_SHOTS (limits 50-107); the 24 px cap (R21); a copy's face changes in one frame (ARMY_RUSH limits r05 #1); copies' carries are not measured (CHARACTER_DESIGN 228) |
| **Archery and volleys** | ARCHERY §3 recipe (154-218), §4 flight (219-271), §5 a rank (272-310), §7 inside `archerShot` (353-369); CAMERA_SHOTS §17 (779-895) | ARCHERY S1 (take and nock), S2 (the shot, 6.20-11.53), S3 (a rank's staggered releases, 11.53-18.83), S4 (the arc from the sky, arrows IN what they hit); CAMERA_SHOTS S13 | about 190 draws a figure (12 archers play at 11-15 fps); a lowered bow cuts the chest; the `archerShot` pull-out is small; slow motion poses everything on the scene's clock, and blinks last 15 times longer (ARCHERY 16-75; CAMERA_SHOTS limits) |
| **A sword fight on a wall or in a passage** | SWORD_FIGHT "Known limits after round 03" (125-225), §2 rules (365-409), §3 the kit (410-467), §4 `standCut` and `standFor` (468-577), §5 recipes (578-599), §6 lens and light (600-663), §8 checks (719-815); CAMERA_SHOTS §18 both sharp (896-914), §19 a close fight (915-930); BODY_ACTING §1 swing (535), dodge (567), kick (581), going down (588), the answer waits (607), round 07 (904-934) | SWORD_FIGHT S3/S4 (a cut met by a parry, a bind, 6.27-10.20), S6 (cuts across a board, 10.20-13.07), S7 (the 1 m bash; a man thrown by a board, 13.07-15.20), S10 (the chest cut; down where he stands, 22.17-26.60); BODY_ACTING S16 `collapse('fold')`, S17 `back`, S5 (a drop from a wall), S11 (a shove) | **no hero filmed yet** (`wounded()`, `hero: true`); a blade laid across a board is edge-on to a side lens; let-go timing; two-shots set by hand; keep blades off another's face; episodes lack `wristFists`/`gripAtGuard` except where `siegeArms` gives them (Bram, Vex-Ahl, the walkers) |
| **Riding** | HORSE_RIDING §2 gaits (180-209), §3 recipe (210-259), getting on and off (320-379), the quick mount (380-460), §6 unseat (461-487), §8 light and camera (505-531) | HORSE_RIDING S1 (`getOn` from a step), S1-S3 (a lord from a step, soldiers' vaults), S4-S5 (a gallop's footfalls, the rider's seat) | a rider sits ON a big horse; over 1.43 needs a step; a blow from the saddle is a held blade; no jump; ten riders play at 18-24 fps (HORSE_RIDING 9-50) |
| **A night** | CINEMATIC_LOOK §4 natural (356-445), §6 night (532-556); c09 §3.3 (the night rule) | CINEMATIC_LOOK N4 (a night that reads by the sky and one source) | `blueNight` is cobalt; `backlitFire` only in wides and mediums; the look check does not see the rim's line (CINEMATIC_LOOK 20-77) |
| **Fire and blasts** | MAGIC_VFX §1 the reference frame by frame (201-243), §2 the kit (244-282), §8b five in focus in a battle (407-450); CAMERA_SHOTS §21 | CAMERA_SHOTS S19 (the caster alone), S20 (the lens on what happens to a group), S21 `throw` and `follow`, S23 (the landing at full speed); the episode's own: c15 C2-C6 [D] | the men right behind the few (within about 10 m) still read; arrows stay lit (MAGIC_VFX 25-40) |
| **Aerials** | CAMERA_SHOTS §12 every shot moves (590-607), §14 travelling (664-698); THEATER_MODE "Keeping the frame rate" (290-415) | CROWD_SHOTS S1, S4; the episode's: c01 S01 [D] | no aerial tool; keep the far chunks a shot needs (`buildWorld({ keep })`; c09 D3 kept realms 128-233 m away); merge the far land (F-16) |
| **Montages** | STORY_CONSISTENCY rules (33-76); CAMERA_SHOTS §13 cuts (608-663); CREATE §5.4 the three clocks (375-399) | CAMERA_SHOTS S12 (one beat of a montage, read at once) | every beat still counts toward the 3 s rule (1.1) |
| **A walk and a stop** | BODY_ACTING §2 `runStyle` (751), `follow` (763), landing and leap (724); CHARACTER_DESIGN carrying (60-184) | BODY_ACTING S7 (labouring uphill; hurrying), S14 (lean, turn, step); CROWD_SHOTS S12 | a long hafted weapon comes up in front of the face at a run (BODY_ACTING 98-248) |
| **A mount** | HORSE_RIDING getting on and off (320-379), the quick mount (380-460) | HORSE_RIDING S1; the episode's: c10 H1, J1 [D] | Tusker's hoglin and Aaron's wolf are not horses: `createRideBeast` plus I-106 (4.3) |
| **Magic and the blink** | MAGIC_VFX §2 the kit (244-282); c15 `blink` (I-147) and c14 `portalSheet` (I-133) [D] | CAMERA_SHOTS S19; c15 C2 [D] | the check reads boxes, not the picture |
| **Bodies at work** (every clip) | BODY_ACTING §1 (249-622: arms 382, the blade in the hand 463, a cut is not a point 500), §2 tools (623-934) | BODY_ACTING S1 (a hold that lives; a strike), S2 (a draw and a cock), S3 (the straight-arm order) | episodes lack `wristFists`, `gripAtGuard`; hands are blocks |

Guides not mapped by line: `CHARACTER_SURFACE.md`, the CROWD_SHOTS test notes
(`outputs/references/skill-tests/CROWD_SHOTS/NOTES.md`). Headings of MAGIC_VFX (548 lines), ARMY_RUSH_BATTLE (511)
and THEATER_MODE (526) are given above where used.

## 3. The places

Signs (COMMON §2): +x east, +z south, north is -z, y up. Bearings are clockwise from north. Figure yaw: 0 faces north,
π south, -π/2 east, π/2 west; `yaw = atan2(-dx, -dz)`; to face bearing b, yaw = -b. A game mob's model faces +z
(`rotation.y = θ` faces (sin θ, cos θ)). **G0 = 4:** a figure on flat land stands at y 4; a block at integer y fills
y..y+1. Block ranges below are inclusive block cells ("x 26..32" is 26.0 to 33.0 in metres) unless written as metres.

### 3.0 The world [M]

**Since 2026-12-03 the places stand far apart** (R28; the user on clip 1: "each realm should be far away from the
Hallowed Citadel and from each other so that the background is consistent with the realm's setup").
`clips/common.js` `buildWorld()` builds the sets' `'apart'` layout: each place is built from its own coordinates,
the same numbers as before (every row of 3.1-3.15), moved by its offset. The old square, where every realm stood about
100 m from the walls, is `buildWorld({ layout: 'packed' })` or `?layout=packed` on a page's address, kept only to
compare (`buildSets(stage)` with no options still builds it, for the old film and episode 2).
Delivery: `outputs/.../build-critic/round-02/WORLD.md`.

**How a mark is written:** in its place's own coordinates (the numbers in 3.1-3.15), moved into the world with
`placeAt(place, x, z)` -> `[x, z]` or `placeAt(place, [x, y, z])` -> `[x, y, z]` (exported by `brokenSetsGemini4.js`
and `clips/common.js`). The Citadel's offset is 0, so its marks do not change. `siteOf(x, z)` names the place a world
point belongs to. A lens and what it looks at are both written in the same place's coordinates.

| Place | Offset (world = own + offset) | Blocks (own coordinates) | Centre, own -> world | From the Citadel's middle (28,32) | Decided by (STORY) |
| --- | --- | --- | --- | --- | --- |
| `citadel` | 0, 0 | x -144..127, z -144..127 (289 chunks) | (28,32) | — | the city, the field before the gate and the beacon's mountain; "On the plain to the south the horde comes on" (VII.6) |
| `jin` | 16, -2480 | x -48..63, z -144..-33 (49) | (10,-82) -> (26,-2562) | 0°, 2594 m | "Jin, the Grand Citadel (晋), in the north" (l.161); I.2 |
| `yan` | 1904, -1872 | x 32..175, z -160..-17 (81) | (96,-70) -> (2000,-1942) | 45°, 2790 m | "Yan ... in the northeast" (l.158); I.2 |
| `eastPalace` | 2352, 64 | x 32..95, z -80..-1 (20) | (68,-34) -> (2420,30) | 90°, 2392 m | "The Eastern Keep ... Far to the east" (l.170); the convoy leaves "by the east road" (VIII.4) |
| `qi` | 4528, 0 | x 48..143, z -48..127 (66) | (100,36) -> (4628,36) | 90°, 4600 m | "Qi, the Gilded Maritime (齐), in the east" (l.155), on its sea, beyond the Eastern Keep |
| `chu` | -1872, 1968 | x -160..-33, z -16..111 (64) | (-80,40) -> (-1952,2008) | 225°, 2797 m | "Chu, the Bog-Benders (楚), in the southwest" (l.152) |
| `ash` | -4256, 2768 | x -160..-33, z 48..175 (64) | (-84,104) -> (-4340,2872) | 237°, 5210 m | "at the world's edge in the southwest, past Chu's swamps" (l.164); "the western wastes" (III.2) |
| `qin` | -2480, 32 | x -160..-33, z -80..47 (64) | (-84,0) -> (-2564,32) | 270°, 2592 m | "Qin, the Redstone Legion (秦), in the west" (l.149) |

| What | Value | Source |
| --- | --- | --- |
| Stage | `createStage({ seed: 1066, chunks: 7, cine: true })`; the 15 by 15 chunks round the origin are the Citadel's, the other places' chunks are made where they stand (697 chunks in all) | COMMON §1.1; `buildSets(stage, { layout: 'apart' })` |
| Nearest two places | the Eastern Keep and Yan, 2016 m; every other pair farther. The camera's far plane is 600-700 m and the haze ends by 680 m (`SCENE_LIGHT`), so nothing of one place reaches another's picture | WORLD.md |
| A place's land | its blocks as in the packed world, its own land everywhere in its box: the Citadel's box is the plain and the beacon's mountain, with no realm in it; Qin red sand; Chu swamp; the Ash grey; Jin plains; Yan snow and its four peaks; Qi sand and, east of its own x 102, the sea; the Eastern Keep a green plain | `brokenSetsGemini4.js` `LANDS` |
| Ground beyond the blocks | each place's own, out to 900 m round its centre, flush with flat land at y 4 (`groundAround`): Citadel green `0x5d7a3e` (clip 1's colour, which meets the blocks' grass); Qin red sand `0xa65f3a`; Chu mud `0x4d5a3c`; Ash grey `0x57524f`; Jin plains `0x5d7a3e`; Yan snow `0xe6edf3`; Qi sand `0xd6c58e`; the Eastern Keep green `0x5d7a3e`. The Citadel's is `stage.groundPlane` (a clip's colour for it still works) | `common.js` `RANGES`, `placeHorizons` |
| Far hills (`RANGES`) | two rings round each place's centre (`ringHills`; the farther one paler): Citadel blue-grey 330 m and 440 m; Qin red-brown flat-topped mesas 300, 420; Chu low misted swamp hills 260, 380; Ash dark jagged hills 300, 420; Jin copper-brown hills 320 and green farmland hills 440; Yan white peaks 300 (40-90 m high), 430 (60-120 m); Qi low golden hills on the landward side only (bearings 185-355) 300, 420; the Eastern Keep soft green hills 300, 420. The packed world's four ranges are `RANGES_PACKED` | `common.js` |
| The sea | Qi's own, east of its own x 102 to 900 m from its centre, y 3.95, `0x2f5aa8`; no sea at any other place. (The packed world's sea beyond the east edge, I-01, is `seaPlane`, packed only) | `common.js` |
| Clouds | a copy of the clouds over each place | `placeHorizons` |
| The beacon from afar (VII.12, clip 16) | not built yet. From a realm it is drawn as a far light at its true bearing: `beam(..., { far: true })` placed about 560 m from the lens (inside the far plane, beyond the far ring) toward the beacon's world point (-81.5,45.5,-81.5), its height and width scaled by 560 / the true distance. Bearings to it: from Qin 87°, Chu 42°, the Ash 55°, Jin 182°, Yan 228°, the Eastern Keep 273°, Qi 271° | WORLD.md |
| The water (2026-12-09, B-56) | the episode's water is the game's own: `common.js` meshes the world with `meshWorld(stage, { water: 'game' })` (claudeStage.js): the game's water material (src/water.js, `textures.waterMaterial`) on the game's water geometry, lit by the film's sun and sky, without the game's refraction pass (its translucent look); a clip sets its waves' clock with `stage.filmWater.userData.setTime(t)`. Splashes are the game's `WaterSplashes` (src/waterSplashes.js), as clip 15's moat. Every clip with water changes at its next build. | clip 15 round 09 |
| The water in every clip (2026-12-09, B-63) | the user: "re-build other clips with water ... you must use items and mechanisms in the game as much as possible, and not invent new things unless absolutely necessary". `common.js` `buildWorld` runs the game's waves on the film's clock in every clip (`stage.onFrame`, which the director calls once a frame is posed; a clip no longer sets it). Splashes are the game's `WaterSplashes` where a body goes through the surface by the game's own rule (`K.waterEntries`: `waterEntry`, one entry a point per 0.25 s, at least 2 m/s), played on the film's clock (`K.gameSplashes`): clip 7's jester in the fountain, clip 12's Florin in the moat (each part's lowest point: his crown first), clip 15's End-Walker. Drops the game has no splash for (clip 4's drop off the tray and its specks, clip 7's drips in the slime shot, clip 12's drips as he wades out) keep their paths in the game's drop look (`K.gameDropMaterial`, I-262). The tray's puddle (clips 3, 4) is a sheet of the game's water (`K.gameWaterSheet`). Clip 11's boats float still at the game's boat draft (rails.js: the surface less 0.13), no bob. Chu's black water (clip 2) is a tint on Chu's water vertices (`K.tintWater`, I-261), the game's own channel for a water's colour. | B-63 |
| Chunks kept | `buildWorld({ keep })` keeps chunks within `keep.far` (default 80 m) of the lenses; `buildWorld({ places: ['citadel', 'qin'] })` builds only those places | COMMON §5 |
| The world's edge | in the packed world the land ended at x -112 and z 127 on a green plane (c14 W-38). Now each place's ground goes on to its own horizon in its own colour: the Ash's is grey without I-132 | c14 W-38 |

### 3.1 The Citadel from the air

| What | Measured [M] | Source |
| --- | --- | --- |
| Walls | x -20..76, z -14..78, 3 thick; stone y 4..13 (top 14.0); walk floor 14; merlons y 14 on even x or z (top 15) | COMMON §1.3; code: sets l.177 |
| Corner towers (-20,-14), (76,-14), (-20,78), (76,78) | stone box ±2, y 4..18; shaft on to y 24 (glass at 21, chiseled band 22); crown 7 by 7: quartz 25, gold 26 (1 m overhang); deepslate roof in tiers 27-32; gold tip 33; end rod 34. Solid and roofed: nobody stands on one | code: sets l.160-200; c15 W-42 |
| Wall towers (-20,22), (-20,50), (76,22), (76,50), (2,-14), (58,-14) | shaft y 4..20; quartz 21, gold 22; roof 23-28; gold tip 29; end rod 30 | code; COMMON §1.3 |
| Gatehouse towers | x 20..24 and 34..38, z 74..79; stone y 4..19 (gold top layer at 19); quartz pillars at 20; roof 21-29 (1 m between the gold and the roof: unusable); tip 30; end rod 31; lanterns on the south face (x 22 and 36, y 10 and 14, z 79); red wool banners y 15-18 at z 80 | code: sets l.205-213; c15 D15 |
| Imperial Keep | x 15..43, z -42..-15, **outside the north wall** (W-3); central tower (29,-28) to an end rod at y 64 | COMMON §1.3 |
| Basilica | x 11..47, z -13..-3; dome (29,-9) to y 24 | COMMON §1.3 |
| Forum | x 10..48, z 5..21 | COMMON §1.3 |
| Avenue | x 25..33, z 22..75 | COMMON §1.3; code |
| Houses that burn at the siege | A at (0,62), B at (16,63), west of the avenue | c15 §3 |
| East Garden | fountain (58,8), pavilion (58,-2); see 3.13 | COMMON §1.3 |
| South highway | x 26..32, z 83..126: **the only road** (W-30) | COMMON §1.3; c11 |
| What it looks like | grey stone-brick walls and towers, black deepslate roofs; quartz only on the palace, columns, crenels and the keep's bands, not "white marble" (W-1); **the walls stay grey** (the user on clip 1, 2026-12-03) | COMMON §1.5; the user |
| Draft lenses [D] | c01 S01: from [70,58,152]→[26,12,6] fov 46 to [58,47,122]→[26,10,14] fov 44 | c01 §5 |
| Uses | clips 1, 19 (the ruins at dawn), 0 | |

### 3.2 The hall: the forum and the dais

There is no roofed hall (W-8). The open dais at the forum's north end, under its canopy and before the basilica, is
"the hall" in clips 3, 4, 7 and 8. The hall has no doors or windows (W-18); "the doors" are the forum's south mouth at
z 20, where the avenue begins (c08 D3).

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Dais | (29,1); canopy gold y 12, red wool 13, emerald block 14 (unlit, W-10) | [M] | COMMON §1.3; c03 |
| Dais heights | first step top 5 (z 6..7), second 6 (z 5..6), top 7 | [M] | c08 §3 |
| Tribute step | z 6..7, top y 5 | [M] | c03 |
| Throne | (29.5, 7, 2.0), facing π | [M] | c03 HALL |
| Portico | pillars at z -3, floor y 6; basilica wall at z -6 with no door | [M] | c07 |
| Lantern posts | (27,7,4) and (31,7,4) | [D] | c07 |
| Hall lamps at night | lanterns at [27.5,8.4,4.5] and [31.5,8.4,4.5], `0xffc070`, 1.2; portico torches at x 21, 27, 33, 39 (y 8, z -2), I-77 | [D] | c08 |
| The emerald's light | I-199 (the draft's I-38, retired): a lamp declared at [29.5,11.7,2.0], `0x40ff80`, .6, in the emperor's shots only (`natural` lights his face from it; nothing is drawn) | [M] | c03 |
| Sight | the Great Beacon is not visible from the dais | [M] | c08 |
| HALL marks | emperor seated (29.5,7,2.05), standing (29.5,7,2.85); `EMPEROR_UP` (29.5,7,5.35) on the tongue; Vesper (31.15,7,2.1, yaw 2.75); Bram (33.6,4,7.9, 1.95); herald (26.7,4,7.85, -1.9); throne guards (25.45,7,1.6), (33.55,7,1.6); giggler (24.7,6,5.5); PM (29.5,4,8.9); PMf (29.95,4,9.25); lords' row z 12.6 (Ignis 25.7, Vira 27.5, Florin 29.4, Aaron 31.3, George 33.1, Tusker (34.8,12.8)); aisle lines x 25.9 and 33.1, z 16.2-21.0; `SELENE_SEAT` (30.95,7,2.45), her head (30.85,8.2,2.4); `SELENE_UP` (30.55,7,4.6); Bram at the doors (29.5,4,18.0), Praetorians (27.6,4,18.6), (31.4,4,18.6); eye-line lens (22.5,8.7,8.5) | [D] | c03, c07, c08 |
| Uses | clips 3, 4, 7, 8; 19 (the forum, "the blackened throne dragged out into the open": it is already open) | | |

### 3.3 The avenue and the gate

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Avenue floor | x 25..33, z 22..75: red wool x 28..30, yellow x 27 and 31, chiseled quartz at x 25 and 33; flat (W-9) | [M] | code: sets l.222-232 |
| Avenue ranks | 36 Praetorian copies in the salute (I-197) at x 25.55 (facing east) and 33.45 (west), every 2.5 m from z 24.25 to 74.25, none where the lantern structures stand (west z 27.6-33 and 63.6-69, east z 49.6-55); 8 banners (I-196) at x 25.45 and 33.55, z 36.25, 46.25, 58.75, 71.25, 6.5 m, their cloth to the south | [M] | c03 |
| The gate's opening | through the wall at blocks x 26..32 (26.0-33.0 m), z 76..78 (76.0-79.0 m). Clear to y 10.0 across its width and to 11.0 between x 27.0 and 32.0 (the jambs' top blocks at (26,10) and (32,10) are stone). Lintel stone y 11-13; a gold band y 11 and an emerald at (29,12) on the south face (z 78) | [M] | code: sets l.201-204 |
| Between the gatehouse towers | metres x 25.0-34.0, z 74.0-80.0 (the towers stand 2 m into the city and 1 m out) | [M] | code |
| Gate leaves | hinges at (26.0, 75.85) and (33.0, 75.85), 3.5 m each, an oak bar (I-66 `hangGateLeaves`; the world has none, W-19); shut and barred from VII.6 | [M] hinges; [D] the build | c07; c15 |
| Torches in the passage | `wall_torch` at (25,6,74.5) and (34,6,74.5) (I-144) | [D] | c15 |
| Sun in chapter I | reaches z 77 and the bridge, not z 73-74 | [M] | c04 |
| Draft marks [D] | `BRAM_GATE` (31.8,4,73.0, 3.0) in shade (c04); `BRAM_GATE7` (33.4,4,71.6) (c07); lords' lanes at the gate: Ignis x 28.8; Aaron 28.0, Vira 29.2, Florin 30.4; George 28.9, Tusker 30.3 (c04) | [D] | c04, c07 |
| At the end of VII.15 | see 6.3 (the gate burst) | [D] | c16 §11 |
| Uses | 3, 4, 7, 12, 13, 15, 16, 17, 19, 0 | | |

### 3.4 The walk over the gate ("the gatehouse battlement")

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Walk | x 25..33, z 76..77, floor 14; between solid towers | [M] | c11 W-28; code |
| Parapet | z 78: quartz pillar and gold blocks alternating, top 15 (1 m) | [M] | code l.215; c11 |
| Way up or down | **none: no door, no stair** (W-28). The towers' tops are roofs on one-block pillars (c15 D15) | [M] | c11; c15 |
| What it hides | the parapet hides seated heads from the plain (W-28) and anyone on the walk from the bridge (W-34) | [M] | c11; c13 |
| Dawn | the east gatehouse tower shades the walk from any sun lower than about bearing 120 (W-31) | [M] | c11 |
| Draft marks [D] | c11: Selene's seat (26.4,14,76.6), emperor (28.0,14,76.6), Vesper (29.4,14,76.7), servants x 31.6-32.8. c12: Bram on the wall walk east (44.5,14,76.9); the beacon seen from (46.4,16.4,79.4) at 208 m. c15: emperor (28.3,14,77.55) facing south, fists on the parapet's top (15.0); Bram (30.0,14,77.2); the signal brazier (32.6,14,76.5) (bowl 15.25, I-150); torch-bearers (31.6,14,77.4) and (33.3,14,77.3); the citadel flag (25.4,14,76.5) | [D] | c11, c12, c15 |
| Uses | 11, 12, 13, 15, 17, 0 | | |

### 3.5 The moat and the bridge

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Moat | blocks z 80..82 (80.0-83.0 m), x -23..79; water y 2..3 (surface 3.89); mud y 1 (bed 2.0); level with its banks at 4.0 (W-32); no lily pads (W-29); mud only on its bed (W-33) | [M] | code l.218-221; c11, c12 |
| Moat's west end | from x -23 at z 82 and x -16 at z 80-81 | [M] | c15 §3.2 |
| Bridge | x 26..32 at y 3 (top 4.0), quartz kerbs at x 26 and 32; lantern bollards at x 25 and 33, z 80 and 82 (a quartz pillar at 4, a lantern at 5) | [M] | code l.222 |
| Beyond | grass from z 83; the south highway x 26..32 | [M] | c04; COMMON §1.3 |
| Uses | 4, 11, 12, 13, 15, 16, 17, 0 | | |

### 3.6 The south wall and the plain (the siege)

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Walk | floor 14, z 76..78; merlons at even x (top 15); outer face z 79.0 | [M] | c15 §3.2 |
| SW corner tower | solid, roofed (W-42); nobody on it | [M] | c15 |
| The young archer's place | the embrasure of crenel x -7 of the south wall, (-6.5,14,78.6), yaw 2.057 (bearing 242); a stand at z 78.45 clips the merlon | [D] (the story says the corner of the west wall, U-137) | c15 §3.2 |
| Archers' marks | arc3 (-14.5,14,77.65), arc1 (-10.5), arc2 (-2.5), arc4 (1.5), arc5 (17.5), all at z 77.65 | [D] | c15 |
| Plain | oaks x -12..-6, z 83.5..88.5 and x -19..-13, z 91.5..96.5; a farm x -14..1, z 96..109 | [M] | c15 |
| Walkers' approach | the leading walker's route ends at (-17.0,4,84.15), 1.15 m from the water, 14.8 m from the bow, 39.4° down | [D] | c15 |
| Cultists | cult1 (-29,4,99) facing bearing 38, cult2 (-31.4,4,98.2), cult3 (-26.7,4,100.6); copies x -40..-27, z 98..104 | [D] | c15 |
| Torches | `wall_torch` on the parapet's inner face at z 77.9, x -15, -7, 1, 9, 17 (I-144; the world has none, W-39) | [D] | c15 |
| Uses | 15, 16, 0 | | |

### 3.7 The summit and the Great Beacon

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Peak | (-82,-82), land 32 | [M] | COMMON §1.3 |
| Tower | x -85..-79, z -85..-79; stone y 32..42, smooth stone 43; **platform floor 44**; crenels at y 44 on edge cells at odd coordinates; east edge gaps at z -84, -82, -80 | [M] | c09 §3.2 |
| Iron ring | y 44 on x -83..-81, z -83..-81 (top 45) | [M] | c05 §11; c09 |
| Beacon block | (-82,45,-82) (top 46); its centre (-81.5,45.5,-81.5) | [M] | c05; c09 |
| Stair | one block thick, cells x -78..-77, rising south: z -84 y 36, -83 37, -82 38, -81 39, -80 40, -79 41, -78 42 (figures one higher). **It never reaches the platform** (W-22; c05's W-13: a stair, not a ladder) | [M] | c09 §3.2 |
| Ladder | three `ladder` blocks at (-78,41..43,-80) on the tower's east face (I-86), then the crenel gap (-79,44,-80) | [D] | c09 W-22 |
| Hut | spruce, x -77..-73, z -79..-75, floor 33; doorway (-75,33..34,-79) facing north, no door (W-24); dark oak eaves y 36 over x -78..-72, z -80..-74; one corner on air (c05 W-11); a barrel buried at (-77,33,-80) (c05 W-12); no bench, lantern or shelf (c05 W-14) | [M] | c05 §11; c09 |
| Door leaf | `spruce_door` on the west jamb, opening in (I-84); the sill dug: stone at (-75,33,-80) and (-74,33,-80) removed | [D] | c09 |
| Land | outside the door 34 (two cells dug to 33); along the eave (z -79.55) 33 → 32; down the hut's east side (x -71.55): 32 at z -80..-78, 31 at -77..-76, 30 at -75..-74 (the brow, (-71.55,30,-74.6)), 29 at -73; spruce leaves at x -70 (y 31-35, z -78..-74) | [M] | c09 §3.2 |
| The path | none in the world (W-21). Draft route (I-83): (-52.5,-60.5) → (-62.5,-59.5) → (-58.5,-68.5) → (-66.5,-66.5) → (-64.5,-73.5) → (-70.5,-72.8) → (-71.55,-73.6) → (-71.55,-79.55) → (-74.5,-79.6): gravel, `cobblestone_slab` half steps, the spruce within 1 m cleared to 3 m (48 blocks) | [M] lack; [D] route | c09 §3.2 |
| Sights from the platform | **none of the realms** since 2026-12-03 (3.0, R28): they are 2.4-5.2 km away, behind the Citadel's ring of hills. (c05 measured in the packed world: Jin's tower 93 m at 87.5°; Yan 178 m at 92.6°; Qin 76 m at 183°; Chu 124 m at 172°; Qi hidden by the Keep, c05 W-10.) No relay towers on the hills (c05 W-9); the Citadel's middle about 158 m at bearing 136 (computed from (28,32)) | [M] | c05 §11; WORLD.md |
| Pell's marks [D] | PELL (-80.45,45,-81.5, π/2) on the ring's edge at the beacon; PELL_BACK (-80.25,45,-81.5); BENCH (-79.6,33,-74.6, -2.39); PELL_LIGHT (-79.55,44,-81.5) facing west; seated on the floor's SE corner (-79.6,44,-79.6) facing 145 (W-35: no seat; I-130); the corner (-79.6,44,-79.75) facing 145; HER_DOOR (-73.85,33,-79.85) | [D] | c05, c09, c13, c15 |
| Pell's heights | 1.60 standing, 1.32 bent, 1.27 bent low, 1.20 seated | [M] | c05 |
| Uses | 1 (behind the Citadel), 5, 9, 13, 15, 18, 19 (VIII.1 opens here at the first grey of dawn, the beacon sinking to embers and its pillar going out: moved from VII.29 by the 3-second pass) | | |

### 3.8 Qin

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Realm | x < -54, -50 < z ≤ 14 in the packed world; its own box now x -160..-33, z -80..47, all of it Qin's (3.0). Every number below is Qin's own; the world's is + (-2480, 32) | [M] | COMMON §1.3; 3.0 |
| Wall | x -100..-68, z -8..-4, y 4..13 | [M] | COMMON §1.4 |
| Gatehouse | x -88..-80, z -10..-3, y 4..18, crenels 19; gate opening x -86..-82, y 4..8; shroomlights; **beacon on the gatehouse** (-84,20,-8) | [M] | COMMON §1.4 |
| Inside the gatehouse | solid (W-23). Draft war room: air x -87..-81, y 10..13, z -9..-5 (floor 10); glass x -85..-83, y 11..12, z -10; table x -85..-83, y 10, z -8..-7. No door from the wall walk into it (W-40; draft door I-157) | [M] lack; [D] room | c09; c16 |
| Parade ground | x -92..-75, z -2..14 | [M] | COMMON §1.4 |
| Lava | three pools, 3 by 4 m, not channels (W-2): x -96..-94, z 8..11 with magma at z 7, and two behind the wall | [M] | COMMON §1.4-1.5 |
| Banners, tents | banners at z -3, x -98, -93, -73; tents x -97..-93 and -74..-70, z 0..4 | [M] | COMMON §1.4 |
| Basalt spires | (-96,-16) 18; (-90,-22) 22; (-78,-18) 16; (-72,-26) 20; (-102,-28) 14 | [M] | COMMON §1.4 |
| Draft marks | ravager (-80.0,4,18.6) yaw π/2 [gone in clip 1]; c09 E6 lens (-77.6,5.75,8.4)→(-80,5.6,7.2); c16 A1 Ignis on the wall walk, lens (-90.3,15.7,-4.9)→(-87.14,27.29,-32.39) | [D] | c01, c09, c16 |
| Uses | 1, 9, 16, 21 ("his blackstone fortress ... by the light of a lava channel": W-2) | | |

### 3.9 Chu

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Realm | x < -54, 14 < z ≤ 84 in the packed world; its own box now x -160..-33, z -16..111 (3.0). Every number below is Chu's own; the world's is + (-1872, 1968) | [M] | COMMON §1.3; 3.0 |
| Stilt fortress | deck x -93..-75, z 33..47 (y 5); dock to x -62; tower (-64,39), top 17 | [M] | COMMON §1.3 |
| Under the water | no sea lanterns (W-4); clip 2 draws six of the game's `sea_lantern` blocks just under the surface with a teal glow over each, at (-70.5, 48.5), (-63, 47.8), (-58, 43.5), (-60, 35), (-66.5, 34), (-57, 38.5) (I-165; the world is not edited) | [M] lack; [M] as built in c02 | c02 |
| Mist, water | mist sheets I-06 (exists); water tint `0x16241e` at .9 [D]; **clip 2 (fix round 01, 2026-12-03): the water near black, `#060d0d` at 0.93, in Chu's shots only; no mist sheets in clip 2's Chu (on the black water they read as a grey floor), the mist is Chu's haze in the trees; Chu's lily pads taken off in clip 2 (I-180)** | [D]; [M] as built in c02 | c01, c02 |
| Keep rectangle | x -104..-44, z 18..62 | [D] | c02 §6.6 |
| Night source | Chu's beacon lamp [-63.5,18.5,39.5] | [D] | c10 |
| Uses | 1 (far), 2, 10, 16 | | |

### 3.10 Qi and Florin's villa

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Realm | x ≥ 80, z > -36; sea x ≥ 102 (packed); its own box now x 48..143, z -48..127, the sea going on east of x 102 to its horizon (3.0). Every number below is Qi's own; the world's is + (4528, 0) | [M] | COMMON §1.3; 3.0 |
| Quay | x 96..103, z -6..76; piers at z 16 and 46; arcade pillars at z 20 and 24; no steps (W-5) | [M] | COMMON; c02 |
| Lighthouse | (114,26), top 21; draft lamp [114,20,26], 60 | [M]; [D] lamp | COMMON; c11 |
| Ships | at (112,13.7), (112,43.7), (112,51.3), (123,34) | [M] | c02 §11 |
| Villa | (90,78): walls x 85..95, z 73..83; one window, east, x 95, z 76..80; west doorway x 85, z 77..79 | [M] | c10 |
| Bed | none in the world (W-25). Draft: the sets' `bed()` against the north wall, head at z 74.0, raised 0.45 m on four posts with a canopy (I-98), made bigger (N-25). Clip 16 VII.12 uses the same bed | [D] | c10; N-25 |
| From the bed | the window faces east; the Great pillar is due west now (bearing 271°, 4.6 km), behind the villa's wall (W-41 stands) | [M] | c16; 3.0 |
| Keep rectangle | x 80..127, z 0..56 | [D] | c02 |
| Uses | 1 (far), 2, 10, 11 (Florin's ship), 16 | | |

### 3.11 Yan

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Realm | x ≥ 60, z ≤ -46 (packed); its own box now x 32..175, z -160..-17 with its four peaks (3.0). Every number below is Yan's own; the world's is + (1904, -1872) | [M] | COMMON §1.3; 3.0 |
| Keep | (96,-70) top 19; keep tower (96,-72) top 21; walls x 87..105, z -79..-61 | [M] | COMMON |
| Gate | a 3 by 3 m opening, no leaves (W-6); clip 2 hangs the sets' `gateLeaves` at 3/7 on the wall's outer face at (96.5, 4, -59.9), swinging outward on the cut at 15.00 in 0.32 s (I-171) | [M]; [M] as built in c02 | c02 |
| Walk | y 12; merlons at odd x on z -61; 8 m over the snowfield (W-26; draft: a snow drift, `CLIP10_EXTRA`) | [M]; [D] | c02, c10 |
| Sight | the Great pillar stands south-west from Yan now (bearing 228°, 2.8 km; the story says "the light in the southwest", V.8, since the 3-second pass), drawn as a far light (3.0). In the packed world it stood in the west (bearing 276; W-27) | [M] | c10; 3.0 |
| Keep rectangle | x 76..127, z -112..-40 | [D] | c02 |
| Uses | 1 (far), 2, 10, 16 | | |

### 3.12 Jin

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Realm | -44 < x < 54, z < -46 (packed); its own box now x -48..63, z -144..-33 (3.0). Every number below is Jin's own; the world's is + (16, -2480) | [M] | COMMON §1.3; 3.0 |
| Walls | x -6..26, z -98..-66, 7 high; keep (10,-84) top 21 | [M] | COMMON |
| Yard | y 4; the keep's top step y 6; a step row at z -71, top 5 | [M] | c02, c10 |
| Gate | x 8..13, z -67..-65 | [M] | c10 |
| Forges | blast furnaces at (-1,4,-72) and (21,4,-72); clip 2's hearth fire (the sets' `fire` at 0.55) at (0.25, 4.0, -71.5), declared as a `fire` source (I-174); the bellows on a stand at (2.05, 4.5, -70.0) (I-173) | [M]; [M] as built in c02 | c02, c10 |
| Forge smoke | the smoke over Jin seen in clip 1 **stays** (the user on clip 1, 2026-12-03) | [M] as built | c01; the user |
| Wheat | z -110..-98 | [M] | COMMON |
| Banner | purple wool (COMMON §7 `#5a2a7a`); the story says "the same red banner" (W-7, U-21) | [M] | c02 |
| Keep rectangle | x -16..36, z -104..-44 | [D] | c02 |
| Uses | 1 (far), 2, 10, 16, 21 (the banner tears in three on the map) | | |

### 3.13 The East Garden

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Lawn | x 49..72, z -10..23, grass, not marble (W-17); open to the forum along the colonnade at x 47 (columns at z 8, 12, 20; the span's middle (47.5,10.5)); open to the south; **no garden wall or gate** (W-15) | [M] | c06 |
| Fountain | C0 (58.5,8.5); rim walkable at y 5 on radius 4.95; a lawn ring at r 6.2-8.4; plants on its water (W-16) | [M] | c06 |
| Pavilion | pillars (55,-4), (61,-4), (55,-1), (61,-1); roof y 8; its floor is grass (W-20) | [M] | c06, c07 |
| Cherries | (48,-1), (68,0), (68,15), (48,16), (52,18), (66,18), (68,26) | [M] | COMMON; c06 |
| Draft marks | K (64.7,4,8.5, π/2); SEL_STOP (51.0,4,10.6); Vesper (54.5,4,-2.2, -2.78); the couch (58.5,4,-2.0) in c06, `GARDEN.COUCH` (58.5,4,-1.6) in c07 | [D] | c06, c07 |
| Uses | 6, 7 | | |

### 3.14 The Ashen March and the Obsidian Door

| What | Value | Tag | Source |
| --- | --- | --- | --- |
| Region | x < -54, z > 84 (packed); its own box now x -160..-33, z 48..175 (3.0). Every number below is the Ash's own; the world's is + (-4256, 2768) | [M] | COMMON §1.3; 3.0 |
| The Door | (-84,110): frame x -88..-80 at z 110; opening (metres) x -87..-80, y 5..14, 9 m tall; base x -89..-79, z 109..111, top 5 | [M] | c14 §3 |
| Lighting it | the game's `detectPortalFrame` takes plain obsidian only: a frame with crying obsidian does not light (W-37) | [M] | c14 |
| Stooping | a walker is 2.8 m and Vex-Ahl 3.5 m to his horns; the opening is 9 m, so the story's stoop is acted (W-36) | [M] | c14 |
| Camp | (-84,98); braziers at [-85,5.6,101.6], [-79,5.6,100.0]; a great brazier [-76,5.8,108.5]; tents | [M] camp; [D] sources | COMMON; c14 |
| Ground | grey by recolouring the plane (I-132 `groundPlaneColour`, `#9a908c`-ish); the edge is haze and the sun (W-38). Now the Ash has its own grey ground (`0x57524f`) and dark hills to its horizon, so I-132 is not needed | [D]; [M] now | c14; 3.0 |
| Sight | nothing of the Citadel on its horizon: Mordrek's and Vex-Ahl's looks east see only the ash plain (STORY VII.4, which says the same of Mordrek's look in VII.2) | [S] | STORY |
| Uses | 14; 16 (no) | | |

### 3.15 The rest

| Place | What is known | Tag |
| --- | --- | --- |
| The Eastern Keep (clip 20) | at (68,-34) in its own coordinates, 2.4 km due east of the Citadel (3.0), no beacon (COMMON §1.3). The story: a cramped manor of timber and cobble; low beams, small windows, a few candles, a plain wooden throne (STORY l.168). **Not measured by any plan.** | [M] place; [S] look |
| The palace at the siege (clip 17) | the story puts Selene and Valen in the palace (STORY l.1229-1250). The Imperial Keep is outside the north wall (W-3); how it joins the city is not measured | [M] |
| The north postern (VII.18, optional, kept by the user 2026-12-03) | not in the sets' code (no "postern"); not measured | — |
| The "gatehouse stair" (VII.17) | does not exist (W-28) | [M] |
| The "east road" (VIII.4) | does not exist: one road, south (W-30). The Eastern Keep is now 2.4 km due east, so the road would leave the city eastward | [M] |
| Qin's lava "channel" (VIII.8) | channels since 2026-12-03 (clip 1, round 02's fix): five winding channels of lava, 2-3 blocks wide, with magma and black rock on their banks, cross Qin's box between the mesas (the great western channel near x -116..-122, the southern near z 24-28, the northern behind the fortress near z -46..-50, the eastern near x -44..-50, and a short one from the pool behind the Legion west to the great channel at z 12); none on the parade ground (x -104..-56, z -10..20). Apart layout only (`brokenSetsGemini4.js` MORE.qin); the packed world is unchanged | [M] |
| The map (VIII.9) | a prop; not in the world | — |

### 3.16 What the world lacks: W-1 to W-43

| W | The story says | The world has | Draft answer | Found by |
| --- | --- | --- | --- | --- |
| W-1 | "a city of white marble" | grey stone brick, deepslate roofs, quartz trims | film it as it is: **the walls stay grey** (the user, 2026-12-03; U-1 answered) | c01 |
| W-2 | Qin's "lava in channels" | three pools, 3 by 4 m; **since 2026-12-03 (clip 1, round 02's fix, the critic's answer to U-3: channels) five channels between the mesas** (3.15) | built: the channels, apart layout only | c01 |
| W-3 | the palace behind the throne hall | a 28 m keep outside the north wall | from the air it reads as the palace | c01 |
| W-4 | sea lanterns under Chu's water | none | eight `sea_lantern` under one block of water | c02 |
| W-5 | scholars "on the steps" in Qi | no steps on the quay | the arcade's arch (U-25) | c02 |
| W-6 | Yan's "gate opens" | a 3 by 3 m opening, no leaves | `gateLeaves` scaled 3/7 (U-26) | c02 |
| W-7 | Jin's "same red banner" | purple wool | purple (U-21) | c02 |
| W-8 | "the throne hall" | no roofed hall | the open forum and dais | c03 |
| W-9 | the avenue "climbed" | flat | a high big view | c03 |
| W-10 | the emerald's green glow | an unlit emerald block (29,14,1) | a green lamp (I-38) | c03 |
| W-9 (c05) | relay towers on the hills | none | each realm's own tower (U-44) | c05 (number collides, 8.3) |
| W-10 (c05) | Qi's tower seen from the summit | hidden by the Keep | `BEACONS` marks Qi hidden | c05 (number collides) |
| W-11 | the hut on the summit | one corner on air | — | c05 |
| W-12 | — | a barrel buried at (-77,33,-80) | — | c05 |
| W-13 | the beacon's ladder | a stair | the stair | c05 |
| W-14 | Pell's bench, lantern, shelf | the hut's spruce only | props (I-51, I-52) | c05 |
| W-15 | the garden's gate | no wall, no gate | the colonnade's middle | c06 |
| W-16 | the fountain | plants on its water | the world's; ask (U-56) | c06 |
| W-17 | the garden's floor | grass | grass | c06 |
| W-18 | the hall's doors | no doors or windows | the forum's south mouth, z 20 | c07 |
| W-19 | the gate's leaves | none hung | `hangGateLeaves` (I-66) | c07 |
| W-20 | the pavilion's floor | grass | grass | c07 |
| W-21 | the switchback path | none | a laid path (I-83) | c09 |
| W-22 | the climb to the platform | the stair stops short | three ladders (I-86) | c09 |
| W-23 | Ignis's war room | Qin's gatehouse is solid | a carved room | c09 |
| W-24 | Pell's door | an empty doorway, sill 1 m below | a door leaf; the sill dug | c09 |
| W-25 | Florin's canopied bed | no bed | the sets' `bed()`, raised, with a canopy (I-98) | c10 |
| W-26 | wolves leaping into deep snow | the walk is 8 m over the snow | a snow drift | c10 |
| W-27 | "the light in the south" from Yan | the pillar stood west (276) in the packed world; south-west (228°) since the places stand apart (3.0) | the story now says "the light in the southwest" (V.8, the 3-second pass) | c10 |
| W-28 | the court on the gatehouse battlement | a walk 2 m deep, no door or stair; a 1 m parapet | seats on the walk | c11 |
| W-29 | lily pads on the moat | none | none (ask) | c11 |
| W-30 | "five roads" | one road, south | the hosts cross the open plain | c11 |
| W-31 | dawn's low gold on the walk | the east tower shades it below ~120 | the sun at 125 | c11 |
| W-32 | Florin "tumbles headfirst into the moat" | water level with the banks, 1.9 m deep | he topples backwards | c12 |
| W-33 | the lords "in the mud" | grass; mud only on the moat's bed | none added | c12 |
| W-34 | the emperor seen on the gatehouse from under the gate | the parapet hides the walk from the bridge | a stop at (29.0,4,91.2) | c13 |
| W-35 | Pell "sits beside the fire" | no seat on the platform | on the floor, SE corner (I-130) | c13 |
| W-36 | walkers "stooping under the lintel" | a 9 m opening | the stoop acted (U-128) | c14 |
| W-37 | the Door lit by flint and steel, with crying obsidian | crying obsidian does not light (vanilla too) | the portal drawn over the opening (I-133), not lit by `lightPortal` (U-131) | c14 |
| W-38 | "the world's edge" | a green plane | the plane grey (U-130) | c14 |
| W-39 | torches on the walls | none | `wall_torch` (I-144) | c15 |
| W-40 | Ignis "walks inside" from his wall | no door into the gatehouse | c16 round 01 (2026-12-08): the story changed instead: he turns his back and walks away along his wall toward the gatehouse (a route walk); no door carved | c16 |
| W-41 | Florin's eye "at the light in his window" | the window faces east; the pillar is behind the wall | c16 round 01 (2026-12-08): the story changed instead: the light in the open west doorway beyond his feet; the bed turned head east (its middle (93.0, 4.54, 78.5)), the quilt turned down to his waist | c16 |
| W-42 | the archer "on the corner of the west wall" | the corner tower is solid and roofed | crenel x -7 of the south wall (U-137) | c15 |
| W-43 | "arrows hissing past" the emperor | the horde has no bows | the walls' flank archers (U-135) | c15 |

The draft answers are [D]; the "world has" column is [M].

## 4. The people

The looks are as `cast.html` shows them (R18) and as STORY l.175-301 describes. The cast index is
`brokenCastIndexGemini4.js`; figures are built by `makeFigure(id, k)` → `buildEntry` (`make()` → `gameItems` →
`dressFigure`). Per-clip business (a tray, a cup, a cushion, where a figure stands) is [D] unless the story names it.

**The faces (redesigned 2026-12-04, after round 04 of the facial-acting skill; the record:
`outputs/broken-blocks/episode 1 - Ashes of the Oath/faces/DELIVERY.md`).** [M] Every acting face is designed from
the person's setup (role, age, temperament, realm) by `faceFor` in `brokenDressGemini4.js` (`FACE_SETUPS` for the 16
named, `COPY_SETUPS` for the copies of the eight templates; `episodeLook`): no two people of the episode share a face
(`auditCastVariety`: 0 of 2,211 pairs alike, the named and the copies), and a copy (`citadelGuard(k)`, `courtier(k)`,
`qinSoldier(k)`, `qiMariner(k)`, `qiScholar(k)`, `yanScout(k)`, `jinWarden(k)`, `bogBoatman(k)`) has its own face
by its index, the same in every clip. Every head is one box with its hair painted on it (`hairOnBox`; `auditFaceClosed`
clean): Selene's black and Maren's brown hair run down both sides of the face to the jaw; Pell's grey hair is painted
(no shell); helmets' cheek guards reach the jaw. The emperor and Vesper are 9 features of shape apart, Selene and Maren 9.
The emperor, Maren, Mordrek and the lords who act (Florin, Aaron, George) carry N-02's bearing: no glint, narrow eyes,
full brows set low, heavy lids, a mouth that does not smile. The young are unlined and the old lined (Pell, Mordrek,
George); the boy archer (`citadelGuard(11)`) and Prince Valen have the widest eyes of their ranks; Vesper keeps his
goatee and the monocle on his right eye, Bram his beard and scar. Costume, hair colour, skin, crowns and props are as
before. Painted faces stay: Ignis (settled), Vira, Tusker, the bog assassins and archers, the cultists, the
End-Walkers and Vex-Ahl. The crowds' instanced copies (`faces: false`) keep the kit's painted faces.

### 4.1 The Citadel

**The Old Emperor** (`oldEmperor`, acting face; B-16 to B-19, 2026-12-04). [S] Young Aurelian's father, the emperor of
chapter I: he made the Beacon Oath and ruled well for decades; wise, just, respected and loved; a kind sternness (B-17).
His son's regalia (`brokenCastGemini4.js oldEmperor`): the same crown, sceptre, toga, sash, ermine mantle, cape and
hidden cup (`props.crown`, `props.sceptre`, `props.cup`), which pass to the son with the throne (III.1, clip 6). Silver
hair, a full silver beard, iron-grey brows, a lined face; his son's skin, green iris, eyes and nose (the family
likeness). His face is designed after every other face and apart from them (`brokenDressGemini4.js` `LATE_SETUPS`,
`lateFace`): no face made before it changed. Voice `emperor` (Gemini Puck, 4.4). In clips 1-4 his figure takes the
emperor's place and nothing else changes (B-18): the marks, the acting, the times and the takes are the rows below.

| Clip | Look | Holds | State, place | Tag |
| --- | --- | --- | --- | --- |
| 3 | cast | sceptre R; cup L hidden | on the throne (29.5,7,2.05), stands (29.5,7,2.85) | [D] |
| 4 | cast | sceptre R (kept upright in the world), raised on "Five banners" (lands 26.80), held high; thrust on "you ride to me!" and pumped with the cheer; cup hidden | on the throne to 25.70; rises 25.70-26.45 (cut on the action) and stands at (29.5,7,2.85) to the end | [D] built |
| 6 | — | — | [S] dies before III.1; the court grieves a loved ruler, and the laurel passes to his son (clip 6's builder) | [S] |

**Young Aurelian, Emperor Aurelian** (`emperor`, acting face; voice `young-emperor`, 4.4). [S] The Old Emperor's son, crowned in III.1 (B-16); not in clips 1-4 (B-18). An ivory toga robe with a purple-and-gold sash, an ermine mantle, a
crimson cape trimmed gold, **a gold laurel crown with a green emerald**, brown hair, green eyes. Holds a sceptre topped
with an emerald, later a cup of cocoa. [M] The cast's crown is spiked, not a laurel (c03 D4, U-33 open); plans turn
`props.crown` whatever its shape.

| Clip | Look | Holds | State, place | Tag |
| --- | --- | --- | --- | --- |
| 6 | the crown slips over his right eye from 4.3 to the end | — | dancing in the garden | [D] |
| 7 | cast | — | on the tongue `EMPEROR_UP` (29.5,7,5.35), Valen held up | [D] |
| 8 | cast | — | the hall at night; "light it" | [D] |
| 11-12 | cast | cocoa cup L (`props.cup`), sceptre R | seated on the walk (28.0,14,76.6) | [S] cup; [D] place |
| 13 | cast | his cup | on the walk, hidden from the bridge (W-34) | [D] |
| 15 | the crown turned 16° (I-149, `props.crown.rotation.z = .28`) | sceptre hidden from E1 (belt or dropped: U-135) | at the parapet (28.3,14,77.55), both fists on its top | [S] "laurel crooked"; [D] marks |
| 17 | crown crooked | — | [S] comes down from the gatehouse (no stair, W-28); after Bram's line, one picture of at most 2 s: runs up the burning avenue toward the palace and the north postern, Valen running at his side, Selene a few steps behind (VII.17; B-44: no skill carries a person) | [S] |
| 18 | crown crooked | — | [S] climbs the path, Valen at his side (B-44); steps in front of Valen, with no line (the user, 2026-12-03); killed; the crown falls into the ash | [S] |
| 19 | — | — | [S] the blackened laurel crowns Ilian | [S] |

**Selene** (acting face). [S] A plum gown edged gold; straight black hair; a gold diadem with a violet gem; violet
eyes, red lips, a crimson cape. Never laughs until V.

| Clip | Look | Holds | State, place | Tag |
| --- | --- | --- | --- | --- |
| 6 | cast: plum gown, the diadem, crimson cape | — | walks into the garden to SEL_STOP (51.0,4,10.6) | [D] |
| 7 | from III.6 to the episode's end: **Maren's silver circlet** `crown(head, .625, { c: '#b0b8c8', gem: 0x5a8ad8, w: .5, tall: .7 })`, the diadem hidden (U-64) | — | `SELENE_SEAT` (30.95,7,2.45) | [D] (contradicts [S], 8.3 #2) |
| 8 | circlet straight | — | on her seat | [D] |
| 11-12 | circlet | a cocoa cup (I-111) | seat on the walk (26.4,14,76.6); her laugh (V) | [D] |
| 17 | — | — | [S] in the palace; follows the emperor | [S] |
| 18 | — | — | [S] led away, looks back (`n-selene-taken`, new) | [S] |

**Prince Valen** (`princeValen`, acting). [S] A small, pampered boy in plum and gold; no lines. c07: beside the
emperor at (29.0,7,5.5), lifted 27.20-27.80 [D]. Clips 17-18: runs and climbs at the emperor's side (B-44: no skill carries a person) [S].

**Lord Vesper** (acting). [S] Pale skin; an indigo robe trimmed silver-grey; a flat cap with a blue gem; a thin goatee;
a gold monocle on a chain; holds a scroll.

| Clip | Holds | Place | Tag |
| --- | --- | --- | --- |
| 3 | scroll R | (31.15,7,2.1) | [D] |
| 6 | scroll | garden (54.5,4,-2.2) | [D] |
| 8 | scroll | the hall | [D] |
| 11-12 | the cocoa pot (I-113) until 20.6 in clip 12 | the walk (29.4,14,76.7) | [D] |
| 13 | the pot | the walk | [D] |
| 17 | — | [S] (C10, optional, kept by the user 2026-12-03): on the north postern's steps the emerald chest his servants drag bursts; he scrabbles, whimpering `g-emeralds` (new: "My emeralds... my emeralds!"); a shadow falls across him. The side street is cut | [S] |

**Commander Bram** (`bram`, acting; `hero: true` in clip 17). [S] Taller than his men; a grey-white beard; a scar
across his face; a red tunic and iron armour; **a crimson cape**; a red crest on his helm. At the siege, a sword and a
shield. The one man who fights on wounded. [M] `siegeArms`: **`golden_sword` length 1.08 and a red shield**
(`plankColor '#7a1c1c'`, gold trim `#e2c258`), gripped at the guard in wrist fists, `userData.hold = 'upright'`
(code: `brokenDressGemini4.js` l.195-231).

| Clip | Look | Holds | State, place | Tag |
| --- | --- | --- | --- | --- |
| 3 | cast | the siege arms shown (U-37) | (33.6,4,7.9) | [D] |
| 4 | cast | the siege arms, as clip 3 | the foot of the dais (33.6,4,7.9), as clip 3; sees Ignis's slow fist (30.95-31.35); not in I.15 | [D] built |
| 6 | ride variant: 12% dust, a torn hem (I-60) | sword and shield hidden (U-54) | arrives at a run; warns | [D] |
| 7 | clean | unarmed | `BRAM_GATE7` (33.4,4,71.6) | [D] |
| 8 | clean | unarmed (U-76) | at the doors (29.5,4,18.0) | [D] |
| 12 | clean | unarmed | on the wall walk (44.5,14,76.9) | [D] |
| 15 | cast | golden sword R, red shield L (the code; c15's cast row says iron and the game's shield: wrong) | on the walk (30.0,14,77.2); orders the signal fire with his sword arm straight | [M] arms; [D] place |
| 16 | — | — | not in the clip | [D] |
| 17 | head level (N-15) | sword, shield; the shield shatters | [S] orders the emperor to run (`b-go`) and turns back to the gate on it; holds the passage; the duel at its approved length: thrown, rises wounded speaking `b-oath` (new: "I swore an oath. Somebody has to keep one."), his battle cry, his last breath; falls under the arch, sword in hand; `n-bram-fell` after his fall (VII.22) | [S] |
| 19 | — | — | [S] under the arch, his crimson cape laid over him | [S] |

**Pell** (`pell`, acting). [S] Grey hair, an old face, a leather apron; holds a polishing cloth. Never suddenly
happy (N-29).

| Clip | Look | Holds | Place | Tag |
| --- | --- | --- | --- | --- |
| 5 | cast | the cloth R (I-51); the lantern set on the bench at dusk; broom and torch hidden | on the ring at the beacon (-80.45,45,-81.5); the bench. II.4 at sunset is five pictures (B-14: the sun going down, the lamps, the look along the chain, the wish, the shame); the ladder (I-218) against the ring at (-79.93,44..45.4,-82.8) | [D]; [S] II.4 |
| 9 | a nightcap (I-85, U-82) | his lantern | the hut's door (-74.5,33,-78.85); the platform: no climb up the tower (V.3, the 3-second pass), he is at the basin within 2 s of the herald's shrug | [D]; [S] the cut climb |
| 13 | cast | a torch (`heraldTorch`) | sits on the platform floor, SE corner (I-130) | [D] |
| 15 | cast | the torch R | seated (-79.6,44,-79.6) facing 145 → the basin (-79.55,44,-81.5) → the corner (-79.6,44,-79.75); he lights it slowly, the beacon catching at most 3 s after the signal fire's roar (VII.11); `pell-anyone`, sad and afraid | [D]; [S] the timing |
| 18 | — | — | [S] `pell-taught`; Vex-Ahl passes him and the End-Walkers blink away; in the next picture he sits on his bench (I-206; B-50: no sitting down in a shot), under chapter VIII's card (VII.29). The fire sinking to embers at dawn is clip 19's (VIII.1) | [S] |

**The herald** (acting). [S] A red robe edged gold, brown hair. c03: the kit's staff (I-193, the draft's I-37 retired; U-34)
stood on its foot by his right fist at (26.7,4,7.85), lifted 0.3 m and struck before each call [M]. c08: not in it since IV.5 was cut (the 3-second pass); the sealed order (I-79) and the torch (I-80) go up the path with
him, the order in his fist (V.1) [D].
c09: climbs the path by torchlight to the hut (HER_DOOR) [D].

**Queen Maren** (acting). [S] A deep blue gown edged silver; no lines. c07: leaves with Ilian; her silver circlet passes
to Selene [D]. c14: dusty, uncrowned (I-136 `marenAsh`, U-124) [D]. c19: kneels by Bram [S].

**Crown Prince Ilian** (acting). [S] Ivory robes with cobalt; a youth. c07 with Maren [D]. c14: scale .93 (U-125),
keeps his circlet (`ilianOlder`) [D]. c19: crowned with the blackened laurel [S] (B-58, 2026-12-09: the cast figure `emperorIlian`, `princeIlian` with Aurelian's sooted crown from clip 18 fixed to his head, silver circlet off; carried by Mordrek, set on at "crowned"). c20: the summons (`ilian-summon`) [S], crowned in every shot. Episode 2 uses `emperorIlian` (cast.html).

**The jester** [S]: motley of mustard and red; no lines. c03 the giggler `courtier(3)` on the west side step (24.7,6,5.5), one giggle cut short at 21.10-21.36, her hand at her mouth on its stop (fix round 01, A-07: was 21.55) [M]; c06; c07: into
the fountain, wet from 46.1, squashed by a slime [S].

**Courtiers** [S]: six, each in his own colours (`courtier(0..5)`); 27 places in c03 [M] (I-198): 24 copies of three of them (`courtier(0..2)`; the draw budget) and, in the east block's front row (its 2nd-4th from the north), three cast figures, `courtier(2)`, `(4)`, `(5)` (fix round 01, 2026-12-04, F-01: filmed close as the court steps back; their faces pleased, then alarm or fear on "assassin"); the copies' resting face is pleasant (the court's own `stern` slot) and they paint `shock` for the step back; with the giggler (`courtier(3)`) as a cast figure: two blocks of 3 x 4 either side of
the floor (west x 21.9-24.4, z 7.7-10.8; east x 34.75-37.1, z 8.4-11.5) and three on the steps' ends; on "assassin"
(32.39-32.85) the front rows step 0.6 m back from Vira and the rows behind 0.3 m, **and stay there to the clip's end**.

**The Praetorians** [S]: red tunics, iron helms and armour; sword and shield; bows on the walls. [M] `guardSword`:
`iron_sword` 0.98 and a brown shield (`#734827`, trim `#cbd5e1`), held at the handle's end in fixed fists (no
`gripAtGuard`). in c03 [M], all in the salute (I-197): 36 copies of one template down the avenue; in the hall six full figures of the cast's guard (compacted, drawn only when the lens sees them; the copies' template cost 231 draws a frame whenever one copy was seen): 4 in the aisle
(x 25.9 and 33.1, z 16.2 and 18.6; none at the doors: the draw budget), 2 beside the throne (25.45,7,1.6) and (33.55,7,1.6).

**The young archer** [S]: a boy in his first battle, on the west wall, looses the siege's first arrow; clip 0's P.2
gives him a red cloak. c15: `citadelGuard(11)` + `createArcher({ hand: 'L' })`, a red tunic, iron, **no cloak**; at
crenel x -7 (U-132, U-137); intense (N-27); he draws and looses on the sergeant's "Draw!... Loose!" (VII.7) [D].

**The sergeant** [D]: `citadelGuard(14)`, crest `#d42020`. c15 (-1.0,14,76.7) "To the walls!"; c16 "Brace!", standing
at (35.6,72.3) at the end; c17 "Shields!" [S]. Since the 3-second pass he also shouts "Draw!... Loose!" (VII.7) and "On
the wall! Swords!" (VII.9) in clip 15, "Hold! Hold the gate!" (VII.15) in clip 16 and "Lock shields!" (VII.20) in clip
17 [S]. **Every shout is subtitled** (the user, 2026-12-03). None is in clip 0.

### 4.2 The five lords

All five look authoritative (N-02). From clip 5 on, each has his own cast props again (c04 §11).

| Lord | [S] look | [M]/[S] holds | Mount |
| --- | --- | --- | --- |
| **Ignis**, Qin | grey-green skin, charcoal and red, iron pauldrons; painted face (**stays**: the user on clip 1, 2026-12-03) | a crossbow R, by the stock, upright (N-05, N-09) | — |
| **Vira**, Chu | a deep green robe with a teal stripe; painted face | a potion R, a staff L | — |
| **Florin**, Qi | by day blue and gold, a teal hat, brown hair; woken, a striped linen nightshirt and a striped nightcap (`florinNight`); the third time the same, on the game's pig, saddled | by day his sceptre; the third time the game's `carrot_on_a_stick` held out over the snout | the pig (VI) |
| **Aaron**, Yan | dark skin, a navy cloak | a bow L, held as the skeleton holds it (N-22) | a dire-wolf: the game's wolf, very large, Yan's collar |
| **George**, Jin | white hair and beard; a purple robe under gold-checker armour; a red cape | a staff with a golden light, **R** (the cast) | a white horse |
| **Tusker-Khan**, Jin | a towering piglin; leather and gold plate, golden tusks, a scar; painted face | the game's `golden_axe` R, his arm forward (N-06, N-11) | a great hoglin (in the ride) |

| Clip | Ignis | Vira | Florin | Aaron | George | Tusker | Tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | before the Legion; one bark on "his Redstone Legion", the raise | — | — | — | — | — | [S] (new I.3) |
| 2 | — | on her deck: the staff L, **the potion hidden** (U-141; fix round 01: her right hand points her boats out; no scrap, no toss); the frog sitting at the deck's side | seated: a gold coin R (raised, bitten, laid down), a `feather` quill L; **the sceptre and nightcap set down** | on the rampart: bow L, the dire-wolf **standing** (U-142) | the staff R (he points west with it) | `golden_axe` R in its carry, edge forward; he points east with his free left (U-143) | [M] as built in c02 |
| 3 | on the avenue the five lords walk abreast at the procession's head (fix round 01, 2026-12-04, F-05: Vira, Ignis, Florin in front, Aaron and George a pace behind, Tusker beside George, their people behind); the row (25.7,4,12.6); the gift crossbow (I-191, the draft's I-34 retired) across him in both fists from the avenue on, held out toward the throne at arm's length (1.42 m up, 0.68 m out, its picture turned 25° to B4's lens: fix round 01) at PM (29.5,4,8.9), laid flat on the tribute step at (29.5,5.035,6.6) over 23.75-24.30 and **left there**; his own crossbow hidden; back in the row by about 30.2 | (27.5,4,12.6); the pink regeneration potion R (I-194), offered toward the dais at PM on a straight right arm, forward, a little up and out to her right, the fist at her shoulder's height (the user's note, 2026-12-04: the arm folded up beside her face "looks awkward"; was 1.70 m up by her temple), the bottle 1.6 times the cast's (fix round 01, F-04), and kept; staff L; back in the row by about 38.6 | (29.4,4,12.6); the chest (I-195) carried between his two mariners from the avenue on; sceptre and nightcap hidden; **at the clip's end** bent at (29.95,4,9.6) facing north, the chest on the floor before him, the mariners at (29.3,4,9.7) and (30.6,4,9.7) holding his arms | (31.3,4,12.6); bow L; the silver tray on his R fist (I-200, the draft's I-42 retired) | (33.1,4,12.6); the velvet cushion in both fists (I-201, the draft's I-43 retired), his staff hidden (U-154) | (34.8,4,12.8); axe R | [M] |
| 4 | in the row (25.7,4,12.6); I.14: his fist last (29.65-30.25), his eyes on the emperor, under the oath's line; I.15: second rank, x 29.7 | in the row (27.5,4,12.6); potion hidden (U-157), her right fist to her heart on "one oath!"; I.15: second rank, x 31.15 | held bent by his mariners at the chest, then walked back bent to the row (29.4,4,12.25), 2.3-9.6; his right fist to his heart, still bent; the chest left on the floor (29.95,4,9.06); not in I.15 | presents at the tribute step (28.6,4,7.45); the tray laid on the step (28.55,5,6.75) at 8.85 (U-155) and left there; aside at (27.85,4,8.7); I.15: second rank, x 28.1 | presents at (30.5,4,8.3), the chest behind him; the empty cushion kept (U-156), in his L hand in I.15; I.15: front, x 30.3, bickering with Tusker | at George's side (31.85,4,8.65); the glint and the crumb (I-202; the crumb left on the floor); I.15: front, x 28.9, bickering with George | [S] I.14-I.15 since the 3-second pass; props and places [D] built 2026-12-04 |
| 9 | the war room, at the map; V.5 as approved, the alarm within 2 s of his look up at the light | — | — | — | — | — | [D]; [S] V.5 |
| 10 | — | potion R tucked to her sash 4.05-4.60, staff L; assassins, boats, frogs, each on its word in `vira-rally`, the snap on "Move." (V.6) | `florinNight`, left foot bare (I-102), the ledger from 14.05; the bed; the bell, the chair and ledger, the look under the bed each on its words in `florin-shoe`, out with one foot bare as it ends (V.7) | one look at the light in the **southwest** (V.8: the pillar's true bearing, 3.11); mounts the wolf (2.4) on "Dire-wolves.", the wolves leap on "Ride through the storm." | mounts the white horse (1.68) from a step, staff R, already up as he speaks (V.9) | heaves onto the hoglin (I-106) under George's line; the race out is V.10's first picture | [S] the mounts and, since the 3-second pass, each lord's business under his own line; [D] the rest |
| 11 | crosses the lava with his Legion, then stands with his host | leads the poled boats | crosses by ship, then staggers to the moat in his nightshirt with his left foot bare | leads the wolves through the blizzard | white horse in the west race lane | hoglin in the east race lane, golden axe in his right fist | as built |
| 12 | painted, crossbow | seated in boat 3, potion tucked, staff across her knees | barefoot; topples into the moat (W-32) | on the wolf; `aaron-snow` | the horse | the hoglin | [D] |
| 13 | — | — | `florinPigNight`: carrot on a stick L at the cast's .98, R empty, **both boots on** (U-118); the pig 1.5 | — | the horse | the hoglin | [S] the pig; [D] the rest |
| 16 | on Qin's wall, then inside (I-157); `ignis-burn` | a cup R (I-164), potion hidden, staff L; `vira-remembered` | in bed, eyes half open (`groggy`), then both hands over his head (the arm-gestures cower, B-44); `florin-bed` | bow lowered; `aaron-no` | staff R; `george-go` | axe; `tusker-decide` | [S] lines; since the 3-second pass each look before a line at most 1 s and each act under its words (Ignis turns his back on "Let it burn."; Florin's hands over his head under his line (B-44); Aaron's silence 2.5 s; Jin's look after Tusker's line at most 1 s; VII.12); [D] the rest |
| 19 | with his army at the crowning | — | — | — | with his army | with his army | [S] |
| 20 | the summons; the answers as a montage | | | | | | [S] |
| 21 | reads the summons in his fortress by lava light; `ignis-strongest` | | | | | | [S] |

### 4.3 The realms' people and beasts

| Who | Template, look | Arms | Tag | Source |
| --- | --- | --- | --- | --- |
| The Redstone Legion | `qinSoldier(k)`, charcoal and red; **hair like Steve's, dark, its own colour for each k (7 of them), whole above the even k's cowl (a mantle on the shoulders)** (build-critic round 02, the user on the cast page, 2026-12-03: "Qin soldier doesn't have hair"); Ignis keeps the pillager's bare head (STORY: "a pillager warlord"; the cast index's `bald`); c01: `qinFix` and cols 9-12 full (`qin9`..`qin12`), 96 copies of `qinSoldier(20+k)`; **the soldiers sharing one skin stays** (the user on clip 1, 2026-12-03) | crossbows by the stock, upright | [M] template; [D] counts | c01 |
| Qin handlers | `qin` 0-3, handlers 4-5 | — | [D] | c09 |
| Bog assassins | slate-dark armour; painted face; sheaths (I-97) | daggers | [S]; [D] | c10 |
| Bog archers | hooded, green and brown; painted face; **clip 2 (fix round 01): eight of the cast's one, six at the bows of the long boats and two on Vira's deck a step behind her; second pass: and copies of it (I-181): two standing in each of the fleet's eight more boats, three ranks on her deck (21), two on the south bank (16)** | bows (N-22) | [S]; [M] as built in c02 | c02 |
| Boatmen | `bogBoatman(0..5)` (fix round 01: six, one a boat), sitting amidships, rowing; second pass: eight copies of `bogBoatman(0)` rowing the fleet (I-181) | the game's oars; trident hidden (R11) | [M] as built in c02 | c02 |
| Mariners, scholars | blue and gold; white and cyan; the elder scholar with `filled_map` R | a chest (the sets' at 0.62) between a mariner's fists; spears hidden | [M] as built in c02 | c02 |
| Yan scouts | `yanScout(0..2)` (three), furs | both fists on the reins | [M] as built in c02 | c02 |
| Wei wardens | `jinWarden(k)`: red and leather, spiked iron pauldrons, hair (N-04) | axes | [S] | c02 |
| Villagers, piglin brutes | `jinWarden(3)` at the bellows (a villager), his axe hidden; `piglinBrute(0)` carrying six iron bars on his forearms (I-172), his axe hidden | axes | [S]; [M] as built in c02 | c02 |
| The Zhao rider | on the game's horse, chestnut, 1.68, walking a circle of 2.4 m at 1.5 m/s | the reins | [M] as built in c02 | c02 |
| The Han smith | at his anvil | — | [S] | c02 |
| End-Walkers | `endWalker`, 2.82 m; "ten in the film" (cast index) | `netherite_sword` 1.12, no shield; `gripAtGuard`, wrist fists | [M] | code; c14 |
| Vex-Ahl | `vexAhl`, 3.49 m (3.5 to his horns); cyan-tipped horns, cyan ribs, a dark cape trimmed teal | `netherite_sword` 1.38 ("a long black blade with a glowing cyan edge"), no shield | [M]; [S] | code; c14 |
| Wither cultists | hooded, masked, violet eyes; painted face | glowing staffs; in the siege, fire arrows from the game's bows (B-43); they push the ram on its wheels (B-44) | [S] | c15 |
| c14 host | `HOST`: 36 walkers, 8 cultists, plus 4 full walkers, 2 cultists | | [D] | c14 |
| c15 host | `HOST_SIEGE`: walkers ×8 full, cultists ×3 full, copies | | [D] | c15 |
| c16 at the gate | six pushers of the ram (B-44); bracing men F1-F3, S1-S2; group E massed on the bridge | | [D] | c16 |
| Hosts at the gate | `HOSTS_AT_GATE` (I-115) in c11; `hostsLeave` in c12; c13 Jin and Qi only | | [D] | c11-c13 |

| Beast | What | Size, rider | Tag | Source |
| --- | --- | --- | --- | --- |
| Ravager | the game's: `createRideBeast({ kind: 'ravager' })` (cineRide.js `BEASTS.ravager`: src/mobs.js spawnRavager's boxes, colours and the hide the game paints, `createRavagerTexture`), size 1.2 by default; walks from a route (`ridePath(keys, { horse })`), turns and nods its head (the state's `headYaw`, `headDown`); its seat is the game's riding pose, but nobody rides one ("led out snorting", V.5, as approved: their snorting counts under the proposed rule on animals, 1.1). Before 2026-12-03 the cast page showed the kit's stand-in (`C.beast`) and clips used `gameMob` (no route, no head) | Qin's; clip 1's [gone]; two in c09; `ravagerSit` c12 | [S] Qin's people; [D] | c01, c09, c12 |
| Giant frog | the game's frog, **cold (green) variant** (the cast index, the user's choice), scale 2.4: `createRideBeast({ kind: 'frog' })` (cineRide.js `BEASTS.frog`: src/frogBehavior.js createFrogModel as src/mobs.js spawnFrog draws it, `variant: 'cold'`); **it hops** along its route (`planHops`: crouch 5 frames, a 2.4 m hop 0.6 m high, landing 4 frames), sits on its hands and hind legs; head turns and nods; `parts.tongue` hidden until a scene shows it. **In I.4 it sits at the side of Vira's deck, still, as decoration (the user's review of clip 2, 2026-12-03: "The frog should be just like decoration sitting on the side"; no catch).** In V.6 the frogs leap aboard on Vira's "frogs" | Vira's; ×2 in c10; `frogSquash` c12 | [M] | c02, c10 |
| Dire-wolf | `createRideBeast({ kind: 'wolf', size: 2.4, collar: '#4a5a6a' })` | Aaron; **stands** beside him on the walk in c02, its head turning after the scouts (the film's wolf has no sitting pose; U-142). The scouts' wolves: the same at 1.8, with reins | [M] as built in c02 | c02, c10 |
| Scouts' wolves | the same at 1.8, with reins; the lead's howl (I-179) | Yan's scouts | [M] as built in c02 | c02, c10 |
| Great hoglin | the game's hoglin at 1.25 as a mount: `createRideBeast({ kind: 'hoglin' })` (cineRide.js `BEASTS.hoglin`: src/mobs.js spawnHoglin's boxes, mane, tusks, colours and its painted hide), its back 1.84 m up, no saddle; the rider sits on its mane in the game's riding pose (legs forward over the back: `seatPlan`'s `'forward'` seat), `hands: 'none'` or a fist on the mane; walks and trots from a route (the story: "the hoglin's snorting trot") | Tusker | [M] | c10 |
| White horse | the game's horse, white, 1.68 | George | [S] white; [D] size | c10, c13 |
| Pig | `createRideBeast({ kind: 'pig', size: 1.5 })`, saddled | Florin, VI; under VI.3's line, under the gate as it ends (its trotters are footsteps) | [S] | c13 |
| Slime | size 4 | lands on the jester (III) | [S] | c07 |
| White peacock | the game has none: a chicken at 1.5 (I-69) | the emperor's attempt (III) | [D] | c07 |
| Piglins | ×3 running | Jin | [D] | c10 |

### 4.4 The voices (the sound agent, 2026-12-03; COMMON §10.1)

A character keeps one voice through the movie, and the narrator is one voice through it (film/README.md general
guideline 14). The voices are in `clips/voices.js` `VOICES`; the earlier recordings in
`public/cinema-broken-g4/audio/` are Google Gemini 3.8 Flash TTS through OpenRouter, with the voices of
`src/cinema/broken-blocks/GUIDELINE.md` §5. A character not listed here keeps that voice until an audition
(`clips/voiceAudition.mjs`) for his first new line chooses another, and the choice is written here.

**Confirmed by the user (2026-12-03, B-09):** "1. keep Gemini Charon; 2. keep Gemini Alnilam ... 4. current balance is
good". The narrator is Charon and Ignis is Alnilam for the whole episode; the mix's balance (clip 1's `MIX.levels` and
`duck`) is every clip's. The music's source is being tried (`EP/sound/clip01/music-trial/`).

| Who | Model and voice | Lines | Why (audition: `EP/sound/clip01/audition/`) | Clips |
| --- | --- | --- | --- | --- |
| Narrator | Gemini 3.8 Flash TTS, `Charon` ("a deep-voiced epic storyteller") | every `n-` line, reused | the voice of every narrator line already recorded; clip 1's picture is timed on them. The listening model preferred ElevenLabs v4 `george` (mean 9 of 10 against Charon's 5.7) and found Charon "guttural": a new narrator means re-recording all 44 narrator lines (`n-` ids) under new ids and re-timing every clip, so it is the user's call (SOUND.md, question 1) | all |
| Warlord Ignis | Gemini 3.8 Flash TTS, `Alnilam` ("a stern pillager warlord") | `ignis-bark` (*"Hah!"*, 0.64 s, new) and his recorded lines | his five recorded lines are this voice; the bark kept it (mean 6.7; Seed-TTS 3.0 `hades` 5, ElevenLabs `bill` 6, Gemini 2.5 Pro 3) | 1, 3, 4, 9, 12, 21 |
| The Redstone Legion (a hundred men) | ByteDance Seed-TTS 3.0, six men: `multi_male_{marcus, bruce, russell, ronald, glen, david}_v3_uranus_bigtts`, layered at mix time into the hundred | `legion-grunt-1`-`6` (*"Hut!"*, 0.32-0.49 s each, new) | one clipped syllable, steady pitch (mean 8); Seed Audio 1.5's crowd in one prompt (8.7) holds its shout for 1.04 s, twice the direction, over the narrator's "Legion"; Gemini's six layered 7.3, ElevenLabs' 1.7 | 1, and the Legion's every shout after |
| Old George of Jin | Gemini 3.8 Flash TTS, `Schedar` ("an exasperated old regent") | `george-huff` (*"Hmph!"*, 0.40 s, new, clip 2) and his recorded lines (`george-gift`, `-ate`, `-ride`, `-go`) | the voice of his recorded lines, and the best of the clip 2 audition (`EP/sound/clip02/audition/`): mean 8.7 (Seed-TTS 3.0 `godfather` 7.7, ElevenLabs v4 `bill` 4.7, a blown "pff"); the recording: the listener 10 and 10, "a sharp, closed-mouth indignant nasal huff" | 2, 3, 4, 10-13, 16, 19 |
| Tusker-Khan | Gemini 3.8 Flash TTS, `Zubenelgenubi` ("a towering grunting piglin gold-lord") | `tusker-snort-3` (*"Snrrk!"*, 0.65 s, new, clip 2; written so: his voice snorts best on it) and his recorded lines (`tusker-shiny`, `-you`, `-decide`) | kept: a voice that has recordings keeps it (the brief, B-09). In the clip 2 audition ElevenLabs v4 `adam` scored 9 (a wet pig snort, but 1.4 s), Seed-TTS 3.0 read the letters out (1 of 10), his own voice 4 on "Hrrnk!" and 7.7 on "Snrrk!". The first recording, `tusker-snort`, came out a human "hm-mm" (3 and 4); two more takes with a sharper direction: `tusker-snort-2` (9, but 1.8 s, two snorts) and `tusker-snort-3` (9 and 9, "a short, low, wet pig-like nasal snort"), the one played | 2, 3, 4, 10-13, 16, 19 |
| The giggler (courtier 3, a young lady of the court, on the west side step) | ByteDance Seed-TTS 3.0, `multi_female_emosarah_v3_uranus_bigtts` (the written direction) | `court-giggle` (*"Hee-hee!"*, 0.50 s, new, clip 3, I.9; not subtitled) | the clip 3 audition (`EP/sound/clip03/audition/`, the same take three times, blind): Seed-TTS 3.0 `emosarah` 9.7 (9, 10, 10: "a high, nervous two-note giggle that cuts off abruptly"), Seed-TTS 3.0 `lisaamused` 5.3 (a relaxed snicker), ElevenLabs v4 `lily` 3.7 (a throat clear first, 3.3 s), the plan's Gemini `Leda` 1.3 (a choked gasp). A new speaker: no recordings to keep | 3 |
| The court's front row (three courtiers: two ladies and a gentleman) | Gemini 3.8 Flash TTS, `Aoede`, `Umbriel`, `Despina` (the plan's), layered at mix time (`crowdVoices`, two copies each) | `court-gasp-1`, `-2`, `-3` (*"Hhh!"*, a sharp intake of breath, 0.73, 0.46, 0.41 s, new, clip 3, I.10; not subtitled) | the clip 3 audition, the three layered: Gemini 10 (10, 10, 10: "a clean, unvoiced, startled inward gasp"), Seed-TTS 3.0 `sarah`, `ryan`, `kate` 5 (a nasal sniff), ElevenLabs v4 `jessica`, `brian`, `alice` 2.3 (theatrical, voiced, 1.7 s) | 3, and the court's gasps after |
| The Old Emperor (`oldEmperor`, chapter I; B-16, B-19) | Gemini 3.8 Flash TTS, `Puck` (voice `emperor`, `GUIDELINE.md` §5) | `k-oath` and his laugh (`k-laugh-4`): the takes recorded for the emperor, kept (B-18) | the user (B-19, 2026-12-04): he keeps the voice `emperor` and its takes, so clips 1-4's sound is unchanged | 4 (seen in 3) |
| Young Aurelian (`emperor`, from III.1; B-19) | Gemini 3.8 Flash TTS, `Achird` (voice `young-emperor`, new) | his lines from III.1 on | the user (B-19, 2026-12-04): a voice different from his father's; cast by the sound agent (`clips/voices.js`). B-57 (2026-12-09): clips 8, 11, 13, 15 and 18 had kept his father's takes; they play `k-light-2`, `k-joke-2`, `k-dawn-laugh`, `k-help-2` and `k-why-2` (Achird) | 6 on |
| Old Pell (the beacon keeper, `pell`) | Gemini 3.8 Flash TTS, `Algenib` (`GUIDELINE.md` §5, "an old beacon keeper"); median speaking pitch 120 Hz | `pell-forty`, `pell-shine`, `pell-finally`, `pell-anyone`, `pell-taught` and his wordless hums (`pell-hum-3`, `-4`; retaken in the clip 5 fix round as `pell-hum-5`, directed at his speaking pitch, a slice of 113-126 Hz) | his lines' voice (`GUIDELINE.md` §5); the hum must be his own voice at his own pitch: the clip 5 critic measured `pell-hum-4` at 90 Hz, 4.5 semitones under his speech (A-03) | 5, 9, 13, 15, 18 |

## 5. The light

Each chapter's light lives in `common.js` as `LIGHT_*` with scene keys `SCENE_LIGHT.*`. Only `LIGHT_I` and its keys
exist today (section 7). The rest are drafts [D] whose numbers were measured against stills. COMMON §6 sets the
chapters; where it disagrees with a draft, see 8.4.

| Clip | Look, time | Sun or moon (bearing, elevation) | Declared sources | Names | Tag |
| --- | --- | --- | --- | --- | --- |
| 1 | natural, day | sun [.27,.85,.45]: 149°, 58°; `0xfff0d6`, 3.0; exposure 1.0 | — | `LIGHT_I` (focus [28,4,32]); `SCENE_LIGHT.citadelAir` 120-520, `landAir` 300-680, `realmQin` 90-420 `0xe2c9a8`, `realmChu` 25-160 `0xc8d4d0`, `realmQi` 140-560 `0xd8ecf8`, `realmYan` 110-480 `0xe6edf4`, `realmJin` 100-450 `0xd8dccf`, `qin` 80-420 | [M] exists |
| 2 | natural, day | `LIGHT_I`; Yan `LIGHT_YAN` (paler, bluer sun; white horizon; I-178) | the hearth's fire at Jin (0.25, 4.0, -71.5) declared in `jinKeep` and `forgeWork` (I-174); Yan's white-out in `aaronWatch` 16.80-18.17: the fog near 70 → 10 m, far 380 → 30 m (I-177); Chu's water near black (I-180; fix round 01) | `SCENE_LIGHT` `chu`, `chuWide`, `qi`, `qiWide`, `yan`, `jin`, `jinWide` | [M] as built in c02 |
| 3 | natural, day | `LIGHT_I` (sun 149°, 58°) | the emerald lamp (I-199, the draft's I-38 retired) declared in the emperor's four shots (`throne`, `emperorMostly`, `emperorLeans`, `emperorWince`); every close shot `expose: true` with the marble's warm bounce (`#f2c8a8`, 0.5; 0.4 on the throne): the lords face north, away from the sun | `SCENE_LIGHT.avenue` 110-480 (focus [29.5,4,45], shadow 60), `hall` 90-420 (focus [29.5,4,8], shadow 30) | [M] |
| 4 | natural, day | `LIGHT_I` | the emerald lamp (I-199) in the emperor's two shots, as clip 3 | `SCENE_LIGHT.hall`, `avenue` (clip 3's) | [D] built |
| 5 | natural, afternoon → sunset (II.4 blended frame by frame over `sunDown` and `lampsPan`, B-14) | `LIGHT_II` [-0.965,0.259,0.034]: 268°, 15°, `0xffd49a` 2.6 → `LIGHT_II_DUSK` [-0.977,0.052,-0.208]: 282°, 3°, exposure .85 | Pell's lantern (-79.0,33.9,-74.2) `#ffa444` | `peak` 200-640, `peakDusk` 160-560 (focus [-82,44,-82]) | [D] |
| 6-7 | natural, afternoon | `LIGHT_III` [-0.579,0.574,0.579]: 225°, 35° | — | `garden` 120-480; `hall7` focus [29.5,4,6], 120-480 | [D] |
| 8 | natural, after sunset | `LIGHT_IV`: an afterglow at 310°, 5°, deep blue | hall lanterns, the emerald, portico torches (the herald's torch went with IV.5, cut) | `hall8` 60-260 | [D] (COMMON: "interior", 8.4) |
| 9 | natural, night | `MOON` [0.871,0.375,0.317]: 110°, 22°, declared `{ kind: 'moon', dir: MOON }`, `NATURAL_TIMES.night` | torch; lantern; the basin [-81.5,46.0,-81.5] 14; the pillar's foot [-81.5,47.5,-81.5] 16; war-room lantern [-82.6,11.4,-7.4], window [-84.0,11.5,-9.9]; Qin lava [-95,4.6,9.5] 120; Qin's gatehouse beacon [-83.5,21.2,-7.5] | `LIGHT_V`; `peak9` 80-300, `chain9` 160-420, `qin9` 60-260 | [D] |
| 10 | natural, night | `LIGHT_V` | per realm; Chu's beacon [-63.5,18.5,39.5]; George's staff gem | `chu10` (fog `#1a2a2a` 40-180), `qi10` 60-300, `yan10` 30-300, `jin10` 60-260 | [D] |
| 11 | night → dawn | `LIGHT_V`; then `LIGHT_DAWN` [.815,.105,.570]: 125°, 6°, `0xffc078` 2.4, exposure 1.05 | the Great pillar lamp [-81.5,60,-81.5] `0xfff2c8` 40 (far lenses); lighthouse [114,20,26] 60 | `gateDawn` 90-420 (focus [24,4,84]); bounce .8 | [D] |
| 12 | natural, morning | `LIGHT_DAWN` | — | `gateDawn` | [D] |
| 13 | night (clouded) → pale dawn → overcast | `LIGHT_V_CLOUD` (moonI .9, clouds .85, top `0x0a1426`); `LIGHT_PALE` 115°, 10°; `LIGHT_GREY` overcast | Pell's torch | `gatePale` 90-380, `gateGrey` 50-260; `BOUNCE_GREY` | [D] (COMMON: "dusk", 8.4) |
| 14 | natural, sunset | `LIGHT_ASH` [-.993,.070,.104]: 264°, 4°, `0xff8a5c` 1.5, exposure 1.12, clouds .7 `0x5a4a5e` | braziers 10; the great brazier 16; crying obsidian lamps `0x9326ed`; the Door's lamp [-84,9.5,110] `0x9333ea` 0→30 from 27.30 | `ash` 30-200 (focus [-84,4,104]); `BOUNCE_ASH` `#9a908c` | [D] |
| 15 | dusk (A-B) → siege night (from C1) | `LIGHT_DUSK15` [-.997,.035,.070]: 266°, 2°, 1.2; then `LIGHT_SIEGE` (`LIGHT_V_CLOUD` with moonI .6, clouds .9, cloud `0x3a2a24`, horizon `0x5a2a1a`, glow `0xff7a40`, fog `0x2a2224`) | wall torches `0xffb060` 3; bridge and tower lanterns [25.5,5.5,80.5], [33.5,5.5,80.5], [22.5,10.5,79.5], [36.5,10.5,79.5] `0xffa444` 3; burning roofs [16,17.5,63] and [0,16.5,62] `0xff7a30` 40 (from C5); fireballs; crystals `0xb85aff`; the signal brazier [32.6,15.4,76.5]; Pell's torch; the basin [-81.5,45.5,-81.5]; the pillar [-81.5,47,-81.5]; at most four at once | `dusk15` 40-260 (focus [-10,4,90]); `siege` 30-240 (focus [10,10,72]); `BOUNCE_STONE` `#8a847c` .6; `BOUNCE_FIRE` `#a0684a` .55 | [D] |
| 16 | natural, night | realms on `LIGHT_V` without their beacons; the Citadel on `LIGHT_SIEGE` | `pillarLight(stage, eye, E)` with E .12 | — | [D] |
| 17 | [S] night: the moon behind smoke, torches, burning roofs, violet blinks, Vex-Ahl's cyan, the white pillar | as clip 15's siege | as clip 15's at the gate (torches, lanterns, roofs, brazier) | `LIGHT_SIEGE` | [S]; names [D] |
| 18 | [S] the last hour before dawn; the beacon the only light; the city burning below; it ends on Pell seated on his bench by the fire (B-50) under chapter VIII's card (the grey dawn moved to VIII.1, clip 19) | — | the basin, the pillar | — | [S] |
| 19 | [S] the first grey of dawn on the summit, the beacon sinking to embers and its pillar going out (VIII.1, from VII.29); then dawn over the ruins | — | the beacon's embers | — | [S] |
| 20 | [S] the Eastern Keep's hall: small windows, a few candles | — | candles, windows | — | [S] |
| 21 | [S] Ignis's fortress by lava light; the map; end cards | — | Qin's lava | — | [S] |
| 0 | the siege night, as 15-17 | `LIGHT_SIEGE` | as 15-16 | — | [D] |

- **Chapter rows of COMMON §6:** I day, sun 149° 58°; II west, 15°; III south-west, 35°; IV "interior"; V night with
  sources; VI "natural night, then dusk, then overcast"; VII "natural night with sources; backlitFire or siegeNight
  only where flames stand behind"; VIII overcast, day, interior.
- **Two named looks to avoid:** `siegeNight` does not exist in `cineLook.js` (its looks are natural, goldenHour,
  pinkDusk, duskSmoke, backlitFire, blueNight, overcastBattle, neutral). `backlitFire` only in wides and mediums.

## 6. The joins

The first and last shots here are the drafts' [D]. What the story fixes for the next clip is [S].

### 6.1 Clip by clip

| Clip | First shot | Last shot | The next clip picks up | Tag |
| --- | --- | --- | --- | --- |
| 1 | S01 `citadelHigh`, a flight over the Citadel (a fade from black, 1.0 s; its first words at 1.10) | S14 `legionRaise` run on: the four front-rank crossbowmen from 0.6 m above the sand, their crossbows raised against the sky, a push of 8% a second; the clip ends at 28.867, **1.36 s after `n-five-qin`'s recording (1.77 s after its last word), its silent end** (no meaningful sound after the line: the grunt and the clack of the raise, 26.38-26.40, are inside it; as recorded, the silent end is 1.354 s), with no fade: a straight cut into clip 2 (the fade-out of round 02's fix was taken out on 2026-12-03 under the user's rule that the clips join with no gap, `film/README.md` "Making a movie clip by clip"; COMMON §10.4) | clip 2 opens in Chu on a straight cut, with no fade from black, and its silent start may be **at most 1.64 s** (film/README.md guideline 13, "Across a cut between clips"); it starts `n-five-chu` at 0.60 s, so the gap across the cut is **1.96 s** | [S] |
| 2 | C1 `chuMarsh` high over Chu's basin from its north-east shore (-44.0, 13.5, 30.5)→(-69.5, 4.6, 47.0), moving in, Vira's host rowing out (fix round 01, second pass: the fleet and the ranks), a straight cut from clip 1 (no fade); `n-five-chu` at 0.60 | J5 `pointApart` from the south-east of Jin's steps (13.9, 6.95, -71.4)→(10.0, 7.45, -76.4) (fix round 01); ends 1.08 s after Tusker's snort (27.85), a straight cut (no fade): clip 3's first meaningful sound within 1.92 s | the lords leave for the Citadel | [M] as built in c02 |
| 3 | A1 `avenueHigh` high over the avenue behind the procession (32.6,13.2,73)→(32.1,12.2,69), looking at (29.5,4.6,46)→(29.5,4.8,42.5), fov 46→45; a straight cut from clip 2 (no fade); `n-oath` at 0.50 (its silent start 0.50 s, within the 1.91 s clip 2 leaves) | D6 `emperorWince` from 46.267 (frame 1388, two frames after the chest's knock; fix round 01, 2026-12-04, was 46.900): frameFor on the emperor and Vesper from the floor (28.16,8.34,7.58)→ his face (29.66,8.28,2.11), fov 28, a slow push, his wince from D6's first frame, landing at 46.43, after the knock (the critic's sound review, A-01); the clip ends at 47.800, **1.05 s after the chest's jingle (46.75), its silent end**: clip 4 may open with at most 1.95 s before its first meaningful sound | the crossbow laid flat on the tribute step at (29.5,5.035,6.6); the chest on the floor before Florin, about (29.95,4.0,9.05); Florin bent double, held by the mariners at (29.3,9.7) and (30.4,10.2); Ignis and Vira back in the row; the court stepped back (it stays so); Aaron with the tray, George with the cushion, Tusker beside them, waiting | [M] |
| 4 | E1 in the hall (built: Aaron walking past the held Florin on frame 0; the first word 1.87 s in) | I.15: George and Tusker bickering down the avenue, one picture of 2.9 s (the draft's H5 on Bram is gone: his unease plays under the oath, I.14); built: the bickering ends 0.25 s before the cut | chapter II's card over the summit, `n-beacons` within 3 s of the bickering (clip 5 may open with up to 2.75 s before its first sound). From clip 5 on: Ignis's own crossbow, George's staff, Vira's cast potion, Florin's sceptre | [S] the end; [D] the rest |
| 5 | the card over the summit; Pell polishing in the afternoon (built, longer cut: 39.4 s, the card over the beacon on its tower, its hut and the chain of relay towers (I-209) to the specks, Pell up the ladder (I-218) and round the glass, polishing, his breath on the glass's top and his grin; the silent start 2.30 s) | Pell at sunset on his bench (I-206), five pictures to 39.4 s: the sun down, the Citadel's lamps as far lights (I-219; no Citadel block is in any lens), the look along the chain, the wish, the shame; the feast's music and laughter carrying the cut (built: see clip 5's `R/BUILD.md` for the silent end) | the beacon unlit; Pell's cloth (I-207); III.1's line starts at once | [S] |
| 6 | the garden | Selene's entrance | the crown over the emperor's eye | [D] |
| 7 | the hall | the attempts; "not funny" | Selene on her seat, the circlet straight; Bram clean, unarmed | [D] |
| 8 | the hall at night | IV.4: Bram's bow and Vesper's smile, at most 1.2 s after "Light it!" (IV.5 is cut) | chapter V's card over the herald's torch on the path, `n-lit` within 3 s of "Light it!"; the sealed order in his fist | [S] |
| 9 | the card over the herald's climb | E6 at Qin, the roar (-77.6,5.75,8.4)→(-80,5.6,7.2) | the pillar lit; every realm's tower awake (`CHAIN_TIMES`) | [D] |
| 10 | Chu | J4 on Jin's gate at 41.0 | the riders out: George and Tusker's race carries straight on into V.10's line (V.9) | [D]; [S] the race |
| 11 | the night ride | the court on the walk at dawn | the hosts at the gate | [D] |
| 12 | the walk | V.21: the emperor and Selene in one picture, then Bram on the wall under chapter VI's card, at most 3 s after Vira's line (the draft's E5 on the peak is gone) | the hosts gone; VI.1's line starts on the cut | [S] the end; [D] the rest |
| 13 | night, Pell, under `n-again` | E3 Pell (-76.8,45.6,-76.6)→(-79.6,45.2,-79.6), as VI.5's line ends | fewer each time; then no one; chapter VII's card at once | [D]; [S] the timing |
| 14 | the card over the Ashen March at sunset | VII.5: Ilian's look and Mordrek's back, at most 2.5 s after the host has gone (the draft's E4 at 56.0) | the host marching on the Citadel; the alarm bells (VII.6) at once | [S] the timing; [D] the rest |
| 15 | dusk on the south wall | F5 Pell (-77.0,45.85,-77.0)→(-79.6,45.75,-79.75), `pell-anyone`, a fade | the beacon burning; the Citadel fighting | [D] |
| 16 | A1 Ignis on Qin's wall (-90.3,15.7,-4.9)→(-87.14,27.29,-32.39) | G6, the gate bursting (29.5,5.0,66.5)→(29.5,6.0,76.0), F1416-1497 (47.200-49.900) | 6.3; the pour-through and "Shields!" within 3 s of the burst (VII.16) | [D] |

### 6.2 What clips 17-21 and 0 inherit

| Clip | Inherits | From | Tag |
| --- | --- | --- | --- |
| 17 | The gate burst open; the End-Walkers pour through. The Praetorians' shield line in the passage. Bram in the passage, armed (golden sword, red shield), head level. The emperor last seen at the parapet over the gate, the crown crooked, the sceptre gone. Houses A and B burning; the signal brazier lit; the pillar lit. Selene and Valen in the palace; Vesper. About a hundred Praetorians. Since the 3-second pass: the sergeant's "Lock shields!" (VII.20); Vesper's `g-emeralds` (VII.18, kept); Bram's `b-oath` as he rises in the duel; `n-bram-fell` after his fall (VII.22); the melee and the duel at their approved length | c15, c16 §11; STORY l.1229-1250; `STORY-3S-PASS.md` | [S]; marks [D] |
| 17 | **No stair from the walk** (W-28): "the emperor stumbling down the gatehouse stair" needs a way down (an invention with a W-row) or a restaging; since B-44 the story says only "comes running down from the gatehouse" | c11 W-28 | [M] |
| 18 | The emperor with Valen and Selene, from the avenue to the summit's path (W-21: no path in the world; c09's draft route). Pell at the summit with his torch, sad (N-29); the basin's fire; the pillar. It ends on Pell sitting under chapter VIII's card; the dawn is clip 19's | c09, c13, c15 | [S]; [D] marks |
| 19 | It opens on the summit at the first grey of dawn, the beacon going out (VIII.1). Bram's body under the arch, face down, his sword in hand and his own cape across his back (B-50: no cape laid over him); the gate broken; the ruins; the blackened crown in the ash on the summit (it must reach Ilian); Ignis, George, Tusker with their armies | c17, c18 | [S] |
| 20 | Ilian crowned; the convoy at the Eastern Keep (no east road, W-30) | c19 | [S] |
| 21 | the summons sent to each lord. VIII.10 is cards only (the moral, "Next time"), then the end titles, which are exempt from the 3-second rule (the user) | c20; STORY VIII.10 | [S] |
| 0 | the siege night's light and look as 15-17 show it; every moment sharp; no black body within 1 m of the lens. P.1-P.7 in the approved order with one spoken line (`k-help`) and no shouts; the cut to black on Bram's landing; the title at most 1.8 s | BARS; STORY P.1-P.7 | [S] |

### 6.3 Clip 16's end state (the gate), for clip 17 and clip 0 [D]

*(Built: clip 16 round 02, 2026-12-08, measured on the bundle at 46.7 s; place coordinates of the Citadel. It replaces the draft
of the plan: the sergeant braces with the others and is thrown too, B-44's "the men bracing it are thrown".)*
- **The gate:** both leaves open 84 degrees inward (`clip16/gate.js` `OPEN`), at rest after a damped rebound, the game's
  `destroy_stage` cracks at their last stage on both. The west leaf's split is shown by its cracks only. The bar lies in two
  halves on the passage floor, thrown inward about a second after the fourth blow.
- **Five men down and alive,** each on his back, thrown about 3.7 m back across the passage, his head toward the city
  (north): man0 (27.0, 74.2), man1 (28.0, 74.2), man2 (29.95, 74.2), man3 (31.2, 74.2), the sergeant (32.0, 74.2).
  Their boards and swords are still in their hands, and they may rise in clip 17. Nobody of the gate's guard is on his feet.
- **The ram:** its middle at z 80.05, in the gateway, its head about 2 m into the passage, the leaves open round it.
- **The pushers:** four cultists behind it, facing the gate: (29.0, 83.5), (30.0, 83.5), (28.25, 82.97), (30.75, 82.97).
  The horde (group E) is massed on the bridge and the road behind them.
- **The Great Beacon and its chain** (B-47) burn on: clip 9's 25 relay towers (`common.js` `relayChain`).

### 6.3b Clip 17's end state (the gate, the forum), for clip 18 and clip 0 [D]

*(Built: clip 17 round 02, 2026-12-09, from its code (`clips/clip17.js`); place coordinates of the Citadel. Round 01's places
are replaced: the line and the duel moved to the passage's inner mouth (the user's notes of 2026-12-08), not yet approved.)*
- **Vex-Ahl holds his long blade in his LEFT hand** from VII.20 on (the sword-fight test's raider: both blades on the
  lens's side; `S/STORY.md` note of 2026-12-08); the End-Walkers who fight at the line hold theirs in the left too. He walks
  north up the avenue, at about (29.7, 56.5) at the end of the clip, the horde running past him.
- **Bram lies face down in front of the arch**, at the passage's inner mouth (feet about (29.7, 69.1), head (31.3, 69.0), his
  head to the east), his golden sword still in his hand, his red board shattered (its pieces on the stones west of him).
- **The gate's men are all down:** man0 cut down at (26.5, 70.7), his head to the south; man1 and man2 north of the cross
  street at (26.3, 65.6) and (34.6, 65.2); man3 (the young Praetorian) and the sergeant thrown by the sweep, at (30.7, 67.7)
  and (32.8, 67.9), their heads to the north. Three End-Walkers lie there: walker1 in the gate's mouth (28.3, 75.0 to 77.2),
  walker5 by the west tower (26.7, 72.9), walker2 east of the line (34.9 to 37.1, 71.4).
- **The emperor, Valen and Selene** ran north up the avenue (z 54 at 14.6 s); Bram's "I'll hold the gate!" was the last he
  saw of them.
- **Vesper** kneels at the foot of the throne dais's steps (29.3, 8.15), two emeralds in his hands, the rest spilled on the
  first step and the forum floor; an End-Walker stands over him from the south (28.95, 10.75). The chest is gone (burst).

### 6.4 What clip 0 takes

| Moment | From | Frames | Tag |
| --- | --- | --- | --- |
| P.1 the gate bursts | c16 G6 (with G5 before it for the bar's split) | F1416-1497 (G5 F1371-1416) | [D] |
| P.2 the young archer on the wall | c15 B1-B4 (STORY: "the corner of the west wall", "a red cloak"; U-132, U-137); without the sergeant's shout | F189-378 | [D] |
| P.3 fire edged in violet | c15 C3-C5 | F597-702 | [D] |
| P.4 the emperor clutching the parapet, the crown crooked | c15 E1 | F1011-1095 | [D] |
| P.5 the giant's sweep into two locked shields | **must come from clip 17** (VII.20), from the sweep on: the sergeant's "Lock shields!" is not in clip 0 | — | [S] |
| P.6 the commander's shield shatters, he is thrown; the cut to black as he lands | **must come from clip 17** (VII.21) | — | [S] |
| P.7 the title at once, at most 1.8 s (the user); then clip 1, whose narrator begins at 1.10 s: under 3 s from Bram's landing | its own | — | [S] |

Clip 0 plays on its own clock, under `LIGHT_SIEGE` (c16 §11).

## 7. The shared code promised

`clips/common.js` today exports only clip 1's helpers. Every other row was **promised by a draft plan** (§6.6 or §11)
and does not exist: the clip that is re-planned decides whether to keep it [D].

### 7.1 What exists today [M]

| Name | What it does |
| --- | --- |
| `FPS`, `G0` (4), `RANGES`, `RANGES_PACKED` | the frame rate, the ground's height; each place's own ground and two rings of far hills (`RANGES.qin` ...), the packed world's four ranges (3.0) |
| `buildWorld({ keep = null, merge = true, layout = 'apart', places = null })` | the world, the places far apart (3.0; `layout: 'packed'` or `?layout=packed`: the old square), only `places` if given, its far chunks cut to `keep` and merged (no `extra` yet); returns `horizons` too |
| `PLACES`, `placeAt(place, x, z)` / `placeAt(place, [x, y, z])`, `siteOf(x, z)` | the places, a mark in its place's own coordinates moved into the world, the place of a world point (from `brokenSetsGemini4.js`) |
| `placeHorizons(stage, places)` | each place's ground, hills, clouds and Qi's sea (`claudeStage.js` `ringHills`, `groundAround`) |
| `seaPlane(stage, { color = 0x2f5aa8 })` | I-01, the packed world only |
| `LIGHT_I`, `SCENE_LIGHT` (`citadelAir`, `landAir`, `realmQin`, `realmChu`, `realmQi`, `realmYan`, `realmJin`, `qin`, `ashenMarch`, `eastKeep`: each with its `place` and its focus in that place's coordinates), `lightOf(key, layout)`, `applyLight(stage, L, key)` | the day light and its scene keys; the focus is moved to its place |
| `window.__scenery` (`siteOf`, `placeOfShot`, `nameOf`, `layout`) | for `check-film-scenery.mjs`'s `elsewhere` |
| `makeFigure(id, k, { faces, name })` | a cast figure |
| `gameMob(stage, type, { at, yaw, opts })` | a game mob through `MobManager` |
| `chapterCard(ink, t, { at, len, en, zh, fade, band })` | I-04 |
| `REALM_FLAGS`, `realmFlag(scene, realm, middle, { yaw, h: 4, w: 1.8 })`, `poleFlag(scene, realm, at, { yaw, h: 6, w: 3 })` | I-03 |
| `mist(scene, [x0,z0,x1,z1], layers)` | I-06 |
| `swallows(scene, centres, n = 5)` | I-02 |
| `offLens(list, c, r = 2.6)` | keeps copies off a lens |

### 7.2 Promised by the drafts [D]

| Name | What it does | Defined by | Used by |
| --- | --- | --- | --- |
| `buildWorld({ keep, extra })` | `extra`: `[x, y, z, blockName]` placed before meshing | c02 | 9, 13, 15, 16, 18 |
| `waterTint(scene, { color, opacity })` | Chu's dark water | c02 | 10 |
| `blownSnow(scene, { n, box, wind, fall })` | I-27 | c02 | 10 |
| `showChunks(chunkMeshes, keep)` | — | c02 | — |
| `sitBeast(beast, amount)` | I-28, a ride beast sitting | c02 | 10 |
| `HALL` | the hall's marks (3.2). **c03 kept them in `clip03.js`** (`PM`, `PMF`, `ROW`, `EMPEROR`, `VESPER`, `BRAM`, `HERALD`, `GIGGLER`), not in `common.js`: 3.2 has the numbers | c03 | 4, 7, 8 |
| `gameParticles(scene, kind, {...})` | the draft's I-35. **c03 drew its curl of smoke itself** (I-192, `PUFFS` in `clip03.js`): no common helper | c03 | 4 |
| `itemPicture(name, size)`, `courtTemplate(k)`, `guardTemplate(pose)`, `emeraldLamp(scene)` | **c03 used** `createMinecraftSword(null, item, ...)` for item pictures and made the court's and guards' templates in `clip03.js` (`COURT_TPL`, `SALUTE_TPL`); the emerald's light is a declared source (I-199), nothing drawn | c03 | 4, 7, 8 |
| `trayProp()`, `cushionProp()`, `goldCrumb` | **made by c03** (I-200, I-201: `TRAY`, `CUSHION`, `trayOn`, `cushionAt` in `clip03.js`; clip 4 copies them, or they move to `common.js`); the crumb is c04's (I-202, `CRUMB` and `GLINT` in `clip04.js`; the draft's I-44 retired); clip 4 copies the tray and the cushion into `clip04.js` (common.js unchanged). (B-15, 2026-12-04: the tray is now built once in `common.js`, `silverTray` and `trayBefore` (added), and both clips use it: 0.76 x 0.56 m with a rim and two handles, the game's water and ice; Aaron carries it in both fists by its handles, `trayOn` and `AARON_TRAY` are gone) | c03, c04 | 4 |
| `GATE` with `outWalk(t)`; copy poses `beat`, `cheer` | I-46, I-50 | c04 | 7 |
| `LIGHT_II`, `LIGHT_II_DUSK`, `SCENE_LIGHT.peak`, `.peakDusk` | chapter II | c05 | — |
| `PEAK` | the summit's marks | c05 | 9, 13, 15, 18 |
| `BEACONS` | each realm's tower (Qi marked hidden) | c05 | 9, 13, 15, 18 |
| `clothProp()`, `benchProp()`, `lampGlows(scene, points, times)` | I-51, I-52, I-54 | c05 | — |
| `LIGHT_III`, `SCENE_LIGHT.garden` | chapter III | c06 | 7 |
| `GARDEN` (`rimAt(b)`, `ringAt(b, t)`); `feastTable(scene, box)`; `lute()`, `pipe()`, `handDrum()`; copy poses `ringDance`, `courtTurns`, `whisper` | I-56, I-57, I-58, I-63 | c06 | 7 |
| HALL additions (`SELENE_SEAT`, `EMPEROR_UP`, `SELENE_UP`, the circlet's place (28.6,5.03,6.62)); `seleneSeat(scene)` | I-65 | c07 | 8, 11 |
| GATE additions (the hinges, `BRAM_GATE7`, `hangGateLeaves(scene, { open })` with the bar) | I-66 | c07 | 13, 15, 16, 17, 0 |
| `GARDEN.COUCH`, `peacock()`, `slimeHop(t, hops)`; copy poses `applaud`, `cheer`, `gasp`, `murmur`, `laughNervous`, `stepAside`, `pushLeaf`; `SCENE_LIGHT.hall7` | I-69, I-72 | c07 | — |
| `LIGHT_IV`, `SCENE_LIGHT.hall8`, `hallLights(scene, { herald })`, `porticoTorches(scene)`, `sealedOrder(hand)`, `heraldTorch(fig, { lit })` | I-77, I-79, I-80 | c08 | 9, 13, 15 (`heraldTorch`) |
| `LIGHT_V` with `MOON`; `SCENE_LIGHT.peak9`, `.chain9`, `.qin9` | chapter V's night | c09 | 10-13, 15-18 |
| `CLIP9_EXTRA` (the path W-21, the ladder W-22, the war room W-23) | blocks for `buildWorld({ extra })` | c09 | 13, 15, 18 (path, ladder) |
| `doorLeaf(scene, cell, { texture: 'spruce_door', hinge: 'W', opens: 'in' })`, `nightcapFor(fig, colours)` | I-84, I-85 | c09 | 16 (`doorLeaf` for Qin's door) |
| `basinFire(scene, ring, { from, t0 })`, `beaconBeam(scene, at, { t0, grow: .5 })` | I-87, I-88 | c09 | 10-13, 15, 18 |
| `wakeChain(scene, CHAIN_TIMES, { offset = 0 })`, `CHAIN_TIMES = { qin: 37.60, jin: 40.00, chu: 42.50, yan: 43.30, qi: 44.10 }` | I-89 | c09 | 10, 16 |
| `alarmBar(scene, at)`, `leadLine(from, to)` | I-91, I-92 | c09 | — |
| `CLIP10_EXTRA` (the drift, W-26) | — | c10 | — |
| `florinBed(scene)` | I-98, the bed | c10 | 16 (VII.12) |
| `sheathFor(fig, side)`, `ledgerPages(scene, at, t0)`, `roomChair`, `deskUnderWindow` | I-97, I-101, I-99, I-100 | c10 | — |
| `barefootLeft(fig)` | I-102 | c10 | 11, 12 (c13 puts both boots on) |
| `hoglinMount({ size: 1.25 })` | I-106: seat 1.84 m, no saddle | c10 | 11-13 |
| `LIGHT_DAWN`, `SCENE_LIGHT.gateDawn` | I-108 | c11 | 12 |
| `GATE_WALK`, `gateSeats(scene)`, `lapRobe(seat, wool)` | I-109, I-110 | c11 | 12, 13 |
| `cocoaCup(fig)`, `steam(scene, from)`, `cocoaPot(hand)` | I-111, I-112/I-114, I-113 | c11 | 12, 13 |
| `HOSTS_AT_GATE`, `hostsAtGate(stage, { only, onePerHost })` | I-115 | c11 | 12, 13 |
| `shipAt(scene, at, { sail })` | I-117 | c11 | — |
| `ravagerSit(mob, k)`, `frogSquash(mob, k)` | I-119 | c12 | — |
| `looseWolf(stage, { size })`, `drip(scene, fig, t0, t1)`, `hostsLeave(hosts, t0)` | I-120, I-122, I-125 | c12 | — |
| `LIGHT_PALE`, `LIGHT_GREY`, `LIGHT_V_CLOUD`, `SCENE_LIGHT.gatePale`, `.gateGrey` | I-126 | c13 | 15 (`LIGHT_V_CLOUD` under `LIGHT_SIEGE`) |
| `florinOnPigNight()` → `{ fig, pig, mount }` | I-127 | c13 | — |
| `foldedRobe(seat, wool)`, `sitOnFloor(fig, { knees })` | I-129, I-130 | c13 | 15, 18 (`sitOnFloor`) |
| `LIGHT_ASH`, `SCENE_LIGHT.ash`, `BOUNCE_ASH`, `groundPlaneColour(stage, hex)` | I-132 | c14 | 15 |
| `portalSheet(scene, { x: [-87,-80], y: [5,14], z: 110.5, t0 })` | I-133 | c14 | — |
| `flintStrike(scene, fist, t, { fire })` | I-134 | c14 | — |
| `brazierAt`, `greyBanner` | I-135 | c14 | — |
| `marenAsh()`, `ilianOlder()` | I-136 | c14 | 19, 20 |
| `HOST`, `hostOut(stage, HOST)` | I-138 | c14 | 15 |
| `LIGHT_DUSK15`, `SCENE_LIGHT.dusk15`, `LIGHT_SIEGE`, `SCENE_LIGHT.siege`, `BOUNCE_STONE`, `BOUNCE_FIRE` | I-142, I-143 | c15 | 16, 17, 18, 0 |
| `wallTorches(stage, cells)` | I-144 | c15 | 16, 17, 0 |
| `ram(scene, { at, heading })` with `.haul(τ)`, `.swing(τ, blows)` | I-145 | c15 | 16, 17, 0 |
| `HOST_SIEGE`, `hostSiege` | I-146 | c15 | 16, 17, 0 |
| `blink(fig, τ0, { from, to })` | I-147 | c15 | 16, 17, 18 |
| `signalBrazier` | I-150 | c15 | 17 |
| `beaconBeam` `grow` | I-152 | c15 | 16, 18 |
| `roofFire(stage, at, τ0)` | I-153 | c15 | 16, 17, 0 |
| `oneEye(fig, side, { from, to, lid })`, `quiltOver(bed, fig, keys)` | I-158, I-159 | c16 | — |
| `pillarLight(stage, eye, E)` | I-161 | c16 | — |
| `gateDamage(leaves, bar, blows)`, `gateBurst(leaves, men, { at })` | I-162, I-163 | c16 | 17, 0 |
| `qinDoor` in `buildWorld({ extra })` | I-157 | c16 | 21 |

`clips/INVENTIONS.md` holds clip 1's rows (I-01 to I-13; I-10 among them) and clip 2's (I-165 to I-179, 2026-12-03). The drafts' rows (I-21 to I-164)
are in their plans, not in the file.

## 8. Numbers, lines and contradictions

*(2026-12-03: CONTINUITY now follows `STORY.md` after the 3-second pass and its revision to the widened rule
(`STORY-3S-PASS.md`; `film/README.md`, general guideline 13). Rows changed for it: 0.3, 0.6, 1.1, 1.2 (R7), 1.3, 1.4, 3.1,
3.7, 3.11, 3.12, 3.14, 3.15, 3.16 (W-1, W-27), 4.1, 4.2, 4.3, 5, 6.1, 6.2, 6.4, 8.1, 8.2, 8.3, 8.5. The user's answers
on clip 1 (2026-12-03) are in 1.2 (R7), 3.1, 3.12, 3.16 (W-1), 4.2, 4.3, 8.2 and 8.5. The pass took no I-, U- or
W-number.)*

### 8.1 The next free numbers

- **I-225, U-163, W-44.** (Clip 6's opening, 2026-12-04 (B-16, B-17, B-20), took I-220..I-224 (I-222 deleted by B-20) and U-161, U-162; no W.) (Clip 5's fix round, 2026-12-04, took no new I, U or W; it changed I-206 and I-219.) (Clip 5's longer cut (B-14), 2026-12-04, took I-218 and I-219; no new U or W.) (Clip 6's build, 2026-12-04, took I-210..I-217 and U-158..U-160; no W.) (Clip 5's build, 2026-12-04, took I-206..I-209; no new U or W.) (Clip 4's build, 2026-12-04, took I-202..I-205 and U-155..U-157.) (Clip 2's build, 2026-12-03, took I-165..I-179 and U-141..U-143. U-1 is answered: the walls stay grey.
  Clip 3's build, 2026-12-03, took I-190..I-201 and U-150..U-154, and left I-182..I-189 and U-144..U-149 for clip 2's
  fix round.)
- Taken so far (drafts included): c01 I-01..I-13, U-1..U-7, W-1..W-3 (in COMMON); c02 U-21..U-30, W-4..W-7 (I from
  I-21); c03 U-31..U-38, U-41, W-8..W-10; c04 U-39..U-43; c05 U-44..U-49, W-9..W-14 (collision); c06 U-50..U-59,
  W-15..W-17; c07 U-60..U-69, W-18..W-20; c08 U-70..U-79; c09 I-83..I-93, U-80..U-91, W-21..W-24; c10 U-92..U-103,
  W-25..W-27; c11 U-104..U-110, W-28..W-31; c12 U-111..U-116, W-32..W-33; c13 U-117..U-123, W-34..W-35; c14
  I-132..I-141, U-124..U-131, W-36..W-38; c15 I-142..I-156, U-132..U-137, W-39, W-42, W-43; c16 I-157..I-164,
  U-138..U-140, W-40, W-41; **c02 (2026-12-03 rebuild) I-165..I-179, U-141..U-143; its fix round 01 I-180, I-181**; **c03 (2026-12-03 rebuild) I-190..I-201, U-150..U-154** (its drafts' I-34, I-35, I-37, I-38, I-42, I-43 retired; U-31..U-38 kept where cited) (its drafts' U-21..U-30 kept where cited; no W).
- A re-planned clip keeps its W-rows (they are world facts) and may retire its I- and U-numbers. A retired number is
  not used again.

### 8.2 The lines still to record

Voices live in `public/cinema-broken-g4/audio/<id>.wav` with `manifest.json` (COMMON §4). A **changed** line's
manifest duration is the old recording's: time the new words at about 2.6 words a second until it is recorded.

| Line | State | Clip | Manifest now |
| --- | --- | --- | --- |
| `n-young-king` | changed (III.1) | 6 | 10.15 s (old) |
| `bram-warn` | changed (III.2: "western wastes") | 6 | 5.60 s (old) |
| `aaron-snow` | changed (V.19: "All night through the snow. For a laugh.") | 12 | 4.28 s (old) |
| `n-no-help` | changed (VII.13: "hour after hour") | 16 | 5.92 s (old) |
| `n-king-dies` | changed (VII.27: "In the last hour before dawn...") | 18 | 7.94 s (old) |
| `n-selene-taken` | **new** (VII.28) | 18 | missing |
| Ignis's bark and the Legion's grunt | new, no words (I.3): **recorded** 2026-12-03 (§4.4): `ignis-bark` *"Hah!"*, `legion-grunt-1`-`6` *"Hut!"* | 1 | 0.637 s; 0.48, 0.32, 0.46, 0.49, 0.47, 0.34 s |
| `george-huff` | **recorded** 2026-12-03 (§4.4), no words (I.7: an old man's indignant huff after `n-five-jin`, *"Hmph!"*; Schedar) | 2 | 0.399 s |
| `tusker-snort-3` | **recorded** 2026-12-03 (§4.4), no words (I.7: a piglin's snort back at him half a second later, *"Snrrk!"*; Zubenelgenubi). `tusker-snort` (1.131 s, a human "hm-mm") and `tusker-snort-2` (1.806 s, two snorts) are recorded too and not played | 2 | 0.649 s |
| `court-giggle`, `court-gasp-1`..`-3` | **recorded** 2026-12-03 (§4.4), no words: I.9, a courtier's giggle, high and nervous, cut short (*"Hee-hee!"*; Seed-TTS 3.0 `emosarah`, chosen by audition over the proposed `Leda`); I.10, the court's sharp intake of breath, three voices layered by the `crowdVoices` recipe (*"Hhh!"*; `Aoede`, `Umbriel`, `Despina`). Neither subtitled | 3 | 0.503 s; 0.730, 0.462, 0.405 s |
| George and Tusker bickering | new, no words (I.15): overlapping and indistinct, the same two voices as in I.13 | 4 | — |
| CROWD the End-Walkers' rasping as the host streams past Maren | crowd (VII.5, carried on from VII.4) | 14 | — |
| CROWD "To the walls!" 「上城墙！」, "Draw!... Loose!" 「拉弓！……放箭！」 (new, VII.7), "On the wall! Swords!" 「上城了！拔剑！」 (new, VII.9); the wall's cheer, the horde's rasping | crowd; every shout subtitled | 15 | — |
| CROWD "Brace!" 「顶住！」, "Hold! Hold the gate!" 「顶住！顶住城门！」 (new, VII.15); the cultists' grunts | crowd; every shout subtitled | 16 | — |
| CROWD "Shields!" 「举盾！」 then a roar, "Lock shields!" 「盾牌合拢！」 (new, VII.20); the gateway's roar; Bram's cry and last breath | crowd and no words; every shout subtitled | 17 | — |
| `g-emeralds` | **new** (VII.18, Vesper, a thin, frightened, greedy whimper: "My emeralds... my emeralds!" 「我的绿宝石……我的绿宝石！」, about 1.8 s) | 17 | missing |
| `b-oath` | **new** (VII.21, Bram, hoarse, wounded, quiet and certain: "I swore an oath. Somebody has to keep one." 「我立过誓。总得有人守住它。」, about 3.5 s) | 17 | missing |
| CROWD the survivors' thin cheer | crowd | 19 | — |
| `vira-hum` | dropped with I.15 (U-39) | — | — |

Recorded lines for clips 17-21, with their manifest lengths: `b-go` 3.04, `n-bram-fell` 8.47, `n-peak` 7.35, `k-why`
3.39, `pell-taught` 3.15, `n-ruins` 7.64, `n-ilian-crowned` 10.76, `n-move-east` 8.11, `n-small-palace` 7.86,
`ilian-summon` 4.80, `n-no-listen` 12.32, `ignis-strongest` 7.00, `n-age` 9.87. `n-trust` and `n-next`, from an earlier
cut, are not used: VIII.10 is cards only. Their words were never checked, and *The Warring States*
(`src/cinema/warStory.js`) has lines with the same ids and other words.

### 8.3 Contradictions between plans (and with the story)

The holder holds until the user decides. All plans after clip 1 are drafts; a re-plan settles each one at its turn.

| # | What | Says one | Says the other | Holds |
| --- | --- | --- | --- | --- |
| 1 | Florin's bare foot | c10 I-102: left foot bare in 10-13; c11, c12 use `barefootLeft` | c13: both boots on (U-118) | c13 for clip 13; clip 16 (in bed) unsaid |
| 2 | Selene's crown | STORY l.191 and clips 17-18's People: a gold diadem with a violet gem | c07 U-64 and c08, c11-c13: Maren's silver circlet from III.6 on | c07 until U-64 is answered |
| 3 | Florin's bed after clip 10 | c11, c12 §11: "clip 10's only" | c10 §6.6 and N-25: clip 16 (VII.12) uses it | c10 and N-25 |
| 4 | W-9 and W-10 used twice | c03: W-9 avenue flat, W-10 emerald | c05: W-9 no relay towers, W-10 Qi hidden | c03's; c05's are cited as "c05 W-9", "c05 W-10" (or renumber them W-44, W-45 at the lead's choice; then the next free is W-46) |
| 5 | George's staff hand | c02: L | the cast and c03 (U-36), c10, c16: R | R |
| 6 | Bram's arms at the siege | c15's cast row: an iron sword R, the game's shield L | c03 and the code (`siegeArms`): golden sword 1.08, red shield | the code |
| 7 | Guards' grip | c14, c15 rules: guards hold by `gripAtGuard`/`wristFists` | the code: only Bram, Vex-Ahl and the walkers | the code |
| 8 | The pillar's and basin's height | c09, c13: basin [-81.5,46.0,-81.5], pillar foot [-81.5,47.5,-81.5] | c15: basin 45.5, pillar 47; c11: a far lamp at y 60, 40 | each draft its own; the next summit clip settles one pair |
| 9 | The gate's passage | c03: "arch top y 14" (that is the walk); c04: "passage x 25..32", "arch top 11-13" | the code: opening 26.0-33.0 m, clear to 10.0 (11.0 in the middle), lintel 11-13; towers' faces 25.0 and 34.0 | the code (3.3) |
| 10 | The young archer | STORY and clip 0's P.2: the corner of the west wall, a red cloak | c15: crenel x -7 of the south wall, no cloak (U-132, U-137) | c15, since the corner tower is solid (W-42) |
| 11 | Bram's sword at the oath | c03: the siege arms shown (U-37) | c06-c08: hidden (U-54, U-76) | open |
| 12 | Jin's banner | STORY: "the same red banner" | COMMON §7 and the world: purple | purple (U-21) |
| 13 | The emperor's crown | STORY l.184: a gold laurel with an emerald | the cast: spiked (c03 D4, U-33) | the cast until U-33 is answered |
| 14 | The gatehouse stair (VII.17) | STORY | the world: no stair or door (W-28) | open: clip 17 decides |
| 15 | The east road (VIII.4) | STORY | the world: one road, south (W-30) | open: clip 19 decides |
| 16 | Clip 17's `STORY.md` | its where-and-when shows section A's (the Ashen March, dusk), a generator slip | STORY l.1229-1250 (B · The Siege: night) | STORY l.1229-1250 |
| 17 | Clip 1's staging | c01's draft: the walk, the stare, the ravager (S13-S24) | STORY's new I.3 | STORY (clip 1 is rebuilt) |
| 18 | Where the realms are (2026-12-03) | every draft plan (c02, c09, c10, c11, c14, c16 and the rest) writes a realm's marks in the packed world, where they are also the realm's own coordinates; c05's sights from the platform, c10's W-27 (the pillar west of Yan), c01's REALMS lenses and five horizons, and any lens that looks from one place toward another assume the realms ~100 m from the walls | 3.0 and R28: the places far apart; a mark at a realm is its own number moved by `placeAt(place, ...)`; nothing of one place is seen from another; the beacon from a realm is a far light at its true bearing | 3.0 (the drafts are re-planned at their turn and take their marks through `placeAt`). STORY agrees: VII.4 (and VII.2 with it) says that nothing of the Citadel is in view from the Ash; since the 3-second pass V.8 says "southwest" and VIII.8 shows nothing of the east but Ignis's own road |

### 8.4 Where COMMON contradicts the plans or the code (the code wins)

| # | COMMON says | The plans or the code say | Wins |
| --- | --- | --- | --- |
| 1 | §6, chapter VII: `siegeNight` | `cineLook.js` has no `siegeNight`; c15, c16 use `natural` with `LIGHT_SIEGE`'s sources | the code |
| 2 | §1.3: corner towers "to y 18, quartz crenels y 19" | the shaft goes on to 24, crown 25-26, roof 27-32, end rod 34 (code; c15 W-42). COMMON's "spires to 34" and the wall towers' "to 20, spires to 30" are right | the code |
| 3 | §1.3: gatehouse towers "to y 19, spires 29" | roof tiles 21-29, tip 30, end rod 31; the tops are roofs on one-block pillars (c15 D15) | the code |
| 4 | §1.3: the gate's opening x 26..32, "6 high" | clear to 10.0 at the jambs and 11.0 in the middle (code) | the code |
| 5 | §3.2: End-Walkers and Vex-Ahl carry `iron_sword` and a shield | `netherite_sword` 1.12 and 1.38, no shield (`siegeArms`) | the code |
| 6 | §3.2: Bram "iron_sword R, the game's shield L" | golden sword 1.08, red shield (`siegeArms`) | the code |
| 7 | §3.2: Tusker rides "the hoglin (kit stand-in)" | the game's hoglin at 1.25 as a mount (c10 I-106) | c10 |
| 8 | §3.2: the frog is a kit stand-in | the game's frog at 2.4 (c02, c10; U-102) | c02, c10 |
| 9 | §6, chapter IV: `time: 'interior'` | c08: `LIGHT_IV`, an afterglow with declared sources (U-78) | c08 |
| 10 | §6, chapter VI: "night, then dusk, then overcast" | c13: a pale **dawn** (`LIGHT_PALE`, sun 115°), then overcast | c13 |
| 11 | §6, chapter VII: one night | VII.1-VII.7 are a sunset and a dusk (`LIGHT_ASH`, `LIGHT_DUSK15`) before the night | c14, c15 |
| 12 | §3.2: the "In clips" column | incomplete: the emperor is also in 11, 15, 17, 18; Bram in 7, 12, 17, 19 | the plans |
| 13 | §5: `buildWorld({ keep })` | c02 adds `extra`; the code has `{ keep, merge }` | the code (and `extra` when it is built) |
| 14 | §1.1: the sea `0x3f76e4` | the code `0x2f5aa8` (COMMON §9 notes it) | the code |

### 8.5 What could not be settled from the files

- Where the emperor's sceptre goes at the siege (belt or dropped, U-135).
- Whether `cast.html`'s Bram wears the crimson cape the story gives him (clip 19 lays it over him).
- How the Imperial Keep, where Selene and Valen wait at the siege, joins the city (W-3); the north postern (VII.18).
- The Eastern Keep (clip 20) is placed at (68,-34) but measured by nobody.
- C-1: which figures can act with a face (Ignis, whose painted face stays by the user's word on clip 1, 2026-12-03,
  Vira, Tusker and the bog and cultist figures are painted; the
  walkers too dark).
