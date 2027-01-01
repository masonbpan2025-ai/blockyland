# Episode 3 · The First Hegemon · RESUME (the take-over record)

**RESUMED 2026-12-24 at the user's word ("go, follow the coordinator"; the coordinator is the session "Sword fight theater intensity test": tell it once when the episode is ready for review, or when a drawing job fails). F is judging and fixing 22-25. The note below is the state it resumed from.**
**READY FOR THE USER'S REVIEW (2026-12-24, ~07:10 EST): all 26 clips 0-25 built with the shared face mends; clips 0, 1 at 11:33 UTC; nothing running. Picture only judged on stills; no script checks, no sound pass, no commit. NEXT: the user's notes; then sound and the full-movie render on approval.** Earlier the same day: - **2026-12-24 ~02:45 (the lead):** clip 2 has lamps at its gate (`clip02/lamps.js`, stamp 07:11:15Z), passed. E now puts the same lamps in clips 3, 4 (flash), 5-7 where the gate shows, and 22's flashG. F: hero, dropped and thrown torch flames of 9, 10 fixed and passed (`clips/torchFlame.js`); now the Horde copies' flames (`westmarchBattle/horde.js` flames(), to follow the drawn torch), one more build of 9 and 10. New-look look-over: 3, 5, 7, 9, 10, 12, 13, 15, 17, 21 good (but for the flames); 4, 14, 16, 18, 19, 20 good too (looked at 03:00); 6 by E's pictures. LAST: the trailer (a8c19cb46fd25e752) redraws its shots from clips 2, 3, 4, 9, 10 (capture.mjs, stale stamps), builds 0 and 1; then report to the user and once to the coordinator. **Lamps DONE and passed by the lead (12-24, stills only):** clips 3, 4 (flash now has clip 2's night light), 6, 7 and 22 rebuilt with clip 2's gate lamps; clip 5 not touched. Left: F's Horde flames (9, 10), then the trailer builder redraws shots taken from changed clips (2, 3, 4, 6, 7, 9, 10, 22, 24) and builds 1 and 0, then report. **Trailer pass (12-24 ~05:50):** 23 stale shots, those of clips 2, 3, 4, 6, 7 redrawn; `trailer-B21/finish-1224.sh` does the rest (7 `buckle`, 9, 10, then builds 1 and 0) once clips 7, 9, 10 are final. **Clip 7 FAULT:** new build lacks Haldor's eye whites, pupils, teeth from 23 s (suspect: shared `settleLayers` in `compactCast`, since 12-23 09:24); agent E finds the cause and mends it locally. Faces in 22, 24, 25 whole by the lead's eye. **~06:30:** clip 7 mended (stamp 10:30:59Z): cause = `settleLayers` + the early return in shared `cineFaceAct.js` line 329 (told to the coordinator, not edited by us); local fix `clips/faceSteps.js` keepFaceSteps, now going into 3, 4, 6 (E) and 9, 10 (F, who also turns the Horde torches away from their bearers' heads: one tip came out of a nose at clip 9 31.4 s). Clips 13-20 need the same call at their next build. Then the trailer: `finish-1224.sh`, plus any shot of 3, 4, 6 whose faces were wrong. **~07:20:** shared mends (eyes, hair, mouth ends) are in `outfitLayers.js` + `cineFaceAct.js` (coordinator); proved in the picture on clips 4, 6; all main clips 2-25 rebuilt for it, 8 close-ups each in `build-critic/faces-1224/n<clip>` (log `all.log`); clips 9, 10 torches passed. THEN the trailer: redraw `buckle` (7), 9's and 10's shots, `bChief` (3); other captures stay although the stamps are newer.
- **2026-12-24 (the lead):** 22, 23, 25 looked at and passed (22 rebuilt 05:33:46Z). F: clip 24, one round (man the boats at 13 s; less sun glare 29.9-35.6 s). E (a2affd153f976aa2d): clip 2, lamps at the gate (its gate shots are nearly black in the new look; pictures `clip02/look-1224`). Clip 24 DONE and passed (stamp 2026-12-24T06:03:30Z; the trailer needs no redraw). The lead: a light look, 8 pictures a clip, three clips at a time (the coordinator asked for small jobs), at clips 3-7, 9, 10, 12-21 in the new look (`build-critic/newlook-1224/cN`, logs `logs/fewN.log`; 3, 9, 13 sent first), since nobody had looked at them in it. Then: mend what is found, report to the user and the coordinator.

**PAUSED AGAIN 2026-12-23 22:35 local (the user: "pause all jobs and stop existing ones. Persist the states so that I can restart later"). START HERE. Start nothing until the user says to go on.** (It had been resumed at 22:02.)
- **Finished since 22:02:** the trailer, clips 0 and 1 (round 13; stamps 2026-12-24T03:16:56.640Z and 03:16:21.622Z; bow clear of the sleeve, `tusk`/`smash` sharper, `bOath` and `beam` drawn again; looked at by its builder and the lead: good). Clips 8 and 11: the dismounts looked at by the lead, hands clear of the head: good. Clip 22 rebuilt with `wide: true` (22:03).
- **Stopped:** builder F, and clip 22's picture job (all 199 pictures were already drawn). No source file was being changed: F had only looked.
- **Playable now:** all 26 bundles. Clips 24 and 25 silent with subtitles; the rest keep their sound.
- **Left to do:** clips 22-25 only. All pictures of 22, 23, 24, 25 are in `build-critic/clipNN/pics-1223`. F had opened the pictures of 23, 24, 25 and of 22 to about 34 s, but WROTE DOWN NO FINDINGS and changed nothing: treat all four as not yet judged.
- **To go on:** 1) no job to start: `restart-1223.sh` is all done, do not run it again; 2) resume F (a6acc287493a526fc) by SendMessage, or a fresh film-builder on `build-critic/clip22/BUILD.md`: judge 22-25 (B-28, B-30 to B-33, the bow, the lords' dismounts in 22), one fix round a clip (22 and 23 `deliver.sh <n> build`, no time moved; 24 and 25 `--silent`); 3) if clip 24 is rebuilt, the trailer's `bOath` is stale: `trailer-B21/BUILD.md` (trailer builder a8c19cb46fd25e752); 4) the lead looks at every changed shot, then tells the user; 5) delete `film/scripts/pics-tmp-F.mjs` and `pics-tmp-lead.mjs`.
- **Rules in force:** no script checks and no new sound until the user asks (`film/EPISODE_ORDER.md`); commit nothing unasked.
- **Waiting on the user:** whether the title "The First Hegemon" / 第一霸主 should change too; the lesson on clip 25's end card (the first is used); pop-ins of clips 4-7 and 13-16.

**Numbering (PLAN §4.5, 2026-12-15; the clips README has it too):** file numbers follow the split: row 4a = clip 4, row 4b = clip 5; PLAN rows 5-13 = clips 6-14; 14a-14b = 15-16; 15a-15b = 17-18; 16a-16b = 19-20; rows 17-29 = clips 21-33; clip 0 last. PLAN.md is not renumbered; a clip's files say "row 4a".

**The other battles are being re-made (2026-12-18 ~20:00, B-10: "discard other battle related clip and use the non
speed process to re-make them as well similar to what you have done for clip 3 to 7"; the full order).**
- **Discarded** (every version in `EP/build-critic/clipNN/discarded/`, never opened): clip 2 (I.1), clips 9-10 (II.1-II.2,
  Westmarch), clips 13-20 (III.1-III.5, Reedford); clip 16's `heavyRun.js` and clip 19's `castKit19.js` with them.
  The record of the move is `EP/build-critic/discard-B10.log`. **Kept in place:** `clip02/sets.js` and
  `clip02/timeline.js`, because clips 3-8 and 22, `yanBattle/field.js` and `pockets.js` import them. Clip 21 (III.6)
  is not a battle and stays. **Broken until re-pointed:** `clip00.js` imports the discarded `clip20/fight.js` (its
  bundle theater0 still plays).
- **Briefs:** `EP/build-critic/battles-B10/COMMON.md` (for all three), then each builder's own:
  - **E** (film-builder, continued, agent id a2affd153f976aa2d): clip 2 on `yanBattle/` and the archery test.
    Brief: `clip02/round-01/BRIEF-clip02.md`. Hand-back: `clip02/HANDBACK.md`.
  - **F** (film-builder, new, agent id a6acc287493a526fc): Westmarch, clips 9-10, on the fight-scenes test, the horse
    test's Act VIII and the army engine. Brief: `clip09/round-01/BRIEF-clip09.md`. Hand-back: `clip09/HANDBACK.md`.
  - **G** (film-builder, new, agent id a5bc9bbad05853f1d): Reedford, clips 13-20, on the magic-vfx and alliance-rush
    tests. Brief: `clip13/round-01/BRIEF-clip13.md`. Hand-back: `clip13/HANDBACK.md`.
- **The order:** each re-tells its battle once, builds its first clip only (2, 9, 13), hands it over and stops. The
  lead reports the three to the user. After the user approves a clip: its critic round (Opus film-critic and Gemini,
  `lead-critic-frames.sh` and `lead-gemini-critic.sh`, as for clips 5-7), the builder fixes, then the next clip.
  When a battle is done, the clips that flash it are re-pointed (clip 0; clips 11-12 and later flashes of Westmarch;
  clip 21 and later flashes of Reedford), as `yan-repoint/` was.
- **21:50: F handed back clip 9** (`clip09/HANDBACK.md`): 52.2 s, a Horde of 330 (22 units), theater9; clip 10 re-told in STORY/PLAN, not coded. F waits for the user. Its questions: approve clip 9; the guards fall where they stand, not thrown 2.3 m as in the test (the lead: keep, the film's rule that a blade never throws a body); 330 enough; the ring round the families at 10-17 m. E (clip 2) and G (clip 13) still at work.
- **22:05: E handed back clip 2** (`clip02/HANDBACK.md`): 55.0 s, the 234 raiders before the gate, theater2. `END` 34.2 -> 55.0, `E.BLOWS` [2.7, 5.2, 12.7]; `S.wide2` 17.8 kept (clip 4's flash). Open: clip 3 does not yet carry what clip 2 leaves in the gate (the axeman's body and axe, the arrows, the scroll, the twelve archers on the wall) and its flurries run from `END2`: the lead's plan is a continuity touch-up of clip 3 by E after the user approves clip 2. The champion is now the Chief's strongest axeman; the kneeling line is the garrison on the wall (both marked B-10 in STORY I.1). G (clip 13) still at work.
- **~22:15: the user on clip 9 (B-11, NOTES.md):** raiders through the palisade at 0:16; "run!" with nobody moving at 0:44. Not approved. F continued with `clip09/round-02/FIX-BRIEF-clip09.md` (ends in `round-02/FIXED.md`). The lesson is in `battles-B10/COMMON.md`; sent to G; E sweeps clip 2 for the same faults (`clip02/round-01/BUILD.md` "B-11 sweep") before the user watches clip 2.
- **~23:35: E finished the B-11 sweep of clip 2** (`clip02/round-01/BUILD.md` "B-11 sweep"; usage in `clip02/USAGE.md`): the ram's roof stopped at the wall face (it ran 1.4 m into the wall), pushers and crew clear of each other and the wheels, the host on clip 7's `liveCopy` (axes up only on the roar, the jeers), two boards in `lock`, one sound cue; theater2 rebuilt, stamp 2026-12-19T04:32:28.544Z. The lead draws its own 5 fps frames (`clip02/lead-look/`) and looks at the moving shots before reporting clip 2 to the user.
- **~23:45: G handed back clip 13** (`clip13/HANDBACK.md`; usage `clip13/USAGE.md`): 52.3 s, theater13 (stamp 04:42Z), the alliance-rush world on Reedford (`reedBattle/`), ~226 coalition + ~190 Chu + the dragon in the big views. G's own shortfalls: no leap from the boats (crew hidden on landing), the shamans do not act on "Shamans—loose!", the sky reads as day, `ridge`/`host` not seen at 5 fps after the last lens change. G's three questions (MV world as a second generated world for clip 14; trio/boy/Bors/leap in a round 02 or clip 15; clip 21 re-pointed to `clip13/sets.js`). The lead draws its own 5 fps frames (`clip13/lead-look/`) before reporting.
- **~00:00: the lead looked at clips 2 and 13 at 5 fps** (`clip02/lead-look/LEAD-LOOK.md`, `clip13/lead-look/LEAD-LOOK.md`) and sent both back before the user watches. Clip 2: the four in `burst` frozen as the gate bursts; the Chief's 3.8 s frozen pose in `tauntB`. Clip 13: nobody acts on "Shamans—loose!" or "Vanguard—break their line"; the still, even row in `levee`; the haze sheet as a hard-edged card in `boats`; the dragon not wading; the glare on the caps and the horizon towers in `host`. G's three questions answered in its LEAD-LOOK.md. E and G resumed; each ends with a "Lead look" section in its BUILD.md and a new stamp; the lead looks again before reporting.
- **~00:15: F handed back clip 9 round 02** (`clip09/round-02/FIXED.md`; usage `clip09/USAGE.md`): 337 own routes through the gate only (audit 0 in solids), `ram` 2.7 s/`burst` 2.1 s (third blow 14.4), the run on "run!" at 43.95, the live ring, her face in `mother`; theater9 stamp 05:12:43Z. F's own shortfalls: two huddlers overlap 0.18 m at 44.8, a dense stream 18-33 s, the prayer shot not re-looked. The lead draws its own 5 fps frames (`clip09/lead-look/`) before reporting.
- **~00:35: the lead looked at clip 9 round 02 at 5 fps** (`clip09/lead-look/LEAD-LOOK.md`) and sent it back to F: raiders still walk through the swung-in left gate leaf at 15.6-16.0 (the leaves were not in the solids); the run is barely seen (families still through the line in `cower`, ~0.6 s at the start of `mother`); blank faces and a shut mouth on "Somebody help us!"; the packed huddle with the 0.18 m overlap; `prayer` not re-looked. F resumed; ends with a "Lead look" section in `round-02/FIXED.md` and a new stamp.
- **~00:30: G handed back clip 13 lead-look fixes** (`clip13/round-01/BUILD.md` "Lead look"): the shamans throw six glow arrows by hand on "loose!" (G's own arrows, not the MV volley: `gen-magic.mjs` not written), a new `vanguard` shot = AR `crest`; `levee` now shows the coalition; haze sheets removed; the dragon wades at 1.4x with spray; sun 1.8; horizon towers left (the game's land); nobody vanishes. Stamp 05:22:16Z. The lead draws `clip13/lead-look2/`.
- **~00:45: the lead's second look at clip 13 passed** (`clip13/lead-look/LEAD-LOOK.md` "Second look"): reported to the user for review (theater13, stamp 05:22:16Z). Left open, told to the user: the hand-thrown stand-in volley (the MV volley comes with `gen-magic.mjs`), the glint on the caps in `host`.
- **~00:45: E handed back clip 2 lead-look fixes** (`clip02/round-01/BUILD.md` "Lead look (2026-12-19)"): the four in `burst` each answer the third BOOM (g0 flinch, g1 a step back, g2 board high, Aaron to the quiver); the Chief acts `tauntB` with trunk, head and face; the ram rolls 0.6 m and stops clear of the leaves. Stamp 05:42:47Z. The lead draws `clip02/lead-look2/`.
- **~00:55: the lead's second look at clip 2 passed** (`clip02/lead-look/LEAD-LOOK.md` "Second look"): reported to the user for review (theater2, stamp 05:42:47Z). After the user approves: the critic round, and E's continuity touch-up of clip 3.
- **~01:30: F handed back clip 9 lead-look fixes** (`clip09/round-02/FIXED.md` "Lead look"): the leaves are solids, lanes 0.95/1.45 m from the gate centre; the families break at 42.95, ~1.45 s of running in `cower` (41.2-44.4); faces of their own, the mother's scream at 44.45; the huddle opened; `prayer` from the east on the elder. Open: a child and an adult within 0.15 m for a moment while running. Stamp 06:26:32Z. The lead draws `clip09/lead-look2/`.
- **~01:40: the lead's second look at clip 9 passed** (`clip09/lead-look/LEAD-LOOK.md` "Second look"): reported to the user for re-review on B-11 (theater9, stamp 06:26:32Z). Now all three (clips 2, 9, 13) wait on the user; on approval each gets its critic round (`lead-critic-frames.sh` + `lead-gemini-critic.sh`, round-02), then the next clip (10; 14; E's clip 3 touch-up).
- **2026-12-19 ~02:00 (the lead):** the user's B-12 on clip 9: the gate leaves flicker (planks and bands ending in one plane) and the families run a few steps, then stand; they must keep running. Clip 9 not approved; F continued with `EP/build-critic/clip09/round-03/FIX-BRIEF-clip09.md` (STORY II.1-II.2 re-told as a chase, so clip 10 opens on the run). Clips 2 and 13 still wait on the user; the lead looks at their frames for the same two faults.
- **2026-12-19 ~02:10 (the lead):** clips 2 and 13 checked for B-12's two faults (their props' boxes read, frames looked at: `lead-look/LEAD-LOOK.md` "B-12 sweep"); no flicker seen, no flight in either; both still wait on the user. F at work on clip 9 round 03.
- **2026-12-19 ~02:15 (the lead):** the user's B-13 on clip 13: the drummer strikes with his arm backward (into Vira). G continued with `EP/build-critic/clip13/round-02/FIX-BRIEF-clip13.md`. Now F on clip 9 round 03 and G on clip 13 round 02; clip 2 waits on the user. Each hand-back gets the lead's own look before the user.
- **2026-12-19 ~02:40 (the lead), B-14 "finish them":** builders now: **E** (a2affd153f976aa2d) clip 2 critic fixes, then clip 3 touch-up and clips 3-4 share, then Reedford clips 17-20 in `reedHammer/` once G's `REEDFORD-MAP.md` is written; **F** (a6acc287493a526fc) clip 9 round 03, then clip 10 (critics for 9 meanwhile); **G** (a5bc9bbad05853f1d) clip 13 round 02 (drummer, share), `clip13/REEDFORD-MAP.md`, then clips 14-16; **H** (film-builder, new, a6fd44a0c4eb033fb) the non-battle clips' skill share by `EP/build-critic/skill-max-B14/BRIEF-H.md`, handing back every two clips. Clip 2's critic round: frames job PID 53844, Gemini launcher PID 62004 (`lead-gemini-critic.sh` now takes the clip's test names as a third argument), Opus critic agent a5f692a6810a3ac6e. No user gate on the battle clips now; the lead's own 5 fps look before each report stays.
- **2026-12-19 ~13:45 (the lead):** G handed back clip 13 round 02 (stamp 13:39:55.473Z: the drummer posed with the boat at the origin, then carried; `lift` 1.5; Vira moved; share by G's count 20/22) and `EP/build-critic/clip13/REEDFORD-MAP.md` (14 = MV S3-S10; 15-16 = AR `crest` to `breath`; 17-20 suggested to E; hand-off 16 to 17 in CONTINUITY §2.7). G resumed on clip 14; E told of the map. The lead's look at clip 13: `EP/build-critic/clip13/lead-look3/` (10 fps, PID 52528); if it passes, clip 13's critic round goes in `round-03`.
- **2026-12-19 ~14:20 (the lead):** clip 2's Opus review in (not yet, 7 majors) and sent to E with the lead's answers to its four questions; Gemini's still running. Clip 13's lead look 3 done (drummer fixed; the lift covers his face half the time; the share is re-marking, not code) and its critic round started in `round-03` (frames PID 64972, Gemini PID 3372, Opus critic a7c23a26f0531b670); its reviews go to G between clip 14's steps.
- **2026-12-19 ~14:40 (the lead):** clip 2's Gemini review in (5 blockers; it corrects the lead's light answer: the story's "dark before dawn") and sent to E. F handed back clip 9 round 03 (stamp 14:02:15.963Z; lead look 3 passed, notes to the critics); clip 9's critic round started in `round-04` (frames PID 64948, Gemini PID 31480, Opus critic a71b917d37ce2b171); F resumed on clip 10. Clip 13's critics still running.
- **2026-12-19 ~14:50 (the lead):** F stopped after planning clip 10 (`clip10/ANNOTATED_STORY.md`, STORY II.2 re-told as the chase); its plan copied hammer-anvil S19-S25, which clips 3-7 already copy. New rule in `battles-B10/COMMON.md` ("One battle's test scenes are not copied by another"); F sent back to re-plan on the horse-riding, horse-archery, fight-scenes, sword-fight and crowd-shots tests, and to build clip 10 to a stamp.
- **2026-12-19 12:45 local (the lead), after the machine rebooted at 10:17 local (every detached job died):** E resumed on clip 2's round-02 fixes (backups in `round-02/work/`, no FIXED.md, theater2 still 05:42Z); F resumed on clip 10's re-plan and build (plan still the 09:14 one); G resumed on clip 14 (`clip14.js` begun, no `magicField.js`, no theater14); H resumed to rebuild 28 and 29, finish the looks of 1/11/12/25/26/32/33 and hand back (its pass is in `EP/build-critic/skill-max-B14/RECORD.md`: 15 clips, shared lens helper `clips/skillLens.js`). Critics re-run: Gemini clip 9 round-04 (PID 5516) and clip 13 round-03 (PID 12140); the Opus critics for 9 and 13 resumed (clip 13's review was a stub).
- **2026-12-19 13:10 local (the lead), after the second hang (~12:46, rebooted 12:49):** the user asked to investigate and queue jobs. Cause: bursts of page jobs (H started seven on-bundle frame jobs at 12:45:35-37 beside critics, builds and the episode 4 session's jobs) on the 16 GB / integrated-GPU machine; also five low-virtual-memory events with one node.exe at 39-43 GB (command unknown). Done: machine-wide slots `film/scripts/job-slots.mjs` (2 page: on-bundle, theater-samples, scout-shots, render-film; 2 build: build-theater), `film/scripts/mem-watch.ps1` running detached (log `outputs/.job-slots/memwatch.log`; restart it after a reboot), AGENTS.md jobs bullet, `outputs/.job-slots/INVESTIGATION.md`; the episode 4 session told. Restarted: Gemini 9 and 13; Opus critics 9 and 13 (both reviews were stubs); E, F, G, H resumed with "one page job at a time".
- **13:15 local (the lead):** the clip 13 round-03 Opus review landed: not yet, 9 majors, and 7 of 21 shots really copy a test scene (the plan claims 20 of 22). Sent to G, to do after clip 14. Decisions:
  - real bows (`createArcher` plus MV S2) for the shamans;
  - Vira keeps her mouthless witch face (to tell the user);
  - the DRUMMING S2 insert is in;
  - the boats are closed in, with copies added in depth;
  - `hammerAnvilOpusKit.js` is the tests' own kit and allowed;
  - the mist comes from the look's haze.

  Gemini 13 (PID 16316) is still running.
- **13:25 local (the lead):** the clip 9 round-04 Opus review landed: not yet, 4 blockers. Sent to F, to do after clip 10. The fixes:
  - the Horde starts 0.2-0.8 s after the break and closes at 6.0-6.6 m/s;
  - the camera-shots crowd test's S8 and S7 for `mother` and `flee`;
  - no throws, `goDown`; the lead keeps the fight-scenes staging, with no swap to the army-rush fights;
  - "run!" starts the break;
  - the ram re-lensed;
  - angry raider faces, the sun out of frame, the fallen guard kept drawn.

  Gemini 9 (PID 17952) is still running.
- **13:50 local (the lead):**
  - G delivered clip 14 (theater14 18:18:10.531Z; 11 shots, 17.8 s; `magicField.js` dropped; the fireball is now thrown by a masked shaman, not Vira, for the user to see). G was sent on to clip 13's round-03 fixes.
  - The lead's look at clip 14 is in `clip14/lead-look/LEAD-LOOK.md`. Its critic round is round-02: the Opus critic (a5174b1973ce9beb4) and Gemini (PID 3988).
  - H handed back the B-14 pass for 15 clips (RECORD.md) and was sent back for: the shots it had not looked at, clip 29 `walk`, clip 32 `done`, the S12 flash marks, the OPPS answers and lead sheets at `skill-max-B14/lead/`.
- **14:10 local (the lead):**
  - The Gemini reviews of clips 9 and 13 landed and were sent as addenda.
    - To F: the lead's answers were S7 for `flee`, the torch thrown with G12/G13, and no throws.
    - To G: the lead boat's props, dawn not dusk, and the host unfrozen. The kit is allowed and Vira's face is the user's call.
  - The clip 14 Opus review landed: not yet, 2 blockers. Vira is buried in `staff`, and clip 26's laughter take plays under Bors. It is queued to G after clip 13. Vira's staff follows the cast page in clips 13 and 14.
  - Gemini 14 (PID 3988) is still running.
- **14:50 local (the lead):** the lead's own looks are done and written in each clip's LEAD-LOOK.md.
  - **Clip 2** (theater2 19:02:13Z): good. Round 03 is with E: B-01's re-laid rank, plus `chief` framing, the `ram` crew and `over`'s push-in.
  - **Clip 13** (19:12:34Z): two blockers, the black `ridge` 0-2.8 and Vira's 7.6 s still mouthless face. G is fixing them now with the rest of the fourth-look list.
  - **Clip 14** (19:36:10Z): much better. G does the Gemini addendum and the lead's three items after clip 13.
  - **H's 15 clips:** sheets looked at. H is fixing 26 `hall`, 32 `done`, 24 `oathC`, 11 `plots`, 25 `toast` and 1 `walk`.
  - **F:** clip 10, then clip 9's round-04 fixes, not yet handed back.
  - The unit tests for G's `cineArchery.js` and `cineMagicFx.js` edits pass (97).
- **15:40 local:** F handed back clip 10 (theater10 19:55:43.965Z, 18 of 20 shots on tests, none from hammer-and-anvil).
  - F is now on clip 9's round-04 fixes.
  - The lead froze clip 10 in `round-02` and looked at it (`clip10/lead-look/LEAD-LOOK.md`). Three blockers: the Horde in still parade rows behind every fight shot (8-34 s); `wall`, where FORM UP is not acted (are the men running on the spot?); and `break`, where the blocks stand still.
  - Critics started: the Opus critic (agent a32bf7cf2b874d892) and Gemini (`lead-gemini-critic.sh 10 round-02`, PID 17072).
  - Clip 10's fix round goes to F after clip 9.
- **16:20 local:** Clip 10's Gemini review is in (not yet; 11 blockers, mean 3.38).
  - Its key find: clip 10's Bors against three copies FIGHT_SCENES Act II. The user stopped that test on 2026-11-27, and the copy has thrusts and blade throws. The lead's brief and look missed it.
  - The rule is now in `battles-B10/COMMON.md`.
  - The sweep found only clips 9 and 10 marking it. The throws in clip 7 and yanBattle are horse bowls, which are allowed.
  - The Opus critic was told of the correction.
  - F has clip 9 (re-mark and no throws), then clip 10 round 03 from the lead's look plus Gemini, plus Opus when it lands.
  - H's close-out is looked at: 24, 26, 11 and 1 hold. Sent back: 32 `done`'s angle, 25 `cough`'s face, 24 `galenF`'s mallet.
- **16:30 local:** clip 2 round 03 (theater2 20:25:30Z) and clip 13 round 04 (theater13 20:46:46Z) pass the lead's look; both are ready for the user.
  - H's last three hold (24 20:53:59, 25 20:52:33, 32 20:59:33); H rests until clips 0, 21, 27.
  - E: clip 2's `rain` thuds remix, then the clips 3-4 share, then 17-20.
  - G: the clip 14 addendum, then 15-16.
  - F: clip 9 round 04, then clip 10 round 03.
- **16:45 local:** clip 14 round 03 (theater14 21:12:37Z) passes the lead's third look; ready for the user.
  - Clip 13 was rebuilt for the arrow fade (21:15:39Z).
  - Clip 2's `rain` was remixed (21:11:06Z).
  - G: clip 15, then 16. E: the clips 3-4 share, then 17-20. F: clip 9 round 04, then clip 10 round 03.
- **17:00 local:** E's clips 3-4 share (theater3 21:37:34Z, theater4 21:40:04Z; 22/26) is looked at: nothing open. E is on Reedford 17-20.
  - `S/SHARE.md` (untracked) was moved by F into `clip10/round-01`. E's whole-episode table is `clip03/share/SHARE-episode-after.md` (426/476).
- **17:35 local:** F handed back clip 9 round 04 (theater9 21:47:29Z).
  - Done: the fights re-marked with no throws, and the families break on "run!" and keep running (B-12 met).
  - The lead looked at it at 5 fps. Sent back to F, beside F's own three (`ram`, `leader`, faces): `pour`, `raider` and `cower` still rows (B-11), and `burn`'s torchman a speck.
  - Then F does clip 10 round 03.
  - The lead decided the fight-blow frames stay (swings, drops), so that is not a user question.
- **18:00 local:** clip 15 (theater15 22:12:44Z) is delivered by G.
  - The lead's look: `tuskOff` and `rein` are muddled, and George's blurred back fills the frame.
  - Critics started: Opus (agent a88dbbe5aa0c88ed0) and Gemini (PID 5192).
  - G is on clip 16.
- **Clip 17** (theater17 22:23:30Z, 9/9) is delivered by E. It is frozen in `round-02` (frames PID 8136), and its brief is written. Its look and critics come next. E is on clip 18.
- **18:20 local:** G delivered clip 16 (22:32:08Z).
  - The lead decided that Tusker's leap and his board split (AR IV `leap`, `onBack`) go in clip 16, per STORY R13/R39 and his clip 15 line. G is adding them before the critics.
  - E was told that clip 19's board fight keeps `bash`, `kick` and `back`.
- **Clip 17:** the lead's look is good, with three to look at (`answer`'s still wide, Galen's raised fist, the drummers' arms).
  - Critics started: Opus (agent a60b238a5ce54940d) and Gemini (PID 14616).
- **18:50 local:** clip 16 is rebuilt with Tusker's leap (22:43:53Z, 22.13 s). It is frozen in `round-02` (frames PID 13504), and its brief is written.
  - G takes clip 20 meanwhile; E keeps 18-19.
  - F: clip 9 `pour` as a lens change, then clip 10 round 03.
  - Clip 9's follow-up (22:34:19Z) is looked at: `burn` fixed; `leader`, `raider` and `cower` alive; `ram`'s gate hidden by the shed (tell the user).
- **19:05 local:** clip 15's two reviews landed (Opus: not yet, 2 blockers, 5/10 real copies; Gemini: not yet, mean 4.55). Both went to G with the lead's decisions:
  - `chuDragon` moves after `tuskRun`, and `tuskRun` is lengthened so Tusker's line stays on him; the subtitles are timed to the WAV.
  - His mouth is driven through `pigFaces`.
  - George is mounted with his gold staff (cast), catches the rein from the saddle, and leads the hoglin off.
  - `quickOff` may get `seatPlanFor`, with the tests run.
  - New Chu war-drums and dismount takes.
  - G does clip 15's fixes, then clip 20.
- **19:30 local:** clip 17's two reviews landed (Opus: not yet, 0 blockers, mean 7.4; Gemini: not yet, 4 blockers, mean 6.1). They went to E with the lead's decisions: Galen moves, points and shouts; cut-aways for "close the gate" and "sweep the bank"; the archers' full draw; the floating cover; the fresh drummers; four ranks and banners; the test's haze per shot; the arrows kept in the dragon, keyed to clip 17; sound. E does clip 17's fixes after the clip 18 build now running, then 18.
  - Clip 16: the lead's look is done (`viraA`/`viraB` still and dark with the bending centre not shown, `breath`'s boards, `onBack`'s head, the duel at 4.8 and 7.6). Critics started: Opus (agent a83a7dd2935407330) and Gemini (PID 19332).
  - E and G were both warned that they edit `allyWorld.js`.
- **18:15 local** (clock check; earlier entries' times were estimates): clip 16's Opus review landed (not yet, 1 blocker: Tusker's axe never comes down; 12/16 copies, mean 7.5). It went to G with the lead's answers, to fix after clip 15 and before clip 20:
  - a Tusker with his axe in the cast hand, as `P.PG1` via `dress`;
  - the axe hand matched to the cast page in clips 15, 16 and 21;
  - Vira's `G.cheer`, `lowHero`/`pushIn` lenses and cheering captains;
  - a 1.2 s cut-away to the coalition's front bending, inside `viraA`;
  - the drums looped;
  - the mix +2 dB;
  - the board's flicker;
  - "green haze" changed to the test's colour in STORY.

  The Gemini critic for clip 16 hit its quota (429). It restarts by itself at about 18:41 (PID 6416, a sleep then `lead-gemini-critic.sh 16 round-02`).
- **18:40 local:** G delivered clip 15 round 03 (23:32:47Z, 22.6 s) and clip 14's drums (23:27:25Z).
  - The cast page puts Tusker's axe in his RIGHT hand, and clips 15 and 16 follow it. H fixes clip 21's `tuskerLeft()`.
  - G does clip 16's round, then 20, and checks the `mg.add` loop in clips 13 and 14.
  - The lead is freezing clip 15 round 03 for a look (PID 21248).
- **18:50 local:** H's clip 21 has Tusker's axe in his right hand (23:36:53Z).
  - Clip 15 round 03: looked at, nothing open, ready for the user. Two small points are noted for the user: "Finally!" over passing runners, and the throw small in `rein`.
- **19:20 local:**
  - **Clip 9:** `pour` is fixed (22:43:38Z). Ready for the user.
  - **Clip 10 round 03** (23:45:52Z): looked at. Four items went back to F before clip 19:
    - `safe`/`hand`: faces hidden, heads pressed together, cap glare;
    - the Horde's rows in `cut`/`bowl`;
    - `charge`'s lens inside Bors;
    - `wall` still.
  - **Clip 16:** Gemini's review (not yet, 3 blockers) went to G.
  - **Clip 17:** E's fix (23:57:30Z, 24.27 s) is being frozen for the lead's look (`round-03`, PID 4276). E is on clip 18.
  - **H:** finding why the Reedford terrain doesn't take the per-shot haze (an opt-in fix).
- **19:35 local:**
  - **Clip 17** (23:57:30Z): looked at; nothing open; ready for the user.
  - **Clip 16** (00:08:21Z, partial): Vira, the `bend` cut-away, the drums, the sparks, day, the haze and the shield rails are done (`minecraftWeapons` 35/35). The leap waits on a kit option: the lead chose a `raiderHand` option in `swordFightMoves.createMoves`, default `'L'`, with tests. G builds the leap, then clip 21 if it uses the same kit, then clip 20.
- **19:50 local:** H found why the Reedford risers stay bare: `K.gameLook`'s `onBeforeRender` (`cineGameLand.js`) overwrites the shot's fog every frame.
  - H added an opt-in, `haze.terrain: true` (`cineLook.js` + `cineGameLand.js`). The default is unchanged, and `cineLook` passes 167/167. The still is `skill-max-B14/fog/dragonLands-fog.jpg`.
  - The lead decided on one shared `REED_HAZE` in `reedBattle/`: the test's colour, `terrain: true`, about 60-150 m. G makes it and uses it in 13-16 and 20, rebuilding 13-15; E uses it in 17-18, and F in 19.
  - H moves `fogprobe.mjs` out of `src`, then rests until clips 0 and 27.
- **20:10 local:**
  - **E delivered clip 18** (00:42:23Z, 19.83 s, 16 shots) and clip 17 with `REED_HAZE` (00:54:08Z). Clip 18 is frozen in `round-02` (frames PID 8636). The brief is written. Critics started: Opus (agent aac72f93c19245de5) and Gemini (PID 12436).
  - **Clip 20 moved from G to E.** G keeps the `raiderHand` option, the leap in 16 (and 21) and the `REED_HAZE` rebuilds of 13-16.
  - **Clip 17's ridge shots take `REED_HAZE` too,** in E's next rebuild of 17.
- **20:35 local:** G delivered the leap, with the axe in the right hand through the `raiderHand` kit option (default `'L'`; the lead re-ran the tests: 184/184), and the shared `REED_HAZE` (`reedBattle/haze.js`).
  - **Stamps:** 16 00:44:14Z, 13 00:50:49Z, 15 00:56:22Z, 14 01:00:42Z, 21 01:08:34Z.
  - **Clip 21:** G saw a black frame when the Theater seeks into the `flashP` pocket. The lead is checking it.
  - **Lead frames:** 16 in `round-03` (PID 15204), 21 in `lead-r21` (PID 15344).
  - **G** is free.
  - **Clip 18:** the lead's look is written (six points: the `flank` crash and white band, `march` small, the `horse` row, the `end2` four, Corin's face, `end1`).
- **20:45 local:**
  - **Clip 18:** the Opus review landed (not yet, 3 blockers, 5/16 copies, mean 4.6). It went to E with the lead's answers: a ground crash shot from the AR/MV meeting pieces; `end2` reframed; `horse` on MV's low front angle, with `R.wedge`; the wall's boards before the chest; Corin's blade solved for the lens; `flashMontage` for the banners. E fixes 18 first, then clip 20.
  - **Clip 19** moved to G, since G was free. F finishes clip 10's fixes only.
  - **Clip 16 round 03:** the leap reads. Vira's fist crosses her face, so she raises her staff instead (MAGIC_VFX's lift). G does that first.
- **21:05 local:**
  - **Clip 10 round 04** (01:31:27Z): the cap glare, the heads' spacing, `cut`/`bowl`, `charge` and `wall` are fixed. The mother's face in `safe` is still under her brim, so F does one more short round (a low lens, her look target on the child's face).
  - **Clip 19:** F had written `clip19.js` and its files before the hand-over. G picks them up.
  - **The dragon's wounded flight (III.5)** is missing from the map. E checks it for clip 20, with G.
  - **Clip 21** (G's rebuild, 01:08:34Z) draws black at 13.6-19.6 (`cliffs`), 31.4-34.6 (`boards`/`flashP`/`boards2`) and 41.6-41.8 (`flashM`) in the lead's frames. H finds the cause and fixes it, with whole-clip proof.
- **21:20 local:**
  - **Clip 21 is fixed by H** (theater21 01:40:19Z).
    - Cause: `SUBJECT []` became a NaN focus point in `cineLook.subjectPoint`, so Cinema quality drew the shots black.
    - H's fix in `clip21.js` is `subjOf`. The lead added the shared guard in `cineLook.js` (an empty list means no subject) and a test, which fails without the guard. Tests: 168/168.
    - Lead check on H's new frames: no dark stretch.
  - **Clips 13-15 after the haze:** the lead checked them by brightness and with one sheet each. No black, no white wash. Ready for the user.
  - **H** rests until clips 0 and 27.
- **21:30 local:**
  - **Clip 18's Gemini review** landed (not yet, 5 blockers, mean 3.44). It went to E merged with Opus's.
  - **New root cause:** clips 13, 14, 17 and 18 move every ally figure onto `mg`, duel fighters included, so those fighters end up about 50 m away. Clips 15, 16, 19 and 20 guard the loop.
    - E fixes 17 and 18.
    - G checks 13 and 14 after Vira's staff.
- **21:20 local (the real clock, ~2026-12-19 21:20):**
  - **G delivered clip 19** (theater19 02:00:18Z, 15.27 s, no line) and Vira's staff in 16 (02:02:35Z).
  - **The pair guard** went into clips 13 (02:11:22Z) and 14 (02:05:57Z). Both were affected: LS1, Q1 and PG1 stood about 50 m away.
  - **The 19-to-20 hand-off** has been re-written by G in the map and CONTINUITY 2.7, and sent to E.
  - **The story:** Vira's "fist raised" became "staff raised" in `STORY.md` (a change note was added) and in `clip16/STORY.md`.
  - **Clip 19 round 01:** the brief is written, the frames are drawing (PID 20908), the Opus critic is a1d29a64c0cc321da, and the Gemini critic is PID 280.
  - **Lead frames:** 16 in `lead-staff` (PID 18860), 13 and 14 in `lead-pair` (PIDs 18288 and 3260).
  - **G** is free.
- **21:25 local:** clip 20 moved from E (written draft, never built) to G. E: clip 18 fix round + clip 17 rebuild, then rest.
- **21:45 local:**
  - **Lead looks:**
    - **Clip 10 round 05** (02:16:59Z): ready. Bors's head half covers hers in `hand`; that goes on the user's list.
    - **Clip 16** (02:02:35Z, Vira's staff): ready.
    - **Clips 13** (02:11:22Z) **and 14** (02:05:57Z, the pair guard): the duel men are back. Ready.
    - **Clip 19:** the lead's look is written. Its points: `pour`'s white band and still masses; `runin` small; Bors's face never seen; the dragon's wing at the frame edges; a black bar in `saddle`; the cut hidden by the barding.
  - **Waiting for:** clip 19's critics; E's clip 18 round (and 17's rebuild); G's clip 20.
- **21:50 local:**
  - **Clip 19's Opus review** (not yet, 1 blocker F1: a Chu man runs through Bors in `runin`; mean 6.6) went to G with the lead's answers:
    - Q1: no wheel shot;
    - Q2: keep;
    - Q3: the story words follow the picture (the Chu man leans and sweeps);
    - Q4: drop "green smoke" for the dragon fire's haze;
    - Q5: `REED_HAZE_HIGH` for high wides.
  - **E** was told to use `REED_HAZE_HIGH` (or the test's 92-212 m range) on clip 18's `flank`.
  - **G** pauses clip 20 for this round.
- **21:52 local:** Gemini quota reached (429, "Resets in 96h49m", around 2026-12-23 22:40 local). Gemini critics are skipped until then (the standing rule); clips 19 and 20 are Opus-only. G told.
- **22:05 local:**
  - **E delivered clip 18's fix round:** theater18 02:47:56Z (23.17 s, 17 shots, with a new `crash` shot) and theater17 02:43:08Z (the pair guard, `leftWing`, the haze). E rests.
  - **The 18-to-19 hand-off moved:** Haldor at about (34.0, 46.5). G was told.
  - **Lead frames:** 18 in `lead-r02`, 17 in `lead-r04`.
- **22:15 local:**
  - **Lead looks:**
    - **Clip 18** (02:47:56Z): ready. Small points for the user: `march` mid-distance, `end1` small, `above` thin, `atlens` blade reads raised.
    - **Clip 17** (02:43:08Z): ready.
  - **Still to come:** G's clip 19 fix round, then clip 20 (Opus critic only, since Gemini is out of quota).
  - **Then:** H re-points clips 0, 11-12, 21 and 27 and the flashes; then the full-movie render with every check.
- **22:25 local:** H started on the re-pointing (`EP/build-critic/reed-repoint/BRIEF.md`).
  - **Part 1, now: clip 0.**
    - Clip 0 does not build: it imports `./clip20/fight.js`, which went away with the old clip 20.
    - Its BOATS and DRUM hooks are re-staged from the new clips 13 and 17.
  - **Part 2, after clip 20:** clip 21's `flashC` (Chu split) and any other Reedford flash.
- **22:45 local:**
  - **H: clip 0 builds again** (theater0 03:09:55Z). The boats hook comes from the new clip 13 (the dragon wading in the mist), the drum from the new clip 17. The lead looked at `hooks.jpg`: good. H waits for clip 20 to do part 2 (clip 21's flashes). Clip 30's `flashVil` shows Westmarch's roofs, not the battle, so it is left as it is.
  - **G:** clip 19's fix round delivered (theater19 03:08:25Z), with `REED_HAZE_HIGH = {from: 92, reach: 120}` in `haze.js`. G is back on clip 20 (the `last` shot does not draw Bors; debug code to remove).
  - **The lead:**
    - rebuilding clip 18 (`deliver.sh 18 build`) so `flank`/`above` take `REED_HAZE_HIGH` (E's fallback reached 304 m);
    - drawing clip 19 in `lead-r02` (PID 15720).
- **22:55 local:** clip 19 round-01 fix passed the lead's look, ready (pour mist band + board3 over Bors's shoulder on the user list). Clip 18 rebuilding for REED_HAZE_HIGH. G on clip 20.
- **23:00 local:** clip 18 rebuilt by the lead with `REED_HAZE_HIGH` (theater18 03:11:44.946Z); looked at, ready. Waiting: G's clip 20, then H part 2.
- **23:25 local, USER B-15 (clip 8 at 0:09):** Haldor's foot is in a snow block, and "Don't use Li. Just use miles."
  - **The lead's call on the unit:** the English says "fifteen miles" (= fifty li, the same distance); the Chinese keeps 五十里.
  - **Sent to E:** remove the block or move Haldor's mark; sweep clips 8 and 2 for feet or bodies in blocks; change the line (re-voiced), the subtitle, the title, the story and the plan; rebuild clip 8 with export build.
  - The user's picture is in `EP/build-critic/clip08/user/`.
- **23:45 local:**
  - **G delivered clip 20** (theater20 03:38:51.745Z, 36.9 s). The `last` bug was the clip's own figures not added to `mg` (they stood 1600 m off); the guard is now the clips 13-19 one.
  - **Clip 20 round 01:** the brief is in `clip20/critic-r01/`; the Opus critic is a8a58eeed4de09401 (no Gemini); frames are drawing.
  - **H** does part 2 (clip 21's flashes from clip 20).
  - **E** is on B-15 (clip 8).
  - **G** is free.
- **23:55 local, USER B-16 (clip 11):** `map` (0:15) has no line, and in `road` (0:18) Galen gives to the air: "add some lines and fix it or just remove them".
  - **The lead's decision:** remove both (8.4 s). The lines and sounds after them move up.
  - **The 3 s rule** is checked on the silent opening.
  - **The words:** the story and the plan are updated.
  - Sent to G (clip 20's review goes to G after this). The pictures are in `EP/build-critic/clip11/user/`.
- **00:00 local:** F sweeps the clips not re-made (0, 1, 12, 21-33) for the B-15/B-16 kinds: a gesture to nobody, a silence over 3 s, a body in a block. It reports to `EP/build-critic/sweep-B15-B16/FOUND.md` and changes nothing.
- **00:05 local, USER B-17 (clip 12):** the roof boards appear in the air; Qi people should be seen doing the building.
  - **The lead's decision:** masons build in view; no block appears without a hand on it (ARM G6-G7, G11, BODY S10).
  - **Sent to H**, after part 2. The picture is in `EP/build-critic/clip12/user/`.
  - **F's sweep** adds this kind; F leaves clip 12 out.
  - **Clip 20's frames:** ALL DONE (the critic is working).
- **00:15 local:** the lead looked at clip 20 (`clip20/lead-look/LEAD-LOOK.md`, 11 points; not ready): a man in the sky in `runners`; heads through heads in `standard` and `parry`; the retreat line with the mouth out of the frame; the drummer from behind; box-shaped far bank. It goes to G with the Opus review.
- **00:35 local: the clip 20 Opus review is in** (7 blockers, 14 majors, 11 minors; it agrees with the lead's 11 points).
  - **The lead answered Q1-Q5:**
    1. `parry` +0.3 s, with the end kept;
    2. `vira` is cut into her face and the standard;
    3. `away`/`row` take the test cameras (chuLift + S21; S1's rack focus);
    4. `roarB` from behind the host toward the river;
    5. Fenwall's box bank is remade as game terrain if shared, and clips 13-19 are rebuilt where seen.
  - **Queued to G** after B-16.
- **00:55 local, B-16 done (G):** theater11 04:05:47.610Z (47.8 s); the lead looked, and it is ready for the user. G is now on the clip 20 fix round.
- **01:05 local, USER B-18 (clip 18):** Chu gives no reaction as Luvale's wall comes in.
  - **The lead's decision:** in `flank`/`crash`, the nearest Chu men turn with fear (FACIAL_ACTING) and step back or fall (BODY_ACTING), each his own way, with cries of alarm.
  - **Sent to E** after B-15; E then checks clip 19's `into`/`saddle`/`bowl` for the same.
  - **F's sweep** adds the kind "a crowd that does not react". The picture is in `EP/build-critic/clip18/user/`.
- **01:20 local, H handed back:**
  - **Part 2:** theater21 04:19:15Z, `flashC` is clip 20's `split`; theater22 03:48:32Z, `flashC` is clip 20's `row`, with the Heron added; theater24 03:49:31Z, `flashH` is clip 13's `boats`. The new shared file is `S/heronBoats.js`.
  - **B-17:** theater12 04:39:29Z. Each block rises when a mason lets go (it grows from the hand's size in 0.22 s); the piles shrink; the beam appears at a cut.
  - **Lead frames:** 12 in `lead-B17`.
  - **H's next job:** the B-14 skill pass on clips 0, 21 and 27, with the B-15 to B-18 kinds.
- **01:40 local: the lead looked at clip 12 after B-17** (04:39:29.814Z). Masons set the walls and roof boards by hand; ready for the user. The clip 21/22/24 flashes were looked at by H only; the lead looks again at the full-movie render.
- **01:55 local: F's sweep is in** (`sweep-B15-B16/FOUND.md`). The lead's decisions are in `DECISIONS.md`.
  - **F fixes** clips 22, 23 (the missing `ringB` camera throws at 35 s), 24, 25, 26, 28-33.
  - **H adds** clip 21's `point` and its draw crash, clip 27's legs and clip 12's last crowd to its B-14 pass.
  - **Clip 0's logo gap is not real:** the page adds the logo's own sound.
  - **Lines:** only where people face, gesture or give with no word; ceremonies, marches and landscapes keep their story sound.
- **02:10 local: H finished the B-14 pass on clips 0, 21 and 27** (RECORD.md "Clips 0, 21 and 27").
  - **Skill share:** clip 0 is 7/8 (marks only; no change to the picture); clip 21 is 18/23 (`banners`/`endw` are CROWD S1 `passAndRise`); clip 27 is 21/21.
  - **Clip 21:** `point` now frames the boards; `flashM` houses stand still.
  - **Clip 22:** `flashH` stands still too; F is told.
  - **Clip 12:** `gold` turns.
  - **Shared tool:** `theater-samples.mjs` reopens the page on a lost pilot (syntax OK; untested).
  - **Stamps:** theater21 05:18:52Z, theater22 05:23:50Z, theater12 05:16:23Z.
  - **Lead frames:** clip 21 in `lead-r21b`.
  - **H rests.**
- **02:30 local: the lead looked at clip 21** (05:18:52.696Z): `banners`/`endw` passes, `point` with the boards in frame, `flashC` split and `flashM` mason. Ready for the user.
- **02:55 local: G delivered clip 20's fix round 01** (theater20 05:40:33.606Z, 37.1 s, 16 shots; FIXED.md in `clip20/round-01-fix/`).
  - **Fenwall's bank** is remade in the shared `sets.js` as game terrain. Clips 13, 18, 19 and 20 show it; G rebuilt clips 13-19 at about 05:36-05:40Z.
  - **E** is told to build B-18 on the new `sets.js`.
  - **G** fixes CONTINUITY m9 and clip 21's `flashC` numbers.
  - **Lead frames:** clip 20 in `lead-r02`.
- **03:05 local, stamps after the bank:** 13 05:34:41.883Z, 14 05:35:22.922Z, 15 05:36:20.916Z, 16 05:37:20.161Z, 17 05:37:58.121Z, 18 05:39:05.208Z, 19 05:39:42.222Z. Clip 21 `flashC` is on the new split lens (r 20-18, fov 40, reed haze): theater21 05:59:37.341Z. CONTINUITY m9 is corrected to (8.75, 49.95) (to be probed at the render). G rests.
- **03:25 local, F's sweep fixes, part 1:**
  - **Clip 23** (05:22:11Z): the `ringB` camera is restored.
  - **Clip 22** (05:47:20Z): the envoy's feet are on the treads; the lords react to the horns; 3 short lines.
  - **Clip 26** (05:56:01Z): Haldor takes the bowl; the `walk` lens is fixed; the courtiers react to Bors.
  - **Clips 24-33 are built.** F now looks at their frames and finishes clip 29's `point`.
  - **New lines** in `voices.js` (checked: no banned words). Each `timeline.js` now sorts its LINES.
- **03:45 local: the lead looked at clip 20 after fix round 01** (05:40:33.606Z). Nearly all is met.
  - **Not met:**
    1. The new Fenwall bank reads as a sheer fortress wall close across the river (shared set: clips 13, 18, 19, 20).
    2. `viraB` speaks the line's second half from behind her head.
  - **Sent to G** (round-02-fix): the bank becomes a distant ridge in the haze, and the 13/18/19/20 builds are agreed with E.
- **04:10 local, G's round-02 fix:** the bank is now a stepped ridge set back from the shore, in haze; `viraB` faces the lens.
  - **Stamps:** theater20 06:32:23.678Z, 13 06:23:09.304Z, 19 06:23:30.718Z.
  - **Theater18 (05:39:05Z) caught E's half-finished B-18 code.** E's B-18 delivery replaces it; the user must not review clip 18 until then.
  - **Lead frames:** clip 20 in `lead-r03`.
- **04:25 local: the lead looked at clip 20 after round 02** (06:32:23.678Z). The ridge reads as hills, and `viraB` faces the lens. **Clip 20 is ready for the user.** On the render-pass list: the pale box-edge strip (clip 20 at 36.8, clip 19 `pour`).
- **04:35 local, E delivered B-15 and B-18:**
  - **B-15:** theater8 04:30:32.106Z. The drift is off the landing; Haldor walks to it to remount. "Fifteen miles" is re-voiced (`ha-valley-mi`), and the title is "The Fifteen-Mile Border Gift".
  - **B-18:** theater18 06:31:07.171Z, with the final ridge `sets.js` (06:17:44Z). New `sight` shot: Chu turns with fear, steps back, two fall; `sfx-e3k-chualarm`.
  - **Clip 19 needed nothing.**
  - **The lead** fixed the old "50-Li" footer in the root pages `broken-blocks-ep3-clip22..25.html`.
  - **`ep3-aaron-awe`:** its direction hash changed, so run narrate by ids only.
  - **Lead frames:** 18 in `lead-B18`, then 8.
- **04:50 local: F finished the sweep fixes:**
  - **Rebuilt:** 25 05:49:59Z, 28 05:50:30Z, 29 06:42:34Z, 30 05:54:05Z, 31 05:57:47Z, 32 05:57:12Z, 33 05:59:20Z; 24 unchanged.
  - **The lead's spot look** (`sweep-B15-B16/LEAD-LOOK.md`) accepts them. Clips 22-33 are ready for the user.
  - **For the render pass:** the clip 26 gold block, and clip 32's corridor at full size.
- **05:00 local: the lead looked at clip 18 after B-18** (06:31:07Z). Not met: `crash` (the user's shot) still shows Chu's backs, and `sight`'s faces read calm. Sent back to E: the turn and fear inside `crash`, and full fear faces in `sight`. Clip 8's frames are drawing (`lead-B15`).
- **05:10 local: the lead looked at clip 8 after B-15** (04:30:32Z). Haldor lands on bare snow and walks to the drift to remount; "fifteen miles". Ready for the user. E is on B-18 round 2 (clip 18).
- **05:25 local: E delivered B-18 round 2** (theater18 07:18:50.238Z): in `crash` Chu turns toward Corin with faces showing from 8.8; `sight` is nearer with full fear faces. Lead frames are in `lead-B18b`.
- **05:35 local: the lead looked at clip 18 after B-18 round 2** (07:18:50.238Z). In `crash`, Chu turns to the wall in fear and one falls: met.
  - **ALL CLIPS are now delivered and looked at.** Every builder rests: E, F, G, H.
  - **Next:** the user's review. By CLIP_PROCESS (checks after the user's approval, B-55), the full-movie render with every check starts when the user approves.
  - **The render-pass lists:**
    - G: `clip20/round-01-fix/FIXED.md` and `round-02-fix/FIXED.md`;
    - E: `clip18/B-18/FIXED.md` and `clip08/B-15/FIXED.md`;
    - F: `sweep-B15-B16/*-FIXED.md`;
    - the lead: the box-edge strips (clips 19 and 20), the clip 26 gold block, clip 32's corridor, and CONTINUITY m9's probe.
- **2026-12-21, 22:50 local: B-20 and B-21.**
  - **B-20 (clip 3, the army that appears):** fixed in clip 3 (theater3 rebuilt; its last build draws everyone in every shot, `testLens: () => null`; not yet looked at by the lead). Clips 4-7 rebuilt with the first fix only. The new finder's findings are in `clipNN/delivery/popins.log` (4-7) and `sweep-B20/clipNN.log` (13-16): NOT yet judged or fixed. The sweep was stopped (the user wants no script checks now): ask before running it again.
  - **B-21 (the cold open as a trailer):** study `film/references/trailer-alex-steve-82D9gUs6v2I.md`, brief `trailer-B21/BRIEF.md`; an Opus film-builder (a8c19cb46fd25e752) is making clips 0 and 1.
- **2026-12-21, 22:56 local, B-22 and B-23:** H (a6fd44a0c4eb033fb) changes Chu's tribute from reeds to episode 1's potion (lines in clips 13 and 21, crates in the boats). G (a5bc9bbad05853f1d) dresses Reedford's field from `EP/build-critic/reedford-set-B23/BRIEF.md`: occupancy map, plan, build, then stops for the lead's look BEFORE any clip is rebuilt; clips 13 and 21 only after H hands back. The trailer builder (a8c19cb46fd25e752, clips 0 and 1) must run its capture again for its Reedford footage once those bundles are rebuilt. No script checks.
- **B-24 (clip 20, Vira in the boat):** E (a2affd153f976aa2d) changes clip 20's staging now; G's Reedford map must use E's new marks; clip 20's bundle is built by E for the staging, then again by G with the new set.
- **B-25 to B-28, 2026-12-21, 23:15 local:** E does clip 20 (B-24 to B-26). F (a6acc287493a526fc) does clips 22-25: the messenger's climb on real stairs (B-28), carried banners before their poles (B-27; the pillar banners are fixed in clip22/sets.js by the lead, not yet seen in a picture).
- **B-29 to B-32, 23:25 local:** the lead makes `redBow.js` and shows it on the cast page (`EP/build-critic/red-bow-B29/`); F puts it in 1, 22-25 only after the user has seen it. a2fbc30db0c7eca2d makes the general fix for held things that flicker (B-30, `EP/build-critic/held-steady-B30/`). F also has B-31 (the line) and B-32 (the hosts round the bluff).
- **B-30 done in shared code (2026-12-22, about 00:00 local):** cineBodies.js `clearTurn`, ironFigure.js `keepHeldClear`, finder TWITCH; 726 tests pass; not yet seen in a picture; every bundle built from now on has it. Clip 14's private copy (magicWorld.js) is being replaced. Clips 3-8 built before it need no rebuild for it unless a sword is seen to jump.
- **2026-12-22, 02:00 local:** B-22 done (H; theater13, 20, 21 rebuilt; the joined voice takes not listened to). B-30 done in shared code; `handOver` is on for clip 14's four men (one line, not yet built or seen; look at 2.3-3.0 s and at `fireShield3` 13.43 s, whose board still jumps as he falls flat). B-29: the red bow is on cast.html, shown to the user, NOT yet approved; F wires it in 22-25 but builds only after the answer.
- **2026-12-22, 03:15 local:** F's 22-25: shipped bundles (00:53-00:55) are an IN-BETWEEN state (hosts, altar stairs, banners, new shout, lesson card; still the old bow card; stairs not proven). F goes on in test bundles (build-critic/work-B32): bow at .9 broadside and off the face (25: it was in his mouth), `open` shows the feet, bluff steps on stairGait, hosts out over the fields, the lesson card's line break. No shipped build before the user answers on the bow. Clips 13, 21 and reedHammer/bearers.js still need the B-27 banner change.
- **2026-12-22, clip 20 (B-24, B-25, B-26):** theater20 of 07:35Z looked at by the lead (83 frames) and shown to the user. Follow-ups in code only, for the shared build with G's set: E: clip 20 `row` (the boat hardly moves), its new sounds (needs an export), clip 19 `through`, clip 16 `viraA/B`, clip 18 `crash`; H: clip 21's last boats (`last21`). B-27 flags of 13-21 done in code (H); that function is also clip 10's, 0's and 1's: clip 10 needs a rebuild.
- **2026-12-22, the trailer opening (B-21):** theater0 (08:43Z, 35.4 s) and theater1 (09:41Z, 19.3 s) delivered and shown to the user; the lead looked at the sheets (build-critic/trailer-B21/final-sheet1-5.jpg), nobody has listened. Clip 1 ALREADY has the dragon bow, before the user's answer (`BOW` in clip01.js: 'card' brings the old one back). To mend with the next capture: `hero` (Haldor's eyes half closed, Galen's face crosses the lens .2 s), `haldorF`'s shadow edge, `gate` dark, `dawn` blurred, `strike` mostly flash. After clips 13-19 and 24 are rebuilt: capture.mjs --clips=13-21 (and 24), look at each redrawn shot, export and build 0 and 1. Clip 21's last boats are in code (H, build-critic/clip21/B-28/wides.jpg looked at, good).
- **2026-12-22, E's follow-ups:** done in code and looked at by the lead (build-critic/clip20/B-24/e2-*.jpg): clip 16 guards round Vira, 18 `crash` faces, 19 `through` shy men, 20 `row` and new sounds. The shared build: clip 20 by `export build`, 16, 18, 19 by `build`. Clip 3 (B-20): the finder was clean on the 03:17Z build (853 frames, no hole); the lead looks at frames from 15 s (build-critic/clip03/b20-look).
- **2026-12-22, B-23 round 1 looked at, NOT passed:** map, mask and placer are good, but from the clips' lenses the meadow is still empty (build-critic/reedford-set-B23/lead-set.jpg). Round 2 to G: the mask keeps free only lens-to-subject; riser and levee faces re-faced in place; short plants over the whole meadow; real tents; islands; the edge closed; pictures with the armies in. The dressing is behind `?dress=1`, no clip built. H: clip 13's boats 0-6 start inside Fenwall (0-5 s), to fix in code.
- **2026-12-22, B-20 closed by the lead:** clip 3 looked at from 15 s to the end at 3 fps (build-critic/clip03/b20-lead.jpg): the host stands in axeWall from its first frame to its last.
- **2026-12-22, F round 3 looked at:** clips 22-25 in test bundles (build-critic/work-B32) are nearly done; open: the green strip behind the hosts (24 end, 25 wide), Galen hiding Haldor (23, 25.8-26.8 s), the bow over Haldor's face (23, 22.8 s), a pillar over the lens (24, 32 s), the lords' own legs on the treads, frame time. Then the shipped build of all four, only after the user's answer on the bow.
- **2026-12-22, clip 13's boats:** on the water from the first second (clip13/fleet13.js; looked at, accepted; not built). H now does the same in heronBoats.js (clips 22, 24) and checks reedHammer/boats.js FAR_AT (clip 20).
- **2026-12-22, heronBoats.js (H):** clip 22 flashC = clip 20's 23 boats, clip 24 flashH = clip 13's new ways; node-checked, not drawn. F puts Vira and crews in flashC and looks at both flashes in the final frames.
- **2026-12-22, 06:25 local, B-23 round 2 looked at, not yet passed:** Set, camps, tents, rim: good. Sent back to G: tile-like ground patches and tracks, even cobble patchwork on the slope, bare brown levee top, large shadows in clip 16 at 1.7 s, near-black palisades. The blocked pockets stay empty; no mark moves. Next: look at six new pictures, then send "build" for 13-21 only (22 and 24 are built by F, after the user answers on the bow).
- **2026-12-22, 06:35 local, F round 4 (22-25, test bundles in build-critic/work-B32) looked at:** hosts to the tree line, stairs, lens round the altar pass. Three small fixes sent: clip 24 empty sky at 31.7-32.4 s, clip 23 the Envoy hides the bow at 25.5-26.2 s, clip 22 flashC empty boats. Then the one shipped build waits only for the user on the red bow.
- **2026-12-22, 06:55 local, F: the three small fixes PASS** (looked at: work-B32/s24.jpg, s23.jpg, s22b.jpg; test bundles only). Clips 22-25 are ready for the ONE shipped build, which waits only for the user on the red bow; if yes, send F "build".
- **2026-12-22, 07:05 local, B-23 set PASSES** (looked at: build-critic/reedford-set-B23/pics/round3). G told to remove the ?dress=1 gate, re-run its clearance map and rebuild 13-21 (20 with export), then send one contact sheet per clip. After that: the lead looks at them, then the trailer re-capture (clip00/capture.mjs) for clips 0 and 1.
- **2026-12-22, 08:20 local, B-23 DONE: theater13-21 rebuilt (12:47-12:48Z) with the new battlefield, all looked at by the lead at 3 fps (reedford-set-B23/looks/clipN/sheets3), clip 14 shields at 30 fps smooth (B-30).** Under way: G hides clip 14 thrower at 0-2.3 s (stands in the levee) and rebuilds 14; the trailer builder (a8c19cb46fd25e752) re-captures 13-21 for clips 0/1 and mends hero, haldorF, gate, dawn, strike. Shots from 22-25 are re-captured only after those clips are built (red bow answer).
- **2026-12-22, 08:25 local, clip 14 rebuilt (13:13:47Z):** the thrower is hidden until the thrower's own shot; looked at by the lead (looks/clip14-10fps). G is done and idle. Open: the trailer builder (clips 0/1), the user on the red bow (22-25), clip 10 flags rebuild.
- **2026-12-22, 08:35 local, clip 10 rebuilt for the flags (B-27)** and looked at whole at 2 fps (build-critic/clip10/B27).
- 2026-12-22 09:00 local: Optimum Realism 64x tried on `structure.html` only (the user's request). The page has a switch, Our textures / Optimum Realism 64x (T). Pack in `outputs/references/optimum-realism/` (all rights reserved: never in public/ or git); `film/scripts/prepare-texture-pack.py`, `build-inspectors.mjs --pack=outputs/references/optimum-realism/for-structure-page`, `src/cinema/texturePackSwitch.js`. A plain rebuild of the page without `--pack` drops the switch. Clips and game unchanged; the user has not said what they think.
- 2026-12-22 09:20 local: trailer (clips 0, 1; B-21) delivered again with the new Reedford shots (stamps 14:13:49Z, 14:03:01Z); the lead looked at both 5 fps contact sheets, good. Left for clip 1's next build, after the red bow answer: `bOath` re-captured from clip 24, and the bow's lower half cutting into Haldor's sleeve at 6.23-6.30 s. Sound not listened to.
- 2026-12-23: a peer session reports the user's new default, `film/EPISODE_ORDER.md` (write first, draw in one go). For this episode's next notes: all fixes of a clip together, on to the next clip without waiting on the queue, one delivery job a clip (mix, bundle, pictures in one page load), every changed shot looked at before a clip is called done. Put it in the brief of F for clips 22-25.
- 2026-12-23: also reported by the peer, NO NEW SOUND until the user has approved all the clips and asks for it (`film/EPISODE_ORDER.md`). No voices, cues or mixes are made; the clips keep the sound they have. Picture changed, times the same: `deliver.sh <n> build`. Times changed: build with `--silent`. For 22-25: compare each clip's length and cut times with its existing mix before choosing.
- **2026-12-23 19:20 local, B-29 APPROVED by the user ("yes, the new red bow is good").** theater22-25 were already built with it at 08:54-08:55 by the film-look session (Daylight Shader + Fable 128x), not yet looked at. Under way: F (a6acc287493a526fc) draws 22-25 in one picture job a clip, fixes what is wrong, and builds clip 24 `--silent` (its mix of 12-17 still shouts "Hail the First Hegemon", B-31); the trailer builder (a8c19cb46fd25e752) mends clip 1 `hero` (bow in the sleeve), draws `bOath` again, and says whether the captured shots of clips 0/1 are in the new look.
- 2026-12-23 19:45 local: a rider's hands went into his own head as he slid off his horse (R.getOff; reported by the episode 6 session, seen in clip 11's `off`). `wide: true` added in clip08.js:100 and clip11.js:103, theater8 and theater11 rebuilt (mixes kept, times unchanged; stamps 12-24T00:39:51Z, 00:39:52Z); pictures queued in `build-critic/clip08|11/off-wide/`, NOT YET LOOKED AT (film/scripts/pics-tmp-lead.mjs is a temporary tool: delete it afterwards). Clip 22's is with F, in its fix round. Clips 24 and 25 are built `--silent` (their mixes differ from the timelines); 22 and 23 keep theirs.
- **If this stops:** resume each builder by SendMessage from its `BUILD.md` "If I stop now"; a builder that cannot be
  resumed is replaced by a fresh film-builder given the same two briefs.
- **Still open from before:** the horizon bands of `yanBattle/field.js` in clip 7's `wheel` and `rout` (the user was
  asked whether to fix them and rebuild clips 3-7; no answer yet); clip 18's slowed background is moot (clip 18 is
  discarded).

**The battle of Yan is being re-made (2026-12-18, B-07: "too few raider in the battle"; the full order, `film/CLIP_PROCESS.md` §4).**
Clips 3-7 (I.2-I.4, Qi's horn to Haldor over the won field) are discarded: every version is in
`EP/build-critic/clipNN/discarded/`, never opened. Clip 2 and clip 8 stay. One new clip agent, E (film-builder, Opus 5.5
xhigh; agent id a2affd153f976aa2d, started 2026-12-18), owns clips 3-7: it re-tells I.2-I.4 on the hammer-and-anvil test (`film/guides/tests/ARMY_RUSH_BATTLE/STORY.md`,
`hammerAnvil*.js`, 475 men, 234 raiders), then builds clip 3 only (brief: `EP/build-critic/clip03/round-01/BRIEF-clip03.md`),
hands the bundle over, and waits: clip 4 starts only after the user approves clip 3; after each approval, a critic round
from frames (no scripts). **Broken until the new clips exist:** clips 0, 8, 22 and 23 import the discarded
`clip03`/`clip05`/`clip07` `timeline.js` for their flashes; re-point them (their builders D and A, or a fresh agent) to
the marks E names in its `BUILD.md`. Their built bundles still play.
**2026-12-18 ~09:50: clip 3 approved (B-08), and the plan with it** (the four fixes and the split 4+5 ≈ 50 s, 6 ≈ 25 s,
7 ≈ 45 s). Now running side by side:
- **E** does clip 3's fixes: `EP/build-critic/clip03/round-02/FIX-BRIEF-clip03.md`; it writes `round-02/FIXED.md`
  when done. Then E goes straight on to clip 4: `EP/build-critic/clip04/round-01/BRIEF-clip04.md`, which ends in
  `clip04/HANDBACK.md`.
- **Two critics** review clip 3 from a frozen copy, `round-02/bundle/`, and the frames the lead drew of it
  (`round-02/frames/`; log `critic-frames.log`):
  - an Opus `film-critic` at xhigh writes `REVIEW-clip03.md`;
  - Gemini (`gemini-critic/launch.sh`, detached; it starts itself once the frames log says ALL DONE) writes
    `GEMINI_REVIEW-clip03.md`.
- **The lead** sends each review to E as round 02 part 2 when it lands (no waiting for the other review). Then the lead
  reports clip 4 to the user.

If this stops: E is resumed by SendMessage from its BUILD.md files. A missing review is started again from
`CRITIC-BRIEF-clip03.md`.
**2026-12-18 ~11:20: both reviews landed and E fixed them.**
- **Clip 3, round 02:** E fixed both reviews (`round-02/FIXED.md`). theater3 was rebuilt, stamp 16:10:15Z.
- **Clip 4, round 01:** built. It runs 21.4 s, bundle `theater4`, report `clip04/HANDBACK.md`.
- **Next:** clip 4 goes to the user. E waits (no agent is running). When the user approves clip 4, clip 4's critic
  round runs beside clip 5, as clip 3's did. Draw the critics' frames with `theater-samples.mjs`, not `frames-any.mjs`.

**2026-12-18 ~11:30: clip 4 approved (B-09): "Continue and finish rest of the clips".** From now on the user does not
gate between clips. The loop, run by the lead:
1. E hands a clip back.
2. The lead starts that clip's critic round:
   - `bash EP/build-critic/lead-critic-frames.sh <n> round-02`, detached: the frozen copy and Theater-quality frames;
   - `CRITIC-BRIEF-clipNN.md`, on clip 4's pattern;
   - a fresh Opus `film-critic`;
   - `bash EP/build-critic/lead-gemini-critic.sh <n> round-02`, detached; it waits for the frames.
3. The lead sends E the next clip's brief.
4. Each review goes to E as that clip's round 02, part 2 or 3, when it lands.

After clip 7, clips 0, 8, 22 and 23 are re-pointed to the new marks, and the lead reports to the user.

Now (19:35): **the B-09 plan is done.** E handed back clip 7's round 02 and the re-pointing.
- `clip07/round-02/FIXED.md`: B-01 and B-10 confirmed and fixed; the clang on CAMERA S18's lens from Haldor's open
  side (no insert needed; CLANG at 24.50); the axe thrown and landing at 28.967; throwOff/bash/borsRide/grin/flight
  re-lensed; the sally on ARCHERY S5 with the whip; live copies; T S42's bowled man thrown 1.1 m (`gen-world.mjs`,
  `world.js`); `E.WIN` to `S.grin` + 0.03. theater7 stamp 2026-12-19T00:25:30Z.
- `yan-repoint/DONE.md`: clips 0, 8, 22, 23 re-pointed (`yanBattle/flashes.js`) and rebuilt; STORY line 90, I.4 and
  `places.js` aligned.
- **Left open:** the horizon bands in `wheel`/`rout` (M-02, `field.js`, shared by clips 3-6: the user's call);
  aaronPoint is a near profile, not G3's lens; nothing measured (no checks until the full-movie render); clip 0's
  `boats` opens on a black frame at 8.8 (before the re-pointing too).
- **Next:** the user's review of theater3-8, 0, 22, 23. Then the full-movie render (`EP3_FULL_RENDER=1`).

Earlier, now running (16:50):
- **Done:**
  - clip 6's round 02, both reviews (`clip06/round-02/FIXED.md`), with the battle's physics and smears now wired in
    clips 5-6;
  - the horizon's ring columns, capped with snow;
  - theater3-6 rebuilt (20:16Z-20:53Z);
  - clip 7 built: theater7, 42.6 s, stamp 21:33:16Z, `clip07/HANDBACK.md`.
- **E:** the re-pointing of clips 0, 8, 22 and 23 (`EP/build-critic/yan-repoint/BRIEF.md`; clip 8 does not build
  until it is done). Then clip 7's round 02.
- **The lead's rulings on clip 7:**
  - no banner rides with the hammer, so the STORY's words change to the picture;
  - Haldor remounts off screen before `haldorEnd`.
- **Clip 7's critics:**
  - the frames job, `lead-critic-frames.sh 7 round-02` (16:44);
  - the Opus film-critic, fresh;
  - Gemini, `lead-gemini-critic.sh 7 round-02` (16:45).

  Both reviews have landed (17:17): Opus mean 5.6, Gemini 4.67. The T copies are fine, but the clip's own shots are
  weak:
  - the clang hides the buckle;
  - no line is said on a readable face;
  - bodies pass through bodies;
  - the axe is never dropped;
  - the copies are frozen at 1/20.

  Gemini's B-01 is the likely root: `swordKit` is solved after `place(true)`. Both reviews went to E together at
  ~17:20, with an order of work: the re-pointing first; then the clang; then `flashC` and clip 0's `axe` hook from
  the fixed clang; then the rest. The lead's ruling: a buckle insert is allowed only inside `clang`'s own window,
  with the length and the marks unchanged.
- **Then:** the report to the user with every watch path (theater3-8, 0, 22, 23). The report includes the insert
  ruling and the Opus critic's question.

Earlier, now running (14:30):
- **Done:**
  - clip 5's round 02, both reviews (`clip05/round-02/FIXED.md`);
  - the far horizon:
    - the field's ring cut keeps a column only if a built block is in it;
    - the land is flat 60 m past the bank;
    - the game's land round the battle is snowy taiga;
  - theater3-6 rebuilt;
  - clip 6 built: theater6, 12.4 s, stamp 19:10:11Z.
- **E:** clip 7 (`clip07/round-01/BRIEF-clip07.md`), sent ~14:30. Then the re-pointing of clips 0, 8, 22 and 23, by
  a separate brief from the lead.
- **Clip 6's critics:**
  - the frames job, `lead-critic-frames.sh 6 round-02` (14:23);
  - the Opus film-critic, fresh;
  - Gemini, `lead-gemini-critic.sh 6 round-02` (14:25).

  Both reviews have landed and gone to E: Opus (mean 7.7) as part 2, Gemini (mean 5.95) as part 3. Gemini's F-01
  is confirmed in code: clips 3-6 mount an empty physics bake and never forward `W.SMEARS`. E fixes it in clips 5-6
  and uses both in clip 7 from the start. The lead reversed one ruling: `f2c` is re-lensed, by T's own note S17.
- **For the report to the user:**
  - clip 5 is 15.6 s and clip 6 is 12.4 s, the test's seconds (the plan said about 25 s each);
  - Yan's three hills are laid flat on the battle's pages (clips 3-6);
  - Bors's shield is on his rein arm;
  - the lead ruled on Gemini's four questions on clip 5.

Earlier, now running (12:45):
- **Done:** the field's steps were smoothed, and clip 4's round 02 (parts 1-3) is in. theater3 and theater4 were
  rebuilt at 17:36Z. Clip 5 is built: theater5, 15.6 s.
- **E:** clip 6 (`clip06/round-01/BRIEF-clip06.md`), after one try at the far horizon's snow pillars.
- **Clip 5's critics:** Opus and Gemini, writing in `clip05/round-02/`. Send each review to E when it lands.

**Where the episode stood (2026-12-17, evening): every clip, 0 to 33, had its first build, and every builder had stopped.**
The four builders (A: 9-10, 18, 22-25; B: 11-12, 26-31; C: 13-17, 19; D: 1-8, 20-21, 32-33, 0) wait for the user's
notes; each clip's state is its `EP/build-critic/clipNN/BUILD.md` ("If I stop now", "For the render pass"), its last
report `HANDBACK.md`. Next: the user's notes, each to the clip's builder; then the full-movie render, the only time the
script checks run (`EP3_FULL_RENDER=1 deliver.sh ...`), with each BUILD.md's "For the render pass" list as its start.
Open question for the user: clip 18's background runs the test's 4 s record stretched over 29 s (a sixth of speed in its
last two thirds); a loop jumping only at cuts, or extending the shared test's record, are the other ways.

**Three builders at once (2026-12-15, 14:50; the user: "there are a lot of free memory now. Try 3 clips at a time"):**
one `film-builder` per place, each on the speed process, each with its own BUILD.md in `EP/build-critic/clipNN/`:
A = clip 9's fixes and clip 10 (Westmarch's square), then (15:50) clip 22 = row 18, Suncrown Bluff (its set
`clip22/sets.js` for clips 23-25), with clips 4, 5, 7 and 8's leftovers parked as notes for the user; B = clips 11 and 12 (Stonehill; its set
`clip11/sets.js` is imported by clip 12), then (16:40) Goldport and the chambers, clips 26-31 (rows 22-27), from clip 26 (clips 32-33 went to D on 2026-12-17; D then took clips 20-21, rows 16b-17, on C's Reedford set, importing it; A took clip 18, row 15b, after Suncrown; C keeps 17 and 19; D then clip 0, every clip it copies being built); C = the Reedford preparation (PLAN §5 "Before clip 12", now clip 13) and clip 13,
then Reedford's later clips. Shared files (`voices.js`, this file, `README.md`, `INVENTIONS.md`, `castIndex.js`, `cast.js`,
`sets.js`, `common.js`, `sound.js`) are changed only by small edits on a fresh read, each builder its own rows. A taker-over
restarts the three from their BUILD.md files.
**Interrupted 2026-12-15 20:31 (the machine restarted), resumed 2026-12-17 00:30** (the user: "session interrupted.
continue and finish all previous requests"): A, B, C and D resumed from their transcripts; jobs that died unfinished:
clip 8 build, clip 9 scout, clip 10 build, clip 15 export, clip 22 export, clip 23 export (no theater23 yet); each
builder re-runs its own.
**No script checks while clips are made (the user, 2026-12-17):** "clips using speed process should not run checks.
Script based checks should only be run when the clips are ready for rendering full movie." `deliver.sh` now runs only
`export` and `build` unless `EP3_FULL_RENDER=1` (scout, measure and every check step are skipped and logged); builders
look at frames and parity sheets and list script-only suspicions under "For the render pass" in BUILD.md.
**Skill use with pictures, every clip (B-06, 2026-12-15 17:00):** `clips/SKILL_MAX.md` (contact sheets and OPPS lists,
the rule-0 mark, restage, pockets, parity sheets looked at, the share counted). A, B and C do it on their own clips; a
fourth builder, D, does clips 1-8 one at a time (its record: `EP/build-critic/skill-share/PASS-D.md`, `HANDBACK-D.md`,
and a "Skill pass (D)" section in each clip's BUILD.md).

Resumed 2026-12-14/15 by the user ("resume episode 3, one clip at a time"). The first builder died with the session
(about 19:57 on the 14th); this record was rebuilt from its logs, then kept current by the second builder (a `film-builder`,
Sonnet 5.5, taken over at about 23:50 on the 14th). Paths are from the repository root. `EP` = `outputs/broken-blocks/episode 3 - The First Hegemon`;
`E3` = `src/cinema/broken-blocks/episode-3`.

## Where each clip stands (2026-12-15, 00:50)

| Clip | State | Bundle |
| --- | --- | --- |
| 1 | **done**, final (the door-window face kept, B-04). Scout clean; full checks 9 clean; shimmer in 3 shots | `EP/theater_mode_clips/theater1` |
| 2 | **draft, light check done, round 2**: the arrow stands in the board, the Chief walks straight, scout clean; draws, solids, motion clean; Aaron's bow 3.7 cm in his forearm in the kit's own pre-draw only; `waiting: 0` tried, no change (below) | `theater2` |
| 3 | **rebuilt 2026-12-15 04:10**: scout clean, draws clean (plan thinned to three riders); motion 35 small lurches (0.3-0.67 m), grips-through 44 (shields); the bare keep wall in `turn` at 3.9-4.1 s still there (the lens passes between the raiders; needs the lens re-aimed); the Chief's axe-up arm and Aaron's hand over his eyes looked at through frames: fine | `theater3` |
| 4 | **rebuilt 2026-12-15 04:15 (row 4a, 37.2 s)**: scout clean but the scroll flash's coplanar boxes (FLICKER); measure exact, -16 LUFS (master -4.8); draws thinned (hero, answer, wide, volley, ready: not re-run); Galen's arm and the upright swords through frames still owed; grips-through 40 (shield 3-4 cm into the arm), shimmer 8 shots left for the user | `theater4` |
| 5 | **light check done, one rebuild 2026-12-15 04:23 (row 4b, 27.4 s)**: scout 2 HELD (the lying champion's shield and the shot raider's axe in the snow), solids 1 (the victim's horse's leg at his body 18.9-19.5), motion 0.3 m lurches on the stair, grips-through 85 (shields); draws were 6 shots over before the thinning (not re-run); measure exact, -18 LUFS | `theater5` |
| 6 | **light check and two rebuilds, 2026-12-15 05:00 (row 5, about 38 s, 19 shots)**: garrison laid in world coordinates (the step-off now shows it), arrows end IN a raider's chest, the fighters' faces (QI_FACE, RAIDER_FACE, the duels' beats), f3c's slow motion (the duels' warp keys), Aaron's point re-aimed, the cutter and the bearer on separate lanes; first build was measure exact, -17.2 LUFS, longest gap 0.11 s; new voices `ep3-sally` (7.54 s, Aaron) and `ep3-yan-charge` (3.98 s, Bors, new voice `bors`/Orus) | `theater6` |
| 7 | **first build, 2026-12-15 05:10 (row 6, about 48 s, 15 shots)**: handed back before any scout; new voices `ep3-buckle-win` (2.56 s, Haldor) and `ep3-retreat` (3.35 s, the Chief); the fight is the kits' own (standCut, standFor, knockdown, getOff quick armed) | `theater7` |
| 8 | **first build, 2026-12-15 (row 7, about 56 s, 19 shots)**: handed back before any scout; new voices `ha-valley` (11.41 s, Haldor) and `ep3-aaron-awe` (11.28 s, Aaron); clip 2's western valley, the stone built on the page; the flashes staged on the same snow; no cheer take in the library | |
| 11 | **first build, 2026-12-15 (row 10, 56.2 s, 15 shots)**: Stonehill (`clip11/sets.js`, clip 12 imports it), handed back before scout; new voices `ep3-elder` (12.88 s, new voice `wmElder`/Gacrux) and `ep3-beam` (7.20 s, Haldor); no new sound take; the beam carry is the hero | `theater11` |
| 13 | **first build, 2026-12-15 (row 12, 61.6 s, 19 shots)**: Reedford (`clip13/sets.js`; the levee and Fenwall's cliffs in `sets.js`), handed back before scout; voices `ga-reed-2` (13.14 s) and `vi-scoff-2` (17.55 s) used under the story ids `ga-reed`, `vi-scoff`; four new sound takes (`sfx-e3-mist`, `-host`, `-ga-reed-sfx`, `-dragon`); cast page gained piglinBrute0, chuShaman0, chuAssassin0, chuArcher0, jinHoglin, chuDragon and lost the eight lords/guards of the four realms | `theater13` |
| 14 | **first build, 2026-12-15 (row 13, III.2 Chu Strikes First, 25.5 s)**: MAGIC Act I beat for beat (open, shamans, arc, glowhit, then the camera-shots attack act turned half a circle onto the field, behind) with Bors's shout `ep3-reed-hold` (4.54 s) and `sfx-e3-reed-hold-sfx` (32 s) | `theater14` |
| 15 | **first build, 2026-12-15 (row 14a, III.3 The Rush, 27.9 s, 11 shots)**: the alliance-rush test's Act II copied onto Reedford in one moved group (crest, surge, chuRun, stream, chuDragon, hoglinOver, chuLift, cavalry, aerial) with two hero shots (`tuskOff` HORSE S14, `rein` ARM G11) and `ep3-tusker` (9.67 s, from 4.65 s). Files: `clip15.js`, `clip15/{timeline,sound,sets,STORY,ANNOTATED_STORY}`. See `EP/build-critic/clip15/BUILD.md`.; round 4 (2026-12-17): a new shot tuskGo (10.1-14.0 s, Tusker's heavy run at the lens so his line stays on him), Tusker's axe in the designed carry, George keeps his staff, the stream lens no longer runs through a man; all parity sheets looked at |
| 16 | **first build, 2026-12-17 (row 14b, III.3-III.4 The Meeting, 27.5 s, 20 shots)**: the alliance-rush test's Acts III-IV beat for beat on Reedford as clip 15 lays Act II (meet, clashB, apart, bind, breath, bash, kick, back, duck, cut, slow, tossed, tossedDown, leap, onBack), Tusker (left-handed PG1 of the test) runs at the lens (`tuskRun`, BODY S4 heavy run) and leaps; then Vira on the levee: `corps`, `viraCall`, `order` (her fist on G.cheer), `doubled` (the drums 90 then 180), `host`; voice `ep3-vira-push` (8.16 s, from 18.5 s) and the take `sfx-e3-vira-push-sfx`; no script checks run (speed process, 2026-12-17) | `theater16` |
| 17 | **first build, 2026-12-17 (row 15a, III.4 The Hammer of the Five Realms, 26.6 s, 10 shots)**: on the command ridge the drumming test's own scene (`drumMoves3.js`: its corps of four, great drum, cloth, warden, host, lenses, faced east on the ridge top; Galen is the warden, four Qi men the corps): `march`, `doubt`, `rip` (the cloth torn off), `great` (three strokes), `answer`, `host` (swords up); then Act VI on the field as clips 15-16 lay it: `archers`, `dragonHit`, `dragonLands`, `dragonGround` (ends on the hoglin thrown; clip 18 begins at Corin's flourish); voice `ep3-signal` (Galen, 9.07 s, from 10.8 s); Act VI lenses are asked with the group at the origin (`fieldCam`: they read the dragon's mouth in world places); no script checks run (speed process) | `theater17` |
| 19 | **first build, 2026-12-17 (row 16a, III.5 The Rout Across the Heron, first part, 19.5 s, 15 shots)**: the magic-vfx test's acts IV-V beat for beat in the test's own world (`magicWorld.js`, generated from magicVfxFilm.js by a script: its field's battle, cast, crowds, hooves, moves, hit-stops, startles), laid in one group on Reedford's meadow turned 180 degrees (coalition west, Chu east): `into` (IMPACT), `saddle`, `bowled`, `through`, `pour`, `runin`, `grass`, `runners`, Bors in Balin's fight (`board`..`board5`, `last`; Bors is the test's Balin), `split` (from above); no voice; ALLY `saddleCut`/`bowl` and ARMY S19 `turn` not taken (see OPPS); no script checks run (speed process) | `theater19` |
| 9-33, 0 | not started | |

## What the second builder found (so that nobody looks for it again)

- **The director hides every figure the film does not pose through `director.act` in a frame, and it hides a figure until it is
  posed.** Two faults in these clips came from it:
  - Clip 3's Aaron was posed by `castPose`, never by `act`: he was invisible in the whole clip (the "dark wall" of the `aaron` shot). Now `act(aaron, ...)` with the keys `pA.pose` returns.
  - Clip 2's arrow stuck in the raider's board was hidden: `arrowsAt` tests `shownIn(board)`, and the raider was posed *after* Aaron's `seq.at` in `bodiesAt`, so his board was still hidden at that moment. Aaron is now posed last, and `seq.arrowsAt(t)` / `seq.hideArrows()` are called on the frames the kit does not.
  - Rule: **pose whoever carries the struck part before the archer's `seq.at`**, and a frame probe that reads the arrow after `poster(t)` shows the real state (a probe that calls `bodiesAt(t)` itself hides this fault).
- **The watchtower (`episode-2/sets.js`, `watchtower`) stands at x 102..108, z -64..-58**, joined to the keep's south-east corner. A lens east of Aaron's place (99.3, -59.8) is inside it. Clip 3's lenses stay outside that box.
- `frames.mjs` writes `t<sec>.png` at 960 x 540 through the film's own `poster(t)`; a contact sheet: `node E3/clips/clip03/sheet.mjs <dir> <out.jpg> <cols> <tile width>`.
- **The `.ps1` launcher** `E3/clips/onb.ps1 <clip n> <script in clips/clipNN/> <times> <out subdir>` runs `on-bundle.mjs` on `theaterN` and writes `EP/build-critic/clipNN/delivery/<out>.log` (UTF-16) and `<out>/`. **Start it with the PowerShell tool's `Start-Process -FilePath powershell.exe -ArgumentList @('-NoProfile','-File','<onb.ps1>','<n>','frames.mjs','<times>','<out>') -WindowStyle Hidden`**; starting it from bash through `cygpath` silently did not start it.
- `clip02/paths.mjs` prints the least distances between the Chief, the ram's crew and the standing raiders for a route, without a browser.

## Clip 2 (I.1 The Gate Breaks, 34.2 s): what was done and what is left

Done (00:00-00:45 builds; the scout on each was clean):
- The arrow is in the board from its hit frame (27.88 s), 3.5 cm in, the board raider's `stagger` on that frame; seen in frames at 27.4-28.4 (the streak on 27.9, the shaft standing out of the board from 28.0). The hero lens moved from the breach (the arrow came end-on over its shoulder) to the west, outside the wall, side-on to the flight: `[90.4, 5.3, -58.8]` looking at `[96.3, 5.15, -56.5]`.
- Motion findings: the Chief walks straight up the east lane (`[102, -42.5]` to `[102, -54.6]`), facing his way (the old code forced `yaw: NORTH`: the crab) and clear of the ram's crew and the board raider; the raider C moved to x 89.4 (0.55 m from the crew). `motion` on the 00:07 build: clean.
- `lock` lens: square to the breach, low, `[99.6, 5.0, -53.4]` looking at `[96.4, 5.0, -61.5]`; the guards step in and lock; seen in frames 28.6-33.8.
- `draws`, `solids`, `motion`: clean (00:36).

Open:
- **Aaron's bow in his left forearm** (`grips-through`, build 00:43, check 00:54): 11.1 cm in the first build; the carry now (`BOWARM = { armL: [.3, -.3], elbowL: 1.55 }`) is clean for 0-25.7 s and 28.5-34.1 s. **Left: 3.7 cm at 25.7-27.1 s (`st1`, the kit's own set/draw before the raise: the bow held at `waiting` .5 on the stance body) and 2.2 cm for one frame at 28.4 s (the recovery, `hero`).** `waiting: 0` was tried (01:20): no change. Next: `then: 'hold'` until 28.3, or give the stance body (`RA.q`) the `BOWARM` keys, or accept it; then `deliver.sh 2 build scout grips-through`.
- The `measure` lists at -188 dB are the ambience loops' pieces (the fire and wind loops are cut into pieces and counted as story cues): noise of the tool, not muted cues. The real cues land within 50 ms (the ram's thocks, the burst, the loose, the arrow's thock, the shields). One real find: the raiders' laughter under the Chief's taunt was 5 dB under the beds; raised by 9 dB (now 4 and 8 dB over); re-exported and rebuilt 01:20, scout clean.
- `ch1` shimmer 7.9 (the blizzard's points); the rest of shimmer is hot tiles only. Not fixed.

## Clip 3 (I.2 Look to the East, now 35.4 s): what was done and what is left

Round 3 (2026-12-15 01:00-01:35, the coordinator's order: the row's own skill shots, not padding). Nine shots (`clip03/timeline.js`):
horn 0-3.2 | **turn 3.2-7.0 CROWD S1 standArc** (`passAndRise` along the raiders, then up and back; they turn 3.6/4.1/4.6/5.8) | **dawn 7.0-10.0** (its own shot: the gold sun sprite rises from behind the crest, `E.DAWN` 7.4) | aaron 10.0-14.4 (`ep3-qi` from 10.2, `G.shade` from 9.6) | **crest 14.4-17.8 HORSE S9 ahead4** (the lens 10 m ahead of Haldor, low, looking back as he comes up the face; he halts at 16.2) | **over 17.8-20.6 HORSE S9 above4** (over the crest, Qi's riders arriving) | **hero 20.6-25.4 CAM S4** (the lens 8.6 m ahead of Haldor at his horse's knee, the sun behind him: the PING 21.8, the sword up 23.9) | shock 25.4-30.2 | **plan 30.2-35.4 ARMY S1 plan** (`turningWide`, from the south over the hill, turning 30 degrees: the raiders walk into the axe-wall 30.0-34.6, Qi's riders on the crest).
- Sound re-exported for the new times (`deliver.sh 3 export measure build scout`, 01:06-01:20): the horn again at the dawn, boots turning in the turn shot, hooves at the crest and over it, the shields and axes shuffled at the order. Measure: length exact, -17.3 LUFS, longest gap 2.06 s. No new voice line.
- The Chief and raider B crossed at 26.0 s (solids): the Chief's wall place is now (104, -52.5). The guards' lock places are staggered (the scout's HELD: a sword and a shield in the jambs).
- Lens facts: `fixed` lenses are not moved by `fewSharp`; the high lenses look right from over the far side or from the south; a lens at the west of the hill sees the watchtower's roof.
- Scout rounds 01:20-01:30: HELD (a guard's sword/shield in the jamb), HEAD (Haldor's head over the top of `plan`), GLARE (crest and hero: the sky behind Haldor); each fixed (guards staggered, `plan` look point and fov, exposure .65/.6). The last build's scout (01:31): clean.
- Draws: 8 riders cost 946/782/1156 against 700 in the old lenses; the new lenses' draws are in the new `checks` run (start it: `deliver.sh 3 checks`). If `draws` is still over, drop `cav2` and `cav3`.

Not fixed / to look at:
- The sun sprite behind the crest is faint in `dawn` (a bright patch in the cloud at the top of the frame); a hotter sprite or a fixed ray would read more as "the sun breaks".
- In `plan` the raiders are small figures at the bottom left; both hosts read, but the raiders are about 4 % of the frame.
- The first 0.3 s after the pass of `turn` (about 3.9 s) is the keep's wall (the reference pass is 0.8 s).

PLAN row 3: 45 s; the clip is 35.4 s. Row 3's skills column is now all in; what the plan's 45 s may still have is time for the hero shot and the crest (the user's call).

## Clip 4 (row 4a, I.3 The Charge of Qi to the second volley, 37.2 s) and the rest

- **Clip 4 is built** (2026-12-15): `clips/clip04.js`, `clip04/{timeline,sound,sets}.js` (the scroll flash is made here: clip 2 never had it), `clip04/{STORY,ANNOTATED_STORY}.md` (the menu-pass table), page `broken-blocks-ep3-clip04.html`, voices `ha-loose` (9.0 s) and `ha-loose-roar` (3.4 s), bundle `theater4`. Fourteen shots: rank, scroll (9 frames), rank2, hero, face, answer, wide, ranks, order, volley, boards, second, crouch, ready.
- **Finds (do not look for them again):** (1) the ridge is stepped voxels and `stage.groundAt` equals the voxel top there, so a horse crossing a step rises 1 m in a frame (motion `lurches`): ride on a mean over its own length (clip 3's `gSm`) or on the plateau; the plateau is x 126-137 at y 19 for z -66..-46. (2) `makeSets({ terrace })` levels a rectangle of the crest (clip 4 uses x 125-137, z -70..-43). (3) The watchtower stands x 102-108, z -64..-58: a raider at x 108.5 stood inside it (clip 3's wall was at 108.5: now 110.2; clip 4's wall is at 109.4). (4) the foot of the slope is flat at y 4 to x 112, then a 7 m step. (5) `ridePath` waypoints use `yaw0`. (6) `frames.mjs` prints a figure's position: its name must exist in `pilot.debug` (clip 4: `haldor`).
- **Row 4b is clip 5** (the charge, the raiders' riders, the joust, the bands through each other, the horse archers): its skills are ARMY S5-S6, S7-S8, S9, S10, S11, HORSE S9 `under4`, CAM S8 `inside`; row 4's left-out list (ARMY S3 `stepOff`; HORSE S7-S8, S10-S11) stands for both halves.
- Then clips 6-33 in order (PLAN rows 5-29 by the mapping at the top), by the speed process, and **clip 0 last**.
- **Before clip 14** (PLAN row 12, §5, B-03, R26-R27): the cast page loses the lords and guards of Chalkmere, Zephyrhold, Xanthmoor and Cairnhold, and gains what the Reedford tests bring (Jin's piglins and the dragon).
- B-04: Chu's dragon stays in the Reedford battle; Haldor's face in the oak door's window in clip 1 stays.

## Time per clip (the target is 30 minutes to the first bundle)

| Clip | Minutes to the first bundle |
| --- | --- |
| 1 | about 50 |
| 2 | about 60 |
| 3 | **rebuilt 2026-12-15 04:10**: scout clean, draws clean (plan thinned to three riders); motion 35 small lurches (0.3-0.67 m), grips-through 44 (shields); the bare keep wall in `turn` at 3.9-4.1 s still there (the lens passes between the raiders; needs the lens re-aimed); the Chief's axe-up arm and Aaron's hand over his eyes looked at through frames: fine | `theater3` |
| 2 and 3, the second builder's fix round | about 110 (five build-and-frame rounds each of about 5 minutes; the two jobs shared the machine) |

## The template for a detached frames or probe run

```powershell
Start-Process -FilePath powershell.exe -ArgumentList @('-NoProfile','-File','<repo>\src\cinema\broken-blocks\episode-3\clips\onb.ps1','3','frames.mjs','5.0,6.8,7.6','fr1') -WindowStyle Hidden
```
Logs from `*>` are UTF-16: read them with `iconv -f utf-16 -t utf-8`.


## Clip 5 (row 4b, I.3 The Charge of Qi, the charge to the horse archers, 27.4 s)

- `clips/clip05.js`, `clip05/{timeline,sound}.js`, `clip05/{STORY,ANNOTATED_STORY}.md`, `clip05/frames.mjs`, page `broken-blocks-ep3-clip05.html`, bundle `theater5`. Ten shots: go, above, slope, out, meet, fall, through, draw, hit, run. The ramp: `makeSets({ ramp: { x:[104,124], z:[-56,-20], y0:4, y1:19 } })` in `clip02/sets.js` (a stair of snow down the crest's west face; the horses ride its straight line, `gW`).
- The joust is `createJoust` and the chase is `createChase` from `src/cinema/skillTests/armyRushBattle{Joust,Chase}.js`, used as the tests use them, with a stub `battle.horseOf(id, t)` for `qiChamp:0`, `rdChamp:0`, `qiChase:1`, `rdCav:11` (the speed-profile tracks `TR` in clip05.js). Bors and the champion pass at E.TP 9.4 near x 100, lanes 1.9 m apart.
- First build only: no scout, no checks. Seen on a frame sheet (11 frames): runs end to end. Weak: `draw` (15.7-18.3) and `hit` start too close to the archer's horse (the archer is cut off at the top: look point and distance), `slope` sees the line still on the plateau at 7.0, `out` has a dark banner in front. The mix is -30.8 LUFS. Next: `deliver.sh 5 scout`, then draws/solids/motion, one rebuild.


## Clip 6 (row 5, I.4a The Clash and Yan's Last Sally, about 38 s)

- `clips/clip06.js`, `clip06/{timeline,sound}.js`, `clip06/{STORY,ANNOTATED_STORY}.md`, `clip06/frames.mjs`, page `broken-blocks-ep3-clip06.html`, bundle `theater6`. It does not split after the rear: the timed plan is about 38 s, not 60 (the numbering stays 6 = row 5, 7 = row 6).
- The wheel, the cut from the saddle (cutPoses/cutAt aimed onto the man, A.collapse), the bowled man (SW.knockdown), the rear (ridePath skids and rears) are built on the cine kits (the army test's strike code needs its battle engine). The two fights are the army test's own duels: `DUELS` (armyRushBattleDuels.js) is emptied and replaced by two entries (D2, D3) laid in the yard, then `createDuels` and the test's cams (`DU.camOf`), on the army clock (`s = t + E.ARMY_F2A - S.f2a`).
- Light check and rebuilds done (see its BUILD.md): stepOff, strike, arrows into a raider, faces, f3c slow motion, Aaron's point, the wheel and wide lenses, the bowled men thrown aside. Open: Haldor's rear yaw flip (motion pop 3.6 m at 7.7 s), the duelists' flicker, f2c's lens (the duels' own cam).

## Clip 7 (row 6, I.4b The heart of the melee, about 48 s)

- `clips/clip07.js`, `clip07/{timeline,sound}.js`, `clip07/{STORY,ANNOTATED_STORY}.md`, `clip07/frames.mjs`, `clip07/probe.mjs`, page `broken-blocks-ep3-clip07.html`, bundle `theater7`. Voices `ep3-buckle-win`, `ep3-retreat` in `voices.js`.
- Built on the kits the tests use: `R.getOff` quick armed (HORSE S14), `SW.swordKit` / `standCut` / `standFor` / `blowKeys` / `knockdown` and the test's own `script()` (SWORD S6, S4, S7, S8, BODY S17), `A.dropPath` for the axe, `Camera.turningWide` and fixed lenses for ARMY S24-S26 and CROWD S7.
- First build only: one 15-frame sheet looked at; it runs end to end. Next: `deliver.sh 7 scout`, the checks, one rebuild.


## Round of 2026-12-15 (06:05): clip 7 light check, clip 6 fixes, clip 8 first build
- NEVER edit episode 1 or episode 2 files (the coordinator's rule, 2026-12-15): anything shared is a setter or an override in episode 3's own files (`castIndex.js` sets the shield's grip gap).
- Clip 7 (theater7, 05:53): scout 1 FLICKER (hurry2 horse); the buckle tries nine heights, the throw-off is solved onto the blades (`st3`), Bors's blade up in the brace, lenses of `clang`, `rout`, `wide`, `end` redone; draws/solids/motion were clean at 05:27 before the lens edits (re-run them). The gold man with the blue shield at 17.6 s was Bors (Haldor stood in front of the bash lens).
- Clip 6 (theater6, 06:00): the rear's yaw pop fixed (the path's yaw is held after the halt); the Qi duellists keep their cast face (no second painted face: the flickers); `f2c` framed on the two heads; scout 1 FLICKER (rear horse leg), motion 1 problem (haldor drops .34 m in one frame at 7.5 s: the rear's first pitch).
- Clip 8 (theater8, 05:54; row 7, 56.4 s, 19 shots): first build, scout 2 findings (kneelC: Haldor's head above the top, answer: a flicker at the stirrup). `deliver.sh 8 scout` and the checks are next; the cheer has no take (owed); the flashes are staged poses.

## Round of 2026-12-15 (06:50): clip 8 light check, clip 7 closes, clip 9 first build
- Clip 8: the three flashes are now staged from the source clips' own calls in their own places (one world: `makeSets({xMax:156, zMin:-140, ridge:true, terrace, ramp})`): flashA = clip 3's `heroLow` lens on the crest (SEATS, sun sprite, the PING on the buckle, banners), flashB = clip 5's `slope` lens on the stair (its tracks), flashC = clip 7's `clang` (the Chief's level cut at height .46 across Haldor's hips, sparks); each has its own DAWN light. `sfx-e3-cheer` (new take, `clip08/sfxTakes.mjs`) is in cheerA/B. FOUND AND FIXED: `getOff` goes on returning the standing pose forever, so Haldor never left his dismount spot (the remount and the ride were never posed: the empty saddle at the answer); `ON` likewise. Now `t < tLand`, `t < ON.seated`; Haldor walks a step out from the horse (H0 = qLand - .6 m west), the performer's keys no longer drop the seat's x, z and yaw, the point lens is behind him, the wave lens is south-west of Aaron, the answer lens ahead of the column, the step-up y is held across the stop, `solidsAllow` for the kit's own end pose and the mount.
- Clip 7 (bind search, gW blend at the chase's start, FLEE path through (40.5,-90)): scout 1 FLICKER (hurry2 stirrup), solids lists horse legs against people at the dismount and the rout (not yet read in detail).
- Clip 9 (row 8, II.1 Westmarch, 55 s, 15 shots): `clip09.js`, `clip09/{timeline,sound,sets}.js`, `clip09/{STORY,ANNOTATED_STORY}.md`, `clip09/sfxTakes.mjs`, `frames.mjs`, `probe.mjs`, page `broken-blocks-ep3-clip09.html`, bundle `theater9`; voices `ep3-wm-villager`, `ep3-wm-raider`; takes `sfx-e3-pig`, `sfx-e3-raid`. First build: scout clean; frames of every shot looked at once; lenses and exposure tuned once. "Westmarch's roofs burning" = `sets.roofsAt(t, ignite)` + `CAMS.roofs`/`end` + `SUN_FIRE` (clips 12 and 27 copy it). Next: `deliver.sh 9 draws solids motion` read in full, the duels (console `clip09 duels`), grips for the axes and swords, frames at 3-5 frame steps of the leader's axe, the falls, the cower and the prayer.

## Clip 10 (row 9, II.2 Qi's Shield-Wall, Breaking the Horde, 60 s) - first build 2026-12-15
Files: `clip10.js`, `clip10/{timeline,sound,sfxTakes,frames,probe,q1.txt,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip10.html`, voices `ba-charge`, `ep3-westmarch-win` (voices.js), SFX takes `sfx-e3-{horns,charge,boards,hiss,flee}`.
Run: `bash src/cinema/broken-blocks/episode-3/clips/deliver.sh 10 export measure build scout draws solids motion grips-through grips-facing grips-upright` (export about 90 s; the first build took 3 tries). Bundle `outputs/.../theater_mode_clips/theater10`. Mix -15.9 LUFS (master 0), longest gap 0.58 s.
State after the first build: scout 4 HELD (axe/sword/shield in cobblestone at 10.3, 28, 36, 47.8: the lens and set blocks, not the hold), solids: 4 horse-on-person (cav0 9.4, cav1 13.1 bowl, Haldor's left leg and r3's arm 40.7-48.9), 6 person-through-person (the wedge's flank swordsman through the children at 20.7-21.9; Bors through each raider 27.6/31.6/35.6 at the bash/cut/thrust), motion 11 (same items plus r7 crab 23.8, three slides), grips-through 45 (almost all riders' shields on the left arm in cavIn/cut/bowl, as clip 6), grips-facing 15 (axes edge-backward/back-first in the wall and the three: the kit's cuts are for swords).
Open: the wedge's flank passes through the huddle; the three-at-Bors' pairs are 0.7-0.8 m apart at the hit; Haldor's leg near r3 (stands 1.9 m from the lane); the axe-edge direction.

## Clip 11 (row 10, II.3a Rebuilding Home at Stonehill, to the beam, 56.2 s) - first build 2026-12-15
Files: `clip11.js`, `clip11/{timeline,sound,sets,frames,probe,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip11.html`, voices `ep3-elder`, `ep3-beam` (voices.js). Fifteen shots: crane, off, meet, map, road, convoy, elderA, chests, plots, elderB, lay, heave, under, bors, carry.
**For clip 12 (the rebuild montage, row 11): import `clips/clip11/sets.js`** (`makeSets()` -> `{ stage, scene, at, light, groundY, beam, smokeAt, OX, OZ, TOPY }`; exports `hillH, TOP, PLOTS, HOUSE0, BELONGINGS, LIGHT_AM, BEAM`): the bare hill of CONTINUITY 2.6 in Stonehill's own place (2400, 3200), the road along z 0 from the east edge to the top (x 12), the four 8 x 8 house plots marked in cobblestone at x -14..3, z -12..-5 and 3..10 (`PLOTS`: x0, z0, x1, z1), the first house NOT standing (`HOUSE0`: where episode 3's sets.js stands it, x 6, z -6, facing east), the families' belongings (hay, barrels, a chest) at x 6..9, z -9..-8, the beam's ground at x 6..12, z 5.2. The top is flat to about 12 m from its middle (`hypot(x, 1.2 z) <= 14.25`), y 11 for a figure; the slope is stepped voxels (a mean over 3 m for anything that walks: `gSm` in clip11.js).
**Found:** the game's `getOff` is to the near (left) side only (a west-facing rider lands south). `G.perform` keys take `world: fn` (a function of the frame), so a hand can ride on a moving prop: the beam's hands are `onBeam(z, x, y)` on its matrix. The beam is hand-made (INVENTIONS I-15), its two carry points `BEAM.hand`, `BEAM.back` are 3.45 m apart; its head end heads the way they walk (west). The elder line is 12.88 s (phrases at .06, 1.36, 4.96, 9.82): the picture cuts to what it names (rule 15).
State after the first build: mix -14.8 LUFS (master 0: bring it to about -16 with `master: -1.2`), longest gap 2.56 s; scout and the checks started detached at 16:0x (`deliver.sh 11 scout checks`). Not looked at yet: every lens, the beam's hands (frames 41-52 s every 3 frames), the map's orientation in Galen's fist, the dismounts, the convoy's draws.

## Clip 13 (row 12, III.1 The Green Fog on the Heron River, 61.6 s) - first build 2026-12-15
Files: `clip13.js`, `clip13/{timeline,sound,sets,sfxTakes,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip13.html`, voices `ga-reed-2`, `vi-scoff-2` (voices.js; the first slow takes `ga-reed`, `vi-scoff` are kept, never used). Nineteen shots (timeline.js `parts`). The cast page (`castIndex.js`) gained the Reedford figures; `sets.js` `reedford` gained the levee (z -12..0, y 6) and Fenwall's cliffs (x 14.., z 54..). The coalition and Chu's host are instanced copies (`allianceRushCast.buildTemplates`); the full figures are Galen, Vira, her attendants, Haldor, George, Tusker, Bors, the boy, a guard, four shamans, four drummers, six bearers.
**For clips 14-18 (the rest of Reedford):** `makeSets()` in `clip13/sets.js` -> `{ stage, scene, at, light, groundY, mist, mist2, OX, OZ }`; the boats, dragon and copies are built in `clip13.js` (move them to a file if a later clip needs them).
**Round 2 (2026-12-15): the field was re-laid as the alliance-rush test's** (the user asked for Reedford "closely" on the two Theater tests). **Measures I took:** ALLY (`allianceRushPlan.js`): x east, z south; alliance front x -49, Chu front x 51 (the fronts 100 m apart at the order); Chu stands on a terrace 2 blocks high, 3 m behind the BANK (x 48), the alliance blocks 10 files x 4 ranks (frontage z -34..58), archers about 17 m behind the front; plain x -96..111, z -96..111; the dragon (ALLY-D) comes on by `walkIn` on LAND behind Chu's centre block (x 65, z 0) at -13..-9.5 s and stands, the order at -1.3..-0.3 s (head up, wings half open, roar), a step a block high cut in the bank at x 46..48, z -9..9; so wading out of a river is NOT its entrance. MAGIC (`reedfordField.js`): valley x -66..56, z -38..40 (122 x 78 m), Chu WEST on the shamans' deck x -65..-60, z -31..-19, 2 m up; the alliance EAST; the hosts' gap about 27 m; Chu to the archers 37 m; the shield line 9.2 m, the glow men z 4.2..11.4, the witch (-9.5, 8), bolt (12.4,-15.2), fire (7.6, 19.8). The two tests are mirror images on the x axis.
**The field now (sets.js `reedford`, one frame for clips 13-18): the ALLY test's.** West to east: the command ridge x -96..-85 (10 m up, trodden top x -92..-86), the slope x -84..-65, the MEADOW x -64..47 (112 m flat grass), the LEVEE x 48..60 (mud, top y 6, its west edge the bank at x 48), the reeds x 62..63, the shallows x 64..69, the Heron River x 70..109 running NORTH TO SOUTH, Fenwall's cliffs x 114..139, z -96..-14; mangroves east. Alliance front x -49 (clips 14-18 stand the alliance there), Chu's front x 51. Clip 13 keeps its own frame N (x east, z south, river south): `W(x,z)` = (z+60, -x), yaw + PI/2; clips 14+ use the field's own coordinates (`clip14.js`: `P(x,y,z)` = field coordinates). The dragon of clip 13 now walks up out of the river onto the levee and stands behind Chu's centre (ALLY-D). `clip14/sets.js` is the same field in the morning light, no mist (`makeSets()` -> `{ stage, scene, at, light, groundY, OX, OZ, G0 }`).

## Clip 14 (row 13, III.2 Chu Strikes First, 25.5 s) - first build 2026-12-15
Files: `clip14.js`, `clip14/{timeline,sound,sets,sfxTakes.mjs,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip14.html`, voice `ep3-reed-hold` (voices.js, Bors, 4.54 s), SFX `sfx-e3-reed-hold-sfx`. Shots (timeline.js): line, open, shamans, arc, glowhit, bors, staff, strike, throw, follow, slow, land, behind.
**For clips 15-18:** the attack act is `cameraShotsAttack.createAttack` built in its OWN axis (Chu in the west) with `root` a Group turned half a circle (`frame`: position (OX + CX, 0, OZ), rotation.y PI; CX = -11.5) and the pose wrapper `modPose` (live: x -> OX + CX - x, z -> OZ - z, yaw + PI; the figures are built with the wrapper NOT live, then `MODE.live = true`); the lenses go through `mapCam`, the faces' look targets through `mapLook`. The glowing volley is the magic-vfx test's `realShot`/`realize` (copied: they are not exported) with `REAL_GLOW`; the shamans stand at x 49.4 on the levee's crest (z 1..11.8), the glow shield men at x -49 (z 3.8..11), Bors z 1.4, the boy z -1; the act's places in its own axis: witch/thrower [-62.2, 6, y 6], bolt [52, -7], fire [39, 15].
Open: the whip smears of the act are left out; the dragon is not in the picture; Vira throws the fire herself (the test's thrower is a second shaman) and the ball flies 100 m in 30 frames; the clip is 25.5 s, not 50 s (the test beat for beat is 19 s).

## Clip 22 (row 18, IV.1a Suncrown Bluff, The Grand Assembly, 60 s) - first build 2026-12-15
Files: `clip22.js`, `clip22/{timeline,sound,sets,sfxTakes,frames,probe,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip22.html`, voices `ep3-ku-aaron`, `ep3-ku-lucian` (voices.js; new voice `lucian`), SFX `sfx-e3-fanfare`, `sfx-e3-assembly`, `sfx-e3-oars`.
**For clips 23-25 (also at Suncrown): import `clips/clip22/sets.js`** (`makeSets()` -> clip 2's world with `suncrown` and `kestrel` places added; `{ stage, scene, ST (Suncrown local -> world), groundS, PLAZA_Y, banners, bannersAt(t), tray, light, lightSources, atK, ... }`; the altar top is PLAZA_Y+2, the steps climb z 33 -> 15 south of the plaza). `clip02/sets.js` `makeSets({also})` took an opt-in hook to add places.
Run: `bash src/cinema/broken-blocks/episode-3/clips/deliver.sh 22 export measure build scout draws solids motion grips-through grips-facing grips-upright`.
Open: flashes of the houses (clip 12) and Chu rowing (clip 16) are stand-ins; Kestrel's is a stand-in. State 18:17: built and looked at (scout, parity sheets); the checks of the last build run (`build-critic/clip22/delivery/progress.log`). SKILL_MAX (B-06): marks in `ANNOTATED_STORY.md`, `build-critic/scene-max/OPPS-clip22.md`, `build-critic/clip22/parity/PARITY.md`; share 13 of 22 copy + 6 lens-of (59% + 27%), 3 invented.

## Clip 12 (row 11, II.3b The rebuilding montage at Stonehill, 48.1 s) - first build 2026-12-15
Files: `clip12.js`, `clip12/{timeline,sound,sets,sfxTakes,frames,probe,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip12.html`. Shots: walls, set, toss, roofs, bundles, keyA, flash, keyB, key2, keyC, cheer, above, gold.
**Found:** `clip12/sets.js` `makeSets()` = clip 11's Stonehill (`makeStonehill({places:['westmarch']})`: Westmarch is built in the same world for the flash) + `houses` (four instanced houses; `house.set(kw, kr)` = the share of the walls and of the roof set) + `roofsAt` (clip 9's burning roofs on this world's Westmarch) + `AW` (Westmarch's `at`). Each plot's east course has a one-block gap at z0 + 3 (`DOOR_Z`, in `clip11/sets.js`) and the house's door is in line with it. A mason on the wall stands at `SP(x, z, yaw, 3)` (dy 3 = the wall top). `G.hold` of the carry key holds a bundle at the hip while a figure walks.
Next: clip 13 (Reedford) is a new place, not this module.

## Clip 26 (row 22, V.1 A Soft Court, 41.4 s) - first build 2026-12-15
Files: `clip26.js`, `clip26/{timeline,sound,sets,hall,sickroom,sfxTakes,frames,probe,STORY,ANNOTATED_STORY}`, page `broken-blocks-ep3-clip26.html`. Shots: wide, court, bowl, joke, flashJ, haha, ka, hall, whip, flashG, walk, pair, cup, end.
**Found:** `clip26/hall.js` = the Gilded Throne Hall for clips 29-31 (episode 2's `buildGoldport` and `raiseThrone`, imported unchanged; `raiseHall(scene, at)` adds the red cushions; `sprawl(fig)` = clip 3's seated pose on the throne; `markAt`, `F`=6, `DAIS`=8, the throne at (15.45, 32) facing west, the door in the west wall at z 32). `clip26/sickroom.js` = Galen's sickroom for clips 27-28 (`sickroomEdit(st)` puts the game's red bed in the `chambers` place, `raiseSickroom(scene)` the lights, `ST(x,y,z)` = `placeAt3('chambers', ...)`, `LIE` = where a man lies on the bed). `clip26/sets.js` `makeSets()` builds Qi + Goldport + chambers in one world and `light(key)` switches the shot's light (`e2Hall`, `e3Beach`, `e3Sick`). Voices `ep3-joke` (haldorSoft), `ep3-ka1` (kaelen), `ep3-bors-urgent` (bors); takes `sfx-e3-bors-urgent` (the cup's clack at 7.5 s of the take), `sfx-e3-court`.
Next: clips 27-28 import `clip26/sickroom.js` unchanged; 29-31 import `clip26/hall.js`.

## Clip 23 (row 19, IV.1b Suncrown Bluff, the investiture, 50 s) - first build 2026-12-15 (builder A)
Built on clip 22's world unchanged (`clip22/sets.js`: Suncrown, Yan's ridge for the flash). Files: `clip23.js`, `clip23/{timeline,sound,sfxTakes,pauses,frames,probe,grid}`, page `broken-blocks-ep3-clip23.html`. Voices `ku-meat` (21.32 s), `ha-hegemon-rise` (14.35 s) in `voices.js` (`envoy` is a new voice, Orus); take `sfx-e3-ku-meat-sfx` (30 s, `sfxTakes.mjs`). The flash `flashQ` is a pocket (`../pockets.js` `flashPockets`, `../places.js` `ridge`).
**Found:** the altar is two 1 m steps up: the Envoy walks them on the ramp `ENVY` (z 3.7 to 1.7) and hands the bow at z 1.7 (Haldor at .2). The bow is the tray's item card (red tint 0xd05a4a) reparented to the Envoy's right hand at `pickM.grab`, to Haldor's at `giveM.taken` (marks are film times). With the right hand on the bow the tray is held by the left handle only (`oneHand`). The ring beats with clip 26's `swordArmOf` values on a kit's `takes.braced` board arm.
**If I stop now:** (2026-12-17) first build made, checked and looked at: scout 6 HELD (guards' swords 3-5 cm in the floor at rest), draws clean after the `wide` shot lost four guards, solids clean, motion clean, grips-through 44 (all under 4 cm, the sword rest arm), grips-facing 26 edge-backward (the golden axes g5/g11 and swords at the ring), upright clean. Parity sheets in `build-critic/clip23/parity/` with `verdicts.json`. Next: the user's notes; open: the ring's rest pose (the kit's guard, the cast carry, a hanging arm were tried: floor or body), the bow card's tint (dark brown, not red), the salute's hold (shorter than the test's), the ring is 12 guards for six armies.

## Clip 24 (row 20, IV.1c Suncrown Bluff, the Covenant, 50 s) - first build 2026-12-17 (builder A)
Built on clip 22's world unchanged. Files: `clip24.js`, `clip24/{timeline,sound,frames,probe,grid}`, `STORY.md`, `ANNOTATED_STORY.md` (Mark column), `OPPS-clip24.md`; page `broken-blocks-ep3-clip24.html`; voices `ga-five` (Galen, 23.16 s) and `six-swear` (the six realms, 4.44 s) in `voices.js`. The great drum stands on the altar turned round (`great.rotation.y = PI`) so Galen (DR.standAt) stands on its north side facing the lords; the five strokes fall in the pauses of `ga-five`; the lords' G.pray bows are staggered after the first stroke; the swords go up as BODY S7's salute (`upOf`, `lift`).
**If I stop now:** `deliver.sh 24 export build` was started; then look at frames (`onb.ps1 24 frames.mjs ...`), the parity sheets, fix, `deliver.sh 24 build`. Fixed 2026-12-17: the Heron is Reedford's river (pocket `heron`, `makeSets({ also: raiseReedford, places: ['reedford'] })`), the grain is clip 11's convoy, the ring stands upright to the salute, the drum shots have the ring's north arc behind Galen.

## Clip 25 (row 21, IV.2 Suncrown Bluff, the Shadows at the Feast, 55 s) - first build 2026-12-17 (builder A)
Built on clip 22's world unchanged (`makeSets()` default). Files: `clip25.js`, `clip25/{timeline,sound,sfxTakes,frames,probe,grid}`, `STORY.md`, `ANNOTATED_STORY.md` (Mark column), `OPPS-clip25.md`; page `broken-blocks-ep3-clip25.html`; voices `ep3-yo1` (Yorick, 12.39 s), `ha-first` (Haldor, 9.78 s), `ga-last` (Galen, 11.21 s) and the take `sfx-e3-ga-last-sfx` (7 s). The feast is hand-made boxes on the plaza (table, chair, four lamps), the blue night is its own light row (`LIGHT_EVE`, applied by `K.applyLight`) with the look `blueNight`. Flashes by the pocket kit: `altarDay` (new in places.js: the altar in the gold day) for clip 23's raised red bow, `houses` for Haldor under clip 11's beam (`buildBeam` copied into pockets.js).
**If I stop now:** `deliver.sh 25 export build` is made; next: frames (`onb.ps1 25 frames.mjs ...`), parity (`parity-from-plan.mjs`), fix what is seen, `deliver.sh 25 build`.

## Clip 27 (row 23, V.2a Galen's Deathbed, 57 s) - first build 2026-12-17
**Files:** clip27.js, clip27/{timeline,sound,sets,sfxTakes,frames,probe}.js|mjs, STORY.md, ANNOTATED_STORY.md; page broken-blocks-ep3-clip27.html. The sickroom is clip26/sickroom.js (added `PROP`/`propped`: Galen propped on his pillows instead of lying flat, which put his pelvis in the mattress; clip 26 uses it too). Four flashes through builder A's `flashPockets` (rows `palaceDay`, `palaceNight`, `doorway` in places.js; lights hallDay/hallNight/corridor in pockets.js; Stonehill by `raiseStonehill`/`raiseHouses`).
**Marks:** every shot row of ANNOTATED_STORY has one. Mix master -2.3 gives -16 LUFS.
**Next:** check frames; builds with deliver.sh 27.

## Clip 28 (row 24, V.2b Galen's Deathbed: the vow, 54.5 s) - first build 2026-12-17
**Files:** clip28.js, clip28/{timeline,sound,gateOut,sfxTakes,frames,probe}.js|mjs, STORY.md, ANNOTATED_STORY.md; page broken-blocks-ep3-clip28.html. Staging: clip26/sickroom.js and clip27/sets.js (the room, Galen propped). Two flashes through builder A's flashPockets (places.js rows parentsGate, goldportGate; lights gold, hallDay). clip28/gateOut.js is the shared staging of the front gate for clip 29 (gateLens('in'), gateRoutes). Voices ep3-who3, ep3-warn-ka, ep3-promise; takes sfx-e3-emerald (the click, then the hush), sfx-e3-hooves, sfx-e3-gateout.
**Marks:** every shot row of ANNOTATED_STORY has one. Mix about -16 LUFS. Haldor's head is turned toward the lord lenses (clip28.js turnTo) so his face reads.
**Next:** builds with deliver.sh 28; clip 29 builds on clip28/gateOut.js.

## Clip 29 (row 25, VI.1a Without the Ballast Stone, 49 s) - first build 2026-12-17
**Files:** clip29.js, clip29/{timeline,sound,sfxTakes,frames,probe}.js|mjs, STORY.md, ANNOTATED_STORY.md; page broken-blocks-ep3-clip29.html. Staging: clip26/hall.js (the hall, Haldor's sprawl) and clip28/gateOut.js (the gate, `dir: 'out'` and `'in'`): one world, no pocket. Voice `ep3-cave` (14.45 s, from 31.7 s); takes `sfx-e3-cave` `sfx-e3-spit` `sfx-e3-gatein`.
**Marks:** every shot row of ANNOTATED_STORY has one. Mix master -1.7 (set, not measured).
**Next:** builds with deliver.sh 29.

## Clip 30 (row 26, VI.1b The war room of excess, 57 s) - first build 2026-12-17
**Files:** clip30.js, clip30/{timeline,sound,sets,roofs,warRoom,sfxTakes,frames,probe}.js|mjs, STORY.md, ANNOTATED_STORY.md; page broken-blocks-ep3-clip30.html. Staging: clip26/hall.js dressed by clip30/warRoom.js; Westmarch built into the world by clip26's `also` hook (clip30/sets.js); places.js rows `watchBell`, `westmarchRoofs` appended. Voices `ep3-excess-yo` `ep3-excess-sl` `ep3-excess-ka`; takes `sfx-e3-cakes` `-bell` `-paperfire` `-villagefire` `-charge` `-fall`.
**Marks:** every shot row of ANNOTATED_STORY has one. Mix master -1.7 (set, not measured).
**Next:** builds with deliver.sh 30 (export for the soundtrack).

## Reedford at the end of the battle (builder C, 2026-12-17; for builder D's clip 21, row 17, the bank after the battle)
Builder C builds clips 16-20; clip 21 imports the Reedford set and never edits it. `sets.js` `reedford` keeps its exports (`reedford`, `buildReedford`, `placeAt3('reedford', x, z)`, offset [1600, 4800]); the only change this round is the levee's face and top material (now PACKED_MUD, brown, not stone: it reads in the lens as the meadow's bank).
**What exists at the end of clip 16 (built, in frames):** field coordinates in the test's frame (x east, z south, field origin at the world offset): the coalition stands west (front line x about -49 facing east), Chu on and below the levee east (front x about 51 facing west; the levee x 48..60, top y 6, the meadow y 4, the test's TERRACE 2). Chu's drum corps (four drums, x 53.2, z -4.6/-1.6/1.4/4.4) and Vira (x 50.8, z 0.2, facing west) are on the levee top at the end of clip 16. The pairs' fights are in the south wing (FIGHT_AT down [.8, 48.8], shield [6.6, 49.8], one [17.5, 48.4]); the man brought down in the duel lies at the down pair; Tusker's hoglin lies tossed at the one-shot pair.
**What clip 17 leaves (built, in frames, 2026-12-17; field coordinates, x east, z south; for builder A's clip 18, which begins at Corin's flourish, and for D):** the dragon has come down and stands on the ground at about (-11.5, 3, 51), rearing, between the second line and the middle, its wings half open, facing the lens side (south-west); the hoglin it threw (the test's HG4, riderless) is in the air at (-20, 6, 64) at 26.0 s and lies on its side on the ground at about (-24, 3.5, 67) at 26.5 s, the clip's last frame; Haldor sits his barded horse (yellow cloth, the test's `HALDOR`) at about (5.6, 3, 58), facing the dragon; three of his riders (QC1-QC3, saddled, yellow) at about (-52, 3, 45) west in the coalition's line; the test's brute PG1 at (-3.6, 3, 9) and the shield pair LU1/LU2 (Luvale) at (-16, 3, 38) with the toppled shield man where the dragon landed; Chu's left wing at the levee as clip 16 left it. On the command ridge (world x 1512-1514, z 4800, top y 14, that is field x about -87, z 0, facing east over the field): Galen stands at the great drum (cloth torn off and lying beside it) with four drummers in a row on z -4.2..4.2 at x -86.4, and the host behind them in three units of 4 by 7 at field x -89..-95 with their swords up. The ridge is not seen again in clip 18 unless Corin's flourish is shown from it.

**What clip 19 leaves (built, in frames, 2026-12-17; field coordinates, x east, z south; for builder D's clip 20, which begins when Chu is split):** the magic-vfx test's world turned 180 degrees on the meadow, with the film's own people in it (round 7: Qi riders on warhorses with Haldor leading on his white barded horse, Chu boatmen with teal boards, Qi swordsmen and Luvale shield men as the foot, Bors as on his cast page) and clips 16-17's afternoon light; the positions are the test's battle, not the alliance-rush world of clips 15-17: Chu is split in two across z = 0 with the gap between: the north half (ei1, ei2, ei2r) about x 16-34, z -28..-7, the south half (ei3, ei3r, ei4) about x 18-32, z 10..30, each about 60-75 Chu boatmen, breaking back east toward the levee (x 48) and the river; the coalition's foot (fi1, fi2) is in the breach at about x 18.6, z -10 and +13, the Qi riders (fc1-fc3, 18 horses) beyond Chu's line at about x 37, z -8, 3 and 12, the archers back west at x about -13 (z -20, -8, 16); Bors (his cast figure, a Qi board and a sword) stands at about (22, 5) facing west-north-west over the man he kicked down. The dragon is not in this world: it lies where clip 17 left it (about (-11.5, 3, 51), clip 17's world) Haldor (rider0, white warhorse, heading east) rides on past Chu's line, ending at about (42, 5) (hidden in the last, high shot), and clip 18 should end on him at the head of the wedge with the cavalry coming down the slope from the west at a gallop, x about -10 to 0, heading east, so that clip 19 'into' (the wedge about 25-30 m west of Chu's centre, Haldor in front, Chu's boards up) follows (clip 18's HANDBACK was not there to read); Vira's standard is not yet placed (it is clip 20's: Haldor takes it from its bearer on the waterline). If clip 18 ends otherwise, clip 19's start is the one to move.

**What clips 17-20 will leave (PLAN, not yet built, so it is the plan and not a fact):** the rout (III.5, clips 17-18 of builder C's range) puts Haldor's crimson standard upright in the mud beside Vira's lead boat; Chu's boats (five, lead boat at the centre, x 0 in clip 13's frame, the other four at +-13 and +-26) are pushed off and row to the far (east) bank; the broken Chu boards lie in the shallows below the bank (the "broken boards" of vi-wall/ga-wall, clip 14's board in planks, FLASH); five coalition banners (Qi blue/gold, Yan, Westmarch, Jin, Luvale, as clip 13 `BANNER`) stand along the bank in a line, one every 8 m, which is also where clip 13 placed the bearers (BEARX -24..16 on the ridge, in clip 13's own frame, rotated from the test's). I will replace this paragraph with the real positions when clip 20 is built; until then take the bank from the PLAN row and place the banners yourself (a clip's own pieces, as clips 13-16 do), and use `staffClear`, `variants` (MKV) and `heavyRun` from `clips/` rather than writing them again.

## Clip 31 (row 27, VI.1c The war room's door, 31 s) - first build 2026-12-17
**Files:** clip31.js, clip31/{timeline,sound,sets,sfxTakes,frames,probe}.js|mjs, STORY.md, ANNOTATED_STORY.md; page broken-blocks-ep3-clip31.html. Staging: clip26/hall.js dressed by clip30/warRoom.js (imported, not edited); clip31/sets.js adds the two big oak leaves of the hall's door and the brick wall of clip 1's doorway for the flash (places.js row `doorway`, existing). Voices `ep3-excess-ha` `ep3-bors-door`; takes `sfx-e3-keytoss` `sfx-e3-glide` (reused: sfx-e3-doorshut, sfx-e3-bricks).
**Marks:** every shot row of ANNOTATED_STORY has one. Mix master -1.7 (set, not measured).
**Next:** builds with deliver.sh 31 (export for the soundtrack).
