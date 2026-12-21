# Clip 21, annotated: how do we lead this broken world? (IV.4, the war room, 38.0 s)

- **The beat:** `../../STORY.md` IV.4 (the war room: Haldor humbled, the pointer handed over; Galen sets Jin, Qin and Chu down on the map and points at the small realms huddled round them).
- **The plan:** the PLAN comment in `timeline.js` (2026-12-11). This file holds the skills fix's round (B-21).
- **Files:** `../clip21.js`, `timeline.js`, `sets.js`, `helmet.js` (not changed), `sound.js`; page `broken-blocks-ep2-clip21.html`; bundle `theater_mode_clips/theater21`.

## Round B-41 (2026-12-17, the coordinator; NOTES B-41): the gate flash at Goldport's own gate, no Luvale there

`fG` (1.8-2.1 s), the shared flash `flashes/routs.js` `gate`, follows clip 17's new `back` (STORY III.7 as rewritten for B-41: the war was lost at Chariot Hill, on Luvale's land, and nobody of Luvale's is at Goldport). It was Haldor on a pocket of sand with two of Luvale's riders on his heels; now he gallops in through Goldport's own front gate (`buildGoldport`'s, the same gate as clip 17's, raised in this clip's world on the 'qi' place), arrows in his shield and cape, seen by clip 17's last lens of it (backBeside: a travelCam 9 m ahead of him on his left, fov 34) as he comes in past the towers; through the opening behind him the ragged remains of the two hosts run in on foot for home, four of Qi's and two of Sorrel's (the cast's swordsmen and soldiers, weapons thrown down, feet planted by cineGait, fear), 15-25 m back. The flash's light key `e2GateFlash` is the gate's day (clip 17's e2Gate). The flash's sound: Haldor's hooves on the stone road as before (`sfx-c20-hooves`, -8 dB), and under them, for the arrow's thud that had said someone shot at Qi's own gate, the remains' running feet (`sfx-c15r3-feet` from 1.5 s, -12 dB, clip 17's `back` recording), the coordinator's call. No story change.

## Round C-21 (2026-12-16, the coordinator): the repeated realms caption is gone

- Clip 20 now shows Jin's, Qin's and Chu's rulers first, under Galen's "every realm under heaven will know Qi is faithless", with the caption "Jin · Qin · Chu  /  晋 · 秦 · 楚"; clip 21's "Jin · Qin · Chu, the giant realms  /  晋 · 秦 · 楚" (from fJin, 22.33-25.13) named them a second time, and a caption is on first sight (STORY_CONSISTENCY rule 16). `LABELS` in `../clip21.js` is now empty; nothing else moved: the three flashes (fJin, fQin, fChu), Galen's markers and his line ("Look at Jin, Qin, and Chu, my lord. They are giants...") stand as they were, so the giants are still named as giants. CONTINUITY section 7: the row "21 fJin (to mk4)" says "moved to clip 20", and clip 20's row notes the removal.
- Not touched: `../pockets/clip21giants.js` (the pocket kit's own trial story, not part of this clip's bundle) still holds the old caption in its `LABELS`.

## Round B-37 (2026-12-15/16): Haldor's and Galen's bodies inside each other (NOTES B-37; film/README.md "Leave a safe distance on every planned path", "Every reach toward another person, too")

The user, on `pass` at 0:19 (words as given): "clip 21: Galen and Haldor's bodies are too close to each other and their arms got into the other person's body, violating the planning safe space room to avoid collision rule in the guideline". Probe: `clip21/probe37.mjs` (every visible mesh of each figure as an oriented box, a bent arm as its 12 slices' boxes; two parts sampled every 5 cm against each other; `--props` adds the helmet and the pointer; `--dump` prints the boxes); the figures' reach: `clip21/ptr37.mjs`; frames: `clip21/frames37.mjs`. Everything is under `EP/build-critic/clip21/b37/` (`before/`, `sheets/`, the logs).

**What was wrong.** The two stood 1.0 m apart (hall x -3.0 and -2.0, z 9.55). Haldor's armour (the pauldron reaches .565 m from his middle) and Galen's robe (.535 m) are 1.1 m wide with the arms hanging, so Haldor's left arm was inside Galen's right arm in every frame, from t = 0 to the last, not only in `pass`: 191 of 191 probe times, 0-38 s, 0 cm apart (the first probe counted the bent arms as straight boxes: it was repeated with the skinned arms, `pass` window: 51 of 51 times inside, 16.5-21.5 s). The hand-over made it worse: both fists were .3 m apart along a pointer held straight forward, so the two forearms crossed.

**What moved (marks, camera, the prop's place and one carry key; no arm was bent or shortened; every arm move is the kit's call as before).**

| What | Before (hall x, z) | After | Why |
|---|---|---|---|
| Haldor's mark (yaw south) | -3.0, 9.55 | **-3.65, 9.35** | 1.65 m between the two: the arm edges (1.1 m of the two bodies with arms hanging) .5 m apart at rest, the rule's body-to-body distance at an end mark. z .2 m further back (the sweep, below): the helmet on the table's corner was in his breastplate |
| Galen's mark | -2.0, 9.55 | -2.0, 9.55 | kept: the markers on the map and the point at the pins are reached from here (his arm moves are exactly as before) |
| the pointer on the table | centre -2.2, butt -2.7, z 9.95 | centre -2.5, butt -3.0, z 9.95 | where Haldor's left hand falls on it from the new mark; its butt .2 m from the helmet's south corner (x -3.22, z 9.88) and the cheek guard, not touching them (the first try, .45 m west, lay against the helmet) |
| Haldor's carry key (`CARRY_H`, new) | `CARRY` [.02, -.5, .5]: the fist low in front of him (y 6.85) | [.5, -.2, .3]: the fist out to the east, y 7.07-7.10 | from the new mark "in front of him" is where the helmet lies (relief x -3.75..-2.95, z 9.88..10.7, up to y 7.56): the old key's fist (-3.3, 6.85, 10.05) is inside it, and its rod was 10 cm under the table top. Now the fist carries the pointer east of the helmet, 12 cm over the top, its tip on the map (y 6.94-6.99, the top is 6.95) |
| the hand-over (`give` / `take`) | the pointer held straight forward; Haldor's fist at (-2.5, 7.3, 9.82), Galen's .3 m further along it | the pointer across the gap, pointing east and a little forward (`DIR_X` = .97, -.05, .25): Haldor's fist at (-2.9, 7.3, 9.9), Galen's .5 m further along it (`SEP`), at (-2.415, 7.275, 10.025); the pointer's butt .15 m behind Haldor's fist | both arms reach forward, roughly parallel and .5 m apart at the fists, so neither arm crosses the other's body; Galen's grip then slides to the butt over .9 s (was .43 s) as the longer start needs |
| the pointer declares its holder | nothing (the scout listed it as "not checked as held") | `userData.heldBy` each frame: none on the table, Haldor's left fist to the take, then Galen's right | the scout's GRIP now measures it every frame: clean |
| `pass` lens | `facing` from the pair's middle (-2.5, 9.55) to the old lens (-1.4, 12.3); `also` the pointer's old spot | the same lens recipe (CAMERA S1 `watch` two-shot, size 1.1, 9% a second, both heads inside, `twoSharp`); the middle `PAIR_C` is (-2.825, 9.45), `also` (-2.65, TOP, 9.95) | the lens stays on the same side of the room and keeps both faces and both fists in the frame |
| `wide`, `wide2`, `mk`..`mk4`, `pt` | `facing` from the old middle | `facing` from `PAIR_C` | the same lenses on the same side; the frame fits the wider pair by itself (frameFor) |
| `hal`, `gl`, `hal2`, `ga1`, `hl` | unchanged | unchanged | one face each; Haldor stands further west, so Galen no longer sits behind his shoulder in Haldor's close-ups |
| the envoys' banners (`clip21/memories.js`) | the group hung `position.y = -.5` in the HAND's frame; the film turns an 'upright' prop about the fist each frame, so the pole stood 39-40 cm off the fist | the group's origin is the fist, `tilt .06` (clip 20's B-36 banners) | the scout's new GRIP finding on env0-env2 (8.43 s): now clean |

The room's dressing is as it was (the map table, the helmet, the lamps, the door); nothing in clip 19, 20 or the shared set files was touched (`clip21/sets.js` and `helmet.js` are as they were; clips 22, 23, 25, 26 import the helmet's pose).

**Round B-37, second part (2026-12-16, the coordinator: "the user has asked that nothing go through anything").**
- **The helmet moved: `HELMET_AT` in `clip21/helmet.js` is now [-3.38, 10.7], was [-3.38, 10.3] (.4 m south; yaw and pose as they were).** Why south and why .4: probed on the delivered bundle with the helmet shifted in the page (`probe37.mjs --shift=dx,dz;...`, 47 times 0-33 s, Haldor, Galen, the pointer and the three markers against the helmet's boxes): .3 south left Haldor's head 7.4 cm from it (<10); .4 south 13.9 cm; east shifts ran the carried rod (x -2.8) into the helmet's east tip (0-1 cm at .1-.2 east) and Haldor's forearm to 3.5-4 cm of it; .1 west was 4 cm for Haldor. On the rebuilt bundle (every .1 s 16.5-21.5, every .2 s 22-25, and 0, 5, 12, 25, 33 s): Haldor to the helmet **13.2 cm at the nearest (17.4 s, his head)**, no part of Haldor or Galen inside it at any time; the pointer 9.4 cm (19.0 s, the rod swinging from south to east in the hand-over); Galen over 30 cm (63 cm in the study); the Chu marker 44 cm. The helmet is still on the table (its west crest hangs .22 m over the west edge, as it did).
- **Galen's pointer tip rests on the map.** In the carry (from 20.5 s, eased in by 21.5 s, never while he points) the rod is tilted about his fist so its tip's centre is 2.2 cm over the table's top: the cap, 3 cm square, then lies on the map's face (4 mm over the top), and the rest of the rod is above it. A floor stops the tip going lower than that at any time. The rod's lowest point on the built bundle: 6.96 over the whole carry (the map's face is at 6.954); before, the tip was up to 7 cm under the top (6.88). While he points the tip is on the pins as before (7.02-7.03).
- Other props found by the same sweep (the probe now counts the helmet, the pointer and the markers as bodies): the three markers overlap each other by 2-3 cm in his left fist while he draws them out of his belt (21.4-23.4 s) and sit in his hip box there (B-21's pickUp at the belt, not changed); the Chu marker (emerald) lands 0-2 cm on the carried rod (23.8-24.1 s; the same before the tip change: 2 cm deep, now 0). Not changed.
- Clips 22, 23, 25, 26 and the giants' pocket take the new pose from `layHelmet`. Read, not changed: clip 22 and 23 have Haldor at (-3.25, 9.55) behind the helmet (clearer than before); clip 23's Haldor walks east along z 9.55-9.6 (clear); clip 25's Galen stands at (-3.0, 9.55) (clearer); **clip 26's Haldor stands at (-3.38, 9.55) to grab the helmet with both hands: its middle (HC, derived from layHelmet) is now 1.15 m from his mark, was .75 m, with the table's rim at z 9.8: the clip 26 builder must check that reach (a lean over the table, or the mark).**

**Distances measured** (`probe37.mjs` on the built bundle, between Haldor's and Galen's nearest parts):
- before (the 03:16 picture build, `pass` window 16.5-21.5 s, every .1 s): 0 cm at every time (part of one inside the other);
- after, the delivered bundle (stamp 2026-12-16T05:12:02Z), every .1 s from 16.5 to 21.5 s and at 0, 5, 12, 25 and 33 s: **no part of either inside the other**; at rest (arms hanging) 57-58 cm; Haldor's forearm out to the pointer and in the carry (17.3-19.0 s): 18-25 cm (**the nearest in the whole clip: 17.8 cm at 17.7 s**, his forearm to Galen's right upper arm); at the hand-over (19.8-20.3 s) 20-24 cm (20 cm at 20.0-20.1); fist to fist .5 m of the pointer between them (the fists' boxes are .22 m: .28 m between them);
- the whole clip, every .2 s plus every .1 s in 16.5-21.5 (217 times), every pair of people in the cast, on the bundle one step before the last (the carry key 8 cm lower): "no part inside another figure"; outside 16.5-21.5 s Haldor and Galen are 48 cm or more apart (23.6 s);
- reach, from the rig (the arm's straight length is .83 m, Galen's .82): Haldor's fist 0.63 m = 76% at the pick-up (17.6 s), 62% in the carry (18.0-18.8 s), 0.46 m = 55% at the hand-over (19.9 s); Galen's 0.41 m = 50% at the hand-over, 60-61% in his carry, 88% at the point (34.5 s) as before. No arm is at full stretch where it meets the other;
- the pointer is in a fist on every frame (it is laid through the fist each frame, and the scout's GRIP measures it now): on the table until Haldor's grab at 17.6 s, in his left fist to the take, in Galen's right fist after. It never floats.

**The sweep** (every shot where two people are near; frames every 3-5 frames, looked at; the probe over every pair of the cast; the scout's one frame a shot): sheets in `EP/build-critic/clip21/b37/sheets/`.

| Where | Found | Done |
|---|---|---|
| `pass`, `mk`..`mk4`, `pt`, `wide`, `wide2`, close-ups: Haldor and Galen | arms inside each other in all 38 s (the cause above) | marks, as above |
| the helmet on the table's corner (clip 21/22/23/25/26's shared `helmet.js` pose) and Haldor | from his first new mark (z 9.55) his leaning breastplate, bowed head and carrying arm were 7-21 cm inside the helmet's boxes in nearly every frame, the fist of the new hand-over and the pointer's butt against it | Haldor 0.2 m further back; the pointer, the carry and the hand-over east of the helmet (table above). Now none at rest; his head dips 1-8 cm into the helmet's crown box and his pauldron 1-7 cm into the relief box at 17.1-17.8 s as he leans for the pointer, and the pauldron touches it (1 cm) at 19.3-20.1 s. The boxes are loose and the helmet is between the lens and the contact (the frames show nothing through); the pose is shared with clips 22, 23, 25, 26, so it was not moved. **Open for the coordinator:** moving the helmet east or south by .3 m in `helmet.js` would clear it, and then clips 22, 23, 25, 26 need the same |
| `fJin` (George and Tusker of Jin) | 46.8 cm at the nearest (Tusker's left arm to George's right hand), nothing inside | none: the CROWD test's own marks for a ruler and his aide, over .1 m, no path |
| `fChu`, `chuKing` (Vira and her two) | 98 cm at the nearest | none |
| `envoys` (three riders) | lanes 1.5 m apart in z (clip 20's `gate1`), the horses overlap only in the side-on lens, not in the world; the scout's GRIP: banners 39-40 cm off the fists | banners fixed (table above) |
| `fR`, `fG`, `deeds`, `fQin` | one person, or runners apart | none |
| the pointer under the table's top | Haldor's carry (17.6-19.0 s) held the rod 10 cm under the top | his carry key raised (above). Galen's carry (20.4-33 s) keeps the tip on the map (0-7 cm below its top): a tip resting on the map, unchanged |
| the rod's butt in Haldor's own forearm | while the rod turns from east to south in his grab (17.3-18.2 s) its butt lies along his forearm, up to 7 cm into the box | unchanged: his own arm's box, the kit's grab, a second long |

**Marks of the changed shots.**

| shot | film s | Mark | What changed |
|---|---|---|---|
| `pass` | 16.9-21.4 | copy of ARM_ACTING G7 (pickUp, give, take; the hand-over), lens of CAMERA_SHOTS S1 `watch` two-shot | the marks, the carry key and the pointer's place as in the table; the arm calls are the same kit calls (`pickUp`, `give`, `take`) |
| `wide`, `wide2` | 0-1.5, 2.1-4.2 | as Round P (CAMERA `crowd`'s crane) | Haldor's mark |
| `mk`, `mk2`-`mk4` | 21.4-25.3 | as Round P (ARM_ACTING G7) | Haldor's mark; the lens's side the same |
| `pt` | 33.0-38.0 | as Round P (ARM_ACTING G4) | Haldor's mark; the lens's side the same |
| `hal`, `gl`, `hal2`, `ga1`, `hl` | | as Round P (CAMERA S14 `last`, level) | Haldor's mark only |
| `envoys` | 7.9-9.0 | as Round P (HORSE S4 canter lens) | the banners' origin only |

**The scout, 2026-12-16 01:19 on the delivered bundle (stamp 2026-12-16T05:49:33Z, after the helmet and tip changes):** clean (no GRIP, no INTO, the play check passed; its first run, at 01:04 with five other page loads on the machine, read PLAY "the clock did not move in 15 s" and nothing else, and was rerun alone). The 00:19 scout of the bundle before (stamp 05:12:02Z) was clean too. Frames looked at after the last build: `b37/sheets/pass-helmet.jpg` (pass, 17.6-21.0 s), `b37/sheets/galen-helmet.jpg` (the close-ups and Galen pointing at 34.5 and 35.5 s), the scout's mk4 frame (the tip on the map). Its notes list only the messenger's scroll, Galen's three markers and the deeds as things in a fist that do not declare a holder (not changed; the pointer, which it listed at 19.17 s, now declares).

## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip21.md`)

`T/` = `src/cinema/skillTests/`. 38.0 s, as before; 12 shots: `wide` (4.2 s) is now `wide` 1.5, `fR` 0.3, `fG` 0.3 and `wide2` 2.1 (one lens). No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA_SHOTS S12 flash montage (`T/cameraShotsStory.js:74-77`) | "Two wars burned our gold" | yes, `fR`, `fG` |  |
| (row 1's other flashes: the deeds slapped down, envoys riding in) | "one strip of dirt", "half the realms to our door" | no | not this round; the two routs are built once for clips 18 and 21 |
| ARM_ACTING G7 (hand over) | the messenger's report | no | low row; arms at rest unless the story names the hands |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `wide` | 0-1.5 | invented (framedShot keys, as round B-21); its second key at `hal`'s start, so `wide2` goes on with it |
| 2 | `fR` | 1.5-1.8 | copy of CAMERA_SHOTS S12 (9 frames) on CROWD_SHOTS S6 `rushOne` (`T/crowdShotsFilm.js:335-336`): Longspoon's rout (`clips/flashes/routs.js`, shared with clip 18) |
| 3 | `fG` | 1.8-2.1 | copy of CAMERA_SHOTS S12 on clip 17's `back` lens and HORSE_RIDING S6's duck: the gallop for the gate, arrows in his shield |
| 4 | `wide2` | 2.1-4.2 | invented (wide's lens) |
| 5 | `hal` | 4.2-8.8 | copy (as round B-21) |
| 6 | `gl` | 8.8-11.6 | copy (as round B-21) |
| 7 | `hal2` | 11.6-16.9 | copy (as round B-21) |
| 8 | `pass` | 16.9-21.4 | copy (as round B-21) |
| 9 | `mk` | 21.4-25.3 | copy (as round B-21: ARM S5) |
| 10 | `ga1` | 25.3-30.0 | copy (as round B-21) |
| 11 | `hl` | 30.0-33.0 | copy (as round B-21) |
| 12 | `pt` | 33.0-38.0 | copy (as round B-21: ARM S1 `G.point`) |

**Share:** 10 of 12 shots copy a test scene (before: 8 of 9). `wide` and `wide2` are framedShot keys only.

**B-28 follow-up (2026-12-14):** the flashes `fR`, `fG` set each pocket's own light key (I21-B28); their sky was already day here.

## Round B-21 of the group C skills fixer (2026-12-14): G.point, the three G.putDown on the clack frames, every lens from the camera kit

The audit: `EP/build-critic/skills-audit/group-C/AUDIT.md` (clip 21). Sheets: `EP/build-critic/clip21/skills-fix/`. The table frames are turned toward the side the old lenses stood on (south, across the map) and stand at their heights over the floor (2.0, 2.7, 2.3 m).

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|
| 1 | `wide` | 0.0-4.2 | the war room; the messenger at the door | framedShot, crowdHold, from the old corner, a key at each end (cameraShotsFilm.js:326-333) | 2 (Haldor, Galen) |
| 2 | `hal` `hal2` `hl` | 4.2-8.8, 11.6-16.9, 30.0-33.0 | Haldor humbled; "I finally get it, Prime Minister Galen" | CAMERA `last` close-up (cameraShotsFilm.js:379), frontLeft, x -.32, push .08 | 1 |
| 3 | `gl` `ga1` | 8.8-11.6, 25.3-30.0 | Galen | as 2, frontRight, headroom .2 | 1 |
| 4 | `pass` | 16.9-21.4 | "Tell me, how do we actually lead this broken world?": the pointer handed over (pickUp, give, take, kept) | CAMERA `watch` two-shot (cameraShotsFilm.js:347), 1.1 growing 9% a second, both heads inside; twoSharp (cameraShotsFight.js:210) | 2 |
| 5 | `mk` | 21.4-25.3 | "Look at Jin, Qin and Chu": the three markers down, each on its clack (frames 670, 695, 716) | ARM_ACTING S5 (armActingMoves.js:116-119): `G.pickUp` takes the three out of his belt at E.LEFT, then three `G.putDown` chained (`rest: false`, the next `from` where the hand is), each `down` mark on its clack (a warning in the page if not); the lens as 4 at .62, the spots inside (`also`) | 2 |
| 6 | `pt` | 33.0-38.0 | "every neighbor unites out of fear to block them": the pointer at the pins | ARM_ACTING S1 `G.point` (armActingMoves.js:100-101, Ilsa's call: extend .72), hold 46, lean .08, chained from and back to his carry; the rod laid from his fist to the pins; the lens as 5, the pins inside | 2 |

Kept: pickUp/give/take of the pointer, the markers 0.6 m from the fist on, the clack frames, B-02, `clip21/helmet.js`, 38 s, every sound (the belt's silk at E.LEFT + .3 is the pickUp's reach).

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `wide` | 0.0-1.5 | copy of CAMERA_SHOTS `crowd` | was invented (framedShot keys); now the crowd test's crane (truck up and along, here a room's .2 m/s) over the same framing |
| `fR` | 1.5-1.8 | copy of CAMERA_SHOTS S12 | B-28's flash, kept (Longspoon's rout, clips/flashes/routs.js) |
| `fG` | 1.8-2.1 | copy of CAMERA_SHOTS S12 | B-28's flash, kept (the gallop for the gate) |
| `wide2` | 2.1-4.2 | lens of CAMERA_SHOTS `crowd` | wide's crane on after the flashes |
| `hal` | 4.2-6.8 | copy of CAMERA_SHOTS S14 `last` | as round B-21; ends at 6.8 for the memories |
| `deeds` | 6.8-7.9 | copy of ARM_ACTING G7 | the pocket kit (held row): on "one strip of dirt" Haldor, helmeted as at Kestrel, slams the deeds on the peace altar (G.putDown, the slap on "dirt" at 7.6); clip 20's slam in a Kestrel pocket 1.5 km from Goldport, Kestrel's light |
| `envoys` | 7.9-9.0 | copy of HORSE_RIDING S4 `canter` | the pocket kit (held row): on "brought half the realms" the three envoys in their realms' colours ride up Goldport's west road for the gate under their banners; clip 20's gate1 lens, the gate's light |
| `gl` | 9.0-11.6 | copy of CAMERA_SHOTS S14 `last` | as round B-21; starts at 9.0 |
| `hal2` | 11.6-16.9 | copy of CAMERA_SHOTS S14 `last` | as round B-21 |
| `pass` | 16.9-21.4 | copy of ARM_ACTING G7 | as round B-21 (pickUp, give, take; CAMERA S1 watch's two-shot) |
| `mk` | 21.4-22.33 | copy of ARM_ACTING G7 | as round B-21 (G.putDown on each clack); the lens on through mk2-mk4 |
| `fJin` | 22.33-22.63 | copy of CAMERA_SHOTS S12 | the pocket kit: on "Jin" (the marker's clack), Jin's ruler before his host (CROWD A3 standThree, 9 frames, pushed 30% a second) |
| `mk2` | 22.63-23.17 | copy of ARM_ACTING G7 | the map again: Qin's marker coming down |
| `fQin` | 23.17-23.47 | copy of CAMERA_SHOTS S12 | the pocket kit: on "Qin", Qin's ruler's face (CROWD A2 standFace) |
| `mk3` | 23.47-23.87 | copy of ARM_ACTING G7 | the map again: Chu's marker coming down |
| `fChu` | 23.87-24.17 | copy of CAMERA_SHOTS S12 | the pocket kit: on "Chu", Chu's crowned queen and her two from the waist |
| `mk4` | 24.17-25.3 | copy of ARM_ACTING G7 | the three markers on the map (no caption since 2026-12-16) |
| `ga1` | 25.3-30.0 | copy of CAMERA_SHOTS S14 `last` | as round B-21 |
| `hl` | 30.0-32.0 | copy of CAMERA_SHOTS S14 `last` | as round B-21; ends at 32.0 |
| `chuKing` | 32.0-33.0 | copy of CROWD_SHOTS S3 | the pocket kit (held row): on "ignore the Emperor", Chu's queen who crowned herself King before her host, her two beside her (clip 1's chuThree; CROWD A3 standThree) |
| `pt` | 33.0-38.0 | copy of ARM_ACTING G4 | as round B-21 (G.point at the pins) |
