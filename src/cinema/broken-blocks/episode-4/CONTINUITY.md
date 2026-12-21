# Continuity of the full story: episode 4, *The Exiled Hegemon*

What every clip of episode 4 must keep the same: who each person is and how they look, what they hold and ride, where
each place is, measured, the light of each chapter and how each clip joins the next. It is read before a clip is planned
and kept current as clips are made (`film/CLIP_SPEED_PROCESS.md`). Episode 3's file (`../episode-3/CONTINUITY.md`) is the
model.

Tags: **[S]** the story says it (`STORY.md`, its review `REVIEW.md`, the plan `PLAN.md`); **[D]** designed here, not yet
seen on a page; **[M]** measured on the built cast or structure page (`outputs/broken-blocks/episode 4 - The Exiled
Hegemon/theater_mode_clips/cast.html`, `structure.html`) or on a dry run of `sets.js`.

## 0. The state of the file

| Section | State |
| --- | --- |
| 1. The cast | written 2026-12-18 with the cast page (`castIndex.js`, `cast.js`); **[M]** on the built page 2026-12-18: `cast checks: clean (42 people, 10 beasts)`; every new figure looked at full and face (the neck collars of the plate cleared, the archer's bow and quiver fixed, hair darkened where it met the skin's tone) |
| 2. The places | written 2026-12-18 with the structure page (`structures.js`, `sets.js`, 29 structures); **[M]** the marks below from the dry run of `sets.js` and the page's stills; Five-Deer's wheat cut to two plots the same day (episode 2's B-24); not yet seen by the user |
| 3. The cut into clips | `PLAN.md` §4 (37 clips, 0-36) |
| 4. The light, chapter by chapter | written 2026-12-18 **[D]** |
| 5. The joins, clip to clip | written 2026-12-18 **[D]** |
| 6. Contradictions found | 10 below (kept here until a clip settles them) |

Signs, as episodes 1-3's: +x east, +z south, north is -z, y up. Yaw 0 faces north, π south, -π/2 east, π/2 west.
**G0 = 4:** a figure on flat ground stands at y 4; a block at integer y fills y..y+1; block ranges are inclusive cells.
A place's marks are written in its own coordinates; the world's are its own + its offset (§2.0).

---

## 1. The cast

The cast page shows one of each person and one of each kind of soldier; the film copies the templates by index. The ids
below are the page's (`castIndex.js`). The ruler's face rules (`film/README.md` guideline 9) hold for every lord: no
glint, eyes level, a set mouth. Every face is its own, apart from every named face of episodes 1-3 (`FACIAL_ACTING.md`
§2b). People have hair; nothing is worn round the neck; mantles sit under the shoulder line (guideline 8).

### 1.1 Returning (their own episode's builders, unchanged unless said)

| Who | Page id | From | Look | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- | --- | --- |
| **Emperor Ilian** (周天子 / 周襄王) | `emperorIlian` | episode 2 | episode 2's | III.2 nothing; V.1 the red bow from the silver tray | none | III.2 (East-Hollow), V.1 |
| **George of Jin** (乔治) | `george` | episodes 1, 3 | episode 1's: purple robe under gold-checker armour, red cape, white beard | his staff; III.1 the grudge book (the game's written book) | `whiteHorse` | III.1, III.1's drill (George's archers), IV.2 (the archers' captain), V.1-V.2 |
| **Tusker-Khan of Jin** (獠牙汗) | `tusker` | episodes 1, 3 | episode 1's piglin lord | the golden axe, head up | `tuskerHoglin` | III.1's drill, III.2 (on foot: Dorian seized), IV.1, IV.2 (on the hoglin), IV.4 (off it at a run; the leap) |
| Jin's piglins, Jin's hoglins | `piglinBrute0`, `jinHoglin` | episode 3 (the alliance-rush test's) | the game's piglins, each his own; the game's hoglins | golden axes, no board | — | III.1's drill, IV.2-IV.4 |
| **Duke Sorin of Sorrel** (宋襄公) | `sorinDuke` | episode 3's `sorin`, older | Sorrel's rust and cream, a tall court cap, a cape; about 35 | the game's book (closed); open when reading (I-2) | Sorrel's horse (`horse`) | I.1b (B-06: he seats Zane in Goldport, 642 BC, and claims the lords; the book held up shut), I.2, II.2 (seated, the bound thigh, I-4); flashes in V.2 |
| **Yorick** (易牙), **Slythe** (竖刁) | `yorick`, `slythe` | episode 3 | episode 3's | nothing | episode 2's `horse` | I.1 only: the run to the horses, a line each (B-06: `ep4-yo-flee`, `ep4-sl-flee`), the gallop out |
| The Dire Horde (狄) | `direRaider0`, `direRaider1` | episode 3 | wolf hoods, leather | the game's iron axes, boards | none | III.2 |
| Chu's swordsmen and archers | `chuSwordsman0`, `chuArcher0` | episode 3 | episode 1's bog boatmen | the game's iron sword and a teal board; the game's bow | none | I.2 (the Redwater), II.3 (the banquet's guards), IV (Wallsford, the siege) |
| The Duke of Westmarch | `westmarchDuke` | episode 3 | episode 3's | nothing | episode 2's `horse` | V.1 (the lords' line) |
| **Duke Lucian** (鲁庄公), **Corin** (曹刿) of Luvale | `lucian`, `corin` | episode 2 (as episode 3 brought them back) | episode 2's | swords at their belts | none | V.1 (the lords' line) |
| The farmer of Five-Deer; Sorrel's grooms; the farmers of III.1 | `farmer`; `westmarchVillager` copies | episode 3's villager kind | — | the farmer: the dirt block | — | P, II.2 (the flash); II.2; III.1 |
| Emperor's courier; Cyrus's courier | `courier0` | episode 2 | episode 2's (Cyrus's in Chu's colours **[D]**) | the game's written book; the game's paper | `horse` | III.2; IV.1 |
| Jin's foot | `jinAxeman0` | episode 1's `jinWarden` | rust red, iron spiked pauldrons | the game's iron axe and Jin's rust-and-copper board | none | III.1's drill, IV |
| Jin's archers | `jinArcher0` | episode 1's `jinWarden` | as Jin's foot | the game's bow | none | II.1 (Livia's guards on the wall), III.1's drill, IV.2 |
| Jin's riders | `jinRider0` | episode 1's `jinZhaoRider` | slate, fur mantle, red cape | the game's iron sword (the spear stripped) | `jinWarhorse` | III.1's drill, III.2, IV.3-IV.4 |
| Qin's riders | `qinRider0` | episode 1's `qinSoldier` | the Redstone Legion's | as episode 1 (never fight here) | `qinHorse` | II.4 |
| Sorrel's soldiers | `sorrelSoldier0` | episode 2 | episode 2's | swords and Sorrel's boards | none | I.1b (the column into Goldport, the cheer; B-06), I.2 |
| Qi's swordsmen | `qiSwordsman0` | episode 2 | episode 2's | sword and Qi's board | none | I.1 (the palace yard's guards) |

### 1.2 New: the people the story names (`cast.js`)

| Who | Page id | Look | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- | --- |
| **Caspian** (重耳), the exile | `caspianExile` | about 55, gaunt, weathered, dignified; dark hair and short beard streaked iron-grey; a torn slate-and-brown travelling cloak over a brown tunic, road-dusted boots | P the game's bowl, then the dirt block; II.2 bread, the cup, his sword (the road), the water bucket (the bath); II.3 the cup; II.4 the emerald | `jinWarhorse` (II.1), Sorin's gift (`horse`, II.2-II.4) | P, II.1-II.4 |
| **Caspian** (晋文公), Duke of Jin | `caspian` | the same face (one face, two dresses); hair and beard mostly white; Jin's rust-red robe under iron plate with copper trim, a red cape, a plain gold circlet | the game's iron sword, carried at rest; III.1 the grudge book; V.1 the red bow; V.2 the dirt block | `jinWarhorse` | III-V |
| **Uncle Hugh** (狐偃) | `hugh` | about 60, lean, sharp-eyed; silver-streaked hair and a goatee; deep amber and charcoal robes; a fox-fur mantle under the shoulder line | nothing, but what the story hands him (P the dirt block; III.2 the courier's book) | `jinWarhorse` (II.1-II.4) | P, II-V |
| **General Xavier** (先轸) | `xavier` | about 45, broad-shouldered; iron plate with copper trim over rust red; a crested helmet, a rust-red horsehair crest | the game's iron sword and Jin's board | `jinWarhorse` | II.1 (the garden), III.1 (the drill), IV.4 (the wedge), V.1 |
| **Jorah** (介子推) | `jorah` | about 40, lean; plain brown and undyed travelling clothes | II.1 the horses' reins; II.2 the bread | `jinWarhorse` (II.1) | II.1-II.2; III.1 (his place empty) |
| **Lady Livia** (骊姬) | `livia` | about 30, cold and beautiful; deep crimson and black silk; dark hair, a small gold pin | nothing | none | II.1 |
| **The old Duke of Jin** (晋献公) | `jinOldDuke` | about 70; grey beard; Jin's rust red and gold; episode 1's crown | nothing | none | II.1 (no line) |
| Livia's assassins | `jinAssassin0` | black hoods, dark leather | the game's iron sword | none | II.1 |
| **Lady Jessamine** (齐姜) | `jessamine` | about 30, sharp-witted, elegant; Qi's azure and gold; dark hair up with a pin | II.2 the cup | none | II.2 |
| Haldor's sons; Qi's new duke | `qiPrince0` (copies by index) | 20-35; Qi's azure robes with gold trim, each his own face; the new duke (V.1) with a gold circlet **[D]** | the kit's sword; one the dented buckle (I-8) | none | I.1; I.1b (they kneel; the wrestler hands up the buckle, B-06); V.1 (one, the new duke) |
| **Prince Zane of Qi** (公子昭, later 齐孝公) | `zane` | about 19, the youngest and slightest of Haldor's sons; Qi's azure with cream lapels and a gold band, his own face (a skin and a hair no son of I.1 has) **[D]** (B-06) | nothing; handed the dented buckle (I-8) in I.1b | none | I.1b |
| **The Duke of Cairnhold** (曹共公) | `cairnholdDuke` | about 35; petty, giggly; Cairnhold's black and silver; a court cap; a round, smug face (not a lord's stern face: the comic exception) | nothing | none | II.2 (the window), IV.1 (taken, let go), V.1 |
| **King Cyrus of Chu** (楚成王) | `cyrus` | about 45, imposing; **dressed after episode 1's Vira** (B-04): her bog-green robe (#1c3e2c) with the teal stripe (#1c886c) and gold-buckled belt, purple sleeves and shoulder mantle (#4c206c), green eyes (#32ec54), her hat's glowing green stone in the front of episode 1's gold crown, a cape of her skirt's green; a full dark beard; **Vira's staff L** (B-05: he is her descendant; episode 1's kit `staff`, gem #3ee8c8, shaft #3e2c1a, carried upright as hers) | Vira's staff L; the arm-acting test's cup R (II.3) | none | I.2 (first seen: Chu's deck by day, B-06), II.3 |
| **Marshal Zoltan of Chu** (子玉) | `zoltan` | about 40, arrogant; dark bronze and moss-green plate, a tall dark crest | the game's iron sword, Chu's teal board; IV.1 the king's letter (the game's paper) | `chuWarhorse` (black) | I.2 (first seen at Cyrus's shoulder on the deck, B-06; then the far bank), II.3, IV |
| **Duke Magnus of Qin** (秦穆公) | `magnus` | about 55, powerful, sharp-eyed; blackstone-and-redstone armour in the Redstone Legion's style, a crimson cloak | nothing | none (on foot before his riders) | II.4; V.1 |
| **Commander Milo of Sorrel** (子鱼) | `milo` | about 45; steel over Sorrel's rust and cream, a crested helmet, a moustache; greyer in IV.1 (the same figure) | the kit's sword and Sorrel's board | `horse` | I.2, IV.1, V.1 |
| **Prince Dorian** (王子带) | `dorian` | about 30; violet and gold princely robes, a thin gold circlet, a sneer | nothing | none | III.2 |
| Chu's riders; Chalkmere's and Cinderfen's riders | `chuRider0`, `chalkmereRider0`, `cinderfenRider0` | Chu's: the bog boatman re-armed; the allies': steel over their realm's colours (Chalkmere episode 3's; Cinderfen new) | the game's iron sword, their realm's board | `chuWarhorse`, `horse` | IV |

### 1.3 Beasts

| Beast | Page id | Look | Rider |
| --- | --- | --- | --- |
| Jin's warhorse | `jinWarhorse` | **[M]** the game's horse at 1.68, dark bay, in episode 2's barding with its gold turned copper (#b66746) and a Jin-red hem line (#7a2018) | Caspian, Hugh, Xavier, Jorah, Jin's riders |
| Chu's warhorse | `chuWarhorse` | **[M]** the game's horse, black, no armour | Zoltan, Chu's riders |
| Qin's horse | `qinHorse` | **[M]** the game's horse, chestnut, in episode 2's barding in iron colours (#a8adb2, #c3ccd0) with a Qin-red hem | Qin's riders |
| Horses | `horse`, `warhorse`, `whiteHorse` | episodes 2-3's | Sorrel, Qi, couriers; George on `whiteHorse` |
| Hoglins | `tuskerHoglin`, `jinHoglin` | episode 3's | Tusker-Khan |
| Donkey, llama | `donkey`, `llama` | episode 2's, with the game's chests | — (III.1) |

### 1.4 The voices (`GUIDELINE.md` §5)

Returning speakers keep their Gemini voice, `gmAge` and persona: **George** Schedar, **Tusker-Khan** Zubenelgenubi,
**Emperor Ilian** Zephyr. Each new speaker gets a voice no other speaker of this episode has, and none of the returning
three's. Proposed here, settled in the clip that first hears him (`clips/voices.js`, `AUDIO_DIR` `cinema-broken-e4`):

| Speaker | First heard | Proposed voice | Who is speaking (`gmAge`) |
| --- | --- | --- | --- |
| Caspian | clip 1 | Alnilam (firm) | a proud, weathered exile prince, later a grave old duke |
| Hugh | clip 1 | Sadaltager (knowledgeable) | a dry, shrewd old uncle and strategist |
| Sorin | clip 2 (`ep4-so-claim`, B-06) | Puck (upbeat) | an earnest, prim young duke who lives by his book *(settled 2026-12-18: `ep4-so1`)* |
| Milo | clip 3 | Iapetus (clear) | a desperate, honest commander *(settled 2026-12-18: `ep4-milo1`)* |
| Zoltan | clip 3 (`ep4-zo-north`, B-06) | Algenib (gravelly) | an arrogant, hot-tempered marshal |
| Livia | clip 7 | Despina (smooth) | a cold, velvet-voiced court favourite |
| Xavier | clip 30 | Orus (firm) | a fearless general's battle roar |
| Jorah | clip 9 | Umbriel (easy-going) | a quiet, loyal companion |
| Jessamine | clip 10 | Sulafat (warm) | a sharp-witted, loving wife |
| the Duke of Cairnhold | clip 12 | Fenrir (excitable) | a giggly, nosy petty duke |
| Cyrus | clip 3 (`ep4-cy-north`, B-06) | **Gacrux** (mature) *(changed 2026-12-18, B-06: Charon is Yorick's, episode 3's, and Yorick now speaks)* | a grand, shrewd southern king |
| Magnus | clip 16 | Rasalgethi (informative) | a powerful, warm western duke |
| the courier (III.2) | clip 21 | Sadachbia (lively) | a breathless young courier |
| Dorian | clip 22 | Algieba (smooth) | a sneering rebel prince |
| Yorick | clip 2 (`ep4-yo-flee`, B-06) | Charon, episode 3's, kept (returning) | a cold, smooth chief cook gone hard (episode 3's `gmAge`), breathless now |
| Slythe | clip 2 (`ep4-sl-flee`, B-06) | **Enceladus** (breathy), new: episode 3's Schedar is George's (C-10) | a flat, even, bloodless eunuch courtier (episode 3's `gmAge`), quick now |
| the crowds (the sons, Sorrel's soldiers, the allies' riders, Jin's host, the realms) | 2, 5, 28, 32, 34 | several voices, none a speaker's | |

---

## 2. The places

### 2.0 Where each place is

Each place is built in its own coordinates and moved by its offset (a multiple of 16) into one world, as episode 3's
`PLACES3`. Reused places keep their own episode's world position. Places the story puts apart are built more than
1.5 km apart, each with its own horizon (memory "scene consistency"; `film/scripts/check-film-scenery.mjs` at the
full-movie render). The table, the distances and every mark are in §2.1-§2.2, **[M]** from the dry run of `sets.js`
(filled in from the structure page's build, below).

### 2.1 The places

| Place | Id | Built by | What the story uses |
| --- | --- | --- | --- |
| Five-Deer Field, Westmarch | `fivedeer` | `sets.js` | the fence and the dirt road (P); the farmer's house; a tree by the road with a campfire (II.2, night) |
| Goldport | `goldport` | episode 2's | the palace yard and its gate (I.1, 643 BC; I.1b, 642 BC, the same yard swept and quiet, B-06) |
| The Redwater | `redwater` | `sets.js` | the river (waist-deep everywhere a man wades), the north bank's flat and Sorin's knoll, the south bank's reeds (I.2) |
| Copper Keep's palace | `copperHall` | `sets.js` | the old duke's chamber (II.1), the night garden, its 3 m wall, its gate and the lane (II.1); the throne hall and its hearth (III.1) |
| Copper Keep's outside | `jin` | episode 1's | the yard and the road (III.1's montage, III.2's courier, IV.1's Milo) |
| Qi's rose garden | `qiGarden` | `sets.js` | the pavilion, its table and bench, the garden gate; the road outside with the hay bales (II.2) |
| Cairnhold | `cairnhold` | `sets.js` | the bathhouse, its pool and its trapdoor window; the town gate (II.2, IV.1); the road outside the walls where the hosts meet (IV.1) |
| Sorrel's capital | `sorrelWalls` | `sets.js` | the yard inside the gate and Sorin's seat (II.2); the wall, the gate and the siege field (IV.1) |
| Chu's court | `chu` | episode 1's | the stilt fortress's deck over the mangroves (I.2's opening by day, B-06; II.3 at night) |
| Qin | `qin` | episode 1's | the blackstone fortress's parade ground (II.4) |
| The Yellow River | `yellowRiver` | `sets.js` | the ford and the near bank (II.4) |
| East-Hollow | `eastPalace` | episode 1's (as episode 2 dressed it) | the square and the Emperor's hall (III.2) |
| Wallsford | `wallsford` | `sets.js` | the dry plain; the command ridge (west); the north-west hills (the Lower Army with the hoglins, in a hollow at (-92, -90)); the south-west fold of hills (the Central Army); the plain before the fold (the Upper Army) *(changed 2026-12-20, D1)*; Chu's terrace two blocks up in the east, its bank (IV.2-IV.4) |
| Earthmound | `earthmound` | `sets.js` | the terrace's steps, the plaza, the hall's front (V.1); the balcony and its stone rail (V.2) |
| East-Hollow (`eastPalace`, clip 22) | own coordinates (world = own + (2352, 64)); the ground at y 4; the keep's wall a block high x 60..76, z -42..-25, its gate x 67..69 at z -25; the path north from the gate to the hall's door (x 66..70); the hall x 64..72, z -39..-34, its floor raised to y 5 with a stone-brick stair at z -33, the throne (68.5, 5, -36.6) facing south (the door); the square south of the wall, paved x 34..93, z -23..-2. The raiders' line at x 62 from z -19 south; Jin's riders charge east. Tusker seizes Dorian at about (69.6, -19.4), by the gate's mouth. The rebel standard stands at (63.6, -28.6) in the yard and lies east from there after clip 22. At clip 22's end: Ilian on the throne, Caspian at (67.05, -36.05) beside it, a Jin rider at the stair's foot (69.6, -31.75) |

### 2.2 The marks, place by place

**[M]** From the dry run of `sets.js` (2026-12-18). Offsets and boxes as `sets.js` `PLACES4`; the gap is centre to
centre, then block to block, to the nearest other place. Reused places keep their own positions (`jin`, `chu`, `qin`
episode 1's; `goldport`, `eastPalace` episode 2's), every one 1.6 km or more from the new.

| Place | Offset | Own box (x0, z0 .. x1, z1) | Nearest: centre / blocks (m) | Biome |
| --- | --- | --- | --- | --- |
| `fivedeer` | 0, 2400 | -48, -40 .. 47, 39 | cairnhold 1600 / 1489 | plains |
| `cairnhold` | 1600, 2400 | -64, -48 .. 63, 47 | fivedeer 1600 / 1489 | plains |
| `qiGarden` | 4800, 1760 | -40, -32 .. 39, 31 | goldport 1760 / 1603 | plains |
| `yellowRiver` | -1120, -800 | -80, -64 .. 79, 63 | qin 1667 / 1483 | desert |
| `redwater` | 3200, 3200 | -96, -80 .. 95, 79 | sorrelWalls 1789; cairnhold's blocks 1590 | plains |
| `copperHall` | 1600, -3200 | -40, -32 .. 39, 31 | jin 1698 / 1578 | savanna |
| `sorrelWalls` | 4960, 3520 | -48, -40 .. 47, 39 | qiGarden 1767; redwater's blocks 1629 | plains |
| `wallsford` | 1600, 4800 | -144, -112 .. 175, 127 | earthmound 2246; redwater's blocks 1937 | savanna |
| `earthmound` | 3200, 6400 | -64, -64 .. 63, 63 | wallsford 2246 / 1959 | plains |

(`wallsford` has episode 3's `reedford` offset; the two are in different worlds and never built together.)

The marks, in each place's own coordinates (G0 = 4: a figure on flat ground stands at y 4):

| Place | Marks |
| --- | --- |
| Five-Deer | the farmer's door (28, 4, -28); the fence along z 9 (x -44..44), its gate (28, 4, 9); the road z 11..15; the two wheat plots x 6..18, z -14..-4 and x -32..-20, z -22..-12, the rest bare farmland and the game's mud; the tree by the road (II.2's night fire) at (-12, 18) |
| Cairnhold | the town wall x -44..44, z -34..34, gates west and east on the street z -2..2; the bathhouse x 12..20, z 5..13, its door (16, 4, 5) on the street; the pool x 14..18, z 7..11, a metre deep (a man in it is waist-deep); the window, the game's open oak trapdoor, at (16, 5, 13), the duke's face outside it to the south; the road outside the walls (IV.1's meeting) is the street run on east and west |
| Qi's garden | the pavilion x -4..4, z -16..-8; the table at z -11, its top a metre up; the bench x -1..1 at z -10, the sitter facing north; the garden gate x -1..1 at z 18; the road and the hay bales outside it |
| The Yellow River | the river north-south; the ford x -5..5, its water a metre deep; the deep channel 3 m; the banks to ±30; the loess bluffs from ±48 |
| The Redwater | the water z -14..13, its bed at y 2, so a man stands in it waist-deep; Sorin's knoll at (-48, -56), a figure on it stands at y 8; Sorrel's line on the north bank x -30..30, z -46..-16; Chu's bank south, the reeds at the water. *(Changed 2026-12-18, clip 3's build, `clips/redwater/`: Sorrel's line is 26 files by 3 ranks (78), its front at z -46, x -24..16, facing south; Sorin at (-48.4, -55.7) on the knoll's top facing the ford, Milo at his right shoulder (0.9 m); Chu's column wades six abreast on the line x -4 (its ford), 1.5 m a rank, 0.5 m/s, its head entering the water (z 13) at the battle's clock rw 0 and at the north shelf (z -13) at the end of clip 3; the reeds are trodden flat in its lane x -9.5..1.5; Zoltan's horse at (9.2, 19.6) facing north-north-west, his bearer and banner 2 m to his right; Chu forms on the north bank with its front at z -24 (clip 4).)* *(Changed 2026-12-18, the lead's look at clip 3: Sorrel's line moved north, its front at z -90 (x -24..16, three ranks back to z -93.4), 34 m behind Sorin's knoll, so that after the order the fronts run 66 m at 5.8 m/s and meet 6.1 s later at z -58.7, abreast of the knoll (`battle.js` Z_MEET, PT.meet); the ground under it past the place's edge (x -30..22, z -97..-80) is levelled to the banks and the north field's trees cleared (z -97..-60) in `field.js`; the riverbed under the water is all mud (the set's sand scatter showed through the clear water as tiles); Chu's host waiting on the far bank, 240 more in two blocks of 20 by 6 either side of the ford (x -44..-16 and 16..44, front z 21.5, facing north: `battle.js` CHU_RES), stays there through clips 3-5.)* *(Changed 2026-12-18, the critics' round of clip 3: Milo stands 1.25 m to Sorin's right (FACE S6's court gap; was 0.9 m), a quarter step ahead, at (-49.2, -54.7); the three full figures at the column's head wade 1.6 m ahead of their rank (`redwater/waders.js` HEAD_GAP), their boards flat over their heads; Sorrel's copies hold the game's iron sword, as the cast page arms its Sorrel soldier.)* *(Changed 2026-12-18, clip 4's build: Chu forms on the north bank with its front at z -27 (was -24; `field.js` MARKS.chuLine), its men out of the water each walking his own lane (z -16.9 back to -19.9, a file a lane) to his place (`battle.js` chuForming); the second wave is one rank along the bank's edge at z -15.8 (x -27, -13.5, 24: clear of the column's mouth); the line is formed by rw 201.1 and the order is at rw 210 (`battle.js` RW_ORDER), so the fronts are 63 m apart and meet 5.8 s after it at z -60.2. Chu's four drummers stand on the far bank east of Zoltan, their drums in a row at x 14.6, 17.2, 19.8, 22.4, z 16.4, facing north across the water, 4 m before the waiting host's east block; they come out of its front rank in clip 4 and stay at their drums through clip 5. A captain stands behind the middle block's east end (about x 2.4, z -21.8), where he shoved the straggler into the back rank. The south bank's reeds are cleared before the drums too (x 17..40, z 9..19; clip 4 only, `makeField({ clear })`).)* *(Changed 2026-12-19, clip 5's build, `clips/redwater/battle.js`: Chu charges at the order (rw 210, the battle's s 0); the fronts meet at s 5.83, z -60.2; Sorrel's line breaks at s 13.5 (was 11) and its 29 left run west-north-west to (-70, -82), along the knoll's north foot about 17 m north of Sorin; after the break Chu walks on through at 1.4 m/s (it stood where it met); bodies lie where they fell (no man thrown by a blade). Milo fights the Chu captain at about (-21, -61); after clip 5 he is still fighting there. The battle runs to s 34.)* *(Changed 2026-12-19, clip 5 round 02, `clips/redwater/battle.js`: the battle's clock starts on the BOOM (s 0 = film 0.40 of clip 5); Chu presses Sorrel back BORNE 3 m before the break, the break at s 16.45 (PT.rout; it was 13.5), Sorrel's survivors run west-north-west to (-70, -82), past the north of Sorin's knoll; after the break Chu walks on north at CHU_ON 1.4 m/s. Milo comes down from the knoll to the west flank and fights the Chu captain at (-10, -61.2), then goes off with the rout toward the knoll; the captain walks on with Chu's line. Zoltan's warhorse (coat black) is lifted to a dark brown-black in clip 5 so it reads with form (Gemini F-04): clips 3, 4 and 6 should match.)* *(Changed 2026-12-19, clip 6's build: Sorin stays on the knoll's top at (-48.4, -55.7), in clip 5's dress and light, the open book now at pages 100-101 (`redwater/props.js` openBook `at`); the Chu archer who shoots him stands on the far bank at (-27.5, 15.2), 74 m off, and the arrow stays in his right thigh to the end of the clip. Two horses of 1.68 (`sorinHorse` brown, `miloHorse` chestnut) come up the knoll's north-north-west side onto its first ring (one block under the top, r 4.25-6.75, ring radius 5.04 for their middles) and stop along it at its west point, Milo ahead heading south, Sorin's horse 4.8 m behind him on the lead rein; Sorin climbs on from the top's west edge (getOn, step 1 m); they ride round the ring south and off its south-west side, then west along the river at a gallop, the arrow that misses Sorin in the turf about 49 m west of the knoll and 8 m south. The rein is dropped at the flee cut. West of the set the flight runs on a band of flat ground at the banks' height (x -230..-93, about z -57..-16 in five steps; clip 6's `cutVale`, added to the place's keep), the game's land rising beyond it. Zoltan, his black horse (clip 5's lift), his bearer and the banner and the four drummers stay where clip 5 left them; the drums beat on.)* |
| Chu's deck (I.2's opening, B-06; `chu`, episode 1's place) | the deck of mangrove planks x -93..-75, z 33..47, a figure on it stands at y 6; the hall on its west half (x -92..-85); north is -z. Cyrus at (-80.4, 39.4) facing east-south-east (yaw toward (1, 0.3)), turned north (yaw 0) from the staff shot on, Vira's staff in his left fist; Zoltan at (-81.3, 41.0) facing east-north-east, his arms still; 1.7-1.8 m between their heads. The staff levelled: north and 32 degrees up, then 34 degrees off the forearm (`staffClear`); its teal gem a point light (#40e8d8, 2.0, 3.2 m). The march: the Redwater's column on the south approach at rw -60 to -56.4 (2.4 times the wade's clock), the lens at (6.5, 5.3, 25). The flash: clip 2's yard at its E.HERO + 1.5 s, its hero lens (`clip03/flash.js`) |
| Copper Keep's palace | the throne (0, 6, -4) on the dais x -5..5, z -5..-2; the hearth (-10, 4, 4); the old duke's chamber x 15..25, z -1..11, his chair (23, 4, 4) facing west, the brazier (19, 4, 8); the night garden x -15..15, z -25..-7; its wall at z -27..-26, the wall's walk at y 7 (Livia's guards); the garden gate, the game's oak doors, at x -1..0, z -27; the lane z -32..-28 |
| Sorrel's capital | Sorin's seat (-11, 5, -11), a dark-oak stairs chair on its dais (x -13..-9, z -13..-11), his back to the wall, facing north; the leg rest (-11, 5, -12); the yard x -14..10, z -31..-11; the side lane x 11..47, z -27..-21 (three horses abreast); the wall z -10..-8, 8 m high; the gate x -2..2; the siege field outside x -48..47, z -7..39, Chu's camp x -30..30, z -6..33 |
| Wallsford | Chu's terrace two blocks up, its bank at x 48 for z -112..127 (Chu stands at y 6, Jin's plain at y 4); the fronts as the hammer-and-anvil test's, Jin's at x -49 and Chu's at x 51 (97 m from Jin's front to the bank); the command ridge's top x -144..-14, z -14..14, a figure on it at y 13; the north-west hills (the Lower Army, the hoglins) round a hollow at (-92, -90), r 11, hills 5-7 m to r 22, open south and south-west; the fold (the Central Army) at (-96, 104); the Upper Army on the plain at (-52, 46) *(changed 2026-12-20, D1, `clips/wallsford/PLAN.md`)*; the road z -64..-60, a one-block step where it crosses the bank (x 47..49) |
| Earthmound | the lower terrace (a figure stands at y 7); the upper plaza x -27..27, z -7..9 (stands at y 10); the hall x -20..20, z -32..-8, its open front south to the plaza; the steps x -6..6 up from the south; the balcony x 29..33, z -14..-2, the rail along x 33, looking east |

---

## 3. The cut into clips

`PLAN.md` §4: 37 clips (0-36), one place per clip but for clips 19 and 23, each clip's scenes with their test file and
line, the flashes built once and used twice (§4.4).

## 4. The light, chapter by chapter

The default is `natural`, the scene's own light (`cinematic-look` N1-N7); a named look only on a strong match. No
white wash over a shot; quartz kept out of the sun's path (`GUIDELINE.md` §4).

| Beat | Hour | Look |
| --- | --- | --- |
| P Five-Deer | a grey afternoon, rain | N2 overcast; the game's rain |
| I.1 Goldport; I.1b Goldport a year later | midday sun | N1 plain day |
| I.2's opening, Chu's deck (B-06) | a grey winter day, the Redwater's | N2 overcast, as the battle (`clips/redwater/field.js` LIGHT's table) |
| I.2 the Redwater | a grey winter day (冬十一月) | L5 overcast battle *(changed 2026-12-18, clip 3: the look rig's `natural` at `overcast` (N2) on the battle's grey winter table, `clips/redwater/field.js` LIGHT, for all four clips; L5's rose glow and thick fog hid the column's length)* |
| II.1 Copper Keep | night: the chamber by one brazier; the garden by the wall's torches | N5 |
| II.2 Five-Deer at night; Qi's garden; the road; the bathhouse; Sorrel's yard | night by a campfire; late afternoon; morning; a room by a window; day | N5; L1 golden hour; N1; N6; N1 |
| II.3 the Chu banquet | night, torches over the water | L4 blue night with lamps |
| II.4 Qin; the Yellow River | day; late afternoon | N1; L1 |
| III.1 the throne hall; the montage; the rewards | day by the window and the hearth; day; day | N6; N1; N6 |
| III.2 the courier; East-Hollow | day | N1 |
| IV.1 the siege; Copper Keep; Cairnhold; Chu's camp; the road | day | N1 |
| IV.2-IV.4 Wallsford | dawn, then the dust of battle | L1 at dawn (IV.2's plan and orders), then L5 with the dust's haze |
| V.1 Earthmound | golden afternoon | L1 |
| V.2 the balcony | dusk, lanterns | L1 going to N3 dusk |

## 5. The joins, clip to clip

| Join | How |
| --- | --- |
| 0 → 1 | the logo and the hooks; black; rain heard before the field |
| 1 → 2 | the title on black; a smash cut to Goldport's yard, the sons' screech first |
| 2 → 3 | *(changed 2026-12-18, B-06)* Sorrel's soldiers cheering in Goldport's yard (I.1b); a cut south to Chu's deck, Cyrus's laugh first. Inside clip 3: Chu's deck, then the host marching north to the Redwater, then the Redwater |
| 3 → 4 → 5 → 6 | one continuous battle on the Redwater, each clip ending on its last line or blow |
| 6 → 7 | Zoltan's sneer and the closing paragraph's silence under the river; "Nineteen years earlier" on black |
| 7 → 8 | Livia's whisper; the old duke's face hardens; a cut to the garden wall as the assassins come over it |
| 8 → 9 | the horses into the night; the flash of the bowl; Five-Deer's campfire |
| 9 → 10 → 11 | the bread; Qi's garden in the sun; the cup drunk; a cut to the hay bales (the drink is the cause) |
| 11 → 12 → 13 | Hugh ducking behind the horse; the bathhouse; the gate slamming; Sorrel's yard |
| 13 → 14 → 15 | Caspian in the saddle; the torchlit deck; one scene in two clips |
| 15 → 16 → 17 | Cyrus's laugh; Qin's gates grinding; the riders down to the river |
| 17 → 18 | the emerald's splash; white-bearded Caspian by the hearth (the years pass on the cut) |
| 18 → 19 → 20 | the book into the fire; the montage; the rewards in the hall |
| 20 → 21 → 22 | the mountains; the courier's hooves; East-Hollow |
| 22 → 23 | Ilian on his throne; Chu's archers at Sorrel's walls (633 BC) |
| 23 → 24 → 25 → 26 | Milo lifted; Cairnhold's gate; Chu's camp; the road outside Cairnhold |
| 26 → 27 | the column marching back; Wallsford at dawn from above |
| 27 → 32 | one battle, the clips joined on orders, blows and lines |
| 32 → 33 → 34 | the roar of Jin; Earthmound's steps in the afternoon |
| 34 → 35 → 36 | the swords to the sky; the balcony at dusk; the lesson; the fade; the end cards |

## 6. Contradictions found

| # | What | Settled as |
| --- | --- | --- |
| C-1 | The cold open is 644 BC, but Chapter I (643-638 BC) follows it and Chapter II flashes back to 655 BC | the cold open is a flash-forward from the middle of the exile; II.2's Five-Deer flash returns to it in its place |
| C-2 | Caspian is 43 in 655 BC and 62 at the return (636 BC); one exile look covers 655-636 | **[D]** one exile look (about 55, grey-streaked) for all of Chapter II; the duke's look (white) from III on |
| C-3 | "Young" Sorin of episode 3 (651 BC) is duke at the Redwater (638 BC) | the same figure about 13 years older, in the same colours (`sorinDuke`) |
| C-4 | The draft's "young George" among the exiles in 655 BC | George is old in episode 3 (656 BC): he stays in Jin, and welcomes Caspian back in III.1 (`REVIEW.md` §3) |
| C-5 | Sorin's book at the Redwater is open and closed | closed (the game's item) except while he reads; open by I-2 |
| C-6 | Caspian keeps the dirt block from P to V.2 | carried in his cloak, unseen between; seen only in P, II.2's flash and V.2 |
| C-7 | Qi's "young new duke" at Earthmound | one of Haldor's sons from I.1 (`qiPrince0`'s copy that wrestled for the buckle), now with a circlet **[D]** |
| C-8 | Sorrel's walls are the yard of the gift (637 BC) and the siege (633 BC) | one set; the yard is inside the gate, the siege field outside; Sorin is gone by the siege (Milo: "Duke Sorin is gone") |
| C-9 | Wallsford is "a plain", and Chu stands on a terrace | Chu's side is a low terrace two blocks up (the alliance-rush test's), its bank on the field's east; Jin's on the flat |
| C-10 | Episode 3 gave Slythe George's voice (Schedar) | George keeps Schedar. *(Changed 2026-12-18, B-06: Slythe now speaks (`ep4-sl-flee`) and takes Enceladus, a voice no other speaker has; Yorick keeps episode 3's Charon, so Cyrus takes Gacrux.)* |
| C-11 | CONTINUITY put the Lower Army in the south-west fold, but the story sends it at Chu's right (north) wing | 2026-12-20, D1: the Lower Army waits in the north-west hills and the Central Army in the south-west fold; `ep4-zo-bait` says "Their right" |
