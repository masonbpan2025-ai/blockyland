# Drumming skill test · round 01 · build record

Builder: Fable 5.2 xhigh, 2026-12-09. Brief: the user, "ask a Fable 5.2 xHigh agent to create a druming skill with
theater mode test in @film/guides". Process: `film/guides/SKILL_BUILDER_CRITIC.md`.

## If I stop now

(Kept current. The newest state is first.)

- **The skill is closed and usable (2026-12-09, about 15:20).** The user on this bundle: "DRUMMING skill looks good.
  sample it using 30fps and create the corresponding NOTES and add it to the usable skills". Done the same hour:
  - **The library frames:** `outputs/references/skill-tests/DRUMMING/` (`frames30/` 1,333 frames, 8 `sheets/`,
    `shots.json`, `NOTES.generated.md`, a `# Moved` pointer as `NOTES.md`). The frames are this round's own samples
    (`outputs/skill-tests/drumming/round-01/samples/frames30/`, drawn 15:04-15:07 from the approved bundle, stamp
    `2026-12-09T20:04:42.066Z`), copied in; the sampler then ran as a detached job
    (`outputs/skill-tests/drumming/round-01/jobs/library.sh`, log `library.log`), drew none ("0 drawn now, 1333 in
    all") and wrote the sheets and the index. If the bundle is ever rebuilt, run the same command with `--redraw`.
  - **The notes:** `film/references/skill-tests/DRUMMING/NOTES.md` (`S1`-`S16`, `B1`, the critic's bars; the times
    were read on the frames: a strike's frame is the first frame at or after its sound, so the left stick's at 120
    is `t001267.jpg`, not `t001233.jpg`). **Its line numbers are those of `drummingMoves.js`, `drummingFilm.js` and
    `drummingStory.js` as they are now: change one of those files and correct the notes.**
  - **The index and the tables:** `film/references/skill-tests/NOTES.md` (9 closed skills; "Drums & Signals by
    Drum"; `B1` among the red flags); `film/README.md` (the skill in "Skills you can use in a movie", its
    sub-section, `check-film-drums` among the checks before a render and in the tools table);
    `film/guides/SKILL_ROADMAP.md` (the row closed, a Log row); `film/guides/DRUMMING.md` and
    `.claude/skills/drumming/SKILL.md` (the state, the pointer to the notes).
  - **One source file is newer than the bundle.** At 15:29 I corrected two lens comments in
    `src/cinema/skillTests/drummingMoves.js` ("her", not "his", for Hetta's shots; no code changed, the picture and
    the sound are the bundle's). The file's time is now after the bundle's stamp (15:04), so
    `film/scripts/on-bundle.mjs` will call this bundle STALE and will not record a check run on it. To clear it:
    rebuild in place (`jobs/build.sh nosound noframes`, a detached job; it keeps the mix), then the sampler above
    with `--redraw`; or run the checks on the page. The bundle itself was not touched: it is the one the user
    approved. (No other source of the page was newer than the bundle at 15:40.)
  - **Not done, on the coordinator's word ("no page checks, no critic"):** `check-film-drums.mjs` has never been run
    on the test's page, and no critic has read the test. Nothing is committed.
- **Round 01 is delivered (2026-12-09, 15:15).** Nothing is running; nothing is committed; no critic has run and no
  page check has run (both wait: the bundle goes to the user first). The report is
  `outputs/skill-tests/drumming/round-01/DELIVERY.md`.
- **The bundle:** `film/guides/tests/DRUMMING/skilltest-drumming-theater/` (double-click `watch-theater.cmd`), 44.4 s,
  built in place with its mix on the final code (the build that ended 15:07).
- **Done:** `src/cinema/cineDrum.js` (written fresh) and `tests/cineDrum.test.js` (23 tests, all pass:
  `node scripts/test.mjs --files src/cinema/cineDrum.js,tests/cineDrum.test.js`; four of them play the whole test film
  on box figures); the test film's code (`src/cinema/skillTests/drummingStory.js`, `drummingMoves.js`,
  `drummingCast.js`, `drummingFilm.js`) and page (`skilltest-drumming.html`), which loads with no page error;
  `film/guides/tests/DRUMMING/study.mjs` (`node film/guides/tests/DRUMMING/study.mjs` prints the check: nothing to
  name on the film, the "before" named); `film/scripts/check-film-drums.mjs` (written, not run); the docs:
  `film/guides/DRUMMING.md` (rewritten for any film), `.claude/skills/drumming/SKILL.md`,
  `film/guides/tests/DRUMMING/STORY.md` and `ANNOTATED_STORY.md`, the drumming rows of `film/guides/SKILL_ROADMAP.md`
  ("Scenes" and "Log"), the drumming row of the not-usable table in `film/README.md` (it stays not usable until the
  user has reviewed the test).
- **To build again:** one detached job, `outputs/skill-tests/drumming/round-01/jobs/build.sh` (the sound export, the
  Theater build in place, 1333 frames at 30 fps into `outputs/skill-tests/drumming/round-01/samples/`; about 9
  minutes), started with PowerShell `Start-Process` on Git's `bash.exe`; its log is `jobs/build.log`, read with
  `node film/scripts/wait-job.mjs --log=outputs/skill-tests/drumming/round-01/jobs/build.log`. Arguments `nosound` and
  `noframes` skip those steps. Stills at 1080 lines: `jobs/probe.sh "<times>" <outDir>` the same way.
  **Never change the film's code while the job runs**: the sound is exported first and the picture is bundled after
  it, so a change between the two puts them out of step.
- **Next (the lead's):** the user watches the bundle; then one critic round; the page checks after the user approves
  (`node film/scripts/check-film-drums.mjs skilltest-drumming.html`, and `--before`, first). What is still short is
  ranked in `DELIVERY.md`, section 8.

## Decisions

- No drum shot exists in `film/references/` or `outputs/references/` (searched 2026-12-09): the standard is the guide's
  physical numbers, each with where it comes from (DRUMMING.md, "Where the numbers come from").
- The drum's skin is at the drummer's hips (0.86 m for a 2.1 m figure): with the skin at 1.05 m the forearm came UP to
  the fist and the wrist would have had to bend 62-73 degrees to lay the stick on the skin (a wrist bends 58:
  cineGesture.js limitWrist), so the tip stopped 3-10 cm short. Measured in `outputs/skill-tests/drumming/round-01/probe2.mjs`.
- The old episode 2's `playDrums` was not read (forbidden); `cineDrum.js` keeps `drumStroke`, `drumPose`,
  `makeDrumStick` and `STROKE` as they were for crowd copies, so that file still loads.
- The corps' row is 8.4 m wide (drums at x = 4.2, 2.4, -2.4, -4.2), not 9.4: in a front wide the five people are a
  third of the frame's height at most (the row's width decides it), and every 10% of width is 10% of size.
- The cloth is thrown forward on an arc 0.8 m high and lands at (1.2, -3.0). Its first path (to (2.2, -2.3), 0.55 m
  high) put 405 of its points through the next drum and its drummer over the flight (measured by
  `outputs/skill-tests/drumming/round-01/probe6.mjs`, now a unit test). `coverPull` got `lift` for it.
- The solo, the before and the after are one beat at 120 that never stops: every cut between them falls on a strike
  (the first version left one stroke out at each cut, which a unit test written from the guide's "cut on a strike"
  named).
- The warden's close shot is filmed from the side he looks to, which is also the sun's: from the other side his face
  was in its own shadow and the lit side of his head was the brightest thing in the frame.
- The lens of every shot is `cineCrowdShots.fewSharp` on the heads of the few the shot is about, with the host 3.6 m
  behind them soft: with the story's one f-stop the host's faces were as sharp as the drummers'.
- In a close shot of a drummer the drum's skin is one of the few the lens holds (`soft: 2.5`): with the heads alone
  `fewSharp` opened to f/0.22 and the stick on its skin was 10 px soft (measured by
  `outputs/skill-tests/drumming/round-01/probe9.mjs`).
- The lens on the warden's blows stands 0.75 m above the great drum's skin: from 0.3 m (5 degrees) the hoop hid the
  skin and the mallet seemed to land on the rim.
- The skin gives 1.2 cm, not 1.6: at the warden's blows (power 1.3) it sank under its own hoop's top face and the
  whole drum head was dark on the frame of the blow (seen on a 1080-line still of 36.7 s; a unit test now).
