# Clip 2 · I.1 The Gate Breaks · plan (the full order, B-10, 2026-12-18; round 02, 2026-12-19)

The night: the dark before dawn in a blizzard, in every shot (`natural` at night, the storm's slate sky, the keep's fire behind the breach). Clip 3 opens on the dawn.

Clip 2 is three tests in one place, on the Yan battle's world:

- **The Yan battle's world** (`../yanBattle/world.js`, the hammer-and-anvil test's battle laid on the snow before Yan's south gate, as clip 3 has it). The whole raider host, 234, stands before the gate: three blocks of 72 foot, the 12 riders on the east wing, the champion and the skirmishers. Its foot faces the gate it storms (clip 3's copy hook, before clip 3's turn).
  - Qi is not on the field yet. Two hooks were added to the world (`gen-world.mjs`), and clips 3-7 do not use them: its copies are marked `skip` and not drawn, and its riders are not drawn while `skipRider` says so. Its named men are hidden.
  - The copies live on the clip's own clock. They breathe and glance, each his own way. They roar with weapons up when the gate goes and when the Chief laughs, each on his own beat, and they ease to clip 3's stillness by the end.
- **The archery test** (`film/guides/tests/ARCHERY/`; `archery.js` is generated from `skillTests/archeryMoves.js` by `gen-archery.mjs`). Its group is laid on the gate: test (x, z) → Yan (93.5 - z, -26.5 + x).
  - Its rank of twelve is Yan's garrison on the wall-walk over the gate, lifted 8 m onto it (y 12). Round 03 (the lead's answer to Gemini B-01) lays it one archer to a crenel: seven stand on the walk behind the seven crenels (x 88.5-100.5), each shooting out through his own, his line of shot crossing the wall; the other five are the second rank, nocked and waiting on the west wall's walk (x 88.6). Act III's boards are shot from the east crenels, Act V's champion from the west ones (`carry.js` `archeryMarks`); each is episode 1's northern scout with his own face (`C.yanScout(k)`).
  - Its shield line (Act III) is the rammers' four board men, east of the ram under the tower.
  - Its champion (Act V) is the Chief's strongest axeman, in the test's dark iron with the ember on his breast (`SF.pauldrons`, `breastplate`, `cuffs`). His lane is x 89.5, west of the ram and the raiders' banner.
  - Its captain is Aaron, at (96.5, -59.2) just outside the passage (round 02: 0.5 m clear of the open west leaf).
  - It runs on its own clock (`timeline.js` `win`, `rate`, `sOf`): Act III from 12.4 s and Act V from 21.633 s (the test's own `AT.comes`), each shot at the test's own second.
- **Episode 1's ram and gate** (I-8, `episode-1/clips/clip16/gate.js`): `ramKeys` (three blows at 2.7, 5.2 and 12.7 s, through the gap), `leafAngle`, and its pushers' straight arms on the ram's rear. After the burst the ram is hauled back to clip 3's mark, walked backwards; then its four step to its sides.

- **The gate's lamps** (`lamps.js`, 2026-12-24, the user's rule of 2026-12-23: a place too dark gets lamps that fit the story). Yan's garrison keeps a lantern on each side of the gate, one in the crown of the passage, a torch on each side of the arch in the yard and a brazier by the keep; the raiders hang a lantern under the rear of the ram's roof, and it swings with each blow. The night stays the dark before dawn. The clips after it that show the gate hang the same lamps by the module's options (clips 3, 4, 6, 7, and clip 22's flash).

Clip 2 ends on clip 3's first marks:

- the Chief at (102.0, -54.6), facing north;
- his man at (96.0, -55.3), his board braced, clip 3's arrow in it;
- raiderB at (91.8, -54.8) and raiderC at (89.4, -55.8);
- the ram at RAM_HIT + 7, with its four at its sides;
- the guards locked at LOCKS;
- Aaron at (95.5, -63.8), facing south, his bow carried.

| Time | We see and hear | Skill scene | Mark |
| --- | --- | --- | --- |
| 0-3.0 `host` | High over the host's backs from the south, turning: the three raider blocks and the riders before the dark keep, the gate in the middle, the archers on the wall; the blizzard before dawn. The wind; the host's low roar | CROWD S4 `turningWide` in `deepLens` | copy of CROWD_SHOTS S4: `turningWide` (az 30-6, r 40-37.5, 14-12.5 m up, 48 mm) in `deepLens` |
| 3.0-5.4 `ram` | Low by the gate on the ram's east side, under its eave, looking back along it (round 03): the head strikes the oak at the right, the four push toward the lens at its rear; the second BOOM (5.2) shakes the lens | the ram and the gate (I-8) with `impactCam` | copy of episode 1 I-8: `ramKeys`, its pushers' arms (clip 16), each pusher on his own step; the impact by `impactCam` |
| 5.4-6.8 `sky` | Up at the wall from among the boards, west of the ram's roof: the archers in the crenels draw and loose down, the lens going up with the volley (the test's `sky`, its second 15.05-15.75) | ARCH S4 `sky` (the volley) | restage of ARCHERY S4 `sky`: low, a 0.7 s tilt up with the volley, on the test's rank on the wall-walk and its own arrows |
| 6.8-8.6 `rain` | The rammers' board men under the arrows: shaft after shaft standing in the boards, the boards giving (the test's `rain`, 15.55-17.35) | ARCH S4 `rain` | copy: ARCHERY S4 (`rain`: the test's Act III shield line, its arrows seated in the boards; `impactCam` on each hit) |
| 8.6-9.9 `peek` | One board man's face rises over his board, arrows standing in it | ARCH S4 `peek` | restage of ARCHERY S4 `peek`: `framedShot` from his face's side (`frameFor`, eye height, 30 mm) with `pushIn`; the test's own peek beat |
| 9.9-12.3 `chief` | Low before the Chief, the host a soft band behind him: his axe comes up from low (16 frames), held, and down to his side: the order; the host shouts back | ARMY S2, the Chief's axe up and down | copy of ARMY_RUSH_BATTLE S2: the test's `orderMan` (`armyRushBattleFilm.js:604`, its beat lengths), framed by `frameFor` with `weapon: 1` keyed through the order so he and the axe keep normal headroom (round 03), and `pushIn`, the lens wide open |
| 12.3-14.9 `burst` | From the yard behind Aaron and his three guards, over their backs: the third BOOM (12.7), the crossbeam snaps, the leaves fly in, splinters over the snow; the host roars; each guard answers it his own way, Aaron's hand to his quiver | the ram and the gate (I-8); BODY S-answer beats | copy of episode 1 I-8: `leafAngle`, the sets' `burstAt`; `impactCam`; the focus on the gate; the guards by BODY_ACTING `answer` beats |
| 14.9-16.4 `comes` | Low before the axeman, walking out of the host toward the wall, alone; the first arrows into him | ARCH S7 `comes` | copy of ARCHERY S7 `comes`: the test's lens and its `woundedAdvance`, its second 21.633 |
| 16.4-17.8 `line` | From the rank's flank at an archer's shoulder, down the rank on the wall: the three nearest in profile, the champion beyond | ARCH S7 `line` | copy of ARCHERY S7 `line`: the test's own lens (`archeryMoves.js:279`), lifted 8 m with the rank |
| 17.8-19.1 `through` | The axeman from the west, the ram and the banner behind him: arrow after arrow standing in his iron | ARCH S7 `through` | copy of ARCHERY S7 `through`: the test's lens |
| 19.1-20.5 `knee` | He goes down on his knees in the snow and gets up again (up before the cut) | ARCH S8 `knee` | copy of ARCHERY S8 `knee`: the test's lens and his knees, from its second 26.133 |
| 20.5-21.5 `draw` | Aaron in the breach: the lens goes in while he draws one of his last arrows to the jaw | ARCH S2 `draw` (S9's arrow) | copy of ARCHERY S2 `draw`: `cineArcherShot.archerShot` played by the kit's `shooter`, its `cams.draw` |
| 21.5-23.3 `slow` | The release again, slow: the arrow crisp across Aaron, the rack to the arrow, then the pull-out to the axeman before the cut | ARCH S2 `slow` | copy of ARCHERY S2 `slow`: the same `archerShot`'s `cams.loose` (its slow stretch, rack and pull-out fitted to the 1.8 s) |
| 23.3-25.3 `falls` | The arrow in his chest; he falls back into the snow, his axe flying ahead of him; the snow bursts | ARCH S9 `falls` | copy: ARCHERY S9 (`falls`: the test's lens, its fall at its 216th frame, its dust) |
| 25.3-26.5 `after` | Over his body, rising: the arrows standing in him, the axe in the snow | ARCH S9 `after` | copy: ARCHERY S9 (`after`: the test's lens) |
| 26.5-29.5 `chiefIn` | From his front-right at the knee: the Chief strides up past the body, his man with him; a hard cut, ten sharp frames, then 15% tighter in two | CAMERA S11, the snap zoom onto a heavy | copy of CAMERA_SHOTS S11: `snapZoom(pushIn(framedShot(... size .6, knee, frontRight, 40 ...)))` as `cameraShotsFilm.js:325` |
| 29.5-33.1 `tauntA` | The Chief's face, low, the frame tilted 12 degrees: "Still waiting on your Emperor, little lord?": the mocking cocked brow looking aside, his eyes to Aaron, the brows drop | FACE S2, the cocked brow and the scowl | copy of FACIAL_ACTING S2: its `WRY`, front and drop beats (`facialActingFilm.js:137-139`), `roll: .21`, the lens at his chest |
| 33.1-34.5 `react` | Aaron hears it: his jaw sets, his brows come down (the voice goes on over him) | FACE S3b, the listener | copy of FACIAL_ACTING S3b: the listener close, from the speaker's side of the line (the lead's answer 1) |
| 34.5-40.2 `over` | Over Aaron's left shoulder from the passage, the Chief before the host: the laugh, his head thrown back and shaking; "Look around—your wall is ash," leaning in, his eyes to the wall | FACE S3a, over the shoulder; BODY beats | restage of FACIAL_ACTING S3a (the listener's hood a sliver at the edge, the speaker's head 15% of the frame); his trunk and head by BODY_ACTING `A.act` beats; CAMERA_SHOTS `pushIn`, slow over the 5.7 s (round 03) |
| 40.2-44.1 `tauntB` | The Chief from the north-west, the host behind him laughing, axes up: "your gate is kindling, and nobody under heaven is coming!" | the speaker before his host; BODY beats | `frameFor` (chest, -35 degrees) with `pushIn`; his lean, toss and lean by BODY_ACTING `A.act`; the copies' roar on the clip's clock |
| 44.1-49.6 `stand` | Aaron close, from outside the gate: "Then we hold this breach until the snow turns red!"; he takes the next arrow from his quiver and nocks it, the bow low | FACE S3c, the firm reply; ARCH S1 `again` | copy: ARCHERY S1 (`again`: Act I's never-loosed arrow, `release` 1e3, its beats); FACIAL_ACTING S3c |
| 49.6-52.8 `lock` | Outside the gate, low: "Shields up—for Yan!"; the guards' boards come up; Aaron steps back, walked backwards; the scroll in the slush at the gate's mouth | ARMY S5, boards up | copy: ARMY_RUSH_BATTLE S5 (boards up: the sword-fight kit's `braced` board, `swordKit`); Aaron's step back by `route` (`back`) |
| 52.8-55.0 `end` | Behind the Chief's shoulder: his man and the open gate, the three boards locked in the breach sharp, Aaron behind them; a slow push | (clip 3's first marks) | every one on clip 3's start; the horn is clip 3's |

Sound:

- The voices are `ep3-taunt` at 29.8 s and `ep3-stand` at 44.4 s. (Round 02: the first part's subtitle ends at the laugh, 34.45 s.)
- The story sounds are the new takes `sfx-e3a-*`. Each take's own hit is laid on the picture's moment (`sound.js` `PEAK`).
- The rest is the library's wind and embers.
- The music is strings in D, its last chord clip 3's first (`../../../../../outputs/broken-blocks/episode 3 - The First Hegemon/sound/clip02/SOUND.md`).
