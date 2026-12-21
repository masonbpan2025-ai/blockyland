# Episode 1, re-done from the new STORY.md: progress and take-over record

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". Paths here that start with `build-critic/`, `planning/`, `logs/` or `theater_mode_clips/` are in `outputs/broken-blocks/episode 1 - Ashes of the Oath/`; the clips' plans are in `clips/clipNN/` beside this file.)*

Whoever resumes this work reads this first. The lead keeps it current after every step.

## The user's order (2026-12-03)

"based on STORY.md, create cast.html, structure.html, and split the story into different theater model clips and
create annotated story for each clip following @film/README.md, and then start to work on only first clip. Do one round
of builder critic following @film/BUILDER_CRITIC.md"

Then, mid-work: "be sure to do it independently. Do not look at the old implementation. The old implementation is
flawed" (`src/cinema/broken-blocks/episode-1/clips/NOTES.md` B-01; the forbidden files are listed there).

**The user, later on 2026-12-03, after watching clip 1** (the order now; `../GUIDELINE.md` section 0):
- **The rule:** "you shouldn't invent so much details outside of the narrated story ... shots without
  conversation/narrator should be no more than 3 seconds". Then: "I am not saying the story can't invent anything beyond
  the conversation/narrator, but it can't be that much. The rule is that invented content should lead to no more than 3s
  of picture without words."
- **The process:** STORY.md, then the user's review; CONTINUITY.md for the full story; then one clip at a time: its plan,
  its Theater bundle and one builder-critic round, then wait for the user's review before the next clip. Clips are not
  planned ahead.
- **The order of the moment:** "fix the issue I mentioned for clip 1 and wait for my review".

## Done

| Step | What | Where |
| --- | --- | --- |
| 1 | `STORY.md` approved by the user ("Good.") | `STORY.md` |
| 2 | Cast index updated for the story: "Emperor Aurelian", one Praetorian with sword and shield (the spear guard gone), the Qin pike soldier gone, the young archer named, the hoglin marked as still the kit's stand-in. Structure notes updated: story beats instead of old clip numbers, the East Garden added | `src/cinema/broken-blocks/episode-1/brokenCastIndexGemini4.js`, `brokenStructuresGemini4.js` (uncommitted) |
| 3 | `cast.html` (42 figures) and `structure.html` (12 places) built and opened from disk with 0 failed requests; stills of the Praetorian, the Emperor and the hoglin | `theater_mode_clips/`, `theater_mode_clips/inspect-check/` |
| 4 | The story cut into 22 clips (0-21) at beat boundaries, timed from the old recordings (estimates); clip 0 (the cold open) is built last | `planning/split.mjs`, `planning/clips.json`, `src/cinema/broken-blocks/episode-1/clips/README.md` |
| 5 | Each clip folder's own `STORY.md` (its beats word for word, the marks, its people and places, the changes that touch it) | `theater_mode_clips/theater<N>/STORY.md`, by `planning/make-clip-stories.mjs` |
| 6 | `BARS.md` and `NOTES.md` (the user's 30 notes carried over, all open again; B-01 and B-02) | `theater_mode_clips/` |

| 8 | Clip 2's plan, by an Opus xhigh planner in 41 min: 19 shots, 39.6 s, no lines to record | `src/cinema/broken-blocks/episode-1/clips/clip02/ANNOTATED_STORY.md`, probes in `planning/clip02/` |
| 7 | Clip 1's plan, by an Opus xhigh planner in 51 min: 21 shots, 48.7 s (the 31 s estimate did not hold). Its questions for the user are in its section 10.3 (U-1 to U-7) | `src/cinema/broken-blocks/episode-1/clips/clip01/ANNOTATED_STORY.md`, `src/cinema/broken-blocks/episode-1/clips/ANNOTATED_COMMON.md`, probes in `planning/clip01/` |
| 9 | Clip 1's first build, by an Opus xhigh builder in 100 min (see below) | details in the next table |
| 11 | Clips 3 and 4's plans, by one Opus xhigh planner in 85 min: clip 3, 25 shots, 58.5 s; clip 4, 25 shots, 60.3 s; no lines to record (Vira's hum is a question, U-39). Their questions are U-31 to U-43 | `src/cinema/broken-blocks/episode-1/clips/clip03/ANNOTATED_STORY.md`, `clips/clip04/ANNOTATED_STORY.md`, probes in `planning/clip03/`, `planning/clip04/` |
| 12 | Clips 5 and 6's plans, by one Opus xhigh planner in 63 min: clip 5, 15 shots, 41.3 s (silent II.4 runs 15.1 s), nothing to record; clip 6, 15 shots, 39.0 s, two lines to record (`n-young-king`, `bram-warn`). Questions U-44 to U-59 | `src/cinema/broken-blocks/episode-1/clips/clip05/ANNOTATED_STORY.md`, `clips/clip06/ANNOTATED_STORY.md`, probes in `planning/clip05/`, `planning/clip06/` |
| 13 | Clips 7 and 8's plans, by one Opus xhigh planner in 62 min: clip 7, 20 shots, 59.8 s; clip 8, 22 shots, 58.4 s; nothing to record. Questions U-60 to U-79; world W-18 to W-20 | `src/cinema/broken-blocks/episode-1/clips/clip07/ANNOTATED_STORY.md`, `clips/clip08/ANNOTATED_STORY.md`, probes in `planning/clip07/`, `planning/clip08/` |
| 14 | Clips 9 and 10's plans, by one Opus xhigh planner in 75 min: clip 9, 23 shots, 60.5 s; clip 10, 18 shots, 41.0 s; nothing to record. Clip 10 goes back to Chu's moment in clip 9's chain of beacons (U-101), and clip 9's plan was updated to match. Questions U-80 to U-103; world W-21 to W-27; inventions I-83 to I-107 | `src/cinema/broken-blocks/episode-1/clips/clip09/ANNOTATED_STORY.md`, `clips/clip10/ANNOTATED_STORY.md`, probes in `planning/clip09/`, `planning/clip10/` |
| 15 | Clips 11 and 12's plans, by one Opus xhigh planner in 43 min: clip 11, 16 shots, 39.6 s, nothing to record; clip 12, 17 shots, 49.1 s, one line to record (`aaron-snow`). Questions U-104 to U-116; world W-28 to W-33; inventions I-108 to I-125. The lead corrected clip 10's plan and NOTES.md N-25: Florin's bed is used again in clip 16 (VII.12, "goodnight"), not clip 12 | `src/cinema/broken-blocks/episode-1/clips/clip11/ANNOTATED_STORY.md`, `clips/clip12/ANNOTATED_STORY.md`, probes in `planning/clip11/`, `planning/clip12/` |
| 16 | Clips 13 and 14's plans, by one Opus xhigh planner in 51 min: clip 13, 16 shots, 46.5 s; clip 14, 19 shots, 56.0 s; nothing to record (all eight lines are recorded). Questions U-117 to U-131; world W-34 to W-38; inventions I-126 to I-141 | `src/cinema/broken-blocks/episode-1/clips/clip13/ANNOTATED_STORY.md`, `clips/clip14/ANNOTATED_STORY.md`, probes in `planning/clip13/`, `planning/clip14/` |
| 17 | The episode's hand-written plans moved into git, at the user's request (`film/README.md`, "Where files live"): this file, `STORY.md`, and `clips/` (`ANNOTATED_COMMON.md`, `NOTES.md`, `BARS.md`, the clip index `README.md`, `PLANNER-BRIEF.md`, `clipNN/STORY.md` and `ANNOTATED_STORY.md` for clips 0-14 and 17-21). Each old path in `outputs/` holds a `# Moved` pointer; clips 15 and 16 move when their planner finishes. Not committed | `src/cinema/broken-blocks/episode-1/` |
| 18 | Clips 15 and 16's plans, by one Opus xhigh planner in 61 min: clip 15, 32 shots, 50.7 s; clip 16, 21 shots, 49.9 s, one line to record (`n-no-help`). The battle and the gate's burst were run forward in node. Questions U-132 to U-140; world W-39 to W-43; inventions I-142 to I-164. Clip 0 takes P.1 from clip 16 G6 and P.2-P.4 from clip 15 | `clips/clip15/ANNOTATED_STORY.md`, `clips/clip16/ANNOTATED_STORY.md`, probes in `planning/clip15/`, `planning/clip16/` |
| 20 | CONTINUITY.md for the full story written (951 lines, 87 KB). Every fact is tagged: measured [M], said by the story [S], a draft's staging [D], or gone. It also lists 16 contradictions between the plans and the story, and where COMMON is wrong. The user's next notes on clip 1: I.2 rewritten (the realms out of sight of the Citadel and of each other), and GUIDELINE §0 "Places far apart" added | `CONTINUITY.md`, `STORY.md`, `clips/clip01/STORY.md`, `../GUIDELINE.md` |
| 19 | The user's new rule and process written into `../GUIDELINE.md` section 0. STORY.md's I.3 rewritten (here and in `clips/clip01/STORY.md`): the line's picture only, plus Ignis's bark and the raise on "his Redstone Legion". The ravager's stamp, Ignis walking the rank, and the stare and correction were cut (they made 20 s without words). The bark is marked to record (new, no words) | `STORY.md`, `clips/clip01/STORY.md`, `../GUIDELINE.md` |
| 10 | Round 01's frames, drawn by the lead from that bundle; stills of Ignis, the Qin crossbowman and the ravager from `cast.html`; the critics' brief | `build-critic/round-01/frames/`, `theater_mode_clips/inspect-check/cast-{ignis,qinCrossbow,ravager}.png`, `build-critic/round-01/CRITIC-BRIEF-clip01.md` |

**Clip 1's first build:**

| What | Where or state |
| --- | --- |
| The bundle (stamp 2026-12-03T07:55:48Z), 21 shots, 0-48.7 s, no sound | `theater_mode_clips/theater1/` |
| The builder's delivery | `build-critic/round-01/BUILD.md` |
| The code | `src/cinema/broken-blocks/episode-1/clips/{common.js,clip01.js,INVENTIONS.md}`, `broken-blocks-1-clip01.html` |
| Departures from the plan, written into the plan | D-1 to D-13 |
| Shots met | S01, S02, S04, S06-S10, S12, S13, S18, S19 |
| Shots partly met | S03, S05, S11, S14, S15, S16, S20, S21 |
| Shot met in the frames but not measured | S17 |
| Still short, first | S20's correction does not read; Ignis's painted face cannot act (R-1) |
| Draw budget (R-3) | 7 Qin shots at 703-818 draws, over 700 |
| Engine fault (R-2), worked round in the clip (D-10) | `cineActing.js` `act()` line 922 reads `b.wind` where its neighbours read `wind`; a beat with no wind throws |

**Round 01's review** (`build-critic/round-01/REVIEW-clip01.md`, Opus xhigh, 16 min):
- **Verdict `not yet`:** 1 blocker, 10 majors, 7 minors. The scores run 2-7; the best are S13's pass at 7 and the
  aerials at 6-6.5.
- **The blocker:** Ignis's head snaps about 45 degrees at 46.13 s.
- **The majors:**
  - Ignis's face is in shade in every close-up, because the blocking turns it away from the sun;
  - the correction is not on screen;
  - the raise does not read;
  - S18 has no starer;
  - Ignis's painted face cannot act;
  - the realms are tower tops;
  - the volcanic west reads as orange ground;
  - the city reads grey;
  - S12 doesn't introduce him;
  - S21 ends on nothing.
- **The draws:** about 520 of Qin's frame are the far ranges and the clouds, as separate meshes. Merging them brings
  them down to about 5.
- **The Gemini critic was skipped.** agy refused at 03:04: "Individual quota reached ... Resets in 117h59m". The user's
  rule allows the skip. The lead stopped its own run; see `gemini-critic/notes.md`.

**Round 01's fix** (`build-critic/round-01/DELIVERY-clip01.md`, Opus xhigh, 89 min). **Round 01 is done; clip 1 waits for
the user.**
- **The clip:** 50.40 s, 1512 frames, 24 shots. The bundle (stamp 2026-12-03T09:46:00Z) is in
  `theater_mode_clips/theater1/`; its frames are in `build-critic/round-01/fix/frames/`.
- **Fixed:**
  - Ignis is re-blocked so his face is in the sun's half, with a bounce light in his close-ups;
  - the stop, the chin lift, the turn and the walk-on each have their own time;
  - the stare and the correction are five shots: a two-shot, Ignis close, the soldier's fear, an insert on the
    crossbow, the soldier settling with no smirk;
  - the raise is filmed as CROWD_SHOTS S3;
  - the realms and S03 are filmed over their land and the moat;
  - the end is on Ignis beside his beast, looking back over the Legion;
  - the far hills and clouds are merged.
- **Checks:**
  - `check-theater-draws`: clean, 0 of 24 shots over 700, the highest 674;
  - R-2 fixed in `src/cinema/cineActing.js` (`wind`), its unit tests 183 pass, 0 fail (uncommitted).
- **Still short:**
  - S11 is not "volcanic": the lava pool needs a glow and smoke;
  - the realms are still 0.9 s each, with the tower in the middle;
  - in S18 Ignis's pauldron hides his mouth after he stops;
  - the correction in the insert (S21) is a small turn;
  - S16 has no dust or breath;
  - F-15, the shapes by the water.
- **The lead's look at the sheets (2026-12-03):**
  - Ignis's face reads lit in S14, and the bark's mouth shows.
  - The two-shot S18 has both faces.
  - S22's close-up cuts the top of the soldier's head.
  - In S15's sheet the raised crossbows are dark against the dark tunics and hard to see.

## Running now
Three agents run together, on Opus xhigh. Their briefs are in `outputs/.../build-critic/round-02/`.
- **The stripes:** `STRIPES-BRIEF.md`, delivering `STRIPES.md`.
  - **Done for the roofs and the windows** (`STRIPES.md`). Theater Mode now reads the world atlas trilinearly; the near blocks stay nearest-crisp. The cut-out threshold is 0.3: the keep's yellow glass windows, alpha 102/255, sat exactly on 0.4. Both in `claudeStage.js` `meshWorld`, Theater only. New check: `film/scripts/check-theater-shimmer.mjs`. The shimmer about halves; frame time unchanged.
  - **Far leaves, done too:** `fillLeafHoles` in `claudeStage.js`, Theater only. Every leaves tile turns opaque from the mip level where a hole is one texel, taking the colour of the leaf's darker texels. Near leaves are unchanged. `check-theater-shimmer.mjs` is clean for every shot of clip 1, in Fast and Cinema (it had flagged 19 shots on theater1). The probe files have been deleted.
  - The user saw moving stripes on far roofs and on gold blocks in Theater Mode, and asked for "a systematic fix".
  - The agent finds the cause by measurement and fixes it in the shared engine, so every film gets it, and makes it a
    check.
  - It probes a frozen copy of clip 1: `broken-blocks-1-clip01-stripeprobe.html`, `clips/clip01-stripeprobe.js` and
    `clips/common-stripeprobe.js`. Deleted 2026-12-03.
- **The world:** `WORLD-BRIEF.md`, delivering `WORLD.md`.
  - **Done** (`WORLD.md`). `buildSets(stage, { layout: 'apart' })` puts each place in its own land: Jin 2.6 km north, Yan 2.8 km NE, the Eastern Keep 2.4 km east, Qi 4.6 km east, Chu 2.8 km SW, the Ash 5.2 km SW, Qin 2.6 km west. The default layout is byte-identical. Each place has its own ground, hills, clouds and haze (`ringHills`, `groundAround` in claudeStage.js), and `common.js` builds the apart layout (`?layout=packed` gives the old one). `check-film-scenery` `elsewhere` is clean on 77 views, and flagged 62 of them on the old layout. The busiest view is 84 draws. `CONTINUITY.md` and `structure.html` are updated. Its questions for the user (Qi window, beacon from afar, the Eastern Keep, the Ash's distance, the bare plain) are for later clips.
- **The mobs:** `MOBS-BRIEF.md`, delivering `MOBS.md`. The user: textures for the ravager and the hoglin; the hoglin and zoglin to the wiki, eyes included; the frog textured to the wiki, game and film, with the story's frog the cold green one.
  - **Done** (`R2/MOBS.md`, sheets in `R2/mobs/sheets/`). The ravager, hoglin, zoglin and frog are vanilla's models and textures in the game and in the films, from one model each (`src/ravagerModel.js`, `src/hoglinModel.js`, `FROG_MODEL` in `frogBehavior.js`, built by `src/mobVisuals/vanillaModel.js`). The textures ravager/hoglin/zoglin.png come from PrismarineJS 1.21.4, with provenance entries. The film's frog is cold by default. `tests/vanillaMobModels.test.js` (18 tests) is new in group `mob`, and 5 tests pinned to the old hand-made models were updated. In the `mob` group only `pathBackoff` fails, and it also fails on HEAD (CRLF). The cast page is rebuilt and clean. The user, 2026-12-03, on these: Tusker's seat "keep it as it is now. it looks fine"; the mane "newer position is fine"; the frog's head turn moving its front half "is fine". New from the user: the frog's feet flicker (N-39), with a flicker agent at work: `R2/FLICKER-BRIEF.md`. **Fixed** (`R2/FLICKER.md`). Cause: the flat hands and feet lay in the ground's plane (depth fighting), and three.js gave both faces of a zero-thickness box the downward normal, so their tops were dark. Fix in `src/mobVisuals/vanillaModel.js`: each face gets its own normal; flat cubes get a depth step and vanilla's 1/1000-block lift. Cast page flicker 3.31 -> 0.17; film stage 3.57 -> 0.13; game at 40 m 0.62 -> 0.35. Shadows played no part. New check: `flatFindings` (outfitLayers.js), run by the cast checks and check-film-outfits. The game's frog now shows its feet as vanilla does (the lead: yes, wiki parity). Round 2 done: the hop sank the frog's feet up to 232 mm, and the wolf, pig, ravager and hoglin sank 41-123 mm at the end of each stride. Now 0 for all (the horse is -2.4 mm, within 5). Film: cineRide.js frog pose plus `keepLegOver` for the walking beasts. Game: `standOnFeet` in frogBehavior.js. New cast check `groundReach` / `beast-ground`. The cast page is rebuilt clean. Side effect: at the end of a stride a lower leg stands on its box's edge, its middle up to 59 mm (wolf) to 132 mm (ravager) off the ground. Asked of the user: which other mobs or people flickered before.
- **Clip 1's builder:** `BUILDER-BRIEF-clip01.md`, delivering `BUILD.md`. It started once the world was done. Then the critic, then the fixer, then the user.
  - **Built** (`R2/BUILD.md`): 30.3 s and 15 shots (was 50.4 s and 24). The longest wordless stretch is 2.51 s by the recordings, 2.96 s by the voice. Draws are clean (most 634). Scenery `elsewhere` is clean. Shimmer is NOT clean (grass, leaves, block-row moire, motion). Bundle `theater1`, stamp 2026-12-03T17:01:49Z.
- **Clip 1's critic, round 02:** `CRITIC-BRIEF-clip01.md`, Opus only (Gemini out until about 12-08), delivering `REVIEW-clip01.md`. Then one fixer, then the user.
  - **Reviewed** (`R2/REVIEW-clip01.md`): not yet, 1 blocker (the land seen ending in S05/S06/S08/S10/S11), 8 majors (realms as tower tops, no volcano under "volcanic west", the bark not an order before a host, the raise unseen, startled copies, a still last picture, S05 in fog, Ignis's painted face), 6 minors. The seam with clip 2: 2.49 s + 0.60 s = 3.09 s.
- **Clip 1's fixer, round 02:** `FIXER-BRIEF-clip01.md`, delivering `DELIVERY-clip01.md`, keeping STORY.md I.1-I.3 and the clip's STORY.md in sync. Ignis's acting face and white walls are the user's to decide.
  - **APPROVED by the user, 2026-12-03 (B-07).** Ignis's face, the walls, the one skin and Jin's smoke stay as they are; record the bark and the grunt. The user on it (B-09): keep Charon and Alnilam, the balance is good, try music models (trial DONE 2026-12-03, `EP/sound/clip01/MUSIC-TRIAL.md`: four bundles in `EP/sound/clip01/music-trial/` (epicsound, seed-audio, lyria-pro, lyria-clip), only the music differs; cost $0.39; waiting for the user to choose). Soundtrack DONE (2026-12-03, `EP/sound/clip01/SOUND.md`; theater1 stamp 2026-12-03T20:49:28.999Z; -16.1 LUFS, longest gap 2.66 s, silent end 1.354 s, check-film-sound clean; the fade-out removed for the straight cut into clip 2). Was: clip 1's soundtrack (`EP/sound/clip01/SOUND-BRIEF.md`, delivery `SOUND.md`), with voices from OpenRouter's speech models chosen for each character and scene (the user, the same day; `film/README.md` general guideline 14). CONTINUITY.md follows the 3-second pass (2026-12-03; next free ids I-165, U-141, W-44; answered by the user (B-08): an animal sound counts when it serves the plot; the clips tile the movie with no overlap or gap, so clips 2, 5 and 10 keep their lengths under 30 s). Clip 3 BUILT (2026-12-04, `EP/build-critic/clip03/round-01/BUILD.md`; theater3 stamp 2026-12-04T00:50:43Z; 47.8 s, 24 shots; silent end 1.05 s). Soundtrack made (`EP/sound/clip03/SOUND.md`, theater3 stamp 2026-12-04T02:09:31Z, on the fixer's work-in-progress picture). Critic (`R/REVIEW-clip03.md`): picture not yet (0/7/12: none of the gifts reads), sound not yet (0/3/5: the chest late, the hiss lost, words in the murmur). **The user, 2026-12-04 (B-11): clip 2 approved; clip 3 approved but for Vira's arm (straightened by the fixer; the sound fixes done, `EP/sound/clip03/SOUND.md` "Round 01 fix"; theater3 rebuilt once, stamp 2026-12-04T03:16:20Z, -16.4 LUFS, silent end 0.89 s). Faces too alike across the cast: facial-acting round 04 (`outputs/skill-tests/facial-acting/round-04/BUILDER-BRIEF.md`), the user reviews it before the episode adopts it. Clip 4 waits for that review.** Picture FIXED (`R/DELIVERY-clip03.md`, picture-only bundle `R/fix/bundle/`; the pinch at 18.68, the giggle ends 21.36, the chest 46.20). The sound agent now fits the sound and makes the sound fixes, then rebuilds theater3; then the user. Clip 2 FIXED, WAITING FOR THE USER'S REVIEW (2026-12-04: picture fix + Chu army pass `R/DELIVERY-clip02.md`; sound fix `EP/sound/clip02/SOUND.md` "Round 01 fix"; theater2 stamp 2026-12-04T00:05:03.290Z; silent end 1.09 s, so clip 3 opens within 1.91 s). Clip 2 BUILT (2026-12-03, `EP/build-critic/clip02/round-01/BUILD.md`; theater2 stamp 2026-12-03T21:14:18Z; 28.933 s, 13 shots); its soundtrack DONE (`EP/sound/clip02/SOUND.md`; theater2 stamp 2026-12-03T22:05:19.103Z; -16.0 LUFS, longest gap 0.82 s, 2.07 s across the cut from clip 1; George "Hmph!" Schedar, Tusker "Snrrk!" Zubenelgenubi) and its critic (`R/REVIEW-clip02.md`): picture "not yet" (0/8/9), sound "not yet" (0 blockers, 2 majors, 6 minors: the frog's catch and the howl do not read; the yard inaudible). The user reviewed clip 2 (B-10): Chu shows its army with Vira, the frog only decoration; other findings easy fixes only. The fix: the picture fixer now (`R/FIXER-BRIEF-clip02.md`, picture-only bundle in `R/fix/bundle/`), then the sound agent on its timings, then the user (`R/REVIEW-clip02.md`); then one fix, then the user. Was: clip 2 being written, planned and built at the same time (`EP/build-critic/clip02/round-01/BUILDER-BRIEF-clip02.md`); its soundtrack follows by the method clip 1's sound agent writes, and its critic reviews picture and sound together. Earlier: done (`R2/DELIVERY-clip01.md`; bundle `theater1`, stamp 2026-12-03T18:49:01Z). 28.9 s, 14 shots. 11 findings done, 2 partly (F-01, F-14), F-09 is the user's. Longest stretch without a meaningful sound 2.51 s; the clip's silent start is 1.10 s and its end 1.36 s. Draws and scenery are clean; shimmer is not a gate (Yan's leaves, the bark's head). The lead looked at Qi, qinLand and the raise: they read. Questions to the user: Ignis's acting face, white walls, varied Qin skins, recording the bark and grunt, the smoke over Jin. **Clip 2 is not planned until the user has reviewed clip 1 and the story pass.**
- **The whole story to the 3-second rule:** the user asked "Is it needed to change the story as well to satisfy the 3-second rule? story should be in sync with the movie". Yes: only I.2-I.3 had been rewritten. GUIDELINE §0 now has "The story stays in sync with the movie" and "Across a cut between clips". The story agent (`EP/story-pass/STORY-PASS-BRIEF.md`) rewrites every other beat in `S/STORY.md` and records it in `S/STORY-3S-PASS.md` for the user's review. CONTINUITY follows after that review.
  - **Done; waiting for the user's review** (`S/STORY-3S-PASS.md`). 46 stretches were over 3 s before (worst 45.5 s, VII.17 to Bram's fall) and none after, by the timing model (`EP/story-pass/timing.mjs`). 74 beats changed, 2 cut (I.15, IV.5), 9 new lines (sergeants' orders, Vesper, Bram x2, the narrator's moral and "Next time"). The story is 16.3 -> 12.3 min. Settled by the lead: a laugh is not words (GUIDELINE: a cry without words); earlier recordings may be listened to and reused where their words match (the voices are allowed in the rebuild); clip cut points are set when each clip is planned. Asked of the user: subtitles for the shouts, end titles, Vesper's beat, Bram's new duel line, the emperor's brave act, Pell's wish, the cut I.15, and the title's length. CONTINUITY follows after the review.
  - **The user's review, 2026-12-03:** the rule is widened to "no more than 3 seconds of shots without any meaningful sound" (laughs, cries, the ram, explosions count; music, ambience and footsteps do not). It is now a rule for every film, in `film/README.md` general guideline 13. Answers: the shouts subtitled; the end titles exempt; Vesper kept; Bram's line kept; no line for the emperor; Pell 2 s; I.15 "up to you" (the lead: restore only George and Tusker's quarrel if it lands); the title 1.8 s fine. The story agent is revising the pass to the widened rule. Clip 1's fixer was told the new wording. **Revised; WAITING FOR THE USER'S REVIEW** (`S/STORY-3S-PASS.md`, model `EP/story-pass/timing2.mjs`). 0 stretches over 3 s without a meaningful sound; the approved text had 36 even with sounds counted. 20 beats restored to the approved text, 5 restored with one timing sentence, several partly restored (I.15: George and Tusker's quarrel only). 50 beats still tightened, IV.5 still cut. 6 new lines (Vesper, Bram's b-oath, four sergeant's shouts), all shouts subtitled, VIII.10 is cards only. The film is about 13.6 min (approved 16.3, pass 1 12.3). The lead keeps Vira's humming cut and sets clip cut points per clip; the line for animal sounds is offered to the user.
- **The stripes, again:** the user, after the first fix's test bundle: "the stripes are just better but not completely gone ... most obvious on white objects like snow, or the white marble road" (N-33). The stripe agent was sent back: a tiled shimmer measure, shadows re-tested on white, anisotropy, MSAA, and a test reel bundle in `R2/stripes/reel-bundle`; temporal AA only as a last resort and the user's call.
  - **Round 3 done** (`R2/STRIPES.md` "Round 3"). Cause of the marble-road and snow-grid stripes: smoothed far textures read into the neighbouring atlas tile at every block's edge (trilinear plus MSAA edge pixels). Fix: `sampleInTile` in claudeStage.js (centroid plus a clamp half a texel inside the tile from mip 1), Theater only. Carpet alias 21.3 -> 0.9, snow-grid alias 3.95 -> 1.42. The check now measures 32-px tiles and Fast moire. Left over: the snow hill's stepped edges (geometry; 8x MSAA +7.4 ms, 2x supersampling about 20 fps, or TAA not built), which is the user's choice. Plants near the lens still twinkle. Shimmer reel: `R2/stripes/reel-bundle/watch-theater.cmd`.
  - The user: "each realm should be far away from the Hallowed Citadel and from each other".
  - The realms, the Ashen March and the Eastern Palace are moved about 1.5 km or more apart, as an option of
    `buildSets`; the old film and episode 2 keep today's layout.
  - Each place gets its own horizon. The rebuild is switched to the new layout, and `check-film-scenery.mjs` gets an
    `elsewhere` kind.
  - CONTINUITY.md and the structure page are updated.

- **The cast:** `CAST-BRIEF.md`, delivering `CAST.md`.
  - **Done** (`CAST.md`). Every Qin soldier has hair, and the cast survey found nobody else without it. Left bald, with the story's line: Ignis (hooded), Tusker and the piglin brute, Vex-Ahl and the End-Walker. The ravager, hoglin and frog are the game's own in `cineRide.js`: they walk (the frog hops), turn their heads, and the ravager and hoglin take a forward seat. New `src/cinema/castChecks.js`; `build-inspectors --only=cast` reports clean (35 people, 6 beasts); 150/150 tests pass.
  - **Not right yet:** the game's ravager looks crude: slate blue, box eyes and upright posts for horns. The game paints it itself because `ravager.png` is not in the assets (the hoglin has no `hoglin.png` either). The user decides; the ravager is not in clip 1.
  - The user: the Qin soldier has no hair, and the ravager cannot walk or turn its head.
  - Every person gets hair unless the story leaves them without.
  - The ravager, frog and hoglin become the game's own beasts in `cineRide.js`.
  - The cast page checks both, and is rebuilt.

## Next
1. **Clip 1 redone to the rule** (`BUILDER-BRIEF-clip01.md`), once `WORLD.md` and `CAST.md` are delivered:
   - its plan revised for the new I.3, with no wordless stretch over 3 s anywhere (n-open's end to n-five is 4.9 s
     today);
   - rebuilt;
   - one builder-critic round: the Opus critic, then a fixer. Gemini is out of usage until about 2026-12-08.
   - **Then wait for the user's review.**
2. **Plans 2-16 are drafts,** written before the rule. Each is re-planned to the rule when its clip's turn comes, after
   the user has reviewed the clip before it. The clips' stories after I.3 are not yet checked against the 3-second
   rule.

## Waiting to be merged into ANNOTATED_COMMON.md

The lead merges every plan's section 11 in one pass once all the plans are written, before clip 2 is built. That gives
one renumbering of the W-rows and one place for each helper. Until then, each planner cites the earlier plans' section
11 directly.

- **Clip 2's section 11:**
  - world mismatches W-4 to W-7;
  - Qi's ship spots, Yan's gate, Jin's floor heights;
  - cast rows: the game's frog, scouts on wolves at 1.8, the Zhao rider's horse, tridents and spears hidden (C9), a
    warden as Jin's villager, the wolf's sit;
  - the realm fogs and Chu's water tint;
  - new `common.js` functions (`buildWorld({ keep, extra })`, `waterTint`, `blownSnow`, `showChunks`, `sitBeast`).
- **Clips 3 and 4's section 11** (each plan's "Additions to ANNOTATED_COMMON.md"):
  - **Clip 3:**
    - W-8 to W-10, the hall's sites, the cast rows;
    - the game items and particles, the emerald lamp;
    - `common.js` helpers: HALL, gameParticles, itemPicture, courtTemplate, guardTemplate, emeraldLamp;
    - a continuity note for clip 4.
  - **Clip 4:**
    - the gate's geometry and shade map, Bram's gate mark and the lords' lanes;
    - aisleE1 and aisleE2 as full figures;
    - the tray, the cushion and the hidden potion, six game items;
    - helpers: trayProp, cushionProp, goldCrumb, GATE, outWalk, the copy poses beat and cheer;
    - a note for clip 5.
- **Clips 5 and 6's section 11:**
  - **Clip 5:**
    - the summit's set, its marks and what can be seen from it;
    - LIGHT_II and LIGHT_II_DUSK, and the SCENE_LIGHT keys `peak` and `peakDusk`;
    - PEAK, BEACONS, `clothProp`, `benchProp` and `lampGlows`;
    - lenskit's `blocked()` note;
    - Pell's heights, cloth and lantern;
    - W-9 to W-14 (to renumber on merge if taken).
  - **Clip 6:**
    - the garden's set and marks: the rim at r 4.95 and y 5, the ring at r 7.6, the colonnade span, the pavilion, a
      seventh cherry tree;
    - LIGHT_III and the SCENE_LIGHT key `garden`;
    - GARDEN (with `rimAt` and `ringAt`), `feastTable`, the instruments and the copy poses;
    - cast notes;
    - W-15 to W-17;
    - notes for clip 7.
  - **A fact for the shared plan:** `common.buildWorld` meshes every light block lit (`meshWorld({ lights: true })`), so
    a clip that needs a lamp off darkens its own copies (clip 5, D22).
- **To record** (clip 6, both new in the story):
  - `n-young-king`: narrator, "light, with a dry smile", about 7.2 s;
  - `bram-warn`: Bram, "urgent, out of breath", about 5.6 s.
- **Clips 7 and 8's section 11:**
  - **Clip 7:**
    - the hall's seat, tongue and portico;
    - the gate leaves, BRAM_GATE7 at (33.4, 4, 71.6);
    - the couch at (58.5, 4, -1.6);
    - cast rows and game items;
    - `seleneSeat`, `hangGateLeaves`, `peacock`, `slimeHop`, the copy poses, `SCENE_LIGHT.hall7`;
    - a note for clip 8.
  - **Clip 8:**
    - the hall's night marks and the dais step heights;
    - the torch blocks at (21/27/33/39, 8, -2);
    - the beacon's eye-line lens;
    - LIGHT_IV and `SCENE_LIGHT.hall8`;
    - cast rows: the herald without his staff, Vesper's quill, `pr0`/`pr1`;
    - `hallLights`, `porticoTorches`, `sealedOrder`, `heraldTorch`;
    - a note for clip 9.
- **Clips 15 and 16's section 11:**
  - **the code wins** over ANNOTATED_COMMON.md in three places: `siegeNight` does not exist in `cineLook.js`; the
    south-west corner tower is not "to y 18, crenels 19" (it is roofed, W-42); the End-Walkers carry netherite swords
    and no shields;
  - measured: the south wall and its walk, the plain's keep-outs and the houses' roofs, Qin's solid gatehouse, the villa's
    one east window, the Great pillar's bearing from every realm;
  - W-39 (no torches on the walls), W-40 (no door into Qin's gatehouse), W-41 (Florin's window faces away from the
    pillar), W-42 (the corner tower is roofed), W-43 (the horde has no bows);
  - helpers: `LIGHT_DUSK15`, `LIGHT_SIEGE`, `wallTorches`, `ram`, `HOST_SIEGE`, `blink`, `signalBrazier`, `roofFire`,
    `oneEye`, `quiltOver`, `pillarLight`, `gateDamage`, `gateBurst`, `qinDoor`;
  - joins: 14 → 15, the same host, the sun a step lower; 16 → 17, the open leaves, the split bar, where each of the five
    thrown men lies, the ram in the gap; clip 7's question answered (the gate is shut and barred);
  - **clip 0 takes:** P.2 = clip 15 B1-B4 (F189-378), P.3 = clip 15 C3-C5 (F597-702), P.4 = clip 15 E1 (F1011-1095),
    P.1 = clip 16 G6 (F1416-1497).
- **To record** (clip 16): `n-no-help` (changed), the narrator, heavy, "The beacon burned hour after hour. Not a single
  banner answered." (about 6.5 s). Crowd shouts for the audio model: "To the walls!", the archers' cheer, the horde's
  rasping, the wall's shouts, "Brace!", the cultists' grunt on each swing.
- **Clips 15 and 16's questions for the user** (U-132 to U-140):
  - U-132: the young archer's red cloak (P.2): the cast's archer has none;
  - U-133: fire "edged in violet" (P.3): `cineFireball` draws yellow to red only;
  - U-134: "archers string their bows": the archery kit has no stringing, so they nock;
  - U-135: the horde has no bows, so the arrows past the emperor are his own flank archers';
  - U-136: the cast's archers carry no sword: one hung at the boy's hip;
  - U-137: the corner tower is roofed, so the boy stands in an embrasure 9 m along the south wall;
  - U-138: the realms' own beacon towers dark this time, or lit as in clip 9?
  - U-139: Florin's window faces east and cannot show the pillar: keep a white-gold window light, or add a window?
  - U-140: Qin's gatehouse has no door at walk level: carve one, or Ignis walks away along the wall?
  - the lengths, 50.7 s against about 39 s, and 49.9 s against about 36 s.
- **Clips 13 and 14's section 11:**
  - **Clip 13:**
    - W-34: from the moat's bank or the bridge the parapet hides the walk; only from z 88 or more can a man see a head
      leaning over it (so Florin's pig stops at (29.0, 91.2));
    - W-35;
    - the `florinPigNight` cast row;
    - helpers: `LIGHT_PALE`, `LIGHT_GREY`, `LIGHT_V_CLOUD`, `SCENE_LIGHT.gatePale` and `gateGrey`, `florinOnPigNight`,
      `foldedRobe`, `sitOnFloor`;
    - the chapter VI light row: night, then pale, then overcast.
  - **Clip 14:**
    - the Ashen March, measured: the Door's frame and opening, the crying obsidian, its base, the tents, the trees;
    - W-36: the Door's lintel is 9 m up, against the story's "stooping"; W-37: the game will not light a frame with
      crying obsidian in it; W-38: the world has no edge;
    - helpers: `LIGHT_ASH`, `portalSheet`, `flintStrike`, `HOST`, `hostOut`;
    - **the code wins over ANNOTATED_COMMON.md:** its cast table arms Vex-Ahl and the End-Walkers with "iron_sword,
      shield", but `siegeArms` gives them netherite swords (1.38 m and 1.12 m) and no shield. Correct the table on
      merge;
    - the chapter VII light row names VII.1-VII.5 as dusk;
    - for clip 15: the same sun (bearing 264, 4 degrees up or lower), the same host templates; the ram is clip 15's.
  - **Notes across plans, for the merge:**
    - clip 10's I-102 carries Florin's bare foot through clips 10-13, but clip 13 puts both boots on (U-118);
    - clip 9's lens from the mountainside has the tower's top hidden by a spruce at (-69, 36, -76);
    - in clips 11 and 12 a man at the bridge (z 83.6) cannot see the emperor's face unless the emperor leans out.
- **Clips 13 and 14's questions for the user** (U-117 to U-131):
  - **Clip 13:**
    - U-117: the cast's `florinPig` is in day clothes, but the story says nightclothes for the third dawn;
    - U-118: Florin with a bare foot or both boots;
    - U-119: Pell without his nightcap;
    - U-120: the pig stops 8 m south of the moat, with the emperor and Vesper leaning over the parapet;
    - U-121: "until morning" told by the emperor's cold cup;
    - U-122: Florin in day clothes the second time;
    - U-123: no music in chapter VI;
    - the length, 46.5 s against about 41 s.
  - **Clip 14:**
    - U-124: Maren with a dusty gown and no crown, added to cast.html;
    - U-125: Ilian older, by scale only?
    - U-126: Mordrek's robe is charcoal, the story says ash-grey;
    - U-127: Vex-Ahl's blade has no cyan edge;
    - U-128: the End-Walkers "stooping" under a 9 m opening;
    - U-129: the Door fills all at once, as the game's portal does;
    - U-130: the world's edge shown as haze and sunset, or a drop built;
    - U-131: keep the crying obsidian, though the game would not light that frame;
    - the magic-vfx module is not used (no test); the Door is the game's portal texture and light, with a drifting
      second layer (the project's portal texture has one frame);
    - the length, 56.0 s against about 48 s.
- **Clips 11 and 12's section 11:**
  - the gatehouse walk (x 25..33, z 76..77, floor 14, parapet at z 78, top 15), the court's marks (Selene 26.4, the
    emperor 28.0, Vesper 29.4, the chest at the walk's east end), the moat (water z 80.0-83.0, surface 3.89, bed 2.0),
    the south wall's walk and Bram's mark (44.5, 14, 76.9), the Great Beacon seen from that wall;
  - `LIGHT_DAWN` and `SCENE_LIGHT.gateDawn` (the sun at bearing 125, 6 degrees up), `HOSTS_AT_GATE` (the five hosts'
    places), helpers that pose the game's mobs by hand;
  - W-28 to W-33: the walk has no way up; the moat has no lily pads; one road, not five; the east tower shades the walk
    from a sun below bearing 120; the moat is level with its banks; no mud on the plain.
- **To record** (clip 12): `aaron-snow`, Aaron, "flat, exhausted": "All night through the snow. For a laugh." (about
  4.3 s; the old take is different words and must not be used).
- **Clips 11 and 12's questions for the user** (U-104 to U-116):
  - **Clip 11:**
    - U-104: the world's lava is three small pools, so the Legion runs beside one;
    - U-105 to U-107: lap robes for "warm robes", Vesper's pot (no such thing in the cast or the game), quartz stairs
      as the court's seats;
    - U-108: the gatehouse walk has no way up, and none is shown;
    - U-109: the dawn sun at bearing 125, so the faces on the walk are lit;
    - U-110: the hosts' places at the gate (every lord who speaks in clip 12 stands west of it).
  - **Clip 12:**
    - U-111: `s-laugh` is 1.7 s; record a longer take of about 4.5 s for V.16?
    - U-112: the emperor "still laughing" (V.21) has no recording: record about 2 s?
    - U-113: Bram on the wall clean and unarmed (as clip 8's U-76), or armed?
    - U-114: the ravager sitting on the frog, the game's mobs posed by hand;
    - U-115: end on the Great Beacon's peak, handing on to clip 13?
    - U-116: Vira seated on her boat's bench, her staff across her knees?
  - **Both:** Selene wears Maren's silver circlet (clip 7's U-64), not the story's gold diadem; Ignis, Vira and Tusker
    still have painted faces (U-2).
- **Clips 9 and 10's section 11:**
  - **Clip 9:**
    - W-21 to W-24: the path up the mountain, the tower's ladder, the war room in Qin's gatehouse, the hut's door and
      the brow;
    - the summit's marks;
    - `LIGHT_V` with the moon (bearing 110, 22 degrees up), the rule that settles a night (N-12), the night's light
      sources;
    - Pell's nightcap row;
    - helpers: `CLIP9_EXTRA`, `doorLeaf`, `nightcapFor`, `basinFire`, `beaconBeam`, `wakeChain` (with
      `CHAIN_TIMES` and an offset), `alarmBar`, `leadLine`;
    - the rule for turning a bearing into a yaw.
  - **Clip 10:**
    - W-25 to W-27: the bed, the snow drift, the light in the west;
    - the marks of Florin's villa, Yan's rampart and Jin's yard;
    - each realm's night light sources;
    - cast rows: Florin's bare foot, the assassins' sheaths, Tusker on the game's hoglin, the game's frogs;
    - helpers: `CLIP10_EXTRA`, `florinBed` (shared with clip 16, N-25), `roomChair`, `deskUnderWindow`,
      `ledgerPages`, `sheathFor`, `barefootLeft`, `hoglinMount`, and `wakeChain` with an offset.
- **Clips 9 and 10's questions for the user** (U-80 to U-103; their plans' sections 10.3):
  - **The world:**
    - U-81: no path up the mountain, and the hut's sill is a metre below the land: the clip lays a path and digs the
      sill;
    - U-83: the hut has an open doorway: the clip hangs the game's spruce door;
    - U-84: no parapet near the hut: Pell reads the order on the brow south-east of it;
    - U-85: the tower's stair stops a block short of the platform: three of the game's ladder blocks;
    - U-86: no relay towers on the hills (clip 5's U-44, still open);
    - U-87: Qi's tower cannot see the Great Beacon, so Qi wakes last, from Chu's and Yan's beams;
    - U-88: Qin's gatehouse is solid: the clip carves a war room into it;
    - U-94: the villa has no bed, and the sets' bed is solid to the floor: a raised bed under a canopy;
    - U-97: from Yan the Great Beacon is in the west, not "the south";
    - U-98: Yan's wall is an 8 m drop onto one block of snow: a drift makes it 4 m.
  - **The cast:**
    - U-82: Pell's nightcap (and his apron over his nightshirt?);
    - U-93: Florin's boots are painted on, so his bare foot is a cast change;
    - U-95: the bog assassins have no sheaths;
    - U-96: the hoglin is not a mount: the clip builds the game's hoglin as one, or the ride kit gets it (an engine
      change);
    - U-99: Vira's hands are both full, so she tucks the potion into her sash to snap;
    - U-102: the game's frog, not the cast page's stand-in.
  - **The edit and the sound:**
    - U-80 and U-92: the lengths, 60.5 s against about 39 s, and 41.0 s against about 30 s;
    - U-89: Pell's walk back to the tower is cut;
    - U-90: the moon in the east-south-east, 22 degrees up, for chapter V's night (clips 9-12);
    - U-91: no ambience for Qin in the story;
    - U-100: no music in clip 10's story;
    - U-101: clip 10 goes back in time to Chu's beam rising;
    - U-103: clip 10's Chinese title is the lead's placeholder.
- **Clips 7 and 8's questions for the user** (U-60 to U-79; their plans' sections 10):
  - **The world:**
    - W-18: the hall has no doors or windows, so clip 8's "doors" are the forum's south mouth and its "high window"
      is an eye-line shot to the beacon;
    - W-19: clips 3 and 4 never hang the gate leaves; clip 7 hangs them;
    - W-20: the pavilion's floor is grass.
  - **The cast:**
    - there is no scabbard, so Bram on duty carries no sword or shield (clips 6-8);
    - the game has no unlit torch;
    - the herald's staff is dropped from IV.5.
  - **Clip 7:**
    - Maren's circlet moves onto Selene's head;
    - Mordrek is not shown;
    - there is no "years later" card;
    - a peacock made from a chicken at 1.5 times its size;
    - the length, 59.8 s against about 41 s.
  - **Clip 8:**
    - the herald runs west along the portico, not south down the hall;
    - chapter IV has no card;
    - the light is an open-sky dusk, not `interior`;
    - the length, 58.4 s against about 40 s.
- **Clips 5 and 6's questions for the user** (U-44 to U-59):
  - **Clip 5:**
    - U-44: the world has one beacon tower per realm and no relay towers between them, and Qi's tower can't be seen
      from the summit;
    - U-45: the hut has no bench, lantern or shelf;
    - U-46: the hut is spruce only (the story says cobble too), its SE corner stands on air, and a barrel is buried;
    - U-47: goldenHour for the dusk (II.4)?
    - U-48: the length, 41.3 s;
    - U-49: Pell's gap tooth.
  - **Clip 6:**
    - U-50: the Emperor dances on the fountain's rim;
    - U-51: the garden has no gate or wall;
    - U-52: the attendants and musicians are not in the cast;
    - U-53: Bram's dust and torn hem as a variant;
    - U-54: his sword and shield put away (no scabbard in the cast);
    - U-55: he kneels on grass, but the sound cue says stone;
    - U-56: grass and flowers grow on the fountain's water, and clip 7's jester falls into that pool;
    - U-57: no card for chapter III;
    - U-58: the crown stands for the laurel;
    - U-59: the length, 39 s.
- **Clips 3 and 4's questions for the user** (U-31 to U-43):
  - U-31: the "hall" is the world's open-air forum.
  - U-32: the avenue is flat.
  - U-33: the cast's crown, where the story says a laurel.
  - U-34: the herald's staff.
  - U-35 and U-36: the gift crossbow; the potion standing in for Vira's gift; George's staff hand.
  - U-37: Bram's golden sword.
  - U-38: the painted faces of Ignis, Vira and Tusker, and the masked assassin.
  - U-39: should Vira's hum be heard? It would be a new 3 s recording, with no words.
  - U-40: between clips 3 and 4, the chest moves onto the step and the potion is put away; Aaron takes his tray back.
  - U-41: the lengths, 58.5 s and 60.3 s, against estimates of about 42-48 s.
  - U-42: Bram stands in the gate's shade: keep it, or move him into the sun?
  - U-43: "a hundred swords" is a dozen guards seen and a hundred heard: add guards?
- **Clip 2's questions for the user** (its plan, U-21 to U-30):
  - Jin's banner: the story says red, but the sets and clip 1 have purple;
  - no sea lanterns under Chu's water;
  - spears in the cast (the boatman's trident, the scouts' and the Zhao rider's spears), hidden;
  - Qi's quay has no steps; Yan's gate has no doors;
  - the cast has no Jin villager and no horse for the Zhao rider;
  - clip 1's two Qi ship spots overlap the piers.

## Earlier plan (before the user's new process; superseded)

1. **Round 01's critic**: done (see above). Gemini was skipped: out of usage until about 2026-12-08.
2. **Round 01's builder**: done (see above). What its brief asked:
   - plan and code fixed together; delivery `build-critic/round-01/DELIVERY-clip01.md`;
   - it also takes R-2: the one-line fix in `cineActing.js`, with its unit tests (`node scripts/test.mjs --files
     src/cinema/cineActing.js`);
   - and R-3: the draw budget, clean before the user watches.
   - Clip 2's "Additions to ANNOTATED_COMMON.md" are merged after it, before clip 2 is built.
3. **The user watches** `theater_mode_clips/theater1/` (`watch-theater.cmd`).
4. **The other clips' plans** (3-21, then 0), one planner at a time beside the clip 1 work, on the generic brief
   `src/cinema/broken-blocks/episode-1/clips/PLANNER-BRIEF.md`. Each reads its own clip's `STORY.md` and `ANNOTATED_COMMON.md`, and never the
   old episode. Planned groups, one agent each: [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18],
   [19, 20, 21], [0]. After each, the lead merges its "Additions to ANNOTATED_COMMON.md" and updates
   `src/cinema/broken-blocks/episode-1/clips/README.md`.

## Open questions for the user

**The cast (round 02, 2026-12-03):** *(answered by the user the same day: C-R1 apply the ravager and hoglin textures, the user will check; C-R2 Ignis stays without hair; C-R3 the size is fine; C-R4 legs-forward stays, but the hoglin's texture is wrong and it has no eyes, in the game too: fix both to the wiki, and the zoglin the same; C-R5 the frog must be textured, game and film, to the wiki, and the story's frog is the cold, green variant. Being done: `MOBS-BRIEF.md`.)*
- C-R1. The game's ravager looks crude. Add the vanilla ravager and hoglin textures (minecraft-assets, as the other entity textures are) and map them as the game's model expects?
- C-R2. Should Ignis get hair under his hood, as his soldiers now have?
- C-R3. Is the ravager big enough at 1.2 of the game's size (3.05 m tall, back 2.4 m)?
- C-R4. Should Tusker sit his hoglin legs-forward (the game's riding pose), or astride on a saddle?
- C-R5. Is the frog right in the game's flat colours?

- **The Emperor's crown.** The story says "a gold laurel crown with a green emerald". The cast figure wears a spiked gold
  crown (`theater_mode_clips/inspect-check/cast-emperor.png`).
- **The Citadel's look.** The story calls it "a city of white marble". The set has grey stone walls with black roofs
  (`theater_mode_clips/inspect-check/structure.png`).
- **The game's mobs.** The ravager, the giant frog and the hoglin are still the cast kit's stand-ins, not the game's
  own. Tusker's hoglin is not yet a mount. (Clip 1's plan uses the game's own ravager from `src/mobs.js`.)
- **Clip 1's plan, section 10.3, U-1 to U-7.** The builder goes ahead on the plan's defaults until the user answers.
  - U-1: whiten the Citadel's walls?
  - U-2: acting faces with glowing irises for the lords who have painted faces (Ignis, Vira, Tusker)?
  - U-3: lava channels in Qin?
  - U-4: clip 1 runs 48.7 s.
  - U-5: Ignis's bark has no recording.
  - U-6: the realms are 60-120 m from the walls.
  - U-7: the Legion raises its crossbows near-unison.
- **From round 01's review (`build-critic/round-01/REVIEW-clip01.md`, "What only the user can decide"):**
  - **Ignis's acting face (U-2, R-1):** may he get an acting face drawn after his card (grey skin, green eyes, the
    pillager's nose, smaller eyes, full brows, no glint)? It would be shown on the cast page beside the painted one, for
    the user to choose.
  - **"A hair out of line" (R-4):** a real 7 degrees, read against the row of crossbow tops (the critic recommends this),
    or an error big enough to see alone.
  - **The at-ease lean (N-05 against I-09):** the crossbows lean 46 degrees forward before the raise. That makes the
    raise read, but they are not "up like spears" until the bark.
