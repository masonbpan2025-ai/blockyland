# Clip 26: V.3 the host musters

## Round B-21 (2026-12-14, the group D skills fixer): the shots as built, each a copy of a test scene

The skills audit's group D, clip 26, and the lead's first fault: `sh` (19.6-23.2) was black for its whole length. Cause: its look's subject list was empty (`SUBJ.sh = []`); `cineLook`'s `subjectPoint([])` made a NaN subject, the lights went NaN, and the cinema bloom spread them over the whole frame (fast quality drew it). Now `sh` has its three men as subject and is restaged as CROWD S3. Every lens by clip 12's lens kit (`clip12.js:337-344`: `few`/`lazy`/`framedAt`).

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | gr | 0.0-2.8 | Haldor (on from clip 25) | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) (front-left: Galen out of the foreground) | 1 |
| 2 | hm | 2.8-6.4 | the helmet taken up (4.7) and put on (5.3) | ARM_ACTING G6 `G.pickUp` (`armActingMoves.js:116`, lean .12) and G7 `G.putDown` at the crown (`:119`); CAMERA S1 twoShot framed on both at the grab | 2 + the helmet |
| 3 | pw | 6.4-8.7 | the parade: along the front rank, out and up | CROWD S1 `passAndRise` (`crowdShotsFilm.js:315-316`), 2.3 s, smeared in the pass as the test | 0 (the pass), then the wide |
| 4 | ps | 8.7-9.5 | Haldor before the host | CROWD S2 (`crowdShotsFilm.js:319`): size 2.3 chest front-left, `fewLens` 10 | 1 |
| 5 | dr | 9.5-11.9 | Galen's "Prime Minister Galen is right" | fixed lens kept, `fewSharp` | 2 |
| 6 | hh | 11.9-13.8 | "Qi keeps its word" | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 7 | lh | 13.8-17.5 | the golden sword raised (13.9), "Sound the war drums!" | CAMERA S4 lowHero (`cameraShotsFilm.js:323`, `:346`: HERO_LENS, HERO_KEYS, weapon 1 from the raise); ARMY_RUSH `orderMan`'s up in 3 frames on its own bodies (`armyRushBattleFilm.js:598-601`, Haldor's out .22, I26-10) | 1 |
| 8 | dm | 17.5-19.6 | the drums | DRUMMING S5 (`clip12.js:378`): `fewSharp` on the drummer's head and the skin, soft 2.5 | 2 |
| 9 | sh | 19.6-23.2 | three front-rank swordsmen beat their boards on the drums; the host brandishes behind | CROWD S3 frame (`crowdShotsFilm.js:323-324`: .54 knee, side 3, fov 40, weapon 1, also the other two, truck and push); `fewSharp` on the three (I26-9); the sword kit's high guard (`cineSwordFight.js:192`) and a beat each drum beat, the blade's middle on the board's face, edge-first (I26-8; the sword seated the kit's way as clip 14's kitProps); the host's cheer (the crowd test's brandish) | 3 |
| 10 | rw | 23.2-25.9 | "HONOR THE EMPEROR!": the roar | CROWD S1 `passAndRise` along the southern front rank | 0 (the pass), then the wide |
| 11 | cd | 25.9-30.0 | "MARCH!" and the end card | S1's wide carried on | 0 |

## Round B-28 (2026-12-14, the scene-max builder): the drums double, and the last picture rises over them

OPPS-clip26 rows 1 (high) and 2 (medium). The corps beats a march of 80 from the cut to the square (soft, power .6) and doubles on the order (160, power 1.1: `drumBeats` with two sections, DRUMMING S5-S7, `drummingStory.js:40-41`); the cut to `dm` is on the first doubled stroke (17.6). The card keeps its time (25.9); `rw` gives 1.3 s to `cd`. The vanish sweep's fix is kept (no per-shot army table read, `lensCull`).

**Menu pass:** DRUMMING S6 (the order: `lh` already, CAMERA S4's low hero); S7 (down the line, doubled: used, `dm`); S8 (two of them: used, `d2`); S16 (up and back over the drums to the host: used, `cd`); HORSE_RIDING II `rear` (low: not this round).

| # | Shot | Film s | Story beat | Kind | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 7 | lh | 13.8-17.6 | the sword up; "Sound the war drums!" | copy of CAMERA S4 lowHero (as B-21) | | 1 |
| 8 | dm | 17.6-18.7 | the first doubled stroke on the cut; the row raked from its north end | copy of DRUMMING S7 | `drummingMoves.js:106` (truck from beyond the row's end and before it, across .35, pan .5), scaled to the great drums' 26 m row | 3 heads |
| 8a | d2 | 18.7-19.6 | two skins hammering | copy of DRUMMING S8 | `drummingMoves.js:107` (pushIn rate .04), B-21's framing of drums 4 and 5 | head + skin |
| 10 | rw | 23.2-24.6 | the roar | copy of CROWD S1 passAndRise (as B-21, shorter) | | f/4-f/9 |
| 11 | cd | 24.6-30.0 | "MARCH!": the lens rises back over the drums to the host as its swords go up, the two standards filling the top of the picture; the fade at 25.9 and the card | copy of DRUMMING S16 | `drummingMoves.js:115` (truck up .85, back .9 a second, across -.3), from 7.5 m before the drums and 10 m north of the row's middle | f/8 |

**Share:** before 10 of 11 shots copied a test scene; now 11 of 12 (`dr` the clip's own lens).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`), and rule 0b (`film/guides/SKILL_CALLS.md`: restage, never invent business; `EP/build-critic/clip10/b30/SWEEP-0b.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `hm` | 4.5-6.4 | "He grabs his gilded helmet" | rule 0b (I26-3): clip 10's B-30 beat copied: G.pickUp with a hand each side (`gSnR`/`gSnL`), the crowning move (`gCrown`), the helmet the midpoint of the palms (`helmetAt`); GRAB 4.95, CROWN 5.68 | Haldor |

Captions and dialogue: none due (the audit: clip 26 is already as the rules want).

## Round B-34 (2026-12-15): parity (`EP/build-critic/skill-share/PARITY_ROUND.md`; `film/guides/SKILL_CALLS.md` rule 0, the mark; rule 0c, the pocket kit)

Every shot's mark, from the parity sheets (`EP/build-critic/clipNN/parity/`, verdicts.json there) and the fixes made from them.

| # | Shot | Film s | Story beat | Mark | Parity fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `gr` | 0.0-2.8 | Haldor | copy of CAMERA_SHOTS S1 | both in the two-shot, the pull from Galen to Haldor at +.45 s (fstop 1.4), push 7% |
| 2 | `hm` | 2.8-6.4 | the golden helmet taken and put on | copy of ARM_ACTING G6 | as B-33 (parity: the hands, the helmet and his face in one picture) |
| 3 | `dr` | 9.5-11.9 | the sword drawn | copy of CAMERA_SHOTS S3 | marked (was unmarked): S3's draw, from behind the sword arm |
| 4 | `hh` | 11.9-13.8 | "Prime Minister Galen is right--" | copy of CAMERA_SHOTS S14 | a lone face is S14: tilted 10, pushing 8%, the square soft |
| 5 | `lh` | 13.8-17.6 | the low hero | copy of CAMERA_SHOTS S4 | as B-28 (parity: as good) |
| 6 | `dm` | 17.6-18.7 | the drums, down the line | copy of DRUMMING S7 | 2 m nearer the first drummer and lower: the line close, as S7 |
| 7 | `d2` | 18.7-19.6 | two of them | copy of DRUMMING S8 | frameFor from the drummer's front: his face and his drum big (was the drum with the drummer behind it) |
| 8 | `cd` | 24.6-30.0 | the drums answer; the end | copy of DRUMMING S16 | the look 1.8 m lower: the drum line under the standards |

Not made, with why (B-34): HORSE_RIDING II `rear`: the story names the cavalry's horses tossing their heads, not a rear (rule 0b: no business the story does not name).

## Round B-34 follow-up (2026-12-15): the tilt sweep (item 6)

| # | Shot | Film s | Story beat | Mark | Parity fix |
|---|---|---|---|---|---|
| 1 | `hh` | 11.90-13.80 | Haldor: "Qi keeps its word" | copy of CAMERA_SHOTS S14 | level now (item 6: a vow, not a rage), S14's push of 8%/s kept |

Kept: ps (CROWD A2's own 6 degrees on his command to the host) and sh (CROWD A3's 3 degrees), the tests' own on the parade square.

## Round B-39 (2026-12-16): arms in another body (B-37), the moved helmet, the sheathed sword, the host's spacing

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `gr`, `hm` | 0-6.4 | Haldor steps round Galen to the table and takes the golden helmet | the B-37 rule; the coordinator: the helmet moved to clip 21's new place (HELMET_AT z 10.7, 1.15 m from his old mark) | Haldor starts 1.55 m east of Galen (was 0.8 m: Galen's left forearm 11.5 cm in his), goes round behind Galen at 1.3 m and round the table's north-west corner to its west end (-4.25, 10.65), 0.65 m back from it, facing east, where the helmet lies 0.87 m before him; his hands rise over the edge to it; down the west end 0.8 m off it; the take's lean .06 (was .16: he bowed over the helmet and his belt went into the table); his elbows held out to the sides as he takes and lifts it (the helmet is 0.86 m wide: to the default pole they hung into the table's top) (it lay 0.75 m before the old mark); he sets off at 1.3 s (E.WALK 1.4, was 2.9), gr 2.8 -> 1.6 s, hm 3.6 -> 4.8 s; the boots and plates 3.2 and 3.0 s long (the same takes, longer slices); E.GRAB and E.CROWN unchanged |
| 2 | `dr` and before | 0-9.7 | Haldor's golden sword sheathed at his right hip | cast page: a sheathed sword hangs at the hip, angled back | worn on a belt group on the hips, 49 degrees back, clear of the floor; was straight down the thigh, 27-39 cm into the floor; the draw takes it from there |
| 3 | `sh`, `rw`, `cd` | 19.6-30.0 | the swordsmen beat their swords on their shields | the B-37 rule for a rank: the spacing a raised sword needs | 1.85 m across the rank (was 1.1), 17 to a rank (170, was 260), the frontage about as it was; the three of the front rank at columns 2-4; their swords had gone 17-22 cm into the next man's head (INVENTIONS I26-1) |
| 4 | `gr`, `hm` | 0-6.4 | Haldor at the rim | the coordinator: a body clears furniture by 0.1 m | his first mark at z 9.22 (was 9.55): his buckle was inside the table's top |

## Round B-43 (2026-12-16): the end titles as episode 1's (the user: "end of episode 2 is too simple. end the episode 2 the same way as episode 1, show a line of the lesson learned, and show the name of the next episode")

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `cd` | 24.6-29.0 | "MARCH!", the fade to black at 25.9 and the `663 BC · Goldport` card (27.5-28.9) | kept as it was | 1.0 s shorter (5.4 -> 4.4): its last second was "END OF EPISODE 2" over the black |
| 2 | `card1` | 29.0-34.5 | the lesson (B-45, 2026-12-17, the user's own line): "A bully with brute force stands alone; fight for what is right and befriend your neighbors to win the world." / 恃强凌弱者终将孤立无援；为正义而战、与邻为善，方能赢得天下。 | copy of episode 1's end cards (its clip21/timeline.js: the part 4.0 s, the card 0.25 s in, 3.5 s; here 5.5 s and 5.0 s for the longer line; its clip21.js `endCard`: Georgia 40 px over YaHei 30 px, wrapped at 1000 px, 0.5 s in, 0.4 s out) | the card over the black (STORY.md V.3 "The end") |
| 3 | `card2` | 34.5-38.0 | "Next time: *The First Hegemon*" / 下集：第一霸主 | the same; the title in italics (episode 1's `italic` field) | the last card, 34.75 to the end, no fade out |
| 4 | the sound | 29.0-38.0 | the end titles: the main theme, full | episode 1's own end-titles cue (its clip21/sound.js: the strings, here gain -3 to sit at episode 1's level, about -38 dB mean under the cards, since this mix's music and master are 7 dB lower than clip 21's; was gain -10, D minor under the first card, B-flat with D and F above under the last), copied | the square's murmur, banners, roll, drums and the score's last chord run on under the Goldport card and stop half a second into the lesson card, the theme coming in under them; the clip is 38.0 s (B-45; 36.5 s at B-43, 30.0 before) |
