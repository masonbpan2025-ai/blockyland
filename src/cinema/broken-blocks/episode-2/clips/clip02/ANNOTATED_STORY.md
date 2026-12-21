# Clip 2 · Florin steps down · ANNOTATED STORY

## Pocket kit round (2026-12-15 04:30, the clips 1-9 builder): the tilt sweep

PARITY_ROUND.md item 6: every talking face here is level and keeps its push, and so are the pig flash's two lenses (no battle, no rage the lead counts: retire1 and retireB were named level).

| Shot | Mark | Change this round |
| --- | --- | --- |
| quay | as before | the clerk's run close lens level (the default 10 degrees) |
| levy1 | copy of CAMERA_SHOTS S14 (the close-up pushed 8% a second: the clerk, "Another imperial levy"; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was -10) |
| read | lens of CAMERA_SHOTS S14 (Florin reads; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was -10) |
| retire1 | copy of CAMERA_SHOTS S14 (the close-up, `cameraShotsFilm.js:379`; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was 10) |
| retireB | copy of CAMERA_SHOTS S14 (as retire1; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was 10) |
| pig | as before | level (was 8) |
| pigFace | as before | level (was 6) |
| retire2 | copy of CAMERA_SHOTS S14 (as retire1; level) | level (the default 10 degrees) |
| toss | as before | level (was -10) |

## Parity round (2026-12-15 02:00, the clips 1-9 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). Each shot's "falls short" line is in `build-critic/clip02/parity/PARITY.md`; the Change column says what this round did about it. Not made, kept: ARM_ACTING VI the catch (Xander catching the crown would change the story: it lands at his feet).

| Shot | Mark | Change this round |
| --- | --- | --- |
| quay | copy of CAMERA_SHOTS S7 `travel` (as Round 03) | as Round 03 |
| levy1 | copy of CAMERA_SHOTS S14 (the close-up pushed 8% a second: the clerk, "Another imperial levy") | none (as good) |
| levy2 | copy of CAMERA_SHOTS S15 (the twoSharp two-shot; the scroll passes) | none (as good) |
| read | lens of CAMERA_SHOTS S14 (Florin reads) | as before |
| retire1 | copy of CAMERA_SHOTS S14 (the close-up, `cameraShotsFilm.js:379`) | tilted 10 degrees against his head's lean (retireB too: the same lens after the flash) |
| beacon | copy of CAMERA_SHOTS S12 (the flash; as Round 03) | as Round 03 |
| retireB | copy of CAMERA_SHOTS S14 (as retire1) | tilted 10 degrees, as retire1 |
| pig | copy of CAMERA_SHOTS S12 (the flash) with HORSE_RIDING S3 (the pig; as Round 03) | as Round 03 |
| pigFace | copy of CAMERA_SHOTS S12 (as Round 03) | as Round 03 |
| retire2 | copy of CAMERA_SHOTS S14 (as retire1) | as before |
| toss | copy of ARM_ACTING G11 (the toss, `G.toss`, `armActingMoves.js:134`) | none (as good) |
| steps | lens of CAMERA_SHOTS S13 (the thrown thing arrives: the crown at Xander's feet) | as before |
| porters | copy of CAMERA_SHOTS S2 (the line-up dolly; as Round 03) | as Round 03 |
| gate | copy of ARM_ACTING G7 (putDown: the chests set down inside; Florin waits) | none: the five in one frame kept |
| slam | copy of BODY_ACTING S11 (the straight-arm shove, `bodyActingMoves.js:480-487`) | none (as good) |


## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Captions (rule 16, `CONTINUITY.md` 7, the story's `labels` as clip 11's `LABELS`, `clip02/timeline.js`): Qi · Goldport harbour (0.1-3.25), Florin (6.95-10.85), Xander (22.55-25.25); the clerk not captioned (a minor role, the lead). Each inside one subtitle or none, looked at on its frame (`EP/build-critic/clipNN/rule16/`).

No dialogue row to make: `cl-levy` stays (the levy scroll is in the shot), `fl-retire` is shown.

**Share: 0 shots added; 3 captions.**

I.2, Goldport's quay at noon, then the palace steps and Florin's villa gate. Lines, voices and sounds as the speed build (2026-12-09). This file was created in the skills-fix round (2026-12-14); the speed build had no annotated story.

## Round 02 (the group-A skills fixer, 2026-12-14): the skills audit's fixes (`EP/build-critic/skills-audit/group-A/AUDIT.md`, clip 2)

Shot times (`clip02/timeline.js`): `gate` (4.2 s) is split into `gate` 28.5-30.9 (the chests set down) and `slam` 30.9-32.7 (the door). Length (32.7 s), lines and every sound cue are unchanged (the slam's cues stay on `E.SLAM` 31.3). The three porters are now the cast's `courier(0)`, `courier(1)`, `courier(2)` (three faces; they were three copies of `courier0`). Frames: `EP/build-critic/clip02/skills-fix/frames-c`; sheets `skills-fix/fin.jpg`, `skills-fix/beside-fix.jpg`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|------|--------|------------|-----------------------------------|-------|
| 1 | `quay` | 0.0-3.3 | the clerk runs down the quay to Florin | `framedShot` on the two (`cineShots.js:197`), a key as he sets off and one as he arrives, from the quay's north end; pushed 3 %/s; `twoSharp` (`cineShots.js:486`) | 2 |
| 2 | `levy1` | 3.3-6.9 | "Lord Florin! Another imperial levy..." | `shotKind('closeUp')` from 65 degrees, the look rig's lens on his eyes (`cineLook.js:1047-1059`), pushed 8 %/s | 1 |
| 3 | `levy2` | 6.9-10.9 | the scroll passes; both faces | CAMERA S15's two-shot (`cameraShotsFight.js:188`: size 1.2 -> 1.1, chest, fov 40) from the south-west, 45 degrees off each man's front; `twoSharp` (`:210`) | 2 |
| 4 | `read` | 10.9-13.2 | Florin reads | close-up front-right (`cameraShotsFilm.js:379`), rig lens | 1 |
| 5 | `retire1` | 13.2-16.4 | "Fake midnight beacons?..." | close-up front-left, rig lens | 1 |
| 6 | `retire2` | 16.4-19.4 | "...No thank you!" | close-up front-right, rig lens | 1 |
| 7 | `toss` | 19.4-22.0 | he tosses the crown away (`G.toss`, `armActingMoves.js:134`) | close-up front-left, pushed 5 %/s, rig lens | 1 |
| 8 | `steps` | 22.0-25.3 | the crown lands at Xander's feet; his face | `framedShot` on Xander with the landing inside (`frameFor` `also`, the audit's row 3), size .62, chest; `fewSharp` on him and the crown | 2 |
| 9 | `porters` | 25.3-28.5 | the porters in file with the chests | CAMERA S2's line-up (`cameraShotsFilm.js:338`, `shotKind('lineUp')`) travelling with them as the runner's close-up does (`cameraShotsFilm.js:328`: a key every 7 frames, `ease: false`), from ahead on the quay's open side, at chest height over the bollards; `fewSharp` | 3 |
| 10 | `gate` | 28.5-30.9 | the chests set down inside; Florin waits | `framedShot` on the porters, Florin inside (`also`), from the gate's corner as before; `fewSharp` | 4 |
| 11 | `slam` | 30.9-32.7 | Florin slams the iron door shut | BODY S11's straight-arm shove (`bodyActingMoves.js:480-487`, the beat at `:508`: anticipation 6, top 1, strike 3, hold 6, settle 5, `reach: 'L'`), his palm on the open leaf's free end, the leaf shut on the hit; filmed side-on (`framedShot`, side -90, the leaf's free end inside) | 1 |

**The tilt follow-up (the lead, 2026-12-14).** Every head in the faces' list has its roll against the world held within 10 degrees after the face rig (`holdRoll` in `applyFaces`: the eye line against the horizontal, so a roll the neck or body carries is held too; clips 15 and 16 clamp the head's own roll at 10 degrees). A close-up's Dutch tilt stays the closeUp kind's 10 degrees (`cineShots.js:560`) but is turned against the head (`tilt: -10`) where the head leaned the lens's way, so the two never add. Changed here: `levy1`, `read`, `toss` tilt -10 (the eye line -15.6 -> 5.6 in `read`, -16.1 -> 3.6 in `toss`; `levy1` 12 either way); Florin's roll in the shove -12.1 -> -10. Frames `skills-fix/frames-t`.

## Round 03 (B-28 scene-max, 2026-12-14): what Florin is sick of, shown (`EP/build-critic/scene-max/OPPS-clip02.md` row 1)

Length (32.7 s), lines and their times are kept: `retire1` (3.2 s) is split round three flashes cut in under the words that name them (CAMERA S12: the voice runs over them). Code: `clip02/flash.js`; the night is episode 1's `SIEGE_NIGHT` on the flashes only, with the game's sky at midnight (`clip02/sets.js`, `sunDirection`, as episode 1's clip 15 `sets.js:140`).

**The menu pass** (SKILL_CALLS rule 0; SCENE_MENU groups 9 a dialogue, 10 a memory; sheets `CAMERA_SHOTS.jpg`, `HORSE_RIDING.jpg`, `ARM_ACTING.jpg`):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA_SHOTS S12 the flash montage (`T/cameraShotsStory.js:74-77`, `T/cameraShotsFilm.js:369-374`) | "Fake midnight beacons? Pig-rides in pajamas?!" | yes: `beacon`, `pig`, `pigFace` (0.3 s each, 18 frames: one action each) | |
| HORSE_RIDING S3 a beast's size, `createRideBeast` pig (episode 1's clip 13 ride, `clip13.js:128-146`) | "Pig-rides in pajamas" | yes: `pig`, `pigFace` (the pajama figure: episode 1's `florinNight`) | |
| the war films' beacon (`warSets.js` `beacon()`) | "Fake midnight beacons" | yes: `beacon`, on Goldport's north-east wall tower | |
| CAMERA_SHOTS S7 `travel` / whip on the runner (`T/cameraShotsFilm.js:328-329, 353`) | the clerk down the quay | yes: `quay` | |
| ARM_ACTING VI the catch (`T/armActingMoves.js:134`) | the crown lands | no | row 3 (low): a story change (Xander catches it) for little gain |

| # | Shot | Film s | Story beat | Mark | Sharp |
|---|------|--------|------------|------|-------|
| 1 | `quay` | 0.0-3.3 | the clerk sprints down the quay to Florin | copy of CAMERA S7 `travel` (`T/cameraShotsFilm.js:328-329, 353`: `whipCam(closeOnRun, besideRun)`), the whip at 1.5 s where his route turns straight down the quay; the travelling lens at chest height over the bollards | 2 |
| 2-4 | `levy1` ... `read` | 3.3-13.2 | as Round 02 | as Round 02 | |
| 5 | `retire1` | 13.2-14.6 | "Fake midnight..." | copy of the close-up (`cameraShotsFilm.js:379`) | 1 |
| 6 | `beacon` | 14.6-14.9 | "...beacons?": a beacon blazing on a tower at midnight | copy of CAMERA S12 flash (`cameraShotsFilm.js:369-374`), the beacon `warSets.beacon` | 0 (the fire) |
| 7 | `retireB` | 14.9-15.9 | his face again | copy of the close-up (`cameraShotsFilm.js:379`) | 1 |
| 8 | `pig` | 15.9-16.2 | "Pig-rides in pajamas?!": Florin in nightshirt on his saddled pig, the carrot on a stick out | copy of CAMERA S12 flash + HORSE S3 pig (`createRideBeast`, `ridePath`, `createMount`; episode 1 `clip13.js:128-146`) | 1 |
| 9 | `pigFace` | 16.2-16.5 | the same, his face | copy of CAMERA S12 flash (the montage's close-up) | 1 |
| 10 | `retire2` | 16.5-19.4 | "...No thank you!" | as Round 02 | 1 |
| 11-15 | `toss` ... `slam` | 19.4-32.7 | as Round 02 | as Round 02 | |

**Share: 15 of 15 shots copy a test scene (before: 11 of 11; the three new ones are copies).** Crowd: none. Invented: the beacon's place and the night sky (INVENTIONS I2-b28a, b).
