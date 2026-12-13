// No house at spawn in an ordinary world.
//
// Vanilla generates no building at the spawn point: a new world starts in open country, and villages are structures
// placed like any other. The game used to write a hand-built cottage (cobblestone floor, log corners, a crafting
// table and a furnace inside) into chunk (0, 0) of every Overworld world. Its villagers, golem and patrol were already
// limited to the showcase preset (sessionSettings.js); the house now is too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world.js';
import { BLOCKS } from '../src/blocks.js';
import { normaliseSettings } from '../src/sessionSettings.js';

/** The cottage's own blocks: its four log corners at door height and the crafting table and furnace inside. */
function cottageBlocks(world) {
  const floor = 25;
  return {
    corners: [[3, 3], [8, 3], [3, 8], [8, 8]].filter(([x, z]) => world.getVoxel(x, floor + 2, z) === BLOCKS.OAK_LOG).length,
    craftingTable: world.getVoxel(7, floor + 1, 7) === BLOCKS.CRAFTING_TABLE,
    furnace: world.getVoxel(4, floor + 1, 7) === BLOCKS.FURNACE,
  };
}

function spawnChunk(settings, biome = 'plains', seed = 20261213) {
  const world = new World(seed, biome);
  if (settings) world.game = { settings };
  world.getOrCreateChunk(0, 0);
  return world;
}

test('an ordinary world has no house at spawn', () => {
  for (const biome of ['plains', 'forest', 'all']) {
    for (const settings of [null, normaliseSettings({}), normaliseSettings({ preset: 'ordinary', gameMode: 'creative' })]) {
      const found = cottageBlocks(spawnChunk(settings, biome));
      assert.deepEqual(found, { corners: 0, craftingTable: false, furnace: false }, `${biome}, ${settings?.preset ?? 'no settings'}`);
    }
  }
});

test('the showcase preset keeps its cottage', () => {
  const found = cottageBlocks(spawnChunk(normaliseSettings({ preset: 'showcase' })));
  assert.deepEqual(found, { corners: 4, craftingTable: true, furnace: true });
});
