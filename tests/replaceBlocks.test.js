// A solid block takes the place of a semi-solid one (replaceBlocks.js), in the game's own placing code. main.js needs a
// browser to import, so the method is taken from its source, as tests/placementObstruction.test.js does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { BLOCKS, BLOCK_DEFS, ITEMS, blockIdForPlacement } from '../src/blocks.js';
import { isSemiSolid, isSolid, otherHalfAt, placementCell, semiSolidBlocks } from '../src/replaceBlocks.js';
import { placeScenarios } from '../src/placeScenarios.js';

const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const from = source.indexOf('  placeBlockOnFace(activeItem) {'), end = source.indexOf('\n  }\n', from);
const names = { BLOCKS, BLOCK_DEFS, ITEMS, THREE, blockIdForPlacement, placementCell, otherHalfAt, modeRules: () => ({ placeBlocks: true }), isWallAttached: () => false, isNetherFarmPlant: () => false, canSupportPlant: () => true, isWool: () => false };
const place = new Function(...Object.keys(names), `return ({ ${source.slice(from, end + 4)} }).placeBlockOnFace;`)(...Object.values(names));

function click(cells, item, target = [5, 5, 5], normal = { x: 0, y: 1, z: 0 }) {
  const map = new Map(cells.map(([x, y, z, id]) => [`${x},${y},${z}`, id])), none = () => {};
  const world = { getVoxel: (x, y, z) => map.get(`${x},${y},${z}`) ?? BLOCKS.AIR, setVoxel: (x, y, z, id) => map.set(`${x},${y},${z}`, id), getChunk: () => null, redstone: { configure: none, attach: none } };
  const game = { world, player: { gamemode: 'survival', position: new THREE.Vector3(0, 0, 0), width: 0.6, height: 1.8 }, targetBlock: { x: target[0], y: target[1], z: target[2], normal }, camera: { getWorldDirection: (v) => v.set(0, 0, -1) },
    used: 0, inventory: { consumeActiveItem() { game.used++; } }, ui: { updateHotbar: none }, sounds: { playPlace: none }, placementBlockedByOthers: () => false, modForbidsPlacing: () => false, vibration: none, buildGolemAt: none };
  const placed = place.call(game, { id: item, isBlock: true, count: 1 });
  return { at: world.getVoxel, placed, used: game.used };
}

test('in the game, stone clicked onto any semi-solid block takes its place', () => {
  const all = semiSolidBlocks().flatMap((b) => b.ids);
  assert.ok(all.length > 140);
  for (const id of all) for (const normal of [{ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }]) {
    const { at, placed, used } = click([[5, 5, 5, id]], BLOCKS.STONE, [5, 5, 5], normal);
    assert.ok(placed && used === 1 && at(5, 5, 5) === BLOCKS.STONE, BLOCK_DEFS[id].name);
    assert.equal(at(5 + normal.x, 5 + normal.y, 5), BLOCKS.AIR, `${BLOCK_DEFS[id].name}: nothing beside it`);
  }
});

test('on a solid block, a torch or a pot it goes beside, and a flower takes no flower\'s place', () => {
  for (const id of [BLOCKS.STONE, BLOCKS.TORCH, BLOCKS.LADDER, BLOCKS.POTTED_POPLAR_SAPLING].filter(Boolean)) {
    const { at } = click([[5, 5, 5, id]], BLOCKS.STONE);
    assert.deepEqual([at(5, 5, 5), at(5, 6, 5)], [id, BLOCKS.STONE]);
  }
  assert.equal(click([[5, 5, 5, BLOCKS.POPPY]], BLOCKS.DANDELION).at(5, 5, 5), BLOCKS.POPPY);
});

test('both halves of a sunflower go', () => {
  const cells = [[5, 5, 5, BLOCKS.SUNFLOWER_STALK], [5, 6, 5, BLOCKS.SUNFLOWER]];
  assert.equal(click(cells, BLOCKS.STONE).at(5, 6, 5), BLOCKS.AIR);
  const top = click(cells, BLOCKS.STONE, [5, 6, 5]);
  assert.deepEqual([top.at(5, 5, 5), top.at(5, 6, 5)], [BLOCKS.AIR, BLOCKS.STONE]);
});

test('beds, doors and chests use the same rule', () => {
  assert.equal(source.split('= placementCell(this.world, this.targetBlock, ').length - 1, 4);
});

test('the Inspector has a case for every one, and cobweb, vine, snow and flowers are among them', () => {
  const blocks = semiSolidBlocks(), cases = placeScenarios();
  assert.equal(cases.filter((c) => !c.id.includes('place-cactus-') || c.title.startsWith('Stone')).length, blocks.length + 2);
  for (const { name } of blocks) assert.ok(cases.some((c) => c.title === `Stone placed on: ${name}`), name);
  for (const id of ['COBWEB', 'POPPY', 'SHORT_GRASS', 'VINE', 'SNOW_LAYER', 'WHEAT_CROPS'].map((k) => BLOCKS[k]).filter((v) => v !== undefined)) assert.ok(isSemiSolid(id) && !isSolid(id), String(id));
});
