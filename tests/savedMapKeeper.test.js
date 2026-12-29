// A saved map keeps what is done in it (src/savedMapKeeper.js), with the game's own world, save and load.
import test from 'node:test';
import assert from 'node:assert/strict';
import { savedMapScenarios, savedMapSession, saveAs, leaveAndReopen } from '../src/savedMapScenarios.js';
import { mergeExitRecord, readExitRecord, savedChunkTexts, CHECKPOINT_SECONDS } from '../src/savedMapKeeper.js';
import { serializeWorld, deserializeWorld, loadMapFromDefault, saveMapToDefault, readSavedMap, createSavedMapKeeper } from '../src/mapManager.js';
import { teardownWorld } from '../src/worldTeardown.js';
import { BLOCKS } from '../src/blocks.js';

for (const scenario of savedMapScenarios()) {
  test(scenario.title, () => { const r = scenario.run(); assert.ok(r.ok, r.detail); });
}

test('a whole save by the keeper is the same map as a save by hand', async () => {
  const s = savedMapSession();
  s.world.dimensionChunks.nether.set('0,0', s.world.getChunk(0, 0));
  saveAs(s);
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  assert.equal(await s.game.savedMaps.checkpoint(), true);
  const mine = JSON.parse(s.store.get('map')), byHand = JSON.parse(JSON.stringify(serializeWorld(s.game, 'My world')));
  mine.savedAt = byHand.savedAt = '';
  assert.deepEqual(mine, byHand);
});

test('it saves by itself while the map is played, and not while a world is loading or when none is', async () => {
  const s = savedMapSession();
  s.game.savedMaps.update(CHECKPOINT_SECONDS + 1);
  assert.equal(s.store.size, 0, 'a world that was never saved is not saved under some name');
  saveAs(s);
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  s.game.lifecycle.phase = 'loading';
  s.game.savedMaps.update(CHECKPOINT_SECONDS + 1);
  assert.equal(s.game.savedMaps.busy, null);
  assert.equal(s.game.savedMaps.writeExit(), false);
  s.game.lifecycle.phase = 'ready';
  s.game.savedMaps.update(1);
  await s.game.savedMaps.busy;
  assert.equal(readSaved(s).getVoxel(1, 41, 1), BLOCKS.OAK_PLANKS);
});
function readSaved(s) { const n = savedMapSession(); deserializeWorld(n.game, JSON.parse(s.store.get('map'))); return n.world; }

test('leaving writes only what changed; the title screen and another world end the saving', () => {
  const s = savedMapSession();
  s.world.setVoxel(100, 41, 100, BLOCKS.STONE);
  saveAs(s);
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  teardownWorld(s.game);
  const record = readExitRecord('My world', s.local);
  assert.deepEqual(record.chunks.map(([d, c]) => `${d} ${c.cx},${c.cz}`), ['overworld 0,0']);
  assert.equal(s.game.savedMaps.map, null);
  assert.deepEqual([record.head.player.position.x, record.head.player.position.z], [8.5, 8.5], 'where the player was, not where the title screen put them');
});

test('changes that do not belong to the map in hand are left out', () => {
  const s = savedMapSession();
  saveAs(s);
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  s.game.savedMaps.leave();
  const record = readExitRecord('My world', s.local), map = JSON.parse(s.store.get('map'));
  assert.notEqual(mergeExitRecord(map, record), map);
  const newer = { ...map, savedAt: '2999-01-01' }, older = { ...map, savedAt: '2001-01-01' };
  assert.equal(mergeExitRecord(newer, record), newer, 'saved again after it');
  assert.equal(mergeExitRecord(older, record), older, 'an old copy put back by hand');
  assert.equal(mergeExitRecord(map, null), map);
});

test('leaving from another dimension keeps the chunks of both', () => {
  const s = savedMapSession();
  saveAs(s);
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  s.world.switchDimension('nether');
  s.game.currentDimension = 'nether';
  s.world.setVoxel(2, 50, 2, BLOCKS.OBSIDIAN);
  const back = leaveAndReopen(s);
  assert.equal(back.world.dimension, 'nether');
  assert.equal(back.world.getVoxel(2, 50, 2), BLOCKS.OBSIDIAN);
  back.world.switchDimension('overworld');
  assert.equal(back.world.getVoxel(1, 41, 1), BLOCKS.OAK_PLANKS);
  assert.equal(back.world.getVoxel(6, 40, 6), BLOCKS.STONE);
});

test('a full browser store gives up this map\'s spare copy, never the map\'s changes', () => {
  const s = savedMapSession();
  saveAs(s);
  s.store.set('mc_map_save_My world', 'spare');
  const set = s.local.setItem;
  s.local.setItem = (k, v) => { if (s.store.has('mc_map_save_My world')) throw new Error('QuotaExceededError'); set(k, v); };
  assert.equal(s.game.savedMaps.writeExit(), true);
  assert.ok(readExitRecord('My world', s.local));
});

test('a killed animal\'s chunk is not populated again after a load, nor a village asked for its villagers', () => {
  const s = savedMapSession();
  s.game.spawnManager = { chunkGenerationSpawner: { populated: new Set(['5,5']), reset() { this.populated.clear(); } } };
  const key = 'overworld|9,9|village@1';
  s.world.structures.markRealized([key]);
  const data = JSON.parse(JSON.stringify(serializeWorld(s.game, 'x')));
  const n = savedMapSession();
  n.game.spawnManager = { chunkGenerationSpawner: { populated: new Set(['1,1']), reset() { this.populated.clear(); } } };
  deserializeWorld(n.game, data);
  assert.deepEqual([...n.game.spawnManager.chunkGenerationSpawner.populated], ['5,5']);
  assert.deepEqual(n.world.structures.realizedKeysFor(9, 9), [key]);
});

test('through the real save and load calls, against a server that keeps files', async (t) => {
  const files = new Map(), real = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    if (options.method === 'POST') { const p = JSON.parse(options.body); files.set(p.filename, JSON.stringify(p.data)); return { ok: true, json: async () => ({ path: p.filename, size: 1 }) }; }
    const text = files.get(decodeURIComponent(url.split('/').pop()));
    return text ? { ok: true, json: async () => JSON.parse(text) } : { ok: false };
  };
  t.after(() => { globalThis.fetch = real; });
  const s = savedMapSession();
  s.game.savedMaps = createSavedMapKeeper(s.game, { local: s.local });
  await saveMapToDefault(s.game, 'Cave');
  s.world.setVoxel(1, 41, 1, BLOCKS.OAK_PLANKS);
  assert.equal(await s.game.savedMaps.checkpoint(), true);
  const n = savedMapSession(s.store);
  n.game.savedMaps = createSavedMapKeeper(n.game, { local: n.local });
  await loadMapFromDefault(n.game, 'Cave.json', { yieldFn: async () => {} });
  assert.equal(n.world.getVoxel(1, 41, 1), BLOCKS.OAK_PLANKS);
  assert.equal(n.game.savedMaps.map.key, 'Cave', 'and the loaded map is now the one being played');
  assert.equal(n.game.savedMaps.map.where, 'server');
  await assert.rejects(loadMapFromDefault(n.game, 'none.json', { yieldFn: async () => {} }), /Failed to load map/);
  assert.equal(await readSavedMap('none.json'), null);
});

test('a map that can be stored nowhere says so', async (t) => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false });
  t.after(() => { globalThis.fetch = real; });
  await assert.rejects(saveMapToDefault(savedMapSession().game, 'Lost'), /no room/);
});

test('savedChunkTexts reads a map as the keeper writes it', () => {
  const s = savedMapSession();
  saveAs(s);
  const stored = savedChunkTexts(JSON.parse(s.store.get('map')));
  assert.equal(stored.get('overworld|0,0'), s.game.savedMaps.chunkText(s.world.getChunk(0, 0)));
});
