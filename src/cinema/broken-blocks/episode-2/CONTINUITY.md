# Continuity of the full story: episode 2, *Honor the Emperor, Repel the Raiders*

What every clip of episode 2 must keep the same: who each person is and how they look, what they hold and ride, and
where each place is, measured. It is read before a clip is planned and kept current as clips are made
(`film/CLIP_SPEED_PROCESS.md`). Episode 1's file (`../episode-1/CONTINUITY.md`) is the model.

Tags: **[S]** the story says it (`STORY.md`, its review `REVIEW.md`, the plan `PLAN.md`); **[D]** designed here, not yet
seen on a page; **[M]** measured on the built cast or structure page (`outputs/broken-blocks/episode 2 - Honor the
Emperor/theater_mode_clips/cast.html`, `structure.html`).

## 0. The state of the file

| Section | State |
| --- | --- |
| 1. The cast | written 2026-12-09 with the cast page (`castIndex.js`, `cast.js`); **[M]** on the built page 2026-12-09: `cast checks: clean (32 people, 4 beasts)`, every new face apart from episode 1's and each other's by 5-6 features of shape (`cast.js` `namedApart`); not yet seen by the user |
| 2. The places | written 2026-12-09 with the structure page (`structures.js`, `sets.js`); **[M]** the marks below measured on the built world 2026-12-09 (a dry run of `sets.js` `buildPlaces` read block by block, and the page's stills); not yet seen by the user |
| 3. The cut into clips | to come (PLAN §4 holds the draft list of 27 clips) |
| 4. The light, chapter by chapter | to come |
| 5. The joins, clip to clip | to come |
| 6. Contradictions found | 6 below (kept here until a clip settles them) |

Signs, as episode 1's (its §3): +x east, +z south, north is -z, y up. Yaw 0 faces north, π south, -π/2 east, π/2 west.
**G0 = 4:** a figure on flat ground stands at y 4; a block at integer y fills y..y+1; block ranges are inclusive cells.
A place's marks are written in its own coordinates; the world's are its own + its offset (§2.0).

---

## 1. The cast

**How a figure is made.** The cast page builds every figure as the film will (`castIndex.js` `buildEntry`):
- **Returning figures** are episode 1's: built by the same calls of `brokenCastGemini4.js` and dressed by episode 1's
  `gameItems` and `dressFigure` (`../episode-1/brokenDressGemini4.js`), so each has the face, hair and colours of
  episode 1's cast page (the cast look stays).
- **New figures** are built in `cast.js` on the cast kit's `person` (`CAST_KIT`), armoured with the character-surface
  pieces (`cineFigureSurface.js`: `helmet`, `pauldrons`, `breastplate`, `cuffs`, `belt`, `hood`), armed with the
  game's items (`minecraftWeapons.js`), and dressed by `cast.js` `dressEp2`: an acting face designed by `faceFor` from
  the person's setup (role, age, temperament, life), apart from every episode 1 face and every face before it by more
  than `VARIETY_RULES.minShape` features of shape (`faceApart`), hair painted on the one head (`hairOnBox`), then
  `surfaceFigure`. Rulers (Haldor, Xander, Lucian, Ilian) carry the authority rules: smaller eyes, full brows, no
  glint, a stern bearing, never cute.
- **Copies** (an army's men) are the templates of §1.4 by index `k`: `qiSwordsman(k)`, `luShield(k)`, ...; each copy's
  face is its own (`ep2Face(name + k)`), designed after the named and apart from them.

**What the game gives the cast** (PLAN §1): the horse (`createRideHorse`, 1.68 of the game's), its golden horse
armour, the donkey with a chest, the llama with its chests, swords (iron, golden, copper), the mace, the shield, the
bow, the crossbow, the iron axe, the stick; the villager (the chef), the pillager and vindicator (the raiders), as the game draws them: their models' boxes and their own sheets (`cast.js` `gameMob`, as episode 1 made Vex-Ahl from the warden), an acting face only on those the story makes speak. Faces,
cloth, armour pieces and hair are the cast kit's and the surface skill's.

### 1.1 Returning from episode 1

| Who | Look [S]/[M] | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- |
| **Emperor Ilian** (`emperorIlian`) | episode 1's: the sooted laurel crown fixed to his head (B-58), ivory and cobalt robe, blue cape | (a scroll and a wax seal are props of I.1) | — | I.1 only on screen; afterwards his crimson standard stands for him (IV.4, V.2, V.3) |
| **The Herald** (`herald`) | episode 1's red robe and red-and-gold flat cap with a feather; "mud-splattered" in I.1 (a clip's dirt, not a new look) | an armload of scrolls (I.1) | — | I.1 |
| **Lord Florin** (`florin`) | episode 1's blue-and-gold robe, teal cap | his sceptre | — | not in his day robe in this episode (see the next row) |
| **Lord Florin, retired** (`florinSilk`) | **new look, a story change** [S] I.2 "in silk robe and house slippers": a vermilion silk dressing gown with gold lapels, a gold sash, wide gold-edged sleeves and a long gold-hemmed tail; silk trousers; velvet house slippers with a gold band; his teal cap, face and hair as episode 1's | Goldport's crown, thrown (a prop of I.2) | — | I.2: reads the levy, snorts, throws the crown up the palace steps, shuts the villa's iron door |
| **Lord Aaron** (`aaron`) | episode 1's navy hooded cloak, fur mantle, cape, frost bow | the bow, as the skeleton holds it | (his dire-wolf is not in this episode) | V.1 |
| **Lord Aaron, barefoot** (`aaronBarefoot`) | **new look, a story change** [S] V.1 "races barefoot onto the snow-covered wall": as `aaron`, with bare feet and ankles (his own dark skin, toes painted) | East-Hollow's crimson scroll, unrolled (a prop of V.1) | — | V.1 on the wall |
| **The Goldport clerk** (`qiScholar1`) | episode 1's Qi scholar, copy 1: a cyan robe with gold edging, a goatee, dark hair; his face is episode 1's copy face | the levy scroll | — | I.2 sprints down the gangplank |
| **Yan's sentry** (`yanScout2`) | episode 1's northern scout, copy 2: brown fur-hooded cloak, fur mantle, blond hair; **no spear** (R1: no spear in this episode) | the game's bow, held by the archery kit as Aaron's (Yan's scouts are archers; 2026-12-09) [M] | — | V.1 |
| **Yan's defenders** (`yanScout1`, the template for copies) | episode 1's scout, copy 1, without a hood; **re-armed**: the game's iron sword and a shield instead of the crossbow (R1: sword and shield, or bow) | sword R, shield L | — | V.1; the frostbitten Yan courier of V.2 is a further copy (`yanScout3`, to be dressed in the clip) |

### 1.2 New: the people the story names

| Who (history) | Setup for the face | Look [M] | Holds | Mount | Through the story |
| --- | --- | --- | --- | --- | --- |
| **Haldor** (`haldor`; 齐桓公, Prince Xiaobai, about 31 at the race) | ruler, 31, proud, court; a swaggering moustache | Qi azure riding tunic with gold trim, an azure cape, a dark belt with the **three-pound gold buckle** (a big gold plate with an emerald), brown riding boots; dark brown hair, no helmet | his reins; berries (I.7) | a white warhorse, unarmoured on the race | P, I.4, I.5, I.7: the arrow **stands in the buckle** (R3); from II.1 the buckle has the **arrow's dent** |
| **Haldor in gilded armour** (`haldorArmour`) | the same face | gold plate in the game's golden armour colours (breastplate, pauldrons, cuffs) over the azure tunic, the **golden helmet** with an azure crest, the cape; the buckle **dented** | the game's golden sword R (a mace until 2026-12-12; the user: a golden sword, not a mace) | his warhorse in **gold horse armour** | III.1 (the helmet slammed on the map, then on his head), III.3-III.6, III.7 (mud caked on: a clip's paint over this look), IV.1-IV.2, V.3 (draws a sword) |
| **Haldor crowned** (`haldorCrowned`; B-23, 2026-12-14) | the same face | his own tunic and buckle (`haldor`), with **Xander's crooked gold crown** fitted to his head (as `xander` wears it: the head's top, turned .17); crowned in court the morning after the dash (I.8), he wears it whenever he holds court in the Gilded Throne Hall (II.1-II.2); on campaign he is in `haldorArmour` |  |  |  |
| **Bors** (`bors`; 鲍叔牙, about 38) | lord, 38, stern, field; a full short beard | navy steel armour (surface skill) over an azure tunic; brown hair and beard | the game's iron sword R, a Qi shield L (azure planks, gold trim) | a brown horse | P, I.3-I.7, II.1, III.3, III.7, IV.2 (Haldor dives behind his shield), IV.5 |
| **Galen** (`galen`; 管仲, about 35) | chancellor, 35, cold, study; a thin goatee | a slate-grey scholar's robe with dark trim (P.1 "a slate-robed archer"), a black scholar's cap; black hair | the game's bow (borrowed, I.6-I.7), held as the archery kit's archer; chains (II.1, a prop: INVENTIONS P-1), the pointer (IV.4, a prop), emeralds (IV.4) | a grey horse (I.6-I.7) | P, I.3-I.4, I.6-I.7, II.1-II.2, III.1, III.7, IV.1-IV.5, V.2 |
| **Jasper** (`jasper`; 公子纠, about 33) | prince, 33, proud, court; clean-shaven [M] (a thin black moustache on his pale face read as an open mouth on the cast page) | soft lavender-and-pale-blue silk with gold, a fur-edged mantle under the shoulder line; black hair | the game's decorated pot (hugged, I.4; a prop) | rides a horse beside **his donkey** (R5) | I.4, I.5, I.7; dies off screen (II.1, said by Haldor) |
| **Duke Xander** (`xander`; 齐襄公, about 40) | duke, 40, proud, court; a pointed beard | the duke of Qi: an azure-and-gold robe, an ermine mantle under the shoulder line, a **crooked gold crown** (tilted 10 degrees: it flies off in I.4) ; auburn hair | a half-rotten melon (I.3, the game's melon) | — | I.2 (atop the palace steps), I.3 on the throne, I.4 cut down |
| **Wylan** (`wylan`; 公孙无知, about 35) | schemer, 35, sly, court; moustache and chin beard | a dark teal-blue noble's coat with bronze trim; olive skin, black hair | the game's iron sword R | — | I.3, I.4: catches the crown and jams it on sideways, cut down |
| **Duke Lucian** (`lucian`; 鲁庄公, about 22) | duke, 22, eager, court; clean-shaven | Luvale's teal-and-white: a white surcoat with teal bands over mail, the **breastplate** (III.2 "buckles on"), a teal cape; brown hair | the game's stick as his riding crop ("riding whip", III.6), its dark outline pixels in the stick's own brown so it does not read black at film distance [M] | a chestnut horse | I.5, III.2, III.6, IV.1 |
| **Corin** (`corin`; 曹刿, about 38) | adviser, 38, calm, field; stubble | a plain-clothed villager: undyed wool tunic, brown trousers, a rope belt; dark hair | the game's **copper sword** ("a plain, short, bronze blade"); the drum's mallet (III.5, the drumming skill's) | a brown horse (III.6: down to the tracks, up into the stirrups) | III.2, III.3-III.6, IV.1-IV.2 |
| **The chef** (`chef`) | the game's villager as the game draws it (`cast.js` `gameMob('villager')`: its head, nose box, body, arms and legs in the game's own sheet `entity/villager.png`, its proportions: a short leg, the long head), with an acting face because he speaks and reacts (II.2): the villager's skin, one heavy brow (the facial-acting brow, joined, at the skill's 0.5 px cap), the villager's green eyes, the game's nose box standing out; no hair [M] | the villager's own robe (its sheet), a white butcher's apron painted over its front (the repo has no butcher profession sheet: INVENTIONS P-9), a red headband | a ladle (II.2; the game has none: decided with clip 4) | — | II.1-II.2 |
| **A frontier captain** (`frontierCaptain`, two: k 0 and 1) | veteran, 46 and 41, grim and weary, war; frostbitten | worn navy steel, a faded azure tabard, a grey fur mantle, an open steel helmet | a ripe melon, both hands (I.3; the game's melon) | — | I.3, I.4 (they back Wylan, then bolt: B-55) |
| **A Qi noble** (`qiNoble`, the template of the court) | courtier, by index | azure-and-cream court robe, gold sash; hair | the game's iron sword (I.4) | — | I.3, I.4 (cut Wylan down), II.1, III.7 |
| **A Goldport courier** (`courier`) | recruit, 20, eager, field | a light azure tunic with a satchel strap, riding boots | — | a horse at the gallop (I.5) | I.5; the messengers of IV.3-IV.4 are copies |
| **The Raider Chief** (`raiderChief`) | the game's pillager as the game draws it (`gameMob('pillager')`: the pillager sheet `entity/pillager.png` on its head, nose box, jacket, arms and trousers), with an acting face because he laughs and mocks (V.1): the illager's grey skin, one heavy dark brow, the pillager's green eyes, the game's nose box; no hair [M] | the pillager's own jacket and trousers; **the white snow cloak** (cloaks back for V.1, 2026-12-12; `snowCloak.js`; see §6.7) | the game's iron axe R. **No ominous banner on his back**: the game's banner (`createBannerGeometry`, `src/slab.js`) draws a pole and one plain tinted cloth, no pattern, so the illager banner cannot be drawn; a raid banner, if the clip wants one, is decided with clip 24 | — | V.1 (ch-taunt) |

### 1.3 New: the armies (one of each kind on the cast page; the film copies them)

| Kind | Template | Look [M] | Arms |
| --- | --- | --- | --- |
| Qi swordsman (also the palace guard) | `qiSwordsman(k)` | navy steel cuirass and pauldrons, an azure tabard with gold trim, an open steel helmet with an azure crest | the game's iron sword R, the Qi shield L |
| Qi archer | `qiArcher(k)` | an azure gambeson, a leather jerkin, an open steel cap | the game's bow (the archery kit's archer) |
| Qi heavy cavalryman | `qiCavalry(k)` | gilded steel (gold trim on navy steel), azure cape and crest | the game's iron sword R, the Qi shield L; rides a horse in gold armour |
| Luvale shield man | `luShield(k)` | a white tunic with teal bands, navy steel cuirass, an open helmet with a teal crest | the game's iron sword R, a Luvale shield L (teal planks, white trim) |
| Luvale archer | `luArcher(k)` | a white-and-teal gambeson, a cloth cap | the game's bow |
| Luvale swordsman (the reserves) | `luSwordsman(k)` | light: a teal tunic, a white sash, a teal headband over his hair | the game's iron sword R |
| Sorrel soldier | `sorrelSoldier(k)` | rust-orange and cream, an open steel cap | the game's iron sword R, a Sorrel shield L (rust planks); banners and a rout only |
| Yan defender | `yanScout1` (episode 1's) | as §1.1 | sword and shield |
| Raider, crossbow | `raiderPillager(k)` | the game's pillager as the game draws it (`gameMob('pillager')`, the pillager sheet, its own painted face: the rank and file do not act), bald and clean-shaven as the game's illagers are [M]; the white snow cloak (V.1; see §6.7) | the game's crossbow |
| Raider, axe | `raiderVindicator(k)` | the game's vindicator as the game draws it (`gameMob('vindicator')`, the sheet `entity/illager/vindicator.png`, its own face), bald and clean-shaven [M]; the white snow cloak (V.1; see §6.7) | the game's iron axe |

### 1.4 Beasts

| Beast | What | Who |
| --- | --- | --- |
| a horse (`horse`) | the game's horse at 1.68 (`createRideHorse`), episode 1's | Bors (brown), Galen (grey), Lucian (chestnut), Corin (brown), the couriers, envoys |
| the warhorse in gold (`warhorse`) | the game's horse at 1.68, white, with the game's horse armour in the colour of the golden horse armour (`0xecc34f`, `src/horseInspector.js`) on its body, neck and head. The game has no horse-armour texture, only the item's icon (`items/golden_horse_armor.png`): this is the best the game gives, kept, and on the still-short list (BUILD.md) | Haldor (unarmoured on the race: `horse` white), the Qi heavy cavalry |
| the donkey (`donkey`) | the game's donkey (`src/packEquineModel.js`: its coat, long dark ears, flat dark mane, pale muzzle, dark ankles, tufted tail, the two chests) on the film's ridden horse at 0.8 of the horse's size (1.34) | Jasper's, its chests packed with tea things (I.5) |
| the llama (`llama`) | the game's llama (vanilla's LlamaModel: its boxes and `llama/creamy.png`, with its chests) built to walk as a film beast | Luvale's pack string (I.5) |

---

## 2. The places

### 2.0 The world [M]

`sets.js` `buildWorld()` builds every place of the episode into one world, each far from every other: episode 1's
three places as episode 1 builds them (`brokenSetsGemini4.js` `buildSets(stage, { layout: 'apart', places })`), and
the episode's own places from `sets.js` `PLACES2`, each built in its own coordinates and moved by its offset (a
multiple of 16, so a place's chunks line up). `placeAt2(place, x, z)` moves a mark into the world. Distances are
between centres; every pair is more than 1.5 km apart, and no place's blocks are within 1.4 km of another's (the
camera's far plane is 600-900 m).

| Place | Offset | Box (own, inclusive) | Centre own -> world | The game's land round it | Nearest place |
| --- | --- | --- | --- | --- | --- |
| `eastPalace` (episode 1) | 2352, 64 | x 32..95, z -80..-1 | (68,-34) -> (2420,30) | plains | Yan, 2016 m |
| `qi` (episode 1: the quay, the lighthouse, Florin's villa) | 4528, 0 | x 48..143, z -48..127 | (100,36) -> (4628,36) | beach, the warm ocean east of own x 102 | Kestrel, 1600 m |
| `goldport` (the city, new, on Qi's land west of the quay) | 4528, 0 (Qi's own) | x -176..47, z -64..127 | (-64,32) -> (4464,32) | beach (one land with `qi`) | Kestrel, 1576 m |
| `yan` (episode 1) | 1904, -1872 | x 32..175, z -160..-17 | (96,-70) -> (2000,-1942) | snowy slopes | East-Hollow, 2016 m |
| `jura` (Jura's road, new) | 5600, 2000 | x -96..95, z -48..47 | (0,0) -> (5600,2000) | eroded badlands | Longspoon, 1875 m |
| `luvale` (new) | 2800, 3200 | x -96..191, z -48..63 | (48,0) -> (2848,3200) | plains | Longspoon, 1846 m |
| `longspoon` (new) | 3744, 1600 | x -128..175, z -96..95 | (24,0) -> (3768,1600) | badlands | Goldport, 1715 m |
| `kestrel` (new) | 4192, -1520 | x -48..47, z -48..47 | (0,0) -> (4192,-1520) | plains | Goldport, 1576 m (moved 16 m north when measured: its box was 1393 m from Goldport's) |

**The looks of 2026-12-27 (B-56, after Gemini's designs).** `design.js`, `designGoldport.js` and `designLands.js` dress the places above without moving a door, a
walk or a room: Goldport's gate, streets and palace under blue roofs with warped-teal eaves and gold ridges; the quay with an arcade, stalls, cranes and two junks, an
eight-sided lighthouse; East-Hollow a small mossy timber hall; Luvale under cyan roofs edged in spruce; Kestrel an eight-sided terrace with four fire pillars; Longspoon's
mounds faced with logs; Jura's walls in ribs. Yan is unchanged. Only this episode shows them (`stage.design`).

**The fields are planted (B-57).** Longspoon, Jura's gorge and Luvale's plain carry grass, tufts, bushes and mossy stones in clumps (`fields.js`), put in after a clip's own ground work; no
plant stands before a low lens or under a prop (`fieldsKeep.js`). Men and horses walk through plants: any test of "is this block ground or solid" asks `isPlant` first.

The story's map: East-Hollow (Luoyi) lies west of Goldport, as in episode 1; Luvale (Lu) south-west of Goldport;
Longspoon (Changshao) between them, nearer Luvale; Jura (Ju) south-east of Goldport; Kestrel (Ke) north of Goldport.

Each new place's land beyond its own blocks is the game's, in the biome named, drawn in a clip by `gameLook`'s land
plan (`sets.js` `LAND_PLAN2`, the way episode 1's `common.js` `LAND_PLAN` does): the place's box is its keep, levelled
to its ground at the keep's edge (`top`), blending over 40 m into the game's own land out to the fog. On the structure
page only the place's own blocks are drawn.

### 2.1 East-Hollow (episode 1's Eastern Keep) [S] I.1

Episode 1's `eastPalace` exactly (episode 1 CONTINUITY §3, its hall: x 64..72, z -39..-34 own, door south, 4 blocks
tall, cobblestone and oak, one porch lantern). The story's "timber hall smaller than a granary" is this hall. The
pile of scrolls, the cracked map and the decree table are props of clip 1. (PLAN §1 says "clip 20's hall, with the
B-59 door and throne": the door and throne of episode 1's clip 20 are built by that clip, not by the sets; clip 1 of
this episode copies them from there.)

### 2.2 Goldport, the quay and Florin's villa (episode 1's Qi) [S] I.2

Episode 1's `qi` exactly: the quay of arches x 96..103, z -6..76 (own), piers at z 16 and 46, the lighthouse at
(114,26), Florin's villa at (90,78) (walls x 85..95, z 73..83, the doorway west at x 85, z 77..79; it is the "villa
gate" and the "iron door" of I.2 [D: the door leaf is a prop]). The gangplank of I.2 is a prop at a pier.

### 2.3 Goldport, the city (new) [M]

On Qi's sand west of the quay; own coordinates are Qi's. The city's main axis runs east-west along z 32: the front gate
in the west wall, the parade square, the avenue, the plaza, the palace terrace with the Gilded Throne Hall, and on its
east side the palace steps down to the waterfront and the quay.

| What | Marks (own) | Paths and room |
| --- | --- | --- |
| The ground | sand (Qi's), y 3; inside the walls paved in smooth sandstone (x -165..39, z -53..117), the square, avenue and plaza over it | |
| West wall (the landward wall) | x -168..-166, z -56..120; top y 13, walk on it at y 14; merlons on its outer edge | |
| North and south walls | z -56..-54 and z 118..120, from x -168 to x 39; each ends in a tower x 40..46 | |
| The front gate | in the west wall, x -168..-166, **z 29..35 (7 m wide), y 4..11 (8 m tall)**; gate towers x -171..-163, z 21..27 and 37..43, top y 18 | riders with banners on 4.5 m poles pass with a metre over the banners' tops; the road outside runs west, z 30..34 |
| The parade square | x -162..-74, z -50..114, polished andesite with smooth-stone lines every 8 m | Haldor's host of V.3 (and the drums) stands here, facing west toward the gate or east toward the palace |
| The avenue | x -73..-53, z 24..40, stone bricks | from the square to the plaza |
| The plaza | x -52..-30, z 8..56, stone bricks round a ring of smooth sandstone; lamp posts every 8 m on its edges | I.4 at night: Bors and Haldor leave south, Galen and Jasper west |
| The palace terrace | x -24..28, z -6..70 (quartz, y 4..5), its top y 6 (stand at 6); a quartz balustrade on its east edge but at the steps | four half-steps up from the plaza at x -28..-25, z 22..42 (each 0.5 m) |
| **The Gilded Throne Hall** | walls x -18..18, z 18..46 (smooth quartz, gold courses), y 6..16; a gable roof of the game's blue concrete stairs and slabs at half pitch, its ridge east-west: eaves y 17 at z 16 and 48 (2 m out), a gold ridge at y 25, the gable ends of smooth quartz [M] | interior x -17..17, z 19..45 (35 x 27 m), 10 m to the ceiling |
| its main door | west wall, x -18, **z 29..35, y 6..12 (7 x 7 m)** | the plaza's axis |
| its pillars | quartz pillars 2 x 2 at z 23..24 and z 40..41, at x -12, -6, 0, 6 (each x..x+1) | a clear nave z 25..39 (15 m); Bors and Galen stand behind two opposite pillars (I.3) |
| its dais (marble steps) | x 9..17, z 25..39: half-steps at x 9, 10, 11 (stand 6.5, 7, 7.5), the dais top x 12..17 (stand 8) | the throne (a prop: episode 1's `throne()`) at (15.5, 8, 32), facing west; the scroll kicked down the steps (I.3) |
| its side doors | east wall x 18, z 20..22 and z 42..44, y 6..9 | onto the sea terrace, beside the dais |
| its windows | glass high in the north and south walls, **y 13..15** (over the war room's and the treasury's roofs, which are at y 12), 2 m wide between the pilasters at x -16, -10, -4, 2, 8, 14; four in the west wall y 13..15 beside the door; two in the east wall behind the dais, z 27..28 and 36..37, y 11..14 | the hall's light by day; braziers (props) at night |
| **The war room** | walls x -14..10, z 4..18 (it shares the hall's north wall), y 6..12; interior x -13..9, z 5..17 | a door from the hall x -3..-1 in z 18 (3 x 4 m); a door north x -3..-1 in z 4; windows north and east; the map table (a prop) at its middle (-2, 6, 11) |
| **The treasury** | walls x -14..10, z 46..60 (it shares the hall's south wall); interior x -13..9, z 47..59 | a door from the hall x -3..-1 in z 46; the game's chests and barrels along its walls; small high windows |
| The sea terrace | x 19..28, z 14..50, top y 6, a quartz balustrade on its east edge but at the steps | Xander atop the palace steps (I.2) |
| **The palace steps** | x 29..32, z 22..42, down east in half-steps to the sand at x 33 | Florin throws the crown up them from the waterfront (I.2); the quay is 64 m east |
| The waterfront | x 33..47 (the city's) and Qi's sand x 48..95 to the quay | |
| Houses [M] | about 90, in rows along the streets the lenses look down and in lanes behind them (own coordinates): the avenue's two sides (fronts z 22 and 42, x -72..-54), the plaza's north and south sides (fronts z 6 and 58, x -52..-30), the parade square's east side (front x -72 facing west, z -50..8 and 56..114), the terrace's north and south (fronts z -10 and 74, x -24..28), the waterfront (front x 45 facing the sea, z -50..14 and 50..114); lanes behind (fronts z -50, -27, -23 and 114, 91, 87 at x -58..-30; z -25, -50 and 89, 114 at x -24..28). **Town houses** (hand-built, §2.9): one to three storeys (eaves 4, 7 or 10 m up), 5-9 m wide, 7-9 m deep, sandstone, smooth or cut sandstone over a course of cut sandstone or smooth stone, cut or chiseled sandstone corners, glass panes every other block on each storey, doorways 1-2 m wide and 3 m tall, gable roofs of the game's blue concrete stairs with slab eaves and a slab ridge, the ridge along the street or across it, joined or with lanes 1-3 m between. **The game's own desert village houses** (19 of its templates) between them: a quarter of the front rows, half of the lanes behind, their sand under the city's paving | doors on the street side |

### 2.4 Jura's road (new) [M] P, I.5, I.6-I.7

A red-clay gorge in the badlands, its road winding east-west. The riders hammer east.

| What | Marks (own) | Paths and room |
| --- | --- | --- |
| The road | floor y 3 (stand 4), its middle at z = 6 sin(x/30), 12 m wide (6 each side), x -96..95; red sand with a dirt track | two horses abreast at the gallop with room to fall (I.7) |
| The walls | banded terracotta (the game's badlands bands by height: terracotta, orange, yellow, white, light grey, brown, red), rising from the road's edge to the plateau at y 18-22, leaning back 1 m in 4 | |
| **The shelf** (since 2026-12-12, clip 7 round 02; it replaced a high ledge on the north wall) | cut in the SOUTH wall at x 48..62, 2 m above the road (`ambushPocket` in `clips/clip07/sets.js`); Galen's mark x 56.35 | Galen shoots from it (I.6-I.7): Haldor is struck at x 37, 20 m off; clip 8's `ledge` shot is on it too |
| The bay | a cut 6.5 m deep in the NORTH wall at x 34..50 | the pull-out lens of the archer's shot stands in it |
| The gorge's sun | from the NORTH in clips 7 and 8 (`GORGE_LIGHT`), so the lenses on Galen film his lit side; any other clip in the gorge by day takes it from there too | |
| The plateau | the walls' tops, y 18-22 | |

### 2.5 Luvale (new) [M] I.5, I.6, III.2

| What | Marks (own) | Paths and room |
| --- | --- | --- |
| The ground | plains, grass at y 3; wheat on farmland in strips beside the highway east of the city | |
| The city wall | x -88..-16, z -40..40, stone bricks, y 4..12 (walk at y 13), merlons | |
| The city gate | in the east wall, x -17..-16, **z -3..3 (7 m), y 4..11 (8 m)**; gate towers x -20..-13, z -11..-5 and z 5..11, top y 17 | the army with its banners and the llama string pass |
| **The stone war hall** | built against the east wall, north of the gate: x -44..-17, z -32..-12; floor y 3 (stand 4); walls to y 13; a gable roof of the game's cyan concrete stairs and slabs at half pitch (its cyan terracotta reads dark grey), its ridge east-west at y 19 (z -22), eaves y 14, stone-brick gable ends [M] | interior x -43..-18, z -31..-13 |
| its tall windows | in the east (city) wall, x -17..-16, z -29..-15 every 3 m, glass y 5..11 | from inside, the plain and its horizon to the east: Qi's host raising dust (III.2) |
| its doorway | south wall z -12, x -32..-28, y 4..8 (5 x 5 m) | Corin blocks it (III.2); it opens on the gate square |
| The gate square | x -50..-18, z -10..10, cobblestone | |
| **Dryford** (乾时; I.8, B-23, 2026-12-14) | the tea camp on the highway (clip 8's set: the fire and the game's cauldron at x 40, z 5; Jasper's place x 36.6, z 4.9), six days after I.7, a day short of Goldport; three oak trestle tables | Qi's riders gallop west along the road through it (Haldor's lane z 2); the column runs west from where it stood (x 17..34) |
| **The highway** | from the gate east, z -3..3, x -15..191: gravel and a dirt track, edged with coarse dirt | Luvale's column, the llamas and Jasper's donkey crawl along it (I.5, I.6) |
| **Chariot Hill** (乘丘; III.7, B-41, 2026-12-16) | the grass band north of the highway's fields, x 80..191, z 31..63 (the fields end at z 30), its trees cleared, and in clip 17 the fields south of it, x 80..191 from z 5, grassed over so no wheat is seen there; the game's plains rise beyond z 63 and x 191. Sorrel's camp west (its block x 127..133, z 50..56; three orange-terracotta tents, 4 x 3 x 2 m, x 122..140, z 44..47; three rust banners staked at x 133.5), Qi's camp east (block x 160..166, z 34..40; three blue tents x 144..158, z 31..34; two azure banners at x 158.5). 150 m east of the city wall, 30 m north of the highway, 40 m from the wheat strip | Luvale's riders from the west along z 48..60 onto Sorrel's camp; Sorrel's rout east along z 46..60; Haldor's lane z 41.5 (west at the gallop, x 156 to 132); the horse-archer comes in from the north-east into his lane, then sheers off south (z 38..39); Qi's host falls back east (clip 17) |
| Houses [M] | **the game's own plains village houses** (16 of its templates: the small, medium and big houses, the library, armorer, toolsmith, cartographer, tannery, mason and butcher; cobblestone, oak, logs and glass as the game builds them), their roofs' oak stairs and slabs given Luvale's cyan (the game's cyan concrete stairs and slabs), in rows: the main street's two sides (fronts z -4 and 4, x -86..-52), by the north wall (front z -37, x -86..-46), by the south wall (front z 37, x -86..-52), the gate square's south side (front z 12, x -50..-21) and behind it (front z 37); lanes 1-2 m | doors on the street side, as the game turns them |

### 2.6 Longspoon (new) [M] III.3-III.6

**From history (researched 2026-12-09).** The battle of Changshao (长勺, 684 BC) was fought near today's Laiwu, in
Shandong, south of Mount Tai: hill country, a basin among low ranges. Qi attacked; Lu, under Duke Zhuang with Cao Gui,
held its ground through Qi's first two drums, answered the third, then pursued after Cao Gui looked down at Qi's
wheel tracks and up at its banners from his chariot's rail (Zuozhuan, Duke Zhuang year 10; Wikipedia, "Battle of
Changshao"). The story keeps the hold, the three drums, the countercharge and the tracks (R2: hoof tracks, the
stirrups for the rail), and sets it where a smaller army can hold: a valley's neck between low clay ridges, a wide
plain before it (STORY III.3).

**Scale:** at the pillager-invasion reference's (battles-from-history; the army-rush test's field is 300 x 260 m): the
place is 304 x 192 m: a plain 176 m long for Qi's charge, a valley 128 m deep behind Luvale's line.

| What | Marks (own) | Paths and room |
| --- | --- | --- |
| The plain (Qi's side, east) | x 0..175, z -96..95, flat at y 3 (stand 4): coarse dirt, red sand and grass in patches | Qi deploys at x 110..160 (the cavalry knee to knee in the middle, swordsmen on the wings, the drums at x 165); the charge runs west |
| The valley | x -128..-1, its floor flat at y 3; **its neck 56 m wide (z -28..28) at x -40..0**, widening to 72 m (z -36..36) at its back (x -128) | |
| The ridges | north and south of the valley, banded red clay (terracotta), rising from the valley's edge to crests 12-16 m high over 22 m (about 30 degrees), running out onto the plain as spurs that end by x 45 | "steep red-clay ridges" (III.3); the drums' echo |
| **The mud** | the game's mud over the valley's floor and the plain's edge, x -60..30, with pools of water a block deep; mud and grass mixed x 30..40 | Qi's horses flounder at x 26..30, **38 m (50 paces) in front of Luvale's line** (III.4) |
| Luvale's line | shields at x -12 across the neck (z -26..26: 53 men a rank), archers at x -16 | |
| The earthen mounds | coarse dirt, 1 m high, at x -24..-22 across z -26..26, cut by 2 m gaps every 8 m | the reserves crouch behind them at x -28 and leap through (III.5) |

**The re-made battle (2026-12-12, NOTES B-06; the plan is `clips/clip12/battle.js`, seen from above in `build-critic/clip12/round-01/builder/battle-from-above-0N.png`).** One battle for clips 12-16, 176 of Luvale against 320 of Qi. Where it differs from the table above: Qi's horse stands four ranks of 14 at x 110..124 (z -13..13); **its six colossal drums stand in the two gaps beside the horse** (x 117, 122.5 and 128 at z -18.2 and 18.2), not at x 165, so the drums and their drummers are in the host's own picture; the swordsmen's wings are z 22.4..51 each side (two columns, three blocks deep); Haldor and Bors sit their horses before the north drums at (108, -16.4) and (108.7, -19.6), facing west. Luvale: the wall is 54 men at x -12 (z -26.5..26.5, six sections of nine), 42 archers at x -16, the mounds at x -24..-21, 72 reserves crouched at x -28 and -29.5 with 8 more at x -26.4 to close a breach, ten covered drums at x -33 (z -22.5..22.5 every 5 m) and the command drum at (-19.2, 4.9); Lucian and Corin sit their horses at (-19.6, -1.7) and (-19.6, 1.7), facing east. Every banner of Qi's is in a man's hand (34 bearers: ten riders of the second and fourth ranks, two men in each block of foot).

*(2026-12-12, clip 16, the re-made battle.)* III.6 at Longspoon, the record's seconds 96-138. The two who lead Luvale pull up side by side at the mud's edge, Lucian at (33.9, -1.2) and Corin at (34.4, 0.35); from the tracks on they stand where the record has them, Lucian at (37.0, -2.0) and Corin at (37.3, 2.05) (1.2 m short of the record's (38.5, 2.2): his horse pulls up as he gets down and he runs on past it, its legs 0.3 m from him), and from the horn (128) they ride the record's own gallop to about x 106. Corin kneels about 2 m past his horse's head. Every Qi bearer still on his feet at 96 throws his banner down between 97.2 and 103.2 (`clip16.js` `THROW`: the first line's riders as they cross x 50, the second line's at 98.8-100.3, the foot's from 101.3); from then on no banner of Qi's is carried, and they lie on the plain from x 48 to about x 105; a fallen bearer's banner lies 0.8 m beside him. Haldor's golden sword and Corin's copper sword are in scabbards on their right hips in this clip; Bors has his sword and his board in his fists, as in clip 12. The riderless horses stand in the mud where their riders were shot (BATTLE-CHANGES 1). The record is read in the page: a browser's record differs from node's in who is down.

*(2026-12-12, evening, clip 16 on battle change 2.)* The marks are the record's new ones: from the tracks on Lucian stands at (37.0, -1.6) and Corin's horse at (37.3, 1.75), square to the east (1.2 m short of the record's (38.5, 1.8): he lands beside it and walks back round its forelegs, 30 cm clear of its legs); from the horn they ride the record's gallop to x 100 (about 134.5) and turn there to face their host. Between 103.4 and their halt (film 7.4-8.9) the clip brings them in at a canter through the wall's opened middle (change 3, 2026-12-13: the record's ride out to 100, then a canter of about 6 m/s, about five seconds ahead of the record's 3.4 m/s; before change 3, about three seconds ahead of the record's trot) (they are not seen from 96 to 103.4). No rider of Qi's first line carries a banner at 96 any more: the bearers of the foot throw theirs as they break (96.6-97.5, as they pass x 58: they lie across the plain at x 57-75), the second line's four riders at 98.8-99.85, the last man of the foot at 102 at about (78, 10), the rest from 101.3; the banner of qiC3:1, who fell at 93, lies beside him near (58, 11). Corin's copper sword is the cast's, at his LEFT hip, hilt up (the lead's decision of 2026-12-13 00:05; slung 60 degrees back so that it clears the mud when he kneels); Haldor's golden sword stays sheathed on his right hip.

**Clip 15 (2026-12-12, III.5, battle 70-96; `clips/clip15/timeline.js`).** What it leaves for clip 16 at the battle's second 96: everything of the hosts is the record's at 96 (Qi's foot and horse in flight east over the plain, Luvale's reserve and wall behind them, the riderless horses standing where the record has them, the dead where they fell). Corin: on foot at the command drum from his first shot (his dismount is not shown), the cloth thrown south of the drum and lying there, **the mallet in his right fist** from film 18.95 s; his copper sword is not drawn in his hand while he holds it; Lucian mounted beside him, his crop in his right fist as on `cast.html`. The ten drums of the row stand bare from the battle's 77.9, their cloths lying behind them, their drummers beating to the clip's last frame (150 a minute). Haldor carries the game's **golden sword** upright in his right fist (NOTES B-10) and waves it once (III.5); his horse rears at the battle's 89.65 and he and Bors gallop east (the record's path: (148.5, -7) at 96). One bearer of Qi's is cut down close (the record's own victim and second) and his banner lies where it fell. Before Luvale's drum the film takes 32.7 s for the battle's 9.6 (a battle clock a shot, INVENTIONS I15-1); from that blow film time is battle time.

*(2026-12-12, late evening, clip 13 on battle change 2.)* What clip 13 leaves for clip 14 at the battle's second 32: the duke down off his horse's right side at 21.8 and on foot at the command drum by 28.0, at the record's `lucianDrum` (-20.25, 4.9) facing east; Corin down off his horse's right side at 26.6 and standing at (-19.75, 3.98), 0.6 m short of the record's `corinDrum` (his hand must reach the duke's wrist), facing it, his right fist closed on the duke's left wrist from 29.5 to the cut. Their two horses stand riderless at the record's mounted marks (-19.6, -1.7) and (-19.6, 1.7), facing east, the reins on their necks. **The drumstick lies on the covered command drum's cloth at its north-west rim, handle toward the duke** (not in Corin's belt any more: on foot no hand reaches a belt across the drum); the duke's crop is behind his belt; **Corin's copper sword hangs at his left hip, hilt up** (his right fist is for the wrist). The four who broke in lie at the boards (shot 17.33-17.6); their horses bolted back out and stand east of the wall by 22.

### 2.7 Kestrel (new) [M] IV.1-IV.3

| What | Marks (own) | Paths and room |
| --- | --- | --- |
| The hill | a grassy hill, its crest flat within 9 m of (0,0) at y 9 (stand 10), 6 m above the plain round it, falling about 1 m in 5; its outline lobed and its slopes uneven (long shoulders, steeper short sides), not rings round a centre; the game's short grass thick at the foot of every step to break up the 1 m faces (the game has no grass slab), flowers here and there [M] | both parties walk up it, Qi from the south, Luvale from the north |
| The paths | 3 m wide along x -2..1, dirt path, from the plain north and south to the platform; at every 1 m drop a step of the game's stone-brick stairs on the lower side, so a metre is two half-steps [M] | the two parties walk up them |
| The platform | stone bricks, x -7..7, z -7..7, its top y 9 | room for the two parties and the watching lords |
| **The peace altar** | chiseled stone bricks, x -2..2, z -1..1, one block over the platform (its top 1 m above the feet, y 11) | the deeds slammed onto it (IV.3); Corin's knife at Haldor's throat beside it (IV.1); (B-35, clip 19) the treaty (I19-8) and the two seals (I19-9) lie on it from the first altar wide: the treaty at (2.1, 1.72), slid by Haldor to (2.1, 1.40), Qi's seal standing on it, Luvale's at (2.72, 1.70) (B-36, clip 20) the second treaty sheet (I20-8, Luvale's fields back to Luvale) laid by Lucian at (2.62, 1.42), east of the first; Qi's seal lifted from the first sheet and stamped on the second at (2.54, 1.47) by Haldor's left hand, Luvale's seal beside it at (2.72, 1.70); both sheets stay on the altar (clip 21's memory of the deeds sees them there) |
| Luvale's host (B-36) | two blocks of 72 of Luvale's foot at the hill's north foot (centres about (-13, -42) and (11.5, -42)), facing the hill, two Luvale banners planted before them; Lucian's guard six on the platform's north half and sides (clip19.js `LG`) | Luvale's path between the two blocks kept clear |

### 2.8 Yan's Frost-Iron Keep (episode 1) [S] V.1

Episode 1's `yan` (its CONTINUITY §3.11: the keep at (96,-70), walls x 87..105, z -79..-61 own, 8 m high, the walk at
y 12, the gate a 3 x 3 m opening at x 95..97 in the wall at z -62..-61), and one thing added for this episode:

| What | Marks (own) | Why |
| --- | --- | --- |
| **The watchtower** [M] | **the game's own watchtower** (`src/buildings/watchtower.js`, height 13, radius 3: a 7 x 7 m tower, a 9 x 9 m deck with battlements and four torches) on the keep's south-east corner, x 102..108, z -64..-58, in Yan's stone (cobbled deepslate, deepslate bricks and tiles for its cobblestone, stone bricks and mossy cobblestone; spruce for its oak deck); its door at the foot (x 105, z -64, into the yard); inside a spruce floor at y 11 (stand 12) with doors from the south wall's walk (x 102, z -62..-61) and the east wall's (x 104..105, z -64), the ladder up the shaft to the deck at y 16 (stand 17); in place of the game's floating beacon, four spruce posts and a roof of the game's spruce stairs, eaves y 20 (3 m over the deck), a slab ridge at y 24, open at its gable ends | STORY V.1: "flaming arrows set a watchtower roof ablaze"; the game's watchtower has no roof (its beacon floats over the deck), so the roof is added, of the game's stairs. Eighteen years after episode 1 |

**The castle** (`yanCastle.js`, 2026-12-22, the user: "Yan's keep and watchtower is too small. Make it much bigger so that it
looks like a small castle for both episode 2 and 3"). The keep and the watchtower above stand as they were, block for block:
every mark of clip 24 holds. They are the castle's **gatehouse** and its **gate turret** (the roof the fire arrows set ablaze).
`buildWatchtower` builds the castle with them, so every clip that raises Yan has it; `{ castle: false }` gives the keep alone.

| What | Marks (own) |
| --- | --- |
| The ground | levelled at y 3 over x 44..112, z -130..-58 (69 x 73 m; the keep was 19 x 19 m); the hills round it eased down to it over 14 m. **Nothing south of z -58 or east of x 112 is changed**: the field, and the raiders' way north round the keep |
| The curtain wall | 8 m high, the walk at y 12, one line with the gate's wall (z -62..-61) west to x 55; west x 47..49, north z -127..-125, east x 108..110; round towers at three corners (centres (50, -64), (50, -124), (106, -124), roofs to y 32) and in the middle of the west, north and east sides; a square tower at (78, -63) answers the watchtower across the gate |
| The great watchtower | 11 x 11 m at x 101..111, z -79..-69, behind the gate turret: the lookout's deck at y 34 (stand 35), a spruce roof to y 54; doors from the gatehouse's yard (x 101, z -77) and from the east wall's walk |
| The great keep | 23 x 21 m at x 64..86, z -111..-91, its crown at y 34, a steep spruce roof, four round turrets to y 51; its door south at x 74..76, z -91 |
| The yard | reached from the gatehouse's yard by an arch at x 90..92, z -79..-78; the hall x 91..104, z -112..-100; the barracks x 53..60, z -88..-73; the well at (81, -76) |

---

### 2.9 Where the buildings come from

| Building | From | Why |
| --- | --- | --- |
| Luvale's houses | **the game**: its plains village houses (`buildVillagePart`, the vanilla templates, turned to the street by the game's own template code, facings by `gameBlockFromState`); only the roofs' stairs and slabs recoloured to Luvale's cyan | the game has them; Luvale is a plains town |
| Goldport's smaller houses | **the game**: its desert village houses, as above; their sand under the paving | sandstone, Qi's own stone |
| Yan's watchtower | **the game**: its `watchtower` building, in Yan's stone; its floating beacon replaced by a roof of the game's stairs | the story burns a roof the game's tower does not have |
| every roof, step and eave | **the game's** stairs and slabs, turned as the game turns them (`World.applyStructureOrientation`; the game's mesher draws them) | in place of stepped pyramids of whole blocks |
| East-Hollow, Qi's quay and villa, Yan's keep | episode 1's sets, unchanged | returning places |
| Goldport's town houses | hand-built (`sets.js` `house`) | the game's houses are one storey (its village houses; its `cozy_house` an oak cottage); a capital needs two and three storeys along its streets |
| the Gilded Throne Hall, the war room, the treasury, the terrace | hand-built | the story's palace (35 x 27 m inside, 10 m to the ceiling); the game's `castle` is a fortress of four towers, not a throne hall |
| the walls, gates and towers of Goldport and Luvale; Luvale's war hall | hand-built, of the game's blocks | the story's; the game's `castle` has neither a 7 m gate nor a hall against a wall |
| Kestrel's platform and altar; the shaped land of Jura, Longspoon and Kestrel | hand-built (INVENTIONS P-8) | the story's places; the game's biomes round them |

## 6. Contradictions found (to settle in the clips)

1. **Yan's gate is in its south wall.** The story's raiders attack "the north gate" (V.1); episode 1 built Yan's only
   gate in the wall at z -62..-61, which faces +z, south by the world's compass. The viewer reads no compass: the
   raiders come at the gate from the +z side, and the clip's light puts the dawn sun where the story needs it. To
   settle with clip 24.
2. **East-Hollow's hall is 9 x 6 m and 4 m tall** (episode 1): the "towering pile" of scrolls must fit inside with the
   Emperor and the Herald (clip 1).
3. **Haldor's age:** eighteen years pass before chapter V (R10); the story says nothing of his looks then. One look is
   kept until the user asks for an older one.
4. **The donkey and the llama** are the game's, but not yet film beasts of the horse-riding skill (§1.4 and
   `clips/INVENTIONS.md` P-5, P-6).
5. **The ladle** of the chef (II.2) is not an item of the game.
6. **The raid banner:** the game's raid captain wears the ominous banner; the story puts the chief "under his tattered
   raid banner". The cast page shows him without it: the game's banner (`createBannerGeometry`, `src/slab.js`) draws a pole and one plain
   tinted cloth, no pattern, so the ominous banner cannot be drawn; clip 24 carries a banner on a pole beside him (a prop).
7. **The raiders' snow cloaks.** The story has the Mountain Raiders "cloaked as white as the snow" (V.1). On
   2026-12-09 the cloaks came off so the raiders read as the game's pillager and vindicator (the game's mobs first);
   the story's line is to be brought in step (or the cloaks put back) with clip 24. **Decided for clip 24 (2026-12-12, the
   coordinator; the user may overrule): the cloaks are back** on the Raider Chief and on the rank and file, as one layer
   behind one flag (`snowCloak.js`, `SNOW_CLOAK = true`; false takes them off everywhere in one line): a white cape from the
   shoulders down the back and a white fur mantle UNDER the shoulder line (no hood or collar box round the block head, so
   `neckClashes` stays empty); the illager heads and faces stay as the game draws them. The reason is the joke: from the wall
   they must read as moving snow ("Since when does snow run?"); close to, they read as the game's pillagers and vindicators.
   Each raider kind is one template in the crowd kit, so the cloak costs nothing per copy.
   **The raid banner (item 6) is decided:** clip 24 stands a prop banner on a pole beside the Chief (`clips/INVENTIONS.md` I24-2).

**Clip 13 (2026-12-12, III.4 the first drum, battle 0-32; `clips/clip13/timeline.js`).** Film time is battle time. What it leaves for clip 14 at the battle's second 32: everything of the hosts is the record's at 32 (the horse stalled in the mud, x 2..22; 21 riders shot from their saddles and their horses standing; the four break-in horses riderless inside the line at about x -15, z -4..4; the eight of `luFill` standing among them; Qi's foot halted on the wings). In the valley's mud (x 29 down to 7) a horse stands 0.22 m deep (`clip13.js` `mudAt`, `SINK`). **Lucian has closed up to Corin: his horse stands at (-19.6, 0.45), knee to knee with Corin's at his mark (-19.6, 1.7)**, 2.15 m south of the record's mark for him, from this clip's first sight of them (18.4 s) to its end; at 32 Lucian's right wrist is in Corin's left fist, half-way between the two saddles, and they look at each other. **The drumstick is in Corin's rope belt at his left hip, its head up; Lucian's crop is tucked behind his belt** (not in his fist here, so the hand that reaches is empty); Corin's copper sword is upright in his right fist. The command drum is covered. Qi's six drums stop at 10.15 s (the last stroke 10.10); the first drum is three great blows (0.20, 1.05, 1.90 s) and a roll at 150 a minute from 2.5 s, 23 strokes a drummer.

## 7. Named on screen (captions, rule 16)

Before a clip adds a caption, look here: a name in this list is captioned once, in the clip given, and never again in the
episode. A role changes in the lines, not in a second caption (Haldor is named Duke of Qi by the noble's line in clip 8).
Clip 0 is the cold open: no captions there. Text form: 'English  /  中文', a place as `Realm · the place`, a person as
`Name, role`; 2.5-4 s on the first clear shot, never across a subtitle change. When a caption goes in, change its state to
"in film". The audit behind this list: `EP/build-critic/captions-dialogue/AUDIT.md` (2026-12-14).

| Clip | Shot | s | Caption | State |
|---|---|---|---|---|
| 1 | hall | 0.1-2.9 | East-Hollow · the Emperor's hall · 686 BC  /  洛邑 · 天子殿 · 公元前686年 | in film (2026-12-15) |
| 1 | dump, news1 | 3.05-5.95 | The Herald, the Emperor's messenger  /  天子使者 | in film (2026-12-15) |
| 1 | chuFace, chuThree | 13.65-16.15 | Vira of Chu, crowned King  /  维拉 · 楚王 | in film (2026-12-15; chuThree +0.3 s) |
| 1 | seal1 | 17.45-20.45 | Ilian, the Emperor  /  周天子 | in film (2026-12-15) |
| 2 | quay | 0.1-3.25 | Qi · Goldport harbour  /  齐国 · 临淄港 | in film (2026-12-15) |
| 2 | levy1 | 3.35-6.85 | A clerk of Goldport  /  临淄书吏 | not added (a minor role, the lead 2026-12-15) |
| 2 | levy2 | 6.95-10.85 | Florin, Goldport's old harbour lord  /  弗罗林 | in film (2026-12-15) |
| 2 | steps | 22.55-25.25 | Xander, Duke of Qi  /  齐襄公 | in film (2026-12-15) |
| 3 | hall, throne | 0.1-3.0 | Qi · the Gilded Throne Hall, Goldport  /  齐国 · 临淄金殿 | in film (2026-12-15) |
| 3 | bors2 | 13.75-16.35 | Bors, Prince Haldor's guardian  /  鲍叔牙 | in film (2026-12-15) |
| 3 | galen | 16.95-19.35 | Galen, Prince Jasper's chancellor  /  管仲 | in film (2026-12-15) |
| 3 | wylan | 20.45-22.95 | Wylan, the Duke's cousin  /  公孙无知 | in film (2026-12-15; wylan 2.6 s) |
| 3 | captains2 | 23.05-25.75 | Two frontier captains of Qi  /  齐国边将 | not added (a minor role) |
| 4 | bors2 | 6.65-9.4 | Haldor, a prince of Qi, the Duke's younger brother  /  公子小白 | in film (2026-12-15) |
| 4 | galen1 | 10.05-13.05 | Jasper, a prince of Qi, Haldor's elder brother  /  公子纠 | in film (2026-12-15) |
| 6 | courier | 3.05-6.4 | A Goldport courier  /  临淄信使 | not added (a minor role) |
| 6 | drums, luWide | 6.55-9.5 | Luvale · the city gate  /  鲁国 · 城门 | in film (2026-12-15) |
| 6 | esc1 | 12.85-15.85 | Lucian, Duke of Luvale  /  鲁庄公 | in film (2026-12-15; moves here from clip 11) |
| 6 | jWide, hooves | 21.85-24.85 | Jura · the red-clay road  /  莒国 · 赤土峡道 | in film (2026-12-15) |
| 8 | crown | 33.65-36.55 | The eldest of Qi's nobles  /  齐国老臣 | not added (a minor role) |
| 8 | camp (new, 2.4 s, before order) | 41.8-44.3 | Dryford · six days later  /  乾时 · 六日后 | in film (2026-12-15) |
| 9 | chef | 5.45-8.35 | The palace chef  /  御厨 | not added (a minor role) |
| 10 | wide | 0.1-3.35 | Goldport · the war room · spring, 684 BC  /  临淄 · 议事堂 · 公元前684年春 | in film (2026-12-15) |
| 11 | palace | 5.6-9.5 | Luvale · the Duke's palace  /  鲁国 · 公宫 | in film |
| 11 | buckle | 9.7-12.15 | Lucian, Duke of Luvale  /  鲁庄公 | in film, kept as the one repeat: the user praised it, and he is at his own seat five clips later (the lead 2026-12-15) |
| 11 | step | 12.3-14.75 | Corin, a commoner of Luvale  /  曹刿 | in film |
| 12 | wall | 0.1-3.4 | Longspoon · dawn  /  长勺 · 拂晓 | in film (B-33, 2026-12-15) |
| 13 | rank, order | 13.1-15.9 | The captain of Luvale's archers  /  鲁军弓手长 | not added (a minor role) |
| 17 | out | 25.15-27.65 | Sorrel · Qi's ally  /  宋国 · 齐之盟军 | in film (B-33, 2026-12-15; `out` 5.1 s and `ha-again` 0.2 s later, as the audit asks) |
| 17 | hill, rout | 30.55-33.05 | Chariot Hill · Luvale  /  乘丘 · 鲁国 | in film (B-41, 2026-12-16: the new place on its first sight, after the whip-pan from Goldport's gate; no subtitle runs under it) |
| 18 | est | 0.1-2.55 | Goldport · the treasury  /  临淄 · 府库 | not added (optional) |
| 19 | war1 | 0.2-3.6 | Luvale's border · 684–681 BC  /  鲁国边境 · 公元前684—前681年 | in film (B-35, 2026-12-15: the war years, on the first battle) |
| 19 | est | 8.37-11.77 | Kestrel · the peace altar · 681 BC  /  柯 · 盟坛 · 公元前681年 | in film (B-33; B-35: on the first altar wide, after the war years) |
| 20 | lords | (B-36: the old shot is gone; the rulers are the pocket holds below) | The lords of the realms  /  列国诸侯 | dropped (B-36, 2026-12-15: clip 20 is rebuilt; the lords' line-up shot is no more) |
| 20 | fJin | 45.48-48.38 (S.fJin + .05 to + 2.95, over the three holds fJin, fQin, fChu) | Jin · Qin · Chu  /  晋 · 秦 · 楚 | in film (B-36, 2026-12-15: the rulers of the giant realms hearing "every realm under heaven will know Qi is faithless"; clip 21's fJin caption, which repeated these names with "the giant realms" added, was removed 2026-12-16) |
| 20 | gate1 | 72.78-75.88 (S.gate1 + .45 to + 3.55) | Envoys of the smaller realms  /  小国使节 | in film (B-33; B-36, 2026-12-15: rebuilt, each banner in its rider's fist) |
| 21 | fJin (to mk4) | 22.33-25.13 | Jin · Qin · Chu, the giant realms  /  晋 · 秦 · 楚 | moved to clip 20 (2026-12-16, the coordinator: clip 20 shows the three rulers first, under "every realm under heaven will know Qi is faithless", with the caption "Jin · Qin · Chu  /  晋 · 秦 · 楚"; a caption is on first sight, rule 16; clip 21's three flashes stay, uncaptioned, under Galen's "Look at Jin, Qin, and Chu, my lord", and his "They are giants" follows in the same line) |
| 24 | w0 | 0.2-2.85 | Yan · Eighteen years later · 663 BC  /  燕国 · 十八年后 · 公元前663年 | in film (B-33, 2026-12-15: the Chinese added; ys-snow moved to 2.9, E.SN) |
| 24 | sc1 | 2.95-5.95 | A sentry of Yan  /  燕国哨兵 | not added (a minor role) |
| 24 | ar1 | 26.65-29.85 | Aaron, Lord of Yan  /  燕君 | in film (B-33, 2026-12-15) |
| 24 | ct1 | 45.45-47.9 | The Raider Chief, war-leader of the Mountain Raiders  /  山戎首领 | in film (B-33, 2026-12-15) |
| 25 | w1, dr | 0.1-3.0 | Goldport · that winter  /  临淄 · 同年冬 | not added (optional) |

Seen before they are named (captioned where the table says, not on first sight):
- Aaron: clip 1 `toss`, face turned.
- The raiders: clip 1 `raidOver`, a crowd.
- The frontier captains: clip 3 `hall`.
- The eldest noble: clip 5 `nobles` (since B-55 the eldest minister: he calls the guards on Wylan and settles on the race; no noble draws a sword).
- The lords of the realms: clip 10 `lords`, a flash.
- The archers' captain: clip 12 `line`.

Never captioned:
- Luvale's old duke, seen only in the murder flash.
- The three Qi riders' shouts and the crowd roars.
- Anyone who neither speaks nor is named.
