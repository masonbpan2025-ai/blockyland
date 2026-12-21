# Clip 19 · Ashes · ANNOTATED STORY (the speed process, 2026-12-08)

Beats VIII.1-VIII.4 (`../../STORY.md`, B-50 notes), 30.9 s, 927 frames. One table: the shot, the time, the beat, the skill (test scene in `film/references/skill-tests/NOTES.md`) and the code.

| Shot | At (s) | Beat | Skill and test scene | Made by |
| --- | --- | --- | --- | --- |
| dawn | 0.0 | VIII.1 the summit at the first grey; the beacon's fire sinks to embers, its pillar thins out. `n-ruins` starts on the cut (0.2) | camera-shots (a move on every hold), natural look (dawn light, sources declared), magic-vfx (the fire and the pillar) | `clip19/sets.js` basin + beam, `DAWN` |
| smoke | 2.8 | the city far below, smoking: columns rise from the blackened marble | magic-vfx (smoke column, scorch scar: `fx.fire` before the clip), CROWD_SHOTS S1 big view | `sets.js` smoke discs, `fx` |
| avenue | 5.4 | the avenue grey with ash, banners blackened and still; Mordrek, Maren and Ilian come in through the broken gate as the line ends | camera-shots (deep lens, a push), body-acting (walks by route), crowd shot S1 | `citadelRuins`, flags dark, routes |
| gate | 8.3 | VIII.2 under the arch Bram lies face down, sword in hand, his own cape on his back; Maren kneels by him | body-acting (a lying body, a kneel), archery test's kneeling stance without a bow, facial-acting (grief) | `bramLies`, `kneelOf` |
| horror | 10.0 | Mordrek looks round at what his vengeance has done: horror (0.9 s, his face the last thing seen) | facial-acting (fear, then grief, eyes first), camera-shots closeUp by `frameFor` | `faceCam` |
| hosts | 10.9 | VIII.3 `n-ilian-crowned` (11.0): the forum, two hosts in ranks, Ilian already kneeling | army-rush-battle (instanced hosts, S1 standing), camera-shots (from the flank) | `makeHost`, `Camera.standing` |
| ignis | 13.5 | Ignis watches the boy: one who will owe us | facial-acting (thinking, then contempt) | `faceScript` |
| maren | 15.3 | Maren's tears she does not wipe away | facial-acting (grief with tears) | `faceScript` |
| laurel | 17.0 | on "crowned": Mordrek sets the blackened laurel on his head | arm-gestures G7 (a thing set down), two-shot S3 | `cineGesture putDown`, `laurelCrown` (the cast's sooted laurel), `emperorIlian` (B-58) |
| cheer | 20.1 | the few survivors' thin cheer: fists raised, no two together | arm-gestures G21 (a fist raised), few in focus | `cineGesture cheer` x5 |
| column | 22.4 | VIII.4 `n-move-east` (22.55): the column leaves by the east road, seen from above | horse-riding (the game's horse on a route), crowd S10 (a column on a road) | `ridePath`, `Camera.marching` |
| head | 25.1 | Ilian rides at the head | horse-riding, camera-shots (a tracking lens at the face) | `createMount` |
| back | 28.3 | he looks back once at the smoke (1.1 s into `head`: 26.2) | facial-acting (the head leads, the eyes follow), big view | `faceScript` look |

Lines: `n-ruins` 0.20 (7.64 s), `n-ilian-crowned` 11.00 (10.76 s), `n-move-east` 22.55 (8.11 s). END 30.90 s.

Story bends (dated):
- 2026-12-08: no chapter card here (it is over Pell at the end of clip 18). The dawn on the summit shows the beacon alone: Pell on his bench is clip 18's last picture.
- 2026-12-08: the arch is the gate's stumps in the ruined city (citadelRuins breaks it low); Bram lies on the avenue's mouth where the arch stood.
- 2026-12-08: the "blackened throne dragged out" is the game kit's throne, darkened, standing in the forum; no dragging is shown.
- 2026-12-08: the hosts stand unarmed (their weapons hidden for the ranks); Old George's and Tusker's mounts are not in the forum, they stand as men.
- 2026-12-08: the column is two riders (Ilian on a cream horse, Mordrek on a dark one), Maren and twelve men on foot; no wagons (B-44).

- 2026-12-09 (B-58): Ilian is the cast's `emperorIlian`: Mordrek carries the sooted laurel (clip 18's crown) and sets it on his head on "crowned"; he wears it in every shot after. The `column` lens no longer has the avenue's banner in front of it.
