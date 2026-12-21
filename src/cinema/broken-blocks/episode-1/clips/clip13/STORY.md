# Clip 13 of 21 · Again, and again · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater13/`.)*

*The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* · beats **VI.1-VI.5** (VI.1, VI.2, VI.3, VI.4, VI.5) · about 41 s (estimated from the recordings) · places: peak, gate

This is the clip's own plain story: its beats copied word for word from the movie's `../../STORY.md` (approved by the user, 2026-12-03), with what is needed beside them (the marks, the chapter's setting, the people and places in it, the changes that touch it). It says nothing about cameras, skills or code: `ANNOTATED_STORY.md`, written next from this file, does (`film/guides/CREATE_ANNOTATED_STORY.md`). If a beat here is changed, the movie's `STORY.md` is changed with it.

**Before this clip:** clip 12 ends with V.21: The five armies turn and leave by the five roads.

**After this clip:** clip 14 opens with VII.1: Mordrek's camp in the ash.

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
- **Old Pell (老佩尔)** · voice `pell`.
  - **Who:** keeper of the Great Beacon for forty years. Warm and gravelly; comically eager to light it once; wise and
    sad at the end.
  - **Looks:** grey hair, an old face, a leather apron.
  - **Holds:** a polishing cloth.
  - **In the story:** he is the story's conscience.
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

**The Great Beacon (骊山烽火台).** It stands on the summit of the mountain northwest of the Citadel, an hour's climb up a
switchback path of stone.
- **The tower:** a square tower of stone. Its top is a stepped base of iron blocks, and on it sits the beacon: a block
  of clear glass round a pale crystal heart.
- **When it is lit:** a basin of fire blazes round it, and a pillar of white-gold light shoots straight up into the sky.
  It can be seen from every realm.
- **Pell's hut:** beside the tower, a small hut of cobble and spruce with one lantern, a bench and a shelf of polishing
  cloths.
- **The chain of towers:** smaller stone beacon towers stand on the hills between the summit and each realm. Each has a
  beacon on an iron base, and each lights when it sees the one before it.

---

## The story of this clip

### Chapter VI · Again, and Again (about 45 seconds)

- **Where:** the summit and the beacon; the plain, the roads and the moat before the south gate.
- **When:** three more nights and the mornings after them, weeks apart. The last morning is grey.
- **Light:** the beacon's fire at night. The dawns grow greyer each time: gold, then pale, then overcast.
- **Who:**
  - Aurelian, Selene and Vesper on the gatehouse;
  - Pell on the summit;
  - the second time, Florin with his mariners, and George and Tusker with Jin;
  - the third time, Florin alone on his pig.
- **Mood:** weary comedy that turns sour.

**VI.1** Night. On the summit, Pell lights the beacon a second time. There is no joy in his face now: he does it
slowly, lips pressed tight, and the beams leap out again.

**ON SCREEN** · VI · Again, and Again · 六 · 一而再，再而三

> **SFX** · the fire catching (as in V.3, shorter)

> **NARRATOR** · `n-again` · weary  
> "To hear Selene laugh again, Aurelian lit the beacon a second time, and a third."  
> 「为了再听褒姒笑一声，幽王第二次、第三次点燃了烽火。」

**VI.2** The second dawn.
- Only half the plain fills: Florin's mariners, and George and Tusker with the men of Jin. Ignis's road, Vira's road and
  Aaron's road stay empty.
- On the gatehouse, the emperor laughs and raises his cup. Selene gives only a thin smile, already bored.

> **NARRATOR** · `n-fewer` · wry, slowing at "only Florin" (the line continues over VI.3)  
> "The second time, half the lords came. The third time... only Florin, riding a pig."  
> 「第二次，只来了一半领主。第三次……只有弗罗林骑着一头小猪赶来。」

**VI.3** The third dawn, grey and empty. Down the empty road comes one rider: Lord Florin, in his nightshirt and nightcap
again, on a saddled pig. He holds a carrot on a stick out over its snout to make it go. The pig trots after the carrot
with great dignity.

> **SFX** · the pig's trotters on the road; contented grunts

**VI.4** Florin lets the carrot drop, and the pig stops under the gate. He looks up.
- On the gatehouse stand the emperor with his cup and Vesper with the pot. Selene has not even come out.
- The emperor raises his cup to him, a little uncertainly.
- Florin's face goes through disbelief and into fury. He swings the carrot to the other side, the pig turns round after
  it, and he trots away without looking back.

> **FLORIN** · `florin-done` · grumpy and furious, fed up  
> "Another prank?! That's it—I'm going back to bed!"  
> 「又是恶作剧？！受够了——我回去睡觉了！」

> **SFX** · the pig's trotters going away

**VI.5** Another night, and the beacon burns again.
- No army comes. The plain stays empty until morning.
- On the gatehouse the emperor waits alone with a cup that has gone cold.
- On the summit, Pell sits beside the fire and looks at the dark, empty roads.

> **AMBIENCE** · wind over the empty plain; a lone owl; the beacon fire's crackle far above

> **NARRATOR** · `n-nobody-came` · quiet, final  
> "After that, when the beacon burned, nobody came at all."  
> 「从那以后，烽火再亮，再也没有人来了。」

---

Written by `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/make-clip-stories.mjs` from `../../STORY.md` on 2026-12-03.
