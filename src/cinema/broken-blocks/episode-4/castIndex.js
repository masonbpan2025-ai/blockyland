// The cast of episode 4 of The Age of Broken Blocks, "The Exiled Hegemon", for its cast page (castPage.js, film key
// 'broken-blocks-ep4'; film/scripts/build-inspectors.mjs writes theater_mode_clips/cast.html). Every figure is built as
// the film will build it (CONTINUITY.md section 1), one of each kind (the armies are copies of these templates, each
// with its own face):
//   - episode 2's people as episode 2's cast page makes them (its castIndex.js entries and buildEntry, unchanged);
//   - episode 3's people as episode 3's cast page makes them (its entries and buildEntry, unchanged: episode 1's George,
//     Tusker-Khan and Chu's men, the alliance-rush test's piglins and hoglins, Yorick, Slythe, the Dire Horde, Westmarch);
//   - episode 1's soldiers who come back as Jin's and Qin's (its jinWarden, jinZhaoRider, jinHanSmith, qinSoldier, the
//     bog boatman re-armed), by episode 1's calls and dressing;
//   - Duke Sorin older, Caspian in his two dresses and the new people by this episode's cast.js.
// Chapter tags in the notes: P the cold open (Five-Deer); I.1 Goldport's sons; I.2 the Redwater; II.1 the flight from
// Copper Keep; II.2 Five-Deer, Cairnhold's bathhouse, Jessamine's garden, the road, Sorrel's yard; II.3 the banquet in
// Chu; II.4 Qin and the Yellow River; III.1-III.2 Copper Keep, the drills, East-Hollow; IV Wallsford; V Earthmound.
import * as T from 'three';
import * as C from '../../brokenCastGemini4.js';
import { circlet } from '../../cineFigureSurface.js';
import { createMinecraftSword } from '../../minecraftWeapons.js';
import { createArcher } from '../../cineArchery.js';
import { poseFigure } from '../../ironFigure.js';
import { reach, posesFor } from '../../cineActing.js';
import { dressFigure, gameItems } from '../episode-1/brokenDressGemini4.js';
import * as E2 from '../episode-2/cast.js';
import { CAST as CAST2, buildEntry as buildEntry2 } from '../episode-2/castIndex.js';
import * as E3 from '../episode-3/cast.js';
import { CAST as CAST3, buildEntry as buildEntry3 } from '../episode-3/castIndex.js';
import * as E from './cast.js';

// The realms' shields stand .17 from the fist from episode 3 on (episode 2 keeps the kit's .125): set before any figure is built.
E2.setShieldGripGap(.17);

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 4 · The Exiled Hegemon', page: 'theater_mode_clips/cast.html' };

/** The rulers and lords (the page marks them). */
const LORDS = new Set(['caspian', 'caspianExile', 'jinOldDuke', 'cyrus', 'magnus', 'sorinDuke', 'emperorIlian', 'lucian', 'westmarchDuke',
  'zoltan', 'xavier', 'dorian', 'george']);
const P = (id, name, group, make, note = '') => ({ id, name, group, make, note, lord: LORDS.has(id) });
/** A figure of episode 1, built and dressed by episode 1's calls (its face, hair and colours as on episode 1's page). */
const R = (id, name, group, make, note = '') => ({ ...P(id, name, group, make, note), returning: true });
/** One of an earlier episode's entries, as that episode's page builds it, under this episode's group and note. */
const FROM = (list, ep, flag) => (id, group, note) => {
  const e = list.find(x => x.id === id); if (!e) throw new Error(`episode ${ep}'s cast has no ${id}`);
  return { ...e, group, note: note ? `${note} (episode ${ep}'s: ${e.note})` : `episode ${ep}'s: ${e.note}`, lord: LORDS.has(id), [flag]: true };
};
const FROM2 = FROM(CAST2, 2, 'ep2'), FROM3 = FROM(CAST3, 3, 'ep3');
const BAND = 'Jin · Caspian and his band', JINK = 'Jin · Copper Keep', QI = 'Qi · Goldport', SORREL = 'Sorrel', CHU = 'Chu', QIN = 'Qin',
  EAST = 'East-Hollow', WEST = 'Westmarch and Cairnhold', DIRE = 'The Dire Horde', REALM = 'The realms at Earthmound', BEASTS = 'Beasts';

const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
/** Props of the kit taken out of their hands (a re-armed figure). */
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
/** One of the game's items in a fist, from the game's own picture (public/assets/items), under its name (episode 3's). */
async function hold(f, item, { length, hand = 'R', name = 'held', upright = false, metal = true } = {}) {
  const w = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, hand, ...(metal ? { metalness: .26, roughness: .62 } : { metalness: 0, roughness: .9 }) });
  w.userData.gameItem = item.replace(/^.*\/|\.png$/g, ''); if (upright) w.userData.hold = 'upright';
  f.props[name] = w; return w;
}
/** An archer of the cast is the archery kit's, as the film makes its archers (episode 2's archerOf and ARCHER: createArcher,
 *  the game's bow carried low in front as the game's skeleton holds it, the bow arm reached out so the bow clears the body
 *  at a run; no quiver: its box rose into the head's turn). */
const ARCHER = { quiver: false, fists: false, arm: [-.55, -.7, .45] };
const withBow = make => () => { const f = make(); f.props.bow = C.bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; return f; };
function archerOf(fig, { arm = null, ...o } = {}) {
  strip(fig, ['bow']);
  const arch = createArcher(fig, { hand: 'L', pose: q => poseFigure(fig, q), ...o });
  let keys = {};
  if (arm) { const q = reach(fig, posesFor(fig).heroStand, { side: 'L', toward: arm, extend: .95, blade: null }); keys = { armL: q.armL, elbowL: q.elbowL }; }
  fig.userData.archer = arch; fig.userData.castPose = q => arch.carry({ ...q, ...keys }, { tilt: .35 + .3 * (q.run ?? 0) });
  return arch;
}

export const CAST = [
  // ---- Jin: Caspian and his band (CONTINUITY.md 1.2)
  P('caspianExile', 'Caspian, the exile', BAND, E.caspianExile, 'P, II.1-II.4 (重耳, about 55): gaunt, weathered; dark hair and a short beard streaked iron-grey; a torn slate-and-brown travelling cloak (the kit\'s ragged cape) over a brown tunic, road-dusted boots; holds nothing (the bowl, the dirt block, the cup, the bucket, the emerald are the clips\')'),
  P('hugh', 'Uncle Hugh', BAND, E.hugh, 'P, II-V (狐偃, about 60): lean, sharp-eyed; silver-streaked hair and a goatee; amber and charcoal; a fox-fur mantle under the shoulder line; holds nothing'),
  P('jorah', 'Jorah', BAND, E.jorah, 'II.1-II.2 (介子推, about 40): lean; plain brown and undyed; holds nothing (the reins, the bread are the clips\')'),
  // ---- Jin: Copper Keep
  { ...P('caspian', 'Caspian, Duke of Jin', JINK, E.caspian, 'III-V (晋文公, about 62): the exile\'s face (one face, two dresses), the hair and beard mostly white; Jin\'s rust red under iron plate trimmed with copper, a red cape, a plain gold circlet; the game\'s iron sword carried at rest'), dress: E.dressCaspian },
  P('xavier', 'General Xavier', JINK, E.xavier, 'II.1, III.1, IV.4, V.1 (先轸, about 45): broad; iron plate trimmed with copper over rust red, a crested helmet, the rust-red crest; the game\'s iron sword and Jin\'s board'),
  P('jinOldDuke', 'The old Duke of Jin', JINK, E.jinOldDuke, 'II.1 (晋献公, about 70): a grey beard; rust red and gold; episode 1\'s crown (no gem)'),
  P('livia', 'Lady Livia', JINK, E.livia, 'II.1 (骊姬, about 30): cold, beautiful; deep crimson and black silk; dark hair, a small gold pin laid in it'),
  P('jinAssassin0', 'One of Livia\'s assassins', JINK, () => E.jinAssassin(0), 'II.1: a black hood, dark leather, the game\'s iron sword; the four are copies by index, each his own face'),
  FROM3('george', JINK, 'III.1 (the grudge book: the game\'s written book, the clip\'s), III.1\'s drill, IV.2 (the archers\' captain), V.1-V.2; on the white horse'),
  FROM3('tusker', JINK, 'III.1\'s drill, III.2, IV.1-IV.4 on his great hoglin, the leap'),
  FROM3('piglinBrute0', JINK, 'Jin\'s piglins: III.1\'s drill, IV.2-IV.4'),
  { ...R('jinAxeman0', 'A Jin axeman', JINK, () => C.jinWarden(0), 'Jin\'s foot (III.1\'s drill, IV): episode 1\'s jinWarden, rust red and iron spiked pauldrons; the game\'s iron axe and Jin\'s rust-and-copper board'), items: f => { E2.realmShield(f, E.JIN_BOARD); } },
  { ...R('jinArcher0', 'A Jin archer', JINK, withBow(() => strip(C.jinWarden(2), KIT_PROPS)), 'Jin\'s archers (II.1 Livia\'s guards on the garden wall, III.1\'s drill, IV.2): episode 1\'s jinWarden (copy 2: copy 1\'s hair is within 40 of its skin\'s luma), an archer of the archery kit, the game\'s bow'), archer: ARCHER },
  R('jinRider0', 'A Jin rider', JINK, () => { const f = strip(C.jinZhaoRider(), ['spear']); E2.kitSword(f); return f; }, 'Jin\'s riders (III.1\'s drill, III.2, IV.3-IV.4): episode 1\'s Zhao rider, slate, a fur mantle, a red cape; the spear taken away, the game\'s iron sword; on Jin\'s warhorse'),
  R('jinSmith', 'A smith of Jin', JINK, C.jinHanSmith, 'III.1 (the forges): episode 1\'s Han smith, his copper goggles and gauntlets; episode 1\'s hammer and the game\'s iron sword'),
  // ---- Qi
  FROM3('yorick', QI, 'I.1 only: the gallop out of the palace gate'),
  FROM3('slythe', QI, 'I.1 only: the gallop out of the palace gate'),
  P('qiPrince0', 'One of Haldor\'s sons', QI, () => E.qiPrince(0), 'I.1 (two wrestle for the dented buckle, the rest brawl), V.1 (one, Qi\'s new duke): Qi\'s azure with gold trim, the kit\'s sword; five copies by index, each his own face'),
  P('zane', 'Prince Zane of Qi', QI, E.zane, 'I.1b (公子昭, later 齐孝公, about 19; B-06): Haldor\'s heir, brought home by Sorrel; Qi\'s azure with cream lapels and a gold band, the youngest and slightest of the sons, his own face; no sword; handed the dented buckle'),
  FROM2('qiSwordsman0', QI, 'I.1: the palace yard\'s guards'),
  P('jessamine', 'Lady Jessamine', QI, E.jessamine, 'II.2 (齐姜, about 30): sharp-witted, elegant; Qi\'s azure and gold; dark hair up in a knot with a gold pin (the cup is the clip\'s)'),
  FROM2('courier0', QI, 'III.2 (the Emperor\'s courier), IV.1 (Cyrus\'s): the game\'s written book, the game\'s paper'),
  // ---- Sorrel
  { ...P('sorinDuke', 'Duke Sorin of Sorrel', SORREL, E3.sorin, 'I.2, II.2 (宋襄公, about 35): episode 3\'s young Sorin and his face, the years\' first lines in it; Sorrel\'s rust and cream, the cap with its gold band, a cape; the game\'s book in his right hand, closed'),
    items: f => hold(f, 'book', { length: .3, name: 'book', metal: false }), dress: E.dressSorinDuke },
  P('milo', 'Commander Milo of Sorrel', SORREL, E.milo, 'I.2, IV.1, V.1 (子鱼, about 45): steel over Sorrel\'s rust and cream, a crested helmet, a moustache; the kit\'s sword and Sorrel\'s board'),
  FROM2('sorrelSoldier0', SORREL, 'I.2: Sorrel\'s foot at the Redwater'),
  // ---- Chu
  P('cyrus', 'King Cyrus of Chu', CHU, E.cyrus, 'I.2 opening (Chu\'s deck by day, B-06), II.3 (楚成王, about 45): imposing; dressed after episode 1\'s Vira (B-04): her bog-green robe with the teal stripe and the gold-buckled belt, her purple sleeves and shoulder mantle, her green eyes, her hat\'s glowing green stone in the front of episode 1\'s crown; a full dark beard; Vira\'s staff, the heirloom of her house, in his left fist (B-05: he is her descendant) (the cup is the clip\'s)'),
  P('zoltan', 'Marshal Zoltan of Chu', CHU, E.zoltan, 'I.2, II.3, IV (子玉, about 40): arrogant; dark bronze and moss-green plate, a tall dark crest; the game\'s iron sword and Chu\'s teal board; on Chu\'s black warhorse'),
  FROM3('chuSwordsman0', CHU, 'I.2 (the Redwater), II.3 (the banquet\'s guards), IV.1 (the siege), IV'),
  FROM3('chuArcher0', CHU, 'I.2, IV.1 (the archer rank before Sorrel\'s wall), IV'),
  { ...R('chuRider0', 'A rider of Chu', CHU, () => strip(C.bogBoatman(1), KIT_PROPS), 'IV: episode 1\'s bog boatman re-armed as episode 3\'s swordsman of Chu, the game\'s iron sword and Chu\'s teal board; on Chu\'s black warhorse'),
    items: async f => { await hold(f, 'iron_sword', { length: 1, name: 'sword' }); E2.realmShield(f, E3.CHU_BOARD); } },
  P('chalkmereRider0', 'A rider of Chalkmere', CHU, () => E.realmRider('chalkmere', 0), 'IV (Chu\'s ally, 陈): steel over Chalkmere\'s chalk white and slate (episode 3\'s), a crested helmet, the realm\'s board and the kit\'s sword; on a horse'),
  P('cinderfenRider0', 'A rider of Cinderfen', CHU, () => E.realmRider('cinderfen', 0), 'IV (Chu\'s ally, 蔡, new): steel over Cinderfen\'s ash grey with copper-orange trim and crest, the realm\'s board and the kit\'s sword; on a horse'),
  // ---- Qin
  P('magnus', 'Duke Magnus of Qin', QIN, E.magnus, 'II.4, V.1 (秦穆公, about 55): the Redstone Legion\'s blackstone and redstone, spiked pauldrons, a crimson cloak, an iron crown; the grey skin of Qin\'s people, a full beard; on foot before his riders'),
  R('qinRider0', 'A rider of Qin', QIN, () => C.qinSoldier(0), 'II.4: episode 1\'s Qin legionary as episode 1 makes him, his crossbow (never loosed here); on Qin\'s chestnut horse'),
  // ---- East-Hollow
  FROM2('emperorIlian', EAST, 'III.2 (East-Hollow), V.1 (the red bow from the silver tray, the clip\'s)'),
  P('dorian', 'Prince Dorian', EAST, E.dorian, 'III.2 (王子带, about 30): violet and gold princely robes, a thin gold circlet, a sneer; holds nothing'),
  // ---- Westmarch and Cairnhold
  P('farmer', 'The farmer of Five-Deer', WEST, E.farmer, 'P, II.2 (the flash): about 60, grumpy; stubble, a brown and ochre tunic, a straw-coloured cap (the dirt block is the clip\'s)'),
  P('farmerCopy0', 'A farmer of Jin\'s road', JINK, () => E.farmerCopy(0), 'III.1b: the Five-Deer farmer\'s cut of clothes in other cloths and caps; copies by index (farmerCopy(k)), each his own face'),
  P('cairnholdDuke', 'The Duke of Cairnhold', WEST, E.cairnholdDuke, 'II.2 (the window), IV.1 (taken, let go), V.1 (曹共公, about 35): petty, giggly; Cairnhold\'s black and silver, a court cap; a round, smug face (the comic exception to the lords\' stern face)'),
  FROM3('westmarchDuke', WEST, 'V.1: the lords\' line at Earthmound'),
  // ---- the Dire Horde
  FROM3('direRaider0', DIRE, 'III.2'),
  FROM3('direRaider1', DIRE, 'III.2'),
  // ---- the realms at Earthmound
  FROM2('lucian', REALM, 'V.1'),
  FROM2('corin', REALM, 'V.1'),
  // ---- beasts (CONTINUITY.md 1.3)
  P('jinWarhorse', 'Jin\'s warhorse', BEASTS, () => E.jinWarhorse(), 'the game\'s horse at 1.68, dark bay, in the game\'s copper horse armour\'s colours (episode 2\'s barding, its gold swapped for the copper item\'s #b66746, a line of Jin\'s red at the hem): Caspian, Hugh, Xavier, Jorah, Jin\'s riders (II.1, III-IV)'),
  P('chuWarhorse', 'Chu\'s warhorse', BEASTS, () => E.chuWarhorse(), 'the game\'s horse at 1.68, black, no armour: Zoltan, Chu\'s riders (IV)'),
  P('qinHorse', 'Qin\'s horse', BEASTS, () => E.qinHorse(), 'the game\'s horse at 1.68, chestnut, in the game\'s iron horse armour\'s colours (episode 2\'s barding, a line of Qin\'s red at the hem): Qin\'s riders (II.4)'),
  FROM2('horse', BEASTS, 'Sorrel\'s, the couriers\', Sorin\'s twenty (II.2), the allies\' riders (IV)'),
  FROM2('warhorse', BEASTS, 'Qi\'s (I.1)'),
  FROM3('whiteHorse', BEASTS, 'George\'s (III.1, IV, V)'),
  FROM3('tuskerHoglin', BEASTS, 'Tusker-Khan\'s (III.1\'s drill, IV.2-IV.4)'),
  FROM3('jinHoglin', BEASTS, 'Jin\'s hoglins (III.1\'s drill, IV.2-IV.4)'),
  FROM2('donkey', BEASTS, 'III.1: the montage'),
  FROM2('llama', BEASTS, 'III.1: the montage'),
];


// ---- LOOKS THE CLIPS BUILT that the cards above do not show (the lead, 2026-12-20). Each is its base card built by the same call and then dressed as its clip dresses it: the same code (copied from the clip, never a fresh
// design), the story reason in the note. They are the page's cards for those clips; the clips themselves still call makeFigure with the base id.
const CLIP_KIT = [...KIT_PROPS, 'staff'];
/** A derived card: the base entry built by its own path, then \`tweak(figure)\`. */
const derived = (baseId, id, name, group, note, tweak) => {
  const base = CAST.find(e => e.id === baseId); if (!base) throw new Error('no base card ' + baseId);
  LORDS.add(id);
  return { id, name, group, note, lord: base.lord, returning: base.returning, ep2: base.ep2, ep3: base.ep3, ...(base.bald ? { bald: base.bald } : {}), built: async () => { const r = await buildEntry(base); await tweak?.(r.figure); return r; } };
};
const bareChest = (f) => {   // clip 12 (II.2d, I-31): the coat off for the bath: torso, arms and shoulders in the figure's own skin (#c08c6a, the colour of its fists), the ribs of one fused plate on the torso; the head keeps its hood and face
  const SKIN = new T.MeshStandardMaterial({ color: 0xc08c6a, roughness: .85 });
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = '#c08c6a'; g.fillRect(0, 0, 32, 48);
  g.fillStyle = '#b07a5c'; g.fillRect(6, 5, 20, 21); g.fillStyle = '#cf9c7a'; g.fillRect(6, 5, 20, 1); g.fillRect(6, 5, 1, 21); g.fillStyle = '#9a6a4e'; g.fillRect(25, 5, 1, 21); g.fillRect(6, 25, 20, 1); g.fillRect(15, 5, 2, 21);
  g.fillStyle = '#a77458'; g.fillRect(10, 30, 12, 2); g.fillRect(12, 36, 8, 2);
  const tex = new T.CanvasTexture(cv); tex.magFilter = tex.minFilter = T.NearestFilter; tex.colorSpace = T.SRGBColorSpace;
  const RIBS = new T.MeshStandardMaterial({ map: tex, roughness: .85 });
  const HEAD = new Set(); f.head.traverse(o => HEAD.add(o));
  for (const [part, mat] of [[f.torso, RIBS], [f.armL, SKIN], [f.foreL, SKIN], [f.armR, SKIN], [f.foreR, SKIN]]) part?.traverse(o => { if (o.isMesh && !HEAD.has(o)) o.material = Array.isArray(o.material) ? o.material.map(() => mat) : mat; });
};
const tuskerGrin = (tusker) => {   // clip 22 (III.2b, round 02): the cast's piglin face paints the eyes, brows and a mouth line; the clip paints the brows up, the wide eyes, the smirk and the grin with its teeth over it on the face's own canvas
  const base = tusker.face, tex = base?.plane?.material?.map, cv = tex?.image, g = cv?.getContext?.('2d'); if (!g) return;
  const W20 = cv.width / 20, H16 = cv.height / 16, BROW = '#4a1a18', MOUTH = '#2a0e0a', TOOTH = '#ece0c8', WHITE = '#f0d8c8'; let flip = 0;
  const cell = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x * W20), Math.round(y * H16), Math.ceil(w * W20), Math.ceil(h * H16)); };
  const rowCopy = (from, to, x0, x1) => g.drawImage(cv, Math.round(x0 * W20), Math.round(from * H16), Math.round((x1 - x0) * W20), Math.ceil(H16), Math.round(x0 * W20), Math.round(to * H16), Math.round((x1 - x0) * W20), Math.ceil(H16));
  tusker.face = { ...base, plane: base.plane, set(e = {}) {
    base.set({ ...e, tears: (flip ^= 1) ? .05 : 0 });
    const up = -(e.browY ?? 0), sm = e.smile ?? 0, mo = e.mouthOpen ?? 0, wide = (e.eyeOpen ?? 1) * (1 - .4 * Math.min(1, e.happy ?? 0));
    if (up > .35) { rowCopy(4, 3, 2, 18); for (let x = 2; x < 18; x++) cell(x, x >= 5 && x <= 14 ? 2 : up > .6 ? 2 : 3, BROW); }
    if (up > .35 && wide > 1.02) { cell(3, 4, WHITE, 4, 1); cell(13, 4, WHITE, 4, 1); }
    if (sm > 1.2) { cell(4, 14, MOUTH, 12, 2); cell(3, 13, MOUTH); cell(16, 13, MOUTH); if ((e.teeth ?? 0) > .5 && mo < .45) for (let x = 5; x < 15; x += 2) cell(x, 14, TOOTH); }
    else if (mo > .45) cell(6, 14, MOUTH, 8, 2);
    else if (sm > .4) { cell(7, 15, MOUTH, 7, 1); cell(14, 14, MOUTH); }
    tex.needsUpdate = true;
  } };
  tusker.face.set({ smile: 1.6, teeth: 1, browY: -.5, eyeOpen: 1.1 });   // (the card shows the grin)
};
const earth = f => strip(f, CLIP_KIT);   // clips 18, 20, 33-36: the kit's props taken out of the hands (what the hands hold is the clip's: the book, the bow, the swords)
CAST.push(
  derived('caspianExile', 'caspianBath', 'Caspian, coat off (the bath)', BAND, 'II.2d (clip 12, I-31): Caspian at Cairnhold\'s bathhouse: the coat off for the bath, the torso, arms and shoulders in his own skin with the fused ribs the duke has heard of (one plate), the head keeps its hood and face; the coat\'s materials come back for the street', bareChest),
  derived('tusker', 'tuskerGrin', 'Tusker-Khan, the grin (face pass)', JINK, 'III.2b (clip 22, round 02): his piglin face with the clip\'s own pass painted over the cast\'s: the brows up a row, the eyes wide, the smirk and the wide grin with its teeth, the mouth open on his syllables (the card shows the grin)', tuskerGrin),
  derived('george', 'georgeHall', 'George, old (the hall and Earthmound)', JINK, 'III.1, V.1-V.2 (clips 18, 20, 33-36): old George with the staff and kit taken out of his hands: he carries nothing in the hall (the book is the clip\'s) and stands empty-handed at the rail', earth),
  derived('caspian', 'caspianEarth', 'Caspian at Earthmound', JINK, 'III.1, V (clips 18, 20, 33-36): Duke Caspian, white-bearded, the sword out of his hand (the red bow, the dirt block are the clips\'); a plain gold circlet', earth),
  derived('hugh', 'hughEarth', 'Uncle Hugh at Earthmound', BAND, 'V.1-V.2 (clips 34-36): the fox-fur mantle, the great drum\'s mallet is the clip\'s, nothing else in the hands', earth),
  derived('emperorIlian', 'ilianEarth', 'Emperor Ilian at Earthmound', REALM, 'V.1 (clips 33-34): the emperor on the palace terrace with nothing in his hands (the red bow is lifted off the tray by the clip)', earth),
  derived('magnus', 'magnusEarth', 'Duke Magnus at Earthmound', REALM, 'V.1 (clips 33-34): the lords\' line; the sword is drawn and lifted by clip 34, not carried', earth),
  derived('qiPrince0', 'qiDukeEarth', 'The new Duke of Qi at Earthmound', REALM, 'V.1 (clips 33-34, C-7): one of Haldor\'s sons, Qi\'s new duke: Qi\'s azure with gold trim, and a gold circlet [D] on his head (the sons wore none in Goldport)', f => { earth(f); circlet(f, { colour: '#e0b040', gem: null, seed: 211 }); }),
  derived('lucian', 'lucianEarth', 'Duke Lucian at Earthmound', REALM, 'V.1 (clips 33-34): the lords\' line, the sword drawn by the clip only', earth),
  derived('corin', 'corinEarth', 'Corin at Earthmound', REALM, 'V.1 (clips 33-34): the lords\' line, the sword drawn by the clip only', earth),
  derived('milo', 'miloEarth', 'Milo at Earthmound', REALM, 'V.1 (clips 33-34): Sorrel\'s commander in the lords\' line, the sword drawn by the clip only', earth),
  derived('westmarchDuke', 'westEarth', 'The Duke of Westmarch at Earthmound', REALM, 'V.1 (clips 33-34): the lords\' line, the sword drawn by the clip only', earth),
  derived('cairnholdDuke', 'cairnEarth', 'The Duke of Cairnhold at Earthmound', REALM, 'V.1 (clips 33-34): the lords\' line; very small and very polite; the sword drawn by the clip only', earth),
  derived('jinAssassin0', 'jinCourtier', 'A courtier of Jin\'s hall', JINK, 'III.1 (clip 18): the hall\'s two old courtiers are Livia\'s assassins\' dress with the hood put back off the head and no sword (Caspian\'s court, not the killers)', f => { strip(f, CLIP_KIT); const h = f.head?.getObjectByName('hood'); if (h) h.visible = false; }),
  FROM3('royalEnvoy', REALM, 'V.1 (clip 33): the Emperor\'s servant with the silver tray (episode 1\'s, the clip\'s own)'),
);

/** Build one entry as the film builds it: made, armed with the game's items, dressed (its acting face and surfaces),
 *  then a second look put on and an archer made. Returns { figure, faceDesign }. */
export async function buildEntry(entry) {
  if (entry.built) return entry.built();   // a derived card: its base built by its own path, then the clip's dressing
  if (entry.ep2) return buildEntry2(entry);
  if (entry.ep3) return buildEntry3(entry);
  const figure = await entry.make();
  if (figure.isHorse) return { figure, faceDesign: [] };   // (a beast: the game's, nothing to dress)
  await gameItems(figure);
  await entry.items?.(figure);
  const faceDesign = entry.returning ? dressFigure(figure) : entry.dress ? entry.dress(figure) : E.dressEp4(figure);
  await entry.after?.(figure);
  if (entry.archer) archerOf(figure, entry.archer);
  return { figure, faceDesign };
}
