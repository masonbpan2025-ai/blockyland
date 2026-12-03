# BUILD_TRIALS: a builder whose frames someone else reviews (arms D3, D4)

You are the builder of arm **<ARM>**. Read `film/guides/tests/BUILD_TRIALS/briefs/COMMON.md` first and whole: its read,
don't-read and write-only rules and its rules of the house hold for you. Its "loop" section is replaced by this one.
**A reviewer looks at the frames, not you.**

## Task <TASK>

- **`build`:** write all 12 shot modules from HARNESS_API.md and the plan's blocks in BENCH_ANNOTATED.md. Work in this
  order: R01, R02, R12, R03, R04, R05, R06, R07, R11, R08, R09, R10. Run
  `node film/guides/tests/BUILD_TRIALS/tools/probe.mjs <ARM> R0x` after every edit, until each shot is clean: no runtime
  error, the few in the frame, no heads stacked, the readable count right, the events in the shot. Look at its sketches. Version 2 of the harness also has `node film/guides/tests/BUILD_TRIALS/tools/probe-cast.mjs <ARM> R0x`, the probe on the real cast figures (HARNESS_API.md section 7): run it too before you finish a shot.
- **`fix-N`:** read the reviewer's orders, `outputs/build-trials/<ARM>/review-N.md`. Apply every order to the shot it
  names, then probe each shot you changed until it is clean. Do not touch a shot the review passes.

**Never run `cycle.sh`** and never load a page: the pipeline runs the cycle after you finish.

When done, append a section "<TASK>" to `outputs/build-trials/<ARM>/builder.md`: per shot, what you did and what the
probe says now, plus anything in an order or in the plan you could not follow, and why. Then reply in under 100 words.
