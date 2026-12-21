# Clip 9 - The Pickle Cauldron and Father Galen: the skill plan

## Round B-48 (2026-12-18): Bors counts Galen's five ways, each a flash; then "He is a genius ... Keep him!" (the user: "add the explanation of the 5 ways and show how Boris strongly defend Galen ... Use some flash shots when describing the 5 ways")

Two new takes in Bors's own voice (`clips/voices.js`, Rasalgethi, as `ba-plea`): `ba-five2` (18.10 s; the first take `ba-five`, 20.6 s, had a long pause between the ways, so it was retaken rapid-fire and is unused) and `ba-genius` (10.71 s). They follow `ba-plea` and come before `ga-six`; every later mark is moved by their 29.15 s (clip 59.7 s -> 88.85 s). The clip's last shot and the end state are as they were. The ways are cut on the take's own quiet runs (ba-five2 at 2.4, 6.07, 8.7 and 12.2 s in it; `E.BTAKE`): each way's flash begins on its number's last word and lasts as long as its way is spoken.

| # | Shot | Film s (from `ba-five2` / `ba-genius` start) | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|-----|------|-------------------------------------------|-------|
| 1 | `cnt1`-`cnt5` | 0-.8, 2.4-3.5, 6.07-6.9, 8.7-9.6, 12.2-13.2 | "One:" ... "Five:" Bors counts on his fingers, still kneeling | ARM_ACTING `point` (`cineGesture.js:512`, `jab: true`, tempo 1.25: one jab a number, started .5 s before the cut so the hand is up on it), laid over the kneel (the kit's idle, B-42) through `G.perform`; lens = FACIAL S3c close-up, chest, front-right so the raised arm is in it. The hands are blocks with no finger-by-finger rig: the jab is the count | 1 |
| 2 | `way1` | .8-2.4 | grain to the common folk | ARM_ACTING G6 `give` + G7 `take` exactly as `flashes/door.js` (the farmer's basket): Galen gives a grain sack across a cart of wheat to a villager, two more wait | 2 |
| 3 | `way2` | 3.5-6.07 | the table of ministers, the seal | ARM_ACTING `putDown` as clip 19's stamp (B-35, `clip19.js:143`): Qi's seal (I18-1) from the carry down on the map, the thump on the `down` mark; two ministers (cast `qiNoble`) watch | 3 |
| 4 | `way3` | 6.9-8.7 | a farmer clasps his hand, the crowd nods | G6 `give` by both men to one point: the hands meet (a small overlap); four villagers behind nod (the head only, twice) | 2 |
| 5 | `way4` | 9.6-12.2 | envoys take his scrolls and bow | G6 `give` right and left, G7 `take`; each envoy (`EC.envoy`, green and violet) bows (lean .5, the body only) on his taking | 3 |
| 6 | `way5` | 13.2-15.45 | Galen at the camp gate drumming | DRUMMING S5 (`drummingMoves.js:50`): `DR.drummer` on his own strike list (`drumStrikes`, 96 bpm); the sound plays the same list (`RECIPES.c9Drums`, `cineDrum.playDrums`) so every stroke is on its sound | 1 |
| 7 | `way5b` | 15.45-18.25 | "every soldier fights twice as brave": the ranks roar, swords up | BODY_ACTING S2's `cheer` pose (the cast's own sword punched up: `A.posesFor(f).cheer`), blended in over 6 frames, each man .05-.16 s apart; FACIAL fury | 4 |
| 8 | `stand` | 0-3.4 (ba-genius) | "He is a genius, my lord": Bors rises and steps | the kneel's pose blended back to his stand over .9 s (as it was blended in), then cineGait `route` (three steps, feet planted) to between the throne and Galen, 1.2 m from where he knelt; `framedShot` follows him | 2 |
| 9 | `gcu` / `ghal` / `gkeep` | 3.4-6.5 / 6.5-9.9 / 9.9-10.9 | "Qi won't see his like again"; Haldor hears "you pickle your own crown"; "Keep him!" | FACIAL S3c close-ups, `fury`; no arm move the story does not name | 1 |

**Round 2 (the lead: the bare sand plain had no place in it): each flash is in a place the film already builds, in this world, in Goldport's own coordinates** (`clip09/ways.js` SITE): `way1` Goldport's plaza north side (-41, 11), houses behind; `way2` the Gilded Throne Hall's nave (5.2, 28.6), the table of ministers; `way3` the avenue west of the plaza (-64, 30), houses and the crowd behind; `way4` the hall at the dais's foot (7.2, 28.4); `way5` / `way5b` Goldport's front gate (-167.5, 32), the gate clip 9 shows at 16 s, the ranks inside it, seen from outside through the passage. The street ones by day (the gorge's light, a key each `e2Way1..5`), the hall ones in the hall's night look; for the hall ones the hall's own people and props are hidden for the shot. The clasp: both men upright (lean 0), 1.4 m apart, the hands meet at chest height. Hand-made: INVENTIONS I9-b48a..d.

**Share: 7 flash shots and 7 shots of Bors and Haldor; every gesture a skill call; 5 hand-made props.**


## Stillness fix (2026-12-17 08:30, the clips 1-9 builder): B-42, Bors no longer frozen

The jitter sweep (`build-critic/grip-sweep/jitter-ep2/JITTER.md`) found Bors still for 1.42 s in `run` (FROZEN): his kneel was KPOSE held. The kit's `idle(seed)` is now laid over the kneel (`A.idle(53, { base: KPOSE + the head up, energy: .25, kinds: ['glance'] })`, as clip12.js:167 `wallPose` lays it over the brace): he breathes and shifts his weight, kneeling still, with a glance now and then. The story, the timings and the marks are unchanged.

| Shot | Mark | Change this round |
| --- | --- | --- |
| run | as before | Bors kneels alive (the kit's idle over the kneel): FROZEN 1.42 s -> none |
| plea | as before | the same kneel, alive |
| plea2 | as before | the same kneel, alive |

## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Rule 15 (the medium row of the audit, medium cost):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| BODY_ACTING S11's grab, "an arrest" (`T/bodyActingMoves.js:376`, the beat :489-499 as clip 4 copies it: out in 4 frames, held, then held by IK), on Goldport's front gate with cast.html's luShield | "We've caught the archer" (`ha-pickle2` p1, 15.29-16.5) | yes: `arrest` (15.2-16.7; `pickle` 3.5 -> 2.8, `pickle2` 2.4 -> 1.6, the flashes at 18.3 kept): two Luvale shield men march the chained Galen in through the gate; Qi's two guards take his arms (clip09/arrest.js). The shield men walk him in (no shove: no arm move of theirs) |  |
| BODY S1 idle: Bors on Goldport's wall | "If you only want to guard Goldport, I'm enough" (`ba-plea` p1) | no | low in the audit (a hypothetical) |

**Share: 1 shot added, a copy.**

## Round B-29 (2026-12-14): the Jasper line gone; Round B-28 (scene-max): two flashes of the arrow and the two-handed lift (`EP/build-critic/scene-max/OPPS-clip09.md`)

B-29, the user: "in clip 9 remove the Jasper dead line, and change the later line to we caught the ambush archer". `ha-pickle` is now the new take `ha-pickle2` (13.14 s): "Boil the sea brine! We've caught the archer from the ambush. You shot straight for my heart, scholar..." (`clips/voices.js`: a new id and direction, gloating). "You shot" is 1.7 s sooner in it and the tail 1.1 s longer, so `pickle` is 3.5 s (was 5.2) and `pickle3` 6.7 s (was 5.6); everything after `pickle3` is 0.6 s sooner. Length 59.7 s (was 60.3). The join to clip 8 (the first shots, Haldor crowned) is as it was.

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| ARCHERY S2 `slow` and `hit2` (`T/archeryStory.js:35-36`), as clip 7 calls them (`clip07.js:157-210`: `createArcher`, `archerShot` with its shooter and stick), CAMERA S12 flashes | "You shot straight for my heart" (18.23 s) | yes: `loose7` (18.3-18.8) the slow shot from 1.2 s in, the arrow off the string with its trail; `hit7` (18.8-19.3) the kit's hit lens with `impactCam`, the arrow into the buckle and the `unseat` back (`clip09/arrow.js`, `clip09/arrowTimes.js`; Jura's gorge and clip 7's pocket built into this world) | |
| BODY_ACTING VI two-handed lift (`T/bodyActingMoves.js:424-430`, beat :455) into SWORD_FIGHT IV's overhead (`kit.cut('overhead')`) | "Smash the chains!" (`cutin`, the blade on the chain at 50.05) | yes: low in both hands, the lift (top 5 frames), straight down on the chain between Galen's wrists; the insert above the chain (the blade came down through its lens) is now BODY VI's lens (`T/bodyActingMoves.js:553`: knee height, fov 48, the weapon inside) from his front-left (from his left the lifted arm hid his face) with `impactCam` | |

| # | Shot | Film s | Mark |
|---|------|--------|------|
| 7 | `loose7` | 18.30-18.80 | ARCHERY S2 `slow` (copy of clip 7's calls, the test's lens) |
| 8 | `hit7` | 18.80-19.30 | ARCHERY S2 `hit2` + CAMERA S10 `impactCam` |
| 17 | `cutin` | 49.70-51.00 | BODY VI's lift lens + SWORD IV overhead (was an invented insert above the chain) |

**Share: 2 shots added, both copies; 1 shot changed from invented to a copy (cutin).**

## Round B-23 (2026-12-14): Haldor crowned

Haldor is castIndex.js `haldorCrowned` (his own look and Xander's crooked crown, as clip 8's `crown` sets it on his head) from the first shot, through the leap and the chain cut. Nothing else changes: the lines, the timings and the lenses are the skills-fix round's below.

## Round skills-fix (group B, 2026-12-14): every lens, the leap and the sword from their skill scenes (the user's B-21; `EP/build-critic/skills-audit/group-B/AUDIT.md`, clip 9)

`T/` = `src/cinema/skillTests/`. Sharp: how many faces the lens holds sharp (1 = the look rig on its subject's eyes; 2 = `twoSharp`; 3-5 = `fewSharp`; deep = f/8 `deepLens`). Every hold is pushed (`pushIn`: 8 % a second on a close-up, 2-6 % on a wider shot); every lens is `frameFor` / `framedShot` solved on the figures as they stand at the beat (as clips 12 and 16, `clip16.js:482-498`). Times unchanged (60.3 s); no sound cue moved (the leap's feet cue at E.LEAP - .4 covers the new 14-frame flight). Haldor's sword is the cast's golden sword (B-10; the lead's call), taken from `castIndex.js` `haldorArmour` and posed by the sword kit as before (`swordKit`, `standCut`).

| # | Shot | Film s | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 1 | `wide` | 0-5.4 | Galen hauled in; the chef, the throne | the hall from its south-west corner, high (`frameFor` on the three), pushed 2 % | 3 |
| 2 | `chef` | 5.4-8.4 | the chef at his cauldron | `frameFor` close-up (FACIAL S5, `T/facialActingFilm.js:290-292`: every face its own) | 1 |
| 3 | `buckle` | 8.4-10.6 | Haldor admires the dent | close-up, front-left | 1 |
| 4 | `wince` | 10.6-12.4 | Galen winces | close-up | 1 |
| 5 | `pickle` | 12.4-17.6 | `ha-pickle` | close-up | 1 |
| 6 | `pickle2` | 17.6-20.8 | Galen, Bors and the guards hear it | from the throne, high; `fewSharp` behind 4 | 4 |
| 7 | `pickle3` | 20.8-26.6 | Haldor | close-up | 1 |
| 8 | `plea` | 26.6-32.6 | Bors kneels | close-up, front-right | 1 |
| 9 | `plea2` | 32.6-39.2 | `ba-plea`, Galen beside him | FACIAL S6's pair two-shot (`T/facialActingFilm.js:306-309`) by `frameFor` (Bors with Galen in it), `twoSharp` | 2 |
| 10 | `six` | 39.2-45.0 | `ga-six` | close-up, front | 1 |
| 11 | `twitch` | 45.0-46.9 | the twitch | close-up | 1 |
| 12 | `laugh` | 46.9-48.8 | `ha-father`; he leaps the throne's arm | BODY_ACTING S4 `A.leap` (`T/bodyActingMoves.js:229`, `cineActing.js:1168`): 5 frames' crouch out of the seat, 14 in the air arched (leapArch), the pitch into, over and onto; `A.landing`'s crouch, skid and rise into his run. The lens holds the whole arc: `framedShot` keys seated, at the top (there at the take-off), landed | 1 |
| 13 | `run` | 48.8-50.3 | down the steps to Galen | `framedShot` on him to Galen; `fewSharp` on the two | 2 |
| 14 | `cutin` | 50.3-51.6 | the blade through the chain | the insert as it was, with `impactCam` on the blow (CAMERA_SHOTS S10, `T/cameraShotsFight.js:211-213`) | - |
| 15 | `cut` | 51.6-53.4 | the chain falls | the two from the side, `impactCam` on the blow, `twoSharp` | 2 |
| 16 | `pm` | 53.4-57.3 | "my Prime Minister" | the two from the north-west (his face), `twoSharp` | 2 |
| 17 | `soup` | 57.3-60.3 | `ch-soup` | the chef's close-up, pushed 8 % | 1 |

## Round 06 (2026-12-15, the lead's parity round): every shot's canonical mark; the arrest's spacing and lens; the glare in `run`

The close-ups' lens is FACIAL S3's (fov 27 at the face: `facialActingFilm.js:283-290`). `arrest`: BODY S11's picture is two figures, the grab and the face clear (`bodyActingMoves.js:376-499`); the guards now stand 1.4 m either side of his mark (was 1.1) and the lens is higher and a metre farther at fov 36, so each hand and head stands apart. `run`: its look's bloom lowered (strength .1, threshold 1.15) after the scout's GLARE on guard0's face at the left edge (8 % near-white, the brazier's glow). Marks:

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `wide` | 0-5.4 | Galen hauled in; the chef, the throne | lens of CAMERA_SHOTS S1 `watch` (the hall from its corner, high, pushed) | lens |
| 2 | `chef` | 5.4-8.4 | the chef at his cauldron | copy of FACIAL_ACTING S3c (close-up) | copy |
| 3 | `buckle` | 8.4-10.6 | Haldor admires the dent | copy of FACIAL_ACTING S3c | copy |
| 4 | `wince` | 10.6-12.4 | Galen winces | copy of FACIAL_ACTING S3b | copy |
| 5 | `pickle` | 12.4-15.2 | `ha-pickle2` | copy of FACIAL_ACTING S3c | copy |
| 6 | `arrest` | 15.2-16.7 | Luvale's shield men march Galen in; Qi's guards take his arms | copy of BODY_ACTING S11 (the grab, as clip 4 copied it; the lens is the picture of the test) | copy |
| 7 | `pickle2` | 16.7-18.3 | Galen, Bors and the guards hear it | lens of FACIAL_ACTING S5 (the council seen from above, `fewSharp`) | lens |
| 8 | `loose7` | 18.3-18.8 | the arrow, flash | copy of ARCHERY S2 `slow` | copy |
| 9 | `hit7` | 18.8-19.3 | the arrow's hit, flash | copy of ARCHERY S2 `hit2` and CAMERA_SHOTS S10 | copy |
| 10 | `pickle3` | 19.3-26.0 | Haldor | copy of FACIAL_ACTING S3c | copy |
| 11 | `plea` | 26.0-32.0 | Bors kneels | copy of FACIAL_ACTING S3c | copy |
| 12 | `plea2` | 32.0-38.6 | `ba-plea`, Galen beside him | copy of FACIAL_ACTING S6 | copy |
| 13 | `six` | 38.6-44.4 | `ga-six` | copy of FACIAL_ACTING S3c | copy |
| 14 | `twitch` | 44.4-46.3 | the twitch | copy of FACIAL_ACTING S3c | copy |
| 15 | `laugh` | 46.3-48.2 | `ha-father`; the leap | copy of BODY_ACTING S4 | copy |
| 16 | `run` | 48.2-49.7 | down the steps to Galen | lens of CAMERA_SHOTS S7 (framedShot on a runner, `fewSharp` on the two) | lens |
| 17 | `cutin` | 49.7-51.0 | the blade through the chain | lens of CAMERA_SHOTS S10 (`impactCam` on the blow); the cut itself is SWORD_FIGHT's level cut (`standCut`) | lens |
| 18 | `cut` | 51.0-52.8 | the chain falls | lens of CAMERA_SHOTS S10 (the two from the side, `impactCam`, `twoSharp`) | lens |
| 19 | `pm` | 52.8-56.7 | "my Prime Minister" | lens of FACIAL_ACTING S6 (the two, `twoSharp`) | lens |
| 20 | `soup` | 56.7-59.7 | `ch-soup` | copy of FACIAL_ACTING S3c | copy |
