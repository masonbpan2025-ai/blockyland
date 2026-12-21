# Clip 12 of 21 · Selene laughs · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater12/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **V.15-V.21** (V.15, V.16, V.17, V.18, V.19, V.20, V.21) · about 45 s (estimated from the recordings) · places: gate

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 11 ends with V.14: The emperor stands up and raises his cup to the armies below.

**After this clip:** clip 13 opens with VI.1: Night.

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
| C3 | `aaron-snow` **changed** (V.19) | "Nine days through snow. For a laugh." | "All night through the snow. For a laugh." | The narrator says the armies rode "all night" and arrived "at dawn", and Florin is still in his nightshirt. Nine days did not fit. |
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
- **Commander Bram (布拉姆)** · voice `bram`.
  - **Who:** commander of the Praetorians, thirty years a soldier and the best sword in the Citadel. Honest, steady and
    blunt.
  - **Looks:** taller than his men, a grey-white beard, a scar across his face; red tunic and iron armour; a crimson cape
    and a red crest on his helm.
  - **Holds:** at the siege, a sword and a shield.
  - **In the story:** he is the episode's hero, the one loyal man. He alone fights on when wounded.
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

---

## The story of this clip

*(The chapter this clip is in; it began in an earlier clip.)*

### Chapter V · The False Flame (about 2½ minutes)

- **Where:**
  - the mountain path and the summit;
  - each realm's stronghold;
  - the roads through badlands, swamp, sea and snow;
  - at dawn, the plain and the moat before the Citadel's south gate.
- **When:** that night, from moonrise to dawn.
- **Light:**
  - the moon, the herald's torch and Pell's lantern;
  - then the beacon's fire and its white-gold pillar of light;
  - in each realm its own light: lava in Qin, sea lanterns in Chu, the lighthouse in Qi, snow under the moon in Yan,
    forges in Jin;
  - the armies' torches on the roads;
  - dawn's low gold at the Citadel.
- **Who:**
  - the herald and Pell;
  - each lord and his people;
  - at dawn, all five armies; Aurelian and Selene on the gatehouse with Vesper; Bram on the wall.
- **Mood:** a tense, luminous night, then urgent, epic slapstick, then icy fury.

**V.15** Pandemonium, under one narrated line.
- **The wolves and the piglins:** the five armies mill about in confusion. Yan's wolves catch the scent of Jin's piglins
  and give chase, and the piglins run in a squealing circle.
- **The ravager and the frog:** a Qin ravager, backing away from a wolf, sits down on a giant frog of Chu and flattens
  it. The frog peels itself up off the ground, dazed, and croaks.
- **Florin:** backing away from a wolf, he teeters on the edge of the moat, windmills his arms, and falls in headfirst.

> **NARRATOR** · `n-chaos` · gathering comic speed  
> "Pandemonium broke loose. Wolves chased piglins, a ravager flattened a frog, and Lord Florin tumbled headfirst into
> the moat!"  
> 「城门前彻底乱成一锅粥：雪狼追着猪灵满场跑，劫掠兽一脚踩扁了大青蛙，弗罗林领主一头栽进了护城河！」

> **SFX** · wolves barking; piglins squealing; a soft heavy squash and a dazed croak; a big splash

> **CROWD** · the armies · confused shouting

**V.16** On the battlement, Selene breaks for the first time.
- A snort escapes her, then another, and then she is laughing helplessly, bent over the parapet with tears in her eyes.
- It is not the emperor's joke she is laughing at. It is the mighty lords of the world in the mud, a merchant prince in
  a moat, and all the power that had moved her about like a chest of gold, tumbling over its own feet. *For one moment
  none of them owns me. They are all exactly as foolish as I always thought.*

> **SELENE** · `s-laugh` · a surprised snort bursting into helpless bright laughter  
> "Pff... hahahaha!"  
> 「噗……哈哈哈哈！」

**V.17** The emperor whoops and points at Vesper. Vesper bows low, monocle gleaming. Servants carry out a chest
brimming with emeralds and set it at his feet. The prize goes to the man who had the idea.

> **AURELIAN** · `k-laughed` · triumphant  
> "She laughed! Chancellor Vesper, pay the thousand emeralds!"  
> 「她笑了！虢石父，把那一千颗绿宝石拿来！」

> **SFX** · the chest set down: a rich rattle of gems

**V.18** Below, the lords' faces. Ignis stands very still with his crossbowmen behind him.

> **IGNIS** · `ignis-cold` · ice-cold fury through clenched teeth  
> "He lit the war beacon... for a joke."  
> 「他点燃战火……就为了博她一笑。」

**V.19** Aaron sits on his panting wolf with snow still melting on his shoulders.

> **AARON** · `aaron-snow` **changed** · flat, exhausted  
> "All night through the snow. For a laugh."  
> 「冒着风雪跑了一整夜。就为了一个笑话。」

**V.20** Vira sits in her boat at the edge of the moat, smiling, but her eyes are cold.

> **VIRA** · `vira-remember` · quiet, silky menace  
> "I will remember this."  
> 「这笔账，我记下了。」

**V.21** The five armies turn and leave by the five roads.
- Florin climbs out of the moat, dripping, and squelches after his men in his one shoe.
- On the gatehouse the emperor is still laughing.
- Selene's laughter has already stopped. She watches the armies' backs with a face no one can read.
- On the wall, Bram watches them go, and the thing in his chest that he could not name has a name now.

> **MUSIC** · the main theme in a minor key, slow

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
