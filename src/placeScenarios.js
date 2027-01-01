// The Player Inspector's "Placing blocks" cases: a solid block put where a semi-solid one stands takes its place
// (replaceBlocks.js), one case for every such block there is.
import { BLOCKS, BLOCK_DEFS } from './blocks.js';
import { playLive } from './liveStage.js';
import { isSolid, placementCell, semiSolidBlocks } from './replaceBlocks.js';

const UP = { x: 0, y: 1, z: 0 };
const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const onto = (id, held = BLOCKS.STONE, more = []) => ({ main: held, pitch: -0.5, live: { blocks: [[0, 0, -2, id], ...more], place: { at: 0.9, on: [0, 0, -2] }, loop: 2 } });

export function placeScenarios() {
  const add = (id, title, rule, view, run) => ({ id, group: 'Placing blocks', title, rule, view, run: () => verdict(run(view)) });
  return [
    ...semiSolidBlocks().map(({ name, ids }) => add(`place-${BLOCK_DEFS[ids[0]].name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, `Stone placed on: ${name}`,
      `This game's own rule: a solid block placed where a semi-solid one stands takes its place. ${ids.length > 1 ? `Checked for all ${ids.length} stages of it.` : 'Nothing drops.'}`, onto(ids.at(-1)), (view) => {
        const before = playLive(view, 0.5), after = playLive(view, 1.5);
        const rest = ids.filter((id) => placementCell({ getVoxel: () => id }, { x: 5, y: 6, z: 7, normal: UP }, BLOCKS.STONE).join() !== '5,6,7');
        return [[before.world.getVoxel(0, 0, -2) === ids.at(-1), `at first: ${name}`], [after.world.getVoxel(0, 0, -2) === BLOCKS.STONE, `then ${BLOCK_DEFS[after.world.getVoxel(0, 0, -2)]?.name} in the same place`],
          [after.world.getVoxel(0, 1, -2) === BLOCKS.AIR && after.drops.length === 0, 'nothing on top, and nothing dropped'], [rest.length === 0, `${ids.length} of ${ids.length} kinds give way`]];
      })),
    ...[['lower', 1, 3, 'the lower tower breaks', 2, 0, 3], ['equal', 1, 2, 'as high as each other, both break', 4, 0, 0], ['higher', 2, 1, 'the one placed on is now higher: the other breaks', 1, 3, 0], ['apart', 1, 0, 'nothing beside it: it just gets higher', 0, 2, 0]].map(([id, from, beside, what, drops, mine, other]) =>
      add(`place-cactus-${id}`, `Cactus on cactus: ${what}`, 'This game\'s own rule: a cactus stands on a cactus as high as you like, but of two towers side by side the lower breaks, and if they are as high as each other both do.',
        { main: BLOCKS.CACTUS, pitch: -0.3, live: { blocks: [...Array.from({ length: from }, (_, y) => [0, y, -3, BLOCKS.CACTUS]), ...Array.from({ length: beside }, (_, y) => [1, y, -3, BLOCKS.CACTUS])], place: { at: 0.9, on: [0, from - 1, -3] }, loop: 2.5 } }, (view) => {
          const after = playLive(view, 1.5), high = (x) => [0, 1, 2, 3, 4].filter((y) => after.world.getVoxel(x, y, -3) === BLOCKS.CACTUS).length;
          return [[high(0) === mine, `the tower placed on: ${from} high, then ${high(0)}`], [high(1) === other, `the one beside it: ${beside} high, then ${high(1)}`], [after.drops.length === drops, `${after.drops.length} dropped`]];
        })),
    add('place-beside-torch', 'Stone placed on a torch goes beside it', 'What a player builds with is not replaced: torches, ladders, rails, redstone. The block goes against it.', onto(BLOCKS.TORCH), (view) => {
      const after = playLive(view, 1.5);
      return [[after.world.getVoxel(0, 0, -2) === BLOCKS.TORCH, 'the torch still stands'], [after.world.getVoxel(0, 1, -2) === BLOCKS.STONE, 'the stone is on the side that was clicked']];
    }),
    add('place-flower-on-flower', 'A flower does not replace a flower', 'Only a solid block takes the place of a semi-solid one; a flower needs a place of its own.', onto(BLOCKS.POPPY, BLOCKS.DANDELION), (view) => {
      const after = playLive(view, 1.5);
      return [[!isSolid(BLOCKS.DANDELION), 'a dandelion is not solid'], [after.world.getVoxel(0, 0, -2) === BLOCKS.POPPY, 'the poppy still stands']];
    }),
  ];
}
