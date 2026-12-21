# Clip 14 of 21 · The Obsidian Door · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater14/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **VII.1-VII.5** (VII.1, VII.2, VII.3, VII.4, VII.5) · about 48 s (estimated from the recordings) · places: ash

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 13 ends with VI.5: Another night, and the beacon burns again.

**After this clip:** clip 15 opens with VII.6: Dusk.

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
- **Selene (褒姒)** · voice `consort`.
  - **Who:** the consort who never laughs: cool, deadpan, stately. When she finally laughs it bursts out of her
    helplessly.
  - **Looks:** a plum gown edged in gold; straight black hair falling over her shoulders; a gold diadem with a violet
    gem; violet eyes, red lips, a crimson cape.
  - **Inside:** she was sent to the Citadel as a gift from a small lord's house, the way Florin sends gold. Nothing that
    has happened to her since has been her choice. She has decided that they may have everything of hers except her
    face.
- **Queen Maren (申后)**. She does not speak.
  - **Who:** the lawful queen, cast aside: dignified, quiet and proud.
  - **Looks:** a gown of deep blue edged in silver.
- **Crown Prince Ilian (太子宜臼, later 周平王)** · voice `princeIlian`.
  - **Who:** Maren's son, a youth: earnest, and young but steady.
  - **Looks:** ivory robes with cobalt.
  - **Arc:** he is disinherited, takes refuge with his grandfather, is crowned in the ruins, and rules a court nobody
    obeys.
- **Prince Valen (伯服)**. Selene's son, made heir in Ilian's place: a small, pampered boy in plum and gold. He does
  not speak.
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
- **The Praetorians**, the Citadel's guard.
  - **Looks:** red tunics, iron helms and armour.
  - **Hold:** sword and shield; bows on the walls.
  - **Among them, the young archer of the west wall:** a boy in his first battle, who looses the siege's first arrow.
- **Vex-Ahl, the Harbinger (犬戎王)** · voice `vexAhl`.
  - **Who:** lord of the End-Walkers. Slow and echoing; a voice that commands.
  - **Looks:** a head taller than any man. Sculk-dark skin. Curved horns tipped with cyan light. Cyan eyes with violet
    irises. Ribs that glow cyan through his dark hide. Spiked pauldrons and a long dark cape trimmed teal. Motes of cyan
    and violet light drift round him.
  - **Holds:** a long black blade with a glowing cyan edge.
- **The End-Walkers (犬戎).**
  - **Looks:** tall, thin and black, with long arms and legs and purple eyes.
  - **Hold:** long black swords.
  - **They blink:** they vanish with a flicker of violet and appear a stone's throw away.

---

## Places in this clip

As the movie's `STORY.md` gives them; `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/structure.html` shows them as the sets are built.

---

## The story of this clip

### Chapter VII · The Obsidian Door & The Siege (about 3½ minutes)

#### A · The Door

- **Where:** the Ashen March at the world's edge: the Obsidian Door and Mordrek's camp beside it.
- **When:** dusk, under a bruised sky.
- **Light:**
  - the last red in the west;
  - the violet glow of the crying obsidian and the camp's braziers;
  - then the Door's swirling violet light.
- **Who:**
  - Lord Mordrek;
  - Queen Maren and Prince Ilian, who took refuge with him after they were cast out;
  - then the End-Walkers, the wither cultists, and Vex-Ahl.
- **Mood:** eerie and ominous.

**VII.1** Mordrek's camp in the ash.
- Maren sits by a brazier in her blue gown, grey with dust now. Ilian, older than when he left the Citadel, sits beside
  her.
- A little way off, Mordrek stands alone before the Obsidian Door and stares into its empty frame, in which nothing
  is.
- *A queen of the Citadel,* he thinks, *walked out of her own hall like a servant. My grandson's crown was handed to the
  child of a woman who would not even smile.*

**ON SCREEN** · VII · The Obsidian Door & The Siege · 七 · 黑曜石之门与镐京之围

> **AMBIENCE** · wind over ash; the slow drip of the crying obsidian

> **MUSIC** · low strings; a choir murmuring

> **NARRATOR** · `n-queen` · dark, measured  
> "Outraged by his daughter's disgrace, Queen Maren's father Lord Mordrek swore vengeance at the world's edge."  
> 「因爱女受辱、外孙被废，申后之父申侯在世界尽头立下复仇之誓。」

**VII.2** He turns his face east, toward the far Citadel, and speaks to it. His voice shakes with rage.

> **MORDREK** · `mordrek-oath` · cold, shaking rage  
> "You dishonored my house and stole my grandson's crown. Now let the dark take yours!"  
> 「你羞辱我族、夺我外孙王储之位。现在，让黑暗来收走你的王冠吧！」

**VII.3** He strikes flint and steel inside the obsidian frame.
- A spark, and the Door fills from edge to edge with swirling violet light.
- Out of it, stooping under the lintel, step the End-Walkers, tall and thin and black, their purple eyes opening one by
  one. Behind them come the hooded cultists with their glowing staffs.
- Last of all, a head taller than any of them, comes Vex-Ahl, the Harbinger. Cyan light runs along his horns and his
  ribs, and his long blade trails a cyan edge.

> **SFX** · flint on steel: two sharp strikes; then a rushing, whispering wind as the Door fills, like sand poured over
> stone and many voices breathing at once (steady, no pitch slide, no boom)

> **NARRATOR** · `n-door` · rising to a terrible climax  
> "Allying with the outer Shadow Raiders, he unlocked the Obsidian Door—awakening Vex-Ahl's host!"  
> 「他联合关外犬戎，打开了黑曜石之门——唤醒了犬戎王的大军！」

**VII.4** Vex-Ahl looks east across the land toward the Citadel, as though he can see it from here.

> **VEX-AHL** · `void-take` · slow, echoing, resonant command  
> "The surface crowns have grown soft. Take the Citadel!"  
> 「地表的王冠已经腐朽。踏平镐京！」

> **CROWD** · the End-Walkers · a dry clicking and rasping from a hundred throats

**VII.5** Maren rises from the brazier and draws back with Ilian beside her as the host streams past them toward the east. She
understands now what her father has done, and her face shows it.

Ilian looks at his grandfather, then east, to where his father is. *He had wanted his father to be sorry. He had not
wanted this.*

Mordrek does not turn round.

*(2026-12-07, the user on clip 14, B-34: "In this scene Queen Maren's arm movement is not necessary. Don't let Queen Maren's do arm movement." VII.5 now says she draws back with Ilian beside her; no arm moves.)*

> **MUSIC** · the choir swells, dark

#### B · The Siege

- **Where:**
  - the plain south of the Hallowed Citadel and the moat;
  - the south wall with its battlements, and the corner tower of the west wall;
  - the gatehouse and its battlement, the great oak gate, and the passage under the arch;
  - the marble avenue inside;
  - behind the city, the north postern and the mountain path.
- **When:** the night after the Door opened, from dusk to the small hours.
- **Light:**
  - the moon behind smoke;
  - torches on the walls, fire arrows and falling fire, burning roofs;
  - the purple eyes and violet blink-flashes of the End-Walkers, and Vex-Ahl's cyan glow;
  - from VII.11 on, the white pillar of the Great Beacon on the mountain behind the city.
- **Who:**
  - **The Citadel:** Aurelian and his banner-bearer on the gatehouse; Selene and Valen in the palace; Vesper; Bram; about
    a hundred Praetorians, with sword and shield at the gate and bows on the walls; the young archer on the west wall.
  - **The horde:** hundreds of End-Walkers with long black swords; wither cultists with glowing staffs, hauling the
    ram; Vex-Ahl.
- **Mood:** desperate, heroic, thunderous.
- **The shape of the fight** (the user's rule for battles: hard, not one-sided):
  - the Citadel wins the first round from its walls;
  - the End-Walkers' blinking takes the wall-walk back and makes it a tie;
  - the ram breaks the gate;
  - the shield line holds the passage for a while;
  - Vex-Ahl himself decides it.

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
