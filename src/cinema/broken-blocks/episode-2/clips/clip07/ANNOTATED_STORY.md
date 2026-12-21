# Clip 7 - The Ambush and the Stage Death: the skill plan

## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Rule 15 (the medium row of the audit, cheap):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| HORSE_RIDING S9 `ahead4` (`T/horseRidingMoves.js:530`: ahead of the lead, low, giving ground, looking back at the riders), in the lengths of the biggest horse | "if Haldor enters Goldport first" (`ga-bow` p1, 7.97-9.47) | yes: `race` (7.9-9.1, the head of `listen`, now 0.7 s): Haldor and Bors at the gallop in the gorge, the scene's own paths read at scene time 20.3 (x -30..-14, far short of the shelf); 2.3 lengths ahead and fov 40, not the troop's 3.94 and 44 (two riders, not a troop) |  |

**Share: 1 shot added, a copy.**

## Round skills-fix (group B, 2026-12-14): the fall and the stop from their skill scenes (the user's B-21; `EP/build-critic/skills-audit/group-B/AUDIT.md`, clip 7)

`T/` = `src/cinema/skillTests/`. Sharp: how many faces the lens holds sharp (1 = the look rig on its subject's eyes; 2 = `twoSharp`; 3-5 = `fewSharp`; deep = f/8 `deepLens`). The old `fall` (25 frames) and 4 frames of `stop` became `struck` and `down` (timeline.js); the scene's clock, 47.73 s and the last frame (clip 8's first) are unchanged; no sound cue moved. The user's notes stay: the slow-motion shot's three lenses (B-03), the bush (B-04), no hoof on Haldor (B-07, B-08), Galen only looks and leaves (B-11). Shots not listed are as they were (already `framedShot` / pushed).

| # | Shot | Film s | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 4 | `hand` | 9.8-12.4 | Galen takes the bow | `fewSharp` on Galen (it was a typed two-face f-stop): the archer soft | 1 |
| 8 | `brag` | 19.6-24.1 | Haldor brags, twisted back to Bors | HORSE_RIDING S6 `glance` (`T/horseRidingMoves.js:518`) by `travelCam`, on his left (he looks back over it) | 1 |
| 12 | `struck` | 28.27-29.00 | the arrow takes him out of the saddle | SKILL_CALLS rule 6a: S12's hero lens `struck4` (`:527`): his right, 1.23 K off at the chest less .65, 1.48 K ahead (K = 2.5 m: the test's size, about half the frame; this horse's mount height, 3.7 m, stood him a sixth), fov 40, `impactCam` on the arrow; the way his horse's at the arrow, the place his head's (posed at load). It opens 3 frames after the CLANG, in the saddle, as the test (the lead, 2026-12-14); `hit` (the archer's slow motion) ends there, its sound unmoved | 1 |
| 13 | `down` | 29.00-29.57 | he lands on his back in the clay | rule 6a's `down4` (`:528`): 4.6 m on and 3.4 m aside, .6 up, drawing in .2 m a second, fov 42; `impactCam` on the landing | 1 |
| 14 | `stop` | 29.57-31.93 | Bors's sliding stop | HORSE_RIDING S5 `stop` (`:514`): low, .9 heads beyond the stop point, 2.0 heads aside (his left: the bay, `clip07/sets.js` BAY to x 56), at .27 of the head, fov 38 | 1 |

## Round B-28 (scene-max, 2026-12-14): `EP/build-critic/scene-max/OPPS-clip07.md`

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA_SHOTS S1 `watch`, `rackFocus(framedShot(...))` (`T/cameraShotsFilm.js:336`) with FACIAL S1's notice (`T/facialActingFilm.js:126-130`) | Galen on the shelf waiting for the riders (`ledge` 16.4-18.3) | no | it does not fit the clip's geography: the riders come onto the road only at `brag` (19.6 s, at its far end, x -96, 79 m off: `clip07/timeline.js` V_PRE), so during `ledge` and `nock` the road is empty and a rack onto "the two riders entering the gorge" would rack onto nothing; the riders cannot be brought in sooner without moving the arrow's timing, which clips 8 and 9 answer to |

Nothing else changed in clip 7 this round; its shots and share are as the last round.

## Round 06 (2026-12-15, the lead's parity round): every shot's canonical mark

Marks only; nothing in the picture changes in this round. A shot is a copy where its beat is a skill's own call (the kit rides, draws, hands over, falls) and its lens is the test's; a lens only where just the lens is the test's; invented where the lens is typed in the scene's coordinates or the business is hand-made (INVENTIONS I7-*).

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `walk` | 0-3.4 | Galen walks up to Jasper's party | lens of CAMERA_SHOTS S1 `watch` (`framedShot` keys on a walker, `cameraShotsFilm.js:336`) | lens |
| 2 | `ask` | 3.4-7.9 | `ga-bow`, past Jasper onto Galen | lens of FACIAL_ACTING S3a (over the shoulder, a long lens) | lens |
| 3 | `race` | 7.9-9.1 | Haldor and Bors galloping in, seen from ahead | copy of HORSE_RIDING S4 (the gait the route's speed picks: `ridePath`, `createMount`; the lens ahead and low as CAMERA_SHOTS S8) | copy |
| 4 | `listen` | 9.1-9.8 | Jasper's doubt | lens of FACIAL_ACTING S3b (the listener's reaction held) | lens |
| 5 | `hand` | 9.8-12.4 | Galen takes the bow | lens of CAMERA_SHOTS S1 `watch` | lens |
| 6 | `give` | 12.4-16.4 | the bow handed over | copy of ARM_ACTING G7 (`G.give` and `G.take` at a meeting point) | copy |
| 7 | `ledge` | 16.4-18.3 | Galen comes along the shelf | invented: a typed lens from over the road (no test scene is a man on a shelf) | invented |
| 8 | `nock` | 18.3-19.6 | an arrow onto the string | copy of ARCHERY S1 (`createArcher`'s nock) | copy |
| 9 | `brag` | 19.6-24.1 | Haldor brags, twisted back to Bors | copy of HORSE_RIDING S6 `glance` | copy |
| 10 | `draw` | 24.1-25.3 | the full draw | copy of ARCHERY S2 `draw` | copy |
| 11 | `loose` | 25.3-28.1 | the release, slow | copy of ARCHERY S2 `slow` | copy |
| 12 | `hit` | 28.1-28.3 | the arrival | copy of ARCHERY S2 `hit2` | copy |
| 13 | `struck` | 28.3-29.0 | the arrow takes him out of the saddle | copy of HORSE_RIDING S12 `struck4` | copy |
| 14 | `down` | 29.0-29.6 | he lands on his back | copy of HORSE_RIDING S12 `down4` | copy |
| 15 | `stop` | 29.6-31.9 | Bors's sliding stop | copy of HORSE_RIDING S5 `stop` | copy |
| 16 | `berries` | 31.9-32.6 | the berries | invented: the berries and the stain (INVENTIONS I7-*; a prop the story names, no skill has it) | invented |
| 17 | `spot` | 32.6-33.6 | Galen spots him | copy of CAMERA_SHOTS S11 (`snapZoom`, the snap zoom onto the one that matters) | copy |
| 18 | `berries2` | 33.6-34.5 | the berries, the wipe | invented: the berries and the wipe | invented |
| 19 | `arrive` | 34.5-36.0 | Bors comes to him | invented: a typed high lens | invented |
| 20 | `dying` | 36.0-38.9 | "...my boots... blaaagh..." | lens of FACIAL_ACTING S4 (a face through the emotions) | lens |
| 21 | `dying2` | 38.9-40.6 | Bors | lens of FACIAL_ACTING S3b | lens |
| 22 | `dying3` | 40.6-44.2 | the arm falls | invented: a typed high lens; the arm's fall is hand-keyed | invented |
| 23 | `graze` | 44.2-47.7 | the horse grazes | invented: a typed lens; the grazing is the horse model's idle | invented |

## Round 07 (2026-12-15, the lead's picture round for clip 7): the invented and lens-only shots made the tests' own

The lenses of the invented and lens-only shots changed (clip07.js `CAMS`); the beats are the same. The mark column is the whole record of the round: a shot is a copy where its action is a skill's call and its lens is the test's by the test's numbers.

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `walk` | 0-3.4 | Galen walks up to Jasper's party | copy of CAMERA_SHOTS S7 (`travelCam` beside him, from ahead on his right, travelling with his walk; the gait is cineGait's `route`; held from the time he stops) | copy |
| 2 | `ask` | 3.4-7.9 | `ga-bow`, past Jasper onto Galen | copy of FACIAL_ACTING S3a (over Jasper's shoulder, the test's fov 27 and eye line; it was 17 degrees from a long way back) | copy |
| 3 | `race` | 7.9-9.1 | Haldor and Bors galloping in | copy of HORSE_RIDING S4 | copy |
| 4 | `listen` | 9.1-9.8 | Jasper's doubt | copy of FACIAL_ACTING S3b (the test's fov 28; it was 16) | copy |
| 5 | `hand` | 9.8-12.4 | Galen takes the bow | lens of CAMERA_SHOTS S1 `watch` (kept: the lens holds Galen and the archer at once, a travel lens frames one) | lens |
| 6 | `give` | 12.4-16.4 | the bow handed over | copy of ARM_ACTING G7 | copy |
| 7 | `ledge` | 16.4-18.3 | Galen comes along the shelf | copy of CAMERA_SHOTS S7 (`travelCam` from ahead on the road's side, above the hedge, as he walks the shelf; the gait is `route`) | copy |
| 8 | `nock` | 18.3-19.6 | an arrow onto the string | copy of ARCHERY S1 | copy |
| 9 | `brag` | 19.6-24.1 | Haldor brags | copy of HORSE_RIDING S6 `glance` | copy |
| 10 | `draw` | 24.1-25.3 | the full draw | copy of ARCHERY S2 `draw` | copy |
| 11 | `loose` | 25.3-28.1 | the release, slow | copy of ARCHERY S2 `slow` | copy |
| 12 | `hit` | 28.1-28.3 | the arrival | copy of ARCHERY S2 `hit2` | copy |
| 13 | `struck` | 28.3-29.0 | out of the saddle | copy of HORSE_RIDING S12 `struck4` | copy |
| 14 | `down` | 29.0-29.6 | he lands | copy of HORSE_RIDING S12 `down4` | copy |
| 15 | `stop` | 29.6-31.9 | Bors's sliding stop | copy of HORSE_RIDING S5 `stop` | copy |
| 16 | `berries` | 31.9-32.6 | the berries beside him | lens of FACIAL_ACTING S3c (the test's fov 27, the face from above); the berries and the stain are the story's prop (INVENTIONS I7-*) | lens |
| 17 | `spot` | 32.6-33.6 | Galen spots him | copy of CAMERA_SHOTS S11 | copy |
| 18 | `berries2` | 33.6-34.5 | the fistful, the wipe | copy of ARM_ACTING G10 (`G.wipe`, the mouth wiped) with FACIAL_ACTING S3c's fov-27 lens; only the berries are invented (I7-*) | copy |
| 19 | `arrive` | 34.5-36.0 | Bors comes to him | copy of CAMERA_SHOTS S7 (`travelCam` beside Bors as he runs in from the stopped horse, `R.getOff` quick; held from the time he stands) | copy |
| 20 | `dying` | 36.0-38.9 | "...my boots... blaaagh..." | copy of FACIAL_ACTING S4 (a face through the emotions, the test's fov 27 on his face from above) | copy |
| 21 | `dying2` | 38.9-40.6 | Bors | copy of FACIAL_ACTING S3b (fov 28) | copy |
| 22 | `dying3` | 40.6-44.2 | the arm falls | copy of HORSE_RIDING S12 `down4` (its lens on the man down: low, 3.0 m on, 2.2 m aside, drawing in; the arm is `G.point` and its release, ARM_ACTING G3) | copy |
| 23 | `graze` | 44.2-47.7 | the horse grazes | invented: the game's own horse graze, the model's idle (no test scene grazes a horse); a typed lens | invented |
