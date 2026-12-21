# Clip 3 of 21 · Oath Day: the first gifts · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater3/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **I.8-I.11** (I.8, I.9, I.10, I.11) · 47.8 s (1434 frames, from the recordings) · places: the marble avenue, the forum and the throne hall of the Hallowed Citadel

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 2 ends with I.7: Under the copper battlements of Jin's keep, the forges ring.

**After this clip:** clip 4 opens with I.12: Aaron does not wait for the herald.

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
| C-03a | I.9, the giggle | a plain paragraph ("A courtier giggles and stops"), never heard | a heard block: `> **CROWD** · a courtier · one giggle, cut short` | 2026-12-03, clip 3's build: the 3-second pass counted the giggle as a sound; a plain paragraph is never heard (STORY.md I.9, dated note). |
| C13 | the title | the cast page calls him "High King Aurelian" | "Emperor Aurelian" everywhere, as the lines do | One title for one man (GUIDELINE: Emperor, never King). The cast page is renamed with the clips. |

---

## People in this clip

As the movie's `STORY.md` gives them. They look as `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/cast.html` shows them; a look changes only where the story asks for it.

- **The Old Emperor (宣王)** · voice `emperor` (Gemini 3.8 Flash TTS, Puck: his takes of `k-oath` and the laugh).
  - **Who:** Young Aurelian's father, the emperor of chapter I, late in a reign of decades. He made the Beacon Oath,
    and the five lords renew it with him every Oath Day. A good ruler: wise, just, respected and loved; grave and warm,
    with a kind sternness. His decades of peace are why the beacon has never been lit (Pell, chapter II). He dies
    before III.1.
  - **Looks:** the regalia his son inherits: an ivory toga with a purple-and-gold sash, an ermine mantle, a crimson cape
    trimmed in gold, the gold laurel crown with its green emerald; silver hair and a silver beard, iron-grey brows, a
    lined face, and his son's green eyes.
  - **Holds:** the sceptre topped with an emerald.
  - *(Added 2026-12-04, B-16 to B-19. The user: "there needs to be a small transition at the beginning of clip 6:
    something like, 'the empire has been prosperous for decades, and the emperor passed away. His son Young Aurelian
    took the throne.'" Asked which emperor died, the user chose: the oath emperor was the father. Then: "The emperor in
    clip 1-4 is the old emperor who is Young Aurelian's father. The story line is that the old emperor made the beacon
    oath and ruled the country well." And: "you don't need to change anything for clip 1-4 other than just replace the
    emperor." His son has a voice of his own (B-19).)*
- **Young Aurelian, Emperor Aurelian (幽王)** · voice `young-emperor` (Gemini 3.8 Flash TTS, Achird; new, B-19).
  - **Son of** the Old Emperor, crowned in III.1 when his father dies (B-16). He is not seen in clips 1-4 (B-18).
  - **Who:** a young emperor, newly crowned, vain and spoiled. Pompous when he tries to sound royal, petulant otherwise,
    terrified at the end.
  - **Looks:** a toga robe of ivory with a diagonal sash of purple and gold; an ermine mantle; a crimson cape trimmed in
    gold; a gold laurel crown with a green emerald; brown hair and green eyes.
  - **Holds:** a sceptre topped with an emerald; later a cup of cocoa.
  - **Inside:** he is not cruel. He has never once been told no and made to listen, and he wants, more than anything,
    for the one person who will not smile at him to smile.
- **Lord Vesper, the Pale Chancellor (虢石父)** · voice `vesper`.
  - **Who:** a smooth, whispering schemer.
  - **Looks:** pale skin; an indigo robe trimmed silver-grey; a flat cap with a blue gem; a thin goatee; a gold monocle
    on a chain.
  - **Holds:** a scroll.
  - **Inside:** he believes a laughing emperor is a generous emperor.
- **The court:** courtiers in coloured silks on the steps and the floor of the throne hall.
- **Commander Bram (布拉姆)** · voice `bram`.
  - **Who:** commander of the Praetorians, thirty years a soldier and the best sword in the Citadel. Honest, steady and
    blunt.
  - **Looks:** taller than his men, a grey-white beard, a scar across his face; red tunic and iron armour; a crimson cape
    and a red crest on his helm.
  - **Holds:** at the siege, a sword and a shield.
  - **In the story:** he is the episode's hero, the one loyal man. He alone fights on when wounded.
- **The herald** · voice `herald`.
  - **Who:** a ringing, theatrical court announcer. He also carries the order up the mountain in V.
  - **Looks:** a red robe edged in gold; brown hair.
- **The Praetorians**, the Citadel's guard.
  - **Looks:** red tunics, iron helms and armour.
  - **Hold:** sword and shield; bows on the walls.
  - **Among them, the young archer of the west wall:** a boy in his first battle, who looses the siege's first arrow.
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

### Chapter I · The Hallowed Crown (about 2 minutes)

- **Where:**
  - the land from high above;
  - each of the five realms in turn;
  - the marble avenue, the forum and the throne hall of the Hallowed Citadel.
- **When:** Oath Day, a clear morning at the end of summer. It is an Oath Day late in the Old Emperor's long reign: he made the
  Beacon Oath decades ago, and the lords have renewed it with him every year since.
- **Light:**
  - outside: a high, clear sun, with each realm in its own weather;
  - in the throne hall: sun slanting between the columns and the green glow of the emerald over the throne.
- **Who:**
  - the Old Emperor on his throne, with Vesper at his elbow;
  - the herald;
  - Bram and the Praetorians, drawn up in two lines with sword and shield;
  - courtiers along the steps;
  - the five lords with a few of their people: Ignis with two crossbowmen; Vira with her assassin; Florin with two
    mariners and a chest; Aaron alone; George and Tusker with a Wei warden.
- **Mood:** an epic opening, majestic, with dry comic beats.

**I.8 Oath Day.** The five lords climb the marble avenue. All of it under the narrator's one line: the avenue on "climbed
the marble avenue", the throne on "to swear the Beacon Oath".
- **The avenue:** two ranks of Praetorians line it, swords held upright before their faces and shields on their arms.
  Courtiers in coloured silks crowd the steps of the throne hall, and banners snap overhead.
- **The five lords** walk at the head of the procession, abreast: Vira, Ignis and Florin in front, Aaron and George a
  pace behind them, Tusker at George's side; their people follow behind.
- **The throne hall:** the Old Emperor sits on his golden throne under the crimson canopy, laurel on his head and
  sceptre in his hand, as he has sat on every Oath Day for decades. He looks bored and delighted at once, and he is
  thinking about the feast afterwards.
- **Vesper** stands at his shoulder, smiling at nothing, in the same picture.
- **Bram** stands at the foot of the dais. While the herald calls each lord (I.9-I.11), Bram's eyes go to the armed men
  behind him: he is counting.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the climb, the throne, Vesper and Bram's count were
about 11 s of picture for a 7.3 s line, and ran 3-4 s past it before the herald's knock. Vesper now shares the
emperor's picture, and Bram's count moves under the herald's calls.)*

*(Changed 2026-12-04, clip 3's fix round 01: the line names five lords climbing, and the picture showed one man
ahead of a long file. The five now walk abreast at the head.)*

> **AMBIENCE** · on the avenue, a light wind, the banners snapping overhead, the procession's feet on marble and the
> court murmuring far off; in the throne hall, the court murmuring under the canopy, which falls away under every line,
> and hushes after the giggle until the herald's next call

*(Changed 2026-12-03, clip 3's soundtrack: the sounds as made, each place's sound cut with its picture. 2026-12-04, its
round 01 fix: the hall hushes after the giggle, so the court is heard catching its breath.)*

> **MUSIC** · a processional: horns and stick drums, stately

> **NARRATOR** · `n-oath` · ceremonial  
> "Each year, the five lords climbed the marble avenue to swear the Beacon Oath."  
> 「每年，五国领主都会踏上大理石大道，立下烽火之誓。」

**I.9 Ignis's gift.** The herald strikes his staff on the floor.
- Ignis strides up the hall and gives the shortest bow the court has ever seen. He holds out a heavy crossbow with five
  bolts in its magazine and redstone veins glowing along its stock.
- As he says "Fireproof", a thin curl of smoke rises from the stock. Without looking down, he pinches it out between
  finger and thumb.
- A courtier giggles and stops. *An old man in a laurel,* Ignis thinks, looking at the emperor.

> **SFX** · the herald's staff struck on marble: a clear knock

> **HERALD** · `h-ignis` · ringing, theatrical  
> "Warlord Ignis of the Redstone Legion!"  
> 「秦国，秦襄公到——」

> **IGNIS** · `ignis-gift` · proud and clipped; a tiny dry pause before "Mostly."  
> "A five-bolt Redstone Crossbow, Majesty. Fireproof. ...Mostly."  
> 「陛下，五连发红石重弩。防火的。……大部分时候。」

> **SFX** · a tiny hiss as the ember is pinched out

> **CROWD** · a courtier · **new** · one giggle, high and nervous, cut short (not subtitled): *"Hee-hee!"* (a young lady
> of the court; recorded 2026-12-03, `court-giggle`)

*(Added 2026-12-03, clip 3's build: the 3-second pass counted the courtier's giggle as a sound, but a plain paragraph is
never heard. The giggle is now a heard block, so the stretch from "Mostly" to Vira's call has a sound in it.)*

**I.10 Vira's gift.** The herald announces Vira.
- She glides up the hall, her assassin a step behind her, and holds out a small bottle of something pink that swirls by
  itself.
- When she mentions the assassin, the whole front row of courtiers steps back at once in a ripple of silk.
- The emperor leans away on his throne. Vesper's smile thins.
- Vira enjoys every bit of it.

> **HERALD** · `h-vira` · ringing  
> "Spymaster Vira of the Bog-Benders!"  
> 「楚国密探首领，维拉到——」

> **VIRA** · `vira-gift` · silky and amused  
> "A potion of eternal friendship. My assassin insists you try it."  
> 「一瓶永恒友谊药水。我的刺客强烈建议陛下尝一口。」

> **CROWD** · the court · **new** · a sharp intake of breath, on "assassin": *"Hhh!"* (three of the front row, layered;
> not subtitled; recorded 2026-12-03, `court-gasp-1`-`3`); silk rustling as the front row steps back

**I.11 Florin's gift.** The herald announces Florin.
- Lord Florin bustles in, two mariners puffing behind him with a chest of gold between them. He waves them off, because
  he will present it himself.
- He seizes the chest, lifts it with a great show, and halfway through the line his back gives.
- He freezes, bent, and the chest drops the last inch onto the marble. The mariners hurry to hold him up.

*(Restored 2026-12-03 to the approved text: the chest's knock on the marble is a meaningful sound, and Aaron walks past
the bent Florin (I.12), so the beat passes as written.)*

> **HERALD** · `h-florin` · ringing  
> "Lord Florin of the Gilded Maritime!"  
> 「齐国，弗罗林领主到——」

> **FLORIN** · `florin-gift` · grand at first, then straining and squeaky under the heavy chest  
> "Pure coastal gold, Majesty! The finest—oof—my lumbar!"  
> 「陛下，纯正海岸黄金！最好的——哎哟——我的老腰！」

> **SFX** · the chest landing on marble: a wooden knock and a jingle of coins inside

