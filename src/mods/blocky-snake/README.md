# Blocky Snake

A snake game played on real Blockyland terrain. The board is a checkerboard of grass blocks inside a stone-brick wall,
with trees, bushes and dirt outside it. The snake is made of charcoal voxels. One voxel apple is on the board at a time.

## Launching it

Open the game (`npm run dev`, or the built site), choose **Designed Worlds**, then **Blocky Snake**. The mod takes
over the frame: the base game's HUD, crosshair and controls step aside, and come back when you leave with the × button.

## Playing

| Key | What it does |
| --- | --- |
| WASD / arrow keys | Steer. Two quick turns are buffered; a 180° reversal is refused. |
| V | Change the view: Top → 3rd Person → 1st Person |
| Space / Esc / P | Pause and resume |
| M | Sound on / off |
| Enter / Space on the menu | Play |

**Views.** The top view looks straight down on the whole board, and each key names a direction on the screen. In the
3rd-person view (a chase camera behind the head) and the 1st-person view (from the head itself), the keys steer
relative to the heading:
- A / ← and D / → turn a quarter left or right;
- W / ↑ goes on, and starts a waiting snake;
- S / ↓ does nothing.

Pick the view in **Settings → Camera** or with the camera button at the top right. It is remembered with the other
settings.

**AI Agent.** The **AI Agent** button on the menu, or **Agent Terminal** at the bottom right, lets the computer play.
It takes the shortest path to the apple only when the snake can still reach its own tail afterwards; otherwise it
follows its tail. Pressing any steering key takes control back.

Settings (speed, board size, sound, volume, camera) and the best score are kept in the browser's `localStorage`.

## Files

| File | What it is |
| --- | --- |
| `mod.json`, `index.js` | The package: registers the map and the game view |
| `logic/snakeLogic.js` | The rules: grid movement, the turn buffer, the single apple, death and the win |
| `logic/snakeAI.js` | The AI Agent: BFS to the apple, checked by a path back to the tail, with a tail-following fallback |
| `server/game.js` | The authority the view drives: intents in, snapshots and events out |
| `client/view.js` | Joins the rules, picture, interface and sound; keys; settings |
| `client/snakeRenderer.js` | The arena as engine chunks, the snake, the apple, particles, the menu preview |
| `client/cameraRig.js` | The three views and the steering that goes with each |
| `client/snakeUI.js`, `client/style.css`, `client/icons.js` | The menu card, settings, HUD and pixel icons |
| `client/snakeAudio.js` | Web Audio sounds: turn, crunch, game over, click, win |
| `maps/Blocky_Snake.json` | The designed world the mod opens in |

Tests: `node --test tests/blockySnake.test.js`, or the `mods` group (`node scripts/test.mjs mods`).
