# Bars for episode 1, *Ashes of the Oath*: the new build

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The bundles, `cast.html`, `structure.html` and the stills stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/`.)*

What "good" means, part by part and then clip by clip (`film/BUILDER_CRITIC.md` section 2).

- **Scoring.** A critic scores each shot 0-10 against these bars, where the reference counts as 8.5.
- **The references.** Most are the closed skills' test bundles (`film/guides/tests/<NAME>/`, `watch-theater.cmd` in
  each bundle; scenes and times in `film/references/skill-tests/NOTES.md` and each `<NAME>/NOTES.md`). The others
  are the reference videos in `outputs/references/`. Never the old episode: it is flawed (the user, 2026-12-03, `NOTES.md` B-01).
- **What counts as a bar.** "Looks better" is never one. A bar is a thing seen or a number.
- **The user's notes** are in `NOTES.md` beside this file. Each note is a bar too.
- **Before the user has seen a clip, no page checks run** (the user, 2026-11-30): the "Measured by" column says what a
  critic looks for on the frames now, and which check runs once the user has approved the clip.
- **The plan is judged too** (`film/README.md`): a critic says where a clip's `ANNOTATED_STORY.md` is wrong against its
  `STORY.md` and these bars, as well as where the picture is wrong against the plan.

Written 2026-12-03, before the new build's round 01, from the skills' guides and the user's notes.

## Every clip

| Part | Passes when | Reference to beat | Measured by |
| --- | --- | --- | --- |
| **Bodies at work** | every gesture is a beat: anticipation (about 9 frames), a strike of 3-5 frames, a hold that goes on living, a settle; no pose switched on one frame; no one stands a statue for 8 frames or upright and symmetric for 2 s; arms straight at the end of a reach, folded in a carry | `BODY_ACTING` test | `check-film-acting`; frames every 0.1-0.33 s through the action |
| **Walks and runs** | from a route (`cineGait`): feet that keep pace with the ground, about 2 steps a second walking and 3-4 running, the body facing where it goes, no slide, no glide, no one walking into another; a stately walk is a walk, a hurry is a run | `BODY_ACTING` test; the user's "walks very unnaturally" | `check-film-motion` clean, `check-film-pace` |
| **Heads** | the head level in the world (its roll under 8 degrees) unless the story tilts it; nothing round the neck that the turning head passes through | the user's N-15, N-01 | the frames; `neckClashes` empty on the cast page |
| **Faces** | a speaker's face to the lens on every line: three-quarter or front, 35-45% of the frame high in a close-up, 12-20% in a medium; acting with its `faceScript` (no frozen face, blinks at a human rate, the beat's emotion); a listener's reaction on screen when the script has one; lords stern | `FACIAL_ACTING` test; the user's N-02 | `check-film-faces` clean (no HIDDEN, no POP); the frames |
| **Held things** | the game's own item; carried as the user chose (N-07); never through the holder's body; never across the holder's face; the working side forward; a crossbow by its stock, a bow by its handle | the user's N-03 to N-09; `CHARACTER_DESIGN.md` | `check-film-grips --only=facing` clean, `check-film-bodies` clean; the cast page's carry, neck and face audits |
| **Fights** | on the sword kit (`cineSwordFight.js`): swings, not thrusts (at most one blow in seven a thrust, never at a shield); a cut meets with the middle of the blade and goes on through; a blade in a regular soldier puts him down where he stands, for good; a sword throws nobody; only a hero fights on wounded; no two exchanges alike; close-fight shots 0.3-0.8 s, two-shots with both sharp, the deciding blow in slow motion | `SWORD_FIGHT` test; `outputs/references/herobrine-vs-steve/frames30/` (1:00-1:15), `herobrine-revenge/frames30/` (1:55-2:20); the user's N-14 | `pilot.checkBlows()` clean; `check-film-swords`, `check-film-camera`; every frame of every blow |
| **Archers** | `createArcher`: the bow in a turning fist, the string through the fingers, the arrow on the string until the release frame, the bow arm straight at full draw; the arrow IN what it hits | `ARCHERY` test | `check-film-archery` clean |
| **Riders** | the game's horse; the gait its speed calls for (never a hop); the rider sits the saddle with his fists on the reins | `HORSE_RIDING` test | `check-film-horses` clean |
| **Light** | `natural` unless a named look matches the scene very well, and then with its sources declared; a face that can be read; nothing burnt white; a night reads: mean brightness at least 0.16 (the reference's night is 0.21) | `CINEMATIC_LOOK` test; the user's N-12, N-13, N-17 | `measure-look.mjs <frame> --judge` (and `--night`) on the frames |
| **Camera** | never inside a body, a crowd, a wall or a tent; nothing within 2.2 m of the lens covering more than 30% of the frame; a move on every hold; dialogue shots 2.5-4.5 s, battle shots 1.5-2.5 s, nothing over 6 s outside a held moment | `CAMERA_SHOTS` test | `check-film-crowdcam` clean; the shot list |
| **The words** | what each line says is on screen as it is said; a list is a montage | `STORY_CONSISTENCY.md` | `check-film-story --still` clean; the clip's `story_brief.md` against its frames |
| **Characters** | hair like Steve's unless the story says otherwise; lords look like lords; the game's mobs where the game has one | the user's N-02, N-04 | the cast page |

| **Five in focus** | at most five figures readable and sharp in a frame, each acting, each with the acting face (`FACIAL_ACTING.md`) unless masked or helmed shut; five a ceiling, not a target; the rest soft, small or out of the frame; a lone figure only when the story isolates him | `CAMERA_SHOTS.md` section 21; the camera-shots and crowd-shots tests | the frames |
| **Crowds and armies** | copies of a polished cast figure (`createModelArmy`), never boxes; each copy at its own phase and pose; a big view moves on every frame, about 2.7 s, no face readable, then the switch to five or fewer | `CAMERA_SHOTS.md` sections 20b, 21; the crowd-shots test S1-S12 | the frames; `check-film-crowdcam` after approval |
| **Made from the game and the skills** | every item, mob and block the game has is the game's; every action, lens and light comes from a closed skill's module; anything hand-made has a row in the clips' `INVENTIONS.md` saying what was looked for and why none fits | `film/README.md`, "The first rule"; the user's N-06 | the plan's inventions table against the code |

## Clip by clip: the hardest part, worked first

Clip numbers and beats are in `README.md`. A clip's plan may name a harder part; then it says so and the critic holds it to that.

| Clip | Beats | The hardest part | Passes when |
| --- | --- | --- | --- |
| 0 | P.1-P.7 | the cold open, cut from the siege clips | built last; each moment it replays sharp and lit as clips 15-17 show it; no black body within 1 m of the lens |
| 1 | I.1-I.3 | the world at scale, then Qin's discipline | the aerial shots read as one grand marble city on a plain, with the beacon's summit behind it and the five realms on their horizons (each realm's place and banner readable); the narration's words on screen as said ("Hallowed Citadel", "five great realms", "Warlord Ignis and his Redstone Legion"); the Legion's ranks raise their crossbows in one motion as copies of the cast's Qin soldier, held by the stock (N-05, N-09); Ignis walks the front rank on a route (no slide) and stares down one soldier until he corrects his crossbow, both faces readable, Ignis stern (N-02); the ravager is the game's or its row is in `INVENTIONS.md` |
| 2 | I.4-I.7 | four realms in under 40 s, each with its own business | Vira with Chu's army, the Bog-Benders, the frog only a decoration at her side (the user, B-10; was: the frog catches the scrap); Florin bites a coin; Aaron on his rampart and the scouts riding out on the game's wolves; Jin's three houses under one banner and George and Tusker pointing apart; every lord stern or in character, never cute (N-02) |
| 3 | I.8-I.11 | the gifts' business | each lord filmed three-quarter from the floor with the gift in the frame; the ember pinched out on "Fireproof"; the court steps back on "assassin"; Florin's back gives on "lumbar"; the emperor's reactions cut in on their beats |
| 4 | I.12-I.15 | the crown gag and the oath | the empty cushion, Tusker chewing, the gold crumb falling; the emperor's sceptre up on "Five banners"; fists to hearts, Ignis last; swords struck on shields; the lords' faces as they leave |
| 5 | II.1-II.4 | Pell alone with the beacon | his polishing, his grin in the glass, his wish at sunset, all on his face (N-29) |
| 6 | III.1-III.4 | Bram's warning waved away | Bram arrives at a run and his face carries the warning; the emperor keeps dancing; Selene's entrance is a walk |
| 7 | III.5-III.9 | the disinheriting and the three attempts | Maren's exit with Ilian; the montage of three attempts with one line over it; Selene's "not funny" on her face |
| 8 | IV.1-IV.5 | the scheme | Vesper's and Bram's lines on their faces; the emperor's "light it" a beat, not a pose |
| 9 | V.1-V.5 | the beacon lit | the herald's climb by torchlight; Pell's joy; the pillar of light and the chain of towers waking; the night reads (N-12) |
| 10 | V.6-V.9 | the realms wake | Vira's snap; Florin with one shoe; Aaron mounting his wolf; Tusker on the hoglin (the game's, built as a mount) |
| 11 | V.10-V.14 | the ride and the dawn | riders at the gait of their speed; banners clear of faces (N-10); Aaron's look on the wolf (N-21); the cocoa held as cocoa (N-19) |
| 12 | V.15-V.21 | Selene's laugh | the pandemonium as a montage; her laugh on her face; the lords' cold faces; the armies leaving |
| 13 | VI.1-VI.5 | fewer each time | Florin alone on the pig with the carrot on a stick held as the game holds it (N-23); his face cross, not happy (N-24) |
| 14 | VII.1-VII.5 | the Door lit | flint and steel in the obsidian frame; the portal's violet; Vex-Ahl's first sight; Maren pulling Ilian back |
| 15 | VII.6-VII.11 | the walls win the first round | the young archer's shot on the archery kit, his face intense (N-27); the End-Walkers rush, never stand (N-30); the fire from the sky is the cultists' (N-28); the night reads (N-12, N-17) |
| 16 | VII.12-VII.15 | no one comes, the gate falls | each realm's someone seeing the light and choosing; the ram's blows read (N-13) |
| 17 | VII.16-VII.22 | the gate and the Harbinger | the passage's fights on the sword kit (N-14); Bram the one hero who fights on wounded; his head level (N-15) |
| 18 | VII.23-VII.29 | the summit | the emperor's "why"; Pell's answer on his face; the death in black; the crown's fall; Selene led away |
| 19 | VIII.1-VIII.4 | ashes | the ruins at dawn; Ilian crowned; the convoy east |
| 20 | VIII.5-VIII.7 | a court nobody obeys | Ilian's summons; each lord's answer as a montage |
| 21 | VIII.8-VIII.10 | the end | Ignis's line on his face; the map and Jin's banner tearing in three; the end cards |
