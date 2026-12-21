# Clip 18, annotated: the treasury at night (III.7, 27.7 s)

- **The beat:** `../../STORY.md` III.7 (Bors and Galen whisper over the ledgers; Haldor at his helmet, bruised and pleased with himself).
- **The plan:** the PLAN comment in `timeline.js` (2026-12-11). This file holds the skills fix's round (B-21).
- **Files:** `../clip18.js`, `timeline.js`, `sets.js`, `sound.js`; page `broken-blocks-ep2-clip18.html`; bundle `theater_mode_clips/theater18`.

## Round B-41 (2026-12-17, the coordinator; NOTES B-41): the gate flash at Goldport's own gate, no Luvale there

`fG` (4.3-4.6 s), the shared flash `flashes/routs.js` `gate`, follows clip 17's new `back` (STORY III.7 as rewritten for B-41: the war was lost at Chariot Hill, on Luvale's land, and nobody of Luvale's is at Goldport). It was Haldor on a pocket of sand with two of Luvale's riders on his heels; now he gallops in through Goldport's own front gate (`buildGoldport`'s, the same gate as clip 17's, raised in this clip's world on the 'qi' place), arrows in his shield and cape, seen by clip 17's last lens of it (backBeside: a travelCam 9 m ahead of him on his left, fov 34) as he comes in past the towers; through the opening behind him the ragged remains of the two hosts run in on foot for home, four of Qi's and two of Sorrel's (the cast's swordsmen and soldiers, weapons thrown down, feet planted by cineGait, fear), 15-25 m back. The flash's light key `e2GateFlash` is the gate's day (clip 17's e2Gate). The flash's sound: Haldor's hooves on the stone road as before (`sfx-c20-hooves`, -8 dB), and under them, for the arrow's thud that had said someone shot at Qi's own gate, the remains' running feet (`sfx-c15r3-feet` from 1.5 s, -12 dB, clip 17's `back` recording), the coordinator's call. No story change.

## Round G-1 (2026-12-16, the coordinator; the grip sweep's SUNK in `hal`): the helmet moved off Haldor's arm

- **The finding:** `hal` 9.7-10.2 s, Haldor's left forearm 9 cm under the top of the helmet's crest. The helmet (clip 17's dented one, laid on its side on the second stool, `I18-3`) is .6 m across and lies turned 1.0 rad, so its box reaches .91 m along z; the stool stood 1.0 m from Haldor, and his left arm hangs .4 m out from his middle.
- **The fix:** the second stool and the helmet on it stand .3 m back (west) and .2 m further north: `STOOL2 = { x: -7.3, z: 51.4 }` in `clip18/sets.js` (was (-7.0, 51.6)), `HELM` in `clip18.js` reads it. The helmet's turn, tilt, dent and height over the floor are as they were; Haldor, his stool and his arms are as they were (no arm is bent).
- **Measured** (`../gs1grid.mjs`: every body of Haldor and the helmet as oriented boxes, sampled every 5 cm, at 41 times over the clip, 9.0-10.6 every 0.1 s): before 0 cm (inside) at every time 9.0-10.6 and 0 cm at 1 s; after, the nearest part of Haldor to the helmet is **15 cm** (his forearm's cuff to the helmet's relief box, at 10.0 s) over the whole clip. A shift study of the old bundle (grid of .1 m steps) gave 10 cm at (-.3, -.1), 15 cm at (-.3, -.2), 20 cm at (-.3, -.3); a move straight north alone needed more than .6 m.
- **Looked at:** `EP/build-critic/clip18/gs1/after/t09400, t09700, t09900, t10200.jpg` and `t01500.jpg` (est) against the scout's old `hal 9.40` and `est 1.50` (`gs1/before/`): the helmet stands a hand further from his arm, its turn the same; the lens (`face1` with `also: [HELM_P]`) follows the helmet's new place.

: the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip18.md`)

`T/` = `src/cinema/skillTests/`. 27.7 s, as before; 10 shots: `two` (4.0 s) is now `two` 0.4, `fR` 0.3, `twoA` 0.6, `fG` 0.3, `twoB` 2.4 (one lens, one push). No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA_SHOTS S12 flash montage (`T/cameraShotsStory.js:74-77`) | "Two campaigns, two humiliations..." | yes, `fR`, `fG` |  |
| FACIAL_ACTING S3a-S3e (over the shoulder) | `two` / `two2` | no | low row; the whisper's two-shot is FACIAL S3e's cheat already |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `est` | 0-3.0 | copy (as round B-21: CAMERA `crowd`) |
| 2 | `two` | 3.0-3.4 | copy (as round B-21: CAMERA `watch` + FACIAL S3e cheat); the push runs from 3.0 to 7.0 through twoA and twoB |
| 3 | `fR` | 3.4-3.7 | copy of CAMERA_SHOTS S12 (9 frames) on CROWD_SHOTS S6 `rushOne` (`T/crowdShotsFilm.js:335-336`): Longspoon's rout, Qi's foot running at the lens; `clips/flashes/routs.js`, shared with clip 21 (I21-B28). Sound: the rout's feet |
| 4 | `twoA` | 3.7-4.3 | copy (two's lens) |
| 5 | `fG` | 4.3-4.6 | copy of CAMERA_SHOTS S12 on clip 17's `back` lens (backBeside travelCam) and HORSE_RIDING S6's duck (`R.duckKeys`): Haldor galloping for the gate, arrows in his shield, two Luvale riders behind. Sound: hooves, an arrow's thud |
| 6 | `twoB` | 4.6-7.0 | copy (two's lens) |
| 7 | `hal` | 7.0-11.8 | copy (as round B-21) |
| 8 | `gal` | 11.8-16.4 | copy (as round B-21) |
| 9 | `two2` | 16.4-21.6 | copy (as round B-21) |
| 10 | `gal2` | 21.6-27.7 | copy (as round B-21) |

**Share:** 10 of 10 shots copy a test scene (before: 6 of 6). The flashes are lit as day (the same look rig, `natural` by day with clip 21's sun); the treasury stays at night.

**B-28 follow-up (2026-12-14):** the flashes `fR`, `fG` had the treasury's night sky over a day-lit ground. Each now has its own day (I21-B28): a light key of its own on the flash frames, and the game's sky aimed at the day's sun on them; the night again at the cut back.

## Round B-21 of the group C skills fixer (2026-12-14): the whisper cheated to the lens, the bruise without a hand, every lens from the camera kit

The audit: `EP/build-critic/skills-audit/group-C/AUDIT.md` (clip 18). Sheets: `EP/build-critic/clip18/skills-fix/`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|
| 1 | `est` | 0.0-3.0 | the treasury, the three in it | CAMERA `crowd` (cameraShotsFilm.js:333): crowdHold .62, a crane up .45 m/s, along .2, pan 0 | 3 (Bors, Galen, Haldor) |
| 2 | `two` | 3.0-7.0 | the whisper: "Two campaigns, two humiliations..." | CAMERA `watch` (cameraShotsFilm.js:347): the twoShot kind 1.3, growing 9% a second; FACIAL S3e cheat .35 of each head to the lens (facialActingFilm.js:204, :236) | 2 (twoSharp) |
| 3 | `hal` | 7.0-11.8 | Haldor at his helmet, the bruise | CAMERA `last` close-up (cameraShotsFilm.js:379), push .08, the helmet inside (`also`), headroom .22 | 1 |
| 4 | `gal` | 11.8-16.4 | Galen | as 3, frontRight, headroom .2 | 1 |
| 5 | `two2` | 16.4-21.6 | the whisper again: "Our duke is stubborn and proud" | as 2 | 2 |
| 6 | `gal2` | 21.6-27.7 | Galen's smile (E.SMILE 23.55) | as 4 | 1 |

The bruise: the nursing gesture is gone (no arm move the story does not name, film/README guideline 17); Haldor's arms rest and the bruise reads on his face (FACIAL S2 beats: pain .9 at the grunt, .55 a second later). Kept: the stamps, the lamps, the bruise, the smile at 23.55, 27.7 s, every sound.

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `est` | 0.0-3.0 | copy of CAMERA_SHOTS `crowd` | short, the lens: the crane's rise is in (truck up .45, along .2), but from the men's height in the treasury, where the test looks down from above the heads. Not fixed this round |
| `two` | 3.0-3.4 | copy of CAMERA_SHOTS `watch` | short, missing detail: 0.4 s between the flashes, Haldor's back to the lens; no time for the test's rack. Kept (B-28's flash timing) |
| `fR` | 3.4-3.7 | copy of CAMERA_SHOTS S12 | as good: a 9-frame flash on CROWD S6 rushOne's one man (clips/flashes/routs.js) |
| `twoA` | 3.7-4.3 | copy of CAMERA_SHOTS `watch` | two's lens between the flashes (the menu finds no key for the split; judged on two's) |
| `fG` | 4.3-4.6 | copy of CAMERA_SHOTS S12 | as good: the gallop for the gate, the arrow in his shield (HORSE S6) |
| `twoB` | 4.6-7.0 | copy of CAMERA_SHOTS `watch` | as two |
| `hal` | 7.0-11.8 | copy of CAMERA_SHOTS S14 `last` | short, the lens: a level medium on Haldor at the desk where the test is a tilted close-up; his helmet on the table is kept in the frame (HELM_P). Not fixed |
| `gal` | 11.8-16.4 | copy of CAMERA_SHOTS S14 `last` | short, the lens: from frontRight Bors's head beside him crossed half his face. Fixed: from the front, S14's x .12 (pk/gal.jpg: the face clear, Bors beside) |
| `two2` | 16.4-21.6 | copy of CAMERA_SHOTS `watch` | as good on the push, both faces (FACIAL S3e the listener) |
| `gal2` | 21.6-27.7 | copy of CAMERA_SHOTS S14 `last` | as gal: fixed |
