# The user's note on magic-vfx round 07's build (2026-11-30, about 23:55 EST)

> **The user's notes filed with round-06 of the army-rush-battle test**, moved here from `outputs/skill-tests/army-rush-battle/round-06/user/NOTE.md` on 2026-12-03. A path such as `round-NN/DELIVERY.md` is under `outputs/skill-tests/army-rush-battle/`.

Given on the bundle stamped `2026-12-01T04:26:58.578Z`, with two screenshots, each paused as a refined still
("still · 16 renders · cinema"):
- **0:03, "I · Chu's shamans draw":** four Chu archers on the deck, glowing eyes. The user's line points at the NEAREST
  one, the biggest in the frame, and he is soft.
- **0:04, "I · Into the shield line":** the Qi shield line taking the glowing arrows. The line points at the NEAREST Qi
  shield man, front left, and he is soft. The men behind him are sharper.

## Word for word

> looking at current version of magic-vfx, one issue I see is that the people are blurred when they should be in focus.
> For example, here [Image #38] the Chu archer should be in focus and clear, and here [Image #39] this Qi soldier holding
> shield should also be in focus and clear. For the no more than 5 people in focus rule, the people who are actually in
> focus should be clear. Be sure to address this issue in your next iterations with both magic-vfx and army-rush-battle

## What it asks for

**Every figure a shot is about** (the five or fewer who act the moment) **is sharp on every frame they are in.** Only
the others are soft.

**The cause, likely:** round 06 put a very shallow depth of field on every shot that is not part of the attack act
(f/0.22 by default: `FOCUS` and `lensed` in `src/cinema/skillTests/magicVfxMoves.js`), focused on the middle of the
group. The nearest of the few fell outside the sharp zone.

**Fix it by:**
- setting the focus distance and the aperture so the near and far edges of the few are both sharp;
- staging the few across the frame rather than along the lens;
- racking the focus to the one acting now.

**Measure it:** the builder's own count also flags a figure the shot is about whose blur circle is over a small
fraction of his head.

**Written into:**
- `film/guides/CAMERA_SHOTS.md` section 21, "The few in focus are sharp";
- `film/guides/SKILL_BUILDER_CRITIC.md` 6.4;
- `film/BUILDER_CRITIC.md` section 3.

It applies to army-rush-battle too.
