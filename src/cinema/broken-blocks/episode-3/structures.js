// Episode 3's structures for its structure page (theater_mode_clips/structure.html; structurePage.js, film key
// 'broken-blocks-ep3'): the world built exactly as the film builds it (sets.js buildWorld: episode 2's Goldport, Qi and
// Yan by episode 2's and episode 1's sets, the episode's own places by sets.js) and the places the story goes to, each a
// box of blocks [x0, z0, x1, z1] in its place's own coordinates (CONTINUITY.md section 2), moved into the world. The
// props of a shot (the gate leaves, the bed, the great drum, the boats, banners on poles, the tray) are the clips'.
import { STRUCTURES as STRUCTURES2 } from '../episode-2/structures.js';
import { buildWorld, placeBox3, placeAt3, G0 } from './sets.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 3 · The First Hegemon', page: 'theater_mode_clips/structure.html' };
export { G0, buildWorld };

/** A lens of a place's own: eye and target in its own coordinates [x, y, z], moved into the world. */
const lens = (place, eye, target) => ({ eye: placeAt3(place, eye), target: placeAt3(place, target) });
/** Episode 2's entries for the places this episode goes back to, as episode 2's page has them. */
const FROM2 = (id, note) => { const s = STRUCTURES2.find(x => x.id === id); if (!s) throw new Error(`episode 2's structures have no ${id}`); return { ...s, note: `${note} (episode 2's: ${s.note})` }; };
const LOCAL = [
  { place: 'chambers', id: 'chambers', name: 'Goldport\'s palace rooms: the bedchamber and Galen\'s sickroom', box: [-24, -16, 23, 15], above: true, note: 'interiors (P, V.2, VI.2-VI.3): the bedchamber (west) with its oak door onto the torchlit corridor, the stack of stone bricks, the high window west, the hatch; Galen\'s sickroom (east), its window south under the open trapdoor' },
  { place: 'chambers', id: 'bedchamber', name: 'The royal bedchamber and its corridor', box: [-21, -11, 0, 7], view: lens('chambers', [-7.6, 7.9, 4.6], [-19, 4.8, -1]), note: 'the door at x -6 between the room and the corridor, where the three set the bricks (P.2, VI.2); the hatch beside it' },
  { place: 'yanBorder', id: 'yanBorder', name: 'The border stone, fifteen miles south of Yan', box: [-80, -48, 79, 47], above: true, note: 'the snowy valley, the road along its floor, the spruce on its low hills (I.5)' },
  { place: 'yanBorder', id: 'borderStone', name: 'Yan\'s border stone', box: [-14, -8, 14, 14], view: lens('yanBorder', [9, 7, 14], [0, 5, 4]), note: 'three of the game\'s stone blocks, the top one chiselled, beside the road (I.5)' },
  { place: 'westmarch', id: 'westmarch', name: 'Westmarch inside its palisade', box: [-64, -48, 63, 47], above: true, note: 'the oak palisade, the west gate the Horde bursts and the east gate Qi rides in by, the main street, the square, the game\'s plains houses, wheat outside (II.1-II.2)' },
  { place: 'westmarch', id: 'square', name: 'Westmarch\'s square', box: [-14, -14, 14, 14], view: lens('westmarch', [30, 9, 6], [0, 4, 0]), note: 'cobblestone, the game\'s water cauldron the torch goes into (II.2), the houses round it' },
  { place: 'stonehill', id: 'stonehill', name: 'Stonehill', box: [-64, -48, 63, 47], above: true, note: 'the green hill, the road up it from the east, the four house plots on its top and the first house standing (II.3)' },
  { place: 'stonehill', id: 'hilltop', name: 'Stonehill\'s top: the house plots', box: [-16, -14, 16, 12], view: lens('stonehill', [28, 16, 18], [-4, 11, -2]), note: 'the plots marked in cobblestone, where the montage raises the game\'s plains houses block by block' },
  { place: 'reedford', id: 'reedford', name: 'Reedford and the Heron River', box: [-96, -96, 139, 96], above: true, note: 'the alliance-rush test\'s field: the coalition\'s ridge and meadow west, Chu\'s levee east (the bank at x 48), the river 40 m wide running north to south (x 70..109), the mangroves and Fenwall\'s cliffs on the far bank (clip 13: III.1)' },
  { place: 'reedford', id: 'ridge', name: 'Reedford from the command ridge', box: [-96, -30, -50, 30], view: lens('reedford', [-96, 21, 0], [0, 3, 0]), note: 'the west end, where Galen stands and the great drum is (III.4): the slope, the meadow, the levee and the river beyond' },
  { place: 'reedford', id: 'meadow', name: 'Reedford\'s meadow', box: [-64, -60, 47, 60], view: lens('reedford', [-64, 14, -60], [0, 3, 0]), note: 'flat grass, 112 m from the foot of the slope to the levee\'s bank (x 48): the hosts\' fronts 100 m apart at the order (the alliance-rush test\'s measure); where the coalition is drawn up and the hosts meet (III.1, III.3)' },
  { place: 'reedford', id: 'levee', name: 'Reedford\'s levee', box: [40, -40, 75, 40], view: lens('reedford', [30, 8, -26], [60, 4, 0]), note: 'a bank of mud two blocks above the meadow, its west edge a drop (x 48): Chu forms on it and leaps down; the reeds at the water (x 62..63), the shallows and the river beyond' },
  { place: 'reedford', id: 'fenwall', name: 'Fenwall\'s cliffs', box: [108, -96, 139, -8], view: lens('reedford', [60, 12, -58], [124, 11, -58]), note: 'the far bank\'s stone cliffs, 11-18 m high, grass on top (a later clip\'s cutaway); the mangroves of Chu\'s side lie south of them' },
  { place: 'suncrown', id: 'suncrown', name: 'Suncrown Bluff', box: [-64, -64, 63, 63], above: true, y: G0 + 10, note: 'the three sandstone terraces, the steps south, the eight pillars and their fires, the altar; the river below (IV)' },
  { place: 'suncrown', id: 'plaza', name: 'Suncrown Bluff: the plaza and the altar', box: [-16, -16, 16, 34], view: lens('suncrown', [0, 21, 40], [0, 14, 0]), y: G0 + 10, note: 'up the steps from the south: the plaza\'s quartz rim, the pillars, the altar in crimson and gold (IV.1-IV.2)' },
];
/** The structures where the world has them (box in world coordinates; local: the same box in its place's own). */
export const STRUCTURES = [
  FROM2('palace', 'the throne room of V.1 and the war room of VI.1'),
  FROM2('gate', 'the front gate the three are walked out of (VI.1)'),
  FROM2('yan', 'I.1-I.4: the breach, the gate, the ridge east of it'),
  ...LOCAL.map(s => ({ ...s, local: s.box, box: placeBox3(s.place, s.box) })),
];
