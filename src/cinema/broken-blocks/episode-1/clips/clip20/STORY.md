# Clip 20 of 21 · The Eastern Keep · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater20/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **VIII.5-VIII.7** (VIII.5, VIII.6, VIII.7) · about 31 s (estimated from the recordings) · places: keep, realms

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 19 ends with VIII.4: A short convoy of wagons and a few riders leaves the ruins by the east road.

**After this clip:** clip 21 opens with VIII.8: In his blackstone fortress, Warlord Ignis reads the summons by the light of a lava channel.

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
| C9 | weapons | Citadel guards with spears at the oath; Qin soldiers with pikes | Guards carry sword and shield, and bows on the walls. Qin carries crossbows only. | The rule: three ways to fight (horse, bow, sword or axe with shield), and no spears or pikes in any hand. |
| C10 | new silent beats | (none) | II.4 Pell's wish to see the beacon burn; III.5 Maren's exit with Ilian; V.21 the armies leaving; VII.1 and VII.5 Maren and Ilian at the Door; VII.18 Vesper and the emeralds (optional); VII.29 Pell at dawn; VIII.2 Mordrek in the ruins; VIII.7 how each lord treats the summons; VIII.9 Jin's banner tearing in three | They close threads the old film left open (Maren, Ilian, Vesper, Pell, Mordrek). They also set up episode 2 and the split of Jin. None of them adds a spoken line. |
| C13 | the title | the cast page calls him "High King Aurelian" | "Emperor Aurelian" everywhere, as the lines do | One title for one man (GUIDELINE: Emperor, never King). The cast page is renamed with the clips. |

---

## People in this clip

As the movie's `STORY.md` gives them. They look as `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/cast.html` shows them; a look changes only where the story asks for it.

- **Emperor Aurelian (幽王)** · voice `emperor`.
  - **Who:** a young emperor, newly crowned, vain and spoiled. Pompous when he tries to sound royal, petulant otherwise,
    terrified at the end.
  - **Looks:** a toga robe of ivory with a diagonal sash of purple and gold; an ermine mantle; a crimson cape trimmed in
    gold; a gold laurel crown with a green emerald; brown hair and green eyes.
  - **Holds:** a sceptre topped with an emerald; later a cup of cocoa.
  - **Inside:** he is not cruel. He has never once been told no and made to listen, and he wants, more than anything,
    for the one person who will not smile at him to smile.
- **Crown Prince Ilian (太子宜臼, later 周平王)** · voice `princeIlian`.
  - **Who:** Maren's son, a youth: earnest, and young but steady.
  - **Looks:** ivory robes with cobalt.
  - **Arc:** he is disinherited, takes refuge with his grandfather, is crowned in the ruins, and rules a court nobody
    obeys.
- **The herald** · voice `herald`.
  - **Who:** a ringing, theatrical court announcer. He also carries the order up the mountain in V.
  - **Looks:** a red robe edged in gold; brown hair.
- **Warlord Ignis (秦襄公), lord of Qin** · voice `ignis`.
  - **Who:** a pillager warlord: clipped, commanding, a ruthless militarist with a face like a shut gate.
  - **Looks:** grey-green skin, charcoal and red, iron pauldrons.
  - **Holds:** a crossbow.
  - **His people:** Legion crossbowmen in charcoal and red, with crossbows; ravagers.
  - **Inside:** he respects only strength and discipline, and he measures every man he meets.
- **Spymaster Vira (维拉), lord of Chu** · voice `vira`.
  - **Who:** a witch: silky, amused and unhurried, most dangerous when calm. She never forgets.
  - **Looks:** a deep green robe with a teal stripe.
  - **Her people:** bog assassins in slate-dark armour; hooded bog archers in green and brown; boatmen; giant frogs.
- **Lord Florin (弗罗林), lord of Qi** · voice `florin`.
  - **Who:** a round merchant prince: loud, breathless, pompous, easily flustered, and grumpy when tricked.
  - **Three looks:**
    - by day, blue and gold with a teal hat and brown hair;
    - woken by the beacon, a striped linen nightshirt with a collar and horn buttons, and a striped nightcap;
    - the third time, the same nightclothes, riding the game's pig, saddled, with the game's carrot on a stick held out
      over its snout.
  - **His people:** mariners in blue and gold; scholars in white and cyan.
- **Aaron (燕君), lord of Yan** · voice `aaron`.
  - **Who:** a northern captain: laconic, dry, deadpan.
  - **Looks:** dark skin and a navy cloak.
  - **Holds:** a bow.
  - **Rides:** a dire-wolf (the game's wolf, very large, with Yan's collar).
  - **His people:** northern scouts in furs, on wolves.
- **Old George (晋文侯), lord of Jin** · voice `george`.
  - **Who:** a proud old regent, forever exasperated by Tusker.
  - **Looks:** white hair and beard; a purple robe under armour of gold checker; a red cape.
  - **Holds:** a staff with a golden light.
  - **Rides:** a white horse.
- **Tusker-Khan (獠牙汗), lord of Jin beside George** · voice `tusker`.
  - **Who:** a towering piglin: gruff, booming, stubborn, and fond of anything shiny.
  - **Looks:** leather and gold plate, golden tusks, a scar.
  - **Rides:** in the ride, a great hoglin.

---

## Places in this clip

As the movie's `STORY.md` gives them; `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/structure.html` shows them as the sets are built.

**Qin, the Redstone Legion (秦), in the west.** Badlands of terracotta mesas, red sand and channels of lava. A
blackstone fortress with red banners and a parade ground before it.

**Chu, the Bog-Benders (楚), in the southwest.** A mangrove swamp in mist. A stilt fortress of mossy brick, sea lanterns
glowing teal under the water, and cyan banners. A wooden deck over the water with a dock beside it.

**Qi, the Gilded Maritime (齐), in the east.** A port of sandstone arches, piers and a tall lighthouse, with ships under
golden sails. Florin's villa stands above the harbour, with a great canopied bed.

**Yan, the Frost-Iron Vigil (燕), in the northeast.** Snow, spruce and steep peaks. A keep of ice and deepslate with a
rampart over the snowfield.

**Jin, the Grand Citadel (晋), in the north.** Plains. A stone keep with copper battlements, smithies with forges always
lit, and a yard where villagers and piglins work side by side.

**The Eastern Keep (洛邑; in episode 2, East-Hollow).** Far to the east: a cramped manor of timber and cobble. Its hall
is small, with small windows, a few candles and a plain wooden throne (no beams, 2026-12-09, B-59).

---

## The story of this clip

*(The chapter this clip is in; it began in an earlier clip.)*

### Chapter VIII · Ashes of the Oath (about 1½ minutes)

- **Where:**
  - the ruins of the Hallowed Citadel: blackened marble, fallen columns, the broken gate, the forum;
  - the east road;
  - the Eastern Keep's cramped hall;
  - each realm's stronghold again, briefly;
  - at the end, a map of the land.
- **When:** dawn after the fall; days on the road; then the new court, months later.
- **Light:**
  - a grey dawn through smoke over the ruins;
  - plain daylight on the road;
  - small windows and a few candles in the timber hall;
  - each realm in its own light again.
- **Who:**
  - Mordrek, Maren and Ilian;
  - Ignis with his Legion; George and Tusker with Jin's men;
  - a few survivors of the Citadel, and the herald;
  - in the new hall, a handful of courtiers and scribes;
  - the five lords, each at home.
- **Mood:** solemn, grand, foreboding.

**VIII.5** The Eastern Keep.
- A cramped timber hall: small, plain timber, a few candles and a plain wooden throne; no beams over a head. The herald walks in upright through the big door.
*(Changed 2026-12-09, B-59 (`film/README.md`, general guideline 2, "Lay the set out so the paths cannot collide"): the hall has no low beams and the herald walks in upright through a big door; the hall is still "cramped" by its size and its plain timber, not by a beam over a head. Ilian, crowned in VIII.3 with the sooted laurel, wears the same crown in every shot of the hall. His throne is built round his sitting pose. (B-60) Vira's frog turns to face the scroll and the game's own tongue part takes it.)*
- Ilian sits down on it, and it creaks.

> **NARRATOR** · `n-small-palace` · wry contrast after the grand gold palace  
> "Trading a palace of marble and gold for a cramped timber hall barely worthy of a village mayor."  
> 「告别了大理石与黄金筑就的宏伟皇宫，换来的只是一座简陋局促的木石小殿。」

> **SFX** · the wooden throne creaking

**VIII.6** Ilian stands. He is trying hard to sound like an emperor in a hall the size of a barn.
- Scribes seal scrolls with the imperial seal.
- Messengers run out to their horses.

> **ILIAN** · `ilian-summon` · young, earnest, trying hard to sound commanding  
> "Send the imperial seal! Summon the realms to the new capital!"  
> 「传天子诏书！命诸侯前来东都朝见！」

> **SFX** · wax seals pressed; hooves riding out

**VIII.7** The summons arrive, under one narrated line read in two parts.
- **"not one lord obeyed":**
  - **Chu:** Vira reads hers and feeds it to her frog.
  - **Qi:** Florin uses his to wrap a fish at the harbour market.
  - **Yan:** Aaron lets his fall into the snow and walks on.
  - **Jin:** George reads his gravely while Tusker bites the gold seal off the ribbon and chews.
- **"its own gold, its own army, and its own law":**
  - Florin counts gold into his ledger;
  - the Legion drills on its parade ground;
  - in Jin, the Wei wardens, the Zhao rider and the Han smith each stand under a banner of their own colour beside
    Jin's red one.

> **NARRATOR** · `n-no-listen` · flat, a judgement  
> "The scrolls went out—and not one lord obeyed. Every realm kept its own gold, its own army, and its own law."  
> 「诏书传遍天下——却再无一国听令。各诸侯独揽兵权与财赋，再也不将天子放在眼里。」

> **SFX** · the frog's gulp; paper wrapped round a fish; snow; Tusker's crunch on gold

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
