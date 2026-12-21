# Clip 4 · The midnight escape · ANNOTATED STORY

## Pocket kit round (2026-12-15 04:30, the clips 1-9 builder): Luvale under ga-flee

Made with the pocket kit: Luvale (`places.js` luvaleGate, episode 2's `buildLuvale`, clip 11's own) built in this clip's world beside Goldport (`clips/flashes/v2/luvale.js`), its day light (clip 11's e2GateLu) in the flash, the midnight plaza's again at the cut back. The menu's rule-15 row (`ga-flee`: Luvale) is made. The tilt sweep: no tilted lens in this clip (galen2 is level).

| Shot | Mark | Change this round |
| --- | --- | --- |
| galen1 | as before | 3.8 s -> 3.3 s: cut by the flash |
| luF | copy of CAMERA_SHOTS S12 (the flash: 9 frames, the montage's wide, pushed 30% a second) | new: Luvale's city gate between its two towers, from the highway, by day, on "...with me to LUVALE" (13.3-13.6 s) |
| puddle | as before | from 13.6 s (was 13.8), 3.0 s; the puddle beat (14.4) unchanged |

## Parity round (2026-12-15 02:00, the clips 1-9 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). Each shot's "falls short" line is in `build-critic/clip04/parity/PARITY.md`; the Change column says what this round did about it.

| Shot | Mark | Change this round |
| --- | --- | --- |
| plaza | copy of BODY_ACTING S11 (the grab, `bodyActingMoves.js:489-499`, Bors on Haldor's arm); the lens a framed, turning wide (CAMERA 20) | none: the opening wide kept (verdicts.json) |
| plot | copy of CAMERA_SHOTS S1 `watch` (`cameraShotsFilm.js:333`) | the push 1.0 -> 1.15 (10% a second, the test's 9%), the rack focus kept |
| bors1 | copy of FACIAL_ACTING S3a (over the shoulder: he speaks; Bors, "When a lord scorns his own knights") | the lens: fov 27 ahead of Bors (he leads, Haldor a step behind over his shoulder), as the test's speaker single |
| bors2 | copy of FACIAL_ACTING S3b (he listens: doubt; Haldor under "Come, Haldor", his caption) | the lens: Haldor's single, fov 28, Bors's head soft at the picture's edge (B-49, 2026-12-18: `a: 100`, the lens on Haldor's far side, 2.5 m; at the test's 15 degrees Bors, leading, stood between the lens and Haldor's face and the picture showed HIS face, soft: the lens was on Haldor's eyes behind him), his caption on it |
| galen1 | copy of ARM_ACTING G18 (the hand on the shoulder stays: `G.pressed`, `armActingMoves.js:177`) | none: the hand reads small (left for a later round) |
| puddle | copy of ARM_ACTING G17 (the hand on the shoulder steers him round the puddle) | none |
| galen2 | lens of CAMERA_SHOTS S7 `travel` (the close-up travelling beside him) | none |
| mount | copy of HORSE_RIDING S2 `hurry` (`horseRidingMoves.js:136-150`, the lens :561; clip 8's `quickOn`) | the test's 8.2 m and 1.35 heads (was 9.5 and 1.45); the lens opened up at night (exposure 1.5) |


## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Captions (rule 16, `CONTINUITY.md` 7, the story's `labels` as clip 11's `LABELS`, `clip04/timeline.js`): Haldor (6.65-9.4), Jasper (10.05-13.05). Each inside one subtitle or none, looked at on its frame (`EP/build-critic/clipNN/rule16/`).

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA S1 `watch` (`cameraShotsFilm.js:336`: framedShot two-shot, the rack focus in 12 frames at .45 s) with FACIAL S5's faces (`facialActingFilm.js:147`), BODY S1 idle | "rebellion is already at the gate" (`ba-warn` p1, the take's words 3.46-5.08) | yes: `plot` (3.4-4.9; `plaza` 3.0 -> 3.4, `bors1` 3.6 -> 1.7): Wylan and the two frontier captains on the dark palace terrace, eyes on the hall door (clip04/plot.js). The test's size 1.3 from under the chins filled the frame with one face: clip 4's own two-shot numbers (size 1.0, chest, side -30). No hand to a hilt: no sword is carried on the terrace (rule 0b), so nobody reaches |  |
| HORSE_RIDING S2 `hurry` (`T/horseRidingMoves.js:136-150`, lens :561), clip 8's `R.quickOn` (from .4 s before the hands here, back .4, step .5, the mounting blocks I8-4) | "we flee south to Jura tonight!" and they go (B-28, OPPS-clip04 row 1) | yes: `mount` (18.6-22.4, replacing the empty plaza): the two run in from the frame's right, onto the blocks, the spring, the leg over, away at the gallop (clip04/mount.js) |  |
| (rule 15) `ga-flee`: Luvale | "Jasper rides west with me to Luvale" | no | low: the flight west is the shot; Luvale comes in clip 6 |

**Share: 2 shots added (`plot`, `mount`), both copies; 2 captions.**

I.4's first half, Goldport's plaza at midnight. Lines, voices and sounds as the speed build (2026-12-09). This file was created in the skills-fix round (2026-12-14).

## Round 02 (the group-A skills fixer, 2026-12-14): the skills audit's fixes (`EP/build-critic/skills-audit/group-A/AUDIT.md`, clip 4)

- The grab: BODY S11's grab (`bodyActingMoves.js:489-499`, the beat at `:509`: wind-up 2 frames, out in 4, held 4, settle 8, `reach: 'L'`), Bors's hand out at full stretch to Haldor's upper arm at `E.GRAB` 0.45 s, then the fist held there by IK with the test's 2-frame ramp (`reachL: [x, y, z, k]`, `:528-530`); Haldor's lean back against the pull ramps in from the grab. Before, the hand was on the arm by IK from frame 0.
- `E.A_GO` 0.30 -> 0.75 s (they set off after the grab); the routes and paces are unchanged, so both arrive .45 s later on the same paths. The three footstep and armour cues on `E.A_GO` moved with it (`clip04/sound.js`, the mix exported again).
- Galen's hand on Jasper's shoulder is answered: ARM G18's `G.pressed` on Jasper at the hand's landing (`armActingMoves.js:177`).

Frames: `EP/build-critic/clip04/skills-fix/frames-e`; sheets `skills-fix/fin.jpg`, `skills-fix/beside-fix.jpg`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|------|--------|------------|-----------------------------------|-------|
| 1 | `plaza` | 0.0-3.0 | the empty plaza at midnight; Bors grabs Haldor; they go | a framed, turning wide (CAMERA section 20): `framedShot` on Bors and Haldor with Galen and Jasper inside (`also`), from the south-east, pushed 5 %/s and turning 4 degrees a second; `fewSharp` on the four | 4 |
| 2 | `bors1` | 3.0-6.6 | "When a lord scorns his own knights..." | travelling two-shot from Haldor's side (`shotKind('twoShot')`, side -30), a key every 7 frames, `ease: false` (`cameraShotsFilm.js:328`); `twoSharp` | 2 |
| 3 | `bors2` | 6.6-10.0 | "Come, Haldor..." | the same, more side-on (-62), the grip between them in the picture; `twoSharp` | 2 |
| 4 | `galen1` | 10.0-13.8 | Galen and Jasper; the hand on the shoulder | travelling two-shot (-22), keys every 7 frames; `twoSharp` | 2 |
| 5 | `puddle` | 13.8-16.6 | Galen steers him round the puddle | `framedShot` on the two with the puddle inside (`also`), keys as they come to it and as they are round it, from ahead on Galen's side; pushed 4 %/s; `twoSharp` | 2 |
| 6 | `galen2` | 16.6-18.6 | the prince and his pot | close-up travelling with Jasper (`shotKind('closeUp')`, keys every 7 frames), rig lens on his eyes | 1 |
| 7 | `empty` | 18.6-20.2 | the plaza empty | nobody to frame: the speed build's lens laid on the place (as clip 16's `prints`), now pushed 4 %/s with an arc of 1.5 degrees a second, the place sharp | 0 (a place) |

**The tilt follow-up (the lead, 2026-12-14).** Every head in the faces' list has its roll against the world held within 10 degrees after the face rig (`holdRoll` in `applyFaces`: the eye line against the horizontal, so a roll the neck or body carries is held too; clips 15 and 16 clamp the head's own roll at 10 degrees). A close-up's Dutch tilt stays the closeUp kind's 10 degrees (`cineShots.js:560`) but is turned against the head (`tilt: -10`) where the head leaned the lens's way, so the two never add. Changed here: no lens; Galen's roll in `galen1` -12.2 -> -10.1. In `puddle` the heads read 20-23 degrees in the picture with their rolls within 10: that is their look down at the puddle seen from 35 degrees, a pitch, not a roll. Frames `skills-fix/frames-t`.
