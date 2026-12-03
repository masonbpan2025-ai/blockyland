// Episode 1's structures for its structure page (structure.html in the episode's theater_mode_clips; film/README.md,
// "Every film has a cast page and a structure page"): the world built exactly as the film builds it (createStage with
// the film's seed, brokenSetsGemini4.js buildSets, meshWorld) and the places the story keeps going back to, each as a
// box of blocks [x0, z0, x1, z1] taken from brokenSetsGemini4.js. The film's props (the throne, banners, the gate's
// leaves, ships, fires) are placed by the film shot by shot and are not on this page: these are the blocks of the sets.
import { createStage, meshWorld } from '../../claudeStage.js';
import { buildSets, SITES, G0, landHeight } from '../../brokenSetsGemini4.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 1 · Ashes of the Oath', page: 'broken-blocks-gemini4.html' };
export { G0 };

const around = ([x, z], rx, rz = rx) => [x - rx, z - rz, x + rx, z + rz];
export const STRUCTURES = [
  { id: 'citadel', name: 'The Hallowed Citadel', box: [-22, -16, 78, 83], note: 'the High King\'s court: the walls and the gate, the forum, the throne hall, the palace, the garden and the moat. The oath, the beacon joke and the siege are here' },
  { id: 'gate', name: 'The citadel\'s gate', box: around(SITES.citadel.gate, 14, 10), note: 'where the End-Walkers break in and Bram holds alone (clips 12-13)' },
  { id: 'throne', name: 'The throne hall and the forum', box: [SITES.citadel.throne[0] - 18, SITES.citadel.palace[1] - 8, SITES.citadel.throne[0] + 18, SITES.citadel.forum[1] + 10], note: 'the oath of the five lords (clips 2-4)' },
  // (build-critic round 02, A2-35, Gstruct-01: both views were stone, the lens inside the mountain) the beacon's tower on its
  // peak, 30 blocks above the plain: the page's lens stands round that height (y)
  { id: 'peak', name: 'The Great Beacon', box: around(SITES.peak.top, 12), y: G0 + landHeight(...SITES.peak.top), note: 'the beacon on its peak that Old Pell polished for forty years: its tower, its stair and the beacon on top' },
  { id: 'eastPalace', name: 'The Eastern Keep (East-Hollow)', box: around(SITES.eastPalace, 12, 13), note: 'the humble keep where Ilian is crowned' },
  { id: 'qin', name: 'Qin: the Redstone Legion\'s fortress', box: [-112, -48, -54, 14], note: 'terracotta mesas, lava and the blackstone wall and gate' },
  { id: 'chu', name: 'Chu: the Bog-Benders\' stilt fortress', box: [-100, 24, -54, 56], note: 'the mangrove swamp, the deck, the dock and the tower' },
  { id: 'qi', name: 'Qi: Goldport and its lighthouse', box: [84, -8, 124, 86], note: 'the quay of arches, the lighthouse and Florin\'s villa' },
  { id: 'yan', name: 'Yan: the Frost-Iron Vigil\'s keep', box: [82, -86, 110, -52], note: 'the ice-and-deepslate keep and its rampart in the snow' },
  { id: 'jin', name: 'Jin: the Grand Citadel', box: [-10, -102, 30, -62], note: 'the stone keep with copper battlements and its wheat fields' },
  { id: 'ash', name: 'The obsidian door', box: around(SITES.ash.door, 13), note: 'the door at the world\'s edge through which the End-Walkers come' },
];

/** The film's world: the same seed, size and sets as brokenFilmGemini4.js. Returns { stage, meshed }. */
export async function buildWorld() {
  const stage = await createStage({ seed: 1066, chunks: 7 });
  buildSets(stage);
  const meshed = meshWorld(stage, { lights: true, water: true });
  return { stage, meshed };
}
