# Clip 6 · usage (`CLIP_SPEED_PROCESS.md` §9; made by the full order, `CLIP_PROCESS.md` §4)

| Round | Agent, model, effort | Wall time | Tool calls | Agent tokens (final context) | What |
| --- | --- | --- | --- | --- | --- |
| First build (the full order) | the episode's battle clip agent (`film-builder`, Opus 5.5), kept from clips 3-5 | about 2 h 20 min by the logs (the brief at about 14:50, after clip 5's two face fixes and `deliver.sh 5 build`; the delivery that worked 15:28-15:55; the 5 fps look and the fixes to 17:10), across one context compaction | about 110 (my own estimate across the compaction) | not known to me | the story and the annotated story; `clip06.js`, `clip06/` (timeline, sound, SFX takes, onsets, a battle probe), the page; 5 voice takes and 5 SFX takes (each a new id); three exports (the first two failed: the saddle needs a step, then a take's offset past its end), the delivery's build and five picture rebuilds; eight frame runs and two probes on the bundle; no script checks |

The harness's own numbers are the lead's to add (the agent id is in the hand-back).

**Harness numbers (the lead, 2026-12-19):** the first build, together with clip 5's two face fixes. The battle agent `aa376002c00b92bda`: 9482 s, 377 tool calls, 271k subagent tokens. Length 41.73 s.
**Round 02 critics (the lead, 2026-12-19):** the Opus critic (`film-critic`, opus/xhigh): not yet, 1 blocker / 8 majors / 9 minors, mean 5.3; 1122 s, 67 tool calls, 243k subagent tokens. The lead's look: `round-02/LEAD-LOOK.md` (5 points). Fix brief `round-02/FIX-BRIEF-clip06.md` sent at about 17:35. Gemini critic started 17:07.
**Gemini critic (round 02):** not yet, 7 blockers / 10 majors / 5 minors, mean 4.2; 17:12:57-17:32:54 (20 min, agy). Its new points (G F-01, F-02, F-03, F-05, F-06 part, F-07) went to the builder as fix-brief items 10-15; G F-02 overrode the lead's "not a finding" on the upright arrow.
**Round 02 build (the battle agent, 2026-12-19, about 17:45-18:37):** the fix brief's 15 items in one round; the delivery's export and build twice (18:03, 18:28) and one picture rebuild (18:20); three frame runs through the cinematic renderer (the whole clip at 5 fps, then the changed shots at 5 fps twice); no script checks.
**Round 02 fix round, harness (the lead):** 4393 s, 134 tool calls, 74k subagent tokens (the battle agent). 41.73 s; mix exported 18:29, picture rebuilt 18:39.

**Approved by the lead (2026-12-19, frames `build-critic/clip06/after-fix2/frames/frames5`, 209 frames, stamp 23:39:02Z):**
- **Held:** `read` with the rout behind him; the archer's draw; the arrow followed over the river with its trail into Sorin (7.2-10.0); the arrow in the outer thigh with "OW!" clear of it; the stop with dust; the mount on the knoll's top (`onSeat`); `away` with the duck; `stuck` with the arrow sharp; `flee` with the page; Zoltan's brow; `field` (`passAndRise` over Chu's ranks to the knoll and the fallen); the scowl in fury with the mouth moving.
- **Left as they are:** the duck is a forward lean; the stagger's hunch moves little; Zoltan's board sits lower right; the draw's twist (REVIEW F12).
- **Left for the render pass:** the scripts (`round-01/BUILD.md`).
