# The user's note that opens facial-acting round 04 (2026-12-04)

Given while reviewing clip 3 of *The Age of Broken Blocks* episode 1's rebuild. The note in full:

> There is a more general issue: The faces of different people are too similar. For example the emperor and the person
> next to him has almost the same face. If you open cast.html and look at Selene and Queen Maren, they are the same
> face just with a different outfit. You need to have more variations in faces and the faces should fit the setup of
> the character. Let's do that in the FACIAL_ACTING skill first. Change film\guides\tests\FACIAL_ACTING\ to contain a
> few different faces of different roles, such as emperor, queen, soldier, lord, etc., and update the md file to
> describe how to create variations in faces and how to make the face fit the setup of the character. Make the change
> and let me review it first. When you rebuild the test theater mode for FACIAL_ACTING, be sure to use the latest
> standard so that it loads fast

## The screenshot

`outputs/skill-tests/facial-acting/round-04/user/emperor-and-vesper-same-face.png` (out of git, as screenshots are).
- **Where:** clip 3, the `throne` shot at 0:07.
- **What it shows:** Emperor Aurelian on the throne, with Vesper standing at his shoulder.
- **The faces:**
  - both have the same square face;
  - the same eyes, at the same size, height and spacing;
  - the same brows, nose and mouth;
  - the same light skin.
- **What differs:** only the crown and the cap, the beard's darkness, and the eye colour.

## What the lead found before the round started (for the builder to verify)

- **Every acting face is built on one layout.**
  - `installActingFace` (`src/cinema/cineFaceAct.js`) places the eyes, brows, nose and mouth at the same size, height
    and spacing for every head, unless a look passes `eyeW`, `eyeH`, `eyeDX`, `browW`, `browThick`, `irisW`, `irisH`,
    `mouthScale`, `eyeY` or `mouthY`.
  - `faceSkin` paints every skin on one rule: the same nose, cheeks and jaw shading.
- **Episode 1 drops the kit's face cues.** `actingLookOf` (`src/cinema/broken-blocks/episode-1/brokenDressGemini4.js`)
  keeps only skin, iris, hair rows, beard, goatee, sideburns, lashes and wrinkles.
  - The cast kit's `thin`, `split` and `lip` never reach the acting face.
  - The only layout it changes is the lords' (`lordFace`): one layout shared by all six lords.
- **The cast gives some people the same skin.** In `src/cinema/brokenCastGemini4.js`:
  - Selene (`consort`) and Maren are both `#cfa894`, with lashes, `thin` and `split`;
  - their only differences are the iris (violet against blue), the hair (black against brown), and a lip colour the
    acting face does not use.

## The reference the user gave (2026-12-04, a second message)

> you can reference videos like C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser\outputs\references\pillager-invasion\frames30.
> You can see that there are clearly a lot of variations in the character's face, in terms of eye shape/size/position,
> noise [nose] shape/size/position, skin tone, etc.

The trailer and its frames are in `outputs/references/pillager-invasion/`: `frames30/` (58 stills, one a second),
`shots/`, `stills/` and `NOTES.md`. The variety its faces show is the standard for this round.

## Second note (2026-12-04): a gap in the face

Given on the round's bundle (built 2026-12-04 03:53Z), act VII, the queen and the consort. The note in full:

> for the new face variantion, some people's face has noticeable gap in there face like this one. This needs to be
> avoided

- **The screenshot:** `outputs/skill-tests/facial-acting/round-04/user/queen-face-gap-0-47.png` (out of git, as
  screenshots are).
- **The frame drawn again from that bundle, cropped:** `outputs/skill-tests/facial-acting/round-04/user/crop-0-47-queen-gap.png`
  (the whole frame: `.../round-04/gap/bundle-before-fix/t47.png`).
- **Where:** 0:47, the pair shot of the queen and the consort.
- **What it shows:** the queen's face, lower right as the viewer sees it, beside the mouth and down to the jaw: the
  face's outline steps in, and the step reads as a gap.

## Third note (2026-12-04): a head in front of the face being tested

Given on the same bundle, act IV (the catalogue). The note in full:

> this person's head is blocking the other person's facial expression test

- **The screenshot:** `outputs/skill-tests/facial-acting/round-04/user/head-blocks-face-0-30.png`.
- **The frame drawn again from that bundle, cropped:** `outputs/skill-tests/facial-acting/round-04/user/crop-0-30-head-over-face.png`.
- **Where:** 0:30, the SMILE beat.
- **What it shows:** a soft, tilted head in the foreground (Bram's) covers the right half of Wren's face: an eye, a
  brow and half the mouth.

## Fourth note (2026-12-04): a head turning wildly; a head made of one piece

Given on the same bundle (the user had not yet seen a fix). The note in full:

> this person's head is still in the view and is turning crazy. The gap in the face is still quite visible. I think
> it is caused by the head is made using more than one piece. If that is the case let's make sure we don't make the
> head using more than one piece

- **The screenshots:**
  - `outputs/skill-tests/facial-acting/round-04/user/head-in-view-turning-0-31.png` (act IV, 0:31, JOY: the soft head
    at the right edge);
  - `outputs/skill-tests/facial-acting/round-04/user/queen-face-gap-again-0-47.png` (act VII, 0:47: the queen, the
    same place as the second note).
- **The frames drawn again from that bundle, cropped:**
  - `outputs/skill-tests/facial-acting/round-04/user/crop-0-31-head-turning.png`;
  - `.../crop-0-31_5-head-turning.png`: half a second later, the same head turned another way;
  - `.../crop-0-47-queen-gap.png`, as above.

## What the builder found and did (2026-12-04)

The full account is in `outputs/skill-tests/facial-acting/round-04/DELIVERY.md`, "The user's notes 2-4".

- **The gap.** The user was right: the head was more than one piece. A hair shell of four boxes stood round each
  head; its side pieces stood 2.4 cm outside the face and ended beside the mouth.
  - A head is now one box. The hair is painted on it.
  - `auditFaceClosed` reports `PIECES` and `NOTCH`.
  - The rule is in FACIAL_ACTING.md, section 2b.
- **The head over the face, turning.** Bram was left visible in act IV, where nobody posed him, by a round-04 change
  to the test's `faces()`. The face script added its turn to his head on every frame.
  - Only the figures a staging poses are seen now.
  - The face check reports `BLOCKED` (a beat's face covered) and `TURN` (a head faster than 360 degrees a second).
    Both fail on the old staging.
- The bundle was rebuilt in place: stamp `2026-12-04T04:34:49.499Z`.
