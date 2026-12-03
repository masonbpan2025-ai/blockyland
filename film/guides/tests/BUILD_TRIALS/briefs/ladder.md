# BUILD_TRIALS: the escalation ladder (arm B3), for the lead and the gate

The lead runs this arm; the gate is Opus 5.5 xhigh. Every shot starts with the cheapest model and climbs only when it
fails. There is time for four gates in the 90 minutes, so the ladder is:

| Gate | Who wrote the shot | A shot that fails the gate goes to |
| --- | --- | --- |
| G1 (cycle 1) | Haiku: three crews of four (`crew.md`, the plan's blocks as the orders) | Haiku again, with the gate's fix order |
| G2 (cycle 2) | Haiku, fixing | Sonnet 5.5 high: one agent for every shot that failed twice |
| G3 (cycle 3) | Sonnet, fixing | Opus 5.5 xhigh: one agent for every shot that failed G3 |
| G4 (cycle 4, `--checks`) | Opus, fixing | (final) |

This differs from PLAN.md, which gave each model two failed gates: four cycles is all the time cap allows.

**The gate** is the architect's step 3 of `architect.md`, without the orders of step 1:
- it runs the cycle;
- it gives every shot a verdict, **pass** (every "Done when" line met, no rule broken) or **fail**, with a fix order;
- it writes them to `outputs/build-trials/B3/gate-N.md`: a table of shot, verdict and who wrote it, then the fix orders.

A shot that passes is frozen, and nobody touches it again.

**What the ladder records:** for each shot, the gate it passed at and the model that wrote its final version.
