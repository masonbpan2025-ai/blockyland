// Trial chambers: the described path (corridor end, chambers, intersection, atrium, entrance), the mob categories,
// trial spawners and vaults the game runs, the loot tables; inside this world. Card TC1-TC4 + W1 runs in
// tests/structureWikiCards.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTrialChambers, generateTrialChambers, realizeTrialChambers, MOB_CATEGORIES } from '../src/worldgen/generators/trialChambers.js';
import { generatorCoverage } from '../src/worldgen/index.js';
import { BLOCKS, BLOCK_DEFS } from '../src/blocks.js';
import { World } from '../src/world.js';
import { locateNearestStructure, WORLD_STRUCTURE_IDS } from '../src/worldStructures.js';

test('implemented; the path is the wiki\'s', () => {
  assert.ok(generatorCoverage().implemented.includes('trial_chambers'));
  for (let s = 1; s <= 8; s++) {
    const { pieces } = buildTrialChambers({ seed: s, x: 0, y: 8, z: 0 });
    assert.equal(pieces[0].kind, 'corridor_end');
    assert.ok(pieces.some((p) => p.kind === 'intersection') && pieces.some((p) => p.kind === 'atrium'));
  }
});

test('one mob per category for the whole structure, the breeze always; even odds within a category', () => {
  const melee = {};
  for (let s = 1; s <= 300; s++) {
    const { mobs, canvas } = buildTrialChambers({ seed: s * 7, x: 0, y: 8, z: 0 });
    assert.equal(mobs.breeze, 'breeze');
    melee[mobs.melee] = (melee[mobs.melee] ?? 0) + 1;
    for (const c of [...canvas.cells.values()].filter((x) => x.name === 'trial_spawner')) assert.equal(c.nbt.trialSpawner.mob, mobs[c.nbt.trialSpawner.category]);
  }
  for (const m of MOB_CATEGORIES.melee) assert.ok(melee[m] > 70 && melee[m] < 130, JSON.stringify(melee));
});

test('vaults (some ominous), chests with trial chamber loot, inside the world, every block resolves', () => {
  let ominous = 0;
  for (let s = 1; s <= 10; s++) {
    const cells = [...buildTrialChambers({ seed: s, x: 0, y: 8, z: 0 }).canvas.cells.values()];
    assert.ok(cells.some((c) => c.name === 'vault'));
    ominous += cells.filter((c) => c.name === 'vault' && c.nbt.vault.ominous).length;
    for (const c of cells.filter((x) => x.name === 'chest')) assert.match(c.nbt.LootTable, /trial_chambers/);
    assert.ok(cells.every((c) => c.y >= 1 && c.y <= 62));
  }
  assert.ok(ominous > 0);
  const st = generateTrialChambers({ seed: 2, chunkX: 34, chunkZ: 0, structureId: 'trial_chambers', context: {} });
  assert.deepEqual(realizeTrialChambers(st, () => true, BLOCKS).missingBlocks, []);
});

test('every room can be walked to: from the entrance to each vault, chest and trial spawner', () => {
  for (let s = 1; s <= 12; s++) {
    const { canvas, entrance, start, upper } = buildTrialChambers({ seed: s * 31, x: 0, y: 3, z: 0 });
    const at = new Map([...canvas.cells.values()].map((c) => [`${c.x},${c.y},${c.z}`, c]));
    // Free: air put there by the chamber, or something a player walks through. What is not in the chamber is rock.
    const free = (x, y, z) => { const c = at.get(`${x},${y},${z}`); if (!c) return false; const id = BLOCKS[c.name.toUpperCase()]; return c.name === 'air' || BLOCK_DEFS[id]?.solid === false || Boolean(BLOCK_DEFS[id]?.plant) || /carpet|door$|button|water|candle/.test(c.name); };
    const stand = (x, y, z) => free(x, y, z) && free(x, y + 1, z);
    const seen = new Set(), queue = [];
    const go = (x, y, z) => { const k = `${x},${y},${z}`; if (!seen.has(k)) { seen.add(k); queue.push([x, y, z]); } };
    for (let y = 3; y < 30; y++) if (stand(entrance[0], y, entrance[1]) && !free(entrance[0], y - 1, entrance[1])) { go(entrance[0], y, entrance[1]); break; }
    assert.ok(queue.length, 'the entrance has a floor');
    while (queue.length) {
      const [x, y, z] = queue.pop();
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (stand(x + dx, y, z + dz)) { let d = y; while (d > 1 && free(x + dx, d - 1, z + dz)) d--; go(x + dx, d, z + dz); }
        else if (stand(x + dx, y + 1, z + dz) && free(x, y + 2, z)) go(x + dx, y + 1, z + dz);
      }
    }
    const reached = (c) => { for (let dx = -3; dx <= 3; dx++) for (let dy = -4; dy <= 2; dy++) for (let dz = -3; dz <= 3; dz++) if (seen.has(`${c.x + dx},${c.y + dy},${c.z + dz}`)) return true; return false; };
    const things = [...canvas.cells.values()].filter((c) => ['vault', 'chest', 'trial_spawner'].includes(c.name));
    assert.ok(things.length > 10);
    assert.deepEqual(things.filter((c) => !reached(c)).map((c) => `${c.name} ${c.x},${c.y},${c.z}`), [], `seed ${s * 31}`);
  }
});

test('the world has it: under the ground, its trial spawners and vaults at work, its bulbs alight', () => {
  assert.ok(WORLD_STRUCTURE_IDS.includes('trial_chambers'));
  const world = new World(4242, 'plains');
  const { box } = locateNearestStructure(world, 'trial_chambers', 0, 0, { maxRadiusChunks: 1024 });
  for (let cx = Math.floor(box[0] / 16); cx <= Math.floor(box[3] / 16); cx++) for (let cz = Math.floor(box[2] / 16); cz <= Math.floor(box[5] / 16); cz++) world.getOrCreateChunk(cx, cz);
  const spawners = world.trialSpawners(), vaults = world.vaults();
  assert.ok(spawners.length >= 4 && spawners.some((s) => s.mob === 'breeze'), `${spawners.length} trial spawners`);
  assert.ok(vaults.length >= 1);
  for (const s of spawners) assert.equal(world.getVoxel(s.x, s.y, s.z), BLOCKS.TRIAL_SPAWNER);
  for (const v of vaults) assert.equal(world.getVoxel(v.x, v.y, v.z), BLOCKS.VAULT);
  const lit = [...world.structureOrientations.values()].filter((o) => o.lit);
  assert.ok(lit.length > 10, 'bulbs');
  for (const o of lit) { assert.ok(BLOCK_DEFS[world.getVoxel(o.x, o.y, o.z)].redstoneBulb); assert.equal(world.redstone.state([o.x, o.y, o.z]).on, true); }
  // Kept through a save.
  const saved = JSON.parse(JSON.stringify(world.serializeOrientations()));
  assert.equal(saved.filter((o) => o.lit).length, lit.length);
  assert.equal(saved.filter((o) => o.trialSpawner).length, spawners.length);
});
