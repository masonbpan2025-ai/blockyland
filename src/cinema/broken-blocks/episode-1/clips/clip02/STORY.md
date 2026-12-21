# Clip 2 of 21 · Chu, Qi, Yan and Jin · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater2/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **I.4-I.7** (I.4, I.5, I.6, I.7) · about 29 s (28.93 s as planned from the recordings; under 30 s because the story's break is after I.7: I.8 moves to the Citadel, and the clips tile the movie, NOTES B-08) · places: chu, qi, yan, jin

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (rewritten
2026-12-03 for clip 2's build, after the 3-second pass), with what is needed beside them (the marks, the chapter's
setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code:
`ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is
changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 1 ends with I.3: the few nearest men of the Legion with their crossbows raised against the
sky, 1.36 s after the narrator's line (its silent end). Clip 2 starts exactly there: its first frame is Chu, and its
first line starts 0.60 s in (CONTINUITY §6.1), so the stretch without a meaningful sound across the cut is 1.96 s
(film/README.md guideline 13).

**After this clip:** clip 3 opens with I.8: The five lords climb the marble avenue. Clip 2 ends on George and Tusker
arguing, about 1.1 s after Tusker's snort.

---

## How to read the marks

**Plain paragraphs are never heard.** They describe what is seen: the place, the light, the people, what they do and
how they move.

***Italics inside a paragraph* are a character's thoughts.** They are never spoken and never voiced. The face and the
body must show them.

**Everything inside a quote block (`>`) is heard, and needs audio.** Each block starts with its kind in capitals:

| Mark | What it is | Made by |
| --- | --- | --- |
| `> **NARRATOR** · id · delivery` | the narrator's words, then the English line and the Chinese subtitle | the voice model, narrator's voice (`narrator`) |
| `> **AURELIAN** · id · delivery` (any character's name) | a character speaking, then the English line and the Chinese subtitle | the voice model, that character's voice (ids under "People") |
| `> **BRAM** · *no words* · ...` | a character's sound without words: a cry, a gasp, a laugh, effort | the voice model, that character's voice |
| `> **CROWD** · who · ...` | many voices at once (a court murmuring, an army roaring), or a shout from an unnamed soldier, with its words in quotes when it has any | an audio model, as group voices; shouts are not subtitled |
| `> **SFX** · ...` | one sound tied to one action on screen (a gate bursting, a splash, a blade on a shield) | an audio model |
| `> **AMBIENCE** · ...` | the steady sound of a place under a scene (wind, a fountain, a swamp at night) | an audio model, looped under the scene |
| `> **MUSIC** · ...` | the score for the stretch that follows | the score |

**ON SCREEN** marks text shown on the picture, such as a title or a chapter card. It is not heard.

**Ids.** Every spoken line keeps the id it had in the old episode (`n-open`, `ignis-gift`). **changed** after an id
means the words differ from the old recording, so it must be voiced again. **new** means there was no such line
before.

**Beats.** Every beat is numbered (P.1, I.1, I.2 ...) so the annotated story can cite it. One line read across several
beats is marked "continues".

**Sound rules** (`outputs/broken-blocks/GUIDELINE.md`, "Sound"):
- It sounds like a historical epic, never a video game. The game's own sounds are never used.
- No synth tones that slide in pitch, no low boom or rumble under a blow or a fall, and no ringing low drum note.
- Every impact is a real material: steel on steel, wood cracking, leather, mail, stone, water.
- A grunt or a cry is breath, not a tone. An army's roar is many voices, steady in pitch.
- The music is strings, horns, a wordless choir and plucked strings. The drums are mostly stick and hide.

**Subtitles.** Every spoken line is subtitled in English, with the Chinese below it. In Chinese the historical names are
used: 幽王, 褒姒, 虢石父, 申后, 申侯, 宜臼, 伯服, 秦襄公, 晋文侯, 犬戎, 镐京, 骊山, 洛邑.


---

## The changes from the old episode that touch this clip

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| C9 | weapons | spears and pikes in many hands | No spear, pike or trident in any hand: the bog boatmen row, the scouts ride with both fists on the reins, the Zhao rider walks his horse. | The rule: three ways to fight (horse, bow, sword or axe with shield), and no spears or pikes in any hand. |

### Changed for this clip's build (2026-12-03, in the movie's `STORY.md` first)

| Beat | Was | Now | Why |
| --- | --- | --- | --- |
| I.4 | Vira tosses a scrap, the frog catches it, she smiles; archers glide past | Vira's host rows out; on her deck with two archers she sends the last boats out; the frog sits at the side | the user's review of clip 2, 2026-12-03: "show Chu's army, not Vera feeding the frog. The frog should be just like decoration sitting on the side" |
| I.5 | mariners "roll chests down the gangplanks"; scholars "on the steps behind him" | mariners carry chests down a gangplank; the scholars argue in the arcade behind him; Florin lays the coin on its stack | Qi's quay has no steps (W-5), and its arcade stands right behind the table; a chest is carried, not rolled; the coin's click closes his business with a sound |
| I.6 | the dire-wolf "sits beside him"; "a real wolf's howl, far off" | it stands beside him; a wolf of the file howls as it sets out | the film's wolf has no sitting pose yet, and standing it turns its head after the scouts; the howl belongs to the scouts' setting out (the user's rule on animal sounds, NOTES B-08) |
| I.7 | "under the same red banner" | "under the same purple banner"; George's huff and Tusker's snort after the line (no words, new) | Jin's banner is purple in clip 1 (approved) and in the world (W-7, U-21); the quarrel is heard, so the clip ends within about a second of a meaningful sound |

---

## People in this clip

As the movie's `STORY.md` gives them. They look as `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/cast.html` shows them; a look changes only where the story asks for it.

- **Spymaster Vira (维拉), lord of Chu** · voice `vira` (no line in this clip).
  - **Who:** a witch: silky, amused and unhurried, most dangerous when calm. She never forgets.
  - **Looks:** a deep green robe with a teal stripe.
  - **Her people:** bog assassins in slate-dark armour; hooded bog archers in green and brown; boatmen; giant frogs.
- **Lord Florin (弗罗林), lord of Qi** · voice `florin` (no line in this clip).
  - **Who:** a round merchant prince: loud, breathless, pompous, easily flustered, and grumpy when tricked.
  - **Looks (by day):** blue and gold with a teal hat and brown hair.
  - **His people:** mariners in blue and gold; scholars in white and cyan.
- **Aaron (燕君), lord of Yan** · voice `aaron` (no line in this clip).
  - **Who:** a northern captain: laconic, dry, deadpan.
  - **Looks:** dark skin and a navy cloak. **Holds:** a bow.
  - **His beast:** a dire-wolf (the game's wolf, very large, with Yan's collar).
  - **His people:** northern scouts in furs, on wolves.
- **Old George (晋文侯), lord of Jin** · voice `george` (a huff, no words, new).
  - **Who:** a proud old regent, forever exasperated by Tusker.
  - **Looks:** white hair and beard; a purple robe under armour of gold checker; a red cape. **Holds:** a staff with a golden light.
- **Tusker-Khan (獠牙汗), lord of Jin beside George** · voice `tusker` (a snort, no words, new).
  - **Who:** a towering piglin: gruff, booming, stubborn, and fond of anything shiny.
  - **Looks:** leather and gold plate, golden tusks, a scar.
- **Jin's people:** villagers and piglins side by side; the Wei wardens with their axes, the Zhao rider on his horse,
  the Han smith at his anvil.

---

## Places in this clip

As the movie's `STORY.md` gives them; `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/structure.html` shows them as the sets are built. Each realm is its own country, far from the others and from the Citadel: nothing of one is seen from another (CONTINUITY §3.0).

**Chu, the Bog-Benders (楚), in the southwest.** A mangrove swamp in mist. A stilt fortress of mossy brick, sea lanterns
glowing teal under the water, and cyan banners. A wooden deck over the water with a dock beside it.

**Qi, the Gilded Maritime (齐), in the east.** A port of sandstone arches, piers and a tall lighthouse, with ships under
golden sails.

**Yan, the Frost-Iron Vigil (燕), in the northeast.** Snow, spruce and steep peaks. A keep of ice and deepslate with a
rampart over the snowfield.

**Jin, the Grand Citadel (晋), in the north.** Plains. A stone keep with copper battlements, smithies with forges always
lit, and a yard where villagers and piglins work side by side.

---

## The story of this clip

*(The chapter this clip is in; it began in clip 1.)*

### Chapter I · The Hallowed Crown

- **Where:** each of the five realms in turn (this clip: Chu, Qi, Yan, Jin).
- **When:** Oath Day, a clear morning at the end of summer.
- **Light:** a high, clear sun, with each realm in its own weather.
- **Mood:** an epic opening, majestic, with dry comic beats.

**I.4 Chu.** Mist hangs over the mangroves, and sea lanterns glow teal beneath the black water. All of it under the
narrator's one line, which starts on the cut from Qin.
- Her Bog-Benders row out across the black water past her stilt fortress: a fleet of long boats, fourteen of them in
  four lanes, hooded archers in each, some standing with their bows, a boatman at the oars, Chu's teal banner on some
  prows. More of her hooded archers stand drawn up in ranks on the bank and on her deck.
- On her deck over the water stands Spymaster Vira, stern, two of her archers a step behind her and the ranks of her
  archers behind them. She points out over the water: the ranks raise their bows, and the last two boats push off from
  under the deck.
- Her giant frog sits at the side of the deck, still, looking out over the water.
- In the shadow of a pillar stands her assassin, so still he might be part of the deck.
- A boat comes on low over the water: its archer at the bow, the boatman pulling behind him.

> **AMBIENCE** · a swamp: frogs croaking, water dripping from roots; oars dipping and pulling

> **NARRATOR** · `n-five-chu` · softer, as if lowering the voice  
> "In the misty southern marshes, Spymaster Vira and her Bog-Benders."  
> 「南方迷雾沼泽，是楚国——密探首领维拉和她的沼泽术士。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): clip 1 ends I.3 on 2.5 s without words, so the line
starts within half a second of the cut, and the frog, the boats and the assassin play under it.)*

*(Changed 2026-12-03, the user's review of clip 2: "show Chu's army, not Vera feeding the frog. The frog should be just
like decoration sitting on the side." The line names Vira and her Bog-Benders, so the picture shows both: the host rowing
out (the big view), Vira on her deck sending the last boats out, then a few of them in a boat. The frog no longer takes
the scrap; it sits at the side of her deck, and its tongue's sounds are gone. "Insects" is dropped from the ambience:
the swamp's recording has none (clip 2's first critic review, A-06).)*

*(Changed 2026-12-03, the lead's look at the first fix: six two-man boats read as a patrol, not an army, and the water as a
pale floor. Now the host is many: a fleet of fourteen boats and ranks of archers on the bank and the deck, seen first in
one moving view of the whole host and then behind Vira, where her order raises their bows. The mist hangs in the air
between the trees (the marsh's haze), not on the water, so the water stays black and the lanterns glow in it.)*

**I.5 Qi.** Golden sails crowd the harbour under the lighthouse, and mariners in blue and gold carry chests down a
gangplank. All of it under the narrator's one line.
- At a table on the quay sits Lord Florin, round and splendid in blue and gold and a teal hat, counting coins into a
  ledger. In the arcade behind him, in the same picture, two scholars in white and cyan argue over a chart.
- He stops, frowns at one coin, bites it, and nods on "the Merchant Lords of Qi", then lays the coin on its stack.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): about 8 s of business ran under a 4.4 s line. The
scholars are now behind Florin rather than in their own shot, and his bite lands on the line's last words.)*

*(Changed 2026-12-03, clip 2's build: Qi's quay has no steps (CONTINUITY W-5); its arcade of sandstone pillars stands
right behind the table, so the scholars argue in its arch. A chest is carried, not rolled. The coin's click on its stack
ends Florin's business with a sound of its own.)*

> **AMBIENCE** · gulls; waves slapping stone; rigging creaking

> **SFX** · coins clinking into a stack; his teeth on the gold; the coin laid on its stack

*(Changed 2026-12-03, clip 2's first fix: the quill rests in his hand on the ledger while he counts, so its scratching
is not heard; nothing on screen made it (the critic's A-07).)*

> **NARRATOR** · `n-five-qi` · brighter, a touch amused  
> "On the gilded coast, the Merchant Lords of Qi."  
> 「东方金色海岸，是齐国的商贾领主。」

**I.6 Yan.** Snow blows over the deepslate rampart of the ice keep. All of it under the narrator's one line.
- Aaron stands on it in his navy cloak with his bow, and a dire-wolf as big as a horse stands beside him.
- Below, the gate opens and a file of scouts in furs rides out on wolves into the white. The lead's wolf, out first,
  stops, lifts its head and howls, and sets off after it; the file follows.
- Aaron watches them go, and the snow takes them as the line ends. He has not moved.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the watch "until the snow takes them" ran about 3 s
past a 4.6 s line. It now ends with the line, with at most a second's hold.)*

*(Changed 2026-12-03, clip 2's build: the dire-wolf stands. The film's wolf (the game's, at 2.4 of its size) has no
sitting pose yet, and standing it can turn its head after the scouts. The howl is a scouts' wolf as the file sets out:
the Vigil's riders leaving, not a sound of the place (the user's rule on animal sounds, NOTES B-08).)*

*(Changed 2026-12-03, clip 2's first fix: the howl's wolf holds its head up for most of a second, so the howl is seen
while it is heard, and sets off after it (the critic's F-05).)*

> **AMBIENCE** · wind over snow; the hiss of blown snow

> **SFX** · a wolf of the file howls as it sets out; wolves' paws breaking crusted snow

> **NARRATOR** · `n-five-yan` · cold and spare  
> "On the frozen peaks, the Frost-Iron Vigil."  
> 「北方冰封雪峰，是燕国的霜铁守望。」

**I.7 Jin.** Under the copper battlements of Jin's keep, the forges ring.
- Villagers and piglins work side by side: a villager pumps the bellows while a piglin brute carries ingots.
- In the yard, the Wei wardens drill with their axes, the Zhao rider walks his horse in a circle, and the Han smith
  hammers at his anvil. All three are under the same purple banner.
- At the top of the steps, Old George and Tusker-Khan stand side by side, pointing in opposite directions, arguing. As
  the line ends, George huffs and Tusker snorts back.

*(Changed 2026-12-03, clip 2's build: Jin's banner is purple, as clip 1 (approved) and the world fly it (CONTINUITY
8.3 #12, W-7; U-21 still asks the user). The argument is heard after the line, without words: George's huff and
Tusker's snort, so the quarrel is a sound and the clip ends within about a second of it.)*

> **AMBIENCE** · a low wind; the forges ringing far off; in the yard the smith's hammer on his anvil, the wardens' axes
> chopping in time, a horse walking, the banner cracking; at the smithy door the hearth's fire and the bellows

*(Changed 2026-12-03, clip 2's soundtrack: the sounds as made. No piglin grunt and no whinny: the brute carries his
ingots in silence and the horse walks its circle calmly.)*

> **NARRATOR** · `n-five-jin` · warm, sturdy  
> "And in the north, the stout citadel of Jin, where villager and piglin stood beneath one banner."  
> 「还有北境巨垒晋国——村民与猪灵共立一面战旗之下。」

> **GEORGE** · *no words* · **new** · an old man's indignant huff through the nose, after the line: *"Hmph!"* (he will
> not hear of it; not subtitled; recorded 2026-12-03, `george-huff`)

> **TUSKER** · *no words* · **new** · a piglin's wet snort back at him through the snout, half a second later:
> *"Snrrk!"* (nor will he; not subtitled; recorded 2026-12-03, `tusker-snort-3`)

