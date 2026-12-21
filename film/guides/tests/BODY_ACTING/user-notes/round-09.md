# The user's note that opens round 09 (2026-12-08)

The user wrote (no screenshot):

> "current arm movement in the movie are often weird and stiff. Create a new theater model test in
> @film/guides/tests/BODY_ACTING focus on all kinds of arm movement in a movie, such as pick a cup to drink, wave, put
> hand on other person's shoulder for encouragement, punch, pointing to objects, reaching for objects, throw objects,
> praying, hands on head because of fear, etc, and update @film/guides/BODY_ACTING.md, sample the theater mode test and
> update the corresponding NOTES properly when finished. Make sure the arm movements used proper rig and the movements
> are natural"

What it asks for, and where each is:

| Asked | Where |
| --- | --- |
| a new Theater Mode test in `film/guides/tests/BODY_ACTING`, on all kinds of arm movement | `film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater` (page `skilltest-arm-acting.html`; `src/cinema/skillTests/armActingStory.js`, `armActingMoves.js`, `armActingFilm.js`): twelve acts, 52.9 s |
| pick a cup to drink | Act V, 18.8-24.3 s |
| wave | Act I, 0-5.5 s (beside the head, a small answer, over the head from far) |
| a hand on another person's shoulder for encouragement | Act X, 38.5-43.5 s (after the fright of Act IX; two pats) |
| punch | Act VIII, 31.5-34.7 s (guard, jab, cross, at a bale) |
| pointing to objects | Act II, 5.5-10.5 s (a far thing on a straight arm; a near thing on a bent one) |
| reaching for objects | Act IV, 14.0-18.8 s (reach, pick-up, hand-over, set down) |
| throw objects | Act VI, 24.3-27.3 s (underarm toss and a catch); Act VII, 27.3-31.5 s (overarm, from two sides) |
| praying | Act XI, 43.5-49.7 s (one, then three, no two together) |
| hands on head because of fear | Act IX, 34.7-38.5 s (a thunderclap) |
| "etc" | a hand over the eyes (Act III), the mouth wiped (Act V), a fist raised (Act XII) |
| update `film/guides/BODY_ACTING.md` | "The user's fourth note", "Known limits: round 09", section 1 "Arm gestures", section 2 "Added in round 09", section 4 "Round 09", section 5 "Round 09's calls" |
| sample the Theater test, update the corresponding NOTES | 1,588 frames at 30 fps in `outputs/references/skill-tests/ARM_ACTING/`; `film/references/skill-tests/ARM_ACTING/NOTES.md` (new), a pointer in `BODY_ACTING/NOTES.md`, rows in `film/references/skill-tests/NOTES.md` |
| the proper rig | every gesture is solved onto the rig's own arm IK (`ikL/ikR`, `poleL/poleR`, `wristL/wristR`, `shrug`, `lift` of `poseFigure`; `wristFists`): `src/cinema/cineGesture.js` |
| natural movement | the guide's rules for arm gestures (thirteen then; fourteen since the second note below); what was checked and what was not: "Known limits: round 09" |

State when this was written: built by one agent in one round; the user has not watched it; no critic; no page checks.

## The second note (2026-12-08, after the user watched the test)

The user wrote, with one screenshot (the Theater at 0:04, Act I's wave from far, `wave({ high: 1.6 })`: the root end
of Bram's raised arm circled in blue, in the air beside his jaw, the trunk's top corner bare under it):

> "mostly good. Small issues: some arms are too detached from the body [Image #1];"

| What was wrong | Where it is answered |
| --- | --- |
| a raised arm's root end stood off the trunk: 8-11 cm in the waves (Act I), the hand over the eyes (III), the throw (VII) and fear (IX), 19-21 cm in the three raised fists (XII) | `src/cinema/ironFigure.js` `shoulderCaps` (the arm's box carried on from its pivot into the trunk; `cineGesture.js` `perform` calls it); no recipe lifts a shoulder more than 0.12 |
| nothing read it | `cineGesture.js` `shoulderGap`, in `study-arms.mjs`, in the page's `checkArms()` and in `tests/cineGesture.test.js` |
| the guide | `film/guides/BODY_ACTING.md`: "The user's fifth note", "Known limits: round 09" items 1 and 13, section 1 rule 14, section 2 "Added in round 09", section 4 "Round 09", section 5 "Round 09's calls" |
| the bundle and the samples | rebuilt in place; all 1,588 frames drawn again (`theater-samples.mjs --redraw`, new); `film/references/skill-tests/ARM_ACTING/NOTES.md` |

State after it: the fix was looked at by its builder only (stills of the page, the redrawn frames of Acts I, III,
VII, IX and XII); the user has not seen it; no critic; no page checks.
