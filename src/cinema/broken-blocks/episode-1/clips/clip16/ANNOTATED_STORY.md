# Clip 16, round 01: VII.12-VII.15, no banner answers, and the gate falls (as planned)

- **The story:** `STORY.md` (the beats word for word, with the dated notes of 2026-12-08 that fit them to the skills).
- **The build:** `outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/clip16/round-01/BUILD.md` (the skills' inventory: each moment, its test scene and the code it is copied from).
- **The plan from above:** `.../clip16/round-01/builder/gate-plan.svg` (the gate, the passage, the five men, the ram, the leaves' swing, the throws, the lenses).
- **Length:** about 46.7 s at 30 fps.
- **Places:** all six in one world (clip 11's `buildWorld({ places: [...6], gameLand: true })`), each far from the others. From each realm the beacon is a far light at its true bearing (Qin 87°, Qi 271°, Yan 228°, Jin 182°, Chu 42°): the episode's `beam(..., { far: true })` 560 m from the lord toward the beacon, its height scaled by 560 / the true distance, its width held to about 3 px.
- **Light:** CINEMATIC_LOOK `natural`, night (N4) with one local source each (N5): the realms' NIGHT of clips 10-11 (Qin: lava and the wall torch; Qi: a candle; Yan: snow-light; Jin: two braziers; Chu: the swamp's lanterns); the Citadel's siege light of clip 15 (the torches in the passage, the ram's torches, the roof fires, the beacon behind the city). The night rule: mean ≥ 0.16, faces > 0.10.

## The shots

Times are film seconds. "Done when" is what the still must show beside the test's frame (`outputs/references/skill-tests/<NAME>/frames30/tNNNNNN.jpg`).

| # | Shot | At | Beat | What is seen | Skill and test scene | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | qinBack | 0.00 | VII.12 Qin | Over Ignis's right shoulder on his wall walk (x -73.5, floor 14), the badlands at night, the white pillar far on the horizon | CAMERA S1 held push-in (`framedShot` + `pushIn`, CAMERA t000700); FACIAL `notice`, `look` at the light | the pillar is a thin bright line on the horizon, his head and shoulder dark in the near frame |
| 2 | qinFace | 1.00 | VII.12 Qin | His face from the light's side: "Another joke. Let it burn." with contempt; on "Let it burn." he turns his back (a turn on the spot, small steps) and walks away along the wall toward the gatehouse | FACIAL S4 `contempt` (t028400); BODY: `route` turn on the spot and walk; the crossbow carried as cast.html | his feet step through the turn and the walk, nothing slides; contempt reads before the turn |
| 3 | qiDoor | 5.30 | VII.12 Qi | From over the headboard: his nightcap, the quilt, the footboard, the open west doorway and the pillar in it | CAMERA S1 push-in | the pillar is inside the doorway's frame |
| 4 | qiFace | 6.30 | VII.12 Qi | Florin propped on his pillows, groggy, eyes half open; "Fool me three times... goodnight." and under it both hands over his head, eyes shut | FACIAL S1 groggy (wren, t003300: propped back, `sitFloor`, lean back), FACIAL `asleep` lids; ARM G16 `cower` (t035333-t036967) | hands at his temples 7 frames after the start, held to the cut; no hand through the cap or the quilt |
| 5 | yanBack | 9.70 | VII.12 Yan | Over Aaron's shoulder on the rampart in the snow (the game's snowfall), the pillar SW on the horizon | CAMERA S1; the game's `WeatherManager` snow, moved by film time | flakes 2-7 px, falling; the pillar readable |
| 6 | yanFace | 10.70 | VII.12 Yan | His face, still, deadpan, 2.5 s of silence from the cut to his line; "...No." | FACIAL `neutral` held, a blink, `thinking`; CAMERA S1 push-in 8%/s | the silence is 2.5 s, his line at 12.20 |
| 7 | jinBack | 13.40 | VII.12 Jin | Behind George and Tusker in the yard, the gate open before them, the braziers, the pillar through the gate | CAMERA S1 | both read as two figures, the pillar inside the gate |
| 8 | jinPair | 14.40 | VII.12 Jin | Front two-shot: George "Should Jin ride?" (uncertain), Tusker "You decide. You ALWAYS decide." (sulky); then they look at each other, nobody moves (0.9 s) | FACIAL S9 regent and lord (`pairCam`: fov 30, 2.45 m, drift 0.3 m; t054233); CAMERA S15 `twoSharp` | both faces sharp; the look at each other is the heads and eyes only, under 1 s |
| 9 | chuBack | 21.20 | VII.12 Chu | Wide behind Vira on her deck, the little table at her side, the mist, the pillar NE over the water; she takes her cup | ARM G8 cup taken (t019733) | the hand closes on the cup, the cup leaves the table in the hand |
| 10 | chuFace | 22.20 | VII.12 Chu | She sips, lowers the cup to her chest; "I remembered." smiling | ARM G9 drink (t020367-t020567), FACIAL `smile` (t030400) | the cup's rim at her lips, tipped; the smile on the line |
| 11 | city | 25.80 | VII.13 | Big view over the plain: the horde pressing at the moat, the walls' torches, the burning roofs, and behind the city the beacon on its mountain; "The beacon burned hour after hour..." | CROWD S10 `flight` (the lens moving every frame); ARMY_RUSH the mass never stands | no copy stands still; the beacon's pillar behind the city |
| 12 | duel | 28.30 | VII.13 | On the wall walk a Praetorian takes an End-Walker's cut on his board, glances over his shoulder at the south road, and leans out of the level cut | SWORD_FIGHT act III's first two exchanges, stood for these two bodies (round 03, B-51): `swordKit` on both, the close diagonal laid across the board by `standCut` (`on: 'board'`), as `swordFightMoves.js` S6; its lens side-on, both bodies whole: t011467; ARM `look` between the block and the lean | the two torsos apart on the screen every frame; the glance is eyes then head, back before the lean |
| 12b | road | 29.53 | VII.13 | From the gatehouse walk, past the horde's dark mass below, the south road running away empty into the night | CAMERA S1 push-in; `deepLens` | the road is empty to the fog |
| 12c | lean | 30.63 | VII.13 | (round 02: the duel in two shots, as clip 15 round 05b films duel A) the End-Walker's level cut at his neck, leant out of, from its own side-on lens (round 03: the End-Walker cuts and the guard leans, as row 12 says) | SWORD_FIGHT `kit.cut('level')` stood by `standCut` at the guard's neck as if it would land; BODY_ACTING `dodge` kind `lean` started with the strike; `sideLens` | the two torsos apart on the screen on every frame (`debug.screenGaps`); the blade in front of his face, never over or behind his head (`builder/lean3.js`) |
| 14 | ramIn | 31.60 | VII.14 | Low beside the bridge: the ram rolls the last metres, four cultists pushing on straight arms; its head meets the leaves | BODY S11 straight-arm push (hands on the ram's posts by IK), walked feet; clip 15's ram | their hands on the posts, their feet walking with it |
| 15 | brace | 33.30 | VII.14 | Inside the passage: five Praetorians set their boards against the leaves; the sergeant: "Brace!" | ARCHERY S4 shield line (`A.act` "the board up": wind `ready`, hit `shieldBrace`, then brace/crush; t003100-t003800) + BODY S1 (each his own idle) | boards up in a ragged order (not in unison), all touching the oak |
| 16 | run1 | 35.00 | VII.14 | Over the cultists' backs: they have pulled the ram back on its wheels and run it at the gate; the first blow | BODY: walk backwards (`route` back), run (`route`), the push; grunts in rhythm | feet planted on the pull, running on the run; the head meets the oak at 36.05 |
| 17 | bar | 36.10 | VII.14 | Inside: the bar jumps in its brackets, the men on the boards rocked back (archery's "the arrow in the board" beat and `stagger`) | ARCHERY S4 (t003600: the board driven, the man rocked) | each man moves with the blow, the bar lifts and drops |
| 18 | crack | 38.00 | VII.15 | Outside, close on the leaves: the second blow; cracks spread across the oak (the game's `destroy_stage` textures) | the game's block-breaking cracks | the cracks are the game's own pattern, growing with the blow |
| 19 | hold | 39.05 | VII.15 | Inside, on the sergeant at the east end, turned to his line: "Hold! Hold the gate!"; the third blow: the bar splits | FACIAL `shout`; `look` at the line; ARCHERY S4 blows; the bar's split (I-row) | his mouth open on the words, the bar visibly in two |
| 19b | split | 41.17 | VII.15 | (round 04, M1) the third blow: the bar splits and bows over the men's crests | the gate's bar (`gate.js`), `impactCam` | the bar's split in the frame on blow 3 |
| 20 | burst | 41.65 | VII.15 | Wide from the city side: the fourth blow bursts the leaves inward against the jambs; all five men (the sergeant too) thrown back across the passage onto their backs, alive | SWORD_FIGHT S7 heavy blow on a board throws its bearer (`throwDown`, `whatBlowDoes`: weight 3 on a board; t013833) | each man leaves the ground on the contact frame, lands shoulders first, lies and breathes; nobody passes through a leaf or a wall |

## Round 02 (2026-12-08: the user's B-47 and B-48)

- **qiFace (B-47, note 1):** no shake. CAMERA S1's held push-in, set on Florin's head as he lies before the cower and never following it. On the clock: 6.30-6.80 the groggy half-open eyes on the light (FACIAL `groggy`); 6.80 "Fool me three times..."; 8.35, in the take's pause, the cower (ARM G16 `cower`, `peek: 0`, `tremble: .35`): covered at 8.58, the face screwed shut 4 frames after the shoulders; "goodnight." at 8.97 under his hands; held to the cut.
- **The chain of beacon towers (B-47, note 2):** clip 9's `relays` (`K.relayChain`: five bearings, towers at 50-205 m, each a far beam of its own width and height) burn with the Great Beacon. At the Citadel they are the towers themselves; from each realm their flares stand beside the far light at their true bearings, set out with it at the same 560 m scale.
- **The impacts (B-48):** `impactCam` (CAMERA_SHOTS §4) on every shot at the gate: the four blows `felt` at full (shake 0.26, punch 5%), the burst the heaviest (0.38, 8%), each thrown man's landing a small one (0.05), the duel's block and lean by `fightTier`. No hit-stop; no quiet shot shaken.
- **The lead's list:** jinPair by `frameFor` on both (heads whole); duel and lean each their own `sideLens`; the bar framed with the men's heads and boards; qinBack and jinBack far enough behind the lord that his back and the far light read, the focus on him; burst three-quarter from behind so the boards on the leaves are seen.

## Round 04 (2026-12-08: the critic round, B-53; the fix brief `round-03/FIX-BRIEF-clip16.md`)
- **Shot order:** duel 28.30 (1.23 s), road 29.53 (1.10 s), lean 30.63 (0.97 s). The road is the guard's sight (M7). His glance (ARM `look`) starts at 28.97 and is seen for 12 frames after it turns, then held through the road; he turns back as the lean opens, and the End-Walker's level cut comes at 30.98 (E.LEAN).
- **duel:** the block on CAMERA_SHOTS S18 `board3`: 41 degrees off the line, behind the attacker, on the side his blade points, 4.8 m (the End-Walker is 2.76 m), a slow push with an arc, `fightTier` (M2). SWORD_FIGHT `createSweep` on the End-Walker's cuts, pale so the black blade reads (M3). The guard's face is in `faceScript`: fury on the block, doubt at the road, alarm as he turns back, fear in the lean (M4).
- **city:** CROWD S4 `turningWide` round the gate, drifting to the city and the Great Beacon, where it ends (M6, M10). The horde is 20 End-Walkers, every one running along the moat's edge, striking or brandishing at the wall, then running on (`hordeAt`). Near a lens the nearest five are kept and any within 6 m culled.
- **chuFace:** the take and the sip (ARM G8-G9) are in this shot, filmed from her right (`frameFor` side 80, the cup and table asked in). DRINK 22.15, "I remembered." 23.85, the smile held after it (M9).
- **brace:** ARCHERY S4 `rain`, low along the line from its east end, `fewSharp` on the five heads. **bar:** S4 `peek` on man0's face, crushed on blow 1 (M5).
- **hold:** `frameFor` on the sergeant's face, turned to his line by `G.look`. Then **split** (new): the bar's split on blow 3 (M1).
- **burst:** each man is thrown on his own frame (the middle first), with his own distance and height and his sword arm flung (S7's `armOut`). The stroke is slowed by `timeRamp` (`timeline.js` BURST: 10 frames at a quarter speed, the scene then 0.34 s behind the film). The lens comes down to the lying men (M8).
- **The beacon:** the Great Beacon is 2.4-2.6 m wide, brighter (its colour x1.35, opacity x1.8). The relays are drawn at 0.55 of their width and half their opacity, everywhere (M10).

## Round 04b (2026-12-09, the lead)
- **The light:** the Citadel's shots take clip 15's siege night (`common.js` `SIEGE_NIGHT`, `siegeNight`): cinematic-look's natural, with the moon, the gate's torches, the burning roofs, the Great Beacon and the ram's lamp declared. Close shots expose each face for itself. The realms keep their own night.
- **duel:** clip 15's `block` lens (onStruck, side 45), past the End-Walker's sword shoulder at the guard's face; the blade lies across the board between them.
- **hold:** `frameFor` three-quarter front on the sergeant's face as he turns to his line.
- **split:** both leaves and the bar breaking, the men's crests under it.

## The marks (place coordinates)

- **Qin:** Ignis (-73.5, 14, -6.5) facing bearing 87 (the walk x -79..-68, z -8..-5, floor 14; merlons z -4 at even x); he turns to face west and walks to (-77.6, -6.6).
- **Qi:** the bed turned head east (its middle (93.0, 4.54, 78.5), clip 10's raised frame); Florin on it propped back, facing west to the doorway (x 85, z 77-80, y 4-8); the candle on a night stand at (94.3, 4, 76.4).
- **Yan:** Aaron (100.5, 12, -62.4) facing 228 behind the merlons of z -61 (the walk widened by one row of packed ice at z -63, as clip 10 widened it).
- **Jin:** George (9.6, 4, -69.9), Tusker (11.6, 4, -69.9), facing 182 (the gate x 8-14, z -67..-65, open to y 8).
- **Chu:** Vira (-79.9, 6, 41.85) facing 42; the little table (one block, its top 1 m up, as the arm test's) at (-79.2, 6, 42.6), her right.
- **Citadel:** the gate (clip 15's leaves at (29.5, 4, 78.7), hinges x 26 and 33; the bar at (29.5, 7.6, 78.35)); the men at z 77.9: x 27.2, 28.4, 29.6, 30.8 and the sergeant at 31.9; the ram's middle at z 82.25 when its head meets the oak, 84.45 pulled back; the four pushers on clip 15's PUSH offsets.

## The meaningful sounds (never more than 3 s without one)

| At | Sound | Source |
| --- | --- | --- |
| 0.05 | lava popping, the wind on Qin's wall | `sfx-c16-qin` |
| 0.70 | IGNIS `ignis-burn` | recorded |
| 3.10 | his boots turning and walking on stone | `sfx-c16-boots` |
| 5.35 | the candle, a deep snore breaking off | `sfx-c16-snore` |
| 6.30 | FLORIN `florin-bed` | recorded |
| 6.55 | the quilt and pillow rustling as his hands clap on | `sfx-c16-quilt` |
| 9.72 | a gust of wind and snow on the rampart | `sfx-c16-snow` |
| 12.20 | AARON `aaron-no` | recorded |
| 13.42 | the braziers crackling | `sfx-c16-brazier` |
| 14.20 | GEORGE `george-go` | recorded |
| 16.25 | TUSKER `tusker-decide` | recorded |
| 21.25 | frogs and water lapping; the cup lifted from the wood | `sfx-c16-swamp`, `sfx-c16-cup` |
| 22.55 | a sip | `sfx-c16-sip` |
| 23.50 | VIRA `vira-remembered` | recorded |
| 25.85 | the siege's roar | `sfx-c16-siege` |
| 26.00 | NARRATOR `n-no-help` | recorded |
| 28.60 | blade on board (the block); 29.95 the cut back | `sfx-c16-board`, `sfx-c16-steel` |
| 31.65 | the ram's wheels rumbling over the bridge planks, the pushers' grunts | `sfx-c16-wheels`, `sfx-c16-grunt` |
| 33.00 | the ram's head meets the oak (a thud) | `sfx-c16-blow` |
| 33.40 | SERGEANT `c16-brace` "Brace!" | to record |
| 33.70 | boards set against the oak | `sfx-c16-boards` |
| 34.30, 36.90, 39.50, 42.10 | the cultists' grunt as they pull back; wheels | `sfx-c16-grunt` |
| 36.05 | blow 1: a heavy wooden crack, the iron bar jumping in its brackets | `sfx-c16-blow`, `sfx-c16-bar` |
| 38.65 | blow 2: the oak cracking | `sfx-c16-crack` |
| 39.20 | SERGEANT `c16-hold` "Hold! Hold the gate!" | to record |
| 41.25 | blow 3: the bar splitting | `sfx-c16-split` |
| 43.85 | blow 4: the gate giving way (the bar snapping, planks splitting, iron bands tearing, the leaves slamming back on stone, chips pattering) | `sfx-c16-burst` |
| 44.20 | the men's cries as they are thrown; landing in armour on stone | `sfx-c16-thrown` |
| 45.40 | groans, debris settling, the horde's roar beyond | `sfx-c16-groan`, `sfx-c16-siege` |

## To record

- `c16-brace` · siege-sergeant (Gemini Enceladus) · "Brace!" 「顶住！」 · a hard bark down the line as the ram meets the gate, under 0.8 s.
- `c16-hold` · siege-sergeant · "Hold! Hold the gate!" 「顶住！顶住城门！」 · shouted between two blows, his shoulder to the oak, strained, hoarse, under 1.8 s.
- The story sounds `sfx-c16-*` in `clip16/sfx.js`, each a new take through `sfxTakes.mjs`, scored by its listener.
