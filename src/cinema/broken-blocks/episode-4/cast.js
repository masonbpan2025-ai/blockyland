// Episode 4 of The Age of Broken Blocks, "The Exiled Hegemon": the figures the episode adds, and how it dresses them
// (CONTINUITY.md section 1). Built on the series' cast kit (brokenCastGemini4.js `person` and its pieces) as episodes 2
// and 3's were, armoured with the character-surface pieces (cineFigureSurface.js; episode 2's armour.js where a plate is
// copper or bronze, so it shades as metal of its own colour), armed with the game's items, and given acting faces
// designed for each person (cineFaceAct.js faceFor), apart from every face of episodes 1, 2 and 3.
// The figures episodes 1-3 already have are theirs, built and dressed by their own calls (castIndex.js); this file adds:
//   - Caspian twice, one face in two dresses (the exile of II, the Duke of Jin of III-V, his hair and beard gone white);
//   - Duke Sorin of Sorrel older (episode 3's `sorin` and his face, the years put in) with the game's book;
//   - the new people the story names, and one of each kind of the crowds (Haldor's sons, Livia's assassins, the allies'
//     riders): the crowds are copies of these by index, each with its own face;
//   - Jin's, Chu's and Qin's horses (the game's horse; Jin's in the game's copper horse armour's colours, Qin's in its
//     iron's, through episode 2's barding).
import * as C from '../../brokenCastGemini4.js';
import { part, paintedFace, glowBox } from '../../ironFigure.js';
import { replacePaintedFace, auditFaceDesign, faceFor, faceSignature, faceDistance, skinToneOf, FRINGES, VARIETY_RULES } from '../../cineFaceAct.js';
import { surfaceFigure, hairOnBox, helmet, pauldrons, cuffs, breastplate, belt as surfaceBelt, hood as surfaceHood, plate, circlet, skyOn, KINDS } from '../../cineFigureSurface.js';
import { carryAsDesigned, canAct, episodeFace, irisFor, lumaOf, FACE_SETUPS, LATE_SETUPS } from '../episode-1/brokenDressGemini4.js';
import { createRideHorse } from '../../cineRide.js';
import * as E2 from '../episode-2/cast.js';
import { giltHelmet, giltPauldrons, giltBreastplate } from '../episode-2/armour.js';
import { BARDING, bardingFor } from '../episode-2/barding.js';
import * as E3 from '../episode-3/cast.js';

const K = C.CAST_KIT, { person, cape, compose } = K, S = K.SKIN;

// ------------------------------------------------------------------ the realms' colours
/** Jin (晋): episode 1's rust red (its jinWarden's robe), iron, and the copper of its battlements. */
export const JIN = { rust: '#6a281e', deep: '#4a1a12', iron: '#5c6068', ironMid: '#7a7e86', copper: '#b87240', gold: '#d8a83a', cape: '#8a2a1e' };
/** Jin's board: rust red planks, a copper rim. */
export const JIN_BOARD = { plankColor: JIN.rust, plankDark: JIN.deep, trimColor: JIN.copper, rimEdgeColor: '#5a3a24' };
/** Chu (楚): episode 1's deep green and teal (Vira's robe and its stripe), gold for its king. */
export const CHU = { green: '#1c3e2c', teal: '#1c886c', emerald: '#17603a', gold: '#d8b040' };
/** Qin (秦): episode 1's Redstone Legion, blackstone and redstone. */
export const QIN = { char: '#2c282a', stone: '#3a3638', red: '#8e1814', iron: '#6e7278' };
/** Cinderfen (蔡), new: ash grey and copper-orange. */
export const CINDERFEN = { main: '#8a8682', deep: '#55514e', trim: '#d2702a' };
/** Sorrel's board (episode 2's SORREL_SHIELD, rebuilt from its colours: episode 2 does not export it). */
export const SORREL_BOARD = { plankColor: E2.SORREL.rust, plankDark: E2.SORREL.deep, trimColor: E2.SORREL.cream, rimEdgeColor: '#5a4a3a' };
const QI_BOARD = { plankColor: E2.QI.azure, plankDark: E2.QI.deep, trimColor: E2.QI.gold, rimEdgeColor: '#8a6a1a' };

// ------------------------------------------------------------------ painters (episode 2's: clean flat colour)
const flat = c => g => g.r(0, 0, 1, 1, c);
const band = (c, y, h) => g => g.r(0, y, 1, h, c);
const hem = (c, h = .08) => g => g.r(0, 1 - h, 1, h, c);
const tabard = (c, trim) => g => { g.r(.22, 0, .56, 1, c); g.r(.22, 0, .05, 1, trim); g.r(.73, 0, .05, 1, trim); g.r(.22, .9, .56, .1, trim); };
const lapels = (trim, inner) => g => { if (inner) g.r(.36, 0, .28, .6, inner); for (let i = 0; i < 10; i++) { const u = i / 9; g.r(.12 + u * .3, u * .6, .1, .07, trim); g.r(.78 - u * .3, u * .6, .1, .07, trim); } };
const jerkin = (c, edge) => g => { g.r(.14, 0, .72, .62, c); g.r(.14, .58, .72, .04, edge); g.r(.47, 0, .06, .58, edge); };
function shade(c, k) { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); }
const furPaint = (c, edge) => g => { g.r(0, 0, 1, 1, c); g.r(0, .55, 1, .2, shade(c, .84)); if (edge) g.r(0, .75, 1, .25, edge); };
const nth = (k, list) => list[((k % list.length) + list.length) % list.length];
const SKINS = [S.light, S.villager, '#c48a66', S.dark, '#d2a48c', S.olive];
const HAIRS = ['#2a1a12', '#4a3020', '#141414', '#6a4628', '#3a2414', '#1e1816'];

// ------------------------------------------------------------------ pieces
/** The top of the shoulders on a figure's chest bone (nothing fixed to the chest rises into the space the head turns
 *  in: film/README.md general guideline 8). */
const shoulderLine = f => { const To = f.spec.torso; return To.size[1] * (1 - (To.waist ?? .35)); };
/** A mantle on the shoulders, its top 4 cm under the shoulder line (episodes 2 and 3's). */
function mantle(f, paint, { w, h = .14, d } = {}) {
  const [tw, , td] = f.spec.torso.size, top = shoulderLine(f) - .04, W = w ?? tw + .06, D = d ?? td + .12;
  return part(f.chest, [W, h, D], [0, top - h / 2, 0], { all: paint });
}
/** A cape hung behind a breastplate (episodes 2 and 3's capeOver). */
function capeOver(f, c, o = {}) { const g = cape(f, c, { ragged: false, ...o }); g.position.z = .225; return g; }
/** A horsehair crest of a colour on a helmet (episodes 2 and 3's crestOf); tall: Zoltan's, twice as high. */
function crestOf(f, colour, { tall = 1 } = {}) {
  const h = f.props.helmet; if (!h) return;
  const [, hh, hd] = f.spec.head.size, off = .035, H = .09 * tall;
  h.getObjectByName('helmet crest')?.removeFromParent();
  plate(h, [.085, H, hd + 2 * off + .03], [0, hh + off + H / 2, 0], { kind: 'cloth', colour, name: 'helmet crest', bevel: .01 });
}
/** A plain cloth cap of the kit (a court cap, a farmer's). */
const clothCap = (f, c, b) => { f.props.cap = K.flatCap(f.head, c, b ?? shade(c, .8), { gem: false }); return f.props.cap; };
/** Jin's plate: dark iron with copper on its rims and bosses (episode 2's gilt pieces: the copper shades as warm metal,
 *  the iron as steel; one material on a crowd's copies, mat 'steel'). */
function jinPlate(f, { helm = false, seed = 41, mat = 'steel' } = {}) {
  const o = { base: JIN.iron, mid: JIN.ironMid, plateC: JIN.copper, mat };
  giltBreastplate(f, { ...o, seed }); giltPauldrons(f, { ...o, seed: seed + 2 }); cuffs(f, { colour: JIN.iron, band: JIN.copper, seed: seed + 4 });
  if (helm) giltHelmet(f, { ...o, seed: seed + 6, relief: true });
  clearNeck(f);
}
/** The breastplate kept clear of the head's turn (cineBodies.js neckClashes, film/README.md guideline 8): the kit's
 *  collar (a box round the neck at the shoulder line, which a head turned 60 degrees and nodded passes 2.7 cm into) taken
 *  off, and the shell's top brought down 2.5 cm (the head's corners passed 2 cm into it). */
function clearNeck(f) {
  const g = f.chest?.getObjectByName('breastplate'); if (!g) return f;
  for (const o of [...g.children]) {
    if (o.name === 'collar') o.removeFromParent();
    else if (o.name === 'breast shell') { const h = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox), H = h.max.y - h.min.y; o.scale.y = (H - .025) / H; o.position.y -= .0125; }
  }
  return f;
}
/** A small gold hairpin on the back of the head, a bar laid along the hair (its inner face 5 mm into the head's box, so it
 *  is held by the hair and never floats). Livia's, Jessamine's. */
function hairpin(f, { y = .1, x = .04, colour = '#d8b040' } = {}) {
  const [, hh, hd] = f.spec.head.size;
  const g = plate(f.head, [.2, .03, .03], [x, hh - y, hd / 2 + .01], { kind: 'gold', colour, name: 'hairpin', bevel: .006 });
  g.userData.worn = true; f.props.hairpin = g; return g;
}
/** Hair worn up (Jessamine: "dark hair up with a pin"): a knot of the hair's colour on the crown, toward the back,
 *  standing on the head's top (its foot 1 cm into it), a gold pin through it. */
function hairKnot(f, colour) {
  const [hw, hh, hd] = f.spec.head.size, s = [hw * .44, .14, hd * .4], y = hh - .01 + s[1] / 2;
  const knot = plate(f.head, s, [0, y, hd * .16], { kind: 'hair', colour, name: 'hair knot', bevel: .02 });
  knot.userData.worn = true; f.props.hairKnot = knot;
  const pin = plate(f.head, [hw * .62, .026, .026], [0, y + .01, hd * .16], { kind: 'gold', colour: '#e0b838', name: 'hairpin', bevel: .006 });
  pin.userData.worn = true; f.props.hairpin = pin;
  return knot;
}
/** Episode 1's crown on the head (brokenCastGemini4.js crown), on the head's top. */
function crownOn(f, o) { const [, hh] = f.spec.head.size; f.props.crown = C.crown(f.head, hh, o); return f.props.crown; }
/** A crown's green gems (Cyrus: "a crown with green gems"): three small gem plates on its band's front, 3 mm proud. */
function greenGems(f) {
  const g = f.props.crown; if (!g) return;
  const w = .54;
  for (const x of [-.15, .15]) plate(g, [.06, .06, .014], [x, .07, -w / 2 - .01], { kind: 'cloth', colour: '#1f9a4a', name: 'crown gem', bevel: .004 });
  // the middle stone: Vira's hat stone (episode 1's vira(): a grey setting, a glowing green stone 0x4ae84a at 1.5)
  plate(g, [.09, .09, .014], [0, .07, -w / 2 - .01], { kind: 'cloth', colour: '#484250', name: 'crown setting', bevel: .004 });
  glowBox(g, [.06, .06, .02], [0, .07, -w / 2 - .025], 0x4ae84a, 1.5);
}

// ------------------------------------------------------------------ the people the story names (CONTINUITY.md 1.2)
/** Caspian (重耳) the exile, about 55 (II): gaunt, weathered, dignified; dark hair and a short beard streaked iron-grey; a
 *  torn slate-and-brown travelling cloak (the kit's ragged cape) over a brown tunic; road-dusted boots. */
export function caspianExile() {
  const BR = '#6a4a30', SL = '#4e5560';
  return person({
    name: 'caspianExile', skin: '#c08c6a', hair: '#4a4642', robe: BR, tall: 1.03, wide: .46,
    front: compose(flat(BR), band('#3a2a1a', .62, .06)), side: flat(BR), back: flat(BR),
    skirt: [BR, .32, compose(flat(BR), hem(shade(BR, .76), .1))], legs: '#4a3a2c', boot: '#7a6a58', bootBand: .3, sleeve: BR,
    face: { iris: '#4a3a1a', brow: '#4a4642', beard: '#5e5a56' },
    extras: f => { mantle(f, flat(SL), { h: .12 }); cape(f, SL, { len: 1.1, ragged: true, trim: BR }); },
  });
}
/** Caspian (晋文公), Duke of Jin (III-V), about 62: the exile's face, his hair and beard mostly white; Jin's rust-red robe
 *  under iron plate trimmed with copper, a red cape, a plain gold circlet; the game's iron sword carried at rest. */
export function caspian() {
  return person({
    name: 'caspian', skin: '#c08c6a', hair: '#d8d4cc', robe: JIN.rust, tall: 1.03, wide: .5,
    front: compose(flat(JIN.rust), lapels(JIN.gold, JIN.deep), band(JIN.gold, .62, .06)), side: flat(JIN.rust), back: flat(JIN.rust),
    skirt: [JIN.rust, .32, compose(flat(JIN.rust), hem(JIN.gold, .12))], legs: '#3a2620', boot: '#3a2618', sleeve: JIN.rust, cuff: JIN.gold,
    face: { iris: '#4a3a1a', brow: '#d0ccc4', beard: '#e2ded6' },
    extras: f => { jinPlate(f, { seed: 101, mat: 'own' }); circlet(f, { colour: '#e0b040', gem: null, seed: 107 }); capeOver(f, JIN.cape, { len: 1.08, trim: JIN.gold }); E2.kitSword(f); },
  });
}
/** Uncle Hugh (狐偃), about 60: lean, sharp-eyed; silver-streaked hair and a goatee; amber and charcoal robes; a fox-fur
 *  mantle (orange-red, its white edge) under the shoulder line. */
export function hugh() {
  const CH = '#2e2c2e', AM = '#b8782a';
  return person({
    name: 'hugh', skin: '#c89a7a', hair: '#6a6662', robe: CH, tall: 1.0, wide: .44,
    front: compose(flat(CH), lapels(AM, '#3e3a38'), band(AM, .62, .06)), side: flat(CH), back: flat(CH),
    skirt: [CH, .34, compose(flat(CH), hem(AM, .12))], legs: '#2a2826', boot: '#3a2a1e', sleeve: AM, cuff: CH,
    face: { iris: '#5a4a1a', brow: '#6a6662', goatee: '#a8a49e' },
    extras: f => { mantle(f, furPaint('#c8602a', '#ece6da'), { h: .14 }); },
  });
}
/** General Xavier (先轸), about 45, broad: iron plate trimmed with copper over Jin's rust red, a crested helmet with a
 *  rust-red crest; the game's iron sword and Jin's board. */
export function xavier() {
  return person({
    name: 'xavier', skin: '#b4805e', hair: '#2a1c14', robe: JIN.rust, tall: 1.05, wide: .6,
    front: compose(flat(JIN.rust), tabard(JIN.deep, JIN.copper)), side: flat(JIN.rust), back: flat(JIN.rust),
    skirt: [JIN.rust, .3, compose(flat(JIN.rust), hem(JIN.copper, .1))], legs: '#3a2620', boot: '#2a1e16', sleeve: JIN.deep,
    face: { iris: '#3a5a2a', brow: '#2a1c14' },
    extras: f => { jinPlate(f, { helm: true, seed: 111, mat: 'own' }); crestOf(f, '#8a2a1e'); E2.kitSword(f); E2.realmShield(f, JIN_BOARD); },
  });
}
/** Jorah (介子推), about 40, lean: plain brown and undyed travelling clothes. */
export function jorah() {
  const UN = '#cfc2a6', BR = '#7a5a3a';
  return person({
    name: 'jorah', skin: '#c89470', hair: '#3a2a1c', robe: UN, tall: 1.0, wide: .46,
    front: compose(flat(UN), jerkin(BR, '#5a4028')), side: flat(BR), back: flat(BR),
    skirt: [BR, .3, compose(flat(BR), hem('#5a4028', .1))], legs: '#5a4a38', boot: '#4a3a2a', bootBand: .3, sleeve: UN,
    face: { iris: '#4a3a1a', brow: '#3a2a1c' },
  });
}
/** Lady Livia (骊姬), about 30, cold and beautiful: deep crimson and black silk; dark hair; a small gold pin. */
export function livia() {
  const CR = '#7a1424', BK = '#1a1218';
  return person({
    name: 'livia', skin: '#dcb4a0', hair: '#1a1210', robe: CR, tall: .95, wide: .42,
    front: compose(flat(CR), lapels(BK, '#5a0e1a'), band('#c8a040', .62, .04)), side: flat(CR), back: flat(CR),
    skirt: [CR, .4, compose(flat(CR), hem(BK, .14))], legs: CR, boot: '#1a1214', sleeve: BK, cuff: CR,
    face: { iris: '#3a2a14', brow: '#1a1210', lashes: true, lip: '#5a0a14' },
    extras: f => { hairpin(f); },
  });
}
/** The old Duke of Jin (晋献公), about 70: a grey beard; Jin's rust red and gold; episode 1's crown (gold, its red
 *  insets; no gem). */
export function jinOldDuke() {
  return person({
    name: 'jinOldDuke', skin: '#c49a80', hair: '#6e6a66', robe: JIN.rust, tall: .98, wide: .5,
    front: compose(flat(JIN.rust), lapels(JIN.gold, JIN.deep), band(JIN.gold, .6, .07)), side: flat(JIN.rust), back: compose(flat(JIN.rust), band(JIN.gold, .6, .07)),
    skirt: [JIN.rust, .36, compose(flat(JIN.rust), hem(JIN.gold, .14))], legs: JIN.deep, boot: '#2a1810', sleeve: JIN.rust, cuff: JIN.gold,
    face: { iris: '#3a3a2a', brow: '#6e6a66', beard: '#bcb8b0' },
    extras: f => { mantle(f, flat(JIN.gold), { h: .1 }); crownOn(f, { gem: false }); cape(f, JIN.deep, { len: 1.12, ragged: false, trim: JIN.gold }); },
  });
}
/** One of Livia's assassins (II.1), a template: a black hood, dark leather; the game's iron sword. */
export function jinAssassin(k = 0) {
  const L = nth(k, ['#2e2620', '#262220', '#33291f']);
  return person({
    name: `jinAssassin${k}`, skin: nth(k, [S.villager, '#c48a66', S.dark]), hair: nth(k, ['#141210', '#2a1a12']), robe: L, tall: nth(k, [1.01, .98, 1.04]), wide: .48,
    front: compose(flat(L), band('#1a1614', .6, .06)), side: flat(L), back: flat(L),
    skirt: [L, .3, compose(flat(L), hem('#1a1614', .1))], legs: '#1e1a18', boot: '#141210', bootBand: .4, sleeve: L,
    face: { iris: nth(k, ['#3a3a2a', '#4a3a1a', '#2a4a3a']), brow: '#141210' },
    extras: f => { surfaceHood(f, '#1c1c20', { edge: '#2a2a30', seed: 131 + k }); E2.kitSword(f); },
  });
}
/** Lady Jessamine (齐姜), about 30, sharp-witted and elegant: Qi's azure and gold; dark hair up with a pin. */
export function jessamine() {
  const Q = E2.QI;
  return person({
    name: 'jessamine', skin: '#dab49c', hair: '#241812', robe: Q.azure, tall: .94, wide: .42,
    front: compose(flat(Q.azure), lapels(Q.gold, Q.cream), band(Q.gold, .62, .04)), side: flat(Q.azure), back: flat(Q.azure),
    skirt: [Q.azure, .4, compose(flat(Q.azure), hem(Q.gold, .12))], legs: Q.azure, boot: '#2a2238', sleeve: Q.azure, cuff: Q.gold,
    face: { iris: '#2a4a6a', brow: '#241812', lashes: true, lip: '#6a1a24' },
    extras: f => { hairKnot(f, '#241812'); },
  });
}
/** One of Haldor's sons (I.1; one is Qi's new duke in V.1), a template: Qi's azure with gold trim, the kit's sword. */
export function qiPrince(k = 0) {
  const Q = E2.QI, R = nth(k, [Q.azure, '#3470d0', '#2458b4']);
  return person({
    name: `qiPrince${k}`, skin: nth(k + 4, SKINS), hair: nth(k + 2, HAIRS), robe: R, tall: nth(k, [1.02, .99, 1.04, 1.0, .97]), wide: .48,
    front: compose(flat(R), lapels(Q.gold, Q.deep), band(Q.gold, .62, .05)), side: flat(R), back: flat(R),
    skirt: [R, .3, compose(flat(R), hem(Q.gold, .12))], legs: Q.deep, boot: '#2a1e16', sleeve: R, cuff: Q.gold,
    face: { iris: nth(k, ['#2a5a8a', '#4a3a1a', '#2e6a4a', '#3a3a7a', '#5a4a1a']), brow: nth(k + 2, HAIRS) },
    extras: f => { surfaceBelt(f, { colour: '#3a2a1a', buckle: Q.gold, seed: 141 + k }); E2.kitSword(f); },
  });
}
/** Prince Zane of Qi (公子昭, later 齐孝公), about 19, Haldor's heir (I.1b, B-06): Qi's azure with cream lapels and a gold
 *  band, the youngest and slightest of Haldor's sons, his own face (a skin and a hair no son of I.1 has); no sword (he comes
 *  as Sorrel's ward); the dented buckle is handed to him in I.1b. */
export function zane() {
  const Q = E2.QI;
  return person({
    name: 'zane', skin: '#dcb08e', hair: '#4a3020', robe: Q.azure, tall: .95, wide: .44,
    front: compose(flat(Q.azure), lapels(Q.cream, Q.gold), band(Q.gold, .62, .05)), side: flat(Q.azure), back: flat(Q.azure),
    skirt: [Q.azure, .3, compose(flat(Q.azure), hem(Q.gold, .14))], legs: Q.deep, boot: '#2a1e16', sleeve: Q.azure, cuff: Q.cream,
    face: { iris: '#3a6a7a', brow: '#4a3020' },
    extras: f => { surfaceBelt(f, { colour: '#3a2a1a', buckle: Q.gold, seed: 151 }); },
  });
}
/** The Duke of Cairnhold (曹共公), about 35, petty and giggly: Cairnhold's black and silver (episode 3's), a court cap. */
export function cairnholdDuke() {
  const R = E3.CAIRNHOLD;
  return person({
    name: 'cairnholdDuke', skin: '#d8ae92', hair: '#2a2420', robe: R.main, tall: .96, wide: .56,
    front: compose(flat(R.main), lapels(R.trim, R.deep), band(R.trim, .6, .06)), side: flat(R.main), back: flat(R.main),
    skirt: [R.main, .3, compose(flat(R.main), hem(R.trim, .12))], legs: R.deep, boot: '#1e1a18', sleeve: R.main, cuff: R.trim,
    face: { iris: '#5a4a2a', brow: '#2a2420' },
    extras: f => { clothCap(f, R.deep, R.trim); },
  });
}
/** King Cyrus of Chu (楚成王), about 45, imposing. **Dressed after episode 1's Vira, Chu's ruler then** (the user,
 *  2026-12-18, B-04: "for consistency, design King of Chu to have some similarity with Vira in episode 1"): her bog-green
 *  robe with its teal stripe down the front and her dark belt with its gold buckle, her purple sleeves and broad purple
 *  shoulder mantle, her bright green eyes, and her hat's glowing green stone set in the front of his crown (episode 1's
 *  crown, two more green stones beside it); a cape of her skirt's green. A king's own: the crown, a full dark beard, and
 *  his size. */
export const VIRA = { robe: '#1c3e2c', skirt: '#183626', stripe: '#1c886c', purple: '#4c206c', cuff: '#3a1656', belt: '#2a1a14', buckle: '#c8a440', eye: '#32ec54', stone: 0x4ae84a, staffGem: 0x3ee8c8, staffWood: '#3e2c1a' };
export function cyrus() {
  const V = VIRA, { worn, belt } = K, stripe = g => g.r(.42, 0, .16, 1, V.stripe);
  return person({
    name: 'cyrus', skin: '#b07c5a', hair: '#1e1610', robe: V.robe, tall: 1.06, wide: .58,
    front: compose(worn(V.robe, 2), stripe, belt(V.belt, V.buckle, .64)), side: worn(V.robe, 3), back: worn(V.robe, 4),
    skirt: [V.skirt, .36, compose(worn(V.skirt, 8), stripe)], legs: V.skirt, boot: '#2a2418', sleeve: V.purple, cuff: V.cuff,
    face: { iris: V.eye, brow: '#1e1610', beard: '#1e1610' },
    extras: f => {
      mantle(f, worn(V.purple, 13, .12), { h: .2 });
      crownOn(f, { gem: false }); greenGems(f);
      cape(f, V.skirt, { len: 1.15, ragged: false, trim: V.stripe });
      // Vira's staff, the heirloom of her house (the user, 2026-12-18, B-05: "King of Chu should hold Vira's sceptre ... since he
      // is the descendent of Vira"): episode 1's own kit staff in her colours, in the LEFT fist as she held it, so the right
      // stays free for the banquet's cup (II.3); carried upright beside the face by carryAsDesigned, as hers was
      f.props.staff = C.staff(f.handL, V.staffGem, V.staffWood);
    },
  });
}
/** Marshal Zoltan of Chu (子玉), about 40, arrogant: dark bronze and moss-green plate (breastplate, pauldrons, cuffs,
 *  helmet) with a tall dark crest over Chu's green; the game's iron sword and Chu's teal board (episode 3's CHU_BOARD). */
export function zoltan() {
  const BZ = '#5e4424', MS = '#4e5a2c', BL = '#8a6a3a';
  return person({
    name: 'zoltan', skin: '#c49272', hair: '#1a1410', robe: CHU.green, tall: 1.04, wide: .54,
    front: compose(flat(CHU.green), tabard(CHU.green, CHU.teal)), side: flat(CHU.green), back: flat(CHU.green),
    skirt: [CHU.green, .3, compose(flat(CHU.green), hem(CHU.teal, .1))], legs: '#1e2a22', boot: '#2a1e16', sleeve: CHU.green,
    face: { iris: '#3a2a14', brow: '#1a1410' },
    extras: f => {
      const o = { base: MS, mid: BZ, plateC: BL, mat: 'own' };
      giltBreastplate(f, { ...o, seed: 151 }); clearNeck(f); giltPauldrons(f, { ...o, seed: 153 }); cuffs(f, { colour: BZ, band: BL, kind: 'gold', seed: 155 });
      giltHelmet(f, { ...o, seed: 157, relief: true }); crestOf(f, '#2a2a30', { tall: 2.2 });
      capeOver(f, CHU.green, { len: 1.06, trim: CHU.teal }); E2.kitSword(f); E2.realmShield(f, E3.CHU_BOARD);
    },
  });
}
/** Duke Magnus of Qin (秦穆公), about 55, powerful: blackstone-and-redstone armour in the Redstone Legion's style (episode
 *  1's spiked pauldrons in its iron with red trim, a blackstone breastplate with a redstone boss), a crimson cloak, an
 *  iron crown with episode 1's red insets; the pillager's grey skin of Qin's people (episode 1's), hair and a full beard. */
export function magnus() {
  return person({
    name: 'magnus', skin: S.pillager, hair: '#1e1816', robe: QIN.char, tall: 1.07, wide: .6,
    front: compose(flat(QIN.char), g => { g.r(.16, .16, .68, .08, QIN.red); g.r(.44, .16, .12, .38, QIN.red); }), side: flat('#4c1414'), back: flat(QIN.char),
    skirt: ['#4c1212', .38, compose(flat('#4c1212'), g => { for (let x = 0; x < 1; x += .2) g.r(x + .02, .52, .14, .48, '#260c0c'); })],
    legs: '#1c4c44', boot: '#2a1a10', sleeve: '#3a1414', cuff: QIN.stone,
    face: { iris: '#3a2a1a', brow: '#1e1816', beard: '#2a2220' },
    extras: f => {
      giltBreastplate(f, { base: QIN.char, mid: QIN.stone, plateC: QIN.red, seed: 161, mat: 'own' }); clearNeck(f);
      K.pauldron(f, -1, QIN.iron, { spikes: 2, trim: QIN.red }); K.pauldron(f, 1, QIN.iron, { spikes: 2, trim: QIN.red });
      cape(f, '#8e1814', { len: 1.2, ragged: false, trim: '#4c1414' }); crownOn(f, { c: '#8a8e94', gem: false });
    },
  });
}
/** Commander Milo of Sorrel (子鱼), about 45: steel over Sorrel's rust and cream (episode 2's), a crested helmet, a
 *  moustache; the kit's sword and Sorrel's board. */
export function milo() {
  const R = E2.SORREL;
  return person({
    name: 'milo', skin: '#c8966e', hair: '#4a3424', robe: R.rust, tall: 1.02, wide: .54,
    front: compose(flat(R.rust), tabard(R.cream, R.deep)), side: flat(R.rust), back: flat(R.rust),
    skirt: [R.rust, .3, compose(flat(R.rust), hem(R.cream))], legs: '#3a2a20', boot: '#2a1e16', sleeve: R.deep,
    face: { iris: '#3a5a7a', brow: '#4a3424', moustache: '#4a3424' },
    extras: f => { breastplate(f, { glow: null, seed: 171 }); clearNeck(f); pauldrons(f, { glow: null, seed: 173 }); cuffs(f, { seed: 175 }); helmet(f, { glow: null, seed: 177 }); crestOf(f, R.rust); E2.kitSword(f); E2.realmShield(f, SORREL_BOARD); },
  });
}
/** Prince Dorian (王子带), about 30: violet and gold princely robes, a thin gold circlet, a sneer. */
export function dorian() {
  const VI = '#6a2a8a', GD = '#d8b040';
  return person({
    name: 'dorian', skin: '#d4ac90', hair: '#2a1c16', robe: VI, tall: 1.0, wide: .46,
    front: compose(flat(VI), lapels(GD, '#4a1a6a'), band(GD, .62, .05)), side: flat(VI), back: flat(VI),
    skirt: [VI, .34, compose(flat(VI), hem(GD, .12))], legs: '#3a1a4a', boot: '#2a1a24', sleeve: VI, cuff: GD,
    face: { iris: '#3a3a6a', brow: '#2a1c16' },
    extras: f => { circlet(f, { colour: GD, gem: null, seed: 181 }); cape(f, '#4a1a6a', { len: 1.05, ragged: false, trim: GD }); },
  });
}
/** The farmer of Five-Deer (P, II.2), about 60, grumpy: stubble, a brown and ochre tunic, a straw-coloured cloth cap. */
export function farmer() {
  const BR = '#7a5a36', OC = '#a8802e';
  return person({
    name: 'farmer', skin: '#b88462', hair: '#5a544c', robe: OC, tall: .97, wide: .52,
    front: compose(flat(OC), jerkin(BR, '#4a3420')), side: flat(BR), back: flat(BR),
    skirt: [BR, .3, compose(flat(BR), hem('#4a3420', .1))], legs: '#4a3a2a', boot: '#3a2a1a', bootBand: .35, sleeve: OC,
    face: { iris: '#4a3a1a', brow: '#5a544c' },
    extras: f => { clothCap(f, '#d8c078', '#a8904a'); },
  });
}
/** A farmer of Jin's road (III.1b), by index: the Five-Deer farmer's cut of clothes in other cloths, caps and skins, each with his own face (LATE_COPIES: designed after every other face, so none of them moves). */
export function farmerCopy(k = 0) {
  const BR = nth(k, ['#7a5a36', '#6a4a30', '#845e3a', '#74603e', '#7a4e30']), OC = nth(k, ['#a8802e', '#8e9a4a', '#b06a3a', '#9a8a4a', '#8a7038']);
  return person({
    name: `farmerCopy${k}`, skin: nth(k, ['#b88462', '#c89a76', '#a87654', '#d0a07c', '#9c6a4c']), hair: nth(k, ['#5a544c', '#3a2a20', '#7a6a58', '#2a2018', '#8a7a68']), robe: OC, tall: nth(k, [.97, 1.0, .94, .99, .96]), wide: .52,
    front: compose(flat(OC), jerkin(BR, '#4a3420')), side: flat(BR), back: flat(BR),
    skirt: [BR, .3, compose(flat(BR), hem('#4a3420', .1))], legs: '#4a3a2a', boot: '#3a2a1a', bootBand: .35, sleeve: OC,
    face: { iris: nth(k, ['#4a3a1a', '#2a5a4a', '#3a3a2a', '#5a3a1a', '#2a4a6a']), brow: nth(k, ['#5a544c', '#3a2a20', '#7a6a58', '#2a2018', '#8a7a68']) },
    extras: f => { clothCap(f, nth(k, ['#d8c078', '#c8b068', '#e0cc88', '#b8a460', '#d0b870']), nth(k, ['#a8904a', '#8a7840', '#a89050', '#8a7a3a', '#9a8240'])); },
  });
}
/** A rider of an ally of Chu's at Wallsford (Chalkmere 陈, Cinderfen 蔡), a template: steel over the realm's colours, a
 *  crested helmet, the realm's board and the kit's sword (episode 3's realmGuard, mounted). */
export function realmRider(realm, k = 0) {
  const R = realm === 'cinderfen' ? CINDERFEN : E3.REALMS[realm];
  return person({
    name: `${realm}Rider${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 4, HAIRS), robe: R.main, tall: nth(k, [1.02, .99, 1.04]), wide: .52,
    front: compose(flat(R.main), tabard(R.main, R.trim)), side: flat(R.deep), back: flat(R.deep),
    skirt: [R.main, .3, compose(flat(R.main), hem(R.trim))], legs: '#2e2e34', boot: '#2a1e16', sleeve: R.deep,
    face: { iris: nth(k, ['#4a3a1a', '#2a5a8a', '#2e6a4a']), brow: nth(k + 4, HAIRS) },
    extras: f => {
      breastplate(f, { glow: null, seed: 191 }); clearNeck(f); pauldrons(f, { glow: null, seed: 193 }); cuffs(f, { seed: 195 });
      helmet(f, { glow: null, seed: 197 }); crestOf(f, R === CINDERFEN ? R.trim : R.main); E2.kitSword(f); E2.realmShield(f, E3.boardOf(R));
    },
  });
}

// ------------------------------------------------------------------ beasts (CONTINUITY.md 1.3)
/** The game's horse armour in other colours, through episode 2's barding (barding.js bardingFor: the game's own body and
 *  neck boxes and a small face plate, painted in the armour's colour as the game paints its textures, one thin line at
 *  the hem): episode 2's BARDING colours swapped for this build only (and put back), at a size a hair off 1.68 so its
 *  cache keeps it apart from Qi's gold (1.6806 is cached as '1.681', 1.6816 as '1.682'); then what gildBarding does
 *  (the three meshes take it, the tail out of the plate). */
const COPPER = { shell: '#b66746', plate: '#b66746', enamel: '#7a2018', plain: '#b66746' };   // the game's copper horse armour (#b66746 its main tone; #a55d3f, #d07550 its darker and lighter); Jin's red at the hem
const IRON = { shell: '#a8adb2', plate: '#a8adb2', enamel: QIN.red, plain: '#c3ccd0' };       // the game's iron horse armour (horseBehavior.js 0xc3ccd0; the item's #aaaaaa, a step cooler); Qin's red at the hem
function bardIn(fig, colours, nudge, label) {
  const keep = { ...BARDING }; let made;
  try { Object.assign(BARDING, colours); made = bardingFor((fig.size ?? 1.68) + nudge); } finally { Object.assign(BARDING, keep); }
  made.material.name = `${label} barding`;
  const h = fig.model;
  for (const [mesh, piece] of [[h.armorMesh, 'body'], [h.neckArmorMesh, 'neck'], [h.headArmorMesh, 'head']]) {
    if (!mesh) continue;
    mesh.geometry = made.geometries[piece]; mesh.material = made.material; mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.surface = { kind: 'gold', piece: true, name: `barding ${piece}` };
    skyOn(mesh, KINDS.gold.sky);
  }
  // the tail out of the plate, as gildBarding moves it (barding.js TAIL_OUT .06, TAIL_LONG 1.45)
  if (h.tail && !h.tail.userData.outOfBarding) {
    h.tail.position.z -= .06;
    const dock = h.tail.children.find(o => o.isMesh && o.name === 'tail');
    if (dock) { dock.scale.y = 1.45; dock.position.y = .03 - .26 * 1.45; }
    h.tail.userData.outOfBarding = true;
  }
  fig.userData.barding = label;
  return fig;
}
/** Jin's warhorse: the game's horse, dark bay, in the game's copper horse armour's colours. */
export function jinWarhorse({ name = 'jinWarhorse', size = 1.68 } = {}) {
  const fig = createRideHorse({ name, coat: 'darkbrown', armour: true, size });
  bardIn(fig, COPPER, .0006, 'copper'); fig.userData.armour = 'copper_horse_armor';
  return fig;
}
/** Chu's warhorse: the game's horse, black, no armour. */
export const chuWarhorse = ({ name = 'chuWarhorse', size = 1.68 } = {}) => createRideHorse({ name, coat: 'black', size });
/** Qin's horse: the game's horse, chestnut, in the game's iron horse armour's colours. */
export function qinHorse({ name = 'qinHorse', size = 1.68 } = {}) {
  const fig = createRideHorse({ name, coat: 'chestnut', armour: true, size });
  bardIn(fig, IRON, .0016, 'iron'); fig.userData.armour = 'iron_horse_armor';
  return fig;
}

// ------------------------------------------------------------------ faces (FACIAL_ACTING.md section 2b; episode 3's way)
const HEAD = [.5, .625];
/** Who each named person is (STORY.md; history in its names line): the face is made from it. */
export const SETUPS = {
  caspianExile: { role: 'lord', age: 55, sex: 'm', temperament: 'stern', life: 'field' },    // gaunt, weathered, dignified
  hugh: { role: 'adviser', age: 60, sex: 'm', temperament: 'cunning', life: 'study' },       // dry, shrewd, sharp-eyed
  xavier: { role: 'general', age: 45, sex: 'm', temperament: 'stern', life: 'war' },         // fearless
  jorah: { role: 'common', age: 40, sex: 'm', temperament: 'calm', life: 'field' },          // quiet, loyal
  livia: { role: 'consort', age: 30, sex: 'f', temperament: 'cold', life: 'court' },         // cold, beautiful
  jinOldDuke: { role: 'duke', age: 70, sex: 'm', temperament: 'weary', life: 'court' },
  jessamine: { role: 'lady', age: 30, sex: 'f', temperament: 'calm', life: 'court' },        // sharp-witted, loving
  cairnholdDuke: { role: 'courtier', age: 35, sex: 'm', temperament: 'sly', life: 'court' }, // petty, giggly (not a lord's face)
  cyrus: { role: 'king', age: 45, sex: 'm', temperament: 'proud', life: 'court' },           // grand, shrewd
  zoltan: { role: 'general', age: 40, sex: 'm', temperament: 'haughty', life: 'war' },       // arrogant, hot-tempered
  magnus: { role: 'king', age: 55, sex: 'm', temperament: 'stern', life: 'war' },            // powerful, warm in his voice
  milo: { role: 'captain', age: 45, sex: 'm', temperament: 'wary', life: 'war' },            // desperate, honest
  dorian: { role: 'prince', age: 30, sex: 'm', temperament: 'haughty', life: 'court' },      // sneering rebel
  zane: { role: 'prince', age: 19, sex: 'm', temperament: 'calm', life: 'court' },           // Qi's young heir, earnest, a little overawed (B-06)
  farmer: { role: 'common', age: 60, sex: 'm', temperament: 'grim', life: 'field' },          // grumpy
};
/** The crowds' copies, by index. */
export const COPIES = {
  qiPrince: k => ({ role: 'prince', age: nth(k, [32, 27, 24, 35, 21]), sex: 'm', temperament: nth(k, ['proud', 'haughty', 'eager', 'sly', 'cunning']), life: 'court' }),
  jinAssassin: k => ({ role: 'soldier', age: nth(k, [33, 27, 41]), sex: 'm', temperament: nth(k, ['cold', 'hard', 'sly']), life: 'war' }),
  chalkmereRider: k => ({ role: 'soldier', age: nth(k, [28, 36, 24]), sex: 'm', temperament: nth(k, ['wary', 'grim', 'eager']), life: 'war' }),
  cinderfenRider: k => ({ role: 'soldier', age: nth(k, [31, 25, 39]), sex: 'm', temperament: nth(k, ['hard', 'calm', 'stern']), life: 'war' }),
};
/** The copies designed after every other copy, apart from what is already on the screen, so adding a family moves no face of the clips before it (the farmers of III.1b). */
export const LATE_COPIES = {
  farmerCopy: k => ({ role: 'common', age: nth(k, [58, 41, 66, 35, 52]), sex: 'm', temperament: nth(k, ['eager', 'sly', 'calm', 'proud', 'wary']), life: 'field' }),
};
/** What each figure's kit gives its face: hair on the head, facial hair. */
const FACTS = {
  caspianExile: { hair: true, beard: 'jaw' }, hugh: { hair: true, goatee: true }, xavier: { hair: true }, jorah: { hair: true, stubble: true },
  livia: { hair: true }, jinOldDuke: { hair: true, beard: 'full' }, jessamine: { hair: true }, cairnholdDuke: { hair: true },
  cyrus: { hair: true, beard: 'full' }, zoltan: { hair: true }, magnus: { hair: true, beard: 'full' }, milo: { hair: true, moustache: true },
  dorian: { hair: true }, zane: { hair: true }, farmer: { hair: true, stubble: true },
  farmerCopy: { hair: true, copy: true }, qiPrince: { hair: true, copy: true }, jinAssassin: { hair: true, copy: true }, chalkmereRider: { hair: true, copy: true }, cinderfenRider: { hair: true, copy: true },
};
/** How far down the face what the head wears comes, in face pixels (a helmet's bowl, a hood's brow, a cap, a crown). */
const HAIRLINE = { xavier: 1.6, zoltan: 1.6, milo: 1.6, chalkmereRider: 1.6, cinderfenRider: 1.6, jinAssassin: 1,
  farmer: .5, farmerCopy: .5, cairnholdDuke: .5, jinOldDuke: .5, cyrus: .5, magnus: .5 };
/** Rulers look like rulers (film/README.md guideline 9): smaller eyes, full brows, no glint, a stern bearing. */
const AUTHORITY = new Set(['caspianExile', 'jinOldDuke', 'cyrus', 'magnus', 'zoltan', 'xavier', 'dorian', 'zane']);
/** By hand, after faceFor (FACIAL_ACTING.md: "a starting point to make individual by hand"). */
const HAND = {
  caspianExile: { cheekbones: 1, weathered: .8 },                                   // gaunt, nineteen years on the road
  hugh: l => ({ eyeH: Math.min(l.eyeH, 1.5), weathered: .5 }),                     // sharp-eyed
  farmer: { weathered: .9 },
  // a sneer: one side of the mouth up, one brow higher, over the ruler's set mouth
  dorian: l => ({ bearing: { ...(l.bearing ?? {}), smirk: .3, browAsym: .12 } }),
  zoltan: l => ({ bearing: { ...(l.bearing ?? {}), smirk: .2, browAsym: .1 } }),
  // the comic exception (CONTINUITY.md 1.2): round, smug, giggly; not a lord's stern face
  cairnholdDuke: l => ({ soft: true, jaw: .5, cheekbones: 0, eyeH: Math.max(l.eyeH, 2), glint: true, bearing: { ...(l.bearing ?? {}), lidU: .08, browY: 0, smile: .16 },
    eyeH: Math.min(Math.max(l.eyeH, 1.9), 1.9), fringe: l.fringe.map(n => Math.min(n, 1)) }),   // the brows clear of the hair when they lift (the cap's brim above)
};
const FACIAL_HAIR = ['beard', 'beardStyle', 'goatee', 'moustache', 'stubble', 'sideburns'];
const keyOf = name => { if (SETUPS[name]) return { name, base: name, k: 0 }; const m = /^(\D+?)(\d+)$/.exec(name ?? ''); return m && (COPIES[m[1]] || LATE_COPIES[m[1]]) ? { name, base: m[1], k: +m[2] } : null; };
const at = (v, k) => (typeof v === 'function' ? v(k) : v ?? 0);
function designFace(key, seed) {
  const setup = SETUPS[key.name] ?? (COPIES[key.base] ?? LATE_COPIES[key.base])(key.k), facts = FACTS[key.base] ?? FACTS[key.name] ?? { hair: true };
  const hairline = at(HAIRLINE[key.name] ?? HAIRLINE[key.base], key.k);
  const { setup: _s, ...look } = faceFor(setup, { seed, size: HEAD, hairline, tries: 1 });
  if (!facts.hair) { look.fringe = [...FRINGES.bald]; look.hair = [look.hair[0], 0]; } else if (look.fringe.every(n => !n)) look.fringe = [...FRINGES.receding];
  if (hairline >= 1) look.fringe = look.fringe.map((n, c) => ((c === 0 || c === 7) && n > 3 ? n : Math.min(n, Math.ceil(hairline))));
  if (!facts.copy) for (const k of FACIAL_HAIR) delete look[k];
  if (facts.beard) { for (const k of FACIAL_HAIR) delete look[k]; look.beard = '#3a2418'; if (facts.beard !== 'jaw') look.beardStyle = facts.beard; }
  if (facts.goatee) look.goatee = '#3a2418';
  if (facts.moustache) look.moustache = '#3a2418';
  if (facts.stubble) look.stubble = '#3a2418';
  if (look.nose) look.nose = { ...look.nose, len: Math.min(look.nose.len, 2) };
  if (AUTHORITY.has(key.name)) {
    look.glint = false; look.eyeH = Math.min(look.eyeH, 1.6); look.irisH = Math.min(look.irisH, 1.2); look.browThick = Math.max(look.browThick, .46);
    const b = { ...(look.bearing ?? {}) }; b.lidU = Math.max(b.lidU ?? 0, .14); b.browY = Math.min(b.browY ?? 0, -.12); b.smile = Math.min(b.smile ?? 0, -.04); look.bearing = b;
  }
  const hand = HAND[key.name] ?? HAND[key.base]; Object.assign(look, typeof hand === 'function' ? hand(look) : hand ?? {});
  if (look.sideburns || look.fringe[0] > 3 || look.fringe[7] > 3) { const room = 2.95 - look.eyeDX; if (look.browW / 2 > room) look.browW = +Math.max(1.7, 2 * room).toFixed(2); if (look.browW / 2 > room) look.eyeDX = +(2.95 - look.browW / 2).toFixed(2); }
  look.hairline = hairline; look.setup = { ...setup }; look.who = key.name;
  return look;
}
function faceApart(key, apart, seed0) {
  let best = null;
  for (let t = 0; t < 150; t++) {
    const look = designFace(key, seed0 + t * 7.31), sig = faceSignature(look, { size: HEAD });
    const n = apart.length ? Math.min(...apart.map(o => faceDistance(sig, o).shape.length)) : 99;
    if (n > VARIETY_RULES.minShape) return { look, sig, n };
    if (!best || n > best.n) best = { look, sig, n };
  }
  return best;
}
/** Episode 1's copies that come back in this episode (castIndex.js): Jin's axeman and archer, Qin's rider, Chu's swordsman
 *  (episode 3's) and rider. */
export const EPISODE1_COPIES = ['jinWarden0', 'jinWarden2', 'qin0', 'bogBoatman0', 'bogBoatman1'];
/** The faces this episode's must stand apart from: every named face of episode 1 (its late ones too) and the copies that
 *  return, every named face of episodes 2 and 3, and the first copy of each of their armies. */
let BASE = null, NAMED = null; const COPY = { looks: {}, sigs: [], n: 0 };
export function baseSigs() {
  if (BASE) return BASE;
  BASE = [];
  const add = l => { if (l) BASE.push(faceSignature(l, { size: HEAD })); };
  for (const n of [...Object.keys(FACE_SETUPS), ...Object.keys(LATE_SETUPS), ...EPISODE1_COPIES, ...E2.RETURNING_COPIES]) add(episodeFace(n));
  for (const n of [...Object.keys(E2.SETUPS), ...Object.keys(E2.COPIES).map(t => t + '0')]) add(E2.ep2Face(n));
  for (const n of [...Object.keys(E3.SETUPS), ...Object.keys(E3.COPIES).map(t => t + '0')]) add(E3.ep3Face(n));
  return BASE;
}
function namedFaces() {
  if (NAMED) return NAMED;
  NAMED = { looks: {}, sigs: [], apart: {} };
  for (const name of Object.keys(SETUPS)) { const r = faceApart({ name, base: name, k: 0 }, [...baseSigs(), ...NAMED.sigs], 11); NAMED.looks[name] = r.look; NAMED.sigs.push(r.sig); NAMED.apart[name] = r.n; }
  return NAMED;
}
/** The designed face (its shape; the colours are the figure's own, ep4Look) of a person of the episode by the figure's
 *  name: the named in SETUPS' order, then the copies round by round, each apart from episodes 1-3, the named and the 200
 *  copies before it. null for a name the episode does not design. */
const LATE = { looks: {}, sigs: [] };
export function ep4Face(name) {
  const key = keyOf(name); if (!key) return null;
  const N = namedFaces(); if (SETUPS[key.name]) return N.looks[key.name];
  if (LATE_COPIES[key.base]) {   // (after every other face, and apart from them and from each other)
    if (!LATE.looks[key.name]) { const r = faceApart(key, [...baseSigs(), ...N.sigs, ...LATE.sigs], 29 + key.k * 5.3); LATE.looks[key.name] = r.look; LATE.sigs.push(r.sig); }
    return LATE.looks[key.name];
  }
  while (!COPY.looks[key.name]) {
    const i = COPY.n++;
    for (const t of Object.keys(COPIES)) { const r = faceApart({ name: t + i, base: t, k: i }, [...baseSigs(), ...N.sigs, ...COPY.sigs.slice(-200)], 13 + i * 3.7); COPY.looks[t + i] = r.look; COPY.sigs.push(r.sig); }
    if (i > 400) return null;
  }
  return COPY.looks[key.name];
}
/** How many features of shape each named face stands from its nearest (episodes 1-3 and those before it). */
export const namedApart = () => ({ ...namedFaces().apart });

const toLuma = (c, max) => { const l = lumaOf(c); if (l <= max) return c; const k = Math.max(0, max) / Math.max(1, l), n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * k).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
/** A look's colours from the figure's own (episode 3's colourLook; red lips as episode 1's episodeLook makes them). */
function colourLook(a, shape) {
  const { skin, hair, face: f = {} } = a.userData.kit, look = { ...shape, skin };
  const hairC = hair ?? f.brow ?? '#3a2a20';
  look.iris = irisFor(f.iris ?? '#2e8a3a', skin);
  look.hair = [hairC, shape.hair?.[1] ? 1 : 0];
  const facial = f.beard ?? f.goatee ?? f.moustache ?? hairC;
  if (look.beard) look.beard = f.beard ?? facial;
  if (look.goatee) look.goatee = f.goatee ?? facial;
  if (look.moustache) look.moustache = f.moustache ?? facial;
  if (look.sideburns) look.sideburns = f.sideburns ?? facial;
  if (look.stubble) look.stubble = mixHex(f.beard ?? hairC, skin, .15);
  if (f.lashes) look.lashes = true;
  if (look.lip || f.lip) look.lip = toLuma(f.lip ?? '#120608', .14 * lumaOf(skin));
  if (lumaOf('#efeae2') < 1.31 * lumaOf(skin)) look.sclera = '#fcfaf5';
  if (!hair) look.hair[0] = toLuma(hairC, lumaOf(skin) - 46);
  if (look.beard && !f.beard && Math.abs(lumaOf(look.beard) - lumaOf(skin)) < 45) look.beard = toLuma(look.beard, lumaOf(skin) - 50);
  return look;
}
/** A figure's acting face: its designed face in the figure's own colours. */
export function ep4Look(a) { const shape = ep4Face(a.name); return shape ? colourLook(a, shape) : null; }
/** Put an acting look on a figure: the face, its audit, the hair painted on its one head, then its surfaces. */
function wearLook(a, look, { surface = true } = {}) {
  let problems = [];
  if (look) {
    const size = a.spec.head.size.slice(0, 2), { skinPlane } = replacePaintedFace(a, look, paintedFace);
    a.userData.actingLook = look;
    problems = auditFaceDesign(look, { size, hairline: look.hairline ?? 0 }) ?? [];
    skinPlane.userData.surface = { kind: 'skin', name: 'face skin', designed: true };
    const kit = a.userData.kit, rows = a.spec.head.size[1] / a.spec.head.size[0] > 1.1 ? 10 : 8;
    if (kit.hair) hairOnBox(a, kit.hair, { len: Math.max(look.fringe?.[0] ?? 0, look.fringe?.[7] ?? 0) / rows, skin: skinToneOf(look), seed: 4 });
  } else problems = [`no face designed for "${a.name}"`];
  if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin });
  return problems;
}
/** Dress one of the episode's new figures as the film will: how it carries what it holds (episode 1's), its acting face,
 *  the hair painted on its one head, its surfaces. Returns the face design's problems (auditFaceDesign). */
export function dressEp4(a, { faces = true, surface = true } = {}) {
  carryAsDesigned(a);
  if (!(faces && canAct(a))) { if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin }); return []; }
  return wearLook(a, ep4Look(a), { surface });
}
/** Caspian, Duke of Jin (III-V): the exile's face (one face, two dresses: ep4Face('caspianExile')) in the duke's colours,
 *  his hair and beard white, the years' lines in it (age 2: crow's feet and the lines by the mouth). */
export function dressCaspian(a, { surface = true } = {}) {
  carryAsDesigned(a);
  const shape = ep4Face('caspianExile'); if (!shape) return ['no face for caspianExile'];
  const look = colourLook(a, shape);
  look.age = Math.max(look.age === true ? 1 : look.age ?? 0, 2);
  look.hairline = .3; look.who = 'caspian (the exile\'s face, seven years on)';
  return wearLook(a, look, { surface });
}
/** Duke Sorin of Sorrel (宋襄公), about 35 (I.2, II.2): episode 3's young Sorin (its figure, colours and face, ep3Look),
 *  the years' first lines in his face (age 1). */
export function dressSorinDuke(a, { surface = true } = {}) {
  carryAsDesigned(a);
  const look = E3.ep3Look(a); if (!look) return [`no face of episode 3 for "${a.name}"`];
  look.age = Math.max(look.age === true ? 1 : look.age ?? 0, 1);
  look.who = 'sorin (episode 3\'s face, at 35)';
  return wearLook(a, look, { surface });
}
