# Clip 0 · The opening: the logo, the hooks, the title · ANNOTATED STORY (the speed process, 2026-12-14)

The logo (4.0 s), twelve hooks cut from clips 7, 13, 15, 19 and 24 (16.2 s), the title card (3.0 s): 23.2 s, 695 frames. Each hook is its clip's own frames at its own film times, baked from the clip's current Theater bundle (`clip00/hooks.mjs`), with its own voice, story and ambience stems (I0-1, I0-2). Times: `clip00/timeline.js`. Re-timed 2026-12-17 (Round 03 below) to the clips as rebuilt since the first bake.

| Shot | At (s) | What we see and hear | Source (clip, shot, its film time) | Skill scene |
| --- | --- | --- | --- | --- |
| logo | 0.0 | the Blocky Studio logo, its own sound | the skill test, whole | `block-studio-logo` (`createBlockStudioLogo`, `cameraAt`, `lightStage`, `studioLogoSoundtrack`) |
| ride | 4.0 | P.1 Haldor and Bors at the gallop in the gorge, his hand on the buckle; hooves | 7 `brag` 21.6-22.8 (ha-brag left out: mid-sentence) | the source's (HORSE_RIDING gaits) |
| draw | 5.2 | P.1 Galen at full draw behind the bush; the creak | 7 `draw` 24.37-25.33 | ARCHERY S2 / CAMERA S13 (the source's) |
| loose | 6.17 | P.2 the release, into the slow motion; TWANG | 7 `loose` 25.33-26.1 | ARCHERY S2 slow shot (B-03, B-07) |
| hit | 6.93 | P.2 the arrival: CLANG on the buckle, over the croup into the clay; thud | 7 `loose`-`hit`-`fall` 27.9-29.33 | ARCHERY S2; ARMY_RUSH S11 (over the croup) |
| ledge | 8.37 | P.3 Galen, the bow lowered | 7 `spot` 32.7-33.4 (ba-gasp left out) | the source's |
| wink | 9.07 | P.4 the "dead" rider, red at the mouth, winks at Bors | 7 `dying` 36.03-36.73 (was `arrive` 35.3-36.0: that shot is now Bors's face) | FACIAL S4 (the source's) |
| dying | 9.77 | P.4 ha-dying: "...my boots... blaaagh...", the arm falls | 7 `dying3` 41.67-43.2 | FACIAL, BODY (the source's) |
| pileup | 11.3 | Longspoon: the golden cavalry slides into the boards, "I can't stop!" | 13 `burst`-`breach` 21.3-22.53 (was 15.0-16.45) | ARMY_RUSH S9-S10, S21 (the source's) |
| charge | 12.53 | Corin's "RIDE!", Luvale's drum | 15 `chg`-`thun` 34.33-36.53 (was -36.27) | `drumming`, FACIAL (the source's) |
| blade | 14.73 | Kestrel: the dagger at Haldor's chin, the sleeve taken, the snap zoom on the blade | 19 `gloat3`-`grab`-`snap` 41.4-42.98 (was `draw` 21.9-22.6, B-35 moved it) | SWORD S2, BODY S11 (the source's) |
| choose | 16.3 | "Choose, Duke of Qi." | 19 `ck` 47.95-49.95 (was 25.6-27.73) | FACIAL S2 (the source's) |
| ram | 18.3 | Yan: the raiders' ram at the north gate, THUD THUD | 24 `rm1` 19.45-21.3 (was 19.5-20.8: only the first THUD) | ARMY_RUSH S19, episode 1's ram (the source's) |
| title | 20.17 | black, the title card; the buckle's CLANG again, the theme | episode 1's card, STORY's words | none (I0-3) |

- Sound: the sources' music is left out; one `strings` bed under all the hooks, the theme alone under the card. Subtitles for the words kept (`LINES`, no takes: the voices are in the hooks' stems).
- Clips 12-16 are still changing: `bash S/clips/clip00/make.sh 12,13,14,15,16` bakes their hooks again and rebuilds theater0.

## Round 02 (2026-12-15, the lead's parity round): every shot's canonical mark

A hook is its source clip's own frames baked (`clip00/hooks.mjs`), so each hook's mark names the test scene the source shot copies (the source clip's plan and `SHARE.md`): a hook is a copy when its source shot is. Nothing in the picture changes in this round.

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `logo` | 0-4.0 | the Blocky Studio logo | copy of the `block-studio-logo` skill's own scene, whole (not on the menu: `createBlockStudioLogo`, `cameraAt`, `studioLogoSoundtrack`) | copy |
| 2 | `ride` | 4.0-5.2 | Haldor and Bors at the gallop | copy of HORSE_RIDING S6 `glance` (clip 7 `brag`) | copy |
| 3 | `draw` | 5.2-6.2 | Galen at full draw | copy of ARCHERY S2 `draw` (clip 7 `draw`) | copy |
| 4 | `loose` | 6.2-6.9 | the release, slow | copy of ARCHERY S2 `slow` (clip 7 `loose`) | copy |
| 5 | `hit` | 6.9-8.4 | CLANG on the buckle, over the croup | copy of ARCHERY S2 `hit2` and HORSE_RIDING `struck4` (clip 7 `loose`-`hit`-`fall`) | copy |
| 6 | `ledge` | 8.4-9.1 | Galen, the bow lowered | copy of ARCHERY S2 (the archer after the shot; clip 7 `spot`) | copy |
| 7 | `wink` | 9.1-9.8 | the "dead" rider winks | copy of FACIAL_ACTING S4 (clip 7 `arrive`) | copy |
| 8 | `dying` | 9.8-11.3 | "...my boots... blaaagh..." | copy of FACIAL_ACTING S4 (clip 7 `dying3`) | copy |
| 9 | `pileup` | 11.3-12.53 | the golden cavalry slides into the boards | copy of ARMY_RUSH_BATTLE S9 and S21 (clip 13 `burst`-`breach`) | copy + crowd |
| 10 | `charge` | 12.53-14.73 | Corin's "RIDE!", Luvale's drum | copy of DRUMMING S14 (clip 15 `chg`-`thun`) | copy + crowd |
| 11 | `blade` | 14.73-16.3 | the dagger at Haldor's chin (re-timed 2026-12-17; the mark below is the old `draw` shot's, to be re-read for `gloat3`-`snap`) | copy of CROWD_SHOTS S3 (clip 19 `gloat3`-`snap`) | copy |
| 12 | `choose` | 16.3-18.3 | "Choose, Duke of Qi." | copy of FACIAL_ACTING S2 (clip 19 `ck`) | copy |
| 13 | `ram` | 18.3-20.17 | the raiders' ram at Yan's gate | copy of ARMY_RUSH_BATTLE S19 (clip 24 `rm1`, episode 1's ram) | copy + crowd |
| 14 | `title` | 20.17-23.17 | the title card | invented: episode 1's card, the story's words (I0-3); nothing on the menu is a title card | invented |

## Round 03 (2026-12-17, before the full-movie render): the hooks re-timed to the rebuilt clips

The hooks were baked on 2026-12-14; every source clip has been rebuilt since and some restaged, so the hooks' source times are corrected from the clips' current `timeline.js`, their voice stems' loudness (`clip00/env.py`) and frames drawn from their current bundles. The picture is still the sources' own frames; the clip is now 695 frames (23.17 s).

| Hook | Was (source s, length) | Now | Why / what it shows |
| --- | --- | --- | --- |
| `ride` 7 | 21.6, 1.2 | same | Haldor patting the buckle at the gallop (E.PAT 21.6) |
| `draw` 7 | 24.37, .97 | same | Galen at full draw |
| `loose` 7 | 25.33, .77 | same | the release |
| `hit` 7 | 27.9, 1.43 | same | the arrow's arrival, over the croup (story stem's CLANG from 28.1) |
| `ledge` 7 | 32.7, .7 | same | Galen, the bow lowered (`spot` 32.63) |
| `wink` 7 | 35.3, .7 | 36.03, .7 | `arrive` (34.53-36.03) is now Bors's face; Haldor's wink is the first 0.7 s of `dying` (36.03), before "Tell" at 36.88 |
| `dying` 7 | 41.67, 1.53 | same | ha-dying starts 36.68: "my boots" 41.7, "blaaagh" ~42.3-43; the line at 41.68 stays |
| `pileup` 13 | 15.0, 1.45 | 21.3, 1.23 | the take is now "Hold! Hold! I can't stop!" 19.8-22.55 (`burst` 19.77): kept from the gap before "I can't stop!" (21.5) to the end of the breach shot (22.53); line at 21.5 |
| `charge` 15 | 34.33, 1.93 | 34.33, 2.2 | "RIDE!" 34.5-35.3 as before; 0.27 s longer to hear the first drum hit (36.0) |
| `blade` 19 | 21.9, .7 | 41.4, 1.58 | B-35 restaged the clip (58.63 s): the dagger comes up 40.73-41.28, the sleeve at 41.83, the snap on the blade 42.43; the run shows the dagger at Haldor's chin, then the sleeve, then the blade |
| `choose` 19 | 25.6, 2.13 | 47.95, 2.0 | ke-knife starts 41.633; "Choose, Duke of Qi." is 48.0-49.8 in the stem (`ck` 46.43-50.63); line at 48.0 |
| `ram` 24 | 19.5, 1.3 | 19.45, 1.85 | THUD at 19.5 and 20.9 (story stem; `rm1` 19.0-21.7); both heard now |

Clip-0 times after this round: ride 4.0, draw 5.2, loose 6.17, hit 6.93, ledge 8.37, wink 9.07, dying 9.77, pileup 11.3, charge 12.53, blade 14.73, choose 16.3, ram 18.3, title 20.17.
