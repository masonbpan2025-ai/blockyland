# Clip 16, annotated: the tracks and the banners (III.6)

- **The beat:** `STORY.md` in this folder (word for word from `../../STORY.md`, III.6, with clip 16's changes of 2026-12-12).
- **The battle:** `../clip12/battle.js`, one record for clips 12-16. This clip is its seconds 96 (the rout) to 138 (its end). The film runs with the battle from its first frame to its last: **battle time = 96 + film time**, 42.0 s, nothing cut out and nothing shown twice. The horn (`PT.horn`, 128) is the film's 32.0.
- **The record is read in the page, never by a name read elsewhere.** The record a browser builds is not to the last man the one node builds (2026-12-12: 256 downs against 253, 87 of Qi on their feet at 96 against 93, one bearer dead in one and alive in the other). So the man at the lens in `banner` is chosen from the page's own record, and every place a man stands is his state at that frame.
- **Battle change 2 (landed 19:45; the takeover, 2026-12-12 evening):** the record now trots the two in at 4 m/s and stands them at 107.4 / 108.1 on (37.0, -1.6) and (38.5, 1.8); after the horn it gallops them to x 100 by about 134.5, where they turn to face their host. They are not seen from 96 to 103.4; from there the clip has them about three seconds ahead of the record (a canter through the wall's opened middle into the halt), so that the halt, the two lines and the mount fit before the horn; their marks and their pursuit are the record's.
- **Battle change 3 (landed 23:55; rebuilt 2026-12-13 00:30):** the record rides the two out at 3.4 m/s (x 22 at 105.3 / 105.6, on their marks at 109.7 / 110.5). The clip rides them on the record to 100 (x 3.7 / 3.0) and from there at a canter of about 6 m/s, so they pull up at the mud's edge at 104.6 / 104.9, about five seconds ahead of the record; Qi's foot step aside from their own riders (the record's); 95 Qi foot stand at 96. The last banner (`banner`, `dirt`) is the rearmost foot bearer's as the page's record has him (change 3: qiSo1:13, x 57 at 102, in node). No rider of Qi's first line carries a banner at 96 any more (they are all down), so the banners before Corin are thrown by the foot (below), and `dirt` is at the last man's banner, which the reserves and the wall pour over (the two are beyond the lens by then).
- **The order:** the full order with a critic round (`film/CLIP_PROCESS.md` section 4; `EP/build-critic/longspoon/BRIEF-parallel.md`).
- **Voices:** `lu-chase` (4.16 s, as recorded), `co-tracks1` (9.61 s) and `co-tracks2` (6.60 s): `co-tracks` recorded again in two takes, the words unchanged, so that he is back in the saddle between them.
- **Files:** `../clip16.js`, `timeline.js` (the shots, `E` the marks, `KIT` the dismount's times), `sound.js`, `sfxTakes.mjs`; page `broken-blocks-ep2-clip16.html`.

## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip16.md`)

`T/` = `src/cinema/skillTests/`. 42.0 s, as before; 19 shots: `charge` (3.6 s) is now `hooves` 1.2 and `charge` 2.4. The battle record is not touched; every army is still drawn in every shot, and `lensCull` still cuts the draws. No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| ARM_ACTING G13 `throwOver` (`T/armActingMoves.js:144`) | `banner`: the bearer throws his banner down | yes |  |
| HORSE_RIDING V `under4` (`T/horseRidingMoves.js:531-533`) | the charge over the banners in the mud | yes, `hooves` |  |
| BODY_ACTING S11, the grab (`T/bodyActingMoves.js:489-509`) | `catch`: Corin's hand closes on Lucian's wrist | yes |  |
| ARM_ACTING (a horn blown) | `horn`: a rider blows the horn | no | needs a story change (low row): the horn is heard, not shown |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `cling` | 0-2.6 | copy (as round 01) |
| 2 | `flee` | 2.6-5.2 | copy (as round 01) |
| 3 | `banner` | 5.2-7.4 | copy (lens as round 01) + ARM_ACTING G13 `throwOver` (`T/armActingMoves.js:144`, `G.throwOver(fig, { side: 'R', at, from })`): the bearer nearest the lens (`lowBearer`, his own figure in place of his copy) carries his banner, winds up and throws it 5 m ahead and right of him; it flies 0.5 s and lies where the record lays it (I16-B28a) |
| 4 | `halt` | 7.4-9.3 | copy (as round 01) |
| 5 | `whip` | 9.3-11.5 | copy (as round 01) |
| 6 | `catch` | 11.5-12.6 | copy (lens as round 01) + BODY_ACTING S11 the grab by its beats (`T/bodyActingMoves.js:489-509`): the arm drawn in, 2 frames, 4 of strike onto the wrist with a dead stop, hold 4, settle 8 with the elbow folding as he bears down, his lean following (world keys: he is in the saddle) |
| 7 | `giant` | 12.6-14.5 | copy (as round 01) |
| 8 | `down` | 14.5-18.1 | copy (as round 03: HORSE_RIDING S14 `hurryOff2`) |
| 9 | `prints` | 18.1-19.6 | copy (as round 03: HORSE_RIDING S6 `stuck`) |
| 10 | `tracks` | 19.6-21.3 | copy (as round 03: CAMERA S1 `watch` rack) |
| 11 | `rise` | 21.3-22.9 | invented (HORSE_RIDING S1 did not fit, as round 03) |
| 12 | `luwatch` | 22.9-24.1 | copy (as round 01) |
| 13 | `scan` | 24.1-26.4 | copy (as round 01) |
| 14 | `pov` | 26.4-28.2 | copy (as round 01) |
| 15 | `pursue` | 28.2-32.0 | copy (as round 03: CROWD S3 brandish) |
| 16 | `horn` | 32.0-34.6 | copy (as round 03) |
| 17 | `hooves` | 34.6-35.8 | copy of HORSE_RIDING V `under4` (`T/horseRidingMoves.js:531-533`): the lens on the ground among the hooves, 0.6 m up, looking 10 m back at 1.0 m, 50 degrees, creeping 0.3 m; on the lying banner the most Luvale riders cross in this shot (picked in the page, I16-B28c), with hoof prints on the mud (I16-B28b). A horse leaves the picture only inside 0.45 m of the lens (its legs), not 1.5 m (find-popins) |
| 18 | `charge` | 35.8-38.2 | copy (as round 01) |
| 19 | `dirt` | 38.2-42.0 | copy (as round 01: CAMERA S8 `inside`) |

**Share:** 18 of 19 shots copy a test scene (before: 17 of 18). `rise` as before.

**B-28 follow-up (2026-12-14):** the coordinator: at 34.82-34.92 and 35.12 one horse's leg filled the whole picture. `hooves` keeps `under4` (the lens 0.6 m up among the legs, looking back at the banner), but its place is now played through the shot against every horse drawn near it (I16-B28c): it stands 6 m off the banner, about 2 m from every horse's middle, and on the sheet taken every 3 frames (`EP/build-critic/clip16/b28/hooves7/hooves-sheet.jpg`) no leg or body takes more than about 40% of the picture.

## Round 03 of the Opus Longspoon builder (2026-12-13 20:15): the lead's notes on round 05

| Beat | Test scene, file:line | In the clip |
|---|---|---|
| `tracks` | CAMERA_SHOTS S1 `watch` rack (cameraShotsFilm.js:336) | a still lens 2.0 m before his face along his head's look, 0.45 m aside away from his horse, 0.55 m up, fov 46; the focus racks in 0.4 s at 0.45 s from the prints to his face |
| `prints` | HORSE_RIDING S6 `stuck` (:521) | the prints pressed in: a shade of the clay at 0.6, a paler ridge behind, two arcs, a fifth missing, 1.6 m / 0.85 m apart |
| `down` | HORSE_RIDING S14 `hurryOff2` (:565) | 5.5 m out (fills the frame), the cone behind him cleared to 4 times his distance |
| `rise` | HORSE_RIDING S1 `on` | the Duke's head top at hY + 0.2 in the frame's fit |
| `banner` | (as round 01) | the travelling lens on his other side |
| `dirt` | (as round 01) | side and distance picked in the page with no pool between lens and runner (page: side 1, 3.5 m, 5 ahead) |
| `pursue`-`horn` | CROWD_SHOTS S3 brandish (crowdShotsFilm.js:190-191) | Luvale's copies raise their weapons, each on his beat, from the whip to the horn; a low shout in the sound |

## Round 02 of the Opus Longspoon builder (2026-12-13 19:55): the fix round on both reviews of `clip16/round-04`

| Beat | Test scene, file:line | In the clip |
|---|---|---|
| all | (no horse on a man) | `clearWays`: no dead man within 2.4 m and no loose horse within 3.2 m of where either leader's horse goes in the shot |
| `down` | HORSE_RIDING S14 `hurryOff2` (horseRidingMoves.js:565) | 7.2 m out on the side he comes down, 0.5 head + 0.1 up, fov from 1.3 head; travels to the drop, settles, turns with him |
| `prints` | HORSE_RIDING S6 `stuck` (:521) | 2.4 m back and 1.7 aside, drifting in 0.3 m/s, raised to 1.35 m; four crossing lines of hoof crescents on pale pressed bands |
| `tracks` | CAMERA_SHOTS S1 rack (cameraShotsFilm.js:298) | the same lens, the focus racking from the prints to his face, the lens coming down and round to it |
| `pov` | HORSE_RIDING S6 `stuck` (:521) | the banner lying with most others within 7 m (page: qiNo1:19), 1.2 m up |
| `pursue` | CAMERA_SHOTS S4 `hero` (:346, HERO_LENS :323) | lowHero frontLeft, x .2, 56 mm, on Corin who speaks |
| `luwatch` | CAMERA_SHOTS S14 `last` (:379) | closeUp frontLeft, the kind's tilt kept |
| `charge` | HORSE_RIDING S5 `charge` | no copy within 12 m of the Duke; closing .2 head/s; look .52 head |
| the dead | clips 13-14 I13-18 / I14-27 | the sword arm down and the blade flat |

## Round 01 of the Opus Longspoon builder (2026-12-13): the plan, a test scene a beat

The brief (`EP/build-critic/longspoon/BRIEF-opus-13-16.md`): every beat a copy of a test scene, frames beside the test's, at most five sharp, no horse over a man, every line on its speaker, no check scripts. Film seconds from `timeline.js`; battle = film + 96. Built on the record of change 5 (`BATTLE-CHANGES.md`, 18:50: the gates swing, the cavalry gallops out); the facts below were read in the page (`console.info` 'clip16 r01' and 'clip16 dirt pick'). "Sharp" is counted on the frames of `EP/build-critic/clip16/round-04/` (`fin.jpg`); the beside sheets are `beside-1-flight.jpg`, `beside-2-lords.jpg`, `beside-3-pursuit.jpg` there.

| # | Shot | Film (s) | Battle | Beat | Test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|---|
| 1 | `cling` | 0.0-2.6 | 96.0 | Haldor down on his horse's neck | HORSE_RIDING S6 `duck`, horseRidingMoves.js:520 (side 1, 3.0 m, chest height, look ahead 4.6, fov 30) | 1 |
| 2 | `flee` | 2.6-5.2 | 98.6 | Qi's riders throw their banners down | CROWD_SHOTS S9 `chaseRider`, crowdShotsFilm.js:345-346, on the middle of the three living mounted bearers (page: qiC3:1, qiC3:4, qiC3:7; qiC3:10 and :13 and all of qiC1's are down before 96); fewSharp on the bearers' heads, the lens's room (clip 15's) 4.2 m | 2-3 |
| 3 | `banner` | 5.2-7.4 | 101.2 | the last of the foot flings his banner at the lens | CROWD_SHOTS S6 `rushOne`, crowdShotsFilm.js:335-336, eased to a stand, the look coming down onto the lying banner (page: LOW = qiNo1:19) | 3 |
| 4 | `halt` | 7.4-9.3 | 103.4 | the Duke pulls up, hooves sliding; "They're running!" | HORSE_RIDING S5 `stop`, horseRidingMoves.js:514, on the Duke, his left, 4 m behind | 2 |
| 5 | `whip` | 9.3-11.5 | 105.3 | the whip up; "Sound the chase" | ARM_ACTING G21 `cheer`, armActingMoves.js:248 (its `lens` :225: 5.62 m, fov 38, rate .025, arc -1), twoSharp | 2 |
| 6 | `catch` | 11.5-12.6 | 107.5 | Corin's hand on the Duke's arm; "Wait!" | BODY_ACTING S11 `push`, bodyActingMoves.js:551 and :602 (two-shot size .66, height .95, fov 36, rate .05, arc 2), twoSharp | 2 |
| 7 | `giant` | 12.6-14.5 | 108.6 | "Qi is a giant" | CAMERA_SHOTS S15 `two2`, cameraShotsFight.js:210 *kept* | 2 |
| 8 | `down` | 14.5-18.1 | 110.5 | Corin off his horse, kneels | the quick dismount followed *kept* (INVENTIONS I16-5) | 2 |
| 9 | `prints` | 18.1-19.6 | 114.1 | the hoof prints | offPoint at the ground *kept* | 1 |
| 10 | `tracks` | 19.6-21.3 | 115.6 | "Look at their tracks" | CAMERA_SHOTS S14 by its kind (closeUp, waist) *kept from round 03*: S14's own side put the horse before him | 1 |
| 11 | `rise` | 21.3-22.9 | 117.3 | he is up into the saddle | *kept from round 03*: HORSE_RIDING S1 `on` (:499) did not fit (the Duke's horse on that side) | 2 |
| 12 | `luwatch` | 22.9-24.1 | 118.9 | the Duke watches | CAMERA_SHOTS S14 `last`, cameraShotsFilm.js:379 (closeUp, x .12, pushIn .08) | 1 |
| 13 | `scan` | 24.1-26.4 | 120.1 | the hand over his eyes; "their banners in the dirt" | ARM_ACTING G5 `shade`, armActingMoves.js:232 (3.2 m, fov 30, rate .025, arc -2) | 1 |
| 14 | `pov` | 26.4-28.2 | 122.4 | what he sees: the banners lying | his eye *kept* | 0 |
| 15 | `pursue` | 28.2-32.0 | 124.2 | "Now we pursue" | CAMERA_SHOTS S4 `hero`, cameraShotsFilm.js:346 (lowHero) *kept* | 2 |
| 16 | `horn` | 32.0-34.6 | 128.0 | the horn; they turn to go | HORSE_RIDING S5 `start`, horseRidingMoves.js:511, mirrored to his left, 5 m behind | 2 |
| 17 | `charge` | 34.6-38.2 | 130.6 | the cavalry after them | HORSE_RIDING S5 `charge`, horseRidingMoves.js:512, mirrored, 3 m behind; the lens's room and THIN (2 riders near the Duke, none before him) | 2-4 |
| 18 | `dirt` | 38.2-42.0 | 134.2 | the host pours over the banner in the dirt | CAMERA_SHOTS S8 `inside`, cameraShotsFilm.js:355, on the runner the page picks (luW0:19, by qiC3:10's banner 0.5 m off his line, the third tier), fewSharp on him | 1-3 |

**Short:** `tracks` keeps a soft horse's head at the frame's top; `pov`'s banners are specks at that distance; `charge` at 36.5-37.8 has three or four riders sharp, not two; `dirt`'s banner is seen only in its last second, passing (the change 5 record put no thrown banner near any runner's line, so the pick fell to its third tier).

## Read first

`AGENTS.md`; `film/CLIP_PROCESS.md` 1-4, 6, 7; `EP/build-critic/longspoon/BRIEF-parallel.md` and `BATTLE-CHANGES.md`; `../NOTES.md` (B-04, B-06, B-10); `../clip12/ANNOTATED_STORY.md` (the hosts, the armies' templates); `film/guides/HORSE_RIDING.md` (the quick dismount; what a horse of 1.68 asks of a mount), `film/references/skill-tests/ARM_ACTING/NOTES.md` (G5 shade, G21 cheer), `CROWD_SHOTS` S7-S8, `ARMY_RUSH_BATTLE` (the record as crowds).

## The shots

| # | Shot | At (film s) | Beat | What is seen | Skill and test scene | Done when |
|---|---|---|---|---|---|---|
| 1 | `cling` | 0.0-2.6 | "Haldor clinging to his galloping horse's neck" | Haldor down over his white warhorse's neck at a flat gallop, a hand on each side of its crest, far ahead of his host, the golden sword on his right hip (the lens is on that side); Bors behind him looks back over his shoulder | HORSE_RIDING S6 (`duckKeys`), S13 (the travelling lens): `ridePath` on the record's own way, `seatRider` with its hand targets set on the neck, `travelCam` | his hands are on the neck and his face is seen; nothing of the sword is through him or the horse |
| 2 | `flee` | 2.6-5.2 | "Qi's broken army flees in chaos, its bearers throwing their azure banners down" | from above and ahead, Qi's riders streaming at the lens, Luvale's line far behind them; five riders throw their banners down one after another, and ride on with an empty hand | ARMY_RUSH_BATTLE (the record's men as copies, the riders' strides, dust), CROWD_SHOTS S8: `travelCam` with `aim: 1` | five banners are seen to leave their hands and fall; nobody passes through the lens |
| 3 | `banner` | 5.2-7.4 | the same | at the ground: the last bearer of the foot flings his banner down in the dirt at the lens and runs on; behind him the other bearers of the foot throw theirs | ARMY_RUSH_BATTLE; CAMERA_SHOTS (a low fixed lens with a push) | the banner lands in the foreground and lies |
| 4 | `halt` | 7.4-9.3 | "At the mud's edge Duke Lucian pulls up, hooves skidding"; `lu-chase` "They're running!" | the two come at the lens at a canter through the wall's opened middle and pull up side by side, the hind hooves sliding | HORSE_RIDING S5 (`skids`), `dustEvents` | the slide is on the frame of its sound |
| 5 | `whip` | 9.3-11.5 | "raises his whip to pursue"; "Sound the chase, let's wipe them out!" | two-shot: the whip thrown up, shaken on "wipe"; Corin watching him | ARM_ACTING G21 (`cheer`'s keys), `twoSharp` | the crop stands in his fist; the arm is straight |
| 6 | `catch` | 11.5-12.6 | "Corin's hand stops him cold, closing on the raised wrist"; "Wait!" | insert: the arm comes down for the signal and Corin's hand closes on the wrist | ARM_ACTING (a `world:` key on the wrist), BODY_ACTING S11's grab | the hand is on the wrist (gap 0, measured on the bundle) on the word |
| 7 | `giant` | 12.6-14.5 | "Qi is a giant" | Corin, three-quarter, his hand still on the wrist; the Duke in profile, stopped; he lets go | FACIAL_ACTING, `twoSharp` | both faces read |
| 8 | `down` | 14.5-18.1 | "rides a few paces on, swings down from his still-moving horse into the red mud, kneels"; "I feared a fake retreat and an ambush." | his horse walks on, he swings off its near side, lands running, stops, goes down on a knee; the Duke's horse follows a few paces | HORSE_RIDING S14 (`getOff({ quick: true })`, clip 8's brake), BODY_ACTING (`kneelBeside`) | his feet are planted as he lands and brakes; he is down before "Look at their tracks" |
| 9 | `prints` | 18.1-19.6 | "Look at their tracks:" | insert, from above: the hoof prints crossing each other before his knee, his hands over them | CAMERA_SHOTS (an insert, `pushIn`, `fewSharp` on the prints) | the prints cross each other and are seen on the dark mud |
| 10 | `tracks` | 19.6-21.3 | "crisscrossing in total panic!" | low, close: his face over the prints, then up at the Duke | FACIAL_ACTING, BODY_ACTING (`kneelBeside`) | his eyes go from the ground to the Duke |
| 11 | `rise` | 21.3-22.9 | "then swings back up into the saddle" | he rises and goes back to his horse's near side | BODY_ACTING, `cineGait.route` | every step is walked |
| 12 | `luwatch` | 22.9-24.1 | the same | the Duke watches him up: his eyes go from the man at the stirrup to the man in the saddle (the mount is behind this cut, heard) | FACIAL_ACTING, `fewSharp` | the look rises |
| 13 | `scan` | 24.1-26.4 | "stands in his stirrups, shading his eyes"; `co-tracks2` "Look at their banners:" | from low: he rises in the stirrups, a hand over his eyes | HORSE_RIDING (`stand`), ARM_ACTING G5 (`shade`) | the hand is at his brow, the elbow out |
| 14 | `pov` | 26.4-28.2 | "drooping in the dirt!" | what he sees: the azure banners lying in the dirt 15-45 m before him (a long lens from his eyes on the nearest and those within 16 degrees of it), the plain beyond, what is left of Qi far off | CAMERA_SHOTS | the cloth of at least three banners is seen |
| 15 | `pursue` | 28.2-32.0 | "Now we pursue, drive them out of Luvale!"; "Lucian's whip goes up again, unhindered" | the two from the front, the host behind them; the whip goes up on "drive" | ARM_ACTING G21 (`cheer`), `twoSharp` | nobody stops the arm |
| 16 | `horn` | 32.0-34.6 | "Luvale's horn sounds" | low and wide: the host breaks into its run at the lens, the two horses spring away | ARMY_RUSH_BATTLE, HORSE_RIDING | the run starts on the horn |
| 17 | `charge` | 34.6-38.2 | "the host pours past" | with the Duke at the gallop, three-quarter front, Corin at his shoulder, the host behind; they ease to a stand at x 100 (the record's) | HORSE_RIDING S13 (`travelCam`), ARMY_RUSH | the strides are the gallop's |
| 18 | `dirt` | 38.2-42.0 | "past the banners lying in the dirt" | at the ground by the banner the last man flung down in `banner`: the reserves (from 134.5), then the wall (from 136), pour over it; cut hard | CROWD_SHOTS (the mass at the lens), ARMY_RUSH | the last frame is the battle's 138 |

## The marks

- Longspoon's own metres (x east, z south, the ground at y 4). The halt, side by side: Lucian (33.9, -1.2), Corin (34.4, 0.35): 1.55 m apart, Corin half a metre ahead. Then Corin's horse to (37.3, 1.75), square to the east, and Lucian's to (37.0, -1.6): where the record stands them from 107.4 / 108.1 (Corin's pulls up as he lands, 1.2 m short of the record's (38.5, 1.8), and he runs on past it, so that its legs keep 0.3 m from him); they take the record's lines at the horn.
- Corin lands and kneels where the kit's dismount and the brake put him (about 2 m past his horse's head, read on the built page); the knot of prints is 0.55 m before his knee.
- The banners (battle change 2): the bearers of the foot throw theirs as they break, as they pass x 58 or in the clip's first second and a half (96.6-97.5): they lie across the plain at x 57-75, 20-40 m before the halt, where Corin looks for them and where the host runs over them after the horn; the second line's riders at 98.8-99.85 while `flee` looks at them (four in the saddle at 96); the last man of the foot (the rearmost at 102) at the lens in `banner`, about (78, 10); the fallen bearers' lie beside them. A banner farther than the lens can make out is not drawn (the draws budget). Nothing lies within 1.5 m of the two lines the leaders gallop on.

## The meaningful sounds

| At | Sound | The picture's frame |
|---|---|---|
| 0.03 | the warhorse's gallop, Haldor's panting and yelp; the host in flight far behind | `cling` |
| 2.6-7.4 | the rout loud: feet, gear, cries; five banners thrown down (2.8, 3.05, 3.35, 3.85, 4.25); the last (6.0) | `E.FLEE`, `E.LOW_AT` |
| 7.4 | the field after the fighting (to the horn); hooves skidding in the mud (8.1) | `E.SKID_LU` |
| 7.33-11.49 | `lu-chase` | |
| 9.15, 10.55 | the whip thrown up, shaken | `E.WHIP`, `E.PUMP` |
| 11.62-21.23 | `co-tracks1`; the hand on the wrist (11.64) | `E.CATCH` |
| 14.55-18.2 | the horse walks on; leather, boots into the mud, three steps, a knee into the mud | `E.GO`, `KIT.LAND`, `KIT.KNEE`, `KIT.HAND` |
| 21.3-24.1 | he rises; two steps, the saddle, the irons (behind the cut) | `S.rise`, `KIT.UP` |
| 24.75-31.35 | `co-tracks2`; cloth stirring on the ground (26.45) | |
| 29.8 | the whip again | `E.WHIP2` |
| 32.0 | Luvale's horn; the host's roar (32.45); the charge to the last frame | `E.HORN` |

Silent start 0.03 s, silent end 0 s; the longest stretch without a meaningful sound is under 1 s (the field's ambience is meaningful and runs from 7.4 to the horn). No fade at either end.

## To record

Done 2026-12-12 (the lock taken and given back; the manifests backed up in the round's `builder/`): `co-tracks1`, `co-tracks2` (`voices.js`: new ids, a direction each); sixteen story sounds `sfx-ls16-*` (`sfxTakes.mjs`: rout, gallop, cling, banner, pant, skid, catch, leap, mud, vault, horn, roar, charge, field, cheer, walk).

## Hand-made, and its risks (`../INVENTIONS.md` I16-1..)

- **The banners thrown down and lying:** a free flag for every bearer, shown from the frame he throws it; it tips over and comes down in 0.46 s. Risk: a flag seen beside a hand it has just left, a pole through a man who runs over it.
- **The hoof prints:** one instanced mesh of dark marks along the record's riders' own ways across the mud's edge, and a knot of seven crossing lines where Corin kneels, each of the knot's with a paler rim of pressed clay (a dark print alone is not seen on the dark mud). Risk: they read as a pattern.
- **Haldor's hands on the neck:** the seat's own hand targets, set on the crest of the neck's root each frame. Risk: a hand in the neck or short of it (looked at through its frames).
- **An empty hand after the throw:** a bearer who has thrown his banner is drawn from a template of his own with nothing in the hand (the plain men's template would put a sword in it).
- **The swords put away:** Haldor's golden sword and Corin's copper sword in a scabbard on the right hip (clip 26's `armWith`).
- **The mount behind a cut:** the kit mounts a horse of 1.68 only from a step of 0.49 m; the field has none, and a bank built for it would stand in the lanes the record's men run through at the horn. Risk: the reader misses the mount; the Duke's rising look and the saddle's sound carry it.
- **The stop into the kneel:** the dismount's run braked by slowing its time (clip 8's), then a blend from standing to `kneelBeside`. Risk: a foot slides in the blend (`check-film-motion`).

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `cling` | 0.0-2.6 | copy of HORSE_RIDING S6 `duck` | as good: low on the neck, close from the side |
| `flee` | 2.6-5.2 | copy of CROWD_SHOTS S9 `chaseRider` | short, the lens: a horse's caparison fills two thirds of the frame at the start where the test's rider is whole. Not fixed: the riders the lens travels with pass close (ROOM keeps 10 m), and a near plane would cut a horse open |
| `banner` | 5.2-7.4 | copy of ARM_ACTING G13 | as good on the throw (B-28's high row); its last third is the mud where the banner lands |
| `halt` | 7.4-9.3 | copy of HORSE_RIDING S5 `stop` | as good: the stop on the haunches, the dust |
| `whip` | 9.3-11.5 | copy of ARM_ACTING G21 | as good: the fist with the sword over his head |
| `catch` | 11.5-12.6 | copy of BODY_ACTING S11 | as good: the hand closing on the forearm, from the side |
| `giant` | 12.6-14.5 | copy of CAMERA_SHOTS S15 | as good: the two-shot under twoSharp |
| `down` | 14.5-18.1 | copy of HORSE_RIDING S14 `hurryOff2` | short, the lens: the dismount seen past the horses' heads, the drop cut; the test holds horse and rider whole from the side. Not fixed this round |
| `prints` | 18.1-19.6 | copy of HORSE_RIDING S6 `stuck` | as good: low on the ground, the prints |
| `tracks` | 19.6-21.3 | copy of CAMERA_SHOTS S1 `watch` | as good on the push (one face, so no rack) |
| `rise` | 21.3-22.9 | invented: Corin rises from the tracks to Lu's stirrup; no test holds a rise from a kneel beside a rider | kept |
| `luwatch` | 22.9-24.1 | copy of CAMERA_SHOTS S14 `last` | as good to the recipe |
| `scan` | 24.1-26.4 | copy of ARM_ACTING G5 | as good: the hand over the eyes |
| `pov` | 26.4-28.2 | copy of HORSE_RIDING S6 `stuck` | as good: the banner in the dirt, low |
| `pursue` | 28.2-32.0 | lens of CAMERA_SHOTS S5 | re-marked: one face from below (lowHero) where CROWD S3 holds three; "Now we pursue" is Corin's alone |
| `horn` | 32.0-34.6 | copy of CROWD_SHOTS S3 | short, the lens: the three small and far; the test holds them close. Not fixed this round |
| `hooves` | 34.6-35.8 | copy of HORSE_RIDING V `under4` | as good: low among the hooves (the brief's high row) |
| `charge` | 35.8-38.2 | copy of HORSE_RIDING S5 `charge` | as good: the charge at the lens |
| `dirt` | 38.2-42.0 | copy of CAMERA_SHOTS S8 `inside` | as good: ground level ahead of the rank |

## Round B-42 (2026-12-17): nobody stands perfectly still

The scout's FROZEN finding: 1-12 copies still for 1-3.4 s in 13 shots (banner to dirt): the standing horses and their riders stood on one gait phase between stamps. The men are the crowd kit's (copyPose); the standing horses take clip 12's life (a stamp every 2.4-5.6 s and the walk gait running between). No story text, no timing, no camera changed (INVENTIONS I16-21).
