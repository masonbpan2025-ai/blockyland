// The Player Inspector's "Saved maps" cases: a saved map is played, left, and opened again, and what was done in it is
// still there. Each runs the game's own world, mobs, save, leaving and loading (mapManager.js, savedMapKeeper.js), with
// a store of its own, so no map of the player's is touched.
import * as THREE from 'three';
import { World } from './world.js';
import { BLOCKS } from './blocks.js';
import { MobManager } from './mobs.js';
import { EntityManager } from './entities.js';
import { ChestManager } from './chest.js';
import { Player } from './player.js';
import { Inventory } from './inventory.js';
import { serializeWorld, deserializeWorld, createSavedMapKeeper } from './mapManager.js';
import { mergeExitRecord, readExitRecord, savedChunkTexts } from './savedMapKeeper.js';

const FLOOR = 40;

/** A small game: a stone floor in a real world, with the game's own player, mobs, chests and keeper. */
export function savedMapSession(store = new Map()) {
  const scene = new THREE.Scene();
  const sounds = new Proxy({}, { get: () => () => {} });
  const world = new World(4242);
  world.generationMode = 'authored'; // only what a case puts there
  const entities = new EntityManager(scene, world, sounds);
  const mobs = Object.assign(Object.create(MobManager.prototype), {
    world, scene, sounds, entities, mobs: [], arrows: [], customProjectiles: [], textures: {}, isBlockSolid: () => false, random: () => 0.5,
  });
  const player = new Player(new THREE.PerspectiveCamera(), null, world, null);
  player.controlsDisabled = true;
  player.inventory = new Inventory();
  const game = { world, mobs, scene, entities, player, inventory: player.inventory, worldTime: 1000, worldReady: true, mechanisms: null,
    lifecycle: { phase: 'ready' }, loadChunksAroundPlayer() {}, rebuildChunkMesh() {} };
  game.chestManager = new ChestManager(game);
  mobs.game = entities.game = player.game = game;
  const local = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, v); }, removeItem: (k) => { store.delete(k); } };
  game.savedMaps = createSavedMapKeeper(game, { local, write: async (map, text) => { store.set('map', text); } });
  for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) world.setVoxel(x, FLOOR, z, BLOCKS.STONE);
  player.position.set(8.5, FLOOR + 1, 8.5);
  return { game, world, mobs, player, store, local };
}

/** Save the map under a name, which starts playing it. */
export function saveAs(s, name = 'My world') {
  const saved = serializeWorld(s.game, name);
  saved.savedAt = new Date(Date.now() - 1000).toISOString();
  s.store.set('map', JSON.stringify(saved));
  s.game.savedMaps.begin({ name, key: name, where: 'server', base: saved.savedAt, stored: savedChunkTexts(saved) });
}

/** Leave without pressing Save, and open the map again in a game that knows nothing of the first. */
export function leaveAndReopen(s, name = 'My world') {
  s.game.savedMaps.leave();
  const next = savedMapSession(s.store);
  deserializeWorld(next.game, mergeExitRecord(JSON.parse(s.store.get('map')), readExitRecord(name, s.local)));
  return next;
}

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const at = (p) => `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
const RULE = 'A saved map keeps what is done in it: it is saved as you play and as you leave, without pressing Save.';

export function savedMapScenarios() {
  const group = 'Saved maps';
  return [
    { id: 'saved-mining', group, title: 'Saved map: a mined block is still gone', rule: RULE, view: { main: 'iron_pickaxe', attack: true },
      run() {
        const s = savedMapSession();
        saveAs(s);
        s.world.setVoxel(5, FLOOR, 5, BLOCKS.AIR);
        const back = leaveAndReopen(s);
        return verdict([[back.world.getVoxel(5, FLOOR, 5) === BLOCKS.AIR, 'the mined block is gone after leaving and coming back'],
          [back.world.getVoxel(6, FLOOR, 5) === BLOCKS.STONE, 'the block beside it is still there']]);
      } },
    { id: 'saved-placing', group, title: 'Saved map: placed blocks and what a chest holds stay', rule: RULE, view: { main: 'apple', attack: true },
      run() {
        const s = savedMapSession();
        saveAs(s);
        s.world.setVoxel(3, FLOOR + 1, 3, BLOCKS.OAK_PLANKS);
        s.world.setVoxel(40, FLOOR + 1, 40, BLOCKS.OAK_PLANKS);
        s.game.chestManager.placeChest(s.world, [4, FLOOR + 1, 4], 2).items[7] = { id: 'diamond', isBlock: false, count: 5 };
        const back = leaveAndReopen(s), chest = back.game.chestManager.getChest(4, FLOOR + 1, 4);
        return verdict([[back.world.getVoxel(3, FLOOR + 1, 3) === BLOCKS.OAK_PLANKS, 'the placed planks are there'],
          [back.world.getVoxel(40, FLOOR + 1, 40) === BLOCKS.OAK_PLANKS, 'and the ones placed farther away, in new land'],
          [chest?.facing === 2 && chest.items[7]?.id === 'diamond' && chest.items[7].count === 5, `the chest faces the same way and holds ${chest?.items[7]?.count ?? 0} diamonds`]]);
      } },
    { id: 'saved-kills', group, title: 'Saved map: a killed mob stays dead', rule: RULE, view: { main: 'iron_sword', attack: true },
      run() {
        const s = savedMapSession();
        const cow = s.mobs.spawnMob('cow', 4, FLOOR + 1, 4);
        s.mobs.spawnMob('pig', 10, FLOOR + 1, 10);
        saveAs(s);
        const before = s.mobs.mobs.length;
        s.mobs.damageMob(cow, 100, new THREE.Vector3(1, 0, 0), { attacker: s.player });
        const back = leaveAndReopen(s), types = back.mobs.mobs.map((m) => m.type);
        return verdict([[before === 2, 'a cow and a pig when the map was saved'], [!types.includes('cow'), 'the killed cow does not come back'],
          [types.length === 1 && types[0] === 'pig', `the pig is still there (${types.join(', ') || 'nothing'})`]]);
      } },
    { id: 'saved-coordinates', group, title: 'Saved map: you come back where you left, looking the same way', rule: RULE, view: { move: true },
      run() {
        const s = savedMapSession();
        saveAs(s);
        s.player.position.set(12.25, FLOOR + 1, 3.75);
        s.player.yaw = 1.2;
        s.player.inventory.hotbar[2] = { id: 'apple', isBlock: false, count: 4 };
        const p = leaveAndReopen(s).player;
        return verdict([[Math.abs(p.position.x - 12.25) < 0.01 && Math.abs(p.position.z - 3.75) < 0.01 && Math.abs(p.position.y - FLOOR - 1) < 0.1, `left at 12.3, ${FLOOR + 1}.0, 3.8; back at ${at(p.position)}`],
          [Math.abs(p.yaw - 1.2) < 1e-3, 'facing the same way'], [p.inventory.hotbar[2]?.count === 4, 'with what was carried']]);
      } },
    { id: 'saved-respawn', group, title: 'Saved map: the latest respawn point is kept', rule: 'The bed slept in last, a charged respawn anchor or /spawnpoint: whichever is the latest is where you respawn, also after leaving the map and coming back.', view: { sleep: true },
      run() {
        const s = savedMapSession();
        saveAs(s);
        s.world.setVoxel(2, FLOOR + 1, 12, BLOCKS.RED_BED_FOOT);
        s.world.setVoxel(2, FLOOR + 1, 13, BLOCKS.RED_BED_HEAD);
        s.player.bedBlockPosition = { x: 2, y: FLOOR + 1, z: 12 };
        s.player.bedSpawnPosition = new THREE.Vector3(3.5, FLOOR + 1, 12.5);
        s.player.bedDimension = 'overworld';
        const back = leaveAndReopen(s);
        back.player.respawn();
        const bed = back.player.position.clone();
        // Then a later one, by command, with the bed gone.
        saveAs(back);
        back.world.setVoxel(2, FLOOR + 1, 12, BLOCKS.AIR); back.world.setVoxel(2, FLOOR + 1, 13, BLOCKS.AIR);
        back.player.bedBlockPosition = back.player.bedSpawnPosition = null;
        back.player.commandSpawnPosition = new THREE.Vector3(14.5, FLOOR + 1, 14.5);
        const again = leaveAndReopen(back);
        again.player.respawn();
        return verdict([[bed.x === 3.5 && bed.z === 12.5, `respawns beside the bed (${at(bed)})`],
          [again.player.position.x === 14.5 && again.player.position.z === 14.5, `then at the point set with /spawnpoint (${at(again.player.position)})`]]);
      } },
  ];
}
