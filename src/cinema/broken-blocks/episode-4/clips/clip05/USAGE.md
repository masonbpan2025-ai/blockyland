# Clip 5 · usage (`CLIP_SPEED_PROCESS.md` §9; made by the full order, `CLIP_PROCESS.md` §4)

| Round | Agent, model, effort | Wall time | Tool calls | Agent tokens (final context) | What |
| --- | --- | --- | --- | --- | --- |
| First build (the full order) | the episode's battle clip agent (`film-builder`, Opus 5.5), kept from clips 3-4 | about 5 h by the logs (the brief read and the battle probed before 08:40; the first delivery 08:46; the last 12:56), across two context compactions, one API stop and two session stops (each killed a running export) | about 140 (my own estimate across the compactions) | not known to me (the lead's harness has it) | the shared battle changed (`battle.js`: PT.rout 13.5, end 34, the rout west-north-west past the knoll, Chu walks on at 1.4 m/s after the break); the sword-fight test's acts V and III placed on the field; one crowd line and seven SFX takes; three builds (`deliver.sh 5 export build`: 341 s, 303 s, 136 s), three looks of my own (`clip05/look.mjs` on the bundle, two with the lens blur at 5 fps), no script checks by the user's rule |
| Round 02 (the fix brief, items 1-13) | the same agent (Opus 5.5), resumed | about 1 h 15 min by the logs (13:25 brief to the hand-back about 14:40), across one context compaction | about 60 | not known to me | B-1; S-01 to S-08; F-01, F-03 to F-09, F-11; the Gemini items 10-13. Three cry takes recorded; one export and four builds; five frame runs and one probe of my own; no script checks |

**Harness numbers (the lead's, 2026-12-19):** the first build ran across two session ends and one API error, so the harness counted only its last resume: 336 s, 10 tool calls, 177k subagent tokens (the battle agent `aa376002c00b92bda`). The runs before it left no usage record; the lead restarted the last `deliver.sh 5 export build` at 12:54. Length 25.63 s.

**Round 02 critics (the lead, 2026-12-19):** the Opus critic (`film-critic`, opus/xhigh): not yet, 1 blocker / 9 majors / 9 minors, mean 5.6; 1032 s, 79 tool calls, 254k subagent tokens. The lead's look: `round-02/LEAD-LOOK.md` (6 points). Fix brief `round-02/FIX-BRIEF-clip05.md` sent at 13:25 (S-04, S-08, F-11 taken). Gemini critic started 13:01, not landed when the fix round began.
**Gemini critic (round 02):** not yet, 4 blockers / 11 majors / 4 minors, mean 4.2; 13:01:44-13:22:21 (20.6 min, agy). Its four new points (G F-03, F-01, F-13, F-14) went to the builder as fix-brief items 10-13.
**Round 02 fix round, harness (the lead):** 3900 s, 148 tool calls, 199k subagent tokens (the battle agent). Length 27.87 s; mix 27.867 s exported 13:39 after the last timing/sound edit (13:35), picture rebuilt 14:20.

**Approved by the lead (2026-12-19, frames `build-critic/clip05/after-fix2/frames/frames5`, 140 frames, stamp 19:20:30Z):**
- **Held:** the BOOM with the four drummers and Zoltan's raised sword; the knee-height meet; act II before the duck; the cut and the slow fall from the struck man's front (t010000); the board3 block; `give`'s three in alarm; the rout from above with Sorin in frame; the three's fear faces on their own lanes; `past` from Sorin's shoulder with the cries.
- **Two face fixes, sent with clip 6's brief:** Sorin's dismay in `past`, and the struck man's shock in `slow`.
- **Left on the episode's list:** the black horse's coat.
- **Left for the render pass:** the scripts (BUILD.md).
