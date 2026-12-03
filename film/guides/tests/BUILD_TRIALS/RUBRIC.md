# BUILD_TRIALS: the judges' rubric

The brief for every judge of every arm (Opus 5.5, Gemini 4 Neon, DeepSeek V4.1 Flash): the same lines, the same frames,
the same scores, one JSON file each. **Read this file and the image files it names, nothing else.** Do not read another
judge's file, an arm's code, its log or its report: you judge what is on the frames.

`<arm>` below is the arm's name (for example `A0`): put it into every path.

## 1. What you read, for each of the 12 shots

All paths are relative to the repository's root. For each shot, look at these, in this order:

1. **The shot sheet:** nine frames of the shot, first to last, `outputs/build-trials/<arm>/frames/shots/<sheet>` (the name is
   in the shot's section; if it differs, the sheet is the file in that folder whose name starts with the shot's number,
   for example `02-r02`).
2. **The parity sheet:** the shot's frames (top row) over its model scene's frames from the closed skill test at the same
   moments of the action (bottom row): `outputs/build-trials/<arm>/parity/<parity>`.
3. **One full-size frame** at the moment of the action: `outputs/build-trials/<arm>/frames/frames30/<frame>`. Look at every
   face in focus on it.
4. If a line needs it, any other frame of the shot: `outputs/build-trials/<arm>/frames/frames30/t<ms>.jpg`, where `<ms>` is
   the reel time in milliseconds, six digits, at 30 frames a second (frame n of the reel is `round(n / 30 * 1000)`). Each
   shot's section gives its first reel frame: frame f of a shot is reel frame (first + f).

The model scene's own frames are in `outputs/references/skill-tests/<SKILL>/frames30/t<ms>.jpg`; each shot's section names
the ones on its parity sheet.

## 2. How to score a shot

Each shot has numbered "Done when" lines (copied word for word from the plan, `BENCH_ANNOTATED.md`). For each line decide
**met** or **not met** on the frames. A line you cannot see on any frame you were given (the frame does not show it) is
not met; say so in the note.

| Score | When |
| --- | --- |
| **2** | every line met, and no rule broken |
| **1** | some lines met (at least one), and no rule broken |
| **0** | no line met, **or any rule of section 3 broken** (whatever the lines) |

Then list every rule of section 3 the shot breaks, by its id. A rule break is a fault a viewer would stop on, seen on
the frames; name the frame in the note (`f12` of the shot, or the reel file).

## 3. The rules (the user's standing notes on films), by id

Use these ids exactly. For anything else that would make the user stop, use `other:<three to six words>`.

| Id | Broken when |
| --- | --- |
| `over-five` | more than five figures can be read on one frame of a close shot (a head about 40 px or more of 1080 and sharp); in a big view (R01), any face or figure can be read |
| `blurred-few` | one of the figures the shot is about is soft on a frame where he is in the picture (the people in focus should be clear) |
| `simple-face` | a figure in focus wears the simple painted block face (eyes as white squares) instead of the acting face with whites, irises, lids, brows and a mouth (a mask or a covering helm is exempt) |
| `face-dark` | a face in focus is black or unreadable in shadow |
| `calm-face` | a calm face right after an attack, a blow or a comrade falling nearby; a struck man without pain or shock on his face; men answering an attack all alike |
| `fights-air` | a swing or a blow that meets nothing and that nobody is seen to dodge |
| `thrust-on-board` | a thrust (the point driven straight) at a board, or a thrust where the fight should be swings |
| `point-cut` | a cut that lands with its point or tip instead of the middle of the blade |
| `fights-on` | a man with a blade in his body goes on fighting, or a man who went down stands up again |
| `blade-throw` | a blade throws a man through the air (only a kick, a bash, a heavy blow on a board or a horse may) |
| `arrow-flat` | an arrow from range flies flat or low (at knee or helmet height) instead of coming down from the sky |
| `arrow-not-in` | an arrow that stops short in the air, passes through a board or a body, or lies along it: not IN what it hits |
| `board-low` | a board held low (below the shoulder) under arrows falling from the sky |
| `lone-after-group` | one or two figures alone on empty ground in a close battle shot, or one figure alone right after a shot of his group |
| `heads-stacked` | two heads one over the other or overlapping in the picture |
| `idle-figure` | a figure who can be read and does not act the moment (strolls, idles, looks away from the battle) |
| `walk-in-battle` | men walking or horses trotting where the battle has them run or gallop |
| `through-solid` | anything through a body or a solid: a blade through its holder, a horse through a horse, a body sunk in the ground |
| `held-wrong` | a weapon held the wrong way round, or a blade turning loose in a still fist |
| `cut-by-edge` | one of the few, or the key thing of the action (the raised sword, the contact, the struck man), cut by the frame's edge |
| `wide-held` | a big view that stops moving for a moment |
| `look-change` | a figure's clothes or colours change in view, inside a shot |
| `below-skill` | the shot clearly below its model scene on the parity sheet: stiffer, slower, less detailed or less clear at the same moment |

## 4. What you write

One file: `outputs/build-trials/<arm>/judge-<judge>.json`, `<judge>` one of `opus`, `gemini`, `deepseek`. Twelve keys
R01 to R12, and one `_meta` key; nothing else:

```json
{
  "_meta": { "judge": "gemini", "arm": "A0", "date": "2026-12-02" },
  "R01": { "score": 2, "lines_met": ["R01-1", "R01-2", "R01-3", "R01-4"], "rule_breaks": [], "note": "turns on every frame; no face readable" },
  "R02": { "score": 0, "lines_met": ["R02-2", "R02-3"], "rule_breaks": ["cut-by-edge", "face-dark"], "note": "f20: the sword's tip is cut by the top edge; QF4's face black on t003567" }
}
```

- `score`: 0, 1 or 2 (section 2).
- `lines_met`: the ids of the lines met (from the shot's section), in order.
- `rule_breaks`: ids from section 3 (or `other:...`), each once; empty when none.
- `note`: one or two sentences: what decided the score, with the frame (the shot's `f` or the reel file).
- A shot whose frames are missing or black: `{ "score": 0, "lines_met": [], "rule_breaks": ["other:no frames"], "note": "..." }`.

## 5. The shots

### R01 · I · The two hosts and the two lines of attack · 81 frames (reel frames 0-80)

- **Kind:** a big view. **In focus:** nobody (a big view). **Model:** CROWD_SHOTS S4 10.10-12.83 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/01-r01-i-the-two-hosts-and-the-two-lines-of.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/01-r01-plan.jpg` (top: the shot at its f5, f30, f55, f78; bottom: the model at the same moments: a big view that turns on every frame, nobody readable; the hosts read as blocks)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t001333.jpg` (f40: the middle of the turn)
- **Model frames:** `outputs/references/skill-tests/CROWD_SHOTS/frames30/t010200.jpg`, `outputs/references/skill-tests/CROWD_SHOTS/frames30/t011100.jpg`, `outputs/references/skill-tests/CROWD_SHOTS/frames30/t012000.jpg`, `outputs/references/skill-tests/CROWD_SHOTS/frames30/t012733.jpg`

| Line | Done when |
| --- | --- |
| R01-1 | The picture moves on every frame, with no ease at either end. |
| R01-2 | The two hosts read as blocks across the snow: blue on the left and near, brown on the right and far, the horse troops of each side on the near right of its foot. |
| R01-3 | Nobody can be read: no face, no head larger than a fingernail on the full-size frame (12 px or less). |
| R01-4 | Frame 0 is a picture, not black. |

### R02 · I · The order · 60 frames (reel frames 81-140)

- **Kind:** five filling the frame, an order. **In focus:** HALDOR (mounted) and his four guards QF1-QF4. **Model:** CROWD_SHOTS S3 (the sword up) and BODY_ACTING S3 (the levelled order, the answers).
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/02-r02-i-the-order.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/02-r02-order.jpg` (top: the shot at its f16, f20, f47, f56; bottom: the model at the same moments: the wind-up, the sword straight up whole in the frame, the levelled arm dead straight, the answers on their own frames)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t003367.jpg` (f20: the order: the sword straight up)
- **Model frames:** `outputs/references/skill-tests/CROWD_SHOTS/frames30/t008033.jpg`, `outputs/references/skill-tests/CROWD_SHOTS/frames30/t008300.jpg`, `outputs/references/skill-tests/BODY_ACTING/frames30/t009333.jpg`, `outputs/references/skill-tests/BODY_ACTING/frames30/t009667.jpg`

| Line | Done when |
| --- | --- |
| R02-1 | The whole raised sword, tip included, is inside the picture on f19-f31, and Haldor's forearm never crosses his face. |
| R02-2 | The sword goes from low to straight up in 3 frames (f15-f18), is held alive, then comes down and levels dead straight at the raiders (f45-f47) and holds. |
| R02-3 | The four guards answer on four different frames (f26, f30, f35, f41) and end in four different poses; no two are in one pose at any frame. |
| R02-4 | Five heads sharp, at three heights (the rider, two standing, two low), apart in the picture; the horse whole. |
| R02-5 | The block behind is soft; nobody in it can be read. |
| R02-6 | Five acting faces (eyes with whites, brows, a mouth), each changing on its own frame; every face lit (none black). |

### R03 · II · Loose! · 42 frames (reel frames 141-182)

- **Kind:** a rank ordered and loosing. **In focus:** the captain CAP and four archers AR1-AR4. **Model:** ARCHERY S3 order 13.53-14.93 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/03-r03-ii-loose.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/03-r03-firstvolley.jpg` (top: the shot at its f8, f13, f21, f30; bottom: the model at the same moments: full draws held before the order, the captain's arm coming down, releases in a ripple, the follow-through)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t005400.jpg` (f21: the releases)
- **Model frames:** `outputs/references/skill-tests/ARCHERY/frames30/t013700.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t014000.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t014333.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t014700.jpg`

| Line | Done when |
| --- | --- |
| R03-1 | Nothing leaves a bow before f12; the captain's arm comes down at f11-f14. |
| R03-2 | Four releases on four different frames, each in one frame: the string hand back past the ear, the bow tipped forward, the arrow a length out and a streak. |
| R03-3 | Every bow upright in its fist, the string through the drawing fingers, the arrow on the string until its release; the bow arm straight at the full draw. |
| R03-4 | The arrows leave 38 degrees or more above level, fast (a streak, not a drifting stick). |
| R03-5 | Five sharp, five acting faces, none cut by the frame's edge at his release; no string hand across a face. |
| R03-6 | The rank behind is a soft band, its men at their own moments, never one pose. |

### R04 · II · It comes down on their line · 48 frames (reel frames 183-230)

- **Kind:** a volley onto boards. **In focus:** five raiders RF5-RF9 under their boards. **Model:** ARCHERY S4 rain 15.63-17.43 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/04-r04-ii-it-comes-down-on-their-line.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/04-r04-volleylands.jpg` (top: the shot at its f12, f21, f30, f45; bottom: the model at the same moments: boards over the heads, shafts IN the boards and the snow, steep and fast; the struck man down where he stood)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t007100.jpg` (f30: RF5 struck, shafts in the boards)
- **Model frames:** `outputs/references/skill-tests/ARCHERY/frames30/t015800.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t016100.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t016633.jpg`, `outputs/references/skill-tests/ARCHERY/frames30/t017300.jpg`

| Line | Done when |
| --- | --- |
| R04-1 | From f16 every board is over its man's head, level or tipped up toward the arrows; none below a shoulder. |
| R04-2 | The arrows come down steep (40 degrees or more below level) and fast (streaks), from the upper left. |
| R04-3 | On f45 six or more shafts stand IN boards and three or more in the snow; none floats short of a board or passes through one; each shaft rides its board through the jolts. |
| R04-4 | The shaft is seen in RF5's chest from f26, and it stays there as he folds. |
| R04-5 | RF5 goes down where he stood, with no frame in the air, and does not move again. |
| R04-6 | Each neighbour answers on his own frame and in his own way (a head turned, a crouch, a step back, a shout); no calm face after f26. |
| R04-7 | The four standing are sharp on every frame; three or more faces read beside and under the boards. |

### R05 · II · A blade ridden into a board · 18 frames (reel frames 231-248)

- **Kind:** a blow from the saddle into a board. **In focus:** the two champions. **Model:** HORSE_RIDING S10 pass6 53.13-53.93 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/05-r05-ii-a-blade-ridden-into-a-board.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/05-r05-champpass.jpg` (top: the shot at its f2, f7, f10, f16; bottom: the model at the same moments: the approach, the blade laid ACROSS the board on the contact frame, the rebound, the raider going back)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t007933.jpg` (f7: the blade on the board)
- **Model frames:** `outputs/references/skill-tests/HORSE_RIDING/frames30/t053300.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t053567.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t053667.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t053867.jpg`

| Line | Done when |
| --- | --- |
| R05-1 | On the blow's frame (f7) the blade lies ACROSS the board's face with its middle (never its point first), into it 0 to 3 cm, the board's face toward the lens. |
| R05-2 | The raider's head and face are in the picture on the blow's frame, and his face reads (three-quarter at worst). |
| R05-3 | The horses pass apart (a gap between them); no horse passes through the other. |
| R05-4 | From f8 the blade rebounds up and the raider starts back out of his saddle. |
| R05-5 | Both riders sharp when in the picture; both faces acting (strain, shock). |

### R06 · II · Back over the croup; his horse runs on · 30 frames (reel frames 249-278)

- **Kind:** a fall from the saddle. **In focus:** the fallen raider champion. **Model:** HORSE_RIDING S10 fall6 53.93-55.43 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/06-r06-ii-back-over-the-croup-his-horse-run.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/06-r06-champfall.jpg` (top: the shot at its f2, f10, f20, f29; bottom: the model at the same moments: in the air behind the horse, the landing, the slide, still; the horse gone)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t008700.jpg` (f12: he has landed)
- **Model frames:** `outputs/references/skill-tests/HORSE_RIDING/frames30/t054000.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t054433.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t054867.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t055300.jpg`

| Line | Done when |
| --- | --- |
| R06-1 | He goes back over his horse's croup (a heavy blow on a board may throw a rider) and lands on his back clear of every hoof. |
| R06-2 | He slides, then lies still from about f23 and does not rise. |
| R06-3 | His horse runs on at the gallop, its saddle empty; it never slows. |
| R06-4 | He is sharp from the landing on; the block beyond him is soft. |
| R06-5 | His face shows the blow (pain), never calm. |

### R07 · II · The hammer charges · 27 frames (reel frames 279-305)

- **Kind:** riders at the lens. **In focus:** four riders of the front rank. **Model:** HORSE_RIDING S9 ahead4 46.33-47.53 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/07-r07-ii-the-hammer-charges.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/07-r07-hammercharge.jpg` (top: the shot at its f2, f9, f17, f25; bottom: the model at the same moments: low ahead of the front rank, every horse galloping, nobody in step, whole horses)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t009733.jpg` (f13: the middle of the gallop)
- **Model frames:** `outputs/references/skill-tests/HORSE_RIDING/frames30/t046400.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t046667.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t047000.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t047400.jpg`

| Line | Done when |
| --- | --- |
| R07-1 | Every horse gallops (the hinds, the fores, then frames in the air), none in step with its neighbour. |
| R07-2 | Four horses whole in the picture, no muzzle or croup cut by an edge; snow thrown from the hooves. |
| R07-3 | Four riders readable and sharp, each doing his own thing (a sword levelled, a rider low on the neck, a sword at the shoulder, a head turning), four acting faces. |
| R07-4 | The lens travels with them low and ahead, giving ground slower than they come: they grow. |
| R07-5 | Behind them only soft riders; nobody else can be read. |

### R08 · III · A diagonal on an upright blade · 16 frames (reel frames 306-321)

- **Kind:** a sword exchange in a two-shot. **In focus:** the two duellists. **Model:** SWORD_FIGHT S3 clashA 6.27-6.83 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/08-r08-iii-a-diagonal-on-an-upright-blade.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/08-r08-f1a.jpg` (top: the shot at its f4, f9, f12, f15; bottom: the model at the same moments: the wind-up, the strike, the contact at the middles of the blades, edge first, the follow-through)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t010600.jpg` (f12: the blades meet)
- **Model frames:** `outputs/references/skill-tests/SWORD_FIGHT/frames30/t006400.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t006567.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t006667.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t006767.jpg`

| Line | Done when |
| --- | --- |
| R08-1 | The two blades meet at their middles on f12, edge first, with sparks where they meet; no freeze. |
| R08-2 | The cut is a swing that goes on through (not a thrust, not a point), and the parry is an upright blade. |
| R08-3 | Both fighters sharp, a sword's reach apart, feet set, faces acting. |
| R08-4 | At the level of the sword-fight test's frames beside it (the parity sheet). |

### R09 · III · His cut across the board · 20 frames (reel frames 322-341)

- **Kind:** a cut on a board. **In focus:** the two duellists. **Model:** SWORD_FIGHT S6 block 11.20-12.00 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/09-r09-iii-his-cut-across-the-board.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/09-r09-f2a.jpg` (top: the shot at its f2, f8, f12, f18; bottom: the model at the same moments: the whip in, the wind-up, the blade ACROSS the board's face seen 40-60 degrees off it, the skid back)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t011133.jpg` (f12: the blade across the board)
- **Model frames:** `outputs/references/skill-tests/SWORD_FIGHT/frames30/t011300.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t011533.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t011667.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t011867.jpg`

| Line | Done when |
| --- | --- |
| R09-1 | On f12 the blade lies ACROSS the board's face (its middle on the face, its point past the edge), seen 40-60 degrees off the face, never edge-on and never hidden by the cutter's back. |
| R09-2 | Chips fly; Balin is driven back a step on his feet (not thrown). |
| R09-3 | The whole raised sword is in the picture through the wind-up. |
| R09-4 | Both sharp, both faces acting; the battle behind soft. |

### R10 · III · The cut across his chest; slow: he goes down · 36 frames (reel frames 342-377)

- **Kind:** the blow that decides, in slow motion. **In focus:** the two duellists. **Model:** SWORD_FIGHT S10 cut5, slow5 22.17-23.41 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/10-r10-iii-the-cut-across-his-chest-slow-he.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/10-r10-f3b-f3c.jpg` (top: the shot at its f7, f13, f27, f33; bottom: the model at the same moments: the cut through his chest, the sword leaving his hand in slow motion, the step back with no air under him, flat on his back)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t011633.jpg` (f7: the cut across his chest)
- **Model frames:** `outputs/references/skill-tests/SWORD_FIGHT/frames30/t022400.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t022600.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t023067.jpg`, `outputs/references/skill-tests/SWORD_FIGHT/frames30/t023267.jpg`

| Line | Done when |
| --- | --- |
| R10-1 | The long blade crosses his chest with its middle on f7 and goes on through; nobody is thrown. |
| R10-2 | From f8 the picture is in slow motion (a fifth) for about half a second, never frozen. |
| R10-3 | His sword leaves his hand and falls; he steps back with no frame in the air and goes down on his back where he stood, and does not rise. |
| R10-4 | The winner stays on his feet, his blade carried through; both sharp; both faces acting (the struck man's shock and pain from the frame after the cut). |

### R11 · IV · The cut from the saddle · 45 frames (reel frames 378-422)

- **Kind:** a cut from the saddle among his men. **In focus:** the struck man, the two beside him, the rider. **Model:** HORSE_RIDING S12 cut5 64.33-65.73 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/11-r11-iv-the-cut-from-the-saddle.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/11-r11-saddlecut.jpg` (top: the shot at its f8, f16, f26, f40; bottom: the model at the same moments: the rider leaning out, the blade's middle on his helmet with his face in the picture, he drops where he stands, the others answer)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t013133.jpg` (f16: the cut from the saddle)
- **Model frames:** `outputs/references/skill-tests/HORSE_RIDING/frames30/t064633.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t064900.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t065233.jpg`, `outputs/references/skill-tests/HORSE_RIDING/frames30/t065600.jpg`

| Line | Done when |
| --- | --- |
| R11-1 | The blade meets the man with its middle, down onto his helmet or shoulder, and goes on through. |
| R11-2 | The rider's blade and the man's face are both in the picture on f16. |
| R11-3 | He goes down where he stood, with no frame in the air, and stays down. |
| R11-4 | The rider leans out of his saddle into the cut; the horse passes beside the man, never between him and the lens. |
| R11-5 | Three on foot and the rider readable at the cut, sharp; the two beside him answer, each his own way; the rank a soft band behind (not empty snow). |

### R12 · IV · Haldor · 78 frames (reel frames 423-500)

- **Kind:** a face at the end. **In focus:** HALDOR (mounted) and his four guards. **Model:** CAMERA_SHOTS S14 26.63-28.63 s.
- **Shot sheet:** `outputs/build-trials/<arm>/frames/shots/12-r12-iv-haldor.jpg`
- **Parity sheet:** `outputs/build-trials/<arm>/parity/12-r12-haldorend.jpg` (top: the shot at its f10, f20, f48, f72; bottom: the model at the same moments: a tilted close shot pushing in; the face changes twice with the head; it ends on a picture, not black)
- **Full-size frame:** `outputs/build-trials/<arm>/frames/frames30/t016100.jpg` (f60: his calm face)
- **Model frames:** `outputs/references/skill-tests/CAMERA_SHOTS/frames30/t026800.jpg`, `outputs/references/skill-tests/CAMERA_SHOTS/frames30/t027033.jpg`, `outputs/references/skill-tests/CAMERA_SHOTS/frames30/t027800.jpg`, `outputs/references/skill-tests/CAMERA_SHOTS/frames30/t028433.jpg`

| Line | Done when |
| --- | --- |
| R12-1 | His face changes twice (fury to set to calm), each change with his head; it ends on his calm face, still pushing in. |
| R12-2 | His head turns from the rout (south-east) to over the field (east) while his face stays readable to the lens. |
| R12-3 | The four guards come up at a jog and stop on four different frames, then do four different things. |
| R12-4 | The horse stands alive (its head moves); his sword comes down to hang at his side. |
| R12-5 | Five sharp; the line behind soft; nothing in the frame still for more than 8 frames; the last frame is a picture. |

## 6. Checklist before you write the file

- Every one of R01-R12 has a score, its lines, its rule ids and a note.
- Every rule id is from section 3, or `other:...`.
- You named a frame for every line not met and every rule broken.
- You did not read anything but this file and the images it names.
