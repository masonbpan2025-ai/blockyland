# Clip 13, round 01: III.4, the first drum (as planned and as built)

- **The story:** `STORY.md` beside this file (III.4 First Drum word for word, and what its text names).
- **The build:** `outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/clip13/round-01/BUILD.md` (the skills' inventory, the story changes, the first drum's beat, "If I stop now").
- **The battle:** `../clip12/battle.js`: one battle for clips 12-16, played once by `cineArmyBattle.js`. This clip is its time 0 to 32, and **film time is battle time**: nothing is cut inside the window, so every man, horse and arrow is where the record has it at the frame's time (`battle.state`, `battle.horseOf`, `battle.arrows`).
- **Length:** 32.0 s at 30 fps (960 frames), fifteen shots. No title, no end card, no fade at either end (it joins clip 12 and clip 14).
- **Place:** Longspoon (`../clip12/sets.js`), the game's land, sky and fog. Own metres: x east, z south, figures stand at y 4 (in a pool, 0.15 lower).
- **Light:** CINEMATIC_LOOK `natural`, day: clip 12's dawn, the game's fog as the mist. No glare; exposure 0.96. The shadows are centred on what each shot looks at.

## Read first

1. **No arm move the story does not name.** It names two: Lucian reaches for the drumstick (right hand), Corin catches his wrist (left hand). The drummers' strokes are the drumming skill's.
2. **A banner is in a man's hand, always.** The 34 banners are props of bearer templates. The one bearer shot from his saddle (`qiC1:1`, 12.37) falls with his banner in his fist.
3. **Every arrow that hits does something.** The arrows are the record's (`battle.arrows`): a rider struck is thrown from his saddle and lies where he fell, the arrow in his chest; his horse pulls up and stands riderless for the rest of the battle; a miss stands in the mud. The men near every hit answer it, each his own way (`battle.startle`).
4. **Few wides, short and moving:** two (`charge` 2.1 s over the mass, `stopped` 2.4 s turning).
5. **At most five in focus,** by the lens only (`fewSharp`; `deepLens` on the two wides).
6. **A heavy blow shakes the lens** (`impactCam`): the three great drum blows, the pileup, the two CLACKs, the ram through the boards, the riders' falls inside the line, the rider shot from his rearing horse. No other shot shakes.

## The shots

Times are film seconds and battle seconds alike.

| # | Shot | At | Beat | What is seen | Skill and test scene | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | boom | 0.00 | "BOOM-BOOM-BOOM! Qi's colossal war drums shake the mist" | One of the six drums from its drummer's front-left, 17 degrees above the skin: his mallet whipped down at 0.20, 1.05 and 1.90, the trunk driving each blow, his mouth open on each; the lens kicked by each; the azure foot behind him starting to run | DRUMMING S9 (the great drum, great blows 0.85 s apart, `drummer({ hands: 'R', mallet: true, lift: 1.5 })`, `drumAnswer`, `drumFace`, `impactCam` at the skill's size, `fewSharp` on head and skin) | every blow lands on the frame of its sound; the skin is seen; his face is whole and acts; the shake is in this shot only |
| 2 | corps | 2.50 | the drums drive the charge | Three drums raked from the south-west (the drummers' left: a mallet is in the right hand, and from the right it crossed the face on every upstroke), the driving beat at 150 a minute, each drummer his own lift and time; the azure foot of the north wing beyond them | DRUMMING S14 (the first drum, a corps of humanized lists), S8 (the corps raked); ARMY_RUSH_BATTLE copies behind | no two drummers in step; the cut in is on a strike; every face is clear of its mallet |
| 3 | charge | 4.90 | "Haldor's heavy cavalry and azure vanguard roar at full lungs and thunder forward across the plain" | Over the mass from behind and above, gaining on it: four ranks at the gallop, swords up, banners in riders' fists, dust behind; the azure wings running on both sides; far ahead the mud and Luvale's wall in the mist | CROWD_SHOTS `overTheMass`; ARMY_RUSH_BATTLE S4-S6 (the record at 11.4-14 m/s, strides from `strideTime`) | the horses gallop (no slide); every banner is in a hand; the lens never stops |
| 4 | hooves | 7.00 | "only for the horses to flounder into the churned valley mud" | Beside the front rank at the knee, from ahead of it on its right: gold barding, swords up, the riders' faces; at 8.5 the hooves go into the mud and it flies | CAMERA_SHOTS `travelCam` (aim 1, the runners gaining on the lens); the dust kit, brown, for the mud | horse legs gallop on the frame's ground; the first mud flies before the cut |
| 5 | mud | 8.60 | "slow to a stagger. The overloaded second rank cannot stop: horses slide on their haunches into the stalled first rank, riders are pitched onto their horses' necks" | From the mud at the south flank, low and three-quarter on: the front rank flounders past the lens (legs working, a horse 0.22 m deep, riders thrown about); behind it the second rank sits back on its haunches and slides into it at 9.6, riders pitched forward onto the necks; mud thrown from every hoof | HORSE_RIDING S5 (the sliding stop) through the crowd's `rear`; ARMY_RUSH_BATTLE S9-S10 (the record's speeds); `impactCam` on the pile | second-rank horses are seen to sit back while they still move; riders pitch forward; the pile reads as a pile |
| 6 | clack | 10.40 | "Luvale's front rank locks its shields with a deafening CLACK! and the archers behind loose short through the gaps" | Three of the wall from the front, each his own face: at 10.55 the boards come up edge to edge (the middle one shouts), the lens kicked; behind them the archers draw and, from 10.95, loose over the rims | BODY_ACTING `shieldBrace` to the lock under `idle`; FACIAL_ACTING; CROWD_SHOTS S3 (`fewSharp` on three heads); ARMY_RUSH_BATTLE S12 (each archer draws to his own release) | the three boards move on the frame of the CLACK; three faces whole, no two alike; bows are seen to loose |
| 7 | volley | 11.90 | "riders are shot out of their saddles and their horses stand riderless in the mud" | The south flank of the pile square on, from the south: arrows come in from the left; a rider is struck at 12.27 and goes back out of his saddle; the banner bearer beside him at 12.37, his banner going down with him; their two horses stand; arrows that missed stand in the mud; the men near flinch | ARMY_RUSH_BATTLE (`arrowUnseats`: the rider, the horse at `horseOf`, the body, three ways; `arrowAt`; `startle`) | each of the two is hit on the frame an arrow reaches him, falls, stays down; his horse stays; arrows are seen in bodies and in mud |
| 8 | burst | 13.70 | "Four riders burst through the boards" (they come on) | Over the helmets of the wall, from behind and above the men: four riders driving through the mud straight at the lens; the second volley goes out over the wall and three of the riders behind them are shot down | ARMY_RUSH_BATTLE S21 (the record's break-in); CAMERA_SHOTS over-the-shoulder | the four grow in the frame to the cut; the wall's men are braced; riders behind them fall |
| 9 | breach | 15.60 | "Four riders burst through the boards and are shot out of their saddles at the boards" | From inside the line, from the north-west of the hole, at a rider's height: at 16.0 the four smash through the boards (two of the wall thrown down, two cut down), the lens kicked hard; they pull up at the archers' line and the volley loosed at 17.0 takes all four out of their saddles at the boards (17.33-17.6), each fall a kick of the lens | ARMY_RUSH_BATTLE (the record's breach), CAMERA_SHOTS `framedShot` side 75, impactCam | the four seen to come through and fall |
| 10 | bolt | 18.40 | "their horses wheel and bolt back out" | From behind the archers, high over the hole: the four riderless horses wheel on their hinds (18.2-18.8) and bolt back out east through the hole and into the mud, mud flying, over their riders lying at the boards | the record's `plan.bolt`; I13-12 (the wheel stepped round) | four horses seen to turn and run out |
| 11 | closed | 20.20 | "the reserve closes the hole" | From behind and above the hole: the eight of the fill run in round the north of the duke's horse and lock their boards at 22.0 (the CLACK, a felt kick) | the record's `luFill`; I13-2 (the lock) | the hole seen closed |
| 12 | down | 22.30 | "Duke Lucian gets down and hurries on foot to Luvale's great drum" | From in front of the two horses, over the archers: the duke swings down off his horse's right side (21.8), lands at 23.0 and runs past the lens toward the drum | horse-riding S14 (`getOff { quick: true, side: 'R' }`, I13-15) | his feet down and running |
| 13 | rear | 23.60 | "Charging Qi horses rear against the wall of iron-rimmed oak" | Along the boards from the south-east: the bogged front rank rears at the oak (the record's acts, I13-13); the rider of `qiC0b:1` is shot off his rearing horse at 24.77 (a kick of the lens), his neighbour's horse up beside him | the record's `bogAct`, ARMY_RUSH_BATTLE | a rider seen to go off a rearing horse |
| 14 | stopped | 25.50 | "Qi's momentum stops dead" | A turning wide from over Luvale's rear: the wall whole, the horses riderless inside it and before it, the dead, the pile stalled, the azure foot halted behind | crowd-shots `turningWide` | the whole field still |
| 15 | drum | 26.60 | "Corin after him" | At the command drum, from over its north-east: the duke comes round to his place at it (27.0) and stops, breathing hard; Corin swings down off his horse behind (26.6) and comes after | DRUM_WALK (cineGait `route`), S14 | both at the drum |
| 16 | reach | 27.90 | "Lucian reaches nervously for the drumstick lying on the covered drum—Corin catches his wrist" | The two from the duke's left, at the chest: his left hand leaves his side at 28.75, stops a third of the way (29.0), goes again for the stick; Corin's right fist closes on his wrist at 29.5 an inch short of it | cineGesture `perform` (the reach, the catch; arm-gestures `world` keys) | the hand stopped short, held |
| 17 | hold | 30.20 | (the catch held) | Closer, the two faces from Corin's side: the duke looks from his caught wrist to Corin's face; Corin's eyes go to the duke, then back to the field, calm; the grip holds to the cut | FACIAL_ACTING `resolve`, `calm`, `doubt` | the grip held to the cut |

## The marks (Longspoon's own metres)

- **Qi's drums:** six at x 117, 122.5, 128, z -18.2 and 18.2 (`sets.qiDrums`); a drummer east of each, facing west. Full figures at the north three (`boom`, `corps`); the south three are behind both lenses and are not drawn (they are heard).
- **The horse:** four ranks of 14 from x 110-123.8, z -13..13; the front rank moves at 1.0, is at 14 m/s by 3, in the mud (x 30) at 8.5, down to 2.6 m/s by 10.5; the second rank is into it at 9.6. From 10.5 the front rank walks on to the boards (x -8.4 by 22).
- **The four (`qiBrk:0..3`):** through the boards (x -12) at 16.0; stopped at the archers' line; shot 17.33-17.6 at x -11.7..-13.4; their horses wheel (18.2-18.8), bolt east at 3.2 m/s (18.8-21) and stand by 22 at about (-6.0, 5.0), (-2.9, 0.8), (-4.7, -1.3), (-3.9, -3.6).
- **Luvale:** the wall at x -12; the three full figures of `clack` stand at `luW3:2..4` (z 2.4, 3.5, 4.4); the archers at x -16 (the centre fourteen spring back to -18.3 at 15.5 and come up again after 21.3); the fill men from x -26.4.
- **The two who lead Luvale:** Corin mounted at (-19.6, 1.7); **Lucian mounted at (-19.6, -1.7)** (the record's mark; 2026-12-12, the lead), both facing east. Lucian down off his horse's right at 21.8 (lands 23.0) and on foot along DRUM_WALK to `lucianDrum` (-20.25, 4.9) by 28.0; Corin down at 26.6 (lands 27.8) and to (-19.75, 3.98) by about 29.3 (I13-14); his copper sword at his left hip (I13-16). The command drum under its cloth at (-19.2, 4.9), the drumstick on the cloth at its north-west rim.
- **The lenses (as built):** `boom` 3.6 m off drum 0, south-west of it; `corps` (113.3..114.6, 6.05, -15.7); `charge` over the mass; `hooves` beside `qiC0a:3`; `mud` (21, 5.1, 19.5) looking north-east; `clack` 3.6 m east of `wall1`; `volley` (20.6, 5.45, 20.2) looking north; `burst` (-14.2, 7.1, 1.2) looking east; `breach` (-14.6, 5.75, -9.3) looking south; `closed` (-23.5, 9.0, 6.5) looking east; `rear` (-4.6, 4.9, 19.6..18.8) looking north-west; `shot` (-15.6, 7.4, 10.2) looking east; `stopped` turning over Luvale's rear; `reach` (-15.6, 8.25, 1.0) and `hold` (-16.4, 8.0, 2.3), both looking west and down at the two (their heads are at y 7.4, their horses' at 6.8).

## The meaningful sounds (never more than 3 s without one)

Silent start 0 s; silent end 0 s; longest gap without a meaningful sound 0 s (a bed that tells the story is under every second). No fade at either seam. No voice line.

| At | Sound | Source |
| --- | --- | --- |
| 0.00-4.90 | Qi's host (clip 12's bed, carried over the cut) | `sfx-ls12-host` |
| 0.20, 1.05, 1.90 | BOOM-BOOM-BOOM: six drums together, each stroke at its mallet's own time, and a recorded boom under each | `cineDrum.playDrums` on `beat(i)`; `sfx-ls13-boom` (new) |
| 2.50-10.10 | the driving beat, 150 a minute: near (to 4.9), behind the charge (to 8.6), far across the plain (to 10.1) | `cineDrum.playDrums` |
| 0.90 | the host's roar at full lungs | `sfx-ls13-roar` (new), `sfx-c26-roarbed` |
| 1.00-8.60 | the horse at the gallop: hooves, barding | `sfx-ls13-gallop` (new) |
| 2.70, 5.00 | banners | `sfx-banners` |
| 8.45-10.40 | the horses flounder into the mud | `sfx-ls13-mud` (new) |
| 9.25 | the pileup: horses crashing and screaming, armour | `sfx-ls13-pileup` (new), `sfx-c26-neigh` |
| 10.53 | CLACK: the boards lock | `sfx-ls13-clack` (new) |
| 10.95, 14.12, 17.00, 20.52, 23.72, 26.94, 30.12 | the bows of each volley (the record's loosing; louder where the lens is with the archers) | `sfx-ls13-volley` |
| 11.85, 15.02, 17.23, 21.40, 24.62, 27.84, 31.02 | each volley strikes: plate, mud, cries, falls | `sfx-ls13-hits` |
| 12.62, 12.87 | a rider falls into the mud; another at the pile's far end | `sfx-c17-fall` |
| 13.70-16.00 | four horses driving on through the mud; their roar | `sfx-ls13-mud`, `sfx-ls13-roar` |
| 15.92 | the boards smashed through | `sfx-ls13-breach` |
| 16.50 | horses inside the line | `sfx-c26-neigh` |
| 17.53, 17.88 | the four fall at the boards; armour on the ground | `sfx-c17-fall`, `sfx-c16-thrown` |
| 18.10, 18.70 | the riderless horses scream and wheel; they bolt back out | `sfx-c26-neigh`, `sfx-ls13-gallop` |
| 19.30 | the fill men run to the hole | `sfx-armor-run` |
| 21.98 | the boards lock again | `sfx-ls13-clack` |
| 21.80, 24.20, 24.65 | horses rear and scream at the wall | `sfx-ls13-rear` |
| 22.75, 27.60 | the duke drops down and runs; Corin drops down by the drum | `sfx-armor-run` |
| 25.07, 25.12 | the rider falls from his rearing horse; two more at the boards | `sfx-c17-fall` |
| 11.90-32.00 | the stalled field: riderless horses, groans, mud, wind (louder in `stopped`) | `sfx-ls13-stalled` |
| 28.84 | Corin's fist closes on the duke's wrist | `sfx-ls13-grip` (new) |
| 30.30 | Corin's horse blows | `sfx-ls12-blow` |
| under all | low strings: C as the drums beat, A minor in the mud, D minor from the break-in on | the `strings` recipe |

## To record

Twelve story takes, new ids `sfx-ls13-*` (`sfxTakes.mjs` beside this file; OpenRouter, a prompt each): boom, roar, gallop, mud, pileup, clack, volley, hits, breach, rear, stalled, grip. Recorded 2026-12-12 under the lock; the manifest before it is `build-critic/clip13/round-01/sfx-manifest.before-clip13-round01.json`. No voice line.

## Hand-made (clips/INVENTIONS.md, I13-1..)

I13-1 how far a copy's horse sits back for the record's deceleration, and the rider's pitch onto the neck; I13-2 the locked board (the brace with the board brought in to its neighbour and set a hand lower, the three faces over the rims); I13-3 the drumstick in Corin's belt; I13-4 Lucian's crop tucked behind his belt; I13-5 the dust and mud bursts under the record's horses; I13-6 when the three horses at the boards rear; I13-7 the sound.

## Change 3 (2026-12-12 night, the user): Luvale's Fortified Kill Zone

See `../clip12/ANNOTATED_STORY.md`, "Change 3": the layout, the stakes, and what moves in each clip. For clip 13: the arrows come from both flanks across the funnel and the riders fall backwards over their croups; the three slip lines `qi-slip1`..`3` are on the pile. Not built yet.

## Round 04 (the Opus builder, 2026-12-13): every beat a copy of a test scene

Film time is battle time. "Sharp" = faces readable at full size in `round-04/fin.jpg`'s frames. Copies are read-only imports or numbers copied with file:line; no check scripts ran (BUILDER_CRITIC section 0). Beside sheets: `EP/build-critic/clip13/round-04/beside-1..4`.

| shot | film s | the test scene copied (file:line) | what it shows | sharp |
| --- | --- | --- | --- | --- |
| boom | 0-2.5 | DRUMMING S1 (as before, `framed` DRUMMING) | a Qi drummer's great blows | 1 |
| corps | 2.5-4.9 | DRUMMING S5, a corps before its host | the corps at the drums | 2-3 |
| charge | 4.9-7.0 | as round 01 (far fixed lens) | the charge from behind the wall | 0 |
| hooves | 7.0-8.6 | as round 01 | horses in the mud | 2 |
| mud | 8.6-10.4 | HORSE_RIDING S5 rear lens, `armyRushBattleMoves.js` 425-426 (S5cam: .9 hY ahead, 1.55-.065u hY left, .18 hY up, look .61 hY, fov 44) | the south end of the front rank sliding into the pile | 2-3 |
| clack | 10.4-11.9 | as round 01 | the boards lock, wall faces | 3 |
| volley | 11.9-12.8 | HORSE_RIDING struck4 (t075133); `armyRushBattleChase.js` 31 one path, `armyRushBattleJoust.js` 41 carry | the rider (kit) shot from the bog, horse lurching on | 1 |
| volleyD | 12.8-13.7 | HORSE_RIDING down4 (t076033); `armyRushBattleChase.js` 55 unseat, 'back' (the story's "backwards over their croups"); landing lens square to the horse's way, `impactCam` felt | he lies in the mud; the horse stands 3 m on (stand 1.6 s) | 1 |
| burst | 13.7-15.6 | ARMY_RUSH S9 (t019233), S25's numbers `armyRushBattleMoves.js` 221 (chest-high, fov 40) | the four coming at a low lens | 4 (+ the rank behind, see "short") |
| breach | 15.6-18.4 | ARMY_RUSH S21 (t040267), cut5's numbers `armyRushBattleMoves.js` 400 (1.75 m up, fov 44, roll .02, closing .45 m/s); the place from the army kit's `clearSpot` side-on behind the wall | the four through the boards among the wall, shot; off backwards as their horses wheel | 3-4 |
| bolt | 18.4-20.2 | ARMY_RUSH S9 low lens / CROWD_SHOTS S5 a runner crosses the lens; S25's numbers | the riderless horses bolt out past the lens; the four lie behind them at the boards | 0-2 |
| closed | 20.2-22.3 | ARMY_RUSH S5 boards up (t011367), `armyRushBattleMoves.js` 140 anvilAdv (4.6 m, 1.0 m up, fov 34, roll .04, slide .9 m/s) | the fill closes the hole | 4-5 |
| down | 22.3-23.6 | as round 01 (HORSE_RIDING S14 quick dismount) | the duke down off his horse | 2 |
| rear | 23.6-25.5 | ARMY_RUSH S23 (t042767), `armyRushBattleMoves.js` 430-431 AB5 (1.95-.06u hY abeam, .5 hY up, look .74 hY, fov 40) | a Qi rider up on his rearing horse at the oak (mounted kit rider, not shot) | 1 |
| stopped | 25.5-26.6 | as round 01 (turningWide) | the charge stopped at the wall | 0 |
| drum | 26.6-27.9 | as round 01 | the lords at the command drum | 2 |
| reach | 27.9-30.2 | CAMERA_SHOTS S15 both-sharp 3/4 two-shot (t030033), side -10 from Corin's side, facing east | Lucian's hand to the stick, Corin's catch | 2 |
| hold | 30.2-32.0 | CAMERA_SHOTS S15 (t030600), side 40, facing east | Lucian afraid, Corin stern, eyes on the field past the lens | 2 |

The dead let go of their swords (I13-18); the record's arrows thick only far from the lens (I13-19); no horse stands over a man in any frame looked at (the four fall west, their horses run east).

## Round 05 (the Opus builder, 2026-12-13): the fix round on round 04's two reviews

Supersedes the "Round 04" table where they differ. Test frames corrected (both critics): struck4/down4 are HORSE_RIDING t044033-t046300 (S8), not t075133/t076033 (S14); the mud is S5's sliding stop (t031900-t032600), not its rear. Sharp counts are by eye on `EP/build-critic/clip13/round-05/fin.jpg`'s frames.

| shot | film s | copy of (file:line) | sharp |
| --- | --- | --- | --- |
| boom | 0-2.5 | DRUMMING S14, its lens (`drummingMoves.js` 112: 3.1 m before the skin, 1.25 aside, 1.78 up, look .7 past at 1.5, fov 40, pushIn .035, arc -2), `impactCam` on the great blows | 1 |
| corps | 2.5-4.9 | round 01's (no host behind: short) | 3 |
| charge | 4.9-7.0 | CROWD_SHOTS S4 `turningWide` (as `stopped`), 20 degrees in 2.1 s | 0 |
| hooves | 7.0-8.0 | round 01's travelCam | 3-4 |
| mud | 8.0-10.5 | HORSE_RIDING S5 `stop` (`horseRidingMoves.js` 164-169 P2 `stop` + `skids`, lens 514): one second-rank kit rider (MUD2) sliding to a stop; "The mud! My horse is sliding!" is his, on his face | 1-2 |
| clack | 10.5-11.9 | as round 04 | 3-5 |
| volley / volleyD | 11.9-13.7 | ARMY_RUSH S11 / HORSE_RIDING S8 struck4 at the test's own numbers (`armyRushBattleMoves.js` 186: 1.23 and 1.48 heads); down at spread 110 (352-354) | 1 / 1 |
| burst | 13.7-15.6 | ARMY_RUSH S9; the four are kit riders now, no other rider within 7 m of them; "Hold! Hold! I can't stop!" is the lead rider's | 4 |
| breach | 15.6-16.45 | ARMY_RUSH S21/S22 from outside the press (clearSpot east-south-east, 7-8.5 m), the wall braced at the lens as the horses smash in | 3-5 |
| archers | 16.45-17.2 | ARMY_RUSH S12 / the alliance rush's `archers`: the north flank's two kit archers (side-on, the test's stance, `armyRushBattleFilm.js` 325/332/335/379) loosing at the four; clip 14's `loose` lens (5 m, fov 34) | 4-5 |
| strike | 17.2-18.9 | HORSE_RIDING S8 struck4 on one of the four (`strikeCams`, test numbers); all four are down by 18.88 | 2-3 |
| bolt | 18.9-20.2 | ARMY_RUSH S9 low lens, clearSpot 15-16.5 m outside the lanes | 0-2 |
| closed | 20.2-22.3 | ARMY_RUSH S5 anvilAdv on the three fill men nearest the hole | 3 |
| down | 22.3-23.6 | HORSE_RIDING S14; Corin's head inside the frame | 2 |
| rear | 23.6-25.5 | ARMY_RUSH S23 AB5 from the horse's own heading; the horse walked west into the oak and up (HORSE_RIDING S5 rear 9/16/7); "It's like riding on ice!" is his | 1 |
| stopped | 25.5-26.6 | CROWD_SHOTS S4 `turningWide`; the mud brown | 0 |
| drum | 26.6-27.9 | HORSE_RIDING S14 (Corin's dismount in frame) | 2 |
| reach | 27.9-30.2 | CAMERA_SHOTS S15, side 25: both faces | 2 |
| hold | 30.2-32.0 | CAMERA_SHOTS S15; Corin hard-eyed (`fury` .3), the grip in `also` | 2 |

## Round B-25 (the Opus builder, 2026-12-14): the volley from its order, two close hits, nobody vanishes, one dismount, the duke's line; with B-28's test scenes

The user's notes B-25 and B-28 ("use the scenes in the skill tests as much as possible": `EP/build-critic/scene-max/OPPS-clip13.md` rows 1 and 2). Supersedes the tables above where they differ. **Each shot has its own battle clock** (`timeline.js` `SB`, as clip 14's `BT`): a shot may go back over a moment another shot showed elsewhere (the volley is seen from its order, under its arc, then at its target). Kind: **copy** (of a test scene, file:line), **crowd** (the record's copies, a crowd lens), **invented** (INVENTIONS). Sharp counts by eye on `EP/build-critic/clip13/b25/fin.jpg`.

| shot | film s | battle s | beat | kind: test scene (file:line) | sharp |
| --- | --- | --- | --- | --- | --- |
| boom | 0.00-2.50 | 0-2.5 | the first great drum | copy: DRUMMING S14 (`drummingMoves.js` 112) | 1 |
| corps | 2.50-4.90 | 2.5-4.9 | the drum corps answers | copy: DRUMMING S5 | 3 |
| charge | 4.90-6.40 | 4.9-6.4 | both hosts closing (cut from 2.1 s) | crowd: CROWD_SHOTS S4 `turningWide` | 0 |
| ahead | 6.40-7.60 | 6.4-7.6 | from ahead of Qi's front rank, backing away as it comes: the riders roar | copy: HORSE_RIDING V `ahead4` (`horseRidingMoves.js` 530) | 3 |
| whip | 7.60-8.60 | 6.9-7.9 | the cut lands on a roaring footman's face, whips out to the knee; the runners pass | copy: CAMERA_SHOTS S6 `whip` (`cameraShotsFilm.js` 351, `whipIn`) | 1 |
| under | 8.60-9.50 | 7.6-8.5 | low among the hooves as the rows reach the wet clay | copy: HORSE_RIDING V `under4` (`horseRidingMoves.js` 531-534) | 1 |
| mud | 9.50-12.00 | 8-10.5 | the sliding stop; "The mud! My horse is sliding!" | copy: HORSE_RIDING S5 | 1 |
| clack | 12.00-12.90 | 10.5-11.4 | the boards lock | invented: round 01's lens (OPPS row 4 not taken) | 3 |
| rank | 12.90-14.80 | 7.95-9.85 | the north flank's eight northernmost behind their stakes, each at his own moment of the draw; their captain (`luCaptain0`, new) calls "Archers—draw!", his arm up on "draw" (9.35) | copy: ARCHERY S3 (`archeryMoves.js` 30, 33, 43-47, 93-96, 110, 118-124; lens 268) | 1 |
| order | 14.80-16.20 | 9.85-11.25 | the captain from his knee: "... Loose!", the arm cut down at the enemy (10.8); the rank looses 0.2-0.5 s after it, nobody together (10.98-11.22) | copy: ARCHERY S3 (`archeryMoves.js` 120-124; lens 269) | 1-2 |
| sky | 16.20-17.20 | 11.2-12.2 | under the arc: the arrows go up over the stakes toward the pile | copy: ARCHERY S3 lens 270, brought from 9.5 m to 7 m out and its look from 4.3 to 3.4 m up (our rank looses low) | 0 |
| volley | 17.20-18.37 | 11.6-12.77 | close on the rider at the pile's south end (qiC1:0): luAN:9's arrow comes across the frame into him (12.45), the answer on the hit frame, thrown back | copy: HORSE_RIDING S8 `struck4` (`horseRidingMoves.js` 527), on his open side (`b25/edge.mjs`) | 1 |
| volleyD | 18.37-19.77 | 12.7-14.1 | he lands on his back (13.26), the arrow in him; his horse lurches on and stands | copy: HORSE_RIDING S8 `down4` (528) | 1 |
| burst | 19.77-21.67 | 13.7-15.6 | the four drive at the boards | copy: ARMY_RUSH S9 | 2 |
| breach | 21.67-22.53 | 15.6-16.47 | through the boards | copy: ARMY_RUSH S21/S22 | 2 |
| archers | 22.53-23.30 | 16.45-17.22 | the flank looses at the four | copy: ARMY_RUSH S12 | 3 |
| strike | 23.30-25.40 | 16.95-19.05 | close on one of the four (qiBrk:1): the arrow in him (17.39), the answer, slumped in the saddle as his horse wheels (a U-turn from a halt over 1.2 s), going off over the croup as it runs (lands 19.70, in `bolt`) | copy: `struck4`, on his open side, its place held still (his horse stands at the boards before it wheels: travelCam swung round it) | 1 |
| bolt | 25.40-26.57 | 19.05-20.22 | the four's horses bolt out through the hole, the last of the four landing behind them (19.34-19.70); every man of the wall and the fill stays | copy: ARMY_RUSH S9 | 0 |
| closed | 26.57-28.67 | 20.2-22.3 | the hole closed; the four lie where they fell | copy: ARMY_RUSH S5 | 2 |
| down | 28.67-29.97 | 22.3-23.6 | the duke's dismount: **the one shown** (Corin gets down at 23.65, unseen, under `rear`) | copy: HORSE_RIDING S14 (`R.getOff` quick) | 2 |
| rear | 29.97-31.87 | 23.6-25.5 | a rider up on his rearing horse at the oak; "It's like riding on ice!" | copy: ARMY_RUSH S23 (OPPS row 3 not taken) | 1 |
| stopped | 31.87-32.97 | 25.5-26.6 | the field stopped | crowd: CROWD_SHOTS S4 `turningWide` | 0 |
| drum | 32.97-35.63 | 25.3-27.97 | the duke runs in to the drum (there 25.64), Corin after him (25.79-26.43); the duke, eager: "They're stuck in the mud—now's our chance! Let our reserve cavalry out!" (`lu-reserve`, from 26.1) | copy: HORSE_RIDING S14; FACIAL `faceScript` (joy, his look on the field, then the drumstick); walks `Gait.paced` 5.8 / 5.6 m/s | 2 |
| reach | 35.63-38.20 | 27.95-30.52 | on "Let our reserve cavalry out!" his hand goes for the drumstick (28.72); Corin grabs his wrist (30.05): 2 frames of anticipation, 4 of strike, a dead stop, the fist held on the wrist | copy: CAMERA_SHOTS S15 (lens); BODY_ACTING S11 the grab (`bodyActingMoves.js` 489-509, 513, 529) for Corin's arm; the duke's reach: cineGesture keys, as round 05 | 2 |
| hold | 38.20-39.70 | 30.5-32 | the two at the drum, held | copy: CAMERA_SHOTS S15 | 2 |

**Share:** 21 of 25 shots copy a test scene; `charge` and `stopped` are crowd lenses; `clack` is round 01's own (invented).

**Nobody vanishes** (`EP/build-critic/longspoon/VANISH.md`): the B-19 thinning (the N nearest of each army round a focus) is gone; the lens cull keeps all but a copy the lens is inside (1.0 m); a hero's skip set holds only riders inside his horse at that moment (1.6 m); a hero struck from his saddle stays lying where he fell in every later shot (`after`); a dead man where a kit horse runs is moved aside once for the whole clip (`NUDGE`); every army, the leaders, their horses, the covered drums, the drumstick and the captain are drawn in every shot of Luvale's side. The close hits are on riders with open ground on the lens's side, so no one is taken away for a lens.

Recorded (`voices.js`): `lu-cap-loose` (luCaptain, Gemini Iapetus, 3.21 s), `lu-reserve` (Lucian, Algieba, 4.24 s).

## Parity round (2026-12-15, the clip 15 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). For each shot's "falls short" line, see `build-critic/clip13/parity/PARITY.md`. The Change column says what this round did about it.

| Shot | Mark | Change this round |
| --- | --- | --- |
| boom | copy of DRUMMING S14 | none. The mallet comes up late because the great blows are keyed to the drum's sound (E.GREAT). A closer lens over the shoulder is left for a later round. |
| corps | copy of DRUMMING S5 | none. The drummers face west to their host, so a face-on lens looks east over empty ground. The side lens keeps the host behind them, as the round 06 note asks. |
| charge | lens of CROWD_SHOTS S4 | as before |
| ahead | copy of HORSE_RIDING V `ahead4` | none (left for a later round) |
| whip | copy of CAMERA_SHOTS S6 `whip` | none (the whip blur is left for a later round) |
| under | copy of HORSE_RIDING V `under4` | as good |
| mud | copy of HORSE_RIDING S5 `stop` | the mark only. The hinds do not sink: the horse's pose comes from the shared battle record, which belongs to clip 14. |
| clack | crowd | as before |
| rank | copy of ARCHERY S3 `rank` | none |
| order | copy of ARCHERY S3 `order` | none. The arm cut is keyed to the captain's "Loose!" in his take. |
| sky | copy of ARCHERY S3 `sky` | fov 38, not 52: the arrows pass bigger |
| volley | copy of HORSE_RIDING S8 `struck4` | none. The rider is whole in the middle of the frame, the arrow lands and he is thrown back; the lens is struck4's own numbers. |
| volleyD | copy of HORSE_RIDING S8 `down4` | as before |
| burst | copy of ARMY_RUSH_BATTLE S9 | The lens is 3.6 m out from the four (it was 2.2) and 1.5 m up, and it stops 1.4 m before the boards. In the last third, a Qi rider and then a Luvale shield man had crossed it. |
| breach | copy of ARMY_RUSH_BATTLE S21 | none |
| archers | copy of ARMY_RUSH_BATTLE S12 `archers` | S12's low wide: 0.85 m up, fov 48 (it was 1.3 m and fov 34), so their heads are whole |
| strike | copy of HORSE_RIDING S8 `struck4` | struck4's place, raised to 2.7 m, over the heads of Luvale's wall. From chest height, a wall man's back had filled the middle. |
| bolt | lens of ARMY_RUSH_BATTLE S9 | the mark only. No test scene shows riderless horses bolting away. |
| closed | copy of ARMY_RUSH_BATTLE S5 | as before |
| down | copy of HORSE_RIDING S14 `hurryOff` | the mark only (the lens is left for a later round) |
| rear | copy of ARMY_RUSH_BATTLE S23 `rear` | The lens is behind the boards, over the wall's helmets: 4.4 m before the horse and 3 m up. Horse and rider are whole. S23's side lens at 5 m had stood behind the horses pressed along the wall. |
| stopped | crowd | as before |
| drum | invented: the two come round to the command drum and stop (cineGait `route`) | the mark only. Corin's dismount (HORSE_RIDING S14) happens off this lens; no test scene has two men walking to a drum. |
| hollow | lens of HORSE_RIDING S9 | new on 2026-12-15 (the audit's B row): clip 12's `hollow` lens on Luvale's hidden horse |
| reach | copy of BODY_ACTING S11 | the two-shot is size 1.4, not 1.0, so the grab is inside the frame |
| hold | copy of CAMERA_SHOTS S15 | as before |
