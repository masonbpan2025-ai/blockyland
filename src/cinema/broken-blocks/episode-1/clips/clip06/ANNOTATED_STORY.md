# Clip 6 · The feast and the warning · ANNOTATED STORY

Beats III.0-III.4 of *The Age of Broken Blocks*, episode 1 (*Ashes of the Oath*): the feast in the East Garden under the
narrator, Bram's run, kneel and warning, the emperor dancing on and waving it away, and Selene's procession through the
garden gate. Written in the form of clip 4's plan (`clip04/ANNOTATED_STORY.md`); this file replaces the earlier draft
(pre-3-second-rule, in git history). The text is `clip06/STORY.md` (word for word `STORY.md` III.1-III.4).
**41.900 s, 1257 frames (the sampler draws 1258 pictures, 0..1257), 20 shots** (round 01 was 29.0 s, 16 shots; the 2026-12-04 opening, NOTES B-16 and B-17, added III.0 and the retime to the four recordings: §12). Bar (BARS, clip 6): *Bram arrives at a run and his face carries the warning; the
emperor keeps dancing; Selene's entrance is a walk.* Built by the clip 6 builder (round 01); the code is `clips/clip06.js`
(section references "PLAN §n" in it are to this file).

## 0. Header

| What | Where |
| --- | --- |
| The code | `src/cinema/broken-blocks/episode-1/clips/clip06.js`, first line `import '../../../cineCanvas.js';` |
| The page | `broken-blocks-1-clip06.html` at the repository's top, laid out as clip 4's (`fadeIn: 0, fadeOut: 0`) |
| The bundle | `EP/theater_mode_clips/theater6/`, built `--in-place` |
| The builder's work | `R/BUILD.md`, `R/builder/` (`job.sh`, `scout.mjs`, `scoutsheet.mjs`), `R/frames/` |
| Shares | `clips/common.js` (**two additions only**: `LIGHT_III` and the `garden` row of `SCENE_LIGHT`; nothing existing changed), clip 4's helpers copied into `clip06.js` |
| Inventions | `clips/INVENTIONS.md`: rows **I-210 to I-217** (§10.1) |

## 1. Read-first rules

- **Clips tile the movie (NOTES B-08):** clip 6 starts where clip 5 ends (Pell at sunset; the feast's music drifting up;
  the dance tune goes on from bar 3 of clip 5's tune, the cut on a bar line) and ends 1.01 s after the narrator;
  clip 7 opens on the throne hall. No fade at either seam.
- **The 3-second rule:** at most 3 s of picture without a meaningful sound (a voice, or a story event's sound; not
  music, ambience or footsteps). Silent start at most 1.5 s. The table is §6.7.
- **Every story sound's time is written from a picture mark** (`E`, `S_`), never a typed number.
- **A changed line is timed at about 2.6 English words a second and marked NEW** until it is re-recorded (§6.2).
- **Faces:** emotions and looks are staged only; no face is redesigned. Five in focus; the court's copies are never one
  pose. Draw budget 700 draws a shot, 60 a figure. The natural look, faces lit by blocking plus a ground bounce.
- **Process:** every page load through `film/scripts/heavy.mjs`, detached, `R/builder/progress.log`; checks:
  `check-theater-draws` (clean), `check-film-scenery` `elsewhere` (clean), `check-theater-shimmer` (reported), the gaps
  from the cue data (`pilot.debug.gaps()`). Never `npm test`; no commit.

## 2. Decisions and interpretations

- **D1** The East Garden is the world's own (the Citadel place): lawn x 49..72, z -10..23 (top y 4), fountain C0
  (58.5, 8.5) with a walkable quartz rim at y 5 (r 4.95), the pavilion (pillars at x 55/61, z -4/-1, roof y 8), cherries,
  the colonnade at x 47 (columns at z 8, 12, 20). It has **no garden gate**: the gate is built (I-211) in the
  colonnade's span (z 9..12).
- **D2** The emperor dances **on the fountain's rim** (I-213), clockwise; the court's ring of 14 dances round the
  fountain at r 7.6, turning the other way (I-212), eight more eat at the two tables (I-210).
- **D3** The sun is a tall afternoon sun from the south-west (`LIGHT_III`, bearing 225, 35 degrees).
- **D4** Bram runs in from the south lawn at 5.6 m/s (`cineGait` route), kneels at K (64.7, 4, 8.5) facing the emperor,
  unarmed (sword and shield hidden: they are the siege's), a 14% tan of dust on his armour and cape (no new cast look).
- **D5** The emperor's wave is a lazy left-arm reach over the shoulder; the laurel slips over his right eye just after
  "laurel" (E.SLIP) and stays there (I-213).
- **D6** Vesper stands behind the pavilion's south-west pillar (54.5, 4, -2.2), reads a scroll, smirks under the line.
- **D7** Selene enters through the gate with two guards ahead and two attendants behind, at a walk (1.05 m/s,
  `cineGait`), and stops at (51.6, 4, 10.5), facing the emperor on the rim. The guards step aside.
- **D8** The music: clip 5's feast tune goes on (D major, 6/8, 104.3 a minute, lute, pipe, drum) from bar 3; it
  falters on E.STOP and breaks off; a single cold string note and a few harp notes follow (§6.7).

## 3. Globals

### 3.1 Film
30 fps, `story.duration = E.END = 29.0`, `english: true`, `noTitle`, `noEndCard`, `fadeIn: 0, fadeOut: 0`. Audio dir
`cinema-broken-g4`.

### 3.2 The place
`K.buildWorld({ places: ['citadel'] })`; the lens never leaves the garden. Scenery `elsewhere` checks the walls and the
far plane.

### 3.3 The light
`K.LIGHT_III` and `SCENE_LIGHT.garden` (`common.js`, new rows): sun colour 0xffe6c0, intensity 2.9, hemisphere 0.9, sky
blue to a pale horizon, fog far 480. Every shot is the `natural` look; faces turned from the sun expose for the face
with a warm ground bounce `{ color: '#f2c8a8', intensity .5-.6, az 20, el -8 }` (clip 4's).

### 3.4 The clocks (`E`, clip seconds; the sounds read these)
`NYK .30` (`n-young-king` file start), `SLIP 2.75`, `RUN0 5.40`, `KNEE_DROP 9.30`, `KNEE 9.60`, `WARN 10.10`,
`GLANCE 10.55`, `RIBS 14.50`, `TOMORROW 16.05`, `WAVE [16.25, 17.20]`, `SCROLL 16.60`, `SMIRK 17.75`, `RISE [19.30,
20.90]`, `SELENE 20.68`, `GATE [20.60, 21.70]`, `PROC0 20.90`, `STOP [23.40, 24.20]`, `STARE 24.90`, `LOOK` (her
last phrase, about 26.99), `END 29.0`. The voices' phrases come from the recordings' envelopes; the NEW lines' from the
plan (§6.2).

### 3.5 The routes
Bram: `route` from (62.6, 28.0) through (63.2, 16.0) and (64.4, 10.2) to K, 5.6 m/s, `A.runStyle`, dust at each
stride. The procession: `route` keys from the gate at x 45-46.4, 1.05 m/s, to x 49-51.6. The emperor's rim path is a
bearing function (`EMP_B`) on the circle r 4.95; the ring is the same circle idea at r 7.6.

### 3.6 The cast
Full figures (10): emperor, Bram, Vesper, Selene (`makeFigure('consort', null)`), the three musicians (courtier k 1, 3,
4: lute, pipe, drum), two attendants (courtier k 0, 5), two guards (`guardSword`, painted faces). The jester is not in
the clip. Copies: 14 ring dancers and 8 tablers from five courtier templates (`createSurfacedArmy`), each with its own
phase, arm raise, skip and head tilt.

### 3.7 Faces
Acting faces on the emperor, Bram, Vesper, Selene and the musicians and attendants: `faceScript` beats (§6.4). The
copies: painted joy (`fierce`), pleasant (`stern`) and `shock` at the stop.

### 3.8 Set pieces the clip draws (each an invention, §10.1)
Two feast tables with food (I-210), the garden gate (I-211), the ring of dancers (I-212), the emperor's rim dance with
the laurel's slip and the wave (I-213), the three musicians' instruments (I-214), the procession (I-215), dust (I-216),
cherry petals (I-217).

### 3.9 Focus: who may be read
Each shot reads one or two faces (`few` / `CS.fewSharp` with `eyesOf`); the wides (`deep`) meter on the point. No
shot has foreground blur over a third of the frame (the rim and the table are the nearest things, out of focus,
low in the frame).

### 3.10 The draw budget
700 a shot, 60 a figure. Copies are drawn only when in the lens' frustum (`seen`, `K.offLens`); the figures outside it
are hidden (`cullCast`); shadows off for figures far from a wide lens.

### 3.11 Words on screen and the lines
English subtitle under the lens, Chinese under it, as clip 4's (`english: true`). §6.2.

## 4. The shot list

Times are clip seconds. III.0 (A0-A4) is timed to the Old Emperor's recording; the garden's shots keep their round-01
order, moved by O = 11.27 s (and X = 1.63 s for the garden's four opening shots, §12).

| # | id | Frames | Time | Words / event | Done when |
| --- | --- | --- | --- | --- | --- |
| A0 | `prosperity` | 65 | 0.00-2.17 | "For decades, the empire prospered." | the avenue rich and busy, banners high, the Citadel ahead |
| A1 | `streets` | 64 | 2.17-4.30 | (the pause) | the avenue's people from among them: a busy, happy street |
| A2 | `funeral` | 125 | 4.30-8.47 | "Then the old emperor passed away," · a bell | the Old Emperor on his bier, eyes closed; the court in mourning, every face sad; lowered banners (B-20) |
| A3 | `throne` | 84 | 8.47-11.27 | "and his son took the throne." | Young Aurelian on the throne, the laurel on his head, the sceptre as in cast.html, pleased with himself; the court bows to him, each at its own time (B-20) |
| B1 | `feastWide` | 89 | 11.27-14.23 | "Young Aurelian had worn the laurel..." | the feast reads from high (cut on the laurel) |
| B2 | `emperorDances` | 76 | 14.23-16.77 | "...for only a season." | he dances on the rim; the laurel slips (14.02) |
| B3 | `feastTable` | 51 | 16.77-18.47 | "He preferred feasts" | the long table |
| B4 | `ringDance` | 58 | 18.47-20.40 | "and toga dances to war." | the ring dances |
| C1 | `bramRuns` | 48 | 20.40-22.00 | (silence, the run) | Bram arrives at a run |
| C2 | `bramKneels` | 30 | 22.00-23.00 | the knee (22.50) | the knee strikes |
| C3 | `warning` | 114 | 23.00-26.80 | "Majesty, horned shadow-raiders on the western wastes!" | his face carries the warning |
| C4 | `blueRibs` | 57 | 26.80-28.70 | "Glowing blue ribs!" (27.29-28.21) | his hand to his chest (27.25) |
| D1 | `wave` | 51 | 28.70-30.40 | "Mm. Put them on..." | the wave away over the shoulder |
| D2 | `vesperSmirks` | 48 | 30.40-32.00 | "...Thursday's schedule." | Vesper's smirk |
| D3 | `bramStill` | 42 | 32.00-33.40 | (silence) | Bram still, then rising |
| E1 | `gateOpens` | 36 | 33.40-34.60 | "Soon," | the gate opens |
| E2 | `procession` | 51 | 34.60-36.30 | "the cold and stately Consort Selene" | a walk, Selene in the middle |
| E3 | `danceStops` | 45 | 36.30-37.80 | "entered" | the music falters, the ring stops |
| E4 | `emperorStares` | 45 | 37.80-39.30 | "the court." | the emperor stares |
| E5 | `seleneLooks` | 79 | 39.30-41.93 | "She never laughed." | she looks at him |

## 5. One block per shot

The lenses are `cams.<id>` in `clip06.js` (two-key flights, `two(id, p0, l0, f0, p1, l1, f1)`; `rel` for lenses that
keep an offset from a dancer). Each shot is also a candidate for the scout (`R/builder/scout.mjs`) in the fix round.

- **A1:** high from the south-east over the cherry crowns, a slow drift; the ring turning, the emperor on the rim, the
  tables. Deep focus (f 11).
- **A2:** from the emperor's front-left at the rim's height; he skips, his left arm out, his right up; the crown slips at
  2.75 and he does not notice (`joy` to a small surprise to joy).
- **A3:** low on the long table, the food and a taster; two eaters out of focus.
- **A4:** across the lawn from the south, the ring against the fountain.
- **B1:** over the lawn from the north-west, Bram's run from the camera's far side to K; dust on each stride.
- **B2:** from above-behind the emperor's side: the knee strikes at 9.60 with a dust puff and the emperor dancing on the
  rim behind.
- **B3:** Bram's face, over the rim: his breath, his eyes on the emperor, mouth moving with the warning.
- **B4:** closer; his hand to his chest; a very small drift.
- **C1:** the emperor's face from in front, dancing; the wave of the left hand.
- **C3:** Vesper in the pillar's shade, his scroll at his chin, the smirk at 17.75.
- **C2:** Bram, still; he rises 19.30-20.90.
- **D1:** from above Bram over the fountain to the colonnade: the leaves swing open.
- **D2:** the procession in the gate: guards ahead, Selene behind; a walk.
- **D3:** wide, high from the south: the ring slows and stops, the court's heads turn.
- **D4:** the emperor's face, his mouth open, his laurel over his right eye.
- **D5:** Selene, from the east, in her own shade, her eyes meeting his; the face never changes.

## 6. Data and pseudo-code

### 6.1 The cut list and the times
`CUT` in `clip06.js`, 870 frames, `sequence(0, CUT, {fps: 30})`; `S_` is each shot's `[start, end]`.

### 6.2 The lines (all recorded; the old takes stay on disk, unused)

| id | Voice | Start | Voice | Length |
| --- | --- | --- | --- | --- |
| `n-old-emperor` | narrator (Charon) | 0.30 | 0.38-10.99 | 11.13 s; pauses 3.57-4.31, 7.83-8.33, 9.45-9.86 |
| `n-young-king-2` | narrator (Charon) | 11.57 | 11.61-20.59 | 9.34 s; pause 4.54-5.35 |
| `bram-warn-3` | Bram (Iapetus) | 23.00 | 23.04-28.21 | 5.54 s; pauses 0.69-1.51, 3.63-4.25; "Glowing blue ribs!" 4.25-5.23 |
| `k-tomorrow-2` | `young-emperor` (Achird), Young Aurelian's own voice (NOTES B-19) | 28.95 | 28.95-31.58 | 2.80 s |
| `n-selene` | narrator | 33.58 | 33.87-40.89 | 7.71 s |

(The code names the takes in `TAKE` at the top of `clip06.js`; the director wants each next line 0.12 s after the
previous file's end.)

### 6.3 Events and the shots they fall in
See §3.4 and `E` in the code.

### 6.4 The faces as data
`faceScript` beats in `clip06.js`: the emperor `joy` throughout with a small `surprise` at the slip, `notice` at Bram
(GLANCE), `calm` then a half `smile` at the answer, `surprise` then a full open-mouthed stare at Selene; Bram
`alarm` building to `resolve` at the answer and `calm` as he rises; Vesper `smile` then `contempt` at the smirk;
Selene `neutral` throughout (her look moves, her face does not); the musicians `smile`; the attendants `calm`.

### 6.5 Business as data
`emperorFrame`, `bramPlace`, `vesperFrame`, `musiciansFrame`, `processionFrame`, `dancerList`, `tablerList`.

### 6.6 What `common.js` gives this clip
`LIGHT_III`, `SCENE_LIGHT.garden` (new), `buildWorld`, `applyLight`, `makeFigure`, `offLens`.

### 6.7 Sound, as data (COMMON §10; the soundtrack is the sound agent's)

The rows are `SOUND` in `clip06.js`. **Meaningful** (the 3-second rule), from the cue data (`pilot.debug.gaps()`):

| t | Length | Kind | What |
| --- | --- | --- | --- |
| 0.38-10.99 | 10.61 | VOICE | the narrator, `n-old-emperor` |
| 4.60-6.80 | 2.20 | SFX | the funeral bell, once (`sfx-funeral-bell`, to make) |
| 11.61-20.59 | 8.98 | VOICE | the narrator, `n-young-king-2` |
| 22.50-24.30 | 1.80 | SFX | Bram's knee on stone (`sfx-knee-stone-2`, recorded; the thud 0.4 s into the take lands on E.KNEE) |
| 23.04-28.21 | 5.17 | VOICE | Bram, `bram-warn-3` |
| 28.95-31.58 | 2.63 | VOICE | Young Aurelian, `k-tomorrow-2` |
| 33.50-34.60 | 1.10 | SFX | the garden gate |
| 33.87-40.89 | 7.02 | VOICE | the narrator, `n-selene` |

- **Silent start 0.38 s.** **Longest gap 1.92 s** (31.58 to the gate 33.50); others 0.62 s (10.99 to 11.61), 1.91 s (20.59
  to the knee 22.50), 0.74 s (28.21 to 28.95). **Silent end 1.01 s** (40.89 to 41.93), so **clip 7 may open with up to
  1.99 s before its first sound.**
- **Music:** clip 5's feast tune goes on over the prosperity (bar 3 at frame 0) and falls away as the funeral begins
  (S_.funeral[0] + 0.5); low D-minor strings under the funeral and the court's bow (E.BOW); the tune begins again on the cut to the
  feast (bar 1 at O) and falters at E.STOP[0]; then the cold chord and the harp as before.
- **Ambience (not meaningful):** the avenue's bustle to the funeral (to make), the hall's hush from the funeral to O (to make),
  then the fountain, birds (recorded loops) and the court's murmur (clip 3's) from O; the whisper after the stop (clip 3's murmur,
  low); Bram's armour run (`sfx-armor-run-2`).
- **To make:** `sfx-funeral-bell`, `sfx-avenue-bustle`, `sfx-hall-hush`.

### 6.8 One frame, in order
Reset; light; the copies (`COURT_ARMY.army.draw`); the emperor (+ crown), Bram, Vesper, the musicians, the procession;
the gate; petals; dust; cull; shadows for the near; faces.

## 7. The side-by-side sheets
`R/frames/sheets/` one per shot (`shot-sheets.mjs`), `SHOTS.md`, and beat sheets (`beat-sheet.mjs`).

## 8. The build order
World and light; the set pieces; the cast; the copies; the emperor; Bram; Vesper; the musicians; the procession;
faces; lenses (scout); sound data; probe; build; frames; checks.

## 9. The user's list against this clip
Nothing asked of this clip beyond the bar.

## 10. Inventions and risks

### 10.1 Inventions (each a row of `clips/INVENTIONS.md`)

- **I-210** the feast tables: oak planks, white wool runner, log legs, the game's cake and melon blocks, items as pictures.
- **I-211** the garden gate: two dark-oak and gilded-bar leaves hung on the colonnade's span, swinging into the garden.
- **I-212** the ring dance and the eaters: the court's copies, each its own dance.
- **I-213** the emperor's rim dance, the slipping laurel and the wave.
- **I-214** the three musicians' playing (lute, pipe, drum).
- **I-215** Selene's procession: guards, consort, attendants at a walk.
- **I-216** the dust of Bram's run and kneel.
- **I-217** cherry petals drifting from the crowns.

### 10.2 Risks, and what to do

- **The wave over the shoulder on a dancing body:** if the arm reads as a stiff bend, pose the wrist and straighten.
- **The ring in the wide:** small figures; if the dance is lost, bring the lens lower and closer in A4.
- **Bram's face behind the rim:** the quartz rim is the foreground; raise the lens if it blocks his chin.
- **The narrators' NEW takes are longer or shorter than planned:** the cut times are retimed in the fix round.

### 10.3 For the user

- U-158: the garden gate is built (the East Garden has none): is a two-leaf iron and dark-oak gate right, or should Selene
  walk through the open colonnade?
- U-159: the emperor dances on the fountain's rim, not on the lawn: right?
- U-160: Bram runs in unarmed (sword and shield left with the siege): right?

## 12. 2026-12-04: the transition III.0 and the retime to the recordings

**The user (NOTES B-16, B-17):** a small transition at the start of clip 6, and the old emperor "made the beacon oath and ruled
the country well ... Then changed happened in clip 6 when the old emperor died and his son took the throne". The emperor of
chapter I is the Old Emperor; clip 6's emperor is Young Aurelian (`young-emperor` voice). The text is III.0 in `STORY.md`.

**The opening (0.00-11.27 s, 5 shots), under `n-old-emperor`:**
- A0-A1 *the empire prospers* (to 4.30): the avenue in the sun (x 25..33, z 22..75), eight banners high, 30 people walking both
  ways (I-223), the Citadel ahead; then among them, a low lens. The Old Emperor's good rule.
- A2 *the funeral* (4.30-8.47, the cut just before "Then"): the throne hall's forum. The Old Emperor lies on a black-draped bier
  (I-220), eyes closed; the court round it in mourning: **B-20, every mourner in view shows a sad face from the face kit** (grief, pain,
  a set jaw; none smiling): the five nearest the lens are full figures with acting faces, the rest are copies with their heads bowed
  deep (a copy's painted face is fixed to the template's smile, so a copy's face is not shown); two half-mast flags (I-221), the red
  carpet to the throne. Young Aurelian stands at the bier, sceptre upright (gem up, as in cast.html). A bell tolls at 4.60 (E.BELL).
- A3 *the throne* (8.47-11.27, the cut at the pause after "passed away,", before "and his son took the throne"): **B-20 replaced the
  laurel's lift and set (I-222, deleted).** Young Aurelian sits on the throne, the laurel on his head, the sceptre upright in his hand
  as cast.html shows it; the lens is behind the court, low, so the court's backs fill the lower frame and the king sits above them on
  the dais. The court bows to him (from the hips, head down, each at its own time, not in step) from E.BOW (9.17 s); he is pleased
  with himself while the court stays solemn (I-224). **The turn of the story** (B-17). Cut at 11.27 to the feast (B1).
- **The Old Emperor** is his own cast figure, `oldEmperor` (CONTINUITY 4.1): in his son's regalia, eyes closed (`asleep`), the laurel and sceptre his props.
- **The length** is the line's: O = 11.27 s (the take's 11.13 s plus the director's 0.12 s) with no shot held past it.

**The retime:** the garden's events move by O, and by X = 1.63 s from Bram's run on (the young king's line, 9.34 s, ends 1.9 s
before the knee); B1-B4 grow by X (89, 76, 51, 58 frames). `bram-warn-3`: the hand to his ribs at 27.25, on "Glowing blue
ribs!". Young Aurelian answers in his own voice (`k-tomorrow-2`, 2.80 s). Numbers in §5-§6 that give a time are the round-01
times: add O (and X from Bram's run on) or read §4.

**New risks:** the funeral is crowded (20 mourners): the bier reads as a dark bed with a gilded figure; the court's faces on the copies are the template's smile, so their heads are bowed (the five nearest are full figures with sad faces).

**For the user:** U-161: the funeral is in the throne hall, before the dais: right? U-162: Young Aurelian grieves, then is smug
as he is crowned and the court bows (B-17, B-20): right?
