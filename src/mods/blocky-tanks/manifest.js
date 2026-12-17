// Generated from mod.json by scripts/generate-mod-catalog.mjs.
export default {
  "formatVersion": 1,
  "id": "blocky_tanks",
  "name": "Blocky Tanks",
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
  "mechanism": "blocky_tanks",
  "maps": [
    "Blocky_Tanks.json"
  ],
  "saveSchemaVersion": 1,
  "description": "A tank shooter in a stone-brick maze, seen at a 3/4 angle: WASD to drive, the mouse to aim and fire. Break yellow cubes, red pyramids and blue pentagons for score, spend points on eight stats, and grow from a basic tank into Twin, Sniper, Machine Gun or Flank Guard at level 15, then into one of 33 more classes at levels 30 and 45 (or stay basic for the Smasher or the Auto Tank). Nineteen AI tanks farm, level up and fight.",
  "provides": {
    "mobs": [],
    "items": [],
    "blocks": []
  }
};
