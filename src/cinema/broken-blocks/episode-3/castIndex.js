// The cast of episode 3 of The Age of Broken Blocks, "The First Hegemon", for its cast page (castPage.js, film key
// 'broken-blocks-ep3'; film/scripts/build-inspectors.mjs writes theater_mode_clips/cast.html). Every figure is built as
// the film will build it (CONTINUITY.md section 1), one of each kind (the armies are copies of these templates, each
// with its own face):
//   - episode 2's people as episode 2's cast page makes them (its castIndex.js entries and buildEntry, unchanged);
//   - episode 1's people who return (Vira, George, Tusker-Khan, Chu's men) by episode 1's calls and dressing;
//   - the aged looks and the new people by this episode's cast.js.
import { createRideHorse, createRideBeast, ridePath } from '../../cineRide.js';
import * as C from '../../brokenCastGemini4.js';
import { createMinecraftSword } from '../../minecraftWeapons.js';
import { dressFigure, gameItems } from '../episode-1/brokenDressGemini4.js';
import * as E2 from '../episode-2/cast.js';
import * as W from '../../cineWardrobe.js';
import { CAST as CAST2, buildEntry as buildEntry2 } from '../episode-2/castIndex.js';
import * as E from './cast.js';
// what the Reedford tests bring (B-03, PLAN.md 5), each built as its test builds it: Chu's masked shaman (reedfordCast.js chuShaman, the magic-vfx test), Jin's piglin axeman and the hoglin and Chu's dragon (the alliance-rush test:
// allianceRushCast.js fighter()/arm() and cineDragon.js createFilmDragon), Vira's two attendants (episode 1's bog assassin and bog archer, dressed by episode 1)
import * as RC from '../../reedfordCast.js';
import { createFilmDragon, dragonReady, stride } from '../../cineDragon.js';
import { createArcher } from '../../cineArchery.js';
import { poseFigure, wristFists } from '../../ironFigure.js';
import { makeRedBow, holdRedBow } from './redBow.js';

// The realms' shields stand .17 from the fist in this episode (episode 2 keeps the kit's .125): set before any figure is built.
E2.setShieldGripGap(.17);

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 3 · The First Hegemon', page: 'theater_mode_clips/cast.html' };

/** The rulers and lords (the page marks them). */
const LORDS = new Set(['haldorArmour', 'haldor', 'haldorRedBow', 'haldorOld', 'lucian', 'aaron', 'aaronBarefoot', 'westmarchDuke', 'sorin',
  'royalEnvoy', 'george']);
const P = (id, name, group, make, note = '') => ({ id, name, group, make, note, lord: LORDS.has(id) });
/** A figure of episode 1, built and dressed by episode 1's calls (its face, hair and colours as on episode 1's page). */
const R = (id, name, group, make, note = '') => ({ ...P(id, name, group, make, note), returning: true });
/** One of episode 2's entries, as episode 2's page builds it, under this episode's group and note. */
const FROM2 = (id, group, note) => {
  const e = CAST2.find(x => x.id === id); if (!e) throw new Error(`episode 2's cast has no ${id}`);
  return { ...e, group, note: note ? `${note} (episode 2's: ${e.note})` : `episode 2's: ${e.note}`, lord: LORDS.has(id), ep2: true };
};
/** Episode 2's person grown old (cast.js dressAged). */
const AGED = (id, name, group, make, aged, note) => ({ ...P(id, name, group, make, note), aged });
const bald = (entry, why) => ({ ...entry, bald: why });
const QI = 'Qi · Goldport', COURT = 'The court of Goldport (IV-VI)', YAN = 'Yan · Frost-Iron Keep', RAID = 'The Mountain Raiders',
  WEST = 'Westmarch and Stonehill', DIRE = 'The Dire Horde', LU = 'Luvale', REALM = 'The realms at Reedford and Suncrown Bluff',
  EAST = 'East-Hollow', JIN = 'Jin', CHU = 'Chu', BEASTS = 'Beasts';

const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
/** Props of the kit taken out of their hands (a re-armed figure). */
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
/** One of the game's items in a fist, from the game's own picture (public/assets/items, or a block's), under its name. */
async function hold(f, item, { length, hand = 'R', name = 'held', upright = false, metal = true } = {}) {
  const w = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, hand, ...(metal ? { metalness: .26, roughness: .62 } : { metalness: 0, roughness: .9 }) });
  w.userData.gameItem = item.replace(/^.*\/|\.png$/g, ''); if (upright) w.userData.hold = 'upright';
  f.props[name] = w; return w;
}
/** One of the game's beasts as the film builds it, stood on the riding kit's route (episode 2's stood). */
function stood(b) { const path = ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: b }); b.pose(path.at(.5)); return b; }

/** An archer of the cast is the archery kit's, as the film makes its archers (episode 2's archerOf: createArcher, the bow carried low in front as the game's skeleton holds it). */
function archerOf(fig, { ...o } = {}) {
  const arch = createArcher(fig, { hand: 'L', pose: q => poseFigure(fig, q), ...o });
  fig.userData.archer = arch; fig.userData.castPose = q => arch.carry({ ...q }, { tilt: .35 + .3 * (q.run ?? 0) });
  return arch;
}
/** The red bow of command raised to the sky in his right fist, as at his investiture (IV.1; NOTES B-29): it glows and sparkles as in the film. */
function raiseRedBow(fig) {
  const bow = makeRedBow(); fig.props.redBow = bow.group; fig.userData.redBow = bow;
  fig.userData.castPose = q => { poseFigure(fig, { ...q, armR: [2.72, .5], elbowR: .12, keepIn: true }); holdRedBow(bow, fig, { along: [-.7, .71, .05] }); bow.update(performance.now() / 1000); };
}
/** The game's golden axe in a fist, held as the alliance-rush test's arm() holds it (allianceRushCast.js): under the guard, the fists at the wrist, its tip marked. */
async function axeIn(f, { length = 1.0, hand = 'R' } = {}) {
  const w = await createMinecraftSword(f['hand' + hand], 'golden_axe', { length, depth: .09, hand, metalness: .26, roughness: .62 });
  w.userData.gameItem = 'golden_axe'; f.props.weapon = w; f.props.axe = w;
  wristFists(f); f.userData.hand = hand; return f;
}
/** Chu's dragon, built as the alliance-rush test builds it (cineDragon.js createFilmDragon at 1.4) and stood on its four feet, wings folded; its legs are the figure's own joints, not a mount's, so the page's beast walk does not apply. */
async function dragonStood() {
  const d = createFilmDragon({ name: 'chuDragon', size: 1.4 }); await dragonReady();
  const at = stride([[0, 0, 0], [1, 0, -4], [2, 0, -5]], { size: 1.4, ground: 0, halt: true }); d.pose(at(2));
  d.dragonLegs = d.legs; d.legs = undefined; d.userData.castNote = 'the game\'s ender dragon on joints; wings folded; flown and walked by the clips (cineDragon.js stride and flight)';
  return d;
}

export const CAST = [
  // ---- Qi (CONTINUITY.md 1.1, 1.2)
  FROM2('haldorArmour', QI, 'I-III: Yan, Westmarch, Reedford; the golden sword (episode 2\'s B-10), the dented buckle'),
  { ...P('haldor', 'Haldor in his state robes', QI, () => E.dentBuckle(E2.haldor()), 'IV.1-IV.2, V.1: episode 2\'s azure robes and cape; the buckle dented by the arrow of episode 2 (its R3), as it is from then on'), ep2dress: true },
  { ...P('haldorRedBow', 'Haldor with the red bow of command', QI, () => E.dentBuckle(E2.haldor()), 'IV.1, his investiture at Suncrown Bluff: the Emperor\'s red bow raised to the sky: dragon heads at both ends, a jade grip with rubies, a glowing string'), ep2dress: true, after: raiseRedBow, cardRight: true },
  AGED('haldorOld', 'Haldor, old', COURT, () => E.dentBuckle(E2.haldor()), { hair: '#cdc8c0', beard: '#dedad2', beardStyle: 'full', moustache: '#dedad2', age: 3 },
    'V-VI and the cold open (643 BC, about sixty): episode 2\'s robes and face, white-bearded, the hair grey, the lines of his years; the dented buckle'),
  FROM2('galen', QI, 'I and III: on the ridge at Yan, the great drum at Reedford'),
  AGED('galenOld', 'Galen, old', COURT, () => E2.galen(), { hair: '#e2ded6', goatee: '#e8e4dc', age: 3 },
    'IV.2 "now visibly silver-haired" and V.2 on his deathbed: episode 2\'s robe, cap and face, white-haired; no bow'),
  FROM2('bors', QI, 'I-IV: the kite shield and the sword'),
  AGED('borsOld', 'Bors, aging', COURT, () => E2.bors(), { hair: '#a8a49c', beard: '#bcb8b0', beardStyle: 'full', age: 2 },
    'VI.1 "an aging Bors": episode 2\'s steel and face, grey in his hair and beard'),
  FROM2('qiCavalry0', QI, 'the heavy cavalry of Yan, Westmarch and Reedford, on warhorses in gold barding'),
  FROM2('qiSwordsman0', QI, 'the foot of Westmarch\'s square and the shield wall at Reedford; the palace guards'),
  FROM2('qiArcher0', QI, 'Galen\'s archers on the ridge at Yan'),
  FROM2('jasper', QI, 'V.1: only in the 9-frame flash under ep3-joke, away on his donkey with his tea chests, as episode 2 left him (PLAN.md 4.1, clip 22; STORY.md R45)'),
  FROM2('qiNoble0', COURT, 'the honest minister of VI.1, who blinks at Haldor\'s joke'),
  ...[1, 2, 3].map(k => { const e = P(`qiMason${k}`, `A mason of Qi (${k + 1})`, WEST, () => E.qiMason(k), 'II.3 and the flashes: a leather apron and something azure, each his own head'); return k === 1 ? bald(e, 'one of the four masons, told apart by their heads (2026-12-28)') : e; }),
  P('qiMason0', 'A mason of Qi', WEST, () => E.qiMason(0), 'II.3: an undyed tunic, a leather apron, an azure cap; carries the game\'s blocks and sets them down in the clip (arm-acting G6-G7)'),
  // ---- the court of Goldport (CONTINUITY.md 1.2)
  P('yorick', 'Yorick', COURT, E.yorick, 'the chef (易牙): plump, a tall white toque, a crimson-trimmed apron; the silver tray and the stone bricks are his in the clips'),
  { ...P('slythe', 'Slythe', COURT, E.slythe, 'the attendant (竖刁): narrow-eyed, obsidian silk trimmed with gold; the palace key, the game\'s trial key'), items: f => hold(f, 'trial_key', { length: .24, name: 'key' }) },
  P('kaelen', 'Kaelen', COURT, E.kaelen, 'the noble exile (开方): deep-violet silk, a faint scar on his right cheek'),
  { ...P('kaelenPumpkin', 'Kaelen as the Raider Chief', COURT, E.kaelen, 'VI.1: the game\'s carved pumpkin worn on his head, as the game lets a player wear it (review R21)'), after: E.pumpkinHead },
  P('palaceMaid', 'A palace maid', COURT, E.palaceMaid, 'VI.3: whispers through the hatch high in the wall'),
  // ---- East-Hollow
  { ...P('royalEnvoy', 'The Royal Envoy', EAST, E.royalEnvoy, 'IV.1: crimson-and-gold court robes, a tall black ceremonial cap; the decree is the game\'s written book (the tray, the meat and the red bow are the clip\'s)'), items: f => hold(f, 'written_book', { length: .3, name: 'decree', metal: false }) },
  // ---- Yan and the Mountain Raiders (episode 2's)
  FROM2('aaron', YAN, 'I.5 and IV.1'),
  FROM2('aaronBarefoot', YAN, 'I.1-I.4: barefoot in the breach, his frost bow and his last arrows'),
  FROM2('yanScout1', YAN, 'Yan\'s defenders in the breach and the sally (I.1, I.4)'),
  FROM2('raiderChief', RAID, 'I.1-I.4: the game\'s raid captain, his iron axe'),
  FROM2('raiderPillager0', RAID, 'I.1-I.4'),
  FROM2('raiderVindicator0', RAID, 'I.1-I.4: the axe-wall'),
  // (clip 4 round 02, Gemini F-01, Opus S-02: the battle's close raiders act, under and beside their boards: the vindicator as the game draws it, with an acting face
  // as the Chief has his; the copies keep the game's own face)
  { ...FROM2('raiderVindicator0', RAID, 'I.2-I.4: a close raider of the battle of Yan, his face acting'), id: 'raiderVindicatorAct', make: () => E2.gameMob('vindicator', { name: 'raiderVindicatorAct', tall: .9, acts: true, extras: f => { f.props.axe = C.axe(f.handR); } }) },
  // ---- Westmarch and the Dire Horde
  P('westmarchElder', 'The Westmarch elder', WEST, E.westmarchElder, 'II.3: takes the key of his new house from Galen'),
  P('westmarchVillager0', 'A villager of Westmarch', WEST, () => E.westmarchVillager(0), 'II.1-II.3: the farmer, a straw hat'),
  ...[2, 3, 4, 5, 6, 7, 8].map(k => { const e = P(`westmarchVillager${k}`, `A ${k % 2 ? 'woman' : 'man'} of Westmarch (${(k >> 1) + 1})`, WEST, () => E.westmarchVillager(k), 'II.1-II.3: something ochre on each, each a head of their own'); return k === 2 ? bald(e, 'the smith, bald and black-bearded (2026-12-28)') : e; }),
  P('westmarchVillager1', 'A woman of Westmarch', WEST, () => E.westmarchVillager(1), 'II.1-II.3: a long brown dress, an apron, a headscarf'),
  P('westmarchChild0', 'A child of Westmarch', WEST, () => E.westmarchChild(0), 'II.1: chases the pig down the lane'),
  ...[1, 2, 3].map(k => P(`westmarchChild${k}`, `A child of Westmarch (${k + 1})`, WEST, () => E.westmarchChild(k), 'II.1-II.3')),
  P('direRaider0', 'A raider of the Dire Horde', DIRE, () => E.direRaider(0), 'II.1-II.2: leather and fur, the wolf hood, the game\'s iron axe'),
  ...[2, 4, 6, 8, E.HORDE_LEADER].map(k => { const e = P(`direRaider${k}`, k === E.HORDE_LEADER ? 'The leader of the Dire Horde' : `A raider of the Dire Horde (${(k >> 1) + 1})`, DIRE, () => E.direRaider(k), k === E.HORDE_LEADER ? 'II.1: the white wolf\'s hood, a long red beard' : 'II.1-II.2'); return k === 4 ? bald(e, 'one of the Horde\'s bare-headed men (2026-12-28)') : e; }),
  { ...P('direRaider1', 'A Dire Horde torch-bearer', DIRE, () => E.direRaider(1), 'II.1-II.2: the game\'s torch, carried upright; its flame is the clip\'s'), items: f => hold(f, `${import.meta.env?.BASE_URL ?? '/'}assets/blocks/torch.png`, { length: .62, name: 'torch', upright: true, metal: false }) },
  // ---- the realms
  FROM2('lucian', LU, 'III.3 and IV.1'),
  FROM2('corin', LU, 'III.3: leads Luvale\'s shield wall'),
  FROM2('luShield0', LU, 'Luvale\'s shield wall at Reedford'),
  FROM2('sorrelSoldier0', REALM, 'Sorrel\'s men at Reedford and on the bluff'),
  P('sorin', 'Sorin of Sorrel', REALM, E.sorin, 'IV.1: young, among the lords (宋襄公; he leads Sorrel in episode 4)'),
  bald(P('westmarchDuke', 'The Duke of Westmarch', REALM, E.westmarchDuke, 'III and IV.1: "crisp new armour forged in his rebuilt capital"; ochre and cream, a great black beard'), 'a bald head and a great black beard: the lords on the bluff are told apart by their heads (2026-12-28)'),
  P('westmarchGuard0', 'A guard of Westmarch', REALM, () => E.realmGuard('westmarch', 0), 'Westmarch\'s shield wall at Reedford (III.2), its guards on the bluff'),
  // ---- Jin (episode 1's)
  R('george', 'George of Jin', JIN, C.george, 'episode 1\'s: white hair and beard, purple robe under gold-checker armour, red cape, his staff (III.1, IV.1)'),
  bald(R('tusker', 'Tusker-Khan of Jin', JIN, C.tusker, 'episode 1\'s towering piglin: leather and gold plate, golden tusks, his scar; the game\'s golden axe (III.1-III.2, IV.1)'), "the game's piglin has no hair: episode 1's Tusker-Khan, bare-headed as the game draws him"),
  { ...R('piglinBrute0', 'A piglin axeman of Jin', JIN, () => strip(C.piglinBrute(0), KIT_PROPS), 'the alliance-rush test\'s piglin in Jin\'s line (III.1-III.3): episode 1\'s piglin brute, the game\'s golden axe held under the guard; four hoglins paw the ground in the line\'s gaps'), items: f => axeIn(f, { length: 1.0, hand: 'R' }), bald: "the game's piglin has no hair: episode 1's piglin brute, bare-headed as the game has him" },
  // ---- Chu (episode 1's)
  R('vira', 'Spymaster Vira of Chu', CHU, () => strip(C.vira(), ['potion']), 'episode 1\'s: the deep-green robe with its teal stripe, her painted face, her staff (III.1-III.5)'),
  { ...R('chuSwordsman0', 'A swordsman of Chu', CHU, () => strip(C.bogBoatman(0), KIT_PROPS), 'episode 1\'s bog boatman re-armed as the alliance-rush test arms him: the game\'s iron sword, Chu\'s teal board (review R13)'),
    items: async f => { await hold(f, 'iron_sword', { length: 1, name: 'sword' }); E2.realmShield(f, E.CHU_BOARD); } },
  { ...R('chuThrower0', 'A thrower of Chu', CHU, () => { const f = strip(C.bogAssassin(), KIT_PROPS); W.sash(f, '#2a8a86'); W.wristWraps(f, '#2a8a86'); return f; }, 'episode 1\'s bog assassin with the game\'s lingering potion of poison, thrown overarm in III.2 (review R13)'),
    items: f => hold(f, 'lingering_potion_of_poison', { length: .32, name: 'potion', metal: false }) },
  { ...P('chuShaman0', 'A masked shaman of Chu', CHU, () => RC.chuShaman(0), 'the magic-vfx test\'s shaman along the levee\'s crest (III.1-III.2): a hooded plum robe with a vermilion edge, a bone mask, eyes that glow; an archer of the archery kit, the game\'s bow'), own: true, archer: { quiver: false, fists: false } },
  R('chuAssassin0', 'Vira\'s bog assassin', CHU, C.bogAssassin, 'her attendant in the alliance-rush test\'s order (III.1, III.3): episode 1\'s bog assassin, the visor and the game\'s dagger'),
  R('chuArcher0', 'Vira\'s bog archer', CHU, () => C.bogArcher(0), 'her other attendant (III.1, III.3): episode 1\'s bog archer, the game\'s bow'),
  // ---- beasts (CONTINUITY.md 1.4)
  FROM2('warhorse', BEASTS, 'Haldor\'s and Qi\'s heavy cavalry'),
  FROM2('horse', BEASTS, 'Bors\'s, the couriers\', Westmarch\'s riders\''),
  P('whiteHorse', 'George\'s white horse', BEASTS, () => createRideHorse({ name: 'whiteHorse', coat: 'white', size: 1.68 }), 'episode 1\'s: the game\'s horse, white, at 1.68 (III.1)'),
  P('tuskerHoglin', 'Tusker-Khan\'s great hoglin', BEASTS, () => stood(createRideBeast({ kind: 'hoglin', name: 'tuskerHoglin', size: 1.25 })), 'episode 1\'s: the game\'s hoglin at 1.25 (III.1: "Hold my hoglin, George")'),
  P('jinHoglin', 'A hoglin of Jin\'s line', BEASTS, () => stood(createRideBeast({ kind: 'hoglin', name: 'jinHoglin', size: 1.25 })), 'the alliance-rush test\'s hoglins (III.1-III.4): the game\'s hoglin at 1.25, four pawing the ground in Jin\'s line, one Tusker-Khan\'s'),
  { ...P('chuDragon', 'Chu\'s dragon', BEASTS, dragonStood, 'the alliance-rush test\'s dragon (III.1-III.5): the game\'s ender dragon, black with purple eyes, as big as a house (23 m wing to wing at 1.4); it wades out of the mist behind the boats, roars at Vira\'s order, breathes along the line and is brought down by Qi\'s arrows'), own: true },
  FROM2('donkey', BEASTS, 'II.3: the convoy\'s, its chests full of seed grain'),
  FROM2('llama', BEASTS, 'II.3: the convoy\'s'),
  P('pig', 'The pig of Westmarch', BEASTS, () => stood(createRideBeast({ kind: 'pig', name: 'pig', size: 1, saddle: false })), 'II.1: the game\'s pig, chased down the lane'),
];

/** A close soldier of the battle of Yan, one man of his kind (clip 5 round 02, Gemini M-01): episode 2's copy by its number, so each has his own designed
 *  face (episode 2's ep2Face finds a copy by a trailing number: the entry `raiderVindicatorAct` had none, so no acting face was made, and every Qi rider was
 *  qiCavalry0). The game's vindicator wears the face as the game's illagers do, the heavy brow low over both eyes and the mouth below the game's nose, as
 *  episode 2 lays out its raiderChief (episode 2's files are not edited: the layout is put on the design before the figure is dressed). Not on the cast page:
 *  its raiderVindicator0 and qiCavalry0 are their kind's look. */
const VIND_FACE = l => ({ browThick: .5, browW: Math.max(l.browW ?? 2, 3.8), eyeDX: 2, eyeW: 2, eyeY: .63, nose: false, mouthY: .86, mouthScale: 2.3 });
const LAID = new WeakSet();
// ---- THE PAGE'S LIST (2026-12-21: the episode ends at Suncrown Bluff, clips 0-25): clips 26-33 (the soft court, Galen's deathbed, the war rooms) are cut and kept only as the source of episode 4's flashes, but episode 4 still
// builds some of these cards by their ids (haldorOld in its clip 43, yorick and slythe in its hall), so the entries stay in CAST; the page shows only what a clip of this episode still has.
export const PAGE_OUT = new Set(['yorick', 'slythe', 'kaelen', 'kaelenPumpkin', 'palaceMaid', 'qiNoble0', 'jasper', 'galenOld', 'haldorOld', 'borsOld']);
export const PAGE_CAST = CAST.filter(e => !PAGE_OUT.has(e.id));

export async function buildClose(id, k) {
  const base = CAST.find(e => e.id === id); if (!base) throw new Error(`buildClose: no cast entry ${id}`);
  if (id === 'raiderVindicatorAct') {
    const name = `raiderVindicator${k}`, shape = E2.ep2Face(name); if (shape && !LAID.has(shape)) { Object.assign(shape, VIND_FACE(shape)); LAID.add(shape); }
    return (await buildEntry2({ ...base, make: () => E2.gameMob('vindicator', { name, tall: .9, acts: true, extras: f => { f.props.axe = C.axe(f.handR); } }) })).figure;
  }
  if (id === 'qiCavalry0') return (await buildEntry2({ ...base, make: () => E2.qiCavalry(k) })).figure;
  // (clip 6 round 02, the Opus critic's M-01: a close archer or swordsman is his own man too, episode 2's seeded maker by his number)
  if (id === 'qiArcher0') return (await buildEntry2({ ...base, make: () => E2.qiArcher(k) })).figure;
  if (id === 'qiSwordsman0') return (await buildEntry2({ ...base, make: () => E2.qiSwordsman(k) })).figure;
  return (await buildEntry(base)).figure;
}
/** Build one entry as the film builds it: made, armed with the game's items, dressed (its acting face and surfaces),
 *  then a second look put on. Returns { figure, faceDesign }. */
export async function buildEntry(entry) {
  if (entry.ep2) return buildEntry2(entry);
  const figure = await entry.make();
  if (entry.own) { if (entry.archer) archerOf(figure, entry.archer); return { figure, faceDesign: [] }; }   // (a figure of a test's own design: dressed and surfaced as the test dresses it)
  await gameItems(figure);
  await entry.items?.(figure);
  const faceDesign = entry.returning ? dressFigure(figure) : entry.aged ? E.dressAged(figure, entry.aged) : entry.ep2dress ? E2.dressEp2(figure) : E.dressEp3(figure);
  await entry.after?.(figure);
  return { figure, faceDesign };
}
