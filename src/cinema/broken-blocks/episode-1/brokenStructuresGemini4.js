// Episode 1's structures for its structure page (structure.html in the episode's theater_mode_clips; film/README.md,
// "Every film has a cast page and a structure page"): the world built exactly as the film builds it (createStage with
// the film's seed, brokenSetsGemini4.js buildSets, meshWorld) and the places the story keeps going back to, each as a
// box of blocks [x0, z0, x1, z1] taken from brokenSetsGemini4.js. The film's props (the throne, banners, the gate's
// leaves, ships, fires) are placed by the film shot by shot and are not on this page: these are the blocks of the sets.
// (2026-12-03) The world is the rebuild's: the places far apart (buildSets' 'apart' layout, CONTINUITY.md section 3),
// each structure written in its place's own coordinates, as the sets module has them, and moved there by placeBox.
import { createStage, meshWorld } from '../../claudeStage.js';
import { buildSets, SITES, G0, landHeight, placeAt } from '../../brokenSetsGemini4.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 1 · Ashes of the Oath', page: 'broken-blocks-gemini4.html' };
export { G0 };

const around = ([x, z], rx, rz = rx) => [x - rx, z - rz, x + rx, z + rz];
/** A box written in a place's own coordinates, where the 'apart' layout puts it. */
const placeBox = (place, [x0, z0, x1, z1]) => [...placeAt(place, x0, z0), ...placeAt(place, x1, z1)];
const STRUCTURES_LOCAL = [
  { place: 'citadel', id: 'citadel', name: 'The Hallowed Citadel', box: [-22, -16, 78, 83], note: 'the Emperor\'s court: the walls and the gate, the forum, the throne hall, the palace, the garden and the moat. The oath, the beacon joke and the siege are here (story I, III-V, VII)' },
  { place: 'citadel', id: 'gate', name: 'The citadel\'s gate', box: around(SITES.citadel.gate, 14, 10), note: 'where the End-Walkers break in and Bram holds alone; the signal fire on the gatehouse that Pell sees (story VII.6-VII.22)' },
  { place: 'citadel', id: 'throne', name: 'The throne hall and the forum', box: [SITES.citadel.throne[0] - 18, SITES.citadel.palace[1] - 8, SITES.citadel.throne[0] + 18, SITES.citadel.forum[1] + 10], note: 'the oath of the five lords and their gifts (story I.8-I.15); the hall where the beacon is ordered lit (IV)' },
  { place: 'citadel', id: 'garden', name: 'The East Garden', box: around(SITES.citadel.garden, 12), note: 'the fountain, the cherry tree and the velvet pavilion where Selene sits unsmiling (story III.8-III.9)' },
  // (build-critic round 02, A2-35, Gstruct-01: both views were stone, the lens inside the mountain) the beacon's tower on its
  // peak, 30 blocks above the plain: the page's lens stands round that height (y)
  { place: 'citadel', id: 'peak', name: 'The Great Beacon', box: around(SITES.peak.top, 12), y: G0 + landHeight(...SITES.peak.top), note: 'the beacon on its peak that Old Pell polished for forty years: its tower, its stair and the beacon on top (story II, V.1-V.3, VII.11, VII.23-VII.29)' },
  { place: 'eastPalace', id: 'eastPalace', name: 'The Eastern Keep (East-Hollow)', box: around(SITES.eastPalace, 12, 13), note: 'the humble keep where Ilian is crowned and rules a court nobody obeys (story VIII.4-VIII.8)' },
  { place: 'qin', id: 'qin', name: 'Qin: the Redstone Legion\'s fortress', box: [-112, -48, -54, 14], note: 'terracotta mesas, lava and the blackstone wall and gate' },
  { place: 'chu', id: 'chu', name: 'Chu: the Bog-Benders\' stilt fortress', box: [-100, 24, -54, 56], note: 'the mangrove swamp, the deck, the dock and the tower' },
  { place: 'qi', id: 'qi', name: 'Qi: Goldport and its lighthouse', box: [84, -8, 124, 86], note: 'the quay of arches, the lighthouse and Florin\'s villa' },
  { place: 'yan', id: 'yan', name: 'Yan: the Frost-Iron Vigil\'s keep', box: [82, -86, 110, -52], note: 'the ice-and-deepslate keep and its rampart in the snow' },
  { place: 'jin', id: 'jin', name: 'Jin: the Grand Citadel', box: [-10, -102, 30, -62], note: 'the stone keep with copper battlements and its wheat fields' },
  { place: 'ash', id: 'ash', name: 'The obsidian door', box: around(SITES.ash.door, 13), note: 'the door of obsidian and crying obsidian in the Ashen March, lit by Mordrek with flint and steel; the End-Walkers come through it (story VII.1-VII.5)' },
];
/** The structures where the world has them (box in world coordinates; local: the same box in its place's own). */
export const STRUCTURES = STRUCTURES_LOCAL.map(s => ({ ...s, local: s.box, box: placeBox(s.place, s.box) }));

/** The rebuild's world: the same seed and sets, the places far apart (clips/common.js buildWorld, without the far land).
 *  Returns { stage, meshed }. */
export async function buildWorld() {
  const stage = await createStage({ seed: 1066, chunks: 7 });
  buildSets(stage, { layout: 'apart' });
  const meshed = meshWorld(stage, { lights: true, water: true });
  return { stage, meshed };
}
