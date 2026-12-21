# Clip 33 · VI.3 The Last Word · plan and as-built (speed process, 2026-12-17)

Row 29 of PLAN (R48, R23). Clip 32's world (clip 1's chambers and corridor, imported through `clip32/sets.js`, never edited) with Galen's sickroom (clip 26's `sickroom.js`, imported) and episode 2's Jura gorge (`buildJura`, `ambushPocket`, imported) added, all in the one world; the flashes are pockets (`pockets.js`, `places.js`: `canyon` is new, `doorway` and `sickbed` builder A's). The last clip of the episode.

| Time | We see and hear | Skill scene | Mark |
| --- | --- | --- | --- |
| 0-5.6 `slump` | The dark room from the bed's side: the old man slumped against the oak door, the one bar of moonlight at his knees; the courtyard far off, his breath. | CAMERA S1 (a slow wide); BODY S1 (the held pose); LOOK N6 | copy of CAMERA_SHOTS S1 `watch` (`framedShot` twoShot kind, two keys, `pushIn` .09: the low lens under the chin with the 9% push, kept wide so the moon's bar at his knees is in the picture; was: lens only, a fixed wide) |
| 5.6-9.2 `maidA` | The maid's face in the little oak hatch high in the wall, lit by the corridor torch: "My lord... Yorick and Slythe sealed every door with brick..." (`ep3-maid`). | FACIAL ACTING S4/`fear` (FACE:141); CAMERA S1 (the view through an opening) | copy of FACIAL_ACTING `fear` (the maid's face, `clip33.js` face script) and CAMERA_SHOTS S1 (a lens through the hatch) |
| 9.2-9.5 `flashB` | FLASH: the bricked doorway, the three in a line before it. | CAMERA S12 flash; BODY S1 | copy of CAMERA_SHOTS S12 (a flash of 9 frames) and clip 32's `done` lens and line |
| 9.5-14.1 `maidB` | His face as he listens: "your sons are fighting in the courtyard... nobody is coming!" | CAMERA S22 slow face; FACIAL ACTING S4 `grief` | copy of CAMERA_SHOTS S22 (`closeUp`, `pushIn`) and FACIAL_ACTING S4 `grief` |
| 14.1-18.1 `buckle` | Silence. The buckle in his fist: the arrow dent. | CAMERA S22 on the thing; ARM G5 base (the fist at the carry) | copy of ARM_ACTING's carry (`G.hold`, [.02, -.5, .5]) and CAMERA_SHOTS S22 |
| 18.1-19.35 `flashA` | The remembered arrow (a flash that runs 1.25 s: the slow stretch of the arrow in flight, then the arrival): the arrow out of the red rock into the gold. | ARCHERY S2 `slow`, `hit2` (ARCH:54, :266), as episode 2's clip 7 made it | copy of ARCHERY S2 (`archerShot` with the kit's shooter, the lens `loose` then `hit` with `impactCam`; `clip33/canyon.js`) |
| 19.35-23.85 `eyes` | His left hand goes up flat over his eyes, the elbow out and up, the other fist on the buckle. | ARM ACTING G5 (ARM:96, `shade`) | copy of ARM_ACTING G5 (`G.shade`, hold 120 frames) |
| 23.85-26.35 `d1` | "Prime Minister Galen..." (`ep3-death`), the hand coming down. | FACIAL ACTING S4 `grief`; CAMERA S22 | copy of CAMERA_SHOTS S22 and FACIAL_ACTING S4 |
| 26.35-28.85 `flashG1`, `flashG2`, `flashG3`, `d2`, `d3` | "you were right to the very last word": Galen in his sickbed, three flashes, one for each warning (Yorick, Slythe, Kaelen), between his face. | CAMERA S12 flash; FACIAL ACTING S4 | copy of CAMERA_SHOTS S22 (`closeUp`, `pushIn`) and FACIAL_ACTING S4 `grief` for `d2`, `d3`; the three flashes `flashG1`-`flashG3` are lenses of CAMERA_SHOTS S12 only (Galen's bed held for 9 frames, no strike; fixed lenses wide from the foot, close at the head, high from the south) with clip 26's `propped` pose |
| 28.85-36.45 `last` | The slow close face to the end of the line: "If the dead can still see... how can I ever face you on the other side?" | CAMERA S14 `last` (CAM:379) | copy of CAMERA_SHOTS S14 `last` (closeUp, `side: frontLeft`, `x .12`, `pushIn .08`) |
| 36.45-40.85 `drop` | The fist opens; the buckle falls on to the stone in the moonlight and rings. | BODY ACTING `dropPath` (BODY-B); CAMERA-A S22 slow | copy of BODY_ACTING `dropPath` (8 frames, turned to its flat) and CAMERA_SHOTS S22 |
| 40.85-47.35 `fade` | The buckle in the bar of light; the courtyard thins into the wind; fade to black (`ep3-death-sfx`). | CAMERA S22 slow; SOUND_EFFECTS (a take) | lens of CAMERA_SHOTS S22 (a slow hold on a thing, the buckle: no test scene holds a prop alone on the floor) and the overlay's fade |
| 47.35-52.35 `end` | The END card over black: 643 BC · Goldport / 公元前六四三年 · 临淄 / END OF EPISODE 3. | the title card as clip 1 draws it | copy of clip 1's title card (`overlay`) |

Invented: the moon's bar moved to where he sits (the story: the buckle comes to rest in the single bar of moonlight; in clip 1 the bar is where he walks); the canyon flash's lens (episode 2's own stands in the rock here) and its window of 1.25 s (I-34).

## As built (first build, 2026-12-17; frames looked at, nothing measured)

| Shot | Lens as built | Figures |
| --- | --- | --- |
| `slump` | fixed wide from (-12.4, F+1.3, 1.0) to (-6.6, F+.55, -1.5), fov 36, pushIn .015 | Haldor on the floor against the door (`propped`, spine .17, head down), the buckle in his right fist (carry arm), the moon's bar at his knees |
| `maidA` | fixed (-8.6, F+1.25, 2.4) to (-5.6, F+1.45, 3.5), fov 26 | the maid at the hatch, `fear` |
| `flashB` | fixed (-2.05, F+1.45, -1.5) to (-4.75, F+1.25, -1.5), fov 62 | Yorick and Kaelen north and Slythe south of the doorway, facing the corridor camera, twelve bricks in the doorway cell between them, lit by a warm point light (the corridor torch, LOOK N5; on in this shot only) |
| `maidB` | framedShot closeUp, size 1.3, eye, fov 30, side -55 | Haldor, `grief` |
| `buckle` | fixed (-8.1, F+1.15, -2.8) to (-6.85, F+.5, -1.75), fov 30 | the dent on the plate in his fist |
| `flashA` | Jura gorge pocket: episode 2's clip-7 staging and timing (archerShot, `lead` .75 s) with my lens: 3 m ahead of him along the arrow's line and 3 m to the road's side, fov 36 | young Haldor on his white horse at the gallop, struck at HIT_X as episode 2 has him (createRideHorse, ridePath, createMount), Galen on the shelf; the arrow shows in the last frames |
| `eyes` | framedShot, size .8, chest, fov 34, side -50 | ARM G5 `shade`, left hand over the eyes, 120-frame hold |
| `d1`, `d2`, `d3` | framedShot closeUp, size 1.2, eye, fov 30, side -42 | Haldor, `grief` |
| `flashG1..3` | Galen's sickbed: wide from the foot, close at the head, high from the south, fov 40/26/38 | Galen propped (clip 26's pose) |
| `last` | CAMERA S14 `last` (closeUp, frontLeft, x .12; size 1.3, eye for the seated head) pushIn .08 | Haldor, `grief` to the line's end |
| `drop` | fixed (-8.4, F+.55, -2.6) to (-7.15, F+.08, -1.75), fov 28 | the buckle: `dropPath` 8 frames, turned flat, in the moon's bar |
| `fade`, `end` | the same low hold, then black; the card over black | the card is clip 1's, drawn by `overlay` |

**Skill pass B-14 (builder H, 2026-12-19):** `slump` is CAMERA S1 `watch`'s copy now (`framedShot` two keys, `pushIn` .09); `flashG1`-`flashG3` are lenses of S12 only (Galen's bed held for 9 frames, no strike; the mark set back); `fade` stays the lens only for the reason in its row. OPPS row 6 (the END card, `end`): made: clip 1's title card, drawn by `overlay`. Story, lines, length and seams as before.
