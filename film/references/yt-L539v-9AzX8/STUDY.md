# Study: "100 rounds of 'make it more realistic'" (2026-11-28)

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/yt-L539v-9AzX8/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The user, 2026-11-28: "evaluate the youtube video carefully, and see what lessons you can learn from the video and let
me know how they may be used to improve the film building process and in particular the builder critic process".

## Sources

- **The video**: https://youtu.be/L539v-9AzX8, 进化中的阿陈, 「连发 100 轮「做得更逼真」，AI会把3D画面改成什么样子？直接看呆！」,
  860 s, uploaded 2026-11-28.
  - It is a Chinese retelling of ToggleOps' experiment, with its own caveats.
  - There are no subtitle files. The narration is burnt into the picture; it was read from strips of the subtitle band
    every 1.5 s (`subs/s00-s15.png`).
- **The original**: https://www.youtube.com/watch?v=Gh84DAzNap0, ToggleOps, "I told Claude 'Make it more realistic' 100
  times (It Almost Failed)", 893 s, 2026-11-23. Its English subtitles are in `source-toggleops/transcript.txt`.
- **The skill pack**: https://toggleops.com/op/toggle-studio. The page lists the pack's files and section headings
  (`source-toggleops/toggle-studio.html`), not their text.
- **On-screen documents** of the skill run, cropped from the video (`docs/`): `BARS.md`, `ROUNDS.md` ("Cook ledger"),
  `DIRECTOR_NOTES.md`, and a sound recipe.
- **Not reached**: the GitHub repositories Leonxlnx/room-at-dawn and Leonxlnx/mechanical-moon, because `gh` is not
  logged in here. Web searches found nothing on them or on Toggle Studio.

## The experiment

The same model, Claude Fable 5.2, started from the same poor "round 0" made by Haiku in 5 minutes for 4 cents. There
were two runs.

- **Plain run**: 100 rounds of one prompt, "Make it more realistic, use the reference as your inspiration, you have
  about 5 minutes". Each round edits the scene, renders a half-resolution preview to check it, and writes one change
  line. It had no skills and no human notes.
- **Skill run**: one long task of about 4 hours, an 11-shot film, with the Toggle Studio skill pack, a human director
  (Nick) giving notes, and a render farm for the final frames.
- They repeated it in three.js with a botanist's study. There the skill run started from Leon Lin's open-source room
  engine, and the plain run from Haiku's rough room.
- The Chinese narrator stresses that the comparison is not fair: different budgets, a human director on one side only,
  different starting points, and no full timing or cost published.

### What the plain run did

| Round | What happened |
| --- | --- |
| 1 | A big jump. Its own note: the ring's window lights were "way too dense, like a star field". The same shot and angle; the six hoops stayed. |
| 9, 14 | Tiny details on the gold. Its own note: "the improvement was quite modest". |
| 17 | The one big decision: the camera outside the shell, as in the reference. 73% of the picture changed. Then "the shell and the ring both came out way too dark". |
| 18-46 | Knobs: a thinner beam, a softer halo, brighter light, ragged holes; the star twice as bright at 45. |
| 47 | Ribs and port frames. Its own note: "reads a bit more like a cage". |
| 54-69 | The lens from 22 to 26 mm. The ribs flattened into bands (54), slimmed (59), widened into bands again (69). |
| 59-78 | No round changed more than 11% of the picture. It stayed on the same ring from 61 to 78 ("carved paving", "wood grain"). |
| 84, 91 | No picture: the preview was still rendering when its 5 minutes ran out. |
| 100 | The same star, beam and ring from the same side, plus a new glare spot. |
| three.js | Seven of the last nine rounds only changed light and colour: "brighter, then darker, then brighter again". The pages under the lamp were blown to pure white. |

### How the skill run worked

From its on-screen state files and the narration:

1. **Bars before building** (`BARS.md`, "what 'real' means, part by part"). A table gives each part, what "real"
   means for it, and the reference that must be beaten. For example, the shell panels must read "as thousands of
   plates at 3 scales ... never a uniform texture", and must beat the right half of `target.jpg`. Each part is scored
   out of 10, and the weakest is worked first. Its "number one" bar was depth: "every wide has something within a few
   units of the lens, the subject mid, and a far layer fading into haze ... parallax visible in every clip".
2. **Fresh critics against a reference bar.** Two fresh-context Claude critics, as art directors, scored every shot out
   of 10, with the reference (Leon's film) set at 8.5. The first pass gave 2.8-5.8. The ledger records disagreement
   honestly: "the two critics differ by more than 1.0 on most shots ... that needs a third critic, not run (out of
   time)", and "the fresh-context critics never reached their 7.5 bar on ...". In three.js, the critics' question was
   "would a stranger call it CG?".
3. **The main rule: a problem that survives one fix means stop guessing.** The model then researches how professionals
   do it, and rebuilds that way. The director's notes say it again: "no repeat rounds, change the method".
   - **The sea**: a solid surface with three sizes of ripples, and flat-faced blocks for rocks instead of balls.
   - **Fog** that darkened everything (the waterline at 96, then 77, out of 255): it researched how real fog scatters
     light, turned on volumetric shadows, and deleted the fake light-beam cards.
   - **A close-up of gears** that did not improve over four previews: it rebuilt the shot from scratch.
4. **The human director's notes are kept verbatim and numbered** in `DIRECTOR_NOTES.md`. One example: "Note 15 (Nick,
   2026-11-20: REAL GAS, MIST AND LIGHT IS PRIORITY ONE, above all design work)". The manager then wrote down what it
   found in the setup ("why it reads fake") and what to do. Per the pack's template, a note is closed only with a
   still that proves the fix. A manager gate ("NOT ready yet") stands before a sheet goes to the director.
5. **The cost is measured one setting at a time.** "Measured, one change per run ('diagnose by bisecting')". A hero
   frame went from 361 s to 14.6 s by capping the shadow buffer. A shot went from 325 s to 4.2 s with no see-through
   shadows. Changing the key light's volume was measured too: "120 vs 132 s (not the cause)". Every number goes in the
   ledger.
6. **The same shared-machine pains as ours**: "a full 11-shot sheet that took 56 s at 08:50 took > 12 min at
   09:00-09:15 (shared machine: another job holds the same render slot) ... batching changes", and "lost about 45 min
   to a stuck sheet job whose slot lock I could not release".
7. **Motion has a written bar** ("at least 12 moving things, nothing standing in any shot"). It is checked cheaply: the
   camera frozen, quarter-size frames, the first frame against the last of every shot (30-89% of the picture changes).
   The full film is never played back until the final render.
8. **Cheap and dear changes run at different speeds.** One part is tested alone from named views. Variants of a value
   are rendered in one session. Slow parts are cached. A preview comes at least every 20-30 minutes, and no render on
   the work machine runs longer than 20 minutes (`render.py` stops it).
9. **Sound is written as a recipe that says what it is meant to sound like** ("a deep low hum of a vast metal
   structure, slowly growing"), with layers, pitch, low-pass filter and level over time.

### The pack's structure, from its file list

- **Router**: `SKILL.md`, which says to open 2-4 skills to start, never all of them. `ARCHITECTURE.md` gives the loop
  order and the hand-offs; `BRAIN.md` gives the rules every skill follows. In all: 193 files, "138,430 words of
  method", "7,760 hard numbers".
- **`00-studio-loop`**:
  - Its steps: intake, target and bars, "prove the hardest part first", a harness (before round 1), the round, a gate,
    a stop check, a "slop ban list", shipping, never.
  - Its templates: `BARS.md`, `BRIEF.md` (bar per shot, a budget set before launch, the look, the notes in the user's
    words), `DECLARED.json`, `QUALITY.md`, `ROUNDS.md` (a ledger, decisions made without asking, director notes
    verbatim) and `USER-BRIEF.md`.
  - Its scripts: `color_check.py`, `side_by_side.py`.
- **`01-art-direction`**: references first; idea tests; the look dealt before the shot list; the shot list; scale,
  depth and reveal; light and grade set once; "the fake-3D tells (check every frame)" (`tells.md`: "what makes 3D read
  as fake, and the fix; removal is not enough"); who decides; a look library; "guard against recreating a reference".
- **`02-blender-film`**: iteration (three kinds of change, three speeds), performance ("time it, find the real cost,
  fix that"; "profile by bisecting"; `ablate.py`, `bench.py`, `variants.py`), and pitfalls ("quality drift (the
  expensive one)", "seeing what is actually there", motion, cost surprises, budget and process).

## The narrator's two conclusions

1. Do not be taken in by "one round beats a hundred". The two runs did not start from the same line.
2. The plain run's illness is the one we all have: "using AI as a wishing well". Unhappy, you say "more realistic",
   "more premium", "optimise again", and leave the standard for the model to guess. With no ruler, no breakdown, and
   no "if one fix fails, research" discipline, after the first dozen rounds only knob-turning is left. "Prod it a
   hundred times and it idles a hundred times." Spend a few minutes spelling out what counts as a pass, and look at the
   key checkpoints yourself to steer.
