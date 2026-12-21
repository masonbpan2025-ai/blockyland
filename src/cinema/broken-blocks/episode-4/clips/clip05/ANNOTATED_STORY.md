# Clip 5 · annotated (PLAN.md row 5, I.2c; the full order, 2026-12-19; round 02 the same day)

**The text:** `clip05/STORY.md` (STORY.md I.2c, from "BOOM! Chu charges" to "They're through! Run! Run!").

**The battle:** the shared `redwater/battle.js battle()`. It is cineArmyBattle, with the alliance-rush test's plan turned to the Redwater, played once from the order.
- **Its clock (round 02, G F-13):** its second 0 is the BOOM, so s = t - 0.40.
- **Its meetings:** the fronts meet at s 5.83 (film 6.23), z -60.2.
- **The break:** at s 16.45 (film 16.85). It was at 13.5.

## Step 0 · the menu pass and the skills inventory

| Moment | Skill scene (the test it copies) | Calls |
| --- | --- | --- |
| BOOM: the drums | DRUM S6 (the commander's order) + S8 (two skins from the front) | clip 4's `DR.drummer` players run on; all four on one stroke at 0.40, with the shout (`drumFace` at full); `frameFor` with `also` on the second skin, Zoltan's head and his raised sword |
| Chu charges | CROWD S4 (from high), S5-S6 (from the grass); ALLY-A `stream` / chuRun | `battle.list` through `AB.copyPose`; full figures on their own copies' tracks by cineGait `route` and `A.runStyle`; the sword raised by `A.reach` via the side (BODY S7), in the grass too (F-03) |
| The lines meet | ALLY-B meet (`allianceRushActsB.js` III: knee height, travelling), ARMY S14 (the cut 11 frames before the contact) | the lens on one of the battle's front pairs (`B.pairs`), `Camera.fewSharp` on its two heads |
| A Sorrel man and a Chu man trade cuts | SWORD act II clashB, apart, bind (`A` 32.77-34.3); act V duck5, the cut, slow5 (`finisherSlowMo`) | `createMoves` placed on the field as `armyRushBattleDuels.js` places a pair; the test's own clock with its slow motion; the cut and the fall from the struck man's front (the lead's S-04); the dropped sword (`A.dropPath`) laid flat |
| Milo fights the Chu captain | SWORD act III (board, block, lean, bash: ARMY S16-S17); CAMERA_SHOTS S18 `board3` for the block | `createMoves` (Milo is the test's Balin with the board; the captain is its raider, left-handed); `boardFrame` from `armyRushBattleFilm.js`; the sweep cut (F-11); then the test's live guards (`A.idle` on the kits' guards) |
| Borne back | CROWD S7 `overTheMass` (a moving big view) | over Chu's backs, on all of Sorrel's men (a fixed set) |
| The break | CAMERA_SHOTS §21's few | the three in the sword test's guard, walking back (cineGait `back` legs), then `runStyle` pump |
| The rout | ARMY S24 (`armyRushBattleMoves.js`: back [27, 9], up [21, 17]) | `Camera.overTheMass` on a smooth centre (G F-14) |
| Three at the lens, "They're through! Run! Run!" | ARMY S25 + FACIAL_ACTING `fear` / `alarm` | each on his own lane 1.7 m apart (G F-01); `runStyle` pump, no brace; one looks back (`headYaw`, `twist`); `ep4-crowd-through` |
| Past the knoll | CAMERA_SHOTS `frameFor` + `pushIn` | `frameFor(sorin, { also: the rout's centre })` |

## Step 2 · the shots

Times come from `clip05/timeline.js` (27.87 s). Every lens is its test's: `frameFor`, the sword-fight test's own `cams` through the placement, `fewSharp` (at most five sharp, the copies soft), and `deepLens`.

| # | Shot | Time (s) | What | Test shot |
| --- | --- | --- | --- | --- |
| 1 | boom | 0-1.4 | The lead drummer and the next skin, Zoltan's sword up behind them. The BOOM at 0.40, all four together, with the shout | DRUM S6 + S8 |
| 2 | high | 1.4-3.0 | From high in the west, Chu's whole front runs; Sorrel's line goes to meet it | CROWD S4 |
| 3 | grass | 3.0-4.0 | Low, ahead of three of Sorrel's front rank running at the lens, swords up | CROWD S5-S6 |
| 4 | stream | 4.0-5.87 | Beside Chu's front at the run: clips 3-4's three, swords up | ALLY-A chuRun |
| 5 | meet | 5.87-7.4 | At knee height on a front pair; they touch at 6.23 | ALLY-B meet, ARMY S14 |
| 6 | clashB | 7.4-7.9 | The pair: two clashes (7.47, 7.70) | SWORD clashB |
| 7 | apart | 7.9-8.3 | Apart | SWORD apart |
| 8 | bind | 8.3-8.93 | The overhead caught on the high blade (8.60) | SWORD bind |
| 9 | duck | 8.93-9.57 | The Chu man's cut at his head, ducked (9.53) | SWORD duck5 |
| 10 | cut | 9.57-9.83 | The cut across his chest (9.80), from his front | SWORD cut5's beat (the lead's angle) |
| 11 | slow | 9.83-11.13 | In slow motion he goes down where he stands. His sword falls and lies flat | SWORD slow5 |
| 12 | board | 11.13-12.13 | Milo and the captain face to face, the board up | SWORD board |
| 13 | block | 12.13-12.93 | The captain's cut lands on the board (12.60), seen from the board's face | CAMERA_SHOTS S18 board3 |
| 14 | lean | 12.93-13.57 | Milo's level cut; the captain leans out of it (13.27). Cut before the sweep | SWORD lean |
| 15 | bash | 13.57-14.67 | The bash (13.97) with the shake; then both in guard, 0.5 s: Milo fights on | SWORD bash, ARMY S17 |
| 16 | borne | 14.67-16.07 | Over Chu's backs, the line pressed: a moving big view | CROWD S7 |
| 17 | give | 16.07-17.67 | The three give ground in guard; at the break (16.85) they turn and run | CAMERA_SHOTS §21 |
| 18 | rout | 17.67-20.27 | Over the rout from high behind it. Milo goes with it; the captain walks on with Chu | ARMY S24 |
| 19 | three | 20.27-23.67 | The same three at the lens on their lanes; the line at 20.62 | ARMY S25 |
| 20 | past | 23.67-27.87 | Sorin and his book; the runners past the knoll behind him, crying out | frameFor + pushIn |

## Done when

- **The drums:** the BOOM is on the lead drummer's stroke, and Chu runs from it. The drums run on from clip 4 with no fade.
- **Movement:**
  - Every runner's feet are planted (routes, not slides), and every soldier in view acts.
  - Nobody vanishes on screen: a copy left out is left out from cut to cut, and the sets are made before the first frame.
  - Nobody stands still inside a marching block.
- **The fights:**
  - Each blow lands on its frame on the blade's own point, and the struck man answers on that frame.
  - He goes down where he stands and stays down; nobody is thrown by a blade.
  - The finisher is in the test's slow motion, from the struck man's front.
- **Milo:** he fights on, in guard after the bash, then goes with the rout. The three never touch.
- **Sorin:** he stays on the knoll with his book; the rout passes behind him. The last shot is Sorin with the runners going past.
- **The faces:**
  - at most five sharp in any shot;
  - the soldiers grim;
  - the runners afraid (FACIAL_ACTING fear and alarm), each in his own way.
- **The boards:** no board glows.

## The meaningful sounds

Only story sounds are marked meaningful. By the cue table:

| From (s) | What |
| --- | --- |
| 0-6.23 | Chu's war drums (`drumCorps`, clip 4's beat run on), with the BOOM at 0.40; then the drums run on, 9 dB down, to the end |
| 0.52-6.23 | Chu's charge (`sfx-e5-charge`); 2.85 Sorrel's cry (`sfx-e5-sorcry`) |
| 5.45 (crash 6.23) | the lines meet (`sfx-e5-clash`) |
| 7.33, 7.56, 8.46 | the pair's two clashes and the bind (`sfx-swords-shields-2`) |
| 9.23, 9.16 (cut 9.80), ~10.45 | the swing past the head, the cut, the fall (`sfx-e5-cut`, `sfx-e3c-thuds`) |
| 12.22, 12.72, 13.82 | the board, the level cut, the bash (`sfx-e5-board`, `-cut`, `-bash`) |
| 14.67, 16.60 | the line pressed (`sfx-e5-clash`); the break (`sfx-e5-rout`) |
| 20.62-22.95 | `ep4-crowd-through` |
| 20.17-27.8 | the three's feet (`sfx-e4-mudsteps`); 24.1, 25.6, 26.7 the runners' cries (`sfx-e5-cry1`-`3`) |

The drums alone keep every stretch under 3 s (a stroke every 0.23 s).

## To record (done; each a new id)

- `ep4-crowd-through` (sorrelRun, Achird, 2.33 s): `scripts/narrate-claude.mjs broken-blocks-4-clips ep4-crowd-through --tts=gemini`.
- `sfx-e5-charge`, `-sorcry`, `-clash`, `-board`, `-cut`, `-bash`, `-rout`; in round 02, `sfx-e5-cry1`, `-cry2`, `-cry3`: all with `clip05/sfxTakes.mjs` (an SFX prompt only).

## Decisions (for the record)

**The battle:**
- The rout runs west-north-west past the knoll (`battle.js` rout target [-70, -82]).
- In round 02 the break is at PT.rout 16.45, and the battle's second 0 is the BOOM.
- After the break, Chu walks on at 1.4 m/s (`CHU_ON`).
- Sorrel's anchor gives BORNE 3 m before the break. The engaged men hold their ground, so the line's giving is told by the three in `give`.

**The fighters:**
- The captain fights as the test's raider: left-handed, with no board.
- The captain is drawn on the track of the chuInf0 man at clip 4's place for him, and that copy is never drawn.
- Milo's fight is at (-10, -61.2); the pair's is at (3, -61.2).

**The lead's decisions (round 02):** S-04 (the finisher in slow motion, from his front), S-08 (act II before the duck), and F-11 (the sweep cut).
