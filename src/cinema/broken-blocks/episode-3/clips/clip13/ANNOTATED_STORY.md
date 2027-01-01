# Clip 13 · III.1 The Green Fog on the Heron River · plan (the full order, B-10, 2026-12-18)

The battle of Reedford is the alliance-rush test's own battle (`film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md`, "AR"): its 446 men (Luvale 52, Qi 120 with
its archers and 12 riders, Jin's 54 piglins, Chu's 190 in three blocks and a wing, the five hoglins, Tusker-Khan, Haldor, Vira with her two, the dragon), its battle engine, its set
pieces, its lenses. Its whole world is `../reedBattle/allyWorld.js` (generated from `src/cinema/skillTests/allianceRushFilm.js` by `../reedBattle/gen-ally.mjs`), one group laid on
Reedford (`../reedBattle/field.js`): the test's coordinates are the place's (x east, z south; the coalition on the meadow x -49, Chu on the levee x 48..79, the dragon's mud spit
x 61..79 added to the field, the Heron east of it), the group lifted one block. The people are the episode's (`../reedBattle/kit.js`: Haldor in his gilded armour; Vira, her
assassin and archer, Chu's men and the coalition are the cast the test already builds from the episodes' own figures).

Nothing of the test moves before its -13 s. The test's shots run at their own battle seconds; the clip's own shots stand its people where the story wants them (`timeline.js`:
`mode` allies = the coalition drawn up, Chu not yet landed; river = nobody of the test's, the clip's boats, drummer and dragon; chu = Chu on the levee). The boats come in on one
clock for every shot (`sBoat`: easing to nothing at the bank by the cut to Chu's host, 15.6 s), with eight more boats in depth.

| Time | We see and hear | Skill scene | Mark |
| --- | --- | --- | --- |
| 0-3.0 `ridge` | Mist-light on the northern ridge, low from the slope: Jin's, Westmarch's, Luvale's, the Emperor's crimson, Qi's and Sorrel's banners upright in their bearers' fists, the cloth stirring; Chu's drums under it from the cut (clip 12's end) | CAMERA_SHOTS S2 (the line-up from shin height, a dolly along it, 48.80 s); BODY_ACTING (idle stances) | `framedShot` + `shotKind('lineUp')` + `truck`, with `fewSharp` on the three nearest bearers: copy of CAMERA S2 |
| 3.0-6.4 `host` | From the foot of the slope: the coalition drawn up on the meadow, Luvale's wall, Qi's blocks, Jin's piglins and hoglins, the archers, the riders on the flank; the levee empty beyond; the river's mist | CROWD_SHOTS S1 (`passAndRise`, 3.4 s of it: a pass along the front rank, out and up) | `CS.passAndRise` + `deepLens`, the rank and the host as the test's: copy of CROWD S1 (cut short) |
| 6.4-9.8 `boats` | From over the water, square on: the two lead boats (lanterns, Chu's men, Vira in the first) cross the frame and grow, the dragon wading between them; no bank in the picture (round 04: the beige box was the levee's end) | none (the clip's own: the river, boats, lanterns) | invented: own lens (I-60, I-61, round 04); the mist is the look's haze |
| 9.8-12.6 `drummer` | The drummer close in the lead boat: DOOM, the mallets, the drum's skin answering; Vira behind him | DRUMMING S1 (three-quarter front, the drum's skin and his face sharp, a slow push) | `DR.drummer` (`lift` 1), `DR.drumFace` on the strokes, `CS.fewSharp` on his head and the skin, `pushIn`: copy of DRUMMING S1, moved to a boat's deck |
| 12.6-15.6 `dragon` | The dragon wades up out of the river between the boats, its eyes purple, water about its legs, in the mist | ALLIANCE_RUSH `chuHost` (the dragon's walk) | the kit's `stride` on a river bed, own lens: invented (I-61); the spray is a few pale cubes at its feet |
| 15.6-18.4 `chuHost` | AR I `chuHost`: the host comes on at shin height, Vira, the assassin and the archer before it, the dragon behind | ALLIANCE_RUSH `chuHost` (CROWD S5) | the test's own piece, no change: copy of AR `chuHost` |
| 18.4-20.7 `galen1` | Galen on the ridge before the banners: "Spymaster Vira!" | CROWD_SHOTS S2 (a hard cut onto one face, push of 8 %); FACIAL_ACTING S3 (the line in beats) | `frameFor` (size 1.8) + `pushIn` + `CS.fewLens`, the look lowered .24 m so his face stands above the subtitle band (round 04), the face script's beats on the words: copy of CROWD S2 |
| 20.7-24.7 `levee` | From the slope over the coalition's heads: Chu's blocks on the levee, the dragon behind the centre, the mist: "Five realms stand here under Emperor Ilian's decree!" | CROWD_SHOTS S3 (the three who lead from the knee, the host soft) | `frameFor` (Qi, Tusker, Lord S) + `truck` + `pushIn` + `CS.fewLens`: copy of CROWD S3 |
| 24.7-26.2 `heroFace` | AR I `heroFace`: Haldor mounted, his face set at the dragon: "Halt your boats—"; the boats come to rest (25.2) | ALLIANCE_RUSH `heroFace` | the test's own piece: copy of AR `heroFace` |
| 26.2-30.4 `galen2` | Galen low before the five banners: "answer for crowning yourselves King and withholding the sacred tribute potions!" | CAMERA_SHOTS S4 (the low hero, a slow growth); FACIAL_ACTING S3 | `framedShot` + `shotKind('lowHero')` (nine growing keys), `few`: copy of CAMERA S4 |
| 30.4-30.7 `reeds` | 9 frames of the crates of potion bottles in Vira's boat | none (the flash of PLAN 4.4) | invented: the flash (I-62), from the bow down onto the crates in the hull |
| 30.7-31.6 `galen3` | Galen's face: the end of the line | CROWD_SHOTS S2 (the face, the end of the line) | as `galen1`: copy of CROWD S2 |
| 31.6-33.4 `viraBrow` | Vira steps onto the mud: one brow lifts at the banners, then sets in a scowl | FACIAL_ACTING S2 (a low, rolled lens; a contrasting look, eyes snap front, the brows drop) | the lens, the push and the beats of S2 on Vira's own face: the cast's witch has no mouth, so the line is in her brows, lids and head |
| 33.4-34.4 `staff` | AR I `staff`: the butt of the staff set on the mud, the host goes still | ALLIANCE_RUSH `staff` (the insert of the butt) | the test's own piece: copy of AR `staff` |
| 34.4-38.0 `rollCall` | AR I `rollCall`: along the coalition's line, men afraid and men angry, the hoglin: "Five little northern states playing policeman for an Emperor in a wooden shack?" | ALLIANCE_RUSH `rollCall` | the test's own piece: copy of AR `rollCall` |
| 38.0-39.5 `viraA` | Vira from low front, the assassin and the archer at her side: "Five little northern states..." | FACIAL_ACTING S3 (a low front lens and a push on the line); BODY_ACTING S1 (the lean on a stress) | `frameFor` + `pushIn` + `CS.fewLens`; her whole figure leans on each stressed word (`viraBody`), the two beside her each his own face (sneer, laugh, shout): copy of FACIAL S3 (no mouth: brows, head, body) |
| 39.5-40.7 `banners` | Cut-away: the five states' banners on the ridge she names | CROWD_SHOTS S1 (the line-up's lens, closer) | the ridge's line-up lens and a truck: invented use of a copied lens |
| 40.7-42.0 `viraA2` | Back to her, from her right: "...in a wooden shack?" | FACIAL_ACTING S3 | as `viraA` |
| 42.0-43.3 `viraB` | "Come take your potions yourselves!" (from 42.5) | FACIAL_ACTING S3 (the other side) | as `viraA`, from her right |
| 43.3-44.3 `reeds2` | Cut-away: the crates of the tribute potions in the boat she names, the drum beside them | none (the clip's own: the `reeds` lens again, with a push) | invented: own lens |
| 44.3-45.8 `viraB2` | Back to her, closer, from her left | FACIAL_ACTING S3 | as `viraA` |
| 45.8-46.9 `shamans` | The shaman and the assassin at her side, her host behind: "Shamans—loose! Vanguard—break their line" | MAGIC_VFX S2 (real bows: `createArcher`; the glowing arrows; the eyes lit before the loose) | `reedBattle/shamanVolley.js` on four `RC.chuShaman` along the lip, `fx.arrows`, `fewSharp`: copy of MAGIC S2 |
| 46.9-48.5 `vanguard` | "Vanguard—break their line": Chu's left wing runs off the levee's lip and down, dust at their heels | ALLIANCE_RUSH `crest` | the test's own piece: copy of AR `crest` (no leap: it falls short, below) |
| 48.5-51.9 `order` | AR I `order` at half speed: the staff goes up on "and throw them off the ridge!" (48.5), held, levelled; the dragon rears and roars (49.7); Chu's swords up | ALLIANCE_RUSH `order` (BODY S3, CROWD S3) | the test's own piece at 0.75 speed, the lens 0.4 m to her right: copy of AR `order` |
| 51.9-52.3 `tail` | The roar's last beat; the swords still up; the cut to III.2 | ALLIANCE_RUSH `order` | as `order` |

## The lines

| Line | Take | Where | Parts |
| --- | --- | --- | --- |
| `ga-reed-3` (Galen) | 13.14 s, recorded | 18.4-31.54 | "Spymaster Vira!" 0; "Five realms..." 2.17; "Halt your boats-" 6.3; "answer for crowning..." 7.78 |
| `vi-scoff-3` (Vira) | 17.55 s, recorded | 34.4-51.95 | "Five little northern states..." 0; "Come take your potions yourselves!" 8.12; "Shamans-loose!" 11.47; "Vanguard-break their line" 12.38; "and throw them off the ridge!" 14.43 |

No new line is recorded for clip 13.

## The meaningful sound (`sound.js`; never more than 3 s without one)

| At | Sound | Take |
| --- | --- | --- |
| 0-52.3 | mist and water; the river bank | `sfx-e3-mist`, `sfx-e3m-bank` (new) |
| every stroke of the drummer | Chu's war-drum, a DOOM on each stroke (`pulse` on `STRIKES`) | the sound kit's `warDrum` (no take) |
| 0.2, 1.6, 26.7 | the banners snap | `sfx-e3d-banner` (library) |
| 3.1 | the coalition drawn up (grass, not snow) | `sfx-e3m-hostgrass` (new) |
| 6.4, 6.7 | oars; lanterns ticking, hulls creaking | `sfx-e3m-oars`, `sfx-e3m-boatcreak` (new) |
| 12.4 | the dragon wades | `sfx-e3m-wade` (new) |
| 15.0 | Chu's men splash through the shallows and form | `sfx-e3m-forming` (new) |
| 20.7 | the three who lead, the host behind them | `sfx-e3m-hostgrass` (new) |
| 33.75 | the staff's butt set down, on the twirl | `sfx-e3m-staff` (new) |
| 46.2-46.7 | four bowstrings and the glowing arrows | `sfx-e3m-bowloose`, `sfx-e3m-arrowglow` (clip 14's) (new) |
| 46.9 | the vanguard breaks into a run | `sfx-e3m-rush` (new) |
| 49.65 | THE DRAGON ROARS on the order | `sfx-e3m-dragonroar` (new) |
| 51.1 | Chu's swords brandished | `sfx-e3m-swords` (new) |
| 0.1-52.2 | low strings | MUSIC `strings` |

## To record

Recorded 2026-12-18 by `sfxTakes.mjs` (a prompt each, nothing else sent): `sfx-e3m-wade`, `-forming`, `-staff`, `-swords`; 2026-12-19 (a take is used only where its prompt fits): `sfx-e3m-dragonroar`, `-boatcreak`, `-hostgrass`, `-bowloose`, `-rush`, `-oars`, `-bank`.

## Falls short (for the user; each also in BUILD.md and the HANDBACK)

- George on his white horse and Tusker on his hoglin are not in the "three mounts abreast" shot: that shot is not built (the test has no shot of the trio; Haldor stands at z 64 on his riders' track, Tusker at the line's centre).
- The boy shield-bearer's hands over his head and Bors's hand on his shoulder (ARM G16-G17, FACE S8) are not built; the clip ends on the roar and the swords.
- Chu's men do not leap out of the boats: the boats close in and reach the bank by 15.6 s; the test's host walks in from the shallows at `chuHost`.
- (Round 03) On "Shamans—loose!" four masked shamans draw real bows and loose glowing arrows in view; the wing's leap off the lip (the test's `crest`) is the test's own run, not a leap.
- The mist is two sheets of haze over the river and a light fog; the dawn sky is the test's daylight with a lower sun, not a pink dawn.

## Inventions (`../INVENTIONS.md`)

- **I-60, the soul lanterns** (clip 13): two teal emissive lanterns on poles at each boat's ends; a small additive glow. The story names them; the game's lantern is not a prop a boat can carry.
- **I-61, the dragon's wade** (clip 13): the test's walk-in (`DP.walkIn`) is begun 17 s earlier from the river, feet on a bed 1.6 m under the surface, up onto the mud spit (`field.js` SHELF x 61..79).
- **I-62, the flash of the tribute** (clip 13, `reeds`): nine frames of the tribute in Vira's boat (B-22: two open crates of the game's potion bottles, episode 1's potion of friendship, standing in straw with a soft violet glow; they were green bundles of reeds).
- **I-63, the boats' clock** (clip 13): one clock for the boats in every shot, easing to a halt on "Halt your boats".
- I-7 (the long mangrove boat), I-11 (banners in the fist), clip 3's carry.
