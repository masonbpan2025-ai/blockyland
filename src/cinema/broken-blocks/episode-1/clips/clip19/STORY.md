# Clip 19 of 21 · Ashes · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater19/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **VIII.1-VIII.4** (VIII.1, VIII.2, VIII.3, VIII.4) · about 38 s (estimated from the recordings) · places: ruins, eastroad

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 18 ends with VII.29: Vex-Ahl passes Pell as though the old man were a stone, and the End-Walkers blink away after him.

**After this clip:** clip 20 opens with VIII.5: The Eastern Keep.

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
- **Queen Maren (申后)**. She does not speak.
  - **Who:** the lawful queen, cast aside: dignified, quiet and proud.
  - **Looks:** a gown of deep blue edged in silver.
- **Crown Prince Ilian (太子宜臼, later 周平王)** · voice `princeIlian`.
  - **Who:** Maren's son, a youth: earnest, and young but steady.
  - **Looks:** ivory robes with cobalt.
  - **Arc:** he is disinherited, takes refuge with his grandfather, is crowned in the ruins, and rules a court nobody
    obeys.
- **Commander Bram (布拉姆)** · voice `bram`.
  - **Who:** commander of the Praetorians, thirty years a soldier and the best sword in the Citadel. Honest, steady and
    blunt.
  - **Looks:** taller than his men, a grey-white beard, a scar across his face; red tunic and iron armour; a crimson cape
    and a red crest on his helm.
  - **Holds:** at the siege, a sword and a shield.
  - **In the story:** he is the episode's hero, the one loyal man. He alone fights on when wounded.
- **Lord Mordrek (申侯)** · voice `mordrek`.
  - **Who:** Maren's father, an old lord from the western marches. Cold, shaking rage.
  - **Looks:** grey hair and a robe of ash-grey.
  - **In the story:** he opens the Obsidian Door, and sees too late what he has done.
- **Warlord Ignis (秦襄公), lord of Qin** · voice `ignis`.
  - **Who:** a pillager warlord: clipped, commanding, a ruthless militarist with a face like a shut gate.
  - **Looks:** grey-green skin, charcoal and red, iron pauldrons.
  - **Holds:** a crossbow.
  - **His people:** Legion crossbowmen in charcoal and red, with crossbows; ravagers.
  - **Inside:** he respects only strength and discipline, and he measures every man he meets.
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

**The Hallowed Citadel (镐京).** The imperial city: a city of white marble on a green plain.
- **The walls:** high walls of stone with battlements and corner towers. A moat runs along the south side, with dark
  water and lily pads.
- **The south gate:** the only great gate. Two leaves of oak beams as thick as a man, bound in iron and barred inside
  with a beam of oak. Above it is the gatehouse, with a battlement where the emperor's banner flies.
- **The marble avenue:** runs from the gate due north, between ranks of quartz columns and red-and-gold banners, to the
  forum, a square of polished stone.
- **The throne hall:** north of the forum. A hall of quartz columns. At its end a dais of three steps holds the golden
  throne under a crimson canopy, with an emerald that glows green above it. High windows behind the throne look
  northwest to the mountain of the Great Beacon.
- **The palace:** behind the throne hall.
- **The East Garden:** east of the forum. A round marble fountain, cherry trees, beds of flowers, and a pavilion of
  crimson velvet with a gilded couch.
- **The north postern:** a small door in the north wall. From it a stone path climbs the mountain.

**The Eastern Keep (洛邑; in episode 2, East-Hollow).** Far to the east: a cramped manor of timber and cobble. Its hall
has low beams, small windows, a few candles and a plain wooden throne.

---

## The story of this clip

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

**VIII.1** Dawn over the Hallowed Citadel.
- Smoke rises from blackened marble.
- The gate is a broken arch.
- The avenue is grey with ash, and the banners hang in burnt rags.
- There is no sound but the wind and a last crackle somewhere.

**ON SCREEN** · VIII · Ashes of the Oath · 八 · 誓言之烬

> **AMBIENCE** · wind through ruins; a last crackle of fire; ash stirring

> **MUSIC** · a lament: a single wordless voice over strings

> **NARRATOR** · `n-ruins` · mournful  
> "The grand Hallowed Citadel lay in ruins, its marble halls blackened by fire."  
> 「昔日辉煌的镐京化作一片焦土，大理石殿堂惨遭焚毁。」

**VIII.2** Mordrek walks in through the broken gate with Maren and Ilian.
- Under the arch, Bram lies where he fell, someone has laid his crimson cape over him.
- Mordrek stops and looks round at what his vengeance has done to the city he was born to serve. He will never say it
  aloud, but his face shows it: horror.
- Maren kneels by Bram for a moment.

**VIII.3** In the ruined forum, before the blackened throne dragged out into the open, Ilian kneels.
- Mordrek sets the laurel on his head: blackened, dug out of the ash on the mountain.
- Behind them stand Warlord Ignis and Old George with Tusker, and their armies fill the square. They came now, when
  there was no danger left, only a throne to be filled.
- Maren watches her son with tears she does not wipe away.
- Ignis watches the boy and thinks: *one who will owe us.*

> **NARRATOR** · `n-ilian-crowned` · grave  
> "Amid the wreckage, Mordrek and the lords of Qin and Jin crowned Maren's displaced son, Prince Ilian, as Emperor."  
> 「废墟之上，申侯与秦襄公、晋文侯拥立昔日的废太子宜臼即位，是为周平王。」

> **CROWD** · the few survivors · a thin, ragged cheer

**VIII.4** A short convoy of wagons and a few riders leaves the ruins by the east road. Ilian rides at its head, and
looks back once at the smoke.

> **NARRATOR** · `n-move-east` · resigned  
> "Too close to the raiders in a ruined capital, the young Emperor moved his court far to the east—"  
> 「旧都残破且紧邻犬戎，年轻的平王只得放弃镐京，东迁洛邑——」

> **SFX** · wagon wheels creaking; hooves on a dirt road

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
