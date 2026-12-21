# Clip 5 · The Great Beacon · ANNOTATED STORY

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **II.1-II.4** · `STORY.md` beside this file is the
clip's plain story; this is how it is filmed. Skills: `film/guides/CAMERA_SHOTS.md`, `BODY_ACTING.md`,
`FACIAL_ACTING.md`, `CINEMATIC_LOOK.md`, `SOUND_EFFECTS.md`; the movie's `../ANNOTATED_COMMON.md` (COMMON §n),
`../../CONTINUITY.md`, `../NOTES.md`, `../BARS.md`. The form and the pattern are clip 4's (`../clip04/ANNOTATED_STORY.md`).

---

## 0. Header

- **Written** 2026-12-04 by round 01's builder (a Sonnet 5.5 trial, NOTES B-13) from the current `../../STORY.md`, chapter
  II, while the code was written; the planner's older draft (53 KB, before the 3-second pass) was replaced. **Every number
  below is the code's** (`clip05.js`). `EP` = `outputs/broken-blocks/episode 1 - Ashes of the Oath`; `R` =
  `EP/build-critic/clip05/round-01`.
- **Longer cut (2026-12-04, NOTES B-14: "clip 5 is too short"):** the first build ran 23.8 s in 12 shots; each beat now has
  the room it needs. This file describes the **longer cut**.
- **The clip:** **39.4 s, 1182 frames, 18 shots**, by the three recordings (`public/cinema-broken-g4/audio/manifest.json`) and
  the pictures the beats need. It opens where clip 4 ends (the avenue, George cut off) with the chapter card over the
  beacon and ends on Pell at sunset, the feast's music and laughter carrying into clip 6. **No fade at either seam** (`fadeIn: 0, fadeOut: 0`).
- **Never from the old episode** (NOTES B-01). **The faces are untouched** (§3.7).
- **The code wins** where this plan and the engine disagree; `R/BUILD.md` says so.
- **Round 01's fix (2026-12-04, the critic's `REVIEW-clip05.md`, F-01 to F-13):** the lenses and Pell's marks of this file are the fixed ones;
  each shot's block below says what changed. The cut keeps **1182 frames, 39.4 s, 18 shots** and every `E` and `S_` time (`R/DELIVERY-clip05.md`).
- **Notation:** `f12` the 12th frame of a shot; a bare number is clip seconds. **x east, z south, y up.** Yaw 0 north, π
  south, -π/2 east, π/2 west. A lens is `pos → look, fov`, keyed at the shot's first and last frame (`two`).

## 1. Read-first rules

| What | Where |
| --- | --- |
| The clip's code | `src/cinema/broken-blocks/episode-1/clips/clip05.js`, first line `import '../../../cineCanvas.js';` |
| What it shares | `clips/common.js`, added to only: `LIGHT_II`, `LIGHT_II_DUSK`, `SCENE_LIGHT.peak`, `.peakLate`, `.peakDusk` (clips 1-4 are unchanged) |
| The page | `broken-blocks-1-clip05.html` at the repository's top, made as clip 4's is |
| Inventions | `clips/INVENTIONS.md`: rows **I-206 to I-209, I-218 and I-219** (§10) |
| The bundle | `EP/theater_mode_clips/theater5/`, built `--in-place` |
| The builder's work | `R/BUILD.md`, `R/builder/` (`job.sh`, `scout.mjs`, `wordless.mjs`), `R/frames/` |

- **Read-only:** the engine, the game, the cast, the world; the face and hair files; `sound.js`, `voices.js`, the audio.
- **The process** is clip 4's: every page load through `film/scripts/heavy.mjs`, detached, one job at a time; the checks
  `check-theater-draws` (a gate), `check-film-scenery`'s `elsewhere` (a gate), `check-theater-shimmer` (reported), the gaps
  by `wordless.mjs`; no other page check; never `npm test`; no commit.

## 2. Decisions and interpretations

| # | What | Why |
| --- | --- | --- |
| D1 | No fade at either seam; the chapter card plays 0-2.6 s over the first picture; the narrator's voice begins 2.59 s in | the 3-second rule: clip 4's last sound runs to its last frame, so at most 2.98 s may open the clip |
| D2 | Pell is not seen in II.1 (he comes up the ladder at 12.4 s): the opening pictures are the tower, its hut and stair, the beacon and the chain to its specks | the story's II.1 has no person; the hut is in the place, in `highAbove` (B-14) |
| D3 | The chain of towers is view-only: five lines at the realms' bearings, nine towers a line, each on a small stepped hill, drawn in three merged meshes | the places stand days apart (R28); the realms themselves are not in view, only the line of towers toward them |
| D4 | The Citadel's own blocks are in no lens at all: the shots that look toward the city (the chain's three, the ladder, the lamps) hide its land and water meshes and stand a plain in their place. Its lamps are a far field of lights (I-219) seen once, in `lampsPan`, from the summit | R28 and GUIDELINE section 0 ("Places far apart": a far light at its true bearing, never the places brought closer); round-01 fix F-01. The summit stands 158 m from the city in the shared world: moving it is the user's decision |
| D5 | The grin is the acting face's `joy`; no gap tooth is painted | the face files are not to be edited (the brief's "The faces") |
| D6 | II.3's sounds (breath, rub) are story sounds (`meaningful`), so the quiet "pause" of the story is not silence for the 3-second rule | the story: "his breath on the glass and the squeak of his cloth heard in it" |
| D7 | A small shamed breath out at the shame (II.4), the feast's laughter and a far cheer, and Pell's hum are story sounds too | every added picture of II.4 has its own sound (B-14) |
| D8 | The breath is a film on the glass's **top** face, seen from above and the west; the cloth wipes it | B-14: "the breath must read as a film on the glass that the cloth wipes"; the first build's film on the east face read as a blob on his chest |
| D9 | Pell climbs a ladder (I-218) and walks round the glass (the right hand on each face, the cloth squeaking), to his circles on the glass's SOUTH face (his left hand, 0.23 m circles, standing at the face's east end; F-03) | II.2 "up the ladder, round the glass, down again"; the down is not filmed: the clip ends on the summit |
| D10 | The Citadel's lamps are soft additive glow points (I-219): 240 of its lit blocks drawn 300 m out along the city's bearing, switched on one group after another | B-14: "the Citadel's lamps coming on, in a shot of their own from the summit"; the world's lanterns stay unlit blocks |

## 3. Globals

### 3.1 Film
1182 frames at 30 fps = 39.40 s; 18 shots; the look `natural` on every shot (the summit's own sun); the shots with Pell
`expose: true` with a warm bounce. Scene `peak` (afternoon) for the first fourteen shots, `peakLate` for `sunDown`, `peakDusk`
for the last three; the light itself is blended frame by frame (`mixLight`, `sunK`) from the afternoon to the dusk across
`sunDown` and `lampsPan`.

### 3.2 The place

**B-21 (2026-12-04, the user on highAbove: "use the shader in the game so that the sun and the cloud would look realistic"; film/README guideline 15): this clip's background is the game's own.** Sky: `Sky` (`src/sky.js`) with the sun at 7 degrees (afternoon) falling below the horizon at the lamps. Fog: `overworldFogRange(10)`, 115-158 m, the sky's horizon colour. Land: the game's terrain (`World(1066,'windswept_forest')`, `src/cinema/cineGameLand.js`), a hill of it under the summit, the tower, hut and chain towers set into it; no film sky, clouds, hill ranges or ring hills are drawn. The Citadel's own set stands at 158 m on 136 degrees in the same fog (its site levelled to y 3). This replaces D3/D4/D10's authored mountain, ring hills and horizon where they differ (INVENTIONS I-206, I-209, I-219, I-225). No time moved.
**B-21 round 2:** the game's Lightweight Shader passes (glow, shafts, haze: `cineGameLand.gameShader`) run on the cine renderer's renders; the view is 16 chunks (fog 184-253 m); the land has the game's flowers, grass, sheep and cows; the Citadel is far and low for this clip (232 m, 0.42 of its size: INVENTIONS I-226) so it is small in the haze in `lampsPan`; `highAbove` looks from the south-south-east flank.
The `citadel` place's own mountain (CONTINUITY 3.7): the tower (x -85..-79, z -85..-79; stone to y 43, platform floor y
44), the iron ring (x -83..-81, top y 45), the beacon block at (-82, 45, -82) (centre (-81.5, 45.5, -81.5), top y 46), the
stair on the east face, the spruce hut and the pines. No realm and no other place is in view (the scenery check says so).

### 3.3 The light
`LIGHT_II` (afternoon): sun [-.965,.259,.034] (from the west, 15 degrees up), gold 0xffd49a, strength 2.6, a pale gold
horizon. `LIGHT_II_DUSK` (II.4): sun 3 degrees up, 0xff9a52, strength 2.0, an orange horizon, exposure .85. Fog 200-640.

### 3.4 The clocks (`E`, clip seconds)
`CARD` [0, 2.6]; `NARR` 2.30 (`n-beacons`; voice 2.59-9.80); `FORTY` 17.45 (`pell-forty`; voice 17.53-24.07: "Forty years
I've polished this beacon." 17.53-20.4, "Forty years!" 20.95-22.2, the sigh 22.25-23.05 (`SIGH`), "Never lit it once." from
23.12 (`NEVER`)); `SHINE` 26.4333 (`pell-shine`; voice 26.77-28.83). Business: `CLIMB` [12.4, 14.3], `STEPON` [14.3, 15.2], `ROUND`
[15.2, 17.4], `RUNG` [12.55, 13.15, 13.75, 14.35] (the ladder's creaks), `HAWK` 14.55, `ROUNDSTROKE` [15.3, 16.1, 16.9];
`CIRCLE_A` [17.4, 20.75] (the circles on the south face from here), `PRIDE` 20.80, `RESUME` 23.15, `STROKE` [18.03, 19.70, 23.35, 24.15], `BACK` [24.50, 25.00], `BREATH`
[25.15, 25.65], `RUB` [25.70, 26.40], `BEND` [26.30, 26.75], `GRIN` [26.75, 27.50]; II.4: `SUN` 29.0, `HUM` 29.35, `LAMPS` 31.2,
`CHEER1` 32.2, `LAUGH1` 33.5, `WISH` 35.0, `HUM2` 35.2, `LAUGH2` 36.7, `SHAME` [38.0, 39.4], `END` 39.4. `E` is a pure literal (the gap
tool parses it).

### 3.5 Pell's marks
On the ladder (x -79.93, z -82.8), then round the ring, then at the glass's south face on the ring's top (y 45) at (-81.1, -80.42) facing west-north-west (`POLISH_AT`, yaw .95, turning to 1.4 for "Forty years!"), then, from the step back (24.5), east of the glass at (-80.8, -81.5) facing west, leaning over it; the step back to x -80.4. Seated on his
bench at (-79.55, -81.5), floor y 44, seat y 44.46, facing east-southeast (yaw -π/2 - .55).

### 3.6 The cast
Pell only (`K.makeFigure('pell')`; his broom and torch hidden; his lantern is put by the bench in II.4).

### 3.7 Faces
Pell's acting face by `faceScript`, beat by beat (N-29: never suddenly happy): calm → smile (proud on the line) → `joy`
at "Forty years!" → the pride settling (`smile` .35, `neutral` .3) → `grief` .42 for the sigh → `grief` .3 with a head shake for
"Never lit it once." → `notice` at the step back → neutral → smile at his reflection → `joy` .55, then .9 for the grin →
II.4: `calm` .55 with the eyes far, `thinking` .4, `grief` .5 with the eyes down. The face files are not touched; the
user's face comments are to come.

### 3.8 Set pieces the clip draws (each an invention, §10)
The cloth (I-207), the breath's film on the glass's top (I-208), the bench (I-206), the relay towers and their hills (I-209), the
ladder (I-218), the Citadel's lamp glows (I-219); the lantern is Pell's own prop.

### 3.9 Focus
Every close sets its own aperture and focus point: `sharpOn(cam, point, f)` on his head (f/4-6); the wides `deep`.

### 3.10 The draw budget
`check-theater-draws` is the gate (`R/BUILD.md` has the table); the relay towers are three merged meshes and one for the hills.

### 3.11 Words on screen and the lines
The chapter card (`K.chapterCard`, clip 1's pattern): "II · The Great Beacon" / 二 · 大烽火台, 0-2.6 s, fade .4. The lines'
subtitles change at the pauses inside each line (`parts`).

## 4. The shot list

| # | Shot | Time | Frames | Lens | What |
| --- | --- | --- | --- | --- | --- |
| A1 | `summit` | 0.00-2.30 | 69 | from the west, rising 6 m (2.7 m/s) up the tower | II.1 the card over the beacon on its tower |
| A2 | `highAbove` | 2.30-4.50 | 66 | from the plain east of the mountain, 50 m up, looking west | "High above the Citadel": the tower on its mountain of pines, the plain far below |
| A3 | `greatBeacon` | 4.50-6.60 | 63 | a slow sweep round the beacon | "stood the Great Beacon,": glass and crystal heart |
| A4 | `chainEast` | 6.60-8.40 | 54 | from 72 m over the tower, down the lines to Yan and Qi | "linked by stone towers": tower after tower on its hill |
| A5 | `chainWest` | 8.40-10.20 | 54 | the same height, toward Chu and Qin and the low sun | "to every realm.": the chain to the south-west |
| A6 | `chainFar` | 10.20-12.40 | 66 | a crane from 50 to 104 m, down the line to Qi | the eye runs on, hill after hill, to the specks; wind |
| B0 | `ladderUp` | 12.40-14.80 | 72 | from the south, 47 m up, in profile | II.2 up the ladder (four creaks), the hawk he looks up at, onto the ring |
| B0b | `roundGlass` | 14.80-17.40 | 78 | high from the south-west | round the glass, the cloth squeaking on three faces |
| B1 | `pellPolish` | 17.40-20.70 | 99 | from the west-south-west, 3.3 m away, medium | "Forty years I've polished this beacon.": the cloth circling on the south face |
| B2 | `fortyYears` | 20.70-22.50 | 54 | low from the west-south-west, a close | "Forty years!": proud |
| B3 | `neverLit` | 22.50-24.50 | 60 | from the west-south-west, a close | the sigh; "Never lit it once." |
| B4 | `stepBack` | 24.50-25.70 | 36 | from the west, high | II.3 the step back, bent over the glass, the breath on its top |
| B5 | `rub` | 25.70-26.43 | 22 | from the west, high, close | one more rub over the film: the squeak |
| B6 | `shine` | 26.43-29.00 | 77 | beyond the glass, low over its top | "...Lovely shine on it, though.": the grin, held, the hands off the glass |
| C0 | `sunDown` | 29.00-31.20 | 66 | through the crenel gap, level with the bench, looking west | II.4 the sun going down behind him; he hums |
| C1 | `lampsPan` | 31.20-35.00 | 114 | over his shoulder, from 3 m behind and to his left | the Citadel's lamps coming on, far, on the dark plain; the feast; the pan along the chain |
| C2 | `wish` | 35.00-37.20 | 66 | from the east, close | his look along the chain; the wish on his face |
| C3 | `shame` | 37.20-39.40 | 66 | from the south-east, closer | the shame: the eyes down, the far hand to his neck; the feast carries on |

Cuts fall on the story's own beats (the narrator's phrases, Pell's phrases); each shot is 0.7-3.8 s.

## 5. One block per shot

The lens of every shot is in `clip05.js` (`cams.<id> = two(<id>, pos0, look0, fov0, pos1, look1, fov1)`); what each shot must show:

- **A1 `summit`:** the tower on its mountain against a gold sky, the beacon rising over its battlements, the card over the sky
  above it; no person and no other place in view. (F-10: the crane moves 6 m, not 12.)
- **A2 `highAbove`:** the tower crowns a mountain of pines, with the plain far below it and the chain's first towers in front (F-05).
- **A3 `greatBeacon`:** the glass and the pale crystal heart fill the frame, the sky behind.
- **A4 `chainEast`, A5 `chainWest`, A6 `chainFar` (F-05):** from high above the tower, so the lines of towers spread down the frame, each on
  its stepped hill and smaller than the one before (each tower 10-25 m off its bearing, so the line is not hidden behind its first;
  the fog 400-1100 m; the caps' glow 1.3; the city's land hidden, a plain stood in).
- **B0 `ladderUp` (F-04):** in profile from the south, from over the south parapet's gap: Pell climbs the ladder hand over hand, a boot lifted
  at each rung, each rung creaking; at 14.55 a hawk cries and he looks up at it, with headroom above him; he steps onto the ring.
- **B0b `roundGlass`:** from high above the south-west corner he walks the ring, the right hand with the cloth on each face of
  the glass in turn (three squeaks), toward the lens.
- **B1 `pellPolish` (F-03):** the glass's south face face-on at the left, Pell at its east end at the right in three-quarter profile, his
  left hand and the cloth circling on the face in 0.23 m circles (0.6 Hz), nothing between; the face calm then smiling; the glass above the
  subtitle band.
- **B2 `fortyYears`:** he straightens (`PRIDE`), turns to the lens, the chin up, the right fist at his hip; the face moves from pride (`joy`)
  to a thinner smile and the breath going out of him before the sigh.
- **B3 `neverLit`:** the sigh (head and shoulders sink), his eyes down on the ring, then a slow head shake on the words; `grief`, comic and resigned.
- **B4 `stepBack`:** from the west and above, so the glass's top face is seen: he steps back, bends over it and breathes out;
  the white film blooms on the glass.
- **B5 `rub`:** the cloth wipes the film in a few strokes over the top; two squeaks; the film is gone.
- **B6 `shine` (F-02):** beyond the glass, low over its top; his hands are off the glass (the cloth fist to his right hip from 26.25), so
  his mouth is clear; the grin (the `GRIN` pose: `joy` with the lids open) held, the eyes on himself in the glass; his face about 40% of
  the frame, the chin above the subtitle band.
- **C0 `sunDown` (F-07; peakLate):** through the crenel gap at the bench's height, looking west: Pell on his bench in the low sun, the sun
  behind him, the ladder beside him; the light goes from gold toward orange; he hums.
- **C1 `lampsPan` (F-01; blend to peakDusk):** from 3 m behind and to the left of his head, so his head and shoulder are at the right of the
  frame and the dark plain lies before him: the Citadel's lamps come on group by group as far lights, the feast's laughter and a far cheer
  drift up; the lens then pans along the chain, tower after tower into the dusk (no part of the city but its lamps is drawn).
- **C2 `wish` (F-09; peakDusk):** through the crenel gap, close: the eyes lift to the chain with a small smile, the brows up; then the thought.
- **C3 `shame` (peakDusk):** closer from the south-east: the eyes drop, the LEFT hand (the far side from the lens) to the back of his neck, a
  small shake; a breath out; the feast's music carries on into the cut. (F-06: the lantern stands on the floor at the bench's south end, its glass dimmed.)

## 6. Data and pseudo-code

### 6.1 The cut and the times
`CUT` and `E` in `clip05.js` (§3.4).

### 6.2 The lines (all recorded; `public/cinema-broken-g4/audio/<id>.wav`)

| Id | Start | Who | English | Chinese |
| --- | --- | --- | --- | --- |
| `n-beacons` | 2.30 | narrator | "High above the Citadel stood the Great Beacon, linked by stone towers to every realm." | 镐京城外的骊山之巅，矗立着大烽火台，一座座石塔将它与各国诸侯相连。 |
| `pell-forty` | 17.45 | Pell | "Forty years I've polished this beacon. Forty years! Never lit it once." | 我擦这座烽火台擦了四十年。四十年！一次也没点过。 |
| `pell-shine` | 26.4333 | Pell | "...Lovely shine on it, though." | ……不过擦得可真亮。 |

### 6.3-6.6
The sounds are data (`SOUND`); each time is an `E` constant or a shot's start; the rows with a recipe the sound agent has
not made are left out of the builder's draft mix. `MIX` is clip 1's balance.

### 6.7 Meaningful sound (from the code by `R/builder/wordless.mjs`)

| What | Time (s) | Meaningful |
| --- | --- | --- |
| `n-beacons` | 2.30-10.07 (voice 2.59-9.80) | the narrator |
| ladder creaks | 12.55, 13.15, 13.75, 14.35 (0.45 s each) | SFX, to make (`sfx-ladder-creak`) |
| a hawk's cry he looks up at | 14.55-15.75 | SFX, existing take `sfx-hawk-3` |
| cloth squeaks round the glass | 15.30, 16.10, 16.90 (0.44 s each) | SFX, existing take `sfx-glass-wipe-2` |
| `pell-forty` | 17.45-24.45 (voice 17.53-24.07) | Pell |
| cloth squeaks on the east face | 18.03, 19.70, 23.35, 24.15 | SFX, takes |
| breath on the glass | 25.15-25.65 | SFX, take `sfx-breath-glass` |
| the rubs | 25.80-26.30, 26.25-26.75 | SFX, takes |
| `pell-shine` | 26.43-28.97 (voice 26.77-28.83) | Pell |
| Pell's hum | 29.35-30.85, 35.20-36.40 | a wordless voice, to make (`sfx-pell-hum`) |
| a far cheer from the feast | 32.20-33.10 | SFX, existing take `sfx-hall-cheer-2` |
| the feast's laughter | 33.50-34.50, 36.70-37.60, 38.70-39.40 | SFX, to make (`sfx-feast-laugh`) |
| a breath out, ashamed | in `SHAME` | SFX, take |
| the feast's music (from 32.5) | to the cut | music, meaningful as the bridge into III.1 |

The numbers (silent start, the longest gap, the silent end) are in `R/BUILD.md`, "Longer cut (B-14)", from `wordless.mjs`.

### 6.8 A frame
`reset`; light the scene (`LIGHT_II` or `LIGHT_II_DUSK`); Pell by `pellFrame(t)` (his body, his arms by IK, the cloth, the
fog, or the bench and the lantern); the faces; the uprights (`uprightHead`, `uprightInPicture`); the lens.

### To record
**Nothing**: all three lines are recorded. Sounds still to make for the sound agent (takes not yet in
`public/cinema-broken-g4/sfx/`): the ladder's creak (`sfx-ladder-creak`), Pell's hum (`sfx-pell-hum`), the feast's laughter
(`sfx-feast-laugh`). The hawk (`sfx-hawk-3`) and the far cheer (`sfx-hall-cheer-2`) are existing takes, their onsets to be
found; all times are `E` constants.

## 9. The user's list against this clip
- N-29 (never suddenly happy): the pride, the sigh, the grin and the wish are each built over beats on his face (§3.7).
- B-11 (no bent angle held): the arms go by IK to the glass, to the hip, to the neck; straight at rest.
- The 3-second rule: §6.7. R28 (places far apart): the scenery check's `elsewhere`; the Citadel's own blocks are in no lens (D4); its lamps are a far field of lights (I-219).

## 10. Inventions and risks

### 10.1 Inventions (rows in `clips/INVENTIONS.md`)

| # | What |
| --- | --- |
| I-206 | The bench on the platform's east lane (II.4): a spruce plank seat on two log legs |
| I-207 | Pell's polishing cloth: a thin wool-textured slab in his fist |
| I-208 | The breath's film on the glass's top: a soft white gradient quad that blooms and is wiped |
| I-209 | The chain of relay towers and their hills: view-only, five lines at the realms' bearings |
| I-218 | The ladder against the ring (II.2): two spruce rails and six rungs, a boot lifted at each |
| I-219 | The Citadel's lamps as a far field of lights (II.4): 240 soft additive points 300 m out along the city's bearing, eight groups switched on one after another; the city's own land hidden in the shots that look toward it |

### 10.2 Risks
The hut is seen small, if at all (the first shot is from the plain east of the mountain). The ladder's climb and the walk round are IK on a route, so a
hand may slide a little on a rung. The lamps are glows, not lit lanterns, and the back of Pell's head (the face files' model) is a flat skin-coloured plate in `lampsPan`. The grin has no gap tooth. The sun's light is a
frame-by-frame blend, not three separate scenes.
