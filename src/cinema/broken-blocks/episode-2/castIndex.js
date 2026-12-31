// The cast of episode 2 of The Age of Broken Blocks, "Honor the Emperor, Repel the Raiders", for its cast page
// (castPage.js, film key 'broken-blocks-ep2'; film/scripts/build-inspectors.mjs writes theater_mode_clips/cast.html).
// Every figure is built as the film will build it (CONTINUITY.md section 1): episode 1's figures by episode 1's calls
// and dressing; the new ones by cast.js, armed with the game's items and dressed by cast.js dressEp2; one of each kind
// (the armies are copies of these templates, each with its own face).
import * as T from 'three';
import * as C from '../../brokenCastGemini4.js';
import { createRideHorse, createRideBeast, ridePath } from '../../cineRide.js';
import { poseFigure } from '../../ironFigure.js';
import { reach, posesFor } from '../../cineActing.js';
import { createArcher } from '../../cineArchery.js';
import { createMinecraftSword } from '../../minecraftWeapons.js';
import { KINDS, skyOn } from '../../cineFigureSurface.js';
import { dressFigure, gameItems } from '../episode-1/brokenDressGemini4.js';
import * as E from './cast.js';
import { SNOW_CLOAK, addSnowCloak } from './snowCloak.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 2 · Honor the Emperor', page: 'theater_mode_clips/cast.html' };

/** The rulers and lords (the page marks them). */
const LORDS = new Set(['emperorIlian', 'florin', 'florinSilk', 'aaron', 'aaronBarefoot', 'haldor', 'haldorArmour', 'xander', 'lucian']);
const P = (id, name, group, make, note = '') => ({ id, name, group, make, note, lord: LORDS.has(id) });
/** A figure of episode 1, built and dressed by episode 1's calls (its face, hair and colours as on episode 1's page). */
const R = (id, name, group, make, note = '') => ({ ...P(id, name, group, make, note), returning: true });
/** The Mountain Raiders in their snow cloaks (STORY V.1; snowCloak.js, one flag): the layer goes on after the dressing. */
const snowy = e => SNOW_CLOAK ? { ...e, after: f => { e.after?.(f); addSnowCloak(f); }, note: e.note + '; in the white snow cloak of V.1 (a white cape down the back, a white fur mantle under the shoulder line; no hood: snowCloak.js, INVENTIONS I24-1)' } : e;
/** A person with neither hair nor a covered head says why (castChecks.js hairFindings). */
const bald = (entry, why) => ({ ...entry, bald: why });
const EAST = 'The Emperor · East-Hollow', QI = 'Qi · Goldport', LU = 'Luvale', SORREL = 'Sorrel', YAN = 'Yan · the Frost-Iron Vigil', RAID = 'The Raiders of the North', BEASTS = 'Beasts';

/** A prop of the kit taken out of its hand (the story's no-spear rule, R1; a re-armed figure). */
function drop(f, name) { const p = f.props?.[name]; if (p) { p.parent?.remove(p); delete f.props[name]; } }
/**
 * One of the game's items gameItems does not make, in the place of the game's sword it made: the same hand, length and
 * turn, under its own name (a.props), drawn from the game's picture (public/assets/items/<item>.png). Haldor's golden
 * sword (the user, 2026-12-12: "Haldor should a golden sword instead of a simple axe"; the length clips 20 and 26 give
 * it), Corin's copper sword ("a plain, short, bronze blade"), Lucian's stick (his riding crop).
 */
async function swapItem(f, item, { from = 'sword', to = from, length, wood = false, recolour = null }) {
  const w = f.props?.[from]; if (!w) throw new Error(`${f.name}: no ${from} to make the game's ${item}`);
  // recolour: the picture's pixels changed one by one ((r, g, b) => [r, g, b] or null to keep): Lucian's stick without
  // its black outline, which edge-on made the whole stick read black
  let pixels = null;
  if (recolour) {
    const src = await E.gamePixels(`assets/items/${item}.png`);
    if (src) { const data = new Uint8ClampedArray(src.data); for (let k = 0; k < data.length; k += 4) { const c = data[k + 3] > 0 && recolour(data[k], data[k + 1], data[k + 2]); if (c) data.set(c, k); } pixels = { width: src.width, height: src.height, data }; }
  }
  const g = await createMinecraftSword(null, item, { length: length / w.scale.x, hand: 'R', ...(wood ? { metalness: 0, roughness: .9 } : {}), ...(pixels ? { pixels } : {}) });
  w.clear(); w.add(g); Object.assign(w.userData, g.userData, { gameItem: item });
  if (to !== from) { f.props[to] = w; delete f.props[from]; }
  return w;
}
/** Haldor's golden sword (the user, 2026-12-12: "Haldor should a golden sword instead of a simple axe"), painted and held
 *  so a viewer names it at a glance (the lead, 2026-12-12: the item's own paint, turned edge-on, read as a dark stick):
 *   - the paint: the game's picture pixel for pixel with its blade in the gilt armour's golds (cast.js GILT's brightness, warmer:
 *     green about 0.77-0.82 of red, as the kit's gold ramp warms its shades, or the shaded flat went olive under the sky and the
 *     ground's bounce; the white edge a pale gold), its near-black outline a dark gold-brown and its brown one
 *     GILT's base, so nothing in it is lemon, lime or black (the item's lemon went olive out of the key); the grip the
 *     item's own wood. Any other pixel: green at most .84 of red, the gilt hue
 *   - after the dressing (which makes every held thing matte): the armour's gold material, the sky in its metal
 *   - the turn: the flat of the blade to his front, 25 degrees toward his sword side, the picture's face to a lens in
 *     front or at three-quarter (clips 20 and 26 hold it to the front): the
 *     picture lies in its group's y-z plane (minecraftWeapons.js: the length along +y, across toward +z), so its flat
 *     faces the group's x; the group is spun about the handle's own line (userData.haftAt) until x is that way, so the
 *     fist closes where it did. The kit's turn showed the lens the blade's edge
 *  One mesh, as before; the prop is the kit's `sword` (hold 'upright'). INVENTIONS C-2. */
const GOLD_SWORD = { ffffff: '#ffe6a4', fdff76: '#ffd04a', eaee57: '#f0b83a', e9b115: '#e8b034', dc9613: '#d0962a', '825d16': '#a87c22', '3f2e0e': '#7a5818' };
const warmGold = (r, g, b) => {
  const to = GOLD_SWORD[[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')];
  return to ? [1, 3, 5].map(i => parseInt(to.slice(i, i + 2), 16)) : [r, Math.min(g, Math.round(r * .84)), Math.round(b * .7)];
};
const SWORD_TURN = 25 * Math.PI / 180;   // the flat from his front toward a three-quarter lens on his sword side (stills: -30 turned it edge-on there)
function goldBlade(f) {
  const w = f.props.sword; if (!w) return;
  // the armour's gold material (KINDS.gold): on the warm palette the world in its metal comes back gold (the ground's
  // green times this gold is a brown-gold, not the olive the item's lemon gave), and it lifts the flat in shade
  const k = KINDS.gold;
  w.traverse(o => { if (!o.isMesh) return; o.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: k.roughness, metalness: k.metalness }); skyOn(o, k.sky); });
  const g = w.children[0]; if (!g) return;
  f.updateMatrixWorld(true);
  // the flat to his front, turned 25 degrees toward his sword side: face-on to a lens at three-quarter, nearly so to
  // one in front (at 45 a lens in front saw it half edge-on; at 0 a three-quarter lens saw it at a slant)
  const front = new T.Vector3(0, 0, 1).transformDirection(new T.Matrix4().copy(w.matrixWorld).invert().multiply(f.matrixWorld));   // his front in w's space
  const R = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(-front.z, front.x) + SWORD_TURN);
  const [ax, az] = w.userData.haftAt ?? [0, 0], c = new T.Vector3(ax, 0, az);
  g.position.add(c.clone().sub(c.clone().applyQuaternion(R))); g.quaternion.premultiply(R);
  w.userData.flatTo = 'front';
}

/** An archer of the cast is the archery kit's, as the film makes its archers (episode 1's archerOf: cineArchery
 *  createArcher; the bow carried out in front and low as the game's skeleton holds it). */
function archerOf(fig, { arm = null, ...o } = {}) {
  drop(fig, 'bow');
  const arch = createArcher(fig, { hand: 'L', pose: q => poseFigure(fig, q), ...o });
  let keys = {};
  if (arm) { const q = reach(fig, posesFor(fig).heroStand, { side: 'L', toward: arm, extend: .95, blade: null }); keys = { armL: q.armL, elbowL: q.elbowL }; }
  fig.userData.archer = arch;
  fig.userData.castPose = q => arch.carry({ ...q, ...keys }, { tilt: .35 + .3 * (q.run ?? 0) });
  return arch;
}
const ARCHER = { quiver: false, fists: false, arm: [-.55, -.7, .45] };
const withBow = make => () => { const f = make(); f.props.bow = C.bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; return f; };

/** One of the game's beasts as the film builds it, stood on the riding kit's route (episode 1's gameBeast). */
function stood(b) { const path = ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: b }); b.pose(path.at(.5)); return b; }

export const CAST = [
  // ---- the Emperor, and Qi's returning figures (CONTINUITY.md 1.1)
  R('emperorIlian', 'Emperor Ilian', EAST, C.emperorIlian, 'episode 1\'s, the sooted laurel fixed to his head (B-58); in East-Hollow\'s hall, I.1'),
  R('herald', 'The Herald', EAST, C.herald, 'episode 1\'s; mud-splattered on the road (I.1: a clip\'s dirt, not a new look)'),
  R('florin', 'Lord Florin', QI, C.florin, 'episode 1\'s, in his day robe (not worn in this episode: the next row)'),
  { ...R('florinSilk', 'Lord Florin, retired', QI, C.florin, 'a new look (I.2: "in silk robe and house slippers"): a vermilion silk dressing gown, gold lapels and sash, gold-cuffed sleeves, silk trousers, velvet slippers; his face, hair and cap as episode 1\'s'), after: E.silkRobe },
  R('qiScholar1', 'The Goldport clerk', QI, () => C.qiScholar(1), 'episode 1\'s Qi scholar, copy 1; sprints down the gangplank with the levy (I.2)'),
  // ---- Qi (CONTINUITY.md 1.2, 1.3)
  P('haldor', 'Haldor', QI, () => E.haldor(), 'Prince of Qi, then its duke: the azure riding tunic and the three-pound gold buckle (P, I)'),
  { ...P('haldorArmour', 'Haldor in gilded armour', QI, () => { const f = E.haldor({ armour: true }); E.kitSword(f); return f; }, 'III-V: the game\'s golden armour colours, the golden helmet, the dented buckle (II.1), the game\'s golden sword'), items: f => swapItem(f, 'golden_sword', { length: .98, recolour: warmGold }), after: goldBlade },
  P('haldorCrowned', 'Haldor, crowned', QI, () => E.haldorCrowned(), 'Duke of Qi from I.8 on (B-23): Xander\'s crooked gold crown fitted to his head; in the Gilded Throne Hall (II.1-II.2)'),
  P('bors', 'Bors', QI, E.bors, 'Haldor\'s guardian: navy steel over azure, the Qi shield, the game\'s iron sword'),
  { ...P('galen', 'Galen', QI, withBow(E.galen), 'Jasper\'s chancellor, then Haldor\'s: the slate-robed archer (P.1), the game\'s bow as the archery kit holds it'), archer: ARCHER },
  P('jasper', 'Jasper', QI, E.jasper, 'the fussy prince: lavender and pale-blue silk, a fur mantle'),
  P('xander', 'Duke Xander', QI, E.xander, 'the duke of Qi: an ermine mantle, his gold crown crooked (I.3; it flies off in I.4)'),
  P('wylan', 'Wylan', QI, E.wylan, 'Xander\'s cousin, who seizes the crown (I.4): the game\'s iron sword'),
  P('frontierCaptain0', 'A frontier captain', QI, () => E.frontierCaptain(0), 'two, back from a winter on the border (I.3); worn navy steel, a faded tabard, a fur mantle'),
  ...E.MINISTERS.map((m, k) => (m.hair ? p => p : p => bald(p, 'an old man, bald: one of the eight ministers told apart by their heads (2026-12-28)'))(P(`qiNoble${k}`, `A minister of Qi: ${m.who.split(':')[0]}`, QI, () => E.qiNoble(k), `the court of Goldport (I.3-I.4, II.1), ${m.who}`))),
  P('qiSwordsman0', 'A Qi swordsman', QI, () => E.qiSwordsman(0), 'the palace guard and the host: navy steel, the azure tabard, the Qi shield'),
  { ...P('qiArcher0', 'A Qi archer', QI, withBow(() => E.qiArcher(0)), 'an azure gambeson, a leather jerkin, an open steel cap'), archer: ARCHER },
  P('qiCavalry0', 'A Qi cavalryman', QI, () => E.qiCavalry(0), 'gilded steel, an azure cape; rides a horse in gold armour'),
  P('courier0', 'A Goldport courier', QI, () => E.courier(0), 'gallops the news (I.5, IV.3)'),
  bald(P('chef', 'The chef', QI, E.chef, 'the game\'s villager (villager.png on its boxes, its nose, its one brow) in the butcher\'s white apron and red band; an acting face (II.1-II.2)'), 'the game\'s villager has no hair'),
  // ---- Luvale
  { ...P('lucian', 'Duke Lucian', LU, () => { const f = E.lucian(); E.kitSword(f); return f; }, 'the young duke of Luvale: teal and white, his breastplate (III.2), the game\'s stick as his riding crop'), items: f => swapItem(f, 'stick', { to: 'crop', length: .8, wood: true, recolour: (r, g, b) => (r + g + b < 120 ? [0x49, 0x36, 0x15] : null) }) },
  P('luvaleDuke', 'The old Duke of Luvale', LU, E.luvaleDuke, 'I.3\'s "Luvale\'s visiting duke", murdered at Xander\'s table (B-28, 2026-12-14: the flash shared by clips 3 and 10): Luvale\'s teal and white, grey-haired and grey-bearded, unarmed, a guest'),
  { ...P('corin', 'Corin', LU, () => { const f = E.corin(); E.kitSword(f); return f; }, 'the villager who reads the field (III.3-III.6): undyed wool, the game\'s copper sword ("a plain, short, bronze blade")'), items: f => swapItem(f, 'copper_sword', { length: .8 }) },
  P('luShield0', 'A Luvale shield man', LU, () => E.luShield(0), 'the shield line of Longspoon: teal-and-white shields'),
  { ...P('luArcher0', 'A Luvale archer', LU, withBow(() => E.luArcher(0)), 'white and teal, a cloth cap'), archer: ARCHER },
  { ...P('luCaptain0', 'The captain of Luvale\'s archers', LU, withBow(() => E.luCaptain(0)), 'deep teal and white under a steel breastplate, a white-crested helmet, a moustache; gives the order to loose (III.4, B-25)'), archer: ARCHER },
  P('luSwordsman0', 'A Luvale swordsman', LU, () => E.luSwordsman(0), 'the reserves: light, a teal headband'),
  // ---- Sorrel
  P('sorrelSoldier0', 'A Sorrel soldier', SORREL, () => E.sorrelSoldier(0), 'rust and cream; banners and a rout only (III.7)'),
  // ---- Yan (episode 1's, CONTINUITY.md 1.1)
  { ...R('aaron', 'Lord Aaron', YAN, C.aaron, 'episode 1\'s, lord of Yan'), archer: ARCHER },
  { ...R('aaronBarefoot', 'Lord Aaron, barefoot', YAN, C.aaron, 'a new look (V.1: "races barefoot onto the snow-covered wall"): bare feet and ankles'), after: E.bareFeet, archer: ARCHER },
  { ...R('yanScout2', 'Yan\'s sentry', YAN, () => { const f = C.yanScout(2); drop(f, 'spear'); return f; }, 'episode 1\'s northern scout, copy 2: an archer, as Yan\'s scouts are (the game\'s bow held by the archery kit, as Aaron\'s); no spear (R1); half asleep on the wall (V.1)'), archer: ARCHER },
  R('yanScout1', 'A Yan defender', YAN, () => { const f = C.yanScout(1); drop(f, 'crossbow'); E.kitSword(f); E.realmShield(f, E.YAN_SHIELD); return f; }, 'episode 1\'s scout, copy 1, re-armed with sword and shield (R1); the template of Yan\'s wall (V.1)'),
  // ---- the raiders
  snowy(bald(P('raiderChief', 'The Raider Chief', RAID, E.raiderChief, 'the game\'s raid captain: a pillager (pillager.png on its boxes, its nose), an acting face (he laughs and mocks), the game\'s iron axe. No ominous banner: the game\'s banner draws no pattern'), 'the game\'s illagers have no hair (STORY V: the raiders are the game\'s pillagers)')),
  snowy(bald(P('raiderPillager0', 'A raider with a crossbow', RAID, () => E.raiderPillager(0), 'the game\'s pillager as the game draws it, its own face; the game\'s crossbow'), 'the game\'s illagers have no hair')),
  snowy(bald(P('raiderVindicator0', 'A raider with an axe', RAID, () => E.raiderVindicator(0), 'the game\'s vindicator as the game draws it, its own face; the game\'s iron axe'), 'the game\'s illagers have no hair')),
  // ---- beasts (CONTINUITY.md 1.4)
  P('horse', 'A horse', BEASTS, () => createRideHorse({ name: 'horse', coat: 'brown', size: 1.68 }), 'the game\'s horse at 1.68 of its size (HORSE_RIDING.md): Bors\'s, Corin\'s, the couriers\''),
  P('warhorse', 'Haldor\'s warhorse', BEASTS, () => E.warhorse(), 'the game\'s horse, white, in the game\'s horse armour in the golden horse armour\'s colour (III-V); the Qi cavalry\'s too'),
  P('donkey', 'Jasper\'s donkey', BEASTS, () => stood(E.donkey()), 'the game\'s donkey (src/packEquineModel.js) on the film\'s horse at 0.8 of its size, its two chests packed with tea things (I.5); INVENTIONS P-5'),
  P('llama', 'A pack llama of Luvale', BEASTS, () => { E.addLlama(); return stood(createRideBeast({ kind: 'llama', name: 'llama0' })); }, 'the game\'s llama (vanilla\'s model on llama/creamy.png, its chests) built to walk as a film beast (I.5); INVENTIONS P-6'),
];

/** Build one entry as the film builds it: made, armed with the game's items, dressed (its acting face and surfaces),
 *  then a second look put on and an archer made. Returns { figure, faceDesign }. */
export async function buildEntry(entry) {
  const figure = await entry.make();
  await gameItems(figure);
  await entry.items?.(figure);
  const faceDesign = entry.returning ? dressFigure(figure) : E.dressEp2(figure);
  entry.after?.(figure);
  if (entry.archer) archerOf(figure, entry.archer);
  return { figure, faceDesign };
}
