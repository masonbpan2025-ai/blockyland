# Blocky Breaker

A 3D brick breaker made of blocks: eight stages, then the Voxel Goliath. Everything is drawn and sounded by code; there
are no image or sound files.

## Playing

Open **Mods**, then **Blocky Breaker**.

| Control | What it does |
| --- | --- |
| Mouse, finger, A / D, ← / → | Move the paddle |
| Click, Space, lifting the finger | Launch the ball |
| P / Esc | Pause and resume |
| M | Sound on / off |

- Where the ball lands on the paddle chooses the way it leaves.
- Glass shatters without turning the ball. TNT blows up what is around it. Obsidian needs TNT or a fireball, and need
  not be broken to clear a stage.
- Every five blocks broken without touching the paddle raise the score multiplier, up to x8.
- Power-ups: multi-ball, fireball, wide paddle, slow potion, lightning, extra life.
- The Goliath falls when 65% of its body is broken. Its boulders shorten the paddle; the ball can break them.
- Finishing a stage opens the next one in the menu. The best score, open stages, paddle and sound are kept in
  `localStorage` (`blocky_breaker:save`).

## Files

| File | What it is |
| --- | --- |
| `logic/blocks.js` | Blocks, power-ups and paddles: the numbers to tune |
| `logic/stages.js` | The stages, drawn as text |
| `logic/world.js` | The rules, in 240 steps a second |
| `logic/autopilot.js` | The player behind the menu, also used by the tests |
| `server/game.js` | The authority: intents in, events and snapshots out |
| `client/scene.js`, `client/textures.js`, `client/icons.js` | The picture, with no WebGL in it |
| `client/renderer.js` | The canvas, the glow and the sizes |
| `client/ui.js`, `client/style.css`, `client/audio.js` | The page and the sounds |
| `client/view.js` | Joins them; controls and saving |

Tests: `node --test tests/blockyBreaker.test.js tests/blockyBreakerScene.test.js`, or `node scripts/test.mjs mods`.
