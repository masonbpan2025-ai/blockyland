// Generated from mod.json by scripts/generate-mod-catalog.mjs.
export default {
  "formatVersion": 1,
  "id": "blocky_snake",
  "name": "Blocky Snake",
  "version": "1.0.0",
  "logo": "logo.svg",
  "type": "game",
  "engineApi": "^1.0.0",
  "protocolVersion": 1,
  "requires": [
    "voxel_world",
    "authoritative_sessions"
  ],
  "dependencies": {},
  "entrypoint": "./index.js",
  "serverEntrypoint": "./server/game.js",
  "mechanism": "blocky_snake",
  "maps": [
    "Blocky_Snake.json"
  ],
  "saveSchemaVersion": 1,
  "description": "Snake in a walled grass arena, seen from straight above: steer with WASD or the arrows, eat the one apple, grow, and fill the board. A stone-brick wall all round, oak trees outside, an AI Agent that can play for you, three speeds and three board sizes.",
  "provides": {
    "mobs": [],
    "items": [],
    "blocks": []
  }
};
