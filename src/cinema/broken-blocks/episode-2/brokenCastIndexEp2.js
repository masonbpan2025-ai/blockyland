// Episode 2's cast for its cast page (cast.html in the episode's theater_mode_clips; film/README.md, "Every film has a
// cast page and a structure page"): the figures of "Honor the Emperor, Repel the Raiders" (2026-12-05), one of each kind,
// built by the old episode 2 builders and dressed with the episode 1 acting faces (FACIAL_ACTING.md) for every person
// whose face is not covered; the Mountain Raider keeps the painted face (a war-masked/helmeted northern raider).
import * as C from '../../brokenCastEp2.js';
import { dressFigure, gameItems, carryAsDesigned } from '../episode-1/brokenDressGemini4.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 2 · Honor the Emperor, Repel the Raiders', page: 'broken-blocks-2.html' };

const P = (id, name, group, make, note = '') => ({ id, name, group, make, note });

export const CAST = [
  P('haldor', 'Duke Haldor', 'The House of Qi', C.haldor, '公子小白 / 齐桓公: the arrogant young Duke of Qi; the three-pound emerald belt buckle, dented by the arrow; the crown he is not yet ready for'),
  P('bors', 'Sir Bors', 'The House of Qi', C.bors, '鲍叔牙: the guardian knight and kingmaker; the plainest honesty in the court'),
  P('galen', 'Father Galen', 'The House of Qi', C.galen, '管仲 (仲父): the enemy archer turned chancellor; the abacus-ledger and the grand strategy'),
  P('florin', 'Lord Florin', 'The House of Qi', C.florin, '弗罗林: the retired maritime lord; fifty chests of emeralds and no more politics'),
  P('xander', 'Duke Xander', 'The Fallen Court', C.xander, '齐襄公: the erratic duke; the crooked circlet, the rotten winter melon, the broken promise of relief'),
  P('wylan', 'Lord Wylan', 'The Fallen Court', C.wylan, '公孙无知: the humiliated cousin who usurps and is cut down on the dais'),
  P('jasper', 'Prince Jasper', 'The Fallen Court', C.jasper, '公子纠: the elder prince with the porcelain tea set and the six-day victory tea'),
  P('lucian', 'Duke Lucian', 'Luvale', C.lucian, '鲁庄公: the cautious duke of Lu; the three answers at the stone war hall'),
  P('corin', 'Corin', 'Luvale', C.corin, '曹刿: the plain villager who reads the drums, the tracks and the banners; the knife at Kestrel'),
  P('luSoldier', 'A Luvale spearman', 'Luvale', C.luSoldier, 'the teal-and-ivory shield wall of Longspoon'),
  P('princeIlian', 'Emperor Ilian', 'The Empire', C.princeIlian, '周天子: earnest, dutiful, powerless; the timber hall and the unopened seals'),
  P('herald', 'The herald', 'The Empire', C.herald, 'the Emperor\'s voice at East-Hollow'),
  P('qiScholar', 'Florin\'s clerk', 'The Empire', () => C.qiScholar(0), 'the clerk who reads the imperial levy on the Goldport quay, and every other Qi scribe'),
  P('qiSoldier', 'A Qi spearman', 'The Qi Host', C.qiSoldier, 'the azure-and-gold host that breaks at Longspoon'),
  P('courtier', 'A rival duke', 'The Wider World', () => C.courtier(0), 'the lords at Kestrel who hear that Qi kept its word'),
  { ...P('mountainRaider', 'A Mountain Raider', 'The Wider World', () => C.mountainRaider(0), '山戎: the northern raiders in the Herald\'s news, and the reason for "Repel the Raiders"'), noFace: true },
];

/** Build one entry as the film builds it: the game's items, then the acting face (FACIAL_ACTING.md) for every person
 *  whose face is not covered. A `noFace` entry keeps its painted face (the masked/warpainted raider). */
export async function buildEntry(entry) {
  const figure = await entry.make();
  // Corin's knife and Wylan's dagger are short blades; the game's iron_sword stood in for them and read as a long sword
  // in the cast page, so those two keep the kit's dagger. Every other hand item is the game's (the Mountain Raider's axe
  // is the game's iron_axe, not the kit's).
  if (!['corin', 'wylan'].includes(entry.id)) await gameItems(figure);
  const faceDesign = entry.noFace ? [] : dressFigure(figure);
  // a painted (masked/covered) figure still carries as the film dresses it (the forearm level, the fist ahead of the
  // shoulder): without this the upright axe ran up through the Mountain Raider's own arm, unlike every episode 1 figure
  if (entry.noFace) carryAsDesigned(figure);
  if (entry.id === 'haldor') {
    const p = figure.props;
    // the story's iconic dented buckle after Galen's arrow; the duke's circlet, not the crown
    if (p.buckle) p.buckle.visible = false;
    if (p.dentedBuckle) p.dentedBuckle.visible = true;
    if (p.crown) p.crown.visible = false;
  }
  entry.after?.(figure);
  return { figure, faceDesign };
}
