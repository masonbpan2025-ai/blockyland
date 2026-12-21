# Clip 4 · annotated (PLAN.md row 4, I.2b; the full order, 2026-12-18)

The story is `clip04/STORY.md`. The code is `clips/clip04.js` and `clip04/timeline.js`, `clip04/sound.js`. The field, the hosts and the battle's clock are the shared module `clips/redwater/` (clip 3's), with `battle.js chuForming` added for this clip.

## Step 0 · the menu pass and the skills inventory

| Moment | Skill scene (the test it copies) | Calls |
| --- | --- | --- |
| The few at the column's head climb out up the bank, one stops, one bumps into him | CROWD S11-S12, the few at the head (`crowdShotsFilm.js:310`); waders.js `boardUp` (A's `up`) | cineGait `route` (feet planted on every step: the stop, the lurch, the step round), `fewSharp` |
| Chu's men out of the river to their places | CROWD S10 `marching`, then crowd-shots `standing` (BODY S1: each his own stance) | `battle.js chuForming`: a lane for each file, the front ranks first |
| Milo's plea, near tears | FACE S4, despair (`facialActingFilm.js:191`) | `faceScript`, a line from in front (`frameFor` side -35) |
| Sorin's big wave | ARM G2 (`armActingMoves.js:82`, bram's wave: high 1.6, size 1.15, tempo 1.2) | `G.wave(sorin, { side: 'L' })`, twice |
| A helmet put right | (no test scene: a hand to one's own head) | `G.perform` keys on cineGesture's spot `temple` |
| The line formed | CROWD S1 standArc (`crowdShotsFilm.js:127`, the pass along the rank and the rise) | `Camera.passAndRise` |
| A captain shoves a straggler | BODY S11, the shove (`bodyActingMoves.js:378`); the answer on the hit frame | cineGesture spot `back` of the other man (the fist on his back wherever it goes), `G.perform` body answer |
| The drummers, the fist, the beat, doubled | DRUM S5-S8 (`drummingMoves.js:51, :56`; `drummingFilm.js:79`) | `DR.makeDrum`, `DR.drummer`, `DR.drumBeats`/`humanize`, `DR.drumFace`, `DR.drumAnswer`; `G.cheer` (no pumps) for the fist |
| Three to one | clip 3's end lens (a long lens that compresses) | `Camera.deepLens` |

## Step 2 · the shots

Times from `clip04/timeline.js` (48.13 s; round 02, 2026-12-19: the `fix` insert takes 1.2 s from `form`'s opening). The battle's clock `rw` runs on from clip 3's last frame (51.6) to the cut after the insert (72.1). The cut is a lapse of time: from it the clock runs to the order to charge (`RW_ORDER` 210) on the last frame.

| # | Shot | Time (s) | rw | What | Copies |
| --- | --- | --- | --- | --- | --- |
| 1 | bank | 0-5.4 | 51.6-57 | The three at the column's head clamber up the bank. chu0 goes the wrong way. chu1 stops dead. chu2, late, runs into him at 3.9 (boards knock): chu1 lurches a step, chu2 stops short and steps round. The boards come down in their own time. Round 02: the lens stands on the bank top 45 degrees off the bump's line (`frameFor` chu1 with chu2's head, at the waist), turning from the three in the water to the two as they meet. The copies that come nearer it than chu1 are left out of the shot. | CROWD S11-S12 |
| 2 | milo | 5.4-9.6 | | `ep4-milo2` (5.6) from his front left. Round 02: the plea with his eyes open and his brows lifted; leant to his duke with no twist, his head level | FACE S4 |
| 3 | wave | 9.6-12.6 | | The big wave (9.8, left hand over his head, three swings, aimed at his own head's height) toward Chu's line; "Patience! Page eighty-eight:" (10.4) | ARM G2 |
| 4 | helmet | 12.6-16.2 | 64.2-67.8 | The rule, over the bank top: the three dress into a line, every side-step facing the lens, each his own stance (`A.lineup`, the arms the cast's carry); behind them the next ranks come out and walk off along the bank | (cut away) |
| 5 | so2b | 16.2-19.3 | | "Take your time, Chu! Fix your helmets!", a second, smaller wave (16.25); Milo sags | ARM G2 |
| 6 | fix | 19.3-20.5 | 70.9-72.1 | Round 02, the insert on "Fix your helmets!": chu1, nearly from the front, chest up, pushes his helmet straight (19.4; the hand at his temple, the blade turned back over his shoulder) | (insert) |
| 7 | form | 20.5-24.9 | 182.4-186.8 | (time passes) The standArc behind the middle block's back rank, opening on its way out (the pass 1 s before the cut), then up over the water looking back over the whole line to Sorrel's on the knoll. f/9, the shutter smearing the way out | CROWD S1 standArc |
| 8 | shove | 24.9-28.9 | | In profile from the captain's right (`frameFor`, side 90): he comes along behind the back rank, stops 0.98 m behind the straggler, and his straight arm lands on the straggler's back on 26.5; the straggler is driven two steps into his place | BODY S11 |
| 9 | drums | 28.9-32.5 | | From over the water 8 m before the drums (S5's lens and fov 42): all four drums in the picture; the four drummers walk out of the host's front with their sticks carried low before them | DRUM S5 |
| 10 | fist | 32.5-35.7 | | Low from Zoltan's sword side, a push in: his sword goes out through his side and up to the sky (33.0, up at 33.33), arm, fist and blade one upright line, with his shout; the bearer and the banner past the horse's flank; the drums begin (33.77) | DRUM S6, BODY S7 |
| 11 | beat | 35.7-40.13 | | The lead drummer three-quarter front from his right, room over his head | DRUM S1/S3 |
| 12 | double | 40.13-43.73 | | Down the line from its west end, raised and further from the water: the doubled beat starts on the cut and runs down the line, a drum a beat (40.13, 41.04, 41.95, 42.86) | DRUM S7 |
| 13 | ratio | 43.73-48.13 | 205.6-210 | Clip 3's end lens: Sorrel's backs along the foot, Chu's line packed across the middle on this side, its waiting host on the far bank; a slow push in (6 m, the fov 8.6 to 7.5) | the long lens |

**Done when:**
- the three at the head bump without one body or board through another, with their heads at least 0.45 m apart;
- the boards are out of line;
- every man walks with his feet planted (the lurch, the step round, the side-steps, the shove's two steps, the drummers' walk);
- Milo's eyes and mouth are seen on his line;
- the wave's hand goes over Sorin's head with the book still shut at his side;
- the helmet hand rests on the coif's side, not inside the head, and the blade stays off the face;
- the captain's arm is straight on the hit frame, and the straggler moves on that frame and not before;
- every drum stick lands on its own sound, and the drums are seen from the front;
- Zoltan's raised sword points up on his arm's line and never crosses his face;
- every head is level (the eye line within 0.5 degrees of the horizon in the world) and its face within 8 degrees down and 15 up (`common.js holdHead`);
- no painted copy reads sharp beside a full figure;
- the end shows Chu's line many times Sorrel's.

## The meaningful sounds

Only story sounds are marked meaningful: the lines, the drums, the shove, the shout, the snort, boards and gear on screen. By the cue table (round 02):

| From (s) | What |
| --- | --- |
| 0.05 | the climb out of the river (`sfx-e4-climb`); 3.87 the boards knock (`sfx-e4-dress` slice) |
| 5.6-9.41 | `ep4-milo2` |
| 9.85 | Sorin's sleeve at the wave; 10.4-19.17 `ep4-so2`; 16.3 the second wave's sleeve |
| 19.75 | the helmet pushed straight in the insert (`sfx-e4-helmet`) |
| 20.55-26.05 | the line dressing its ranks (`sfx-e4-dress`) |
| 24.95, 26.46, 27.5 | the back rank's boards, the shove (`sfx-e4-shove`), the straggler's board into place |
| 29.2-32.2 | the four drummers walking out: boots, mail, the sticks' click (`sfx-e4-drumwalk`); the waiting host under it is a bed |
| 32.65, 33.01 | Zoltan's horse snorts; his shout as the sword reaches the sky (`sfx-e4-zoshout`, its loud part at 33.3-33.5) |
| 33.77-48.08 | `ep4-chu-drums` (the drumming kit's strikes, `drumCorps`) |

The longest stretch with no meaningful sound is 9.41-10.4 (0.99 s). 30.95-33.76 is covered (the walk, the snort, the shout).

## To record (done; each a new id)

- `ep4-milo2` (Iapetus, 3.81 s) and `ep4-so2` (Puck, 8.77 s): `scripts/narrate-claude.mjs broken-blocks-4-clips ep4-milo2 ep4-so2 --tts=gemini`.
- `sfx-e4-climb`, `sfx-e4-dress`, `sfx-e4-shove`, `sfx-e4-helmet`; round 02: `sfx-e4-zoshout` (1.0 s) and `sfx-e4-drumwalk` (3.0 s): `clip04/sfxTakes.mjs` (an SFX prompt only).
- `ep4-chu-drums` needs no take: the drumming kit's war drum at each stick's strike covers it (`clips/sound.js drumCorps`).

## The inventions

I-1 only (the white water round the waders, `hosts.js createWakes`).

## Decisions (for the record)

- **The drummers stand on the far bank** by Zoltan, before the waiting host's east block. One lens ties his fist to them, both from the front. Zoltan stays on the far bank as clips 3 and 6 need, and the beat rolls across the water.
- **The lapse of time** at the cut after `ep4-so2`: the column wades at 0.5 m/s, so its last man is out of the water about two minutes after its first. The clip shows the climb and the first ranks dressing, then the line formed.
- **Chu's line moved 3 m north** (front z -27, was -24), so its men walk behind it on the bank to their places.
  - The second wave is one rank along the bank's edge (it was two or three ranks, the last in the water).
  - The fronts are 63 m apart and meet 5.8 s after the order at z -60.2.
  - The battle's first second is 8 s before the order (it was 14), after the last man is in his place (`formDone()` 201.1).
- **The captain and the four drummers are not in the battle's plans.** The captain stands behind the middle block's east end, and the drummers stay at their drums. Clip 5 must draw them there.
- **Round 02 (2026-12-19), the rolled heads.** Nothing moved a head after the faces, and the head node is the visible head (measured on the frames: `clip04/rolls.mjs`). The stance (`restStand`: tilt .09, twist -.18, the head turned .2 and rolled back -.1) on a forward lean, and GRIM's bowed head, left every head's eye line 4-9 degrees off level, held at the old 3-degree cap and never under it, and the faces 16-27 degrees down, which from the side reads as a tipped head. `common.js holdHead` now levels the eye line (0.5 degrees) and keeps the face within 8 down and 15 up, for every figure, and the eyes are aimed again after it. Clip 3's `holdRoll` has the same cap and the same stance; its heads were not changed (clip 3 is approved).
- **Round 02, the bank's copies.** Those that come nearer the bank's lens than the middle one of the three are left out for that shot only (fewSharp: the film keeps such men out of the frame).
