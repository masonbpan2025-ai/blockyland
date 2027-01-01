# Continuity of the full story: episode 3, *The First Hegemon*

What every clip of episode 3 must keep the same: who each person is and how they look, what they hold and ride, where
each place is, measured, the light of each chapter and how each clip joins the next. It is read before a clip is planned
and kept current as clips are made (`film/CLIP_SPEED_PROCESS.md`). Episode 2's file (`../episode-2/CONTINUITY.md`) is the
model. Nothing here comes from the discarded episode 3 (`REVIEW.md` §1).

Tags: **[S]** the story says it (`STORY.md`, its review `REVIEW.md`, the plan `PLAN.md`); **[D]** designed here, not yet
seen on a page; **[M]** measured on the built cast or structure page (`outputs/broken-blocks/episode 3 - The First
Hegemon/theater_mode_clips/cast.html`, `structure.html`) or on a dry run of `sets.js`.

## 0. The state of the file

| Section | State |
| --- | --- |
| 1. The cast | written 2026-12-14 with the cast page (`castIndex.js`, `cast.js`); **[M]** on the built page 2026-12-14: `cast checks: clean (50 people, 7 beasts)`; every new figure looked at from four sides and in every emotion (contact sheets in `theater_mode_clips/inspect-check/sheets/`) |
| 2. The places | written 2026-12-14 with the structure page (`structures.js`, `sets.js`); **[M]** the marks below read block by block on a dry run of `sets.js` `buildPlaces`, and on the page's stills; not yet seen by the user |
| 3. The cut into clips | `PLAN.md` §4 (30 clips, 0-29) |
| 4. The light, chapter by chapter | written 2026-12-14 **[D]** |
| 5. The joins, clip to clip | written 2026-12-14 **[D]** |
| 6. Contradictions found | 8 below (kept here until a clip settles them) |
| B-03 (2026-12-14) | the user's answers: five realms at Reedford, six on Suncrown Bluff (`STORY.md` R26); Reedford re-written on the magic-vfx and alliance-rush tests (R27); the sons heard only (R28). Chapter III's beats are now III.1-III.6. **[D]** for what the Reedford tests bring (`PLAN.md` §5): the cast page and Reedford's levee are changed before clip 12 |

Signs, as episodes 1-2's: +x east, +z south, north is -z, y up. Yaw 0 faces north, π south, -π/2 east, π/2 west.
**G0 = 4:** a figure on flat ground stands at y 4; a block at integer y fills y..y+1; block ranges are inclusive cells.
A place's marks are written in its own coordinates; the world's are its own + its offset (§2.0).

---

## 1. The cast

The cast page shows one of each person and one of each kind of soldier; the film copies the templates by index
(`E.realmGuard(realm, k)`, `E.westmarchVillager(k)`, `E.direRaider(k)`, `E.qiMason(k)`, episode 2's `E2.*(k)`). The ids
below are the page's (`castIndex.js`). The ruler's face rules (`film/README.md` guideline 9) hold for every lord: no
glint, eyes level, a set mouth.

### 1.1 Returning from episode 2 (episode 2's own builders, unchanged unless said)

| Who | Page id | Look | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- | --- |
| **Haldor** (齐桓公) in armour | `haldorArmour` | episode 2's gilded armour, azure cloak | the golden sword (episode 2's B-10); the dented buckle at his waist | `warhorse` (white, the game's gold barding) | I (Yan), II.2 (Westmarch), III (Reedford). Dismounts at a run in I.4 and III.4 (`horse-riding` S14) |
| **Haldor** in robes | `haldor` | episode 2's azure-and-gold robes; **the buckle dented** (`E.dentBuckle`: two plates, "arrow dent rim" and "arrow dent", on episode 2's buckle) | II.3 the oak beam (with Bors); IV.1 the red bow; IV.2 the gilt cup | none | II.3, IV (state robes), V.1 |
| **Old Haldor** | `haldorOld` | the same robes; white hair, full white beard and moustache, age lines 3 | the buckle (in his hand in P and VI.3) | none | V.2 (greying), VI.1-VI.3, P |
| **Galen** (管仲) | `galen` | episode 2's look | I.3: nothing (his arm is the order); II.3: the game's map | none (on the ridge on foot) | I.3, II.3, III, IV |
| **Old Galen** | `galenOld` | the same robe; white hair and goatee, age lines 3 | V.2: an emerald | none | IV.2 (silver-haired), V.2 |
| **Bors** (鲍叔牙) | `bors` | episode 2's armour | his sword and kite shield (episode 2's board) | episode 2's horse (I.3-I.4) | I, II.2-II.3, III, IV |
| **Aging Bors** | `borsOld` | the same armour; grey hair and beard, age lines 2 | sword and board | none | V.1, VI.1 |
| **Aaron** (燕庄公) | `aaron`, `aaronBarefoot` | episode 2's; barefoot in I.1-I.4 | his frost bow, a few arrows | none | I, IV.1 |
| **The Raider Chief** | `raiderChief` | episode 2's: the game's illager in a snow cloak | the iron axe | none (on foot) | I.1-I.4 |
| **Lucian** (鲁庄公), **Corin** (曹刿) | `lucian`, `corin` | episode 2's | swords and Luvale's boards | none | III.1 (Luvale held back), III.4, IV.1 |
| Yan's guards, the raiders (pillager, vindicator), Qi's cavalry, swordsmen, archers, an honest minister, Luvale's and Sorrel's men | `yanScout1`, `raiderPillager0`, `raiderVindicator0`, `qiCavalry0`, `qiSwordsman0`, `qiArcher0`, `qiNoble0`, `luShield0`, `sorrelSoldier0` | episode 2's | episode 2's | Qi's cavalry: the game's horse in gold barding | as episode 2 |

### 1.2 Returning from episode 1 (episode 1's builders, through its cast index; never opened, only imported)

| Who | Page id | Look | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- | --- |
| **Spymaster Vira** (楚国，维拉) | `vira` | episode 1's: witch hat, purple-and-green robe, painted face | her staff (no potion on her belt: stripped), its crystal lit: the magic-vfx test's witch (the staff, the bolt, the fire) | none (the lead boat, then the levee with her two attendants, a bog assassin and a bog archer, as the alliance-rush test's) | III.1-III.6 |
| **George of Jin** | `george` | episode 1's: purple robe under gold-checker armour, red cape, white beard | his staff | `whiteHorse` (the game's horse, white) | III.1, IV.1 |
| **Tusker-Khan of Jin** (獠牙汗) | `tusker` | episode 1's piglin in leather and gold plate; bare-headed as the game draws him | the golden axe, head up | `tuskerHoglin` (the game's hoglin) | III.1 (on the hoglin), III.3 (on foot: the rein to George; the leap and the board in planks), IV.1 (on foot, the axe carried upright) |
| Chu's swordsmen | `chuSwordsman0` | episode 1's bog boatmen: chain hood and mail | the game's iron sword, a teal board (`CHU_BOARD`) | none | III.1-III.5 |
| ~~Chu's throwers~~ | `chuThrower0` | cut 2026-12-14 (R27): Vira's fireball is the green fire | | | |
| Chu's shamans (**[D]**, before clip 12) | as the magic-vfx test builds them | hooded archers in plum and black lacquer, bone masks; eyes and arrows glow | bows | none | III.1-III.2 (on the levee's crest) |
| Jin's piglins (**[D]**, before clip 12) | as the alliance-rush test builds them (`allianceRushCast.js`) | the game's piglins, each his own | golden axes, no board | none | III.1-III.5 |

### 1.3 New: the people the story names (`cast.js`)

| Who | Page id | Look | Holds | Through the story |
| --- | --- | --- | --- | --- |
| **Yorick** (易牙), the cook | `yorick` | plump, a tall white toque, white coat with a red edge, a moustache | IV.2 the silver tray; V.1 the soup bowl; VI.1 the cakes; VI.2 stone bricks | IV.2, V.1, VI.1-VI.2, P |
| **Slythe** (竖刁), the attendant | `slythe` | thin, obsidian silk robe with gold, a black court cap with a gold band, narrow eyes | the palace keys (the game's trial key); IV.2 the cup; VI.1 paper; VI.2 bricks | IV.2, V.1, VI, P |
| **Kaelen** (开方), the exile | `kaelen`, `kaelenPumpkin` | a scarred noble in a violet robe; in VI.1 the game's carved pumpkin on his head | VI.2 bricks | IV.2, V.1, VI, P |
| **The Royal Envoy** (宰孔) | `royalEnvoy` | old, crimson robe with gold, white hair and goatee, a long white beard, a tall black cap with a gold pin | the silver tray (meat, red bow, decree: the game's written book) | IV.1 |
| **The Duke of Westmarch** | `westmarchDuke` | ochre and gold, new steel pauldrons and breastplate, a bald head, a great black beard | nothing | IV.1 |
| **Sorin of Sorrel** (宋襄公) | `sorin` | young, Sorrel's red, long fair hair, a tall cream hat too grand for him, a cream sash with a jade | nothing | IV.1 |
| **The lords of Chalkmere, Zephyrhold, Xanthmoor, Cairnhold** | `chalkmereLord`, `zephyrholdLord`, `xanthmoorLord`, `cairnholdLord` | each in his realm's colours (`REALMS` in `cast.js`), a court cap with a gold band; four different faces (full beard, moustache, clean, goatee) | nothing | cut 2026-12-14 (R26: a few realms) |
| **Westmarch's elder** | `westmarchElder` | white hair and beard, weathered, a brown robe, a moss-green cap and shawl | nothing | II.3 |
| **A palace maid** | `palaceMaid` | Qi's palace blue dress, a white apron and cap, young | nothing | VI.3 (her face at the hatch) |

### 1.4 New: the crowds (templates; the film copies them)

| Who | Page id | Look | Holds | Through the story |
| --- | --- | --- | --- | --- |
| A guard of each realm | `westmarchGuard0` (the guards of Chalkmere, Zephyrhold, Xanthmoor and Cairnhold cut, R26) | steel over the realm's colours, a crested helmet | the kit's sword, the realm's board (`boardOf(REALMS[r])`) | III.1-III.5, IV.1 (the ring of shields) |
| Westmarch's villagers | `westmarchVillager0` to `8`: the farmer (straw hat), the smith (bald, black beard), the miller, the red-haired lad, the drover; the mother (headscarf), a woman in blue (a bun), one in wine red (long red hair), the grandmother (ochre shawl); something ochre on each | `E.westmarchVillager(k)`: even k a man, odd k a woman | II.3 bundles (carried as `cast.html` shows a carry) | II.1-II.3 |
| Westmarch's children | `westmarchChild0` to `3` | small (0.72 of a man), each its own hair and tunic | nothing | II.1-II.3 |
| The Dire Horde (狄) | `direRaider0` (axe), `direRaider1` (torch) | fur and leather, a wolf hood with two ears on two of five, the others bare-headed (bald; long black hair; red-brown and shaggy); the leader (`direRaider22`, his number alone) a white wolf's hood and a long red beard | the game's iron axe (even k) or a torch (odd k), head up | II.1-II.2 |
| Qi's masons | `qiMason0` | a blue cap, a pale smock with a leather apron | blocks of stone, timber (`arm-acting` G6-G7) | II.3 |

### 1.5 Beasts

| Who | Page id | What | Through the story |
| --- | --- | --- | --- |
| Haldor's warhorse, Qi's cavalry | `warhorse`, `horse` | episode 2's: the game's horse; the warhorse white, in the game's gold barding | I, II.2, III.3-III.4 |
| George's horse | `whiteHorse` | the game's horse, white, size 1.68 | III.1 |
| Tusker's hoglin | `tuskerHoglin` | the game's hoglin, 1.25 | III.1, III.3 (George holds its rein) |
| Jin's hoglins (**[D]**, before clip 12) | as the alliance-rush test builds them | four, in the gaps of the shield line | III.1-III.4 (one thrown by the dragon) |
| Chu's dragon (**[D]**, before clip 12) | `allianceRushDragon.js` | black, the size of a house, purple-eyed; walks, runs, flies | III.1-III.5 (out of the mist; its fire; brought down; flies off wounded) |
| The convoy | `donkey`, `llama` | episode 2's, with the game's chests | II.3 |
| Westmarch's pig | `pig` | the game's pig, no saddle | II.1 |

---

## 2. The places

### 2.0 The world [M]

`sets.js` `buildWorld()` builds the episode's places into one world, each far from every other: Goldport (with Qi's
quay) as episode 2 builds it and Yan as episode 1 builds it with episode 2's watchtower (`buildPlaces2`), and the
episode's own places from `sets.js` `PLACES3`, each in its own coordinates moved by its offset (a multiple of 16).
`placeAt3(place, [x, y, z])` moves a mark into the world. Every centre is 1.6 km or more from the nearest other place,
and no place's blocks are within 1.47 km of another's (the camera's far plane is 600-900 m).

| Place | Offset | Box (own, inclusive) | Centre (world) | The game's land round it | Nearest place |
| --- | --- | --- | --- | --- | --- |
| `goldport` (episode 2: the city, the Gilded Throne Hall, the war room, the gate; Qi's quay beside it) | 4528, 0 | x -176..47, z -64..127 | (4464, 32) | beach | the chambers, 1633 m (interiors of the palace) |
| `yan` (episode 1's keep, episode 2's watchtower) | 1904, -1872 | x 32..175, z -160..-17 | (2000, -1942) | snowy slopes | the border stone, 1702 m |
| `chambers` (the palace's bedchamber and corridor, Galen's sickroom: interiors) | 4528, -1600 | x -24..23, z -16..15 | (4528, -1600) | sand | Goldport, 1633 m |
| `yanBorder` (the border stone's valley) | 2000, -240 | x -80..79, z -48..47 | (2000, -240) | snowy plains | Yan, 1702 m |
| `westmarch` | 2400, 1600 | x -64..63, z -48..47 | (2400, 1600) | plains | Stonehill, 1600 m |
| `stonehill` | 2400, 3200 | x -64..63, z -48..47 | (2400, 3200) | meadow | Westmarch and Suncrown, 1600 m |
| `suncrown` (Suncrown Bluff) | 4000, 3200 | x -64..63, z -64..63 | (4000, 3200) | savanna | Stonehill, 1600 m |
| `reedford` (the Heron River) | 1600, 4800 | x -96..95, z -80..79 | (1600, 4800) | mangrove swamp | Stonehill, 1789 m |

The story's map: Yan north-west of Goldport (as episodes 1-2); the border stone due south of Yan, on Qi's side; Westmarch
and Stonehill (a day's walk south of it) south-west of Goldport; Suncrown Bluff south of Goldport; Reedford far to the
south-west, at Chu's border. Each new place's land beyond its own blocks is the game's, in the biome named
(`LAND_PLAN3`), drawn in a clip by `gameLook`'s land plan; on the structure page only the place's own blocks are drawn.

### 2.1 The palace's rooms (new) [M] P, V.2, VI.2-VI.3

Interiors, built away from Goldport so a clip inside sees only them. Sandstone walls on a cut-sandstone course, spruce
floor and ceiling (the floor's top at y 4, the ceiling at y 10, 6 m inside).

| What | Marks (own) | Why |
| --- | --- | --- |
| **The bedchamber** | walls x -20..-6, z -10..6; inside x -19..-7, z -9..5 | P, VI.2-VI.3 |
| **The high window** | the game's iron bars at (-20, 8, -3) in the west wall: the bar of moonlight | P.1, VI.3 |
| **The bed** | the game's red bed, head (-19, 4, 1), foot (-18, 4, 1), the head to the west wall | P.1, VI.2-VI.3 |
| **The oak door** | the game's oak door at (-6, 4..5, -2), in the east wall, facing east onto the corridor | P.1, VI.2, VI.3 (Haldor against it) |
| **The hatch** | the game's oak trapdoor, open, at (-6, 5, 3), in the same wall: a standing maid's face over the corridor | VI.3 |
| **The corridor** | x -5..-2, z -9..5, its far wall x -1; two wall torches at (-2, 6, -7) and (-2, 6, 1), facing west | P.2, VI.2 |
| **The stack of stone bricks** | the game's stone bricks at x -3..-2, y 4..5, z 3..4, by the door | P.2, VI.2 (carried and set: `arm-acting` G6-G7) |
| **Galen's sickroom** | walls x 4..18, z -8..6, spruce; inside x 5..17, z -7..5; its window south (z 6) under open trapdoors; the door north; a lantern | V.2 |

### 2.2 Goldport (episode 2) [S] V.1, VI.1

Episode 2's city and palace, unchanged (its CONTINUITY §2.3): the Gilded Throne Hall (V.1, the throne among red cushions
that the clip lays: the game's red wool), the war room north of it (VI.1, the map table under red cloth), the front gate
(VI.1, the three walked out), the palace door (VI.1c, the game's oak door, shut in Bors's face).

### 2.3 Yan's keep (episode 1, with episode 2's watchtower) [S] I.1-I.4

Episode 1's keep (its CONTINUITY §3.11: walls x 87..105, z -79..-61 own, the gate a 3 x 3 m opening at x 95..97 in the
south wall, z -62..-61), and episode 2's watchtower on its south-east corner. **The gate faces south** (episode 2's
contradiction 1): the raiders come from the south, Qi's ridge is east of the keep, the raiders flee north round the keep
into the crags (I.4). The battle is fought on the snow south and east of the gate.
*(Changed 2026-12-18, B-07: the battle is the hammer-and-anvil test's, its field turned onto the snow south of the gate (`clips/yanBattle/field.js`: test (x, z) -> Yan (96.5 + z, -26 - x), feet at y 4). Qi's host stands on the field south of the keep, not on an eastern ridge: the anvil's front about z 10, the archers about z 23, the hammer on the east wing about x 150-170; the raiders' three blocks face south with their backs to the gate (front z -38, back rank z -46, x 70-123), their riders on the east wing about (157, -38); the Chief's mark (96.5, -29). The field is flattened at y 3 over x 46-206, z -57..48, with a bank into the land round it. The raiders flee north round the keep (clip 7).)*

*(Changed 2026-12-18, B-10, clip 2: the south wall's walk is at y 12 (its blocks z -62..-61, its top y 11), its battlements on the outer row (z -61) at odd x from 87 to 99, the crenels at even x; the west wall's walk at x 88. Yan's garrison of twelve archers stands on it over the gate, six kneeling in the crenels at x 88.5-98.5 (z -60.5) and six standing behind (z -61.55). The raiders' banner stands at (92, -53); the axeman falls at (89.5, -54.7), his axe at about (90.5, -55.5).)*

*(Changed 2026-12-22, the user: Yan's keep "much bigger so that it looks like a small castle". Episode 2's `yanCastle.js` (its CONTINUITY 2.8) builds a castle of 69 x 73 m (x 44..112, z -130..-58) west and north of the keep, which stands unchanged as its gatehouse: the gate, the wall's walk at y 12, the battlements, the watchtower and the field south of z -58 are as above, and nothing is built east of x 112, where the raiders flee north. `yanBattle/field.js` KEEP_BOX is the castle's ground. Clip 8's valley (I.5) is on Yan's land at x 22..44, so clip 8 builds the keep without the castle (`castle: false`).)*

### 2.4 The border stone (new) [M] I.5

| What | Marks (own) | Why |
| --- | --- | --- |
| **The valley** | the game's snow over low hills (relief), spruce on the hills | I.5 |
| **The road** | z -2..2 along x (west to east), gravel and coarse dirt, snow at its edges | Qi's column on the road |
| **The border stone** | the game's stone bricks at (0, 4, 4), mossy stone bricks at (0, 5, 4), chiselled stone bricks at (0, 6, 4): three blocks, beside the road | I.5: Haldor points at it (`arm-acting` G4) |

### 2.5 Westmarch (new) [M] II.1-II.2

| What | Marks (own) | Why |
| --- | --- | --- |
| **The palisade** | oak logs at x ±40 and z ±32, 3 m high | II.1 |
| **The west gate** | the gap at x -40, z -2..2 (the clip sets episode 1's gate leaves in it for the ram) | II.1: the ram bursts it |
| **The east gate** | the gap at x 40, z -2..2 | II.2: Qi rides in by it |
| **The main street** | dirt path z -2..2 from gate to gate | II.1 the children and the pig; II.2 Haldor rides through |
| **The square** | cobblestone x -10..10, z -10..10 | II.1 the families run through it (and down the main street to the east gate, round 03, B-12: they do not cower); II.2 the Horde's pursuit and the families come to the east road, where Bors's wall goes up |
| **The water cauldron** | the game's water cauldron at (4, 4, 5) | II.2: the torch knocked into it |
| **The houses** | the game's plains village houses in rows north and south of the street | II.1 the roofs burn (episode 1's burning roofs). *(Changed 2026-12-18, B-10, clip 9: the west rows (x -38..-13) are cleared, x -39..-12 and z -17..17: that is the gate yard where the three guards fall and the Horde pours; the square's rows (z +-12, x -10..10) and the east rows (x 13..38) stand and burn)* |
| **The gate yard** *(B-10)* | the main street z -2..2 is cobblestone from the gate to the square; two plots of wheat by the palisade (x -37..-28, z -30..-23 and 23..30), hay, barrels, a pig pen (x -34..-31, z -19) | II.1: the fights of the gate guards, the Horde's lanes (north z -19, south z 17, between z 12.5) |
| **The meadow outside the west gate** *(B-10)* | the trees of x -66..-41 are taken away (flat grass, the road z -2..2 out of the gate) | II.1: the Horde, 330 men, stands there massed in two ranks of 11 units (x -49.5 and -57.5) with the ram (frame at x -43.85, its head at the gate); the gate's leaves (2 x 2.5 m, oak) are clip 9's, built in its code (`westmarchBattle/field.js`) and not in the world's blocks |
| **The fields** | the game's wheat outside the palisade, south-west and south-east | II.1 |

### 2.6 Stonehill (new) [M] II.3

| What | Marks (own) | Why |
| --- | --- | --- |
| **The hill** | the game's meadow, terraced to a top 7 m up (stand at y 11), a few patches of coarse dirt | II.3 |
| **The road** | dirt path z -2..2 from the east edge up to the top | the convoy comes up it |
| **The plots** | four plots marked in cobblestone on the top | the montage raises the game's houses in them, block by block |
| **The first house** | the game's `plains_small_house_1` at (6, -6) facing east, on the top | the finished house the families carry their bundles into |
| **Birch trees** | round the hill | II.3 |

### 2.7 Reedford and the Heron River (new) [M] III.1-III.6

| What | Marks (own) | Why |
| --- | --- | --- |
| **The river** | water z 10..49, 3 m deep, the surface at y 4, the full width of the place (west to east) | III.1 the boats, III.4 the rout, III.5 Vira's boat |
| **The shallows** | water 1 m deep on mud, z 4..9 | III.1 Chu's men leap in; III.4 Haldor sets the standard by Vira's boat |
| **The north bank** | mud, z up to 3; the game's sugar cane (the reeds) at z 2..3 | III.5 the rout to the boats |
| **The levee** (**[D]**, before clip 12, R27) | a bank of mud two blocks above the meadow along the north bank, its north edge a drop Chu's men leap down | III.1 Chu forms on it, the shamans on its crest; III.2 Vira's staff; III.3 the leap down |
| **The meadow** (**[D]**, R27) | flat grass between the levee and the foot of the slope | III.3 the hosts meet; III.4 the dragon comes down; III.5 the breach |
| **The slope** | rising north from the bank to the ridge 10 m up | III.1 the coalition drawn up; III.2 the shields take the volley; III.3 Chu pushes uphill; III.4 the cavalry comes down it |
| **The command ridge** | coarse dirt x -12..12, z -60..-50 | III.1 the coalition's banners, III.4 Galen, the great drum and the archers |
| **The south bank** | the game's mangroves, z 54..77 | Chu's side; the boats come out of the mist off it |
| **B-10 (2026-12-18): the field as the alliance-rush test's** (`clips/reedBattle/field.js`; the place's own coordinates, x east, z south) | the coalition on the meadow, its front x -49; Chu on the levee, its front x 51, back x 72; the ridge x -96..-85 (top y 13 in the group's frame, 14 in the world); the slope's foot flattened x -72..-65; a mud spit x 61..79, z -11..11 at the levee's height (the dragon's landing and the boats' beach); a step x 46..47 (the dragon's); the Heron x 70..109 (surface y 4 in the world), Fenwall's cliffs x 114..139 | clip 13 on; clips 14-20 play on this field and no other |
| **The banner line** (clip 13, B-10) | x -90, z -15, -9, -3, 3, 9, 15 on the ridge: Jin's, Westmarch's, Luvale's, the Emperor's crimson, Qi's, Sorrel's bearers, facing east; Galen at (-87.2, 0.6) | clip 13 `ridge`, `galen1-3`; clip 17 (III.4) Galen's great drum is elsewhere on the ridge |
| **The boats** (clip 13, B-10) | four mangrove boats (1.9 times as long), lead boat z -9 (Vira, the drummer, the war drum, the crates of potion bottles that are Chu's tribute: episode 1's potion of friendship, B-22), then z 9, -21, 21; they come in from x 104 and halt at x 84, 90, 96, 98 at 25.2 s ("Halt your boats"); they stay there to the end of III.1; clip 20/21's boat is the lead boat (Vira's boat mid-river in III.6) | clip 13; clip 21 |
| **The dragon's wade** (clip 13, B-10) | z 0, from x 104 (the river, feet 1.6 m under the surface) to x 76 on the spit, then the test's own walk to x 65 and its stand behind Chu's centre block | clip 13 `dragon`; AR Act I on |
| **The mud spit and the boats' beach** (clip 13 round 02, B-10) | `reedBattle/field.js` SHELF x 61..79, z -11..11 (mud, y 5); the boats halt at x 84, 90, 96, 98 (z -9, 9, -16, 16); crew and the drummer stay in them in every shot that shows them; Vira leaves the lead boat on the cut to the levee at 15.6 s | clips 14-19 keep the boats where they halted; clip 20 finds the lead boat rowed off the spit and the rest of the fleet about it (B-24, B-26: the row "Hand-off 20 to 21") |
| **Hand-off 16 to 17** (the battle's middle, B-10) | at the end of clip 16 the two hosts are locked on the meadow's middle (x about -10..10), Chu's vanguard pushed uphill to x about -20, the dragon aloft over Chu's centre turning toward the ridge, Chu's drums doubled, the second line singed and shaken, the loser of the duel and the hoglin's victims down on the grass; Haldor and Qi's horse wait on the right wing at x -53, z 64; Corin's Luvale wall at the left flank; Galen on the ridge at x -87, untouched; boats halted | clip 17 (builder E) begins with Galen tearing the cloth off the great drum; the full state table is `EP/build-critic/clip13/REEDFORD-MAP.md` |
| **The great drum and the corps** (clip 17, B-10) | the row of four drums with the great drum in its middle at (-86.4, 30) on the ridge's top (y 13), the drummers facing east; the cloth torn off lies before the row; Galen behind the great drum at (-87.9, 30.1), the mallet in his right fist from clip 17's 1.6 s; the ridge's host behind the row, three blocks of 3 x 7 in Qi's blue, x -91.8..-95, z 16..44, swords up from 6.7 s of clip 17 (the drumming test's host) | clips 17-20 (the ridge) |
| **Hand-off 17 to 18** (B-10) | the battle's second 34.1 (the alliance-rush test's `end`): the dragon down on the meadow beside the alliance's second line, arrows standing in its hide, the hoglin thrown and lying where it landed; the four of the second line under their boards; Haldor's horse has reared at its roar (the test's `dragonGround`), Haldor in the saddle, his sword not yet up; Galen on the ridge, his left arm down after the order; the corps silent at their drums, the ridge's host with swords up; boats halted | clip 18 (builder E) begins with Corin on the left flank; Haldor's levelled sword is the test's `end` |
| **Hand-off 18 to 19** (B-10; clip 18 delivered 2026-12-20, round 02 at 02:47:56Z) | the battle at 37.93 s on the last frame; Luvale's wall locked against Chu's north end (its boards against the men of Chu in six of its seven files, two of them down), Corin at the front rank's left end at about (5.7, -35.5) and Lucian at its right end, the middle file's front man at (2.2, -34.2); the dragon down at about (-11.5, 51.0), arrows standing in its hide, the four of the second line at it; Haldor at the point of Qi's wedge at the gallop, at about (34.0, 46.5) heading (0.625, -0.78) (north-north-east along the bank) at 11.5 m/s, his golden sword levelled, Qi's three riders (QC1-3) and two more behind him, four of Westmarch's behind them (ten in all); the five banners and the Emperor's held high on the ridge (x -90, z -15..15); Galen on the ridge, the corps silent; boats halted; B-18 (E, 2026-12-20): round the north end the men of Chu are turned to the wall, afraid, and two more lie where they fell back in fear (chuInf1:75 and chuInf1:78, clip18.js `TURN`) | clip 19 (builder F): Bors's board fight (AR `bash`, `kick`, `back`); clip 20 (builder G) |
| **Hand-off 19 to 20** (B-10; clip 19 by G, 2026-12-20) | the group's frame on the last frame (15.27 s): Bors at (7.2, 49.6) over his man on his back (CL2 at (8.75, 49.95); change note 2026-12-20, G, clip 20 fix round 01 m9: was (12.05, 49.6), clip 20's code (`FALL`) puts him at (8.75, 49.95) as where clip 19 leaves him; a render-pass probe of clip 19's last frame should confirm it); Haldor mounted at (-0.5, 41.2), his horse up and down again, facing west-south-west, his sword up, two of Qi's riders wide of him; Chu's centre broken and running east toward the river, the alliance's foot after them; the dragon DOWN at (-11.54, 50.96), clip 17's arrows in its hide; Vira, the boats, the drummer and the standard's bearer as clip 18 left them (not seen in clip 19) | clip 20 (builder E): the waterline, the retreat, the roll; MV `split` is clip 20's |
| **Hand-off 20 to 21** (clip 20, E, 2026-12-21: the user's notes B-24, B-25, B-26) | Vira, the drummer, the war drum and the potion crates are in the lead boat from the first sight of them in clip 20 (`castoff`, 4.5-5.7 s: rowed off the spit's north side as the host splits; at (84.5, -17) from 8.6 s, deep water between it and the standard at (78.35, -8.35)); her two shamans stand in the next boat (92.6, -20.6). Chu's fleet is 23 boats (`clips/clip20/rout.js` FLEET: 0-3 are clip 13's four, 4-12 lie in the shallows at x 67.9 and fill with the routed men, 13-22 lie off with crews aboard). On the last frame (37.1 s) all are in the river, x 77 to 106; Vira's is at about (97.5, -18.6) (2026-12-22: it pulls away hard in `row`, 24.9-28.1). The standard stands in the mud at (78.35, -8.35), Haldor and its bearer beside it, five banners and the front rank on the spit, the coalition's foot on the levee (x 51-59, z -15..15) | clip 21 (H): the river minutes later, Vira's boat at (88, 1.3); a last few boats and empties: `clips/reedHammer/fleet.js` `last21(t)` |
| **B-23 (2026-12-22, G): Reedford dressed** (`reedfordDress.js`, called last by `sets.js` `reedford`; `reedfordClear.js` is generated from the occupancy sweeps) | Land heights under every mark unchanged (the river, the levee, the shelf, the step and Fenwall stay). Terraces on the slope x -84..-73 at 2-block steps; the slope's foot x -72..-65 stays flat (field.js lays it after). Risers of the whole slope and both levee faces re-textured in place (earth, grass, level log runs, seven stone outcrops on the slope, six on the levee). Levee top x 48..60 grass with a worn track about 3 wide; the spit x 61..79, z -11..11 grass with the track out to x 74 and mud at the rim and tip (`reedSpitTop`, laid by field.js). Meadow x -64..47: grass drifts, flower clusters of one colour, wheat-coloured dry patches, bare-earth blobs (8+ cells), one main track from (-64, -6) to the jetty (59, 87) and two branches (levee, north); fringe camps in five z bands north and south, levee flank camps x 49..59, palisade z 87 and stakes z -86, towers, the south bank oak-slab steps at z 58/74/90 and the north bank at -58/-74/-90, a jetty at z 90 x 62..67 with two rowing boats, the rim (banks rising to 9 at |z| 88..95, trees on the north rim only: the sun is 19 degrees high in the south and a south tree throws a shadow three times its height over the field). Clearances kept from every clip 13-21: bodies 1.5 m beyond reach, mounts and dragon 2.5 m, a lens 2 m (plants 5 m, low lens 8 m and its sight wedge), pieces over 7 high keep out of the ground under a low dragon. Keep clear for clip 20: the step, the levee top, the shallows, the spit, the river x 70..112 and the reed gaps. | the user's note on the flat meadow (2026-12-22): more structures and variants after the Gemini reference; the lead's six points and five look fixes |

### 2.8 Suncrown Bluff (new) [M] IV.1-IV.2

| What | Marks (own) | Why |
| --- | --- | --- |
| **The terraces** | three round sandstone terraces: radius 30 at 4 m, 22 at 7 m, 15 at 10 m; the plaza's floor at y 14 | IV.1 the amphitheatre of shields on the outer rings |
| **The quartz rim** | quartz trim round the plaza (radius about 15) | trim only, so it does not bloom |
| **The steps** | sandstone stairs x -4..4, z 15..33, up from the south | IV.1 the lords and the Envoy climb them |
| **The pillars** | eight sandstone pillars at radius 13, the game's fire on netherrack on top (y 21) | IV.1 |
| **The altar** | at the centre: 7 x 7 then 5 x 5, the game's red wool on top (y 15), gold corners | IV.1 Haldor, Galen, Bors on it; IV.2 the high table beside it (the clip's) |
| **The river** | water z 46..63, below the bluff to the south | IV.1 "high above the winding river" |

---

## 3. The cut into clips

`PLAN.md` §4: clip 0 (the logo and the hooks, made last), then clips 1-29 in story order.

## 4. The light, chapter by chapter [D]

| Chapter | Clips | Light |
| --- | --- | --- |
| Cold open | 1 | night; one bar of moonlight from the high window (cool white), the corridor's torchlight warm under the door; P.2 in the torchlit corridor |
| I.1-I.2 | 2-3 | blizzard before dawn, grey-blue, embers; at the horn, the first low sun breaks through from the east (behind the ridge): Haldor against it, the buckle catching it. *(Changed 2026-12-18, B-07: clip 3 keeps clip 2's blizzard to the `dawn` shot, where the light comes up in 1.6 s to the test's own: the test's sun turned with its field, bearing 78 (east-north-east), 22 degrees up, `#ffd0a8`, 2.7; the snow in the air thins; no glare on any lens)* |
| I.3-I.4 | 4-6 | low golden winter sun from the east, long shadows on snow, snow still blowing; the army-rush test's sun (bearing about 168, 22 degrees high) turned to the east for this place *(2026-12-18, B-07: clips 4-7, the same sun as clip 3's after its dawn: bearing 78, with the field)* |
| I.5 | 7 | clear golden morning, no snow falling, blue shadows |
| II.1-II.2 | 8-9 | warm midday sun, then smoke and orange fire light in the square |
| II.3 | 10-11 | the next morning, soft and warm; grey smoke on the horizon (Westmarch) |
| III.1 | 12 | dawn mist over the river (episode 1's `mist`), the ridge in sun above it, the soul lanterns blue-green in the mist |
| III.2-III.5 | 13-16 | morning, the mist burning off; the haze of the dragon's fire low over the meadow and the slope (the lead, 2026-12-20: the green smoke is dropped from the words); the glowing arrows, the bolt and the fire lit as the magic-vfx test lights them, by day |
| III.6 | 17 | clear late morning, smoke drifting away |
| IV.1 | 18-20 | golden late afternoon, the sun low in the west, the fires on the pillars |
| IV.2 | 21 | evening: lanterns on the plaza, the fires, a deep blue sky |
| V.1 | 22 | day, the throne hall's own light, warm and soft |
| V.2 | 23-24 | dim, grey daylight through the shutters, rain heard; one lantern |
| VI.1 | 25-27 | day inside the palace, the war room under red cloth; the hearth's fire |
| VI.2 | 28 | day outside (the sons heard in the courtyard), the corridor torchlit |
| VI.3 | 29 | night, the bar of moonlight as in the cold open (the same lens light as clip 1) |

## 5. The joins, clip to clip [D]

| Join | How |
| --- | --- |
| 0 -> 1 | the logo's sound ends; black; the knocking of the cold open starts on black |
| 1 -> title -> 2 | the last brick set (P.2); the title over black; the blizzard's wind comes up under the title and cuts to the gate (I.1) |
| 2 -> 3 | the Chief's axe raised (I.1's end); the horn on the cut *(2026-12-18, B-07: clip 2 ends on the guards' boards in the breach; clip 3 opens on the Chief and his man in the breach, the horn on the cut)* *(2026-12-18, B-10, clip 2 re-made: clip 2 ends behind the Chief's shoulder, his man with the board before the gate, the three guards' boards locked in the breach and Aaron behind them; every one on clip 3's first marks; the horn on the cut. Clip 3 does not show what clip 2 added: the twelve archers on the wall, the axeman's body, his axe and the arrows in the snow, the scroll, the three other board men by the host (a user decision))* |
| 3 -> 4 | Haldor raises his sword on the ridge; the next clip opens on the front rank *(2026-12-18, B-07: clip 3 ends on the raiders' boards coming up behind the Chief (the test's S04); clip 4 opens on Haldor before his anvil, `ha-loose`)* |
| 4 -> 5 | the cavalry thundering down; IMPACT on the cut *(2026-12-18, B-07: clip 4 ends under the boards (the test's S11); clip 5 opens on Bors riding out (S12))* |
| 5 -> 6 | Yan's sally hits the flank; inside the melee Haldor and Bors dismount *(2026-12-18, B-07: clip 5 ends on the raider down and his horse running on (S23); clip 6 opens on Galen's second order (S24))* |
| 6 -> 7 | the raiders flee howling; the wind drops; a clear morning *(2026-12-18, B-07: clip 6 ends on the raider down in slow motion (S38); clip 7 opens on the man who turns (S39) and ends on Haldor over the field (S46); clip 7 -> 8 is the old 6 -> 7)* |
| 7 -> 8 | Haldor and Aaron laugh at the stone; a hard cut to Westmarch's warm sun and the pig |
| 8 -> 9 | the axes raised over the villagers; the war-horn on the cut |
| 9 -> 10 | the Horde flees west; the next morning at Stonehill, smoke on the horizon |
| 10 -> 11 | Bors lifts the other end of the beam; the montage |
| 11 -> 12 | the cheer; Chu's drums under the mist |
| 12 -> 13 | Vira's staff levelled, the dragon's roar, "Shamans—loose!"; the shamans draw on the cut |
| 13 -> 14 | behind the boards, men peering over; Chu comes over the levee on the cut |
| 14 -> 15 | the centre bends, the drums doubled; Galen on the ridge, unblinking |
| 15 -> 16 | the cavalry thunders down; IMPACT on the cut |
| 16 -> 17 | the boats row away; the smoke drifts off the river |
| 17 -> 18 | the swords on the boards (III.5's end); the fanfare on Suncrown Bluff |
| 18 -> 19 | Lucian's line; the Envoy lifts the meat's dish |
| 19 -> 20 | the shields ring; Galen steps up to the great drum (R43) |
| 20 -> 21 | the last stroke of the great drum; evening lanterns |
| 21 -> 22 | Galen's look at the three; six years later, the throne hall |
| 22 -> 23 | "Galen is dying"; the rain at the sickroom's shutters |
| 23 -> 24 | the second warning; the third question |
| 24 -> 25 | the emerald's click on the stone; silence; the palace gate |
| 25 -> 26 | "Bring them back!"; the war room's doors open |
| 26 -> 27 | Kaelen on the floor; Haldor's laugh, the keys |
| 27 -> 28 | the door shut in Bors's face; two years later, the corridor |
| 28 -> 29 | the last brick set (as P.2); inside, the bar of moonlight (as P.1) |

## 6. Contradictions found (to settle in the clips)

1. **C-1, Yan's gate.** The draft had raiders "at the north gate"; episode 1's keep has its gate in the south wall
   (episode 2's contradiction 1). Settled in the story (R3): "the gate", 城门, the raiders on the south side.
2. **C-2, Haldor's buckle.** Episode 2 made the buckle new, without a dent, and dents it in its own story; this
   episode's buckle is dented from the first frame (`E.dentBuckle`). Every Haldor of this episode wears the dented one.
3. **C-3, the realms.** Settled by the user 2026-12-14 (B-03, "doesn't need 9 realm. A few is good"; `STORY.md` R26):
   five realms at Reedford (Qi, Luvale, Sorrel, Westmarch, and Jin with George, Tusker and Jin's piglins and hoglins),
   six on Suncrown Bluff (the five and Yan's Aaron); Chalkmere, Zephyrhold, Xanthmoor and Cairnhold are cut.
4. **C-4, George's look.** The draft's "slate-and-amber travel armour" is not episode 1's George; the page shows
   episode 1's (`REVIEW.md` §5, question 4).
5. **C-5, Tusker.** The draft gives him a helmet and a war-boar; episode 1 made him bare-headed on a hoglin. Episode 1's
   stands (R12).
6. **C-6, history.** Lucian (Lu's Duke Zhuang, d. 662 BC) and Aaron (Yan's Duke Zhuang, d. 658 BC) appear in 651 BC;
   Reedford's battle is invented (history has a standoff and a covenant); Kuiqiu's gifts include a state carriage. The
   story keeps the series' people and its battle (`REVIEW.md` §5, questions 1, 2, 5).
7. **C-7, the chambers.** The palace's rooms are built 1.6 km from Goldport as interiors; no clip may show Goldport
   through their window or door (the window shows only sky and moonlight; the corridor is closed).
8. **C-8, the sons.** VI.2's sons fight in the courtyard, heard and never seen: the user left it to the coordinator
   (B-03), who kept them unseen (`STORY.md` R28).

**The biomes (the user, 2026-12-28).** On the structure page every place stands in its biome (`biomes.js`, by `src/cinema/biomes.js`): Yan and the border snowy taiga, Westmarch farmland plains, Stonehill a birch meadow with rock, Reedford marsh, Suncrown savanna. Its trees and rocks stand only where no clip's people, horses, props, lenses or lines of sight go: `storyGround.js`, baked from recordings of all 26 clips (`storyWorlds.mjs`; before it 922 of their blocks stood in the way, the most in Yan's battle, now none). The clips are not dressed yet: a bundle shows its biomes with `?biome` in its address (`clips/common.js`); tried on clips 5, 9 and 23, nobody meets a block of them. Whether the clips get them is the user's to say.

## Clips 12b and 12c (2026-12-28, B-41)

- **656 BC, between Stonehill (658) and Reedford.** Haldor wears his golden armour (his march is near), without the helmet; Galen his robe and the pointer. The war room is episode 2's clip 25 (golden armour stands, emerald chests).
- **Zephyrhold** (郑国) is spoken of and has a courier; it sends no host to Reedford (R26: five realms).
- **Vira** stands before Chu's host without a crown, as in clip 13; the crown is on the map's emerald block only.
- **The banners** are clip 13's (`reedHammer/bearers.js`): the Emperor's crimson and five realms. Clip 12c ends on them marching; clip 13 opens on them on the ridge.
- **Westmarch's people** carry their realm's boards for the first time in 12c; clip 13 has Westmarch's new shields in the line.
