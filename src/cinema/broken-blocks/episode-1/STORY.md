# The Age of Broken Blocks · Episode 1 · Ashes of the Oath · STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". Paths here that start with `build-critic/`, `planning/`, `logs/` or `theater_mode_clips/` are in `outputs/broken-blocks/episode 1 - Ashes of the Oath/`; the clips' plans are in `clips/clipNN/` beside this file.)*

破碎方块纪元 · 第一集 · 誓言之烬

This is the plain story of episode 1, told like a novel: who, where, when, what happens, in what order, and what people
think and feel. It says nothing about cameras, skills or code. `ANNOTATED_STORY.md` will turn it into a shot-by-shot
plan (`film/guides/CREATE_ANNOTATED_STORY.md`).

**State: a draft for the user's review (2026-12-02).** No annotated story is written until the user approves it.

It was written from:
- the old episode's lines (`src/cinema/broken-blocks/episode-1/brokenStoryGemini4.js`);
- the series bible (`src/cinema/BROKEN_BLOCKS_STORY.md`) and the series guideline (`outputs/broken-blocks/GUIDELINE.md`);
- the cast as the old cast page builds it (`brokenCastIndexGemini4.js`, `brokenCastGemini4.js`);
- the sets (`brokenSetsGemini4.js`);
- the user's notes on the old episode (`../(old) episode 1 - Ashes of the Oath/src/cinema/broken-blocks/episode-1/clips/NOTES.md`).

All 87 recorded lines of the old episode are kept under their old ids, and the old recordings can be used again. Five
lines are changed and one is new. The 3-second pass of 2026-12-03 (C15) adds two spoken lines (Vesper's in VII.18,
Bram's in VII.21) and four shouted orders in the siege, and cuts no spoken line. Every change from the old episode is in
the table "What changed from the old episode", for review.

**What comes after the user approves it** (`film/README.md`):
1. **The clips.** The story is cut into clips of 30-60 seconds at beat boundaries, never inside a spoken line, timed
   from the recorded lines. Each clip gets a folder in `theater_mode_clips/`, holding its own `STORY.md`: its beats,
   copied from this file.
2. **The cast and structure pages.** `cast.html` and `structure.html` are built in `theater_mode_clips/`
   (`film/scripts/build-inspectors.mjs`). The cast index is first updated for this story: guards with sword and
   shield, Qin without pikes, Tusker's hoglin, the title "Emperor". The user looks at the figures and the places before
   any clip is built.
3. **The plan.** Each clip gets its own `ANNOTATED_STORY.md`, written from its `STORY.md`
   (`film/guides/CREATE_ANNOTATED_STORY.md`).
4. **The code**, which builds the clip's Theater bundle from that plan, in sync with it.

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
| `> **CROWD** · who · ...` | many voices at once (a court murmuring, an army roaring), or a shout from an unnamed soldier, with its words in quotes when it has any | an audio model, as group voices; a shout with words is subtitled (the user, 2026-12-03) |
| `> **SFX** · ...` | one sound tied to one action on screen (a gate bursting, a splash, a blade on a shield) | an audio model |
| `> **AMBIENCE** · ...` | the steady sound of a place under a scene (wind, a fountain, a swamp at night) | an audio model, looped under the scene |
| `> **MUSIC** · ...` | the score for the stretch that follows | the score |

**ON SCREEN** marks text shown on the picture, such as a title or a chapter card. It is not heard.

**Meaningful sounds** (`film/README.md`, general guideline 13): no more than 3 s of picture may pass without one. Every
voice counts: a line, a shout, a laugh, a cry, a whimper, a roar. So does every SFX of a story event while it is on
screen: the gate bursting, the ram, a volley, a beacon catching. AMBIENCE, MUSIC and footsteps never count, and a sound
added only to fill a silence does not count. The end titles are exempt.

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

## What changed from the old episode

For the user to approve or reject, change by change. Everything else is the old episode's story, told in more detail.

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| C1 | `n-young-king` **changed** (III.1) | "Then the old emperor passed, and young Aurelian took the laurel. He preferred feasts and toga dances to war." | "Young Aurelian had worn the laurel for only a season. He preferred feasts and toga dances to war." | In chapter I, Aurelian is already the emperor who takes the oath. The old line then had his father die after it, so the two did not agree. Now chapter I is his first Oath Day. **Superseded 2026-12-04 (B-16):** the user made the emperor of chapter I the Old Emperor, Aurelian's father, who dies before III.1; III.1 opens on the narrator's `n-old-emperor` (clip 6). |
| C2 | `bram-warn` **changed** (III.2) | "...on the northern wastes!" | "...on the western wastes!" | The Obsidian Door is at the world's edge in the southwest. In the history, the Quanrong came from the west. |
| C3 | `aaron-snow` **changed** (V.19) | "Nine days through snow. For a laugh." | "All night through the snow. For a laugh." | The narrator says the armies rode "all night" and arrived "at dawn", and Florin is still in his nightshirt. Nine days did not fit. |
| C4 | `n-no-help` **changed** (VII.13) | "The beacon burned all night." | "The beacon burned hour after hour." | Things still happen in that night after this line: the gate falls, and the king dies before dawn. |
| C5 | `n-king-dies` **changed** (VII.27) | "At midnight, Vex-Ahl struck down..." | "In the last hour before dawn, Vex-Ahl struck down..." | Puts the siege's hours in order: it begins at dusk, the gate falls in the small hours, the king dies before dawn, and VIII opens at dawn. |
| C6 | `n-selene-taken` **new** (VII.28) | (no line) | "Selene, who had laughed only once, was carried off into the dark." | The old film never said what became of her. In the history, 褒姒 was carried off by the Quanrong. |
| C7 | the siege (VII.6-VII.22) | the horde comes, the gate breaks, Bram falls | Told as a fight in rounds. The walls win the first round (the young archer's first arrow). The End-Walkers blink onto the wall-walk and make it a tie. The ram breaks the gate, the shield line holds the passage for a while, and Vex-Ahl decides it. | The user's rule for battles: hard, not one-sided, each side winning a round with its own strength. |
| C8 | how the beacon is called in the siege (VII.10-VII.11) | not shown | Bram has the signal fire lit on the gatehouse. Pell sees it from the summit and lights the beacon, speaking his line to an emperor far below. | Pell is on the mountain, not beside the king, so the order needs a way to reach him. |
| C9 | weapons | Citadel guards with spears at the oath; Qin soldiers with pikes | Guards carry sword and shield, and bows on the walls. Qin carries crossbows only. | The rule: three ways to fight (horse, bow, sword or axe with shield), and no spears or pikes in any hand. |
| C10 | new silent beats | (none) | II.4 Pell's wish to see the beacon burn; III.5 Maren's exit with Ilian; V.21 the armies leaving; VII.1 and VII.5 Maren and Ilian at the Door; VII.18 Vesper and the emeralds (optional; the user kept it, 2026-12-03); VII.29 Pell at dawn; VIII.2 Mordrek in the ruins; VIII.7 how each lord treats the summons | They close threads the old film left open (Maren, Ilian, Vesper, Pell, Mordrek). They also set up episode 2 and the split of Jin. None of them adds a spoken line, except VII.18, which the 3-second pass (C15) gives Vesper's "My emeralds... my emeralds!" *(2026-12-03: the 3-second pass shortened II.4, V.21, VII.29 and VIII.2, put III.5 and VII.1 under their lines, and cut I.15 to George and Tusker's quarrel; see C15.)* |
| C11 | the Obsidian Door | "he unlocked the Obsidian Door" | He strikes flint and steel inside its obsidian frame, and the door fills with swirling violet light. | That is how the game lights an obsidian portal. The first rule: the game's own way before anything made up. |
| C12 | the night ride | not specified | Tusker rides a great hoglin beside George's white horse, each trying to be in front. Florin crosses by ship, then runs the last mile. | It acts out "No! YOU follow ME!" and "sea". |
| C13 | the title | the cast page calls him "High King Aurelian" | "Emperor Aurelian" everywhere, as the lines do | One title for one man (GUIDELINE: Emperor, never King). The cast page is renamed with the clips. |
| C14 | battle shouts | none in the script | A few short shouts from unnamed Praetorians in the siege: "To the walls!", "Brace!", "Shields!"; and since the 3-second pass (C15), "Draw!... Loose!" (VII.7), "On the wall! Swords!" (VII.9), "Hold! Hold the gate!" (VII.15) and "Lock shields!" (VII.20) | A siege is not silent. They are CROWD cues with no named voice, subtitled in English and Chinese (the user, 2026-12-03). The cold open keeps only the emperor's cry. |
| C15 | the 3-second pass (2026-12-03) | the story was written before the rule | Every beat from the Prologue to VIII.10 (but I.1-I.3) timed against its meaningful sounds (voices of every kind and the sounds of story events): invented business moved under a line or a sound, tightened, given a short new line, or cut, so that no stretch runs over 3 s without one, chapter cards and joins included. Where the approved text passes as written, it stands. Cut: IV.5, and I.15 down to George and Tusker's quarrel. New: four shouts in the siege, Vesper's "My emeralds... my emeralds!" (VII.18) and Bram's "I swore an oath. Somebody has to keep one." (VII.21). The light in V.8 is in Yan's true bearing, the southwest. | The user's rule: "invented content should lead to no more than 3s of picture without words", widened the same day to "no more than 3 seconds of shots without any meaningful sound" (`film/README.md`, general guideline 13); and "story should be in sync with the movie". The record, beat by beat: `STORY-3S-PASS.md`. |

---

## The world

*The Age of Broken Blocks* is an epic historical fantasy in a world of blocks, in the spirit of *Game of Thrones* and *The
Lord of the Rings*. It has court intrigue and war, and its comedy comes from its characters. It retells ancient Chinese
history with invented realms of villagers, pillagers, witches and piglins. The Zhou court is dressed as Rome: marble,
laurels, togas and Praetorians.

**The history this episode follows: the fall of the Western Zhou, 771 BC (烽火戏诸侯).** King You of Zhou (幽王) set aside
his queen (申后) and her son, the crown prince (宜臼), for his consort Bao Si (褒姒), who never laughed. To make her laugh
he lit the war beacons on Mount Li (骊山), and the lords came running to an empty alarm. He did it again, and they
stopped coming. The deposed queen's father, the Marquis of Shen (申侯), then brought the Quanrong (犬戎) down on the
capital, Haojing (镐京). The beacons were lit, and no lord came. The king was killed at Mount Li, Bao Si was carried off,
and the city was sacked. The lords crowned the old crown prince as King Ping (周平王), who moved the court east to Luoyi
(洛邑). From then on no lord obeyed the king, and the age of the rival realms began.

**The moral:** never play with the beacon. Trust, once broken, a thousand emeralds cannot buy back.

---

## Places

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

**The Ashen March and the Obsidian Door, at the world's edge in the southwest, past Chu's swamps.**
- **The ground:** grey ash and pale end stone, dead bushes, and no birds.
- **The Door:** a tall frame of obsidian blocks with nothing inside it. Some of its blocks are crying obsidian, which
  weeps slow violet drops.
- **Mordrek's camp:** nearby, a few grey tents under grey banners, with braziers.

**The Eastern Keep (洛邑; in episode 2, East-Hollow).** Far to the east: a cramped manor of timber and cobble. Its hall
is small, with small windows, a few candles and a plain wooden throne (no beams, 2026-12-09, B-59).

---

## People

The voice id after each name is the voice the old episode used. Looks are as the cast page shows them; a look changes
only where the story asks for it.

### The Hallowed Citadel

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
- **Lord Vesper, the Pale Chancellor (虢石父)** · voice `vesper`.
  - **Who:** a smooth, whispering schemer.
  - **Looks:** pale skin; an indigo robe trimmed silver-grey; a flat cap with a blue gem; a thin goatee; a gold monocle
    on a chain.
  - **Holds:** a scroll.
  - **Inside:** he believes a laughing emperor is a generous emperor.
- **Commander Bram (布拉姆)** · voice `bram`.
  - **Who:** commander of the Praetorians, thirty years a soldier and the best sword in the Citadel. Honest, steady and
    blunt.
  - **Looks:** taller than his men, a grey-white beard, a scar across his face; red tunic and iron armour; a crimson cape
    and a red crest on his helm.
  - **Holds:** at the siege, a sword and a shield.
  - **In the story:** he is the episode's hero, the one loyal man. He alone fights on when wounded.
- **Old Pell (老佩尔)** · voice `pell`.
  - **Who:** keeper of the Great Beacon for forty years. Warm and gravelly; comically eager to light it once; wise and
    sad at the end.
  - **Looks:** grey hair, an old face, a leather apron.
  - **Holds:** a polishing cloth.
  - **In the story:** he is the story's conscience.
- **The herald** · voice `herald`.
  - **Who:** a ringing, theatrical court announcer. He also carries the order up the mountain in V.
  - **Looks:** a red robe edged in gold; brown hair.
- **The jester.** He does not speak. He wears motley of mustard and red, and he is tumbled into the fountain and
  squashed by a slime.
- **Lord Mordrek (申侯)** · voice `mordrek`.
  - **Who:** Maren's father, an old lord from the western marches. Cold, shaking rage.
  - **Looks:** grey hair and a robe of ash-grey.
  - **In the story:** he opens the Obsidian Door, and sees too late what he has done.
- **Courtiers.** Six of them, each in his own colours.
- **The Praetorians**, the Citadel's guard.
  - **Looks:** red tunics, iron helms and armour.
  - **Hold:** sword and shield; bows on the walls.
  - **Among them, the young archer of the west wall:** a boy in his first battle, who looses the siege's first arrow.

### The five realms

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
- **Jin's people.**
  - Villagers and piglin brutes with axes.
  - **The Wei wardens:** red and leather, spiked iron pauldrons, axes.
  - **The Zhao rider** on his horse.
  - **The Han smith** at his anvil.
  - The three houses under one banner are what Jin will split into.

### The End-Walkers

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
- **The wither cultists.** Mordrek's grim allies from the dark lands. They are hooded and masked, with violet glowing
  eyes. They carry glowing staffs; in the siege they loose fire arrows from the game's bows, and they push the ram on its wheels.

### Beasts

All of them are the game's: the pig, wolves, ravagers, giant frogs, hoglins, a slime, horses.

---

## The story, in order (about 13½ minutes)

### Prologue · The cold open (about 15 seconds, then the title)

- **Where:** the south gate of the Hallowed Citadel and the walls beside it, in the siege.
- **When:** deep night. These are moments from Chapter VII, shown out of order before anything else: the viewer is
  dropped into the end and must ask how a city of marble and gold came to this.
- **Light:**
  - fire: burning roofs, torches on the walls, fire falling from the sky;
  - the purple eyes of the End-Walkers and Vex-Ahl's cyan glow;
  - far behind the city, the white pillar of the Great Beacon.
- **No narrator speaks.** The only words are the emperor's cry. Every clip carries its own event's sound (the gate, the
  arrow, the fire, the cry, the sweep, the shield), so no stretch is without a meaningful sound for more than 3 s
  (`film/README.md`, general guideline 13), and the title plays inside the gap after the last one.

**P.1** Out of the black, the great south gate of the Hallowed Citadel bursts inward. Oak beams as thick as a man split
down their length, iron bands tear free, and fire and night pour through the gap. *(Seen again at VII.15.)*

> **MUSIC** · already at full cry: strings driving hard, horns, a wordless choir; no build-up

> **SFX** · the gate giving way: the oak bar snaps with a bright crack, planks split and splinter, iron bands ring as
> they tear, the two leaves slam back against stone, chips of stone patter down

**P.2** On the west wall a young archer in a red cloak draws, holds and looses down into the dark. His arrow drops into a
tall black shape with purple eyes, and the shape folds and goes down. *(VII.7)*

> **SFX** · a bow's creak at full draw, the string's snap, the arrow's hiss, a hard wooden-leather thock on arrival

**P.3** Fire falls out of the sky: the cultists' fire arrows, streaks of flame edged in violet, arc over the battlements
and strike the marble roofs, and the timbers beneath catch. *(VII.8)*

> **SFX** · flame tearing through the air in arcs; arrows striking into the roofs; flames catching with a roar and
> crackle

**P.4** On the battlement over the gate, Emperor Aurelian clutches the parapet. His laurel is crooked, his face white,
his mouth wide. *(VII.10)*

> **AURELIAN** · `k-help` · panicked, voice cracking (the same recording as VII.10)  
> "Light the Great Beacon! Call the five realms! Save me!"  
> 「快点大烽火台！叫诸侯来！救我！」

**P.5** In the gate passage, a giant with horns of glowing cyan swings a long blade into one guard's raised shield and
back into the other's. Both men are hurled backward onto the stones. *(VII.20)*

> **SFX** · a blade crashing into one wooden shield, then another: wood splitting, steel scraping, two men's armour
> clattering across stone

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the cultists' fire is fire arrows (B-43), which `archery` looses and which stand IN the roofs they strike, with the game's fire on them; no skill bursts tiles. The giant's sweep meets one shield, and its backswing the other: `sword-fight` throws a man by one heavy blow on one board, and has no blow that meets two.)*

**P.6** A grey-bearded commander takes a great blow on his shield. It shatters, and he is thrown off his feet. The
picture cuts to black as he lands. *(VII.21)*

> **SFX** · a shield bursting apart: wood cracking, an iron rim ringing; a body landing hard on stone

**P.7** Black, as the ringing dies away. The title comes up at once and holds at most 1.8 s. Then I.1, whose narrator
begins 1.1 s in (clip 1 as built), so from the body's landing to the first line is under 3 s.

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): the cold open is as approved, in its
order, with its one spoken line. Its own sounds carry it. Only its end is shorter: the cut to black comes on Bram's
landing, and the breath of silence before the title is gone. The cold open runs about 15 s.)*

*(Changed 2026-12-09, B-64, the user: "create an opening which first shows the logo animation (BLOCK_STUDIO_LOGO), and then a few seconds of hooks which are the highlights of the videos in the story". Clip 0 now opens with the Blocky Studio logo, 4.0 s, exactly as `film/guides/BLOCK_STUDIO_LOGO.md` plays it (its own soundstage, light and soundtrack, far from every place of the episode). Then the hooks P.1-P.6 at trailer pace, about 1-1.5 s each, each cut from the clip that built it and played at that clip's own time (P.1 clip 16's burst; P.2 clip 15's boy, the draw 0.8 s and the arrow's arrival 0.7 s; P.3 clip 15's fire arrows; P.4 clip 15's emperor; P.5 and P.6 clip 17's sweep and shield). The Great Beacon's pillar is not shown in them (it is not lit yet in the story's order). P.4's cry is the recording `k-help-2` (voice `young-emperor`, Achird): "k-help" above is out of date; it is 4.3 s long and runs over P.4, P.5 and P.6. Then black (1.0 s) and the title card (3.4 s, the main theme alone), then I.1. The clip is 16.7 s. Nothing in it is made new.)*

**ON SCREEN** · *The Age of Broken Blocks* · Episode 1 · *Ashes of the Oath* / 破碎方块纪元 · 第一集 · 誓言之烬 · Based on
real history of ancient China · 取材自中国古代的真实历史

> **MUSIC** · the main theme, alone and slow: a solo horn over held strings

---

### Chapter I · The Hallowed Crown (about 2½ minutes)

*(Changed 2026-12-04, B-16 to B-18: the emperor of this chapter is the Old Emperor, Young Aurelian's father, who made
the Beacon Oath and ruled well for decades (People). In clips 1-4 his figure takes the emperor's place and nothing else
changes: the staging, the acting, the times, the voice and the sound are as approved. His son is crowned in III.1.)*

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

**I.1** From high above, the Hallowed Citadel lies on its green plain like something carved from a single block of
marble.
- White walls, quartz columns, and red and gold banners stirring on every tower.
- The moat glints along the south wall.
- The marble avenue runs straight from the great gate to the throne hall.
- Cherry trees blossom pink in the East Garden.
- Behind the city, the mountain rises, and on its summit, small and bright, stands the Great Beacon.

Bells ring for the morning, and swallows wheel round the towers.

> **AMBIENCE** · wind high up; city bells far below; swallows

> **MUSIC** · the main theme: horns over strings, wide and slow

> **NARRATOR** · `n-open` · slowly and grandly, like the first line of an epic chronicle  
> "Before the age of broken blocks, one imperial laurel ruled from a palace of marble and gold: the Hallowed Citadel."  
> 「在方块破碎的纪元之前，一顶帝国桂冠统御着大理石与黄金铸就的宫殿——镐京。」

**I.2** Far beyond the walls, each in its own country, stand five realms. They are days' ride from the Citadel and
from one another: from the Citadel none of them can be seen, and from any realm neither the Citadel nor another realm can
be seen, only its own land to its own horizon. Under the narrator's line, one after another, each realm's banner flies
from one of its own buildings, close and large, over its own land, with the land's mark behind it: lava glowing
between red mesas in the west, mist and teal lanterns over a swamp in the southwest, a golden port with its lighthouse
and gold-sailed ships in the east, white peaks in the northeast, and a copper-topped keep in the north with the smoke
of its forges rising. The five banners swing as one, from one realm to the next.

*(Changed 2026-12-03, the user's review of clip 1: "each realm should be far away from the Hallowed Citadel and from
each other so that the background is consistent with the realm's setup. It's not reasonable for one realm to see the
Hallowed Citadel in the background and to see the other realms for the overview of the Hallowed Citadel." Only the
Great Beacon, a fire on a mountain behind the city, is seen from the realms, far off on their horizons, at night (VII).)*

*(Changed 2026-12-03, round 02's fix of clip 1 (critic F-02): each banner flies from its realm's own building and is
seen with its land, not on a tower top seen from above; the west is now its lava and mesas, not its fortress, which
I.3 shows; the north's keep has its forges' smoke, Jin being the realm of smiths.)*

**ON SCREEN** · I · The Hallowed Crown · 一 · 天子之冠

> **NARRATOR** · `n-five` · grand, a turn of the page  
> "Around it stood five great realms."  
> 「王冠之下，屹立着五大王国。」

**I.3 Qin.** All of it under the narrator's one line.
- Red mesas and black rock, with channels of lava glowing between them, running to the horizon on every side.
- Before the blackstone fortress the Legion's crossbowmen, in charcoal and red, stand in ranks, with Warlord Ignis in
  front of them.
- On "his Redstone Legion", Ignis barks once, his free arm thrown up and out over the ranks, and the ranks raise their
  crossbows in a single motion, upright, their tops above their heads. The raised crossbows hold for a moment against
  the sky over the nearest men, and the story moves on.

*(Changed 2026-12-03, round 02's fix of clip 1 (critic F-03, F-04, F-05, F-07): the lava runs in channels between the
mesas, not in pools; the bark is an order, given with the arm before the host; the crossbows go up higher, so the raise
is seen; the last picture is the few nearest men with their crossbows against the sky, held about a second after the
line, so that Chu follows within 3 s.)*

> **AMBIENCE** · hot wind over rock; the slow bubble and spit of lava

> **NARRATOR** · `n-five-qin` · weighty, a little ominous  
> "In the volcanic west, Warlord Ignis and his Redstone Legion."  
> 「西方火山峡谷，是秦国——秦襄公和他的红石军团。」

> **IGNIS** · *no words* · **new** · one short barked command, under "Redstone Legion": a single syllable from the chest, *"Hah!"* (not subtitled; recorded 2026-12-03, `ignis-bark`)

> **SFX** · a hundred wooden stocks raised at once: one sharp clack, leather creaking

> **CROWD** · the Legion · one short grunt in unison as the crossbows come up: *"Hut!"* (not subtitled; six voices recorded 2026-12-03, `legion-grunt-1`-`6`, layered into the hundred)

*(Changed 2026-12-03, after the user's review of clip 1. Invented detail may never lead to more than 3 s of picture
without words (`src/cinema/broken-blocks/GUIDELINE.md`, section 0). Cut: the ravager stamping at the end of the line,
and Ignis walking the front rank and staring a soldier down until he corrected his crossbow. With nothing more to say
over them, they ran 20 s with no words.)*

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

---

### Chapter II · The Great Beacon (about 39 seconds)

- **Where:** the summit of the mountain northwest of the Citadel: the Great Beacon on its tower and Pell's hut. From the
  summit, the chain of beacon towers runs away over the hills to every realm.
- **When:** the same day, late afternoon. Wind and high clouds.
- **Light:** a low gold sun from the west; the beacon's glass gleaming.
- **Who:** Old Pell, alone.
- **Mood:** quiet, warm, slightly funny.

**II.1** The Great Beacon stands at the top of the world. The chapter card plays over its first picture, and the
narrator begins as the card fades: from George and Tusker's bickering (I.15) to this line is at most 3 s.
- The stone tower, its stepped iron top, and on it the beacon: clear glass round a pale crystal heart, catching the
  sun.
- From the summit the eye runs along the chain of beacon towers, hill after hill, each smaller than the last. One line
  of them runs toward each realm, until the last are only specks.

**ON SCREEN** · II · The Great Beacon · 二 · 大烽火台

> **AMBIENCE** · high wind over rock; a hawk's cry far off

> **MUSIC** · plucked strings, a gentle theme for Pell (G major, 66 a minute), which closes on a rolled G chord at 32.7 s as the feast's music begins far below; the lamps coming on from 31.35 are eight soft high plucks, one for each group

> **NARRATOR** · `n-beacons` · wonder, quietly  
> "High above the Citadel stood the Great Beacon, linked by stone towers to every realm."  
> 「镐京城外的骊山之巅，矗立着大烽火台，一座座石塔将它与各国诸侯相连。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): a chapter card plays inside a gap of at most 3 s,
so the summit got no establishing picture of its own before the line. **Changed 2026-12-04, the user, NOTES B-14: "clip 5 is too
short".** The summit and the beacon have a picture of their own under the chapter card from the first frame (the card plays
over it and the narrator begins as it fades, so the 3-second rule still holds); the stone tower stands on its mountain with
Pell's spruce hut and its stair at its foot; and after the narrator's line the eye runs on along the chain, hill after hill,
until the last towers are specks, with the wind and a hawk's cry.)*

**II.2** Old Pell polishes the beacon in slow circles with a cloth. He has done this every morning for forty years: up
the ladder, round the glass, down again. He is proud of it, and a little sad. We see it as it is written: he climbs the
ladder against the ring (each rung creaks under his boot; a hawk cries overhead and he looks up at it), steps onto the
ring and walks round the glass, the cloth squeaking on each face, and settles to his slow circles on the east face, where his
line begins.

> **SFX** · a cloth rubbing the glass; the ladder creaking under his boot; a hawk's cry that he looks up at (no far hawk before the narrator); the wind and the theme give way a little under each rub

> **PELL** · `pell-forty` · proud, then a comic sigh at "Never lit it once."  
> "Forty years I've polished this beacon. Forty years! Never lit it once."  
> 「我擦这座烽火台擦了四十年。四十年！一次也没点过。」

**II.3** He steps back, breathes on the glass, gives it one more rub, and admires his own face in it with a gap-toothed
grin.

*(Restored 2026-12-03 to the approved text: the stretch between his two lines is about 3 s, and his breath on the glass
and the squeak of his cloth (II.2) are heard in it, so the beat passes as written. 2026-12-04, B-14: the breath must read as a
film on the glass that the cloth wipes, so the lens sees the glass face it lands on: he bends over the glass's top, and the
lens looks down on it from the west.)*

> **SFX** · his long breath on the glass, a soft "haaa" that fogs it; the cloth's one more rub, squeaking on the fogged glass

> **PELL** · `pell-shine` · brightening up, admiring his own polish  
> "...Lovely shine on it, though."  
> 「……不过擦得可真亮。」

**II.4** Pell sits on his bench as the sun goes down (about 10 s, in five pictures: the sinking sun with Pell humming on his
bench; the Citadel's lamps coming on one by one below, seen from the summit, the feast's music, laughter and a far cheer
drifting up; the pan along the chain of towers; his face; and a closer one). He looks out along the chain of towers. *He had
never wished for war. He had only wished, once in his life, to see it burn.* His face shows the wish, and a little shame at
it.

> **AMBIENCE** · wind; far below, the faint music of a feast, which becomes the feast's own music as chapter III cuts in

> **SFX** · Pell's hum as the sun goes down (wordless, a little tune in his own voice and at his own pitch, twice); the far feast as one distant crowd with its laughter and a far hurrah drifting up; his small breath out, ashamed, at the shame (wordless)

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the sunset, the lamps coming on one by one and his
look along the towers ran about 7 s with no words. It was made one picture of 2 s. **Changed 2026-12-04, the user, NOTES B-14:
"clip 5 is too short"; this supersedes the one picture of 2 s (B-06) for this clip.** The sun going down, the lamps coming on
below in a shot of their own from the summit, the look along the chain and his face (the wish, then the shame) have the room
they need. The 3-second rule still holds, so each picture has its own story sound: Pell's hum, the feast's laughter and a far
cheer from below, his small breath. The feast's music and laughter carry the cut into III.1, whose line starts at once.)*

---

### Chapter III · The Consort Who Never Laughed (about 1¼ minutes)

- **Where:** the East Garden of the Citadel (III.1-III.4, III.7-III.9) and the throne hall (III.5-III.6).
- **When:** the seasons after Oath Day. Selene comes in spring, and III.6 is some years later: Valen is a small boy by
  then.
- **Light:** warm afternoon sun through cherry blossom in the garden; tall bright columns of light in the throne hall.
- **Who:**
  - Young Aurelian (the emperor, voice `young-emperor`; his father, the Old Emperor, voice `emperor`, only at the funeral), the courtiers, the jester, Vesper, Bram and the Praetorians;
  - Selene and her attendants;
  - Maren and Ilian;
  - Valen;
  - a slime.
- **Mood:** comic and lazy on top, with a cold current underneath.

**III.0** The old emperor's death, and his son. (New, 2026-12-04, NOTES B-16 and B-17: the user, "there needs to be a small
transition at the beginning of clip 6: something like, 'the empire has been prosperous for decades, and the emperor passed
away. His son Young Aurelian took the throne.', and then the current line 'Young Aurelian had worn ...'", and, of the old
emperor, "made the beacon oath and ruled the country well. That's why in clip 5 old Pell says the beacon never needs to be
lit up. Then changed happened in clip 6 when the old emperor died and his son took the throne".) The emperor of chapter I,
who swore the oath, is the Old Emperor (宣王), Young Aurelian's father; from here the emperor is his son, Young Aurelian
(幽王).
- The empire prospers: the Citadel's avenue rich and busy in the sun, banners high. This is the Old Emperor's good rule.
- He is dead: his funeral in the throne hall, the Old Emperor on a bier with his eyes closed, the banners lowered, the
  court in mourning. The grief is on the faces and the bodies of the court: a loved ruler is gone. A bell tolls and the
  music falls away.
- His son takes the throne: Young Aurelian sits on the throne in the throne hall, the laurel on his head and the sceptre in
  his hand, and the court bows to him, each at its own time. **This is the turn of the story:** Young Aurelian's vanity begins
  here. He is pleased with himself, while the bowed court stays solemn. (B-20, 2026-12-04: the user, "don't show this scene of
  crown fly onto his head ... shown a new scene of Young Aurelian sitting in the throne with the crown on his head and people
  bowing to him for the part 'His son took the throne'"; of the funeral, "people should show sad face, not happy face".)

> **MUSIC** · clip 5's feast tune drifts over the prosperity, then falls away into low D-minor strings at the funeral; as the court bows to the son on the throne the strings turn cold (a D, an A and an E-flat a half-step over the fifth, the chord that returns when the dance stops in III.4); the dance tune begins again, bar 1, at the cut to the feast

> **SFX** · a bell tolls once at the funeral and rings on over the cut; a soft swell of robes as the court bows to the son
> **AMBIENCE** · the avenue busy and happy (stallholders, a crowd, carts on stone); then the hush of the funeral hall (a sniffle, a soft sob, cloth)

> **NARRATOR** · `n-old-emperor` **new** · plain, a little solemn
> "For decades, the empire prospered. Then the old emperor passed away, and his son took the throne."
> 「数十年间，帝国繁荣昌盛。后来，老皇帝驾崩，他的儿子继承了皇位。」

**III.1** A feast in the East Garden.
- Long tables of cake, melons, roast meat and golden apples.
- Courtiers in coloured silks dance in a ring round the fountain, and in the middle dances the emperor himself, his toga
  flapping and his laurel slipping over one eye.
- A lute, a pipe and a hand drum play.
- He has worn the laurel only a season, and he has decided that being emperor means this.

> **AMBIENCE** · the fountain; birds in the cherry trees; the court chattering and laughing

> **MUSIC** · a dance tune: lute, pipe, hand drum

> **NARRATOR** · `n-young-king` **changed** · light, with a dry smile  
> "Young Aurelian had worn the laurel for only a season. He preferred feasts and toga dances to war."  
> 「年轻的周幽王戴上桂冠才不过一季，比起治国，他更爱宴会和长袍舞。」

**III.2** Bram comes into the garden at a run, dust on his armour and his cape torn at the hem. He has ridden three days
to bring this. He drops to one knee before the dancing emperor.

*(Restored 2026-12-03 to the approved text: his knee striking the stone is a meaningful sound, and his run in before it
is under 3 s, so the beat passes as written.)*

> **SFX** · armour jingling as he runs; a knee striking stone

> **BRAM** · `bram-warn` **changed** · urgent, out of breath  
> "Majesty, horned shadow-raiders on the western wastes! Glowing blue ribs!"  
> 「陛下，西方荒原出现了长角的暗影袭击者！胸口还发着蓝光！」

**III.3** The emperor does not stop dancing. He waves a hand over his shoulder as he speaks.
- Behind a pillar, Vesper smirks into his scroll, under the line.
- The music plays on.
- Bram stays on one knee a moment longer, then rises slowly. His face is very still. At most 2 s, and the garden gate
  opens behind him on the narrator's first word (III.4).

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): Bram's slow rise and Vesper's smirk ran about 4 s
after the emperor's line, before III.4's procession, which then ran another 7 s before its line. Vesper's smirk now
plays under the line.)*

> **AURELIAN** · `k-tomorrow` · lazy, waving it away  
> "Mm. Put them on Thursday's schedule."  
> 「嗯……排到星期四的日程里吧。」

**III.4** The garden gate opens, and a procession comes in. All of it under the narrator's one line, which begins with
the gate.
- On "the cold and stately Consort Selene": in the middle of the procession walks Selene, in plum and gold, her black
  hair straight down her back and a violet gem at her brow. She walks slowly, looking at nothing.
- On "entered the court": the music falters and stops, the dancers stop, and the court stares. The emperor stares
  hardest. His mouth is open, and his laurel is still over one eye.
- On "She never laughed.": she looks at him, and her face does not change at all. *They may have everything,* she
  thinks, *except my face.* The look holds a second after the line.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the procession, the stare and her look were about 7
s of picture placed before the line. They now play under it, in its order.)*

> **MUSIC** · the dance tune breaks off; a single cold string note; a harp

> **CROWD** · the court · falls silent; a whisper runs through it

> **NARRATOR** · `n-selene` · cool, admiring  
> "Soon, the cold and stately Consort Selene entered the court. She never laughed."  
> 「不久，冷艳高贵的褒姒来到宫廷。她从未笑过一次。」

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

### Chapter IV · The Pale Chancellor's Plan (about 35 seconds)

- **Where:** the throne hall. Through the high windows behind the throne, the dark mountain and the shape of the Great
  Beacon on its summit.
- **When:** that evening. The court has gone home.
- **Light:**
  - lanterns on the columns and torches in brackets;
  - the emerald's green glow above the throne;
  - the windows blue with dusk.
- **Who:**
  - Aurelian sulking on his throne;
  - Selene on her lower seat;
  - Vesper;
  - Bram at the doors with two Praetorians.
- **Mood:** a whispered plot. Sly intrigue, then honest anger.

**IV.1** The emperor slumps on his throne, chin on his fist. On his first word, Vesper slides out from behind a column,
monocle glinting, and leans close to the imperial ear.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the slump and Vesper's approach ran about 3 s before
his line, after III.9's silence. He now whispers as he comes.)*

> **AMBIENCE** · a large stone hall at night: torches crackling, a faint echo

> **MUSIC** · low plucked strings, sly

> **VESPER** · `g-plan` · a sly, smooth whisper  
> "Majesty... I have a deliciously theatrical idea."  
> 「陛下……臣有一个极富戏剧性的妙计。」

**IV.2** Vesper points through the high window at the beacon on the mountain.
- The emperor follows his finger, and his face lights up slowly. He looks at Selene.
- Selene looks at nothing.
- *A laughing emperor is a generous emperor,* Vesper thinks.

> **VESPER** · `g-light` · giddy and scheming  
> "Light the Great Beacon. Five mighty warlords sprinting here in their nightshirts—now THAT is comedy."  
> 「点燃大烽火台。五位威风凛凛的领主穿着睡衣一路狂奔而来——这才是喜剧啊。」

**IV.3** Bram's "No!" comes from the doors. He crosses the hall as he speaks, his boots loud on the marble, and stops at
the foot of the dais on "it stays broken!". In thirty years he has never once spoken to an emperor without being asked.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): crossing the hall before speaking took about 4 s
with no words. He now cuts in from the doors and crosses under his line.)*

> **SFX** · boots on marble, armour shifting

> **BRAM** · `b-no` · urgent, honest anger  
> "No! The beacon is a sacred oath. Break it once, and it stays broken!"  
> 「不行！烽火是神圣的誓言。破一次，就再也补不回来了！」

**IV.4** The emperor rises, flushed and petulant, as he speaks.
- On "Light it!", for the first time, Selene's eyes lift: to the window, and the beacon.
- The beat after the order is short, at most 1.2 s: Bram's jaw tightens, he bows stiffly and steps back, and Vesper
  smiles. Chapter V's card follows.

> **AURELIAN** · `k-light` · spoiled and imperious  
> "I am the High Emperor! My beacon, my rules. Light it!"  
> 「我是天子！我的烽火，我说了算。点火！」

> **MUSIC** · a single held horn note, ominous (not low), held under the card

**IV.5** *(Cut 2026-12-03.)*

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0). The long beat after the order, Bram's bow, Vesper's
smile and Selene's look (about 5 s), then IV.5, the order written and sealed and the herald running out with a torch
(about 7 s), then chapter V's card, made about 14 s with no words. Selene's look moves under "Light it!", the beat is
cut to Bram's bow and Vesper's smile, and IV.5 is cut: the sealed order is seen in the herald's fist as he climbs (V.1),
and Pell breaks its seal (V.2).)*

---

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

**V.1** The herald climbs the switchback path up the mountain by torchlight, stumbling and gasping, the sealed order in
his fist. The chapter card plays over his torch on the path, and the narrator begins as it fades: from "Light it!"
(IV.4) to this line is at most 3 s. The order seen in his fist is all the film shows of its writing and sealing (IV.5
is cut).

**ON SCREEN** · V · The False Flame · 五 · 烽火戏诸侯

> **AMBIENCE** · night wind on the mountain; crickets lower down

> **SFX** · gravel under boots; the herald's panting

> **NARRATOR** · `n-lit` · hushed, tense  
> "That night, an imperial messenger climbed to the mountain peak."  
> 「那天夜里，一名帝国信使登上了雪山之巅。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the card plays inside the gap after IV.4, and the
sealed order in the herald's fist now carries IV.5, which is cut.)*

**V.2** Pell's door opens. He stands there in his nightcap with his lantern, and the herald, too winded to speak, pushes
the sealed order into his hands.
- Pell breaks the seal at once and reads the first words off the scroll: "Light it?" Joy floods his face.
- On "...Wait.", he looks out over the parapet at the dark land: no fires on any road, no army, no enemy anywhere.
- On "Where's the enemy?" he looks at the herald. The herald shrugs, at most a second after the line.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the door, the order, the seal and the reading ran
about 3.5 s before his line. He now reads it aloud as he opens it, and his look over the parapet plays under the line.)*

> **PELL** · `pell-finally` · joyful, then puzzled  
> "Light it? Really?! At LAST! ...Wait. Where's the enemy?"  
> 「点火？真的吗？！终于轮到我了！……等等，敌人在哪儿？」

**V.3** He lights it anyway.
- He takes the herald's torch, and the climb up the tower is cut: he is at the basin. His hand stops for one breath.
  *An order is an order. Forty years.* He touches the fire to it. From the herald's shrug to here is at most 2 s.
- The fire catches with a roar, the beacon wakes, and a pillar of white-gold light shoots straight up into the night.
  The narrator's line (V.4) begins as it catches: the pillar is its first beam.
- Pell's face is lit gold, and he cannot help it: he is grinning.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the climb, the pause, the lighting, the pillar and
the grin were about 7 s with no words. The climb is cut, and the pillar and his grin play under "Beam after beam".)*

> **SFX** · fire catching: a rushing roar of flame, the crackle and spit of oil (no low boom)

> **MUSIC** · the choir enters on a high held chord as the light rises

**V.4** On the next hill, the first tower sees it and wakes. Then the next, and the next. A chain of light runs out
across the dark land in every direction at once, toward every realm.

> **NARRATOR** · `n-spread` · rising, epic  
> "Beam after beam, the false flame leapt from tower to tower across the realm."  
> 「一道接一道，虚假的烽火光柱从高塔传遍了天下。」

> **SFX** · distant fires catching one after another, each farther and fainter

**V.5 Qin.**
- In the blackstone fortress, Ignis, armoured even at this hour, looks up from a war map at the light in the window, and
  is on his feet at once.
- An iron bar is beaten for the alarm. The Legion forms in the lava-light, crossbows on shoulders, and ravagers are led
  out snorting.

*(Restored 2026-12-03 to the approved text: under the widened rule (`film/README.md`, general guideline 13) the alarm,
the ravagers' snorting and the Legion's roar are meaningful sounds, and the beat passes as written. The alarm comes
within 2 s of Ignis looking up.)*

> **SFX** · an iron bar beaten as an alarm; boots running on stone

> **IGNIS** · `ignis-rally` · commanding  
> "The Citadel calls. Redstone Legion, march!"  
> 「镐京在召唤。秦军，出征！」

> **CROWD** · the Legion · one roar, many voices, steady in pitch

**V.6 Chu.** On her deck, Vira watches the light rise over the mangroves. She does not hurry. Each thing she names
moves as she names it, a list told as a montage:
- on "Boats": boats slide into the black water;
- on "frogs": frogs leap aboard;
- on "daggers": her assassins slide daggers into their sheaths;
- on "Move.": she snaps her fingers once.

*(Changed 2026-12-03, the 3-second pass, kept under the widened rule for story consistency
(`film/guides/STORY_CONSISTENCY.md`: a list is a montage on its words): the snap, the boats, the frogs and the daggers
came before the line that names them. They now play under it, each on its word.)*

> **AMBIENCE** · the swamp at night: frogs and insects

> **VIRA** · `vira-rally` · cool and unhurried  
> "The beacon. Boats, frogs, daggers. Move."  
> 「烽火亮了。备船，备蛙，拿好匕首。出发。」

> **SFX** · hulls pushed into water; frogs plopping aboard; daggers sliding home

**V.7 Qi.** In his villa, Lord Florin in his striped nightshirt and nightcap hops round his bedroom with one shoe on.
Each thing he cries out is on screen as he cries it:
- on "Invasion! My fleet!": the harbour bell clangs through the window;
- on "My ledger!": he knocks over a chair and scatters a ledger;
- on "WHERE IS MY OTHER SHOE?!": he looks under the bed;
- as the line ends he gives up and runs out with one foot bare.

*(Changed 2026-12-03, the 3-second pass, kept under the widened rule for story consistency
(`film/guides/STORY_CONSISTENCY.md`): the bell, the chair, the ledger and the bed came before the line that cries them
out, and his run out after it reached into V.8 with no meaningful sound. They now play under it, each on its words.)*

> **SFX** · the harbour bell clanging; a chair knocked over; one shoe clacking on stone

> **FLORIN** · `florin-shoe` · panicked and breathless  
> "Invasion! My fleet! My ledger! WHERE IS MY OTHER SHOE?!"  
> 「敌袭！我的舰队！我的账本！我另一只鞋呢？！」

**V.8 Yan.** On the rampart, in a rising storm, Aaron looks once at the light in the southwest, the Great Beacon's bearing
from Yan, and nods. On "Dire-wolves." he swings onto his dire-wolf, and his scouts mount behind him. On "Ride through
the storm." the wolves leap from the rampart.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the mount, the look and the leap ran about 3 s before
his line and 2 s after it. They now play under it. The light's bearing is southwest, its true bearing from Yan
(GUIDELINE section 0, places far apart).)*

> **AMBIENCE** · a blizzard building

> **AARON** · `aaron-rally` · laconic  
> "Dire-wolves. Ride through the storm."  
> 「雪狼骑队。迎着暴风雪出发。」

> **SFX** · wolves leaping from the rampart into deep snow; a howl taken up by others

**V.9 Jin.** In the yard by forge-light, Old George is already on his white horse as he speaks, and Tusker-Khan heaves
himself onto a great hoglin under George's line. On Tusker's bellow they set off side by side through the gate, each
trying to get his nose in front. The Wei wardens and the piglins run after them. Their race carries straight on into
V.10's line.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): mounting before the lines and the race out after
them ran about 3 s each side. The mounting is under George's line, and the race is the first picture of the ride.)*

> **GEORGE** · `george-ride` · rallying, then turning to Tusker  
> "Jin rides! Tusker, follow me!"  
> 「晋国出征！獠牙汗，跟我来！」

> **TUSKER** · `tusker-you` · a stubborn bellow  
> "No! YOU follow ME!"  
> 「不！你跟我来！」

> **SFX** · hooves and the hoglin's snorting trot; armour; piglins grunting as they run

**V.10 The ride.** One narrated line runs over all five armies through the night, each army on its word: a list told as
a montage, in the line's order. Above them all, the white pillar of the Great Beacon calls.
- **Jin**, on "All night five armies thundered": George's horse and Tusker's hoglin race on from their gate across the
  moonlit plain, still neck and neck.
- **Qin**, on "lava": the Legion marches across the lava fields by their own red light, ravagers at the flanks.
- **Chu**, on "swamp": Vira's boats are poled through the swamp, with frogs leaping alongside.
- **Qi**, on "sea": Florin's gold-sailed ships beat across the dark sea by the lighthouse's beam.
- **Yan**, on "blizzard": Aaron's wolves run through the blizzard.

> **MUSIC** · driving: a string ostinato, horns, stick drums

> **NARRATOR** · `n-ride` · driving, heroic  
> "All night five armies thundered across lava, swamp, sea, and blizzard."  
> 「五路大军冒着熔岩、沼泽、怒海与暴雪，狂奔了一整夜。」

> **SFX** · per army under its picture: galloping hooves; crunching boots and ravager hooves; poles in mud and splashing
> frogs; waves on hulls and snapping sails; wind and paws in snow

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): Jin's race out of its gate (V.9) now runs straight
into the line, so Jin comes first, and the other four follow the words.)*

**V.11 Dawn.** From five roads, five armies pour down onto the plain before the Citadel's south gate, exhausted, dusty
and wet, banners still up, weapons ready.
- The gate is shut.
- The walls are quiet.
- Nothing is burning.

> **AMBIENCE** · dawn birds; thousands of men breathing hard; banners flapping

> **NARRATOR** · `n-dawn` · breathless, then trailing off  
> "At dawn, they reached the gates of the Hallowed Citadel—"  
> 「黎明时分，他们终于赶到了镐京城下——」

**V.12** Lord Florin staggers out ahead of everyone to the edge of the moat and bends double, hands on his knees. He is
still in his nightshirt, with one shoe.

> **FLORIN** · `florin-where` · gasping for breath  
> "Where... is the enemy?! We came... to save you!"  
> 「敌人在……哪儿？！我们……来救驾了！」

**V.13** On the gatehouse battlement, wrapped in warm robes, sit the emperor and Selene. Each lifts a steaming cup of
cocoa to their lips, and Vesper stands beside them holding the pot.

> **NARRATOR** · `n-nobody` · dry  
> "There was no enemy. Only Aurelian and Selene, sipping cocoa on the gatehouse."  
> 「根本没有敌人。只有幽王和褒姒，在城楼上悠闲地喝着热可可。」

> **SFX** · a sip; a cup set down on stone

**V.14** The emperor stands up and raises his cup to the armies below.

> **AURELIAN** · `k-joke` · delighted with himself  
> "Hahaha! Surprise! Thanks for the morning cardio, everyone!"  
> 「哈哈哈！惊喜！谢谢大家早晨来跑操！」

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

*(Restored 2026-12-03 to the approved text: under the widened rule (`film/README.md`, general guideline 13) her snorts
and her laughter are meaningful sounds, so the beat passes as written.)*

**V.17** The emperor whoops and points at Vesper. Vesper bows low, monocle gleaming. Servants carry out a chest
brimming with emeralds and set it at his feet. The prize goes to the man who had the idea.

*(Restored 2026-12-03 to the approved text: the whoop and the rattle of the chest set down are meaningful sounds, so the
bow and the chest after the line pass as written. The chest is set down within 3 s of the line's end.)*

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

**V.20** Vira sits in her boat at the edge of the moat, smiling, but her eyes are cold. Behind her, in the same
picture, Florin climbs out of the moat, dripping, and squelches after his men in his one shoe, and the armies are
turning to go.

> **VIRA** · `vira-remember` · quiet, silky menace  
> "I will remember this."  
> 「这笔账，我记下了。」

**V.21** The five armies turn and leave by the five roads. After Vira's line there are at most 3 s, chapter VI's card
included:
- on the gatehouse the emperor is still laughing; beside him Selene's laughter has already stopped, and she watches the
  armies' backs with a face no one can read (one picture);
- on the wall, Bram watches them go, and the thing in his chest that he could not name has a name now. Chapter VI's
  card comes up over him.

> **MUSIC** · the main theme in a minor key, slow

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0). The armies leaving, Florin out of the moat, the
emperor, Selene and Bram had no words at all: about 11 s, and with chapter VI's card and Pell's second lighting about 15
s to the next line. Florin and the armies' turn now play behind Vira's line; the emperor and Selene share one picture;
Bram's look ends the chapter under the card.)*

---

### Chapter VI · Again, and Again (about 30 seconds)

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
slowly, lips pressed tight, and the beams leap out again. All of it under the narrator's line, which starts on the cut.

**ON SCREEN** · VI · Again, and Again · 六 · 一而再，再而三 (over Bram at the end of V.21)

> **SFX** · the fire catching (as in V.3, shorter)

> **NARRATOR** · `n-again` · weary  
> "To hear Selene laugh again, Aurelian lit the beacon a second time, and a third."  
> 「为了再听褒姒笑一声，幽王第二次、第三次点燃了烽火。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the card plays inside the gap at the end of V.21, and
Pell's slow second lighting plays under the line instead of before it.)*

**VI.2** The second dawn.
- Only half the plain fills: Florin's mariners, and George and Tusker with the men of Jin. Ignis's road, Vira's road and
  Aaron's road stay empty.
- On the gatehouse, the emperor laughs and raises his cup. Selene gives only a thin smile, already bored.

> **NARRATOR** · `n-fewer` · wry, slowing at "only Florin" (the line continues over VI.3)  
> "The second time, half the lords came. The third time... only Florin, riding a pig."  
> 「第二次，只来了一半领主。第三次……只有弗罗林骑着一头小猪赶来。」

**VI.3** The third dawn, grey and empty, under "The third time... only Florin, riding a pig.". Down the empty road comes
one rider: Lord Florin, in his nightshirt and nightcap again, on a saddled pig. He holds a carrot on a stick out over
its snout to make it go. The pig trots after the carrot with great dignity, and is under the gate as the line ends.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the pig's trot ran on past the line. It now reaches
the gate as the line ends.)*

> **SFX** · the pig's trotters on the road; contented grunts

**VI.4** Florin lets the carrot drop, and the pig stops under the gate. He looks up. From the narrator's last word to
Florin's first is at most 2.5 s.
- On the gatehouse stand the emperor with his cup and Vesper with the pot. Selene has not even come out.
- The emperor raises his cup to him, a little uncertainly.
- Florin's face goes through disbelief and into fury on "Another prank?!". On "I'm going back to bed!" he swings the
  carrot to the other side, the pig turns round after it, and he trots away without looking back.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the stop, the look up, the cup and his face ran
about 6 s before his line, and the turn and the trot away 2.5 s after it. His face and the turn now play under the
line.)*

> **FLORIN** · `florin-done` · grumpy and furious, fed up  
> "Another prank?! That's it—I'm going back to bed!"  
> 「又是恶作剧？！受够了——我回去睡觉了！」

> **SFX** · the pig's trotters going away

**VI.5** Another night, and the beacon burns again. All of it under the narrator's line, which starts as the pig trots
away.
- No army comes. The plain stays empty until morning.
- On the gatehouse the emperor waits alone with a cup that has gone cold.
- On the summit, Pell sits beside the fire and looks at the dark, empty roads, as the line ends. Chapter VII's card
  follows at once.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the four pictures came before the line and Pell's
look ran on after it, before chapter VII's card. They now play under the line.)*

> **AMBIENCE** · wind over the empty plain; a lone owl; the beacon fire's crackle far above

> **NARRATOR** · `n-nobody-came` · quiet, final  
> "After that, when the beacon burned, nobody came at all."  
> 「从那以后，烽火再亮，再也没有人来了。」

---

### Chapter VII · The Obsidian Door & The Siege (about 4 minutes)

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

**VII.1** Mordrek's camp in the ash. The chapter card plays over its first picture, and the narrator begins as the card
fades; the rest is under the line.
- On "Queen Maren's father": Maren sits by a brazier in her blue gown, grey with dust now. Ilian, older than when he
  left the Citadel, sits beside her.
- On "Lord Mordrek swore vengeance": a little way off, Mordrek stands alone before the Obsidian Door and stares into its
  empty frame, in which nothing is.
- *A queen of the Citadel,* he thinks, *walked out of her own hall like a servant. My grandson's crown was handed to the
  child of a woman who would not even smile.*

**ON SCREEN** · VII · The Obsidian Door & The Siege · 七 · 黑曜石之门与镐京之围

> **AMBIENCE** · wind over ash; the slow drip of the crying obsidian

> **MUSIC** · low strings; a choir murmuring

> **NARRATOR** · `n-queen` · dark, measured  
> "Outraged by his daughter's disgrace, Queen Maren's father Lord Mordrek swore vengeance at the world's edge."  
> 「因爱女受辱、外孙被废，申后之父申侯在世界尽头立下复仇之誓。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the card and about 3 s of the camp came before the
line. The camp now plays under it.)*

**VII.2** He turns his face east, toward the far Citadel, and speaks to it. His voice shakes with rage.

> **MORDREK** · `mordrek-oath` · cold, shaking rage  
> "You dishonored my house and stole my grandson's crown. Now let the dark take yours!"  
> 「你羞辱我族、夺我外孙王储之位。现在，让黑暗来收走你的王冠吧！」

**VII.3** He strikes flint and steel inside the obsidian frame, at most a second after his oath. The narrator's line
starts on the second strike and runs over the rest.
- A spark, and the Door fills from edge to edge with swirling violet light ("he unlocked the Obsidian Door").
- Out of it, stooping under the lintel, step the End-Walkers, tall and thin and black, their purple eyes opening one by
  one. Behind them come the hooded cultists with their glowing staffs.
- Last of all, on "awakening Vex-Ahl's host!", a head taller than any of them, comes Vex-Ahl, the Harbinger. Cyan light
  runs along his horns and his ribs, and his long blade trails a cyan edge. He straightens out of the Door at most a
  second and a half after the line.

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13) and story consistency: the flint, the
spark and the Door filling came before the line that tells them, and Vex-Ahl's coming after it ran about 4 s, with
VII.4's first picture, with no sound of its own. They now play under the line, in its order.)*

> **SFX** · flint on steel: two sharp strikes; then a rushing, whispering wind as the Door fills, like sand poured over
> stone and many voices breathing at once (steady, no pitch slide, no boom)

> **NARRATOR** · `n-door` · rising to a terrible climax  
> "Allying with the outer Shadow Raiders, he unlocked the Obsidian Door—awakening Vex-Ahl's host!"  
> 「他联合关外犬戎，打开了黑曜石之门——唤醒了犬戎王的大军！」

**VII.4** Vex-Ahl looks east across the land toward the Citadel, as though he can see it from here. He cannot: the
Citadel is days away, and nothing of it is in the picture, only the ash plain to its own horizon.

*(Changed 2026-12-03, places far apart (`GUIDELINE.md` section 0): said plainly, so that no plan puts the Citadel on his
horizon. The same holds for Mordrek's look east in VII.2.)*

> **VEX-AHL** · `void-take` · slow, echoing, resonant command  
> "The surface crowns have grown soft. Take the Citadel!"  
> 「地表的王冠已经腐朽。踏平镐京！」

> **CROWD** · the End-Walkers · a dry clicking and rasping from a hundred throats

**VII.5** Maren rises from the brazier and draws back with Ilian beside her as the host streams past them toward the east. She
understands now what her father has done, and her face shows it.

Ilian looks at his grandfather, then east, to where his father is. *He had wanted his father to be sorry. He had not
wanted this.*

Mordrek does not turn round.

> **CROWD** · the End-Walkers · the host's clicking and rasping (VII.4) going on as it streams past Maren, then fading
> east

*(2026-12-07, the user on clip 14, B-34: "In this scene Queen Maren's arm movement is not necessary. Don't let Queen Maren's do arm movement." VII.5 now says she draws back with Ilian beside her; no arm moves.)*

> **MUSIC** · the choir swells, dark

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with one timing. The
host's clicking and rasping is heard while it streams past Maren. Once it has gone, Ilian's look and Mordrek's back take
at most 2.5 s before the bells of VII.6.)*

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
  - **The horde:** hundreds of End-Walkers with long black swords; wither cultists, some pushing the ram, the rest
    loosing fire arrows; Vex-Ahl.
- **Mood:** desperate, heroic, thunderous.
- **The shape of the fight** (the user's rule for battles: hard, not one-sided):
  - the Citadel wins the first round from its walls;
  - the End-Walkers' blinking takes the wall-walk back and makes it a tie;
  - the ram breaks the gate;
  - the shield line holds the passage for a while;
  - Vex-Ahl himself decides it.
- **Told in orders and in its own sounds** (`film/README.md`, general guideline 13; `GUIDELINE.md` section 1): every
  round is carried by an order, a line, a cry or the sound of what happens in it (the bells, the volleys, the fire, the
  ram on the gate, steel on shields), and no stretch of fighting runs more than 3 s without one. The sergeants' shouts
  are CROWD cues with words, subtitled (C14).

**VII.6** Dusk.
- **The alarm:** the city's bells ring. On the plain to the south the horde comes on at a run, End-Walkers loping with
  long strides.
- **The ram:** behind them the cultists push it on its wheels: a great trunk of dark oak capped with blackstone and
  roofed with planks against arrows.
- **The walls:** Praetorians run to their places, archers nock their arrows, and a sergeant bellows down the line.

> **SFX** · alarm bells; many feet running on stone; arrows drawn from quivers and nocked

> **CROWD** · a Praetorian sergeant · shouted  
> "To the walls!"  
> 「上城墙！」

> **CROWD** · the horde · rasping and clicking, coming closer

> **MUSIC** · the siege music begins: strings driving, horns, stick drums

*(Restored 2026-12-03 to the approved text: under the widened rule (`film/README.md`, general guideline 13) the alarm
bells, the horde's rasping and the sergeant's shout are meaningful sounds, and the beat passes as written.)*

*(Changed 2026-12-08, the user's decision (B-43): "archers string their bows" is now "archers nock their arrows", with the sound "arrows drawn from quivers and nocked". The game's bow is always strung, and the archery skill nocks an arrow but cannot string a bow.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the cultists push the ram on its wheels, no longer haul it: men pushing on straight arms as they walk and run are `body-acting`'s, and no skill hauls on ropes (VII.14 and VII.15 follow).)*

**VII.7** On the corner of the west wall stands the young archer, a boy in his first battle.
- He draws on the sergeant's "Draw!", holds through the held breath, his face white and fierce, and looses on "Loose!".
  His arrow drops into the leading End-Walker, which folds and goes down at the edge of the moat.
- Around him the archers loose on the same order, one after another down the line, and cheer as they reach for the
  next arrow. More of the black shapes fall at the water's edge, and the runners behind leap over them and come on.
- The first round goes to the walls. The boy breathes out, shaking, his eyes wide, but he did it. *(Seen in the cold
  open, P.2.)*

> **CROWD** · a Praetorian sergeant on the wall · **new** · shouted down the line, a held breath between the two words  
> "Draw!... Loose!"  
> 「拉弓！……放箭！」

> **SFX** · a bow's creak, the release, the arrow's hiss, a thock; then a volley: many strings, many hisses

> **CROWD** · the Praetorians on the wall · a fierce cheer

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with the sergeant's new
order timing the boy's shot (the user's note N-27: the young archer intense, with a shout). The shot, the cheer and the
volley are meaningful sounds, and the boy's shaking hands take at most 2 s before VII.8's volleys.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the rank looses as `archery`'s rank does, one after another 0.2-0.5 s apart after the order, never together, and cheers with its faces and voices as it nocks again (`archery`'s reload, `facial-acting`): a fist raised from a hand that holds a bow or its string is no skill's, and it bent the string in round 03 (B-43). The horde's front no longer checks: the End-Walkers rush and never stand (N-30), so the runners behind leap over the fallen (`body-acting`'s leap) and come on. The boy's shaking is in his breath and his face (`facial-acting`): `body-acting`'s arm gestures tremble only in a cower.)*

**VII.8** Volley after volley goes out from the walls. Then the cultists loose fire arrows, and they arc back over the
battlements onto the city's roofs. They stand in the timbers, the roofs catch, and the sky over the Citadel turns to fire. *(Seen in the
cold open, P.3.)*

*(Restored 2026-12-03 to the approved text: the volleys and the fire bursting on the roofs are meaningful sounds, so the
beat passes as written.)*

> **SFX** · volleys hissing out; flame tearing through the air; arrows striking into the roofs; timbers catching
> with a roar

> **NARRATOR** · `n-walls` · urgent, heroic  
> "Vex-Ahl's shadow horde fell upon the walls as Praetorian arrows filled the burning sky."  
> 「犬戎大军扑上城墙，王城禁军的箭雨划破了燃烧的夜空。」

*(Changed 2026-12-08, the user's decision (B-43): the cultists' fire is fire arrows loosed from the game's bows, no longer fire thrown from their staffs; the user: "I don't think there is fireball throwing in the story". The fire still arcs over the battlements and sets the roofs burning, and is still the cultists' (N-28).)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): "Tiles burst" is gone: no skill bursts tiles with an arrow. The fire arrows stand IN the roofs as `archery`'s arrows stand in what they hit, and the game's fire catches on them.)*

**VII.9** The End-Walkers blink. One moment they are on the plain; the next, with a flicker of violet, they stand on the
wall-walk among the archers. The sergeant's shout comes as they appear. Fights break out all along the wall:
- a Praetorian takes an End-Walker's cut on his shield, then leans back out of its next cut at his neck;
  *(Changed 2026-12-08, the user's note B-51: every blow is stood for its own two figures by the sword-fight kit. A guard's cut back at a neck 0.6 m above his own is not a blow the skill makes, so the guard leans out of the End-Walker's level cut, as the test's act III has a man lean out of one.)*
- an End-Walker rushes at an archer along the wall, and his arrow brings it down almost at his feet;
- a guard is cut down and lies still where he fell;
- another bashes an End-Walker with his shield and kicks it back through a gap in the battlements, off the wall.

The walls are a tie now.

> **CROWD** · a Praetorian sergeant on the wall · **new** · shouted as they appear among the archers  
> "On the wall! Swords!"  
> 「上城了！拔剑！」

> **SFX** · each blink: a sharp rush of displaced air; steel on steel; steel on wooden shields; a body falling from
> the wall

> **CROWD** · the wall · shouts, grunts of effort, a man's cry cut short

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with the sergeant's new
order as the End-Walkers appear. The blinks, the steel, the cries and the body falling from the wall are meaningful
sounds, so each fight keeps its exchange.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the archer no longer drops his bow and draws a sword: no skill drops a bow or draws a sword from its sheath, and `archery`'s single shot, its arrow IN the body, makes the same moment. The shove off the wall is `sword-fight`'s shield bash and kick (its test's S7), and the body's fall from the wall follows the kick.)*

*(Changed 2026-12-08, the user's note B-45: "the distance for shooting arrow here is too close. The guard should shoot at end-walker that are further away on the wall". The archer looses at an End-Walker further along the wall-walk, no longer from a few paces.)*

*(Changed 2026-12-08, the user's note B-46: "this end-walker just stand there to be shot. You should make it more intense by making the end-walker rush to the guard and got shot almost when it almost reached the guard". The End-Walker runs at the archer along the wall-walk, and the arrow drops it almost at his feet.)*

**VII.10** On the gatehouse battlement, under his banner, the emperor clutches the parapet as arrows hiss past him, and
cries out at once. His laurel is crooked. Under the cry, Bram, beside him, turns and orders the signal fire lit with his
sword arm straight at the iron brazier on the gatehouse roof; two Praetorians thrust torches into it, and it catches with
a roar at most a second and a half after the cry. *(Seen in the cold open, P.4.)*

> **AURELIAN** · `k-help` · panicked, voice cracking  
> "Light the Great Beacon! Call the five realms! Save me!"  
> 「快点大烽火台！叫诸侯来！救我！」

> **SFX** · the signal brazier catching with a roar

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): Bram's order, the torches and the brazier came after
the cry, about 4.5 s. Bram's order now plays under it.)*

**VII.11** On the summit, Pell has been awake all night, watching the fires below. He sees the signal blaze up on the
gatehouse.
- There is no joy this time. He lights the beacon slowly, and the pillar of light climbs into the smoke.
- He speaks quietly to an emperor who is far below and cannot hear him. His face is sad and afraid.

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with one timing. From the
signal fire's roar (VII.10) to the beacon's catching is at most 3 s, so his slow hand stays, and he speaks as the pillar
climbs.)*

> **SFX** · the beacon's fire catching

> **PELL** · `pell-anyone` · sad, quiet, afraid  
> "It's lit, Majesty... but will anyone come?"  
> 「点了，陛下……可是，还会有人来吗？」

**VII.12** In each realm, someone sees the light, far off on the horizon at night (the one thing seen from afar). Each
lord's look before his line is at most a second, and each acts under his own words; Aaron's silence before his "No." is
the longest, at most 2.5 s.
- **Qin:** on his fortress wall, Ignis looks at the white pillar on the horizon. On "Let it burn." he turns his back on it
  and walks away along his wall.
- **Qi:** in his great canopied bed, propped on his pillows, Lord Florin half opens his eyes at the light in the
  open doorway beyond his feet, groggy. Under his line he claps both hands over his head and screws his eyes shut.
- **Yan:** on the rampart in the snow, Aaron looks at the light a long time.
- **Jin:** in the yard, Old George and Tusker-Khan stand side by side, looking at the light. After Tusker's line they look
  at each other, and nobody moves: at most a second.
- **Chu:** on her deck, Vira takes her tea from the little table at her side, sips it and watches the light,
  smiling.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): Ignis's "long moment" and his walk inside, Florin's
roll and Aaron's long look each ran 2.5-3.5 s around their lines. The actions now sit under the lines, and the looks are
short, except Aaron's silence, which is the joke and keeps 2.5 s.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): Florin no longer opens one eye, pulls the quilt over his head and rolls over: `facial-acting`'s lids open both eyes together (its `groggy` face is his half-open look), and no skill pulls a quilt or rolls a body in bed. Both hands over the head is the arm-gestures test's cower (G16).)*

*(Changed 2026-12-08, clip 16 round 01, the skills rule (B-44, B-45; `film/README.md`, "The first rule", item 3) and the world: Ignis walks away along his wall, no longer inside: no door leads from Qin's wall walk into the gatehouse (W-40), and a turn on the spot and a walk by a route are `body-acting`'s (`cineGait.route`). Florin sees the light in the open doorway beyond his feet, no longer in his window: his only window faces east and the beacon stands due west (W-41); his bed faces the west doorway. He is propped on his pillows: the arm-gestures test's `cower` (G16) is made on an upright trunk. Vira's tea stands on a little table at her side: the arm-gestures test's `drink` (G8-G9) takes the cup off a table.)*

> **IGNIS** · `ignis-burn` · flat, dismissive  
> "Another joke. Let it burn."  
> 「又是玩笑。让它烧吧。」

> **FLORIN** · `florin-bed` · muffled, from under his hands (the recorded take stands)  
> "Fool me three times... goodnight."  
> 「骗了我三次……晚安吧您。」

> **AARON** · `aaron-no` · after a long silence; flat  
> "...No."  
> 「……不去。」

> **GEORGE** · `george-go` · uncertain, almost hoping  
> "Should Jin ride?"  
> 「晋国要出兵吗？」

> **TUSKER** · `tusker-decide` · sulky, old grievance  
> "You decide. You ALWAYS decide."  
> 「你决定。反正总是你决定。」

> **VIRA** · `vira-remembered` · soft, satisfied  
> "I remembered."  
> 「我可一直记着呢。」

*(Changed 2026-12-08, the user's note B-47: "apart from the main beacon, there should be many smaller beacon shooting the light beam, if you check previous clips". As in V.4, the chain of beacon towers is lit with the Great Beacon: wherever its light is seen in VII.12-VII.13, many smaller beams stand beside the great white pillar.)*

**VII.13** Back at the Citadel the fight goes on, and behind the city the beacon burns on its mountain. Between blows a man on the
wall glances over his shoulder at the road south, and it stays empty.

> **NARRATOR** · `n-no-help` **changed** · heavy  
> "The beacon burned hour after hour. Not a single banner answered."  
> 「烽火烧了一个时辰又一个时辰，却没有一面旗帜前来回应。」

*(Changed 2026-12-08, clip 16 round 01, the skills rule (B-44; `film/guides/CAMERA_SHOTS.md` §21, at most five in focus): the men glancing at the roads are one Praetorian in his fight on the walk, glancing over his shoulder between two of `sword-fight`'s blows (its act III, filmed as its test films it), with the arm-gestures test's `look`; the road is the south road, the only one the world has (W-30).)*

**VII.14** The ram reaches the gate.
- Inside, the Praetorians brace their shields against the oak leaves, and a sergeant shouts.
- Outside, the cultists push the ram back on its wheels and run it at the gate.

> **CROWD** · a Praetorian sergeant · shouted  
> "Brace!"  
> 「顶住！」

> **SFX** · the ram's first blow: a heavy wooden crack, and the iron bar jumping in its brackets (short; wood and iron;
> no low boom)

**VII.15** Again, and the gate cracks. Between the blows the sergeant shouts again. Again, and the oak bar splits. On the
fourth blow the gate bursts inward, and the men bracing it are thrown back across the passage. *(Seen in the cold open,
P.1.)*

> **CROWD** · a Praetorian sergeant at the gate · **new** · shouted between the blows, his shoulder to the oak  
> "Hold! Hold the gate!"  
> 「顶住！顶住城门！」

> **CROWD** · the cultists · a rasping grunt in rhythm with each run at the gate

> **SFX** · the gate giving way: the oak bar snapping with a bright crack, planks splitting and splintering, iron bands
> ringing as they tear, the leaves slamming back against stone, chips of stone pattering down

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): VII.14 and VII.15 are as approved,
with the sergeant's new order between the blows. The ram's blows and the cultists' grunts with each swing are
meaningful sounds, so the four blows keep their weight. The ram reaches the gate within 1.5 s of the narrator's line.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the cultists push the ram back and run it at the gate on its wheels, no longer haul it back on ropes and swing it (VII.6): men running with a straight-arm push are `body-acting`'s, and no skill hauls on ropes. The Praetorians brace their shields as `archery`'s shield line braces against a volley; a shoulder set against a gate is no skill's.)*

**VII.16** End-Walkers pour through the gap. In the passage the Praetorians close up into a line, shield to shield. The
first to reach it are taken on the boards and cut down or thrown back by a shield's bash, and the line holds.

> **CROWD** · a Praetorian sergeant, then the line · shouted, then a roar from the line  
> "Shields!"  
> 「举盾！」

> **SFX** · shields slamming together, wood on wood; blades hammering on boards

*(Restored 2026-12-03 to the approved text: the gate's burst (VII.15), the shout, the shields and the line's roar are
meaningful sounds, and the pour-through before the shout is under 3 s, so the beat passes as written.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the first rush no longer "breaks on" the line, a mass pressed against a mass (`film/README.md`, general guideline 12): it is single fights at the line, each `sword-fight`'s (a cut on a board, S6; a bash, S7; a man cut down, S10).)*

*(Changed 2026-12-09, clip 17 round 02 (the user's notes of 2026-12-08: far fewer End-Walkers, each one doing something the scene needs; the sword fights at the sword-fight test's level): the line closes up at the passage's inner mouth, a few steps back from where the men were thrown, where a lens can stand beside a fight and see both fighters whole (inside the passage the towers stand too near for it). The first to reach it: the man at the line's west end takes an End-Walker's cut on his board and cuts him down, then takes a second's and drives him back with his shield's bash; two more hammer at the boards of the line's other end. No mass is shown behind them.)*

**VII.17** Bram looks up. The emperor comes running down from the gatehouse, white with terror.
- Bram's order to run comes first. On "I'll hold the gate!" he turns back to the gate. *He had sworn an oath too,* he
  thinks. *Somebody had to keep one.*
- After the line, one picture of at most 2 s: the emperor runs up the burning avenue toward the palace and the north
  postern, Valen running at his side and Selene a few steps behind.

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): the run up the avenue, the snatching
of Valen and Bram's turn ran about 6 s after his line with no meaningful sound. His turn is now under the line, and the
flight is one picture. His thought stays here, and he speaks it aloud in VII.21.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the emperor runs down from the gatehouse (there is no stair from the walk, W-28), and Valen runs at his side, no longer snatched up and carried: running is `body-acting`'s, and no skill carries a person in its arms. VII.23 and VII.26 follow.)*

> **BRAM** · `b-go` · a brave shout over the battle  
> "Majesty, run! I'll hold the gate!"  
> 「陛下快走！我来死守城门！」

**VII.18** *(Optional: C10. The user kept it, 2026-12-03.)*
- On the steps of the throne dais, on his way north to the postern, lit by burning roofs, the chest of emeralds that two servants were dragging behind
  Vesper is dropped and breaks open, and its emeralds spill and scatter down the marble, as the game spills the items of a
  broken chest. The picture opens on the burst.
- Vesper drops to his knees and snatches them up, one hand and then the other, whimpering his line.
- A tall shadow with purple eyes falls across him. He looks up, and we leave him there: at most 2 s after his line, and
  then the melee in the gateway (VII.19).

*(Changed 2026-12-08, clip 17 (the world first: `film/README.md`, "The first rule"): the world has no north postern and no steps by the north wall (CONTINUITY 3.15); the steps are the quartz steps of the throne dais at the forum's north end, on Vesper's way north.)*

> **SFX** · emeralds cascading down marble steps: a bright, clattering rain of gems

> **VESPER** · `g-emeralds` · **new** · a thin, frightened, greedy whimper as he scrabbles  
> "My emeralds... my emeralds!"  
> 「我的绿宝石……我的绿宝石！」

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): his hurry through a side street ran on
from the emperor's flight (VII.17) for about 4 s with no meaningful sound, so it is cut, and the picture opens on the
chest bursting. His whimper has words: the user kept the beat and its new line (2026-12-03).)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the chest is the game's, and its emeralds spill as the game spills a broken chest's items (`src/chest.js`), not poured like water by hand. Vesper snatches them up one hand at a time, as the arm-gestures test picks a thing up (G6).)*

**VII.19** The melee in the gateway, by firelight. It is a string of single fights, each a sword's reach apart:
- Bram takes an End-Walker's cut on his shield, steps in and cuts it down;
- a young Praetorian ducks under a blade, and the man beside him cuts the End-Walker down;
- another is struck and goes down where he stands, and does not rise.

One by one, the line thins. The fallen lie in the passage.

> **SFX** · steel ringing on steel; blades on shields; men's breath and grunts

> **CROWD** · the gateway · the battle's roar rising and falling

*(Restored 2026-12-03 to the approved text: the steel, the men's grunts and the gateway's roar are meaningful sounds, so
the melee passes as written. Bram's "Hold the line!", added in the first pass, is dropped.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the young Praetorian is saved by the man beside him cutting the End-Walker down: a rescue parry by a third man is not built in `sword-fight` (its known limits), and a duck (S9) and a finisher (S10) are.)*

*(Changed 2026-12-09, clip 17 round 02: the three single fights are seen in this order: the man who is struck, Bram, the young Praetorian. One End-Walker beats down the man at the line's west end and comes on at Bram, who takes his cut on the shield, steps in and cuts him down; the young Praetorian and the man beside him (the sergeant) meet theirs at the line's other end. Two more of the line are lost unseen while the film is in the forum (VII.18). The End-Walkers who fight hold their blades in the left hand, as Vex-Ahl does, so that both blades are on the lens's side.)*

**VII.20 The Harbinger.**
- Vex-Ahl comes in stooping through the broken gate, past the ram, and straightens inside it. He is a head taller than any man there. His horns are
  lit cyan, and his long blade hangs low in his hand.
- Two Praetorians lock their shields together in front of him on a sergeant's shout.
- His great sweep crashes into the first shield and its backswing into the second, and both men are hurled back across
  the stones. *(Seen in the cold open, P.5,
  from the sweep on, without the shout.)*

> **CROWD** · a Praetorian sergeant in the passage · **new** · shouted as the giant ducks in  
> "Lock shields!"  
> 「盾牌合拢！」

> **MUSIC** · the choir, dark and huge, over the strings

> **SFX** · the blows on the two shields: a splitting crack of wood, a scrape of steel; two men's armour clattering across
> stone

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with the sergeant's new
order as Vex-Ahl straightens. The order, the sweep's crash and the men thrown across the stones are meaningful sounds.)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the sweep meets one shield and its backswing the other: `sword-fight` throws a man by one heavy blow on one board, and has no blow that meets two (P.5 follows).)*

*(Changed 2026-12-08, clip 17 (the world first, and `body-acting`'s rise: hips leading, the head after): the gate's arch stands 6 m clear (CONTINUITY 3.3) and Vex-Ahl is about 2.4 m, so there is nothing to duck under: he comes in stooped, as a hunter does, and straightens to his height inside the arch.)*

*(Changed 2026-12-09, clip 17 round 02: Vex-Ahl comes in east of the ram; the two who lock shields before him are the young Praetorian and the sergeant, the last of the line beside Bram.)*

**VII.21 Alone.** Bram stands in the arch with the last of his men down around him. He and Vex-Ahl fight.
- **Even:** blade meets blade, and the sparks jump. Bram is quick and Vex-Ahl is strong. A dodge, a turn, a cut that
  finds the Harbinger's pauldron in a burst of sparks.
- **Thrown:** Vex-Ahl's overhead blow comes down on Bram's shield and shatters it, and Bram is thrown down onto the
  stones. *(Seen in the cold open, P.6.)*
- **He rises,** and speaks: he is wounded, his shield arm hangs at his side, and his face is set against the pain. He is the Citadel's hero,
  and he fights on. He says aloud what he thought as he turned back to the gate (VII.17).
- **The last charge:** he runs at the giant with a hoarse cry. Steel on steel, once, twice.
- **The end:** then the Harbinger's blade finds him. Bram sinks to his knees beneath the arch, his sword still in his
  hand, and falls forward onto the stones.

> **BRAM** · `b-oath` · **new** · hoarse, wounded, quiet and certain, rising with his sword  
> "I swore an oath. Somebody has to keep one."  
> 「我立过誓。总得有人守住它。」

> **SFX** · steel ringing on steel; sparks hissing; the scrape of a blade on a pauldron; the shield bursting (wood
> cracking, an iron rim ringing); a body thrown onto stone; at the end, his armour striking the stones as he falls
> forward

> **BRAM** · *no words* · a hoarse battle cry as he charges; at the end, one breath going out of him

> **MUSIC** · everything at once, then cut away to a single high string note as he falls

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with Bram's new line as he
rises (the user kept it, 2026-12-03). It is the thought VII.17 gave him ("he had sworn an oath too"), spoken. The steel,
the shield bursting, his battle cry and his last breath are meaningful sounds, so the duel keeps its length, and the
narrator's line stays after his fall (VII.22).)*

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): the cut on the pauldron strikes sparks, as `sword-fight`'s blade does, and leaves no score mark; the blood in his beard is gone: no skill paints a wound. His pain is in his face (`facial-acting`) and his hanging arm.)*

*(Changed 2026-12-09, clip 17 round 02 (the user: the fight with Vex-Ahl at the sword-fight test's level): the duel is fought at the passage's inner mouth, in front of the arch and not beneath it, so that it can be filmed as the test films its duel; Bram falls there. The narrator's take still says "fell beneath the arch": a retake ("fell before the arch") is the user's to ask for. The blows, in order: the giant's diagonal on Bram's blade, Bram's cut on his, his backhand on Bram's, the overhead held in a bind, the throw-off and a rising cut Bram steps back from, a low sweep taken on the board, a head cut ducked (the dodge), Bram's rising cut out of the duck stopped on the pauldron (the turn), the overhead that breaks the board; after the oath his run in, two cuts on the giant's parries, and the level cut that finds him.)*

**VII.22** Vex-Ahl steps over him and walks on up the avenue, and the horde pours past behind him.

> **NARRATOR** · `n-bram-fell` · solemn, proud  
> "Commander Bram held the shattered gate alone against Vex-Ahl, and fell beneath the arch."  
> 「布拉姆统领独自在碎裂的城门下迎战犬戎王，最终壮烈倒下。」

*(Restored 2026-12-03 to the approved text: the first pass had moved this line into the duel; it is back after Bram's
fall.)*

*(Changed 2026-12-09, clip 17 round 02: Vex-Ahl goes past the fallen man's head and shoulder, not across his body (a walked figure crossing a lying one would go through him), and on up the avenue; the horde pours past on both sides.)*

#### C · The Fall

- **Where:** the switchback path up the mountain behind the city; the summit; the Great Beacon blazing; Pell's hut.
- **When:** the last hour before dawn.
- **Light:**
  - the beacon's fire and its pillar of light, the only light on the summit;
  - far below, the city burning;
  - at the very end, the first grey in the east.
- **Who:** Aurelian, Valen, Selene, Pell; End-Walkers; Vex-Ahl.
- **Mood:** tragic and quiet.

**VII.23** The emperor hurries up the switchback path with Valen at his side and Selene behind him.
- Below them the city burns. Above them the beacon blazes like a lighthouse.
- Behind them, far down the path, purple eyes are climbing, following its light.

*(Restored 2026-12-03 to the approved text: with the narrator's line on Bram back at the end of VII.22, this line starts
about a second after the cut, as written.)*

> **SFX** · gravel sliding underfoot; the emperor's ragged breathing; far above, the roar of the beacon's fire

> **NARRATOR** · `n-peak` · grim irony  
> "Aurelian fled with young Valen to the Great Beacon—whose flame guided Vex-Ahl straight to them."  
> 「幽王带着伯服逃上骊山烽火台——而正是那道光柱，为犬戎王指明了方向。」

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): Valen climbs at the emperor's side, no longer carried in his arms (VII.17): no skill carries a person. In VII.26 the emperor steps in front of the boy, no longer pulls him behind: a step is `body-acting`'s, and no skill pulls one body by another.)*

**VII.24** On the summit, Pell stands beside the fire. The emperor falls to his knees in front of the beacon and stares
out over the land: at the roads, at the dark, at nothing coming.

> **AURELIAN** · `k-why` · broken, bewildered  
> "The beacon is lit... why did no one come?"  
> 「烽火明明点着了……为什么没有人来？」

**VII.25** Pell looks down at him without anger, only sorrow.

> **PELL** · `pell-taught` · gentle, sad, wise  
> "Because you taught them not to, Majesty."  
> 「因为是您亲手教会他们，不要来的，陛下。」

**VII.26** One by one, with flickers of violet, End-Walkers appear in a ring round the summit.
- Vex-Ahl walks up the last steps.
- The emperor steps in front of Valen, between the boy and the blade. It is the one brave thing he does in his
  life.
- Selene stands still. She does not run, and she does not weep.
- Vex-Ahl raises his blade, and the picture goes black before it falls.

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with one timing. The
blinks are meaningful sounds, and the last End-Walkers blink in while Vex-Ahl walks up the last steps. From the last
blink to the narrator's line in the black is at most 3 s, which the brave act, Selene and the raised blade share. The
emperor's act has no line (the user, 2026-12-03).)*

> **SFX** · blinks round the summit, each a rush of air; heavy footsteps on stone; a blade drawn back; then sudden
> silence

**VII.27** In the black, the narrator speaks. Then the laurel crown falls onto the stone with a ring, and comes to rest
in the ash at the foot of the beacon.

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): the crown no longer rolls: no skill rolls a thing. Its fall and its rest are the game's, as the game drops an item (`spawnDroppedItem`: it falls, settles and lies), without the game's spin.)*

*(Restored 2026-12-03 to the approved text: the crown's ring on the stone and its roll are meaningful sounds, so its
fall after the line passes as written.)*

> **NARRATOR** · `n-king-dies` **changed** · solemn, tragic, like the tolling of a great bell  
> "In the last hour before dawn, Vex-Ahl struck down both Emperor Aurelian and his young heir Valen."  
> 「黎明前的最后一个时辰，犬戎王挥下利刃，幽王与伯服双双殒命骊山。」

> **SFX** · the crown on stone: a light metal ring, then a stop in soft ash

**VII.28** Two End-Walkers walk Selene down the far side of the mountain into the dark, one on either side of her. She looks back once, at the
beacon. Nobody could say what is in her face.

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): the End-Walkers walk her down between them, no longer lead her: no skill holds one body by another. Each walks by a route at her pace (`body-acting`), her dress by `robeWalk`; her look back is `facial-acting`'s, the head leading the eyes.)*

*(Restored 2026-12-03 to the approved text: from the crown's roll to this line is at most 3 s.)*

> **NARRATOR** · `n-selene-taken` **new** · quiet, almost tender  
> "Selene, who had laughed only once, was carried off into the dark."  
> 「一生只笑过一次的褒姒，被掳进了无边的黑暗。」

**VII.29** Vex-Ahl passes Pell as though the old man were a stone, and the End-Walkers blink away after him. In the next
picture Pell sits on his bench beside his beacon, alone, and chapter VIII's card comes up over him. The first grey in the east, the fire sinking
to embers and the pillar of light going out open chapter VIII, under its first line (VIII.1).

> **SFX** · the End-Walkers blinking away, each a rush of air; the fire dying: the crackle thinning to the tick of
> cooling embers

> **AMBIENCE** · dawn wind over the summit; ash stirring

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): Pell is seen seated on his bench (II.4's bench, I-206) in the next picture, no longer sitting down in the shot: no skill sits a man down. The End-Walkers blink away as they blinked in (clip 15's blink, reused).)*

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved up to Pell sitting down;
the blink away is a meaningful sound, and after it Pell sitting down and the card over him take at most 3 s. The dawn and the beacon
going out moved under VIII.1's line: with chapter VIII's card and the ruins after them, they ran about 7 s with no
meaningful sound.)*

---

### Chapter VIII · Ashes of the Oath (about 1½ minutes)

- **Where:**
  - first, the summit, where the beacon goes out over the smoking city far below (moved from VII.29);
  - the ruins of the Hallowed Citadel: blackened marble, fallen columns, the broken gate, the forum;
  - the east road;
  - the Eastern Keep's cramped hall;
  - each realm's stronghold again, briefly;
  - at the end, the ruins again, and each realm once more.
- **When:** dawn after the fall; days on the road; then the new court, months later.
- **Light:**
  - a grey dawn through smoke over the summit and the ruins, the beacon's last embers;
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

**VIII.1** Dawn over the Hallowed Citadel. The chapter card is over Pell at the end of VII.29, and the narrator's line
starts on the cut; all of it is under the line.
- On "The grand Hallowed Citadel": the summit at the first grey of dawn. The beacon's fire sinks to embers and its
  pillar of light thins and goes out, and far below the city smokes. (The summit and the city are one place, an hour's
  climb apart.)
- On "lay in ruins": smoke rises from blackened marble. The gate is a broken arch.
- On "its marble halls blackened by fire": the avenue is grey with ash, and the banners hang blackened and still. There is no
  sound but the wind and a last crackle somewhere. As the line ends, Mordrek, Maren and Ilian come in through the
  broken gate (VIII.2).

**ON SCREEN** · VIII · Ashes of the Oath · 八 · 誓言之烬 (over Pell at the end of VII.29)

> **AMBIENCE** · wind through ruins; a last crackle of fire; ash stirring

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): the banners are the episode's own flags (I-03), blackened and hanging still, no longer torn rags: no skill or game piece tears cloth. The smoke rising from the blackened marble is `magic-vfx`'s smoke column and the scorched ground its scar that stays.)*

> **MUSIC** · a lament: a single wordless voice over strings

> **NARRATOR** · `n-ruins` · mournful  
> "The grand Hallowed Citadel lay in ruins, its marble halls blackened by fire."  
> 「昔日辉煌的镐京化作一片焦土，大理石殿堂惨遭焚毁。」

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the card, the dawn on the summit and the ruins were
about 12 s with no words between VII.28's line and this one. The dawn and the beacon going out moved here from VII.29,
and the ruins play under the line.)*

**VIII.2** Mordrek walks in through the broken gate with Maren and Ilian, at most 2.5 s, in one or two pictures:
- under the arch, Bram lies where he fell, face down with his sword still in his hand and his crimson cape across
  his back, and Maren kneels by him for a moment;
- Mordrek stops and looks round at what his vengeance has done to the city he was born to serve. He will never say it
  aloud, but his face shows it: horror.

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): the walk in, Bram under his cape, Mordrek's look and
Maren's kneel were about 8 s with no words. They are now one or two pictures, with Maren beside Bram and Mordrek's face
the last thing seen.)*

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): Bram lies as VII.21 leaves him, face down with his sword in his hand, and his own cape lies across his back as it fell with him (`body-acting`'s cape); no one lays a cape over him: no skill drapes cloth. Maren's kneel is the kneeling stance of the `archery` test's kneeling line, without a bow.)*

**VIII.3** In the ruined forum, before the blackened throne dragged out into the open, Ilian is already kneeling as the
narrator's line starts, and all of it is under the line.
- On "crowned": Mordrek sets the laurel on his head: blackened, dug out of the ash on the mountain.
- Behind them stand Warlord Ignis and Old George with Tusker, and their armies stand in ranks that fill the square. They came now, when
  there was no danger left, only a throne to be filled.
- Maren watches her son with tears she does not wipe away.
- Ignis watches the boy and thinks: *one who will owe us.*
- On the cheer, a few survivors raise their fists, no two together.

> **NARRATOR** · `n-ilian-crowned` · grave  
> "Amid the wreckage, Mordrek and the lords of Qin and Jin crowned Maren's displaced son, Prince Ilian, as Emperor."  
> 「废墟之上，申侯与秦襄公、晋文侯拥立昔日的废太子宜臼即位，是为周平王。」

> **CROWD** · the few survivors · a thin, ragged cheer

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): the armies are `army-rush-battle`'s hosts shown (instanced copies of polished figures, each man his own stance; a roll-call at shin height). Mordrek sets the laurel on Ilian's head as the arm-gestures test sets a thing down (G7). The survivors' cheer is the arm-gestures test's three fists raised, no two together (G21); Maren's tears are `facial-acting`'s.)*

*(Changed 2026-12-03, the 3-second pass (`GUIDELINE.md` section 0): Ilian's kneeling came 2 s before the line, after
VIII.2's 2.5 s. He now kneels as it starts.)*

**VIII.4** A short column of riders, with people on foot behind them, leaves the ruins by the east road. Ilian rides at its head, and
looks back once at the smoke.

> **NARRATOR** · `n-move-east` · resigned  
> "Too close to the raiders in a ruined capital, the young Emperor moved his court far to the east—"  
> 「旧都残破且紧邻犬戎，年轻的平王只得放弃镐京，东迁洛邑——」

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): no wagons: neither the game nor a skill has one. Riders are `horse-riding`'s, and the people on foot walk by routes.)*

> **SFX** · hooves and feet on a dirt road

**VIII.5** The Eastern Keep.
- A cramped timber hall: small, plain timber, a few candles and a plain wooden throne; no beams over a head. The herald walks in upright through the big door.
*(Changed 2026-12-09, B-59 (`film/README.md`, general guideline 2, "Lay the set out so the paths cannot collide"): the hall has no low beams and the herald walks in upright through a big door; the hall is still "cramped" by its size and its plain timber, not by a beam over a head. Ilian, crowned in VIII.3 with the sooted laurel, wears the same crown in every shot of the hall. His throne is built round his sitting pose. (B-60) Vira's frog turns to face the scroll and the game's own tongue part takes it.)*
- In the next picture Ilian is seated on it, and it creaks as he settles.

> **NARRATOR** · `n-small-palace` · wry contrast after the grand gold palace  
> "Trading a palace of marble and gold for a cramped timber hall barely worthy of a village mayor."  
> 「告别了大理石与黄金筑就的宏伟皇宫，换来的只是一座简陋局促的木石小殿。」

> **SFX** · the wooden throne creaking

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): Ilian is seen seated in the next picture, no longer sitting down in the shot: no skill sits a man down. The creak is on his settle (`body-acting`: a held pose that goes on living, then a settle). The herald stoops under the beams in `body-acting`'s `hunch`.)*

**VIII.6** Ilian stands before his throne. He is trying hard to sound like an emperor in a hall the size of a barn, and on
"Summon the realms" he points at the door.
- A scribe hands each sealed scroll to a messenger.
- The messengers run out, vault onto their horses and ride away.

> **ILIAN** · `ilian-summon` · young, earnest, trying hard to sound commanding  
> "Send the imperial seal! Summon the realms to the new capital!"  
> 「传天子诏书！命诸侯前来东都朝见！」

> **SFX** · the messengers' running feet; hooves riding out

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): Ilian is seen standing (a cut: no skill raises a man from a seat), and his point at the door is the arm-gestures test's point at a far thing (G3). The scribes hand the sealed scrolls over as the arm-gestures test hands a thing over (G7), no longer press seals: no skill presses a seal. The messengers mount in a hurry as `horse-riding`'s soldier at war does (at a run, a vault onto the saddle with the hands, away at once).)*

**VIII.7** The summons arrive, under one narrated line read in two parts.
- **"not one lord obeyed":**
  - **Chu:** Vira reads hers and tosses it to her frog, which snatches it with its tongue.
  - **Qi:** at the harbour market, Florin tosses his into a fish barrel.
  - **Yan:** Aaron lets his fall into the snow and walks on.
  - **Jin:** George reads his gravely while Tusker bites the gold seal off the ribbon and chews.
- **"its own gold, its own army, and its own law":**
  - Florin counts gold into his ledger;
  - the Legion, drawn up on its parade ground, raises its swords on its captain's order;
  - in Jin, the Wei wardens, the Zhao rider and the Han smith each stand under a banner of their own colour beside
    Jin's red one.

> **NARRATOR** · `n-no-listen` · flat, a judgement  
> "The scrolls went out—and not one lord obeyed. Every realm kept its own gold, its own army, and its own law."  
> 「诏书传遍天下——却再无一国听令。各诸侯独揽兵权与财赋，再也不将天子放在眼里。」

*(Changed 2026-12-08, the skills rule (B-44; `film/README.md`, "The first rule", item 3): Florin tosses his summons into a fish barrel, as the arm-gestures test tosses a thing (G11), no longer wraps a fish in it: no skill wraps. Tusker's bite on the gold seal is the arm-gestures test's drink, the seal lifted to the mouth (G8-G9). Florin's ledger and the Legion's drill are staged as clip 2 and the realms' tour staged them.)*

> **SFX** · the frog's gulp; the scroll landing among the fish; snow; Tusker's crunch on gold

*(Changed 2026-12-08, the skills rule, second pass (B-50; `film/README.md`, "The first rule", item 3): Vira tosses the summons as the arm-gestures test tosses a thing (G11), and her frog takes it with the game's own tongue flick (`src/frogBehavior.js`, `startFrogTongue`), no longer fed by hand: no skill feeds. The Legion's drill is `army-rush-battle`'s hosts given their orders: the captain's weapon up in 3 frames and held 13, the ranks' swords up after it, no two together.)*

**VIII.8** On Qin's own land by the fortress, Warlord Ignis reads the summons by the light of one of its lava pools.
- He scoffs and drops it into the lava, where it curls and burns.
- He looks up, east across Qin's land toward the east. In his face is something new and much bigger than
  contempt: a warlord being born. Nothing of the east is in the picture but his own land, running away into the dark.

*(Changed 2026-12-09, B-63, the user: "you must use items and mechanisms in the game as much as possible, and not invent new things unless absolutely necessary". Ignis reads the summons on Qin's own land at night, on the flat ground at the west edge of one of Qin's real lava pools (the game's lava, 4 m by 3 m, about 22 m north of the fortress wall), lit by the moon and the lava's glow (clip 16's Qin night); there is no room, no window and no black dome. He opens his hand over the real lava and the summons falls in; its flare, flames and smoke are magic-vfx's own fire (cineMagicFx). "His road" is Qin's own land running east to the dark horizon.)*

*(Changed 2026-12-03, the 3-second pass (`film/README.md`, general guideline 13): as approved, with one timing and one
line on the view. The summons flaring in the lava is a meaningful sound; the reading before it and the look after it
take at most 2 s each. His look east stays on his own road, with nothing of the far court in view (places far
apart).)*

> **IGNIS** · `ignis-strongest` · a dismissive scoff, then low, ruthless ambition  
> "A wooden crown has no teeth. From now on, the strongest makes the rules."  
> 「木头王冠咬不动人。从今以后，谁最强，谁说了算。」

> **SFX** · paper catching in lava with a hiss and a flare

**VIII.9** The ruins of the Hallowed Citadel, then each realm in turn. *(Changed 2026-12-09, B-61, the user: no invented map, "just show the ruins of the Hallowed Citadel for the line 'And so began the age ...', and show quick shots of each of the 5 realms when it gets to 'when every realm fought to become the ...'".)* *(Changed 2026-12-09, B-65, the user: "for the shots on each of the realm, show a shot of how each realm is training their army instead of replaying the shots that has been shown before". The five realm shots (about 1 s each, cut on the words, the line unchanged) now show each realm drilling its own soldiers in its own place, one drill a shot, no two alike, the game's hay blocks and wooden sword, their own weapons only (Qin crossbows carried, never loosed): Qin's files step off and halt on the captain's raised arm (body-acting S2-S3); Chu's bog archers loose at hay blocks across the water, the arrows standing in them (archery S3); Qi's mariners spar in pairs with wooden swords, nobody struck down (sword-fight S3); Yan's scouts wheel in a wedge on their wolves over the snow (horse-riding S9); Jin's wardens raise their axes, each on his own beat (body-acting S1). Vira, Florin, Aaron, George, Tusker and their summons are out of this line.)* *(Changed again 2026-12-09, B-66, the user: the Qi soldiers' swords went through their arms, a hand-made swing: "just show some Qi soldier lift up their swords". Every realm drill is now a copy of a named skill test scene with that test's own calls (clip21/drills.js header): Qin a column marching (CROWD_SHOTS D), Chu the archers' rank loosing at hay blocks (ARCHERY Act III), Qi the captain's order answered by swords lifting (CROWD_SHOTS A / BODY_ACTING order), Yan a troop of wolves wheeling (HORSE_RIDING Act V), Jin the host answering the order with axes up (CROWD_SHOTS A). No pose is driven by a loop of our own.)*
- On "And so began the Age of Broken Blocks—": the ruins of the Hallowed Citadel as clip 19 shows them (the broken city, the smoke), one slow moving lens.
- On "—when every realm fought to become the First Hegemon": one quick shot of each realm, about a second each, cut on the words: Qin (the Legion on its parade ground), Chu (Vira and her frog), Qi (Florin at the harbour), Yan (Aaron on the snowy rampart), Jin (George and Tusker in the yard). Each is in its own place, lit as in its own clip, and shows its own people as clip 20 has them; nothing new is built.
- (The map, the realms drifting apart, the beacon towers going dark and Jin's banner tearing in three are out.)

> **NARRATOR** · `n-age` · epic, foreboding, the last line of the chronicle  
> "And so began the Age of Broken Blocks—when every realm fought to become the First Hegemon."  
> 「破碎方块的春秋时代就此开启——诸侯争霸，谁才是第一霸主？」

> **SFX** · heavy cloth tearing, slowly, in three

> **MUSIC** · the main theme, broken and alone, then one last full chord

**VIII.10** The end.

**ON SCREEN** · Never play with the beacon. Trust, once broken, a thousand emeralds cannot buy back. · 烽火不可戏。信任一旦破碎，千颗绿宝石也买不回来。

**ON SCREEN** · Next time: *Honor the Emperor* · 下集：尊王攘夷 *(Changed 2026-12-09, B-67: the user, "at end of clip 21, next episode should be Honor the Emperor".)*

> **MUSIC** · the end titles: the main theme, full

*(Restored 2026-12-03 to the approved text: the cards and the end titles after the last line are exempt from the
3-second rule (the user, 2026-12-03; `film/README.md`, general guideline 13). The narrator's reading of the two cards,
added in the first pass, is dropped.)*

---

## What the viewer must come away with

- **The beacon is a promise.** The emperor breaks it for a laugh, three times, and when he needs it nobody comes. Trust
  once broken cannot be bought back.
- **Every lord has his own face and his own reason** for not coming: Ignis's contempt, Florin's fury at being fooled,
  Aaron's exhaustion, Jin's quarrel, and Vira's memory.
- **Two people keep faith.** Bram keeps his oath to the end, and Pell, the conscience, says the truth at the end.
- **The fall has a cause the viewer saw:** the queen cast out, her father's revenge, the Door opened. The siege is hard
  fought: the walls win a round, the blinking horde takes it back, and the gate falls only when the Harbinger comes.
- **What comes next:** the empire breaks into rival realms. Ignis decides that the strongest makes the rules, and Jin's
  banner is already tearing in three.
