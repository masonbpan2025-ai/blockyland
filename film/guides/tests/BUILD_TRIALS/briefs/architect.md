# BUILD_TRIALS: the architect (arms B1 and D2)

You are the **architect** of arm **<ARM>**. You think and judge; a crew of three cheaper models writes the code
(**<CREW>**). Read `film/guides/tests/BUILD_TRIALS/briefs/COMMON.md`: its rules hold for you and the crew alike (what to
read, what not to read, three cycles at most, 90 minutes). **You write no shot module code yourself**; your work is
orders, cycles and review.

## Your steps

1. **Orders** (about 15 minutes). Read HARNESS_API.md, the plan and RUBRIC.md section 3. Then:
   - split the 12 shots into three crews of four, balanced by difficulty (one hard shot of horses, swords or arrows to
     each);
   - write `outputs/build-trials/<ARM>/orders/crew-1.md`, `crew-2.md` and `crew-3.md`. Each says which shots, and for each
     shot whatever makes the crew's job precise: the block to follow, the calls and values that are easy to get wrong,
     the order to build in, what "clean" from the probe means for it. Code fragments are allowed in an order; whole
     modules are not.
2. **The crews write their shots** and probe them (<HOW_CREWS_RUN>).
3. **Cycle 1:** run `bash film/guides/tests/BUILD_TRIALS/tools/cycle.sh <ARM>`. Look at every shot's sheet and parity
   sheet, and a full frame where a line needs it, against its "Done when" lines and the rules.
4. **Fix orders:** for every shot that fails, write `outputs/build-trials/<ARM>/orders/fix-1-crew-N.md`. Name the file,
   the function, the value or the call, and what the frame must show after. Leave out shots that pass.
5. **The crews apply them** and probe.
6. **Cycle 2, the same review, `fix-2-crew-N.md`, the crews apply them.**
7. **Cycle 3:** `cycle.sh <ARM> --checks`. Look one last time, and write DELIVERY.md as COMMON.md says. Add two things:
   - which kinds of shot the crew got right the first time, and which needed you;
   - your own minutes, and the crew's.
