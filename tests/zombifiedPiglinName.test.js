// The Nether has zombified piglins and no zombie pigmen.
//
// Minecraft Wiki, Zombified Piglin, History: Java 1.16, 20w09a, '"Zombie Pigman" has been renamed to "Zombified
// Piglin"'. One mob under two names, so a list that names both shows the same mob twice. The Nether's biome card
// read "Native Mobs: zombie_pigman, zombified_piglin, piglin", and the creative menu had a Zombie Pigman Spawn Egg
// beside the Zombified Piglin one. `zombie_pigman` stays only as an alias that old commands and old saves resolve
// to the zombified piglin, as vanilla's data fixer does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BIOMES } from '../src/biomes.js';
import { ITEMS } from '../src/blocks.js';
import { ALL_CREATIVE_ITEMS } from '../src/creativeCatalog.js';
import { BIOME_SPAWN_TABLES } from '../src/spawning/vanillaBiomeSpawns.js';
import { normaliseSlots, RENAMED_ITEM_IDS } from '../src/saveSchema.js';

const PIGMAN = /zombie_?pigm[ae]n/i;

test('no biome lists the zombie pigman; the Nether shows the zombified piglin on its card', () => {
  const listing = Object.values(BIOMES).filter(def => (def?.mobs ?? []).some(m => PIGMAN.test(m))).map(def => def.id);
  assert.deepEqual(listing, []);
  // The setup screen's card shows the first three of the list (ui.js, "Native Mobs").
  assert.deepEqual(BIOMES.nether.mobs.slice(0, 3), ['zombified_piglin', 'piglin', 'ghast']);
  for (const def of Object.values(BIOMES)) {
    const mobs = def?.mobs ?? [];
    assert.equal(new Set(mobs).size, mobs.length, `${def?.id} names a mob once`);
  }
});

test('natural spawning has only the zombified piglin', () => {
  const tables = JSON.stringify(BIOME_SPAWN_TABLES);
  assert.doesNotMatch(tables, PIGMAN);
  assert.match(JSON.stringify(BIOME_SPAWN_TABLES.nether_wastes ?? BIOME_SPAWN_TABLES), /zombified_piglin/);
});

test('one spawn egg for the zombified piglin, and no zombie pigman item or menu entry', () => {
  const eggs = Object.entries(ITEMS).filter(([, def]) => def?.type === 'spawn_egg' && (def.mob === 'zombified_piglin' || PIGMAN.test(def.mob)));
  assert.deepEqual(eggs.map(([id]) => id), ['zombified_piglin_spawn_egg']);
  assert.equal(ITEMS.zombified_piglin_spawn_egg.name, 'Zombified Piglin Spawn Egg');
  assert.deepEqual(Object.keys(ITEMS).filter(id => PIGMAN.test(id) || PIGMAN.test(ITEMS[id]?.name ?? '')), []);
  assert.deepEqual(ALL_CREATIVE_ITEMS.filter(entry => PIGMAN.test(String(entry.id)) || PIGMAN.test(String(entry.name ?? ''))), []);
});

test('an old save holding a Zombie Pigman Spawn Egg loads it as the Zombified Piglin egg', () => {
  assert.equal(RENAMED_ITEM_IDS.zombie_pigman_spawn_egg, 'zombified_piglin_spawn_egg');
  const slots = normaliseSlots([{ id: 'zombie_pigman_spawn_egg', isBlock: false, count: 3 }, null, { id: 'stick', isBlock: false, count: 1 }], 9);
  assert.deepEqual(slots[0], { id: 'zombified_piglin_spawn_egg', isBlock: false, count: 3 });
  assert.equal(slots[2].id, 'stick', 'other items are untouched');
});
