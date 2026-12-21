# The user's note on magic-vfx (2026-12-01, about 07:30 EST), on the round-09 build

> **The user's notes filed with round-10 of the magic-vfx test**, moved here from `outputs/skill-tests/magic-vfx/round-10/user/NOTE.md` on 2026-12-03. What it attaches stays in that folder, not in git (4 files: screenshots and the like); a bare file name below is there. A path such as `round-NN/DELIVERY.md` is under `outputs/skill-tests/magic-vfx/`.

The build: stamp `2026-12-01T06:18:53.954Z` (`round-09/DELIVERY.md`).

The user, verbatim:

> I can see a few problems: 1. this soldier is fighting with air [0-49-fighting-air.png]; 2. this arrow shoots so low
> [0-04-arrow-too-low.png]. it doesn't make sense; 3. the "few men on an empty field" problem is indeed obvious. For
> example, this archer is just shooting here by himself which doesn't make sense [0-21-archer-alone.png]. You should
> maximize the people in focus rule becaues the rule currently allow up to 5 people, and if you look at your body
> acting test, you did a good job there and 5 people can give a sense of a field full of people
> [MODEL-body-acting-0-03-five-fill-the-field.png]. So you really need to use your skill well. Looking at the zoomed in
> sword fight, they are also not as good as those in the sword fight skill tests. You should really use the skills
> better. Now do up to 10 rounds of builder critic for both magic-vfx and army-rush-battle and see if you can get a big
> improvement to fix those issues and use your skills much better so that the individual scenes in both storie can
> really reach the level of smoothness and details as those in the skills. As before, run tests and do fix for the tests
> only after all builder-critic rounds are finished

## The screenshots

| File | Time, shot | What the user sees |
| --- | --- | --- |
| `0-49-fighting-air.png` | 0:49, V "Into the breach" (at the knee, with the runners) | A Qi soldier at mid-frame swings his sword at nobody. A big soft shield man crosses the right. |
| `0-04-arrow-too-low.png` | 0:04, I "Into the shield line" | The glowing arrow flies flat at knee height into a kneeling man's board. The user drew a blue line from the top of the frame down to the hit: the arrow should come down from the sky. |
| `0-21-archer-alone.png` | 0:21, II "His arrow" | One archer drawing alone on an empty field, the army a far soft band. |
| `MODEL-body-acting-0-03-five-fill-the-field.png` | BODY_ACTING test 0:03, S1 "A line-up: five stances at three heights, five idles" | **The model.** Five figures fill the frame, each with his own stance, height and idle, all sharp. Five people give "a sense of a field full of people". |

## What it means for every shot

1. **Nobody fights air.** Every swing meets a blade, a board or a body, or a man you can see dodges it
   (`film/guides/SWORD_FIGHT.md`, `standCut`).
2. **Arrows come down from the sky.** A volley or a shot from range falls on a real arc, steep at the end, onto shields
   tipped up to take it (ARCHERY S3, S4). Never flat at knee height.
3. **Use all five.** A close shot has up to five acting figures in focus, all sharp, spread across the frame at
   different heights and depths like the body-acting line-up, with the army a soft moving band behind. Never one man alone
   on an empty field.
4. **The close sword fights at the sword-fight test's level** (SWORD_FIGHT S2-S10, staged by its own calls).
5. **Every scene at the level of the skill it uses:** the same smoothness and detail as that skill's test.
