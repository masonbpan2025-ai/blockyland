# The Battle of Wallsford · the shared module's plan (clips 27-32, STORY IV.2-IV.4)

One field, one battle clock and one engine run for the six clips, as `clips/redwater/` is for clips 3-6. Written 2026-12-20 for clip 27's build. The brief is `EP/build-critic/clip27/round-01/BRIEF-wallsford.md`.

## 1. The module

| File | What it holds |
| --- | --- |
| `field.js` | `makeField()`: the game's savanna land with episode 4's `wallsford` place (sets.js), the north-west hills (D1 below) laid in its edit, the light (L1 dawn, then L5 dust). Also the marks (`MARKS`), the ground (`landH`, `standY`, `copyY` with the bank's leap) and the place's transforms `at`, `W2`. |
| `hosts.js` | The copies' templates and their armies: Jin's axemen, archers, riders and piglins; Chu's swordsmen, its allies' foot (Chalkmere, Cinderfen), Chu's and the allies' riders. `createHosts(scene, TPL).draw(lists)` takes the place's own coordinates. |
| `battle.js` | The units, the plans and `PT` (the clock, in `w`), `battle({ to })` (cineArmyBattle, played forward once per page to the clip's end), `lists(w, o)` (every copy's entry at `w`, on the ground and the bank), the volleys (`volley(n)`: each archer's release and each arrow's flight and end, in a board or the earth), the fallen register (`FALLEN`, from clip 28 on: a man who falls stays where he fell in every later clip). |
| `plan.js` | The plan shot (T S01): the lines of what is to come drawn on the field as ribbons (an invention, I-71), and the top-down lens of each phase. |
| `props.js` | Chu's banner (redwater/props.js's), the drums of both sides, the instanced arrows (the hammer-and-anvil build's), the arrow that stands in the peeking man's board. |

## 2. The field (the place's own coordinates: x east, z south, metres; CONTINUITY.md 2.1)

- **Chu's terrace**: x 48 east, two blocks up (Chu stands at G0 + 2, Jin's plain at G0). The bank at x 48 runs the whole box.
- **The fronts at the order**: Jin's anvil at x -49; Chu's centre at x 51 (97 m from Jin's front to the bank).
- **The command ridge**: its top x -144..-136, z -14..14, G0 + 9. Caspian at (-137.2, 0); Hugh on his left, north (-137.6, -1.7); Xavier on his right, south (-137.6, 1.7); two guards behind; Jin's three drummers north of them (-140.5, -6..-10).
- **D1, the north-west hills** (a change from CONTINUITY: see 6). The Lower Army waits in a hollow at (-92, -90), r 11, ringed by hills 5-7 m high to r 22, open to the south and south-west toward the ridge. It replaces the gentle north-west rise.
- **The south-west fold**: (-96, 104), r 13-28, open to the north and north-west (sets.js). The Central Army waits in it.
- **The Upper Army**: on the plain south of the anvil, before the fold, at (-52, 46).
- **The road**: z -64..-60, its step where it crosses the bank.

## 3. The hosts at the order (w 0)

| Host | Unit | Where | Copies |
| --- | --- | --- | --- |
| Jin | the anvil: 2 blocks of 12 x 5 axemen (`jinAxeman0`) | x -49, z -8 and 8, facing east | 120 |
| Jin | the archers: 20 x 2 (`jinArcher0`), George on foot at the south end, staff upright in his left fist | x -61, z 0; George (-61, 16.6) | 40 |
| Jin | the Upper Army: 3 ranks of 6 riders (`jinRider0`), the front rank's bows | (-52, 46) | 18 |
| Jin | the Lower Army: Tusker on his hoglin, 4 hoglins, 30 piglins | the north-west hollow (-92, -90) | 30 + 5 beasts |
| Jin | the Central Army: 12 riders, 30 axemen (Xavier rides down from the ridge to it in clip 29) | the fold's hollow (-96, 104) | 42 |
| Chu | the centre: 2 blocks of 14 x 6 swordsmen (`chuSwordsman0`), a gap of 5.8 m between them | x 51, z -12 and 12 | 168 |
| Chu | Zoltan on his dark bay (no black horses), the bearer with the banner, two drummers | the gap: (49.9, 0), (50.6, 1.9), (52.4, -1.6) and (52.4, 1.6) | full figures |
| Chu | the right wing, north: the allies' foot 12 x 4 (Chalkmere, Cinderfen) and their 16 riders, 2 x 8 | x 51: z -31; riders z -51 | 48 + 16 |
| Chu | the left wing, south: 12 x 4 foot, 10 riders (`chuRider0`) 2 x 5 | x 51: z 31; riders z 48 | 48 + 10 |
| Chu | the reserve: 16 x 4 | x 64, z 0 | 64 |

## 4. The battle clock (`w`, seconds; w 0 is the last word of Zoltan's "Chu, forward!")

| w | What happens | Clip |
| --- | --- | --- |
| -15 .. -5.3 | Chu's host comes on across its terrace at 1.55 m/s (15 m) and halts at its edge; the banner's butt goes down at -5.0 | 27 |
| -4.8 .. 0.5 | `ep4-zo-order`: Zoltan's sword up in 3 frames and held | 27 |
| 0.3 .. 1.8 | Chu's centre steps off and leaps down the bank (the wings and the reserve stand) | 27 |
| 1.8 .. 21.8 | the centre comes on at the double, 3 m/s, behind its boards, to a stand with its front at x -14 (35 m from the anvil) | 27 |
| 3.5 .. 15.1 | `ep4-plan` on the ridge, cut away to what it tells | 27 |
| 16.5 .. 21.7 | Caspian's sword up; George's straight arm; the archers draw, each at his own moment | 27 |
| 21.7 | George's arm down: the first volley (releases 0.2-0.5 s after); the arrows land 23.9-24.7 in boards and earth; the boards up from 22.9 | 27 |
| 26.5 | a man peeks out from under his board, an arrow standing in it | 27 |
| 30.5 | BLARE: the Lower Army out of the north-west hills, Tusker at its head (`ep4-tu-charge`) | 28 |
| 33.7, 45.7, 57.7 | the next volleys on the centre (every 12 s), a few men struck and down where they fall | 28 |
| 40.5 | the hoglins hit the right wing; the horses rear and throw their riders, bolt through their own foot | 28 |
| 48 .. 52 | the right wing breaks and runs east and north | 28 |
| 70 .. 75 | Zoltan screams at his left wing (`ep4-zo-bait`); Hugh's fist to Jin's drummers; the Upper Army wheels and "flees" west, dragging brush, in its dust | 29 |
| 83 | a Chu rider struck from his horse | 29 |
| 86 .. 100 | Chu's left wing runs after it into the dust, south-west, past the fold's mouth | 29 |
| 106 .. 118 | Caspian's sword up, held, levelled (`ep4-hammer`) | 30 |
| 124 | the Central Army's wedge out of the fold into the pursuers' flank (`ep4-xavier`); the Upper Army wheels back at 131 | 30 |
| 141 .. 147 | the anvil charges; the fronts meet in the centre | 31 |
| 148 .. 151 | Tusker's leap; the board in planks (`ep4-tu-smash`) | 31 |
| 166 .. 175 | Chu's drums tire; the bearer cut down, the banner in the dust; `ep4-zo-end` 177-181 | 31 |
| 185 .. 215 | Chu's blocks break; Zoltan flees south, ducking; Caspian's sword over the field; "JIN!" | 32 |

**The clips' windows** (each starts where the last ends; no gap, no overlap): 27 [-15.5, 30.5] 46 s; 28 [30.5, 68]; 29 [68, 105]; 30 [105, 140]; 31 [140, 185]; 32 [185, 215]. That is about 230 s against PLAN's 290: the brief's lengths (55, 55, 50, 45, 55, 30) are reached by cutting the same second from two sides where a clip needs it, never by stretching the clock.

## 5. The top-down phases (stills from above, each checked against the battle as history tells it: Chengpu, 632 BC)

| Phase | w | The still from above | History (Zuo zhuan, Xi 28) |
| --- | --- | --- | --- |
| P0 | -15 | both hosts drawn up; Chu on its terrace, its centre strong, its allies on the right (north), its own men on the left; Jin's anvil, archers and the Upper Army in sight; the Lower and Central Armies hidden in the hills | Ziyu (Zoltan) led the centre with his own men; Chen and Cai, the weakest, were Chu's right wing; Zixi led the left |
| P1 | 0 .. 20 | Chu's centre off its terrace and at the double across the plain; the wings stand | Ziyu: "Today there will be no more Jin" (今日必无晋矣) |
| P2 | 22 .. 27 | the first volley on the centre; the boards up; it stands | the volley is the film's (the anvil's test) |
| P3 | 30 .. 52 | the Lower Army out of the north-west hills, round the ring, into Chu's right wing; the right wing broken | Xu Chen (Tusker) covered his horses in tiger skins and fell first on Chen and Cai: Chu's right broke |
| P4 | 70 .. 100 | the Upper Army's feigned flight west and south in its dust; Chu's left after it | Hu Mao raised two banners and fell back; Luan Zhi dragged brush to raise dust as if fleeing; Chu's left gave chase |
| P5 | 105 .. 131 | the Central Army out of the fold into the pursuers' flank; the Upper Army back on them: Chu's left caught between | Xian Zhen and Xi Zhen struck across them with the Central Army; Hu Mao and Hu Yan turned and hit Zixi between them: Chu's left broke |
| P6 | 141 .. 185 | the anvil charges the centre; the lines mix; the banner down | the film's: Ziyu, his wings gone, drew off his centre |
| P7 | 185 .. 215 | Chu's blocks break and run south-east; Zoltan away south; Jin holds the field | Chu's army was broken; Ziyu withdrew and later took his own life (not shown) |

Each still is drawn by `plan.js`'s top lens on the built bundle (the clip's page, `?w=<w>` read by frames-any) before the clip of that phase is built, and kept in `EP/build-critic/clip27/round-01/frames/top-P<n>.png`.

## 6. D1 · a contradiction to settle (the lead's yes needed for the story's words)

CONTINUITY puts the Lower Army (with the hoglins) in the south-west fold, but the story sends it at Chu's right wing. Chu faces west, so its right wing is north: from the south-west fold the hoglins would have to run across the whole front of Chu's centre. History agrees with the story's target, not with the fold (Jin's lower army, on Jin's left, broke Chu's right). The module therefore:
- hides the Lower Army behind new hills in the north-west (2 above), laid in `field.js` (sets.js is the lead's);
- keeps the Central Army in the south-west fold, whose north mouth opens on the pursuers' flank (P5);
- puts the Upper Army on the plain before the fold, so its feigned flight runs south-west past the fold's mouth.

**To change if the lead agrees:** STORY IV.2's "Behind the low hills to the south-west ... Jin's Lower Army waits" becomes "Behind the low hills to the north-west"; IV.2b's "Out of the fold of hills to the south-west bursts Jin's Lower Army" becomes "Out of the hills to the north-west"; PLAN rows 28-29's compass words; CONTINUITY 2.1's place (`the north-west hills (the Lower Army with the hoglins)`), and a C-row. Also `ep4-zo-bait`'s English "Their left is collapsing!" should be "Their right" (Jin's Upper Army is on Jin's right) or "Their wing".
