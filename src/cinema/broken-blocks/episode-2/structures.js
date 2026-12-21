// Episode 2's structures for its structure page (theater_mode_clips/structure.html; structurePage.js, film key
// 'broken-blocks-ep2'): the world built exactly as the film builds it (sets.js buildWorld: episode 1's three places by
// episode 1's sets, the episode's own places by sets.js) and the places the story goes to, each a box of blocks
// [x0, z0, x1, z1] in its place's own coordinates (CONTINUITY.md section 2), moved into the world. The props of a shot
// (the throne, the map table, banners, braziers, the gangplank) are the clips' and not on this page.
import { SITES } from '../../brokenSetsGemini4.js';
import { buildWorld, placeBox2, placeAt2, G0 } from './sets.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 2 · Honor the Emperor', page: 'theater_mode_clips/structure.html' };
export { G0, buildWorld };

const around = ([x, z], rx, rz = rx) => [x - rx, z - rz, x + rx, z + rz];
/** A lens of a place's own: eye and target in its own coordinates [x, y, z], moved into the world. */
const lens = (place, eye, target) => ({ eye: placeAt2(place, eye), target: placeAt2(place, target) });
const LOCAL = [
  { place: 'eastPalace', id: 'eastHollow', name: 'East-Hollow, the Emperor\'s keep (episode 1\'s)', box: around(SITES.eastPalace, 12, 13), note: 'Emperor Ilian\'s "timber hall smaller than a granary" (I.1): episode 1\'s Eastern Keep, unchanged' },
  { place: 'goldport', id: 'goldport', name: 'Goldport, the capital of Qi', box: [-176, -64, 47, 127], above: true, note: 'the whole city from above: the west wall and its front gate (left), the parade square, the avenue, the plaza, the palace terrace with the Gilded Throne Hall, the steps down to the waterfront; episode 1\'s quay is east of it (I.2-I.4, II.1, III.1, III.7, IV.4-V.3)' },
  { place: 'goldport', id: 'gate', name: 'Goldport\'s front gate and the parade square', box: [-184, 4, -140, 60], note: 'the gate 7 m wide and 8 m tall between its towers, the road west, the square where Haldor\'s host stands (V.3)' },
  { place: 'goldport', id: 'palace', name: 'The Gilded Throne Hall, the war room, the treasury', box: [-32, -2, 36, 66], note: 'the hall (35 x 27 m inside, 10 m to the ceiling, the nave between quartz pillars, the dais up three half-steps), the war room north of it, the treasury south, the terrace and the palace steps east (I.2-I.4, II.1-II.2, III.1, IV.4, V.2-V.3)' },
  { place: 'goldport', id: 'avenue', name: 'Goldport\'s streets: the avenue to the plaza and the palace', box: [-76, -12, 20, 76], view: lens('goldport', [-86, 8, 35], [-40, 8, 31]), note: 'from the parade square up the avenue: town houses of one to three storeys under the game\'s blue stairs, joined or apart, between the game\'s own desert village houses; the plaza and the Gilded Throne Hall\'s roof beyond (I.4, I.5, V.3)' },
  { place: 'qi', id: 'quay', name: 'Goldport\'s quay, the lighthouse, Florin\'s villa (episode 1\'s)', box: [84, -8, 124, 86], note: 'episode 1\'s Qi, unchanged: the quay of arches and its piers, the lighthouse, Florin\'s villa where he naps (I.2)' },
  { place: 'jura', id: 'jura', name: 'Jura\'s road', box: [-96, -48, 95, 47], note: 'the red-clay gorge, its road winding east 12 m wide between banded walls to a plateau 15-19 m up (P, I.5-I.7)' },
  { place: 'jura', id: 'ledge', name: 'Galen\'s ledge over Jura\'s road', box: [-48, -24, 20, 12], view: lens('jura', [6, 27, 16], [-2, 11, -6]), note: 'the ledge 9 m over the road, reaching 3 m over it, and the path up the wall\'s face to it in half-steps (I.6-I.7)' },
  { place: 'luvale', id: 'luvale', name: 'Luvale, its walls and its highway', box: [-96, -48, 191, 63], above: true, note: 'the walled city, its gate east, the fields and the highway east along which its column crawls (I.5-I.6, III.2)' },
  { place: 'luvale', id: 'warHall', name: 'Luvale\'s stone war hall', box: [-52, -40, -8, 0], view: lens('luvale', [-4, 22, -46], [-30, 6, -22]), note: 'against the east wall north of the gate: tall windows east onto the plain, the doorway south onto the gate square that Corin blocks (III.2)' },
  { place: 'luvale', id: 'luvaleStreet', name: 'Luvale\'s main street', box: [-88, -40, -46, 40], view: lens('luvale', [-47, 8, 1], [-86, 6, -1]), note: 'from the gate square west along the main street: the game\'s own plains village houses, their roofs in Luvale\'s cyan (I.5, III.2)' },
  { place: 'longspoon', id: 'longspoon', name: 'Longspoon', box: [-128, -96, 175, 95], above: true, note: 'the battlefield from above: the plain where Qi deploys (right), the mud, the valley\'s neck between the red-clay ridges where Luvale holds, the earthen mounds behind the line (III.3-III.6)' },
  { place: 'longspoon', id: 'neck', name: 'Longspoon: the neck of the valley', box: [-60, -48, 40, 48], view: lens('longspoon', [60, 14, 34], [-20, 3, 0]), note: 'Luvale\'s line across the neck at x -12 (56 m wide), the mud and its pools before it, the mounds at x -24 (III.4-III.5)' },
  { place: 'kestrel', id: 'kestrel', name: 'Kestrel hill and the peace altar', box: [-48, -48, 47, 47], y: G0 + 6, note: 'the grassy hill, its outline lobed and its slopes uneven, the two paths up it in steps of the game\'s stone-brick stairs, its stone platform and the altar where the deeds are slammed down (IV.1-IV.3)' },
  { place: 'yan', id: 'yan', name: 'Yan\'s keep and its watchtower', box: [82, -86, 112, -52], view: lens('yan', [127, 22, -33], [101, 15, -64]), note: 'episode 1\'s Frost-Iron Vigil and, on its south-east corner, the game\'s own watchtower in Yan\'s deepslate under a roof of the game\'s spruce stairs, the roof the raiders\' fire arrows set ablaze (V.1)' },
];
/** The structures where the world has them (box in world coordinates; local: the same box in its place's own). */
export const STRUCTURES = LOCAL.map(s => ({ ...s, local: s.box, box: placeBox2(s.place, s.box) }));
