# Clip 4 · The oath: the last gifts · ANNOTATED STORY

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **I.12-I.15** · `STORY.md` beside this file is
the clip's plain story; this is how it is filmed. Skills: `film/guides/CAMERA_SHOTS.md`, `BODY_ACTING.md`,
`FACIAL_ACTING.md`, `CROWD_SHOTS.md`, `SOUND_EFFECTS.md`; the movie's `../ANNOTATED_COMMON.md` (COMMON §n),
`../../CONTINUITY.md`, `../NOTES.md`, `../BARS.md`.

---

## 0. Header

- **Written** 2026-12-04 by round 01's builder, from the story and the recordings, while the code was written (the
  planner's older draft of this file and of `STORY.md`, made before the 3-second pass, were replaced; they are in
  git's history). **Every number below is the code's** (`clip04.js`). `EP` = `outputs/broken-blocks/episode 1 - Ashes
  of the Oath`; `R` = `EP/build-critic/clip04/round-01`.
- **The clip:** **39.0 s, 1170 frames, 20 shots**, from the five recordings (`public/cinema-broken-g4/audio/manifest.json`)
  and the planned lengths of the sounds not yet recorded (§6.7, "To record"). Beats I.12 to the end of I.15: it opens
  on Aaron walking past the bent Florin (clip 3 cut on the emperor's wince) and ends on the lords going down the
  avenue, 0.25 s after the bickering; clip 5 opens on chapter II's card. **No fade at either seam** (D1).
- **Never from the old episode** (NOTES B-01): nothing here was read in, or copied from, its code, pages or folder.
- **The code wins.** Where this plan and the engine disagree on a signature, the code wins; `R/BUILD.md` says so.
- **Notation** (clip 3 §0): `f12` the 12th frame of a shot; a bare number is clip seconds. **x east, z south, y up.**
  The forum's floor y 4, the tribute step's top 5 (z 6..7), the side steps' 6, the dais's 7. Yaw 0 north, π south,
  -π/2 east; facing `(dx, dz)` is `atan2(-dx, -dz)`. A lens is `pos → look, fov`, keyed at the shot's first and last
  frame (`two`), following a walker (`follow`), found by `frameFor` (`framed`) or an insert on a point (`insert`).

## 1. Read-first rules

| What | Where |
| --- | --- |
| The clip's code | `src/cinema/broken-blocks/episode-1/clips/clip04.js`, first line `import '../../../cineCanvas.js';` |
| What it shares | `clips/common.js` (unchanged by this clip); clip 3's hall, marks, props and helpers copied into `clip04.js` (`clip03.js` is not touched, so clip 3's picture cannot change) |
| The page | `broken-blocks-1-clip04.html` at the repository's top, made as clip 3's is |
| Inventions | `clips/INVENTIONS.md`: rows **I-202 to I-205** (§10.1) |
| The bundle | `EP/theater_mode_clips/theater4/`, built `--in-place` |
| The builder's work | `R/BUILD.md` (the delivery), `R/builder/` (`job.sh`, `scout.mjs`, `scoutsheet.mjs`, `phrases.mjs`, `wordless.mjs`), `R/frames/` (every frame, the sheets) |

- **Read-only for this clip:** the engine, the game, the cast and the world (clip 1 §1); the face and hair files
  (`cineFaceAct.js`, `cineFigureSurface.js`, `brokenDressGemini4.js`, the face and hair parts of
  `brokenCastGemini4.js` and `brokenCastIndexGemini4.js`: another agent is redesigning the faces); `sound.js`,
  `voices.js` and the audio (the sound agent's); clips 1-3's files.
- **The process** is clip 3's: every page load through `film/scripts/heavy.mjs`, started detached, one job at a time,
  `R/builder/progress.log`; the checks: `check-theater-draws` (a gate), `check-film-scenery`'s `elsewhere` (a gate),
  `check-theater-shimmer` (reported), the gaps by `wordless.mjs`; no other page check; never `npm test`; no commit.
- **This clip adds no block to the world.** Everything it draws is the kit's or the game's (§3.8).

## 2. Decisions and interpretations

| # | Decision | Why |
| --- | --- | --- |
| D1 | Straight cuts at both seams; `fadeIn: 0, fadeOut: 0`; clip 3's hall beds (still air, the court's murmur) full on frame 0 | film/README.md, "Making a movie clip by clip" |
| D2 | Aaron is already walking on frame 0 (he left the row 2.1 s before, under clip 3's wince): up the floor past the mariners holding Florin, round the chest, to the tribute step (28.6, 7.45), where he stops on 1.55 and speaks on 1.87 | STORY I.12 "does not wait for the herald ... walks past them ... speaks as soon as he stops"; the seam's silence (clip 3's 0.89 s + this clip's 1.87 s = 2.76 s) |
| D3 | Aaron holds the tray out level on a straight arm through his line, before his middle (B-15, 2026-12-04: in both fists by its handles, lifted out to his chest on folded arms, tipped 4 degrees to the throne); after the drip he lays it on the step (D5) | BODY_ACTING: an arm straight or folded (B-11); the tray must read (B-10) |
| D4 | George presents at (30.5, 8.3), where Florin was, the chest behind him (D13); Tusker at his east side (31.85, 8.65); the cushion at his belt in both fists, lifted to 1.45 m on "forged by our finest smiths" | the cushion and the two of them in one picture for the turn (STORY I.13 "Beside him") |
| D5 | After the drip Aaron bends and lays his tray on the tribute step before him, west of Ignis's crossbow (8.05-9.35, while B1 looks at George), and steps back aside to (27.85, 8.7) (9.50-11.20), so his right hand is free for the oath and George has the floor (U-155) | the story does not say where a gift goes; D8 of clip 3 put Ignis's on the step |
| D6 | Vira's potion is put away from this clip on (hidden) | her right fist goes to her heart; U-157 |
| D7 | The emperor rises in a cut on the action: seated to 25.70 in B8, risen by 26.45 in C1, standing 0.8 m before the throne (29.5, 7, 2.85); the sceptre up on "Five banners" (lands 26.80) and held high; a thrust on "you ride to me!" and with the cheer | STORY I.14 "Still laughing, the emperor rises and lifts his sceptre high" |
| D8 | The fists come to the hearts as a folded arm (the fist a hand's breadth before the left breast), in a ripple from 28.0 on "one oath!": George, Tusker (his left fist, the axe in his right), Aaron, Vira, Florin still bent; Ignis last, slowly, 29.65-30.25 | STORY I.14; B-11 |
| D9 | The Praetorians who strike are the six full figures in the hall (the aisle's four, the throne's two): the blade raised, brought down flat on the shield's top rim twice, 33.22 and 33.64 | STORY "strike their swords on their shields"; the copies cannot strike (one template pose) |
| D10 | The court's copies laugh (shoulders shaking, the painted `joy`) from 24.40 and cheer (both arms up) from 33.95 (last touch; was 33.55) | the laugh and the cheer are the court's (I-205) |
| D11 | I.15 is one picture, 2.9 s: a lens backing before the walkers down the avenue; George and Tusker in front, bickering (George's head on Tusker, his right hand jabbing; Tusker's snout jerking back), Aaron, Ignis and Vira a pace behind, their people after them; Florin and his mariners not in it | STORY I.15 "One picture of at most 3 s"; its note cuts Florin's hand to his back |
| D13 | Florin's mariners walk him back, still bent, to his place in the row (2.30-9.60, 0.45 m/s), the chest left on the floor | a held, bent Florin beside George crowded every lens of I.13 (scouts s1, s2); the story holds him up only "while" Aaron passes |
| D12 | The sound is data; the rows the sound agent makes (`make: true`) and the voices to record (`record: true`) are left out of the builder's draft mix | the brief: MIX and the soundtrack are the sound agent's |

## 3. Globals

### 3.1 Film

30 fps, 1170 frames, `english: true`, `noTitle`, `noEndCard`, `fadeIn: 0, fadeOut: 0`, `posterTime: 26.9` (the sceptre
up). The page `broken-blocks-1-clip04.html`.

### 3.2 The place

The Citadel's hall (CONTINUITY 3.2 HALL): the forum's floor before the dais, the crimson canopy, the throne at
(29.5, 7, 2.0) facing south. The marble avenue for I.15 (z 30-34 under the lens, the banners at z 36.25 on).

### 3.3 The light

`K.LIGHT_I` (`hall`, `avenue`; clip 3's); every shot under the look rig's `natural` (the Citadel's own noon sun),
the faces exposed with the marble's warm bounce (0.5; 0.4 at the throne); the emerald's green lamp declared in the
emperor's two shots (I-199). The inserts (the drip, the cushion, the crumb) and the big view meter on their point.

### 3.4 The clocks (`E`, clip seconds)

| Key | t | What |
| --- | --- | --- |
| `WALK_A`, `STOP_A` | -2.60, 1.55 | Aaron leaves the row; stops at his mark (1.8 m/s) |
| `GIFT_A` | 1.60 | `aaron-gift` (5.72 s; voice 1.87-3.99, 4.10-4.20, 5.34-5.84, 5.97-7.11) |
| `OFFER_A`, `FLORIN_OFF` | 1.62-1.95; 2.30, 3.00, 8.80, 9.60 | the tray out level on a straight arm; Florin turned south, walked back to the row, turned north |
| `DROP` | 7.00, 7.40, 7.70 | the drop swells on the tray's west edge (B-15: on the far rim's west half, the side it is tipped to); runs off; lands on the step (the drip). (Round 02, 2026-12-04, F-15: was 7.12, 7.55, 7.90; the plink 0.3 s before George's line) |
| `GIFT_G`, `WALK_G`, `WALK_T` | 8.00, 6.60, 6.70 | `george-gift` (6.00 s; voice 8.10-10.91, 11.26-13.86); George and Tusker walk up |
| `LAY_A`, `ASIDE_A` | 8.05-9.35, 9.50-11.20 | Aaron bends and lays the tray on the step (8.85); steps back aside, backwards |
| `LIFT_G`, `LOOK_G` | 12.25, 13.35 | the cushion lifted; his eyes drop to it |
| `CHEW` | 12.40-17.00 | Tusker chewing (the glint in his mouth) |
| `TURN_G`, `LOWER_G` | 14.85, 14.90-15.60 | George turns slowly to Tusker; the cushion lowered |
| `GLINT`, `CRUMB` | 15.40-15.72, 15.72-16.25 | the glint flashes as his jaw opens; the crumb slips from his lips (0.12 s), drops and tinkles (16.25) on a white square. (Round 02, F-01: were 15.00-15.60, 15.60-16.25) |
| `ATE`, `NAME`, `GULP`, `ACCUSE` | 16.75, 17.06, 18.00, 18.60 | `george-ate` (4.21 s); "Tusker."; the gulp; "Did you eat the tribute again?!" |
| `SHINY` | 21.40 | `tusker-shiny` (2.79 s; voice 21.46-23.95) |
| `LAUGH`, `COURT_LAUGH` | 24.20, 24.40 | the emperor's laugh; the court's. (Round 02, F-06: the laugh's length, its bursts and its slaps are read from the take in the voice manifest, `LAUGH_LEN`, `LAUGH_BURSTS`, `SLAPS`: 1.34 s now, and a longer take moves them with no edit) |
| `RISE`, `OATH`, `SCEPTRE` | 25.70-26.45, 26.60, 26.80 | he rises; `k-oath` (6.96 s; "Five banners," 26.77-28.10, "one oath!" 28.20-29.11, "When the Great Beacon burns," 29.68-31.36, "you ride to me!" 31.57-33.17); the sceptre lands high |
| `FISTS`, `FIST_LAND`, `IGNIS_FIST` | 28.30; 28.30, 28.44, 28.52, 28.64, 28.82; 30.25 | the ripple of fists, each a beat (`fistK`: it leaves 0.42 s before, its last 3 frames carry half its travel, a small jolt of the chest as it lands): George, Aaron, Vira, Tusker, Florin, on "one oath!"; Ignis's lands. (Round 02, F-03: `FISTS` was 28.25, the ripple 28.05-28.50) |
| `BRAM_SEE` | 30.95 | Bram sees it: `notice`, then `doubt` (31.35) |
| `RIDE`, `RAISE_S`, `STRIKES` | 31.57, 32.45, 33.22 / 33.64 | the blades up; struck on the shields |
| `CHEER` | 33.95 | the cheer: the court's arms and mouths with the sound's cheer (`S_.hallCheers[0] - .05`), just before the cut to C6. (Last touch, 2026-12-04: was 33.55, 0.4 s before the sound) |
| `BICKER`, `JABS`, `END` | 36.15; 36.45, 37.35, 38.20; 39.0 | the bickering; George's jabs (each a beat, Tusker's snout jerking back 0.1 s after); the clip's end |

### 3.5 The routes (`cineGait.route`, `paced`; never x and z by lerp)

- **Aaron:** `paced` from his row place (31.3, 12.6) → (31.2, 10.3) → (30.6, 8.3) → (28.6, 7.45) at 1.8 m/s from
  -2.60; aside to (27.85, 8.7) walking backwards (`back: true`) 9.50-11.20.
- **Florin and his mariners:** held at (29.95, 9.6) to 2.30; turned south by 3.00; to (29.4, 12.25) by 8.80 (0.45 m/s),
  the mariners 0.62 m either side holding his upper arms; turned north by 9.60.
- **George:** (33.1, 12.6) → (32.0, 10.6) → (30.5, 8.3) at 1.3 m/s from 6.60; turns 1.35 rad toward Tusker 14.85-15.60
  (`turnTime` 0.7); back to the throne 27.40-28.10 (round 02: from `FISTS`).
- **Tusker:** (34.8, 12.8) → (33.4, 10.8) → (31.85, 8.65) at 1.3 m/s from 6.70; turns 0.3 to George on "Tusker."
- **I.15:** nine walkers on straight routes south at 1.3 m/s, the lead at z 30.0 on the cut (`OUT` offsets).

### 3.6 The cast (COMMON §3; `K.makeFigure(id, k)`; CONTINUITY §4)

Clip 3's, where clip 3 left them: the emperor (seated, the sceptre in his right fist, the cup hidden), Vesper, Bram,
the herald (the staff on the floor), the giggler (courtier 3) and the front row's three (courtiers 2, 4, 5), Ignis
(his own crossbow hidden) and two crossbowmen, Vira (the potion hidden, D6) and her assassin, Florin (bent, his
sceptre and nightcap hidden) and two mariners (spears hidden), Aaron (the tray), George (the cushion; his staff hidden,
U-154), Tusker, a Wei warden. The copies: the Praetorians (`guardSword`, clip 3's salute template; six full figures
in the hall), the court (courtiers 0 and 1, 39 places, `shock` and `joy` painted).

### 3.7 Faces

`faceScript` for the acting faces (the emperor, Vesper, Bram, the herald, the four cast courtiers, Aaron, George,
Florin, the mariners, the warden, the crossbowmen); the painted ones by expression keys: Tusker `stern` → `greedy`
(chewing) → `surprised` → `sheepish` → `proud` (the laugh) → `stern` → `sulk` (I.15); Ignis `stern` → `knowing`
(the slow fist) → `stern`; Vira `calm` → `knowing` → `happy` (the laugh) → `knowing`. The laugh and the bickering
move the mouths by the syllable rhythm (pseudo-lines given to `faceScript` only, not to `story.lines`).

### 3.8 Set pieces the clip draws (each an invention, §10.1)

Clip 3's: the throne (I-190), Ignis's crossbow on the step (I-191), the herald's staff (I-193), Florin's chest
(I-195), the banners (I-196), the tray (I-200), the cushion (I-201). New: the gold nugget twice (the glint, the crumb:
I-202), the drop and its specks (I-203).

### 3.9 Focus: who may be read

The few sharp (`CS.fewSharp`, behind 1.4 m, soft 3): the speaker and whoever answers him; the inserts sharp only on
their point. The big view (C6) and I.15's back rows soft.

### 3.10 The draw budget

`compactCast(people, { rig, skipHidden: true })` and the hall's six Praetorians compacted, last; figures outside the
frustum culled; the front row's courtiers hidden within 2.6 m of the lens; the hall's people not drawn in I.15; in the big view (C6) the four cast courtiers are drawn as the court's copies, the lords' four attendants (at the frame's foot) are not drawn, and no full figure further than 12 m casts a shadow (it was 861, then 836, then 744 draws). At most
700 draws a shot, 60 a figure (`check-theater-draws`).

### 3.11 Words on screen and the lines

Five subtitled lines (§6.2), English with the Chinese below; no card. The laugh, the cheer and the bickering are not
subtitled.

## 4. The shot list

| # | Id | Frames | t | Words under it | What it shows |
| --- | --- | --- | --- | --- | --- |
| A1 | `aaronPasses` | 48 | 0.000-1.600 | (Aaron's walk) | from the tribute step's west end down the floor: Aaron comes toward the lens past the mariners holding the bent Florin, the tray's top to the lens; stops in a medium (round 02) |
| A2 | `aaronGift` | 78 | 1.600-4.200 | "Ice from the northern summit." | Aaron three-quarter from the floor, the tray held out: the puddle and the sliver |
| A3 | `courtLooks` | 33 | 4.200-5.300 | (the beat of silence) | the east front row looks at the puddle |
| A4 | `tuesday` | 54 | 5.300-7.100 | "...It was bigger on Tuesday." | Aaron's deadpan face, his eyes on the emperor |
| A5 | `drip` | 27 | 7.100-8.000 | (the drip, 7.70) | low by the floor: a drop runs off the tray and lands |
| B1 | `georgeSteps` | 72 | 8.000-10.400 | "Jin brings a crown of pure gold," | George steps up proudly with the cushion, Tusker at his side |
| B2 | `crownSpeech` | 108 | 10.400-14.000 | "forged by our finest smiths—" | George three-quarter, the cushion lifted; his eyes drop to it |
| B3 | `emptyCushion` | 24 | 14.000-14.800 | | down onto the cushion: empty |
| B4 | `georgeTurns` | 18 | 14.800-15.400 | | the two from the front: George turns slowly to Tusker (round 02: B4 split) |
| B4b | `tuskerChews` | 21 | 15.400-16.100 | | close on Tusker's snout: chewing, the glint as his jaw opens; the crumb slips from his lips and drops (round 02) |
| B5 | `crumb` | 21 | 16.100-16.800 | (the tinkle, 16.25) | low before Tusker: the crumb lands on a white square and bounces |
| B6 | `georgeAte` | 125 | 16.800-20.967 | "Tusker." (the gulp) "Did you eat the tribute again?!" | the two, closer |
| B7 | `shiny` | 95 | 20.967-24.133 | "...It was shiny." | Tusker's head and shoulders, caught: the head down and aside, his hand at the back of his head, the eyes up on "shiny" |
| B8 | `emperorLaughs` | 46 | 24.133-25.667 | (the laugh, the court's) | the emperor close on his throne bursts out laughing, the head back, slapping his thigh, Vesper at his shoulder |
| C1 | `sceptreUp` | 75 | 25.667-28.167 | "Five banners," | low from the floor: still laughing he rises; the sceptre up under the canopy |
| C2 | `fistsHearts` | 38 | 28.167-29.433 | "one oath!" | a chest-high medium on George and Tusker, Florin bent behind: the fists to the hearts, each a beat (round 02) |
| C3 | `ignisLast` | 43 | 29.433-30.867 | "When the Great Beacon burns," | Ignis: the slow fist, his eyes on the emperor |
| C4 | `bramUneasy` | 31 | 30.867-31.900 | | Bram sees the slow fist; something tightens |
| C5 | `swordsShields` | 63 | 31.900-34.000 | "you ride to me!" (the strikes) | low in the aisle: the Praetorians strike their swords on their shields |
| C6 | `hallCheers` | 63 | 34.000-36.100 | (the cheer) | the big view: the hall cheers, the sceptre up |
| D1 | `downAvenue` | 87 | 36.100-39.000 | (the bickering) | down the avenue in the noon sun: George and Tusker arguing in front |

## 5. One block per shot

Each lens is in `cams` in `clip04.js`; a `framed` lens's numbers are measured on the page (`pilot.debug.framed`)
and written in `R/BUILD.md`.

#### A1 · `aaronPasses` · 0.000-1.600
- **Lens:** a pan from the floor east of them (32.9, 5.6, 9.7) → (32.85, 5.6, 9.55), fov 42 → 40, on Aaron's head
  (`follow`); the few sharp: Aaron and Florin.
- **Bodies:** Aaron walking briskly up, the tray on his folded right forearm; Florin bent double, his mariners holding
  his upper arms, the chest on the floor before him.
- **Done when:** Aaron walks past the held Florin and stops; the tray seen.
- **Round 02 (2026-12-04, F-05):** the lens above was on Aaron's path, and he walked away from it. Now from the tribute
  step's west end, (26.3, 6.35, 6.35) → (26.35, 6.33, 6.4), fov 36 → 35, on his head (`follow`, 1.6 m): he comes toward
  the lens from beside the held Florin, the tray's top to it, and stops in a medium. (The herald stands behind the lens:
  the frame that showed him had Aaron's back in it.)

#### A2 · `aaronGift` · 1.600-4.200 · "Ice from the northern summit."
- **Lens:** from the tribute step's east end, above his eyes on his right (the tray's side; the dais's front is at z 6,
  top 7, so every lens before it stands south of z 6): (30.9, 6.4, 6.4) → (30.85, 6.38, 6.45), look (28.75, 5.55, 7.1),
  fov 34 → 33.
- **Bodies:** the tray swung out level on a straight arm by 1.95, before his middle; the puddle and the sliver on it.
- **Done when (B-10):** hand, tray and face in one picture; the puddle and the thumb of ice read.
- **Round 02 (F-05):** the lens 0.4 m west and 0.45 m higher, (30.5, 6.85, 6.35) → (30.47, 6.83, 6.4), look (28.6, 5.5,
  6.95), fov 46 → 45: the tray in the middle, well above the subtitles (the Theater's band is taller than the page's). The ice sliver is a thumb's size (7 x 3 x 4 cm)
  and paler than the puddle.

#### A3 · `courtLooks` · 4.200-5.300
- **Lens:** low before the east block's front row (31.75, 5.1, 9.6) → look (35.6, 5.35, 10.6), fov 36 → 35; the three
  cast courtiers sharp.
- **Bodies:** their heads on the tray (`doubt`); the copies' heads too.
- **Done when:** the court looks at the puddle, in the silence inside his line.

#### A4 · `tuesday` · 5.300-7.100 · "...It was bigger on Tuesday."
- **Lens:** a close-up from above the step on his right: (29.45, 6.45, 6.3) → (29.42, 6.43, 6.35), look (28.6, 5.78,
  7.45), fov 30 → 29.
- **Done when:** deadpan (`neutral`, then `calm`), his eyes on the emperor, not the tray.

#### A5 · `drip` · 7.100-8.000
- **Lens:** `insert` from above the step, north-west of the drop, looking down at the step's white top with the tray's
  edge above, fov 40.
- **Bodies:** the drop swells on the tray's west edge (7.00-7.40), falls 0.4 m (B-15: 0.19 m, from the far rim) to the step, lands on 7.70 with four specks (round 02, F-15; were 7.12-7.55, 7.90).
- **Done when:** the drop is seen to leave the tray and land on the drip.

#### B1 · `georgeSteps` · 8.000-10.400 · "Jin brings a crown of pure gold,"
- **Lens:** `follow` from the tribute step (31.05, 5.95, 6.5) → (30.95, 5.95, 6.6), fov 40 → 37, on George's head;
  George and Tusker sharp.
- **Bodies:** George proud (chin up, chest out), the cushion at his belt in both fists; Tusker a pace east of him.
- **Done when:** both of them walking up; the cushion seen (its top not yet).

#### B2 · `crownSpeech` · 10.400-14.000 · "forged by our finest smiths—"
- **Lens:** from the tribute step's east end (32.6, 6.1, 6.15) → (32.55, 6.08, 6.25), look (30.95, 5.65, 8.5), fov 36
  → 34: George and the cushion, Tusker at his shoulder.
- **Bodies:** the cushion lifted out to 1.45 m on 12.25 (the arms near straight); his eyes drop to it on 13.35 and his
  face turns to `doubt`; Tusker chewing behind his shoulder (soft).
- **Done when:** the lift on "forged"; the look down on the dash.

#### B3 · `emptyCushion` · 14.000-14.800
- **Lens:** `insert` above and behind the cushion, looking down onto it, fov 30.
- **Done when:** the purple top is empty, his fists at its sides.

#### B4 · `georgeTurns` · 14.800-16.100
- **Lens:** a two-shot from the tribute step between them (31.25, 5.9, 6.2) → (31.25, 5.9, 6.3), look (31.2, 5.7, 8.5),
  fov 42 → 41 (Tusker's axe on his far side).
- **Bodies:** George turns slowly (14.85-15.60) to Tusker, lowering the cushion; Tusker chewing, the glint flashing
  between his tusks (15.00-15.60); the crumb leaves his mouth on 15.60.
- **Done when (STORY I.13):** the slow turn; the chewing; the glint; the crumb falling.
- **Round 02 (F-01):** the plan's B4 could not work (a 6 cm thing falling gold on gold in a two-shot at fov 41). B4 is now
  the turn alone (14.80-15.40), and B4b `tuskerChews` (15.40-16.10) a close on his snout from before him, a little below
  his mouth: (31.36, 5.8, 7.09) → (31.39, 5.8, 7.17), look (31.8, 5.86, 8.31), fov 32 → 31, sharp at his lips. The chew is
  a jaw-sized motion at 2.5 Hz (the head pitched ±0.13 rad, a small roll) with his painted mouth opening on it; the glint
  is the nugget picture at 20 cm (the nugget in it about half), facing the lens at his lips, flashing as the jaw opens
  (15.40-15.72); the crumb (16 cm) slips from his lips on 15.72 and drops down the frame, bright as it falls.

#### B5 · `crumb` · 16.100-16.800
- **Lens:** `insert` low on the floor south-west of the crumb, looking north-east past Tusker's feet, fov 26.
- **Done when:** the crumb lands on 16.25 with the tinkle and bounces twice.
- **Round 02 (F-10):** it lands on the smooth quartz square x 32, z 7 (32.2, 4, 7.8), not on the yellow wool under him;
  the lens is an `insert` 0.45 m north-east of it and 0.3 m up, looking back toward his feet, fov 24, sharp on the
  landing point.

#### B6 · `georgeAte` · 16.800-20.967 · "Tusker." · the gulp · "Did you eat the tribute again?!"
- **Lens:** B4's, closer: (31.25, 5.85, 6.4) → (31.25, 5.85, 6.55), look (31.2, 5.75, 8.5), fov 36 → 34.
- **Bodies:** George through his teeth (`resolve` 0.8 on the line); Tusker's head down, caught; the gulp on 18.00 (his
  head down and up).
- **Done when:** both faces open; the gulp seen.

#### B7 · `shiny` · 20.967-24.133 · "...It was shiny."
- **Lens:** from the tribute step nearly before him (31.45, 5.95, 6.3) → (31.47, 5.95, 6.4), look (31.85, 5.95, 8.65),
  fov 30 → 29.
- **Done when:** a child caught: `sheepish`, the head lowered.
- **Round 02 (F-02):** the body acts it (the painted face reads little): a start on "Tusker." (17.18: the head up, the
  body back); the head lowered under the accusation; from 21.2 the head drops (-0.35) and turns aside, the back hunched;
  his free left hand rubs the top of his head at the back through "was" (22.35-23.20, from the take's phrases); on "shiny" (23.30)
  the head and the painted eyes come up to George. The lens is wider, his head and shoulders: (31.4, 6.0, 6.25) →
  (31.42, 6.0, 6.35), look (31.85, 5.8, 8.65), fov 40 → 39.

#### B8 · `emperorLaughs` · 24.133-25.667
- **Lens:** `framed` on the emperor at 24.9 (size 1.5, front, chest, fov 30, Vesper inside); the emerald's lamp.
- **Bodies:** the laugh from 24.25: thrown back, the shoulders shaking (`joy` 1.0, the mouth by the laugh's rhythm).
- **Done when:** he bursts out laughing; Vesper smiles.
- **Round 02 (F-06):** the mouth is driven by the take (`k-laugh` in the voice manifest: its length and its loudness),
  never a typed length; the face a laugh (`joy` with the lids squeezed, 0.62/0.45, the mouth wide, no roll); the head
  looks up and back for the first 60% of the take, then back to Tusker; the torso back (-0.22), the shake from the take's
  loudness (0.08); his free left hand slaps his thigh on the take's second and fourth bursts (24.60, 24.95 now). The lens
  is closer, (30.05, 8.45, 4.5) → (30.03, 8.45, 4.35), look (30.25, 8.3, 2.1), fov 36 → 35: his face about a fifth of the
  frame, Vesper at his shoulder.

#### C1 · `sceptreUp` · 25.667-28.167 · "Five banners,"
- **Lens:** low from the floor over the lords' heads, far enough back that the dais's edge (z 6, top 7) does not cut
  him: (29.3, 5.35, 11.2) → (29.45, 5.35, 11.0), look (29.5, 8.45, 2.85) → (29.5, 8.5, 2.85), fov 22 → 21.
- **Bodies:** he rises from a crouch to standing, still laughing (25.70-26.45), stepping 0.8 m forward; the sceptre up
  on a straight arm, landing on 26.80 ("Five").
- **Done when:** the sceptre high under the canopy on "Five banners"; he enjoys it enormously.

#### C2 · `fistsHearts` · 28.167-29.433 · "one oath!"
- **Lens:** from the dais (30.1, 8.1, 4.5) → (30.15, 8.05, 4.6), look down on (29.9, 5.75, 9.6), fov 38 → 37.
- **Bodies:** the fists to the hearts in a ripple (round 02: George 28.30, Aaron 28.44, Vira 28.52, Tusker 28.64, Florin 28.82,
  bent, back in the row).
- **Done when:** the fists land on "one oath!"; Florin still bent.
- **Round 02 (F-03):** from the dais the eight figures were small and the fists 20-40 px. Now a medium at chest height
  from the tribute step, west of George: (29.6, 5.8, 6.2) → (29.62, 5.8, 6.25), look (30.8, 5.5, 8.6), fov 44 → 42; George
  and Tusker sharp, Florin bent and soft behind them with his mariners. Aaron and Vira land theirs off the frame's left:
  from the east, Tusker's axe filled the frame, and from the west George hid Tusker. The ripple moved into the shot
  (`FIST_LAND`, 28.30-28.82), each fist a beat with a jolt of the chest.

#### C3 · `ignisLast` · 29.433-30.867 · "When the Great Beacon burns,"
- **Lens:** `framed` on Ignis at 30.2 (size 1.25, front, chest, fov 30).
- **Bodies:** his fist comes slowly (29.65-30.25, easing in); his eyes stay on the emperor (`knowing`).
- **Done when:** the fist is plainly last and slow; the measuring look.

#### C4 · `bramUneasy` · 30.867-31.900
- **Lens:** `framed` on Bram at 31.4 (size 1.6, 40 degrees to his left, chest, fov 30: George and Tusker stand before
  his front).
- **Bodies:** a breath in, the chin down a little (31.30); `notice` then `doubt`, his eyes on Ignis.
- **Done when:** something tightens he cannot name: small, held.
- **Round 02 (F-07):** Tusker's axe filled the top-left at 40 and at 55 degrees. Now from the south, 83 degrees off his
  front: (33.94, 5.46, 10.78) → (33.92, 5.47, 10.6), look (33.8, 5.75, 7.9), fov 28 → 27 (Tusker's axe and shoulder out at the left).

#### C5 · `swordsShields` · 31.900-34.000 · "you ride to me!"
- **Lens:** low in the aisle (29.6, 5.5, 17.4) → (29.45, 5.5, 17.45), look (25.9, 5.4, 17.4), fov 38 → 37: the west
  pair of Praetorians, facing it.
- **Bodies:** the salute; the blades up (32.45-32.80); struck flat on the shields' rims on 33.22 and 33.64.
- **Done when:** two crisp strikes, on the sound.

#### C6 · `hallCheers` · 34.000-36.100
- **Lens:** the big view (CAMERA_SHOTS §20b): high over the forum's mouth (31.5, 12.5, 25.0) → (30.6, 11.2, 22.3),
  look (29.5, 5.8, 5.8) → (29.5, 6.1, 4.6), fov 34 → 32, moving in; `deepLens` (tighter than first planned: the aisle's Praetorians below its edge, for the draw budget).
- **Bodies:** the court cheering with both arms up; the Praetorians' blades up; the emperor's sceptre pumping.
- **Done when:** the whole hall cheers; no face needs reading.

#### D1 · `downAvenue` · 36.100-39.000 · (the bickering)
- **Lens:** south of the walkers, backing before them: (29.7, 5.8, lead z + 4.9) looking north at the lead (fov 40),
  closing 0.25 m/s; the five lords sharp.
- **Bodies (D11):** George's head on Tusker, his right hand jabbing on 36.45, 37.35, 38.20, the empty cushion in his
  left; Tusker's snout jerking back at him (`sulk`); the saluting ranks either side; the banners.
- **Done when:** the argument reads in one picture of 2.9 s.
- **Round 02 (F-04, F-07):** George's head is cheated to the lens: his eyes on Tusker through the bickering's `to` (a point
  3 m before Tusker's head, toward the lens), no head turn of his own; each jab a beat (drawn back, a 3-frame strike toward
  Tusker's shoulder, held 0.22 s, let fall); Tusker's snout jerks back from each (0.2 rad in 3 frames, 0.1 s after);
  Aaron at x -2.45 and Vira at +1.95 from the lead line, in the gaps; the lens 0.3 m east.

## 6. Data and pseudo-code

### 6.1 The cut list and the times

`CUT` and `E` in `clip04.js` (§3.4, §4).

### 6.2 The lines (all five recorded; `public/cinema-broken-g4/audio/<id>.wav`)

| Id | Start | Who | English | Chinese |
| --- | --- | --- | --- | --- |
| `aaron-gift` | 1.60 | Aaron | "Ice from the northern summit. ...It was bigger on Tuesday." | 来自北境之巅的寒冰。……星期二的时候还挺大块的。 |
| `george-gift` | 8.00 | George | "Jin brings a crown of pure gold, forged by our finest smiths—" | 晋国献上一顶由我们最好的铁匠锻造的纯金王冠—— |
| `george-ate` | 16.75 | George | "Tusker. Did you eat the tribute again?!" | 獠牙汗！你是不是又把贡品吃了？！ |
| `tusker-shiny` | 21.40 | Tusker | "...It was shiny." | ……它亮闪闪的嘛。 |
| `k-oath` | 26.60 | the emperor | "Five banners, one oath! When the Great Beacon burns, you ride to me!" | 五面旗帜，一个誓言！大烽火台一燃，你们就要赶来护驾！ |

The subtitles change at the pause inside each line (`parts`).

### 6.3 Events and the shots they fall in

The drop lands (7.70) in A5; the lift (12.25) and the look down (13.35) in B2; the turn (14.85) in B4; the chew, the glint
and the crumb leaving (15.40-15.72) in B4b; the tinkle (16.25) in B5; the gulp (18.00) in B6; the laugh (24.20) in B8; the rise (25.70-26.45)
across the cut into C1, the sceptre (26.80) in C1; the ripple (28.30-28.82) in C2; Ignis's fist (30.25) in C3; Bram
(30.95-31.35) in C4; the strikes (33.22, 33.64) in C5; the cheer (33.95, last touch; was 33.55) from the end of C5 into C6; the bickering in D1.

### 6.4 The faces as data

`beats` and `LINE_FACE` in `clip04.js` (§3.7): the emperor `doubt` (Aaron) → `smile` → `joy` (the crown) → `surprise`
(the empty cushion, Tusker) → `smile` → `joy` 1.0 (the laugh) → `joy` 0.75 through the oath; George `smile` (the
line) → `doubt` (the look down) → `surprise` → `contempt` → `resolve`; Aaron `speaking` deadpan → `neutral` → `calm`;
Bram `resolve` → `contempt` (the gag) → `notice` → `doubt` → `resolve`; the court `curious` → `doubt` → `surprise` →
`joy`.

### 6.5 Business as data

`aaronArm` (carry → offer → carry → lay → down → heart), `cushionAt` (belt → lifted → lowered → one-handed), `dropFrame`,
`tuskerFrame` (chew, gulp, caught; the glint), `crumbFrame`, `heartFist` (the reach to a point a hand's breadth before
the left breast, measured on the figure), `emperorFrame` (seated → risen; the sceptre kept upright in the world),
the Praetorians' `strike` keys, `courtList` (laugh, cheer), `avenueFrame` (the jab).

### 6.6 What `common.js` gives this clip

`FPS`, `buildWorld`, `applyLight`/`LIGHT_I` (`hall`, `avenue`), `makeFigure`, `poleFlag`, `offLens`. Nothing added.

### 6.7 Sound, as data (COMMON §10; the soundtrack is the sound agent's)

The rows are `SOUND` in `clip04.js`. **Meaningful** (the 3-second rule), planned; `R/BUILD.md` has them measured from
the bundle by `R/builder/wordless.mjs`:

| t | Length | Kind | Who / what | Why it counts |
| --- | --- | --- | --- | --- |
| 1.60-7.32 | 5.72 | VOICE | Aaron, `aaron-gift` (voice 1.87-7.11; a 1.14 s pause inside, 4.20-5.34, the court looking) | words |
| 7.70 (round 02; was 7.90) | 0.30 | SFX | a single drip onto marble (`sfx-water-drip`, to make) | the drop lands |
| 8.00-14.00 | 6.00 | VOICE | George, `george-gift` (voice 8.10-13.86) | words |
| 16.25 | 0.32 | SFX | the gold crumb tinkling on marble (drafted from `sfx-coins-jingle`) | the crumb lands |
| 16.75-20.96 | 4.21 | VOICE | George, `george-ate` (voice 17.06-20.81) | words |
| 18.00 | 0.38 | SFX | a big gulp (`sfx-gulp`, to make) | Tusker swallows the evidence |
| 21.40-24.19 | 2.79 | VOICE | Tusker, `tusker-shiny` (voice 21.46-23.95) | words |
| 24.20-26.10 | 1.90 | VOICE | the emperor's laugh (`k-laugh`, to record) | he bursts out laughing |
| 24.40-26.40 | 2.00 | CROWD | the court's laughter (`court-laugh-1..3`, to record) | the court laughs with him |
| 26.60-33.56 | 6.96 | VOICE | the emperor, `k-oath` (voice 26.77-33.17) | words |
| 33.22, 33.64 | 0.50 | SFX | swords struck on shields, two beats (drafted from `sfx-staff-crack`; `sfx-swords-shields` to make) | the strikes |
| 33.95-36.10 (last touch; was 33.55-37.15) | 2.15 | CROWD | the hall's cheer (`hall-cheer-1..6`, to record) | the cheer |
| 36.15-38.65 | 2.50 | VOICE | George bickering (`george-bicker`, to record) | the quarrel |
| 36.50-38.75 | 2.25 | VOICE | Tusker grunting back (`tusker-bicker`, to record) | the quarrel |

- **Silent start:** 1.60 s by the recording, **1.87 s by the voice** (at most 2.11: clip 3's last sound is 0.89 s
  before its end).
- **Longest gap inside:** **2.39 s**, 13.86 (the dash after "smiths") to 16.25 (the tinkle), by the voice; 2.25 s by
  the recordings. It holds the empty cushion and the slow turn (the comedy's pause): no music there on purpose.
- **Silent end:** **0.25 s** (38.75 → 39.00), so clip 5 may open with up to 2.75 s before its first sound.
- **Not meaningful:** the hall's still air and the court's murmur (clip 3's beds) to 36.1; the avenue's wind and
  banners; the music (low strings under each gift; nothing through the gag 14.0-24.2; the main theme full from the
  rise to the cheer, dead by 37.0; a hide drum under the oath).

**To record** (the rows marked `record: true`; none is subtitled):

| Id | Speaker (voice) | Delivery | Length | English (the take's words) | Chinese |
| --- | --- | --- | --- | --- | --- |
| `k-laugh` | the Old Emperor (Gemini Puck, voice `emperor`: the take kept, B-18) | bursts out laughing: young, vain, delighted, carried away; no words | 1.9 s | *(a laugh: "Ha! Ha-ha-ha-ha!")* | （大笑） |
| `court-laugh-1..3` | the court (Gemini Aoede, Umbriel, Despina, as the gasps of clip 3) | laughter following the emperor's, a beat after him, polite then real | 2.0 s | *(laughter)* | （众人大笑） |
| `hall-cheer-1..6` | the court and the Praetorians (voices for the sound agent to audition; men's and women's) | a great cheer, steady and full, steady in pitch | 3.6 s | "Hail! Hail the Emperor!" (indistinct in the mass) | 「万岁！吾皇万岁！」（不出字幕） |
| `george-bicker` | Old George (Gemini Schedar) | exasperated, through his teeth, walking; indistinct, under Tusker | 2.5 s | "A whole crown, Tusker! A whole crown, you great gilded pig—" | 「整整一顶王冠，獠牙汗！整整一顶，你这头镀金的大肥猪——」（不出字幕） |
| `tusker-bicker` | Tusker-Khan (Gemini Zubenelgenubi) | grunting back, muffled, stubborn | 2.25 s | "Hmph. Was shiny. ...Still hungry." | 「哼。亮闪闪的嘛……还没吃饱呢。」（不出字幕） |

**To make** (`make: true`): `sfx-water-drip` (one clear drop on marble, no splash, no room boom), `sfx-gulp` (a large
animal's wet swallow, no voice), `sfx-swords-shields` (a hundred blades on wooden shields at once, one beat), and a
better crumb than the coins' draft (one gold nugget on stone, two small bounces).

### 6.8 One frame, in order

`reset()` (the chest, the staff, the tray, the cushion, the gold, the drop hidden; the copies hidden) → `light()` →
the scene's director: the copies (`courtList` or `guardList`, off the lens), the hall's Praetorians, the throne's
people, the herald, Bram and the court figures, the row, Florin and his mariners (the chest), Aaron (the tray, the
drop), George (the cushion), Tusker (the glint, the crumb) → culling → the faces (`FACES.apply`) → the lens (`cams[id]`).

## 7. The side-by-side sheets

`R/frames/sheets/` (one per shot, `film/scripts/shot-sheets.mjs`), from every frame at 30 fps in `R/frames/frames30/`;
`R/frames/SHOTS.md` lists them; beat sheets (`film/scripts/beat-sheet.mjs`, capped at 1568 px) for the crown gag, the
sceptre, the fists, the strikes and the lords' faces as they leave.

## 8. The build order

1. The world, the light, clip 3's set pieces where clip 3 left them; the cast and the hides; the copies.
2. Each gift's business in turn (Aaron, George and Tusker), then the laugh and the rise, the oath, the avenue.
3. The lenses (`globalThis.__scout[id]` overrides any for a scout); looked at in stills before the bundle.
4. The faces; the sound rows; the draft mix.
5. The bundle (`--in-place`); every frame; the sheets; the draws; the gaps; the scenery's `elsewhere`; the shimmer.

## 9. The user's list against this clip

| Note | How this clip answers it |
| --- | --- |
| B-10 show what the line names | the puddle and the sliver on the tray in A2; the empty cushion in B3; the glint and the crumb in B4-B5; the sceptre high in C1 |
| B-11 arms straight or folded | the tray held out straight; the fists to the hearts folded; the sceptre up straight |
| N-02 lords stern, never cute | Ignis `stern`/`knowing`; Aaron deadpan; George `resolve`; Tusker caught, then `sulk` |
| Guideline 13, the 3-second rule | longest gap 2.39 s; silent start 1.87 s; silent end 0.25 s (§6.7) |
| B-09 clip 1's balance | the draft mix at clip 1's `MIX` |
| N-33 no grazing lens; slow pushes | every hall lens a slow push, a follow or a still insert; the big view high |

## 10. Inventions and risks

### 10.1 Inventions (each a row of `clips/INVENTIONS.md`)

- **I-202** the gold: the game's gold nugget between Tusker's tusks (the glint) and falling (the crumb).
- **I-203** the drop off the tray and its four specks.
- **I-204** the Praetorians' strike: the blade raised and brought down flat on the shield's top rim, twice.
- **I-205** the court's laugh and cheer on the copies (shoulders shaking; both arms up; the painted `joy`).

### 10.2 Risks, and what to do

- **The tray's puddle at a three-quarter view:** if it does not read, raise the lens (A2 is at 1.8 m) or tilt the tray
  toward the lens a few degrees.
- **The glint between the tusks:** a 5 cm nugget on a piglin's snout; if it is lost, a brighter flash or a closer B4.
- **The fist to the heart on the round or the bent bodies** (Florin, Tusker): the reach is measured on each figure;
  if a fist goes into the body, raise it a hand's breadth.
- **The sceptre's turn when raised:** kept upright in the world (as clip 3 kept the potion); if it reads sideways,
  pose the wrist.
- **The strike on the copies:** only the six full figures strike; the copies down the avenue stay at the salute.

### 10.3 For the user

- U-155: Aaron lays his tray on the tribute step, beside Ignis's crossbow, during George's speech: right?
- U-156: George keeps the empty cushion through the oath and down the avenue: right, or should he drop it?
- U-157: Vira's potion is put away from clip 4 on (her hand to her heart): right?

## 11. Round 02 (2026-12-04): the fix round

The critic's review (`R/REVIEW-clip04.md`, picture: not yet, 6 majors) and the builder's fixes; each shot's note is in
§5 under "Round 02". What the user would stop on, fixed in the staging: F-01 (B4 split: B4b `tuskerChews`, the chew, the
glint and the crumb that read; B5 on a white square), F-02 (Tusker caught, acted by the body), F-03 (C2 a chest-high
medium, the ripple as beats inside it), F-04 (D1: George cheated to the lens, the jabs and Tusker's jerks as beats,
Aaron and Vira in the gaps), F-05 (A1 from the tribute step, Aaron toward the lens; A2's tray above the subtitles; the ice
a thumb's size), F-06 (the laugh from its take: length, loudness, slaps; the head back; a closer lens). The easy minors:
F-07 (B2, C1, C4, D1 lenses), F-08 (A4 0.55 m east along the step, fov 44), F-09 (B6's look 0.15 m up), F-10 (B5 sharp on the landing), F-15 (the drop
lands 7.70). Left: F-11 (the copies' cheer arms), F-12 (B1's pole), F-13 (the tray insert at A3's head: A2's tray now
reads), F-14 (the court's laugh off screen, accepted).

- **Moved for the sound agent** (the `SOUND` rows follow `E` and `S_`; no row was edited): `E.DROP` 7.12/7.55/7.90 →
  7.00/7.40/7.70 (the drip row at `DROP[2]`); `E.FISTS` 28.25 → 28.30 (the strings' chord at `FISTS - .05`);
  `E.GLINT` 15.00-15.60 → 15.40-15.72 and `E.CRUMB[0]` 15.60 → 15.72 (no row; `CRUMB[1]`, the tinkle, stays 16.25).
  New: `E.FIST_LAND`, `E.JABS` (picture only); the shot `tuskerChews` (15.40-16.10) splits `georgeTurns` (now
  14.80-15.40): `S_.tuskerChews` is new, and no row used `S_.georgeTurns`.
- **The silent start:** clip 3's measured silent end is 0.94 s, so at most 2.06 s may open this clip; Aaron's first word
  is at 1.87 s.
- **The questions:** the critic would keep U-155, U-156 and D13 as built; they stay. U-157 is the user's.

### Round 01, last touch (2026-12-04): focus and the cheer

Two picture fixes the coordinator asked for before the user sees the clip. No event the sound reads moved.

- **B4b `tuskerChews` and B5 `crumb` in focus.** Both were soft all over. `fewSharp` on one point a metre or less away
  opens the lens to its floor, f/0.22, so only a sheet a few centimetres deep was sharp, and the frame missed it. Each
  shot now has a set stop (`sharpOn`, `CS.deepLens`):
  - B4b: f/4 on his mouth. The snout, the tusks and the glint are sharp, his eyes nearly, the hall behind soft.
  - B5: f/8 on the landing square. The crumb's last fall and the floor round the square are sharp, his feet soft.
- **`E.CHEER` 33.55 → 33.95**, with the sound's cheer (`S_.hallCheers[0] - .05`, on the cut to C6). The court's arms,
  their `joy` faces and the emperor's sceptre pump start there. No `SOUND` or `MIX` row reads `E.CHEER`; only a
  comment in the sound block names the old 33.55. `wordless.mjs` measures the cheer from `E.CHEER`, now the sound's
  own start.
- The sound agent's `LAUGH_ID = 'k-laugh-4'` (1.77 s) is kept; the mouth reads its length and envelope.

### B-15 (2026-12-04): Aaron's tray, rebuilt (the user's note)

The user, on `aaronGift` at 0:02: "the plate is too small and has no depth. The blue patch doesn't look like water, and
there seems to be arm piece penetrated through plate. Make the plate have depth and the water really look like water."
With a concept image made in Gemini, adjusted to the story (silver, not gold; the story's sliver, not a block of ice; a
still puddle, no splashes):

- **The tray** (`common.js silverTray`, added; clips 3 and 4 both use it): 0.76 x 0.56 m of the game's iron block, a
  floor 2 cm thick, a rim 6.5 cm high and 3.5 cm thick, a handle on each short side (its bar 17 cm out from the rim),
  six studs of the game's lapis block (Yan's navy). The puddle: the game's water picture, `water_still.png`, its own
  32-frame strip played at 8 frames a second, tinted the game's water blue (#3f76e4), the floor seen through it, small
  ripples (wavelength 7-15 cm) that move the light across it. The sliver: the game's ice, 9 x 3.5 x 5 cm, pale and
  glassy, half sunk. INVENTIONS I-200 has the dated note.
- **The carry** (`trayAt`): both fists on the handles by IK, placed from his shoulders as posed (`trayBefore`), the
  elbows out (`TRAY_POLES`). Carried before his middle folded about 90 degrees (A1); lifted out to the throne to his
  chest, still folded, tipped 4 degrees to it (A2: straight arms put the forearm, 27 cm thick, across the rim); laid
  flat on the step as he bends (lean 0.45), level from LAY_A[2] on (U-155); let go, the fists to his sides as he
  straightens. `TRAY_STEP` (28.6, 5.002, 6.70): square before him, wholly on the step.
- **The drop** runs off the tray's far edge (the throne's side, the way it is tipped), west half, and falls onto the
  step (`TRAY_EDGE`): the drip shot finds it as before.
- **The check** (`fix/trayprobe.js`, every frame 0-12 s): no part of him (body volumes and every arm mesh: sleeve, cuff,
  fist) inside the tray or the water, in any frame; level on the step.
- No event moved.

### B-16 to B-18, the Old Emperor (2026-12-04)

The emperor of this clip is the Old Emperor (宣王), Young Aurelian's father, who made the Beacon Oath and ruled well
for decades (`S/clips/NOTES.md` B-16 to B-19). Only the figure is replaced (B-18).
- `clip04.js` makes `mf('oldEmperor', null, 'oldEmperor')`. The figure's name is `'oldEmperor'` in the face rows,
  `has()`, `framed()`, the `k-oath` row's `face` and the laugh's `MOUTHS` row. `who: 'emperor'` stays: it is the voice,
  and he keeps its takes (B-19).
- Marks, acting, times, cameras and sound are unchanged.
- The cheer chord (the coordinator, 2026-12-04) now starts at `E.CHEER - .35`, and its length runs to the same end:
  `S_.downAvenue[0] - 1.2 - (E.CHEER - .35)`. That is 33.60 s, as in the approved mix. The export now matches the
  approved `mix.wav` and every stem (`R/fix/b16/verify04`, max difference under 0.0001).
- `theater4`: 2026-12-04T17:11:28.124Z, with its existing soundtrack. Pose-only identical, draws clean (21 shots).
- His shots (`emperorLaughs`, `sceptreUp`, and the wide `hallCheers`), seen in `R/fix/b16/clip04/shots/`: the laugh
  reads on his face (eyes squeezed, mouth open over the beard). The sceptre is gem up as it rises, while it is held
  high and on the thrust. The crown is upright.
