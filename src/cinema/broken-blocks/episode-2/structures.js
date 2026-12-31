// Episode 2's structures for its structure page (theater_mode_clips/structure.html; structurePage.js, film key
// 'broken-blocks-ep2'): the world built exactly as the film builds it (sets.js buildWorld: episode 1's three places by
// episode 1's sets, the episode's own places by sets.js) and the places the story goes to, each a box of blocks
// [x0, z0, x1, z1] in its place's own coordinates (CONTINUITY.md section 2), moved into the world. The props of a shot
// (the throne, the map table, banners, braziers, the gangplank) are the clips' and not on this page.
import { SITES } from '../../brokenSetsGemini4.js';
import { stakeLines, liftMud } from './fieldsKit.js';
import { STAKES } from './clips/clip12/battle.js';
import { buildWorld as buildSetsWorld, placeBox2, placeAt2, G0 } from './sets.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 2 · Honor the Emperor', page: 'theater_mode_clips/structure.html' };
export { G0 };
/** The clips' world, with what clips 12-16 stand on Longspoon's field: the stake lines and the brown mud. */
export async function buildWorld(o = {}) {
  const built = await buildSetsWorld({ design: true, ...o }), { stage } = built;
  if (stage.scene) { stage.standing = [stakeLines(stage.scene, (x, y, z) => placeAt2('longspoon', [x, y, z]), () => G0, STAKES, G0)]; liftMud(stage); }
  return built;
}

const around = ([x, z], rx, rz = rx) => [x - rx, z - rz, x + rx, z + rz];
/** A lens of a place's own: eye and target in its own coordinates [x, y, z], moved into the world. */
const lens = (place, eye, target) => ({ eye: placeAt2(place, eye), target: placeAt2(place, target) });
const LOCAL = [
  { place: 'eastPalace', id: 'eastHollow', name: 'East-Hollow, the Emperor\'s keep (episode 1\'s)', box: around(SITES.eastPalace, 14, 15), view: lens('eastPalace', [76, 13, -15], [68, 7, -35]), note: 'Emperor Ilian\'s "timber hall smaller than a granary" (I.1): episode 1\'s Eastern Keep, its room unchanged, dressed for this episode (2026-12-27, Gemini\'s design 01): a steep dark-oak roof with moss on its skirt, a porch, a mossy wall half fallen, a timber gate' },
  { place: 'goldport', id: 'goldport', name: 'Goldport, the capital of Qi', box: [-176, -64, 47, 127], above: true, note: 'the whole city from above: the west wall and its front gate (left), the parade square, the avenue, the plaza, the palace terrace with the Gilded Throne Hall, the steps down to the waterfront; episode 1\'s quay is east of it (I.2-I.4, II.1, III.1, III.7, IV.4-V.3)' },
  { place: 'goldport', id: 'gate', name: 'Goldport\'s front gate and the parade square', box: [-184, 4, -140, 60], view: lens('goldport', [-134, 20, 66], [-164, 9, 32]), note: 'the gate 7 m wide and 8 m tall between its towers, their roofs of blue tiles turned up at the corners, the realm\'s gold anchor over the opening, the portcullis drawn up in it, long cloths, the command dais with its drums, sheds along the wall (Gemini\'s design 03); the road west, the square where Haldor\'s host stands (V.3)' },
  { place: 'goldport', id: 'palace', name: 'The Gilded Throne Hall, the war room, the treasury', box: [-32, -2, 36, 66], view: lens('goldport', [-54, 20, 4], [-2, 11, 32]), note: 'a roof in two tiers with gold ridges and a clerestory, a canopy and columned porches at the great door, two roofed wings, pools and cypresses on the terrace (Gemini\'s design 04); the hall (35 x 27 m inside, 10 m to the ceiling, the nave between quartz pillars, the dais up three half-steps), the war room north of it, the treasury south, the terrace and the palace steps east (I.2-I.4, II.1-II.2, III.1, IV.4, V.2-V.3)' },
  { place: 'goldport', id: 'avenue', name: 'Goldport\'s streets: the avenue to the plaza and the palace', box: [-76, -12, 20, 76], view: lens('goldport', [-86, 8, 35], [-40, 8, 31]), note: 'from the parade square up the avenue: town houses of one to three storeys in dark-oak frames under blue and teal roofs, awnings and balconies over the street, a compass rose in the plaza (Gemini\'s design 05), between the game\'s own desert village houses; the plaza and the Gilded Throne Hall\'s roof beyond (I.4, I.5, V.3)' },
  { place: 'qi', id: 'quay', name: 'Goldport\'s quay, the lighthouse, Florin\'s villa', box: [72, -8, 128, 96], view: lens('qi', [142, 26, 92], [100, 6, 36]), note: 'episode 1\'s Qi dressed for this episode (Gemini\'s design 02), its walks and Florin\'s rooms unchanged: the arcade with its terrace and pavilions, stalls, cranes, two junks, the eight-sided lighthouse on its rock, the villa where he naps in a walled garden (I.2)' },
  { place: 'jura', id: 'jura', name: 'Jura\'s road', box: [-96, -48, 95, 47], note: 'the red-clay gorge, its road winding east 12 m wide between banded walls to a plateau 15-19 m up (P, I.5-I.7)' },
  { place: 'jura', id: 'ledge', name: 'Galen\'s ledge over Jura\'s road', box: [-48, -24, 20, 12], view: lens('jura', [6, 27, 16], [-2, 11, -6]), note: 'the ledge 9 m over the road, reaching 3 m over it, and the path up the wall\'s face to it in half-steps; the walls in ribs and gullies, scrub and acacias on the rim (Gemini\'s design 09; I.6-I.7)' },
  { place: 'luvale', id: 'luvale', name: 'Luvale, its walls and its highway', box: [-96, -48, 191, 63], above: true, note: 'the walled city, its gate east, the fields and the highway east along which its column crawls (I.5-I.6, III.2)' },
  { place: 'luvale', id: 'warHall', name: 'Luvale\'s stone war hall', box: [-52, -40, -8, 0], view: lens('luvale', [-4, 22, -46], [-30, 6, -22]), note: 'a steep cyan roof edged in spruce with dormers, buttresses, a pent roof over the door (Gemini\'s design 06); against the east wall north of the gate: tall windows east onto the plain, the doorway south onto the gate square that Corin blocks (III.2)' },
  { place: 'luvale', id: 'luvaleStreet', name: 'Luvale\'s main street', box: [-88, -40, -46, 40], view: lens('luvale', [-47, 8, 1], [-86, 6, -1]), note: 'from the gate square west along the main street: the game\'s own plains village houses, their roofs in Luvale\'s cyan, a kerbed street with lamps, a roofed well, a hay cart (Gemini\'s design 10; I.5, III.2)' },
  { place: 'longspoon', id: 'longspoon', name: 'Longspoon', box: [-128, -96, 175, 95], above: true, note: 'the battlefield from above: the plain where Qi deploys (right), the mud, the valley\'s neck between the red-clay ridges where Luvale holds, the earthen mounds behind the line (III.3-III.6)' },
  { place: 'longspoon', id: 'neck', name: 'Longspoon: the neck of the valley', box: [-60, -48, 40, 48], view: lens('longspoon', [60, 14, 34], [-20, 3, 0]), note: 'Luvale\'s line across the neck at x -12 (56 m wide), the mud and its pools before it, the mounds at x -24 faced with logs, stakes on the flanks, a drum knoll, the north hillside cut into crags (Gemini\'s design 08; III.4-III.5)' },
  { place: 'kestrel', id: 'kestrel', name: 'Kestrel hill and the peace altar', box: [-48, -48, 47, 47], y: G0 + 6, view: lens('kestrel', [22, 22, 34], [0, 8, 2]), note: 'the grassy hill, its outline lobed and its slopes uneven, two broad stone flights up it with a gateway at each foot, an eight-sided terrace with a balustrade and four fire pillars (Gemini\'s design 07) and the altar where the deeds are slammed down (IV.1-IV.3)' },
  { place: 'yan', id: 'yan', name: 'Yan\'s castle: the gatehouse, the watchtower, the great keep', box: [44, -130, 112, -56], view: lens('yan', [16, 48, 14], [82, 17, -88]), note: 'episode 1\'s Frost-Iron Vigil and the watchtower of V.1 are the gatehouse now, unchanged (the roof the raiders\' fire arrows set ablaze is the gate turret\'s); round and behind them, 2026-12-22, a small castle in Yan\'s deepslate, ice and spruce: a curtain wall 69 x 73 m with round corner towers, the great watchtower 54 m high, the great keep with four turrets, a hall, a barracks, the yard (V.1)' },
];
/** The structures where the world has them (box in world coordinates; local: the same box in its place's own). */
export const STRUCTURES = LOCAL.map(s => ({ ...s, local: s.box, box: placeBox2(s.place, s.box) }));
