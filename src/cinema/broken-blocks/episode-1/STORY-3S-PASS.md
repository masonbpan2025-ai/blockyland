# Episode 1: the story to the 3-second rule (2026-12-03)

The record of the pass that brought `STORY.md` to the user's 3-second rule, and of its revision the same day, when the
user widened the rule from words to meaningful sounds.

## The rule

- **First wording** (`../GUIDELINE.md`, section 0): "invented content should lead to no more than 3s of picture without
  words", and "story should be in sync with the movie". The first pass counted only lines and shouted orders.
- **Widened by the user, 2026-12-03:** "I would say other sounds like laugh, cry, sound of explosion, sound of ram
  banging the gate should all count a 'words'. We should generalize words to 'sounds that are meaningful to the story',
  and he 3 second rule means no more than 3 seconds of shots without any meaningful sound." It is written down in
  `film/README.md`, general guideline 13.
  - **Counts:**
    - every voice: a line, a shouted order, a laugh, a cry, a scream, a whimper, a gasp, a cheer, an army's roar;
    - the sound of a story event while it is on screen: the gate breaking, the ram's blow, a volley, the fire
      catching, the chest's knock on the marble, the blinks of the End-Walkers.
  - **Does not count:** music, ambience (wind, water, birds, a far fire's crackle, a crowd's murmur) and footsteps.
    Hooves, trotters and boots count as footsteps.
  - **The test:** muted, would the viewer miss something that happens in the story? A sound added only to fill a
    silence does not count.
  - **The end titles are exempt** (the user).

## If I stop now

- **Done: every chapter, Prologue to VIII.10, under the widened rule.** Beats I.1-I.3 were left to clip 1's fixer.
  - Each beat was changed by an exact replacement, with a dated note.
  - A beat put back as approved has a note that begins "Restored 2026-12-03".
  - A beat that changed again has its note rewritten, not a second one added.
  - The header's intro, its sound table (CROWD shouts are subtitled), the new "Meaningful sounds" paragraph and rows
    C10, C14 and C15 are updated.
  - The headings now give the model's lengths: Chapter V "about 2½ minutes", Chapter VII "about 4 minutes" and the
    whole story "about 13½ minutes". Chapter I's heading, "about 2½ minutes" (set by someone else), already agrees.
- **Not done, and not mine to do:**
  - `CONTINUITY.md` is untouched. The rows each change touches are listed below, for after the user's review.
  - The new lines are not recorded.
- **The timing model** is `outputs/broken-blocks/episode 1 - Ashes of the Oath/story-pass/timing2.mjs`. Run it from the
  repository root:
  - with no flag, it prints every stretch over 3 s, the chapter lengths as written, after pass 1 and now;
  - `--md` prints the tables below;
  - `--clips` prints the lengths of the clips.
  - `timing.mjs` beside it is the first pass's model, which counted words only.
  - This file is rebuilt by `build-pass.mjs`, from `head.md`, `tables2.md`, `changes.mjs` and `tail.md`.
- **Next:** the user's answers to the questions at the end, then `CONTINUITY.md`, the voice pass, and each clip
  re-planned from its beats.

## The revision: what was restored, and why

The first pass shortened or reordered a beat wherever the picture between two lines ran over 3 s. Under the widened
rule each of those changes was weighed again:
- **Put back as approved,** if the approved text passes once its own sounds count.
- **Kept,** if the stretch still has no meaningful sound, or if the change also serves story consistency (a list shown
  on its words).
- **New lines** are kept only where the user kept them (answers 1, 3 and 4 below).

**Restored as approved (20 beats):**
- **The cold open, P.2, P.4 and P.5.** It is back in its approved order, with its one spoken line (`GUIDELINE.md`,
  "Open in medias res": "at most one spoken line"). Pass 1 had broken that line with two shouts, and they are gone.
  - Its own sounds carry it: the gate, the bow, the fire, the cry, the sweep, the shield and the body on the stone.
  - Only its end is shorter: P.6 cuts to black on Bram's landing, and P.7's title comes at once.
- **I.11 and I.13:** the chest's knock on the marble; George's gulp, the crumb and the court's laughter.
- **II.3 and III.2:** Pell's breath and his cloth's squeak on the glass; Bram's knee on the stone.
- **V.5, V.16 and V.17:** the alarm, the Legion's roar and the ravagers led out; Selene's snorts and laughter; the
  emperor's whoop and the chest set down.
- **VII.6 and VII.8:** the bells, the horde and the sergeant's shout; the volleys and the fire on the roofs.
- **VII.16 and VII.19:** the gate's burst, "Shields!", the shields and the line's roar; the melee's steel, grunts and
  roar. Bram's "Hold the line!" (`b-line`), added in pass 1, is dropped.
- **VII.22 and VII.23:** the narrator's line on Bram (`n-bram-fell`) is back after his fall, whole. The duel is carried
  by its own blows, Bram's battle cry and his last breath, and the line on the mountain starts as written.
- **VII.27 and VII.28:** the crown's ring and roll; Selene led away.
- **VIII.9:** the banner tearing.
- **VIII.10:** cards only, as approved. The narrator's reading of the moral and "Next time", added in pass 1, is
  dropped, because the end titles are exempt.

**Back to the approved text with one timing sentence (5 beats):**
- **VII.5:** Maren under the host's rasping; Ilian's look and Mordrek's back at most 2.5 s.
- **VII.11:** Pell lights the beacon slowly; at most 3 s from the signal fire's roar.
- **VII.14:** the ram within 1.5 s of the narrator's line.
- **VII.26:** the last blinks under Vex-Ahl's climb; at most 3 s from them to the narrator.
- **VIII.8:** the summons flaring in the lava; the reading and the look at most 2 s each.

**Partly restored:**
- **I.15:** George and Tusker's quarrel comes back, one picture of at most 3 s under their own bickering. The user
  left this to us ("up to you"). The rest of the walk stays cut.
- **VII.7, VII.9, VII.15 and VII.20:** each is as approved apart from its new sergeant's shout. The fights on the wall
  and the four blows of the ram keep their full length again.
- **VII.17:** Bram's thought, "He had sworn an oath too", is back in VII.17. He speaks it in VII.21.
- **VII.21:** the duel as approved, with Bram's new line as he rises.
- **VII.29:** as approved up to Pell sitting down.

**Kept from pass 1, and why:**
- **No meaningful sound in the stretch:** I.4-I.6, I.8, I.12, I.14 (it takes Ignis's look and Bram's unease from
  I.15), II.1, II.4 (the user's answer 6), III.3-III.7, III.9, IV.1, IV.3, IV.4, V.1-V.3, V.8-V.10, V.20, V.21, VI.1,
  VI.3-VI.5, VII.1, VII.10, VII.12, VII.17, VII.18, VIII.1-VIII.3.
- **VII.4** is a places-far-apart note, not a timing: nothing of the Citadel is in view.
- **IV.5 stays cut.** The seal is a meaningful sound, but the writing before it, and the herald's run and chapter V's
  card after it, each still run over 3 s. V.1 and V.2 carry the sealed order.
- **V.6, V.7 and VII.3 are kept for story consistency.** Their own sounds would now carry the approved order. But each
  line names what is happening (Vira's "Boats, frogs, daggers", Florin's "My fleet! My ledger!", "he unlocked the
  Obsidian Door"), so the picture plays on those words (`film/guides/STORY_CONSISTENCY.md`).

## The user's answers (2026-12-03)

1. **The sergeants' shouts are subtitled.** C14 and the header's sound table say so. The four new shouts are now only in
   the siege; the cold open has none.
2. **The end titles after VIII.10 are exempt.**
3. **VII.18 stays,** with Vesper's new line, "My emeralds... my emeralds!".
4. **Bram's duel line `b-oath` stays.**
5. **VII.26's brave act needs no line.**
6. **II.4 stays one picture of 2 s.**
7. **I.15: "up to you".** Only the quarrel comes back (above).
8. **A title of at most 1.8 s:** "sounds good".
- **Selene's laugh counts** under the widened rule.
- **The old recordings may be used where their words match.** No beat needs one now (see "The new lines").
- **The clips are not re-cut.**

## How it was measured

- **Meaningful sounds:**
  - **A recorded line** is as long as its recording (`public/cinema-broken-g4/audio/manifest.json`).
  - **A new line** is timed at about 2.6 English words a second, a shout at 0.5-1.8 s.
  - **A sound without words** (a laugh, a cry, a roar, a cheer, or a story event's sound) is timed at the length the
    beat gives it on screen.
- **Picture:** the action each beat describes, at a believable pace, as approved and as it stands now.
- **Stretches without a meaningful sound** are measured across beats, chapter cards and clip joins.
  - A chapter card plays inside a gap.
  - Across clip 1's join the built clip counts: it starts with 1.1 s and ends with 2.5 s without one.
- **The result:**
  - **As approved,** 36 stretches ran over 3 s even with sounds counted. The longest was 10.0 s: VIII.2 into VIII.3,
    Mordrek in the ruins before Ilian's crowning.
  - **Now none does.** Four are exactly 3.0 s, at the limit: V.11 to V.12, VII.26 to VII.27, VII.27 to VII.28, and
    VIII.7 to VIII.8.

## In numbers

- **Beats in the pass:** 102 (Prologue to VIII.10, without I.1-I.3).
- **As approved:** 51.
  - 26 were never changed.
  - 20 were changed in pass 1 and are restored.
  - 5 are restored with one timing sentence.
- **Changed:** 50, of which 6 have a new line.
- **Cut:** 1 (IV.5).
- **New lines:** 6.
  - Two are spoken: Vesper's "My emeralds... my emeralds!" (VII.18) and Bram's "I swore an oath. Somebody has to keep
    one." (VII.21).
  - Four are sergeants' shouts in the siege.
  - No line was cut. No recording is split.
- **Dropped from pass 1:**
  - Bram's "Hold the line!";
  - the narrator reading the moral and "Next time";
  - the two shouts in the cold open;
  - `n-bram-fell` played in two parts.

| Chapter | As approved (s) | Pass 1 (s) | Now (s) | Heading now |
| --- | --- | --- | --- | --- |
| Prologue | 18.5 | 15.6 | 15.4 | about 15 seconds, then the title |
| I | 169.3 | 141.9 | 147.4 | about 2½ minutes |
| II | 31.3 | 23.8 | 25.3 | about 25 seconds |
| III | 96.2 | 74.3 | 75.8 | about 1¼ minutes |
| IV | 50.7 | 33.2 | 33.2 | about 35 seconds |
| V | 180.1 | 136.7 | 146.9 | about 2½ minutes |
| VI | 44.5 | 32.0 | 32.0 | about 30 seconds |
| VII | 280.9 | 187.0 | 243.4 | about 4 minutes |
| VIII | 107.9 | 93.5 | 96.7 | about 1½ minutes |
| **Whole film** | **979.4 (16.3 min)** | **738.1 (12.3 min)** | **816.1 (13.6 min)** | "The story, in order (about 13½ minutes)" |

The lengths are the model's estimates of the story, not the draft clips' lengths. Chapter VIII includes about 8 s of
end titles.

## The beats, chapter by chapter

- **Meaningful sound (s):** the seconds of lines and meaningful sounds in the beat, as approved / now (one figure if
  they agree).
- **Picture (s):** the beat's whole length, as approved / now.
- **Longest without a meaningful sound (s):** the longest such stretch that touches the beat, as approved / now. A
  stretch that runs across several beats appears in each of them.
- **Sounds that carry it now:** the sounds without words in the beat, besides its recorded lines. New lines and shouts
  are named; "its lines only" means its recorded lines carry it alone.

### Prologue · The cold open

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| P.1 | 1.8 | 2.2 | 0.4 / 0.4 | the gate bursting | none |
| P.2 | 1.5 | 1.5 | 0.0 / 0.0 | the bow drawn and loosed, the thock | **restored** (pass 1's "Draw!... Loose!" dropped: the cold open keeps one spoken line) |
| P.3 | 1.6 | 1.6 | 0.0 / 0.0 | fire bursting on the roofs | none |
| P.4 | 3.7 | 3.7 | 0.0 / 0.0 | its lines only | **restored** (back in its place after P.3) |
| P.5 | 1.4 | 1.8 | 0.4 / 0.4 | the sweep on two shields | **restored** (pass 1's "Lock shields!" dropped) |
| P.6 | 1.5 / 1.3 | 3.2 / 2.8 | 1.0 / 1.0 | the shield bursting; his body on the stone; black | cuts to black as he lands |
| P.7 | 0.0 | 4.5 / 1.8 | 5.6 / 2.9 | its lines only | the breath of black is gone; the title at once, at most 1.8 s (the user) |

### Chapter I · The Hallowed Crown

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| I.1 | 12.2 | 13.3 | 5.6 / 2.9 | its lines only | not in this pass (clip 1's fixer) |
| I.2 | 3.9 | 6.2 | 2.4 / 2.4 | its lines only | not in this pass (clip 1's fixer) |
| I.3 | 5.8 | 10.8 | 3.5 / 2.8 | its lines only | not in this pass (clip 1's fixer) |
| I.4 | 6.7 | 9.2 / 7.5 | 3.5 / 2.8 | its lines only | the line starts on the cut from Qin; frog, boats and assassin under it |
| I.5 | 4.4 | 8.0 / 5.7 | 3.6 / 1.3 | its lines only | the scholars behind Florin in one picture; his bite on "the Merchant Lords of Qi" |
| I.6 | 4.6 | 8.0 / 6.1 | 3.6 / 1.5 | its lines only | the snow takes the scouts as the line ends |
| I.7 | 8.8 | 10.3 | 2.9 / 1.5 | its lines only | none |
| I.8 | 7.3 | 11.3 / 8.1 | 3.3 / 1.5 | its lines only | avenue and throne under the line, Vesper in the emperor's picture; Bram's count under the herald's calls |
| I.9 | 11.2 | 14.4 | 3.3 / 1.5 | the staff knocks; a courtier giggles | none (Bram's count from I.8 plays under it) |
| I.10 | 11.2 | 13.9 | 1.5 / 1.5 | the court gasps, steps back | none |
| I.11 | 9.2 | 12.9 | 3.2 / 2.0 | the chest knocks on marble | **restored** (pass 1 dropped the chest on "my lumbar!") |
| I.12 | 6.2 | 9.7 / 7.9 | 3.2 / 1.9 | a drip on marble | Aaron passes the bent Florin and speaks as he stops |
| I.13 | 15.6 | 18.8 | 1.2 / 1.2 | a gulp, a crumb tinkles; the court laughs, the emperor first | **restored** |
| I.14 | 9.5 / 9.0 | 12.5 / 9.0 | 2.0 / 0.0 | he rises, still laughing; the cheer | all under the oath, on its words; Ignis's look and Bram's unease moved here from I.15; the cheer carries on |
| I.15 | 4.0 / 2.5 | 10.0 / 2.5 | 5.0 / 0.0 | George and Tusker bickering | one picture of at most 3 s: George and Tusker's quarrel under their bickering; the rest cut |

### Chapter II · The Great Beacon

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| II.1 | 7.8 | 10.8 / 9.8 | 5.0 / 2.0 | its lines only | the card over the first picture; the narrator starts as it fades |
| II.2 | 7.0 | 8.0 | 1.0 / 1.0 | its lines only | none |
| II.3 | 3.8 | 5.5 | 0.9 / 0.9 | a breath on the glass; one more rub, the squeak | **restored** |
| II.4 | 0.0 | 7.0 / 2.0 | 8.0 / 2.5 | its lines only | one picture of at most 2 s (the user); the feast's music carries into III.1 |

### Chapter III · The Consort Who Never Laughed

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| III.1 | 10.2 | 11.2 / 10.7 | 8.0 / 2.5 | its lines only | none |
| III.2 | 6.1 | 8.6 | 2.5 / 2.5 | his knee strikes the stone | **restored** |
| III.3 | 3.2 | 7.7 / 5.5 | 7.5 / 2.0 | its lines only | Vesper's smirk under the line; Bram's rise at most 2 s |
| III.4 | 8.7 / 7.7 | 14.7 / 8.7 | 7.5 / 2.0 | its lines only | the procession, the stare and her look under the line, in its order |
| III.5 | 11.2 / 10.5 | 18.0 / 12.5 | 4.3 / 2.0 | the doors close | each part on the words that name it; the walk one picture; the doors close as it ends |
| III.6 | 7.3 / 6.3 | 10.8 / 8.3 | 4.0 / 2.0 | the applause trails | he speaks at once; the applause under the line's end |
| III.7 | 7.5 / 7.0 | 9.5 / 8.0 | 4.0 / 2.0 | the gasp | the gifts he has tried seen under his line |
| III.8 | 8.4 | 10.4 / 9.9 | 3.0 / 2.0 | its lines only | none |
| III.9 | 1.4 | 5.4 / 3.7 | 6.0 / 2.6 | its lines only | she speaks at most 1.5 s after the narrator; the silence holds 2 s |

### Chapter IV · The Pale Chancellor's Plan

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| IV.1 | 5.6 | 8.6 / 6.4 | 6.0 / 2.6 | its lines only | Vesper whispers as he comes |
| IV.2 | 8.8 | 12.3 | 6.0 / 2.0 | its lines only | none |
| IV.3 | 6.4 | 10.4 / 6.4 | 6.0 / 2.0 | its lines only | he cuts in from the doors and crosses under his line |
| IV.4 | 6.3 | 12.3 / 8.0 | 7.5 / 2.8 | its lines only | Selene's look under "Light it!"; the beat after at most 1.2 s |
| IV.5 | 0.5 / cut | 7.0 / cut | 7.5 / cut | (cut) | **cut** (the sealed order is seen in V.1) |

### Chapter V · The False Flame

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| V.1 | 5.2 | 8.7 / 6.8 | 7.5 / 2.8 | its lines only | the card inside the gap; the sealed order in the herald's fist |
| V.2 | 7.0 | 12.0 / 9.3 | 6.0 / 2.0 | its lines only | he reads "Light it?" off the scroll; the look out under the line; the shrug at most 1 s |
| V.3 | 1.0 / 0.8 | 7.0 / 2.0 | 6.0 / 2.0 | the fire catches with a roar | the climb cut; the fire's roar within 2 s of the shrug; the pillar under V.4's line |
| V.4 | 7.9 | 7.9 | 1.5 / 0.0 | its lines only | none |
| V.5 | 8.2 | 9.7 | 1.5 / 1.5 | the alarm beaten; the Legion's roar; the ravagers led out, snorting | **restored** (the alarm within 2 s of Ignis looking up) |
| V.6 | 9.0 / 6.0 | 10.0 / 7.0 | 1.0 / 1.0 | its lines only | boats, frogs, daggers and the snap on their words (kept for story consistency) |
| V.7 | 7.3 / 5.3 | 10.8 / 7.5 | 4.5 / 2.0 | its lines only | the bell, the chair, the ledger and the bed on their words (kept for story consistency) |
| V.8 | 5.1 / 3.9 | 8.1 / 4.9 | 4.5 / 2.0 | the wolves leap, a howl | the look, the mount and the leap under the line; **the light in the southwest** (Yan's true bearing) |
| V.9 | 6.0 | 11.8 / 7.8 | 3.5 / 1.0 | its lines only | George mounted as he speaks; Tusker heaves under the line; the race runs into V.10 |
| V.10 | 7.2 | 9.2 / 8.0 | 3.5 / 2.3 | its lines only | the montage in the line's order, Jin first |
| V.11 | 4.3 | 6.8 | 3.0 / 3.0 | its lines only | none |
| V.12 | 7.2 | 9.2 | 3.0 / 3.0 | its lines only | none (3.0 s from V.11's line: at the limit) |
| V.13 | 7.7 | 9.7 | 2.0 / 2.0 | its lines only | none |
| V.14 | 4.6 | 5.6 | 2.0 / 2.0 | its lines only | none |
| V.15 | 14.9 / 14.4 | 14.9 / 14.4 | 0.0 / 0.0 | the milling, confused shouting; the splash | none |
| V.16 | 4.7 | 5.7 | 1.0 / 1.0 | her snorts, her laughter rising | **restored** |
| V.17 | 5.7 | 8.2 | 2.0 / 2.0 | the emperor's whoop; the chest set down, gems rattle | **restored** (the chest set down within 3 s of the line) |
| V.18 | 3.8 | 4.8 | 2.0 / 2.0 | its lines only | none |
| V.19 | 4.3 | 5.3 | 1.0 / 1.0 | its lines only | none |
| V.20 | 2.6 | 3.6 / 3.4 | 1.0 / 0.8 | its lines only | Florin out of the moat and the armies turning behind Vira, under her line |
| V.21 | 1.5 / 0.0 | 11.0 / 2.8 | 9.5 / 2.8 | its lines only | the emperor and Selene in one picture; Bram under chapter VI's card |

### Chapter VI · Again, and Again

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| VI.1 | 7.9 / 7.4 | 11.4 / 7.4 | 9.5 / 2.8 | its lines only | the card moved to V.21; Pell's lighting under the line |
| VI.2 | 9.5 | 10.5 | 1.0 / 1.0 | its lines only | none |
| VI.3 | 0.0 | 1.5 / 0.0 | 7.5 / 2.5 | its lines only | the pig reaches the gate as the line ends |
| VI.4 | 3.5 | 12.0 / 7.0 | 7.5 / 2.5 | its lines only | at most 2.5 s before his line; his fury and the turn under it |
| VI.5 | 6.1 | 9.1 / 7.1 | 7.0 / 2.5 | its lines only | all under the line; chapter VII's card follows at once |

### Chapter VII · The Obsidian Door & The Siege

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| VII.1 | 9.1 | 14.1 / 11.1 | 7.0 / 2.5 | its lines only | the card over the camp; the camp under the line |
| VII.2 | 9.5 | 10.5 | 1.0 / 1.0 | its lines only | none |
| VII.3 | 11.3 / 10.3 | 16.3 / 11.8 | 4.0 / 2.5 | the first flint strike | flint, the Door and Vex-Ahl under the line, in its order (also story consistency) |
| VII.4 | 7.3 | 8.3 | 4.0 / 2.5 | its lines only | places far apart: nothing of the Citadel in view |
| VII.5 | 3.0 | 7.0 / 5.5 | 4.0 / 2.5 | the host streams past, rasping; Maren rises | as approved, timed: Ilian's look and Mordrek's back at most 2.5 s after the host has gone |
| VII.6 | 2.8 | 6.8 / 6.3 | 4.0 / 2.5 | the bells ring; the horde comes on, rasping; "To the walls!" | **restored** |
| VII.7 | 4.0 / 5.5 | 9.0 / 7.5 | 4.0 / 2.0 | "Draw!... Loose!"; the thock; the archers cheer; they loose together | new "Draw!... Loose!" times the boy's shot; his shaking hands at most 2 s |
| VII.8 | 10.9 | 10.9 | 2.5 / 2.0 | volleys; fire arcs over | **restored** |
| VII.9 | 7.0 / 8.3 | 10.0 / 10.3 | 2.5 / 1.3 | the blinks; "On the wall! Swords!"; a cut on a shield, a cut back; a guard cut down, his cry; one shoved off the wall | new "On the wall! Swords!" as they appear; the four fights as approved |
| VII.10 | 4.7 / 4.2 | 9.7 / 5.5 | 3.5 / 1.3 | the brazier catches with a roar | Bram's order and the brazier under the emperor's cry |
| VII.11 | 4.7 / 4.5 | 9.7 / 7.3 | 4.0 / 2.8 | the beacon catches | as approved, timed: at most 3 s from the signal's roar to the beacon catching |
| VII.12 | 15.0 | 30.3 / 22.5 | 4.0 / 2.5 | its lines only | each action under its line; looks at most 1 s, Aaron's silence 2.5 s |
| VII.13 | 5.9 | 8.4 / 6.9 | 4.0 / 1.0 | its lines only | none |
| VII.14 | 2.5 | 6.5 / 5.8 | 4.0 / 2.3 | "Brace!"; the swing, grunting; the first blow | as approved, timed: the ram within 1.5 s of the narrator's line |
| VII.15 | 6.3 / 7.3 | 7.0 / 8.0 | 2.7 / 2.7 | the swing; the gate cracks; "Hold! Hold the gate!"; the swing; the bar splits; the swing; the gate bursts | new "Hold! Hold the gate!" between the blows |
| VII.16 | 3.6 | 5.6 | 2.7 / 2.7 | "Shields!"; the line's roar; the rush breaks on the shields | **restored** |
| VII.17 | 3.0 | 11.0 / 5.7 | 8.5 / 2.0 | its lines only | Bram turns on his line; the flight one picture of 2 s; his thought stays and is spoken in VII.21 |
| VII.18 | 3.5 / 2.6 | 7.0 / 4.4 | 8.5 / 2.0 | the chest bursts; `g-emeralds` (new) | new Vesper line (the user kept it); the side street cut |
| VII.19 | 7.0 | 8.0 | 4.0 / 2.2 | Bram's cut on a shield, his cut; a duck, a save, grunts; another struck down; the line thins under the roar | **restored** (pass 1's "Hold the line!" dropped) |
| VII.20 | 3.0 / 3.8 | 6.0 | 4.0 / 2.2 | "Lock shields!"; the sweep; two men hurled | new "Lock shields!" as he straightens; otherwise as approved |
| VII.21 | 10.5 / 14.0 | 15.5 / 17.0 | 3.0 / 1.2 | even: blade on blade, the pauldron scored; the shield shattered, thrown; `b-oath` (new); his battle cry; steel on steel, twice; his last breath; he falls on the stones | new Bram "I swore an oath..." as he rises (the user kept it); otherwise as approved |
| VII.22 | 8.5 | 11.0 | 2.0 / 2.0 | its lines only | **restored** (the narrator's line after his fall) |
| VII.23 | 7.4 | 8.4 | 2.0 / 2.0 | its lines only | **restored** |
| VII.24 | 3.4 | 5.9 | 2.5 / 2.5 | its lines only | none |
| VII.25 | 3.2 | 4.2 | 1.0 / 1.0 | its lines only | none |
| VII.26 | 3.0 / 3.5 | 8.0 / 6.0 | 5.5 / 3.0 | the blinks round the summit; the last blinks as he walks up | as approved, timed: the last blinks under the climb; at most 3 s from them to the narrator |
| VII.27 | 9.4 | 10.9 | 5.5 / 3.0 | the crown rings, rolls | **restored** |
| VII.28 | 5.0 | 7.0 | 3.0 / 3.0 | `n-selene-taken` (new) | **restored** |
| VII.29 | 1.0 | 8.0 / 5.2 | 9.0 / 2.7 | the End-Walkers blink away | as approved to Pell sitting down, under chapter VIII's card; the dawn moved to VIII.1 |

### Chapter VIII · Ashes of the Oath

| Beat | Meaningful sound (s): as written / now | Picture (s): as written / now | Longest without a meaningful sound (s): as written / now | Sounds that carry it now, besides its lines | What changed |
| --- | --- | --- | --- | --- | --- |
| VIII.1 | 7.6 | 11.6 / 7.6 | 9.0 / 2.7 | its lines only | opens on the summit's dawn (from VII.29); the ruins under the line |
| VIII.2 | 0.0 | 8.0 / 2.5 | 10.0 / 2.8 | its lines only | one or two pictures, at most 2.5 s |
| VIII.3 | 11.8 | 13.8 / 12.1 | 10.0 / 2.8 | the thin cheer | Ilian kneeling as the line starts |
| VIII.4 | 8.1 | 9.1 | 1.0 / 1.0 | its lines only | none |
| VIII.5 | 7.9 | 9.9 | 1.5 / 1.5 | its lines only | none |
| VIII.6 | 5.8 | 8.3 | 1.5 / 1.5 | seals pressed | none |
| VIII.7 | 12.3 | 13.3 | 3.0 / 3.0 | its lines only | none |
| VIII.8 | 7.8 | 12.0 | 3.0 / 3.0 | the summons flares in the lava | as approved, timed: the reading and the look at most 2 s each |
| VIII.9 | 11.9 | 13.9 | 2.0 / 2.0 | the banner tears in three | **restored** |
| VIII.10 | 0.0 | 8.0 | 0.0 / 0.0 | the end titles (exempt) | **restored** (cards only; the end titles are exempt: the user) |

## The sounds that carry a stretch alone

The stretches below pass only because of one sound without words: silence that sound, and the stretch runs over 3 s
(`timing2.mjs --load`). Each is the story's own event, on screen when it is heard, and has its cue in the beat.

| Beat | The sound | Without it (s) |
| --- | --- | --- |
| P.6 | Bram's body landing on the stone, as the picture cuts to black | 3.7 |
| I.11 | the chest's knock on the marble | 3.2 |
| I.15 | George and Tusker bickering | 4.5 |
| V.17 | the chest of emeralds set down | 4.0 |
| VII.5 | the host's clicking and rasping as it streams past Maren (its cue, carried on from VII.4, is now written in VII.5) | 5.5 |
| VII.6 | the alarm bells; the horde's rasping as it comes on | 3.3; 3.7 |
| VII.7 | the archers' volley | 4.0 |
| VII.8 | the volleys and the fire arcing over | 5.0 |
| VII.9 | a cut taken on a shield; an End-Walker shoved off the wall | 3.5 each |
| VII.10 | the signal brazier catching | 4.3 |
| VII.11 | the beacon catching | 3.6 |
| VII.15 | the gate bursting | 4.2 |
| VII.19 | Bram's cut on a shield; the gateway's roar as the line thins | 4.3; 3.2 |
| VII.21 | the blades in the even exchange; the shield shattering; his armour on the stones as he falls (that last cue added now) | 4.0; 3.5; 3.2 |
| VII.26 | the last End-Walkers blinking in as Vex-Ahl climbs | 4.0 |
| VII.27 | the crown's ring and roll | 4.5 |
| VII.29 | the End-Walkers blinking away | 5.2 |
| VIII.8 | the summons flaring in the lava | 6.0 |

## The new lines

For the voice pass. The shouts are CROWD cues from an unnamed Praetorian sergeant (C14), subtitled (the user,
2026-12-03). All of them are in the siege.

| Id | Beat | Speaker | Delivery | English | Chinese | About |
| --- | --- | --- | --- | --- | --- | --- |
| (shout) | VII.7 | CROWD: a Praetorian sergeant on the wall | shouted down the line, a held breath between the two words | "Draw!... Loose!" | 「拉弓！……放箭！」 | 1.8 s |
| (shout) | VII.9 | CROWD: a Praetorian sergeant on the wall | shouted as the End-Walkers appear among the archers | "On the wall! Swords!" | 「上城了！拔剑！」 | 1.3 s |
| (shout) | VII.15 | CROWD: a Praetorian sergeant at the gate | shouted between the ram's blows, his shoulder to the oak | "Hold! Hold the gate!" | 「顶住！顶住城门！」 | 1.2 s |
| (shout) | VII.20 | CROWD: a Praetorian sergeant in the passage | shouted as the giant ducks in | "Lock shields!" | 「盾牌合拢！」 | 0.8 s |
| `g-emeralds` | VII.18 | VESPER | a thin, frightened, greedy whimper as he scrabbles | "My emeralds... my emeralds!" | 「我的绿宝石……我的绿宝石！」 | 1.8 s |
| `b-oath` | VII.21 | BRAM | hoarse, wounded, quiet and certain, rising with his sword | "I swore an oath. Somebody has to keep one." | 「我立过誓。总得有人守住它。」 | 3.5 s |

**Sounds without words that this revision leans on, for the voice and sound pass:**
- **I.15:** George and Tusker bickering, overlapping and indistinct, in the same two voices as I.13.
- **VII.5:** the host's rasping, carried on from VII.4.
- **VII.21:** Bram's armour on the stones as he falls.

**The earlier cut's recordings** (`n-trust`, `n-next`, `n-signal`, `n-lazy`, `n-endwalkers`, `n-jin-split`, `n-five-a`,
`n-five-b`):
- **No beat needs one now.** VIII.10 is cards only again, so `n-trust` and `n-next` are not used.
- **Their words could not be checked.** The manifest (`public/cinema-broken-g4/audio/manifest.json`) holds only lengths
  and hashes, no transcripts, and this pass may not open the old episode's story file.
- **A warning about `n-trust`:** *The Warring States* (`src/cinema/warStory.js`) has lines with the same ids.
  - Its `n-trust` is "But the lords no longer trusted the Son of Heaven.", not the moral.
  - Its `n-next` is "The Spring and Autumn, the Warring States: the storm begins. Next time: the first Hegemon."
  - If the old episode followed it, its `n-trust` (5.03 s) is a story line, not the moral on the card.
- **For the voice pass:** listen to them before re-recording anything that might match.

**Dropped since the first pass's list:**
- Bram's "Hold the line!" (`b-line`);
- the narrator's `n-trust` and `n-next` over the cards;
- the two shouts in the cold open (P.2, P.5);
- `n-bram-fell` in two parts: it plays whole, after Bram's fall, as approved.

## What was cut, and why

**Whole beats:**
- **IV.5, the order written and sealed and the herald running out with a torch.**
  - As approved, it ran about 7 s, after a 5 s beat and before chapter V's card.
  - The seal pressed is a meaningful sound, but the writing before it and the run and the card after it each run over
    3 s.
  - The sealed order is seen in the herald's fist as he climbs (V.1), and Pell breaks its seal (V.2).
- **I.15, the lords leaving the hall, is cut down to one picture of George and Tusker's quarrel** (at most 3 s, under
  their bickering).
  - Ignis's measuring look and Bram's unease, which V.21 calls back, moved under the oath (I.14).
  - Cut: Vira humming (the optional cue `vira-hum`, U-39), Florin's hand on his back and Aaron looking north.

**Business cut inside kept beats** (each story point is kept; only pictures with no meaningful sound are gone or shorter):
- **P.6 and P.7:** the breath of black before the title; the picture cuts to black on Bram's landing.
- **II.4:** the sunset, the lamps coming on one by one and Pell's look along the towers are one picture of 2 s.
- **III.3 and III.9:** Bram's slow rise and the frozen silence after "Not funny" are 2 s each.
- **IV.4:** the beat after "Light it!" is Bram's bow and Vesper's smile, 1.2 s.
- **V.3:** Pell's climb up the tower.
- **V.21:** the armies' leaving, the emperor, Selene and Bram are two pictures, under 3 s with chapter VI's card.
- **VI.4:** Florin's stop and look up are 2.5 s.
- **VII.5:** Ilian's look and Mordrek's back take at most 2.5 s once the host has gone.
- **VII.12:** Ignis's "long moment" before he turns his back is a second.
- **VII.17:** the emperor's flight with Valen and Selene is one picture of 2 s.
- **VII.18:** Vesper's hurry through the side street; the beat opens on the chest bursting.
- **VII.26:** the emperor's brave act, Selene standing still and the raised blade share at most 3 s after the last blink.
- **VII.29:** Pell sitting down, under chapter VIII's card; the dawn and the beacon going out moved to VIII.1.
- **VIII.2:** Mordrek's walk in, Bram under his cape, Maren's kneel and Mordrek's horror are one or two pictures of 2.5 s.

**Given back by the revision:**
- **The siege:** the fights on the wall (VII.9), the four blows of the ram (VII.14, VII.15) and the melee in the gateway
  (VII.19) keep their full exchanges.
- **The duel (VII.21):** it keeps its full length.
- **I.13:** the emperor's slow turn and the crumb.
- **VII.29:** Vex-Ahl passing Pell.

## Places far apart

Every beat that shows one place from another was checked (`GUIDELINE.md` section 0). Only the Great Beacon at night may
be seen from afar.
- **V.8, fixed:** Aaron looked at "the light in the south". From Yan the beacon lies to the southwest (CONTINUITY 3.11
  measures it at 228°). Now "the light in the southwest".
- **VII.2, VII.4 and VIII.8, made plain:** Mordrek, Vex-Ahl and Ignis look toward the far Citadel or the east. Nothing of
  it is in the picture: their own plain, or Ignis's own road.
- **VII.12 and V.4-V.9:** the lords see the beacon's light at night. This is allowed.
- **The summit and the Citadel** are one place, an hour's climb apart (VII.23, VIII.1). This is not a breach.

## The CONTINUITY rows each change touches

`CONTINUITY.md` follows them since 2026-12-03 (the dated line at the head of its section 8). Each row below was brought
in line, with the rule's new wording in its 1.1 and the user's answers on clip 1:
- **0.6, the clip table:**
  - clip 4 is still I.12-I.15, with I.15 one short picture;
  - clip 8 is now IV.1-IV.4 (IV.5 cut);
  - clip 18 hands the dawn and the beacon going out to clip 19.
  - **The model's lengths now** (as approved in brackets):
    - clips 0-7: 0 15.4 s (18.5); 1 30.3 (30.3, the model's figure: the built clip is 50.4); 2 29.7 (35.6);
      3 49.3 (52.5); 4 38.2 (51.0); 5 25.3 (31.3); 6 33.5 (42.2); 7 42.4 (54.1);
    - clips 8-14: 8 33.2 (50.7); 9 35.8 (45.4); 10 27.3 (40.8); 11 39.3 (40.5); 12 44.5 (53.4); 13 32.0 (44.5);
      14 47.1 (56.1);
    - clips 15-21: 15 47.8 (56.1); 16 43.2 (52.2); 17 57.7 (64.1); 18 47.5 (52.3); 19 31.3 (42.5); 20 31.5 (31.5);
      21 33.9 (33.9).
  - Clips 2, 5 and 10 fall under 30 s. The clips are not re-cut (the user); a question below.
- **1.3, the user's notes:**
  - N-14 (the siege's fights on the sword-fight skill): the fights as approved, carried by their own sounds (VII.9,
    VII.19);
  - N-27 (the young archer intense: a shout or an alarm): the sergeant's "Draw!... Loose!" (VII.7);
  - N-28 (the fire from the sky explained): the volleys and the fire come first and `n-walls` follows, as approved
    (VII.8);
  - N-30 (the End-Walkers rush): the horde comes on at a run under the bells (VII.6, as approved).
- **3.7, the summit:** VIII.1 now opens there at the grey dawn.
- **3.11, Yan, the "Sight" row:** the story now says "southwest", which matches the measured bearing.
- **3.14, the Ashen March:** nothing of the Citadel is on its horizon (VII.4).
- **4.1, the Citadel:**
  - Bram has one new line (`b-oath`, as he rises in the duel); the narrator's line on him stays after his fall;
  - Vesper's whimper has words (`g-emeralds`);
  - the sergeant row gains "Draw!... Loose!", "On the wall! Swords!", "Hold! Hold the gate!" and "Lock shields!", all
    subtitled and all in the siege only;
  - Pell: V.3 has no climb; in VII.29 he sits under chapter VIII's card, and his dawn moves to clip 19;
  - Valen is snatched up within the one picture of the flight (VII.17).
- **4.2, the five lords:**
  - V.6-V.9: each lord's business under his own line, on its words; V.5 as approved;
  - V.8: the light's bearing;
  - VII.12: shorter looks;
  - I.14: Ignis's measuring look;
  - I.15: only George and Tusker's quarrel.
- **4.3, the realms' people and beasts:** V.6's frogs and VI.3's pig move to the words; V.5's ravagers stay as approved.
- **5, the light:**
  - VIII.1 opens on the summit's grey dawn with the beacon going out, which is chapter VII's last light moved into VIII;
  - clip 5's sunset (II.4) is one picture of 2 s.
- **6.1, the joins, clip by clip:**
  - 0-1: the title of at most 1.8 s, after Bram's landing;
  - 1-2: I.4's line starts on the cut;
  - 4-5: George and Tusker's bickering, then chapter II's card, at most 3 s to the narrator;
  - 5-6: II.4 into III.1;
  - 8-9: IV.4's 1.2 s, with the card in V.1;
  - 12-13: chapter VI's card over Bram at the end of V.21;
  - 13-14: chapter VII's card in VII.1;
  - 14-15: VII.5 ends at most 2.5 s after the host has gone, then the bells;
  - 16-17: the gate's burst into the pour-through, under 3 s to "Shields!";
  - 18-19: chapter VIII's card over Pell, and VIII.1 on the summit.
- **6.2, what clips 17-21 inherit:**
  - clip 17: Bram's `b-oath` in the duel, the narrator's line after his fall, the sergeant's "Lock shields!";
  - clip 18: VII.29 as approved up to Pell sitting down;
  - clip 19: it opens on the summit;
  - clip 21: the cards as approved, without narration.
- **6.4, what clip 0 takes:**
  - the approved order P.1-P.7, with no shouts;
  - the cut to black on Bram's landing;
  - the title at most 1.8 s.
- **8.2, the lines still to record:**
  - the six new lines above;
  - George and Tusker's bickering without words (I.15);
  - `vira-hum` is dropped with I.15;
  - `n-trust` and `n-next` are no longer wanted.
- **8.3, contradictions:**
  - #14 (the gatehouse stair) is unchanged: the emperor still comes down a stair in VII.17, and clip 17 still decides;
  - #18 (where the realms are): V.8 now gives the beacon at its true bearing from Yan, and VII.2, VII.4 and VIII.8 say
    that nothing of the far place is in view.

## Questions for the user

1. **Answered (B-08): the clips tile the movie with no overlap and no gap, and each keeps its length.** **Clips 2, 5 and 10** now run under 30 s by the model (29.7, 25.3 and 27.3 s). The clips are not re-cut, but should
   any be joined later, for example 4 with 5, and 9 with 10?
2. **Answered (B-08): an animal sound counts when it serves the plot, not when it is background; the maker decides from the story.** **Animal sounds.** Where an animal's sound is its army moving out, this revision counted it: the ravagers led out
   snorting (V.5), the wolves' howl as they leap (V.8). Where animals only run (hooves, trotters, piglins grunting as
   they run), it counted them as footsteps. Is that the line the user means? (CONTINUITY 1.1 carries it as the working
   rule, marked "proposed, not yet confirmed by the user".)
3. **I.15.** Only the quarrel came back. Is Vira humming wanted too? It would be a voice, and it fits the rule.
