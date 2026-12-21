# Clip 1 · The Emperor's seal · ANNOTATED STORY (the speed process, 2026-12-09)

## Contact fixes (2026-12-16 02:00, the clips 1-9 builder): the grip sweep's SUNK and INTO

The sweep (`build-critic/grip-sweep/GRIP.md`) found Ilian's left forearm 27-28 cm inside the chair's left arm (SUNK, sitting) through every shot he sits in. The chair is fitted to every move he makes in it (film/README "Seats and beds", "Every move made in a seat, too", B-69): measured every 2nd frame (`build-critic/clip01/seat/seat.mjs`), his body reaches 0.53 m to the side between the seat and 0.8 m up, so the arms are side boards from the floor at 0.64-0.70 m, 0.11 m clear, and the back as wide. His arm is not changed. No lens or mark changed.

| Shot | Mark | Change this round |
| --- | --- | --- |
| hall | as before | the chair's arms out to 0.64-0.70 m (SUNK 28 cm -> none) |
| dump | as before | the chair, as hall |
| news1 | as before | the chair, as hall |
| news2 | as before | the chair, as hall |
| news3 | as before | the chair, as hall |
| seal1 | as before | the chair, as hall |
| seal2 | as before | the chair, as hall |

## Pocket kit round (2026-12-15 04:30, the clips 1-9 builder): the tilt sweep

PARITY_ROUND.md item 6 (CAMERA_SHOTS.md: a roll "in the chaos of a battle, never in calm dialogue"): every talking face here is level and keeps its push. The raid flash (raidOver, raidFace, chuFace) keeps its tilts: battle action.

| Shot | Mark | Change this round |
| --- | --- | --- |
| news2 | as before | level (the close-up kind's default 10 degrees was on it) |
| seal1 | as before | level (the default 10 degrees) |
| seal2 | lens of CAMERA_SHOTS S14 (his face, grief into resolve; level) | level (tilt 0): a talking face in calm dialogue (the tilt sweep, PARITY_ROUND.md item 6); its push kept (was -10) |

## Parity round (2026-12-15 02:00, the clips 1-9 builder): every shot's mark, and what the parity sheets changed

This table restates every shot's mark (SKILL_CALLS rule 0). Each shot's "falls short" line is in `build-critic/clip01/parity/PARITY.md`; the Change column says what this round did about it.

| Shot | Mark | Change this round |
| --- | --- | --- |
| hall | copy of ARM_ACTING G7 (putDown: the stamp, `armActingMoves.js:119`), in the wide of the hall | none: the user's lens kept |
| dump | copy of ARM_ACTING G7 (putDown with both hands: the armload on the pile) | none (as good) |
| news1 | copy of FACIAL_ACTING S3a (over the shoulder: he speaks; the Herald past Ilian) | none (as good) |
| toss | as Round 03 (ARM_ACTING G11, the toss) | as Round 03 |
| news2 | copy of FACIAL_ACTING S3b (he listens: notice, doubt; Ilian) | none (as good) |
| raidOver | as Round 03 (copy of CROWD_SHOTS C1 `chaseOver`) | as Round 03 |
| raidFace | as Round 03 (copy of CROWD_SHOTS C2 `chaseFace`) | as Round 03 |
| chuFace | as Round 03 (copy of CROWD_SHOTS A2 `standFace`) | as Round 03 |
| chuThree | as Round 03 (copy of CROWD_SHOTS A3 `standThree`) | as Round 03 |
| news3 | copy of FACIAL_ACTING S6 (the pair: the ruler seated, the messenger standing; `twoSharp`) | none: they face each other across the desk |
| seal1 | copy of ARM_ACTING G7 (putDown: the signet on the next decree) | none (as good) |
| seal2 | lens of CAMERA_SHOTS S14 (his face, grief into resolve, then the hall) | as before |


## Round rules 15-16 (2026-12-15): first-sight captions; dialogue shown (`EP/build-critic/captions-dialogue/AUDIT.md`)

Captions (rule 16, `CONTINUITY.md` 7, the story's `labels` as clip 11's `LABELS`, `clip01/timeline.js`): East-Hollow · the Emperor's hall · 686 BC (0.1-2.9), the Herald (3.05-5.95), Vira of Chu (13.65-16.15: `chuThree` 1.2 -> 1.5 s and `news3` 1.1 -> 0.8 s, the clip's length kept), Ilian (17.45-20.45). Each inside one subtitle or none, looked at on its frame (`EP/build-critic/clipNN/rule16/`).

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| (rule 15) `il-seal`: the oath, episode 1's citadel | "Does anyone still remember the oath?" (17.4-22.57) | no | low in the audit: the unanswered decree is under his hand; the oath is episode 1's citadel, not built in this world |

**Share: 0 shots added; 4 captions.**

I.1 (`STORY.md` here), 24.6 s, 738 frames. East-Hollow's hall (episode 1's Eastern Keep, door made bigger as its clip 20), grey dawn, natural look (interior, the door and the game's torches declared as sources).
Skill scenes from `film/references/skill-tests/NOTES.md`; arm moves are `cineGesture.js` calls as `src/cinema/skillTests/armActingMoves.js` Act IV (lines 116-119: `pickUp`, `give`, `take`, `putDown` with `CARRY = [.02, -.5, .5]`, `G.hold` at 133) calls them.

| Shot | At (s) | What we see and hear | Skill and made by |
| --- | --- | --- | --- |
| hall | 0.0 | the whole hall from its east corner; Ilian at his desk stamps the first decree (thump 0.95); the Herald comes in at the door with an armload, boots | camera-shots (a wide, a push-in); body-acting (`route` walk, seated pose); arm-gestures `putDown` (the stamp, armActingMoves.js 119) |
| dump | 3.0 (to 5.0) | the Herald at the pile sets the armload on it with both hands; the scrolls slide (3.35); he goes round to the desk | arm-gestures `putDown` with each arm (the test's 119, once a hand); `fewSharp` on his head |
| news1 | 5.0 (the line 6.0) | `he-news`: the Herald, over Ilian's shoulder, breathless | facial-acting S6 (ruler and messenger), the speaker's line; camera-shots OTS |
| news2 | 9.4 | Ilian listens: notice, then grief; "Chu crowned itself King": doubt | facial-acting S3 (the listener's own beat); `frameFor` closeUp |
| news3 | 12.4 | the two of them, both sharp, the ruler seated and the messenger standing | facial-acting S6 / camera-shots S15 (`twoSharp`) |
| seal1 | 16.6 | `il-seal`: "Another decree unanswered..." the signet comes down on the next decree (18.1) | arm-gestures `putDown`; `sharpOn` |
| seal2 | 20.0 | "Does anyone still remember the oath?" his face, one more thump (23.15), the hall | facial-acting (grief into resolve); `frameFor` |

Lines: `he-news` 6.00-16.46, `il-seal` 17.40-22.57. END 24.60 s. Sounds: hall bed and wind, thumps at 0.95, 18.10, 23.15, the Herald's boots, the scrolls set down 3.35, a chair's creak 17.1; episode 1's takes copied into `public/cinema-broken-e2/sfx/` (none newly recorded).
Carries over: the cast as `cast.html` (Ilian crowned, the Herald), the hall as episode 1's; clip 2 is Goldport's quay at noon (a cut to a new place, no seam to hold).
Story bends (dated 2026-12-09): the Herald's mud is not painted in this draft (no skill or game item paints a figure; INVENTIONS I1-1); the scrolls are the game's `paper` sheets in a heap, not rolled; the "stack sliding over" is heard (a paper rustle), not animated.

## Round 02 (the group-A skills fixer, 2026-12-14): the skills audit's fixes (`EP/build-critic/skills-audit/group-A/AUDIT.md`, clip 1)

No shot time, line or sound changed (24.60 s, 738 frames). Every lens is now the camera skill's own call: `fixed` (typed lenses), `sharpOn` (typed f-stops, focus mid-head) and `deep` (everyone at f/8) are gone. Frames: `EP/build-critic/clip01/skills-fix/frames-c`; sheets `skills-fix/fin.jpg` (a frame a shot) and `skills-fix/beside-fix.jpg` (each fixed beat beside its test).

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|------|--------|------------|-----------------------------------|-------|
| 1 | `hall` | 0.0-3.0 | Ilian stamps; the Herald comes in | `framedShot` on the two (`cineShots.js:197`), keys at 1.2 and 2.6 from the hall's east corner, pushed 5 %/s; `twoSharp` as CAMERA S15 (`cameraShotsFight.js:210`) | 2 |
| 2 | `dump` | 3.0-5.0 | the armload set on the pile | `framedShot` on the Herald (size .5, from the speed build's bearing); `fewSharp` (`cineCrowdShots.js:94`, as `armyRushBattleFocus.js:30`) | 1 |
| 3 | `news1` | 5.0-9.4 | `he-news`, breathless | FACIAL S6 the messenger's line (`facialActingFilm.js:298`): `shotKind('closeUp')`, the look rig's lens focused on his eyes (`cineLook.js:1047-1059`), pushed 6 %/s | 1 |
| 4 | `news2` | 9.4-12.4 | Ilian listens: grief, doubt | FACIAL S3 the listener's beat; CAMERA `last` close-up from front-left (`cameraShotsFilm.js:379`), rig lens on the eyes | 1 |
| 5 | `news3` | 12.4-16.6 | the two of them, ruler and messenger | CAMERA S15's two-shot (`cameraShotsFight.js:188`: `frameFor(pair, shotKind('twoShot'))`), from the side 72 degrees off Ilian's front so both faces read; `twoSharp` (`:210`) | 2 |
| 6 | `seal1` | 16.6-20.0 | `il-seal`, the signet comes down | close-up from his front-left at waist height (his face under the crown as he bows to stamp), the wax inside (`frameFor` `also`); rig lens on the eyes | 1 |
| 7 | `seal2` | 20.0-24.6 | "Does anyone still remember the oath?" | `cameraShotsFilm.js:379` close-up from front-right, pushed 8 %/s | 1 |

**The tilt follow-up (the lead, 2026-12-14).** Every head in the faces' list has its roll against the world held within 10 degrees after the face rig (`holdRoll` in `applyFaces`: the eye line against the horizontal, so a roll the neck or body carries is held too; clips 15 and 16 clamp the head's own roll at 10 degrees). A close-up's Dutch tilt stays the closeUp kind's 10 degrees (`cineShots.js:560`) but is turned against the head (`tilt: -10`) where the head leaned the lens's way, so the two never add. Changed here: `seal2` tilt -10 (the eye line in the picture -14.9 -> 4.7 degrees). The sweep found no head roll over 4 degrees. Frames `skills-fix/frames-t`.

## Round 03 (B-28, 2026-12-14): the Herald's news shown (the scene-max audit, `EP/build-critic/scene-max/OPPS-clip01.md`)

The length and every line's time are kept (24.60 s, 738 frames; `he-news` from 4.9 s). Three cutaways under the line that names each thing (CAMERA S12's grammar: cut in under the line, the voice runs over); the code is `clip01/flash.js` (people `flashCast`, crowds `flashCrowds`, action, faces and lenses `flashScenes`), staged in East-Hollow's own box on ground cleared for it (`clip01/sets.js`: three clearings, four huts). Each flash has its own light key (`e2Toss`, `e2Raid`, `e2Chu`: the same grey dawn, its shadow box on the flash).

**The menu pass** (SKILL_CALLS rule 0; `film/guides/SCENE_MENU.md` groups 4 a host, 5 a crowd running, 6 an order, 9 a dialogue; sheets `CROWD_SHOTS.jpg`, `ARM_ACTING.jpg`, `CAMERA_SHOTS.jpg`):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| CROWD_SHOTS C1 `chaseOver` (`T/crowdShotsFilm.js:338-339`, the mob `CS.fleeing` :253) | "Northern raiders are chewing up the borders" | yes: `raidOver` | |
| CROWD_SHOTS C2 `chaseFace` (the whip onto a face, `T/crowdShotsFilm.js:342-343`, faces :294) | the same line, one villager's fear | yes: `raidFace` | |
| CROWD_SHOTS A2 `standFace`, A3 `standThree` (`T/crowdShotsFilm.js:319-324`, `brandish` :191) | "southern Chu just crowned itself King" | yes: `chuFace`, `chuThree` | |
| ARM_ACTING VI the toss and the catch (`T/armActingMoves.js:130-139`, flight :222, side lens :238) | "every realm sent your decrees back unopened" | yes: `toss` | |
| ARMY_RUSH S24 `rout` (`T/armyRushBattleStory.js:92`) | the raid | no | the ones who run are villagers, not a beaten army: C1's fleeing mob is the scene for them |
| CAMERA_SHOTS S1 `watch` (rack focus, `T/cameraShotsFilm.js:336`) | `hall`, the Herald at the door | no | low row: `hall`'s framing is the approved two-shot; left for a later round |
| FACIAL S6 messenger, S3 listener | `news1`, `news2` | yes (Round 02) | |

| # | Shot | Film s | Story beat | Mark | Sharp |
|---|------|--------|------------|------|-------|
| 1 | `hall` | 0.0-3.0 | Ilian stamps; the Herald comes in | copy of CAMERA S15 two-shot (`cineShots.js:197`, `cameraShotsFight.js:210`) | 2 |
| 2 | `dump` | 3.0-5.0 | the armload on the pile | copy of CAMERA `framedShot` + `fewSharp` (`armyRushBattleFocus.js:30`) | 1 |
| 3 | `news1` | 5.0-8.5 | "Your Majesty..." | copy of FACIAL S6 (`facialActingFilm.js:298`) | 1 |
| 4 | `toss` | 8.5-10.2 | "...sent your decrees back unopened!": Aaron tosses the sealed decree back without a look; the herald catches it in both hands | copy of ARM_ACTING VI toss + catch (`T/armActingMoves.js:130-139`, flight :222, its side lens :238) | 2 |
| 5 | `news2` | 10.2-11.4 | Ilian listens | copy of FACIAL S3 listener (`cameraShotsFilm.js:379`) | 1 |
| 6 | `raidOver` | 11.4-12.6 | "Northern raiders are chewing up the borders": raiders overrun the hamlet, villagers flee toward the lens | copy of CROWD C1 `chaseOver` (`T/crowdShotsFilm.js:338-339`; `CS.advancing`, `CS.fleeing` :253); crowd | 3 (`deepLens`) |
| 7 | `raidFace` | 12.6-13.6 | one villager's fear, the whip back to the run | copy of CROWD C2 `chaseFace` (whip :342-343, `travelCam`) | 1-3 (`fewLens`) |
| 8 | `chuFace` | 13.6-14.7 | "and southern Chu...": Vira crowned, a smile | copy of CROWD A2 `standFace` (`T/crowdShotsFilm.js:319-321`) | 1 |
| 9 | `chuThree` | 14.7-15.9 | "...just crowned itself King!": her two captains raise their weapons, the host behind | copy of CROWD A3 `standThree` (`T/crowdShotsFilm.js:322-324`, `brandish` :191); crowd | 3 |
| 10 | `news3` | 15.9-17.0 | the two of them | copy of CAMERA S15 two-shot (`cameraShotsFight.js:188`) | 2 |
| 11 | `seal1` | 17.0-20.0 | `il-seal`, the signet comes down | copy of CAMERA close-up `frameFor` with `also` (the wax) | 1 |
| 12 | `seal2` | 20.0-24.6 | "Does anyone still remember the oath?" | lens only (`cameraShotsFilm.js:379` close-up) | 1 |

**Share: 11 of 12 shots copy a test scene (before: 6 of 7).** Crowd: `raidOver` (28 villagers, 15 raiders), `chuThree` (56 of Chu's host). Invented: none of the shots; the props and the ground are INVENTIONS I1-b28a-c.
