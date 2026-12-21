// Episode 2's structures for its structure page (structure.html in the episode's theater_mode_clips; film/README.md,
// "Every film has a cast page and a structure page"): the world built exactly as the new episode 2 film builds it (the
// old episode 2 sets for East-Hollow, Goldport and the Red-Clay Canyon, then the new "Honor the Emperor" sets for the
// Luvale war hall, Longspoon and Kestrel), each structure a box of blocks [x0, z0, x1, z1]. The film's props (thrones,
// banners, drums, chariots, the covenant stone laid by the film) are placed shot by shot and are not on this page.
import { createStage, meshWorld } from '../../claudeStage.js';
import { buildEp2Sets, buildHonorSets, SITES, G0 } from '../../brokenSetsEp2.js';
import { BLOCKS as B } from '../../../blocks.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 2 · Honor the Emperor, Repel the Raiders', page: 'broken-blocks-2.html' };
export { G0 };

const around = ([x, z], rx, rz = rx) => [x - rx, z - rz, x + rx, z + rz];

export const STRUCTURES = [
  { id: 'east', name: 'East-Hollow, the Emperor\'s hall', box: around(SITES.eastPalace, 12, 13), note: 'the Emperor Ilian\'s timber hall on the eastern plain: the Herald\'s bad news and the unopened seals (story I.1)' },
  { id: 'goldport', name: 'Goldport (Linzi)', box: [76, -6, 100, 62], note: 'the coastal capital: the quay of Florin\'s retirement (I.2), the Gilded Throne Hall of Xander and the pickle cauldron (I.3, II), the war room of Haldor\'s arrogance and his final awakening (III.1, III.5, IV.4)' },
  { id: 'canyon', name: 'The Red-Clay Canyon', box: [20, -46, 42, -22], view: { eye: [10, G0 + 4, -34], target: [30, G0 + 2, -34] }, note: 'the Jura north spur, the low road and the overhanging ledge: the race, the arrow on the belt buckle and the berry-jam death (story I.5-I.7)' },
  { id: 'song', name: 'Song (宋)', box: [-52, -18, -22, 18], above: true, note: 'the Song plain and its wall: Haldor\'s second Luvale defeat and the Song lesson (story III.5), on the old Westmarch set' },
  { id: 'longspoon', name: 'Longspoon (长勺)', box: [-112, -104, -64, -76], note: 'the muddy valley of the three drums: the churned ground, the command hill, the two camps and the chariot tracks Corin reads before the pursuit (story III.3-III.4)' },
  { id: 'luvaleHall', name: 'Luvale\'s stone war hall', box: [-116, -124, -76, -84], note: 'the stone hall where Corin stops Duke Lucian at the door and asks his three questions: food and silk, the ancestral temple, the lawsuits (story III.2)' },
  { id: 'kestrel', name: 'Kestrel (柯)', box: [-80, -80, -60, -60], note: 'the border altar and its two camps: Corin\'s knife, Haldor\'s kept word and the rival lords who hear it (story IV.1-IV.3)' },
];

/** A block with no solid neighbour on any of its six sides is floating: the page removes it. The old sets have a few
 *  stray blocks in the sky (the Goldport gold block the user saw), and a box's own camera is often below them. Bridges,
 *  banners, lanterns and trees keep a neighbour (a deck block, a pole, a chain, a trunk), so they stay. */
function removeFloating(stage) {
  const world = stage.world;
  const skip = new Set([B.AIR, B.WATER, B.LAVA]);
  const gold = new Set([B.GOLD_BLOCK, B.YELLOW_GLAZED_TERRACOTTA, B.YELLOW_WOOL, B.YELLOW_CONCRETE, B.YELLOW_TERRACOTTA, B.YELLOW_STAINED_GLASS]);
  const solid = (x, y, z) => !skip.has(world.getVoxel(x, y, z));
  const around = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let gone = 0;
  for (const s of STRUCTURES) {
    const m = 24; // the page draws the box's chunks and a margin: a stray can sit just outside the box and still show
    const [x0, z0, x1, z1] = [s.box[0] - m, s.box[1] - m, s.box[2] + m, s.box[3] + m];
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = G0 + 1; y <= G0 + 48; y++) {
      const id = world.getVoxel(x, y, z);
      if (skip.has(id)) continue;
      // the Goldport's gold block in the sky: no support within three blocks below, unlike a tower's gold band or a
      // roof's gold ridge (both have their building right under them)
      if (s.id === 'goldport' && gold.has(id) && y > G0 + 10) {
        let support = false;
        for (let dy = 1; dy <= 3 && !support; dy++) support = solid(x, y - dy, z);
        if (!support) { world.setVoxel(x, y, z, B.AIR); gone++; continue; }
      }
      if (around.some(([dx, dy, dz]) => solid(x + dx, y + dy, z + dz))) continue;
      world.setVoxel(x, y, z, B.AIR); gone++;
    }
  }
  return gone;
}

/** The new episode 2 world: the old sets for the places the story keeps (East-Hollow, Goldport, the canyon, Song) and
 *  the new western plain for Longspoon, the Luvale war hall and Kestrel. Returns { stage, meshed }. */
export async function buildWorld() {
  const stage = await createStage({ seed: 2048, chunks: 7 });
  buildEp2Sets(stage);
  buildHonorSets(stage);
  removeFloating(stage);
  const meshed = meshWorld(stage, { lights: true, water: true });
  // the new western places are levelled to their own ground; tell the page camera that height (s.y) so it does not
  // frame the hillside below the altar or the roof of the hall
  for (const s of STRUCTURES) { const y = stage.honorGround?.[s.id]; if (y) s.y = y; }
  return { stage, meshed };
}
