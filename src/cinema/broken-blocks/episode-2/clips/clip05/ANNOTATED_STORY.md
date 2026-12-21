# Clip 5 · The double coup · ANNOTATED STORY

## Contact fixes (2026-12-16 02:00, the clips 1-9 builder): the grip sweep's SUNK and INTO

The sweep found Wylan's shin 14-25 cm in the dais after the blow (SUNK, down2, 18.9-20.4 s). He is laid as BODY_ACTING's test lays a body (bodyActingBasics.js:262-271): on his back his legs straight (lain), and from the blow on grounded on the dais top, within 1 cm; laid flat one frame sooner, as the test's downed() (the pitched last frame, 18.9 s, left a shin 15 cm in the dais). No lens or mark changed.

| Shot | Mark | Change this round |
| --- | --- | --- |
| down2 | as before | Wylan laid and grounded on the dais (SUNK 25 cm -> none) |

## Pocket kit round (2026-12-15 04:30, the clips 1-9 builder): the tilt sweep; the draw swing not made

The draw swing (BODY II swing / SWORD I `swing`, the menu's row 3) is not made, for the story's reason: STORY.md I.4 names a draw ("SHING!—Wylan and the captains draw their swords"), not a swing, and the clip opens on the SHING at 0.12 s with the blades already out (the cut from clip 4 is made on the sound). A swing there would be an arm move the story does not name (film/README.md guideline 17); the draw before 0.12 s is 4 frames and unseen. The nobles' strike (B-28) is the clip's swing. The tilt sweep: wylan level; the nobles' step-off keeps its 6 degrees (battle action).

| Shot | Mark | Change this round |
| --- | --- | --- |
| wylan | copy of CAMERA_SHOTS S14 (the close-up pushed in, `last`, on `wy-coup`; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was -10) |

## Parity round (2026-12-15 02:00, the clips 1-9 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). Each shot's "falls short" line is in `build-critic/clip05/parity/PARITY.md`; the Change column says what this round did about it.

| Shot | Mark | Change this round |
| --- | --- | --- |
| wide | copy of SWORD_FIGHT S1 (one swing into guard: Wylan and the captains draw on the SHING) | none: the opening wide kept |
| cut | copy of SWORD_FIGHT S10 (the cut across his chest, slow: `onStruck`, `swordFightMoves.js:365-371`, `impactCam`) | none (as good) |
| down | copy of SWORD_FIGHT S10 (the man on the ground: `fallen`, `swordFightMoves.js:426`) | none (as good) |
| wylan | copy of CAMERA_SHOTS S14 (the tilted close-up pushed in, `last`, on `wy-coup`) | tilted 10 degrees and pushed 8% a second, as the test |
| wylan2 | copy of CAMERA_SHOTS S11 `snap` (`T/cameraShotsFilm.js:363`) | as B-28 |
| nobles | copy of ARMY_RUSH_BATTLE S3 `stepOff` (`T/armyRushBattleMoves.js:122`) with BODY_ACTING II's draws | as B-28 |
| blow | copy of SWORD_FIGHT S10 (the noble's cut meets Wylan, slow) | none (as good) |
| down2 | copy of SWORD_FIGHT S10 (Wylan on the ground; the crown to the cushion) | none (as good) |
| guards | copy of BODY_ACTING S1 (living idles: the two guards freeze and glance) | the lens goes 20 degrees round them through the shot (the test's dolly) |
| crown | invented: the crown at rest on the empty throne, a thing and not a person; no test scene films a still object | none |


## Round B-28 (2026-12-14/15): the step-off at `nobles` (OPPS-clip05 row 1)

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| ARMY_RUSH S3 `stepOff` (`T/armyRushBattleStory.js:31`; `besideTrack` = cineShots travelCam, `T/armyRushBattleMoves.js:122`) with BODY_ACTING II's answers (`T/bodyActingMoves.js:180-205`: each man his own moment) | "SHING! Usurper! Cut him down!" (`nobles`, film 15.27-17.47) | yes: the lens beside noble0 on his open side, ahead of him and looking back (aim 1), giving ground slower than he comes (side 1, dist 2.8, ahead 3.0, gain -.35, fov 40: the test's 2.4/4.4/-1.4 put the lens in Wylan's place or in noble3's blade); noble0 strides from 15.3 (was 16.1); the others draw one after another (DRAW_N .22-.8 s apart, 8-11 frames each) and come on .8 m (noble4 .4: at .8 his head left the `crown` shot); noble3's place 1.7 m back |  |

Rules 15-16: no row (both lines stay on what they name).

**Share: 1 shot changed from an invented over-the-shoulder to a copy (`nobles`).**

I.4's second half, the throne hall at night. Lines, voices and sounds as the speed build (2026-12-09). This file was created in the skills-fix round (2026-12-14).

## Round 02 (the group-A skills fixer, 2026-12-14): the skills audit's fixes (`EP/build-critic/skills-audit/group-A/AUDIT.md`, clip 5)

- Both killings are SWORD S10's: each blow a finisher (`weight: 3`, `swordFightMoves.js:328`), the scene in `finisherSlowMo` (`cineCamera.js:60`, as `swordFightMoves.js:333-335`): from a frame after the contact the scene runs at 1/5 for 15 film frames and comes back over 3. The bodies keep the speed build's clock (scene time, `E` in `timeline.js`); the film is the scene through `warp`/`film`. Each finisher is filmed as S10's `onStruck` (`swordFightMoves.js:365-371`: `framedShot` on the struck man, size .72, 50 degrees round his front, .5 m up, fov 40, the cutter's crown, hips and sword hand inside, a key at the wind-up and one after the contact, pushed 4 %/s, `twoSharp`) with CAMERA S17's kick (`impactCam` with `fightTier`, `cameraShotsFight.js:211`), then S10's "the man on the ground" (`swordFightMoves.js:426`: a lens 5.0 m round where he lies, .5 m up, looking .9 m up, fov 38, roll .05, pushed 4 % with an arc of 2, f/5.6 on him).
- The clip grows from 25.40 to 26.30 s (each slow motion adds 0.45 s). Every shot, line and sound after a finisher is later by what it adds: the lines start at 6.567 and 15.567 s; every scene-time sound cue is placed at `film(event)` (`clip05/sound.js`), the music's chords on the same; the mix exported again.
- Wylan's sword leaves his hand by `A.dropPath` (`cineActing.js:2433`, as `swordFightFilm.js:200`), not a hand-made flight.
- The guards freeze: BODY S1's idle at a court's energy (.03), not the fighters' .6.
- noble0 goes back to his place after the blow, so the guards' and the crown's shots are clear of him.

Frames: `EP/build-critic/clip05/skills-fix/frames-b`; sheets `skills-fix/fin.jpg`, `skills-fix/beside-fix.jpg`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|------|--------|------------|-----------------------------------|-------|
| 1 | `wide` | 0.000-3.200 | SHING! Xander stumbles in; Wylan and the captains draw | `framedShot` on the four who act (`shotKind('free')`, size .5, from the hall's west), pushed 5 %/s; `fewSharp` on the four | 4 |
| 2 | `cut` | 3.200-4.133 | the captain's cut meets Xander, in slow motion | S10 `onStruck` (`swordFightMoves.js:365-371`) + `impactCam` (`cameraShotsFight.js:211`), from over the captain's left shoulder (on his sword side the lens stood inside the other captain) | 2 |
| 3 | `down` | 4.133-6.467 | the man on the ground; the crown flies; Wylan catches it and jams it on | S10 `fallen` (`swordFightMoves.js:426`, `around` at `:354`), 35 degrees round, Wylan and the court behind him | 1 |
| 4 | `wylan` | 6.467-10.867 | `wy-coup` | `shotKind('closeUp')` front-right, rig lens on his eyes, pushed 6 %/s | 1 |
| 5 | `wylan2` | 10.867-15.267 | the cackle | close-up, rig lens | 1 |
| 6 | `nobles` | 15.267-17.467 | SHING! the nobles draw; `n-cry` | `framedShot` on four nobles, Wylan inside (`also`); `fewSharp` on noble0, three more and Wylan | 5 |
| 7 | `blow` | 17.467-18.700 | the noble's cut meets Wylan, in slow motion | S10 `onStruck` + `impactCam`, from over the noble's sword shoulder | 2 |
| 8 | `down2` | 18.700-20.500 | Wylan on the ground; the crown to the cushion | S10 `fallen`, 60 degrees round, the throne behind | 1 |
| 9 | `guards` | 20.500-23.300 | the guards freeze and glance | `framedShot` on the two from in front of the throne, pushed 5 %/s; `twoSharp`; their idle at .03 | 2 |
| 10 | `crown` | 23.300-26.300 | the crown at rest on the empty throne | a thing: the speed build's lens laid on it (as clip 16's `prints`), pushed 3 %/s with an arc; `fewSharp` on the crown | 1 |

## Round B-28 (scene-max, 2026-12-14): `EP/build-critic/scene-max/OPPS-clip05.md`

Length (26.3 s), lines and sounds unchanged. Only `wylan2`'s lens and Wylan's beats on the SHING changed (`clip05.js`).

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA_SHOTS S11 `snap` (`T/cameraShotsFilm.js:363`: `snapZoom`, 15 % in two frames) with FACIAL S1's notice then alarm (`T/facialActingFilm.js:127-130`) | Wylan's cackle cut by the SHING (`wylan2`, 14.8 s) | yes: the snap on the SHING, his eyes first (`notice`, no blink), then `alarm` .16 s later (the cut to `nobles` is .47 s after the SHING, shorter than the test's .6 s between the two) | |
| ARMY_RUSH S3 `stepOff` (`T/armyRushBattleMoves.js:122` `besideTrack`) with BODY II's answers | "Usurper! Cut him down!" (`nobles`) | not this round | row 1 (medium): a new lens beside the leading noble and the four drawing one after another; left for the next pass |
| BODY II swing / SWORD I `swing` | the draw at 0.12 s | no | row 3 (low) |

| # | Shot | Film s | Mark |
|---|------|--------|------|
| 5 | `wylan2` | 10.87-15.27 | the close-up as before, now with CAMERA S11's `snapZoom` on the SHING (copy of `T/cameraShotsFilm.js:363`) |

**Share: unchanged in count (the shot was already a test lens; it now also carries S11's snap).**
