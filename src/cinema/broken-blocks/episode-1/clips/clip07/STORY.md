# Clip 7 of 21 · The consort who never laughed · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater7/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **III.5-III.9** (III.5, III.6, III.7, III.8, III.9) · about 41 s (estimated from the recordings) · places: hall, garden

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 6 ends with III.4: The garden gate opens, and a procession comes in.

**After this clip:** clip 8 opens with IV.1: The emperor slumps on his throne, chin on his fist.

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
- **The Praetorians**, the Citadel's guard.
  - **Looks:** red tunics, iron helms and armour.
  - **Hold:** sword and shield; bows on the walls.
  - **Among them, the young archer of the west wall:** a boy in his first battle, who looses the siege's first arrow.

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

### Chapter III · The Consort Who Never Laughed (about 1½ minutes)

- **Where:** the East Garden of the Citadel (III.1-III.4, III.7-III.9) and the throne hall (III.5-III.6).
- **When:** the seasons after Oath Day. Selene comes in spring, and III.6 is some years later: Valen is a small boy by
  then.
- **Light:** warm afternoon sun through cherry blossom in the garden; tall bright columns of light in the throne hall.
- **Who:**
  - Aurelian, the courtiers, the jester, Vesper, Bram and the Praetorians;
  - Selene and her attendants;
  - Maren and Ilian;
  - Valen;
  - a slime.
- **Mood:** comic and lazy on top, with a cold current underneath.

**III.5** The throne hall. Under the narrator's one line, in its order; at most a second before it and a second and a
half after it.
- Queen Maren stands before the dais in deep blue and silver, with Crown Prince Ilian at her side. The emperor, on the
  throne, will not look at her. He gestures, and the Praetorians step aside from the great doors.
- On "cast out his lawful Queen Maren": Maren lifts the queen's circlet from her head and sets it on the lowest step.
- On "disinherited their son": she takes her son's hand and walks the length of the hall without looking back, seen in
  one long picture. Ilian looks back once, at his father.
- On "Crown Prince Ilian": at the doors, Bram lowers his eyes; from her seat beside the throne, Selene watches them go.
  Nothing shows on her face.
- *My father will hear of this,* Maren thinks, and is frightened of the thought.
- The great doors close behind them as the line ends.

> **SFX** · Ilian’s sleeve rustles in his grip and the guards’ shoes scrape the stone as they step aside. Maren’s cuffs brush against her circlet as she lifts it, and the silver rings when it touches the marble.

> **NARRATOR** · `n-cast-aside` · grave  
> "To win her heart, Aurelian cast out his lawful Queen Maren and disinherited their son, Crown Prince Ilian."  
> 「为了讨好她，幽王竟废黜了申后，又废掉了亲生的太子宜臼。」

> **SFX** · Maren and Ilian’s steps on the stone. At the great doors, iron hinges creak, oak meets with a heavy knock, and the bar clacks into its brackets.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the scene was about 18 s of picture for a 10 s line,
with some 3 s before it and 5 s after it. Each part now plays on the words that name it, and the walk is one picture.)*

**III.6** Some years later, in the same hall.
- The emperor stands on the dais holding up a small boy in plum and gold, Prince Valen, for the court to see. He
  speaks at once.
- Selene stands beside him, and the circlet Maren left on the step is on her head now.
- The court applauds, dutifully, on the line's last words.
- The emperor turns to Selene, beaming and waiting. She does not smile. At most a second and a half, and then the
  garden (III.7).

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the applause, his turn and her unsmiling face ran
about 3.5 s after the line, and the garden's couch another 2 s before the next. The applause now starts under the
line.)*

> **AURELIAN** · `k-new-heir` · smug, theatrical, flaunting his new favourites to the court  
> "Selene is Empress now! And our young son Valen shall wear the laurel!"  
> 「从今以后，褒姒便是王后！我与她的儿子伯服才是新太子！」

> **CROWD** · the court · dutiful applause; one or two cheers that trail off

**III.7** Back in the garden. The emperor sprawls on his couch under the velvet pavilion with Selene beside him,
unsmiling. He has tried jewels, poems and a white peacock: they lie and stand about the couch in the same picture, not
in shots of their own. He throws up his hands on "Still nothing?".

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the gifts he has tried are seen under his line, so
the picture before it is at most a second.)*

> **AURELIAN** · `k-thousand` · exasperated, then grandly reckless  
> "Still nothing? Fine! A thousand emeralds to whoever makes her laugh!"  
> 「还不笑？行！谁能逗她一笑，赏一千颗绿宝石！」

> **SFX** · the white peacock fans its tail with a dry feather rustle and taps its feet against the stone.

> **CROWD** · the courtiers · a gasp, then an excited murmur

**III.8** The court tries, and one narrated line runs over all three attempts.
- **The jester:** he juggles on the rim of the fountain, slips, and tumbles backward into it with a great splash.
- **The slime:** he climbs out dripping, and a big green slime bounces across the lawn and lands on him. He is
  flattened beneath it, his legs waving.
- **The emperor:** at last, desperate, he dances himself: an absurd, flapping toga dance, all elbows.
- The courtiers laugh loudly and nervously, watching Selene the whole time.

> **NARRATOR** · `n-montage` · building comic rhythm, one beat for each attempt  
> "The jester tumbled into the fountain. A slime squashed the jester flat. Even the Emperor danced..."  
> 「小丑栽进了喷泉；史莱姆把小丑压成了饼；连皇帝自己都跳起了舞……」

> **SFX** · the jester’s shoe skids and he lands in the fountain with a big splash. The slime’s hops slap the grass before it lands on him with a wet squelch. The emperor’s sandals slap the marble.

> **CROWD** · the courtiers · forced laughter after each attempt

**III.9** Selene has watched all of it. She speaks while the emperor's dance is still going, at most a second and a half
after the narrator's last word.
- Silence falls, and there is only the fountain.
- The emperor catches himself in the middle of a pose, one leg in the air. His knee and one arm start to lower before the cut.
- Under the slime, the jester stops waving.
- The frozen silence is held for at most 2 s, and the cut to the night hall (IV.1) comes before it ends.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the silence after "Not funny" and IV.1's opening
picture ran about 6 s with no words. The silence is the joke, so it keeps its 2 s, and IV.1 starts on Vesper's first
word.)*

> **SELENE** · `s-not-funny` · completely flat, icy, unimpressed  
> "...Not funny."  
> 「……不好笑。」

> **AMBIENCE** · only the fountain's trickle

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
