# Clip 23: IV.? the banner raised (Haldor's fist on the table; Bors's hand to his hilt)

## Round B-21 (2026-12-14, the group D skills fixer): the shots as built, each a copy of a test scene

The skills audit's group D, clip 23: the 2.6 s `bh` insert (an unreadable blue sleeve) dropped, its time given to `bo`, where Bors's hand goes to his hilt by `G.handOn` (spot `hip`, G17) with his proud face in the same picture; every lens by clip 12's lens kit (`clip12.js:337-344`: `few`/`lazy`/`framedAt`); the slam keeps its place and its shake (the 2026-12-12 fixes).

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | hg0 | 0.0-2.2 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) (front-left) | 1 |
| 2 | wide | 2.2-5.6 | the room; Bors comes in at the north door | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 3 |
| 3 | hs1 | 5.6-9.0 | Haldor: "Public righteousness..." | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 4 | slam | 9.0-12.6 | the fist on the table (10.0) | the clip's fixed lens and `impactCam` kept (2026-12-12); `fewSharp` on his head and the azure banner's top | 2 |
| 5 | hs2 | 12.6-16.6 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 6 | b2 | 16.6-20.4 | the two banners side by side | fixed lens kept; `fewSharp` on the two banners' tops | 2 (banner tops) |
| 7 | bo | 20.4-26.4 | Bors proud; his right hand to the sword at his hip (20.91), held | ARM_ACTING G17 `G.handOn` (`armActingMoves.js:176`; spot `hip`, his own right side, no pats) with G17's frame (`frameFor` waist-up, size 1.0) from his chest, 8 degrees down (I23-6); `fewSharp` on the head | 1 |
| 8 | gl | 26.4-30.8 | Galen | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 9 | hl | 30.8-33.2 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 10 | fin | 33.2-39.6 | the banners and the two | fixed lens kept; `fewSharp` on two tops and two heads | 4 |

## Round B-28 (2026-12-14, the scene-max builder): the column and the drill drums seen

OPPS-clip23 rows 1 (high) and 2 (medium). Two cutaways, both clip 22's places and people (`clip22/seen.js` with this clip's times, `only: ['drill', 'march']`; the world without East-Hollow, `makeSets({ seen: { east: false } })`). The lines, their times and the length (39.6 s) are unchanged: `hs2` gives its last 2.4 s to `col`, `fin` its last 3.8 s to `dril`.

**Menu pass:** CROWD S10 marchCrane (the column on "raise the banner across every frontier": used, `col`, its close; and over the drill, `dril`, its high drift and crane down); DRUMMING S5 (the corps before its host: used, `dril`'s close); CAMERA S1 `watch` (`b2`'s push and rack, low: not this round, `b2` keeps its fixed lens).

| # | Shot | Film s | Story beat | Kind | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | hs2 | 12.6-14.2 | Haldor: "First we build our vaults and armies," | copy of CAMERA S14 close-up | as B-21 | 1 |
| 5a | col | 14.2-16.6 | "then we raise the banner across every frontier": the relief column on Luvale's highway, the azure banner and the Emperor's crimson standard over its second rank | copy of CROWD S10 marchCrane (its close) + crowd | `crowdShotsFilm.js:349` (ahead of the van and low, giving way .45 m/s slower than it comes, rolled 2 degrees), 7 m ahead and looking up so the banners are in; the column clip 22's (`CS.marching`, `clip11.js:249-256`) | the van |
| 10 | fin | 33.2-35.8 | the two banners; Galen's last words | the clip's own fixed lens (as B-21) | | 4 |
| 10a | dril | 35.8-39.6 | "Qi must be ready to answer": the drill drums seen, four drummers beating the march on Goldport's parade square, the block of citizen-soldiers drilling behind; the drums swell into clip 24 | copy of CROWD S10 marchCrane into DRUMMING S5 + crowd | the high drift (`crowdShotsFilm.js:348`, three keys 1.4 s apart) and `CS.craneInto` down (`:350`, the f-stop opening from f/9 as it comes) into DRUMMING S5's lens (`drummingMoves.js:113`); the drummers `DR.drummer` on a march of 90 from soft to full (`drumBeats` power [.35, 1]) | f/9, then the 4 heads |

The other shots as B-21.

**Share:** before 6 of 10 shots copied a test scene; now 8 of 12 (`col`, `dril`), both with a crowd. `wide`, `slam`, `b2`, `fin` keep the clip's own lenses.

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`), and rule 0b (`film/guides/SKILL_CALLS.md`: restage, never invent business; `EP/build-critic/clip10/b30/SWEEP-0b.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `slam` | 8.8-10.0 | "slamming the banner onto the map" | rule 0b (I23-1, I23-2): Qi's azure banner no longer fetched at Haldor's belt; it lies on the table's rim since clip 22's first frame; G.pickUp (ARM_ACTING G6), a 10-frame lift beside his head, G.putDown at tempo .6 with a deeper lean (clip 10's slam, `clip10.js:120`), its `down` on E.SLAM | Haldor |

Not done, with why: ha-climax p3's treasury (low; the audit's "medium"); ga-end's dril moved to 30.8 (low). Captions: none due (CONTINUITY §7 has no clip 23 row).

## Round B-34 (2026-12-15): parity (`EP/build-critic/skill-share/PARITY_ROUND.md`; `film/guides/SKILL_CALLS.md` rule 0, the mark; rule 0c, the pocket kit)

Every shot's mark, from the parity sheets (`EP/build-critic/clipNN/parity/`, verdicts.json there) and the fixes made from them.

| # | Shot | Film s | Story beat | Mark | Parity fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `hg0` | 0.0-2.2 | the full grin | copy of CAMERA_SHOTS S1 | clip 22's last framing (hg), so the cut between the clips matches; the pull at +.1 s |
| 2 | `wide` | 2.2-5.6 | the room, Bors at the north door | invented: the room's establishing wide (no test scene films a room from its corner) | none |
| 3 | `hs1` | 5.6-9.0 | "Public righteousness and Qi's rise" | copy of CAMERA_SHOTS S1 | S1's two-shot and rack (fstop 1.4, push 7%) |
| 4 | `slam` | 9.0-12.6 | the banner slammed upright | copy of ARM_ACTING G6 | as B-33 (parity: the pick-up, the raise and the slam read) |
| 5 | `hs2` | 12.6-14.2 | "First we build our vaults and armies" | copy of CAMERA_SHOTS S14 | tilted 10 degrees, pushing 8% a second |
| 6 | `col` | 14.2-16.6 | the column under the banners | copy of CROWD_SHOTS S10 | as B-28: S10 marchCrane's close (crowdShotsFilm.js:349); the sheet set it against the crane's high drift |
| 7 | `b2` | 16.6-20.4 | the two banners side by side | lens of CAMERA_SHOTS S1 | the B-28 row "b2's push and rack: not this round" made: the focus pulled from Qi's banner to the Emperor's standard, push 6% |
| 8 | `bo` | 20.4-26.4 | Bors: "Now that is a Hegemon worth following!" | copy of ARM_ACTING G17 | size 1.0 -> .82: his hand on the hilt at his hip is in the picture |
| 9 | `gl` | 26.4-28.8 | Galen: "Good." | copy of CAMERA_SHOTS S1 | gl (4.4 s) cut in two, gl and gl2 |
| 10 | `gl2` | 28.8-30.8 | "Build our vaults and drill our citizen-soldiers first" | copy of CAMERA_SHOTS S1 | over Galen's shoulder to Haldor as he hears it |
| 11 | `hl` | 30.8-33.2 | Haldor | copy of CAMERA_SHOTS S1 | from the other side of his front (-15 degrees, size 1.5), not gl2's frame again |
| 12 | `fin` | 33.2-35.8 | the two banners, the two men | invented: the clip's closing frame on the two banners (as B-28) | none |
| 13 | `dril` | 35.8-39.6 | the drill on the square | copy of DRUMMING S5 | the mark corrected, as clip 22's |

Not made, with why (B-34): none left for time; the treasury (B-33) needs a set no place has (rule 0c: dear).

## Round B-34 follow-up (2026-12-15): the treasury from the pocket kit's index (rule 0c), the tilt sweep (item 6)

| # | Shot | Film s | Story beat | Mark | Parity fix |
|---|---|---|---|---|---|
| 1 | `fTre` | 12.60-12.90 | "First we build our vaults" (ha-climax p3) | copy of CAMERA_SHOTS S12 | a 9-frame flash of Goldport's treasury, its east side, gold and chests (places.js `goldportTreasury`): S12 flashA's lens; hs2 1.6 -> 1.3 s |
| 2 | `hs2` | 12.90-14.20 | Haldor ("...and armies") | copy of CAMERA_SHOTS S14 | level now (item 6: a plan, not a rage), S14's push of 8%/s kept |
| 3 | `bo` | 21.0-27.0 | Bors: "Now that is a Hegemon worth following!" | copy of ARM_ACTING G17 | level now (item 6: praise, no battle) |

Not made (follow-up): none.

## Round B-39 (2026-12-16): arms in another body (B-37) and the sheathed sword in the floor

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `hg0`, `wide` | 0-5.7 | Haldor and Galen change places along the rim | the B-37 rule: marks set by the reach | Haldor starts 0.33 m further west (-3.33, as clip 22 now ends); Galen goes round behind him at z 7.85 (was 8.75: their heads met, 11.7 cm, at 3.1-3.4 s) and waits at -3.4 (was -3.0), setting off 0.2 s sooner, back 0.4 s later: the nearest parts 2.7 cm at the pass before the last move, now over 10 cm; INTO empty |
| 2 | `bo` and on | 5.0-39.6 | Bors at the table's east end, his hand on the hilt | the B-37 rule | his mark 0.15 m further east (0.0): his fist on the hilt was 5.5 cm from Haldor's forearm |
| 3 | every shot with Bors | 0-39.6 | Bors's sword sheathed at his right hip | cast page: a sheathed sword hangs at the hip, angled back | worn on a belt group on the hips, 49 degrees back, its tip about 11 cm over the floor; was straight down the thigh, 34-38 cm into the floor for the whole clip (b38/low-sweep.txt) |
| 4 | `fin` | 33.9-37.7 | the closing group | the lens | fov 34 -> 40 and 2 degrees west: Galen's head (0.4 m further west) was past the left edge (scout HEAD) |
| 5 | every war-room shot | 0-39.6 | Haldor at the rim | the coordinator: a body clears furniture by 0.1 m | his marks at the rim at z 9.22 (were 9.55-9.6): his buckle and cuffs were 3-9 cm inside the table's top; Galen's pass behind him at z 7.7, at least 1.35 m from him; Haldor walks along the rim at z 9.05 and steps up to his mark (his right arm swung into the top at 9.22) |
