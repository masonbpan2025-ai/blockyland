# Cast diversity: nobody looks like anybody else

Read this before you design or change a cast, a court, a village or a crowd's close people. How a figure is built is
`CHARACTER_DESIGN.md`; its face is `FACIAL_ACTING.md` section 2b. This guide is how one person is told from the next.

The user, 2026-12-28, on Gemini's cast designs: "the cast has much more diversity through the change of face, hair style, what they
wear on the head, how they dress, etc. This kind of diversity is highly desired." Of episode 2's clip 5: "the ministers look too
similar without variation in hair style, and one of them look too similar to Haldor." Of the ministers made again by these rules:
"cast design for episode 2 is better. Create a guideline for cast emphasizing diversity".

## 1. The rule

A viewer knows a block figure by its outline and its big colours, long before its face. Seven features carry that:

| Feature | The choices |
| --- | --- |
| **Head** | bare, topknot, headband, cap, hat (seven kinds), hood, helmet, crown |
| **Hair** | colour (black, brown, red, fair, grey, white), cut (bald, short, long, tied) and thickness (painted flat, or layered locks in six styles: section 4) |
| **Facial hair** | none, moustache, goatee, chin beard, chops, full, long |
| **Robe** | its one main colour |
| **Build** | height and width |
| **Skin** | pale to dark |
| **Worn** | one thing: a sash, a pendant, a mantle, a shawl, wrist wraps, a cape |

1. **Any two people who share a scene differ in at least three of the seven.** Another face in the same hair and robe is the same man.
2. **Nobody has a leading character's combination.** Haldor is bare brown hair, a brown moustache, azure and gold: no minister, guard
   or villager near him has two of those.
3. **A group shares one sign, not one dress.** Qi's ministers have eight robes and a sash; Westmarch's people have something ochre each
   (a hat, a sash, an apron, a shawl); Qi's masons a leather apron and something azure.
4. **The look says who he is.** The eldest has the long white beard, the farmer the straw hat, the smith the bald head and the apron,
   a proud young duke a hat too grand for him. Give the variety a reason from the story, the age or the trade.
5. **Two of a kind side by side get opposites.** Two dukes: one bald with a great black beard in armour, one slight with long fair
   hair and a tall cream hat. Not two dukes in one cap in two colours.
6. **Keep it simple.** One or two pieces a person, flat colours, no patterns. The user, of Gemini's designs: "the way some characters
   dress in Gemini is too complex".

## 2. By kind of person

| Kind | What varies | What stays |
| --- | --- | --- |
| Named characters | all seven, one signature piece each | the look on the cast page, in every clip |
| A court, a village, a crew | head, hair, facial hair, robe, worn; men, women, old and young | the group's one sign |
| Close soldiers of one army | face, skin, beard, height a little | the uniform: helmet, armour, colours, board |
| A leader among his men | one strong difference (the Dire Horde's: a white wolf's hood, a long red beard) | the group's kit |
| A masked company | the sash or wraps by its job (Chu's throwers in teal) | the mask |
| Far crowds | nothing: they are copies | |

Women and children too: a headscarf, a bun, long red hair, a tied tail; a boy with a mop of hair, a girl with a headband.

## 3. How to build it

- **The pieces** are in `src/cinema/cineWardrobe.js`: `topknot`, `ponytail`, `headband`, `hat` ('tall', 'wings', 'round', 'soft', 'straw',
  'feather'), `layeredHair` (section 4), `longBeard`, `sash`, `wristWraps`; `groomed(shape, { fringe, beard, goatee, moustache })` puts the hair's cut and the beard on a
  designed face without moving anybody else's face.
- **Write the group as a table**, a row a person: `MINISTERS` (`broken-blocks/episode-2/cast.js`), `MEN`, `WOMEN`, `KIDS`, `HORDE`, `MASONS`
  (`episode-3/cast.js`). Reading down a column shows a repeat at once.
- **The head stays one box** with its hair painted on it. A piece stands on the head, round the hairline or behind; never beside the
  face, never past the shoulder line where a turning head meets it (`CHARACTER_DESIGN.md` sections 1 and 3).
- **A figure that fights keeps its height, width and arms**: blows are solved on them. Change its head and its colours.
- **A bald person** needs `bald: 'why'` in the cast entry.
- **A leader's look belongs to him alone**: give him a number no copy uses (`HORDE_LEADER`), or a copy in the next fight is his double.
- **List every close copy** on the cast page (`westmarchVillager0` to `8`), not only the first of its kind: the repeats hide there.

## 4. Layered hair

The user, 2026-12-28, on Gemini's Corin: "some layered hair, where some hair is thicker and covers other part of hair or wearing on the
head", then: "improve the cast for both episode 2 and 3 by applying such layered hair design for some characters".

`layeredHair(figure, colour, { style })` in `cineWardrobe.js` lays raised locks over the painted hair: lumps on the crown, locks of
different lengths, depths and tones that hang over the brow, the ears and whatever band is worn.

| Style | Looks like | Worn by |
| --- | --- | --- |
| `messy` | a mop; long and short locks, a headband shows between them | Corin, the red-haired lad, a shaggy raider |
| `swept` | combed heavily to one side | Haldor, the drover |
| `open` | a clear brow, so a circlet shows | Lucian, the grey mason |
| `curly` | short, thick, many small locks | Bors, a boy of Westmarch |
| `long` | to the jaw behind the ears | the young clerk, the red-haired woman, a girl, a raider |
| `under` | locks below a crown, nothing on top | Xander |

1. **For some, not all.** Leads who go bare-headed or in a band, and a few of each close group. The rest keep the painted hair: the mix
   is itself a difference. Two leads side by side get two styles.
2. **The face stays clear.** No lock at the front hangs lower than the brows; a side lock is long only behind the ear. The user,
   2026-12-04, had side-hair boxes that ended beside a queen's mouth taken away.
3. **Nothing under a helmet, hood or hat.** The hair hides itself while `props.helmet`, `hood` or `hat` is on the head, and shows when a clip
   takes it off. Topknots and caps keep the painted hair.
4. **Not in far crowds.** One head is one mesh, but a crowd's copy does not need it.
5. **How to give it:** a name in `LOCKS` (episode 2's `cast.js`) or `locks: 'style'` in the group's table (episode 3's). It is laid on when the
   figure is dressed, in the hair's colour of that day, so an old man's is grey. A new style is a row in `HAIR_STYLES`: clumps of
   [columns, rows].
6. **Look at it from the front, the side and behind**, with the head turned: it must clear the shoulders (`neckClashes`).

## 5. Check it before a clip is built

1. Build the cast page: `node film/scripts/build-inspectors.mjs <film> --out=<dir> --only=cast`. It prints an `ALIKE` line for each pair
   that differs in fewer than three features (`castChecks.js` `alikePairs`), then "nobody looks like anybody else". People of one group
   and all the named are compared; uniforms and the game's mobs are not. Mend a pair, or write down why it stays.
2. Look at them side by side: `node film/scripts/cast-sheet.mjs <cast.html> <out.jpg> [id,id,...]`. Squint: can you still tell each one?
3. Look at one frame of each scene with three or more close people.

A cast the user has approved is not changed to satisfy the check: ask first.
