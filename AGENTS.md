# Working in this repository

Guidelines for every agent (and person) changing code here.

## Tests

- **Never run the full test suite while making changes.** Do not run `npm test` or `npm run test:all`.
  The full run takes more than seven minutes, can run out of memory, and slows the machine for anyone else
  working on it (several agents often share it, and film renders run in the background).
- **Start with the tests your change can reach:** `node scripts/test.mjs --files src/bed.js,src/blockGeometry.js`
  (the files you changed), or `node scripts/test.mjs --changed` (every file changed in the working tree; other
  agents' uncommitted edits count too, so prefer `--files`).
  - It follows imports backwards from each file and runs the **nearest** tests: those that import the file or name it
    in a string, else the closest tier that has any. `--list` shows the selection and the import chain that picked
    each test, without running anything. `--depth 2` or `--deep` adds tests further away.
  - It refuses more than 60 files: a file most tests import (`src/blocks.js`, `src/world.js`) selects hundreds. Name
    a narrower file, run a group instead, or pass `--yes` when you really mean it.
  - A test file you changed or added runs three times and must pass all three, so a flaky test is caught now.
  - It reports changed files that no unit test reaches (HTML, CSS, assets): those are covered, if at all, by the
    Playwright suites or `npm run test:preflight`.
- **Or run the group that covers the area**, for example `node scripts/test.mjs studio`. Run
  `npm run test:list` to see the groups and their files.
- Every run takes one of a few machine-wide slots (half the CPU threads; `BLOCKYLAND_TEST_SLOTS` overrides) and waits
  while other runs hold slots and less than 2 GB is free. It says when it is waiting. `--no-slots` skips this.
- When you add a test file, add it to the matching group in `scripts/test.mjs`.
- If a relevant test fails and you think your change did not cause it, check by running that test on a clean
  checkout of `HEAD` before going further. Say which failures were already there. A worktree is the quickest way:
  `git worktree add --detach C:\Users\<you>\AppData\Local\Temp\blhead HEAD`, then link `node_modules` into it
  (PowerShell: `New-Item -ItemType Junction -Path <worktree>\node_modules -Target <repo>\node_modules`). Keep the path
  short: a checkout under a long folder fails on Windows with "Could not reset index file".
  **Remove the junction before the worktree**: `(Get-Item <worktree>\node_modules).Delete()`, then
  `git worktree remove --force <worktree>`. `git worktree remove` follows the junction and deletes the shared
  `node_modules` (it happened on 2026-11-01; `npm install` repaired it).

## Write tests with signal

- Test what a player or a caller can observe, not the words in source, comments or docs. Reading a source file as
  text is for machine-checked contracts only (a wiring table, a generated file).
- Take expected values from an independent source (the Minecraft Wiki, vanilla data, a hand calculation written in
  the test), never from the code under test.
- Check outcomes, not only that a stub was called.
- Skip tests of trivial constants and getters, and behaviour another test already covers.
- Don't pin implementation details: a harmless refactor should not break a behaviour test.
- Never delete a test that pins vanilla behaviour to make a change pass: fix the change, or say why vanilla is not
  the target.

## Where things live

`src/main.js` boots the game: `class Game` owns the scene, the player, the world and every manager, binds the start
screen (`bindStartScreen`) and runs the frame loop (`animate`). Input arrives in `handleLeftClick`,
`handleRightClick`, `breakTargetBlock` and `updateRaycast`. Most features live in their own module, and `main.js` calls
them. Tests import those modules directly, with no browser. Debug pages (`mob-debug.html` and the others) load one
subsystem without the whole game.

Paths are under `src/` unless they start with another top-level folder. Rows are ordered by how often the area
changed in the 60 days to 2026-11-01.

| Area | Main files | Unit tests | Page, e2e, docs |
| --- | --- | --- | --- |
| Mobs: species, AI, models | `mobs.js` (about 15,000 lines: every mob's model and update), `animalBehaviors.js`, `hostileMobBehaviors.js`, `creeperBehavior.js` and the other behaviour modules, `mobMotion.js`, `entities.js`, `mobVisuals/modelBuilder.js` | group `mob` | `mob-debug.html` (`mobDebug.js`, `mobDebugSession.js`, `mobShowcase.js`), `docs/mob-inspector.md` |
| Blocks: registry, shapes, harvesting | `blocks.js`, `blockGeometry.js`, `blockModels.js`, `blockModelShapes.js`, `slab.js`, `blockStateVariants.js` (open gates, lit candles), `blockStateActions.js`, `extraContent.js` (generated), `blockHarvestData.js`, `miningRules.js` | group `survival` | `block-debug.html` (`resourceDebug.js`) |
| Game loop, input, interaction | `main.js`, `player.js` | `--files src/main.js` (72 tests reach it) | `e2e/startButtons.pw.js` |
| Items, creative catalogue, recipes | `creativeCatalog.js`, `extraItems.js`, `addedItems.js`, `crafting.js`, `extraRecipes.js`, `inventory.js`, `itemVisuals.js` | groups `survival` and `build` | `item-debug.html`, `e2e/craftCommand.pw.js` |
| UI, HUD, start screen | `ui.js`, `style.css`, `index.html`, `progressOverlay.js` | `tests/domWiring.test.js`, `tests/startScreenBinding.test.js`, `npm run test:preflight` | `e2e/startButtons.pw.js` |
| Chunks: generation, streaming, meshing | `world.js` (chunks and terrain), `chunkStreamer.js`, `terrainWorkerClient.js`, `terrainService.js`, `terrainWorker.js`, `mesher.js`, `chunkBatches.js`, `textures.js` | groups `world`, `render` and `terrain` | `e2e/terrainWorker.pw.js` |
| Worlds and saves | `mapManager.js`, `saveSchema.js`, `mobState.js`, `worldLifecycle.js`, `worldTeardown.js` | group `persist` | `docs/mob-state-persistence.md` |
| Structures and world generation | `worldgen/index.js` (the engine), `worldgen/registry.js`, `worldgen/jigsaw.js`, `worldgen/generators/`, `worldStructures.js` (the bridge to chunks) | groups `structures` and `caves` | `structure-inspector.html`, `docs/STRUCTURE_ARCHITECTURE.md` |
| Biomes | `biomes.js`, `biomeInspector.js`, `biomeInspectorSession.js` | group `world` | `biome-inspector.html`, `e2e/biomeFeatures.pw.js` |
| Agent Terminal (key C): offline presets, or the player's own AI app over MCP | `worldAgent.js` (plans, presets), `agentPlans.js`, `agentPerception.js`, `agentCapabilities.js`; Agent Control: the npm package `blockyland-mcp`: `packages/blockyland-mcp/protocol.js` (the tool table) and `packages/blockyland-mcp/server.mjs` (the MCP server), `agentControl/gameTools.js`, `agentControl/bridge.js` | group `agent` | `e2e/agentControl.pw.js`, `docs/agent-control.md`, `npm run test:agent-control:claude` (a real Claude Code, by hand) |
| Agent Arena: AI agents play rounds of SkyWars and Bed Wars through strategy code, with human controls and reaction times | `agentArena/run.mjs` (series, agents), `agentArena/botMatch.mjs` (one match: the referee and the guest bots), `agentArena/botRunner.mjs` and `agentArena/botPrelude.js` (a player: perception, reaction time, the bot API sandbox), `agentArena/match.mjs` and `agentArena/page/probe.js` (browser helpers), `agentArena/cli.mjs` (the agents' `arena` command), `agentArena/practice.mjs` and `agentArena/readiness.mjs` (practice games, the ready gate), `agentArena/roundReview.mjs`, `agentArena/interviews.mjs` and `agentArena/filmExport.mjs` (round reviews, the interviews after each round, the film record; `agentArena/reinterview.mjs` asks a finished run again), `agentArena/warmStart.mjs` (`--warm-start`: an earlier series' record for the agents to study); house bots with no AI: `agentArena/bots/core.js`, `agentArena/bots/skywars.game.js`, `agentArena/bots/bedwars.game.js` (built by `agentArena/bots/build.mjs`; see `agentArena/bots/README.md`), played with `agentArena/houseMatch.mjs`; the scripted bot -- every arena agent's starting point --  `agentArena/scriptedBot/scriptedBot.mjs` over `agentArena/scriptedBot/base.mjs`, with its playbooks `agentArena/scriptedBot/playbooks/skywars.mjs` and `agentArena/scriptedBot/playbooks/bedwars.mjs` (its team play: `tests/scriptedBotTeam.test.js`; squads of it in Bed Wars, 4v4 or five teams of four: `agentArena/bedwarsTeamMatch.mjs`), on the general skills `agentArena/skills/skills.mjs` and the view of a round `agentArena/skills/view.mjs`; the scripted arena, where agents each write their own scripted bot and play it (`agentArena/scriptedArena.mjs`, judged by `agentArena/referee.mjs`, recorded for film by `agentArena/scriptedRecording.mjs`); its Bed Wars counterpart, a squad of four per agent in five-team Bed Wars (`agentArena/bedwarsArena.mjs`, practice games by `agentArena/bedwarsPractice.mjs`, a second round of coding before the games are played again by `agentArena/bedwarsRefine.mjs`, judged by `agentArena/referee.mjs` bedwarsReferee); a model as the slow thinker: `agentArena/plans/planRunner.mjs` (JSON plans over `agentArena/plans/facts.mjs`), `agentArena/plans/thinker.mjs` (when it is asked, what it is shown), `agentArena/plans/deepseekClient.mjs`, and `agentArena/plannerLab.mjs` (planner against the scripted bot; DeepSeek improves the planner between rounds) (`tests/houseBots.test.js`) ; the lobby's "Bot join": the bots the AI models wrote, kept in `agentArena/bots/ai/` (`agentArena/bots/ai/index.mjs`, collected from a run by `agentArena/bots/ai/collect.mjs`; changes since, `agentArena/bots/ai/CHANGES.md`) and the scripted bot, played by bot hosts loaded in advance (`agentArena/botHost.mjs`, `server/houseBotsVite.js`), each building its arena itself (`agentArena/arenaWorld.mjs`) | `tests/agentArena.test.js`, `tests/aiBotLibrary.test.js`, `tests/botJoin.test.js`, `tests/houseBotsServer.test.js`, group `agent` | `agentArena/docs/running.md`, `agentArena/docs/operating.md`, `agentArena/docs/agent-rules.md`, `agentArena/docs/skywars-rulebook.md`, `agentArena/docs/bedwars-rulebook.md`, `agentArena/docs/strategy-api.md` |
| Resource registry and parity audits | `resourceRegistry.js`, `resourceShowcase.js`, `resourceDebug.js` | group `resources` | `block-debug.html`, `docs/block-parity-gap-review.md` |
| Mob spawning | `spawning/mobSpawnManager.js`, `spawning/naturalSpawner.js`, `spawning/mobSpawnPredicates.js`, `spawning/lightEngine.js` | group `mob` | `docs/MOB_SPAWNING_ARCHITECTURE.md` |
| Commands | `commandRunner.js` (the dispatcher), `commands.js` (parsing, `/give`), `advancedCommands.js` | `tests/commandParity.test.js`, group `survival` | `e2e/giveCommand.pw.js`, `docs/give-command-agent-guide.md` |
| Redstone and rails | `redstone.js`, `redstoneComponents.js`, `rails.js`, `worldMechanisms.js` | group `redstone` | |
| Stations: furnace, brewing, enchanting, anvil, smithing, chests | `furnace.js`, `brewing.js`, `enchanting.js`, `anvil.js`, `smithing.js`, `chest.js` | groups `build` and `survival` | `e2e/enchantCommand.pw.js`, `e2e/smithCommand.pw.js`, `e2e/brewCommand.pw.js` |
| Survival: hunger, effects, potions, death, beds | `hunger.js`, `statusEffects.js`, `potionUse.js`, `splashPotion.js`, `deathAndRespawn.js`, `bed.js` | group `survival` | `e2e/survivalBot.pw.js` |
| Combat and bosses | `arrows.js`, `bow.js`, `combatParticles.js`, `bossFights.js`, `windCharge.js` (the wind charge, the breeze's too) | group `combat` | `docs/arrows.md` |
| Water, lava, weather | `waterSimulation.js`, `water.js`, `waterRules.js`, `lavaSimulation.js`, `weather.js`, `weatherShowcase.js` | group `world` | `weather-inspector.html` (`weatherInspector.js`), `e2e/waterBot.pw.js`, `docs/lava.md` |
| Nether and End | `netherPortal.js`, `netherTerrain.js`, `endProgression.js`, `endTerrain.js` | groups `nether` and `end` | `docs/nether-mob-behavior.md` |
| Villagers and trading | `villagerEconomy.js`, `villagerBreeding.js` | `tests/villagers_economy.test.js`, `tests/tradingParity.test.js` | |
| Multiplayer | `multiplayer/shareSession.js` (the host is the authority), `multiplayer/shareProtocol.js` (checks every guest message), `multiplayer/worldSyncManager.js`, `server/shareServer.js`, `cloudflare/share/` | group `sharing` | `share-debug.html`, `e2e/share.pw.js`, `docs/deploy-cloudflare.md` |
| Mods and mini-games | `mods/loader.js`, `mods/catalog.generated.js`, `engine/modSession.js`, `engine/mod.worker.js`, `mods/bedwars/`, `mods/skywars/`, `mods/mining-simulator/` (Mining Simulator: `mods/mining-simulator/economy.js` prices and the coin ledger, `mods/mining-simulator/world.js` the map, `mods/mining-simulator/client.js` the game); the closing zone that ends a timed SkyWars or Bed Wars match: `mods/closingZone.js`; the general state every mod reports for bots that know no game: `packages/blockyland-mcp/generalState.js`, `mods/skywars/generalState.js`, `mods/bedwars/generalState.js` | group `mods`, `tests/miningSimulator.test.js`, `tests/closingZone.test.js` | `docs/creating-mods.md`, `e2e/bedwars.pw.js` |
| Building Studio and schematics | `buildingStudio.js`, `buildingLibrary.js`, `buildingContext.js`, `io/nbt.js`, `io/codecs.js` | groups `studio` and `io` | |
| Data packs | `dataPack.js`, `dataPackRuntime.js`, `dataPackPresets.js`, `dataPackPanel.js` | group `survival` | |
| Rendering and graphics settings | `lightweightShader.js`, `atmosphere.js`, `graphicsSettings.js`, `lighting.js` | group `render` | `e2e/graphicsSettings.pw.js`, `docs/lightweight-shader.md` |
| Player bot | `playerBot.js`, `playerBotSurvival.js`, `vendor/mineflayer-pathfinder/` | `npm run test:bot` | `e2e/playerBot.pw.js` |
| Audio | `audio.js` (synthesised with Web Audio: the game loads no sound files; only the films have recorded audio, kept out of git under `public/cinema-*`) | | |
| Films | the index of every film tool and guide: `film/README.md`; `cinema/civFilm.js`, `cinema/wedFilm.js`, `cinema/movies.js`; the rules are in `cinema/CINEMA_GUIDELINES.md`; *The Warring States* series (episode 1, `warring-states-1.html`: `cinema/warFilm.js`, lines `cinema/warStory.js`, cast `cinema/warCast.js`, sets `cinema/warSets.js`, storyline `cinema/WARRING_STATES_STORY.md`); *The Age of Broken Blocks*, its Minecraft-style fantasy retelling (episode 1, `broken-blocks-1.html`: `cinema/brokenFilm.js`, lines `cinema/brokenStory.js`, cast `cinema/brokenCast.js`, sets `cinema/brokenSets.js`, storyline `cinema/BROKEN_BLOCKS_STORY.md`); Agent Arena films (`cinema/arenaDuelFilm.js`, edits in `cinema/arenaSeriesEdits.js`, commentary in `cinema/commentary/`) follow `cinema/ARENA_FILM_GUIDELINES.md`, checked by `scripts/check-arena-film.mjs` before every render; agents filmed in real Minecraft (Horizon): `replication/horizon/HORIZON_FILMING.md`; the cinematic renderer (soft shadows, depth of field, motion blur, AO, bloom: `cinema/cineRender.js`, `cinema/cineLens.js`, opted into with `createStage({ cine: true })`, documented in `film/guides/CINEMA_RENDERING.md`), bendy actors (`cinema/cineRig.js`: elbows, knees, IK, squash; `makeActor({ bendy: true })`), baked physics (`cinema/cineBake.js`: cloth that collides with itself, spring bones, debris; ragdolls in `cinema/cineRagdoll.js`), bounce light (`cinema/cineGI.js`), the look of a shot as named looks: key, fill, rim, sky, haze, lit air and lens (`cinema/cineLook.js`, measured by `cinema/cineLookMetrics.js`; `film/guides/CINEMATIC_LOOK.md`), block surface maps (`cinema/cineSurfaces.js`), the edit as data with its studio and free camera (`cinema/cineTracks.js`, `cinema/cineStudio.js`, any film page with `?studio`), interactive real-time Theater Mode (`cinema/cineTheater.js`, any film page with `?theater` or packaged via `film/scripts/build-theater.mjs`, documented in `film/guides/THEATER_MODE.md`), compact figures for Theater Mode (`cinema/cineCompact.js`: a figure's body, armour and props as one skinned mesh with one atlas, 12-55 draws instead of 100-300; `compactCast(cast, { rig })` after the cast is dressed; the draw budget checked by `film/scripts/check-theater-draws.mjs`), motion capture from video (`mocap.html`, `cinema/cineMocap.js`, `cinema/mocapPage.js`) and its test reel `cinema/reelFilm.js` (edit: `cinema/reelEdit.json`); *Room 309: The Iron Door*, the first film made on it (`cinema/ironFilm.js`, lines `cinema/ironStory.js`, cast on its own bendy figure rig `cinema/ironCast.js` and `cinema/ironFigure.js`, sets `cinema/ironSets.js`, storyline `cinema/IRON_DOOR_STORY.md`; key frames by `film/scripts/film-keyframes.mjs`, the whole film as a comic and animatic with its soundtrack by `film/scripts/film-comic.mjs` (page template `film/scripts/film-comic.html`), every shot checked by `film/scripts/check-film-shots.mjs`; its fight with the Saiyans, blow by blow, in `cinema/ironFight.js` on the fight choreography module `cinema/cineFight.js` (wind-up, strike, hold, hit-stop, blocks, dodges, knockback), sword/weapon battles in `cinema/brokenBattle.js` (bladed stances, head lock, binds, `combatExpression`, `auditBattle`), duels blow by blow in `cinema/cineSwordFight.js` (a pair stood for a blow with `standFor`, key-framed blows, binds, footwork, knockdowns, `auditBlows`; how to stage one: `film/guides/SWORD_FIGHT.md`), archers and arrows in `cinema/cineArchery.js` (an archer built to draw, shots timed back from their cue, arrows in what they hit, a rank, a heavy target that goes down; `film/guides/ARCHERY.md`, checked by `film/scripts/check-film-archery.mjs`), horses and riders in `cinema/cineRide.js` (the game's horse at any size, gaits from a route, a rider who sits, gets on and off and falls; `film/guides/HORSE_RIDING.md`, checked by `film/scripts/check-film-horses.mjs`), reusable battle VFX in `cinema/cineBattleFx.js` (3D blade smears, persistent terrain scars, bolt streaks, stuck arrows), kinetic camera helpers in `cinema/claudeDirector.js` (`whipCam`, `orbitCam`, `kickCam`, `arrowCam`), and the power auras `cinema/cineAura.js`; how to make a fight: `film/guides/FIGHT_SCENES.md`; walking and running from a path: `cinema/cineGait.js`, checked by `film/scripts/check-film-motion.mjs`; the picture showing what the words say: `film/guides/STORY_CONSISTENCY.md` and `cinema/cineStory.js`, checked by `film/scripts/check-film-story.mjs`; nothing through anything solid: `film/scripts/check-film-solids.mjs`; every body in one piece (no head or limb floating off it, crowds too): `film/scripts/check-film-bodies.mjs`; no video-game sounds: `film/scripts/check-film-sound.mjs`; water that moves and splashes that are water: `cinema/cineWater.js`; a map of a set's blocks: `film/scripts/film-set-map.mjs`) | `tests/cineLens.test.js`, `tests/cineFight.test.js`, `tests/brokenBattle.test.js`, `tests/cineSwordFight.test.js`, `tests/cineArchery.test.js`, `tests/cineCompact.test.js`, `tests/cineRide.test.js`, `tests/cineTheater.test.js`, `tests/cineGait.test.js`, `tests/cineStory.test.js`, `tests/ironFight.test.js`, `tests/cineRig.test.js`, `tests/cineBake.test.js`, `tests/cineRagdoll.test.js`, `tests/cineMocap.test.js`, `tests/ironFigure.test.js`, `tests/cineGI.test.js`, `tests/cineTracks.test.js` | `civ-1500.html`, `movies.html`, `test-reel.html`, `mocap.html`, `iron-door.html`, `film/scripts/probe-film.mjs` |
| Textures and asset packs | `textures.js`, `packsModal.js`, `skinManager.js`, `public/assets/`, `public/assets/PROVENANCE.json` | group `resources` | `THIRD_PARTY_NOTICES.md` |

`tests/agentsMap.test.js` fails when a path or a group in this table no longer exists: update the row when you move a
file.

## Films of the Agent Arena

- **Before making, re-making or editing any film of an Agent Arena run** (bots playing SkyWars or Bed Wars: a series,
  a rematch, a duel), read `src/cinema/ARENA_FILM_GUIDELINES.md` and follow it. It holds the user's standing
  requirements: the game checked against Minecraft Java first (death-drop pickup delay, dig time, the closing zone),
  every elimination and bed on screen, commentary all the way through (strategy and evaluation, no silence over 6 s),
  every draw explained with a cross-section, numbers checked against the records.
- **`node scripts/check-arena-film.mjs --movie=<film>` must say `clean`** before a render. `scripts/render-film.mjs`
  runs it for every film built on `src/cinema/arenaDuelFilm.js` and refuses one that fails.
- General film rules: `src/cinema/CINEMA_GUIDELINES.md`.

## Fight scenes

- **Before making or changing any fight in a film** (a battle, a duel), read the rules below and
  `film/guides/SWORD_FIGHT.md` (in Claude Code: the `sword-fight` skill). `film/guides/FIGHT_SCENES.md` (the
  `fight-scenes` skill) was rebuilt on 2026-11-27 as "several fighters at once" and **stopped the same day by the
  user** ("almost the same as sword-fight. There is no point to work on that"): its test is not a model; its module
  `src/cinema/cineMelee.js` (many pairs on one ground, relays, background fights as copies) is kept for the army
  skills, with defaults for a struck man that must be changed first. The older part of that guide still covers
  super-powered fighters, blasts and auras.
- **Two armies meeting are filmed as one wide of the masses, then the single fights** (the user, 2026-11-27, on a
  test whose fronts met pressed together, "more like start a wrestling"): the lens cuts at once from the wide to the
  ground, a few men each in his own room with the masses a soft band behind, then one fight or one figure at a time
  (`film/README.md`, general guideline 12, "never film a lot group of soldiers fighing together"; `film/guides/CAMERA_SHOTS.md`, section 20; `outputs/references/fight-reference/frames30/` 9:55-9:58). **A battle
  scene is made of the closed skills and invents as little as it can** ("use skill as much as possible ... You should
  invtent as little things as possible"): its close fights are the sword-fight kit and the body-acting moves, its
  riders the horse-riding kit, its volleys the archery kit (`film/guides/SKILL_BUILDER_CRITIC.md`, section 7).
- **Nothing goes through anything solid** unless the story breaks it on screen, and then it stays broken until it is
  repaired on screen. `node film/scripts/check-film-solids.mjs <page> --from=<s> --to=<s>` must say `clean` for the
  scene and its neighbours before a render.
- **What a blow does, and who goes on fighting** (the user's review of the first melee test, 2026-11-27; the note in
  full: `outputs/skill-tests/sword-fight/round-03/user/NOTE.md`):
  - **Swings are the fight; a thrust is rare.** "In a sword fight it is much more common to swing a sword and hit a
    shield or enemy's sword blocking the swing, rather than using thrust." Most blows are cuts that land on a shield
    or on the other man's blade, or are dodged. Never a thrust at a shield.
  - **A blade that lands on a body ends that man.** "If a thrust actually hit a person, the person should be down
    instead of keep fighting." A cut or a thrust that reaches a body puts a regular soldier down where he stands,
    and he does not fight again. Only a hero the story has set up as especially strong fights on wounded, and the
    film says so (`hero: true` on the figure, with the wound shown).
  - **A sword does not throw a man through the air.** "It make sense if a strong hit on the shield with weapon knock
    the person fly away ... but it doesn't make sense that a sword hit a person and still knock the person fly
    away." A heavy blow on a shield, a kick, a shove or a bash may drive or throw a man back; a blade in a body
    drops him.
  - **Bodies vary and every posture makes sense.** Dodges (a duck under a cut, a lean, a sidestep, a jump back),
    turns, crouches, changes of level and of side, a foot used (a kick, a trip), the body moving with the sword. No
    two exchanges alike, and no pose a real fighter could not be in.
  - **The examples to hold a sword fight against**, both sampled at 30 frames a second:
    `outputs/references/herobrine-revenge/frames30/` (1:55-2:20: a group fight) and
    `outputs/references/herobrine-vs-steve/frames30/` (1:00-1:15: a duel that ends in a great wound, which only a
    hero survives). The sword-fight and fight-scenes skills are being reworked to these rules (started 2026-11-27):
    until that lands, their guides and tests still show thrusts on shields, thrown bodies and men who fight on.
- **Before staging or changing a fight with swords or shields** (a duel, a blow in a battle, a block, a bind, a
  knockdown), read `film/guides/SWORD_FIGHT.md` and follow it (in Claude Code: the `sword-fight` skill). A fighter
  gets a kit (`swordKit` in `src/cinema/cineSwordFight.js`). **A sword fight is swings, and a cut is not a point**:
  cuts by direction (`kit.cuts.overhead`, `diagonal`, `level`, `backhand`, `low`, `rising`), each meeting with the MIDDLE
  of its blade, edge-first, and going on through; at most one blade blow in seven a thrust, never at a board.
  **Nobody types a mark**: `standCut(attacker, cut, target, { on: 'body' | 'board' | 'blade', parry })` stands the pair
  (a cut on a board is laid across its face; a parry is solved onto the cut); `standFor` is for a thrust and a bash.
  **What a blow does is the rule's** (`whatBlowDoes`): a blade in a regular soldier's body puts him down where he
  stands (`goDown`); only a heavy blow on a board, a kick, a bash or a shove may drive or throw a man (`throwDown`);
  only a figure the story has set up as a hero (`hero: true`) fights on wounded. Dodges (`cineActing.dodge`) start by
  the strike's first frame. No hit-stop on steel, slow motion on the blow that decides, exchanges in two-shots with
  both sharp, the `natural` look. **The skill had one review (2026-11-26, "not yet"), a fix round, the user's
  rejection of how its swords were used (2026-11-27) and a third round that no critic has read**: read "Known limits
  after round 03" at the top of the guide first. `auditBlows({ swords: true })` (the film's `window.pilot.checkBlows()`:
  `point-cut`, `held-in-body`, `thrust-share`, `thrust-on-board`, `blade-throw`, `fights-on`, `late-dodge` and the older
  kinds) and `node film/guides/tests/SWORD_FIGHT/study.mjs` (no browser) are run after every change to a blow, a pose
  or a lens and their findings reported; they measure boxes and a blade's line, not the picture (a blade laid across a
  board is end-on to a side two-shot), so every frame of every blow is drawn and looked at. The kit's older blows and
  takes (`kit.deprecated`) and `src/cinema/cineMelee.js`, which still builds on them, are the picture the user
  rejected. No episode uses it yet. **The user's review of its test, 2026-11-27: "sword fight, fight basic ... are good".**

## Archery in films

- **Before animating an archer, a bow, a volley, a single arrow, or anything brought down by arrows**, read
  `film/guides/ARCHERY.md` and follow it (in Claude Code: the `archery` skill). An archer is made, not posed
  (`createArcher` in `src/cinema/cineArchery.js`): the bow sits in a fist that turns with it, the string runs from
  limb tip to limb tip through the drawing fingers, the arrow is on the string and on the bow hand until the frame it
  leaves, the bow arm is straight at the full draw. A shot is beats timed backwards from its cue (`archer.shots`), so
  no arrow leaves before the line that sets it up; arrows fly real arcs at 45-60 m/s and are IN what they hit: every
  shot's `stick` names the solid (`box`, or `bodyBox(fig, part)`), and the struck body waits for the blow and answers
  on the hit frame (`stagger`). A rank seen before its order is spread over the wait (`rankOrder(n, { order, since })`);
  a shot poses only the archers it shows; a heavy target takes many arrows, slows, kneels and goes down
  (`woundedAdvance`, `fallForward`), and what it carries never rests in the ground and leaves its hand when it falls.
- **The skill is closed** (the user, 2026-11-27, after watching its test: "ARCHERY looks fine"), after one review
  (2026-11-26, "not yet") and a fix round: read "Known limits" at the top of the guide first. The first of them:
  **a shot with a dozen full figures plays at 11-15 frames a second in Theater Mode** (a cast-kit figure is about
  190 draws, one for each face of each box); play every shot for its frame rate.
  `node film/scripts/check-film-archery.mjs <page>` is run and must say `clean` before a render; it reads
  joints, props and where each arrow's point is, not the picture, so every frame of every draw, release and arrival
  is drawn and looked at. For the camera's slow-motion archer's shot see "Camera shots in films".

## Horses in films

- **Before putting a horse, a rider, a mounted archer, cavalry or a charge in a film**, read
  `film/guides/HORSE_RIDING.md` and follow it (in Claude Code: the `horse-riding` skill). A horse is the game's own
  (`createRideHorse` in `src/cinema/cineRide.js`, on `src/horseModel.js`), with no white stripe on its head, at any size
  from 0.8 to 1.95 of the game's (each army may have its own; **a soldier can vault onto one of at most about 1.42-1.47 at
  war, so a northern army's horses are 1.42** (the user, 2026-11-27: "you can make the northern horses a bit smaller"); a
  bigger horse is a commander's, mounted calmly from a step), and its gait comes from its route's
  speed: a walk, a trot, a canter or a gallop with a real horse's footfalls, never the two legs of a pair together (a
  hop). A rider sits the saddle with his fists on the reins, gets on and off from the near side (`getOn`, `getOff`),
  shoots to his bow side standing in the stirrups, and comes off a horse as a body that falls and lies still while
  the horse runs on (`unseat`).
- **A film names its horses' sizes and coats in one table** (who rides what) and nowhere else: routes take their
  horse's size, and speeds, strides, the seat, lanes, a troop's spacing, falls and the audit follow it; lenses are
  placed from `mountMeasure(horse, rider)`, never in metres typed for one size. `getOn` refuses a horse over about
  1.43 without a step and names the step: give the man a mounting block or a rock, a leg up, or a smaller horse. A
  horse close to the lens on its shaded side wears a coat that holds detail in shade (chestnut, creamy, gray, white):
  a black or brown one there is a flat cut-out; never a light the scene does not have.
- **The skill is closed** (the user, 2026-11-27, after watching its test: "HORSE_RIDING is good"): read "Known limits"
  at the top of the guide first (on a big horse the rider sits on it, not round it; a blow from the saddle is a held
  blade, not yet a swing; ten riders play at 18-24 frames a second). `node film/scripts/check-film-horses.mjs <page>`
  is run and must say `clean` before a render; it reads hooves, seats, reins and the falls, not the picture, so the
  horses are looked at in stills too.

## Characters in films

- **Before building, dressing, arming or moving any character in a film** (a cast figure, an extra, an army, a walk, a
  run, a chase, something held in a hand): the `character` skill and its guide were removed by the user on 2026-11-27
  ("not needed now"); these rules stay. Every character, every soldier of an army included, is a rigged figure whose elbows and knees
  bend, with a painted face that acts and clothing and armour in detail: an army is a polished cast soldier copied
  (`createModelArmy` in `src/cinema/cineArmy.js`), never instanced boxes. What a hand holds is gripped right and stays
  out of the body (`carryHeld` in `src/cinema/ironFigure.js`), **and is the right way round** (the user's note,
  2026-11-27, on an axe carried with its edge turned back at its holder: "make sure that no such issue in any case"):
  the handle in the fist, the working side (an axe's edge, a blade's edge, a hammer's face) forward and down in a
  carry and leading the swing in a blow, mirrored for the left hand, torches, banners and shields upright
  (`film/README.md`, general guideline 6). Every item put in a hand
  says which hand: `createMinecraftSword(fig.handR, 'iron_axe', { length, hand: 'R' })` turns an axe's or a hoe's edge
  to the side that leads (`faceHeld(prop, { hand })` in `src/cinema/minecraftWeapons.js` for a prop built another way
  and for a crowd's template before it is copied; `declareHeld` in `src/cinema/cineHeld.js` for one built from boxes).
  **`node film/scripts/check-film-grips.mjs <page> --only=facing` must say `clean: everything held is the right way
  round`** before a bundle or a render: it reads every held thing on every frame (`edge-backward`, `back-first`,
  `flat-first`, `wrong-end`, `upside-down`, `unmarked`, `mismarked`). It reads where an edge faces, not the picture,
  and a crowd only through the templates a page lists (`window.__heldTemplates`), so one still of every held thing,
  in each hand that holds it, is still looked at. The path drives
  the body: a route from `src/cinema/cineGait.js` gives the facing, the gait and the steps; never move x/z with
  `lerp` under a standing pose, or set `yaw`/`phase`/`stride` by hand for a moving body.
- **Before posing a body for an action** (a stance, a raise, an order, a strike, a sword held, raised or swung, a
  jump, a fall or a landing, a rank that waits, a run in a group), read `film/guides/BODY_ACTING.md` and follow it (in Claude Code: the `body-acting`
  skill): poses, timing, weight and overlap from `src/cinema/cineActing.js`. **The user's review, 2026-11-27: "sword fight, fight basic ... are good"** (the fight
  basics: the swing, the dodge, the kick, the body that goes down). Before it, its three reviews ended "not yet"
  (2026-11-26): read "Known limits" at the top of the guide first.
  `node film/scripts/check-film-acting.mjs <page>` is run and its findings reported, but `clean` does not mean the
  action is in the picture: it reads joints, so every frame of each key action is drawn and looked at.
  **Arms are folded or straight, never one bent angle** (the user's note, 2026-11-26): an elbow is straight at the end
  of every reach (an order, a point, a thrust, an arm thrown wide, a blow landed) and folded in a carry, a guard or a
  wind-up. Write an arm from the shoulder with `reach()`, `pointArm`, `thrustArm` or `carryArm`, never an elbow angle
  by hand, and keep a raised weapon in the picture with the lens (`frameFor`), never by folding the arm. This part had
  two reviews, both "not yet" (2026-11-26).
  **What a fist holds belongs to the forearm** (the user's second note the same day: "the arm is pointing up but the
  sword is tilted side ways as if the sword is going to fall out of the hand"): on a straight arm the blade is in the
  arm's line on the frame the fist stops; it may lag only while the arm travels (`trail`); a turn of the hand is a move
  written as one, at an even rate, on a folded arm (`act()`'s `cock` and `swing`, `holdBlade`); nothing turns in a fist
  that has stopped. A sword is held under its guard in a fist that turns with it (`gripAtGuard`, `wristFists`: opt-in,
  and no episode has them yet). Round 06 built this and no critic has read it: the user's review decides.
  **That rule is for a POINT; anything that SWINGS has its own** (the user's instruction of 2026-11-27, from two
  reference sword fights): a cut meets with the middle third of what is swung, edge-first after a sweep, the point
  beyond, and goes on through; write it with `swing(fig, { plane })` (the trunk turns, the step lands on the contact
  frame). A blow inside a run of blows has no hold (`tempo: 'exchange'`, `chain`); a struck body waits for the blow
  (`answer: true`); getting out of the way is `dodge()`, a kick `kick()`; a blade does not throw a body, it goes down
  where it stands (`collapse()`), and only a hero the story has set up fights on wounded (`wounded()`). Round 07 built
  these and no critic has read them: see "Known limits: round 07" in the guide. The check
  reports `bent-reach`, `locked-elbow`, `frozen-elbow`, `snap`, `overshoot`, `loose-blade`, `bent-wrist` and
  `off-plane`; every frame of a key action is looked at in the Theater bundle too (no motion blur, and it may play at
  20 frames a second).
- **Before designing a film figure or changing what it wears or holds** (its hair, a weapon or a tool in its hand, a
  collar, a cape, a quiver, a ruler's face), read `film/guides/CHARACTER_DESIGN.md` and follow it (the user's notes of
  2026-11-27). Every person has hair like Steve's unless the story leaves them without, and what a hand holds is
  carried, not swung through the body. Each prop says what it is (`userData.hold`) and the figure asks for the arm's
  carry (`userData.carryArms`, ironFigure.js `CARRY`). Nothing the shoulders wear rises into the turning head. A ruler
  looks like one. `carryClashes` and `neckClashes` (`src/cinema/cineBodies.js`) must find nothing for a film's cast
  (`tests/cineCarry.test.js`, `tests/cineNeck.test.js` hold episode 1 to them), and each figure is looked at on the
  film's cast page.
- **Before painting, dressing or armouring a film figure** (skin, cloth, hair, armour, a helmet, a hood, trims that
  glow, an army's look), read `film/guides/CHARACTER_SURFACE.md` and follow it (in Claude Code: the
  `character-surface` skill): clean flat pixels of one size with no noise, a face's skin in tones a viewer can count,
  armour as bevelled pieces standing off the body (`src/cinema/cineFigureSurface.js`: `mosaic`, `plate`, `helmet`,
  `surfaceFigure`, `createSurfacedArmy`). A cast-kit figure a series already has is cleaned with one call,
  `surfaceFigure(fig, { skin })`. **The user's review, 2026-11-27: "character-surface ... good".** It had one critic review (2026-11-26, "not yet") and a fix round: read
  "Known limits" at the top of the guide first (steel turns warm under a golden key; armour is boxes in rows, not
  designed relief; a kit figure stays the kit's shapes). `node film/scripts/check-film-surface.mjs <page>` is run and
  its findings reported; it is not a gate before a render.
- **`node film/scripts/check-film-motion.mjs <page> --from=<s> --to=<s>` must say `clean`** (nobody slides, crab-walks,
  teleports inside a shot or walks into someone) for the scene and its neighbours, and for the whole film before a
  render.
- **`node film/scripts/check-film-bodies.mjs <page>` must say `clean`** before a render: every actor and every figure
  of an instanced crowd in one piece (a head on its body, arms at the shoulders), and nothing held in a hand passing
  through its holder's body.
- **`node film/scripts/check-film-outfits.mjs <page>` must say `clean`** before a render: no layer of clothing, armour
  or a prop flush with the one beneath it, which flickers as the body moves (`src/outfitLayers.js`).

## Frame rate in Theater Mode

- **A film compacts its cast, once, last**: `compactCast(cast, { rig })` (`src/cinema/cineCompact.js`) after every
  figure is built, dressed, surfaced and armed, before the first frame; read `film/guides/THEATER_MODE.md`, "Keeping
  the frame rate". A cast-kit figure is 100-300 draw calls a frame as built and 12-55 compact. It acts in Theater Mode
  only; the checks' pages and the export draw the figures' own pieces, which are what every check measures. A piece
  whose picture or shape changes while the film plays is marked `userData.compact = false`; a piece hidden for good
  partway through is drawn at no cost with `skipHidden: true`. No vertex-coloured cheap stand-ins in Theater Mode:
  compact cannot take them, and the full figure compacted is fewer draws.
- **`node film/scripts/heavy.mjs node film/scripts/check-theater-draws.mjs <page | bundle>` must say `clean`** before a
  bundle goes to review: no shot over 700 draw calls a frame, no figure over 60.
- **A frame rate is measured both ways in one page load**, turn about (`film/scripts/theater-both-ways.mjs`): one run
  differs from the next by up to a factor of two on the review laptop. A Cinema frame with nothing in it is about
  21-25 ms there, so a shot's figures, posing and effects have about 10 ms at 30 frames a second. A compact bundle is
  compared in motion against the figures' own pieces before review (`film/scripts/theater-motion.mjs`).

## Faces in films

- **Before a close-up or medium shot of a character, a line of dialogue, a reaction or a change of feeling**, read
  `film/guides/FACIAL_ACTING.md` and follow it (in Claude Code: the `facial-acting` skill). **The user's review, 2026-11-27: "facial-acting ... good".** Before it, **the skill had its three reviews
  and the last, 2026-11-26, was still "not yet"**: nothing broken, but faces come out bright and flat under the looks,
  teeth flash inside a spoken line and light irises wash out. Read "Known limits" at the top of the guide first. It has
  acted in one two-figure test so far. A face is a clean pixel skin (`faceSkin`) with pieces on it that read at film distance (`installActingFace` in
  `src/cinema/cineFaceAct.js`: eyes with whites, irises and lids, brows and a mouth; `auditFaceDesign` says whether a
  face can act), changes inside a shot in 4-8 frames with the head moving in the same frames, and is written from the
  story: one `faceScript` with an emotion and a listener's reaction for every line, never one expression held through a
  scene. Each staging of a film is its own director, chosen by the shot's `scene`, never by the clock. A new face is
  looked at from the film's angles before it is filmed (`film/scripts/face-sheet.mjs`).
- **`node film/scripts/check-film-faces.mjs <page>` must say `clean`** before a render of a film that has a
  `faceScript`: no frozen face, blinks at a human rate, the declared emotion and look on every beat, no change of
  expression where the face is too small to read, made in one frame, on a head that does not move or behind a hand or
  hair, and brows, lips and whites that stand off the skin on the drawn frame. (A film without one is still read for
  expressions held through a whole shot, but the check cannot say `clean` for it.) Two holes its last review found: it
  judges contrast only when the film hands it a pixel sampler, and it is silent about dull eye whites on a cheek
  brighter than 165 of 255.

## Camera shots in films

- **Before placing or changing shots in a film, or adding shake or hit-stop to a fight**, read
  `film/guides/CAMERA_SHOTS.md` and follow it (in Claude Code: the `camera-shots` skill): battle shots of 1.5-2.5 s
  cut on action, a hit-stop of 2-4 frames that catches up, a directional shake and lens punch-in on the blows the shot
  sees, knockback arcs kept in frame. The tools are `src/cinema/cineCamera.js` (`hitStop`, `impactCam`) and, for the
  reference trailer's shot grammar, `src/cinema/cineShots.js`: a lens found for a figure's size with its weapon and
  head inside the picture (`frameFor`), a move on every hold, travelling with a charge, a whip-pan cut that lands on a
  face (`whipIn`; its shot carries `smear: smearOf(cam)` so Theater Mode draws it smeared), an orbit through a blow.
  **The user's review, 2026-11-27: "sword fight, fight basic ... are good"** (the fight
  basics: no hit-stop on steel, the finisher in slow motion, two-shots). Before it, one critic review (2026-11-26,
  "not yet") and a fix round: read "Known limits" at the top of the guide first.
- **Before filming an archer's shot or anything in slow motion**, read section 17 of `film/guides/CAMERA_SHOTS.md`:
  one call, `archerShot` in `src/cinema/cineArcherShot.js`, gives the lens going in on the draw, the release again in
  slow motion (the scene's clock at 1/18 to 1/12 for 53 frames, taken back to the release at the cut), the pull-out to
  where the arrow is going and the arrival at full speed. Everything in the scene is posed with the scene's time; the
  camera's moves and the sound stay on film time. Slow motion is `slowMo` / `timeRamp` (`src/cinema/cineShots.js`),
  never `hitStop`.
- **A sword fight seen close is cut and timed differently from a battle** (`CAMERA_SHOTS.md`, the note of 2026-11-27):
  0.3-0.8 s a shot, one action a shot (`FIGHT_PACE`); no hit-stop on a blow met by a blade, a board or the air
  (`fightTier`); the blow that decides in slow motion, 15 frames at a fifth (`finisherSlowMo`), never frozen;
  exchanges in a two-shot with both figures sharp (`twoSharp`); a whip between two fights of 6 frames (`fightWhip`)
  whose shot carries `smear: whipSmear(cam)`, never a bare `smearOf(cam)` when the shot also has a blow in it. A blade
  laid across a board or a body lies across the line of the fight: film it from the side the blade points to.
- **Before filming a large group or an attack among many** (an army drawn up, two hosts rushing, cavalry chasing a rout,
  a column on the march, a blast, a bolt, a volley), read sections 20b and 21 of `film/guides/CAMERA_SHOTS.md`.
  - **At most five figures in focus on every frame, and those few sharp; everyone else soft, small or out of the frame**
    (the user, 2026-11-30).
  - **Use all five** (the user, 2026-12-01): a close shot of a battle has up to five acting figures in focus across the
    frame, like the body-acting test's line-up (BODY_ACTING S1), never a few men alone on an empty field; nobody swings
    at air; arrows from range come down from the sky. Each scene is held to the level of the skill test it uses
    (`film/scripts/parity-sheets.mjs` puts them side by side).
  - **Five is a ceiling, not a target** (the user, 2026-12-01): show as many in focus as the moment has, up to five; one
    figure alone only when the story isolates him, never right after a shot of his group. Every figure in focus wears
    the acting face (`film/guides/FACIAL_ACTING.md`), never the kit's simplified painted face, unless it is designed
    without a face (a mask, a visor, a covering helm: the user, 2026-12-01); a board against a
    falling volley is held level or up.
  - **The only exception is the big view of a group all doing one thing.** No detail on the people, the camera moving on
    every frame ("to avoid the feeling that some people are idle/oblivious to the surroundings"), about 2.7 s, then a
    switch to five or fewer. Never while an attack lands.
  - **The cases, each a big view, a switch and a few:** `src/cinema/cineCrowdShots.js` and the crowd-shots test
    (`film/guides/tests/CAMERA_SHOTS/skilltest-crowd-shots-theater`; scenes S1-S12 in
    `outputs/references/skill-tests/CROWD_SHOTS/NOTES.md`).
  - **An attack among many is shown by the camera:** follow what flies, a white burst, slow motion on one face, the
    landing. The model is the camera-shots test's scenes S19-S23.
- **`node film/scripts/check-film-camera.mjs <page>` must say `clean`** for every battle before a render.
- **`node film/scripts/check-film-crowdcam.mjs <page>` must say `clean`** for the whole film before a render: no
  camera inside an army, a rider or an actor, and no frame blocked by something within 2.2 m.

## Light and colour in films

- **Before lighting or relighting a film scene** (any shot that looks flat, grey-brown, dark or everything-sharp, a
  face in shadow, a night, a fire, dusk, fog), read `film/guides/CINEMATIC_LOOK.md` and follow it (in Claude Code: the
  `cinematic-look` skill). A shot names a look and its subject (`look: { name: 'goldenHour', subject: hero }`) and the
  rig lights it (`createLookRig` in `src/cinema/cineLook.js`): a key, a fill, a rim drawn as a band on the outline, a
  graded sky, haze and lit air beyond the subject, bloom, a grade and a lens. Every close shot says `side: 'face'`.
  Never one flat sun, never a black shadow on a face, never a night that is only dark.
- **The default look is `natural`; a named look is used only when the story's setup matches it very well** (the
  user's rule, 2026-11-26: "the default is natural, unless the story suggested a setup that matches some mode in
  cinematic mode very well"). `natural` takes its light from the scene (its time of day and the light sources the story
  really has there) and adds only what any well-shot film has: a blurred background in close and medium shots, a face
  exposed to be read, a soft fill, soft shadows, haze, bloom on what gives light. It never adds a light the scene does
  not have, and **it draws no band of light on a figure's outline at all** unless the shot asks for one (`edge: true`,
  and then only where a declared source stands behind the figure): even with the sun behind a rider the band read to
  the user as "a weird glow and outline" (2026-11-27). Each named look assumes one staging
  (`blueNight`: a night with a warm light low behind the figures; `backlitFire`: flames behind; `goldenHour`: a low sun):
  ask "does my scene have this light?", and if the answer is not a clear yes, use `natural`. `natural` is
  `LOOKS.natural` in `src/cinema/cineLook.js` (built 2026-11-27; the user reviewed it in the skill's test, not yet in an
  episode). A film
  makes it its rig's default with `createLookRig(stage, { default: 'natural' })`: every shot that names no look then
  keeps the light the film's own `light()` sets (its sun, sky, haze, exposure, lamps and grade are not changed) and
  gets the lens, a weak fill and Theater Mode's fine shadows. A scene with no light of its own declares its setting in
  the shot: `look: { name: 'natural', subject, time: 'day' | 'overcast' | 'dusk' | 'night' | 'interior', sources: [{ at,
  kind: 'fire' | 'lamp' | 'window', color, intensity }, { kind: 'moon', dir }] }`. A shot under `blueNight`,
  `backlitFire` or `duskSmoke` declares the source behind its figures: `check-film-look.mjs` reports
  `unmotivated-rim` otherwise. Run that check with `--theater` too: it measures the picture a Theater bundle plays
  (`bg-rough`, `shadow-teeth`). **A paused Theater frame is refined to the export's sixteen renders in under a
  second**: judge it once the badge says `still · 16 renders`.
- **The skill is closed** (the user, 2026-11-27, after watching round 04's test: "CINEMATIC_LOOK is good"). Its three
  critic reviews ended at "not yet" (2026-11-26): nothing broken, faces at the reference's exposure and a blue night,
  but the rim reads as a drawn line on dark hair, dark skins are under-exposed
  and `pinkDusk` is not ready for close shots. Read "Known limits" at the top of the guide first: it says which looks
  to use today. `node film/scripts/check-film-look.mjs <page>` is run and its findings reported, but it is not a gate
  before a render: it does not see the rim's line or a black plane, and two of its findings cannot be believed.

## Text and picture in films

- **Before writing or staging any film scene or line**, read `film/guides/STORY_CONSISTENCY.md` and follow it (in
  Claude Code: the `story-consistency` skill). Every action, object, place, order and outcome a line states is on
  screen when it is said; characters act the story out instead of standing still; a list is a montage; the gap
  between two lines is staged when the second depends on it.
- **`node film/scripts/check-film-story.mjs <page> --still` must say `clean`** before a render (the film's declared claims
  on screen, no line told over 3 s of still picture), and the line sheets (`--sheets`) are read against the words.

## Multiplayer & Agent Control Guidelines

- **Never disconnect other agents in Bed Wars, SkyWars, or Share World:** Multiple AI agents (e.g. running in Claude, Gemini, DeepSeek, or automated test harnesses) frequently join the same match across opposing teams (e.g. Blue vs. Green) or cage slots.
- **Use named disconnections:** When disconnecting your agent, always pass its name (`leave_game` with `{ name: "<my_agent_name>" }`). Never call `leave_game` without a name, as that disconnects all guest players connected through the server.
- **Do not run blanket process killers:** When managing MCP processes or troubleshooting, never kill all `node.exe` processes or run broad cleanup scripts. Other agents or supervisor scripts (`mcp-supervise.mjs`) may be running concurrently. Strictly target only your own process ID.
- **Provide unique names and teams:** Always supply a distinct `name` and target `team` (in Bed Wars) or slot (in SkyWars) so that incoming agents enter alongside existing agents smoothly without collisions.

## Assets

- Every file under `public/assets/` needs an entry in `public/assets/PROVENANCE.json` that says where it came from:
  `original`, `generated` (with `by`: the script), `third-party` (with `from` and `license`: an openly licensed
  file such as the Pixelify Sans font), `vanilla` (Mojang's, identical to PrismarineJS minecraft-assets),
  `vanilla-derived` (a script made it from vanilla files; `packs/faithful_64x/` is one, an upscale of the vanilla
  textures and not the Faithful community pack), or `unknown` until someone confirms it. After adding assets, run
  `node scripts/seed-asset-provenance.mjs` (it keeps confirmed entries), then correct the new entries by hand.
  `node scripts/checkPublicTree.mjs` checks this on every push.
- `THIRD_PARTY_NOTICES.md` lists the outside sources and their terms. Add a row when you bring in a new one.
- Never commit Mojang's game files themselves: `.jar`, `.class` or decompiled Java source. The same check rejects
  them.

## Before every push and deploy

- **`npm run test:preflight` must pass** (about 3 minutes): the public-tree check, the start-screen wiring tests, a
  production build, and `e2e/startButtons.pw.js`, which clicks every start-screen button in a real browser and builds
  a world through Generate New World → Create World. The git pre-push hook (`.githooks/pre-push`) runs it, and so
  does `npm run deploy:cloudflare`. `npm install` turns the hook on (`core.hooksPath`). Do not skip it with
  `--no-verify`.
- Tests that start the game must **click** the start buttons, not call `game.generateNewWorld()`: a suite that calls
  the function directly cannot notice buttons that do nothing.

## Commit, push and deploy: no large files, no run output

The repository and the live site hold source and the assets the game needs, nothing else. Films are published on
YouTube by the user, and the Films page only links them.

- **Never commit, push or deploy** videos, audio, run logs, process files, recordings, game replays or archives
  (`.mp4 .webm .mov .wav .mp3 .log .pid .mcpr .zip`...), nor anything under `agentArena/runs/`,
  `agentArena/workspace/`, `replication/runs/`, `recordings/`, `outputs/`, `test-results/`, `public/movies/` or
  `public/cinema-*/`, nor any file over 2 MB. `scripts/checkLargeFiles.mjs` enforces it: the pre-commit hook checks
  what is staged, the pre-push hook checks every pushed commit, and the deploy checks the built site (no file over
  6 MB, 60 MB in all). Do not skip a hook with `--no-verify`. A real exception needs the user's request, and goes in
  `ALLOWED` in that script with the reason.
- **Generated output goes in `outputs/<theme>/<name>`** (`iron-door`, `agent-arena`, `agent-expedition`, `civ`, `claude-films`,
  `cinema-lab`, `building`, `agent-control`, `references`, `test-logs`): a script that writes under `outputs/` takes its
  folder from `outputDir(name)` in `scripts/outputDirs.mjs`, and a new kind of output gets a theme there, not a
  folder at the top of `outputs/`.
- **Commit only your own changes.** Several agents share this working tree. Stage files by name, never `git add -A`
  or `git add .`. When a file you changed also holds someone else's uncommitted edits, stage only your lines (build
  the staged copy from `git show HEAD:<file>` and `git update-index --cacheinfo`), and leave theirs in the tree.
- **Deploy with `npm run deploy:cloudflare`, only after pushing.** It runs `scripts/deploy-clean.mjs`: it builds the
  pushed commit in a clean temporary checkout (never the working folder, which holds other agents' uncommitted work
  and gigabytes of film media), runs the preflight checks, deploys the share worker, checks the built site, uploads
  it, and removes the checkout. `npm run deploy:cloudflare:dry-run` does all of it but the two deploys. Never run
  `wrangler pages deploy` on a `dist/` built from the working folder.
- **The Films page (`movies.html`, `src/cinema/movieCatalog.js`) changes only when the user asks** and gives the
  YouTube links. Never upload a rendered film, its poster or its media to the site or to git to make the page work;
  a film's card uses YouTube's thumbnail, and links only code that is committed.
