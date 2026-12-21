# Clip 12 · Selene laughs · ANNOTATED STORY (round 03, the re-make)

*(Claude, 2026-12-07, 22:13 on: the user's order "re-make clip 12 ... it doesn't look like wolves are chasing piglin but just
they running together; the ravager has really weird posture; Florin doesn't look like to be chased by the wolf and his
face doesn't show fear; etc. ... the right camera shots ... reasonable, funny, dramatic and go well with the story text".
This file replaces Codex's 1.7 KB table of round 02. The plan is written before the code and kept in step with it.)*

## 0. Header

- Beats V.15-V.21 of `STORY.md` (this folder), unchanged. Clip 12 of 21, 45.0 s, 1350 frames at 30 fps, one place: the
  plain, the moat and the gatehouse of the Citadel's south gate, at dawn.
- Before: clip 11 ends on `morningCardio`, the emperor raising his cup (its last 0.72 s hold no meaningful sound).
- After: clip 13 opens with VI.1 "Night" (`summit`; its first voice `n-again` at 0.11 s).
- No fade at either seam (`fadeIn: 0, fadeOut: 0`).

## 1. Read-first rules

- Every chase reads as a chase: the hunted in front, flat out, looking back; the hunter behind, the gap closing, a lunge.
  Never two kinds side by side at one pace (the user's B-32 note).
- Every beast in its own gait and on its own feet: the ravager never rolls over and never shows its legs in the air.
- Fear shows on the face and the body: eyes wide, brows up and in, mouth open, leaning back, quick steps.
- Arms stay at rest unless the story names what the hands do (the user, 2026-12-07; `film/README.md` guideline 17).
  Kept: Florin "windmills his arms" (V.15); the emperor "points at Vesper" (V.17); servants "carry out a chest ... and set
  it at his feet" (V.17); Selene "bent over the parapet" and Bram on the wall, hands resting on the parapet's top, still.
- Every move over the ground is walked, never slid, and nobody turns on the spot without steps (the user, 2026-12-08;
  `film/README.md` guideline 2): Florin's retreat, his walk onto the bank and his squelch walk, and the servants with
  the chest go by routes and the gait (`cineGait.js`); the wolves, the ravager and the frog by their own gaits; the
  army copies step at the army skill's cadence and stride for their speed (`cineArmyBattle.js` `cadence`, `strideOf`).
  Standing figures (the emperor, Vesper, Selene, Florin at first, Ignis, the piglins before the bolt) keep their feet
  planted and turn from the hips and the neck (`twist`, `headYaw`). In the water Florin is not on the ground.
- No more than five people or beasts in focus; ranks soft behind them. Nobody through anybody, nothing inside a block,
  no lens inside a block, no speaker from behind.
- Every shot moves (a push, a truck, a crane); the big views about 2.7 s, the gags 0.8-1.4 s, the lines as long as the line.
- Faces lit: the sun is low in the south-east (bearing about 125 degrees). The court faces south and is lit; lenses for
  the court hang outside the parapet (z > 78, y 15.2-16.2) and look north.

## 2. Decisions and interpretations

- **The chase (V.15, user note 1).** Three of Jin's piglins bolt from the press, two of Yan's loose wolves come in from the
  east after them along the open grass between the moat and the ranks, and the piglins run a squealing loop in front of
  Jin (an oval 8.8 m by 4 m, clear of the ranks by 1.7 m and of the moat by 3 m). The wolves are 3.4 m behind at the start
  of `chase` and 1.9 m behind when the lead wolf lunges at the last piglin's heel (`snap`, E.SNAP); the piglin leaps
  and the jaws close on air. The piglins look back over their shoulders, mouths open, arms at rest (the run's own swing).
- **The squash (user note 2).** The ravager is Qin's, the frog Chu's. A third wolf, head low, snarls at the ravager from
  the east; the ravager backs away west on its four legs (its own walk, played backwards) and its last step with the near
  hind hoof comes down on the frog at SQUASH: the frog is pressed flat under the hoof, bulging out on both sides. (The
  game's ravager never sits, so it does not sit here: Gemini G-01, B-32; the sit's folded hind leg rose through its back.)
  The ravager stands on the frog a beat, then lumbers off east; the frog peels itself up off the grass, wobbles, dazed, and croaks.
- **Florin (user note 3).** A fourth wolf stalks him from the south, head low, snarling. He backs north toward the moat in
  his nightshirt and one shoe, arms at rest, leaning back, eyes wide, mouth open (`fear`, amount 1). His heels find the
  edge; he teeters and windmills; he goes over backwards and in headfirst on the narrator's "into the moat"; his legs
  stick up out of the water, the bare foot and the one shoe kicking.
- **Selene's laugh.** A snort she tries to swallow (lips pressed, shoulders jumping), a second, then it breaks: she gets up,
  bends over the parapet with both hands on it and laughs helplessly, tears running. The emperor beside her stares, then
  lights up.
- **The emperor.** "Ha-HA!" with a hop (arms at rest, the cup in his right hand), "She laughed!", then he turns and points
  at Vesper with his left hand on "Chancellor Vesper". Young Aurelian's voice (Achird) for both takes: the old `k-laughed`
  was in another voice (see BUILD.md).
- **Vesper and the chest.** He bows low; his monocle flashes as he comes up. Two servants carry the chest from the east end
  of the walk and set it down at his feet: the lid open, the emeralds rattle, he leans to it, smiling (no hands).
- **The lords.** Each faces his own lens, lit, sharp, with his own people soft behind him. Ignis stands still, his
  crossbowmen behind him. Aaron sits his wolf, the wolf panting, snow melting on his shoulders, his breath steaming.
  Vira sits in a boat in the moat, smiling, her eyes cold.
- **The leaving (V.20-V.21).** Behind Vira, during her line, Florin wades out of the moat (arms at rest); then he spits, and squelches off east after Qi's men in his one
  shoe; the five armies turn and file away south and outward, seen wide from above the gate; the emperor is still
  laughing; Selene has stopped and watches the armies' backs; Bram on the wall watches them go. The chapter card VI comes
  up over Bram.
- **Changes to the beats:** none. Story text unchanged; the line `aaron-snow` is the changed C3 line, newly recorded.

## 3. Globals

### 3.1 Film
45.0 s, 1350 frames, 30 fps, 16:9, `noTitle`, `noEndCard`, English subtitles with the Chinese below.

### 3.2 The place
The citadel set of clip 11 (`K.buildWorld({ places: ['citadel'], gameLand: true })`), in citadel coordinates: +x east,
+z south, ground y 4. Gatehouse walk x 25..33, z 76..77, floor 14; parapet z 78, top 15; wall face z 79; moat water
z 80-83, surface 3.89, bed 2.0; bridge x 26..32; grass from z 83; ranks from z 91.75 (rows 1.39 apart, 6 files 1.16 m
apart) at HOST_X = 5.8 (Jin), 15.1 (Qin), 24 (Chu), 35.4 (Qi), 44.6 (Yan). Set edits: the walk cleared at x 25..32 and
43..46; reeds out at x 17..21, z 83..85 (Florin's way in and out); plants cleared at x -1..23, z 83..90 (feet and the frog
readable from the low lenses).

### 3.3 The light
Codex's DAWN (sun [.815, .19, .570], warm, exposure 1.03), `K.gameLook` (render distance 11, sunrise direction),
`K.applyLight(stage, DAWN, 'citadel')`. Kept.

### 3.4 The clocks (`E`, clip seconds; the sounds read these)
| Mark | s | What |
| --- | --- | --- |
| CHAOS | .35 | `n-chaos` starts ("Pandemonium" .60; "Wolves chased" 3.76-4.95; "piglins" 5.12-5.80; "flattened" 6.55-7.05; "Florin" 8.90; "head-first" 10.00-11.28; "moat" 11.75-12.30) |
| BOLT | 2.30 | the piglins bolt |
| SNAP | 4.95 | the lead wolf lunges at the last piglin's heel; the piglin leaps |
| BACK | 6.20 | the ravager starts backing |
| SQUASH | 6.72 | the near hind hoof comes down on the frog (the backing is timed so that its last step lands here) |
| RISE | 7.32 | the ravager gets up |
| PEEL | 7.62 | the frog peels up |
| CROAK | 8.10 | the frog croaks |
| SNARL | 8.55 | the wolf snarls at Florin |
| EDGE | 9.80 | Florin's heels at the edge |
| TIP | 11.05 | he goes over |
| SPLASH | 11.80 | head first into the water |
| SNORT | 12.95 (n-chaos must end .12 s before it) | `s-laugh-3` (snorts 12.85-13.76, giggle 14.18-15.01, the laugh 15.15-16.12) |
| UP | 14.12 | Selene gets up to the parapet |
| WHOOP | 16.40 | "Ha-HA!" (16.63-17.33) |
| PRAISE | 17.45 | `k-laughed-2` ("She laughed" 17.49-18.26, "Chancellor Vesper" 18.45-19.95, "pay the thousand emeralds" 20.20-21.95) |
| POINT | 18.40 | the emperor points at Vesper |
| BOW | 19.05 | Vesper bows; the glint at 19.55 |
| CHEST | 21.35 | the chest set down |
| IGNIS | 22.45 | `ignis-cold` (22.57-26.03) |
| AARON | 26.55 | `aaron-snow-2` (26.82-27.86, 28.26-29.23, 30.48-31.29) |
| VIRA | 31.80 | `vira-remember` (31.82-34.18) |
| CLIMB | 31.90 | Florin wades out behind Vira (V.20); SLOSH 32.02 |
| SPIT | 34.75 | he spits (`florin-splutter` from .55 s) |
| LEAVE | 36.60 | the armies turn |
| CACKLE | 40.00 | `k-cackle` (40.31-42.63) |
| CARD | 43.00 | the chapter card VI |

### 3.5 The routes
- Piglins: one path of arc length s: in from (13.5, 86) west along z 86 to the loop's north point (5.6, 86), then round
  the oval centre (5.6, 88), radii 4.4 x 2.0, west on the north side (counter-clockwise from above). 5 m/s from BOLT.
  The three run at s, s + .9 and s + 1.7, side offsets -.35, +.45, -.1.
- Wolves A and B: the same path, behind the last piglin by the gap 3.4 m at 3.20, 1.9 m at SNAP (A lunges to 1.55),
  2.5 m after; B 2.2 m behind A. Before the path they run in from x 30 along z 86.4 from t 0.
- Ravager (size 1): faces east; backs from x 15.0 to 13.2 (z 86.7) from BACK; sits at 13.2; gets up at RISE and walks
  east. Frog (size 1.2) at the rump, facing south. Wolf C stalks from x 19.5 to 17.4 and runs off south-east at SQUASH.
- Florin: stands at (19.6, 85.7) facing south; backs north (`back: true`) to (19.56, 83.32) by EDGE; teeters; falls.
  Wolf D from (20.4, 89.4) to (19.75, 85.9), facing north, head low.
- Aaron's wolf (size 2.4) stands at (42.6, 88.6) facing the gatehouse; George and Tusker ride about in the opening.

### 3.6 The cast
Emperor, Selene (Maren's circlet), Vesper, Bram, Florin (nightshirt, bare left foot), Ignis, Aaron, Vira, George,
Tusker, three piglin brutes (Jin), two servants; the five rank templates (24 each); five wolves, a ravager, a frog, a
horse, a hoglin, a boat.

### 3.7 Faces
Every face is `faceScript`'s (the critic's round, S-4: no per-frame override). Florin `fear` 1 from SNARL looking at the
wolf; `pain` .6 from CLIMB looking ahead up the bank (the look at the wolf no longer carries into the climb). Selene
`calm`; the snort, twice, as a declared pose beat (joy with the mouth shut and the eyes squeezed: the laugh held in);
the laugh at UP + .25 as a declared pose beat (joy with the mouth wide and tears .9: the channels joy lacks); `joy` .5
from 21.0; `calm` .6 at 36.6. The emperor reacts `surprise` 0.15 s into `s-laugh-3` (`react`, looking at her),
`joy` 1 from 15.2; the whoop and the cackle (39.5) as declared pose beats. Vesper `joy` .55 at the point, .85 at
the chest. Ignis `fury`, Aaron `groggy`, Vira `contempt` on their lines; Vira's cold smile after hers (contempt with a
closed smile). Bram `resolve` .65. The piglins' faces are still set by hand (`face.set`; they are not in the script).
### 3.8 Set pieces the clip draws (each an invention)
The chase oval and the heel snap; the ravager's sit on the frog (the rump's height sets the frog's); Florin's backward
headfirst fall and legs-up; Selene's laugh over the parapet with tears; the monocle glint; the emerald chest; Aaron's snow
and breath; the boat; the drip and squelch walk.

### 3.9 Focus: who may be read
chase: 3 piglins + wolf A + wolf B (5); snap: the last piglin, wolf A; squash: ravager, frog; Florin: Florin alone (S1: the wolf near and soft); court: at most 3;
lords: one each; leaving: none (the big view).

**The lens (the user, 2026-12-08, B-36; `CAMERA_SHOTS.md` §15, §18, §21).** No painted blur (`backgroundBlur` is gone).
Each shot has ONE lens, fixed for the whole shot (no breathing): focused where the nearest and farthest of its subjects
are equally soft on its middle frame (a point in the world; metres along the lens for the chase and the snap, whose lens
travels with the runners), on the front of each face at eye height and the head's middle, and stopped down until every
subject is sharp (0.6 px of blur radius at 1080 lines or less) on five frames spread over the shot (`shotLens` in
`clip12.js`; its numbers in `pilot.debug.lens` and in round 03's `BUILD.md`). What stands behind softens only as
far as that lens gives. The big views (breakLoose, circle, armiesLeave) are f/8, focused on their middle.

### 3.10 The draw budget
Ranks only where seen (`crowds(t, groups)` per shot), beasts only in their shots (`present`, hidden by `reset`).

### 3.11 Words on screen and the lines
Subtitles for the six lines; the chapter card "VI · Again, and Again / 六 · 一而再，再而三" from CARD to the end.

## 4. The shot list

| # | Shot | s | Size, lens | What | Done when |
| --- | --- | --- | --- | --- | --- |
| 1 | breakLoose | 0-2.70 | big view over the hosts, turning (CROWD S4: 2.7 s or less, nobody readable), fov 43 | the ranks mill, banners toss, two wolves streak west along the grass, George and Tusker wheel about, the piglins bolt | the ranks move, the wolves read as running, nothing static |
| 2 | chase | 2.70-4.50 | `travelCam` beside the runners (S7), lens south of them, fov 46 | piglins flat out to screen right, looking back, mouths open; wolves behind, the gap closing | user note 1: it reads as a chase, the gap shrinks, ranks soft |
| 3 | snap | 4.50-5.30 | low, ahead and beside, fov 40 | the lead wolf lunges, the last piglin leaps, the jaws close on air | the lunge and the leap in one shot, nobody through anybody |
| 4 | circle | 5.30-5.90 | high over the oval, turning, fov 44 | the squealing loop seen whole, the wolves behind | a loop, not a line |
| 5 | squash | 5.90-7.20 | side view from the south, a little above, push in, fov 46: frog, rump and wolf above the subtitles | wolf C snarls, the ravager backs, sits on the frog, a jolt | user note 2: four legs, its own walk back, haunches on the frog, front legs straight |
| 6 | pancake | 7.20-8.47 | very low on the frog from the north-west, fov 40 | the ravager's legs lumber off; the frog flat, peels up, wobbles, croaks | the frog flat then up, dazed |
| 7 | florinBacks | 8.47-9.80 | from the south-west, the wolf in the right foreground, push in, fov 33 | Florin backs away leaning back, arms at rest, terrified; the wolf snarling | user note 3: chased and afraid, face lit and sharp |
| 8 | teeter | 9.80-11.20 | side view from the east, low, fov 40 | heels at the edge, arms windmilling, the bare foot, the wolf's snout in | he teeters, the moat behind him |
| 9 | splash | 11.20-12.60 | from the bank, higher, fov 44 | over backwards, in headfirst, a big splash on "moat", legs up, one shoe | the splash on the word, legs up |
| 10 | snort | 12.60-14.10 | close-up, outside the parapet, push in, fov 30 | Selene's straight face; a snort; she presses her lips; a second | her face sharp, not cut by the frame |
| 11 | laughs | 14.10-16.30 | medium two-shot, fov 40 | she gets up, bends over the parapet laughing, tears; the emperor stares, lights up | helpless laughter on her face |
| 12 | whoop | 16.30-18.80 | medium, from below the parapet, fov 38 | "Ha-HA!" a hop, arms at rest; "She laughed!"; turns and points at Vesper | the whoop and the point read |
| 13 | vesperBows | 18.80-20.30 | medium close, fov 34 | Vesper bows low, monocle flash | the bow and the glint |
| 14 | chest | 20.30-22.30 | medium wide, fov 42 | two servants set the chest at his feet, gems rattle, he leans to it | the chest and the servants whole |
| 15 | ignis | 22.30-26.40 | close, push in, fov 30 | Ignis still, cold fury; crossbowmen soft behind | face lit and sharp, no wolf, no wall |
| 16 | aaron | 26.40-29.40 | medium, low three-quarter, fov 36 | Aaron on his panting wolf, snow on his shoulders, breath steam | the wolf panting, the snow |
| 17 | aaronClose | 29.40-31.60 | close, fov 30 | "For a laugh." flat, exhausted | his face |
| 18 | vira | 31.60-34.50 | close-medium from over the water, fov 34 | Vira in the boat, right, smile, cold eyes; behind her, left, Florin wades out of the moat (V.20), both sharp | her face lit, the boat read |
| 19 | climbOut | 34.50-37.50 | on the bank, following him, fov 44 | Florin on the bank dripping, spits, squelches off east after his men | the climb and the one shoe |
| 20 | armiesLeave | 37.50-40.20 | big view from the north-east, at the wall's height, slow crane up (the high view cost 819 draws) | the armies turn and file away; Florin small, squelching after Qi | movement on the roads |
| 21 | stillLaughing | 40.20-42.40 | two-shot from outside the parapet | the emperor still laughing; Selene quiet, unreadable, sharp in front | her face sharp, his laugh behind |
| 22 | bram | 42.40-45.00 | close-medium along the wall, push in | Bram watches them go; the emperor small and laughing far behind; the card | his face, the card |

## 5. One block per shot (what moves)

(Rewritten 2026-12-08 for the critic's round, B-38: every lens from the camera-shots skill. The calls are in
`clip12.js`, `CAMS`.)

- **breakLoose** · `orbitCam` round the hosts' middle (14, 4.5, 89), from the old view's place, turning 0.45 rad over
  2.7 s, fov 43. Ranks `breakUp`; the piglins bolt at BOLT.
- **chase** · `travelCam` on the runners' middle (the lead piglin and wolf A), side -1 (the lens south, between the
  loop and Jin's ranks), 5 m off, 0.7 m up, gaining 0.5 m/s, fov 46; the lens travels (focus in metres).
- **snap** · `framedShot` on the last piglin with wolf A in `also`, `shotKind('travel')` at size .55 from the front
  left, keys every 7 frames (ease off), the lens travelling with them.
- **circle** · `orbitCam` over the oval's middle, 12.5 m up, turning 0.5 rad, fov 50.
- **squash** · `framedShot` on [ravager, frog], `whole`, size .55, from its left (the north) at knee height, wolf C in
  `also` at the first key; `impactCam` at SQUASH (weight 3, `felt`: the kick, the shake, the punch-in).
- **pancake** · `framedShot` on the frog, size .45, ground height, from the front left.
- **florinBacks** · CAMERA S1's staging: `framedShot` on Florin (`twoShot` at size .9, eye height), from 40 degrees
  past the wolf's side of him, so the wolf is near and soft, Florin sharp behind (x .2).
- **teeter** · `framedShot` on Florin, `whole` (the windmilling arms inside), size .62, from his left, knee height.
- **splash** · `framedShot` on Florin, `whole`, size .5, from his left at chest height, the lens following him in.
- **snort** · `shotKind('closeUp')` on Selene from the front at eye height (above the parapet), headroom for her
  circlet (`crownAbove`), `pushIn` .08, an S11 `snapZoom` of 15% on the second snort.
- **court two-shots** (laughs, whoop, vesperBows, stillLaughing) · `twoShot` at eye height (above the parapet's line),
  margin .1, the emperor's crown tip in `also` (an empty node at the top of what his head wears: headroom alone gives
  way when two faces need the height), `pushIn` at 3% a second (faster pushes the outer faces out of a 2.5 s hold).
- **laughs** · `twoShot` on [Selene, the emperor, Vesper], keys at 14.25 and 15.45 (the bend), eye height.
- **whoop** · `twoShot` on [the emperor, Vesper], eye height (FACIAL S6).
- **vesperBows** · `twoShot` at size 1.15 on [the emperor, Vesper], from `bestSide` over the point and the bow.
- **chest** · `framedShot` on Vesper, size .55, from high in front ('high': over the parapet's line, so the chest is seen
  at his feet), the chest in `also`, the side from `bestSide` over the carry and the set-down with the servants as
  possible covers.
- **ignis**, **aaronClose** · `closeUp`, headroom for hood and helmet, `pushIn` .08.
- **aaron** · `framedShot` on Aaron, size 1, chest height, from the front left, the wolf's snout and a point 0.55 m below
  it in `also` (its open mouth above the subtitles).
- **vira** · `framedShot` on Vira, size .75, from her front (east) and above the boat's sides ('over'), the boat's
  corners in `also`, from 33.8 Florin too; `rackFocus` at f/2.4 from Vira to Florin 0.15 s after her line (12 frames).
- **climbOut** · `framedShot` on Florin following him, size .75, from the front left, keys every 0.9 s.
- **armiesLeave** · CROWD_SHOTS S10: each host a column (`makeUnit`, 4 ranks of 3) `marching` on its own road
  (`pathOf`, bent a little each its own way), the three middle columns (Qin, Chu's boatmen, Qi: the draw budget), the
  lens high off the roads, back toward the gate, looking at the columns' middle in mid-shot, craning up. S11-S12
  (`craneInto` down to Florin behind Qi's last rank) are not made: DELIVERY, "still short".
- **stillLaughing** · `twoShot` on [Selene, the emperor, Vesper], eye height.
- **bram** · `closeUp` at size 1.5 from the front left, headroom for his plume plus the card's band (the card now on
  the sky, band .06-.24).

The arms (B-34): the emperor's point is `pointArm` toward Vesper's chest in an `act` beat (at POINT + .2, held 36
frames, settling); Vesper's bow is an `act` beat from the waist (at BOW + .32, lean .95, held 8 frames).
Florin's climb (V.20): one route from the moat (z 82.25) to the bank's edge (83.1) and on (`squelch`), the gait's
steps, chest-deep until near the bank, then up onto it (his height by the square of the wade: in the water he is not on
the ground). The ravager backs and sits with no hoof lifted onto the frog (a planted hoof raised pushed its hip up
through its back: Gemini G-01). The emperor holds his cup only (the cast's sceptre hidden, as the other lords' hand
props). The wade is walked and checked: Florin is no longer marked airborne in the water (G-02). Selene's and Bram's
wrists rest 9 cm over the parapet's top (15.13, G-08). Florin's fear cancels the lords' bearing on his lids and brows
(`FEAR_WIDE`, a declared pose beat: eyes wide, G-07). After the set-down the servants step a metre back from the
chest, each away from it, out of the lens's line to Vesper (P-4, G-09). The wolves' collars a lighter slate (m13).

## 6. Data

### 6.1 The cut list
In `timeline.js` (frames): breakLoose 0, chase 81, snap 135, circle 159, squash 186, pancake 216, florinBacks 254,
teeter 294, splash 336, snort 378, laughs 423, whoop 489, vesperBows 564, chest 609, ignis 669, aaron 792, aaronClose 882,
vira 948, climbOut 1035, armiesLeave 1125, stillLaughing 1206, bram 1272; END 1350.

### 6.2 The lines (all takes new ids; the old takes stay on disk, unused)
| id | who | at | en | zh |
| --- | --- | --- | --- | --- |
| n-chaos | narrator | CHAOS | Pandemonium broke loose. Wolves chased piglins, a ravager flattened a frog, and Lord Florin tumbled headfirst into the moat! | 城门前彻底乱成一锅粥：雪狼追着猪灵满场跑，劫掠兽一脚踩扁了大青蛙，弗罗林领主一头栽进了护城河！ |
| s-laugh-3 | Selene | SNORT | Pff... hahahaha! | 噗……哈哈哈哈！ |
| k-laughed-2 | emperor | PRAISE | She laughed! Chancellor Vesper, pay the thousand emeralds! | 她笑了！虢石父，把那一千颗绿宝石拿来！ |
| ignis-cold | Ignis | IGNIS | He lit the war beacon... for a joke. | 他点燃战火……就为了博她一笑。 |
| aaron-snow-2 | Aaron | AARON | All night through the snow. For a laugh. | 冒着风雪跑了一整夜。就为了一个笑话。 |
| vira-remember | Vira | VIRA | I will remember this. | 这笔账，我记下了。 |

### 6.3 Sound, as data (meaningful sounds: story events on screen, voices)
| s | Sound | Take | Meaningful |
| --- | --- | --- | --- |
| .10, 1.3, 2.4 | soldiers' confused shouts, far (CROWD) | c12-shout-3, -1, -2 | yes |
| 0-12.6 | the host's murmur, the morning birds (bed) | sfx-host-murmur, sfx-cherry-birds | no |
| 2.3 | the piglins squeal as they bolt | sfx-c12-squeal | yes |
| 3.3 | the wolves bark and give chase | sfx-c12-wolves | yes |
| 4.95 | the snap, the piglin squeals | sfx-c12-snarl (short), sfx-c12-squeal | yes |
| 5.4 | the squealing loop | sfx-c12-squeal | yes |
| 6.25 | wolf C snarls at the ravager | sfx-c12-snarl | yes |
| 6.40 | the ravager grunts as it backs | sfx-c12-ravager | yes |
| 6.72 | the squash | sfx-c12-squash | yes |
| 8.10 | the dazed croak | sfx-c12-croak | yes |
| 8.55 | the wolf snarls at Florin | sfx-c12-snarl | yes |
| 9.95 | "Whoa, whoa, whoaaa!" (low, under the narrator) | florin-whoa | yes |
| 11.80 | the splash | sfx-c07-splash | yes |
| 12.85-16.12 | Selene's snort and laugh | s-laugh-3 (line) | yes |
| 16.40 | "Ha-HA!" | k-whoop (cut, .9 s) | yes |
| 21.35 | the chest set down, gems rattle | sfx-chest-drop, sfx-chest-coins | yes |
| 26.6-31.6 | the wolf panting | sfx-c12-pant | yes |
| 32.02 | Florin wades out of the water behind Vira (under her line, -9 dB) | sfx-c12-slosh | yes |
| 34.75 | he spits | florin-splutter (from .55) | yes |
| 35.7-38.3 | squelch, squelch (the one shoe) | sfx-c07-squelch | yes |
| 37.5 | the armies march off | sfx-procession-2 | yes |
| 40.00 | the emperor still laughing | k-cackle | yes |
| 43.85 | his laugh, far behind Bram, loud to the last frame (the slice from 1.32 s of the take, so it ends on a loud syllable: the seam into clip 13, silent end 0) | k-cackle (cut, 1.15 s, -13 dB) | yes |
| music | plucked strings for the gags (0-12.6); low strings under the lords (22.3-34.5); the main theme in a minor key, slow (34.5-45) | pulse, strings | no |

Silent start about .15 s (clip 11's end .72: 0.87 s at the seam); silent end about .7 s (clip 13's start about .2-.4:
under 1.1 s); the longest gap inside about 1.35 s (34.75 → 36.10).

### 6.4 To record (done before the plan; scored in `EP/sound/clip12/SOUND.md`)
aaron-snow-2, s-laugh-3 (s-laugh-2 unused: 7.9 s of giggles), k-whoop, k-laughed-2, k-cackle, florin-whoa,
florin-splutter, c12-shout-1..4; SFX takes sfx-c12-wolves, -squeal, -snarl, -ravager, -squash, -croak, -slosh, -pant
(sfx-c12-armies and -armies-2 scored 2 and 1: unused).

## 10. Inventions and risks

### 10.1 Inventions (rows in `clips/INVENTIONS.md`)
- The chase oval with the closing gap and the heel snap (the hunted ahead, looking back).
- (Cut in round 03, G-01: the ravager's sit. It now only backs in its own walk and treads on the frog.)
- Florin's backward headfirst fall about his centre of mass (the feet placed from it), legs up in the water.
- Selene's helpless laugh over the parapet, tears; the monocle glint; Aaron's breath and melting snow.

### 10.2 Risks, and what to do
- The ravager's knees fold backward over the frog: they stay above its flattened top (the probe
  `R/builder/probes/ravager-sit2.mjs`: knees .30 m up at the deepest sit).
- A wolf's snout in a piglin at the snap: the lunge stops 0.4 m behind the heel; `checkSolids` and the scout.
- Dense ride keys: if `ridePath` cannot follow the oval, sample the wolves along it by hand.
