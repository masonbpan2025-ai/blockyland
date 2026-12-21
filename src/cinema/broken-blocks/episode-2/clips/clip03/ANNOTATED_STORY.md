# Clip 3 · Xander's reign of chaos · ANNOTATED STORY

## Contact fixes (2026-12-16 02:00, the clips 1-9 builder): the grip sweep's SUNK and INTO

The sweep found the knight's left fist 8 cm in Xander's right forearm as he takes the medal (INTO, 7.1-7.4 s), and the murdered duke's shin 19 cm in the floor (SUNK, 11.7-11.9 s). The take's offset was the test's own (armActingMoves.js:118, off [.15, 0, -.03]), along the line the two face on; here the two fists are side by side across the medal (off [0, 0, -0.34]: a fist's width and 0.1 m), and the medal goes from the one fist to the other over the four frames of the taking. The duke is laid as BODY_ACTING's test lays a body (bodyActingBasics.js:262-271: lain, his legs straight on his back; grounded, lifted onto the floor within 1 cm; laid flat one frame sooner, as the test's downed(), where the pitched last frame left a shin 12 cm in the floor), in `clips/flashes/murder.js`, so clip 10 takes it too.

| Shot | Mark | Change this round |
| --- | --- | --- |
| medal | as before | the knight's fist beside the duke's across the medal (INTO 8 cm -> none) |
| murder | as before | the duke laid and grounded (SUNK 19 cm -> none) |

## Pocket kit round (2026-12-15 04:30, the clips 1-9 builder): the captains' flash on Yan's ground; the throne as a place; the tilt sweep

Made with the pocket kit (film/guides/SKILL_CALLS.md rule 0c; `clips/flashes/v2/giants.js` the worked example): Yan's keep (`places.js` yanKeep, `raisePlaces(['yan'])`) raised in this clip's world, with clip 24's white field before its gate (`clips/flashes/v2/frontier.js`). The captains stand on the snow before the keep's gate and wall, not on the wall walk: clip 24 shows Yan from the field and its gate, never the walk's top. The throne and its dressing are now `clip03/throne.js` (`raiseThrone`; `places.js` goldportThrone): the hall's picture is unchanged. The tilt sweep: wylan2 level; Xander's raging decree (decree1, decree2, decree2B, out) keeps its tilt; the medal flash's block lens keeps its 6 degrees (the execution).

| Shot | Mark | Change this round |
| --- | --- | --- |
| wylan2 | copy of CAMERA_SHOTS S14 (Wylan hears his stipend cut; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was -10) |
| decree2 | copy of CAMERA_SHOTS S14 (as decree1) | 2.4 s -> 1.4 s: cut by the flash; its lens runs on in decree2B |
| yanF | copy of CAMERA_SHOTS S12 (the flash: 9 frames, the montage's medium, pushed 30% a second) | new: the two frontier captains (copies of the hall's two) in the snow before Yan's gate, grief, Yan's light (realmYan), on "...no relief for you this winter" (31.6-31.9 s) |
| decree2B | copy of CAMERA_SHOTS S14 (as decree1: decree2's own lens, run on) | new: the wind-up after the flash (0.7 s) |

## Parity round (2026-12-15 02:00, the clips 1-9 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). Each shot's "falls short" line is in `build-critic/clip03/parity/PARITY.md`; the Change column says what this round did about it.

| Shot | Mark | Change this round |
| --- | --- | --- |
| hall | copy of FACIAL_ACTING S5 (the court dolly, `facialActingFilm.js:302` lineCam) | none: the user's lens kept (B-02) |
| throne | copy of BODY_ACTING S15 (the kick; as B-28 "BODY VII kick"; the first sheet compared S16, the fall) | the mark corrected (S15, was S16); no lens change |
| steps | invented: the scroll hopping down the dais steps, a thing and not a person; no test scene films an object | as before |
| bors | lens of CAMERA_SHOTS S14 (the close-up pushed in; level: Bors and Galen whisper across the hall, 21 m apart, so no over-the-shoulder pair can be had) | as before |
| medal | copy of ARM_ACTING G7 (give and take, `T/armActingMoves.js:117-118`) | none (as good) |
| block | copy of BODY_ACTING S10 (the two-handed overhead lift; the first sheet compared S12, the point; `T/bodyActingMoves.js:424-430, 455`) | the mark corrected (S10, was S12); no lens change |
| borsB | lens of CAMERA_SHOTS S14 (as bors) | as before |
| murder | copy of SWORD_FIGHT S10 (the finisher, `T/swordFightMoves.js:295-335, 365-371`) | none (as good) |
| captains | copy of FACIAL_ACTING S6 (the pair at the eyes' height, `facialActingFilm.js:306` pairCam) | none: the dais stands in front of them |
| bors2 | lens of CAMERA_SHOTS S14 (as bors) | as before |
| galen | lens of CAMERA_SHOTS S14 (as bors) | as before |
| wylan | lens of CAMERA_SHOTS S14 (his first sight, his caption) | as before |
| captains2 | lens of CAMERA_SHOTS S14 (cap1 from his front, head bowed) | as before |
| decree1 | copy of CAMERA_SHOTS S14 (the tilted close-up pushed in: Xander, tilted 10 degrees) | the push 6% -> 8% a second, as the test |
| wylan2 | copy of CAMERA_SHOTS S14 (Wylan hears his stipend cut) | tilted 10 degrees against his head's lean, pushed 8% a second |
| decree2 | copy of CAMERA_SHOTS S14 (as decree1) | the push 6% -> 8% a second |
| throw | copy of ARM_ACTING G12 (the overarm throw from the side, `armActingMoves.js:239`) | none (as good) |
| hit | lens of CAMERA_SHOTS S13 (the thrown thing arrives: the melon on cap1's helmet) | as before |
| out | copy of CAMERA_SHOTS S14 ("Get out!", tilted) | the push 6% -> 8% a second |
| fin | copy of FACIAL_ACTING S5 (the court dolly, every face its own) | none: the user's lens kept (B-02) |


## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Captions (rule 16, `CONTINUITY.md` 7, the story's `labels` as clip 11's `LABELS`, `clip03/timeline.js`): Qi · the Gilded Throne Hall, Goldport (0.1-3.0), Bors (13.75-16.35), Galen (16.95-19.35), Wylan (20.45-22.95: `wylan` 2.0 -> 2.6 s, `captains2` 4.0 -> 3.4 s, no line moved). Each inside one subtitle or none, looked at on its frame (`EP/build-critic/clipNN/rule16/`). The user's rule of the day (no "kill", no 杀): `ba-whisper`'s subtitle 无故暗杀了 is 无故谋害了 (both places; subtitle only, no new take; the English "murdered" stays until the user answers).


| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CAMERA S12 flash (`cameraShotsFilm.js:369`) of the two captains on a snowbound wall | "They haven't been relieved since last winter" (`ga-whisper` p2) | no | low in the audit (optional, and Yan's wall is clip 24's set) |

**Share: 0 shots added; 4 captions.**

I.3, the Gilded Throne Hall by day. Lines, voices and sounds as the speed build (2026-12-09) and the user's B-02 (no swords in hands, the widened throne). The user: "clip 3 looks good"; `hall` and `fin` keep the framing and composition the user approved. This file was created in the skills-fix round (2026-12-14).

## Round 02 (the group-A skills fixer, 2026-12-14): the skills audit's fixes (`EP/build-critic/skills-audit/group-A/AUDIT.md`, clip 3)

- The white-washed `throne` shot was a glare fault: the two window lights over the dais (`clip03/sets.js:32`) hung 1.2 m from the white quartz east wall at 30 cd, so that wall took about 23 times the light of the rest, and bloom and the lens washed the shot white. They now hang 4.4 m off the wall, in front of the dais, at about half (`win(13.4, 12.8, z, 16, 20)`). The duke is lit from the front and the kick reads.
- `melon` (1.6 s) is split into `throw` 32.6-33.1 and `hit` 33.1-34.2, each its own moving shot (`timeline.js`; length 37.2 s unchanged; the sound is on `E`, unchanged).
- The court: the five nobles stand on `A.lineup` idles (`cineActing.js:1268`, as `bodyActingMoves.js:61`) with five court stances of their own (LINEUP's are fighters' stances), not one REST each.

Frames: `EP/build-critic/clip03/skills-fix/frames-d`; sheets `skills-fix/fin.jpg`, `skills-fix/beside-fix.jpg`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|------|--------|------------|-----------------------------------|-------|
| 1 | `hall` | 0.0-2.0 | the court, the duke on the throne | the user's lens kept (position, aim, fov 50), its move now FACIAL S5's court dolly (`facialActingFilm.js:302` `lineCam`: a slide along the line, `truck` .35 m, with a push of 3 %/s); `fewSharp` (`cineCrowdShots.js:94`) on three nobles and Wylan | 4 |
| 2 | `throne` | 2.0-3.9 | he kicks the scroll off the dais | `framedShot` on Xander from the speed build's bearing, low (1.1 m), his sole at the kick inside (`also`); rig lens on his eyes | 1 |
| 3 | `steps` | 3.9-6.2 | the scroll hops down the steps | a thing, not a figure (frameFor sizes figures, `cineShots.js:146`): the speed build's lens laid on the steps, kept, as clip 16's `prints`, now pushed with an arc; `fewSharp` on the scroll and the duke | 2 |
| 4 | `bors` | 6.2-10.8 | Bors: "Gold medals at sunrise..." | `shotKind('closeUp')` (`cameraShotsFilm.js:379`), rig lens on the eyes, pushed 3 %/s | 1 |
| 5 | `captains` | 10.8-13.0 | the two captains kneel with their melons | FACIAL S6's eye-height two-shot (`facialActingFilm.js:306` `pairCam`, eye height) as `framedShot` with `shotKind('twoShot')`, from 60 degrees off their front (in front of them the dais steps stand where the lens would be); `twoSharp` | 2 |
| 6 | `bors2` | 13.0-16.9 | "Xander's completely lost his mind." | close-up, rig lens | 1 |
| 7 | `galen` | 16.9-20.4 | Galen | close-up, rig lens | 1 |
| 8 | `wylan` | 20.4-22.4 | Wylan | close-up, rig lens | 1 |
| 9 | `captains2` | 22.4-26.4 | Galen: "...those captains" on cap1 | close-up front-right, low (he kneels with his head bowed), rig lens | 1 |
| 10 | `decree1` | 26.4-28.6 | the decree | close-up, rig lens | 1 |
| 11 | `wylan2` | 28.6-30.2 | Wylan hears his stipend cut | close-up, rig lens | 1 |
| 12 | `decree2` | 30.2-32.6 | "...Now get out!" | close-up, rig lens | 1 |
| 13 | `throw` | 32.6-33.1 | he hurls the melon | ARM G12's lens from the side of the throwing arm (`armActingMoves.js:239`: about 68 degrees off his front, 1.4 m up, fov 36, an arc of .4), as `framedShot` | 1 |
| 14 | `hit` | 33.1-34.2 | it bursts on cap1's helmet | `framedShot` on cap1 at `E.HIT`, front-left, pushed 5 %/s; rig lens | 1 |
| 15 | `out` | 34.2-35.8 | "Get out!" | close-up, rig lens | 1 |
| 16 | `fin` | 35.8-37.2 | the hall, still | the user's lens kept, the court dolly's move (`truck` .25 m, push 2 %/s); `fewSharp` on the two captains and Wylan; the nobles on their `lineup` stances | 3 |

**The tilt follow-up (the lead, 2026-12-14).** Every head in the faces' list has its roll against the world held within 10 degrees after the face rig (`holdRoll` in `applyFaces`: the eye line against the horizontal, so a roll the neck or body carries is held too; clips 15 and 16 clamp the head's own roll at 10 degrees). A close-up's Dutch tilt stays the closeUp kind's 10 degrees (`cineShots.js:560`) but is turned against the head (`tilt: -10`) where the head leaned the lens's way, so the two never add. Changed here: `decree1`, `decree2`, `out` tilt -10 and Xander's roll (his sprawl's 13-15 degrees) held at 10: the eye line in the picture -21.2 -> 5.2 (decree1), -34.7 -> -10.9 (decree2), -24.3 -> -0.2 (out). `captains2` from his front, level (tilt 0): from 40 degrees his bowed head read as a 36-degree lean; his roll -11..-13 -> -10. `throne` -16.4 -> -12.7 (roll 13.2 -> 10), `hit` cap1 36.5 -> 16.4 (roll -18 -> -10.4; the rest is the recoil's pitch seen from the side). Frames `skills-fix/frames-t`.

## Round B-28 (2026-12-14): Bors's three deeds shown (the scene-max audit, `EP/build-critic/scene-max/OPPS-clip03.md` row 1)

The length and every line's time are kept (37.2 s): Bors's close-up (4.6 s) and the captains' (2.2 s) are split round three flashes cut in under the words that name them (CAMERA S12's grammar: the voice runs over). Code: `clip03/flash.js` (the medal and the block), `flashes/murder.js` with `flashes/murderTimes.js` and `flashes/arm.js` (the murder, built once and shared with clip 10). Each flash poses only its own people and has its own light: the medal `e2Medal` (a low warm sunrise, `SUNRISE`), the block `e2Block` (noon), the murder `e2Murder` (noon, the hall's two west windows' lights on only in it).

**The menu pass** (SKILL_CALLS rule 0; SCENE_MENU groups 1 a fight, 2 a death, 8 a court, 9 a dialogue; sheets `ARM_ACTING.jpg`, `BODY_ACTING.jpg`, `SWORD_FIGHT.jpg`, `CAMERA_SHOTS.jpg`):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| ARM_ACTING G7 give and take (`T/armActingMoves.js:117-118`) | "Gold medals at sunrise" | yes: `medal` | |
| BODY_ACTING VI the two-handed lift (`T/bodyActingMoves.js:424-430`, beat :455, lens :553) | "chopping blocks by noon" | yes: `block`, cut before the blade falls | |
| SWORD_FIGHT S10 the finisher (`T/swordFightMoves.js:295-335`, `finisherSlowMo`, `onStruck` :365-371) | "Luvale's visiting duke murdered" | yes: `murder` (as clip 5 copies it, `clip05.js:77-125`) | |
| CAMERA_SHOTS S12 the flash cut (`T/cameraShotsFilm.js:366-374`) | the three cut-ins | yes, as the cut; each flash 1.1-1.6 s, not 9 frames: each holds a whole action (a give, a lift, a cut and a fall) | |
| FACIAL_ACTING S5 the court, every face its own, with S1's staggered follow (`T/facialActingFilm.js:126-130, 296-302`) | "nervous court laughter cutting to silence", after the melon | in part: each noble laughs at the burst on his own beat and drops to fear one after another on the duke's glare (`hit`, `out`, `fin`), the laugh take cut dead at `out` (`clip03/sound.js`); `fin` keeps the user's framing (B-02) with two nobles sharp | the dolly lens itself: `fin` is the user's approved composition, and the nobles are small in it |
| CAMERA_SHOTS S1 `watch` rack focus | Bors at his pillar | no | row 3 (low) |

| # | Shot | Film s | Story beat | Mark | Sharp |
|---|------|--------|------------|------|-------|
| 1 | `hall` | 0.0-2.0 | the court's laughter | copy of FACIAL S5 court dolly (`facialActingFilm.js:302`) | 5 |
| 2 | `throne` | 2.0-3.9 | the kick | copy of BODY VII kick | 1 |
| 3 | `steps` | 3.9-6.2 | the scroll down the steps | lens only | 2 |
| 4 | `bors` | 6.2-7.0 | "Gold medals at sunrise," | lens only (S14 close-up) | 1 |
| 5 | `medal` | 7.0-8.1 | Xander beaming gives a gold medal to a kneeling knight, on the terrace at sunrise | copy of ARM G7 give + take (`T/armActingMoves.js:117-118`); the kneel clip 3's own (collapse 'knees') | 2 |
| 6 | `block` | 8.1-9.4 | "chopping blocks by noon": the knight at the block, the headsman's sword up in both hands, cut before it falls | copy of BODY VI two-handed lift (`T/bodyActingMoves.js:424-430, 455`; lens :553 from the front) | 2 |
| 7 | `borsB` | 9.4-10.4 | "he even had..." | lens only (S14 close-up) | 1 |
| 8 | `murder` | 10.4-12.0 | Luvale's duke cut down at Xander's table | copy of SWORD S10 finisher (`T/swordFightMoves.js:295-335, 365-371`) | 2 |
| 9 | `captains` | 12.0-13.0 | the captains kneeling with the melons | copy of FACIAL S6 pair (`facialActingFilm.js:306`) | 2 |
| 10-20 | `bors2` ... `fin` | 13.0-37.2 | unchanged | as Round 02 (throw: ARM G12; fin: FACIAL S5) | |

**Share: 8 of 20 shots copy a test scene (before: 5 of 16).** Crowd: none. Invented: the props of the flashes (INVENTIONS I3-b28a-c).
