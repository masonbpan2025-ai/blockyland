# Clip 6 · annotated (PLAN.md row 6, I.2d; the full order, 2026-12-19)

**The text:** `clip06/STORY.md` (STORY.md I.2, from "Sorin stands on his knoll" to `ep4-zo-rules`).

**The world's clock:** clip 5's last frame is this clip's scene second 0.
- The battle's s and the Redwater clock rw are clip 5's at its END plus the scene second (`timeline.js sOf`, `rwOf`).
- The scene second is the archery kit's clock, `SEQ.clock(t)`:
  - before the cut into the slow motion, it is the film's;
  - in the slow motion it is slowed, and every figure with it;
  - after the 3-frame hit-stop it runs LAG = 3.89 s behind the film.
- The beats after the hit are written in film time and turned into scene time (`sc(t) = t - LAG`).

**The join (5-6):**
- Sorin is on the top of the knoll at SO (-48.4, -55.7), facing the ford, in the same dress and the same overcast light.
- The battle copies run on from where clip 5 left them: the last runners going west, Chu standing where its routes end.
- The drums play clip 5's strikes on, then the doubled beat, each drum with its own seed.

## Step 0 · the menu pass and the skills inventory

| Moment | Skill scene (the test it copies) | Calls |
| --- | --- | --- |
| Sorin reads as the rout runs past | clip 3's reading hold (I-2) | `G.perform` with `readKey` (the book on his palm, its point from his shoulder each frame); `openBook` with pages 100-101; the battle's copies through `AB.copyPose` |
| The archer draws, the slow flight, the hit | ARCH S2 `draw`, `slow`, `hit2` (archeryMoves.js act II: ARCH:55, :272) | `archerShotTimes` (74 m, 60 m/s), `archerShot` with `AR.createArcher(...).shooter({ stick: legR box })`; the cams `SEQ.cams.draw/loose`, `impactCam(SEQ.cams.hit)` |
| The arrow in the thigh, the stagger | ARCH's struck body | `AR.bodyBox(sorin, 'legR', { armour: .05 })` (the point at the box's front, 45% down the thigh; the kit's sink 0.1); `AR.stagger(hits)` on the body, then a hunch |
| Milo's sliding stop, the led horse | HORSE S5 (act II's stop: HORSE:191, :544-548) | `ridePath(keys, { skids: [[SKID, STOP]], groundAt: hillW })` for both horses; the lead rein from Milo's left fist to the led horse's off-side bit |
| Sorin limps and climbs on | HORSE S2 made slow (HORSE:174), with no step on the knoll | cineGait `route` at a limp (stride ≤ 0.3, hunched); `R.getOn` (the stirrup: slow by its own frames); nobody boosts him |
| The gallop away, the duck, the arrow by | HORSE S6 `hunted`, `duck`, `stuck` (HORSE:200, :550-554) | `R.duckKeys` on `mount.ride(..., { extra })`; an `arrowFlight` from the archer's place, timed to pass 0.4-0.7 m over his back and stick 5 m beyond; a decaying quiver |
| Clinging on, the wet page | the reading hold on the ride | `hands: 'left'`, the right arm by `G.perform` with `readKey`; one page laid over in 8 frames on "Retreat!" |
| Zoltan's brow, then the scowl | FACE S2 (facialActingFilm.js act II: WRY, the eyes to the front, 'resolve' 0.12 s on), CAM S14 (the tilted push-in, roll 0.21) | `faceScript` beats; his lens from below, pushing in half a metre |

## Step 2 · the shots

| # | Shot | Film s | Lens | What is seen |
| --- | --- | --- | --- | --- |
| 1 | read | 0.00-4.00 | by hand: 16 degrees round from his front toward the rout, 3.8 m, 2 m above his feet, fov 40, a slow push; fewSharp (round 02) | the book up and open, whole above the subtitles, "Page one hundred:", the rout running past behind him |
| 2 | draw | 4.00-5.23 | ARCH `draw` | the archer pulls, the lens in on his eye and arrow |
| 3 | slow | 5.23-7.00 | ARCH `loose`, fewSharp on the archer until the kit's rack (round 02) | the release again, slowed; the reserve behind him soft |
| 3b | fly | 7.00-10.00 | a three-quarter rear lens on the kit's flight (1.5 m behind the arrow, 1 m to its right; arrowCam's side lens put the arrow at the frame's edge), its look going over to Sorin from 8.3 s as it drops back behind the arrow, slowing to a stop over the last 0.4 s; `createArrowTrail` (round 02) | the arrow big over the river, the knoll ahead; Sorin in the middle as it flies on into him |
| 4 | hit2 | 10.00-10.93 | by hand from the archer's side (40 degrees, 4.6 m, hat to feet, the thigh at mid-height; impactCam on the kit's impact) | the arrow into the outer side of his thigh, the hit-stop; "OW!" at 10.09 under it |
| 5 | stagger | 10.93-12.43 | by hand, 78 degrees round from the archer's line, 4.6 m, 1.4 m up: the whole man, his hat in | he staggers back, looks down at the arrow, the book still open |
| 6 | milo | 12.43-15.23 | HORSE S5 `stop`: head-on from the track's line 9.5 m south of the stop, a little inside it, 1.5 m over the ring, fov 40 (round 02) | Milo and the led horse at his left come round the ring and slide to a stop side by side, in dust |
| 7 | mount | 15.23-20.03 | HORSE S1 `onSeat`: behind the led horse on its near side (2.1 m in, 4.8 m back, over the top), fov 52, a slow push; size pinned (round 02) | the limp, the hands on the saddle, the leg over, the seat; they start |
| 7b | go | 20.03-22.03 | a still lens 8 m outside where they are 2 s after the start and 3 m ahead of it, its look following them half way (round 02: a cut, not a swing) | the two come off the ring and down the slope at the gallop |
| 8 | away | 22.03-24.63 | `travelCam`, on their left (south), 6.4 m off and 1.2 m ahead, both horses in the picture | the gallop; he ducks; the arrow over him and into the turf |
| 9 | stuck | 24.63-26.13 | 2.2 m behind the stuck arrow and 1.4 m to its side, looking past it along the riders' way, focused on its shaft (round 02) | the arrow quivering, the two riders going away; "Wait—" |
| 10 | flee | 26.13-31.33 | `travelCam` on his RIGHT, 4.9 to 4.3 m off (a slow push) and 1.2 m ahead: the book turned to the lens, the arrow in his right thigh; Milo has dropped behind him (round 02) | one hand on the reins, the book open on his palm, the page turned |
| 11 | brow | 31.33-33.53 | Zoltan from just right of his front, 3.4 m, fov 25: his board below the picture (round 02) | the cocked brow, watching them go; "Rules?" to the bannerman |
| 12 | field | 33.53-37.23 | CROWD S1 `passAndRise` along Chu's standing front rank, then out and up (round 02) | the field Chu holds: "Chu has only one rule: win." |
| 13 | scowl | 37.23-41.73 | CAM S14: from below on his right, roll 0.21, pushing in 3.4 to 2.6 m, his crest in | the brows drop; "Remember that, if Jin ever stands up." |

(The times are from `clip06/timeline.js`; the page logs the times of the seat, the land and the hide sets.)

## Done when

- The join holds: Sorin's place, dress and light as clip 5's last frame, and no gap in the drums.
- The arrow is in the thigh at the kit's depth on the hit frame. It stays there, and "OW!" lands on that frame.
- Every move over the ground is walked: the limp's feet are planted, and the horses' hooves are on the ground in every lens (the brow hides the knoll's steps).
- The only arm moves are the ones the story names (the book up, the climb, the reins, the page). Each is looked at through its frames.
- Each face is FACIAL_ACTING's own, and no more than five are in focus.

## The meaningful sounds

- Chu's drums, all clip, from the far bank. They are clip 5's strikes run on; in the slow motion they drop out.
- The rout's bed and two runners' cries, under the read shot.
- The book flipped open (sfx-e4-bookflip).
- The bow drawn and loosed: sfx-e6-bow, its twang on the release.
- The arrow's slowed hiss over the river: sfx-e4-hiss at 0.3 of its speed.
- THWACK: sfx-e6-thwack, its onset on the hit frame.
- The gallop up and the sliding stop: sfx-e6-gallop, sfx-e6-skid.
- The climb and the saddle: sfx-e4-mount, sfx-e3d-saddle.
- The gallop away and the gallop bed: sfx-e6-gallop, sfx-ls13-gallop.
- The arrow over him and into the turf: sfx-e6-whiz, its peak on the pass.
- The wet page: sfx-e4-bookflip.
- Zoltan's horse snorting: sfx-c12-snort.

## To record (done; each a new id)

- **Voices:**
  - ep4-so3-page, ep4-so3, ep4-so4: Puck.
  - ep4-zo-rules (11.2 s, too slow) and ep4-zo-rules2 (9.12 s, the one used): Algenib.
- **SFX:** sfx-e6-bow, -thwack, -skid, -gallop, -whiz (`clip06/sfxTakes.mjs`).
- **The manifests' backups:** `EP/build-critic/clip06/round-01/manifest.before-clip06.json` and `sfx-manifest.before-clip06.json`.

## Decisions (for the record)

- **"Page one hundred:" is its own take** (ep4-so3-page), so the archer's draw can come between it and the rule.
- **Sorin climbs on by the stirrup (`getOn`), not the quick vault.** A 1.68 horse's saddle is 2.53 m up, and the stirrup needs a step of 0.49 m or more (cineRide.mountPlan). The knoll gives it: Sorin climbs on from the top's west edge, one block (1 m) above his horse's hooves (`getOn`, step 1). The stirrup is the slow, clumsy way on.
- **The arrow is a third of the way down his right leg from the hip, in its outer face** (round 02: `seatArrow` with face +x, at most 30 degrees off square, no armour on the cloth); it stays in the leg to the end (the kit runs after Sorin is posed each frame, its seat baked once at load). Seated, it stands out to his right, clear of his arm and chest.
- **The flight leaves the set west** (x < -96, where the land is the game's own, rising in humps within 40 m of the set's edge). Clip 6 adds a band along the track to the redwater place's keep and lays its ground at the banks' height (`cutVale`, through makeField's `edit`; the shared field.js is not changed): x -230..-93, from 11 m north of the track to 13 m south of it.
- **The horses stop on the knoll's first ring** (one block under the top, r 4.25-6.75), coming up its north-north-west side, round the ring southward, and away off its south-west side, west. Round 02: Sorin's horse is led at Milo's left side, its head at his knee (Milo 2 m along the track and 1 m outside it), a short rope from his fist to its bit, let go over its neck when Sorin takes the saddle. The stop is found on the top's real blocks (standY reads a column at its corner: the top is not a circle): the mounting spot on the top's blocks, both horses' hooves on the ring's. On the slope their ground is eased, never under the blocks.
- **Zoltan's sword stays up from clip 5,** so no arm move the story does not name.
- **Clip 6 plays its own run of the battle** (round 02, item 13): `RB.makePlans()` run to 70 s (clip 5 still reads `RB.battle()`, to 34 s; every second before 34 is the same). Chu's walk eases to a stop at 34 s and it stands; from battle second 28 the rout's point is [-93, -106], far north-west inside the set (it was [-70, -82], where the rout bunched behind the knoll).
- **`field` is CROWD S1's pass along Chu's standing front rank and the rise over the field** (the lead let the builder choose): from behind Zoltan the field was 100 m off and thin. The lens is north of Chu's front rank, so the fallen, the knoll and the river are beyond the host.
- **Milo drops behind Sorin over the `stuck` shot** (from 2 m ahead to 4.5 m behind, the two far off), so that in `flee` the lens on Sorin's right sees him, the book and the arrow, not Milo's back.
