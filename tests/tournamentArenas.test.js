// The World Martial Arts Tournament's arena rules, prizes and shop (src/mods/dragonball-tournament/arenas.js), played
// with the real player, inventory, mobs and the map itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import { Inventory } from '../src/inventory.js';
import { decodeVoxelsRLE } from '../src/mapManager.js';
import { MobManager } from '../src/mobs.js';
import { Player } from '../src/player.js';
import { ARENA_MOBS, ARENA_RESPAWNS, ArenaRules } from '../src/mods/dragonball-tournament/arenas.js';
import { DragonballSkillsManager } from '../src/mods/dragonball-tournament/dragonballSkills.js';
import { DungeonModeManager } from '../src/mods/dragonball-tournament/dungeonMode.js';
import { TournamentManager } from '../src/mods/dragonball-tournament/tournament.js';
import { installTournamentProviders } from './helpers/tournamentProviders.js';

const MAP = JSON.parse(readFileSync(new URL('../src/mods/dragonball-tournament/maps/World_Martial_Arts_Tournament.json', import.meta.url), 'utf8'));
const CHUNKS = new Map(MAP.chunks.map((c) => {
  const voxels = new Uint16Array(16384);
  decodeVoxelsRLE(c.voxels, voxels);
  return [`${c.cx},${c.cz}`, voxels];
}));
const { Chunk } = await import('../src/world.js');
const index = new Chunk(0, 0);

/** The tournament with every manager of the mod, on the real map. */
function play() {
  const changed = new Map();
  const world = {
    chunks: new Map(),
    getVoxel(x, y, z) {
      const c = CHUNKS.get(`${Math.floor(x / 16)},${Math.floor(z / 16)}`);
      return changed.get(`${x},${y},${z}`) ?? (c ? c[index.getIndex(x & 15, y, z & 15)] : BLOCKS.AIR);
    },
    setVoxel(x, y, z, id) { changed.set(`${x},${y},${z}`, id); },
    getHeightAt: () => 20, surfaceHeightAt: () => 21, getLightLevel: () => 15,
    getChunk: (cx, cz) => ({ key: `${cx},${cz}` }),
  };
  const scene = new THREE.Scene(), sounds = new Proxy({}, { get: () => () => {} });
  const camera = new THREE.PerspectiveCamera();
  const player = new Player(camera, null, world, sounds);
  const mobs = Object.assign(Object.create(MobManager.prototype), {
    world, scene, sounds, mobs: [], arrows: [], customProjectiles: [], textures: new Proxy({}, { get: (all, name) => (all[name] ??= new THREE.Texture()) }), random: Math.random,
    entities: { spawnDroppedItem() {}, spawnXpOrbs() {}, spawnDeathParticles() {}, spawnParticleBurst() {}, spawnEndermanParticles() {} },
    isBlockSolid: () => false,
  });
  const inventory = new Inventory({});
  Object.assign(inventory, structuredClone(MAP.inventory));
  const said = [], remeshed = new Set();
  const game = {
    world, scene, sounds, camera, player, mobs, inventory, entities: mobs.entities, difficulty: 'normal', worldTime: 6000,
    ui: { addChatMessage: (m) => said.push(m), updateHotbar() {} }, controls: {}, weather: { weatherType: 'clear' },
    rebuildChunkMesh: (c) => remeshed.add(c.key),
  };
  Object.assign(player, { gamemode: 'survival', maxHealth: 60, health: 60, inventory });
  installTournamentProviders(game);
  game.tournament = new TournamentManager(game);
  game.tournament.isTournamentMap = true;
  game.dragonballSkills = game.skills = new DragonballSkillsManager(game);
  game.dungeonMode = new DungeonModeManager(game);
  game.arenaRules = new ArenaRules(game);
  game.arenaRules.reset();
  for (const m of MAP.mobs.filter((m) => m.type !== 'site_manager' && m.type !== 'tournament_host')) {
    mobs.spawnMob(m.type, m.position.x, m.position.y, m.position.z).health = m.health;
  }
  const frame = (dt = 0.05) => {
    game.dungeonMode.update(dt);
    game.arenaRules.update(player);
    mobs.update(0.001, player);
  };
  const goTo = (x, y, z) => { player.position.set(x, y, z); frame(); };
  goTo(0, 21, 20);
  /** What the player can do right now. */
  const moves = () => {
    const can = [];
    player.isPunching = player.isRolling = false;
    player.punchCooldown = player.rollCooldown = 0;
    if (player.triggerPunch()) can.push('punch');
    if (player.triggerDodgeRoll()) can.push('roll');
    for (const skill of ['kamehameha', 'genki_dama']) {
      game.dragonballSkills.startCharge(skill);
      if (game.dragonballSkills.activeSkill === skill) can.push(skill);
      game.dragonballSkills.reset();
    }
    const p = player.position;
    if (game.modRuntime.canPlaceBlock(Math.floor(p.x) + 1, Math.floor(p.y) + 4, Math.floor(p.z)) !== false) can.push('place');
    return can;
  };
  const living = (zone) => mobs.mobs.filter((m) => m.trainingGround?.zone === zone && m.health > 0);
  const defeat = (zone) => { for (const m of living(zone)) m.health = 0; };
  const count = (id) => [...inventory.hotbar, ...inventory.storage].reduce((n, s) => n + (s?.id === id ? s.count : 0), 0);
  return { game, player, mobs, world, said, remeshed, frame, goTo, moves, living, defeat, count, gold: () => count('gold_ingot') };
}

const PLACES = { punching: [45, 21, 0], kamehameha: [-40, 21, 0], genki_dama: [0, 19, -45], parkour: [0, 22, 45], courtyard: [0, 21, 20] };

test('each arena allows only its own moves, and the courtyard all of them', () => {
  const t = play();
  const allowed = {};
  for (const [name, at] of Object.entries(PLACES)) { t.goTo(...PLACES.courtyard); t.goTo(...at); allowed[name] = t.moves(); }
  assert.deepEqual(allowed, {
    punching: ['punch', 'roll'], kamehameha: ['kamehameha'], genki_dama: ['genki_dama'], parkour: ['place'],
    courtyard: ['punch', 'roll', 'kamehameha', 'genki_dama', 'place'],
  });
});

test('against Jackie Chun every attack is allowed, and in another world everything is', () => {
  const t = play();
  t.game.tournament.startFight('easy', false);
  t.frame();
  assert.deepEqual(t.moves().slice(0, 4), ['punch', 'roll', 'kamehameha', 'genki_dama']);
  const other = play();
  other.goTo(...PLACES.kamehameha);
  other.game.dungeonMode.exitDungeonMode(false);
  other.game.tournament.isTournamentMap = false;
  assert.equal(other.moves().length, 5);
});

test('the center arena: every attack and the roll, but no block, in a match or out of one, from on it or beside it', () => {
  for (const match of [false, true]) {
    const t = play();
    t.goTo(0, 24, 0);
    if (match) { t.game.tournament.startFight('easy', false); t.frame(); }
    assert.deepEqual(t.moves(), ['punch', 'roll', 'kamehameha', 'genki_dama'], match ? 'in a match' : 'before one');
    assert.ok(t.said.some((line) => /cannot place blocks/.test(line)), 'and it says so');
  }
  const t = play();
  t.goTo(0, 21, 10);
  for (const [x, z] of [[0, 0], [-8, -8], [7, 7], [-8, 7]]) assert.equal(t.game.modRuntime.canPlaceBlock(x, 24, z), false, `${x},${z}`);
  assert.equal(t.game.modRuntime.canPlaceBlock(0, 21, 14), true, 'the courtyard may still be built in');
});

test('the center arena cases are on Jackie Chun\'s page in the Inspector, and pass', () => {
  const provider = [...play().mobs.mobProviders].find(([name]) => name.endsWith('jackie_chun'))[1];
  const cases = provider.scenarios();
  assert.equal(cases.length, 4);
  for (const c of cases) { const s = {}; c.setup(s); assert.equal(c.check(s), true, `${c.id}: ${s.checkDetail}`); }
});

test('the arenas cannot be dug up or built in from beside them, and their mobs cannot be hurt from outside', () => {
  const t = play();
  assert.equal(t.game.modRuntime.canPlaceBlock(45, 23, 0), false);
  assert.equal(t.game.modRuntime.canBreakBlock(0, 22, 36), false);
  assert.equal(t.game.modRuntime.canBreakBlock(0, 20, 20), true);
  const zombie = t.living('punching')[0], before = zombie.health;
  t.mobs.damageMob(zombie, 10, t.player.position, true, t.player);
  assert.equal(zombie.health, before, 'from the courtyard');
  t.goTo(...PLACES.punching);
  t.mobs.damageMob(zombie, 10, t.player.position, true, t.player);
  assert.ok(zombie.health < before, 'and in the arena it can');
  t.game.dragonballSkills.detonateGenkiDama(zombie.mesh.position.clone(), 20, 5, 0.1);
  assert.equal(zombie.health, before - 10, 'though not by a Genki Dama thrown in');
});

for (const zone of ['punching', 'kamehameha', 'genki_dama']) {
  test(`clearing ${zone}: 16 gold once, its mobs back, the placed blocks gone, and it opens again after leaving`, () => {
    const t = play();
    assert.equal(t.game.modRuntime.canPlaceBlock(0, 25, 20), true);
    t.world.setVoxel(0, 25, 20, BLOCKS.OBSIDIAN);
    for (let round = 1; round <= 2; round++) {
      t.goTo(...PLACES[zone]);
      assert.equal(t.game.dungeonMode.currentZone?.id, zone, `round ${round} opens`);
      t.defeat(zone);
      for (let i = 0; i < 60; i++) t.frame();
      assert.equal(t.gold(), 16 * round);
      assert.equal(t.game.dungeonMode.isActive, false, 'the view closes, and stays closed around the new mobs');
      assert.deepEqual(t.living(zone).map((m) => [m.type, m.health]), ARENA_MOBS[zone].map((m) => [m.type, m.health]));
      assert.equal(t.world.getVoxel(0, 25, 20), BLOCKS.AIR);
      assert.ok(t.remeshed.has('0,1'), 'and the chunk is drawn again');
      t.goTo(...PLACES.courtyard);
    }
  });
}

test('an arena left empty without being cleared gets its mobs back when the player comes in', () => {
  const t = play();
  t.defeat('punching');
  t.goTo(...PLACES.punching);
  assert.equal(t.living('punching').length, 4);
  assert.equal(t.game.dungeonMode.isActive, true);
  assert.equal(t.gold(), 0);
});

test('parkour: from the start to the beacon pays 16 gold a run and takes the bridge away', () => {
  const t = play();
  assert.equal(t.game.arenaRules.placed.size, 0, 'the course itself has no obsidian');
  assert.ok(t.world.getVoxel(0, 28, 65) !== BLOCKS.AIR && t.world.getVoxel(0, 29, 65) === BLOCKS.AIR, 'the finish is where the map has it');
  t.goTo(0, 29, 65);
  assert.equal(t.gold(), 0, 'nothing without a start');
  t.goTo(0, 22, 32);
  assert.equal(t.game.modRuntime.canPlaceBlock(0, 24, 40), true);
  t.world.setVoxel(0, 24, 40, BLOCKS.OBSIDIAN);
  t.goTo(0, 25, 50);
  assert.equal(t.gold(), 0);
  t.goTo(0, 29, 65); t.frame(); t.frame();
  assert.equal(t.gold(), 16);
  assert.equal(t.world.getVoxel(0, 24, 40), BLOCKS.AIR);
  t.goTo(0, 22, 32); t.goTo(0, 29, 65);
  assert.equal(t.gold(), 32, 'and again from the start');
});

test('parkour: falling in the water and climbing out by any stairs does no damage, but a fall on dry ground does', () => {
  // Off a pillar into the basin, a while bobbing in it, then out: by the middle stairs and by the ones at each wall.
  // He never touches the bottom: that landing used to hide the fault, the fall still being counted in the water.
  for (const x of [2.9, -12.5, 14]) {
    const t = play(), { player } = t;
    const run = (seconds, keys) => {
      player.botControls = keys;
      for (let i = 0; i < seconds * 60; i++) player.update(1 / 60);
    };
    player.yaw = 0;   // north, to the stairs
    player.position.set(x, 28, 39.5);
    run(1, {});
    assert.ok(player.inWater && !player.onGround, `x ${x}: in the water`);
    run(1, { Space: true });
    run(3, { KeyW: true, Space: true });
    run(1, {});
    assert.ok(player.onGround && player.position.y >= 21, `x ${x}: out of it, at ${player.position.toArray()}`);
    assert.equal(player.health, 60, `x ${x}: unhurt`);
  }
  const t = play(), { player } = t;
  player.position.set(0.5, 29, 30.5);
  player.botControls = {};
  for (let i = 0; i < 120; i++) player.update(1 / 60);
  assert.ok(player.health < 60);
});

test('blocks a save left on the parkour course still go when an arena is cleared', () => {
  const t = play();
  t.world.setVoxel(0, 25, 40, BLOCKS.OBSIDIAN);
  t.world.setVoxel(8, 19, 50, BLOCKS.OBSIDIAN);
  t.game.arenaRules.reset();
  t.game.arenaRules.arenaCleared('test');
  assert.equal(t.world.getVoxel(0, 25, 40), BLOCKS.AIR);
  assert.equal(t.world.getVoxel(8, 19, 50), BLOCKS.WATER, 'water in the basin');
});

test('Jackie Chun pays 16, 32 and 64 gold by difficulty; in two-player mode Goku gets 32 or 16; and there are rematches', () => {
  const t = play();
  const match = (difficulty, two, gokuWins) => {
    const before = t.gold();
    t.game.tournament.talkToHost();
    t.game.tournament.startFight(difficulty, two);
    assert.equal(t.mobs.mobs.filter((m) => m.type === 'jackie_chun').length, 1);
    if (gokuWins) t.game.tournament.bossMob.health = 0; else t.player.die();
    t.game.tournament.update(0.05, t.player);
    t.game.tournament.update(0.05, t.player);
    return t.gold() - before;
  };
  assert.deepEqual([match('easy', false, true), match('normal', false, true), match('hard', false, true)], [16, 32, 64]);
  assert.equal(match('hard', true, true), 32);
  assert.equal(match('hard', true, false), 16);
  assert.equal(t.player.isDead, false, 'Goku can walk over and spend it');
  assert.equal(match('hard', false, false), -8, 'losing to the computer costs 8');
});

for (const [zone, toward] of Object.entries({ punching: [1, 0], kamehameha: [-1, 0], genki_dama: [0, -1], parkour: [0, 1] })) {
  test(`dying in ${zone} costs 4 gold and brings the player back in front of it`, () => {
    const t = play(), { player, game } = t;
    game.arenaRules.awardGold(10, '');
    t.goTo(...PLACES[zone]);
    player.die();
    assert.equal(t.gold(), 6);
    game.tournament.retryDefeat();
    t.frame();
    const p = player.position, spot = ARENA_RESPAWNS[zone];
    assert.deepEqual([p.x, p.y, p.z], [spot.x, spot.y, spot.z]);
    assert.deepEqual([player.isDead, player.health > 0], [false, true]);
    assert.deepEqual([Math.round(-Math.sin(player.yaw)) + 0, Math.round(-Math.cos(player.yaw)) + 0], toward, 'facing it');
    assert.equal(game.dungeonMode.isActive, false, 'outside it, so the fight waits until he walks in');
    assert.equal(game.arenaRules.currentArena(), null);
    assert.equal(game.tournament.hasTalked, false, 'and the announcer\'s window stays shut');
    // Room to stand, on solid ground, under the whole width of the player.
    for (const dx of [-0.3, 0.3]) for (const dz of [-0.3, 0.3]) {
      const at = (y) => t.world.getVoxel(Math.floor(p.x + dx), y, Math.floor(p.z + dz));
      assert.notEqual(at(p.y - 1), BLOCKS.AIR);
      assert.deepEqual([at(p.y), at(p.y + 1)], [BLOCKS.AIR, BLOCKS.AIR]);
    }
    t.goTo(...PLACES[zone]);
    player.die();
    game.tournament.retryDefeat();
    t.goTo(...PLACES[zone]);
    player.die();
    assert.equal(t.gold(), 0, 'with 2 left, only 2 go');
  });
}

test('dying to Jackie Chun costs 8 gold and the player comes back by the stage; in the courtyard it costs nothing', () => {
  const t = play(), { player, game } = t, host = game.tournament.hostPosition;
  game.arenaRules.awardGold(20, '');
  t.goTo(...PLACES.punching);
  player.die();
  game.tournament.retryDefeat();
  assert.equal(t.gold(), 16);
  game.tournament.startFight('easy', false);
  t.frame();
  player.die();
  game.tournament.update(0.05, player);
  assert.equal(t.gold(), 8, 'once');
  game.tournament.retryDefeat();
  assert.deepEqual(player.position.toArray(), host.toArray(), 'not where he died before');
  assert.equal(game.tournament.hasTalked, true, 'and is offered a rematch');
  t.goTo(...PLACES.courtyard);
  player.die();
  assert.equal(t.gold(), 8);
});

test('the announcer sells 8 obsidian or 4 golden apples for 16 gold', () => {
  const t = play();
  assert.equal(t.game.arenaRules.buy('obsidian').ok, false, 'not without gold');
  assert.deepEqual([t.count(BLOCKS.OBSIDIAN), t.count('golden_apple')], [64, 64]);
  t.game.arenaRules.awardGold(40, '');
  assert.equal(t.game.arenaRules.buy('obsidian').ok, true);
  assert.equal(t.game.arenaRules.buy('golden_apple').ok, true);
  assert.equal(t.game.arenaRules.buy('golden_apple').ok, false, '8 gold is not enough');
  assert.deepEqual([t.count(BLOCKS.OBSIDIAN), t.count('golden_apple'), t.gold()], [72, 68, 8]);
});

test('the shop is in the announcer\'s window, its buttons buy, and the arena bar can hide the keys it forbids', async (t) => {
  const element = () => ({ handlers: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => true }, style: {}, dataset: {}, append() {}, prepend() {},
    addEventListener(type, fn) { this.handlers[type] = fn; } });
  const byId = {}, made = [];
  const saved = globalThis.document;
  t.after(() => { if (saved === undefined) delete globalThis.document; else globalThis.document = saved; });
  const { registerUi } = await import('../src/mods/dragonball-tournament/ui.js');
  const game = play().game;
  globalThis.document = { getElementById: (id) => (byId[id] ??= element()), createElement: () => { const e = element(); made.push(e); return e; }, body: { append() {} } };
  registerUi({ modId: 'x', onDispose() {} }, {});
  const html = made.map((e) => e.innerHTML ?? '').join('');
  for (const id of ['tournament-shop', 'tournament-shop-gold', 'tournament-shop-message']) assert.ok(html.includes(`id="${id}"`), id);
  assert.deepEqual([...html.matchAll(/data-buy="(\w+)"/g)].map((m) => m[1]), ['obsidian', 'golden_apple']);
  assert.deepEqual([...html.matchAll(/data-move="(\w+)"/g)].map((m) => m[1]), ['punch', 'roll', 'kamehameha', 'genki_dama']);
  const tm = new TournamentManager({ ...game, arenaRules: game.arenaRules });
  game.arenaRules.awardGold(16, '');
  tm.showSetupModal();
  assert.equal(byId['tournament-shop-gold'].textContent, '16');
  byId['tournament-shop'].handlers.click({ target: { closest: () => ({ dataset: { buy: 'obsidian' } }) } });
  assert.equal(byId['tournament-shop-gold'].textContent, '0');
  assert.match(byId['tournament-shop-message'].textContent, /bought 8 obsidian/);
  tm.events.abort();
});
