# The pillager-invasion rush battle: what the reference does

The reference is `outputs/references/pillager-invasion-rush-battle/` (`frames60/`, 5520 frames, and the mp4). It is the
standard for the `alliance-rush` test of the army-rush-battle skill (`film/guides/tests/ARMY_RUSH_BATTLE/`,
`STORY-alliance-rush.md`). The test stages the same KIND of moments with its own cast, sets and story; it copies no
character, costume, story or composition of the reference.

Measured 2026-12-11 on the frames themselves: sheets at 30, 15 and 6 frames a second cut from `frames60/`, and
full-size (1920x1080) frames for sizes and angles. Where a number is rough, it says so.

## 0. The frame rate, first

The mp4 is 1920x1080, **30 frames a second, 2760 frames, 92.0 s**. `frames60/` holds every source frame twice
(`frame_02501.jpg` and `frame_02502.jpg` are the same picture, by md5). So the full frame rate of this reference is 30
a second, and in these notes **frame f = source frame at f/30 s = `frames60/frame_{2f+1}.jpg`** (and `{2f+2}`).

## 1. The cut list

28 shots in 92 s. Hard cuts found by ffmpeg's scene score and each seen on a sheet.

| # | frames (30 fps) | seconds | length | size, angle | the lens | what happens |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0-219 | 0.00-7.33 | 7.33 | wide, shin height, level | backs away slowly, at the host's walk | the attackers' host walks at the lens, its leaders in front; **a heavy armoured beast and its handler walk in the left foreground**, nearer the lens than the leaders (f9-72). There is no dragon on this side |
| 2 | 220-264 | 7.33-8.83 | 1.50 | extreme close, grass height | still | the leader's staff set down beside his boots: the host has stopped |
| 3 | 265-329 | 8.83-11.00 | 2.17 | group of 5-6, from below (about 25 deg up) | slow push | the leaders on a ridge look down |
| 4 | 330-429 | 11.00-14.33 | 3.33 | close two-shot | still, tiny drift | the leader takes a cup from his man |
| 5 | 430-484 | 14.33-16.17 | 1.84 | medium, low | still | he swings the staff: magic leaves it |
| 6 | 485-549 | 16.17-18.33 | 2.16 | very wide | still | a slide of ice forms down the mountain |
| 7 | 550-599 | 18.33-20.00 | 1.67 | POV down the slide | push forward | the way down is open |
| 8 | 600-714 | 20.00-23.83 | 3.83 | close on three faces, chest-up, eye height | **a slow push-in on the group** (not a dolly: the same three fill the frame from f600 to f656 and after) | the defenders' roll-call: the hero and two companions |
| 9 | 715-764 | 23.83-25.50 | 1.67 | close, chest-up | held on him, a slow push | one champion shows his two weapons (he lifts one across his chest, f733-752) |
| 10 | 765-904 | 25.50-30.17 | 4.67 | close to medium | **the one dolly along the line**, ends on a mount | the roll-call ends on the animals |
| 11 | 905-1009 | 30.17-33.67 | 3.50 | wide front-on, **from above: the lens looks 35-40 deg down** (no horizon; the heads go up the frame to its top edge) | slow push | the defenders' host standing ready |
| 12 | 1010-1034 | 33.67-34.50 | 0.83 | top-down on the leaders | still | bees come in over them |
| 13 | 1035-1109 | 34.50-37.00 | 2.50 | close-up of the hero's face, low | slow push | he scowls: the face before the order |
| 14 | 1110-1159 | 37.00-38.67 | 1.67 | extreme close on the enemy leader | still | **he lifts a war horn to his mouth and blows it**: the order (the horn is at his lips from f1110; his mouth opens at f1128) |
| 15 | 1160-1239 | 38.67-41.33 | 2.66 | lens 0.3 m above the slope looking up at the crest (sky 60% of the frame, about 8 deg up) | still | **empty for 9 frames**; the first man leaps over the crest at f1170, axe overhead; more at f1180-1200; beasts at 40.0 s; they fill the frame and pass both sides of the lens by 41.0 s |
| 16 | 1240-1369 | 41.33-45.67 | 4.34 | 3/4 front on one runner, head and trunk 70% of the frame height, **Dutch about 30 deg** | travels with the runners, slightly slower, so the lead man drifts out and the next comes in | the run downhill; a heavy slides in on a sled at 44.3 s |
| 17 | 1370-1386 | 45.67-46.23 | 0.56 | chest-up on the hero, the dragon's head behind him | still | still for 12 frames, then he surges forward (f1382-1386). **There is no cut here: the lens whips back as he surges** (f1386 and f1387 are the same man in the same pose, the lens farther off; by f1394 it is 6-8 m back) and 17 and 18 are one take |
| 18 | 1387-1499 | 46.23-50.00 | 3.77 | side-front, lens about 1.2 m, heroes 55% of the frame height at the start | travels the same way as the runners but slower, so the line streams through the frame right to left; drifts back to show more of the line by 49 s | the defenders break into the run: the hero points, robed men sprint past, then the animals in the foreground, the dragon's legs and wings behind |
| 19 | 1500-1585 | 50.00-52.87 | 2.87 | from above and ahead (about 35 deg down), then ground level | **flies backward ahead of the charge and comes down** to grass height by 51.5 s | a ridden beast bounds at the lens, rears at 51.0-51.2 s and goes OVER the lens at 52.5-52.8 s: its head and chest wipe the frame, and that is the cut |
| 20 | 1586-1654 | 52.87-55.17 | 2.30 | 3/4 front on the front rank, 5-6 runners across, the nearest 45% of the frame height | backs away **at the runners' own speed**: sizes do not change for 2.3 s | the defenders run at the lens, wolf and fox in front, the dragon striding behind them on the ground, bees above |
| 21 | 1655-1721 | 55.17-57.40 | 2.23 | side-front inside the mass, one axe-man 50% of the frame height | travels with him, speed matched | the attackers running, a beast bounding at his shoulder, witches flying above |
| 22 | 1722-1784 | 57.40-59.50 | 2.10 | aerial, about 60 deg down | slow descent and drift | the two masses closing over open ground, **the dragon striding at the head of its side, wings folded, its shadow under it** (it is on the ground, not flying); **cut before they touch** |
| 23 | 1785-1854 | 59.50-61.83 | 2.33 | knee height, far out in the gap; the ground is the bottom 2/3 of the frame | **pushes in fast**: figures 10% of the frame height at f1785, 35% at f1815, 50% at f1830 | the meeting, section 4 |
| 24 | 1855-2245 | 61.83-74.87 | 13.04 | lens 1-1.5 m, looking slightly down; figures 25-45% of the frame height; low and looking up for the last blow | **one take that roams** from fight to fight after the two heroes, with whips | the fighting, section 5 |
| 25 | 2246-2281 | 74.87-76.03 | 1.16 | low behind the two heroes, three heavies coming | still, then tips as she sets off | they see the heavies and go |
| 26 | 2282-2535 | 76.03-84.53 | 8.50 | very low (0.3-0.6 m), Dutch 10-20 deg, both fighters whole | circles the pair with whips at 77.2, 77.8, 79.8 and 80.7 s (whips or hidden cuts: the frames between are blur) | the duel with a shield-bearing heavy, section 6 |
| 27 | 2536-2630 | 84.53-87.70 | 3.17 | close on a rider, shaky, Dutch 15-25 deg | travels beside him; **the mount runs over the lens** at 86.5-86.9 s, then the lens holds 0.8 s on the men left on the ground | a rider among men on foot, section 7 |
| 28 | 2631-2759 | 87.70-92.00 | 4.30 | wide, low, in dust and low sun | drifts forward and down | the dragon on the ground among the fighting, section 7 |

**Pace.** Median shot length over the whole piece: **2.4 s** (28 shots). The rush alone (shots 15-23, 38.7-61.8 s):
median **2.3 s**, shortest 0.56 s, longest 4.3 s, and **no two of its nine shots are the same view**. The fighting
(61.8-92 s) is five shots: two long roaming takes (13.0 and 8.5 s) and three of 1.2-4.3 s.

## 2. How the rush is filmed

- **It alternates the two sides**: attackers (15, 16), defenders (17, 18), attackers (19), defenders (20), attackers
  (21), both (22, 23). Each cut answers "and the other side?".
- **Every lens moves with the front**, three ways: slower than the runners so they stream through (16, 18); at their
  speed backing away so they stay the same size (20, 21); flying ahead and coming down to the ground (19). The only
  still lens of the rush is 15, and it is still so that the crest can be empty and then burst.
- **The lens is low.** Grass to chest height in every rush shot but the aerial. Runners are filmed from the front or
  3/4 front, never from behind, until the meeting is over.
- **Few and big in front, the host behind.** In 16, 18, 20 and 21 one to five runners are 45-70% of the frame height
  and sharp; the mass behind them is soft. The only wides of many are the aerial (2.1 s) and the first 1 s of the
  meeting, and in both the lens is moving.
- **Dutch tilt** on the attackers (30 deg in 16, 10-15 deg elsewhere); the defenders' shots are nearly level.
- **Beasts are in the front rank of every view** of their side: bounding at the runners' shoulders (21), coming over
  the lens (19), striding behind the heroes (18, 20).
- **Wipes hide cuts**: the beast over the lens ends 19; a thrown body crosses the lens in 24; the mount over the lens
  in 27.
- **The cut into the meeting** is from the aerial (far, high) to knee height in the gap (near, low), with the ground
  still empty, so the first 1.3 s of shot 23 is the two fronts closing on the lens.

## 3. Bodies in the run

Measured on full-size frames f1400 (46.67 s) and f1827, and on 30 fps crops of f1392-1415 and f1660-1683.

- **Lean.** A sprinting man's trunk is 40-50 deg forward of upright (hips to head), his head ahead of his front knee.
  Heavier men and men in armour lean 20-30 deg. Nobody is upright.
- **Stride.** A step every 6-8 frames (0.20-0.27 s), a full cycle 12-16 frames (rough: read from the feet on 30 fps
  crops). The back leg goes nearly straight behind, the front knee comes up to hip height, and there is a flight phase
  with both feet off the ground (f1400, f1827).
- **Arms.** A man with a sword carries it low and back, blade trailing behind his hip, his free arm pumping; an
  axe-man carries the axe across his body in both hands (21) or overhead as he leaps the crest (15). Shields are
  carried both ways: on the arm at the side (18), and forward across the body (the hero of 20, the front runners of
  23).
- **Phase spread.** No two neighbours are in the same phase: in any one frame of 18 or 20 the front rank shows a
  flight, a landing and a push-off. Men are also at different speeds: the runners of 18 overtake the heroes, and in 16
  the lead man drops back and another takes his place.
- **Faces.** Mouths open, brows down; the hero shouts and points as he sets off (f1400).
- **Speed.** The lines close fast enough that in shot 23 the gap between the fronts, about 30 body heights at f1785,
  is gone by f1827 (1.4 s).

## 4. The meeting (shot 23, f1785-1854, 59.50-61.83 s)

- f1785: the lens is at knee height in the empty gap; the hosts are a thin band across the top third.
- f1785-1815: the lens pushes in; runners come from both sides of the frame; the men ahead of their lines are the
  ones in focus.
- **f1819-1823: the first wind-up** (an axe-man's arm goes back and up, 5 frames). **f1824-1827: the strike** (4
  frames) onto a defender's raised board; contact at about f1827, **1.4 s after the cut**. On the contact frame the
  striker is still in his running stride, back foot off the ground, the axe arm straight out at shoulder height.
- f1827: the dragon is overhead (4-5 body heights up, wings spread) and **begins its breath on the same frame as the
  first blow**; the stream is full by f1835 and held to the cut.
- f1836: a cloud bursts among the defenders where a thrown potion lands.
- f1850: twelve or more figures fill the frame. This wide of many lasts under 1 s, with the lens moving, and then the
  film goes to single fights.

## 5. The fights as the lines mix (shot 24, f1855-2245, 13.0 s)

- **Opens behind an attacker's back** (he fills the left third, Dutch 10-15 deg, 20 frames), then the lens leaves him
  for the heroes.
- **The lens follows the two heroes from one fight to the next.** Each fight is one or two blows. Regular soldiers go
  down on the first blade that lands, where they stand, and **stay**: by 68 s there are eight to ten bodies and their
  dropped weapons on the ground in view, and the fighting goes on over them.
- Blows, by frame: the hero cuts men down at about f1900-1915 and f1930; a magenta burst (a potion or a spell) fills the left third at f1979-1985; **a body flies
  across the foreground at f1995-2003 (the wipe)**; the heroine strikes at f2019-2028 (the man is down by f2031),
  again at f2046-2055 and f2085-2106 (her cut goes on through and she turns with it).
- **The background never stops**: behind every fight, at 3-10% of the frame height, pairs go on trading blows and men
  run through. Counted on sheet `24c` (round 02): 8 to 15 figures fighting behind in a frame, and 3 to 6 bodies near.
  The density of the shot is in that background plane.
- **The last blow of the take, at full rate (f2168-2227).** The lens has followed an axe-man's back toward the heroine
  (f2130-2165), then drops low and looks up:
  - wind-up f2170-2180 (10 frames): the axe goes from his side to overhead, both hands;
  - **hold f2180-2192 (12 frames)** at the top, his trunk arched back, while the lens pushes in under him;
  - her cut f2193-2197 (**4 frames**, the blade a smear) under his raised arms;
  - he is **thrown**: off his feet at f2198, turning in the air f2199-2204, on the ground f2206-2210, slides to f2214
    (a hero's blow, and the only thrown body in the take that a blade throws);
  - hold f2215-2245 (1 s) on the two heroes back to back.

## 6. The duel (shot 26, f2282-2535, 8.5 s)

A hero against a heavy with a shield and a mace, filmed very low with both whole in the frame.

- f2282-2296: the heavy fills the foreground, low angle from behind his hip; she comes at him small in the distance.
- **f2296-2306 she leaps** (0.33 s in the air), sword overhead; f2310-2316 the cut lands on his raised shield (he
  holds the board at 45 deg above his head).
- f2318-2332: he pushes her back with the board; they reset 3 m apart.
- f2334-2340 she winds up two-handed overhead (6 frames), f2342-2346 strikes (4 frames) onto the board; the lens
  **whips with the blow**.
- f2348-2358: blade against board, held, both pushing (10 frames); f2360-2372 **the shield breaks**: pieces fly, he
  staggers back three steps.
- f2378-2424: four exchanges with the mace (he swings wide, she ducks or steps out and cuts back), each 8-12 frames,
  the lens circling.
- f2426-2436: she slides low under a swing; f2450-2458 her last cut (wind-up 6 frames, strike 3).
- **f2460-2476 he goes down backward** over 16 frames, f2478 on his back; **a long dark weapon stands upright from the middle of his body**, a cyan glow at its foot (f2480
  on). Gemini reads it as her pole-blade left in his chest, and round 01 read it as his own weapon in the ground: at
  the sheets' size it stands from his body, so the critic's reading is the likelier. f2480-2535: 1.8 s hold on her, breathing, the battle soft behind.

## 7. The animals

**The dragon** (one, with the defenders in the reference; with Chu in the test):

- In the charge it **strides on the ground behind the front rank** (shots 18, 20): wings folded back and up, neck low
  and forward, its back 2.5-3 body heights high, legs stepping (not sliding), keeping the runners' pace.
- In the aerial (22) it **strides on the ground** at the head of its own side, wings folded (round 01 read it as
  flying: its shadow is under it in every frame of the sheet).
- At the meeting (23) it is overhead and breathes down into the enemy's front from the first blow on (f1827-1854).
  **The breath is a bright, dense, short beam** (blue-white, wider at its far end, from 4-5 body heights up), brighter
  than anything else in the frame and covering none of the fighters.
- At the end (28, f2631-2759) it is **on the ground in the dust**, fighting among the men: it rears (f2655-2665), comes
  down, **grapples an armoured beast** (f2647-2670: its jaws on the beast, the two turning in the dust), and at **f2735-2749 throws the beast into the air** over the fighters (the beast leaves the
  ground at f2737 and is 3 body heights up and turning by f2747), while a cloud bursts in front (f2733 on). Men in
  front of it fight on and one turns to look.

**The big beasts** (the attackers' ravagers; the alliance's hoglins in the test):

- They **bound**: front pair and back pair, the body pitching, about 12-14 frames a bound (rough, from 15 fps sheets
  of f1655-1721 and f1500-1585). Some are ridden.
- One **rears** before the lens (f1530-1536) and then goes over it (f1575-1585).
- In the run they are level with the front rank, a body length from the runners beside them, and the runners do not
  look at them.

**A mount among men on foot** (27, f2536-2630): the rider leans out of the saddle (trunk 30-40 deg to the side), takes
a man on foot by the collar as he passes (f2540-2560) and throws him down; a second man is knocked spinning by the
mount's shoulder (f2584-2596) and is on the ground by f2598; the mount goes over the lens (f2600-2606); **then the lens
stays 0.8 s on the two men lying where they fell** (f2608-2630). The hit is shown, and then what it did.

**Small animals** (wolf, fox, bees, a chicken) run in the front rank of the defenders. The test has none: its story
gives the alliance hoglins and cavalry.

## 8. What the critics hold the test to

1. The rush is a run of views of **alternating sides, no view twice**, every lens moving with the front (the kinds of
   section 2), median near 2.3 s.
2. One shot starts on **empty ground** that the charge bursts into (15), and one has a beast or a horse **go over the
   lens** (19, 27).
3. Runners **lean 40-50 deg**, heavies 20-30 deg, with a flight phase, **no two neighbours in phase**, faces shouting.
4. **Beasts and horses are in the front rank** of their side's views, moving in their own gait (a bound, a gallop).
5. The meeting is filmed from **knee height in the gap**, the lens pushing in, the **first blow about 1.4 s after the
   cut**, by men ahead of their lines, with the dragon's attack beginning on that blow.
6. After the meeting: **single fights of one or two blows**, the lens moving from one to the next, **the dead staying
   where they fell**, the background fighting on.
7. A blow has a **wind-up (5-10 frames), sometimes a hold at the top (up to 12), a strike of 3-5 frames**, and then
   what it did, held.
8. A **duel against a heavy with a shield**: a leaping cut onto the board, the board held against the blade, the
   board broken, the heavy down on his back with his weapon left in the ground, and a hold on the winner.
9. **A beast's or a mount's hit throws a man**, and the lens stays on him on the ground afterwards.
10. The dragon is seen **four ways**: with the charge, over the field, breathing at the meeting, and on the ground
    fighting, where it throws something big.

## 9. Round 02: the critics' corrections, checked on the sheets

Both critics of round 01 corrected these notes. Each correction was looked at again on the shot sheets
(`outputs/references/pillager-invasion-rush-battle/shots/`) on 2026-12-11, and the text above is changed where the
sheet agrees.

| The correction | From | The sheet | Result |
| --- | --- | --- | --- |
| Shot 1: a heavy beast in the left foreground, no dragon behind the attackers | both | `01a` | right; row 1 changed |
| Shots 8 and 9 are held groups with a push-in; only 10 is a dolly along the line | Gemini | `08a`, `09` | right; rows 8-10 changed |
| Shot 11 is from above, 35-40 deg down | Gemini | `11a` | right; row 11 changed |
| Shot 14: the order is a war horn | Gemini | `14` | right; row 14 changed |
| Shots 17 and 18 are one take with a whip pull-back | Gemini | `17`, `18a` | right; row 17 changed |
| Shot 22: the dragon strides, wings folded | Gemini | `22` | right; row 22 and section 7 changed |
| Shot 24: a magenta burst at f1984-2003, a sword kill at f2019-2031 | Gemini | `24c` | right; section 5 already had both, "magenta" added |
| Shot 24: 20-40 figures behind, 5-10 bodies near | Opus | `24c` | the kind is right, the count is high for this sheet: 8-15 behind and 3-6 bodies; section 5 changed |
| Shot 26 ends with her weapon in his chest | Gemini | `26d` | likely right (it stands from his body); section 6 changed |
| Shot 28: the dragon grapples a beast in dust among dozens fighting | Gemini | `28a` | right: 15-25 fighters in the frame; section 7 changed |
| Shields are carried mixed, some forward | Opus | `20`, `23` | right; section 3 changed |
| The breath is a bright dense beam | Opus | `23` | right; section 7 changed |

What the test does with them: its order is the dragon's roar on the levelled staff (Chu has no horn in its cast); its
roll-call is one travelling shot, by the skill's own rule, and not the reference's two held groups and a dolly; its
dragon is in the air from 4.9 s, so its aerial shows it flying; its duel ends by a cut and not a thrust (the sword-fight
skill's rule). `DELIVERY.md` of round 02 lists these as where the test still differs from the reference.
