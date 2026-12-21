# Clip 12, round 01: III.3, the two hosts at Longspoon (as planned and as built)

- **The story:** `STORY.md` beside this file (III.3 word for word, and what its text names).
- **The build:** `outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/clip12/round-01/BUILD.md` (the skills' inventory, the battle plan, "If I stop now").
- **The battle:** `battle.js` beside this file: one battle for clips 12-16, played once by `cineArmyBattle.js`. Clip 12 is all before its time 0 (Qi's first drum), so every man stands where the plan has him at its start. From above: `.../clip12/round-01/builder/battle-from-above-01.png` (its first panel is this clip).
- **Length:** 40.1 s at 30 fps (1203 frames). No title, no end card, no fade at either end (it joins clip 11 and clip 13).
- **Place:** Longspoon (`S/sets.js` `buildLongspoon`, CONTINUITY §2.6 with its note of 2026-12-12), the game's land, sky and fog. Own metres: x east, z south, the ground at y 3 (figures stand at 4).
- **Light:** CINEMATIC_LOOK `natural`, day: dawn, a low warm sun from the east-south-east, the game's fog as the mist (near 34 m, far 250 m). No glare; exposure 0.96.

## Read first

1. **No arm move the story does not name.** It names two: Haldor polishes his buckle (his left hand), Haldor raises his golden sword (his right). Everyone else's arms carry what cast.html gives them: boards braced low on the wall (a stance, held), bows low with an arrow nocked (held), swords and reins as the kits carry them.
2. **A banner is in a man's hand, always.** Qi's 34 banners are props of bearer templates (`battle.js` `isBearer`).
3. **Luvale makes no sound** (the story's SFX line). Its shots are carried by the valley (wind, drips) and by Qi's host heard far across the plain.
4. **Few wides, short and moving:** two (each host once, a `passAndRise`), each followed by a hard cut to its few.
5. **At most five in focus,** by the lens only (`fewSharp`, `deepLens`).

## Round G-1 (2026-12-16, the coordinator; the grip sweep's INTO in `faces` and `rabbit`): the wall's three stand apart

- **The finding:** `faces` 5.0-5.5 and 6.1-6.7 s, `rabbit` 31.3-32.2 s: wall0's fist and sword 7-9 cm inside wall1's pelvis and shin. The formation's marks (`luW1:2..4`) stand the three .9 and 1.03 m apart along the wall (z); a braced man's sword fist is .6 m out to his right and the blade runs forward past his neighbour's board arm, so every pair touched (0 cm by the boxes; wall1-wall2 too, under the sweep's 5 cm).
- **The fix (marks only; no arm is bent, the braces and idles are as they were):** `WM_DZ = [-.55, 0, .42]` in `clip12.js`: wall0 .55 m further north, wall2 .42 m further south, wall1 where he was; the men now stand 1.43 and 1.45 m apart, each on the ground at his new place. The crowd copies of the wall within 1.05 m of a full figure are not drawn (a copy stood .3-.5 m from the moved men), besides those behind them as before.
- **Measured** (`../gs1grid.mjs`, the bundle's own poses every 0.1 s over 4.8-6.8 s and 30.5-32.5 s, every part of each man as oriented boxes sampled every 5 cm, the held swords included): before, wall0-wall1 0 cm and wall1-wall2 0 cm (a fist into a hip, the blade into a forearm and a board hand); after, the nearest part of one man to another is **15 cm** (wall0-wall1, at 32.2 s) and **14 cm** (wall1-wall2, at 30.5 s), wall0-wall2 more than .6 m. Hands left out as the user allows (a fist on a fist, arm or held thing), the nearest is **27 cm** and **28 cm** (the blade to the neighbour's board arm). A study by spacing (wall1 moved in .1 m steps, `gs1/grid-relax.log`) puts 10 cm clear at about 1.25 m with hands left out.
- **The lens:** `faces` frames the three by the height of a figure, so the wider row put the outer faces on the frame's edges: `size` 1.15 -> .86 (the whole figures now, not cut at the legs; each head a quarter smaller, still a quarter of the picture's height) and the truck 22 cm -> 16 cm, so all three faces stay whole for the 2.2 s. `planks` (size .7) and `rabbit` (wall1 alone) are as they were and still hold the men.
- **Looked at:** `EP/build-critic/clip12/gs1/after3/` (faces 5.0-6.8 every .3 s, planks 30.6, rabbit 31.4-32.3) against the scout's old `faces 6.10`, `planks 30.60`, `rabbit 31.80` (`gs1/before/`).

: the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip12.md`)

`T/` = `src/cinema/skillTests/`. 40.1 s, as before; 15 shots: `b1` (4.0 s) is now `b1` 1.7, `mud` 1.3 and `b1b` 1.0. The battle record is not touched; every army is still drawn in every shot (the vanish sweep). No story change.

**The menu pass** (SKILL_CALLS rule 0; the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| HORSE_RIDING I `hooves` (`T/horseRidingMoves.js:509`) | "the valley narrows into thick mud ahead" | yes, `mud` |  |
| CAMERA_SHOTS S1 `watch` + FACIAL S1 | `b2`: what Bors sees | no | needs a story change (a cold beacon on the ridge) and a new set piece; left for a later round |
| FACIAL_ACTING S8 (veteran and recruit) | `h2`: Bors, uneasy | no | not this round (medium row; the high rows first) |
| DRUMMING S13 (the covered drum) | `hollow` | no | not this round (medium row): a new set piece in the hidden hollow |
| ARM_ACTING G3 (point) | `b3`: "up the ridges" | no | needs the story to name the point (low row); arms at rest unless the story names the hands |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `wall` | 0-3.0 | copy (as round 05: Hammer and Anvil S01 `plan`) |
| 2 | `line` | 3.0-5.0 | copy (as round 05: ARCHERY S7 shot 16 `line`) |
| 3 | `faces` | 5.0-7.2 | copy (as round 05: Hammer and Anvil S04 `chief`; CROWD S3) |
| 4 | `hollow` | 7.2-9.2 | copy (as round 05: HORSE_RIDING, standing riders) |
| 5 | `host` | 9.2-11.8 | copy (as round 05: CROWD S1) |
| 6 | `buckle` | 11.8-16.2 | copy (as round 05: Hammer and Anvil S02 `haldorFace`) |
| 7 | `b1` | 16.2-17.9 | invented (the kit's close-up framing, as round 05) |
| 8 | `mud` | 17.9-19.2 | copy of HORSE_RIDING I `hooves` (`T/horseRidingMoves.js:509`: beside the horse, 42 degrees; the lens stands because the horse stands), at Haldor's barded near forefoot: it stamps, steps on 0.22 m and sinks 10 cm into the clay; the print it left has water in it (I12-B28). The lens is 0.5 m up, looking down at the hoof, not the test's 0.19 m: there the ground was edge-on and neither the sink nor the print could be seen (`EP/build-critic/clip12/b28/mud.jpg`). Sound: a squelch and the stamp |
| 9 | `b1b` | 19.2-20.2 | invented (b1's lens and push, after the cutaway) |
| 10 | `b2` | 20.2-22.6 | copy (as round 05) |
| 11 | `b3` | 22.6-25.9 | copy (as round 05: FACIAL S6 + CAMERA S15 `twoSharp`) |
| 12 | `h1` | 25.9-31.3 | invented (the kit's close-up framing) |
| 13 | `h2` | 31.3-33.7 | invented (the kit's close-up framing) |
| 14 | `h3` | 33.7-37.0 | copy (as round 05: Hammer and Anvil S03 `order`) |
| 15 | `drum` | 37.0-40.1 | copy (as round 05: DRUMMING S5/S6) |

**Share:** 11 of 15 shots copy a test scene (before: 10 of 13). `b1`, `b1b`, `h1` and `h2` are only the kit's close-up framing.

## Round 05 (2026-12-14, the Opus builder): the shots as built, each a copy of a test scene

The fix round on round-04's two reviews (Opus K12-01..14, Gemini G12-01..13). The table below replaces "The shots" for the picture; "The shots" stays for the story beats it names. Sharp: the faces in focus, counted on the round-05 frames.

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | wall | 0.00-3.00 | Luvale's Kill Zone: the wall in the middle, the stakes and archers on the flanks, the horse hidden behind | Hammer and Anvil S01 `plan`: `CS.turningWide` high behind one wing, never easing (`src/cinema/skillTests/hammerAnvilShots.js:141`) | 0 (men 15-30 px) |
| 2 | line | 3.00-5.00 | "archers standing behind it, arrows nocked" | ARCHERY S7 shot 16 `line`: 7-9 m off the line's end, 1.22 m up, fov 25.5 (`src/cinema/skillTests/archeryMoves.js:280`); the three are `createArcher` figures, nocked (`take: false`), as clip 14's `loose` | 3 |
| 3 | faces | 5.00-7.20 | "shields locked edge to edge, braced low" | Hammer and Anvil S04 `chief`'s five behind their boards (`hammerAnvilShots.js:42`); BODY_ACTING S1 `shieldBrace`; `frameFor` + `truck` (CAMERA §11); the second rank behind them kept out (`armyRushBattleFocus.js:48`'s idea) | 3 |
| 4 | hollow | 7.20-9.20 | "in the mist hollow among the low earthen mounds, waits Luvale's cavalry, hidden: riders low over their horses' necks" | HORSE_RIDING standing riders (`cineRide.standState`); CROWD S3's few (`crowdShotsFilm.js:321-324`); the record's `luC0..7` at their start (K12-14 settled) | 3 |
| 5 | host | 9.20-11.80 | Qi's parade host | CROWD_SHOTS S1 `passAndRise` + `smearOf` (`crowdShotsFilm.js:312-316`), the smear kept to the shot's end, 2.6 s | 0-2 after the smear |
| 6 | buckle | 11.80-16.20 | "polishing his dented three-pound gold buckle and sneering at Luvale's silent wall" | Hammer and Anvil S02 `haldorFace` = CROWD S2 (`frameFor(HALDOR, { size 2.3, chest, frontRight, fov 30, x .08 })`, `hammerAnvilFilm.js:~880`), then `framedShot` down to the belt (CAMERA S14, `cineShots.js:197`); from his left so the sword stands behind him | 1 |
| 7 | b1 | 16.20-20.20 | "My lord, the valley narrows into thick mud ahead," | CAMERA §11 `frameFor(bors, { side -38, weapon 1 })` + `pushIn(.06)`; FACIAL_ACTING S3e (the looks 30-45 degrees off the lens) | 1 |
| 8 | b2 | 20.20-22.60 | "and Luvale hasn't even lit a signal fire." | CROWD_SHOTS S4 `turningWide` (`cineCrowdShots.js:187`) from high behind Qi over the neck | 0 |
| 9 | b3 | 22.60-25.90 | "Let me send scouts up the ridges first!" | FACIAL_ACTING S6 the ruler and his counsellor (`facialActingFilm.js:236`: fov 30, `cheat: { toward: lens, by: .35 }`, headShare .45) + CAMERA S15 `twoSharp` (`cineShots.js:486`) | 2 |
| 10 | h1 | 25.90-31.30 | "Scouts?! Against farmers hiding behind wooden planks?!" | CAMERA §11 `frameFor(haldor, { side -30, weapon 1 })` + `pushIn(.06)`; FACIAL S4 `joy` then `contempt` | 1 |
| 11 | h2 | 31.30-33.70 | "Look at them shivering like rabbits!" | CAMERA §11 `frameFor(bors, { side -36 })` + `pushIn(.07)`; FACIAL S3 listener `doubt` | 1 |
| 12 | h3 | 33.70-37.00 | "raising his golden sword": "Sound the war drums—" | Hammer and Anvil S03 `order` (`hammerAnvilFilm.js:900`: `frameFor(haldor, { size .46, knee, side 35, fov 40 })`, `truck .12`, `pushIn .03 arc 1.5`, few behind 9); the host's answer `brandish` from frame 24, each copy late by its hash (`hammerAnvilFilm.js:528`); the four nearest riders on frames 24, 26, 30, 35 (`hammerAnvilFaces.js:31-36`) | 5 (Haldor, Bors, three riders) |
| 13 | drum | 37.00-40.10 | "Sound the war drums": the great drum's drummer makes ready | DRUMMING S5/S6 (`drummingMoves.js:103-104`: the drum big, `fewSharp([head, drumHead.C], { soft 2.5 })`); the drummer is clip 13's `drummer0` at the same drum with clip 13's own strikes (`clip13/timeline.js:58` `beat`), so his lift runs into clip 13's first blow at 0.20 | 1 |

Left from the reviews (not in this round): the wall copies' boards edge to edge (K12-12, G12-10); three templates a host and horse coats (G12-04 part 2); the muzzles held by hand in the hollow (an arm move: left out, the riders lean low); the stakes' lean (m10); the plain's checkerboard (m9).

## The shots

Times are film seconds. Signs: yaw 0 faces north (-z), +yaw turns left; a head's yaw +left.

| # | Shot | At | Beat | What is seen | Skill and test scene | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | wall | 0.00 | Luvale's setup | The lens passes along the shield wall at head height, a metre and a half before the boards (north to south, 12 m, smeared), then goes out and up over the mud: the three ranks across the neck (shields, archers, the mounds and the crouched reserve), Lucian and Corin mounted behind the wall, the ridges both sides, the mist closing the valley behind them | CROWD_SHOTS S1 `passAndRise` (the pass 24 frames, out and up by frame 43, level by 70, an arc that does not stop) + `smearOf`; ARMY_RUSH_BATTLE's instanced copies of the cast's figures | the pass is smeared, not strobed; by 2.6 s all three ranks and both ridges are in the frame; nobody of Luvale moves from his place |
| 2 | faces | 4.80 | "shields locked edge to edge, braced low"; "archers, arrows nocked, waiting behind the boards" | Three of the wall from the front, their boards edge to edge, each with his own face (fear, resolve, doubt) and his own breath and glance; the archers soft behind them | CROWD_SHOTS S3 (the few after the wide: `fewSharp` on three heads); BODY_ACTING `POSES.shieldBrace` under `idle`; FACIAL_ACTING `fear`, `resolve`, `doubt` | three faces whole and sharp inside the frame, no two alike; the boards low; the slow push-in never stops |
| 3 | host | 8.00 | Qi's setup | The cut to noise. The lens passes along the front of the horse (knee to knee, gold barding), out and up: four ranks of horse, the anchor banners in riders' hands, the colossal drums in the gaps with their drummers, the azure wings, Haldor and Bors before them | CROWD_SHOTS S1 `passAndRise` + `smearOf`; HORSE_RIDING's horse as crowd copies (each shifts and stamps at its own times) | every banner's pole is in a hand; the horses are not statues; drums and wings are in the last second's frame |
| 4 | buckle | 12.60 | "polishing his dented three-pound gold buckle and sneering at Luvale's silent wall" | Opens on his left hand rubbing the gold buckle (from his front, a metre off, above the horse's mane), pulls back and tilts up to his face as he looks up at the wall and sneers, then down to the buckle again; the golden sword upright in his right fist | ARM_ACTING `perform` keys on `spot: 'belt'` (clip 19's polish, quicker: a 5.5 cm circle in 20 frames); FACIAL_ACTING `contempt`; CAMERA_SHOTS tilt with a slow dolly | the hand is on the buckle and moves on it in every frame of the first second; the sneer is on his face when the lens arrives; head inside the frame |
| 5 | b1 | 16.20 | `ba-scout` "My lord, the valley narrows into thick mud ahead," | Bors close, from his front-right: squinting at the wet ground, then his eyes and head to the north ridge | FACIAL_ACTING `doubt`, `alarm` with `look`; CAMERA_SHOTS held push-in; HORSE_RIDING `createMount` (reins in the left fist) | his mouth moves on the words; the squint reads; his head turns to the ridge by 18.25 |
| 6 | b2 | 20.20 | "and Luvale hasn't even lit a signal fire." | What he sees: over 118 m of plain the dark belt of mud with its pools, and behind it Luvale's wall, a thin silent line in the mist with two riders behind it. Sound: the valley only | CAMERA_SHOTS long lens (15 degrees) with a slow push | the wall is one unbroken line; the mud and its pools lie before it; nothing moves there |
| 7 | b3 | 22.60 | "Let me send scouts up the ridges first!" | The two of them from the front: Bors turned to his lord, Haldor's hand still on his buckle, his head coming round to Bors | CAMERA_SHOTS two-shot (`fewSharp` on both heads); FACIAL_ACTING `alarm` to `doubt` | both faces sharp, both heads inside; Bors faces Haldor as he asks |
| 8 | h1 | 25.90 | `ha-drum1` "Scouts?! Against farmers hiding behind wooden planks?!" | Haldor close: the laugh (his hand leaves the buckle), then contempt, turned to Bors | FACIAL_ACTING `joy` on the laugh, `contempt`; CAMERA_SHOTS push-in with a slow arc | the mouth opens on "Scouts"; the helmet's crest inside the frame |
| 9 | h2 | 31.30 | "Look at them shivering like rabbits!" | Bors listening, uneasy, his eyes going from his lord back to the mud | FACIAL_ACTING `doubt` held, a `look` | he does not speak; the doubt stays on his face |
| 10 | h3 | 33.70 | "Sound the war drums—smash straight through the center and sweep them off the earth!" | A little below his eye line, from his front-left, his horse and its banners behind him: the golden sword thrown up on "Sound" (cocked in 6 frames, up in 4, the arm straight), pumped once to his side on "smash", held up to the cut; the horses answer | ARM_ACTING `cheer` keys (side R); FACIAL_ACTING `shout`, `fury`; CAMERA_SHOTS low hero with a slow push | the golden sword's blade is up and inside the frame, clear of his helmet, never across his face; his mouth shouts the words; the clip ends with the golden sword up (clip 13 opens on the drums) |

## The marks (Longspoon's own metres)

- **Luvale:** the wall at x -12, z -26.5..26.5, facing east (54 men, 0.98 m apart; the three the lens comes close to are full figures at the places of `luW3:2..4`, z about 2..4, in the shot `faces` only; in every other shot they are copies like the rest); the archers at x -16 (42); the mounds x -24..-21; the reserves at x -28 and -29.5 (72) and the eight fill men at x -26.4, crouched; the ten covered drums at x -33, z -22.5..22.5 every 5 m, a man crouched behind each; the command drum at (-19.2, 4.9); Lucian (-19.6, -1.7) and Corin (-19.6, 1.7), mounted, facing east.
- **Qi:** the horse in four ranks of 14 at x 110, 114.6, 119.2, 123.8, z -13..13, facing west; six drums at x 117, 122.5, 128, z -18.2 and 18.2, each with its drummer 1.6 m east of it; the foot's wings z 22.4..51 on each side, 132 men a side in six blocks; Haldor at (108, -16.4) and Bors at (108.7, -19.6), mounted, facing west.
- **The mud:** x -60..30 (the set's own), its pools a block deep; the plain east of x 40 is dry.

## The meaningful sounds (never more than 3 s without one)

Silent start 0 s; silent end 0 s; longest gap without a meaningful sound 0 s (a bed is always under the cues). No fade at either seam.

| At | Sound | Source |
| --- | --- | --- |
| 0.00-8.00 | the valley at dawn: wind over the mud, drips, a far crow; not a voice | `sfx-ls12-mist` (new) |
| 0.00-8.00 | Qi's host, far across the plain (low-passed, quiet): the only noise in the valley | `sfx-ls12-host` (new) |
| 1.10, 3.90, 6.50 | water dripping off the boards into the mud | `sfx-water-drip` |
| 2.50 | a horse of Qi's, far off | `sfx-c26-neigh` |
| 5.60 | Qi's banners, far off | `sfx-banners` |
| 8.00-20.20 | Qi's host, close: heavy horses blowing and stamping, bits and barding, banners | `sfx-ls12-host` (new) |
| 8.00 | Qi's banners snap (the cut) | `sfx-banners` |
| 8.50, 11.30, 14.30, 19.00, 23.60, 28.40, 32.20, 37.00 | a heavy horse blows, each on the frame its horse does it | `sfx-ls12-blow` (new) |
| 9.70, 13.10, 15.50, 17.90, 21.00, 24.60, 30.20, 33.20, 36.10, 38.60 | a hoof stamps, each on the frame its horse does it | `sfx-ls12-stamp` (new) |
| 10.60 | horses in the host | `sfx-c26-neigh` |
| 12.75 | the buckle rubbed with the heel of a gloved hand | `sfx-ls12-polish` (new) |
| 16.10 | a banner snaps behind them | `sfx-banners` |
| 16.50 | BORS `ba-scout` (8.95 s) | recorded take |
| 20.20-22.60 | the valley he looks into: silent (the host quiet behind him) | `sfx-ls12-mist`, `sfx-ls12-host` |
| 22.70, 28.20 | banners | `sfx-banners` |
| 24.00 | he is still polishing | `sfx-ls12-polish` |
| 26.20 | HALDOR `ha-drum1` (13.49 s) | recorded take |
| 33.87 | the golden sword thrown up: plate rattling, a short heavy whoosh | `sfx-ls12-mace` (new) |
| 34.82 | the banners crack over the host | `sfx-banners` |
| 35.96 | the horses answer the shout | `sfx-c26-neigh` |
| under all | low strings: D minor over the valley, G over the host, C as he gives the order | the `strings` recipe |

## To record

Nothing more for this round. Recorded for this clip on 2026-12-12 (`sfxTakes.mjs`, new ids, nothing written over): `sfx-ls12-mist`, `-host`, `-blow`, `-stamp`, `-polish`, `-golden sword`, and `-bows`, `-boards` (not used: Luvale makes no sound). The voices are the takes already in `public/cinema-broken-e2/audio/`.

## Hand-made and its risks

`S/clips/INVENTIONS.md` I12-1..8. The risks a critic should look at first: the carrying arm of the banner bearers (a crowd copy has no wrist: the pole is upright for one arm pose only); the archers' low stance (arm angles, not the archery kit's solved pose); the standing horses' stamp (hand-keyed on the ride kit's standing state); the golden sword is the game's golden sword as the cast gives it (dark iron with a pale head), not gold.

## Change 3 (2026-12-12 night, the user): Luvale's Fortified Kill Zone, and what it moves in clips 12-16

The user: "adjust the story and setup of the longspoon battle to let Luvale army use the 5. Fortified Kill Zone strategy as described in `src/cinema/broken-blocks/combined_arms_tactical_simulator.html`. Archers standing behind wooden stakes on the sides, infantry in the middle holding the shield, and cavalry hiding behind infantry and goes out to battle only after Qi army's 3rd drum and when Corin said it is time to fight back." The words are in `S/STORY.md` III.3 (the setup), III.4 (the archers' crossfire, the three slip lines) and III.5 (Corin's new line and the cavalry's charge). The simulator's strategy 5 (`id: 'fortified-killzone'`): flank archers behind angled stakes fire inward ("Enfilade Arrow Storm"); the disordered enemy is funnelled into the central infantry wall ("Funnel and Impact"); the reserve cavalry waits behind the infantry and rides out round the line once the attackers stall ("Reserve Counter-Charge").

**The new setup, in Longspoon's own metres** (Qi comes from the east, +x; the wall's old line was x -12; the neck is z -26.5..26.5). These are the plan's numbers for the builder to adjust once against the set; none is built yet.

| Part | Old (round 01) | New | Skill and note |
| --- | --- | --- | --- |
| Infantry (the middle) | the wall across the whole neck, x -12, z -26.5..26.5, 54 men, then 72 swordsmen behind mounds | the wall across the middle only: z -10..10, three ranks of 21 at x -12, -13.1, -14.2 (about 63 men, 0.98 m apart), the front rank boards braced low, the second and third with swords up behind them; the gate is the middle of the wall (z -3..3), which opens on Corin's word | BODY_ACTING `POSES.shieldBrace` under `idle`; SWORD_FIGHT kit for any blow |
| Stakes | none | two lines of sharpened stakes, angled in like a funnel: the outer ends forward at (x -6, z +-26), the inner ends back at (x -13, z +-10.5), one stake a metre (a hand-made post, `INVENTIONS.md` row I12-new: the game's fence is not a stake) | camera: a low long lens along a line; ARCHERY S7 `line` |
| Archers | 3 x 14 at x -16 behind the wall, loosing through the gaps | 27 a flank (3 rows of 9) standing behind each stake line, facing inward and east; they loose across the funnel into the sides of whatever is in it | ARCHERY S3 (a rank and the order: `archer.carry` at rest, nocked), S7 `line`; `archer.shots` for every loose in a lens; the crowd copies only for the far rows (clip 14's finding S-14-01) |
| Cavalry (new) | none (Lucian and Corin only) | about 48 riders in four ranks of 12 in the mist hollow at x -24..-30, z -9..9, behind the infantry, heads low, riders low over their horses' necks, standing; hidden: the mounds stay and the mist is thickest there; they move for the first time at Corin's "Cavalry-RIDE!" in clip 15 | HORSE_RIDING S1-S5 (stand, `ridePath`), S9 (wedge) for the charge; the crowd's horse copies with `army: { kind: 'horse', weapon: 'sword' }` |
| Mounds and fill men | mounds x -24..-21, 8 fill men | the mounds stay (they hide the hollow); the fill men go | -- |
| Drums | ten covered drums x -33, a man behind each; command drum (-19.2, 4.9) | the same, the covered drums behind the cavalry | DRUMMING |
| Lucian and Corin | mounted at (-19.6, -1.7) and (-19.6, 1.7) | the same, in the gap behind the wall's middle, in front of the cavalry | -- |

**What it moves**

| Clip | Change |
| --- | --- |
| 12 (set-up) | shot 1 `wall`: the pass now runs along a stake line and the infantry's front (not the whole neck); the stakes, the angled archers behind them and the wall's middle are the wide's content; the cavalry is NOT in the picture (the mist, the mounds): no shot shows a Luvale horse before clip 15. Shot 2 `faces`: the three faces are the infantry's; add one archer behind the stakes, in profile, holding his bow as `archer.carry` does (the user's note on the bows). The story's "Qi sees shields and stakes and no Luvale horse" is the shot's idea |
| 13 (first drum) | `volley`: the arrows come from the flanks across the funnel (a lens on the funnel's mouth shows both stake lines loosing), the riders fall backwards over their croups (`unseat` kind `'back'`); the three slip lines (`qi-slip1`..`3`) on the pile; the wall closes its second rank over the breach, and the cavalry is not seen |
| 14 (second drum) | the hacking at the boards is at the wall's middle only (z -10..10); the archers' crossfire is seen from a stake line; Corin's `co-hold1` "Not yet" is said looking back at the hidden cavalry once (a look, no move) |
| 15 (third drum and the charge) | Corin's `co-drum2` ("Time to fight back! ... Cavalry-RIDE!") is the cue: the covered drums are uncovered, the wall's middle opens, the cavalry rides out through the gap and round both ends of the wall inside the stake lines (a wedge, HORSE_RIDING S9), the infantry follows at a walk; the rider's cut from the saddle takes the bearer (HORSE_RIDING S12, ARMY_RUSH_BATTLE S21); the old "reserves over the mounds" leap is retired |
| 16 (pursuit) | the host that pours past the banners is the cavalry with the infantry behind it |

**Code that follows (not done: it needs one builder round, because the battle's data is shared and other builders are editing clips 13-16 now)**

1. `clip12/battle.js`: `SEC_Z`, `LU_WALL`, `LU_RES`, `ARCH` and the Luvale plans (the `leap` mark) become the table above; a new Luvale horse unit `luC` (`kind: 'horse'`), hidden until `PT.ride` (Corin's word); the gate in `plans`; the Luvale cavalry's route (`ridePath` keys through the gap).
2. `clip12/sets.js`: the stakes (a hand-made post, I12-new), the mist hollow.
3. Clips 13-16: every id list that names `luR*` or `luFill` (`LUF`, `LU_RES`) and every shot that places a lens on the old wall's full width.
4. Voice: record `co-drum2`, `qi-slip1`, `qi-slip2`, `qi-slip3` (new ids; only each line and its direction go to the service); the sound tables of 13 and 15 (the arrows from both flanks, hooves thundering out of the mist at the charge).

**As built (2026-12-13, round 02; the record in `clip12/battle.js` is the truth):** the wall is two sections (`luW0`, `luW1`) of two ranks of ten across the middle, x -12 and behind, with the gate at the middle; two reserve files (`luR0`, `luR1`) behind it; the flank archers (`luAN`, `luAS`) are 2 x 13 a flank behind the stake lines, which run from (x -12.6, z 12.4) at the wall's end out to (x -6, z 27.5) toward the enemy (`sets.js` `stakes`, INVENTIONS I12-12); the hidden cavalry is `luC0..luC7`, 8 files of 6 = 48 horses in three ranks in the mist hollow, released at the third drum and Corin's word (record time 82.0) through the middle lane. Luvale's horses are plain chestnut, with no Qi barding.

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `wall` | 0.1-3.4 | the caption `Longspoon · dawn  /  长勺 · 拂晓` | STORY_CONSISTENCY rule 16 (the first clear shot of a new place, 2.5-4 s, both languages, under no subtitle) | (the valley from high) |
| 2 | `planks` | 29.95-31.35 | "Scouts?! Against farmers hiding behind wooden planks?!" (ha-drum1 p1) | rule 15, a dialogue cutaway: Luvale's shield wall, chest high, trucked across it (CAMERA S5's truck); `h1` 5.4 -> 4.0 | the wall men |
| 3 | `rabbit` | 31.35-32.35 | "Look at them shivering like rabbits!" (ha-drum1 p2) | rule 15: one of the wall's men, a push-in 4 % a second; `h2` 2.4 -> 1.4 | 1 |

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `wall` | 0.0-3.0 | copy of HAMMER_ANVIL S1 `plan` | as good: high over the valley, the two hosts as blocks |
| `line` | 3.0-5.0 | copy of ARCHERY S7 `line` | short, the lens: the test's own numbers, but the record's nearer archers stand between the lens and the three, so their backs fill the right; the test holds three whole in profile. Not fixed: the line is the shared battle record's |
| `faces` | 5.0-7.2 | copy of HAMMER_ANVIL S4 `chief` | as good on the lens; the test's chief raising his weapon is not in this beat (the wall waits) |
| `hollow` | 7.2-9.2 | copy of CROWD_SHOTS S3 | short, the lens: the horses' heads filled the frame, the riders cut at the top; the test holds three whole, the host a soft band. Fixed in part: 7 m to 10.5 m, the look up to the riders, standThree's 3-degree roll; now a host of riders, but a foot soldier near the right edge, not the test's three |
| `host` | 9.2-11.8 | copy of CROWD_SHOTS S1 | as good: along the rank, out and up, an arc that never stops |
| `buckle` | 11.8-16.2 | copy of HAMMER_ANVIL S2 `haldorFace` | as good |
| `b1` | 16.2-17.9 | copy of CAMERA_SHOTS S14 `last` | was invented (the kit's close-up framing); now S14's recipe whole: closeUp kind, frontLeft, x .12, framed .3 s in, pushed 8 % a second |
| `mud` | 17.9-19.2 | copy of HORSE_RIDING I `hooves` | short, the pose: the host stands at the mud, so the test's gait cannot be copied; the lens is the test's low side lens on the hooves (B-28's row from the user's brief: kept) |
| `b1b` | 19.2-20.2 | copy of CAMERA_SHOTS S14 `last` | was invented (b1's push carried on); now its own S14 |
| `b2` | 20.2-22.6 | copy of CROWD_SHOTS S4 | short, the lens: low and barely turning; the test's big view is high and turns all the way. Fixed in part: 24 m high and a 30-degree turn, but round a far centre the turn barely shows in 2.4 s |
| `b3` | 22.6-25.9 | copy of FACIAL_ACTING S6 | short, the lens: wider than the test's two faces side by side, a lancer between them. Not fixed: Haldor is mounted and Bors on foot 3 m off in the record; the test's pair stand shoulder to shoulder |
| `h1` | 25.9-29.9 | copy of CAMERA_SHOTS S14 `last` | was invented; now S14's recipe |
| `planks` | 29.9-31.3 | copy of CAMERA_SHOTS S5 `answer` | short, the lens: level at the chest; the test's answer is from below, shin high, tilted. Fixed: S5 whole (size .7, shin, frontRight, tilt 7, fov 40, framed 14 frames in, a .9 m truck) |
| `rabbit` | 31.3-32.3 | lens of CAMERA_SHOTS S14 | B-33's push-in on one man, kept: S14's recipe (tried in this round, after/07-rabbit.jpg) put two shield edges across his face |
| `h2` | 32.3-33.7 | copy of CAMERA_SHOTS S14 `last` | was invented; now S14's recipe |
| `h3` | 33.7-37.0 | copy of HAMMER_ANVIL S3 `order` | as good: the low lens on him, the men round him raising their weapons |
| `drum` | 37.0-40.1 | copy of DRUMMING S5 | short, the lens: one drummer big, the rest small at the left; the test is the row of five face-on, each his own stance. Not fixed: only the lead drummer is a whole figure, the rest are the army kit's copies |

## Round B-42 (2026-12-17): nobody stands perfectly still

The scout's FROZEN finding (a person at least 8% of the picture's height, held still for a second or more in one shot): host, buckle, b3, h3, drum. The copies take the crowd kit's own standing life (cineArmyBattle.copyPose, as cineCrowdShots.standing() builds a rank: weight, breath, the tilt of the head; no arm), the glance comes every 7-14 s, the horses stamp every 2.4-5.6 s and move between, and drummer0 has the acting kit's idle laid over his pose between his strokes. No story text, no timing, no camera changed (INVENTIONS I12-13).
