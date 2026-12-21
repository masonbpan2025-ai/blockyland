// Episode 4's structures for its structure page (theater_mode_clips/structure.html; structurePage.js, film key
// 'broken-blocks-ep4'): the world built exactly as the film builds it (sets.js buildWorld: episode 1's Jin, Chu and Qin by
// episode 1's sets, episode 2's Goldport (with Qi's quay and East-Hollow) by episode 2's, the episode's own places by
// sets.js) and the places the story goes to, each a box of blocks [x0, z0, x1, z1] in its place's own coordinates
// (CONTINUITY.md section 2), moved into the world. The props of a shot (banners, the campfire by the road, the bucket,
// the cup, the bowl, the dirt block, the tray, the boats) are the clips'.
import { STRUCTURES as STRUCTURES1 } from '../episode-1/brokenStructuresGemini4.js';
import { STRUCTURES as STRUCTURES2 } from '../episode-2/structures.js';
import { buildWorld, placeBox4, placeAt4, G0, FIVEDEER } from './sets.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 4 · The Exiled Hegemon', page: 'theater_mode_clips/structure.html' };
export { G0, buildWorld };

/** A lens of a place's own: eye and target in its own coordinates [x, y, z], moved into the world. */
const lens = (place, eye, target) => ({ eye: placeAt4(place, eye), target: placeAt4(place, target) });
/** An earlier episode's entry for a place this episode goes back to, as that episode's page has it. */
const FROM = (list, ep) => (id, note) => { const s = list.find(x => x.id === id); if (!s) throw new Error(`episode ${ep}'s structures have no ${id}`); return { ...s, note: `${note} (episode ${ep}'s: ${s.note})` }; };
const FROM1 = FROM(STRUCTURES1, 1), FROM2 = FROM(STRUCTURES2, 2);
const door = 4 + FIVEDEER.house[0];   // the farmer's door's x (sets.js houseDoor: plains_small_house_1, its door 4 in from its west side)
const LOCAL = [
  { place: 'fivedeer', id: 'fivedeer', name: 'Five-Deer Field', box: [-48, -40, 47, 39], above: true, note: 'the farmer\'s muddy wheat (the game\'s farmland, water and mud) behind his oak fence, his house in the north-east corner, the dirt road east-west (z 11..15), oaks south of it (P, II.2)' },
  { place: 'fivedeer', id: 'farmerGate', name: 'Five-Deer: the fence, the gate and the farmer\'s door', box: [-6, -34, 44, 20], view: lens('fivedeer', [door - 6, 6.5, 22], [door, 4.6, -10]), note: `the game's oak fence gate in the fence (x ${door}, z 9) in line with the farmer's door (x ${door}, z -28), the dirt path between them; the road where the exiles stop (P)` },
  { place: 'cairnhold', id: 'cairnhold', name: 'Cairnhold', box: [-64, -48, 63, 47], above: true, note: 'the walled town: its stone-brick wall, its west and east gates on the main street (the game\'s oak doors), the game\'s plains houses, the bathhouse south of the street (II.2, IV.1)' },
  { place: 'cairnhold', id: 'bathhouse', name: 'Cairnhold\'s bathhouse', box: [12, 5, 20, 13], view: lens('cairnhold', [13.6, 6.1, 6.6], [16.5, 5.2, 12.6]), note: 'inside: the pool of the game\'s water a block deep sunk in the spruce floor (x 14..18, z 7..11), the game\'s open oak trapdoor in the south wall at head height (x 16, z 13: the Duke\'s window), the lantern' },
  { place: 'qiGarden', id: 'qiGarden', name: 'Caspian\'s garden in Qi', box: [-40, -32, 39, 31], above: true, note: 'the sandstone wall, the roses, peonies, lilacs and poppies, four cherry trees, the pavilion, the gate south; the dirt road and the hay bales outside (II.2)' },
  { place: 'qiGarden', id: 'pavilion', name: 'The pavilion: the table and the bench', box: [-5, -17, 5, -7], view: lens('qiGarden', [5.5, 6.4, -4.5], [0, 4.6, -10.5]), note: 'the table of spruce fences and closed trapdoors (x -2..2, z -11, its top 1 m up), the bench of spruce stairs (x -1..1, z -10) facing it, the roof 4 m up (II.2)' },
  { place: 'yellowRiver', id: 'yellowRiver', name: 'The Yellow River', box: [-80, -64, 79, 63], above: true, note: 'the river 50 m wide north to south, 3 m deep but for the ford (z -5..5, a metre); sand banks, the loess bluffs in bands of terracotta; the road down to the ford (II.4)' },
  { place: 'yellowRiver', id: 'ford', name: 'The Yellow River\'s ford', box: [-32, -10, 31, 10], view: lens('yellowRiver', [40, 9, 16], [0, 3, 0]), note: 'the gravel ford a metre deep, its edges stepping down to the deep water; the near bank where the emerald is thrown (II.4)' },
  { place: 'redwater', id: 'redwater', name: 'The Redwater', box: [-96, -80, 95, 79], above: true, note: 'the river west to east, 28 m wide (z -14..13), waist-deep everywhere; Sorrel\'s flat bank north and Sorin\'s knoll, Chu\'s bank south with its reeds and oaks (I.2)' },
  { place: 'redwater', id: 'knoll', name: 'The Redwater from Sorin\'s knoll', box: [-60, -66, 40, 20], view: lens('redwater', [-54, 12, -64], [0, 3, -2]), note: 'the knoll 4 m high round (-48, -56) behind Sorrel\'s line (x -30..30, z -46..-16), the river and the far bank where Chu wades over (I.2)' },
  { place: 'copperHall', id: 'copperHall', name: 'Copper Keep\'s palace', box: [-40, -32, 39, 31], above: true, note: 'interiors of Jin\'s capital (episode 1\'s keep is its outside): the throne hall, the old duke\'s chamber east of it, the night garden north and its wall, the garden gate, the lane (II.1, III.1)' },
  { place: 'copperHall', id: 'throneHall', name: 'The throne hall and its hearth', box: [-14, -6, 14, 20], view: lens('copperHall', [3, 8.5, 17], [0, 6, -4]), note: 'stone bricks, the cut copper band and the copper capitals; the dais and the throne of dark oak and copper (0, 6, -4), the hearth\'s campfire (-10, 4, 4), the carpet (III.1)' },
  { place: 'copperHall', id: 'nightGarden', name: 'The night garden and the garden gate', box: [-16, -32, 16, -6], view: lens('copperHall', [9, 6.5, -9], [-0.5, 5, -27]), note: 'the garden inside its 3 m wall, the walk on top of its north side where Livia\'s guards stand, the two oak doors of the gate (x -1..0, z -27) onto the lane (II.1)' },
  { place: 'sorrelWalls', id: 'sorrelWalls', name: 'The wall of Sorrel\'s capital', box: [-48, -40, 47, 39], above: true, note: 'the wall 8 m high, its walk and crenels, the towers and the gate; the paved yard inside and the side lane east, the houses; the flat field south (II.2, IV.1)' },
  { place: 'sorrelWalls', id: 'sorrelYard', name: 'Sorrel\'s yard and Sorin\'s seat', box: [-14, -31, 10, -11], view: lens('sorrelWalls', [4, 8, -29], [-11, 5, -11]), note: 'the yard paved in stone bricks and polished andesite; Sorin\'s seat (the game\'s dark oak stairs, x -11, z -11) on its dais against the wall, the slab for his leg; the lane in from the east (II.2)' },
  { place: 'sorrelWalls', id: 'sorrelField', name: 'Sorrel\'s wall from the siege field', box: [-30, -10, 30, 33], view: lens('sorrelWalls', [10, 6, 32], [0, 8, -9]), note: 'the field flat before the gate where Chu\'s archers form and the marshal rides (IV.1)' },
  { place: 'wallsford', id: 'wallsford', name: 'Wallsford', box: [-144, -112, 175, 127], above: true, note: 'the alliance-rush test\'s field: the command ridge west, the rise north-west, the fold of hills south-west, the flat plain, Chu\'s terrace east of the bank (x 48), the road (IV)' },
  { place: 'wallsford', id: 'commandRidge', name: 'Wallsford from the command ridge', box: [-144, -60, 60, 60], view: lens('wallsford', [-140, 15, 2], [30, 4, 0]), note: 'the ridge\'s top 9 m up (x -144..-136, z -14..14) where Caspian, Hugh and Xavier stand; the plain below, Jin\'s front at x -49, the bank and Chu\'s front at x 51 at the order (IV.2)' },
  { place: 'wallsford', id: 'chuBank', name: 'Chu\'s terrace and its bank', box: [30, -40, 70, 40], view: lens('wallsford', [30, 6.5, -26], [52, 5, 4]), note: 'the bank two blocks high running north to south at x 48, Chu\'s terrace east of it, the step a block high where the road crosses (IV.2-IV.4)' },
  { place: 'earthmound', id: 'earthmound', name: 'Earthmound', box: [-64, -64, 63, 63], above: true, y: G0 + 6, note: 'the palace Jin built for the Emperor: the two terraces, the steps south, the hall and its plaza, the balcony east (V)' },
  { place: 'earthmound', id: 'plaza', name: 'Earthmound: the plaza and the hall', box: [-28, -36, 28, 34], view: lens('earthmound', [0, 14, 32], [0, 11, -12]), y: G0 + 6, note: 'up the steps from the south: the plaza of smooth stone where the lords stand for the covenant, the hall\'s open front of dark oak columns (V.1)' },
  { place: 'earthmound', id: 'balcony', name: 'Earthmound: the balcony', box: [24, -16, 34, 0], view: lens('earthmound', [18, 12.2, 3], [33, 10.6, -8]), y: G0 + 6, note: 'the balcony east of the plaza, its rail of the game\'s stone-brick wall, the plains beyond (V.2)' },
];
/** The structures where the world has them (box in world coordinates; local: the same box in its place's own). */
export const STRUCTURES = [
  FROM1('jin', 'Copper Keep from outside: the yard and the road (III.1\'s montage, III.2\'s courier, IV.1)'),
  FROM1('chu', 'King Cyrus\'s banquet on the deck over the mangroves (II.3)'),
  FROM1('qin', 'the parade ground before the blackstone fortress (II.4)'),
  FROM2('eastHollow', 'the square and the Emperor\'s hall (III.2)'),
  FROM2('goldport', 'Qi in chaos (I.1)'),
  FROM2('gate', 'the palace gate Yorick and Slythe gallop out of (I.1)'),
  FROM2('palace', 'the palace yard where the sons fight (I.1)'),
  ...LOCAL.map(s => ({ ...s, local: s.box, box: placeBox4(s.place, s.box) })),
];
