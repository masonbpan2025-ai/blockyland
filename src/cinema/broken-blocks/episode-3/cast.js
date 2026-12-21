// Episode 3 of The Age of Broken Blocks, "The First Hegemon": the figures the episode adds, and how it dresses them
// (CONTINUITY.md section 1). Built on the series' cast kit (brokenCastGemini4.js `person` and its pieces) as episode 2's
// were, armoured with the character-surface pieces (cineFigureSurface.js), armed with the game's items, and given acting
// faces designed for each person (cineFaceAct.js faceFor), apart from every face of episodes 1 and 2.
// The figures episodes 1 and 2 already have are theirs, built and dressed by their own calls (castIndex.js); this file
// adds only:
//   - the aged looks of episode 2's Haldor, Galen and Bors (chapters IV-VI): episode 2's figure and episode 2's face, its
//     hair and beard greyed and the years' lines put in (dressAged);
//   - Haldor in his state robes with the arrow's dent in his buckle (episode 2's robes; its buckle is dented from II.1);
//   - the new people the story names (Yorick, Slythe, Kaelen, the Royal Envoy, the lords), the crowds' people
//     (Westmarch's villagers, the Dire Horde, Qi's masons, the guards of the realms, a palace maid), one of each kind:
//     the armies are copies of these by index, each with its own face.
import * as C from '../../brokenCastGemini4.js';
import { part, paintedFace } from '../../ironFigure.js';
import { replacePaintedFace, auditFaceDesign, faceFor, faceSignature, faceDistance, skinToneOf, FRINGES, VARIETY_RULES } from '../../cineFaceAct.js';
import { surfaceFigure, hairOnBox, helmet, pauldrons, cuffs, breastplate, belt as surfaceBelt, hood as surfaceHood, plate } from '../../cineFigureSurface.js';
import { carryAsDesigned, canAct, episodeFace, irisFor, lumaOf, FACE_SETUPS } from '../episode-1/brokenDressGemini4.js';
import * as E2 from '../episode-2/cast.js';

const K = C.CAST_KIT, { person, cape, compose } = K, S = K.SKIN;

// ------------------------------------------------------------------ the realms' colours (Qi, Luvale, Sorrel: episode 2's)
/** Westmarch (卫): ochre and cream, the colour of its wheat. */
export const WESTMARCH = { main: '#c8962a', deep: '#7a5418', trim: '#efe2c0' };
/** Chalkmere (陈): chalk white and slate. */
export const CHALKMERE = { main: '#dedcd2', deep: '#6a6e78', trim: '#3a3e48' };
/** Zephyrhold (郑): wine and rose. */
export const ZEPHYRHOLD = { main: '#9a2a5a', deep: '#5e1834', trim: '#e8c8d0' };
/** Xanthmoor (许): straw yellow and umber. */
export const XANTHMOOR = { main: '#d4b844', deep: '#86701e', trim: '#3a3018' };
/** Cairnhold (曹): black and silver. */
export const CAIRNHOLD = { main: '#3c3c42', deep: '#222226', trim: '#c8ccd2' };
export const REALMS = { westmarch: WESTMARCH, chalkmere: CHALKMERE, zephyrhold: ZEPHYRHOLD, xanthmoor: XANTHMOOR, cairnhold: CAIRNHOLD };
/** A realm's board (episode 2's realmShield takes these). */
export const boardOf = R => ({ plankColor: R.main, plankDark: R.deep, trimColor: R.trim, rimEdgeColor: '#5a5a5a' });
/** Chu's board: the alliance-rush test's (allianceRushCast.js BOARDS.chu), teal with a white rim. */
export const CHU_BOARD = { plankColor: '#1f5a62', plankDark: '#163f46', trimColor: '#d8e2e0', rimEdgeColor: '#3a4a4c' };

// ------------------------------------------------------------------ painters (episode 2's: clean flat colour)
const flat = c => g => g.r(0, 0, 1, 1, c);
const band = (c, y, h) => g => g.r(0, y, 1, h, c);
const hem = (c, h = .08) => g => g.r(0, 1 - h, 1, h, c);
const tabard = (c, trim) => g => { g.r(.22, 0, .56, 1, c); g.r(.22, 0, .05, 1, trim); g.r(.73, 0, .05, 1, trim); g.r(.22, .9, .56, .1, trim); };
const lapels = (trim, inner) => g => { if (inner) g.r(.36, 0, .28, .6, inner); for (let i = 0; i < 10; i++) { const u = i / 9; g.r(.12 + u * .3, u * .6, .1, .07, trim); g.r(.78 - u * .3, u * .6, .1, .07, trim); } };
const apron = (c, trim) => g => { g.r(.2, .3, .6, .7, c); if (trim) { g.r(.2, .3, .6, .04, trim); g.r(.2, .3, .04, .7, trim); g.r(.76, .3, .04, .7, trim); } };
const furPaint = c => g => { g.r(0, 0, 1, 1, c); g.r(0, .7, 1, .3, shade(c, .84)); };
function shade(c, k) { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); }
const nth = (k, list) => list[((k % list.length) + list.length) % list.length];
const SKINS = [S.light, S.villager, '#c48a66', S.dark, '#d2a48c', S.olive];
const HAIRS = ['#2a1a12', '#4a3020', '#141414', '#6a4628', '#3a2414', '#1e1816'];

// ------------------------------------------------------------------ pieces
/** The top of the shoulders on a figure's chest bone (nothing fixed to the chest rises into the space the head turns
 *  in: film/README.md general guideline 8). */
const shoulderLine = f => { const To = f.spec.torso; return To.size[1] * (1 - (To.waist ?? .35)); };
/** A mantle on the shoulders, its top 4 cm under the shoulder line (episode 2's). */
function mantle(f, paint, { w, h = .14, d } = {}) {
  const [tw, , td] = f.spec.torso.size, top = shoulderLine(f) - .04, W = w ?? tw + .06, D = d ?? td + .12;
  return part(f.chest, [W, h, D], [0, top - h / 2, 0], { all: paint });
}
/** A cape hung behind a breastplate (episode 2's capeOver). */
function capeOver(f, c, o = {}) { const g = cape(f, c, { ragged: false, ...o }); g.position.z = .225; return g; }
/** A horsehair crest of a colour on a surface helmet (episode 2's crestOf). */
function crestOf(f, colour) {
  const h = f.props.helmet; if (!h) return;
  const [, hh, hd] = f.spec.head.size, off = .035;
  h.getObjectByName('helmet crest')?.removeFromParent();
  plate(h, [.085, .09, hd + 2 * off + .03], [0, hh + off + .045, 0], { kind: 'cloth', colour, name: 'helmet crest', bevel: .01 });
}
/** Something worn on the head, standing on its top: a chef's toque, a court cap. */
function onHead(f, size, colour, { band: bandC = null, name, lift = 0 } = {}) {
  const [, hh] = f.spec.head.size, y = hh - .04 + lift + size[1] / 2;
  const faces = bandC ? { sides: compose(flat(colour), band(bandC, .78, .22)), top: colour, bottom: colour } : { all: colour };
  const m = part(f.head, size, [0, y, 0], faces); m.name = name; m.userData.worn = true; f.props[name] = m; return m;
}
/** Yorick's tall white chef's toque (STORY: "a tall, spotless white chef's toque"): a band round the brow, the crown over it. */
function toque(f) {
  const [hw, , hd] = f.spec.head.size;
  onHead(f, [hw + .06, .12, hd + .06], '#ece8e0', { name: 'toque band', lift: -.06 });
  return onHead(f, [hw + .12, .3, hd + .12], '#f6f4ee', { name: 'toque', lift: .06 });
}
/** The Royal Envoy's tall ceremonial cap (STORY: "a tall ceremonial cap"): a tall black lacquer crown on a gold band, a
 *  gold pin through it from side to side (the court cap of the Zhou, not a board on top, which reads as a scholar's). */
function ceremonialCap(f) {
  const [hw, , hd] = f.spec.head.size;
  const cap = onHead(f, [hw * .62, .34, hd * .78], '#1a1416', { band: '#d8a83a', name: 'cap' });
  plate(cap, [hw + .1, .028, .028], [0, .06, 0], { kind: 'gold', colour: '#e8c050', name: 'cap pin', bevel: .006 });
  return cap;
}
/** The Dire Horde's wolf hood (STORY II.1 "wolf-helmed"): the surface kit's hood in grey wolf fur, two ears on top. */
function wolfHood(f, k = 0) {
  const fur = nth(k, ['#7a7672', '#6a625a', '#84807a']);
  surfaceHood(f, fur, { edge: shade(fur, .7), seed: 71 + k });
  const [hw, hh] = f.spec.head.size;
  for (const s of [-1, 1]) { const e = part(f.head, [.1, .13, .07], [s * (hw / 2 - .07), hh + .1, .04], { all: shade(fur, .86), front: shade(fur, .6) }); e.name = 'wolf ear'; e.userData.worn = true; }
}
/** A plain cloth cap of the kit (a mason's, a maid's). */
const clothCap = (f, c, b) => { f.props.cap = K.flatCap(f.head, c, b ?? shade(c, .8), { gem: false }); return f.props.cap; };

// ------------------------------------------------------------------ Haldor's buckle, dented (episode 2's goldBuckle: the arrow of II.1)
/** The arrow's dent on episode 2's gold buckle (its R3: from II.1 on the buckle carries it): episode 2's robes have the
 *  buckle without it, its armour with it. The same two plates goldBuckle puts on the armoured Haldor. */
export function dentBuckle(f) {
  const g = f.props.buckle; if (!g || g.getObjectByName('arrow dent')) return f;
  const [, th, d] = f.spec.torso.size, y = th * (f.spec.torso.waist ?? .35) - .07, z = -(d / 2 + .036);
  plate(g, [.05, .05, .006], [.06, y + .02, z - .043], { kind: 'gold', colour: '#8a6410', name: 'arrow dent rim', bevel: .002 });
  plate(g, [.024, .024, .006], [.06, y + .02, z - .045], { kind: 'steel', colour: '#2a1e08', name: 'arrow dent', bevel: .002 });
  return f;
}

// ------------------------------------------------------------------ the people the story names (CONTINUITY.md 1.2)
/** Yorick (易牙): "plump, overly smiling master chef in a tall, spotless white chef's toque and crimson-trimmed apron". */
export function yorick() {
  const TU = '#e2d6be', W = '#f4f0e8', CR = '#a82a2a';
  return person({
    name: 'yorick', skin: '#d6a27c', hair: '#5a3a22', robe: TU, tall: .98, wide: .64,
    front: compose(flat(TU), apron(W, CR)), side: flat(TU), back: compose(flat(TU), band(CR, .42, .04)),
    skirt: [W, .3, compose(flat(W), hem(CR, .1))], legs: '#4a3a2e', boot: '#3a2a1e', sleeve: TU, cuff: W,
    face: { iris: '#4a3018', brow: '#5a3a22', moustache: '#5a3a22' },
    extras: f => { toque(f); },
  });
}
/** Slythe (竖刁): "narrow-eyed, soft-footed palace attendant in sleek obsidian-black and gold-trimmed silk robes". */
export function slythe() {
  const OB = '#1c1a22', GT = '#c8a040';
  return person({
    name: 'slythe', skin: '#cca48a', hair: '#141218', robe: OB, tall: 1.0, wide: .46,
    front: compose(flat(OB), lapels(GT, '#2c2834'), band(GT, .62, .05)), side: flat(OB), back: flat(OB),
    skirt: [OB, .3, compose(flat(OB), hem(GT, .1))], legs: '#16141a', boot: '#0e0c10', sleeve: OB, cuff: GT,
    face: { iris: '#3a2a10', brow: '#141218' },
    extras: f => { clothCap(f, '#0e0c10', GT); },
  });
}
/** Kaelen (开方): "smooth, overly theatrical noble exile in deep-violet silk with a faint cheek scar". */
export function kaelen() {
  const VI = '#4a2a7a', VL = '#6a4a9a', SG = '#dccbe8';
  return person({
    name: 'kaelen', skin: '#d2aa8a', hair: '#2a1a14', robe: VI, tall: 1.02, wide: .48,
    front: compose(flat(VI), lapels(SG, VL), band(SG, .6, .05)), side: flat(VI), back: flat(VI),
    skirt: [VI, .3, compose(flat(VI), hem(SG, .1))], legs: '#2a1a3a', boot: '#1e1428', sleeve: VI, cuff: SG,
    face: { iris: '#2a4a6a', brow: '#2a1a14', moustache: '#2a1a14' },
    extras: f => { surfaceBelt(f, { colour: '#2a1a3a', buckle: '#c8a040' }); },
  });
}
/** The game's carved pumpkin, worn on the head as the game lets a player wear it (STORY VI.1, review R21: Kaelen's
 *  "Raider Chief helmet"): one block a little larger than the head, the game's own faces (assets/blocks: carved_pumpkin
 *  in front, pumpkin_side round it, pumpkin_top over it). Put on after the dressing. */
export async function pumpkinHead(f) {
  const [front, side, top] = await Promise.all(['carved_pumpkin', 'pumpkin_side', 'pumpkin_top'].map(n => E2.gamePixels(`assets/blocks/${n}.png`).catch(() => null)));
  const [hw, hh, hd] = f.spec.head.size, s = Math.max(hw, hd) + .1, H = hh + .08;
  const tex = px => g => {
    if (!px) { g.r(0, 0, 1, 1, '#d8821c'); return; }
    const c = document.createElement('canvas'); c.width = px.width; c.height = px.height;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.data), px.width, px.height), 0, 0);
    g.p.imageSmoothingEnabled = false; g.p.drawImage(c, 0, 0, px.width, Math.min(px.width, px.height), 0, 0, g.w, g.h);
  };
  const box = part(f.head, [s, H, s], [0, H / 2 - .04, 0], { front: tex(front), left: tex(side), right: tex(side), back: tex(side), top: tex(top), bottom: tex(top) }, { density: 16 / s, roughness: .8 });
  box.name = 'carved pumpkin'; box.userData.worn = true; box.userData.gameItem = 'carved_pumpkin'; f.props.pumpkin = box;
  return f;
}
/** The Royal Envoy (周室使臣): "upright, dignified elder in formal crimson-and-gold court robes with a tall ceremonial cap". */
export function royalEnvoy() {
  const CR = '#a01e24', GD = '#e0b040', DK = '#5a1014';
  return person({
    name: 'royalEnvoy', skin: '#c89a78', hair: '#d4d0c8', robe: CR, tall: 1.03, wide: .5,
    front: compose(flat(CR), lapels(GD, '#f0e4c8'), band(GD, .62, .07)), side: flat(CR), back: compose(flat(CR), band(GD, .62, .07)),
    skirt: [CR, .3, compose(flat(CR), hem(GD, .14))], legs: DK, boot: '#2a1810', sleeve: CR, cuff: GD,
    face: { iris: '#3a2a14', brow: '#cfcac0', goatee: '#dcd8d0', moustache: '#dcd8d0' },
    extras: f => { ceremonialCap(f); mantle(f, flat(GD), { h: .1 }); },
  });
}
/** A lord of a realm at Reedford and on Suncrown Bluff: his realm's robe, a fur mantle, a circlet cap; no weapon (they
 *  come to swear). realm: a key of REALMS. */
export function realmLord(realm) {
  const R = REALMS[realm], spec = LORD_LOOK[realm];
  return person({
    name: `${realm}Lord`, skin: spec.skin, hair: spec.hair, robe: R.main, tall: spec.tall, wide: .52,
    front: compose(flat(R.main), lapels(R.trim, R.deep), band(R.trim, .62, .06)), side: flat(R.main), back: flat(R.main),
    skirt: [R.main, .3, compose(flat(R.main), hem(R.trim, .12))], legs: R.deep, boot: '#3a2618', sleeve: R.main, cuff: R.trim,
    face: { iris: spec.iris, brow: spec.hair, ...(spec.beard ? { beard: spec.beard } : {}), ...(spec.moustache ? { moustache: spec.moustache } : {}) },
    extras: f => { mantle(f, furPaint(spec.fur), { h: .13 }); clothCap(f, R.deep, '#d8b040'); cape(f, R.deep, { len: 1.05, ragged: false, trim: R.trim }); },
  });
}
const LORD_LOOK = {
  chalkmere: { skin: '#c89a7a', hair: '#3a2a20', iris: '#3a5a7a', tall: 1.01, fur: '#e8e4da', beard: '#3a2a20' },
  zephyrhold: { skin: '#b8846a', hair: '#141414', iris: '#4a3a1a', tall: 1.04, fur: '#4a3a30', moustache: '#141414' },
  xanthmoor: { skin: '#d4a88a', hair: '#8a6a4a', iris: '#2e6a4a', tall: .97, fur: '#8a7a5a' },
  cairnhold: { skin: '#a8785e', hair: '#5a5650', iris: '#5a4a2a', tall: 1.02, fur: '#2a2a2e', beard: '#5a5650' },
};
/** The Duke of Westmarch (卫侯): "crisp new armour forged in their rebuilt capital": bright steel over his ochre robe. */
export function westmarchDuke() {
  const R = WESTMARCH;
  return person({
    name: 'westmarchDuke', skin: '#c4926e', hair: '#4a3020', robe: R.main, tall: 1.03, wide: .54,
    front: compose(flat(R.main), tabard(R.deep, R.trim)), side: flat(R.main), back: flat(R.main),
    skirt: [R.main, .3, compose(flat(R.main), hem(R.trim, .12))], legs: '#3a2e22', boot: '#3a2618', sleeve: R.deep, cuff: R.trim,
    face: { iris: '#3a5a2a', brow: '#4a3020', beard: '#4a3020' },
    extras: f => { breastplate(f, { glow: null, seed: 81 }); pauldrons(f, { glow: null, seed: 83 }); cuffs(f, { seed: 85 }); clothCap(f, R.deep, '#e0b838'); capeOver(f, R.deep, { len: 1.08, trim: R.trim }); },
  });
}
/** Sorin of Sorrel (宋襄公), young: Sorrel's rust and cream (episode 2's SORREL), a cap; he leads Sorrel in episode 4. */
export function sorin() {
  const R = E2.SORREL;
  return person({
    name: 'sorin', skin: '#d0a07e', hair: '#3a2416', robe: R.rust, tall: 1.0, wide: .48,
    front: compose(flat(R.rust), lapels(R.cream, R.deep), band(R.cream, .62, .06)), side: flat(R.rust), back: flat(R.rust),
    skirt: [R.rust, .3, compose(flat(R.rust), hem(R.cream, .12))], legs: R.deep, boot: '#3a2618', sleeve: R.rust, cuff: R.cream,
    face: { iris: '#4a3a1a', brow: '#3a2416' },
    extras: f => { clothCap(f, R.deep, '#e0b838'); cape(f, R.deep, { len: 1.05, ragged: false, trim: R.cream }); },
  });
}
/** The Westmarch elder (CROWD II.3): an old farmer in a brown robe, a white beard. */
export function westmarchElder() {
  const BR = '#7a5a3a';
  return person({
    name: 'westmarchElder', skin: '#b88462', hair: '#dedad2', robe: BR, tall: .97, wide: .48,
    front: compose(flat(BR), band('#5a4028', .62, .06)), side: flat(BR), back: flat(BR),
    skirt: [BR, .3, compose(flat(BR), hem('#5a4028', .1))], legs: '#4a3a2a', boot: '#3a2a1a', sleeve: BR,
    face: { iris: '#4a3a1a', brow: '#d8d4cc', beard: '#e2ded6' },
  });
}
/** A palace maid (CROWD VI.3): a cream dress and apron, a cloth cap. */
export function palaceMaid() {
  const D = '#4a5a7e', A = '#efe8da'; // Qi's palace blue, so she is never taken for a Westmarch villager (whose women wear brown)
  return person({
    name: 'palaceMaid', skin: '#d8b096', hair: '#3a2418', robe: D, tall: .93, wide: .44,
    front: compose(flat(D), apron(A)), side: flat(D), back: flat(D),
    skirt: [D, .3, compose(flat(D), hem(shade(D, .8), .08))], legs: D, boot: '#3a2a1e', sleeve: D, cuff: A,
    face: { iris: '#3a5a2a', brow: '#3a2418' },
    extras: f => { clothCap(f, A, '#c8b898'); },
  });
}

// ------------------------------------------------------------------ the crowds' people: templates, copies by index (CONTINUITY.md 1.3)
/** A guard of a realm at Reedford and on Suncrown Bluff: steel over the realm's tabard, a crested helmet, the realm's
 *  board and the kit's sword (episode 2's qiSwordsman in another realm's colours). */
export function realmGuard(realm, k = 0) {
  const R = REALMS[realm];
  return person({
    name: `${realm}Guard${k}`, skin: nth(k + 1, SKINS), hair: nth(k + 3, HAIRS), robe: R.main, tall: nth(k, [1, 1.03, .98, 1.05]), wide: .52,
    front: compose(flat(R.main), tabard(R.main, R.trim)), side: flat(R.deep), back: flat(R.deep),
    skirt: [R.main, .3, compose(flat(R.main), hem(R.trim))], legs: '#2e2e34', boot: '#2a1e16', sleeve: R.deep,
    face: { iris: nth(k, ['#2a5a8a', '#4a3a1a', '#2e6a4a', '#3a3a7a']), brow: nth(k + 3, HAIRS) },
    extras: f => {
      breastplate(f, { glow: null, seed: 91 }); pauldrons(f, { glow: null, seed: 93 }); cuffs(f, { seed: 95 });
      helmet(f, { glow: null, seed: 97 }); crestOf(f, R.main); E2.kitSword(f); E2.realmShield(f, boardOf(R));
    },
  });
}
/** A villager of Westmarch (II.1-II.3): a man in an ochre tunic (k even), a woman in a long brown dress and a headscarf
 *  (k odd). */
export function westmarchVillager(k = 0) {
  const woman = k % 2 === 1, C0 = woman ? nth(k, ['#8a5a3a', '#6a4a3a', '#9a6a4a']) : nth(k, ['#b8902e', '#8a6a2a', '#a8803a']);
  return person({
    name: `westmarchVillager${k}`, skin: nth(k, SKINS), hair: nth(k + 1, HAIRS), robe: C0, tall: woman ? .93 : nth(k, [1, .98, 1.02]), wide: woman ? .44 : .5,
    front: compose(flat(C0), woman ? apron('#e8dcc4') : band('#5a4028', .62, .06)), side: flat(C0), back: flat(C0),
    skirt: [C0, .3, compose(flat(C0), hem(shade(C0, .78), .1))], legs: woman ? C0 : '#4a3a2a', boot: '#3a2a1a', sleeve: C0,
    face: { iris: nth(k, ['#3a5a2a', '#4a3a1a', '#2a4a6a']), brow: nth(k + 1, HAIRS) },
    extras: f => { if (woman) clothCap(f, '#e2d4b4', '#b8a07a'); },
  });
}
/** A child of Westmarch (II.1: "children chasing a pig"): small, in a plain tunic. */
export function westmarchChild(k = 0) {
  const C0 = nth(k, ['#a8803a', '#7a8a4a', '#8a5a3a']);
  return person({
    name: `westmarchChild${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 3, HAIRS), robe: C0, tall: .72, wide: .42,
    front: compose(flat(C0), band('#5a4028', .62, .06)), side: flat(C0), back: flat(C0),
    skirt: [C0, .3, flat(C0)], legs: '#5a4a3a', boot: '#3a2a1a', sleeve: C0,
    face: { iris: nth(k, ['#3a5a7a', '#4a3a1a']), brow: nth(k + 3, HAIRS) },
  });
}
/** A raider of the Dire Horde (狄, II.1-II.2): leather and fur, the wolf hood, the game's iron axe (the kit's axe, made
 *  the game's by gameItems); copies with odd k carry the game's torch instead (castIndex.js). */
export function direRaider(k = 0) {
  const L = nth(k, ['#5a3e28', '#4a3422', '#6a4a30']), F = nth(k, ['#8a8478', '#6e665c']);
  return person({
    name: `direRaider${k}`, skin: nth(k, ['#b07a58', '#9a6a4a', '#c08a66']), hair: nth(k, ['#2a1a12', '#3a2414']), robe: L, tall: nth(k, [1.04, 1.0, 1.07]), wide: .56,
    front: compose(flat(L), band('#2a1a10', .6, .07)), side: flat(L), back: flat(L),
    skirt: [L, .3, compose(furPaint(F), hem('#3a2a1a', .1))], legs: '#3a2a1e', boot: '#2a1e14', bootBand: .4, sleeve: F,
    face: { iris: nth(k, ['#5a4a1a', '#3a3a2a']), brow: '#2a1a12', beard: '#2a1a12' },
    extras: f => { mantle(f, furPaint(F), { h: .15 }); wolfHood(f, k); if (k % 2 === 0) f.props.axe = C.axe(f.handR); },
  });
}
/** A mason of Qi (II.3): an undyed tunic under a leather apron, a cloth cap; what he carries is the clip's (blocks). */
export function qiMason(k = 0) {
  const W = nth(k, ['#cfc4ae', '#b8ab92', '#d8ccb4']), A = '#6a4a30';
  return person({
    name: `qiMason${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 2, HAIRS), robe: W, tall: nth(k, [1, 1.03, .97]), wide: .54,
    front: compose(flat(W), apron(A, '#4a3220')), side: flat(W), back: compose(flat(W), band(A, .42, .04)),
    skirt: [W, .3, compose(flat(W), hem(A, .1))], legs: '#4a4a52', boot: '#3a2a1a', sleeve: W,
    face: { iris: nth(k, ['#3a5a7a', '#4a3a1a', '#2e6a4a']), brow: nth(k + 2, HAIRS) },
    extras: f => { clothCap(f, E2.QI.azure, E2.QI.deep); },
  });
}

// ------------------------------------------------------------------ faces (FACIAL_ACTING.md section 2b; episode 2's way)
const HEAD = [.5, .625];
/** Who each named person is (STORY.md; history in its names line): the face is made from it. */
export const SETUPS = {
  yorick: { role: 'cook', age: 44, sex: 'm', temperament: 'cunning', life: 'court' },        // silky, buttering; plump
  slythe: { role: 'courtier', age: 38, sex: 'm', temperament: 'sly', life: 'court' },         // narrow-eyed, soft-footed
  kaelen: { role: 'schemer', age: 36, sex: 'm', temperament: 'eager', life: 'court' },        // theatrical, too loud
  royalEnvoy: { role: 'chancellor', rank: 'high', age: 62, sex: 'm', temperament: 'calm', life: 'court' }, // upright, dignified
  westmarchDuke: { role: 'duke', age: 42, sex: 'm', temperament: 'stern', life: 'field' },    // grateful, rebuilt
  sorin: { role: 'duke', age: 22, sex: 'm', temperament: 'proud', life: 'court' },            // young, proud (episode 4's)
  chalkmereLord: { role: 'lord', age: 50, sex: 'm', temperament: 'wary', life: 'court' },
  zephyrholdLord: { role: 'lord', age: 38, sex: 'm', temperament: 'proud', life: 'court' },
  xanthmoorLord: { role: 'lord', age: 31, sex: 'm', temperament: 'calm', life: 'court' },
  cairnholdLord: { role: 'lord', age: 57, sex: 'm', temperament: 'grim', life: 'field' },
  westmarchElder: { role: 'elder', age: 68, sex: 'm', temperament: 'weary', life: 'field' },
  palaceMaid: { role: 'common', age: 19, sex: 'f', temperament: 'frightened', life: 'court' },
};
/** The crowds' copies, by index. */
export const COPIES = {
  westmarchGuard: k => ({ role: 'soldier', age: nth(k, [26, 33, 22, 38]), sex: 'm', temperament: nth(k, ['eager', 'stern', 'grim']), life: 'war' }),
  chalkmereGuard: k => ({ role: 'soldier', age: nth(k, [29, 35, 24]), sex: 'm', temperament: nth(k, ['wary', 'calm', 'hard']), life: 'war' }),
  zephyrholdGuard: k => ({ role: 'soldier', age: nth(k, [31, 27, 40]), sex: 'm', temperament: nth(k, ['hard', 'grim', 'stern']), life: 'war' }),
  xanthmoorGuard: k => ({ role: 'soldier', age: nth(k, [23, 30, 36]), sex: 'm', temperament: nth(k, ['calm', 'eager', 'wary']), life: 'war' }),
  cairnholdGuard: k => ({ role: 'soldier', age: nth(k, [34, 28, 45]), sex: 'm', temperament: nth(k, ['grim', 'weary', 'stern']), life: 'war' }),
  westmarchVillager: k => ({ role: 'common', age: nth(k, [34, 29, 41, 52, 24, 37]), sex: k % 2 ? 'f' : 'm', temperament: nth(k, ['timid', 'warm', 'weary']), life: 'field' }),
  westmarchChild: k => ({ role: 'common', age: nth(k, [9, 11, 8]), sex: k % 2 ? 'f' : 'm', temperament: 'eager', life: 'field' }),
  direRaider: k => ({ role: 'soldier', age: nth(k, [32, 26, 41, 36]), sex: 'm', temperament: nth(k, ['cunning', 'hard', 'grim']), life: 'war' }),
  qiMason: k => ({ role: 'common', age: nth(k, [38, 27, 49, 33]), sex: 'm', temperament: nth(k, ['calm', 'warm', 'weary']), life: 'field' }),
};
/** What each figure's kit gives its face: hair on the head, facial hair, a scar. */
const FACTS = {
  yorick: { hair: true, moustache: true }, slythe: { hair: true }, kaelen: { hair: true, moustache: true, scar: 'R' },
  royalEnvoy: { hair: true, goatee: true, moustache: true }, westmarchDuke: { hair: true, beard: 'full' }, sorin: { hair: true },
  chalkmereLord: { hair: true, beard: 'full' }, zephyrholdLord: { hair: true, moustache: true }, xanthmoorLord: { hair: true },
  cairnholdLord: { hair: true, beard: 'chin' }, westmarchElder: { hair: true, beard: 'full' }, palaceMaid: { hair: true },
  westmarchGuard: { hair: true, copy: true }, chalkmereGuard: { hair: true, copy: true }, zephyrholdGuard: { hair: true, copy: true },
  xanthmoorGuard: { hair: true, copy: true }, cairnholdGuard: { hair: true, copy: true }, westmarchVillager: { hair: true, copy: true },
  westmarchChild: { hair: true, smooth: true }, direRaider: { hair: true, copy: true, beard: 'jaw' }, qiMason: { hair: true, copy: true },
};
/** How far down the face what the head wears comes, in face pixels (a helmet's bowl, a hood's brow, a cap). */
const HAIRLINE = { westmarchGuard: 1.6, chalkmereGuard: 1.6, zephyrholdGuard: 1.6, xanthmoorGuard: 1.6, cairnholdGuard: 1.6, direRaider: 1,
  yorick: .6, royalEnvoy: .6, slythe: .5, sorin: .5, westmarchDuke: .5, chalkmereLord: .5, zephyrholdLord: .5, xanthmoorLord: .5, cairnholdLord: .5,
  palaceMaid: .5, qiMason: .5, westmarchVillager: k => (k % 2 ? .5 : 0) };
/** Rulers look like rulers (film/README.md guideline 9): smaller eyes, full brows, no glint, a stern bearing. */
const AUTHORITY = new Set(['westmarchDuke', 'sorin', 'chalkmereLord', 'zephyrholdLord', 'xanthmoorLord', 'cairnholdLord', 'royalEnvoy']);
/** By hand, after faceFor (FACIAL_ACTING.md: "a starting point to make individual by hand"). */
const HAND = {
  yorick: { soft: true, jaw: .5, cheekbones: 0 },                     // plump: the lower face soft and round
  slythe: l => ({ eyeH: Math.min(l.eyeH, 1.3), irisH: Math.min(l.irisH ?? 1.2, 1), glint: false }), // narrow-eyed
  westmarchElder: { weathered: .8 },
};
const FACIAL_HAIR = ['beard', 'beardStyle', 'goatee', 'moustache', 'stubble', 'sideburns'];
const keyOf = name => { if (SETUPS[name]) return { name, base: name, k: 0 }; const m = /^(\D+?)(\d+)$/.exec(name ?? ''); return m && COPIES[m[1]] ? { name, base: m[1], k: +m[2] } : null; };
const at = (v, k) => (typeof v === 'function' ? v(k) : v ?? 0);
function designFace(key, seed) {
  const setup = SETUPS[key.name] ?? COPIES[key.base](key.k), facts = FACTS[key.base] ?? FACTS[key.name] ?? { hair: true };
  const hairline = at(HAIRLINE[key.name] ?? HAIRLINE[key.base], key.k);
  const { setup: _s, ...look } = faceFor(setup, { seed, size: HEAD, hairline, tries: 1 });
  if (!facts.hair) { look.fringe = [...FRINGES.bald]; look.hair = [look.hair[0], 0]; } else if (look.fringe.every(n => !n)) look.fringe = [...FRINGES.receding];
  if (hairline >= 1) look.fringe = look.fringe.map((n, c) => ((c === 0 || c === 7) && n > 3 ? n : Math.min(n, Math.ceil(hairline))));
  if (!facts.copy || facts.smooth) for (const k of FACIAL_HAIR) delete look[k];
  if (facts.beard) { for (const k of FACIAL_HAIR) delete look[k]; look.beard = '#3a2418'; if (facts.beard !== 'jaw') look.beardStyle = facts.beard; }
  if (facts.goatee) look.goatee = '#3a2418';
  if (facts.moustache) look.moustache = '#3a2418';
  if (facts.scar) look.scar = facts.scar;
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
/** The faces episode 3's must stand apart from: every named face of episode 1 and the copies that return, every named
 *  face of episode 2, and the first copy of each of episode 2's armies (they stand beside these on the field). */
let BASE = null, NAMED = null; const COPY = { looks: {}, sigs: [], n: 0 };
function baseSigs() {
  if (BASE) return BASE;
  BASE = [];
  for (const n of [...Object.keys(FACE_SETUPS), ...E2.RETURNING_COPIES]) { const l = episodeFace(n); if (l) BASE.push(faceSignature(l, { size: HEAD })); }
  for (const n of [...Object.keys(E2.SETUPS), ...Object.keys(E2.COPIES).map(t => t + '0')]) { const l = E2.ep2Face(n); if (l) BASE.push(faceSignature(l, { size: HEAD })); }
  return BASE;
}
function namedFaces() {
  if (NAMED) return NAMED;
  NAMED = { looks: {}, sigs: [], apart: {} };
  for (const name of Object.keys(SETUPS)) { const r = faceApart({ name, base: name, k: 0 }, [...baseSigs(), ...NAMED.sigs], 3); NAMED.looks[name] = r.look; NAMED.sigs.push(r.sig); NAMED.apart[name] = r.n; }
  return NAMED;
}
/** The designed face (its shape; the colours are the figure's own, ep3Look) of a person of the episode by the figure's
 *  name: the named in SETUPS' order, then the copies round by round, each apart from episodes 1 and 2, the named and the
 *  200 copies before it. null for a name the episode does not design. */
export function ep3Face(name) {
  const key = keyOf(name); if (!key) return null;
  const N = namedFaces(); if (SETUPS[key.name]) return N.looks[key.name];
  while (!COPY.looks[key.name]) {
    const i = COPY.n++;
    for (const t of Object.keys(COPIES)) { const r = faceApart({ name: t + i, base: t, k: i }, [...baseSigs(), ...N.sigs, ...COPY.sigs.slice(-200)], 5 + i * 3.7); COPY.looks[t + i] = r.look; COPY.sigs.push(r.sig); }
    if (i > 400) return null;
  }
  return COPY.looks[key.name];
}
/** How many features of shape each named face stands from its nearest (episodes 1 and 2 and those before it). */
export const namedApart = () => ({ ...namedFaces().apart });

const toLuma = (c, max) => { const l = lumaOf(c); if (l <= max) return c; const k = Math.max(0, max) / Math.max(1, l), n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * k).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
/** A look's colours from the figure's own (episode 2's ep2Look, on a shape of this episode or another's). */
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
  if (lumaOf('#efeae2') < 1.31 * lumaOf(skin)) look.sclera = '#fcfaf5';
  if (!hair) look.hair[0] = toLuma(hairC, lumaOf(skin) - 46);
  if (look.beard && !f.beard && Math.abs(lumaOf(look.beard) - lumaOf(skin)) < 45) look.beard = toLuma(look.beard, lumaOf(skin) - 50);
  return look;
}
/** A figure's acting face: its designed face in the figure's own colours. */
export function ep3Look(a) { const shape = ep3Face(a.name); return shape ? colourLook(a, shape) : null; }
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
export function dressEp3(a, { faces = true, surface = true } = {}) {
  carryAsDesigned(a);
  if (!(faces && canAct(a))) { if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin }); return []; }
  return wearLook(a, ep3Look(a), { surface });
}
/**
 * One of episode 2's people grown old (chapters IV-VI, review: "aged variants of Haldor and Galen"): episode 2's figure
 * and episode 2's face (ep2Face by the figure's name: the same man), its hair and beard greyed, the years' lines in it
 * (the face kit's age: crow's feet and the lines by the mouth at 2; a line across the brow and jowls at 3).
 * o: { hair, beard, beardStyle, goatee, moustache, age }.
 */
export function dressAged(a, { hair = '#d8d4cc', beard = null, beardStyle = 'full', goatee = null, moustache = null, age = 3 } = {}) {
  carryAsDesigned(a);
  const kit = a.userData.kit;
  kit.hair = hair; kit.face = { ...(kit.face ?? {}), brow: hair, ...(beard ? { beard } : {}), ...(goatee ? { goatee } : {}), ...(moustache ? { moustache } : {}) };
  const shape = E2.ep2Face(a.name); if (!shape) return [`no face of episode 2 for "${a.name}"`];
  const look = colourLook(a, shape);
  look.hair = [hair, look.hair?.[1] ?? 1];
  look.age = Math.max(look.age === true ? 1 : look.age ?? 0, age);
  if (beard) { look.beard = beard; if (beardStyle === 'jaw') delete look.beardStyle; else look.beardStyle = beardStyle; }
  if (look.moustache) look.moustache = moustache ?? hair;
  if (look.goatee) look.goatee = goatee ?? hair;
  look.who = `${a.name} (aged)`;
  return wearLook(a, look);
}
