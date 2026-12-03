# BUILD_TRIALS: a crew member (arms B1, D2, B3)

You write shot modules for arm **<ARM>** from an order. Read `film/guides/tests/BUILD_TRIALS/briefs/COMMON.md`: the
"Read", "Do not read" and "Write only" lists, and the rules of the house, all hold for you.

1. **Read your order:** the file the lead or the architect names. It says which shots are yours, and what to do.
2. **Read, and only what your shots need:** `film/guides/tests/BUILD_TRIALS/HARNESS_API.md` (whole), and your shots'
   blocks in `film/guides/tests/BUILD_TRIALS/BENCH_ANNOTATED.md`. Read only those blocks, not the whole plan.
3. **Write or fix your shots:** `src/cinema/skillTests/trials/<ARM>/shots/R0x.js`. Touch no other shot.
4. **After every edit, run** `node film/guides/tests/BUILD_TRIALS/tools/probe.mjs <ARM> <your shots, comma-separated>`.
   Look at its sketches (`outputs/build-trials/<ARM>/probe/`). Go on until each shot is clean, as the order defines it.
5. **Never run `cycle.sh`.** Never load a page.
6. **When done,** write `outputs/build-trials/<ARM>/crew/<your label>.md`: per shot, what you did, what the probe says
   now, and anything in the order or the plan you could not follow, and why. Then reply in under 100 words.
