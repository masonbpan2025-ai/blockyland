# Skill share of episode-3

Made by `node film/scripts/skill-share.mjs src/cinema/broken-blocks/episode-3/clips --clips=0,21,27 "--opps=outputs/broken-blocks/episode 3 - The First Hegemon/build-critic/scene-max"` on 2026-12-20 04:48 UTC, from each clip's `ANNOTATED_STORY.md` and `timeline.js` (no page, no frames). Every shot keeps the mark of the newest plan row that names it (rounds ordered by date and B-note; "as before", "kept" and "as round N" take the older mark). **copy** = a test scene's moves; **named** = copies whose scene the scene menu finds (`film/references/skill-tests/menu/menu.json`, the tests' CUT ids); **lens** = the test's lens only; **crowd** = the army or crowd kit's copies; **invented** = the clip's own; **unmarked** = no plan row names the shot. The share is copies / shots; the column after it counts lens-only shots with them. The canonical mark is `film/guides/SKILL_CALLS.md` rule 0.

## The episode

| Clip | Shots | Share: copies / shots | Copies with a named scene | Lens only | Crowd | Invented | Unmarked | Copies + lens | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 8 | **5 / 8** (63%) | 2 | 2 | 0 | 1 | 0 | 7 / 8 |  |
| 21 | 23 | **16 / 23** (70%) | 16 | 7 | 0 | 0 | 0 | 23 / 23 |  |
| 27 | 21 | **21 / 21** (100%) | 21 | 0 | 0 | 0 | 0 | 21 / 21 |  |
| **all** | 52 | **42 / 52** (81%) | 39 | 9 | 0 | 1 | 0 | 51 / 52 (98%) | |

**Counts:** 1 invented shots; 3 copies whose scene is not named or not found; 0 unmarked shots; 2 menu or OPPS rows not made (0 dear, 0 technical, 0 story, 0 time, 0 low, 2 other); 1 OPPS rows the plan does not answer.

## Invented shots (1)

| Clip | Shot | Film s | Why (the plan's words) | Plan round |
| --- | --- | --- | --- | --- |
| 0 | `black` | 4.0-4.4 | none | Clip 0 · the logo and the hooks · plan and as-built (speed … |

## Copies with no scene the menu finds (3)

A copy should name its test and scene (`copy of DRUMMING S14`, `copy of HORSE_RIDING S8 \`struck4\``) so its parity sheet can be made (`parity-from-plan.mjs`).

| Clip | Shot | What is missing | The mark |
| --- | --- | --- | --- |
| 0 | `logo` | no test scene named | copy of `blockStudioLogoFilm.js` (`createBlockStudioLogo`, `studioLogoSoundtrack`, its own lens and light) as episode 1's clip 0 places it ; BLOCK_STUDIO_LOGO (the skill's test) |
| 0 | `boats` | no test scene named | copy of clip 13's `boats` shot (re-pointed 2026-12-20: its four boats and eight far ones, soul lanterns on poles, the dragon wading between the two lead boats, `OWN.boats`' lens over the water, its d… |
| 0 | `drum` | no test scene named | copy of clip 17's ridge scene (re-pointed 2026-12-20 to the new clip 17: `createDrumMoves` with Galen as the warden to the answer, the corps fresh, the mallet carried as there, clip 17's morning sun)… |

## Not made, by reason (2)

From each clip's menu table or menu-pass paragraph (rows used "no", "not yet", "not this round", "not made", "in part") and the scene-max OPPS rows the plan turned down. The newest word on a scene wins.

### other or not said (2)

| Clip | Scene | Beat | Why not | From |
| --- | --- | --- | --- | --- |
| 27 | ARM_ACTING G19 (the prayer) | Haldor bows his head over the bed | none: clip 28 (V.2b) ; none: clip 28 (V.2b) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (s… |
| 27 | CROWD_SHOTS | a hall of people | none: two in a room ; none: two in a room | Clip 27 · row 23, V.2a Galen's Deathbed · plan (s… |

### OPPS rows the plan does not answer (1)

Not named as taken or turned down in the plan, and no shot copies their scene: made under another name, or forgotten.

| Clip | Row | Scene | Beat |
| --- | --- | --- | --- |
| 0 | OPPS row 1 (high) | BLOCK_STUDIO_LOGO | the logo |

## Every shot's mark

The plan row each mark comes from is in the last column; a mark in brackets `[<- ...]` was taken from an older row.

### Clip 0: 5 / 8

| Shot | Film s | Mark | Test scene (where in the test) | Plan round |
| --- | --- | --- | --- | --- |
| `logo` | 0.0-4.0 | copy |  | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `black` | 4.0-4.4 | invented |  | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `ridge` | 4.4-6.6 | lens (guessed) | HORSE_RIDING S3 (12.47-17.47 s) | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `axe` | 6.6-8.8 | lens (guessed) | SWORD_FIGHT S6 (10.20-13.07 s) | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `boats` | 8.8-11.0 | copy |  | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `drum` | 11.0-13.2 | copy |  | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `bow` | 13.2-15.4 | copy | BODY_ACTING S7 (27.10-28.80 s) | Clip 0 · the logo and the hooks · plan and as-built (speed … |
| `brick` | 15.4-17.6 | copy | ARM_ACTING G7 (15.75-18.80 s) | Clip 0 · the logo and the hooks · plan and as-built (speed … |

### Clip 21: 16 / 23

| Shot | Film s | Mark | Test scene (where in the test) | Plan round |
| --- | --- | --- | --- | --- |
| `banners` | 0.0-5.0 | lens | CROWD_SHOTS S1 (0.00-6.23 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `river` | 5.0-8.2 | lens | CAMERA_SHOTS S1 (0.00-2.60 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `vira1` | 8.2-13.6 | copy | FACIAL_ACTING S3 (9.50-19.50 s); CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `cliffs` | 13.6-19.8 | lens | CAMERA_SHOTS S1 (0.00-2.60 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `vira2` | 19.8-25.7 | copy | FACIAL_ACTING S3 (9.50-19.50 s); CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `galenA` | 25.7-29.0 | copy | FACIAL_ACTING S3 (9.50-19.50 s); CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `point` | 29.0-31.0 | copy | ARM_ACTING G4 (8.20-10.50 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `flashC` | 31.0-31.3 | copy | MAGIC_VFX `split` (61.47-64.17 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `boards` | 31.3-32.6 | lens | CAMERA_SHOTS S1 (0.00-2.60 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `flashP` | 32.6-32.9 | copy | CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `boards2` | 32.9-34.7 | lens | CAMERA_SHOTS S1 (0.00-2.60 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `pair` | 34.7-38.0 | copy | FACIAL_ACTING S6 (41.50-45.50 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `galenB` | 38.0-41.6 | copy | CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `flashM` | 41.6-41.9 | copy | CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `galenC` | 41.9-44.2 | copy | CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `water` | 44.2-46.6 | lens | CAMERA_SHOTS S1 (0.00-2.60 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `laugh` | 46.6-49.4 | copy | FACIAL_ACTING S2 (7.20-9.50 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `throw` | 49.4-52.0 | copy | ARM_ACTING G12 G13 (27.30-31.50 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `pick` | 52.0-55.2 | copy | ARM_ACTING G6 (14.00-15.75 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `sh` | 55.2-58.0 | copy | BODY_ACTING S3 (10.20-11.80 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `viraC` | 58.0-63.4 | copy | FACIAL_ACTING S2 (7.20-9.50 s); CAMERA_SHOTS S22 (47.97-50.03 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `held` | 63.4-68.0 | copy | CROWD_SHOTS S1 (0.00-6.23 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |
| `endw` | 68.0-71.4 | lens | CROWD_SHOTS S1 (0.00-6.23 s) | Clip 21 · III.6 The Covenant of Reedford · plan and as-buil… |

### Clip 27: 21 / 21

| Shot | Film s | Mark | Test scene (where in the test) | Plan round |
| --- | --- | --- | --- | --- |
| `wide` | 0.0-4.2 | copy | CINEMATIC_LOOK N6 (59.00-63.00 s); ARM_ACTING G17 (38.50-40.40 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `lord1` | 4.2-7.8 | copy | FACIAL_ACTING S9 (53.50-57.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galenL` | 7.8-11.2 | copy | FACIAL_ACTING S3b (10.55-14.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `lord2` | 11.2-15.3 | copy | FACIAL_ACTING S9 (53.50-57.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `flashY` | 15.3-15.6 | copy | ARM_ACTING G6 (14.00-15.75 s); CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `lord3` | 15.6-18.4 | copy | FACIAL_ACTING S3a (9.50-10.55 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galen1` | 18.4-23.1 | copy | FACIAL_ACTING S9 (53.50-57.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `flashF` | 23.1-23.4 | copy | ARM_ACTING G16 (34.70-38.50 s); CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galen2` | 23.4-27.8 | copy | FACIAL_ACTING S3c (14.50-16.30 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `hal2` | 27.8-31.0 | copy | FACIAL_ACTING S3b (10.55-14.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galen3` | 31.0-34.1 | copy | FACIAL_ACTING S3c (14.50-16.30 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `lord4` | 34.1-37.8 | copy | FACIAL_ACTING S3a (9.50-10.55 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `exch2` | 37.8-40.9 | copy | FACIAL_ACTING S3e (17.10-19.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `flashS1` | 40.9-41.1 | copy | BODY_ACTING S1 (2.40-7.80 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `flashS2` | 41.1-41.2 | copy | CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `lord5` | 41.2-42.4 | copy | FACIAL_ACTING S3a (9.50-10.55 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galen4` | 42.4-45.3 | copy | FACIAL_ACTING S3c (14.50-16.30 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `flashB` | 45.3-45.6 | copy | ARM_ACTING G7 (15.75-18.80 s); CAMERA_SHOTS S12 (19.43-20.63 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `galen5` | 45.6-48.6 | copy | FACIAL_ACTING S3c (14.50-16.30 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `hal3` | 48.6-52.5 | copy | FACIAL_ACTING S9 (53.50-57.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
| `end` | 52.5-57.0 | copy | ARM_ACTING G18 (40.40-43.50 s); FACIAL_ACTING S3e (17.10-19.50 s) | Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed proce… |
