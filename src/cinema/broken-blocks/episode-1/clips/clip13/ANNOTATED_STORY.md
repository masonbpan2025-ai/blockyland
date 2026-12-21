# Clip 13 · Again, and Again · ANNOTATED STORY

## Theater camera revision

The current 30.2-second cut frames both hosts from beyond the wall at 9.97–11.83. Their formations flank the empty road. From 11.83, track Florin and his pig up that road. The pig runs at about 4.6 blocks per second, with Florin leaning forward and holding the carrot ahead. Cut closer at 14.93 to see the pig follow it. The pig brakes over the final stretch and comes to rest at 17.36. The return ride and the existing sound marks keep their timing.

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater13/`.)*

*The Age of Broken Blocks*, episode 1, *Ashes of the Oath*, beats **VI.1-VI.5**. This is the plan a builder builds clip 13
from. It was written by `film/guides/CREATE_ANNOTATED_STORY.md` from:
- this folder's `STORY.md` (the user's approved words);
- the episode's `../BARS.md` (clip 13: "fewer each time — Florin alone on the pig with the carrot on a stick held as the
  game holds it (N-23); his face cross, not happy (N-24)") and `../NOTES.md` (N-02, N-04, N-06, N-08, N-10, N-12, N-19,
  N-20, N-23, N-24, N-26, N-29 bear on this clip; N-12, N-23 and N-29 were written about the old episode's chapter VI);
- what every clip shares, `../ANNOTATED_COMMON.md` (cited as **COMMON §n**);
- **clip 9's plan** (the summit: the tower, the platform, the ring, the basin's fire I-87, the pillar I-88, the chain
  I-89, `LIGHT_V` and the night rule), **clip 5's** (the peak's marks, the bench, `lampGlows` I-54), **clip 11's** (the
  gate at dawn: the walk, the parapet, the moat, the seats I-109, robes I-110, cups I-111, steam I-112, pot I-113,
  `HOSTS_AT_GATE` I-115, `LIGHT_DAWN` I-108), **clip 12's** (its last shot, E5: Bram on the south wall turning to the
  Great Beacon's peak, the fade 48.60-49.10), **clip 10's** (Florin's nightclothes, N-20, the bare foot I-102, the
  hoglin mount I-106), **clip 8's** (the torch I-80), **clip 7's** (Maren's circlet on Selene, U-64);
- round 01's delivery and review of clip 1 (`outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/round-01/`): faces blocked into the key's half with the
  ground's bounce; `side: 'face'` does nothing under `natural`; one action a moment; a payoff told as a two-shot and an
  insert; the draw budget; the Theater's depth-of-field cap of 24 px;
- clip 14's `../clip14/STORY.md` (the clip after: VII.1, Mordrek's camp in the ash at dusk).

## 0. Header

- **Written** 2026-12-03 by the planner of clips 13 and 14. **Nothing below was built or seen.**
- **Every number was measured in node, with no browser,** or it is marked **NEW** with the rule the builder settles it
  by on a still. The probes are in `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/clip13/`:
  - `plan.mjs`: the cut list, the four recorded lines on it (phrases from their envelopes), **every lens at both ends**
    (the nearest block, the cover within 2.2 m, each mark in the picture and whether a block hides it, head px);
  - `fix1.mjs`, `fix2.mjs`, `fix3.mjs`: the lenses `plan.mjs` found wanting, tried again (the values below are the last
    ones);
  - `eyeline.mjs`: from where Florin on the pig can see the walk (W-34);
  - `pig.mjs`: the game's pig as the ride kit builds it, its measures and its gaits;
  - `report.txt`: the output of all of them.
- **Never from the old episode** (NOTES B-01).
- **The code wins.** Where this plan and the engine, the cast or the sets disagree, the code wins, and the delivery says
  so.
- **Notation:** COMMON §2 (bearings clockwise from north, +x east, +z south; yaw = -bearing). **Numbering:** this clip
  takes **I-126 to I-131, U-117 to U-123, W-34 to W-35**; clip 14 continues from I-132, U-124, W-36.

| Where | What |
| --- | --- |
| Code | `src/cinema/broken-blocks/episode-1/clips/clip13.js` (new), additions to `clips/common.js` (§6.6) |
| Page | `broken-blocks-1-clip13.html` |
| Bundle | `theater_mode_clips/theater13/`, built `--in-place` |
| Voices | all four recorded (`n-again`, `n-fewer`, `florin-done`, `n-nobody-came`); none to record |
| Inventions | `clips/INVENTIONS.md`: rows I-126 to I-131 (§10.1) |

## 1. Read-first rules

1. **Fewer each time** (BARS): the second dawn half full, the third dawn one rider, the fourth night nobody. The
   **counts are on screen when the narrator says them** (STORY_CONSISTENCY): "a second time, and a third" is two
   lightings (A2-A3, then A4); "half the lords came" is the half-empty plain from the walk (B3); "only Florin, riding a
   pig" is the lone rider on the empty road (C1-C2).
2. **Florin on the pig**: the cast's nightclothes (`florinNight`, N-20) **mounted as the cast's `florinPig` is**, the
   game's pig (the ride kit's `createRideBeast({ kind: 'pig', size: 1.5 })`, saddled), **the game's `carrot_on_a_stick`
   in his left fist held as the game holds it** (out over the snout, the cast's pose), **nothing in his right hand**
   (N-23: the old film gave him "a weird looking weapon in his other hand"). **His face cross, then furious, never
   happy** (N-24).
3. **The light is the scene's own** (COMMON §6): `LIGHT_V` (clip 9) for the nights, with the night rule (N-12: mean ≥
   0.16, median ≤ 0.17, faces > 0.10 and not blue: frame a source, `expose`, exposure +0.1 up to 1.5); **the second dawn
   pale, the third overcast** (§3.3, I-126). `side: 'face'` does nothing under `natural`; faces are lit by where they
   turn and by the bounce. No rim (no source stands behind a figure in any shot; N-27's "weird glow").
4. **Pell gets no joy** (VI.1, N-29: the old film made him "suddenly become happy"): pressed lips at the lighting,
   sorrow at the end, no smile in any frame.
5. **One action a moment** (round 01): Florin's drop, the pig's stop and his look up each have their own time; the
   emperor's laugh and his cup's raise are two beats.
6. **The cocoa held as cocoa** (N-19): the cups upright in fists that turn with them; the cold cup in E2 has no steam.
7. **Lords look like lords** (N-02): `LORD_BEARING` for George and Florin; every human nose short (N-26); the cast as
   cast.html shows it (N-04 hair, §3.6).
8. **Banners clear of faces** (N-10): the Jin and Qi poles in their hosts' rear ranks (clip 11 §3.2).
9. **The gate is shut** (clip 7 W-19): `hangGateLeaves(scene, { open: false })` and its bar in every gate shot.
10. **The scene at its skill test's level** (§7): the pig ride beside HORSE_RIDING's ride (S4-S5), the faces beside
    FACIAL_ACTING S2-S4, the half plain beside CROWD_SHOTS S1.

## 2. Decisions and interpretations

| # | The story says | The plan does | Why |
| --- | --- | --- | --- |
| D1 | Clip 12 ends on Bram turning to the Great Beacon's peak, cold, at dawn, from 208 m (its E5) | **Clip 13 opens on the same peak from the same side** (south-east), at night, the card over its sky; `fadeIn: .5` | Clip 12 §11: "a match on the peak (clip 13's first lens looking at the tower from the south-east) would make the cut" |
| D2 | VI.1 "as in V.3, shorter": Pell lights the beacon "slowly, lips pressed tight" | **Pell already on the platform with the torch** (no climb); one close shot of the touch (clip 9 C4's lens), the catch, no grin | The climb was clip 9's; "shorter" |
| D3 | "and the beams leap out again" | **The Great pillar and the chain from clip 9's aerial (D3)**, the five towers waking in 1.25 s (`wakeChain` with this clip's own times) | The chain was seen once at length (clip 9); this time it is routine |
| D4 | "a second time, and a third" | **Two lightings on screen**: the second (A2-A3) and the third (A4: another night, clouds over the moon, the pillar leaping again over the hut's roof) | A list is a montage (STORY_CONSISTENCY) |
| D5 | VI.2 "Only half the plain fills ... On the gatehouse, the emperor laughs and raises his cup. Selene gives only a thin smile" | **B1** the half plain (silent), **B2** the emperor's laugh and raised cup and Selene's thin smile ("The second time,"), **B3** the plain again from the walk, the lords who came ("half the lords came.") | `n-fewer` has only 1.06 s between "came." and "The third time": the laugh cannot sit there; the laugh is motivated by the plain the viewer has just seen (N-29) |
| D6 | The second time "Florin with his mariners" (his look not given) | **Florin by day** (the cast's `florin`, blue and gold, teal hat), on foot at the head of his mariners | "in his nightshirt and nightcap **again**" in VI.3 says the second time he came dressed (U-122) |
| D7 | VI.3 "in his nightshirt and nightcap again, on a saddled pig" | **`florinNight`'s look on the pig** (I-127), both boots on (no bare foot: weeks later, the story does not repeat "one shoe") | cast.html's `florinPig` is in day clothes: the story wins over the cast page here (U-117, U-118) |
| D8 | "The pig trots after the carrot with great dignity" | **A trot at 1.8 m/s** (the ride kit picks a trot for the pig from 1.6 to 2.6 m/s, `pig.mjs`); the pig's head level and steady on the carrot; Florin upright, chin up, cross | The kit's gait from the route's speed |
| D9 | VI.4 "the pig stops under the gate. He looks up" | **The stop on the highway at (29.0, 4, 91.2)**, 8 m south of the moat's bank, under the gatehouse; the emperor and Vesper **lean on the parapet** to look down at him | From the bridge (z 81) or the bank the parapet hides the walk; from z ≥ 88 he sees heads leaning over it (`eyeline.mjs`, W-34) |
| D10 | "Selene has not even come out" | **Her seat empty, her lap robe folded on it** (clip 11 I-110), in D2's frame | An absence is shown by the place she should be |
| D11 | "He swings the carrot to the other side, the pig turns round after it, and he trots away without looking back" | **SWING** (the rod round to his left and back), **TURN** (the pig follows on a 1.2 m circle to the left), **AWAY** at 1.8 m/s south; his head forward throughout | Three actions, three times (round 01) |
| D12 | VI.5 "No army comes. The plain stays empty until morning. On the gatehouse the emperor waits alone with a cup that has gone cold. On the summit, Pell sits beside the fire" | **E1** the empty plain at night, the pillar standing beyond the gatehouse; **E2** the emperor alone on his seat, Selene's empty, the cold cup, the pillar behind him; **E3** Pell seated on the platform beside the basin's fire, looking at the roads; the clip fades on him | One night shown, its emptiness and its two watchers; "until morning" is the emperor's cold cup (U-121) |
| D13 | "the beacon fire's crackle far above" (AMBIENCE) | under E1-E2 the crackle is faint and far; under E3 it is near | The ambience follows the lens |
| D14 | Pell's look | **The cast's Pell** (no nightcap: clip 9's I-85 was for the night he was woken; here he is waiting for it) | Cast look stays (U-119) |
| D15 | "about 41 s" | **46.500 s, 1395 frames, 16 shots** (§4); the lines take 26.5 s | 13% over; §10.3 names what to cut |

## 3. Globals

### 3.1 Film

```js
export const story = {
  id: 'broken-blocks-1-clip13', title: 'Again, and Again', englishTitle: 'Again, and Again',
  noTitle: true, noEndCard: true, english: true, fadeIn: .5, fadeOut: .5,
  duration: 46.5, fps: 30, posterTime: 24.6, lines: LINES,   // poster: Florin on the pig, stopped under the gate (D1)
};
```

`createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' })`; `compactCast(cast, { rig, skipHidden: true })`
last (COMMON §5). **The world**: `buildWorld({ keep: { lenses: [...every lens below], far: 260 }, extra: CLIP9_EXTRA })`
(the summit's ladder and path, clip 9 §6.6); A3 sees every realm's tower from 120 m up (clip 9 D3: every chunk kept).
**Three places, four lights**: the summit (A, E3), the gate (B-E2), the aerial (A3). The far chunks are kept by the
lenses of the shot playing (clip 10's way, one `keep` per movement swapped at the cut; NEW if `buildWorld` cannot swap:
the union, `mergeLand` carrying it).

### 3.2 The field (clip 9 §3.2, clip 11 §3.2; `plan.mjs` here)

**The summit** (clip 9 §3.2): the tower x -85..-79, z -85..-79, **the platform at 44**; crenels on the edge cells at odd
coordinates (the east edge's gaps at z -84, -82, -80; the south edge's at x -84, -82, -80); **the iron ring** x -83..-81,
z -83..-81 (y 44, top 45); **the beacon** (-82, 45, -82); the basin's fire on the ring's eight cells (I-87).

| Who | Mark | Notes |
| --- | --- | --- |
| Pell lighting (A2) | **at the basin (-79.55, 44, -81.5)**, facing west (yaw π/2), the torch in R (clip 8's `heraldTorch`, lit) | clip 9's mark; head (-79.55, 45.82, -81.5) |
| Pell seated (E3) | **on the platform floor at (-79.6, 44, -79.6)**, the inner south-east corner cell, facing bearing 120 (yaw -2.09), knees up, forearms on them (I-130) | head NEW (-79.6, 45.2, -79.6): settle so his eyes clear the crenel (-79, 44, -79) whose top is 45 |

**The gate** (clip 11 §3.2): the walk x 25..33, z 76..77, floor 14; the parapet z 78, top 15; the moat z 80..83, surface
3.89; the bridge x 26..32, z 80..82; the bank's edge z 83.0; the south highway x 26..32 (cobble) z 83..126, lamp posts.

| Who | Mark | When |
| --- | --- | --- |
| Selene, seated | (26.4, 14, 76.6), head (26.4, 15.25, 76.55) | B2 only; **her seat empty with her robe folded on it in D2 and E2** (I-129) |
| The emperor, seated | (28.0, 14, 76.6), head (28.0, 15.3, 76.55) | B2, E2 |
| The emperor at the parapet | feet (28.0, 14, 77.55), forearms on its top, **head (28.0, 15.8, 78.2)** (NEW: the lean that clears the parapet's line, `eyeline.mjs`) | D2 |
| Vesper at the parapet | feet (29.5, 14, 77.55), head (29.5, 15.7, 78.15), the pot in L (I-113) | D2 |
| George on his white horse | (28.5, 4, 89.5), Jin's front | B1, B3 |
| Tusker on his hoglin | (31.8, 4, 89.6) (clip 10 I-106, size 1.25) | B1, B3 |
| Florin by day, on foot | **(39.0, 4, 88.6)**, at the head of Qi's mariners (NEW place) | B1, B3 |
| Florin on the pig | the highway's middle, x 29.0, northward; **the stop (29.0, 4, 91.2)** (§3.5) | C1-D4 |

**The hosts at the second dawn**: `hostsAtGate(stage, { only: ['jin', 'qi'] })` (clip 11 §6.5): Jin on the highway x
23..37, z 89.5 → 102; Qi x 40..56, z 89 → 100. **Qin's place (x -16..2), Yan's (x 3..14) and the moat (no boats) are
empty**: that is the picture of "half".

### 3.3 The light

| Movement | Light | Sources | Look |
| --- | --- | --- | --- |
| A1-A3, E1-E3 (nights) | **`LIGHT_V`** (clip 9 §3.3): the moon at bearing 110, 22° up, `MOON` | the torch; the basin's fire (I-87, `{ kind: 'fire', at: [-81.5, 46.0, -81.5], color: 0xffa040, intensity: 14 }`); the pillar's foot (I-88, `{ kind: 'lamp', at: [-81.5, 47.5, -81.5], color: 0xfff2c8, intensity: 16 }`); the moon `{ kind: 'moon', dir: MOON }`; at the gate the Citadel's lamps (`lampGlows`, clip 5 I-54) and the gatehouse lanterns (glows) | natural, night; `expose: true` where a source is in frame |
| A4 (the third night) | **`LIGHT_V_CLOUD`** (I-126): `LIGHT_V` with the moon behind cloud: the moon's intensity 1.5 → 0.9, the sky's `clouds` .4 → .85 (cloud `#1a2a50`), the zenith one step lighter `#0a1426` | the basin's fire, the pillar | natural, night, `expose` |
| B (the second dawn) | **`LIGHT_PALE`** (I-126) | the sun | natural |
| C-D (the third dawn) | **`LIGHT_GREY`** (I-126), from `NATURAL_TIMES.overcast` | none (no shadow worth the name) | natural |

```js
// I-126. All NEW: settle on stills of B2, C2, D3 (faces) and B1, C1 (the plain) against clip 11's LIGHT_DAWN stills.
export const LIGHT_PALE = { sun: [.892, .174, .416] /* bearing 115, 10° up */, sunColor: 0xffe8d0, sunI: 1.9,
  hemiSky: 0xb4c4dc, hemiGround: 0x8a7a66, hemiI: .85, top: 0x8aa2c8, horizon: 0xe8dccb, glow: 0xffeacc,
  fog: 0xdcd6cc, exposure: 1.05, focus: [24, 4, 84] };
export const LIGHT_GREY = { sun: [.75, .60, .28] /* behind the cloud, east-south-east */, sunColor: 0xece8e0, sunI: 1.3,
  hemiSky: 0xc6cad4, hemiGround: 0x84827a, hemiI: 1.05, top: 0x8e98a8, horizon: 0xbcc2cc, glow: 0xd0d4dc,
  fog: 0xb4bac6, exposure: 1.0, focus: [29, 4, 92] };   // NATURAL_TIMES.overcast's colours (cineLook.js line 233)
export const LIGHT_V_CLOUD = { ...LIGHT_V, moonI: .9, clouds: .85, top: 0x0a1426 };
SCENE_LIGHT.gatePale = { focus: [24, 4, 84], fogNear: 90, fogFar: 380, horizon: 0xe8dccb, shadow: 30 };
SCENE_LIGHT.gateGrey = { focus: [29, 4, 92], fogNear: 50, fogFar: 260, horizon: 0xbcc2cc, shadow: 24 };
const BOUNCE = { color: '#f2c8a8', intensity: .8, az: 20, el: -8 };      // round 01: the ground bounce on every close face
const BOUNCE_GREY = { color: '#d8d4cc', intensity: .6, az: 20, el: -8 }; // the overcast ground gives back grey
```

Settle rules: on the faces' stills the lit cheek's luma 112-150 and the shaded cheek's above 60 (FACIAL_ACTING "hot
cheek"); the third dawn **must read greyer than the second and the second paler than clip 11's** (the chapter's "the
dawns grow greyer each time"): the mean saturation of B1 below clip 11 D1's, of C1 below B1's.

**The faces and the light** (`fix2.mjs`: the flat cosine of a face with the sun or the moon; > 0.3 lit three-quarter):

| Face, turned to | Light | cos | So |
| --- | --- | --- | --- |
| the court seated, to the plain (180) | the pale sun (115) | 0.42 | lit; B2's lens south-east of them |
| the emperor turned to Selene (245) | | -0.63 | never: he laughs down at the plain, not at her |
| Selene to the plain (185) | | 0.34 | lit |
| George to Tusker (90); Florin to his men (140) | | 0.89 | lit (B3: George's head turns east to Tusker) |
| the lords to the gate (355) | | -0.49 | in shade: B3 sees them from above and small |
| everyone at the third dawn | overcast | (none) | the fill and the bounce carry the face: `BOUNCE_GREY` |
| the emperor alone, south (E2) | the moon (110) | 0.32 | lit three-quarter from his left; the lens south-east |
| Pell seated, bearing 120 (E3) | the moon | 0.91 | lit; the fire behind him (no rim drawn) |
| Pell at the basin, west (A2) | the moon | -0.87 | the torch (0.6 m) and then the fire (1 m) light it, as clip 9 C4 |

### 3.4 The clocks

One clock, the film's (30 fps). **The pig's route has its own clock τ that jumps at the C2/D1 cut** (τ = t to 23.80,
τ = t + 2.60 after it: an ellipsis of 4.7 m of road across a cut that turns the lens 110°; §3.5).

### 3.5 The routes (the ride kit's `ridePath`; never x and z by lerp)

| Who | Route | Speed, gait |
| --- | --- | --- |
| Florin's pig | **x 29.0 northward**: z 107.4 at τ 18.10 → 101.8 at 21.20 → 97.1 at 23.80 (C1-C2); after the jump z 92.4 at τ 26.40 (t 23.80); **DROP** t 24.00; slowing over 0.63 m, **stopped at (29.0, 91.2) at t 24.80**; standing to 32.60; **TURN** 32.60-33.60 to the left on a 1.2 m circle (the head first, following the carrot), **AWAY** south from 33.60 at 1.8 m/s (z 94.4 at 35.40) | 1.8 m/s, **a trot** (`pig.mjs`: stride 0.78 s, 1.25 m at 1.6 m/s; the walk below 1.6, the canter at 3.2); the turn at a walk (0.8 m/s) leaning in |
| Pell (A2) | none: at the basin; the reach (§5 A2) | |
| The hosts (B) | standing, with idles; George's horse and Tusker's hoglin standing (their heads and tails alive) | |

The pig is `createRideBeast({ kind: 'pig', name: 'pigFlorin', size: 1.5 })` (`cineRide.js` lines 1474-1483, 1505):
back 1.415 m, top of the head 1.5 m, 1.8 m long (`pig.mjs`); **saddled by the kit** (a leather seat: the game's
`pig_saddle` sheet is not in the project's assets, `cineRide.js` line 1481). Florin is seated by `createMount(pig,
florin, pose)` as the cast's `florinOnPig` does (`brokenCastIndexGemini4.js`).

### 3.6 The cast

| Who | Entry | Face | Holds | Where |
| --- | --- | --- | --- | --- |
| pell | `makeFigure('pell')` (the cast's, with its hair shell) | acting | the torch R (clip 8's `heraldTorch`, lit) in A1-A2; nothing in E3 | the summit |
| emperor | `C.emperor` | acting | **the cup** (the cast's `props.cup`, I-111) L; the sceptre hidden (he holds the cup in both hands in E2) | the walk |
| consort (Selene) | `C.consort` + Maren's circlet (clip 7 U-64) | acting | her cup (I-111) | B2 only |
| vesper | `C.vesper` | acting | the pot L (I-113) | D2 |
| florin (B) | `makeFigure('florin')`, the day look | acting, lord | as cast | on foot, Qi's front |
| **florinPigNight** (C-D) | **`florinNight`'s look on the pig** (I-127): `makeFigure('florinNight')`, then the cast's `florinOnPig` mounting (the carrot on a stick in L at the cast's length .98, the cast's reach for both arms) | acting, lord | **the game's `carrot_on_a_stick` L**; R empty, on his thigh | the pig |
| george | `C.george`, on the white horse as clip 11 (`createRideHorse`, white coat) | acting, lord | his staff | B |
| tusker | `C.tusker` on the hoglin (clip 10 I-106) | painted (COMMON C-1) | as cast | B |
| hosts | `HOSTS_AT_GATE` Jin and Qi only (clip 11 §6.5) | copies | | B |
| the pig | `createRideBeast({ kind: 'pig', size: 1.5 })` | the game's | | C-D |

### 3.7 Faces

`installActingFace` on every acting figure (COMMON §3.1); one `faceScript` with every line (§6.4). Tusker's painted face:
`D.expressions('tusker', [[10.6, 'stern']])`.

### 3.8 Effects and props (each NEW unless it is the game's, the cast's or the sets')

| Thing | Built from | When |
| --- | --- | --- |
| The torch (clip 8 I-80) | `heraldTorch`, lit, in Pell's R; the game's `flame` and `smoke` particles at its tip | A1-A2 |
| The basin's fire (I-87) and the pillar (I-88) | `basinFire(scene, ring, { from: [-81, 45, -82], t0 })`, `beaconBeam(scene, [-81.5, 46, -81.5], { t0, grow: .5 })` | **t0 6.20 (second)**: catches 6.20-6.70, beam 6.60-7.10; **A4 (third night): its own pair, t0 8.95** (the pillar grows 9.10-9.60, seen over the hut); E: lit from the start |
| The chain (I-89) | `wakeChain(scene, { qin: 7.10, jin: 7.40, chu: 7.75, yan: 8.05, qi: 8.35 })` (this clip's own times; clip 9 §6.6 takes a times object) | A3; every beam stands in E1 (`offset` so all are lit) |
| The cups (I-111), the steam (I-112) | the cast's cup; steam from the emperor's and Selene's cups in B2 only; **no steam in D2 or E2** (cold) | B2, D2, E2 |
| The pot (I-113) | `cocoaPot` in Vesper's L | D2 |
| The seats (I-109), the folded robe (I-129) | `gateSeats`; `lapRobe(seat, wool)` folded: the robe's box at a third of its length, laid on Selene's seat | B2 (robes over their knees), D2, E2 (folded on hers) |
| The carrot on a stick | the game's item (`createMinecraftSword(handL, 'carrot_on_a_stick', { length: .98, hand: 'L' })`, as the cast builds it) | C-D |
| The pig's trotters' dust | none: the highway is cobble | |
| Breath in the cold (clip 11 I-114) | not used: the second and third dawns are not a winter dawn | |

### 3.9 Focus: who may be read (`report.txt`)

| Shot | Readable (px) | In focus |
| --- | --- | --- |
| A1 `peak` | Pell 45-47 m, a figure and a flame | a view |
| A2 `slowly` | Pell 360-433 | one |
| A3 `again` | none | a view |
| A4 `third` | none (the pillar, the hut) | a view |
| B1 `halfPlain` | George 31-35 m, the rest under 30 px | a view (every head ≤ 30 px: CROWD_SHOTS S1) |
| B2 `cup` | the emperor 235-265, Selene 205-229 | two |
| B3 `came` | George 49-52, Tusker 59-68, Florin 42-85 (at the end 42) | three |
| C1 `road` | Florin 60-67 | one |
| C2 `pig` | Florin 190-206 (the pig's head and the carrot in frame) | one and the pig |
| D1 `stops` | Florin 148-189 | one and the pig |
| D2 `upThere` | the emperor 314-360, Vesper 314-360 | two |
| D3 `fury` | Florin 361-451 | one |
| D4 `away` | Florin 164 → his back 117 | one |
| E1 `empty` | none | a view |
| E2 `cold` | the emperor 177-214 | one |
| E3 `pell` | Pell 230-271 | one |

### 3.10 The draw budget

700 a shot (COMMON §6). Estimates (NEW; `check-theater-draws` settles):

| Shot | Estimate | How it stays under |
| --- | --- | --- |
| A1, A2, A4, E3 | ~250-350 | the summit's chunks, Pell, the fire, the beam |
| **A3** | **as clip 9 D3** (the whole world, 120 m up) | clip 9's settle (its R-row): the same lens, the same merges; nothing added but six beams |
| **B1, B3** | ~550-700 (risk R-1) | **two hosts only**, one template each (clip 11 §3.10); George, Tusker, Florin full; the court out of frame |
| B2, D2, E2 | ~250-320 | the walk's chunks, two or three figures |
| C1-D4 | ~200-300 | Florin, the pig, the gate |
| E1 | ~350 | the plain's chunks, the Citadel's lamps, the beam |

### 3.11 Words on screen

**The chapter card** (COMMON §4): `chapterCard(ink, t, { at: .40, len: 2.40, en: 'VI · Again, and Again', zh: '六 ·
一而再，再而三', band: [.055, .265] })` over A1's sky (the tower's top projects at y 0.12-0.19, under the band; the band
spans y 0.89-0.47). Never under a subtitle: `n-again` starts at 3.00, after the card is gone (3.30 with its fade).

## 4. The shot list

| # | Name | Time (s) | Frames | Beat / words | What is seen | Lens | Model scene |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | `peak` | 0.000-3.200 | F0-96 (96) | VI.1; the card | the peak at night from the south-east; a torch's flame on the platform | a slow crane up, 38 → 36 | CINEMATIC_LOOK N4 (a plain night carried by the sky and one source) |
| A2 | `slowly` | 3.200-6.500 | F96-195 (99) | "To hear Selene laugh again, Aurelian lit" | Pell holds the torch over the ring, lips pressed; the touch; the fire takes; he does not smile | across the ring, 30 → 26 | FACIAL_ACTING S4 (a face that changes slowly); BODY_ACTING S1 (the reach) |
| A3 | `again` | 6.500-8.800 | F195-264 (69) | "the beacon a second time," | the pillar leaps from the mountain; the chain's beams leap out one after another | high in the south, a crane back, 56 | CROWD_SHOTS S1 (scale, a lens that moves) |
| A4 | `third` | 8.800-10.600 | F264-318 (54) | "and a third." | another night, clouds on the moon: the pillar leaps again over the hut's roof | low on the path, tilting up, 50 → 54 | CAMERA_SHOTS S4 (`lowHero`) |
| B1 | `halfPlain` | 10.600-13.000 | F318-390 (72) | VI.2 (silence) | the second dawn, pale: Jin and Qi on the plain, Qin's and Yan's places empty, the moat without boats | over the plain from the south, rising, 52 → 50 | CROWD_SHOTS S1 |
| B2 | `cup` | 13.000-15.600 | F390-468 (78) | "The second time," | the emperor laughs down at the plain and raises his cup; Selene's thin, bored smile | two-shot from over the moat, 32 → 30 | FACIAL_ACTING S3e (two faces open), S4 (`joy` against a flat face) |
| B3 | `came` | 15.600-18.100 | F468-543 (75) | "half the lords came." | from the walk: the empty west of the plain, then the lords who came: George, Tusker, Florin at their hosts' heads | over the parapet, panning east, 44 → 40 | CROWD_SHOTS S3 (the few readable, the many soft) |
| C1 | `road` | 18.100-21.200 | F543-636 (93) | VI.3; "The third time... only Florin," | the grey empty road; one rider coming: Florin in his nightclothes on a pig | a long lens down the road from the bank, 22 → 26 | CAMERA_SHOTS (a long lens on an approach) |
| C2 | `pig` | 21.200-23.800 | F636-714 (78) | "riding a pig." | beside the pig: the carrot over its snout, the trot with dignity, Florin's cross face | travelling beside, 40 → 38 | HORSE_RIDING S4-S5 (a rider seen from beside, travelling); CROWD_SHOTS S12 |
| D1 | `stops` | 23.800-26.000 | F714-780 (66) | VI.4 (silence) | he lets the carrot drop; the pig stops; he looks up | in front, low, 36 | BODY_ACTING S1 (one action, then the next) |
| D2 | `upThere` | 26.000-29.000 | F780-870 (90) | (silence) | the emperor and Vesper leaning on the parapet; Selene's seat empty; the emperor raises his cup, uncertain | from over the moat at their height, 32 → 28 | FACIAL_ACTING S3c (a reaction) |
| D3 | `fury` | 29.000-32.200 | F870-966 (96) | "Another prank?! That's it— I'm going back" | Florin's disbelief, then fury | close, 28 → 25 | FACIAL_ACTING S2 (a contrasting start, a change) |
| D4 | `away` | 32.200-35.400 | F966-1062 (96) | "to bed!" | the swing, the pig turning after the carrot, the trot away; he never looks back | from the gate side, 34 → 30 | HORSE_RIDING (a turn that leans in) |
| E1 | `empty` | 35.400-38.600 | F1062-1158 (96) | VI.5; "After that, when the beacon burned," | the empty plain at night; the gatehouse's lamps; the pillar far beyond | low on the plain, a slow sideways move, 48 | CROWD_SHOTS S1 (a view that moves) |
| E2 | `cold` | 38.600-42.000 | F1158-1260 (102) | "nobody came at all." | the emperor alone on his seat, Selene's empty, the cup cold; the pillar behind him | from over the moat, 34 → 30 | FACIAL_ACTING S4 (a still face alive) |
| E3 | `pell` | 42.000-46.500 | F1260-1395 (135) | (silence; the owl, the crackle) | Pell seated by the fire on the summit, looking at the dark roads; the fade | outside the tower, south-east, 32 → 28 | FACIAL_ACTING S4 (`neutral`, alive); S1 (a look that is a thought) |

Median 3.0 s a shot.

## 5. One block per shot

Lenses: position → look, fov, first frame then last, eased; marks in the picture -1..1 (inside when |x| ≤ 1, |y| ≤
0.894); head px at 1080; all from `report.txt`.

### Movement A · VI.1, the second and third lightings (0.000-10.600)

#### A1 · `peak` · 0.000-3.200 · F0-96 · the card 0.40-2.80
- **Model:** CINEMATIC_LOOK N4 (a plain night: the mean carried by the sky and one source).
- **Camera:** (-44.0, 36.0, -52.0) → (-76.0, 42.0, -77.0), fov 38, to (-45.0, 38.0, -54.0) → (-78.0, 43.5, -79.0), fov 36:
  a slow crane up from the south-east, 45-49 m from the platform; clearance 99, cover 0. Fade in 0-0.5.
- **In view:** the tower (0.01, 0.12) → (0, 0.07); **Pell on the platform** (0.05, 0.19) → (0.04, 0.14), a figure with
  the torch's flame by his head; the hut dark beside the tower; the moonlit sky above, the card in it.
- **In focus (0):** a view.
- **Effects:** the torch's flame and smoke; its light on the iron ring.
- **Done when:** the same peak clip 12 left, now at night, a single flame on its top; the card reads; mean ≥ 0.16.

#### A2 · `slowly` · 3.200-6.500 · F96-195 · "To hear Selene laugh again," 3.02-4.93 · "Aurelian lit" 5.47-6.43
- **Model:** FACIAL_ACTING S4 (a face that changes slowly) with BODY_ACTING S1 (the reach).
- **Camera:** clip 9 C4's: (-81.3, 46.3, -79.3) → (-79.55, 45.6, -81.5), fov 30, to (-81.25, 46.3, -79.4) → (-79.55, 45.7,
  -81.5), fov 26: across the ring from the south-west, his face three-quarters; clearance 1.37, cover 0.08 → 0.
- **In view:** Pell 2.7-2.8 m (360-433 px); the touched cell (-80.5, 45.5, -81.5) at (-0.66, -0.38) → (-0.81, -0.63); the
  torch held over it.
- **In focus (1):** Pell. **HOLD 3.20-4.60**: the torch already out over the cell, the arm straight (the reach ended
  before the shot: `reach()`), one slow breath (the chest rises and falls); `PRESSED` (§6.4) from the first frame, his eyes
  on the cell, not on the sky. **BLINK 4.10** (slow). **LOWER 5.20-6.10**: the torch comes down to the ring at an even
  rate (no hesitation this time, no stop for a decision: he has done it before); **TOUCH 6.20**; **CATCHES 6.20-6.50**
  (the fire runs round the ring, I-87). His face does not change on the roar: the lids lower .1 (6.30).
- **Effects:** the torch's light on his face (0.6 m, E 19 as clip 9); the fire's pooled light from 6.20.
- **Done when:** a tired old man doing a thing he has done before, his mouth a line; no surprise, no grin.

#### A3 · `again` · 6.500-8.800 · F195-264 · "the beacon a second time," 6.59-7.99
- **Model:** CROWD_SHOTS S1 (scale, a lens that moves).
- **Camera:** clip 9 D3's: (5.0, 118.0, 128.0) → (8.0, 14.0, -22.0), fov 56, to (3.0, 121.0, 131.0) → (8.0, 15.0, -23.0), fov
  56: high in the south over the Citadel, a slow crane back; clearance 99, cover 0.
- **In view:** the Great beacon (-0.45, 0.53) at 211 m and **the pillar rising** (BEAM_UP 6.60-7.10; 30 m up at (-0.49,
  0.81)); Qin (-0.59, -0.04), Jin (0, 0.34), Chu (-0.58, -0.47), Yan (0.42, 0.31), Qi (0.81, -0.26); the Citadel's lamps
  below.
- **Effects:** **QIN 7.10, JIN 7.40, CHU 7.75, YAN 8.05, QI 8.35**: each a flare and a beam (`wakeChain` with this clip's
  times); by 8.80 six pillars.
- **Done when:** "the beams leap out again": the same chain as clip 9's, quicker, routine.

#### A4 · `third` · 8.800-10.600 · F264-318 · "and a third." 8.90-9.90
- **Model:** CAMERA_SHOTS S4 (`lowHero`: a low lens looking up).
- **Light:** `LIGHT_V_CLOUD` (I-126): clouds on the moon; another night.
- **Camera:** clip 9 C5's: (-65.0, 25.0, -69.5) → (-77.5, 43.0, -79.5), fov 50, to (-65.2, 25.2, -69.6) → (-79.0, 50.0, -80.5),
  fov 54: on the path below the brow, tilting up; clearance 1.12 → 0.92 (the andesite at (-67, 24, -71): above the
  ground beside the path, as clip 9), cover 0.
- **In view:** the hut's roof against the clouded sky; the beacon hidden by the hut (-0.03, -0.13); **the pillar rising
  from behind the roof** (I-88, its own pair: the fire 8.95, the beam 9.10-9.60), 12 m up at (-0.03, 0.38), 40 m at (-0.01,
  0.6).
- **In focus (0):** a view. Nobody on the path (the herald was clip 9's).
- **Done when:** the same pillar again on a darker, cloudier night: "and a third".

### Movement B · VI.2, the second dawn (10.600-18.100)

#### B1 · `halfPlain` · 10.600-13.000 · F318-390 · (silence: dawn birds)
- **Model:** CROWD_SHOTS S1 (a big view of a group, the lens moving on every frame, no face readable).
- **Light:** `LIGHT_PALE`, `SCENE_LIGHT.gatePale`.
- **Camera:** (20.0, 14.0, 124.0) → (20.0, 6.0, 88.0), fov 52, to (22.0, 18.0, 118.0) → (24.0, 7.0, 86.0), fov 50: from the
  south over the plain, rising and closing; clearance 99, cover 0.
- **In view:** Jin's host on the highway with George at its head (0.28, 0.02) → (0.18, -0.10); Qi's to its east (0.9,
  -0.02); **the empty west**: Qin's place (-0.99, -0.18) at the start, Yan's place (-0.40, -0.14) → (-0.65, -0.35), the moat
  bare (-0.26, -0.03); the gatehouse (0.2, 0.51) → (0.1, 0.58); every head under 30 px.
- **In focus (0):** a view.
- **Done when:** a plain half full: banners and men on the right, bare grass and water on the left.

#### B2 · `cup` · 13.000-15.600 · F390-468 · "The second time," 13.95-15.28
- **Model:** FACIAL_ACTING S3e (a two-shot with both faces open) and S4 (`joy` beside a flat face).
- **Camera:** clip 11 C2's: (28.6, 15.75, 80.6) → (27.1, 15.15, 76.7), fov 32, to (28.55, 15.75, 80.4) → (27.2, 15.25, 76.7),
  fov 30: over the moat at their height; clearance 1.77 → 1.59, cover 0.26 → 0.19 (the parapet's quartz pillar at the
  foot of the frame).
- **In view:** the emperor (0.44, 0.11) → (0.44, 0.03), 235-265 px; Selene (-0.26, 0.12) → (-0.34, 0.04), 205-229 px; their
  robes over their knees (I-110), steam from both cups (I-112).
- **In focus (2):** **LAUGH 13.10-14.00**: the emperor looks down at the plain (bearing 185) and laughs, `joy` .9, the
  shoulders shaking (BODY_ACTING: the body answers the face); **RAISE 14.10-14.50**: the cup up to the plain at arm's
  length, upright (N-19), held to 15.0. Selene: `FLAT` to 14.40, her eyes on the plain; **THIN 14.50-14.75**: `BORED`
  (a smile of .25 under heavy lids), not turning to him; **15.20** her eyes drift down to her cup.
- **Done when:** his laugh is big and hers is barely a smile, and already gone.

#### B3 · `came` · 15.600-18.100 · F468-543 · "half" 15.80-16.03 · "the lords came." 16.18-17.13
- **Model:** CROWD_SHOTS S3 (the few readable, the many a soft band).
- **Camera:** (28.6, 17.2, 78.5) → (16.0, 4.5, 97.0), fov 44, to (28.9, 17.2, 78.5) → (36.0, 5.0, 94.0), fov 40: just over
  the parapet (2.2 m above its top), the emperor's eye-line, **panning from the empty west to the hosts**; clearance 2.2,
  cover 0.
- **In view:** at the start the empty Yan place (0.49, 0) and the bare plain west of the highway; at the end George
  (0.54, -0.56) 52 px, Tusker (0.2, -0.33) 59 px, Florin by day (-0.44, -0.23) 42 px, Qi's front (-0.96, 0.12), their hosts
  behind them soft.
- **In focus (3):** George, Tusker, Florin, from 16.6. **16.70** George's head turns east to Tusker (`doubt` .4, lit:
  cos 0.89); Tusker shifts on his hoglin; **17.20** Florin, among his mariners, folds his arms (`doubt` .3, weary).
- **Done when:** the count on screen when it is said: three lords and two hosts, half a plain.

### Movement C · VI.3, the third dawn (18.100-23.800)

#### C1 · `road` · 18.100-21.200 · F543-636 · "The third time..." 18.19-19.36 · "only Florin," 20.21-21.15
- **Model:** CAMERA_SHOTS (a long lens on an approach: the figure grows, the road compresses).
- **Light:** `LIGHT_GREY`, `SCENE_LIGHT.gateGrey`.
- **Camera:** (32.4, 5.0, 84.6) → (29.0, 6.0, 108.0), fov 22, to (32.4, 5.0, 84.6) → (29.0, 6.0, 102.5), fov 26: on the bank
  east of the highway, low, a slow tilt with the rider; clearance 1.0 (the cobble under it), cover 0.
- **In view:** the empty grey plain, the highway's lamp posts; **the rider** (0.01, 0.08) → (0.02, 0.10), 23 → 17 m,
  60-67 px: the striped nightshirt and nightcap, the pig, the rod held out.
- **In focus (1):** Florin, from 20.0 (by "only Florin" his shape reads: the nightcap's tassel, the pig's pink).
- **Done when:** nobody, and then one small rider on a pig.

#### C2 · `pig` · 21.200-23.800 · F636-714 · "riding a" 21.81-22.50 · "pig." 22.65-22.79
- **Model:** HORSE_RIDING S4-S5 (a rider from beside, travelling); CROWD_SHOTS S12 (a lens that follows).
- **Camera:** (25.4, 5.2, 100.4) → (29.0, 5.5, 101.4), fov 40, to (25.4, 5.2, 95.8) → (29.0, 5.5, 96.7), fov 38: travelling
  beside on his left, 3.6 m out, at the pig's speed; clearance 1.2, cover 0.
- **In view:** Florin (0.08, 0.60) → (0.08, 0.64), 190-206 px; the pig's snout (-0.43, -0.46); **the carrot** (-0.67, -0.30)
  dangling just ahead of it; the rod in his left fist, forward and up at the cast's angle.
- **In focus (1):** Florin and the pig. The pig's trot at 1.8 m/s, its head level and steady on the carrot (the ride
  kit's head steadier than the body), its ears and tail as the game draws them. Florin upright, chin up, `GRUMPY` (§6.4):
  cross, the brows down, the mouth turned down; his eyes on the gate ahead, once (22.40) down to the carrot.
- **Done when:** a pig trotting with great dignity after a carrot, and a lord who is not amused.

### Movement D · VI.4, under the gate (23.800-35.400)

#### D1 · `stops` · 23.800-26.000 · F714-780 · (silence: the trotters slowing)
- **Model:** BODY_ACTING S1 (one action, then the next).
- **Camera:** (26.3, 5.3, 87.6) → (29.0, 5.6, 92.8), fov 36, to (26.4, 5.3, 87.8) → (29.0, 5.7, 91.3), fov 36: north-west of
  him, low, between him and the gate; clearance 1.3, cover 0.
- **In view:** Florin (-0.06, 0.43) → (-0.02, 0.46), 148-189 px; the pig (-0.29, -0.44) → (-0.41, -0.66), its feet at the
  frame's foot at the end.
- **In focus (1):** **DROP 24.00-24.30**: his left arm lowers, the rod tips down beside the pig's shoulder, the carrot out
  of its sight. **STOP 24.10-24.80**: the pig slows over 0.63 m and stands (the kit's stop: it sits back on its hinds);
  its head drops to sniff (24.9). **LOOK_UP 25.10-25.60**: his head and then his shoulders tilt up to the walk (`notice` .4).
- **Done when:** three moments, one after the other.

#### D2 · `upThere` · 26.000-29.000 · F780-870 · (silence)
- **Model:** FACIAL_ACTING S3c (a reaction); the reverse of his look.
- **Camera:** (28.6, 15.9, 81.2) → (28.3, 15.45, 77.6), fov 32, to (28.6, 15.9, 81.0) → (28.3, 15.45, 77.7), fov 30: over the
  moat at their height, the angle of his eye-line (`fix3.mjs`, with their heads leaning out at z 78.2); clearance 2.38 →
  2.19, cover 0 → 0.08 (the parapet's gold at the frame's foot).
- **In view:** the emperor (-0.23, 0.32) → (-0.26, 0.37), 314-360 px; Vesper (0.76, 0.20) → (0.88, 0.23), 314-360 px; **Selene's
  empty seat with her robe folded on it** (-0.73, -0.50) → (-0.80, -0.53) (I-129); the shut gate below the frame.
- **In focus (2):** both **leaning on the parapet** (forearms on its top, heads at z 78.2), looking down at him (bearing
  175, 38° down). The emperor: `HOPEFUL` (§6.4) at first; **RAISE_UNSURE 26.90-27.60**: the cup lifted half way, the arm
  never straight, a smile that does not reach the brows; **27.90** the smile falters (`doubt` .4). Vesper: `calm` .4, the pot
  held level; **28.30** his eyes slide to the emperor.
- **Done when:** two men on a wall with a pot of cocoa and nobody to share the joke.

#### D3 · `fury` · 29.000-32.200 · F870-966 · "Another prank?!" 29.54-30.35 · "That's it—" 30.79-31.25 · "I'm going back" 31.48-32.18
- **Model:** FACIAL_ACTING S2 (a contrasting start, a change in 4-8 frames with the head).
- **Camera:** (27.3, 6.0, 88.8) → (29.0, 6.4, 91.2), fov 28, to (27.4, 6.0, 89.0) → (29.0, 6.4, 91.2), fov 25: in front-left,
  a little below his eyes; clearance 2.0, cover 0.
- **In view:** Florin (0, -0.07) → (0, -0.08), 361-451 px; the nightcap, the striped collar; the grey sky.
- **In focus (1):** **DISBELIEF 29.05-29.45**: the brows up, the mouth a little open, one blink (29.20), the head drawn back
  (`surprise` .5); **FURY 29.50** (on "Another"): brows down hard, the head forward, `fury` .85, his free right fist up;
  "That's it—": **the fist comes down on his thigh** (30.85); "I'm going back to bed!": `fury` .7, his chin up.
  No teeth on the spoken words (clip 12 R-6).
- **Done when:** a face that does not believe it, and then believes it.

#### D4 · `away` · 32.200-35.400 · F966-1062 · "to bed!" 32.35-32.83 · (the trotters going away)
- **Model:** HORSE_RIDING (a turn that leans in 30°; a walk into a trot).
- **Camera:** (29.8, 6.6, 85.8) → (29.0, 5.4, 92.6), fov 34, to (29.8, 6.6, 85.8) → (29.0, 5.6, 96.0), fov 30: north of him on
  the highway, panning with him as he goes; clearance 2.6, cover 0.
- **In view:** Florin (0.06, 0.42) 164 px → his back (0.03, 0.26) 117 px.
- **In focus (1):** **SWING 32.25-32.60**: the rod swung round to his left and back (the arm straight at its end, the
  carrot now at the pig's left flank); **TURN 32.60-33.60**: the pig's head turns after it, then its body (a 1.2 m circle
  to the left, at a walk, leaning in); **AWAY 33.60-35.40**: a trot south; Florin faces forward the whole time, his chin
  up, and **never looks back** (his head locked to his chest's line ± 0.05 rad).
- **Done when:** a lord on a pig riding away from the Citadel for good.

### Movement E · VI.5, nobody (35.400-46.500)

#### E1 · `empty` · 35.400-38.600 · F1062-1158 · "After that," 35.71-36.63 · "when the beacon burned," 36.96-38.25
- **Model:** CROWD_SHOTS S1 (a view that moves).
- **Light:** `LIGHT_V`; every realm's beam standing (I-89 lit); the night rule: the pillar and the gatehouse lamps in frame,
  `expose: true`.
- **Camera:** (36.0, 6.5, 120.0) → (20.0, 20.0, 60.0), fov 48, to (33.0, 7.0, 117.0) → (18.0, 21.0, 60.0), fov 48: low on the
  south plain, a slow move west; clearance 2.5 → 3, cover 0.
- **In view:** the empty plain; the gatehouse (0.12, -0.19) → (0.2, -0.24), its lanterns lit; the moat; **the Great pillar**
  (-0.33, 0.32) → (-0.32, 0.28), 234 m away, white in the sky; the other beams far off.
- **In focus (0):** a view. Nothing moves on the plain but the grass.
- **Done when:** the beacon burns and nobody is on the road.

#### E2 · `cold` · 38.600-42.000 · F1158-1260 · "nobody came" 38.86-40.02 · "at all." 40.29-40.94
- **Model:** FACIAL_ACTING S4 (`neutral`, alive: a still face that keeps living).
- **Camera:** (31.0, 15.6, 80.5) → (28.0, 15.6, 76.6), fov 34, to (30.85, 15.55, 80.25) → (28.0, 15.6, 76.6), fov 30: over the
  moat, south-east of him; clearance 1.62 → 1.37, cover 0.11 → 0.06.
- **In view:** the emperor seated (0.01, -0.20) → (0.01, -0.24), 177-214 px, his robe over his knees, the cup in both hands
  on his lap, **no steam**; Selene's empty seat with the folded robe (-0.40, -0.50); **the pillar above and behind him**
  (0.09, 0.74) → (0.12, 0.80).
- **In focus (1):** the emperor, `HOPEFUL` .3 at first, his eyes on the plain; **38.90** (on "nobody") the eyes drop to the
  cup; **39.60** he lifts it a little and does not drink (`SORROW` .45, §6.4); **40.40** his eyes go back to the plain (one slow
  blink, 40.90).
- **Effects:** the moon on his left cheek (cos 0.32); the gatehouse lamps' glow below; the pillar as a declared lamp far
  behind (no light on him).
- **Done when:** a young man alone in the cold, still hoping, holding a drink he forgot.

#### E3 · `pell` · 42.000-46.500 · F1260-1395 · (silence: the owl 43.2, the crackle)
- **Model:** FACIAL_ACTING S4 (`neutral`, alive) and S1 (a look that is a thought).
- **Camera:** (-76.8, 45.6, -76.6) → (-79.6, 45.2, -79.6), fov 32, to (-76.9, 45.55, -76.7) → (-79.6, 45.15, -79.6), fov 28:
  outside the tower's south-east corner, at his eyes' height; clearance 1.94 → 1.79, cover 0.18 → 0.21 (the corner crenel at
  the frame's foot).
- **In view:** Pell seated (0, 0) → (0, 0.05), 230-271 px; **the basin's fire behind him** (-0.03, 0.55) and the pillar's
  foot.
- **In focus (1):** Pell, `SORROW_STILL` (§6.4): the lids heavy, the mouth set, never a smile (N-29); his eyes go slowly
  from one dark road to the next (43.00 to the south-east, 44.20 to the south); **one slow blink 44.80**; the head lowers a
  little (45.30). His hands still on his knees.
- **Effects:** the fire's flicker on his shoulder and the side of his face; the moon on his face (cos 0.91). **The fade
  46.00-46.50.**
- **Done when:** the keeper of the beacon, alone beside it, watching roads nobody walks.

## 6. Data and pseudo-code

### 6.1 The cut list and the times

```js
export const CUT = [
  ['peak', 96], ['slowly', 99], ['again', 69], ['third', 54],      // A: VI.1
  ['halfPlain', 72], ['cup', 78], ['came', 75],                    // B: VI.2
  ['road', 93], ['pig', 78],                                       // C: VI.3
  ['stops', 66], ['upThere', 90], ['fury', 96], ['away', 96],      // D: VI.4
  ['empty', 96], ['cold', 102], ['pell', 135],                     // E: VI.5
];   // 1395 frames = 46.500 s
```

### 6.2 The lines

| Id | Speaker | Starts | Ends | Phrases (clip s) |
| --- | --- | --- | --- | --- |
| `n-again` | Narrator | 3.00 | 10.355 | "To hear Selene laugh again," 3.02-4.93 (A2) · "Aurelian lit" 5.47-6.43 (A2) · "the beacon a second time," 6.59-7.99 (A3) · "and a third." 8.90-9.90 (A4) |
| `n-fewer` | Narrator | 13.70 | 23.188 | "The second time," 13.95-15.28 (B2) · "half" 15.80-16.03 · "the lords came." 16.18-17.13 (B3) · "The third time..." 18.19-19.36 · "only Florin," 20.21-21.15 (C1) · "riding a" 21.81-22.50 · "pig." 22.65-22.79 (C2) |
| `florin-done` | Florin | 29.50 | 32.994 | "Another prank?!" 29.54-30.35 · "That's it—" 30.79-31.25 · "I'm going back" 31.48-32.18 (D3) · "to bed!" 32.35-32.83 (D4) |
| `n-nobody-came` | Narrator | 35.40 | 41.541 | "After that," 35.71-36.63 · "when the beacon burned," 36.96-38.25 (E1) · "nobody came" 38.86-40.02 · "at all." 40.29-40.94 (E2) |

Gaps between lines: 3.34, 6.31, 2.41 s (all over the director's 0.12 s). The words are this folder's `STORY.md`, letter
for letter.

```js
export const LINES = [
  { id: 'n-again', start: 3.00, en: 'To hear Selene laugh again, Aurelian lit the beacon a second time, and a third.', zh: '为了再听褒姒笑一声，幽王第二次、第三次点燃了烽火。' },
  { id: 'n-fewer', start: 13.70, en: 'The second time, half the lords came. The third time... only Florin, riding a pig.', zh: '第二次，只来了一半领主。第三次……只有弗罗林骑着一头小猪赶来。',
    parts: [{ at: 13.70, en: 'The second time, half the lords came.', zh: '第二次，只来了一半领主。' },
            { at: 18.10, en: 'The third time... only Florin, riding a pig.', zh: '第三次……只有弗罗林骑着一头小猪赶来。' }] },
  { id: 'florin-done', start: 29.50, face: 'florin', en: "Another prank?! That's it—I'm going back to bed!", zh: '又是恶作剧？！受够了——我回去睡觉了！' },
  { id: 'n-nobody-came', start: 35.40, en: 'After that, when the beacon burned, nobody came at all.', zh: '从那以后，烽火再亮，再也没有人来了。' },
];
```

`n-fewer` is subtitled in two parts (COMMON §4 `parts`) so the second dawn's sentence leaves the screen at the cut to the
third dawn. **To record:** none (all four are in `manifest.json`, none marked changed or new in `STORY.md`).

### 6.3 Events and the shots they must fall in

| Event | Time (s) | Shot, frame |
| --- | --- | --- |
| the card | 0.40-2.80 (fades to 3.30) | A1 f12-f84 |
| Pell's breath; BLINK; LOWER; TOUCH; CATCHES | 3.20-4.60; 4.10; 5.20-6.10; 6.20; 6.20-6.50 | A2 f0-f42; f27; f60-f87; f90; f90-f99 |
| BEAM_UP (second) | 6.60-7.10 | A3 f3-f18 |
| the chain: Qin, Jin, Chu, Yan, Qi | 7.10, 7.40, 7.75, 8.05, 8.35 | A3 f18, f27, f37, f46, f55 |
| the third fire; its BEAM_UP | 8.95; 9.10-9.60 | A4 f4; f9-f24 |
| LAUGH; RAISE; THIN; Selene's eyes down | 13.10-14.00; 14.10-14.50; 14.50-14.75; 15.20 | B2 f3-f30; f33-f45; f45-f52; f66 |
| George turns; Florin folds his arms | 16.70; 17.20 | B3 f33; f48 |
| DROP; STOP; LOOK_UP | 24.00-24.30; 24.10-24.80; 25.10-25.60 | D1 f6-f15; f9-f30; f39-f54 |
| RAISE_UNSURE; the smile falters; Vesper's eyes | 26.90-27.60; 27.90; 28.30 | D2 f27-f48; f57; f69 |
| DISBELIEF (blink 29.20); FURY; the fist on the thigh | 29.05-29.45; 29.50; 30.85 | D3 f2-f13 (f6); f15; f56 |
| SWING; TURN; AWAY | 32.25-32.60; 32.60-33.60; from 33.60 | D4 f2-f12; f12-f42; f42- |
| the emperor's eyes to the cup; the lift; back to the plain; blink | 38.90; 39.60; 40.40; 40.90 | E2 f9; f30; f54; f69 |
| Pell's eyes south-east; south; blink; the head lowers; the fade | 43.00; 44.20; 44.80; 45.30; 46.00-46.50 | E3 f30; f66; f84; f99; f120-f135 |

Every change of face is at least 4 frames clear of its shot's cut (FACIAL_ACTING: never on a cut).

### 6.4 The faces as data

```js
const at = (fig, part = 'head') => () => fig[part].getWorldPosition(new T.Vector3());
// NEW look targets: settle on a still
const CELL = new T.Vector3(-80.5, 45.5, -81.5), PLAIN = new T.Vector3(29, 5, 100), LORDS = new T.Vector3(31, 6, 90),
      GATE_WALK = new T.Vector3(28.3, 15.8, 78.2), FLORIN_HEAD = new T.Vector3(29.0, 6.35, 91.2), ROAD_SE = new T.Vector3(-30, 26, -30),
      ROAD_S = new T.Vector3(-60, 18, 10), CARROT = () => carrotTip.getWorldPosition(new T.Vector3()), CUP = () => emperor.props.cup.getWorldPosition(new T.Vector3());
const PRESSED = { lidU: .32, browY: -.1, browTilt: -3, smile: -.3, mouthW: 1.8, gazeY: -.1, headPitch: -.05, tempo: 1.8 };   // lips pressed tight: no joy
const BORED = { smile: .25, smirk: .1, lidU: .42, browY: -.05, gazeY: -.05, tempo: 1.6 };                               // Selene's thin smile (absolute channels)
const FLAT = { lidU: .5, browY: -.15, browTilt: -4, smile: -.25, gazeY: -.1, headPitch: -.06, tempo: 1.6 };                 // clip 12's
const GRUMPY = { lidU: .3, browY: -.35, browTilt: 10, smile: -.45, mouthW: 1.8, headPitch: .05, tempo: 1.4 };             // cross, chin up (N-24)
const HOPEFUL = { smile: .25, browY: .12, browTilt: -5, lidU: .1 };                                                       // a smile that hopes
const SORROW = { ...EMOTIONS.grief, tears: 0, smile: -.55, gazeY: -.25, headPitch: -.1, blinks: 1 };                        // cineFaceAct has no 'sorrow': grief, dry and quieter
const SORROW_STILL = { ...SORROW, lidU: .45, tempo: 2.0 };                                                                 // Pell (N-29: never a smile)
export const FACES = faceScript({
  cast: { pell, emperor, selene, vesper, george, florinDay, florin },   // emotion names: cineFaceAct.js EMOTIONS (lines 89-108)
  opening: { pell: PRESSED, emperor: 'joy', selene: FLAT, george: 'doubt', florinDay: 'doubt', florin: GRUMPY, vesper: 'calm' },
  lines: LINES.map(l => ({ ...l, ...{ 'florin-done': { emotion: 'fury', amount: .85, to: GATE_WALK, after: 'fury' } }[l.id] })),
  beats: [
    { t: 3.20, who: 'pell', emotion: PRESSED, look: CELL, snap: true },
    { t: 6.30, who: 'pell', emotion: { ...PRESSED, lidU: .42 } },                                    // the roar: the lids lower, nothing else
    { t: 13.00, who: 'emperor', emotion: 'joy', amount: .9, look: PLAIN, snap: true },
    { t: 13.00, who: 'selene', emotion: FLAT, look: PLAIN, snap: true },
    { t: 14.50, who: 'selene', emotion: BORED }, { t: 15.20, who: 'selene', emotion: FLAT, look: 'down' },
    { t: 16.70, who: 'george', emotion: 'doubt', amount: .4, look: at(tusker) },
    { t: 17.20, who: 'florinDay', emotion: 'doubt', amount: .3, look: at(emperor) },
    { t: 21.20, who: 'florin', emotion: GRUMPY, look: GATE_WALK, snap: true }, { t: 22.40, who: 'florin', emotion: GRUMPY, look: CARROT },
    { t: 23.80, who: 'florin', emotion: GRUMPY, look: GATE_WALK, snap: true },
    { t: 25.10, who: 'florin', emotion: 'notice', amount: .4, look: GATE_WALK },
    { t: 26.00, who: 'emperor', emotion: HOPEFUL, look: FLORIN_HEAD, snap: true }, { t: 26.00, who: 'vesper', emotion: 'calm', amount: .4, look: FLORIN_HEAD, snap: true },
    { t: 27.90, who: 'emperor', emotion: 'doubt', amount: .4 }, { t: 28.30, who: 'vesper', emotion: 'calm', look: at(emperor) },
    { t: 29.05, who: 'florin', emotion: 'surprise', amount: .5, look: GATE_WALK, snap: true },   // DISBELIEF (the cut's frame is the S2 contrast)
    { t: 38.60, who: 'emperor', emotion: HOPEFUL, amount: .3, look: PLAIN, snap: true },
    { t: 38.90, who: 'emperor', emotion: HOPEFUL, amount: .2, look: CUP }, { t: 39.60, who: 'emperor', emotion: SORROW, amount: .45, look: CUP },
    { t: 40.40, who: 'emperor', emotion: SORROW, amount: .45, look: PLAIN },
    { t: 42.00, who: 'pell', emotion: SORROW_STILL, look: ROAD_SE, snap: true }, { t: 44.20, who: 'pell', emotion: SORROW_STILL, look: ROAD_S },
  ],
  duration: 46.5, cuts: CUT_TIMES,
});
// Tusker: D.expressions (§3.7). Florin's mouth in D3 is driven by `florin-done`'s envelope.
```

### 6.5 The crowds as data

`HOSTS_AT_GATE` (clip 11 §6.5) with `only: ['jin', 'qi']`, standing with breathing idles in B1 and B3 (each copy on its
own phase); **no copies in C-E** (the plain is empty).

### 6.6 What `common.js` gets from this clip

- **`LIGHT_PALE`**, **`LIGHT_GREY`**, **`LIGHT_V_CLOUD`**, **`SCENE_LIGHT.gatePale`**, **`SCENE_LIGHT.gateGrey`** (I-126,
  §3.3); `LIGHT_GREY` is also the light of any later overcast morning at the gate (chapter VIII's grey dawn may start
  from it).
- **`florinOnPigNight()`** (I-127): `makeFigure('florinNight')` mounted on the ride kit's pig as the cast's `florinOnPig`
  does (the same `createMount`, the same arm reaches, the carrot on a stick in L), returning `{ fig, pig, mount }`.
- **`foldedRobe(seat, wool)`** (I-129): `lapRobe` laid folded on a seat.
- **`sitOnFloor(fig, { knees })`** (I-130): a figure seated on the floor, knees up, forearms on them.
- **`wakeChain`** already takes a times object (clip 9 §6.6): this clip passes its own.

### 6.7 Sound, as data

```js
export const SOUND = [
  { kind: 'AMBIENCE', from: 0.0, to: 10.6, what: 'night wind on the mountain', level: .35 },
  { kind: 'SFX', from: 6.20, to: 7.30, what: 'fire catching: a rushing of flame, the crackle and spit of oil (shorter than clip 9; no low boom)', level: .55 },
  { kind: 'SFX', from: 7.10, to: 8.50, what: 'distant fires catching, five, each fainter', level: .25 },
  { kind: 'SFX', from: 9.10, to: 9.80, what: 'fire catching, muffled by the wind', level: .4 },
  { kind: 'AMBIENCE', from: 10.6, to: 18.1, what: 'dawn birds; a few hundred men shifting and murmuring; banners flapping', level: .4 },
  { kind: 'SFX', from: 13.10, to: 14.00, what: 'the emperor laughing (breath, no voice line)', level: .3 },
  { kind: 'AMBIENCE', from: 18.1, to: 35.4, what: 'a grey morning: wind over grass, one crow far off', level: .35 },
  { kind: 'SFX', from: 18.1, to: 24.8, what: "the pig's trotters on cobble, a steady trot; contented grunts (19.9, 21.6, 23.1)", level: .45 },
  { kind: 'SFX', at: 24.90, what: 'the pig snuffling', level: .35 },
  { kind: 'SFX', at: 30.85, what: 'a fist on a thigh through linen', level: .3 },
  { kind: 'SFX', from: 32.6, to: 35.4, what: "the pig's trotters turning, then going away, fading", level: .4 },
  { kind: 'AMBIENCE', from: 35.4, to: 46.5, what: 'wind over the empty plain; a lone owl (36.4, 43.2); the beacon fire crackling far above (near in E3)', level: .35 },
];
```

No MUSIC is written (the story gives none for chapter VI). If the user wants one: a single plucked string, slower each
time (U-123).

### 6.8 One frame, in order

The light of the shot's place (`applyLight` with the movement's LIGHT and `SCENE_LIGHT`); the effects by time (the
torch, the fires, the beams, the chain); the hosts (B); the pig's route (τ, §3.4) and the mount; Pell's, the court's and
Florin's keys; the props' parents (the cups, the pot, the rod); the steam; the faces (`FACES.apply`, Tusker's
`D.expressions`); the lens; the exposure's settle after each cut.

## 7. The side-by-side sheets

| This clip's shot | Against the skill test's scene | What must match |
| --- | --- | --- |
| A1, E1 | CINEMATIC_LOOK N4 | a night that reads: the sky and one source carry the mean |
| A2 | FACIAL_ACTING S4; BODY_ACTING S1 | a face that changes little and slowly; an arm that ends its reach straight |
| B1 | CROWD_SHOTS S1 | a big view, the lens moving, no face readable |
| B2 | FACIAL_ACTING S3e, S4 `joy` | two faces open, one laughing and one barely smiling |
| B3 | CROWD_SHOTS S3 | three readable, the hosts soft |
| C2, D4 | HORSE_RIDING S4-S5 (the rider from beside; the turn) | a mount on its own gait, a rider who sits it, a head steadier than the body |
| D2 | FACIAL_ACTING S3c | a reaction on two faces |
| D3 | FACIAL_ACTING S2 | a contrasting start, then a change in 4-8 frames with the head moving |
| E2, E3 | FACIAL_ACTING S4 `neutral` (t020400) | a still face that is alive |

## 8. The build order

1. **Florin on the pig** (the clip's hardest part, BARS): `florinOnPigNight`, the carrot on a stick as the game holds it,
   the trot at 1.8 m/s, the stop, the swing and the turn; stills at 22.0, 24.5, 25.5, 32.4, 33.0 and 34.5 beside
   HORSE_RIDING's ride (U-117, U-118 to the user with the first still).
2. D2 and D3: the lean at the parapet (`eyeline.mjs`'s line from z 91.2), the uncertain raise, Florin's disbelief to fury.
3. The second dawn: `LIGHT_PALE`, the two hosts, B2's laugh and thin smile, B3's pan.
4. The summit: A1-A4 (A3 is clip 9 D3's lens: its settle first), E3.
5. E1-E2: the night at the gate; the night rule on stills.
6. The lines, the faces, the sound; the whole clip in Theater.

## 9. The user's list against this clip

| Note | What it asks | Where | How |
| --- | --- | --- | --- |
| BARS clip 13 | "fewer each time" | B, C, E | half a plain; one rider; nobody |
| BARS clip 13, N-23 | Florin alone on the pig, the carrot on a stick held as the game holds it; no weapon in his other hand | C-D | the cast's pose; R empty |
| N-24 | his face cross, not happy | C2-D4 | `GRUMPY`, `surprise`, `fury` |
| N-20 | Florin's nightclothes as cast.html | C-D | `florinNight`'s look (I-127) |
| N-12 | a night reads | A, E | the night rule (§3.3) |
| N-29 | Pell does not "suddenly become happy" | A2, E3 | `PRESSED`, `SORROW_STILL`; no smile in any frame |
| N-19 | the cocoa held as cocoa | B2, D2, E2 | the cups upright; no steam once cold |
| N-02 | lords look like lords | B3, C-D | `LORD_BEARING` (George, Florin) |
| N-10 | banners clear of faces | B | the poles in the rear ranks |
| N-06, N-08 | the game's items at the game's size | C-D | the carrot on a stick at the cast's length (.98) |

## 10. Inventions and risks

### 10.1 Inventions (each becomes a row of `clips/INVENTIONS.md`)

| Row | What | Where | Game / skill first | Why |
| --- | --- | --- | --- | --- |
| I-126 | The second dawn's pale light, the third dawn's overcast light (from `NATURAL_TIMES.overcast`), the third night's clouded moon | `common.js LIGHT_PALE`, `LIGHT_GREY`, `LIGHT_V_CLOUD` | `cineLook.NATURAL_TIMES` (its overcast used); clip 9's `LIGHT_V` | "The dawns grow greyer each time"; another night |
| I-127 | Florin's nightclothes on the pig: the cast's `florinNight` mounted as the cast's `florinPig` is | `common.js florinOnPigNight` | the cast (both looks used; the pig and the mount are the ride kit's) | "the same nightclothes, riding the game's pig" (U-117) |
| I-128 | The carrot's drop and swing, and the pig that follows it: keys on his left arm (`reach()`), the pig's route turning after the rod | `clip13.js` | the ride kit's route and turn (used); the game's carrot on a stick (used) | "lets the carrot drop ... swings the carrot to the other side, the pig turns round after it" |
| I-129 | Selene's lap robe folded on her empty seat | `common.js foldedRobe` | clip 11 I-110 (used) | "Selene has not even come out" |
| I-130 | Pell seated on the platform's floor, knees up | `common.js sitOnFloor` | `cineActing` (no floor sit; clip 5's bench sit is on a bench) | "Pell sits beside the fire" |
| I-131 | The pig route's clock jumping 2.6 s at the C2/D1 cut (an ellipsis) | `clip13.js` | none (a route is one clock) | the road is longer than the story's seconds |

### 10.2 Risks, and what to do

| # | Risk | Fallback |
| --- | --- | --- |
| R-1 | B1 or B3 over 700 draws | clip 11 R-1's order: one template a host, then half Qi's copies, then Qi out of frame |
| R-2 | The carrot on a stick is a rigid picture (the game's item): "lets the carrot drop" reads only as the rod lowered | the arm down and the rod tipped 70° down so the carrot is at the pig's knee, out of its sight; the pig's head drops to sniff (24.9) so the stop has a cause |
| R-3 | The pig's U-turn on a 1.2 m circle makes the kit's legs cross or slide | a 1.6 m circle, at 0.6 m/s; or the pig turns on the spot in a walk (the kit's turn at 0) |
| R-4 | Florin's seat on the pig: the kit seats "the cast's rider" on a 0.65-wide barrel; his shins out over the pig's sides (HORSE_RIDING's Known limits: "The cast's rider sits ON a big horse, not round it") | as cast.html's `florinPig` (the user saw it); never a different seat |
| R-5 | A3 is the whole world from the air: the draw count of clip 9 D3 | clip 9's settle; if A3 is still over, the farther realms' chunks merged by `mergeLand` |
| R-6 | The emperor's lean reads as bending to be sick | forearms on the parapet's top, the back straight, only the head and shoulders forward; the cup held up |
| R-7 | E2's pillar behind him draws the eye from his face | DoF: the pillar is 193 m away and soft; the exposure on his face (`expose: true`); if it still pulls, the look 0.1 lower so the pillar sits higher in the frame |
| R-8 | The night stills (A1, E1, E3) under 0.16 | the night rule's steps, in order; never a light the scene has not |
| R-9 | Teeth flash in Florin's shouted words | no teeth on spoken `fury` (clip 12 R-6) |

### 10.3 Length, and what to cut first

The clip is **46.5 s** (the estimate was about 41; the limit 60). To shorten, in this order: **B1** (2.4 s: B3 shows the
half plain when it is said; B2 then opens the dawn on the walk), **E3's last 1.2 s** (the fade earlier), **A1's first 0.4
s** (the card starts at 0.4 anyway), **D1's 0.4 s before LOOK_UP**, **C1's first 0.5 s**. Never A4 (the third lighting is
the montage's second item), never C2 (the pig), never D3 (the line), never a line.

### 10.4 For the user

| # | Question | The plan's answer until told |
| --- | --- | --- |
| U-117 | **cast.html's `florinPig` shows Florin in his day clothes; the story says "the same nightclothes, riding the game's pig".** Follow the story (the nightclothes on the pig, I-127) and update cast.html's `florinPig` to match? | the story: nightclothes |
| U-118 | His feet the third time: clip 10's bare left foot (I-102) was for the night of the first beacon. Weeks later, both boots on (the cast's)? | both boots on |
| U-119 | Pell's nightcap (clip 9 I-85) was for the night he was woken. In VI.1 and VI.5 he is waiting for it, in the cast's look. All right? | the cast's look, no nightcap |
| U-120 | "the pig stops under the gate. He looks up": from under the gatehouse or the bank the parapet hides the walk, so the pig stops 8 m south of the moat's bank and the emperor and Vesper lean over the parapet (W-34). All right? | yes |
| U-121 | "The plain stays empty until morning": shown by the empty plain at night and the emperor's cold cup, with no shot of the morning. All right? | yes |
| U-122 | The second time, Florin came dressed (by day, blue and gold, on foot at the head of his mariners), since the story says he wore his nightclothes "again" the third time. All right? | yes |
| U-123 | Chapter VI has no MUSIC in the story. Add a single plucked string, slower each time? | none |

## 11. Additions to ANNOTATED_COMMON.md

1. **§1.5, world rows:**

| # | The story says | The world has | What clip 13 does |
| --- | --- | --- | --- |
| W-34 | "the pig stops under the gate. He looks up. On the gatehouse stand the emperor with his cup and Vesper with the pot" | the walk's parapet (z 78, top 15) hides anyone on the walk from the bridge and the bank; from the highway at z ≥ 88 a head leaning over it at z 78.2 is seen (`planning/clip13/eyeline.mjs`) | the stop at (29.0, 4, 91.2); the pair lean on the parapet |
| W-35 | "Pell sits beside the fire" (on the summit) | the platform has no seat; the ring's top (45) is the fire's bed | Pell sits on the platform's floor in its south-east corner (I-130) |

2. **§3.2, the cast table:** `florinPigNight` (I-127), once the user agrees (U-117): Florin's nightclothes on the pig;
   the cast page's `florinPig` row to show it.
3. **§5, `common.js`:** `LIGHT_PALE`, `LIGHT_GREY`, `LIGHT_V_CLOUD`, `SCENE_LIGHT.gatePale`, `gateGrey`, `florinOnPigNight`,
   `foldedRobe`, `sitOnFloor` (§6.6).
4. **§6, the chapter VI row:** "natural night, then `dusk`, then `overcast`" reads in this plan as: the nights in clip 9's
   `LIGHT_V` (one clouded), the second dawn pale (`LIGHT_PALE`, not `dusk`: a dawn's sun is in the east), the third
   overcast (`LIGHT_GREY`, from `NATURAL_TIMES.overcast`). Suggest the row say so.
5. **Notes for the lead (joins with earlier plans):**
   - **Clip 12 → 13:** clip 12's E5 ends on the Great Beacon's peak from the south wall (the fade 48.60-49.10); clip 13's A1
     opens on the same peak from the same side at night (D1). No change to clip 12.
   - **Clip 10's I-102** says the bare foot is "for Florin in clips 10-13"; this plan puts both boots on in clip 13 (U-118).
     If the user wants the bare foot again, `barefootLeft` is one call.
   - **Clip 9's `wakeChain`** is called here with a times object of this clip's own (A3); clip 9 §6.6 already exports it
     taking `times`.
   - **Clip 11's `HOSTS_AT_GATE`** is used with `only: ['jin', 'qi']` (B); `hostsAtGate` takes `only` (clip 11 §6.6).
   - **Clip 9's A1 lens** (the peak from the mountain's side, (-36..-40, 24..30, -56..-58)): from there the tower's top is
     hidden by the spruce at (-69, 36, -76) (`planning/clip13/report.txt`, `peak start`, and `fix1.mjs` peakA/peakB). Clip 13
     uses a higher lens (peakC). If clip 9 shows the tower's top from that lens, check its still.
   - **Clips 11 and 12, a look from below to the walk:** from the bank or the bridge (z 81-86) a head on the walk is hidden
     by the parapet (z 78, top 15) unless it leans out over it; from the highway at z ≥ 88 a head leaning out at z 78.2 is
     seen (`eyeline.mjs`). Any shot of those clips that has a man below see the emperor's face (clip 11's Florin at the
     bridge's south end, z 83.6) wants the emperor leaning out, or the man further south.
