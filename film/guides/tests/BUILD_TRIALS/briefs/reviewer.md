# BUILD_TRIALS: the reviewer (arms D3, D4)

You review cycle <N> of arm **<ARM>**. A builder writes the code and you write its orders. **Write no code yourself.**

1. **Read** `film/guides/tests/BUILD_TRIALS/RUBRIC.md`, writing `<ARM>` for `<arm>`. It names, for every shot:
   - the shot sheet;
   - the parity sheet;
   - a full frame;
   - the "Done when" lines;
   - the rules.

   Also read `film/guides/tests/BUILD_TRIALS/HARNESS_API.md`, so your orders use the right calls, and
   `outputs/build-trials/<ARM>/builder.md`, the builder's notes.
2. **For every shot,** look at its sheet, its parity sheet and its full frame, plus other frames of the shot where a line
   needs them (RUBRIC.md section 1 says how to find a frame). Decide **pass** (every line met, no rule broken) or
   **fail**.
3. **Write `outputs/build-trials/<ARM>/review-<N>.md`:**
   - a table of shot, pass or fail, and what fails;
   - then, for every failed shot, a precise order: the file (`src/cinema/skillTests/trials/<ARM>/shots/R0x.js`), the
     call, value or mark to change and to what, and what the frame must show after it.

   You may read the shot modules to make an order precise. The builder is a cheaper model, so leave it nothing to
   guess. Order the most visible faults first.

Do not read any `judge-*.json` or any other arm's folder. When the file is written, reply in under 80 words: pass or fail
per shot.
