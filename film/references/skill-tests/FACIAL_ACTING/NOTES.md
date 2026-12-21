# FACIAL_ACTING: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/FACIAL_ACTING/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/FACIAL_ACTING/skilltest-facial-acting-theater` (round 04, bundle stamped `2026-12-04T04:34:49Z`, approved by the user: "the face acting change look good") on 2026-12-04: **1,726 frames at 30 fps** (`0.00–57.50 s`, `t000000.jpg`–`t057500.jpg`; story authored at 24 fps), `1280×720`, `cinema` quality, with Theater act labels. Round 04 added acts V–VII (a court of eight: every face its own, made from who the person is) and painted every head's hair on its one box.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Use `S1`–`S4` (and the 13-emotion catalogue table in `S4`) whenever a character speaks, listens, notices a threat, or changes emotion on camera. Use `S5` (and `S6`–`S9` for pairs) whenever a film has more than one person of a kind on screen, and before designing any cast's faces. **Never copy `B1` (static painted faces) or `B2` (one layout for everyone).**
- **Critic:** Hold every dialogue close-up, reaction cut, and emotional beat beside the matching `frames30/t<ms>.jpg` here, checking jolt/set timing order, listener coverage, cut margins, and cheek/eye contrast. Hold every line-up and every two-shot of a film's cast beside `S5`–`S9`: no two people with one face, each face fitting the person's role and age, every head one box with no step on its cheek.

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t004733.jpg` = `4.733 s`). For blinks, jolts, and scowl drops, inspect every frame.
- **Guide:** `film/guides/FACIAL_ACTING.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/facialActingStory.js` (acts, `TIMES`, lines `L1`–`L8`, 13-emotion `SHEET`, `COURT_POSES`, `COURT_LINE`, `COURT_PAIRS`), `src/cinema/skillTests/facialActingFilm.js` (beats, cameras, lighting), `src/cinema/skillTests/facialActingCast.js` (cast & `installActingFace`; the court: `COURT_SETUPS`, `COURT_HAND`, `COURT_FACES`, `BEFORE_FACES`, `buildCourt`; the one-box head: `hairOnHead`, `HAIR_LEN`, `wear`).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/FACIAL_ACTING/skilltest-facial-acting-theater outputs/references/skill-tests/FACIAL_ACTING --name=FACIAL_ACTING`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineFaceAct.js`.
- **Construction & design audit:** `faceSkin(look)`, `skinPixels(look)`, `installActingFace(fig, look)`, `replacePaintedFace(fig, look, paintedFace)`, `auditFaceDesign(look, { size, hairline })`, `film/scripts/face-sheet.mjs`.
- **A face of its own for each person (round 04):** `faceFor(setup, { seed, apart, hairline })` with `setup = { role, rank, age, sex, temperament, life, origin }` (`ROLE_RULES`, `BEARINGS`, `FRINGES`, `ORIGINS`), finished by hand; `faceDistance(a, b)` names the features of shape two faces differ in; `auditCastVariety(cast)` wants 4 or more for every pair (`VARIETY_RULES.minShape`) and runs `auditFaceClosed` on every face.
- **One head, one box (round 04):** `auditFaceClosed(look, { size, pieces })` (`HOLE`, `CORNER`, `PIECES`, `NOTCH`) on `headPieces(fig)`: the hair is painted on the head's own box (`hairOnHead`), and a thing worn on it (a crown, a band, a cap) is marked `userData.worn` (`wear`).
- **Performance & timing:** `faceScript({ cast, lines, beats, duration, opening, cuts })`, `faceTrack(beats, { cuts, seed })`, `applyFace(fig, track, t)`, `script.apply(t, undefined, { headShare, cheat })`, `script.impulse(name, t)` (feeds body shrug/lean from facial beats).
  - **Three change orders built into `faceTrack`:**
    1. **Look:** eyes dart in 2 fr -> head follows 4–5 fr later (60% of turn).
    2. **Jolt** (`notice`, `surprise`, `alarm`, `fear`): beat `t` = blink start; mouth drops open 3 fr before `t`, brows/head lift 2 fr before `t`, 4-fr blink, eyes pop wide as lids lift; mouth eases shut after ~8 fr.
    3. **Set** (`resolve`, `fury`, `doubt`, `smile`, etc.): brows, lids, and head move *together* over 4–5 fr (≥0.15 s, ≤45%/fr); mouth lags 1 fr.
- **Framing & lighting:** `eyePoint(actor, out)`, `faceLook(actor, camPos, { avoid })` (computes `{ side: 'face', key: { az, el: 24 }, rimSide }` once per shot).
- **Checks:** `film/scripts/check-film-faces.mjs` (`auditFaces`, requires WebGL `sample(x, y)` for contrast checks; since round 04 also `BLOCKED`, a face in the shot behind another head, and `TURN`, a head turning more than 360°/s) + `check-film-flicker.mjs`.
- **Key Known Limits (`film/guides/FACIAL_ACTING.md`):**
  1. **Hot cheek exposure:** Lit cheeks can reach luma 142–201 (ref 112–131), compressing eye-white contrast; pick darker skin tones (`125–140`) or lower `key.face` (`0.45–0.50`, `facialActingFilm.js:213,218`).
  2. **Teeth flicker on spoken lines:** Teeth toggle on at `0.3 px` mouth opening, flashing single frames during speech in `fear`, `joy`, or `pain` — use `resolve`, `doubt`, `speaking`, or `smile` for spoken lines; speech was tested on synthetic `syllableEnvelope`, not real TTS audio.
  3. **Light/green irises & shaded brows:** Warm keys wash green/light irises toward olive when wide open (blues/violets hold); brows turn to black tape if a listener is left in shade (keep listeners keyed).
  4. **Lashes in scowls:** On `lashes: true` faces (Wren), dark lash line and angled brow visually cross as two bars in `resolve`/`fury`.
  5. **Manual cut-guarding & two-shot cheats:** Add `snap: true` for beats landing directly on a cut, inspect `script.moved` to adjust cuts away from reactions, and add manual `cheat` (≤30°) + near-lens key + warm `bounce` in two-shots (`S3e`).
  6. **`faceFor` is a start, not a finish:** two of the eight court faces needed a hand change before the pair the user named read as two people (the emperor's beard and skin, the chancellor's long face); look at every face on a face sheet before it is filmed.

---

## Quick-Lookup Scene Inventory

### Reusable Scenes (`S1`–`S9` — Use These in Movies)

| ID | Reusable Scene | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- |
| **S1** | Low Two-Shot: Groggy -> Eyes-First Notice -> Alarm + Staggered Follow (`act1`) | `3.20–7.20` | `t003200`–`t007167` | `sheets/01-...jpg` | Two characters spot an off-screen danger/noise, or one wakes up groggy while the other notices danger first and the partner reacts 6–10 fr later | `faceScript` jolt beats + `script.impulse` + `faceLook` |
| **S2** | Low Dutch-Tilt Close-Up: Cocked Brow -> 3/4-Frame Drop into Scowl (`act2`) | `7.20–9.50` | `t007200`–`t009467` | `sheets/02-...jpg` | A hero or antagonist locks in for battle, turns sly amusement into lethal resolve, or delivers a "game on" close-up | Custom `WRY` -> `look: FRONT` -> `emotion: 'resolve'` (`blink: false`) |
| **S3a** | Dialogue OTS — Speaker Opening (`L1`: she speaks, `fear`) | `9.50–10.55` | `t009500`–`t010533` | `sheets/02-...jpg` | Opening a tense conversation on the speaker's pre-lead and first line | `lines: [{ face, start, est, emotion, to, react }]` |
| **S3b** | Dialogue Reaction Hold — Listener `surprise` -> `doubt` -> Reply (`L2`) | `10.55–14.50` | `t010567`–`t014467` | `sheets/02-...jpg` | Holding on a silent listener as they react twice mid-line (`surprise` -> skeptical side-eye `doubt`) and then answer back | `L1.react` + `L2` (`emotion: 'doubt', after: 'doubt'`) |
| **S3c** | Dialogue Close-Up — Firm Speaker Reply (`L3`: she is sure, `resolve`) | `14.50–16.30` | `t014500`–`t016267` | `sheets/02-...jpg` | Cutting back to the speaker's defiant/resolute answer (cut 0.25 s before pre-line scowl) | `L3` (`emotion: 'resolve'`) + `keyFace(..., .45)` |
| **S3d** | Tight Listener Reaction Cut-In (`he smiles`, 0.8 s) | `16.30–17.10` | `t016300`–`t017067` | `sheets/02-...jpg` | Punctuating a line with a brief 0.8 s cut-in showing the listener's quiet smile/approval | `L3.react: [{ who: 'bram', emotion: 'smile', at: 1.6 }]` |
| **S3e** | Cheated Two-Shot — Closing Line (`L4`), Smile & Shared Gaze (`act3two`) | `17.10–19.50` | `t017100`–`t019467` | `sheets/03-...jpg` | Ending a dialogue with both faces readable in one two-shot as both turn to look toward their shared goal/threat | `script.apply(t, undefined, { headShare: .45, cheat })` + warm `bounce` |
| **S4** | 13-Emotion Reference Catalogue (`act4`) | `19.50–33.50` | `t019500`–`t033500` | `sheets/03-...jpg` | Selecting exact visual expressions (`neutral` through `grief`) and verifying how each reads in close-up motion | `SHEET` (`neutral`, `groggy`, `notice`, `surprise`, `alarm`, `fear`, `resolve`, `fury`, `contempt`, `doubt`, `smile`, `joy`, `grief`) |
| **S5** | Court Line-Up: Eight People of Rank, Every Face Its Own (`act6`) | `37.50–41.50` | `t037500`–`t041467` | `sheets/05-...jpg` | Introducing a court, a council, a war room or any group of several people side by side; designing the faces of a whole cast | `faceFor(setup, { apart })` + `COURT_HAND` + `auditCastVariety` |
| **S6** | Ruler and Counsellor: Disdain / a Wary Adviser (`L5`) | `41.50–45.50` | `t041500`–`t045467` | `sheets/06-...jpg` | A ruler and the man at his shoulder, a lord and his steward: two men of one court and one age who must not read as one face | `L5` (`doubt` → `react: contempt`) + `pairCam` |
| **S7** | Queen and Consort: Composure / a Thin Smile (`L6`) | `45.50–49.50` | `t045500`–`t049467` | `sheets/07-...jpg` | Two women of rank in one shot, rivals at court, a barbed line met with a face that gives nothing away | `L6` (`COURT_POSES.thinSmile` → `react: notice .35, composure`) |
| **S8** | Veteran and Recruit of One Army: Grim Squint / Open Fear (`L7`) | `49.50–53.50` | `t049500`–`t053467` | `sheets/08-...jpg` | Two soldiers of one people and different ages; the young one asks, the old one knows | `L7` (`fear .85` → `react: COURT_POSES.grimSquint`) |
| **S9** | Old Regent and Lord: Weary / Stern (`L8`) | `53.50–57.50` | `t053500`–`t057500` | `sheets/09-...jpg` | An old man of office and a lord in his prime; an elder's line that the younger man answers with resolve | `L8` (`COURT_POSES.weary` → `react: resolve .8`) |

### `BEFORE` / Anti-Pattern Controls (DO NOT Copy — Critic Failure Benchmarks)

| ID | Control Shot | Time (s) | Frame Range (`frames30/`) | Sheet | What Is Broken | Use Instead |
| --- | --- | --- | --- | --- | --- | --- |
| **B1** | Legacy Painted Static Faces (`before`) | `0.00–3.20` | `t000000`–`t003167` | `sheets/01-...jpg` | Flat painted textures holding one tiny static expression for 3.2 s with no eye-lead, brow/lid motion, or body impulse | **S1** (`installActingFace` + `faceScript`) |
| **B2** | One Layout for Everyone (`act5`) | `33.50–37.50` | `t033500`–`t037467` | `sheets/04-...jpg` | The same eight people on the one layout a film gave every face before round 04 (only skin, iris, hair and beard differ): 21 of the 28 pairs differ in fewer than four features of shape; the user: "the emperor and the person next to him has almost the same face" | **S5** (`faceFor` per person) |
| — | Query `?faces=held` | all | — | — | Holds frozen neutral `a.face.pose({})` (`facialActingFilm.js:244–245`) to verify `check-film-faces.mjs` flags `FROZEN`/`BLINK`/`EMOTION`/`GAZE`/`STILL` | `S1`–`S4` |

---

## Reusable Scenes — Detailed Reference

### S1. Low Two-Shot: Groggy -> Eyes-First Notice -> Alarm + Staggered Follow (`act1`)
- **Time & Frames:** `3.20–7.20 s` (4.00 s). Sheet: `sheets/01-before-painted-faces.jpg`. Key frames: `t003300.jpg` & `t003900.jpg` (Wren groggy looking down-left, Bram kneeling calm looking at her), `t004500.jpg` (Bram lifted looking `UP`, `notice`), `t004733.jpg` (jolt peak: Bram's mouth open + brows high + covering blink while Wren is still groggy), `t004867.jpg` (Bram's eyes popped wide open after blink), `t005100.jpg`–`t006900.jpg` (Wren follows into `notice` -> `alarm`, pushing up on elbows as camera pushes in onto Bram).
- **What happens on screen:** Low pink-dusk two-shot (`GY + 0.32`). At `4.05 s`, Bram notices (`UP`, `blink: false`) and lifts his chest/head; at `4.65 s`, his `alarm` jolt runs (mouth drops 3 fr early -> brows lift 2 fr early -> 4-fr blink -> eyes wide). Staggered **6+ frames later** (`4.90 s`), Wren follows into `notice` (`tempo: 1.4`) and `alarm` (`5.40 s`, `amount: 0.9`). Camera temporarily widens `31° -> 35° -> 31°` so Wren's mouth stays in frame for her alarm, then pushes in quadratically so Bram's face grows ~40%.
- **When to use in a movie:** Spotting an off-screen ambush/noise, waking up to danger, two-character suspense reveals where one notices first and the second reacts a beat later.
- **How to reuse in code:** `facialActingFilm.js:93–97,129,138–146,202,205`:
  ```js
  { t: A1 + .85, who: 'bram', emotion: 'notice', look: UP, blink: false, tempo: .7 },
  { t: A1 + 1.45, who: 'bram', emotion: 'alarm' },
  { t: A1 + 1.70, who: 'wren', emotion: 'notice', look: UP, tempo: 1.4, blink: false },
  { t: A1 + 2.20, who: 'wren', emotion: 'alarm', amount: .9 },
  // tie body lift/shrug to facial beats:
  const answer = (name, t) => { const i = script.impulse(name, t); return { lean: -.07 * i, shrug: .028 * Math.max(0, i), spine: -.05 * i }; };
  ```
- **Since round 04:** both heads are one box each, the hair painted on it (Wren's dark bob down both sides of her face to the jaw, Bram's iron crop): no hair shell, no step on the cheek.
- **What the critic checks:** True jolt order (mouth -> brows -> blink -> wide eyes); two faces staggered by 6–10 fr (never simultaneous); single blink per jolt (`blink: false` on `notice`); taller figure's hairline never clipped as he rises; continuous head drift + >10% face growth during 1.6 s hold (`STILL` clean).

### S2. Low Dutch-Tilt Close-Up: Cocked Brow -> 3/4-Frame Drop into Scowl (`act2`)
- **Time & Frames:** `7.20–9.50 s` (2.30 s). Sheet: `sheets/02-ii-the-brows-drop.jpg`. Key frames: `t007600.jpg` (sly `WRY` pose looking `ASIDE`, one brow cocked), `t008433.jpg` (pre-turn), `t008700.jpg` (mid-drop: eyes locked `FRONT`, brows dropping into V, half-smile held), `t008867.jpg` (scowl settled, chin dipped), `t009267.jpg` (held scowl + far-side fist raised below chin).
- **What happens on screen:** Low (`GY + 1.18`), `12°` Dutch-tilt (`roll: .21`), `fov: 28` golden-hour close-up pushing in `z: 3.0 -> 2.5`. Starts in custom open `WRY` pose looking aside; at `8.50 s` eyes snap `FRONT`; at `8.62 s` brows, lids, and head dip *together* in 3–4 frames into `resolve` (retaining the half-smile); at `8.70–9.15 s` left fist rises below chin on the *far* side of the lens so it never crosses the face. Cuts `~0.75 s` after arrival.
- **When to use in a movie:** Villain/hero locking in for battle, quiet mockery hardening into lethal intent, "game on" decision close-up right before combat.
- **How to reuse in code:** `facialActingFilm.js:82,100–102,151–155,207`:
  ```js
  const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 };
  { t: A2, who: 'bram', emotion: WRY, look: ASIDE, snap: true },
  { t: A2 + 1.3, who: 'bram', emotion: WRY, look: FRONT, blink: false },
  { t: A2 + 1.42, who: 'bram', emotion: 'resolve', blink: false },
  ```
- **What the critic checks:** Opens in a contrasting open pose ("somewhere to come from"); brows/lids/head move together smoothly over 3–4 fr (no single frame >45% `POP`); 3/4 face ~18° off lens (both eyes wide); fist stays below chin on far side (`OCCLUDED` clean); short punchy hold (~0.75 s).

### S3. Dialogue Coverage & Listener Reactions (`act3` & `act3two`, `9.50–19.50 s`)
Five camera cuts over four spoken lines (`L1`–`L4`), every cut timed `0.25–0.45 s` *before* the facial beat so changes unfold cleanly inside each shot and every listener reaction plays on camera:

- **S3a — Speaker Opening (`9.50–10.55 s`, Shot 4 `III: she speaks`):** Sheet `02` (`t010100.jpg`). Snaps Wren to `fear` (`0.5`) at `9.50 s`; line **`L1`** (`10.00–12.30 s`, `"Riders on the north road. Forty, maybe more."`, `fear 0.7`) pre-leads at `9.75 s` and starts lip-sync at `10.00 s` in a `fov: 27` OTS past Bram.
- **S3b — Listener Double Reaction & Reply (`10.55–14.50 s`, Shot 5 `III: he listens`):** Sheet `02` (`t010900.jpg`–`t014200.jpg`) + `frames30/t011100.jpg` (Bram `surprise` jolt: covering blink + black-box mouth + high brows) & `t012400.jpg` (`doubt` side-eye: head turned away, one brow cocked, eyes holding Wren). Cuts `0.45 s` before Bram's `surprise` (`11.00 s`), holds through `doubt` (`12.25 s`), then stays on him as he speaks **`L2`** (`13.00–14.50 s`, `"Forty? In this snow?"`, `doubt`). Camera stands `1.8 m` behind Wren so her gesturing hand stays out of frame.
- **S3c — Resolute Reply Close-Up (`14.50–16.30 s`, Shot 6 `III: she is sure`):** Sheet `02` (`t015033.jpg`, `t015867.jpg`). Cuts `0.25 s` before Wren's pre-line scowl (`14.75 s`); slight tilt (`roll: -.04`, `key.face: .45` to prevent hot cheeks) as she delivers **`L3`** (`15.00–16.90 s`, `"I counted their torches myself."`, `resolve`).
- **S3d — Short Listener Smile Cut-In (`16.30–17.10 s`, Shot 7 `III: he smiles`):** Sheet `02` (`t016700.jpg`). Crisp `0.80 s` cut-in (`roll: +.04`) landing 7 frames before Bram's `smile` (`16.60 s`) and holding 7 frames after arrival.
- **S3e — Cheated Two-Shot & Shared Gaze (`17.10–19.50 s`, Shot 8 `III: the two of them`):** Sheet `03` (`t017767.jpg`, `t019167.jpg`) + `frames30/t018700.jpg`. Bodies cheated to `19°` off square (`PLACE.threeOut`) + `script.apply(..., { headShare: .45, cheat: { toward: v(0, GY+1.5, 2.8), by: .45 } })` so both faces stay ~25° off lens while eyes still meet; lit with near-lens key (`az: 14, el: 28`) + warm bounce (`#f2c8a8, intensity: 1.0`). Bram speaks **`L4`** (`17.60–18.90 s`, `"Then we hold the gate."`, `resolve`), turns out to `ROAD` (`18.35 s`); Wren reacts `smile` (`18.55 s`), then turns to `ROAD` (`19.00 s`).
- **When to use in a movie:** Any 2-character dramatic conversation, war-room briefing, warning, argument, or agreement where silent reactions carry the emotional arc.
- **How to reuse in code:** `facialActingStory.js:18–26`; `facialActingFilm.js:86–89,103–107,122–125,156–159,166–173,209–216`:
  ```js
  // lines drive pre-lead, lip-sync, listener turns, and mid-line react beats automatically:
  { id: 'L1', face: 'wren', start: 10.0, est: 2.3, emotion: 'fear', amount: .7, to: 'bram',
    react: [{ who: 'bram', emotion: 'surprise', at: 1.0 }, { who: 'bram', emotion: 'doubt', at: 2.25 }] }
  // two-shot cheat:
  script.apply(t, undefined, { headShare: .45, cheat: { toward: v(0, GY + 1.5, 2.8), by: .45 } });
  ```
- **What the critic checks:** Every reaction plays on camera (`HIDDEN` clean); cuts sit `0.25–0.45 s` ahead of beats (no blinks/changes crossing cuts, `CUT` clean); OTS lens ≥1.8 m behind foreground figure and arms placed in stance so gestures never cross lens (`OCCLUDED`); two-shot cheat ≤30° (`GAZE` clean) with warm bounce keeping the turned face out of dark shade; eyes ≥14 px wide (`SMALL`).

### S4. The 13-Emotion Reference Catalogue (`act4`, `19.50–33.50 s`)
- **Time & Camera:** `19.50–33.50 s` (14.00 s, `sheets/03-iii-the-two-of-them.jpg`). Wren alone in the frame (round 04: Bram is hidden for the act, so no stray head turns at its edge). Head-on `fov: 26` close-up orbiting 14° (`-0.14` to `+0.12 rad`) and pushing in `2.6 -> 2.3 m` under `goldenHour` (`side: 'face', key: { face: .5 }`).
- **Timing note for frame lookup:** Each emotion `i` (`0..12`) starts its facial transition at `t = 19.75 + i * 1.0 s`, while the on-screen label flips `0.25 s` later at `20.00 + i * 1.0 s` (`facialActingFilm.js:109–110,227–228`). In the final `0.25 s` of any labeled second, the face has *already* started changing into the next emotion — always inspect the **settled midpoint `t0<sec>400.jpg`** (`20.40, 21.40, …, 32.40 s`) for clean single-emotion reference!

| # | Emotion | Beat `t` (s) | Label Window (s) | Settled Frame (`frames30/`) | Visual Signature | When to Use in a Movie |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `neutral` | `19.50` (snap), `19.75` | `19.50–21.00` | `t020400.jpg` | Eyes 70% open, level brows on bare skin, straight closed lip, upright head | Resting baseline before a turn or calm opening |
| 2 | `groggy` | `20.75` | `21.00–22.00` | `t021400.jpg` | Upper lids drooping over ~60% of eyes, gaze down, drooped parted mouth, head rolled/pitched down (`9°/6°`), slow `2.2×` tempo | Waking up, stunned, dazed, wounded, exhausted |
| 3 | `notice` | `21.75` | `22.00–23.00` | `t022400.jpg` | Eyes 86% open, slight asymmetric brow lift (`+0.4 px`), parted lips, head up `4°` | Hearing a sound, spotting movement; lead-in before `alarm`/`surprise` |
| 4 | `surprise` | `22.75` | `23.00–24.00` | `t023400.jpg` | Wide eyes + white surround + glints, high arched level brows (`+0.7 px`), mouth drops open 8 fr then eases parted, head back `8°` | Shocking news mid-line (`L1` *"Forty"*), sudden ambush/reveal |
| 5 | `alarm` | `23.75` | `24.00–25.00` | `t024400.jpg` | Wide eyes + glints, high brows slanted inner-up (`9°`), open-mouth jolt easing into downturned frown, head back `6°`, 1.6 s stare | Recognizing real imminent danger (Act I sighting) |
| 6 | `fear` | `24.75` | `25.00–26.00` | `t025400.jpg` | Wide eyes, steep inner-up brows (`19°`), downturned open mouth showing teeth, head recoiled `8°` *(avoid on spoken lines: teeth flash)* | Cornered, terrified reaction, retreating/routed soldier |
| 7 | `resolve` | `25.75` | `26.00–27.00` | `t026400.jpg` | Steep V-scowl brows (`22°`) hooding narrowed eyes, closed mouth hooked in confident half-smile, chin dipped `10°` | Firm decision, locking in for battle, defiant answer (`L3`, `L4`, Act II) |
| 8 | `fury` | `26.75` | `27.00–28.00` | `t027400.jpg` | Deepest V-scowl (`26°`) over narrowed eyes, wide open snarl showing upper teeth + dark red tongue, head forward `6°` | Mid-strike attack, battle charge, berserk rage |
| 9 | `contempt` | `27.75` | `28.00–29.00` | `t028400.jpg` | Half-lidded sideways glance, one brow cocked high, asymmetric sneer, chin up `5°` and tipped away | Villain boast, mocking, dismissive superiority |
| 10 | `doubt` | `28.75` | `29.00–30.00` | `t029400.jpg` | Half-lidded squint, one brow cocked (`+0.5 px`), pressed skewed frown, head turned `11°` away while irises stay on speaker (side-eye) | Skepticism, questioning unbelievable claims (`L2`) |
| 11 | `smile` | `29.75` | `30.00–31.00` | `t030400.jpg` | Gently raised lower lids, relaxed brows (`+0.2 px`), wide clean curved closed smile (no teeth/blush/glints), head up `2°` | Relief, quiet pride, camaraderie, warm listener beat (`S3d`, `S3e`) |
| 12 | `joy` | `30.75` | `31.00–32.00` | `t031400.jpg` | Cheek-squeezed eyes, lifted brows (`+0.4 px`), wide open beaming smile showing teeth + subtle warm blush, head up `4°` | Victory, reunion, laughter |
| 13 | `grief` | `31.75` | `32.00–33.50` | `t032400.jpg` | Half-shut downcast eyes, steep sorrowful brows (`24°`), downturned frown, two faint translucent tear streaks, chin dropped `11°`, slow `1.8×` tempo | Mourning, defeat, tragic realization |

*(Additional emotions in `cineFaceAct.js` `EMOTIONS` not shown in Act IV: `calm`, `listening`, `speaking`, `asleep`, `shout`, `thinking`, `pain`.)*

- **How to reuse in code:** `facialActingFilm.js:109–110,160–164,218`:
  ```js
  { t: A4, who: 'wren', emotion: 'neutral', look: LENS4, snap: true },
  ...SHEET.map((emotion, i) => ({ t: A4 + .25 + i * STEP, who: 'wren', emotion })),
  ```
- **What the critic checks:** Bare skin visible above brows even in `surprise`/`alarm`/`fear` (`BROW`); cool irises stay saturated; crisp smooth mouth curves (no pixel staircasing); subtle translucent tears only in `grief`, faint blush only in `joy`, glints only in wide-eye emotions; zero Z-fighting across the 14° orbit (`check-film-flicker`).

### S5. Court Line-Up: Eight People of Rank, Every Face Its Own (`act6`)
- **Time & Frames:** `37.50–41.50 s` (4.00 s). Sheet: `sheets/05-vi-every-face-its-own.jpg`. Key frames: `t038367.jpg` (the regent, the lord and the emperor), `t039933.jpg` (the chancellor, the queen, the consort and the veteran). Compare frame for frame with `B2` (`t033600.jpg`, `t035200.jpg`, `t036767.jpg`): the same people, the same dolly, one layout.
- **What happens on screen:** A hall of dark stone lit by two braziers in front of the court (`natural`, `time: 'interior'`, the braziers declared as `sources`). A dolly along the line at chest height, 3.5 m off, left to right in 4 s: three or four people in the frame at a time, each name under its figure. `COURT_LINE`: regent, lord, emperor, chancellor, queen, consort, veteran, recruit. Each face is made from who the person is and differs from every other in at least four features of shape (the closest pair: six): the old regent's white hair and full beard and heavy lids; the steppe lord's broad jaw and stern brows; the emperor's greying beard, ruddy skin and chin carried up; the chancellor's long clean-shaven face, long nose and close-set wary eyes; the northern queen's auburn hair to the jaw and level composed brows; the eastern consort's black hair, arched brows and knowing half-smile; the weathered veteran's squint and scar; the unlined recruit's open eyes.
- **When to use in a movie:** Introducing a court, a council, a war room, a line of captains, a family at table; the reference for designing the faces of a whole cast.
- **How to reuse in code:** `facialActingCast.js` `COURT_SETUPS`, `COURT_HAND`, `COURT_FACES`:
  ```js
  emperor: { role: 'emperor', age: 54, sex: 'm', temperament: 'proud', life: 'court', origin: 'heartland' },
  // each made apart from those before it, then finished by hand (COURT_HAND)
  const { setup, seed, ...look } = faceFor(setup, { seed: 1, hairline: 1.45, apart: Object.values(out) });
  out[name] = clean({ ...look, ...COURT_HAND[name] });
  auditCastVariety(COURT_FACES); // [] when every pair differs in 4+ features of shape and every face is closed
  ```
- **What the critic checks:** No two faces in the line alike at a glance (shape, not only colour); rulers and lords look authoritative (smaller eyes, full brows, no glint, a stern or superior bearing), the young look young and the old old; every head one box with its hair painted on (`PIECES`, `NOTCH` clean); worn things (crowns, bands, caps) above the brows.

### S6. Ruler and Counsellor: Disdain / a Wary Adviser (`L5`)
- **Time & Frames:** `41.50–45.50 s`. Sheet: `sheets/06-vii-emperor-and-chancellor.jpg`. Key frames: `t041533.jpg` (both at rest: the emperor's crown and grey beard beside the chancellor's flat cap and long bare face), `t043133.jpg` (the chancellor speaks `L5`, side-eyed `doubt`), `t044700.jpg` (the emperor's `contempt`: lids low, one brow up, the chin lifted).
- **What happens on screen:** A two-shot (`pairCam`: `fov: 30`, 2.45 m off at eye height, drifting 0.3 m in over the shot; both faces cheated `by: .35` toward the lens). `L5` at `41.85 s`: *"The northern lords will not kneel, Majesty."* (chancellor, `doubt` 0.7, then `listening`); the emperor answers with `contempt` at `43.10 s`.
- **When to use in a movie:** A ruler and his adviser, a lord and his steward, a general and his aide: the pair the user named ("the emperor and the person next to him has almost the same face"); two men of one court must differ in build of face, not in paint.
- **What the critic checks:** The two faces apart at medium size (beard against bare chin, broad against long, low lids against close-set eyes); the listener's reaction plays on camera; the chancellor's brows and eye never behind the emperor's head (round 04 moved him to `[22.9, 21.8]`: `check-film-faces.mjs` `BLOCKED`, `OCCLUDED` clean).

### S7. Queen and Consort: Composure / a Thin Smile (`L6`)
- **Time & Frames:** `45.50–49.50 s`. Sheet: `sheets/07-vii-queen-and-consort.jpg`. Key frames: `t046300.jpg` (the consort's `thinSmile` on `L6`), `t047867.jpg` (the queen's `composure`: the chin up, nothing given away), `t049467.jpg` (held).
- **What happens on screen:** The same two-shot grammar. `L6` at `45.85 s`: *"You look tired, my queen."* (consort, `COURT_POSES.thinSmile`); the queen gives a small `notice` (0.35) at `46.60 s` and sets into `COURT_POSES.composure` at `47.20 s`. Both women's hair runs down both sides of the face to the jaw, painted on the one head (round 04's fix of the gap the user saw at 0:47).
- **When to use in a movie:** Two women of rank in one shot (the pair the user named: "Selene and Queen Maren, they are the same face just with a different outfit"), rivals at court, a barbed courtesy answered with a face that gives nothing.
- **What the critic checks:** Two women who differ in eyes, brows, mouth and hairline, not only colour; long hair that reaches the jaw on the box (no lock that ends on the cheek: `NOTCH`); a smile that stays thin (no teeth).

### S8. Veteran and Recruit of One Army: Grim Squint / Open Fear (`L7`)
- **Time & Frames:** `49.50–53.50 s`. Sheet: `sheets/08-vii-veteran-and-recruit.jpg`. Key frames: `t051067.jpg` (the recruit asks `L7` in `fear`; the veteran's `grimSquint`), `t052633.jpg` (held).
- **What happens on screen:** `L7` at `49.85 s`: *"How many of them are there?"* (recruit, `fear` 0.85); the veteran answers with `COURT_POSES.grimSquint` at `50.85 s`. One people, one uniform: the veteran darker, weathered and scarred; the boy unlined, wide-eyed, brows up.
- **When to use in a movie:** Two soldiers of one army and different ages, a first battle beside an old hand, a question the old man does not want to answer.
- **What the critic checks:** Age read in the face (weather, squint, marks against an open unlined face), not only in the body; fear without teeth on the spoken line (Known limit 2).

### S9. Old Regent and Lord: Weary / Stern (`L8`)
- **Time & Frames:** `53.50–57.50 s`. Sheet: `sheets/09-vii-regent-and-lord.jpg`. Key frames: `t054233.jpg` (the regent turned to the lord on `L8`, `weary`), `t055800.jpg` (the lord's `resolve`).
- **What happens on screen:** `L8` at `53.85 s`: *"I have buried three kings, my lord."* (regent, `COURT_POSES.weary`: heavy lids, the brows' inner ends up, the gaze down); the lord answers with `resolve` (0.8) at `55.15 s`. The regent's white hair and beard, the lord's black beard and broad jaw.
- **When to use in a movie:** An old man of office beside a lord in his prime; an elder's tired line that the younger man answers with resolve.
- **What the critic checks:** The old face reads as old at medium size (white beard, heavy lids, `age` lines); the speaker turned to his listener shows the side of a one-box head, hair painted on it (a white side is right, not a missing face).

---

## `BEFORE` / Anti-Pattern Control (Detailed)

- **B1 (`before`, `0.00–3.20 s`, `sheets/01-before-painted-faces.jpg`, `t000300.jpg`–`t002700.jpg`):** Same low two-shot as `S1`, but rendered with legacy painted face textures (`faceMode(false)`, `D.expressions('wren', [[0, 'bored']])`, `D.expressions('bram', [[0, 'worried']])`). Both faces sit frozen in tiny static paintings for 3.2 s with no eye-lead, brow/lid articulation, or body impulse. Replaced by **S1** (`installActingFace` + `faceScript`).
- **B2 (`act5`, `33.50–37.50 s`, `sheets/04-v-one-layout.jpg`, `t033600.jpg`, `t035200.jpg`, `t036767.jpg`):** The court of `S5` on the one layout every face had before round 04 (`BEFORE_FACES`: only the skin, the iris, the hair, lashes, a beard or a goatee and age differ; the eyes, brows, mouth and nose are the same on all eight). 21 of the 28 pairs differ in fewer than four features of shape: one face in eight paints. Replaced by **S5** (`faceFor` per person, `auditCastVariety`).

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet |
| --- | --- | --- |
| `sheets/01-before-painted-faces.jpg` | `0.00–7.20` | **B1** (`before`), **S1** (`act1`) |
| `sheets/02-ii-the-brows-drop.jpg` | `7.20–17.10` | **S2** (`act2`), **S3a** (`L1`), **S3b** (`L1` reacts + `L2`), **S3c** (`L3`), **S3d** (`he smiles`) |
| `sheets/03-iii-the-two-of-them.jpg` | `17.10–33.50` | **S3e** (`act3two`, `L4` + shared gaze), **S4** (`act4`, 13-emotion catalogue) |
| `sheets/04-v-one-layout.jpg` | `33.50–37.50` | **B2** (`act5`, one layout for eight) |
| `sheets/05-vi-every-face-its-own.jpg` | `37.50–41.50` | **S5** (`act6`, every face its own) |
| `sheets/06-vii-emperor-and-chancellor.jpg` | `41.50–45.50` | **S6** (`L5`) |
| `sheets/07-vii-queen-and-consort.jpg` | `45.50–49.50` | **S7** (`L6`) |
| `sheets/08-vii-veteran-and-recruit.jpg` | `49.50–53.50` | **S8** (`L7`) |
| `sheets/09-vii-regent-and-lord.jpg` | `53.50–57.50` | **S9** (`L8`) |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: INTO 16, SUNK 1 in view. After: all 0. The faces are the subject and the arms are barely in view, so only the marks moved, and the lenses with them:
- **The court** (`facialActingFilm.js` `COURT_GAP`): the eight stand 1.25 m apart (was 0.87-1.03), centred on x 23.3 (`COURT_X0`); the line's dolly (`lineCam`), the pairs' marks (`PAIR_PLACE`), the braziers (x 17.5, 29.5) follow. The stooped regent stands another .15 m out.
- **Act III**: the pair stands `+-.97` (was `+-.72`) m from the middle; the over-the-shoulder lenses and their key points move .25 m with them, and the two-shot's lens is at z `3.2 - .35k`.
- **Act I**: Wren sitting propped on her arms had a forearm 9-10 cm in the ground (the push-up in `ground()`); the upper arms swing .2 rad less back and the elbows bend .2 rad more, so the forearms lie on it.

## The lens and the held pose, 2026-12-17 (the scout's JITTER / STOP / FROZEN: `film/README.md`, `grip-sweep.mjs --lens-only`)

Before: JITTER in "III: she is sure" (aim jerks of 0.93 % at 14.96 s and 0.77 % at 16.13 s), a lone jolt of 1.85 % in "III: she speaks" (9.96 s) and 2.24 % in "III: he listens" (12.96 s); FROZEN "Before: painted faces" (Bram, 1.08 s). After: all 0. The lens had aimed at `eyes(actor)`, the posed eyes of the frame, so it snapped with every turn of her head. `facialActingFilm.js` `eyesAt(name, actor, dy, t)`: the eyes are read as the shot's own staging poses them, once per shot, over its frames and four each side (the stage is put back as it was), and the lens aims at their mean over nine frames about this one. It still finds her eyes in every frame; the aim moves over nine frames, not one. The four Act III over-the-shoulder shots use it (use it for any lens that aims at a head that acts). "Before: painted faces" is the control, declared in `pilot.stillAllow` (bram, 0 to `A1`).
