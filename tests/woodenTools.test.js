// Wooden tools from any wood, and the wooden pickaxe on stone.
//
// Crafting (Minecraft Wiki, "Wooden Pickaxe" and the other wooden tools, "Stick", "Crafting Table"): the planks slots
// take any planks -- Overworld or Nether (crimson, warped) -- and different planks may be mixed in one grid (the
// `#minecraft:planks` tag; wooden tools: `#minecraft:wooden_tool_materials`). Crimson and warped stems, hyphae and
// their stripped forms each make 4 planks. Slabs name their own wood, so mixed planks make no slab.
//
// Mining (Minecraft Wiki, "Stone", "Deepslate", "Granite", ...): every natural stone is mined with any pickaxe,
// wooden included. Stone drops cobblestone and deepslate cobbled deepslate (without Silk Touch); granite, diorite,
// andesite, tuff, calcite, blackstone, basalt, netherrack, end stone, sandstone and dripstone drop themselves. By hand
// they drop nothing. Obsidian needs a diamond pickaxe and iron ore a stone one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCKS, ITEMS } from '../src/blocks.js';
import { RECIPES_2X2, RECIPES_3X3, findMatchingRecipe } from '../src/crafting.js';
import { harvestsNothing } from '../src/miningRules.js';
import { harvestDrops } from '../src/blockDrops.js';

const block = (id) => ({ id, isBlock: true, count: 1 });
const STICK = { id: 'stick', isBlock: false, count: 1 };
/** A 3x3 grid from rows of 'P' (the planks of `woods`, in turn), 'S' (a stick) and '.' (empty). */
function grid(rows, woods) {
  let i = 0;
  return rows.join('').split('').map((c) => (c === 'P' ? block(woods[i++ % woods.length]) : c === 'S' ? STICK : null));
}
const craft3 = (rows, woods) => findMatchingRecipe(grid(rows, woods), 3, 3, RECIPES_3X3)?.id ?? null;

const TOOLS = {
  wooden_sword: ['.P.', '.P.', '.S.'],
  wooden_pickaxe: ['PPP', '.S.', '.S.'],
  wooden_axe: ['PP.', 'PS.', '.S.'],
  wooden_shovel: ['.P.', '.S.', '.S.'],
  wooden_hoe: ['PP.', '.S.', '.S.'],
};
const ALL_PLANKS = ['OAK', 'SPRUCE', 'BIRCH', 'JUNGLE', 'ACACIA', 'DARK_OAK', 'MANGROVE', 'CHERRY', 'PALE_OAK', 'BAMBOO', 'CRIMSON', 'WARPED']
  .map((w) => BLOCKS[`${w}_PLANKS`]);

test('every wooden tool crafts from any one wood, Nether woods included', () => {
  assert.ok(ALL_PLANKS.every((id) => typeof id === 'number'), 'all twelve planks exist');
  for (const planks of ALL_PLANKS) {
    for (const [tool, rows] of Object.entries(TOOLS)) assert.equal(craft3(rows, [planks]), tool, `${tool} from planks ${planks}`);
  }
});

test('crimson and warped planks make the sticks and the crafting table the tools need', () => {
  for (const planks of [BLOCKS.CRIMSON_PLANKS, BLOCKS.WARPED_PLANKS]) {
    const stick = findMatchingRecipe([block(planks), null, block(planks), null], 2, 2, RECIPES_2X2);
    assert.deepEqual([stick?.id, stick?.count], ['stick', 4]);
    const table = findMatchingRecipe([block(planks), block(planks), block(planks), block(planks)], 2, 2, RECIPES_2X2);
    assert.equal(table?.id, BLOCKS.CRAFTING_TABLE);
  }
});

test('planks of different woods can be mixed in a tool, a stick or a crafting table', () => {
  const mix = [BLOCKS.CRIMSON_PLANKS, BLOCKS.WARPED_PLANKS, BLOCKS.OAK_PLANKS];
  for (const [tool, rows] of Object.entries(TOOLS)) assert.equal(craft3(rows, mix), tool, `${tool} from crimson, warped and oak`);
  // Mirrored too: the axe and hoe with the blade on the right.
  assert.equal(craft3(['.PP', '.SP', '.S.'], mix), 'wooden_axe');
  assert.equal(craft3(['.PP', '.S.', '.S.'], mix), 'wooden_hoe');
  assert.equal(findMatchingRecipe([block(BLOCKS.CRIMSON_PLANKS), null, block(BLOCKS.SPRUCE_PLANKS), null], 2, 2, RECIPES_2X2)?.id, 'stick');
  assert.equal(findMatchingRecipe(mix.concat(BLOCKS.WARPED_PLANKS).map(block), 2, 2, RECIPES_2X2)?.id, BLOCKS.CRAFTING_TABLE);
});

test('mixed planks make no slab: a slab names its own wood', () => {
  assert.equal(craft3(['...', '...', 'PPP'], [BLOCKS.CRIMSON_PLANKS, BLOCKS.WARPED_PLANKS]), null);
  assert.equal(findMatchingRecipe(grid(['...', '...', 'PPP'], [BLOCKS.CRIMSON_PLANKS]), 3, 3, RECIPES_3X3)?.id, BLOCKS.CRIMSON_SLAB, 'one wood still does');
});

test('crimson and warped stems, hyphae and their stripped forms each make four planks', () => {
  for (const [log, planks] of [
    ['CRIMSON_STEM', 'CRIMSON_PLANKS'], ['CRIMSON_HYPHAE', 'CRIMSON_PLANKS'], ['STRIPPED_CRIMSON_STEM', 'CRIMSON_PLANKS'], ['STRIPPED_CRIMSON_HYPHAE', 'CRIMSON_PLANKS'],
    ['WARPED_STEM', 'WARPED_PLANKS'], ['WARPED_HYPHAE', 'WARPED_PLANKS'], ['STRIPPED_WARPED_STEM', 'WARPED_PLANKS'], ['STRIPPED_WARPED_HYPHAE', 'WARPED_PLANKS'],
  ]) {
    const r = findMatchingRecipe([block(BLOCKS[log]), null, null, null], 2, 2, RECIPES_2X2);
    assert.deepEqual([r?.id, r?.count], [BLOCKS[planks], 4], log);
  }
});

// What the game asks when a block breaks (main.js breakTargetBlock): the held item's definition and id.
const WOODEN = ITEMS.wooden_pickaxe;
const dropsWith = (blockId, toolId) => harvestDrops(blockId, { toolId }).map((d) => [d.id, d.count ?? 1]);

test('a wooden pickaxe mines every natural stone; stone drops cobblestone, deepslate cobbled deepslate', () => {
  const expected = {
    STONE: 'COBBLESTONE', DEEPSLATE: 'COBBLED_DEEPSLATE',
    GRANITE: 'GRANITE', DIORITE: 'DIORITE', ANDESITE: 'ANDESITE', TUFF: 'TUFF', CALCITE: 'CALCITE',
    BLACKSTONE: 'BLACKSTONE', BASALT: 'BASALT', SMOOTH_BASALT: 'SMOOTH_BASALT', NETHERRACK: 'NETHERRACK',
    END_STONE: 'END_STONE', SANDSTONE: 'SANDSTONE', RED_SANDSTONE: 'RED_SANDSTONE', DRIPSTONE_BLOCK: 'DRIPSTONE_BLOCK',
    COBBLESTONE: 'COBBLESTONE', MOSSY_COBBLESTONE: 'MOSSY_COBBLESTONE',
  };
  for (const [stone, drop] of Object.entries(expected)) {
    const id = BLOCKS[stone];
    assert.equal(harvestsNothing(id, WOODEN, 'wooden_pickaxe'), false, `${stone} is harvested with a wooden pickaxe`);
    assert.deepEqual(dropsWith(id, 'wooden_pickaxe'), [[BLOCKS[drop], 1]], `${stone} drops ${drop}`);
    assert.equal(harvestsNothing(id, null, null), true, `${stone} by hand drops nothing`);
  }
});

test('a wooden pickaxe is still too weak for iron ore and obsidian', () => {
  assert.equal(harvestsNothing(BLOCKS.IRON_ORE, WOODEN, 'wooden_pickaxe'), true);
  assert.equal(harvestsNothing(BLOCKS.OBSIDIAN, WOODEN, 'wooden_pickaxe'), true);
  assert.equal(harvestsNothing(BLOCKS.COAL_ORE, WOODEN, 'wooden_pickaxe'), false, 'coal ore is wooden-tier');
});
