# Clip 24: V.? the raid on Yan's keep

## Round B-21 (2026-12-14, the group D skills fixer): the shots as built, each a copy of a test scene

The skills audit's group D, clip 24: `ct2` as the Chief alone, sharp, before soft raiders (CROWD S3); the rush's wide as CROWD S4's turning wide, at most 2.7 s (rw 3.2 -> 2.7, rm1 2.2 -> 2.7: no event moves); the Chief's axe as the army-rush test's `orderMan` with `axe: true`; the close-ups by clip 12's lens kit (`clip12.js:337-344`: `few`/`lazy`/`framedAt`). The snow cloaks kept. Left: the rank of 3-5 kit fire archers (see BUILD.md).

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | w0 | 0.0-2.4 | the keep in the snow, the sentry | fixed lens kept (deep) | 0 |
| 2 | sc1 | 2.4-7.0 | the sentry half asleep | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 3 | pov | 7.0-9.6 | what he sees: the white mass | fixed lens kept | 0 |
| 4 | sc2 | 9.6-12.3 | the sentry peers | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 5 | sc3 | 12.3-16.3 | "RAIDERS!" | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 6 | rw | 16.3-19.0 | the rush on the wall | CROWD S4 `turningWide` (`crowdShotsFilm.js:328`, its numbers: az -14..12, r 84..76, h 31..27, drift 6 m, fov 40, roll +-2) | 0 (men 5-12 px) |
| 7 | rm1 | 19.0-21.7 | the ram's first blows (19.6) | fixed lens + `impactCam` kept | 0 |
| 8 | rc | 21.7-23.0 | one raider runs at the lens | the clip's moving lens kept; `fewSharp` on his head | 1 |
| 9a | fa | 23.0-23.8 | four raider archers loose fire arrows, each at his own moment | ARCHERY S3 (`createArcher`, `rankOrder`, `solveShots`, as `allianceRushActsC.js:99-118`), MAGIC_VFX S14's fire volley; the lens on the bow-arm side 60 degrees off the aim; `fewSharp` on the four (I24-13) | 4 |
| 9 | ar0 | 23.8-25.4 | the fire arrows rise over the wall to the roof; each lands in its roof site as it catches (seen burning in tw) | fixed lens kept; `fewSharp` on Aaron | 1 |
| 10 | ar1 | 25.4-32.3 | Aaron reads the scroll | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 11 | ar2 | 32.3-33.4 | Aaron on the wall | fixed + `fewSharp` | 1 |
| 12 | ah1 | 33.4-37.0 | "Mountain Raiders are battering the north gate!" | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 13 | tw | 37.0-40.0 | the roof burns | fixed + `fewSharp` | 1 |
| 14 | ah2 | 40.0-42.5 | "is anyone actually marching?!" | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 15 | ct1 | 42.5-49.0 | "Marching? Ha!": the axe up (47.15) | fixed lens kept, `fewSharp` on his head; ARMY_RUSH `orderMan(chief, at, { seed: 7, axe: true })` (`armyRushBattleFilm.js:594-604`, `:609`), held through the taunt (I24-12) | 1 |
| 16 | ct2 | 49.0-56.0 | the Chief alone before his raiders, the axe up | CROWD S3 (`crowdShotsFilm.js:323-324`: `frameFor` .54 knee, side 3, fov 40, weapon 1, a 3-degree roll, truck .12 and push; `fewLens` 11 m); the third ladder moved out of its line (I24-11) | 1 |
| 17 | fin | 56.0-59.6 | the keep | fixed + `fewSharp` on Aaron | 1 |

## Round B-28 (2026-12-14, the scene-max builder): the snap on the drifts, the lens on a fire arrow

OPPS-clip24 rows 1 and 2 (high). A 1.2 s shot `fol` is put in after `fa`: every time from 23.8 on is 1.2 s later (`clip24/timeline.js` `sh()`), the clip 60.8 s (was 59.6). The lines keep their order and their gaps; Aaron leaves his door 1.2 s later, after the arrow has landed (STORY.md note at V.1).

**Menu pass:** CAMERA S11 `snap` (the drifts move: used, `pov`); CAMERA S21 `follow` with MAGIC_VFX S7-S8 (the fire arrow: used, `fol`); CAMERA S10 `duel` + BODY S4 (the ram, `rm1`: not this round, medium, left for the next); CAMERA S9 `atLens` (`rc`: not used, low: the clip's own run at the lens reads already).

| # | Shot | Film s | Story beat | Kind | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | pov | 7.0-9.6 | the sentry freezes as the drifts begin to move | copy of CAMERA S11 snap | `snapZoom` (`cameraShotsFilm.js:363`: held 10 frames, then 15% in 2 frames) over the clip's fixed lens | f/9 |
| 9a | fa | 23.0-23.8 | the fire archers loose | copy of ARCHERY S3 + MAGIC_VFX S14 | as B-21 | 4 |
| 9b | fol | 23.8-25.0 | one fire arrow followed over the wall to the watchtower roof, which catches | copy of CAMERA S21 follow (MAGIC_VFX S7-S8) | `arrowCam(pos, vel)` (`cameraShotsAttack.js:357-359`), its 'pov' mode: 7 m behind the arrow and 4.5 m over it, looking ahead of it, the arrow in the middle third on every frame (beside it the lens went through the gatehouse's roof); the last 8 frames the lens turns onto the landing | the arrow |
| 9 | ar0 | 25.0-26.6 | the roof burning; Aaron comes out | the clip's own fixed lens (as B-21) | | 1 |

The other shots as B-21, 1.2 s later from `ar0` on.

**Share:** before 10 of 18 shots copied a test scene; now 12 of 19 (`pov` and `fol`).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`), and rule 0b (`film/guides/SKILL_CALLS.md`: restage, never invent business; `EP/build-critic/clip10/b30/SWEEP-0b.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `w0` | 0.2-2.85 | the caption `Yan · Eighteen years later · 663 BC  /  燕国 · 十八年后 · 公元前663年` | rule 16 (CONTINUITY §7: the Chinese added); `ys-snow` moved from 2.4 to 2.9 (E.SN) so no subtitle is under it | (the wall) |
| 2 | `ar1` | 26.65-29.85 | the caption `Aaron, Lord of Yan  /  燕君` | rule 16 | Aaron |
| 3 | `ct1` | 45.45-47.9 | the caption `The Raider Chief, war-leader of the Mountain Raiders  /  山戎首领` | rule 16 | the Chief |
| 4 | `toss` | 48.6-49.7 | "Nobody listens to your Emperor anymore" (ch-taunt p2) | rule 15: clip 1's toss whole (ARM_ACTING VI, `clip01/flash.js`: G.toss, G.catchIt, G.flight, its lens and faces), on East-Hollow's yard added to this world (INVENTIONS I24-15), from .3 s before the release; `ct1` 6.5 -> 4.9, `ct2` 7.0 -> 7.5; clip 1's two takes | Aaron (clip 1's), a Herald |

The Chief's rest before his raise is his own carry (CHIEF_CARRY): the scout found the axe's head 3 cm in the snow at 46.17 when ct1 shortened. Not done, with why: aa-help p2's flash of Ilian under "East-Hollow only sent a prayer scroll" (the hall is clip 22's set, not in Yan's world; Galen's same words in clip 25 get it); aa-help p1's `tw` 2 s earlier (low). I24-5 (Aaron's scroll in his fist as he runs) kept: the story has him race onto the wall and unroll it; it never leaves his hand.

## Round B-34 (2026-12-15): parity (`EP/build-critic/skill-share/PARITY_ROUND.md`; `film/guides/SKILL_CALLS.md` rule 0, the mark; rule 0c, the pocket kit)

Every shot's mark, from the parity sheets (`EP/build-critic/clipNN/parity/`, verdicts.json there) and the fixes made from them.

| # | Shot | Film s | Story beat | Mark | Parity fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `w0` | 0.0-2.4 | Yan's keep in the snow (the caption) | invented: the establishing view of the keep from the white field (the caption's shot; no test scene films a keep) | none |
| 2 | `sc1` | 2.4-4.7 | "Snow... snow..." | copy of CAMERA_SHOTS S14 | a lone face is S14, not S1: from the chest, tilted 10 degrees, pushing 8%; sc1 (4.6 s) cut in two |
| 3 | `sc1b` | 4.7-7.0 | "...more snow." | copy of CAMERA_SHOTS S1 | over the sentry's shoulder, the focus pulled from his head to the white hills (S1's pull to where the next thing happens) |
| 4 | `pov` | 7.0-9.6 | the hills begin to move | copy of CAMERA_SHOTS S11 | as B-28 (parity: the snap at +10 frames, 15% in 2 frames, falls between the sheet's frames) |
| 5 | `sc2` | 9.6-12.3 | "Huh. Since when does snow run?" | copy of CAMERA_SHOTS S14 | tilted -10, pushing 8% |
| 6 | `sc3` | 12.3-14.3 | "Mountain Raiders" | copy of CAMERA_SHOTS S14 | sc3 (4.0 s) cut in two |
| 7 | `sc3b` | 14.3-16.3 | "hundreds of them!" | copy of CAMERA_SHOTS S1 | over his shoulder, the pull to the field where they come |
| 8 | `rw` | 16.3-19.0 | the rush | crowd | as B-21 (CROWD_SHOTS S4) |
| 9 | `rm1` | 19.0-21.7 | the ram on the gate | invented: the ram's head on the gate's leaves, a low lens 5 m off (the menu's CAMERA S10 `duel` is two fighters circling and BODY S4 one man's weight: a ram's crew is neither; the story names the ram, not a duel) | none |
| 10 | `rc` | 21.7-23.0 | a raider runs at the lens | lens of CAMERA_SHOTS S9 | the B-28 row "S9 atLens: low, not used": the shot is S9's run at the lens and past it; marked |
| 11 | `fa` | 23.0-23.8 | the four loose | copy of ARCHERY S3 | as B-28 (parity: as good) |
| 12 | `fol` | 23.8-25.0 | fire on the tower roof | copy of MAGIC_VFX S7 | as B-28 (parity: as good) |
| 13 | `ar0` | 25.0-26.6 | Aaron runs onto the wall | invented: the clip's own fixed lens along the wall (as B-28) | none |
| 14 | `ar1` | 26.6-30.0 | Aaron reads: "Thoughts and prayers." | copy of CAMERA_SHOTS S14 | ar1 (6.9 s) cut in two; the caption (26.65-29.85) stays on it |
| 15 | `ar1b` | 30.0-33.5 | "P.S.--please keep sending taxes." | copy of CAMERA_SHOTS S1 | the focus pulled from the scroll in his hands to his face on the P.S. |
| 16 | `ah1` | 34.6-38.2 | "Mountain Raiders are battering the north gate!" | copy of CAMERA_SHOTS S14 | tilted 10, pushing 8% |
| 17 | `ah2` | 41.2-43.7 | "is anyone actually marching?!" | copy of CAMERA_SHOTS S14 | tilted -10, pushing 8% |
| 18 | `ct1` | 43.7-48.6 | the Chief laughs up at the wall | copy of CAMERA_SHOTS S14 | S14 made whole: tilted 10 degrees, pushing 8% (was still) |
| 19 | `toss` | 48.6-49.7 | East-Hollow's scroll tossed (flash) | copy of ARM_ACTING VI | as B-33 |

Not made, with why (B-34): the ram's CAMERA S10 + BODY S4 (above: the story names a ram, not a duel); B-33's Ilian flash under aa-help p2: not this round (time); the pocket kit can raise East-Hollow, which clip 24's world already has for the toss.

## Round B-34 follow-up (2026-12-15): the Ilian flash, the tilt sweep (item 6), the close-ups' focus

| # | Shot | Film s | Story beat | Mark | Parity fix |
|---|---|---|---|---|---|
| 1 | `ah1` | 34.60-38.60 | Aaron: "Mountain Raiders are battering the north gate!" | copy of CAMERA_SHOTS S14 | 4.0 s (was 3.6) so the cut lands on "East-Hollow"; tilt kept (a panicked shout) |
| 2 | `emp` | 38.60-39.50 | "East-Hollow only sent a prayer scroll" (aa-help p2) | copy of FACIAL_ACTING S6 | Emperor Ilian in his wooden hall, the Herald at his shoulder: clip 22's own scene and lens (clip22/seen.js, only the hall), as clip 25 flashes it; East-Hollow's hall raised in this world |
| 3 | `sc1` | 2.40-4.70 | the sentry: "Snow... snow... more snow." | copy of CAMERA_SHOTS S14 | level now (item 6: groggy, not panicked); the push kept |
| 4 | `sc2` | 9.60-12.30 | the sentry: "Since when does snow run?" | copy of CAMERA_SHOTS S14 | level now (item 6) |
| 5 | `ar1` | 26.60-30.00 | Aaron reads "Thoughts and prayers." | copy of CAMERA_SHOTS S14 | level now (item 6); the focus on the face's own plane in the head's frame as he bends to the scroll, exposure 1.05 |
| 6 | `ct1` | 43.70-48.60 | the Chief's laugh from below | copy of CAMERA_SHOTS S14 | level now (item 6: a taunt, not a rage); the push kept |

Kept tilted (item 6): sc3 (the sentry's "RAIDERS!"), ah1 and ah2 (Aaron's panic at the gate). Not made (follow-up): none; the Ilian flash is made.

## Round B-42 (2026-12-16): nobody readable stands frozen (the user: "a bunch of raiders on the ladder not moving. Just don't show them.")

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `fin` | 56.4-60.0 | "Let him beg every realm under heaven—not one will come to save you!": Aaron and the sentry on the wall | the user's note; the lens and framing as they were | the six ladder men (three ladders, two to each) are not drawn in `fin` from its first frame; their ladders stay against the wall |
| 2 | every shot after the ladders go up | 22.0-56.4 | the raiders climb the three ladders | the crowd kit's settled acts (the mass's own: axes swing, crossbows loose) | the ladder men act once they stand (waiting at the foot, or at the top), as the settled mass does; they had stood still at the ladders' tops from about 29-32 s to the end |
| 3 | `ct1`, `ct2` and every shot of the mass | 23.0-56.4 | the white mass at the wall's foot | the same acts | a quarter of the crossbowmen had their loose set to 0 and stood still: they loose too, at a slower pace (.55 for the others' .85) |
| 4 | `rm1`, `rc` and on | 19.6-60.0 | the ram's crew at the gate, THUD every 1.4 s | the trunk's own swing (pullAt) | the eight lean back as the trunk is hauled and forward with its swing to the hit (lean .36 to -.04); they had stood still while the trunk swung |
