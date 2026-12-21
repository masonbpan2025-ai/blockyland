# Clip 7 · usage (`CLIP_SPEED_PROCESS.md` §9)

| Round | Agent, model, effort | Wall time | Tool calls | What |
| --- | --- | --- | --- | --- |
| First draft | one `film-builder` agent (Sonnet 5.5), high | about 70 min (first export and bundle at 25 min) | about 60 | the clip on clip 2's and 1's pattern: plan, 4 files, page, voice (Despina), 5 SFX takes; three frame rounds (the camera sides: Livia's face from the south-west) |

No script checks run (the lead's rule): no scout, measure or check-film-*. Own frames only (`frames-cine.mjs`).

**Harness numbers, first build (the lead's, from the task notification, 2026-12-19):** 2631 s wall time, 87 tool calls, 262k subagent tokens (a fresh `film-builder`, Sonnet 5.5 high, the speed process), built while clip 5 was being made by the battle agent (the user, 2026-12-19: "you can do 2 clips at a time now").

**The lead's look fix round (2026-12-19):** notes in `build-critic/clip07/LEAD-LOOK.md` (livia single, whisper profile, garden laughs, room lift). Two session ends cut the round; its last resume counted 1844 s, 36 tool calls, 250k subagent tokens (the runs before left no usage record). Picture-only rebuild, stamp 2026-12-19T18:21:22Z; the 12:55 mix stands.

- Follow-up (2026-12-19): `applyFaces` took the scene from `sceneOf(t)`, which found no shot (so the four garden faces were never scripted and stayed at the lords' stern rest); the directors now pass the scene (`applyFaces(t, 'garden')`). Caspian's open laugh (`EMOTIONS.laughOpen`, posed in `caspianLaugh` over the script) and Xavier's open-mouth beat now show; `livia` keeps her head turned 0.62 rad toward the lens.

**Approved by the lead (2026-12-19, third look, frames `build-critic/clip07/lead-look3/frames/frames5`, stamp 19:16:55Z):** the `livia` lens reversed onto her face, and Caspian's open laugh in `garden`. 20.5 s.
