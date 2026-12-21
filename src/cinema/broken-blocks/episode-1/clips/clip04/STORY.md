# Clip 4 of 21 · The oath: the last gifts · STORY

*(in git since 2026-12-04, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater4/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **I.12-I.15** (I.12, I.13, I.14, I.15) · 39.0 s (1170 frames, from the recordings and the planned lengths of the sounds not yet recorded) · places: the throne hall of the Hallowed Citadel, and the marble avenue

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03, with the 3-second pass of the same day), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`).

**Before this clip:** clip 3 ends with I.11: Florin bent double over his dropped chest, his mariners holding him up, and the emperor wincing.

**After this clip:** clip 5 opens with II.1: the Great Beacon at the top of the world, under chapter II's card.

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
| C9 | weapons | Citadel guards with spears at the oath | Guards carry sword and shield; on "you ride to me!" they strike their swords on their shields. | The rule: three ways to fight (horse, bow, sword or axe with shield), and no spears or pikes in any hand. |
| C13 | the title | the cast page calls him "High King Aurelian" | "Emperor Aurelian" everywhere, as the lines do | One title for one man (GUIDELINE: Emperor, never King). |
| C15 | I.12-I.15, the 3-second pass (2026-12-03) | Aaron's walk up the hall in silence; the fists and Ignis's look in silence before the swords; I.15 about 10 s of the lords going down the avenue | Aaron passes the bent Florin; the fists, Ignis's look and Bram's unease play under the oath; I.15 one picture of at most 3 s under George and Tusker's bickering | `film/README.md`, general guideline 13: never more than 3 s without a meaningful sound. |

---

## People in this clip

As the movie's `STORY.md` gives them. They look as `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/cast.html` shows them; a look changes only where the story asks for it.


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
- **Jin's people:** a Wei warden, in red and leather with spiked iron pauldrons and an axe.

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


**I.12 Aaron's gift.** Aaron does not wait for the herald.
- While the mariners are still holding Florin up, Aaron walks past them carrying a silver tray, and speaks as soon as he
  stops. On the tray is a puddle of water and a sliver of ice the size of a thumb.
- In the beat of silence inside his line, the court looks at the puddle. Aaron looks at the emperor.
- A drop runs off the edge of the tray.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): his walk up the hall after Florin's chest made about
4.5 s with no words. He now passes the bent Florin, which is also the joke of not waiting for the herald.)*

> **AARON** · `aaron-gift` · deadpan; a beat of silence before "It was bigger on Tuesday."  
> "Ice from the northern summit. ...It was bigger on Tuesday."  
> 「来自北境之巅的寒冰。……星期二的时候还挺大块的。」

> **SFX** · a single drip onto marble

**I.13 George's gift.**
- Old George steps forward proudly with a velvet cushion and begins his speech.
- He lifts the cushion to present it. It is empty.
- He turns slowly. Beside him, Tusker-Khan is chewing. A glint of gold shows between his tusks, and a crumb of gold falls
  and tinkles on the floor.
- The emperor bursts out laughing.

*(Restored 2026-12-03 to the approved text: under the widened rule (`film/README.md`, general guideline 13) the gulp,
the crumb's tinkle and the court's laughter are meaningful sounds, and the beat passes as written. The laughter runs on
under the emperor's rise in I.14.)*

> **GEORGE** · `george-gift` · proud and formal  
> "Jin brings a crown of pure gold, forged by our finest smiths—"  
> 「晋国献上一顶由我们最好的铁匠锻造的纯金王冠——」

> **GEORGE** · `george-ate` · exasperated, through his teeth  
> "Tusker. Did you eat the tribute again?!"  
> 「獠牙汗！你是不是又把贡品吃了？！」

> **TUSKER** · `tusker-shiny` · a guilty, muffled grunt, like a child caught  
> "...It was shiny."  
> 「……它亮闪闪的嘛。」

> **SFX** · a big gulp; a gold crumb tinkling on marble

> **CROWD** · the court · laughter, led by the emperor's own: his open, delighted "Ha! Ha-ha-ha-ha!", and the front row
> a beat after him, polite, then real

**I.14 The oath.** All of it under the emperor's line; after it, the cheer, which carries into I.15.
- Still laughing, the emperor rises and lifts his sceptre high, enjoying himself enormously.
- On "Five banners, one oath!" the five lords set their fists to their hearts. Ignis does it last, and his eyes stay on
  the old emperor, measuring him.
- At the foot of the dais Bram sees that slow fist, and something in his chest tightens that he cannot name.
- On "you ride to me!" the Praetorians strike their swords on their shields, and the hall cheers.

> **THE OLD EMPEROR** · `k-oath` · booming out the imperial decree of the oath he made (the take recorded in the voice
> `emperor` is kept: B-18)  
> "Five banners, one oath! When the Great Beacon burns, you ride to me!"  
> 「五面旗帜，一个誓言！大烽火台一燃，你们就要赶来护驾！」

> **SFX** · a hundred swords struck on shields: two crisp beats of steel on wood

> **CROWD** · the court and the Praetorians · a great cheer, steady and full: "Hail! Hail the Emperor!", lost in the
> mass (not subtitled); it dies far behind the lords as I.15 begins

> **MUSIC** · the main theme, full

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): the fists and Ignis's measuring look
ran in silence before the swords and the cheer. They now play under the line, on its words, with Ignis's look and
Bram's unease moved here from I.15, and the cheer carries into I.15.)*

**I.15** The lords go down the avenue in the noon sun. One picture of at most 3 s: George and Tusker are still arguing
about the crown, under their own bickering.

> **GEORGE** and **TUSKER** · bickering as they walk, overlapping and indistinct (not subtitled), the same two voices as
> in I.13: George, "A whole crown, Tusker! A whole crown, you gr--", cut off by the cut; Tusker, grunting back under him,
> "Hmph. Was shiny. ...Still hungry."

> **MUSIC** · the theme settles to a single horn under the chapter card

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13). As approved, I.15 was about 10 s of the
lords going down the avenue, and only Vira's humming and George and Tusker's quarrel were heard in it: Ignis's look,
Florin, Aaron and Bram, with chapter II's card after them, ran 3-5 s at a time with no meaningful sound. Only the
quarrel comes back, short and under their own voices (the user left this beat to us: "up to you"). Ignis's look back
and Bram's unease, which V.21 calls back, play under the oath in I.14. Vira humming, Florin's hand on his back and Aaron
looking north are cut, so the walk is one short picture.)*

