# Clip 22: IV.? the blueprint (the war room: Galen's plan, the standard and three emeralds set down)

## Round B-21 (2026-12-14, the group D skills fixer): the shots as built, each a copy of a test scene

The skills audit's group D, clip 22 (AUDIT.md): the set-downs as the gesture kit's pickUp/putDown filmed so the hand, the thing and Galen's face read; the two-shots; the pin flicks as `G.point`; every lens by clip 12's lens kit (`clip12.js:337-344`: `few`/`lazy`/`framedAt`). Sharp: the heads and things the lens focuses on.

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | wide | 0.0-3.6 | the war room, the two at the table | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 2 |
| 2 | gl1 | 3.6-9.0 | Galen: "first, enrich Qi..." | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 3 | mk2 | 9.0-14.4 | the two side by side, the plan | CAMERA S1 twoShot (`shotKind('twoShot')`, front-right, chest), `fewSharp` on both heads (twoSharp's way) | 2 |
| 4 | gl2 | 14.4-17.0 | "raise one unstoppable banner": his left hand to his belt for the standard | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`); ARM_ACTING G6 `G.pickUp` at the belt begins (`armActingMoves.js:116`) | 1 |
| 5 | std | 17.0-21.0 | the standard set down (18.35); two pins turned out (19.55, 20.05) | G6 `pickUp` + G7 `putDown` (`armActingMoves.js:116`, `:119`; `cineGesture.js:532`, `:547`); G4 `G.point` extend .72 twice, chained (`armActingMoves.js:101`); the test's IV lens (`armActingMoves.js:225`, `:233`, I22-5) | 3 (two heads, the standard) |
| 6 | hal1 | 21.0-27.0 | Haldor listens | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 7 | hal2 | 27.0-31.2 | Haldor leans on the table | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 8 | tbl1 | 31.2-35.6 | the first emerald set down (32.21) | G6 + G7 as std; IV lens aimed between Galen and the emerald | 2 (head, emerald) |
| 9 | hr1 | 35.6-38.5 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 10 | tbl2 | 38.5-42.4 | the second emerald (40.19) | as tbl1 | 2 |
| 11 | hr2 | 42.4-44.4 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 12 | tbl3 | 44.4-48.4 | the third emerald (46.09) | as tbl1 | 2 |
| 13 | gt | 48.4-55.6 | Galen | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 14 | hg | 55.6-61.3 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |

## Round B-28 (2026-12-14, the scene-max builder): Galen's plan seen

B-24/B-28 (the user: "show the relevant scene of each of the conversation"; "use the scenes in the skill tests as much as possible"). Five cutaways under Galen's lines, each a test scene's own calls with the names changed (SKILL_CALLS rule 2); the three clacks kept in tbl1-tbl3, a cutaway after each. mk2 and hr2 are gone (their time went to the cutaways); the lines, their times and the length (61.3 s) are unchanged. Code: `clip22/seen.js` (people, crowds, lenses), `clip22/sets.js` (the places, built into clip 10's world by its new options).

**Menu pass** (SCENE_MENU groups: the war room's talk, a march, an envoy, a hall, a wall):

| Scene | Beat it fits | Used | Why not |
| --- | --- | --- | --- |
| DRUMMING S5 (the corps before its host) | "citizen-soldiers" | yes, `dril` | |
| CROWD S10 marchCrane (a column, high drift) | the relief column after the second clack | yes, `col` (the high drift) | the crane down into a face: 3.4 s is too short for both; clip 23 uses its close |
| ARM_ACTING G1 (wave and answer) | "befriend our neighbors" | yes, `wave` | |
| ARM_ACTING G7 (give and take) | "befriend our neighbors" | yes, `gift` | |
| FACIAL S6 (the lord and the doubter at his shoulder) | after the first clack, "Honor the Emperor" | yes, `emp` | |
| ARM_ACTING G21 (three fists raised) | after the third clack, "every rescued realm owes Qi its walls" | yes, `wall` | |
| ARMY_RUSH S1-S3 (two hosts) | "rescuing neighbors from raiders" | no | a battle under a plan's words would tell more than Galen says; the column and the wall tell it |
| CAMERA S12 (9-frame flash) | the clacks | no | each clack has a full cutaway after it |

| # | Shot | Film s | Story beat | Kind | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | wide | 0.0-3.6 | the war room | invented | the clip's own fixed lens (B-21) | 2 |
| 2 | gl1 | 3.6-6.6 | Galen: "first, enrich Qi..." | copy of CAMERA S1 closeUp | as B-21 (`cineShots.js:145`) | 1 |
| 3 | dril | 6.6-9.4 | "...and citizen-soldiers": four drummers beat a march of 90 on Goldport's parade square, a block of 48 citizen-soldiers marches across behind them | copy of DRUMMING S5 + crowd | `drummingMoves.js:23-27` (the row, the drums), `:37-38` (the beat, humanized), `:50` (`DR.drummer`), `:113` (the lens: truck from -7.1 m, across -.3, pan .4); the block CROWD S10's (`CS.marching` over `AB.makeUnit`, `crowdShotsFilm.js:259-262`) | 4 heads |
| 4 | wave | 9.4-11.2 | "befriend our neighbors": a Qi envoy walks up Luvale's highway; the gate's captain waves him in, he answers | copy of ARM_ACTING G1 | `armActingMoves.js:83-87` (`G.wave` 3 swings; the answer `swings: 2, high: 0`), lens `:236` mirrored to the sun's side | 2 |
| 5 | gift | 11.2-13.8 | he hands over a gift of gold; the captain takes it | copy of ARM_ACTING G7 | `armActingMoves.js:111-114` (`G.give` / `G.take` at a meeting point), the thing hand to hand over 4 frames (`:202-204`), lens `:240` | 2 + the gold |
| 6 | gl2 | 13.8-17.0 | "raise one unstoppable banner" | copy of CAMERA S1 closeUp + ARM_ACTING G6 | as B-21 | 1 |
| 7 | std | 17.0-21.0 | the standard set down, two pins turned | copy of ARM_ACTING G6/G7/G4 | as B-21 | 3 |
| 8 | hal1 | 21.0-27.0 | Haldor listens | copy of CAMERA S1 closeUp | as B-21 | 1 |
| 9 | hal2 | 27.0-31.2 | Haldor leans on the table | copy of CAMERA S1 closeUp | as B-21 | 1 |
| 10 | tbl1 | 31.2-33.3 | the first emerald, clack 32.21 | copy of ARM_ACTING G6/G7 | as B-21 | 2 |
| 11 | emp | 33.3-35.6 | "Honor the Emperor": Ilian in his small wooden hall, his wary herald at his shoulder | copy of FACIAL S6 | `facialActingFilm.js:110-113` (the pair), `:216-221` (bearing, lean and spine only), `:306-308` (the pair's lens, 2.9 m off, a 0.3 m push, fov 30) | 2 |
| 12 | hr1 | 35.6-38.5 | Haldor | copy of CAMERA S1 closeUp | as B-21 | 1 |
| 13 | tbl2 | 38.5-41.0 | the second emerald, clack 40.19 | copy of ARM_ACTING G6/G7 | as B-21 | 2 |
| 14 | col | 41.0-44.4 | "Repel the Raiders": a relief column (104 men, azure banners, the Emperor's crimson standard) marching west on Luvale's highway | copy of CROWD S10 marchCrane + crowd | `crowdShotsFilm.js:348` (`CS.flight`, three keys 1.4 s apart, 26 m up), the column clip 11's (`clip11.js:249-256`); the fields beside the highway grass, but for one strip of wheat by the road (the lead's fix, after the user on clip 11) | f/9, all |
| 15 | tbl3 | 44.4-46.9 | the third emerald, clack 46.09 | copy of ARM_ACTING G6/G7 | as B-21 | 2 |
| 16 | wall | 46.9-49.4 | "every rescued realm owes Qi its walls": three of Luvale's men on the gate's top raise their fists | copy of ARM_ACTING G21 | `armActingMoves.js:182` (`G.cheer`, R +0, R +.2 held 12, L +.36 held 9), lens `:245` | 3 |
| 17 | gt | 49.4-55.6 | Galen | copy of CAMERA S1 closeUp | as B-21 | 1 |
| 18 | hg | 55.6-61.3 | Haldor | copy of CAMERA S1 closeUp | as B-21 | 1 |

**Share:** before 13 of 14 shots copied a test scene; now 17 of 18 (`wide` the clip's own lens), two of them with a crowd. Six test scenes new to the clip: DRUMMING S5, CROWD S10, ARM_ACTING G1, G7, G21, FACIAL S6.

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`), and rule 0b (`film/guides/SKILL_CALLS.md`: restage, never invent business; `EP/build-critic/clip10/b30/SWEEP-0b.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `emp` | 22.4-24.8 | "Honor weak Emperor Ilian in his wooden hall..." (ha-ask-why p1) | rule 15: clip 22's own built scene (FACIAL S6, `clip22/seen.js` `emp`) moved from under ga-honor to the words that name it; `hal1` 6.0 -> 1.4 | Ilian, the Herald |
| 2 | `hal1b` | 24.8-27.2 | "and spend Qi's strength" | hal1's framing again (CAMERA S1 closeUp, frameFor) | Haldor |
| 3 | `raid` | 27.2-28.4 | "rescuing neighbors from raiders?" (ha-ask-why p2) | rule 15: clip 1's raid whole (CROWD C1 chaseOver, `clip01/flash.js` flashCast/flashCrowds/flashScenes, its lens, on clip 1's clock); the hamlet's ground copied into `clip22/sets.js` (INVENTIONS I22-11); clip 1's two takes | 3 villagers, 28 + 15 in the crowds |
| 4 | `hal2` | 28.4-31.2 | "Explain the math, Prime Minister Galen." | as before, 1.4 s later | Haldor |
| 5 | `std2` | 33.3-35.6 | "Honor the Emperor, and every war we fight carries royal legitimacy" (ga-honor p1) | the old `emp` slot: the Emperor's crimson standard on the map with the first emerald by it, std's lens (ARM_ACTING IV's bench lens) | Galen, Haldor |
| 6 | `std` | 16.9-18.35 | "sets Emperor Ilian's crimson standard" | rule 0b (I22-1): no longer fetched at his belt; G.pickUp off the table's rim (it lies there from the first frame), upright in the fist over 12 frames, G.putDown on the map | Galen |
| 7 | `gift` | 11.1-12.0 | the envoy's gift | rule 0b (I22-7): no longer in his fist from the first frame; tucked in his belt, G.pickUp at the hip (`carried` on E.GIVE), then G.give / G.take as before | envoy, captain |

Not done, with why: ga-pitch2 p2's salt, iron and taxes (no test scene; a salt pan or a forge would be invented, the audit's own "low"); ga-honor p4's wall moved 1 s earlier and the treasury under "Zero wasted tax gold" (low). I22-2 (the emeralds fetched at the belt) is the same kind as I22-1 but was not in the brief's list: left. I22-4 (the helmet on the table) checked: it lies there from the first frame.

## Round B-34 (2026-12-15): parity (`EP/build-critic/skill-share/PARITY_ROUND.md`; `film/guides/SKILL_CALLS.md` rule 0, the mark; rule 0c, the pocket kit)

Every shot's mark, from the parity sheets (`EP/build-critic/clipNN/parity/`, verdicts.json there) and the fixes made from them.

| # | Shot | Film s | Story beat | Mark | Parity fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `wide` | 0.0-3.6 | the war room | invented: the room's establishing wide over the map and the two (no test scene films a room from its corner) | none |
| 2 | `gl1` | 3.6-6.6 | Galen: "first, enrich Qi..." | copy of CAMERA_SHOTS S1 | the two-shot over Haldor's shoulder, the focus pulled to Galen in 12 frames at +.45 s (fstop 1.4), pushed 7% a second (`clip22.js` s1G); was one face, deep focus |
| 3 | `dril` | 6.6-9.4 | the drill | copy of DRUMMING S5 | the mark corrected (the picture is S5's corps before the host, PARITY.md row 2) |
| 4 | `wave` | 9.4-11.2 | the gate captain waves the envoy in | copy of ARM_ACTING G1 | fov 24 -> 19: the waver bigger (`clip22/seen.js`) |
| 5 | `gift` | 11.2-13.8 | the envoy's gift | copy of ARM_ACTING G7 | the lens swung 35 degrees round the meeting point toward the envoy: the captain's face and the handover face the lens |
| 6 | `gl2` | 13.8-17.0 | "And above all, raise one unstoppable banner" | copy of CAMERA_SHOTS S1 | was marked G6, but no reach is in it (the reach is std's): S1's two-shot and rack |
| 7 | `std` | 17.0-21.0 | the standard set on the map, the pins turned | copy of ARM_ACTING G6 | an insert on the thing (G6's lens brought in: 2 m off it on Galen's left, 1.2 m over the table): the pick-up off the rim and the set-down in the middle of the picture |
| 8 | `hal1` | 21.0-22.4 | "Honor weak Emperor Ilian..." | copy of CAMERA_SHOTS S1 | over Galen's shoulder to Haldor, the pull at +.3 s |
| 9 | `emp` | 22.4-24.8 | "in his wooden hall" | copy of FACIAL_ACTING S6 | as B-33 |
| 10 | `hal1b` | 24.8-27.2 | "and spend Qi's strength" | copy of CAMERA_SHOTS S1 | as hal1 |
| 11 | `raid` | 27.2-28.4 | "rescuing neighbors from raiders?" | copy of CROWD_SHOTS C1 | clip 1's over-the-mass set 6 m right and 3 m up, off the hut's roof, and gaining 4.5 m/s on the raiders: the lens travels over them |
| 12 | `hal2` | 28.4-31.2 | "Explain the math, Prime Minister Galen." | copy of CAMERA_SHOTS S1 | framed on his lean and from 20 degrees (from frontLeft his leaning head went behind Galen's) |
| 13 | `tbl1` | 31.2-33.3 | the first emerald (clack 1) | copy of ARM_ACTING G7 | the insert on the emerald, aimed .3 m east so Haldor is out of it (the scout, 02:28) |
| 14 | `std2` | 33.3-35.6 | "Honor the Emperor..." | lens of ARM_ACTING G7 | the insert on the standard and the first emerald by it; no hand moves in it, so lens only |
| 15 | `hr1` | 35.6-38.5 | Haldor hears it | copy of CAMERA_SHOTS S1 | S1's two-shot and rack |
| 16 | `tbl2` | 38.5-41.0 | the second emerald (clack 2) | copy of ARM_ACTING G7 | the insert |
| 17 | `col` | 41.0-44.4 | the relief column | copy of CROWD_SHOTS S10 | as B-28 (parity: as good) |
| 18 | `tbl3` | 44.4-46.9 | the third emerald (clack 3) | copy of ARM_ACTING G7 | the insert |
| 19 | `wall` | 46.9-49.4 | the rescued wall cheers | copy of ARM_ACTING G21 | none: frames every 5 (`clip22/b34/sheet-tbl3-wall.jpg`) show each fist straight up over the head at its top (47.73, 47.90, 48.23 s), each man at his own moment (the test's +.3/+.5/+.66 spacing); the parity sheet's three frames fell on the pumps and the way down |
| 20 | `gt` | 49.4-52.5 | "We wrap Qi's safety..." | copy of CAMERA_SHOTS S1 | gt (6.2 s) cut in two, gt and gh, each S1's length |
| 21 | `gh` | 52.5-55.6 | Haldor hears it | copy of CAMERA_SHOTS S1 | over Galen's shoulder to Haldor, the pull to him |
| 22 | `gt2` | 55.6-58.2 | "and win the realms without endless reckless wars!" | copy of CAMERA_SHOTS S1 | hg (5.7 s) cut in two, gt2 and hg |
| 23 | `hg` | 58.2-61.3 | the slow grin | copy of CAMERA_SHOTS S1 | the pull at +.1 s, 4 frames before the grin starts |

Not made, with why (B-34): CAMERA S12 flashes on the clacks (each clack is now its own insert, G7's); ARMY_RUSH S1-S3 (the story: a battle under the plan's words would tell more than Galen says). The B-33 skips (salt and iron, the treasury) need a new kind of set no place of the movie has (a salt pan, a forge, a treasury): dear under rule 0c.

## Round B-34 follow-up (2026-12-15): places from the pocket kit's index (rule 0c), the tilt sweep (item 6)

| # | Shot | Film s | Story beat | Mark | Parity fix |
|---|---|---|---|---|---|
| 1 | `fSalt` | 5.67-5.97 | "salt" (ga-pitch2 p2) | copy of CAMERA_SHOTS S12 | a 9-frame flash of Qi's salt works on the quay's pier against the sea (places.js `quay`, clip 2's; 04:40, the lead: the line names salt: five brine pans, the game's water cauldron, each steaming as clip 9's brine (I9-1), white heaps of the game's calcite beside them, INVENTIONS I22-12): S12 flashA's lens, a wide at the shin, fov 44, Dutch 8, pushing 30%/s, deep focus |
| 2 | `gl1b` | 5.97-6.60 | Galen goes on ("iron, lower taxes") | copy of CAMERA_SHOTS S1 | gl1's lens again after the flash |
| 3 | `fTre` | 46.60-46.90 | "Zero wasted tax gold" (ga-honor p4) | copy of CAMERA_SHOTS S12 | a 9-frame flash of Goldport's treasury, its gold and chests (places.js `goldportTreasury`, the same building as the war room): S12 flashA's lens; tbl3 2.5 -> 2.2 s |

Not made, with why (follow-up): iron. No built place of the movie shows iron worked or mined (no forge, mine or smithy is built; Yan's "Frost-Iron Keep" is a name, not iron), so a flash under "iron" would need a new kind of place (rule 0c's "dear"). The tilt sweep: no tilted lens in clip 22.

## Round B-39 (2026-12-16): arms in another body (B-37, film/README.md "Every reach toward another person, too")

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | every war-room shot | 0-61.3 | Haldor and Galen side by side at the rim | the B-37 rule: marks set by the reach, never the arm | Haldor's mark 0.33 m further west (-3.33, was -3.0): Galen's right forearm, the pointer's carry, had been 10-12 cm in Haldor's left upper arm for the whole clip (grip-sweep INTO, 8 stretches); now the nearest parts are 13 cm apart (b39/gap-final.txt), INTO empty |

Not changed: Galen's reaches to the table (standard, emeralds, pins), the lenses (all framed on the figures).
Also (the coordinator's add, B-39): Haldor's mark at z 9.22 (was 9.55): his buckle was 4 cm inside the table's top (b39/clear-before.txt).
