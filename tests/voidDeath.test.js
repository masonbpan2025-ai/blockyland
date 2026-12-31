// The void under every dimension: 16 blocks deep, 64 under the End, deadly at its bottom in every game mode, and back to the Overworld
// from it (deathAndRespawn.js, player.js); and bedrock, which Creative can break (main.js breakTargetBlock).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOCKS } from '../src/blocks.js';
import { World } from '../src/world.js';
import { GAME_MODE_IDS } from '../src/gameModeRules.js';
import { VOID_DEPTH, END_VOID_DEPTH, voidDepth, atVoidBottom, standingPlaceNear } from '../src/deathAndRespawn.js';
import { showcasePlayer } from '../src/playerShowcase.js';

const worlds = {};
function worldOf(dimension) {
  if (!worlds[dimension]) {
    const world = worlds[dimension] = new World(4289);
    if (dimension !== 'overworld') world.switchDimension(dimension);
    world.getOrCreateChunk(0, 0);
  }
  return worlds[dimension];
}
/** A player in `world`, in `mode`, just under the hole in the bedrock at (8, 0, 8). */
function falling(world, mode, game = {}) {
  const p = showcasePlayer();
  p.world = world;
  p.controlsDisabled = true;
  p.game = { entities: { spawnDroppedItem() {}, spawnXpOrbs() {} }, settings: {}, gamerules: {}, ...game };
  p.setGameMode(mode);
  p.isDead = false;
  p.health = 20;
  p.position.set(8.5, -1, 8.5);
  return p;
}

test('the Overworld and the Nether have a bedrock floor at y 0, and nothing but void under it; the End is open', () => {
  assert.equal(VOID_DEPTH, 16);
  assert.equal(END_VOID_DEPTH, 64);
  assert.deepEqual([-15.99, -16, -40].map((y) => atVoidBottom(y)), [false, true, true]);
  assert.deepEqual([-16, -63.99, -64].map((y) => atVoidBottom(y, 'the_end')), [false, false, true]);
  for (const dimension of ['overworld', 'nether']) {
    const world = worldOf(dimension);
    for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) {
      assert.equal(world.getVoxel(x, 0, z), BLOCKS.BEDROCK, `${dimension} ${x},${z}`);
      for (const y of [-1, -16]) assert.equal(world.getVoxel(x, y, z), BLOCKS.AIR);
    }
  }
  assert.equal(worldOf('the_end').getVoxel(8, -1, 8), BLOCKS.AIR);
});

test('in every dimension and every game mode, the bottom of the void kills at once', () => {
  for (const dimension of ['overworld', 'nether', 'the_end']) for (const mode of GAME_MODE_IDS) {
    const world = worldOf(dimension), p = falling(world, mode), name = `${dimension}, ${mode}`, bottom = -voidDepth(dimension);
    p.position.y = bottom + 0.5;
    p.velocity.set(0, 0, 0);
    p.isFlying = mode === 'spectator';
    p.update(0.001);
    assert.ok(!p.isDead && p.health === 20, `${name}: unhurt above the bottom`);
    p.position.y = bottom - 0.01;
    p.update(0.001);
    assert.ok(p.isDead && p.health === 0, `${name}: dead at it`);
  }
});

test('a player falls through a hole in the bedrock, all the way down', () => {
  const world = worldOf('overworld'), p = falling(world, 'survival');
  world.setVoxel(8, 0, 8, BLOCKS.AIR);
  for (let y = 1; y < 4; y++) world.setVoxel(8, y, 8, BLOCKS.AIR);
  p.position.y = 2;
  p.velocity.set(0, 0, 0);
  let lowest = 2;
  for (let i = 0; i < 600 && !p.isDead; i++) { p.update(1 / 60); lowest = Math.min(lowest, p.position.y); }
  assert.ok(p.isDead && lowest <= -16 && lowest > -18, `dead at y ${lowest}`);
});

test('from the void of another dimension the player comes back in the Overworld, at its bed or the spawn', () => {
  for (const bed of [null, { x: 30.5, y: 20, z: 30.5 }]) for (const hardcore of [false, true]) {
    const trips = [], p = falling(worldOf('nether'), 'survival', { settings: { hardcore }, travelToDimension: (to, at) => trips.push([to, at.x, at.y, at.z]) });
    p.spawnPosition.set(5.5, 30, 5.5);
    p.bedSpawnPosition = bed;
    p.bedDimension = bed ? 'overworld' : null;
    p.position.y = -17;
    p.update(0.01);
    p.respawn();
    assert.deepEqual(trips, [['overworld', ...(bed ? [30.5, 20, 30.5] : [5.5, 30, 5.5])]]);
    assert.ok(!p.isDead && p.position.y > 0, 'out of the void while it travels');
    assert.equal(p.gamemode, hardcore ? 'spectator' : 'survival');
  }
});

test('in the Overworld it stands on the ground again, even with the spawn dug out to the void', () => {
  const world = worldOf('overworld'), p = falling(world, 'creative');
  for (let y = 0; y < 63; y++) world.setVoxel(8, y, 8, BLOCKS.AIR);
  p.spawnPosition.set(8.5, 30, 8.5);
  p.position.y = -17;
  p.update(0.01);
  p.respawn();
  assert.ok(p.isRespawnSpaceSafe(p.position), `stands at ${p.position.toArray()}`);
  assert.ok(Math.hypot(p.position.x - 8.5, p.position.z - 8.5) < 4, 'close by');
});

test('any other death is as it was, and a match with a void of its own is left alone', () => {
  const p = falling(worldOf('nether'), 'survival', { travelToDimension: () => assert.fail('no trip') });
  p.position.y = 20;
  p.die();
  p.respawn();
  const match = falling(worldOf('overworld'), 'survival', { modRuntime: { keepInventoryOnDeath: () => true } });
  match.position.y = -17;
  match.update(0.001);
  assert.equal(match.isDead, false);
});

test('a place to stand: the spot itself, or the nearest one', () => {
  const ground = new Set(['2,5,0']), solid = (x, y, z) => ground.has(`${x},${y},${z}`), safe = (p) => solid(Math.floor(p.x), Math.floor(p.y) - 1, Math.floor(p.z));
  const at = (pos) => standingPlaceNear(pos, { isSafe: safe, isSolid: solid });
  assert.deepEqual(at({ x: 2.5, y: 6, z: 0.5 }), { x: 2.5, y: 6, z: 0.5 });
  assert.deepEqual(at({ x: 2.5, y: 9, z: 0.5 }), { x: 2.5, y: 9, z: 0.5 }, 'a short fall to the ground is fine');
  assert.deepEqual(at({ x: 0.5, y: 9, z: 0.5 }), { x: 2.5, y: 6, z: 0.5 });
});

test('bedrock breaks in Creative, and only there', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /blockId === BLOCKS\.BEDROCK && this\.player\.gamemode !== 'creative'\)\) return;/);
  assert.match(main, /if \(this\.player\.gamemode === 'creative' && this\.targetBlock\) \{\s*this\.breakTargetBlock\(\);/);
});
