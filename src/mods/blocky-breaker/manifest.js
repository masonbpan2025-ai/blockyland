// Generated from mod.json by scripts/generate-mod-catalog.mjs.
export default {
  "formatVersion": 1,
  "id": "blocky_breaker",
  "name": "Blocky Breaker",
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
  "mechanism": "blocky_breaker",
  "maps": [
    "Blocky_Breaker.json"
  ],
  "saveSchemaVersion": 1,
  "description": "A 3D brick breaker built from blocks: bounce a diamond ball off your paddle, set off chains of TNT, catch multi-ball, fireball and lightning, and smash through eight stages to the Voxel Goliath.",
  "provides": {
    "mobs": [],
    "items": [],
    "blocks": []
  }
};
