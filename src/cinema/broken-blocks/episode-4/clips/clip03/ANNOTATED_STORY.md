# Clip 3 · annotated (PLAN.md row 3, I.2a; the full order, 2026-12-18)

A = the alliance-rush test (`ANNOTATED_STORY-alliance-rush.md`, its shot numbers); T = the hammer-and-anvil test (`ANNOTATED_STORY.md`, its S-numbers).

## Step 0 · the menu pass (SKILL_CALLS.md rule 0; added 2026-12-18, the critics' round)

The groups of `film/guides/SCENE_MENU.md` for this clip's kinds (a host, archers, riders, an order, a dialogue, a court, the hands, light):

| Scene | The beat it fits | Used | Why not |
| --- | --- | --- | --- |
| CROWD_SHOTS S10-S12 (`marchCrane`) | Chu's column wading; the crane into the three at its head; the three close | yes: `open` (S10's view, a long lens), `crane` (S10-S11), `river` (S12) | |
| CROWD_SHOTS S1-S3 (`standArc` ...) | Sorrel's line waiting | no | CAM S2's line-up makes the same beat in one 4 s pass; the clip's length is the two lines' |
| CAMERA_SHOTS S2 (`line`) | Sorrel's line | yes: `line` | |
| CAMERA_SHOTS S3 (`crowd`) | the company from above | no | the crane over the column (CROWD S11) is the clip's one crane |
| ALLIANCE_RUSH `chuHost` ... `aerial` | Chu's host | its board overhead (`up`, `allianceRushActsC.js:136`) and its GRIM face (`allianceRushActsA.js:19`) on the three at the column's head (`redwater/waders.js`) | its scenes are a charge: the battle's rush is clip 5's |
| ARMY_RUSH_BATTLE S1 (`plan`), HAMMER_ANVIL `plan` | the two hosts from high | its lens: `end` (high over Sorrel's back ranks, a slow drift, both hosts) | its turning wide over the charge is clip 5's |
| ARCHERY S4 (`peek`) | one wader looks out from under his board | yes: `peek` | |
| HORSE_RIDING S1 | Zoltan at a halt | yes: `zoltan` | |
| FACIAL_ACTING S2 | Zoltan: a cocked brow, then the scowl | yes: `zoltan` (level: CAMERA S14's tilt is for rage, this is contempt) | |
| FACIAL_ACTING S6 | Sorin and Milo, a ruler and a wary counsellor | yes: `knoll`, `plead`, `gasp`, `read`, `bonk` (its court gap, 1.25 m) | |
| FACIAL_ACTING S3 (S3a-S3e) | the argument in five cuts | no | the lead kept the four two-shots of the argument (round 01) |
| BODY_ACTING S2-S3 | Milo's levelled arm | no | the story's verb is a point at the river: ARM G3 (the sword along the arm) |
| ARM_ACTING G3, G4, G14 | Milo's point; Sorin's point at the page; the bonk | yes: `milo`, `page`, `bonk` | |
| DRUMMING (group 5) | "Sound the drums" | no | no drum is beaten: Sorin refuses |
| CINEMATIC_LOOK N2 | the light | yes | |

## Step 0b · the skills inventory

| Skill (guide) | Scene | Used for | Called as |
| --- | --- | --- | --- |
| CROWD_SHOTS | S10 a column on a road, S11 the crane down into a few, S12 the three at its head | Chu's column wading the ford; the crane; the waders close | `cineCrowdShots` `marching`, `standing`, `flight`, `craneInto`, `fewSharp` (`behind` 1.3: the rank 1.6 m behind the three is soft), `deepLens` (via `redwater/battle.js`) |
| ARMY_RUSH_BATTLE | the hosts' numbers, the engine played once | Chu 225 in the column, 150 in its tail, 240 waiting; Sorrel 78; clips 4-6's battle | `cineArmyBattle` `makeUnit`, `createBattle` (`redwater/battle.js`); the standing copies' own sway (`cineArmyBattle` copyPose) |
| CAMERA_SHOTS | S2 the line-up | Sorrel's three in the line | a lens travelling along the rank at the shins (4.6 m/s, the feet and heads inside), `fewSharp` on the three; `frameFor` (Milo's line, Zoltan's push-in); `impactCam` (the CLONK, weight 1) |
| ALLIANCE_RUSH | `up`, GRIM | the three at the column's head: the board over the head, the sword arm seated; grim | `redwater/waders.js` `boardUp`, `GRIM` |
| ARCHERY | S4 `peek` | one man looks out from under his board | `redwater/waders.js` `boardBrow` (the board before his face, its rim at his brow) and `peekPose` (archery's keys: lean -.16, spine -.08, the head up .28 over 8 frames; the hips' push left out: he wades) |
| FACIAL_ACTING | S6 a ruler and a wary counsellor; S2 the cocked brow and the scowl | Sorin and Milo; Zoltan | `faceScript` beats and lines (the gasp: `surprise`, no blink; "Uncivilized!": `fury`; Milo: `alarm`, no `shout`) |
| ARM_ACTING | G3 a straight-arm point; G4 a point at a near thing; G14 the jab | Milo's point at the river; Sorin's at the page; the bonk | `G.point` (jab, hold); `G.point` (its `extend` measured on the posed figure: the hand stops 0.11 m short of the page); punch's jab keys on Sorin's right hand (the guard and the cock higher), its body keys turned to his right (Milo is at his side) with a tip toward him as far as the fist needs; the mark on the helmet's own surface (a ray) |
| HORSE_RIDING | S1 a rider at a halt | Zoltan on his black horse | `ridePath` (walk in, halt), `createMount`, hands 'left' |
| CHARACTER_SURFACE | the floor | the black horse's coat | its floor raised (`emissiveIntensity` 2.6 on its floored materials) |
| CINEMATIC_LOOK | N2 natural overcast | one grey winter light for the battle | `createLookRig` 'natural' / 'overcast'; the table `redwater/field.js` LIGHT |
| CAMERA_SHOTS (B-06) | a wide with a move on the hold; S12 the flash | the deck's establishing wide; 9 frames of clip 2's hero shot | `Camera.flight` high over the deck; `clip03/flash.js` |
| FACIAL_ACTING (B-06) | S6 a ruler and his marshal | Cyrus and Zoltan on the deck | `faceScript`: a stern rest, amused, hungry, a cold smile |
| ARM_ACTING (B-06) | G3 a straight-arm point, the staff in the fist | Cyrus levels Vira's staff north | `G.point` side L; the staff's line; episode 3's `staffClear` |
| CROWD_SHOTS (B-06) | S10 a column on a road | Chu's host marching north | the Redwater's column on the march's clock, a long lens |
| The water kit | the game's water | the Redwater | the game's water in `redwater/field.js` (B-56), the bed all mud |

## Step 2 · the shots

| Time | Shot | What we see and hear | Skill scene | Mark | Done when |
| --- | --- | --- | --- | --- | --- |
| 0-2.6 | deck | (B-06) Chu's stilt fortress from high over the mangroves' crowns, the lens drifting down and round: the deck of mangrove planks, the hall, the cyan banners, the lanterns, the water; Cyrus and Zoltan small on it; `ep4-cy-laugh` on the first frame; caption the place | CAM a wide with a move on the hold | episode 1's `chu` built in the same world (`makeField`'s places) | the two read on the deck; the caption reads |
| 2.6-5.33 | cyrus | ruler and marshal from in front, a court gap (1.7 m between the heads), a slow push; Cyrus amused: "Haldor is dead, and Sorrel's little duke ..."; caption Cyrus | FACE S6 | copy of FACIAL_ACTING S6 | Cyrus amused, Zoltan's contempt |
| 5.33-5.63 | flash | 9 frames of clip 2's HERO shot on "duke": Sorin with the book up to the sky in Goldport's yard, at clip 2's E.HERO + 1.5 s (clip 2's own figures, poses, lens and time, `clip03/flash.js`) | CAM S12 | import of clip02/year.js `makeYear`, `year.lens.hero`, its E.HERO | the fist and the book against the sky |
| 5.63-9.73 | cyrus2 | back on Cyrus, nearer, the crown inside, Zoltan beyond at the left: "... wants his crown? Let him read his book." (contempt) | FACE S6 | copy of FACIAL_ACTING S6 | the crown inside, both faces |
| 9.73-11.53 | staff | turned north (on the cut), he levels Vira's staff at the north: the left arm's straight point (G3), the staff eased from its rest line to north and 32 degrees up, head end up, the teal gem glowing (a declared source); a low hero lens from his right front: "The whole north is Chu's for the taking!" (hungry) | ARM G3 | `G.point` side L; the staff's line set, then `staffClear` (episode 3) | the gem inside; the staff never through the hand, never upside down |
| 11.53-13.03 | march | still under that line: Chu's host marching north on the Redwater's south approach, before the water: the column from before its head and to its right, low, a long lens (10 degrees; 2026-12-19, the lead's note: 24 m further back, the nearest heads 70 px, focused 110 m down the column at f/1.6 so the nearest painted faces are soft), the rows stacked, the legs stepping | CROWD S10 | the Redwater's own column (`RB.chuColumn`, `chuTail`) on the march's clock (rw -60, 1.2 m/s) | the column marches, no one slides |
| 13.03-18.03 | zoltan0 | Zoltan from his right front (frameFor), chest up, his arms still: "Then we march north - and Sorrel stands first in our road." stern, then a cold smile; caption Zoltan | FACE S6 | copy of FACIAL_ACTING S6 | the cold smile, the head upright |
| 18.03-21.63 | open | a long lens (fov 12 to 10.6) from 16 m up on the north bank down the ford, trucking 8 m east and 1.5 m up: the waders, the column up the far bank into the haze (225 and its tail of 150), the host waiting either side (240); caption the place | CROWD S10 | lens of CROWD_SHOTS S10 `marchCrane`; crowd | Chu across the frame, the column sliding across the far host |
| 21.63-24.53 | line | along Sorrel's front rank at the shins, the lens travelling east past the men, the three in its middle sharp as it passes, feet and heads inside | CAM S2 | copy of CAMERA_SHOTS S2 `line` | every man in view idles; no head rolled |
| 24.53-27.53 | knoll | Sorin and Milo on the knoll, 1.25 m apart, from under the chins; the cap and the crest inside; captions Sorin, Milo | FACE S6 | copy of FACIAL_ACTING S6 | both faces stern, the captions read |
| 27.53-32.73 | crane | high over the column in the river, craned down into the three at its head (1.6 m ahead of their rank), boards over their heads, the lens backing | CROWD S10-S11 | copy of CROWD_SHOTS S11 `marchCrane` | the three sharp, the rank behind soft; no shoulder off |
| 32.73-35.43 | peek | the middle man's board comes down before his face, its rim across his brow; his eyes come up over it at the north bank | ARCH S4 | copy of ARCHERY S4 `peek` | the rim inside the frame, his eyes over it |
| 35.43-38.43 | zoltan | Zoltan on his black horse, his banner beside him; the lens pushes in from the rider whole (the banner's top inside) to his face: the cocked brow aside, then the scowl at the ford; caption Zoltan | HORSE S1; FACE S2 | copy of FACIAL_ACTING S2; copy of HORSE_RIDING S1 | the horse's legs, head and saddle read; the scowl |
| 38.43-42.23 | milo | `ep4-milo1` (from 28.8): "My lord!", from his front left (frameFor): both eyes and the mouth; the straight arm out across the picture at the river, the sword along it | ARM G3 | copy of ARM_ACTING G3 | the arm straight on "Chu outnumbers" (29.75) |
| 42.23-44.43 | river | what he tells: the waders close, from low over the water before the column's head, the lens backing as they come | CROWD S12 | copy of CROWD_SHOTS S12 `marchCrane` | waist-deep, boards up, the white water round each man |
| 44.43-47.43 | plead | "Sound the drums - strike them now!", the two close, the cap and the crest inside | FACE S6 | copy of FACIAL_ACTING S6 | Milo desperate (`alarm`), Sorin unmoved |
| 47.43-49.43 | gasp | `ep4-so1` (from 37.6): the two whole: the gasp in horror (wide eyes, the mouth open, no blink), the book up and flipped open (I-2), "Uncivilized!" (fury) | FACE S6; ARM (the read hold) | copy of FACIAL_ACTING S6; invented: I-2 the open book | the horror reads, no smirk |
| 49.43-51.93 | page | the insert, his own view (2026-12-18, the lead's look after the fix): the lens at his eyes, 0.14 m before his face, looking down at the open book on his palm 0.42 m off, turned so the pages' head is the picture's top (`povLens`): 42 on the left, 43 on the right, the right way up; his left finger in from the bottom left, stopped short over the 42 page's near half; "Page forty-two: ..." | ARM G4 | copy of ARM_ACTING G4; invented: I-2 | the page, the 42 and the finger seen, both sharp |
| 51.93-53.93 | read | his face as he reads the rule out: the two whole from in front, from below his eyes, his head bowed at most 0.18 rad | FACE S6 | copy of FACIAL_ACTING S6 | a natural look-down |
| 53.93-56.63 | bonk | **HERO**: the book shut in his fist, the jab from above, its head end on Milo's helmet on the CLONK (44.47), the lens kicked lightly (impactCam), Milo's head knocked away on the next frame, his wince; "Wait until they reach dry land!" | ARM G14; BODY (the struck answer); FACE | copy of ARM_ACTING G14 `punch` | the book on the helmet (0-3 cm) on the CLONK frame, both headgears inside |
| 56.63-58.93 | end | (2026-12-18, the lead's look after the fix: a long lens, not a high wide) low behind the west half of Sorrel's back ranks, 8.5 degrees, due south: his men's helmets and backs three ranks deep along the picture's foot (to a third of its height), Chu's west host packed across its middle with the column wading in at its left, the field pressed thin between; a push in of 1.2 m with a crane down of 0.2; the line's west end at the right edge, the game's bush behind the back ranks past the left edge | the battle's plan | lens of ARMY_RUSH_BATTLE S1 `plan`; crowd | "three to one" seen in one picture |

## The meaningful sounds

By the cue table (`clip03/sound.js`, as built 2026-12-19 with the deck; film/README.md guideline 13: wind, murmur, the swamp, the river and wading off screen are the bed, not marked); the longest gap 0.45 s, never 3 s, the join from the deck to the Redwater included (Zoltan's line to 17.6 s, the wade from 18.08 s).

| Time | Sound | Take |
| --- | --- | --- |
| 0-2.47 | `ep4-cy-laugh` (cyrus) | voice |
| 2.6-13.03 | `ep4-cy-north` (cyrus) | voice |
| 9.9-10.8 | Cyrus's sleeve and mantle as his arm and staff go out north | `sfx-ls15-cloth` |
| 11.53-13.03 | Chu's host marching north: hundreds of feet in step, gear and armour | `sfx-c15r10-march1` |
| 13.16-17.99 | `ep4-zo-north2` (zoltan) | voice |
| 18.08-22.08 | Hundreds of legs pushing through the river: the column wading (the first frame on the Redwater: a story sound across the join) | `sfx-e4-wade` |
| 21.78-26.38 | Sorrel's line waiting: boards knock, mail clinks, a man coughs | `sfx-e4-linewait` |
| 25.78-27.08 | Milo's fist tightens on his sword's hilt: the leather grip creaks | `sfx-ls13-grip` |
| 26.93-27.43 | Sorin's fingers tighten on his book: a tap on its cover | `sfx-e4-bookflip` |
| 27.58-32.68 | The column in the water, nearer as the lens comes down | `sfx-e4-wade` |
| 29.93-32.68 | The few at the column's head: water against their legs, their breath under the boards | `sfx-e4-wadeclose` |
| 32.78-35.38 | He wades on, looking out from under his board | `sfx-e4-wadeclose` |
| 33.35-33.83 | A man of the column grunts | `sfx-e3b-host` |
| 35.68-36.78 | Zoltan's black horse snorts on the far bank | `sfx-c12-snort` |
| 37.03-38.38 | Zoltan shifts in his saddle: leather, mail, a buckle; his horse blows | `sfx-e3d-saddle` |
| 38.83-47.19 | `ep4-milo1` (milo) | voice |
| 39.83-40.83 | Milo's sleeve and mail as his arm goes out at the river | `sfx-ls15-cloth` |
| 42.28-44.38 | The waders close: the water breaking round their legs | `sfx-e4-wadeclose` |
| 47.63-56.32 | `ep4-so1` (sorin) | voice |
| 47.92-49.12 | The book flipped open (I-2) | `sfx-e4-bookflip` |
| 49.23-50.23 | A leaf of the book under his finger | `sfx-c18-paper` |
| 54.15-54.6 | The book snapped shut | `sfx-e4-bookflip` |
| 54.44-55.44 | CLONK: the book on Milo's helmet (ep4-c3-sfx) | `sfx-e4-clonk` |
| 54.6-55.6 | Milo flinches | `sfx-ls15-cloth` |
| 56.68-58.88 | The column wades on toward the north bank | `sfx-e4-wade` |

## To record (done, 2026-12-18; each a new id)

(B-06, 2026-12-19) Voices: `ep4-cy-laugh`, `ep4-cy-north` (Gacrux, Cyrus), `ep4-zo-north2` (Algenib, Zoltan; a brisker retake of `ep4-zo-north`). `ep4-cy-north2`, a brisker retake of Cyrus, ran longer and is not used. SFX copied from episode 1: `sfx-swamp` (the deck's bed), `sfx-c15r10-march1` (the march).

Voices: `ep4-milo1` (Iapetus), `ep4-so1` (Puck). SFX (`clip03/sfxTakes.mjs`, a prompt only): `sfx-e4-wade`, `sfx-e4-wadeclose`, `sfx-e4-bookflip`, `sfx-e4-clonk`, `sfx-e4-linewait`.

## The inventions

| # | What | Why no skill has it | Built as |
| --- | --- | --- | --- |
| I-1 | the white water round every wader | the water kit splashes, it has no wake | `redwater/hosts.js` `createWakes`: one instanced ring of foam at each wader's waist, stretched behind him as he goes, swelling with his steps |
| I-2 | the book held open | the game draws a held book only shut | `redwater/props.js` `openBook`: two leaves of the game book's leather and cream pages hinged at the spine (page 42 on the left, 43 on the right), on his palm while he reads; flipped open and snapped shut in a few frames; shut, it is the book in his fist for the bonk, its head end on the helmet |

## Decisions (for the record)

- (B-06, 2026-12-19) The deck is about 18 s, not the brief's 11-12: the three takes alone run 17.7 s and lines may not overlap (the director's 0.12 s), so the Redwater's holds were trimmed by 9.3 s to keep the clip at 58.93 s. Cyrus is turned north on the cut to the staff shot (no turn on screen, so no step to check). Zoltan has no fist to his chest (no such gesture in the kit): his arms stay still and his smile carries it.

| Decision | Why |
| --- | --- |
| The light is the look rig's `natural` at `overcast` on a grey winter table, not LOOK L5's `overcastBattle` | L5's rose glow and thick fog would hide the column's length; CONTINUITY §4's grey winter day is kept |
| The column wades six abreast on one line (x -4), 1.5 m a rank, half a metre a second | a column with no end (S10) through a ford; its head crosses in clip 3, so clip 4 starts it out of the water |
| The reeds are trodden flat where the column goes in and out (x -9.5 .. 1.5) | the game's sugar cane stood in the column's way; done in `redwater/field.js`, `sets.js` is not edited |
| The book stays in his fist at his side (the cast page's carry), not clutched to his chest | a clutch puts the flat game book through his coat (the rule: never through its holder) |
| Milo stands 1.25 m from Sorin (2026-12-18, the critics' round) | FACE S6's court gap: at 0.9 m his pauldron went into Sorin's arm and the cap touched the crest |
| The three at the column's head wade 1.6 m ahead of their rank (2026-12-18) | CROWD S11's gap: only they are sharp in the crane, the peek and the river |
| The end is seen from high behind Sorrel's back ranks (2026-12-18, the lead's decision) | "three to one" in one picture: the thin line, the knoll, the river and Chu's packed bank |
| Sorrel's copies hold the game's sword (2026-12-18) | the cast page arms its Sorrel soldier by `gameItems`; the copies' templates now do too (`redwater/hosts.js`) |
