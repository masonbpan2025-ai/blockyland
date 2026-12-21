# The Age of Broken Blocks · Episode 3 · The First Hegemon · STORY
破碎方块纪元 · 第三集 · 第一霸主

*(Revised draft, 2026-12-14 — about 22 minutes as cut into clips (`PLAN.md`); the first draft said ~18.5. Picks up directly from Episode 2's cliffhanger in 663 BC. Covers Haldor and Prime Minister Galen defeating the Mountain Raiders at Yan, rescuing and rebuilding Westmarch, defeating Chu at the Battle of Reedford and forcing them back across the Heron River, receiving formal recognition as the First Hegemon at Suncrown Bluff (651 BC), and Haldor's tragic downfall after Galen's death through his blind trust in Yorick, Slythe, and Kaelen, ending with Haldor's death in 643 BC.)*

This is the plain story of episode 3, told like a novel: who, where, when, what happens, in what order, and what people think and feel. It says nothing about cameras, skills or code (the dated review notes at the beats say which skill makes a deed; `REVIEW.md` says why).

---

## How to read the marks

**Plain paragraphs are never heard.** They describe what is seen: the place, the light, the people, what they do and how they move.

***Italics inside a paragraph* are a character's thoughts.** They are never spoken and never voiced. The face and the body must show them.

**Everything inside a quote block (`>`) is heard, and needs audio.** Each block starts with its kind in capitals (character name, `CROWD`, `SFX`, `AMBIENCE`, `MUSIC`), then its id. The English line and the Chinese subtitle are on lines of their own.

**ON SCREEN** marks text shown on the picture. It is not heard.

**Meaningful sounds:** No more than 3 s of picture may pass without a voice or story SFX.

Names (English fantasy / Chinese historical): Haldor (齐桓公), Prime Minister Galen (管仲), Bors (鲍叔牙), Emperor Ilian (周天子), the Royal Envoy (周室使臣 / 宰孔), Lord Aaron (燕庄公), the Raider Chief (山戎首领), Duke Lucian (鲁庄公) and Corin (曹刿) of Luvale, Spymaster Vira (楚国，维拉; she stands where history has 屈完), George and Tusker-Khan (晋国，獠牙汗), Sorin (宋襄公), Yorick (易牙), Slythe (竖刁), Kaelen (开方). Places: Goldport (临淄), East-Hollow (洛邑), Yan / Frost-Iron Keep (燕), Westmarch (卫), Stonehill (楚丘), Reedford (召陵), the Heron River (汉水), Fenwall Ridge (方城), Suncrown Bluff (葵丘). Realms: Qi (齐), Luvale (鲁), Sorrel (宋), Westmarch (卫), Yan (燕), Jin (晋), Chu (楚).

---

## Changes from the review (2026-12-14)

The user, 2026-12-14: "which guideline should an agent read when reading a new episode story in order to properly revise the story to maximize skill usage, and create cast and structure html, and break the story into clips so that each clip can actually maximize the skill usage?" and "you should completely discard any existing implementation/output for episode 3 and start fresh" (`clips/NOTES.md` B-01, B-02). Every change below keeps what its beat means (who acts, who wins, who dies, what is said) and bends only the detail that no skill or game thing makes (`GUIDELINE.md` §0). The reasons in full are in `REVIEW.md` §4; each change has a dated note at its beat. A line marked **changed** has new words; every other line is as the draft had it.

| # | Where | Was | Now | Why (the skill or the game's thing) |
| --- | --- | --- | --- | --- |
| R1 | I.2-I.4, III.2-III.4, IV.1 | lances, a spear-wall, bronze halberds, spearmen, Luvale's "oak-and-pike wall", spears raised and slammed | swords and axes with shields, archers behind the shield wall; Luvale's shield wall; swords raised, swords beaten on boards (`ep3-luvale-lock` **changed**) | Only three ways to fight: horse, bow, sword or axe with shield (`FIGHT_SCENES.md`); `sword-fight`, `archery`, `army-rush-battle`. Episode 2's R1. |
| R2 | I.2, III.3-III.4, IV.1 | bronze war chariots; Haldor's gilded chariot; "the gilded chariot of the realm" | Qi's heavy cavalry on warhorses in the game's gold horse armour; Haldor on his white warhorse in gold barding, a quick armed dismount; the chariot left out of the Envoy's gifts (`ku-meat` and `ep3-signal`'s Chinese **changed**) | No chariot in the game or any skill; `horse-riding` S9, S14; `army-rush-battle`. Episode 2's R2 and its gold barding (`barding.js`). |
| R3 | I.1-I.4 | antlered raiders, a giant battle-axe, the north gate, "a axe-wall" | the raiders are the game's illagers in white snow cloaks, their chief the raid captain with the game's iron axe; the gate as Yan's set has it (it faces south); "an axe-wall" (`ep3-shock` **changed**; `ep3-taunt`'s Chinese **changed**) | Episode 2's R13 and its Yan; the game's raid. |
| R4 | I.2-I.4 and every beat | Haldor's broadsword; he polishes the buckle; he draws; his sword rings down the lances | his **golden sword** (episode 2's B-10), held from the start as cavalry hold their weapons; the first ray of the sun strikes the buckle (PING); he raises the sword | Episode 2's cast; `army-rush-battle` S26; `camera-shots` S4; no arm move the story does not need (`film/README.md` guideline 17). |
| R5 | I.1, I.4 | Aaron's notched sword; his battered iron horn | his frost bow and his last arrows; he points his bow at the raiders' flank and leads the sally, shooting as he goes | Aaron is an archer in episodes 1-2; `archery` S1, S5; `arm-acting` G3. |
| R6 | I.3 | Galen raises his hand; a storm of flaming arrows shatters the spear-wall in snow and fire | Galen's arm up, then down; the burning arrows stand in the raiders' boards and in the snow, and men go down | `magic-vfx` S10 (the order), S2's arrow glow; `army-rush-battle` S6, S13; `archery` S3-S4: every arrow ends in what it hits. |
| R7 | I.4 | the Chief's axe at the mounted Haldor's waist; the axe knocked aside; Bors's shield sends him skidding across the frozen moat into a snowbank; Bors smashes through raiders with his shield | Haldor and Bors ride raiders down, then quick-dismount; on foot the Chief lays his axe across Haldor's buckle and it rebounds; Haldor throws the axe off; Bors's shield bash throws the Chief on his back in the snow; he gets up and runs | `army-rush-battle` S21-S22; `horse-riding` S14; `sword-fight` S6 (`rebound`), S4 (throw-off), S7 (bash), S8 (the rise); the buckle in the board's place is `clips/INVENTIONS.md` I-1. |
| R8 | I.5 | Haldor slaps the stone; Aaron drops to one knee | Haldor points at the stone on a bent arm; Aaron kneels in the snow; the border stone is the game's blocks | `arm-acting` G4; the acting kit's kneel (`cineActing.js` `kneelBeside`). |
| R9 | II.1 | a burning tree trunk through the gate; bakers, chickens; market stalls shatter; the granary collapses | the Dire Horde's log ram bursts the palisade gate as episode 1's ram burst the great gate; children chase the game's pig; the roofs and the granary's roof burn with the game's fire; villagers cower | Episode 1's ram and burning roofs (`clips/INVENTIONS.md` I-244, I-247 there); the game's pig (`cineRide.js`); `arm-acting` G16. |
| R10 | II.2 | a bronze shield-wedge; plunder carts overturned; Haldor knocks a torch into a water trough | Qi's riders cut into the square; Bors leads Qi's foot, boards up, between the families and the horde; Haldor's cut knocks the torch out of a raider's hand into the game's water cauldron | `magic-vfx` S20, S22; `army-rush-battle` S5, S17, S21-S22; `body-acting` S12 (the cut on a held stick) and `dropPath`; the game's cauldron. |
| R11 | II.3 | a blueprint unrolled, a whistle; timber wagons, sheep and cattle; Haldor groans under a beam until Bors lifts the other end; a sack of grain and a house key; chimneys smoking | the game's map held up, an arm pointed down the road; the game's donkeys and llamas with chests of grain; Haldor and Bors carry the beam between them; the game's trial key handed over; walls of the game's blocks rise block by block as masons set them down ("grab the other end": `ep3-beam` **changed** in English) | `arm-acting` G3, G6-G7; carry between two (`film/README.md` guideline 10); episode 2's donkey and llama; the game's block placing. |
| R12 | III.1 | black-timbered war-barges with serpent prows and green-fire braziers; heavy boarding ramps; bamboo horns; Tusker's whetstone and double-bladed axe; Song, Chen, Zheng, Xu, Cao; the Han; Mount Fangcheng | the game's mangrove boats, long as episode 1's Chu boats, soul lanterns at the bows; Chu's men leap over the side into the shallows and run up the bank; Chu's war drums; Tusker's golden axe; Sorrel, Chalkmere, Zephyrhold, Xanthmoor, Cairnhold; the Heron River; Fenwall Ridge ("Hold my hoglin": `ep3-tusker` **changed**) | Episode 1's boats (I-167 there) and Tusker (N-06); the alliance-rush test's leap down a bank; `drumming` S5; `GUIDELINE.md` §1 names. |
| R13 | III.2 | clay fire-pots bursting into emerald smoke; halberds; Tusker cleaves a boarding ramp | the game's lingering potions of poison thrown overarm, bursting in green fire and smoke; Chu's bog boatmen with swords and teal boards; Tusker leaps in, his axe breaks a Chu board into planks and throws its man into the shallows | `arm-acting` G12-G13; `magic-vfx` S5, S7 with the kit's own fire `ramp` turned green; the alliance-rush test's Act IV (the leap, the broken board); `sword-fight` S8. |
| R14 | III.3 | two signal flags dropped; horns answer; the oak-and-pike wall; the gilded chariot sweep | Galen tears the cloth off the great drum and strikes it; the coalition's drums answer; Luvale's shield wall runs into Chu's flank; Haldor leads Qi's cavalry in a wedge along the bank | `drumming` S13-S15; `crowd-shots` S4; `army-rush-battle` S14-S18; `magic-vfx` S17, S20-S23; `horse-riding` S9. |
| R15 | III.4 | chariots kick fire-pots into the river; Haldor leaps from his chariot, bats a spear aside and plants the standard; Vira's silver horn; mooring ropes hacked | riders gallop through the green cloud; Haldor's quick dismount, a rising parry, the standard taken from its bearer and set upright in the mud; Vira shouts the retreat and Chu's drums break off; her men run back into the shallows and scramble aboard ("Back to the boats!": `ep3-chu-retreat` **changed**) | `magic-vfx` S16; `horse-riding` S14; `sword-fight` S5; `arm-acting` G7; `drumming` S11; `army-rush-battle` S24-S25. |
| R16 | III.5 | Galen gestures at shields floating; Vira hurls a scroll onto a plinth from mid-river; spears slammed | Galen points at Chu's broken boards in the shallows; Vira's boat noses into the shallows and she throws the treaty (the game's written book) onto the bank; the coalition beats swords on boards | `arm-acting` G4, G12; episode 2's clip 26 `sh` (swords on boards). |
| R17 | IV.1 | "The Summit at Kuiqiu"; polished quartz; bronze fire-tripods; silk pennants; twelve trumpeters; a sash; banners dip; Bors slams his shield on the stone; a bronze chime-stone; Tusker struggles with his axe | "The Summit at Suncrown Bluff"; sandstone terraces with quartz trim; the game's fire on netherrack atop the pillars; the game's banners; the fanfare heard; the Envoy carries the tray up the steps and hands Haldor the red bow (the game's bow); Haldor raises it at the sky; Bors beats his sword on his board and the nine front ranks answer; Galen strikes the game's bell once for each command; Tusker carries his axe upright | `GUIDELINE.md` §4 (bloom on quartz); `arm-acting` G7; `body-acting` S7; episode 2's `sh`; `drumming` S14's one-mallet stroke; `film/README.md` guideline 10. |
| R18 | IV.2 | a golden goblet; Slythe pours wine; Kaelen bows lowest; Galen coughs into his sleeve; Haldor pats his buckle; a cleaver taps a platter | the arm-acting test's cup, gilt; Slythe hands Haldor a full cup; Kaelen's hands-together bow (揖); Galen coughs; Haldor lifts his cup; Yorick sets the silver tray down | `arm-acting` G7-G10, G19; episode 1's silver tray. |
| R19 | V.1 | velvet cushions; Yorick fans the soup; Slythe warms slippers; Kaelen slaps his knee; Haldor polishes his buckle | the game's red wool under the throne's cushions; Yorick holds out a bowl of the game's beetroot soup; Kaelen doubles over laughing; Haldor sets his cup down hard when Bors comes in | `arm-acting` G7, G10; `facial-acting`; guideline 17. |
| R20 | V.2 | a wooden abacus; a bead clicks; Haldor grips Galen's hand | an emerald (episode 2's R8) slips from Galen's fingers and clicks on the stone; Haldor kneels at the game's bed, his hand on Galen's shoulder | `arm-acting` G17; `body-acting` `dropPath`; episode 1's bed. |
| R21 | VI.1 | kicked out the gate; soup spat; cold slippers; a spoon tossed; a honey fountain, six gold chains, a face-shaped cake, emerald dust; a cardboard helmet and a golden breadstick; the seal and keys tossed; Bors's unquoted words; doors shut | Haldor points the three out and guards walk them through Goldport's gate; he drinks the game's soup from its bowl and spits; the bowl tossed onto the table; the game's cakes stacked ten high and golden apples; the game's paper tossed into the hearth's fire; Kaelen wears the game's carved pumpkin as the Raider Chief's helm and falls at a jab of the game's golden carrot; the game's trial key tossed and caught; Bors's words a line of their own, cut off by the game's oak door (`ep3-excess-ka`, `ep3-excess-ha` **changed**; `ep3-bors-door` **new**) | `arm-acting` G3, G8-G9, G11, G14; `body-acting` S4, S17; `camera-shots` S22 (slow motion); the game's items, the game's door. |
| R22 | P.1-P.2, VI.2 | Haldor drags himself across the floor; an iron bolt; a cleaver wiped, a goblet, a hand on a dagger; a ladle tossed | Haldor staggers to the door, sinks to his knees and knocks weakly; the game's oak door stays shut; the three carry the game's stone bricks and set them in the doorway one by one, their arms otherwise at rest; the sons' brawl is heard only | No crawl in any skill; `archery` S8 (to the knees); `arm-acting` G6-G7, G14; guideline 17. |
| R23 | VI.3 | the maid at a high wooden shutter; Haldor's sleeve over his face; the buckle rolls | the game's oak trapdoor high in the wall; his hand over his eyes; the buckle falls from his hand and lies in the bar of moonlight | The game's trapdoor; `arm-acting` G5; `body-acting` `dropPath`. |
| R24 | Prologue | a cold open, then the title | the studio's logo and a few seconds of hooks (clip 0, made last, from the clips' own shots); then the cold open, then the title | Episode 2's R15 ("the same kind of clip 0 as episode 1"). |
| R25 | everywhere | lines run together into paragraphs; Pinyin names in English lines | every heard line its own block, kind and id first, English and Chinese on lines of their own; English names for the realms and places, Chinese names in the subtitles (`ep3-reed-charge`, `vi-wall`, `ga-wall`, `ep3-ku-lucian` **changed** in English) | The story's own marks; `GUIDELINE.md` §1. |
| R26 | III.1-III.6, IV.1 | eight realms at Reedford (Qi, Luvale, Sorrel, Chalkmere, Westmarch, Zephyrhold, Xanthmoor, Cairnhold); nine at Suncrown Bluff; "nine realms", "eight banners" in the lines | **five realms at Reedford**: Qi, Luvale, Sorrel, Westmarch, and Jin with George, Tusker-Khan, Jin's piglins and hoglins; **six on Suncrown Bluff**, the five and Yan's Aaron; the lines say "five" and "six" (五国, 六国); "nine assemblies" (九合诸侯) stays, it counts meetings, not realms; the lords and guards of Chalkmere, Zephyrhold, Xanthmoor and Cairnhold are cut | the user, 2026-12-14 (B-03): "doesn't need 9 realm. A few is good"; Jin's piglins are the alliance-rush test's alliance |
| R27 | III.1-III.5 | the coalition holds the ridge against Chu's vanguard and its throwers' fire-flasks, then springs Galen's trap | the battle as the two Reedford tests run it, act by act: the hosts drawn up and Vira's order with her staff, the dragon roaring (alliance-rush Act I); Chu strikes first with the shamans' glowing volley, Vira's lightning and her green fireball, the shields take it (`magic-vfx` Act I); both hosts rush and meet, the hoglins and Tusker among them, the dragon's fire over the second line (alliance-rush Acts II-IV); Galen's drum, the archers bring the dragon down, it throws a hoglin, Haldor levels his sword (`magic-vfx` Act II, alliance-rush Act VI); the wedge through, the foot into the breach, Chu split in two (`magic-vfx` Acts IV-V, alliance-rush Act V); the dragon flies off wounded; the throwers are cut; new orders in `vi-scoff` ("Shamans—loose!") and `ep3-signal` ("Archers—bring down the beast!"); `ep3-tusker`'s "swamp-boat" → "swamp-boards" | the user, 2026-12-14 (B-03): "Reference the magic-vfx and the film\guides\tests\ARMY_RUSH_BATTLE\skilltest-alliance-rush-theater for the Reedford battle closely" |
| R28 | VI.2 | the sons heard, never seen (the planner's suggestion) | kept: heard only | the user, 2026-12-14 (B-03): "you can decide whether you want to show the sons or not"; the coordinator kept them unseen: the bricked room shuts Haldor off from his sons, and the chambers show no courtyard (`CONTINUITY.md` C-7) |

| R29 | P.1-P.2 | Haldor staggers from his bed; three silhouettes stand in torchlight | he wakes first (groggy, the eyes find the door, then fear) at the scrape of the bricks; the three stand in a line, each his own way | the menu pass (the user, 2026-12-14, episode 2's B-28: "use the scenes in the skill tests as much as possible"): `facial-acting` S1; `body-acting` S1; `camera-shots` S1 |
| R30 | I.1 | Aaron's arrow stands in the board of the raider beside the Chief | the Chief's axe orders the ram; Yan's last arrows stand in the rammers' raised boards; **the raiders' champion storms the breach** through the kneeling line's arrows, goes to his knees and up, and falls back to Aaron's slow arrow, his axe flying; the Chief strides in over him; Aaron nocks one of his last three arrows | `army-rush-battle` S2; `archery` S4, S7-S9, S2 (THE arrow of the chapter), S1 `again`; `camera-shots` S11, the snap zoom onto a heavy |
| R31 | I.2 | the Chief freezes; every head turns | the freeze in a two-shot, the other a beat later; one raider at the back turns last, worried; Aaron's hand over his eyes against the dawn; the sword raised and the axe order as the two leaders of S2; both hosts from high above | `facial-acting` S1; `army-rush-battle` S19, S2, S1; `arm-acting` G5 |
| R32 | I.3 | Galen raises his arm to the archers; the volley over the charge | the archers in two ranks under Galen's straight arm; **the raiders' riders ride out to meet the charge**: Bors unhorses their champion, the two bands ride through each other, Qi's horse archers shoot one from his saddle; a flash of the trampled scroll under ha-loose | `archery` S3; `army-rush-battle` S4-S13; the user on episode 2 (B-27): "the two cavalry group riding to each other and some got knocked down... the cavalry shoot arrow to knock down other cavalry" |
| R33 | I.4 | IMPACT; the sally; the Chief runs and the raiders shatter | the hammer wheels round the line first; the garrison steps off beside Aaron, swords up one by one; the lines meet and two single fights; three raiders run at the lens; Haldor holds his sword up over the field | `army-rush-battle` S20, S3, S14, S17-S18, S25-S26; the alliance-rush `meet`; `crowd-shots` S7 |
| R34 | I.5 | they walk side by side; Haldor stops and points | Haldor rides, Aaron walks at his stirrup; the dismount; Haldor's hand on the kneeling Aaron's shoulder; the remount; Aaron's wave and Haldor's answer; three flashes under ep3-aaron-awe | `crowd-shots` S10-S12; `horse-riding` S13, S1; `arm-acting` G17, G2, G1; `camera-shots` S12 |
| R35 | II.1 | golden wheat swaying; the ram bursts the gate | a few plots by the palisade; the Horde's leader orders the ram with his axe; Westmarch's three gate guards fight and fall; the elder prays among the families | episode 2's B-24 (no fields of crops); `army-rush-battle` S2; `fight-scenes` I; `body-acting` S16-S17; `arm-acting` G19 |
| R36 | II.2 | the cavalry into the square; Bors's wall; the Horde flees | riders cut from the saddle and ride men over; Haldor's gallop and rear; Bors against three; three raiders run at the lens; Bors's hand on a mother's shoulder | `horse-riding` S12, S5; `fight-scenes` II; `army-rush-battle` S25; `arm-acting` G17-G18 |
| R37 | II.3 | Galen holds up a map; a massive oak roof-beam | Haldor and Galen ride up and dismount; Galen shows the elder the map, then points down the road; the beam is **the Horde's own ram** (`clips/INVENTIONS.md` I-6 out), heaved up with both hands; a block tossed up and caught; a flash under ep3-rebuild | `horse-riding` S13; `arm-acting` G4, G3, G11; `body-acting` S10; episode 1's ram (I-8); `camera-shots` S12 |
| R38 | III.1 | — | the tribute reeds in Vira's boat; Haldor between George and Tusker, three mounts abreast; Vira's brow, then her scowl; a young shield-bearer's hands over his head at the dragon's roar, and Bors's hand on his shoulder | `horse-riding` S3; `facial-acting` S2, S8; `arm-acting` G16-G17; `camera-shots` S12 |
| R39 | III.3 | Tusker swings down and tosses the rein to George | down at the run; George catches the rein in both hands; Tusker runs at the lens before his leap (clip 15), and leaps onto a Chu board his axe splits into planks (clip 16: the alliance-rush test's Act IV `leap`, `onBack`, Tusker in PG1's place) | `horse-riding` S14; `arm-acting` G11; `body-acting` S4; `sword-fight` S8 |
| R40 | III.4-III.5 | the drums answer; Luvale's wall runs in; Vira's mask cracks | the host's swords go up; Corin's flourish and levelled order, a flash of Longspoon; five banner flashes under ep3-reed-charge; Chu's drums tire and Vira sees it; three of Chu's men run at the lens | `drumming` S16, S9-S12; `body-acting` S2; `camera-shots` S12; `army-rush-battle` S25 |
| R41 | III.6 | the treaty thrown at Galen's feet | Galen picks it up and holds it up; the swords on the boards, no two together; a cutaway under vi-wall, flashes under ga-wall | `arm-acting` G6; `body-acting` S3; `camera-shots` S12; the user on episode 2 (B-24): "show the relevant scene of each of the conversation" |
| R42 | IV.1 | the lords march up the steps | they dismount at the foot of the bluff; at the top they stand in a line, every face its own; flashes under ep3-ku-aaron and ep3-ku-lucian | `horse-riding` S13; `crowd-shots` S10-S12; `facial-acting` S5; `camera-shots` S12 |
| R43 | IV.1 | a great bronze bell on its stand (`clips/INVENTIONS.md` I-4) | **the coalition's great war-drum from Reedford**, one stroke a command; the lords bow their heads at the first stroke and lift their swords to the sky as they swear; a cut at each command | `drumming` S14 (an invention replaced by a test's own thing); `arm-acting` G20; `body-acting` S7; `camera-shots` S12 |
| R44 | IV.2 | a gilt cup (`clips/INVENTIONS.md` I-3) | the arm-acting test's own cup, drained, the mouth wiped, set down; Galen and Haldor as ruler and wary counsellor; the three step in as a line; two flashes | `arm-acting` G8-G10; `facial-acting` S6; `body-acting` S1; `camera-shots` S12 |
| R45 | V.1 | — | flashes under ep3-joke (Jasper away with his tea) and ep3-bors-urgent (Galen in his sickbed); Bors's entrance on a whip | `camera-shots` S12, S6; Jasper is episode 2's figure, added to the cast page |
| R46 | V.2 | — | a flash under each of the six lines; Haldor bows his head over the bed, hands together | `camera-shots` S12, S14; `arm-acting` G6, G2, G19; `horse-riding` S1; `body-acting` S1; `facial-acting` S9 |
| R47 | VI.1 | the guards walk them out; the sip and the spit; Slythe shuts the door | a guard takes the lingering Slythe by the forearm; the mouth wiped; flashes under ep3-cave, ep3-excess-yo and ep3-excess-sl; Kaelen's snap zoom; Slythe's straight arm eases Bors back; the door shuts on a flash of the bricks | `body-acting` S11; `arm-acting` G10; `camera-shots` S12, S11 |
| R48 | VI.2-VI.3 | the three drop their smiles; the canyon remembered | a brow, then a flat scowl on each face; the canyon arrow seen again; flashes under the maid's line and ep3-death | `facial-acting` S2; `archery` S2 as episode 2's clip 7 made it; `camera-shots` S12 |

**Decided by the user, 2026-12-14** (`REVIEW.md` §5; `clips/NOTES.md` B-03): the invented battle at Reedford is kept, and built closely on the magic-vfx and alliance-rush tests (R27); the chariot (大路) is left out; a few realms, not nine (R26); George keeps his episode 1 look; clip 0's hooks, then the cold open, then the title; the sons are heard, not seen (R28, the coordinator's choice); Yorick's softened history stays. Then (`clips/NOTES.md` B-04): Chu's dragon stays in the Reedford battle.

---

## The story, in order (about 27 minutes)

## Clip 0 · The logo and the hooks

ON SCREEN: the Blocky Studio logo, then black. Then a few seconds of hooks, the episode's highlights cut from its own clips: Haldor before Qi's host on the snow at Yan's south gate as the dawn catches his gold buckle, the axe on the gold buckle, Chu's boats out of the mist, Galen at the great drum, Haldor raising the red bow, and the brick going into the doorway, each with its own sound. *(Added 2026-12-14, review R24: episode 2's R15. Clip 0 is built last, from the bundles of the clips it copies.)* *(Changed 2026-12-18: the first hook follows the new battle of Yan, clip 3's dawn; no ridge.)* *(Changed 2026-12-20: the boats hook is the new clip 13's `boats` shot, the dragon wading up out of the river between the two lead boats; the drum hook is the new clip 17's great drum, its corps fresh.)*

## Prologue · The Cold Open (about 40 seconds)

**P.1** Goldport's royal bedchamber, 643 BC. Pitch dark except for a thin bar of moonlight through a high shutter. An old, white-bearded Haldor—gaunt, trembling, clutching his familiar dented three-pound solid-gold belt buckle—wakes at a scrape of stone beyond the door (groggy, then his eyes find the door, then fear), staggers from his bed to the heavy oak door, sinks to his knees against it and knocks weakly with his fist. *(Changed 2026-12-14, review R22: no skill crawls; he walks, slowly, and goes down to his knees as `archery` S8's heavy target does; the knock is `arm-acting` G14's jab, weak, at the door.)* *(Changed 2026-12-14, menu pass R29: the waking is `facial-acting` S1's, on one face: groggy, the eyes notice first, then alarm; the scrape is P.2's bricks, heard before they are seen.)*

> **HALDOR** · ep3-open · hoarse, weak, knocking on the oak door
> Water... someone... bring me water... Yorick? Slythe?
> 水……来人……给寡人一点水……易牙？竖刁？

**P.2** Outside the door, three smiling silhouettes stand in a line in torchlight, each in his own way: a plump chef in a tall white toque, an obsidian-robed attendant, and a scarred noble exile. Without a word, they carry stone bricks from a stack in the corridor and set the first row across the doorway, one brick after another. *(Changed 2026-12-14, review R22: the iron bolt, the wiped cleaver, the goblet and the hand on the dagger are cut; the bricks are the game's stone bricks, picked up and set down by `arm-acting` G6-G7; the door is the game's oak door.)* *(Changed 2026-12-14, menu pass R29: the three stand as `body-acting` S1's line-up, each his own stance and idle; the lens pushes in on them as `camera-shots` S1's held two-shot does.)*

> **SFX** · weak knocking on heavy oak; stone bricks scraping into place, one after another · `ep3-open-sfx`

ON SCREEN: The Age of Broken Blocks · Episode 3 · The First Hegemon / 破碎方块纪元 · 第三集 · 第一霸主

---

## Chapter I · Dawn at Frost-Iron Keep — The Rescue of Yan (663 BC, about 6 minutes)

**I.1 The Gate Breaks.** Smash-cut twenty years earlier into howling wind and swirling snow in the dark before dawn. Frost-Iron Keep is on its last breath. Before its south gate stands the whole raider host, two hundred and thirty-four Mountain Raiders in their white snow cloaks: three blocks of axemen, their riders on the east wing, and out in front of them the Chief's strongest axeman, a head taller than the rest in dark iron. Their iron-shod battering ram runs at the gate—BOOM—and again—BOOM; on the wall over the gate Yan's last archers, a dozen frostbitten men kneeling in the gaps of the battlements, loose down into the rammers' raised boards, the last of Yan's arrows thudding into the wood one after another. The Raider Chief lifts his axe and brings it down, and the ram runs a third time—BOOM! The gate's crossbeam snaps in half and the leaves fly in, showering splinters across the snow, and the whole host roars, axes up. Behind the gate Barefoot Lord Aaron stands with a dwindling handful of guards, his frost bow in hand and only a few arrows left in his quiver; as the rammers haul their ram back out of the arrows' reach he walks up into the smoking breach, East-Hollow's ridiculous "THOUGHTS & PRAYERS" scroll trampled in the slush at his feet. Out of the host comes the axeman, alone: the archers on the wall loose at him, each in his own time, arrow after arrow standing in his iron; he goes down on his knees and gets up again. Aaron draws one of his last arrows—the moment stretches—and it takes the axeman in the chest: he falls back, his axe flying, and the snow before the gate is still. Past his body, up to the broken gate, strides the Raider Chief, dragging his iron axe, the man with the board at his side; behind him the host jeers, axes up. *(Changed 2026-12-14, review R3 and R5: the raiders are the game's illagers in a raid as episode 2 made them; the ram and the gate as episode 2's clip 24 left them, and as episode 1's ram bursts a gate; Yan's gate faces south in the set, so it is "the gate"; Aaron is the archer episodes 1 and 2 made him.)* *(Changed 2026-12-14, menu pass R30: the Chief's order to the ram is `army-rush-battle` S2's axe up and down; Yan's arrows in the raised boards are `archery` S4's; the champion is `archery` S7-S9's, the kneeling line in profile, the knees and up, the last shot, the fall back with the axe flying; Aaron's arrow is `archery` S2's slow arrow; the Chief's entrance is `camera-shots` S11's snap zoom onto a heavy.)* *(Changed 2026-12-18, B-10: the battle of Yan's world: the whole raider host stands before the gate (the Yan battle's 234); Yan's arrows come from the garrison on the wall over the gate (the archery test's rank of twelve, six kneeling) into the rammers' four boards (its S4); the one who comes on is the Chief's strongest axeman (the raiders' champion is a rider, at Bors in I.3), the arrows stand in him (its S7-S9), not in a board, and the kneeling line is the garrison on the wall, not guards in the breach; Aaron walks up into the breach for the last shot (its captain; S2's slow arrow); the Chief strides up to the breach past the body, not through it over him.)*

> **CHIEF** · ep3-taunt · booming, triumphant laugh through the smoke
> Still waiting on your Emperor, little lord? Look around—your wall is ash, your gate is kindling, and nobody under heaven is coming!
> 还在等你们天子发兵呢，小领主？睁眼看看——城墙已毁，城门已破，天下没有一个人会来救你！

*(Chinese **changed** 2026-12-14, review R3: 北门 → 城门.)*

> **AARON** · ep3-stand · hoarse, nocking one of his last arrows beside his exhausted men
> Then we hold this breach until the snow turns red! Shields up—for Yan!
> 那便血战到底！举盾——死守燕国！

Aaron nocks the next of his last three arrows; on "Shields up" the guards' boards come up, he steps back behind them, and they lock their shields in the breach. *(Changed 2026-12-18, B-10: he steps back behind his three guards, where I.2 finds him.)* *(Added 2026-12-14, review R5: `archery` S1, the hero shot; every arrow does something.)* *(Changed 2026-12-14, menu pass R30: his arrow went into the champion (I.1 above); the next arrow is `archery` S1's `again`.)*

> **SFX** · the ram shattering oak; roaring flames; steel shields locking in the breach · `ep3-stand-sfx`

**I.2 Look to the South — The Dawn Host.** At the breach the Raider Chief freezes, his axe still in his fist; the raider beside him hears it a beat later. Behind them, out of the blizzard over the white field south of the keep, a single, earth-shaking war-horn: BWOOOOOOOM! A second horn answers. Then a dozen. The whole raider host, two hundred and thirty-four of them, three blocks of axemen massed before the gate and their riders on the east wing, turns about from the gate, each man in his own time, to face the field. Then the first shaft of golden winter sunlight breaks through the storm from the east, the snow in the air thins, and Qi's whole host stands on the field before them: the anvil, three blocks of azure-and-gold foot with Galen's two blocks of archers behind them; the hammer, Qi's riders on the right wing in their golden barding, Bors among them; and before the centre Haldor on his white warhorse, Emperor Ilian's crimson standard and Qi's anchor banner held up by their bearers behind him. Seen from high above, the two hosts face each other across the snow, and Qi's two lines of attack are plain: the anvil straight ahead, the hammer out on the right wing. In the breach Aaron lifts a hand over his eyes against the light to see the banners. *(Changed 2026-12-18, B-07: the battle is the `army-rush-battle` hammer-and-anvil test's own battle, its 475 men (Qi 241, the raiders 234) and its field, turned onto the snow before Yan's south gate: Qi stands on the field south of the keep, not on the eastern ridge, and the light shows it there; the raiders turn from the gate to face it; the high view is the test's S01. No rider crests a ridge. The freeze is `facial-acting` S1's two-shot, the other a beat later; Aaron's hand over his eyes is `arm-acting` G5's.)*

> **AARON** · ep3-qi · breath catching, eyes wide with awe
> Azure banners... and the Emperor's crimson standard! Qi came!
> 青旗……还有周天子的赤旗！齐国来了！

Haldor looks along the raider line he is about to break. The low sun strikes his dented three-pound gold buckle—PING!—and he raises his golden sword straight up: the order. The men round him answer, each in his own time, the swords of his centre going up behind them, and he levels the blade at the raiders. The Raider Chief, back at the head of his centre block, sees it: his axe goes up, and his blocks stand fast, their boards coming up in a ripple along the line. *(Changed 2026-12-18, B-07: the test's S02, S03 and S04, in its order: Haldor's face, his order with the sword and the four answers, the Chief's axe and the boards; the PING is the buckle catching the sun with no hand on it.)*

> **CHIEF** · ep3-shock-line · scowling at the host in the low sun, gripping his axe
> Impossible! Form an axe-wall! Hold the line!
> 不可能！结斧阵！守住阵线！

*(English **changed** 2026-12-14, review R3: "a axe-wall" → "an axe-wall".)* *(2026-12-18, B-07: the line is kept as recorded: the field rises gently toward Qi, and "the slope" is the snow the raiders stand on.)* *(Changed 2026-12-18, B-08: the line re-recorded for the flat field as `ep3-shock-line`, "Hold the slope!" -> "Hold the line!" (守住雪坡 -> 守住阵线); `ep3-shock` is kept, unused.)*

> **SFX** · deep war-horns rolling over the field out of the storm; the sunrise swell; hooves pawing snow; PING! on Haldor's gold buckle; the raiders' boards coming up · `ep3-qi-sfx`

**I.3 The Hammer and the Anvil.** Haldor sits his horse before his anvil, and his voice carries across the field; on "For the Emperor" his golden sword goes up, and on "CHARGE!" it comes down levelled at the raiders. *(Changed 2026-12-18, B-07: he speaks before his own centre, where the test has him.)* *(Changed 2026-12-18, clip 4's round 02 (B-09, the critics' m3): the words follow the picture: he sits his horse at his mark; the sword rises and comes down level on the test's order clock; Galen's arm goes straight up, as the test's captain's does.)*

> **HALDOR** · ha-loose · thundering down the line, voice carrying across the valley
> They laughed at the Emperor's name! Now show them the steel of Qi! For the Emperor—for Yan—CHARGE!
> 他们敢嘲笑周天子！今日便叫他们见识齐国的铁骑！尊王攘夷——全军冲锋！

> **CROWD** · Qi cavalry · deafening roar shaking the snow off the pines
> HONOR THE EMPEROR! CHARGE!
> 尊王攘夷！冲啊——！

Qi's anvil steps off toward the raiders. Behind it Prime Minister Galen, the archers' captain, raises his arm straight up over his two blocks; the archers make ready, each in his own time, his arm comes down, and the first volley goes up. The anvil marches on, holding its boards up as it comes. The volley climbs into the sky and comes down on the raiders' axe-wall: they crouch under their boards, arrows standing in the wood and in the snow, and a man goes down. *(Changed 2026-12-18, B-07: the test's S05 to S11 (clip 4); Galen is the test's captain; the arrows are the test's, not burning. Under "They laughed at the Emperor's name", a 9-frame flash of the Emperor's scroll in the slush at Yan's gate, clip 2's shot.)*

Out on the right wing Bors rides out ahead of the hammer as Qi's champion, and the raiders' champion rides at him: the raider's board comes up, Bors's blade is ridden into it, and the raider goes back over his horse's croup into the snow while his horse runs on without him. Then the hammer charges at a full gallop out of the low sun. The two cavalries close and ride through each other, riders cut down on both sides. The raider horse breaks and scatters; Qi's horse-archers ride along its flank, one draws over the gallop and shoots, and a raider is shot from his horse; he falls, and his horse runs on. *(Changed 2026-12-18, B-07: the test's S12 to S23 (clip 5); Bors is the test's Qi champion; the raiders' riders are the cast's raiders on the test's mountain horses.)*

> **SFX** · thousands of hooves thundering over the snow; the volley's arrows thudding into boards and snow; the champions' pass; the cavalries crashing through each other · `ha-loose-sfx`

**I.4 The Anvil Holds & Yan's Last Sally.** On Galen's order the archers loose again, each in his own time, and the arrows come down into the outer raider blocks. Then the anvil charges, and the two lines of foot meet on the snow, man against man. Among them pairs circle in guard, and one fight at a time: a sword duel of cuts and parries; a cut laid across a board; a level cut leant out of; a sweep at the legs taken on the board; the bash; a kick that throws a man down; a cut at the head, ducked; and the cut across the chest that decides it, in slow motion: the raider goes down where he stands. *(Changed 2026-12-18, B-07: the test's S24 to S38 (clip 6), the single fights in its order.)*

At the back of a raider block, between the raiders and Yan's gate, a man turns and sees the Qi cavalry coming round the end of their line. Seeing Qi's riders coming round toward his gate, Lord Aaron's eyes blaze—he points his bow at the raiders' backs and leads Yan's surviving garrison out through the ruined gate, shooting as he goes. *(Changed 2026-12-18, B-07: the test's S39; the garrison comes out behind the raiders, where the hammer wheels; Aaron's point is `arm-acting` G3.)* *(Changed 2026-12-18, B-09: no banner rides with the hammer; the words follow the picture.)*

> **AARON** · ep3-sally · roaring as Yan's garrison bursts out of the smoking gate
> Duke Haldor stands alone no longer! Ride out with me—crush them against Qi's steel!
> 岂能让齐军孤身血战！随我冲出城去——前后夹击！

The hammer rounds the end of the raider line and wheels into their backs; a rider cuts a raider down from the saddle, another rider bowls a man over, and the riders pull up among the broken raiders. *(Changed 2026-12-18, B-07: the test's S40 to S43.)*

> **BORS** · ep3-yan-charge · riding down two raiders, his kite shield high
> Hold the wedge! Drive them back to the crags!
> 保持锋矢阵！把山戎赶回老巢！

Haldor and Bors swing down from their saddles at a run, swords in hand. The Raider Chief lunges and swings his axe straight at Haldor's waist—CLANG! The blade strikes Haldor's absurdly thick, dented three-pound solid-gold belt buckle, spraying sparks and bouncing right off! Haldor grins wide and throws the stunned Chief's axe aside with his golden sword, and Bors drives his kite shield into him—throwing the Raider Chief flat on his back in the snow. *(Changed 2026-12-18, B-07: among the riders pulled up (the test's S43); the dismount, the cut on the buckle (INVENTIONS I-1) and the bash as before.)*

> **HALDOR** · ep3-buckle-win · grinning as sparks fly off his gold buckle
> Ha! Still undefeated!
> 哈！本君的金带钩——依旧不败！

The Chief scrambles up out of the snow and runs. Caught front and back, the raider blocks break; the last of the rout runs across the snow, round the keep for the northern crags, Qi riders behind them. Haldor looks over the field. It is won. *(Changed 2026-12-18, B-07: the test's S44 to S46 (clip 7, with the sally, the buckle and the Chief's flight above).)*

> **CHIEF** · ep3-retreat · scrambling out of the snow, terrified
> Fall back! FALL BACK TO THE MOUNTAINS!
> 撤！全军撤回山里！

> **SFX** · the hammer crashing into the raiders' backs; the deafening CLANG! of axe on gold buckle; shields smashing; raiders fleeing in panic · `ep3-yan-charge-sfx`

**I.5 The Fifteen-Mile Border Gift.** Clear golden morning after the storm, fifteen miles south of the keep, in a quiet snowy valley. Lord Aaron, deeply moved, walks at Haldor's stirrup at the head of Qi's homeward column to see the army off—and has walked fifteen miles past Yan's own border stone, a weathered pillar of stone blocks, into Qi's valley. Haldor reins in, swings down from his horse, grins, and points at the stone. *(Changed 2026-12-14, review R8: the stone is the game's blocks; the point is `arm-acting` G4's bent arm; they walk at the head of the column as `crowd-shots` S12's three do.)* *(Changed 2026-12-14, menu pass R34: Haldor rides and Aaron walks at the head of `crowd-shots` S10-S12's column; the calm dismount is `horse-riding` S13's. Under ep3-aaron-awe, three 9-frame flashes of what he names: Qi on the ridge (clip 3), the charge through the snow (clip 4), the axe on the buckle (clip 6).)* *(Changed 2026-12-18, B-07: the three flashes are now Qi's host in the dawn (clip 3), the hammer's charge (clip 5) and the axe on the buckle (clip 7).)* *(Changed 2026-12-19, B-15, on the user's note on the unit, "Just use miles": the English says "fifteen miles", the same distance as the Chinese 五十里, which stays, in the title, the story and Haldor's line, a new take, `ha-valley-mi`, in the same voice.)*

> **HALDOR** · ha-valley-mi · warm, genuinely generous
> You walked fifteen miles past your own frontier stone to see me off, Aaron—Qi doesn't keep a friend's dirt. Every pace you crossed is Yan's now!
> 燕君，你送寡人送出界石五十里——齐国出兵只为安邻，不夺盟友一寸土。你走过的这片山谷，全归燕国！

> **AARON** · ep3-aaron-awe · stunned, dropping to one knee in the snow
> You rode through fire and snow to save us, and you're giving us land?! From this day on, Yan's banner belongs to Qi!
> 冒雪万里来救我们，还要割地相赠？！从此燕国铁骑，唯齐国马首是瞻！

Haldor lays a hand on the kneeling Aaron's shoulder and raises him. Then he mounts, and the column moves off down the valley; Aaron stands by the stone and waves until they are almost gone, and Haldor, looking back, lifts his hand. *(Added 2026-12-14, menu pass R34: `arm-acting` G17; `horse-riding` S1; `arm-acting` G2 and G1, the big wave from far off and the small answer.)*

> **SFX** · boots crunching snow; Yan and Qi soldiers cheering together across the valley · `ha-valley-sfx`

---

## Chapter II · Ashes & Stone — Saving Westmarch (660–658 BC, about 3½ minutes)

**II.1 The Peaceful Village Shattered.** Quick cut south to Westmarch. A warm, sunlit voxel village inside an oak palisade: a few plots of golden wheat swaying by the palisade, villagers at their doors, children chasing a pig down a cobblestone lane. Suddenly, outside the gate, a host of hundreds of wolf-helmed Dire Horde (狄) raiders stands massed on the meadow, and the Horde's leader lifts his axe and brings it down—BOOM! A tree-trunk ram, swung by a dozen raiders, bursts the oak gate, and Westmarch's three gate guards, caught in the open yard behind it, fight three fights at once, board against axe and blade against blade, and fall where they stand. The Horde's hundreds pour through the broken gate into the peaceful streets waving torches and jagged iron axes. Roofs erupt into orange flames, the granary's roof among them. Terrified villagers grab their children and RUN, a mother crying out for help, the old elder running with them, east down the main street toward the far gate, and the hundreds of the Horde stream after them at their heels; the families keep running. *(Changed 2026-12-14, review R9: episode 1's ram and burning roofs; the game's pig; the stalls and the granary's collapse are cut; the cowering is `arm-acting` G16.)* *(Changed 2026-12-14, menu pass R35: a few plots, not a field (episode 2's B-24); the leader's order is `army-rush-battle` S2's axe; the gate guards' fights are `fight-scenes` I, their falls `body-acting` S16-S17; the elder's prayer is `arm-acting` G19.)* *(Changed 2026-12-18, B-10, the battle re-told once on the tests, for clips 9 and 10: the Horde is a host of hundreds, 330 men in 22 units of the army engine (`army-rush-battle`'s units and copies; the test's raiders are 234, its floor), axe-bearers and torch-bearers, and its leader gives the order by S2's axe up and down; the ram's three blows are impacts on the gate, the third bursts it; the guards' fights are `fight-scenes` Act I (three fights in one yard, the lens going from fight to fight on a blow) and Act III (the axe on the captain's board, again, and the board splits), copied with every ending changed so that the guards fall (the test's Qi men win; a regular man hit by a blade goes down where he is, he is not thrown), the captain last, ended by the axe man's chop; the families cower (`arm-acting` G16) and the elder kneels, hands together, head bowed (G19), in the square the Horde closes round. The houses of the west quarter are cleared into the gate yard; the burning roofs are the square's and the east's.)*

> **CROWD** · a Westmarch villager · panicking, shielding a child in the smoking square
> The gate is down! They're burning the granary—run! Somebody help us!
> 城门破了！粮仓着火了——快跑！救命啊！

> **CROWD** · a Dire Horde raider · cackling, waving a torch under a burning roof
> Burn the houses! Take the grain! Nobody's coming to save these sheep!
> 烧了房子！抢光粮食！没人会来救这群待宰的羔羊！

> **SFX** · a pig squealing, cut off by splintering oak; roaring flames; timbers cracking; terrified shouts · `ep3-westmarch-raid`

**II.2 Qi's Shield-Wall — Breaking the Horde.** As the families run on down the road out of the east gate with the Horde at their heels, war-horns blast from the eastern road ahead! The raider at the head of the pursuit turns his head to the sound, then the next, then the whole pursuit slows. Qi's azure-and-gold cavalry gallops in from the east in force, a troop of riders and more, cutting in between the fleeing families and the Horde, cutting down raiders from the saddle and riding them over. Bors, on foot at the head of Qi's swordsmen, drives a wall of boards right between the running families and the wolf-helmed horde; the families run on behind it and stop only once they are safe—taking the axes on the boards, bashing the raiders back. Three raiders come at Bors from three sides, and he puts each down a different way: a cut, a bash of his board that shoves one back, a thrust. Haldor gallops down the lane and pulls his horse up rearing in the square, and his golden sword knocks a raider's torch clean out of his hand into a stone cauldron of water, where it dies with a hiss. Caught off guard by Qi's steel wall, the Dire Horde, hundreds of them, breaks and flees howling back toward the western gate and plains, the last three of them straight past us. Bors kneels by the mother, who has stopped at last and crouches over her child, and lays a hand on her shoulder. *(Changed 2026-12-19, B-12, round 03: the families do not cower: from the cry they run to the end of II.1 and on into II.2; the Horde runs after them (clip 9 `flee`); the cower (G16) and the prayer (G19) are cut from II.1 and the huddle comes only once they are safe in II.2.)* *(Changed 2026-12-14, review R10: `magic-vfx` S20, S22; `army-rush-battle` S5, S17; `sword-fight` S6-S7; the torch knocked from the hand is `body-acting` S12's cut on a held stick and `dropPath`; the plunder carts are cut; the trough is the game's water cauldron.)* *(Changed 2026-12-14, menu pass R36: the riders among the foot are `horse-riding` S12's (the cut from the saddle, bowled over); Haldor's gallop and rear are S5's; Bors against three is `fight-scenes` II; the three who run are `army-rush-battle` S25's; the hand on the shoulder is `arm-acting` G17-G18.)* *(Changed 2026-12-18, B-10, re-told on the tests, built after clip 9: the man who turns to the horns is `army-rush-battle` S39 and the ring turning after him; Qi's riders come in force as `horse-riding` Act VIII has them (`cut5` the cut from the saddle, `bowl8` a man bowled over) with Bors's foot as a block of boards behind them; Bors against three is `fight-scenes` Act II (one against three), and the man he pushes away is struck by his board, never thrown by a sword (the user's rule of 2026-11-27); Haldor's gallop and rear and the torch into the cauldron are as above; the Horde's rout is `army-rush-battle` S44 and the last three at the lens S45.)*

> **BORS** · ba-charge · roaring as Qi's shield-wall slams between the raiders and the villagers
> Shield-wedge—FORM UP! Protect the families! Drive the Dire Horde out of Westmarch!
> 锋矢盾阵——结阵！护住百姓！把狄人全赶出卫国！

> **HALDOR** · ep3-westmarch-win · swinging his golden sword, knocking a raider's torch into the cauldron
> Hands off their homes! Qi's banner stands here—RUN!
> 别碰百姓的房子！齐旗在此——滚出去！

> **SFX** · war-horns; boards slamming; a torch hissing out in water; raiders howling in retreat · `ba-charge-sfx`

**II.3 Rebuilding Home at Stonehill (存亡继绝).** Next morning, on the green hill at Stonehill, a day's walk from the ruins: grey smoke still curls on the horizon from blackened Westmarch. Exhausted, soot-streaked Westmarch families sit silently among the few bundles they saved, bracing for Qi's army to plant a conqueror's flag and demand taxes. Instead, Haldor and Prime Minister Galen ride up the hill and swing down from their horses and walk to the elder. Down the road comes a long convoy—not of war chariots, but of donkeys and llamas laden with chests of seed grain, and behind them a legion of Qi masons and carpenters carrying blocks of stone and timber. Haldor himself heaves one end of a massive oak roof-beam—the Horde's own battering ram, the great trunk they left in Westmarch's broken gate—up in both hands and onto his shoulder—groaning comically under its weight until Bors casually lifts the other end. In a joyful block-building montage, clean stone walls rise block by block (a mason tosses a block up to another on the wall, who catches it in both hands), timber roofs close over them, and families carry their belongings into bright new homes. *(Changed 2026-12-14, review R11: the game's map and `arm-acting` G3; the whistle is cut (a foreman's shout); episode 2's donkey and llama with the game's chests; sheep and cattle cut; the masons carry blocks and set them down (`arm-acting` G6-G7), the walls going up as the game places blocks; the beam carried between two (`film/README.md` guideline 10).)* *(Changed 2026-12-14, menu pass R37: the arrival is `horse-riding` S13's dismount; the map is `arm-acting` G4, then G3; the convoy is seen as `crowd-shots` S10-S12's column; the beam is episode 1's ram (`clips/INVENTIONS.md` I-8; I-6 is out), lifted with both hands as `body-acting` S10 lifts; the block tossed and caught is `arm-acting` G11. Under ep3-rebuild's "conquer a neighbor", a 9-frame flash of Westmarch's burning roofs, clip 8's shot.)* *(Change 2026-12-20, B-16, the user on clip 11: "there is no line here and here Galen is giving something to the air": Galen's map, his place on it and his point down the road are cut from this paragraph; the two shots (`map`, `road`) are removed from clip 11, which is 8.4 s shorter. Haldor and Galen dismount and walk to the elder, and the convoy comes up the road.)*

> **CROWD** · a Westmarch elder · stunned, tears in his eyes as Qi masons raise new stone walls
> Wait... you aren't conquering our ruins? You brought timber, grain, and masons... to rebuild our homes from ash?!
> 等等……齐国不是来吞并我们的？你们运来木石、粮草和工匠……是要帮我们从灰烬里重建家园？！

> **HALDOR** · ep3-beam · straining cheerfully under the heavy oak beam, grinning at the villagers
> Qi doesn't leave its neighbors in ashes! Here—grab the other end, Bors, this beam is heavier than it looks!
> 齐国可不会把邻邦丢在焦土里！喂——鲍叔，搭把手，这根大梁比看着沉多了！

*(English **changed** 2026-12-14, review R11: "grab that hammer" → "grab the other end", as the picture and the Chinese have it.)*

> **GALEN** · ep3-rebuild · crisp, handing the elder the key of his new house
> Conquer a neighbor and you buy a rebellion. Rebuild a neighbor's home, and you buy an ally for life.
> 吞并邻邦，买来的是反叛；存亡继绝、重建家园，买来的是一世盟友。

*(Changed 2026-12-14, review R11: the key is the game's trial key, handed over and taken by `arm-acting` G7; the grain is in the llamas' chests.)*

> **CROWD** · Westmarch villagers · cheering warmly, fists raised, as new roofs close over the walls
> Long live Qi! Long live Duke Haldor!
> 齐国万岁！齐侯万岁！

> **SFX** · a foreman's shout; donkeys braying and llamas' hooves; Haldor groaning under the oak beam; mason hammers and stone blocks set in place, one after another; warm village cheers · `ep3-rebuild-sfx`

---

## Chapter III · The Battle of Reedford — Breaking Chu (656 BC, about 6½ minutes)

*(Re-written 2026-12-14 on the user's answers, B-03: "doesn't need 9 realm. A few is good. Reference the magic-vfx and the film\guides\tests\ARMY_RUSH_BATTLE\skilltest-alliance-rush-theater for the Reedford battle closely". The battle now runs as those two tests run, act by act: Chu strikes first with its magic and the shields take it (`magic-vfx`'s *The Battle of Reedford*, Act I, S1-S9); both hosts rush and meet, the beasts among them (the alliance-rush test, Acts II-IV); the archers answer on Galen's order and bring the dragon down (`magic-vfx` Act II, S10-S15; alliance-rush Act VI); the riders go through (`magic-vfx` Act IV, S17-S23; alliance-rush Act V); the foot pours into the breach and Chu is split in two (`magic-vfx` Act V, S24-S29). The coalition is **five realms**: Qi, Luvale, Sorrel, Westmarch, and Jin with George, Tusker-Khan, Jin's piglins and their hoglins, the alliance-rush test's alliance. Chu has the alliance-rush test's dragon and the magic-vfx test's shamans; Vira is that test's witch, with her own staff. The throwers' potions (R13) are cut: Vira's fire is the green fire. Review R26-R27.)*

*(Re-told 2026-12-18, B-10, on the user's note "discard other battle related clip and use the non speed process to re-make them as well similar to what you have done for clip 3 to 7": the battle of Reedford is now ONE battle on ONE field, played forward once in one shared module (`clips/reedBattle/`), as the battle of Yan is on the hammer-and-anvil test's world. The field is Reedford as `sets.js` builds it, laid out as the alliance-rush test's field (x east, z south: the coalition in the west on the meadow below the ridge, facing east; Chu on the levee two blocks above it, its back to the Heron), so the test's own coordinates are the place's. The battle is the alliance-rush test's whole world (its 446 men and five hoglins, Tusker-Khan, Haldor and his riders, Vira with her two, the dragon) with the magic-vfx test's valley battle (its hosts, its shamans and the witch's magic) laid on the field's north half, turned a half turn so that Chu stands on the levee and the coalition on the meadow, for the clips that are its beats. The numbers are the tests' floor: no big view shows fewer men than the test, and no close fight is without its host behind it. Each clip says which test shots it copies.)*

**III.1 The Green Fog on the Heron River.** Dawn mist clings thick over the wide Heron River at Reedford (召陵). On the sunlit northern ridge, five realms' banners snap in the wind, each held high by its bearer—Qi, Luvale, Sorrel, Westmarch and Jin—beside Emperor Ilian's crimson standard. Below it the coalition stands drawn up as the alliance-rush test draws it: Luvale's shield wall, Qi's two blocks with Bors in their centre among Westmarch's new shields, Jin's piglins with their golden axes and four hoglins pawing the ground in the gaps of the line, a fifth at the wing's end, the archers on the foot of the slope behind, and Qi's riders in their golden barding on the south flank. On the centre's flank Jin's grizzled realist George sits his white horse beside his towering piglin axeman Tusker-Khan on his great hoglin, who grins and hefts his golden axe; Haldor rides up from his riders between them, three mounts of three sizes abreast. Suddenly, deep war-drums pound across the water: DOOM—DOOM—DOOM! A Chu drummer, close, beats the drum in the lead boat; out of the swirling mist glide dozens of long, dark mangrove boats, soul lanterns burning blue-green at their bows, and behind them something huge wades out of the river: the black dragon Chu's shamans have bound, as big as a house, its eyes purple. Standing in the lead boat is Spymaster Vira (楚国，维拉) of Chu with her staff, its crystal lit, and in the boat lie the bundles of tribute reeds Chu has kept back from the Emperor. Chu's men leap over the sides into the shallows, run up onto the river's levee—a raised bank of mud two blocks above the meadow—and form there in their blocks as the alliance-rush test forms Chu (three blocks and a wing along the bank), the dragon walking up behind the centre block and stopping, the masked shamans along the levee's crest. *(Changed 2026-12-14, review R12: the game's mangrove boats, long as episode 1's Chu boats; the game's soul lanterns; the boarding ramps are cut; the bamboo horns are Chu's war-drums (`drumming` S5); the whetstone is cut; the realms and the river have English names. Changed again, 2026-12-14, R26-R27: five realms; the hosts drawn up as `magic-vfx` S1 and the alliance-rush test's Act I draw them; Chu on a terrace above the meadow, as the alliance-rush test's Chu stands on its terrace, here the levee; the dragon is that test's. Changed again, 2026-12-18, B-10: the hosts are the alliance-rush test's own, drawn up as its Act I draws them (its roll-call, its three Chu blocks and wing); Chu comes up from its boats to the test's marks instead of appearing on them; the dragon wades up out of the river to its mark behind the centre block; the drummer is added from `drumming` S2-S3.)*

> **GALEN** · ga-reed · icy, carrying clearly across the water
> Spymaster Vira! Five realms stand here under Emperor Ilian's decree! Halt your boats—answer for crowning yourselves King and withholding the sacred tribute reeds!
> 楚使听着！五国之师奉周天子之命至此！立刻停船——交代楚国为何僭号称王、多年拒贡祭祀包茅！

While Galen calls it from the ridge, Chu forms on the levee and the dragon comes up behind its centre; at "the sacred tribute reeds" there is a 9-frame flash of the reeds in Vira's boat. Vira steps from her boat onto the levee—one brow lifting at the five banners, then setting in a scowl—and sets the butt of her staff on the mud. Her host goes still. On the coalition's flank Haldor looks at the dragon, and his face sets. *(Added 2026-12-14, R27: the alliance-rush test's Act I, the staff's butt set down. Changed 2026-12-18, B-10: Haldor's face is the test's `heroFace`.)*

> **VIRA** · vi-scoff · a mocking smile; the staff set down on the mud, then lifted high on the order and levelled at the ridge
> Five little northern states playing policeman for an Emperor in a wooden shack? Come take your reeds yourselves! Shamans—loose! Vanguard—break their line and throw them off the ridge!
> 五个北方小国，替木殿里的周天子充大管家？想要包茅，自己来拿！巫箭手——放箭！楚军先锋——踏碎联军大阵！

She says the first of it with the staff planted, along the coalition's line, men afraid and men angry, no two standing alike (the test's roll-call). Then, on the order, she lifts the staff high, holds it, and brings it down level at the ridge; her two attendants, a bog assassin and a bog archer, throw their arms up; behind the boats the dragon lifts its head, half opens its wings and roars, and Chu's host brandishes its swords. On the coalition's line a young Westmarch shield-bearer beside Bors throws his hands over his head at the roar; Bors lays a hand on his shoulder, and the boy lowers his hands and lifts his board. *(Added 2026-12-14, R27: the alliance-rush test's Act I, its order with the staff, beat for beat. Changed 2026-12-14, menu pass R38: Vira's brow is `facial-acting` S2's; the boy's hands are `arm-acting` G16 at the dragon's roar, Bors's hand G17, the two `facial-acting` S8's veteran and recruit. Changed 2026-12-18, B-10: the order is the end of her line, not before it: she speaks planted, and the staff goes up on "Shamans—loose!"'s second half and is level as the last words are said, so that the clip ends on the roar and the brandished swords the moment before the shamans draw; the boy and Bors come after the roar.)*

*(Changed 2026-12-14, review R12: her sweep of the arm was the straight-arm order of `archery` S3. Changed again, R27: the order is given with her staff, as the alliance-rush test's Vira gives it; "barges" → "boats"; "Shamans—loose!" added, the order for III.2.)*

> **SFX** · deep Chu war-drums; boat hulls grinding on mud; Chu's men splashing into the shallows and forming on the levee; the dragon's roar; Chu's swords brandished · `ga-reed-sfx`

**III.2 Chu Strikes First.** On the levee's crest the masked shamans draw. Their eyes light up, then their arrows, and a volley of glowing arrows climbs high over the meadow, turns, and comes down onto the coalition's shield line. Bors roars the order; every board in the line goes up over every head and takes the volley—sparks, glowing arrows standing in the wood, and the man beside Bors struck and down. On the levee Vira twirls her staff twice; its crystal flares into a burst of light, and lightning strikes out of the sky among the coalition's archers, throwing men down. Then, while the lightning is still falling, a masked shaman who has come out across the meadow throws a fireball. It arcs over the field and bursts in green fire among the shield line: one Westmarch soldier sees it coming, and that moment stretches out—then the blast, the ground torn, men thrown, and green smoke rolling across the slope. Behind their boards, the coalition's men wait out the barrage, peering over the rims. *(Added 2026-12-14, R27: `magic-vfx` Act I and S9, beat for beat: S2 the shamans, S3-S4 the glowing volley into the shield line, S5 the staff, S6 the bolt among the archers, S7-S8 the fire thrown and the face in slow motion, S9 behind the boards; the fire's own `ramp` turned green, as R13 turned it.)* *(Changed 2026-12-19, clip 14 by the full order: the fireball is thrown by one of Chu's masked shamans (the magic-vfx test's thrower), run out from the levee to his mark, while Vira's staff and her burst light the bolt; the glowing arrows are twelve, three from each of four shamans, each standing in what it hits; the line's men all brace on Bors's word.)*

> **BORS** · ep3-reed-hold · roaring down the line as the glowing arrows come down, his kite shield over his head
> Hold the center! Lock shields! Do not give them the ridge!
> 守住中军！锁紧盾墙！绝不让楚军冲上高坡！

> **SFX** · the shamans' bows; the glowing arrows' whine and their thunk into the boards, sparks; the crystal's flare and the lightning's crack; the fireball's roar and its green burst; men thrown; the smoke · `ep3-reed-hold-sfx`

**III.3 The Rush.** The meadow under the levee is empty. Then Chu's vanguard comes over the edge: men leap down, land, and run on, swords drawn behind teal boards, Vira and her two attendants running before Chu's centre. On the coalition's line a Qi swordsman goes, and the line goes with him—Qi's foot, Westmarch's, Jin's piglins with their golden axes, the hoglins lowering their tusks and running ahead of them. On the flank, Tusker slides down off his great hoglin at the run, tosses its rein to George—who catches it in both hands—and runs in on foot ahead of his piglins, straight at us. *(Added 2026-12-14, R27: the alliance-rush test's Act II, the rush: the leap down the bank, the wing going with one man, the travel beside each host, the hoglin over the lens.)* *(Changed 2026-12-14, menu pass R39: the dismount at the run is `horse-riding` S14's; the rein tossed and caught is `arm-acting` G11; Tusker's run at the lens is `body-acting` S4's, before the alliance-rush test's leap.)*

> **TUSKER** · ep3-tusker · roaring with glee, swinging down off his hoglin and hefting his golden axe
> Finally! Hold my hoglin, George—I'm splitting their swamp-boards in half!
> 终于开打了！乔治，帮俺牵好猪兽——俺要把楚军的沼泽盾全劈成两半！

*(**Changed** 2026-12-14, review R12: Tusker wears no helmet in episode 1 and rides a great hoglin; the serpent prows are cut. Changed again, R27: "that swamp-boat" → "their swamp-boards", the boards he splits in III.3; 沼泽船 → 沼泽盾.)*

The hosts meet at the foot of the slope. Ahead of the lines a Luvale swordsman and one of Chu's leaders run at each other, and the first blow is blade on blade; behind them a hoglin goes through Chu's line and throws a man back among his comrades, and the fronts close. The two trade cuts, break apart, come together with their blades bound; the Chu leader cuts at his head, the Luvale man ducks under it and cuts across his chest, and the man goes down where he stands, his sword out of his hand. Chu's second rank charges across the burnt ground and a hoglin comes through it from behind: one man tossed on its tusks, one bowled over by its shoulder, the third throws himself aside, looks at the two lying there, and runs. Tusker leaps and brings his golden axe down on a Chu board: the board breaks into its planks and its man is thrown flat on his back; Tusker roars over him. *(Added 2026-12-14, R27: the alliance-rush test's Acts III-IV: the meeting and the duel, the hoglin through the second rank, the piglin's leap and the board in its planks, here Tusker's (the hero beat moved from the old III.2).)*

Behind Chu's blocks the dragon spreads its wings and goes up over their heads, sweeps over the gap, and its fire passes over the coalition's second line: four boards go up over four heads, a piglin with no board throws an arm across his face and goes down, and the four fall back singed and shaken, each in his own way. In the haze of the dragon's fire, Chu pushes uphill—for one breathless moment, the coalition's centre begins to bend. *(Added 2026-12-14, R27: the alliance-rush test's Act II 12-14 and Act IV 19, the dragon taking wing and its fire over the second line.)*

> **VIRA** · ep3-vira-push · eyes gleaming, her staff raised to her war-drums on the levee
> Their center is bending! Sound the drums—push through and split their five banners in two!
> 联军中军动摇了！擂鼓——冲垮中路，把五国联军劈成两半！

*(Changed 2026-12-14, review R13: her raised fist is `drumming` S6's order; the drums double on it (S7). Changed again, R26-R27: "eight" → "five"; she stands on the levee, not in her boat.)*

> **SFX** · Chu's men landing and running; the two hosts' roar as they meet; steel on steel; a hoglin's squeal and the men it throws; Tusker's axe splitting a board; the dragon's wings, its roar and its fire; Chu's war-drums doubling · `ep3-vira-push-sfx`

**III.4 The Hammer of the Five Realms.** High on the command ridge, Prime Minister Galen doesn't blink. He watches Chu's vanguard overextend up the slope, leaving their river-flanks wide open, and the dragon turning back toward the ridge—then tears the cloth off the coalition's great war-drum, takes up the mallet, and strikes it three times. DOOM! DOOM! DOOM! The coalition's drums answer from both wings, and all along the ridge the host lifts its swords. *(Changed 2026-12-14, review R14: the signal flags are the great drum of `drumming` S13-S15.)* *(Changed 2026-12-14, menu pass R40: the host's swords are `drumming` S16's.)*

> **GALEN** · ep3-signal · sharp, calm command as the drums answer
> They took the bait. Left wing—close the gate! Right wing—sweep the bank! Archers—bring down the beast!
> 楚军上钩了。左翼鲁军——合拢铁门！右翼齐军铁骑——横扫河岸！弓手——射落那头巨兽！

*(Chinese **changed** 2026-12-14, review R2: 战车 → 铁骑. Changed again, R27: the archers' order added, `magic-vfx` S10's order and the alliance-rush test's Act VI.)*

Galen's arm goes up; behind the shield line the archers draw, each man in his own time; his arm comes down and they loose, nobody together. Volley after volley goes up. The arrows go into the dragon's hide: it throws back its head, rolls, and loses height, and comes down among the fighting beside the second line—their boards go up over their heads as it passes over them, and the ground shakes. It rears and roars. A hoglin charges it; the dragon takes the beast in its jaws, its legs still running, and throws it across the field. *(Added 2026-12-14, R27: `magic-vfx` S10-S15, the order and the volleys; the alliance-rush test's Act VI 32-35, the dragon brought down and the hoglin thrown.)*

On the left flank, Corin flourishes his sword and levels it at Chu's flank, and he and Duke Lucian lead Luvale's shield wall at a run into Chu's flank like a closing iron gate—the very wall that once humiliated Haldor at Longspoon, now fighting for him! *(Changed 2026-12-14, review R1 and R14: Luvale's wall is a shield wall, running in as `crowd-shots` S4 and `army-rush-battle` S14-S18 meet.)* *(Changed 2026-12-14, menu pass R40: Corin's order is `body-acting` S2's flourish and levelled sword; under ep3-luvale-lock, a 9-frame flash of Luvale's wall closing at Longspoon, as episode 2 showed it.)*

> **CORIN** · ep3-luvale-lock · leading Luvale's shield wall into Chu's left flank at a run
> Close the wall, Luvale! Show Chu what a northern wall feels like!
> 鲁军盾墙——合拢！让楚国尝尝北方铁壁的滋味！

*(**Changed** 2026-12-14, review R1: "Lock the pikes" → "Close the wall"; 长矛 → 盾墙.)*

On the right flank, Haldor's white warhorse rears under him at the dragon's roar. He brings it down, lifts his golden sword, holds it, and levels it at the beast; four of his men—a Qi swordsman, a Luvale swordsman and two piglins—run past him at the dragon and do not stop. Then at the head of Qi's cavalry in their golden barding, Westmarch's grateful riders behind them, he thunders straight down the slope like an avalanche, behind Chu's vanguard along the bank, to cut them off from their boats. *(Changed 2026-12-14, review R2 and R14: the chariot sweep is the cavalry wedge of `magic-vfx` S17-S19 and `horse-riding` S9. Changed again, R27: the rear and the levelled sword are the alliance-rush test's Act VI 35-36.)* *(Changed 2026-12-14, menu pass R40: under "Five banners—ONE WILL!", five 9-frame flashes, each realm's banner held high by its bearer (clip 12's shots).)*

> **HALDOR** · ep3-reed-charge · roaring from the saddle, his golden sword levelled, azure cloak blazing
> Five banners—ONE WILL! Sweep them back into the Heron! CHARGE!
> 五国联军——万众一心！把楚军赶回汉水！冲锋！

*(English **changed** 2026-12-14, review R25: "the Han" → "the Heron". Changed again, R26: "Eight" → "Five", 八国 → 五国.)*

> **SFX** · the great drum's three strokes and the drums answering on both flanks; the archers' volleys; arrows into the dragon's hide, its roar and its fall; the hoglin's squeal; Luvale's shield wall slamming shut; the thunder of Qi's cavalry sweeping down the slope · `ep3-reed-charge-sfx`

**III.5 The Rout Across the Heron.** IMPACT! The cavalry wedge hits Chu's thinned centre: Chu's men brace with their boards, some step back and run; a rider cuts the nearest down from the saddle; another rides a man over. The riders gallop through the haze of the dragon's fire and on through the rear of Chu's wing: a Chu man turns and braces his board, and the blade from the saddle comes down over it and he folds where he stands; another runs, and a horse's shoulder bowls him over. The lead rider pulls up beyond them and his horse rears, his sword up. The coalition's foot pours into the breach after the riders; on the grass Bors takes a Chu sword on his board; the Chu man cuts at Bors's neck and Bors leans out of it; he sweeps at Bors's legs and Bors drops the board to it; Bors bashes him and kicks him down. Seen from above, Chu is split in two, its halves breaking back toward the river. The dragon, bristling with arrows, beats its wings and labours away low over the Heron into the mist. *(Added 2026-12-14, R27: `magic-vfx` S20-S28 (the shock, the cut from the saddle, bowled, through and the rear, into the breach, Bors in Balin's fight S27, the army split from above) and the alliance-rush test's Act V; the dragon flies as that test flies it.)* *(Change 2026-12-20, the lead's answers to clip 19's review: "through the green smoke" is now "through the haze of the dragon's fire" (no clip lays green smoke over the meadow: the haze of clip 16 is that); and the two blows follow the sword-fight test's choreography, which the picture shows: the Chu man cuts at Bors's neck and Bors leans out of it, the Chu man sweeps and Bors drops his board to it.)*

On the waterline, Haldor swings down from his saddle, parries a Chu sword aside, takes Emperor Ilian's crimson standard from its bearer and sets it upright in the mud right beside Vira's lead boat. Behind her, Chu's drummers falter—one beat flat, one late, one weak. Seeing her vanguard split, her boats threatened and her drums failing, Vira's composed mask finally cracks into fury—she shouts the retreat, and Chu's drums break off. Chu's battered soldiers run back into the shallows, three of them straight past us, scramble aboard, and row furiously across the churning Heron River toward the distant stone cliffs of Fenwall Ridge. Bors stands over the man he put down and looks across the field: the battle is won. *(Changed 2026-12-14, review R2 and R15: the quick armed dismount of `horse-riding` S14; the rising parry of `sword-fight` S5; the standard handed over and set down by `arm-acting` G7; the silver horn is cut, the drums falter and stop as `drumming` S11's spent drums do; the ropes are cut; the oars as episode 1's boats row; the rout of `army-rush-battle` S24-S25. Bors standing over his man is `magic-vfx` S29.)* *(Changed 2026-12-14, menu pass R40: Chu's drums tiring and Vira seeing it are `drumming` S9-S12; the three who run are `army-rush-battle` S25's.)*

> **VIRA** · ep3-chu-retreat · sharp, urgent, her face cracking with fury
> Back to the boats! Pull back across the river—FALL BACK TO FENWALL!
> 上船！全军渡河撤退——退守方城！

*(**Changed** 2026-12-14, review R15 and R25: "Cut the ropes!" → "Back to the boats!" (砍断缆绳 → 上船); "Fangcheng" → "Fenwall".)*

> **CROWD** · the five-realm coalition · raising their swords along the muddy bank, roaring in triumph
> HONOR THE EMPEROR! VICTORY AT REEDFORD!
> 尊王攘夷！召陵大捷！

> **SFX** · the shock of the wedge; hooves through the smoke and the shallows; Chu's drums breaking off; men splashing back to the boats; frantic oars churning water; the dragon's wings going away; the thunderous five-army victory roar · `ep3-chu-retreat-sfx`

**III.6 The Covenant of Reedford — The Tribute Secured.** Smoke drifts away over the wide river. The entire northern bank is a solid, gleaming horizon of five unbroken banners. Halfway across the Heron, Vira's battered boat holds against the current. Even in defeat, Vira straightens her robe and calls back across the water with fierce southern pride—until Galen calmly shuts her down. *(Changed 2026-12-14, review R16; R26: five banners.)* *(Changed 2026-12-18, B-10: the bank is the battle's own field (`clips/reedBattle/field.js`, the alliance-rush test's field on Reedford), with the mud spit and the boats' beach as clip 13 leaves them; nothing else of III.6 changes.)*

> **VIRA** · vi-wall · bruised pride, lifting her chin from the boat
> You won the bank, little merchant—not the south! Chu still has Fenwall Ridge for a wall and the Heron River for a moat! Try crossing and see what's left of your five banners!
> 精明的商贾，你们只赢了北岸——没赢江南！楚国仍有方城为城、汉水为池！有本事渡河来攻，看你五国联军还能剩几人！

*(English **changed** 2026-12-14, review R25: Mount Fangcheng → Fenwall Ridge, the Han → the Heron. R26: "eight" → "five".)*

> **GALEN** · ga-wall · completely unbothered, pointing at the broken Chu boards in the shallows
> We don't need to cross, Spymaster Vira. Your vanguard already tasted what five united realms can do. Stay south of the Heron, stop mocking the Emperor, and resume the sacred tribute reeds—or we build rafts tonight.
> 我们不必渡河，楚使。你的先锋刚才已经尝过五国合力的滋味了。安分守在汉水以南，不再轻慢天子，照旧进贡包茅——否则今夜咱们便扎筏渡江。

*(English **changed** 2026-12-14, review R25: the Han → the Heron. The point is `arm-acting` G4. R26: "eight" → "five".)*

Long, tense silence—just water slapping against Chu's splintered hulls. Vira looks from her exhausted, dripping troops to the massive wall of northern steel lining the shore. She lets out a dry, grudging laugh; her boat noses into the shallows below the bank, and she throws a green-bound treaty onto the stones at Galen's feet. *(Changed 2026-12-14, review R16: the treaty is the game's written book, thrown overarm by `arm-acting` G12-G13 from close enough to reach.)* Galen stoops, picks it up and holds it up to the five banners, and along the bank the five armies beat their swords on their boards, each man in his own time. *(Added 2026-12-14, menu pass R41: the book picked up is `arm-acting` G6; the swords on the boards answer as `body-acting` S3's men do, no two together. Under vi-wall, a cutaway to Fenwall's cliffs over the river; under ga-wall's "your vanguard already tasted it", 9-frame flashes of Chu split in two (clip 16) and the board in planks (clip 14), and under "rafts tonight", Qi's masons with timber (clip 11).)*

> **VIRA** · vi-yield · wry, forced concession
> Clever scholar... Fine. Chu stays south of the river, and your Emperor gets his precious tribute reeds. Sign the deal!
> 好个厉害的书生……也罢。楚国退守汉南，周天子的包茅照旧进贡。签盟约吧！

> **SFX** · water slapping splintered hulls; the book slapping onto stone; five armies beating their swords on their boards in unison · `vi-yield-sfx`

---

## Chapter IV · The Summit at Suncrown Bluff — The First Hegemon (651 BC, about 3.5 minutes)

**IV.1 Suncrown Bluff — The Grand Assembly.** Golden late-afternoon sunlight bathes Suncrown Bluff (葵丘), a breathtaking three-tiered terrace of warm sandstone trimmed with quartz, high above the winding river. The setup is monumental: eight towering carved pillars—each crowned with a blazing fire—ring a sweeping plaza. Realm banners hang from the pillars and snap in the river wind. At the centre rises the Covenant Altar, draped in imperial crimson and gold, flanked by two great standards held by their bearers: Emperor Ilian's crimson sun-banner and Qi's azure anchor banner. *(Changed 2026-12-14, review R17: sandstone first, so the light does not bloom (`GUIDELINE.md` §4); the fire-tripods are the game's fire on netherrack; the pennants are the game's banners.)*

At the foot of the bluff the lords of the realm swing down from their horses, and up the wide steps they march in full ceremonial splendour: Duke Lucian and Corin of Luvale; Lord Aaron of Yan; the grateful Duke of Westmarch in crisp new armour forged in his rebuilt capital; young Sorin of Sorrel; George of Jin beside towering piglin Tusker-Khan, his golden axe carried upright before him like a sceptre. Thousands of their guards form a gleaming, many-coloured amphitheatre of shields around the outer ring. At the top the lords stand in a line before the altar, every face its own. *(Changed 2026-12-14, review R17: Tusker's axe is carried as a spear is carried (`film/README.md` guideline 10); young Sorin, who will lead Sorrel in the next episode, stands among the lords (`GUIDELINE.md` §1). Changed again 2026-12-14, R26 (the user, B-03: "doesn't need 9 realm. A few is good"): six realms on the bluff, Reedford's five and Yan; the lords of Chalkmere, Zephyrhold, Xanthmoor and Cairnhold are cut.)* *(Changed 2026-12-14, menu pass R42: the dismount is `horse-riding` S13's; the climb is `crowd-shots` S10-S12's column; the line of lords is `facial-acting` S5's court. Under ep3-ku-aaron's "ten years ago", a flash of Yan's gate bursting (clip 2); under ep3-ku-lucian, `camera-shots` S12's four flashes: Kestrel (episode 2's), Qi on the ridge at Yan (clip 3), Westmarch's houses rising (clip 11), Chu rowing away (clip 16).)*

At the summit of the altar stands Haldor in spotless azure-and-gold state robes—his famous dented three-pound solid-gold belt buckle gleaming at his waist—flanked by Prime Minister Galen and Bors. A hush falls as an imperial fanfare of horns rings out over the bluff, and the Royal Envoy from East-Hollow climbs the central steps carrying three sacred imperial treasures on a silver tray: royal sacrificial meat from the ancestral temple, a red bow with its arrows, and a decree bound in imperial red. *(Changed 2026-12-14, review R17: the trumpeters are heard, not seen; the tray is episode 1's silver tray, carried up the steps on a walked route; the meat is the game's cooked porkchop, the bow the game's bow in red, the decree the game's written book.)*

> **AARON** · ep3-ku-aaron · leaning toward Duke Lucian in hushed awe as the fanfare fades
> Six realms standing on one cliff without drawing a single sword... ten years ago I would have called this a fairy tale.
> 六国诸侯同立一崖，竟未动一兵一卒……十年前，我绝不敢信天下真有今日。

> **LUCIAN** · ep3-ku-lucian · smiling warmly, watching Haldor atop the altar
> He kept his word at Kestrel, saved Yan from the snow, rebuilt Westmarch from ash, and threw Chu back across the Heron. Today, nobody is here out of fear—we are here by choice.
> 柯地守信、雪中救燕、灰中复卫、召陵破楚。今日诸侯齐聚，不是畏惧齐国——是心服口服。

*(English **changed** 2026-12-14, review R25: the Han → the Heron.)*

> **ENVOY** · ku-meat · formal, ringing out across the sunlit bluff and echoing off the valley
> Hear the voice of the Son of Heaven! For nine assemblies that restored peace under heaven, Emperor Ilian formally names Haldor of Qi the Leader of all Lords! Receive the royal sacrificial meat and the red bow of command!
> 奉周天子诏命！齐侯小白九合诸侯、一匡天下，今册封为天下第一霸主、诸侯之长！赐王室祭肉、彤弓彤矢，代天子号令四方！

*(**Changed** 2026-12-14, review R2: "and the gilded chariot of the realm" / 大路金车 left out; no chariot in the game or the skills. History names it; `REVIEW.md` §5 asks the user.)*

The Royal Envoy lifts the red bow from the tray and places it into Haldor's hands. Haldor raises the red bow high into the golden sun. Instantly, Bors beats his sword on his kite shield—CLANG!—and a rolling thunderwave runs around the entire amphitheatre as the front ranks of all six armies beat their swords on their shields in salute to the First Hegemon. On the altar, Prime Minister Galen steps up to the coalition's great war-drum, brought up from Reedford on its stand, takes up the mallet, and leads the lords in sealing the great covenant of peace, one stroke of the drum for each command; at the first stroke the lords bow their heads, hands together, and when the six realms swear, the lords lift their swords to the sky. *(Changed 2026-12-14, review R17: the handing over is `arm-acting` G7; the bow at the sky is `body-acting` S7's straight-arm salute; the sash and the dipping banners are cut; the swords on the boards are episode 2's clip 26 `sh`; the chime-stone is the game's bell, struck as `drumming` S14's commander strikes the great drum.)* *(Changed 2026-12-14, menu pass R43: the bell on its stand (`clips/INVENTIONS.md` I-4, now out) is the drumming test's great drum, the one Galen beat at Reedford, struck as `drumming` S14's commander strikes it; the bowed heads are `arm-acting` G20; the swords at the sky are `body-acting` S7's salute. At the commands, cuts to what each names: the Heron (clip 12), the grain in the llamas' chests (clip 10), young Sorin among the lords, Galen himself.)*

> **HALDOR** · ha-hegemon-rise · raising the red bow high, voice booming with pride and majesty
> By the Emperor's decree and the trust of six realms—Qi accepts the charge! While this banner flies, no tyrant goes unchecked and no neighbor stands alone!
> 奉天子之命、承六国之托——齐国领受此任！齐旗所指，无道必伐，有难必救！

> **GALEN** · ga-five · striking the great drum once for each command, slow and heavy
> Seal the Covenant of Suncrown Bluff! Five commands: Do not dam a neighbor's river. Do not hoard grain in a famine. Do not cast aside an heir, do not raise a concubine above a wife, and do not punish a minister without cause. Swear!
> 刻石立誓！葵丘五命：毋曲防，毋遏籴，毋易树子，毋以妾为妻，毋擅罚大夫。诸侯立誓！

> **CROWD** · the six realms · thunderous unison, fists and swords raised, as the shields ring
> WE SWEAR! HAIL THE FIRST HEGEMON!
> 我等立誓！拜见第一霸主！

> **SFX** · the imperial horn fanfare; the fires crackling on the pillars; the rolling wave of thousands of swords beaten on shields; the great drum's five strokes; the deafening six-realm cheer · `ku-meat-sfx`

**IV.2 The Shadows at the Feast.** That evening, lanterns glow across the terrace. Haldor sits at the high table with a cup, glowing and slightly drunk on glory. Stepping smoothly into the lantern light behind his chair are three overly eager courtiers: Yorick (易牙) in a spotless white chef's toque, who sets a silver tray with a glazed roast before him; Slythe (竖刁) in obsidian silk, who hands him a brimming cup with theatrical devotion; and Kaelen (开方), who bows, hands together, lower than everyone else. Galen—now visibly silver-haired and coughing softly—watches them with icy dread. *(Changed 2026-12-14, review R18: the cup is the arm-acting test's cup, gilt (`arm-acting` G7-G10); the tray is episode 1's silver tray with the game's cooked chicken; the bow is `arm-acting` G19's hands together, head bowed (揖); the sleeve is cut.)* Haldor drains the cup, wipes his mouth and sets it down. *(Changed 2026-12-14, menu pass R44: the cup is the arm-acting test's own (`clips/INVENTIONS.md` I-3 is out), drained, the mouth wiped and set down as G8-G10 do; Galen and Haldor are `facial-acting` S6's ruler and wary counsellor; the three step in as `body-acting` S1's line. Under ha-first, a flash of the red bow raised (clip 19); under ga-last's "what made you first", a flash of Haldor under the beam at Stonehill (clip 10).)*

> **YORICK** · ep3-yo1 · silky, buttering Haldor up
> For the greatest Hegemon in history—my finest glazed roast! Even your dented gold buckle outshines the sun tonight, my lord!
> 敬天下第一霸主——小人特制御膳！今夜连君上您那块带钩，都比太阳还耀眼！

> **HALDOR** · ha-first · laughing, delighted, lifting his cup
> Ha! Hear that, Prime Minister Galen? Nine assemblies, one realm—I am the first! The first Hegemon of the age!
> 哈！听见没，国相？九合诸侯，一匡天下——寡人是第一个！这个时代的第一个霸主！

> **GALEN** · ga-last · quiet, eyes fixed on Yorick, Slythe, and Kaelen
> You are, my lord. Just remember what made you first. It was never flattery—and it was never the crown.
> 您是，君上。请记住是什么让您成为第一。从来不是阿谀奉承——也不是那顶冠。

> **SFX** · cups clinking; the silver tray set down on wood; a soft, dry cough from Galen · `ga-last-sfx`

---

## Chapter V · The Three Flatterers & Galen's Last Warning (645 BC, about 2.5 minutes)

**V.1 A Soft Court.** Six years later. Goldport's throne room has grown plush and lazy. A greying Haldor lolls on his throne among red cushions as Yorick holds out a bowl of soup to him, Slythe stands at his shoulder, and Kaelen laughs way too loud at Haldor's terrible jokes. Haldor barely notices Bors hurrying in with grim news: Prime Minister Galen is dying. *(Changed 2026-12-14, review R19: the cushions are the game's red wool; the soup is the game's beetroot soup in its bowl, held out by `arm-acting` G7; the fanning, the slippers, the knee-slap and the buckle-polishing are cut.)* *(Added 2026-12-14, menu pass R45: under ep3-joke, a 9-frame flash of Jasper away on his donkey with his tea chests, as episode 2 left him (episode 2's figure, now on the cast page); under ep3-bors-urgent, a flash of Galen in his sickbed (clip 23's room); Bors's entrance is `camera-shots` S6's whip onto his face.)*

> **HALDOR** · ep3-joke · chuckling lazily on his throne
> ...and then I told Jasper, "Hope your tea stays warm!" Hahaha!
> ……然后寡人对公子纠说："祝你茶别凉了！"哈哈哈！

> **KAELEN** · ep3-ka1 · doubled over with fake tears of laughter
> Genius! Pure comedic genius, my lord! Nobody in ten thousand years could match your wit!
> 绝妙！千古奇才啊君上！一万年也出不了您这么幽默的霸主！

> **BORS** · ep3-bors-urgent · striding in grimly, cutting through the laughter
> My lord—stop the feast. Prime Minister Galen is fading. He's asking for you.
> 君上——别笑了。管相快不行了，他想见您最后一面。

> **SFX** · awkward silence; a cup set down hard on the throne's arm · `ep3-bors-urgent-sfx`

**V.2 Galen's Deathbed — The Three Warnings (三竖不可用).** Quiet, dimly lit sickroom in Galen's house; rain on the shutters. Pale, white-haired Galen lies propped on pillows in his bed, an emerald, his old counting stone, in his fingers. Haldor kneels by the bed—his arrogance gone, genuinely shaken, his hand on his old mentor's shoulder. *(Changed 2026-12-14, review R20: the abacus is an emerald, as Galen counted with emeralds in episode 2 (its R8); the bed is the game's bed as episode 1 made it; the kneel is the acting kit's; the hand is `arm-acting` G17's.)* As each of the three is named, we see what is said of him. *(Added 2026-12-14, menu pass R46: under each line, `camera-shots` S12's 9-frame flashes: Yorick taking the blocks off his own family's roof (`arm-acting` G6) and the family under the open rafters in the rain; Slythe at the palace door by day and by night (`body-acting` S1's idle); a brick set into a doorway (clip 1's shot); Kaelen riding away from his old parents at their gate (`horse-riding` S1), their wave unanswered (`arm-acting` G2); the three walked out of the gate (clip 25). Galen and Haldor are `facial-acting` S9's old regent and lord.)*

> **HALDOR** · ep3-who · voice cracking, earnest
> Don't leave me now, Prime Minister Galen... If you go, who can run Qi? What about Yorick? He's so devoted, he tore down his own family's roof for firewood just to keep my midnight soup warm!
> 别丢下寡人，国相……您要是走了，谁替我管齐国？易牙行不行？他忠心到连自家房顶都拆了当柴烧，只为替寡人温一碗夜宵汤！

> **GALEN** · ep3-warn-yo · weak, yet sharp as ever
> No. A man who leaves his own family out in the rain for a bowl of soup... will leave you out in the cold the second your pot runs dry.
> 不行。为了一碗汤连自家亲人都敢丢去淋雨的人……等您失势那天，他只会把您关在门外。

> **HALDOR** · ep3-who2 · frowning, trying again
> Then Slythe! He sacrificed his own body just to serve inside my palace day and night!
> 那竖刁呢！他连自己的身体都狠心残害，只为日夜守在宫里伺候寡人！

> **GALEN** · ep3-warn-sl · dry, piercing stare
> A man who shows zero mercy to himself... will show zero mercy to you.
> 连自己都下得去狠手的人……对您只会更狠。

> **HALDOR** · ep3-who3 · desperate now
> What about Kaelen?! He left his own homeland and aging parents for fifteen years just to stand at my side!
> 那开方总行吧？！他抛下故国和年迈的父母，整整十五年守在寡人身边！

> **GALEN** · ep3-warn-ka · coughing softly, shaking his head
> A man who forgets his own parents for power... will forget you the second you fall. Drive all three out of Goldport, my lord. Promise me.
> 为了权势连亲生父母都能忘掉的人……您一倒下，他转眼就会忘了您。把这三个人全赶出临淄，君上。答应我。

> **HALDOR** · ep3-promise · tears falling, his hand tight on Galen's shoulder
> I promise, Prime Minister Galen. I swear it—I'll banish all three tonight.
> 寡人答应你，国相。我发誓——今晚就把他们三个全赶出去。

Galen gives one last, faint, bone-dry smile—and closes his eyes. The emerald slips from his fingers and falls to the stone floor. *(Changed 2026-12-14, review R20: `body-acting`'s `dropPath`.)* Haldor bows his head over the bed, his hands together. *(Changed 2026-12-14, menu pass R46: the bowed head and the hands are `arm-acting` G19's prayer; the last smile is pushed in on as `camera-shots` S14 pushes in.)*

> **SFX** · quiet rain outside; the emerald clicking once on the stone and coming to rest; heavy silence · `ep3-promise-sfx`

---

## Chapter VI · The Empty Hall — The Fall of the First Hegemon (643 BC, about 4 minutes)

**VI.1 Without the Ballast Stone — The Palace of Excess.** Quick, darkly comic montage inside Goldport's palace. True to his word, Haldor points Yorick, Slythe, and Kaelen to the door, and his guards walk them out through Goldport's front gate, Slythe lingering until a guard takes him by the forearm. Next beat: Haldor drinks one sip of a plain cook's soup from the bowl, spits it out and wipes his mouth. Next beat: he tells his buckle joke to an honest minister, who just blinks blankly in dead silence. Without Prime Minister Galen to hold him steady, Haldor snaps. *(Changed 2026-12-14, review R21: the point is `arm-acting` G3; the sip is `arm-acting` G8-G9's drink with the game's bowl; the cold slippers are only in his line.)* *(Changed 2026-12-14, menu pass R47: the forearm taken is `body-acting` S11's grab; the wiped mouth is `arm-acting` G10. Under ep3-cave's "bring them back", a flash of the three walking back in through the gate.)*

> **HALDOR** · ep3-cave · tossing the bowl onto the table, miserable
> This soup tastes like rainwater! My slippers are freezing! Nobody laughs at my jokes! Galen was just being a grumpy old man—bring Yorick, Slythe, and Kaelen back!
> 这汤淡得像雨水！拖鞋冰得像雪块！连个捧场笑的人都没有！管仲就是老糊涂多心——把易牙、竖刁、开方全给我召回来！

*(Changed 2026-12-14, review R21: the spoon is the bowl, tossed by `arm-acting` G11.)*

The palace doors open—and Goldport's once-disciplined war room has become a glittering carnival of excess. The great map table where Galen once planned Honor the Emperor, Repel the Raiders is now covered in red cloth and piled high with roast chickens and towers of golden apples. An aging, silk-robed Haldor lounges on a heap of red cushions as the three flatterers compete with zero shame and zero limits to keep him entertained: *(Changed 2026-12-14, review R21: the cloth is the game's red carpet; the pheasant is the game's cooked chicken; the golden apples are the game's; the honey fountain and the six gold chains are cut.)* *(Added 2026-12-14, menu pass R47: under ep3-excess-yo, a 9-frame flash of a frontier watch-bell taken down from its post; under ep3-excess-sl, a flash of a border village burning (clip 8's roofs); Kaelen's entrance is `camera-shots` S11's snap zoom.)*

- **Yorick (No Limits):** presents a towering ten-layer cake, ten of the game's cakes stacked high on the table, bragging proudly. *(Changed 2026-12-14, review R21: the face sculpted in it and the emerald dust are cut.)*
- **Slythe (No Principles):** smoothly tosses a fresh stack of urgent, unopened frontier dispatches into the hearth's fire to keep the Hegemon's feet warm. *(Changed 2026-12-14, review R21: the game's paper, tossed by `arm-acting` G11 into the game's fire.)*
- **Kaelen (No Dignity):** puts a carved pumpkin on his head for the Raider Chief's helmet, charges across the carpet in theatrical slow motion, and throws himself onto the floor the instant Haldor lazily pokes him with a golden carrot. *(Changed 2026-12-14, review R21: the game lets a player wear its carved pumpkin; the run is `body-acting` S4's, slowed as `camera-shots` S22 slows a face; the poke is `arm-acting` G14's jab; the fall is `body-acting` S17's.)*

> **YORICK** · ep3-excess-yo · beaming wildly, presenting the giant cake
> Behold, my lord! I melted down two bronze frontier watch-bells just to forge a pan big enough for your midnight roast!
> 君上请看！小人把边关两口青铜警钟都熔了，才打出一口配得上您夜宵烤肉的大锅！

> **SLYTHE** · ep3-excess-sl · tossing urgent frontier dispatches smoothly into the fire
> Why trouble the First Hegemon with boring border complaints when your royal slippers need a warmer fire?
> 边关那些烦人的急报哪配劳烦第一霸主？不如拿来添把火，给君上烘烘拖鞋！

> **KAELEN** · ep3-excess-ka · flopping dramatically onto the carpet after Haldor pokes him with the golden carrot
> Aaaagh! Struck down by a single flick of the Hegemon's mighty golden carrot! Still the deadliest warrior under heaven!
> 啊——！竟被霸主一根金胡萝卜一招击败！君上神威不减当年，天下无敌！

*(**Changed** 2026-12-14, review R21: "breadstick" → "golden carrot", 金面包棒 → 金胡萝卜.)*

> **HALDOR** · ep3-excess-ha · roaring with drunken laughter, tossing his palace key to Slythe
> Hahaha! That's the respect a Hegemon deserves! Here—you three take the palace keys. Handle all the boring state business while I enjoy my peace!
> 哈哈哈！这才像伺候霸主的样子！拿着——宫门钥匙全交给你们三个！烦人的国政你们替寡人管着，寡人只管享福！

*(**Changed** 2026-12-14, review R21: the royal seal is left out (no seal in the game); the key is the game's trial key, tossed and caught by `arm-acting` G11.)*

At the doorway, an aging Bors steps forward in horror, trying to speak—but Slythe glides over with a cold, polite smile, sets a straight arm against Bors's chest and eases him back over the threshold, and swings the oak door shut right in his face. *(Changed 2026-12-14, review R21: Bors's words were in the paragraph, so they were never heard; they are now his line. The door is the game's oak door, shutting as the game shuts it.)* *(Changed 2026-12-14, menu pass R47: the straight arm is `body-acting` S11's shove, gentle; the door shuts on a 9-frame flash of the brick wall across a doorway (clip 1).)*

> **BORS** · ep3-bors-door · stepping forward, cut off as the door swings shut in his face
> My lord, you're handing them the entire palace—
> 君上，您这是把整座王宫都交给他们了——

> **SFX** · the bowl clattering on the table; dispatches crackling in the fire; Kaelen thumping onto the carpet; the key jingling into Slythe's palm; the oak door thudding shut in Bors's face · `ep3-cave-sfx`

**VI.2 The Wall Across the Door (643 BC).** Two years later. Old Haldor lies in his sickbed, too weak to stand. Outside in the sunlit courtyard, his rival sons are already drawing swords and brawling over the empty throne—heard, never seen. Right outside Haldor's bedchamber, Yorick, Slythe, and Kaelen drop their warm smiles completely—a brow lifts, then each face sets hard and flat. They shut the oak door on him and briskly brick up the doorway, carrying stone bricks from a stack and setting them course by course—trapping the First Hegemon inside with no food and no water. *(Changed 2026-12-14, review R22: no iron bolt; the game's stone bricks picked up and set down (`arm-acting` G6-G7); the ladle is cut.)* *(Changed 2026-12-14, menu pass R48: the dropped smiles are `facial-acting` S2's brow and scowl.)*

> **YORICK** · ep3-betray1 · cold, all the warmth gone from his face
> No food for the old man. Let his sons fight over the crown while we pick the next duke.
> 断了老头子的粮。让公子们自己去抢王冠，下一任齐君由咱们说了算。

> **SLYTHE** · ep3-betray2 · setting a stone brick cleanly into the doorway
> Nobody in. Nobody out. Even a Hegemon can't argue with a brick wall.
> 只进不出。就算是天下第一霸主，也拗不过一堵砖墙。

> **SFX** · swords clashing distantly in the courtyard; the oak door shutting; stone bricks set down one after another · `ep3-betray2-sfx`

**VI.3 The Last Word.** Inside the darkened bedchamber—returning to the Cold Open. Frail Haldor sits slumped against the sealed door, clutching his dented three-pound gold buckle. A frightened palace maid whispers down through the little oak hatch high in the wall. *(Changed 2026-12-14, review R23: the shutter is the game's oak trapdoor.)*

> **CROWD** · a palace maid · trembling whisper through the high hatch
> My lord... Yorick and Slythe sealed every door with brick... your sons are fighting in the courtyard... nobody is coming!
> 君上……易牙和竖刁拿砖把宫门全封死了……公子们在院里刀兵相见……没人敢进来救您！

Silence. Haldor stares down at the arrow dent on his solid-gold buckle—the reminder of the day he first met Galen in the red-clay canyon—and for an instant he sees it again, the arrow out of the red rock striking the gold. Slowly, he lifts his hand over his eyes, tears falling onto the dented gold. *(Changed 2026-12-14, review R23: the sleeve over the face is `arm-acting` G5's hand over the eyes.)* *(Changed 2026-12-14, menu pass R48: the canyon arrow is a 9-frame flash of `archery` S2's slow arrow into the buckle, as episode 2's clip 7 made it; under the maid's "sealed every door with brick", flashes of the bricks (clip 28); under ep3-death's "right to the very last word", Galen's three warnings (clips 23-24).)*

> **HALDOR** · ep3-death · broken, quiet, filled with regret
> Prime Minister Galen... you were right to the very last word. If the dead can still see... how can I ever face you on the other side?
> 国相……你说到最后一字都没错。若九泉之下真有灵……寡人还有何颜面去见你？

His hand loosens. The dented three-pound solid-gold belt buckle slips from his fingers and falls onto the dark stone floor, coming to rest in the single bar of moonlight. Fade to black. *(Changed 2026-12-14, review R23: `dropPath`; it falls where the moonlight is rather than rolling there.)*

> **SFX** · the faint metallic ring of the gold buckle on stone; the distant courtyard clamour fading into total, wind-swept silence · `ep3-death-sfx`

ON SCREEN: 643 BC · Goldport / 公元前六四三年 · 临淄 / END OF EPISODE 3

---

## Character Designs (New Cast in Episode 3)

(Haldor, Prime Minister Galen, Bors, Emperor Ilian, Duke Lucian, Corin, Lord Aaron and the Mountain Raider Chief carry over from Episode 2 as its cast page makes them, with aged, grey-haired variants of Haldor, Galen and Bors in Chapters V–VI; Vira, George and Tusker-Khan carry over from Episode 1 as its cast page makes them. *(Changed 2026-12-14: returning characters keep the look their episode gave them; `CONTINUITY.md` §1.)*)
*(Changed 2026-12-19, ep3 clip 16 round 03: the order is her STAFF raised, not her fist: under the witch hat a raised fist crossed her face. It is the alliance-rush test's own staff lift, and on "push through" she drives the staff level.)*

**Spymaster Vira of Chu (楚国，维拉)** — as episode 1 made her: the deep-green robe with its teal stripe, her painted face, her staff. Her props here: the lead boat (the game's mangrove boat) and the green-bound treaty (the game's written book). *(Changed 2026-12-14: the swamp-tea cup and the jade hairpin are cut.)*

**George & Tusker-Khan of Jin (晋国使臣与猛将)** — as episode 1 made them: George with his white hair and beard, purple robe under gold-checker armour, red cape, his staff and his white horse; Tusker-Khan the towering piglin in leather and gold plate with golden tusks and his scar, the game's golden axe, and his great hoglin. *(Changed 2026-12-14: the draft's "slate-and-amber travel armour" for George and the "double-bladed battle-axe" for Tusker are not their episode 1 looks; `REVIEW.md` §5 asks the user.)*

**The Royal Envoy (周室使臣)** — an upright, dignified elder in formal crimson-and-gold court robes with a tall ceremonial cap. Props: the silver tray with the sacrificial meat (the game's cooked porkchop), the red bow and the decree (the game's written book).

**Yorick (易牙)** — a plump, overly smiling master chef in a tall, spotless white chef's toque and a crimson-trimmed apron. Props: the silver tray with the glazed roast; the stone bricks at the end. *(Changed 2026-12-14: the cleaver and the ladle are cut, review R22.)*

**Slythe (竖刁)** — a narrow-eyed, soft-footed palace attendant in sleek obsidian-black, gold-trimmed silk robes. Props: the cup; the palace key (the game's trial key).

**Kaelen (开方)** — a smooth, overly theatrical noble exile in deep-violet silk with a faint cheek scar and an exaggerated bow. Props: the carved pumpkin, worn as a helmet. *(Changed 2026-12-14: the dagger is cut, review R22.)*

**The Dire Horde (狄)** — wolf-helmed raiders of the western plains: grey wolf-fur hoods over leather, the game's iron axes, torches.

**The Duke of Westmarch and young Sorin of Sorrel** — lords at Reedford's ridge and on Suncrown Bluff, each in his realm's colours, each face his own. *(Changed 2026-12-14, R26: the lords of Chalkmere, Zephyrhold, Xanthmoor and Cairnhold are cut.)*

**Westmarch's villagers and elder; Qi's masons; a palace maid; an honest minister; the guards of the six realms; Jin's piglins and hoglins; Chu's masked shamans and the dragon** — people of the crowd, each a polished figure that its copies are made from.
