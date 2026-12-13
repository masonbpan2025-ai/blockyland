// Mining with the bundled vanilla data pack applied, as every new world has it.
//
// Minecraft Wiki, "Stone": stone mined with any pickaxe (wooden or better) drops cobblestone; with Silk Touch, stone;
// by hand, nothing. "Cobblestone": it stacks to 64, crafts into a stone pickaxe (with sticks), a furnace (eight) and
// six cobblestone slabs (three in a row), and smelts back into stone.
//
// The bug these pin: the game installs the shipped vanilla pack by default, and the pack's loot tables were written
// over the game's own drop tables. Vanilla's stone table is two alternatives, `stone` gated on Silk Touch and
// `cobblestone` gated on `survives_explosion`; the translation counted both as gated, decided stone drops nothing,
// and so did grass, gravel, deepslate and 21 more. The built-in drop tests could not see it because none of them
// applied the pack. These do, through `applyStore` -- the call the game makes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPackStore, addPack, PACK_SOURCES } from '../src/dataPackStore.js';
import { installBundledPack, resetBundledPackCache, BUNDLED_PACK_URL, BUNDLED_PACK_META_URL } from '../src/dataPackBundle.js';
import { applyStore, revertAll } from '../src/dataPackApply.js';
import { describeApplied } from '../src/dataPackRuntime.js';
import { adaptLootTable } from '../src/dataPackAdapters.js';
import { harvestDrops, baseBlockDrop } from '../src/blockDrops.js';
import { harvestsNothing } from '../src/miningRules.js';
import { BLOCKS, ITEMS, stackLimitFor } from '../src/blocks.js';
import { Inventory } from '../src/inventory.js';
import { SMELTING_RECIPES } from '../src/furnace.js';

const PACK_TEXT = readFileSync('public/datapacks/vanilla-1.21.4.json', 'utf8');
const META_TEXT = readFileSync('public/datapacks/vanilla-1.21.4.meta.json', 'utf8');
const PACK_FILES = JSON.parse(PACK_TEXT);

const fakeFetch = async (url) => {
  const body = String(url).includes(BUNDLED_PACK_META_URL) ? META_TEXT : String(url).includes(BUNDLED_PACK_URL) ? PACK_TEXT : null;
  return body === null ? { ok: false, status: 404, json: async () => { throw new Error('404'); } } : { ok: true, status: 200, json: async () => JSON.parse(body) };
};

/** The world as a new game has it: the shipped pack installed and applied. Reverted when the test ends. */
async function withVanillaPack(t) {
  resetBundledPackCache();
  const store = createPackStore();
  const installed = await installBundledPack(store, { fetch: fakeFetch });
  assert.equal(installed.ok, true, 'the shipped pack installs');
  const result = applyStore(store);
  t.after(() => { revertAll(result); resetBundledPackCache(); });
  assert.deepEqual(result.failed, []);
  return result;
}

const PICKAXES = ['wooden_pickaxe', 'stone_pickaxe', 'iron_pickaxe', 'golden_pickaxe', 'diamond_pickaxe', 'netherite_pickaxe'];

test('with the vanilla pack, natural stone mined with a wooden pickaxe or better drops one cobblestone', async (t) => {
  await withVanillaPack(t);
  for (const tool of PICKAXES) {
    assert.equal(harvestsNothing(BLOCKS.STONE, ITEMS[tool], tool), false, `${tool} harvests stone`);
    assert.deepEqual(harvestDrops(BLOCKS.STONE, { toolId: tool }), [{ id: BLOCKS.COBBLESTONE, isBlock: true, count: 1 }], `${tool} on stone`);
  }
  assert.equal(harvestsNothing(BLOCKS.STONE, null, null), true, 'by hand stone gives nothing');
  assert.deepEqual(harvestDrops(BLOCKS.STONE, { toolId: 'wooden_pickaxe', silkTouch: true }), [{ id: BLOCKS.STONE, isBlock: true, count: 1 }],
    'Silk Touch keeps the stone');
  assert.deepEqual(harvestDrops(BLOCKS.DEEPSLATE, { toolId: 'wooden_pickaxe' }), [{ id: BLOCKS.COBBLED_DEEPSLATE, isBlock: true, count: 1 }],
    'deepslate drops cobbled deepslate');
});

test('with the vanilla pack, grass, gravel and the other natural blocks keep their drops', async (t) => {
  await withVanillaPack(t);
  const one = (id) => harvestDrops(id, { toolId: 'wooden_shovel' }, () => 0.99).map(d => d.id);
  assert.deepEqual(one(BLOCKS.GRASS), [BLOCKS.DIRT], 'a grass block gives dirt');
  assert.deepEqual(one(BLOCKS.GRAVEL), [BLOCKS.GRAVEL], 'gravel gives gravel when no flint is rolled');
  assert.deepEqual(one(BLOCKS.MYCELIUM), [BLOCKS.DIRT]);
  assert.deepEqual(one(BLOCKS.PODZOL), [BLOCKS.DIRT]);
});

test('applying the vanilla pack changes no block\'s drop: the game already drops as vanilla does', async (t) => {
  // Every block, with a fixed roll. Before the fix 25 lost their drop and 90 changed it (every leaf gave two sticks,
  // wheat gave only seeds, a bookshelf one book).
  const snapshot = () => Object.fromEntries(Object.entries(BLOCKS).map(([name, id]) => [name, JSON.stringify(baseBlockDrop(id, () => 0.5))]));
  const before = snapshot();
  const result = await withVanillaPack(t);
  const after = snapshot();
  const differ = Object.keys(before).filter(name => before[name] !== after[name]).map(name => `${name}: ${before[name]} -> ${after[name]}`);
  assert.deepEqual(differ, []);
  const record = result.records[0];
  assert.equal(record.loot.overrides.length, 0, 'none of the bundle\'s tables is written over the game\'s drops');
  assert.ok(record.loot.native.length > 1000, `they are listed as left to the game (${record.loot.native.length})`);
  assert.match(describeApplied(record), /loot table\(s\) left to the game's own drops/);
});

test('cobblestone from stone is picked up, stacks to 64, and crafts and smelts with the vanilla recipes', async (t) => {
  await withVanillaPack(t);
  const inventory = new Inventory({ playClick() {} });
  // Mine nine stone with a wooden pickaxe and pick up every drop, as the dropped item entity does.
  for (let i = 0; i < 9; i++) {
    for (const drop of harvestDrops(BLOCKS.STONE, { toolId: 'wooden_pickaxe' })) {
      assert.equal(inventory.addItem(drop.id, drop.isBlock, drop.count), true, 'the drop fits');
    }
  }
  const stacks = [...inventory.hotbar, ...inventory.storage].filter(Boolean);
  assert.deepEqual(stacks.map(s => [s.id, s.isBlock, s.count]), [[BLOCKS.COBBLESTONE, true, 9]], 'one stack of nine cobblestone');
  assert.equal(stackLimitFor(BLOCKS.COBBLESTONE), 64);

  const C = () => ({ id: BLOCKS.COBBLESTONE, isBlock: true, count: 1 });
  const STICK = () => ({ id: 'stick', isBlock: false, count: 1 });
  const craft = (cells) => { inventory.craft3x3 = cells; inventory.checkCrafting(); return inventory.craft3x3Result; };
  const pick = craft([C(), C(), C(), null, STICK(), null, null, STICK(), null]);
  assert.deepEqual([pick?.id, pick?.count], ['stone_pickaxe', 1], 'three cobblestone and two sticks make a stone pickaxe');
  const furnace = craft([C(), C(), C(), C(), null, C(), C(), C(), C()]);
  assert.deepEqual([furnace?.id, furnace?.count], [BLOCKS.FURNACE, 1], 'eight make a furnace');
  const slabs = craft([null, null, null, null, null, null, C(), C(), C()]);
  assert.deepEqual([slabs?.id, slabs?.count], [BLOCKS.COBBLESTONE_SLAB, 6], 'three in a row make six slabs');
  // Taking the result uses the ingredients up.
  inventory.takeCraftResult(true);
  assert.equal(inventory.cursorItem?.id, BLOCKS.COBBLESTONE_SLAB);
  assert.ok(inventory.craft3x3.every(cell => cell === null), 'the cobblestone was used');

  const smelted = SMELTING_RECIPES[BLOCKS.COBBLESTONE];
  assert.equal(smelted?.id, BLOCKS.STONE, 'cobblestone smelts back into stone');
});

test('a player\'s own pack still changes a drop, and its vanilla-shaped table is read right', async (t) => {
  // The vanilla stone table with the explosion branch pointing at a diamond: a player's pack, so it applies, and the
  // branch gated only on `survives_explosion` is the one a mined block takes.
  const table = structuredClone(PACK_FILES['data/minecraft/loot_table/blocks/stone.json']);
  table.pools[0].entries[0].children[1].name = 'minecraft:diamond';
  const adapted = adaptLootTable(table);
  assert.deepEqual(adapted.guaranteed.map(d => d.id), ['diamond'], 'survives_explosion is not a gate on a mined block');
  assert.equal(adaptLootTable(PACK_FILES['data/minecraft/loot_table/blocks/stone.json']).guaranteed[0].id, BLOCKS.COBBLESTONE,
    'and vanilla\'s own table reads as cobblestone');

  await withVanillaPack(t);
  const store = createPackStore();
  addPack(store, { name: 'Diamond stone', source: PACK_SOURCES.PASTED, files: {
    'pack.mcmeta': { pack: { pack_format: 61, description: 'test' } },
    'data/minecraft/loot_table/blocks/stone.json': table,
  } });
  const result = applyStore(store);
  t.after(() => revertAll(result));
  assert.deepEqual(result.failed, []);
  assert.deepEqual(harvestDrops(BLOCKS.STONE, { toolId: 'wooden_pickaxe' }).map(d => d.id), ['diamond']);
  revertAll(result);
  assert.deepEqual(harvestDrops(BLOCKS.STONE, { toolId: 'wooden_pickaxe' }).map(d => d.id), [BLOCKS.COBBLESTONE], 'and reverts');
});
