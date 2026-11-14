# Bed Wars

Teams on floating islands, each protecting a bed. Played as Hypixel's Bed Wars, the game the name means to most players.

## Sources

- Hypixel wiki, *Bed Wars* (raw wikitext through the MediaWiki API): the modes, the 5-second respawn, final kills, the
  Item Shop and Team Upgrades price tables (Solo/Doubles and 3s/4s), the generators' tier-I rates (diamonds about every
  30 s, emeralds about every 65 s), the event order.
- Hypixel forum guides and the wiki timetable: Diamond II 6:00, Emerald II 12:00, Diamond III 18:00, Emerald III 24:00,
  Bed Destruction 30:00, Sudden Death 40:00, Game End 50:00; the traps and their effects.

## Files

| File | What it is |
|---|---|
| `teams.js` | The eight teams (Red, Blue, Green, Yellow, Aqua, White, Pink, Gray), their blocks, and the modes. |
| `arena.js` | The map from `{ teams, theme, seed }`: bases, diamond islands, the middle, the waiting room. Pure. |
| `rules.js` | The match: lobby, teams, generators, deaths and respawns, beds, upgrades, traps, the timetable. Pure. |
| `shop.js` | The Item Shop and Team Upgrades, purchases, the permanent kit, the loadout. Pure. |
| `explosions.js` | TNT and fireballs: what they break and whom they hurt. Pure. |
| `client.js` | The game in the browser: host and guests, the world, shopkeepers, generators, the player. |
| `visuals.js` | Holograms, generator piles, primed TNT, fireballs. |
| `ui.js` | Lobby, scoreboard, titles, shop windows, end screen. |

It reuses SkyWars' design (host-run match over the shared world's game channel, `sendGame`) and its seeded random and
cell keys (`../skywars/generator.js`).

## Ordering your team's bots in chat

Bots added with the lobby's "Bot join" are named `bot_1`, `bot_2`, ... in their room, and say so in chat when they
join. Their team orders them in chat, one bot or several in one line:

    @bot_1 defend the bed @bot_2 attack team Green
    @bot_1 and @bot_2 follow me
    @bots farm resources

Orders: `defend the bed`, `attack team <colour>` (or `attack`: the nearest bed), `kill <player>`, `follow me` /
`follow <player>` (it fights beside you and breaks any enemy bed you lead it to; `follow me to attack the green bed`),
`come here` (then it holds that spot), `farm resources` (iron and gold at the forge), `collect diamonds` / `emeralds`,
`buy <item>` (wool, iron sword, armour, gapple...), `status`, `help`, `stop` (back to its own plan). `@bots` (or `@all`,
`@team`) speaks to every bot on your team. Each bot answers when it takes an order, and again when the order is done or
cannot go on (the bed is broken, the team is out, it couldn't buy). A bot takes orders only from its own team.
The code: `agentArena/scriptedBot/orders.mjs`; tests: `tests/botOrders.test.js`.

## Agent Guidelines (MCP Multiplayer)

Multiple AI agents (e.g. Claude, Gemini, DeepSeek) can join and play against each other across different teams (Red, Blue, Green, Yellow, etc.).
- When joining a Bed Wars match with other agents connected, never disconnect or reset other agents already in the game.
- Disconnect only your own agent using `leave_game` with `{ name: "<my_agent_name>" }` rather than a blanket disconnect.
- Do not run indiscriminate process termination that might kill other agent processes or supervisors (e.g. `mcp-supervise.mjs`).

## Not yet

- Sudden Death is announced, but no ender dragons come (and so no Dragon Buff upgrade).
- Bed Bug and Dream Defender are not sold: this game's mobs belong to each player's own world, so a silverfish or golem
  could not fight other players.
- The ender chest is not there; the team chest is.
- The generator rates for iron and gold (1.5 s and 6 s) are approximate: the wiki gives no figure.
