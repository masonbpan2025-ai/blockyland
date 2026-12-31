// Episode 2 of The Age of Broken Blocks, "Honor the Emperor, Repel the Raiders": the figures the episode adds, and how
// it dresses them (CONTINUITY.md section 1). Built on the series' cast kit (brokenCastGemini4.js `person` and its
// pieces), armoured with the character-surface pieces (cineFigureSurface.js), armed with the game's items
// (minecraftWeapons.js), and given acting faces designed for each person (cineFaceAct.js faceFor), apart from every face
// of episode 1. The figures episode 1 already has (the Emperor, the Herald, Florin, Aaron, the Qi scholar, the Yan
// scouts) are episode 1's, built and dressed by episode 1's calls (castIndex.js).
//
// Also here: the game's beasts the episode needs that the horse-riding skill does not build yet (the donkey, the
// llama; clips/INVENTIONS.md P-5, P-6) and the warhorse in the game's golden horse armour.
import * as T from 'three';
import * as C from '../../brokenCastGemini4.js';
import { part, paintedFace, boxMaterials, canvasTexture } from '../../ironFigure.js';
import { replacePaintedFace, auditFaceDesign, faceFor, faceSignature, faceDistance, skinToneOf, FRINGES, VARIETY_RULES } from '../../cineFaceAct.js';
import { surfaceFigure, hairOnBox, helmet, pauldrons, cuffs, breastplate, belt as surfaceBelt, hood as surfaceHood, plate, mosaic, STEEL } from '../../cineFigureSurface.js';
import { createMinecraftSword, createMinecraftShield } from '../../minecraftWeapons.js';
import { carryAsDesigned, canAct, episodeFace, irisFor, lumaOf, FACE_SETUPS } from '../episode-1/brokenDressGemini4.js';
import { createRideHorse, BEASTS } from '../../cineRide.js';
import { cube } from '../../../mobVisuals/vanillaModel.js';
import { giltHelmet, giltPauldrons, giltBreastplate } from './armour.js';
import { gildBarding } from './barding.js';
import * as W from '../../cineWardrobe.js';

const K = C.CAST_KIT, { person, cape, compose } = K, S = K.SKIN;
const LOOK = { density: 80 };

// ------------------------------------------------------------------ the realms' colours
/** Qi: azure and gold (STORY: "Qi's massive azure host", "azure-and-gold swordsmen"); Florin's blue is episode 1's. */
export const QI = { azure: '#2a62c4', deep: '#1c4590', gold: '#e4b838', cream: '#ece4d0' };
/** Luvale: teal and white (STORY I.5: "teal-and-white banners"). */
export const LU = { teal: '#1d8a88', deep: '#146462', white: '#ece8de' };
/** Sorrel (Song): rust and cream, so its rout reads apart from Qi's azure and Luvale's teal. */
export const SORREL = { rust: '#a8502a', deep: '#7a3a1e', cream: '#e2d4b2' };
/** The game's golden armour (src/armourPalettes.js `golden`: main #f6d23e, dark #af8c17, light #fff596), as plates. */
export const GILT = { base: '#a8831c', mid: '#e0b432', plateC: '#f6d23e' };
/** The game's golden horse armour (src/horseInspector.js: golden_horse_armor 0xecc34f). */
export const GOLD_HORSE_ARMOUR = 0xecc34f;

// ------------------------------------------------------------------ painters (clean flat colour: surfaceFigure redraws them on the figure's pixel)
const flat = c => g => g.r(0, 0, 1, 1, c);
const band = (c, y, h) => g => g.r(0, y, 1, h, c);
const hem = (c, h = .08) => g => g.r(0, 1 - h, 1, h, c);
const midStripe = (c, w = .2) => g => g.r(.5 - w / 2, 0, w, 1, c);
const tabard = (c, trim) => g => { g.r(.22, 0, .56, 1, c); g.r(.22, 0, .05, 1, trim); g.r(.73, 0, .05, 1, trim); g.r(.22, .9, .56, .1, trim); };
const lapels = (trim, inner) => g => { if (inner) g.r(.36, 0, .28, .6, inner); for (let i = 0; i < 10; i++) { const u = i / 9; g.r(.12 + u * .3, u * .6, .1, .07, trim); g.r(.78 - u * .3, u * .6, .1, .07, trim); } };
const ermine = g => { g.r(0, 0, 1, 1, '#f0ece2'); for (let i = 0; i < 6; i++) g.r(.06 + i * .16, i % 2 ? .25 : .55, .05, .2, '#1c1a1e'); };
const furPaint = c => g => { g.r(0, 0, 1, 1, c); g.r(0, .7, 1, .3, shade(c, .84)); };
function shade(c, k) { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); }
const nth = (k, list) => list[((k % list.length) + list.length) % list.length];

// ------------------------------------------------------------------ pieces
/** The top of the shoulders on a figure's chest bone (the kit's, cineBodies.js neckClashes keeps everything under it). */
const shoulderLine = f => { const To = f.spec.torso; return To.size[1] * (1 - (To.waist ?? .35)); };
/** A mantle on the shoulders, its top 4 cm under the shoulder line (as the kit's: nothing fixed to the chest rises
 *  into the space the head turns in; film/README.md general guideline 8). */
function mantle(f, paint, { w, h = .14, d } = {}) {
  const [tw, , td] = f.spec.torso.size, top = shoulderLine(f) - .04, W = w ?? tw + .06, D = d ?? td + .12;
  return part(f.chest, [W, h, D], [0, top - h / 2, 0], { all: paint });
}
/** A cape hung behind a breastplate: the kit's cape, moved back clear of the plate's shell. */
function capeOver(f, c, o = {}) { const g = cape(f, c, { ragged: false, ...o }); g.position.z = .225; return g; }
/** A horsehair crest of a colour on a surface helmet, in place of its steel one. */
function crestOf(f, colour) {
  const h = f.props.helmet; if (!h) return;
  const [, hh, hd] = f.spec.head.size, off = .035;
  h.getObjectByName('helmet crest')?.removeFromParent();
  plate(h, [.085, .09, hd + 2 * off + .03], [0, hh + off + .045, 0], { kind: 'cloth', colour, name: 'helmet crest', bevel: .01 });
}
/** The board's gap from the fist: the kit's .125 for episode 2 (unchanged). Episode 3 sets .17 for its own pages
 *  (episode-3/castIndex.js), where the board stood 3-10 cm into the forearm and upper arm (check-film-grips 'through'). */
let shieldGripGap = .125;
export function setShieldGripGap(v) { shieldGripGap = v; }
/** A realm's shield: the game's, in the realm's planks and trim (createMinecraftShield, in the left fist). */
function realmShield(f, { plankColor, plankDark, trimColor, rimEdgeColor = '#475569', gripGap = shieldGripGap }) {
  const sh = createMinecraftShield(f.handL, { plankColor, plankDark, trimColor, rimEdgeColor, handleColor: '#3a2212', gripGap });
  sh.userData.mcShield = true; f.props.shield = sh; return sh;
}
const QI_SHIELD = { plankColor: QI.azure, plankDark: QI.deep, trimColor: QI.gold, rimEdgeColor: '#8a6a1a' };
const LU_SHIELD = { plankColor: LU.teal, plankDark: LU.deep, trimColor: LU.white, rimEdgeColor: '#6a7a7a' };
const SORREL_SHIELD = { plankColor: SORREL.rust, plankDark: SORREL.deep, trimColor: SORREL.cream, rimEdgeColor: '#5a4a3a' };
const YAN_SHIELD = { plankColor: '#3a4050', plankDark: '#262a36', trimColor: '#e8e6e0', rimEdgeColor: '#6a6e78' };
export { YAN_SHIELD, realmShield };
/** The kit's sword, carried as the kit's guards carry it (episode 1's gameItems makes it the game's iron sword). */
export function kitSword(f) { f.props.sword = C.sword(f.handR); f.props.sword.rotation.x = -Math.PI / 2; return f.props.sword; }
/** A band round the head over the hair (a cook's, a light soldier's): worn, it ends above the brows. */
const headBand = (f, colour) => { const b = part(f.head, [.53, .06, .53], [0, .6, 0], { all: flat(colour) }); b.userData.worn = true; return b; };

/** Haldor's three-pound gold buckle (STORY P.1, I.7: "an absurdly huge three-pound solid-gold emerald belt buckle") on a
 *  belt of the surface kit: a gold plate 24 x 18 cm with an emerald; from II.1 on, the arrow's dent beside it (R3). */
function goldBuckle(f, { dent = false } = {}) {
  const g = surfaceBelt(f, { colour: '#3a2416', buckle: QI.gold }), [, th, d] = f.spec.torso.size, y = th * (f.spec.torso.waist ?? .35) - .07, z = -(d / 2 + .036);
  g.getObjectByName('buckle')?.removeFromParent();
  plate(g, [.24, .18, .04], [0, y, z - .02], { kind: 'gold', colour: '#e8b830', name: 'gold buckle', bevel: .012 });
  plate(g, [.07, .07, .02], [-.045, y, z - .05], { kind: 'cloth', colour: '#1fc85a', name: 'buckle emerald', bevel: .006 });
  if (dent) {
    plate(g, [.05, .05, .006], [.06, y + .02, z - .043], { kind: 'gold', colour: '#8a6410', name: 'arrow dent rim', bevel: .002 });
    plate(g, [.024, .024, .006], [.06, y + .02, z - .045], { kind: 'steel', colour: '#2a1e08', name: 'arrow dent', bevel: .002 });
  }
  f.props.buckle = g; return g;
}

// ------------------------------------------------------------------ the people the story names (CONTINUITY.md 1.2)
/** Haldor (齐桓公): on the race (P, I) in his azure riding tunic; armour: true, in gilded armour with the golden helmet
 *  and the dented buckle (III-V). One face for both (`haldor`). */
export function haldor({ armour = false } = {}) {
  const f = person({
    name: 'haldor', skin: '#be8e6e', hair: '#3a2416', robe: QI.azure, tall: 1.03, wide: .52,
    front: compose(flat(QI.azure), lapels(QI.gold, QI.deep), band(QI.gold, .9, .1)),
    side: flat(QI.azure), back: flat(QI.azure),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold, .12))],
    legs: '#2a2f45', boot: '#5a3a22', bootBand: .34, sleeve: armour ? QI.deep : QI.azure, cuff: QI.gold,
    face: { iris: '#3a6a2a', brow: '#2a1a10', moustache: '#2a1a10' },
    extras: f => {
      goldBuckle(f, { dent: armour });
      if (armour) {
        // (the kit's pieces, painted as gold and not steel, the helmet in relief: armour.js, cast redesign 2026-12-11)
        giltBreastplate(f, { base: GILT.base, mid: GILT.mid, plateC: GILT.plateC, seed: 21 });
        giltPauldrons(f, { base: GILT.base, mid: GILT.mid, plateC: GILT.plateC, seed: 23 });
        cuffs(f, { colour: GILT.base, band: GILT.mid, kind: 'gold', seed: 25 });
        giltHelmet(f, { base: GILT.base, mid: GILT.mid, plateC: GILT.plateC, seed: 27, relief: true }); crestOf(f, QI.azure);
        capeOver(f, QI.deep, { len: 1.12, trim: QI.gold });
      } else cape(f, QI.deep, { len: 1.1, ragged: false, trim: QI.gold });
    },
  });
  return f;
}
/** Haldor crowned (B-23, 2026-12-14: STORY I.8 on, in the Gilded Throne Hall): his own look (haldor() above) with Xander's crooked gold crown fitted to his head, by xander()'s own call and set
 *  (below: C.crown at the head's top, turned .17 and .03 to the side), a new entry, nothing of the others changed. */
export function haldorCrowned() { const f = haldor(); f.props.crown = C.crown(f.head, .625, { c: '#e4bc3c', gem: false, w: .54 }); f.props.crown.rotation.z = .17; f.props.crown.position.x = .03; return f; }
/** Bors (鲍叔牙): Haldor's guardian, in navy steel over azure, with a full short beard; the Qi shield and a sword. */
export function bors() {
  return person({
    name: 'bors', skin: S.villager, hair: '#4a3020', robe: QI.azure, tall: 1.06, wide: .56,
    front: compose(flat(QI.azure), tabard(QI.deep, QI.gold)), side: flat(QI.azure), back: flat(QI.azure),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold))], legs: '#2a2f45', boot: '#3a2618', sleeve: QI.deep,
    face: { iris: '#3a5a8a', brow: '#3a2416', beard: '#4a3020' },
    extras: f => {
      breastplate(f, { glow: null, seed: 31 }); pauldrons(f, { glow: null, seed: 33 }); cuffs(f, { seed: 35 });
      surfaceBelt(f, { colour: '#3a2416', buckle: STEEL.mid });
      kitSword(f); realmShield(f, QI_SHIELD);
    },
  });
}
/** Galen (管仲): "a slate-robed archer" (P.1): a slate-grey scholar's robe, a black scholar's cap, a thin goatee. His bow
 *  is the archery kit's (castIndex.js: the archer of the cast). */
export function galen() {
  const SL = '#4c5462', DK = '#2c323c';
  return person({
    name: 'galen', skin: '#c9a487', hair: '#161210', robe: SL, tall: 1.02, wide: .48,
    front: compose(flat(SL), lapels(DK, '#6a7280'), band(DK, .62, .06)), side: flat(SL), back: flat(SL),
    skirt: [SL, .3, compose(flat(SL), hem(DK, .12))], legs: DK, boot: '#2a1e16', sleeve: SL, cuff: DK,
    face: { iris: '#5a4220', brow: '#161210', goatee: '#161210' },
    extras: f => { W.topknot(f, '#161210', { cap: '#1e2228', pin: '#c9ccd2' }); W.wristWraps(f, '#4a2e1c', { sides: ['L'], kind: 'leather', h: .2 }); W.sash(f, DK, { jade: '#7fd0a8', ends: false }); },   // (2026-12-28: the scholar's capped topknot and its pin; the bow arm's leather guard)
  });
}
/** Jasper (公子纠): the fussy prince in lavender and pale blue silk with gold, a fur-edged mantle, clean-shaven (a thin
 *  black moustache on his pale face read as an open mouth on the cast page). */
export function jasper() {
  const LAV = '#9a8ac8', PB = '#b8cce8';
  return person({
    name: 'jasper', skin: S.pale, hair: '#1a1416', robe: LAV, tall: .98, wide: .5,
    front: compose(flat(LAV), lapels(QI.gold, PB), band(QI.gold, .62, .06)), side: flat(LAV), back: flat(LAV),
    skirt: [LAV, .3, compose(flat(LAV), hem(QI.gold, .12))], legs: '#5a4a7a', boot: '#4a3020', sleeve: PB, cuff: QI.gold,
    face: { iris: '#4a3a7a', brow: '#1a1416' },
    extras: f => { mantle(f, furPaint('#e8e0d0'), { h: .12 }); W.topknot(f, '#1a1416', { cap: '#c8a8e0', band: QI.gold, pin: '#e0c060', size: 1.1 }); },   // (2026-12-28: a prince's small cap and gold pin)
  });
}
/** Duke Xander (齐襄公): the duke of Qi in azure and gold, an ermine mantle, a crooked gold crown, a pointed beard. */
export function xander() {
  return person({
    name: 'xander', skin: '#d2a48c', hair: '#7a3a1a', robe: QI.azure, tall: 1.04, wide: .58,
    front: compose(flat(QI.azure), lapels(QI.gold, QI.cream), band(QI.gold, .62, .07)), side: flat(QI.azure), back: flat(QI.azure),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold, .14))], legs: '#1c2a5a', boot: '#3a2418', sleeve: QI.azure, cuff: QI.gold,
    face: { iris: '#2a5a8a', brow: '#6a3014', beard: '#7a3a1a' },
    extras: f => {
      mantle(f, ermine, { h: .15 });
      cape(f, '#7a1a2e', { len: 1.12, ragged: false, trim: QI.gold });
      f.props.crown = C.crown(f.head, .625, { c: '#e4bc3c', gem: false, w: .54 });
      f.props.crown.rotation.z = .17; f.props.crown.position.x = .03; // crooked (STORY I.3: "his circlet crooked"; it flies off in I.4)
    },
  });
}
/** Wylan (公孙无知): Xander's cousin, in a dark teal-blue coat with bronze, olive skin, moustache and chin beard; a sword. */
export function wylan() {
  const TB = '#1f4a5a', BR = '#b07a3a';
  return person({
    name: 'wylan', skin: S.olive, hair: '#141414', robe: TB, tall: 1.0, wide: .5,
    front: compose(flat(TB), lapels(BR, '#2e6a7a'), K.belt('#2a1a10', BR, .64)), side: flat(TB), back: flat(TB),
    skirt: [TB, .3, compose(flat(TB), hem(BR))], legs: '#1a2a30', boot: '#2a1a10', sleeve: TB, cuff: BR,
    face: { iris: '#5a3a1a', brow: '#141414', moustache: '#141414', goatee: '#141414' },
    extras: f => { kitSword(f); W.ponytail(f, '#141414', { tie: BR }); },   // (2026-12-28: long black hair tied behind in bronze)
  });
}
/** Duke Lucian (鲁庄公): Luvale's young duke in teal and white, his breastplate on (III.2), a teal cape. */
export function lucian() {
  return person({
    name: 'lucian', skin: '#c48a66', hair: '#4a2c16', robe: LU.white, tall: 1.0, wide: .5,
    front: compose(flat(LU.white), midStripe(LU.teal, .22)), side: flat(LU.white), back: flat(LU.white),
    skirt: [LU.white, .3, compose(flat(LU.white), hem(LU.teal, .14))], legs: '#2a3a44', boot: '#3a2618', sleeve: LU.teal, cuff: LU.white,
    face: { iris: '#2e6a4a', brow: '#3a2210' },
    extras: f => { breastplate(f, { glow: null, seed: 41 }); capeOver(f, LU.teal, { len: 1.05, trim: LU.white }); W.headband(f, '#b07a3a', { tails: false, h: .05, boss: '#e0b040', kind: 'gold' }); },   // (2026-12-28: a young duke's bronze circlet)
  });
}
/** Luvale's old duke (B-28, 2026-12-14): I.3's "Luvale's visiting duke", murdered at Xander's table, the flash clips 3 and 10 share (clips/flashes/murder.js): Lucian's
 *  teal and white (lucian() above, cut for cut), older: grey hair and a full grey beard, no breastplate (a guest at table, unarmed). */
export function luvaleDuke() {
  return person({
    name: 'luvaleDuke', skin: '#c48a66', hair: '#a49e96', robe: LU.white, tall: .98, wide: .54,
    front: compose(flat(LU.white), midStripe(LU.teal, .22)), side: flat(LU.white), back: flat(LU.white),
    skirt: [LU.white, .3, compose(flat(LU.white), hem(LU.teal, .14))], legs: '#2a3a44', boot: '#3a2618', sleeve: LU.teal, cuff: LU.white,
    face: { iris: '#2e6a4a', brow: '#8a847c', beard: '#a49e96' },
    extras: f => { capeOver(f, LU.teal, { len: 1.05, trim: LU.white }); },
  });
}
/** Corin (曹刿): a plain-clothed villager: undyed wool, a rope belt, stubble. His short copper sword is added by castIndex. */
export function corin() {
  const WOOL = '#a8987a';
  return person({
    name: 'corin', skin: '#a87050', hair: '#2a1a12', robe: WOOL, tall: 1.0, wide: .5,
    front: compose(flat(WOOL), band('#c8b080', .64, .05)), side: flat(WOOL), back: flat(WOOL),
    skirt: [WOOL, .3, flat(WOOL)], legs: '#5a4632', boot: '#3a2a1a', sleeve: WOOL,
    face: { iris: '#4a3a1a', brow: '#2a1a12' },
    extras: f => { W.headband(f, LU.teal); W.wristWraps(f, LU.teal); },   // (2026-12-28: Luvale's teal round his head and wrists)
  });
}
/** The chef (I.4 "the wretched palace chef", II.1-II.2): the game's villager (villager.png on its own boxes: its head,
 *  its long nose, its one brow, its grey robe, its bare arms and legs, its short legs) in the butcher's white apron and
 *  red band, with an acting face (he speaks and reacts): gameMob. */
export const chef = () => gameMob('villager', {
  name: 'chef', tall: .95, legLen: .45, acts: true,
  over: { bodyFront: g => { g.r(1 / 8, 2 / 12, 6 / 8, 10 / 12, '#ece8e0'); g.r(1 / 8, 2 / 12, 6 / 8, 1 / 12, '#d4cec4'); g.r(2 / 8, 0, 1 / 8, 2 / 12, '#d4cec4'); g.r(5 / 8, 0, 1 / 8, 2 / 12, '#d4cec4'); },
    bodySide: g => g.r(0, 5 / 12, 1, 1 / 12, '#d4cec4'), bodyBack: g => g.r(0, 5 / 12, 1, 1 / 12, '#d4cec4') },
  extras: f => { headBand(f, '#a8282a'); },
});
/** The Raider Chief (V.1-V.3): the game's raid captain, a pillager (pillager.png on its own boxes), with an acting face
 *  (he laughs and mocks); the game's iron axe (the kit's axe, after gameItems). The game marks its captain by the
 *  ominous banner on his back, which the game's banner (slab.js createBannerGeometry: one tinted cloth) cannot draw. */
export const raiderChief = () => gameMob('pillager', { name: 'raiderChief', tall: .92, acts: true, extras: f => { f.props.axe = C.axe(f.handR); } });

// ------------------------------------------------------------------ the armies' templates (CONTINUITY.md 1.3), copy k each its own
const SKINS = [S.light, S.villager, '#c48a66', S.dark, '#d2a48c', S.olive];
const HAIRS = ['#2a1a12', '#4a3020', '#141414', '#6a4628', '#3a2414', '#1e1816'];
/** A frontier captain (two in I.3): worn navy steel, a faded azure tabard, a grey fur mantle, an open helmet. */
export function frontierCaptain(k = 0) {
  const FA = '#4a6a9a';
  return person({
    name: `frontierCaptain${k}`, skin: nth(k, ['#b8826a', '#a8785e']), hair: nth(k, ['#4a3a2e', '#8a8478']), robe: FA, tall: 1.02, wide: .54,
    front: compose(flat(FA), tabard('#3a5680', '#9a8a5a')), side: flat(FA), back: flat(FA),
    skirt: [FA, .3, flat(FA)], legs: '#3a3a44', boot: '#3a2a1a', sleeve: '#5a5a62',
    face: { iris: nth(k, ['#3a5a7a', '#5a4a2a']), brow: nth(k, ['#4a3a2e', '#2e2420']) },
    extras: f => { breastplate(f, { glow: null, seed: 51 + k }); mantle(f, flat('#8a8a8e'), { h: .15 }); helmet(f, { glow: null, crest: false, seed: 53 + k }); },
  });
}
/** The ministers of Qi's court (I.3-I.4, II.1; the user, 2026-12-28, of clip 5: "the ministers look too similar without variation in hair style, and one of them look too similar to Haldor"). Eight men, each known by his outline: his hat
 *  or hair, his beard, his build and his robe's own colour; the azure sash (an azure robe's is gold) is what makes them one court. None has Haldor's bare brown head with a moustache. The pieces are cineWardrobe.js's; the faces' own
 *  features are MINISTER_FACES below. k 0-4 speak in clip 5. */
export const MINISTERS = [
  { who: 'the eldest: white hair, a long white beard, the tall black hat', skin: '#d2a48c', hair: '#dcd8d0', robe: '#24386e', inner: QI.cream, trim: QI.gold, tall: .98, wide: .5, face: { iris: '#2a5a8a', brow: '#a8a296', beard: '#dcd8d0' }, sash: QI.gold, jade: '#5fc48e', wear: f => { W.hat(f, 'tall', '#1c1e26', { trim: '#8a6a24' }); W.longBeard(f, '#dcd8d0'); } },
  { who: 'the stout one: bald on top, ginger mutton chops, a plum robe', skin: '#d99a7c', hair: '#a8542a', robe: '#6a2f55', inner: '#d8b8a0', trim: '#c8a040', tall: .97, wide: .62, face: { iris: '#2e6a4a', brow: '#7a3a1a', beard: '#a8542a' }, sash: QI.azure, wear: () => {} },
  { who: 'the young clerk: long black hair tied behind, cream and azure', skin: S.light, hair: '#17141a', robe: '#e6dcc4', inner: QI.azure, trim: QI.azure, tall: 1.03, wide: .46, face: { iris: '#4a3a7a', brow: '#17141a' }, sash: QI.azure, wear: f => { W.ponytail(f, '#17141a', { tie: QI.azure }); W.headband(f, QI.azure, { tails: false, h: .05 }); } },
  { who: 'the fussy one: a pinned topknot in a gold band, a thin moustache, lilac', skin: S.pale, hair: '#2a1c18', robe: '#8a7ab8', inner: '#ece4d0', trim: QI.gold, tall: 1.0, wide: .48, face: { iris: '#13607a', brow: '#2a1c18', moustache: '#2a1c18' }, sash: '#ece4d0', jade: '#7fd0a8', wear: f => W.topknot(f, '#2a1c18', { band: QI.gold, pin: '#e0c060' }) },
  { who: 'the merchant: a round green cap, a black chin beard, an ochre robe', skin: S.dark, hair: '#141014', robe: '#c08a2e', inner: '#5a3018', trim: '#5a3018', tall: .95, wide: .58, face: { iris: '#4a1a8a', brow: '#141014', beard: '#141014' }, sash: QI.azure, wear: f => W.hat(f, 'round', '#1f6a50', { trim: QI.gold }) },
  { who: 'the northerner: a red-brown beard and shaggy hair, moss green, a fur mantle', skin: '#dcae96', hair: '#8a4a24', robe: '#4e6236', inner: '#c8b898', trim: '#8a6a3a', tall: 1.05, wide: .58, face: { iris: '#1d4fa0', brow: '#6a3416', beard: '#8a4a24' }, sash: QI.azure, wear: f => mantle(f, furPaint('#7a6a58'), { h: .13 }) },
  { who: 'the old scholar: a bald head, a grey goatee, plain grey', skin: S.olive, hair: null, robe: '#8a8e96', inner: '#3a3e48', trim: '#3a3e48', tall: .93, wide: .46, face: { iris: '#3a2a1a', brow: '#6a645c', goatee: '#c8c4bc' }, sash: QI.azure, wear: () => {} },
  { who: 'the ceremonies officer: the winged black cap, a rust-red robe', skin: S.villager, hair: '#1e1816', robe: '#8e3a26', inner: QI.cream, trim: '#1e1816', tall: 1.0, wide: .52, face: { iris: '#0b5a30', brow: '#1e1816', moustache: '#1e1816', goatee: '#1e1816' }, sash: QI.azure, jade: '#5fc48e', wear: f => W.hat(f, 'wings', '#1c1e26', { trim: '#1c1e26' }) },
];
/** A Qi noble of the court (MINISTERS above; the ninth man on is the first again in another robe); a sword (I.4). */
export function qiNoble(k = 0) {
  const m = nth(k, MINISTERS), robe = k < MINISTERS.length ? m.robe : nth(k, ['#2a4a8a', '#3a7ab0', '#7a4a6a']);
  return person({
    name: `qiNoble${k}`, skin: m.skin, hair: m.hair, robe, tall: m.tall, wide: m.wide,
    front: compose(flat(robe), lapels(m.trim, m.inner)), side: flat(robe), back: flat(robe),
    skirt: [robe, .3, compose(flat(robe), hem(m.trim))], legs: '#2a2f45', boot: '#3a2618', sleeve: robe, cuff: m.trim,
    face: m.face,
    extras: f => { kitSword(f); W.sash(f, m.sash, { jade: m.jade }); m.wear(f); },
  });
}
/** A Qi swordsman (and the palace guard): navy steel over an azure tabard, an open helmet with an azure crest; the Qi
 *  shield and a sword. */
export function qiSwordsman(k = 0) {
  return person({
    name: `qiSwordsman${k}`, skin: nth(k, SKINS), hair: nth(k, HAIRS), robe: QI.azure, tall: nth(k, [1, 1.03, .98, 1.05]), wide: .52,
    front: compose(flat(QI.azure), tabard(QI.azure, QI.gold)), side: flat(QI.deep), back: flat(QI.deep),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold))], legs: '#2a2f45', boot: '#2a1e16', sleeve: QI.deep,
    face: { iris: nth(k, ['#2a5a8a', '#4a3a1a', '#2e6a4a', '#3a3a7a']), brow: nth(k, HAIRS) },
    extras: f => {
      breastplate(f, { glow: null, seed: 61 }); pauldrons(f, { glow: null, seed: 63 }); cuffs(f, { seed: 65 });
      helmet(f, { glow: null, seed: 67 }); crestOf(f, QI.azure); kitSword(f); realmShield(f, QI_SHIELD);
    },
  });
}
/** A Qi archer: an azure gambeson, a leather jerkin, an open steel cap (the archery kit's bow, castIndex.js). */
export function qiArcher(k = 0) {
  const L = '#6a4428';
  return person({
    name: `qiArcher${k}`, skin: nth(k + 1, SKINS), hair: nth(k + 1, HAIRS), robe: QI.azure, tall: nth(k, [.98, 1.02]), wide: .5,
    front: compose(flat(QI.azure), g => { g.r(.12, 0, .76, .62, L); g.r(.12, .6, .76, .05, '#3a2416'); }), side: flat(QI.azure), back: flat(QI.azure),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold))], legs: '#2a2f45', boot: '#3a2618', sleeve: QI.azure, cuff: '#3a2416',
    face: { iris: nth(k, ['#4a3a1a', '#2a5a8a']), brow: nth(k + 1, HAIRS) },
    extras: f => { helmet(f, { glow: null, crest: false, skirt: .5, seed: 71 }); },
  });
}
/** A Qi heavy cavalryman: gilded steel (gold plates on navy steel), an azure cape and crest; sword and shield. */
export function qiCavalry(k = 0) {
  return person({
    name: `qiCavalry${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 3, HAIRS), robe: QI.deep, tall: nth(k, [1.04, 1]), wide: .54,
    front: compose(flat(QI.deep), tabard(QI.azure, QI.gold)), side: flat(QI.deep), back: flat(QI.deep),
    skirt: [QI.azure, .3, compose(flat(QI.azure), hem(QI.gold))], legs: '#2a2f45', boot: '#2a1e16', sleeve: QI.deep,
    face: { iris: nth(k, ['#3a3a7a', '#4a3a1a']), brow: nth(k + 3, HAIRS) },
    extras: f => {
      // (the kit's pieces, the gold plates painted as gold on steel's material, so a crowd's copies draw what they drew: armour.js)
      giltBreastplate(f, { base: STEEL.base, mid: GILT.mid, plateC: GILT.plateC, seed: 81, mat: 'steel' });
      giltPauldrons(f, { base: STEEL.base, mid: GILT.mid, plateC: GILT.plateC, seed: 83, mat: 'steel' }); cuffs(f, { band: GILT.mid, seed: 85 });
      giltHelmet(f, { base: STEEL.base, mid: STEEL.mid, plateC: GILT.plateC, seed: 87, mat: 'steel' }); crestOf(f, QI.azure);
      capeOver(f, QI.azure, { len: 1.05, trim: QI.gold }); kitSword(f); realmShield(f, QI_SHIELD);
    },
  });
}
/** A Goldport courier: a light azure tunic, a satchel strap, riding boots. */
export function courier(k = 0) {
  const c = nth(k, ['#5a8ad8', '#4a7ac0']);
  return person({
    name: `courier${k}`, skin: nth(k + 3, SKINS), hair: nth(k + 4, HAIRS), robe: c, tall: .98, wide: .48,
    front: compose(flat(c), K.strap('#5a3a22', 1, QI.gold), band('#3a2416', .64, .06)), side: flat(c), back: flat(c),
    skirt: [c, .3, compose(flat(c), hem(QI.gold))], legs: '#3a3a4a', boot: '#5a3a22', bootBand: .34, sleeve: c,
    face: { iris: nth(k, ['#2e6a4a', '#4a3a1a']), brow: nth(k + 4, HAIRS) },
    extras: f => W.hat(f, 'feather', c, { trim: '#5a3a22' }),   // (2026-12-28: the rider's cap and its feather)
  });
}
/** (B-33, 2026-12-15, the captions-dialogue audit on clip 20) An envoy of a smaller realm: the courier's riding cut in his own realm's colour (the
 *  colour of his banner, INVENTIONS I20-2: green, violet or ochre), trimmed with the banner's pale band, not Qi's azure and gold. */
export function envoy(k = 0, c = "#5a8a3a", trim = "#f2f0e4") {
  return person({
    name: `envoy${k}`, skin: nth(k + 3, SKINS), hair: nth(k + 4, HAIRS), robe: c, tall: .98, wide: .48,
    front: compose(flat(c), K.strap("#5a3a22", 1, trim), band("#3a2416", .64, .06)), side: flat(c), back: flat(c),
    skirt: [c, .3, compose(flat(c), hem(trim))], legs: "#3a3a4a", boot: "#5a3a22", bootBand: .34, sleeve: c,
    face: { iris: nth(k, ["#2e6a4a", "#4a3a1a"]), brow: nth(k + 4, HAIRS) },
  });
}
/** A Luvale shield man: a white tunic with teal bands, navy steel, an open helmet with a teal crest; sword and shield. */
export function luShield(k = 0) {
  return person({
    name: `luShield${k}`, skin: nth(k + 1, SKINS), hair: nth(k + 1, HAIRS), robe: LU.white, tall: nth(k, [1.02, .98, 1.04]), wide: .54,
    front: compose(flat(LU.white), midStripe(LU.teal, .18)), side: flat(LU.white), back: flat(LU.white),
    skirt: [LU.white, .3, compose(flat(LU.white), hem(LU.teal, .14))], legs: '#2a3a44', boot: '#2a1e16', sleeve: LU.teal,
    face: { iris: nth(k, ['#4a3a1a', '#2e6a4a']), brow: nth(k + 1, HAIRS) },
    extras: f => { breastplate(f, { glow: null, seed: 91 }); cuffs(f, { seed: 93 }); helmet(f, { glow: null, seed: 95 }); crestOf(f, LU.teal); kitSword(f); realmShield(f, LU_SHIELD); },
  });
}
/** A Luvale archer: a white-and-teal gambeson and a cloth cap (the archery kit's bow, castIndex.js). */
export function luArcher(k = 0) {
  return person({
    name: `luArcher${k}`, skin: nth(k + 4, SKINS), hair: nth(k + 5, HAIRS), robe: LU.teal, tall: nth(k, [.97, 1.01]), wide: .5,
    front: compose(flat(LU.teal), g => { g.r(.16, 0, .68, .6, LU.white); }), side: flat(LU.teal), back: flat(LU.teal),
    skirt: [LU.teal, .3, compose(flat(LU.teal), hem(LU.white))], legs: '#2a3a44', boot: '#3a2618', sleeve: LU.white,
    face: { iris: nth(k, ['#2a5a8a', '#4a3a1a']), brow: nth(k + 5, HAIRS) },
    extras: f => { f.props.cap = K.flatCap(f.head, LU.white, LU.teal, { gem: false }); },
  });
}
/** The captain of Luvale's archers at Longspoon (III.4; NOTES B-25, 2026-12-14: "a commander giving commands"): an archer's
 *  gambeson in the deep teal with the white panel, a steel breastplate and cuffs, an open helmet with a white crest, a brown
 *  moustache on a weathered face; the archery kit's bow, carried (castIndex.js). A new entry: no Luvale officer was in the cast. */
export function luCaptain(k = 0) {
  return person({
    name: `luCaptain${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 3, HAIRS), robe: LU.deep, tall: 1.03, wide: .52,
    front: compose(flat(LU.deep), g => { g.r(.16, 0, .68, .6, LU.white); }), side: flat(LU.deep), back: flat(LU.deep),
    skirt: [LU.deep, .3, compose(flat(LU.deep), hem(LU.white))], legs: '#2a3a44', boot: '#3a2618', sleeve: LU.white,
    face: { iris: '#3a5a3a', brow: '#4a3020', moustache: '#4a3020' },
    extras: f => { breastplate(f, { glow: null, seed: 97 }); cuffs(f, { seed: 99 }); helmet(f, { glow: null, seed: 101 }); crestOf(f, LU.white); },
  });
}
/** A Luvale swordsman of the reserves: light, a teal tunic and a white sash, a teal band over his hair; a sword.
 *  (Cast redesign, 2026-12-11: he read as the game's Steve with a cap (alliance-rush round 01, t035700). Now a light
 *  soldier in the same teal and white: a quilted gambeson (a darker thread every third pixel, both ways, on the
 *  figure's own pixel grid), a leather belt at the waist, leather bracers on the forearms, dark teal-grey hose, and a
 *  head wrap of teal over a white turn with its knot painted at the back. All of it paint or the kit's boxes: no piece
 *  that would add a draw to a crowd's copies.) */
const quilt = (line, cols, rows, { across = true, down = true } = {}) => g => {
  if (down) for (let x = 2; x < cols - 1; x += 3) g.r(x / cols, 0, 1 / cols, 1, line);
  if (across) for (let y = 2; y < rows - 1; y += 3) g.r(0, y / rows, 1, 1 / rows, line);
};
const LU_LEATHER = '#5a3a24', LU_BELT = '#4a2e1c', LU_HOSE = '#2a3a44';
function headWrap(f) {
  // one box, as the band it replaces (a second box, the knot, was a mesh more in every crowd: clip 12's wall shot +6
  // draws), its knot painted at the back (+z): the ends in the deep teal across both turns
  const wrap = compose(flat(LU.teal), g => g.r(0, .5, 1, .5, LU.white));
  const w = part(f.head, [.55, .12, .55], [0, .57, 0], { all: wrap, top: flat(LU.teal), back: compose(wrap, g => g.r(.39, 0, .22, 1, LU.deep)) });
  w.userData.worn = true; return w;
}
export function luSwordsman(k = 0) {
  return person({
    name: `luSwordsman${k}`, skin: nth(k + 5, SKINS), hair: nth(k, HAIRS), robe: LU.teal, tall: nth(k, [1, 1.03]), wide: .5,
    front: compose(flat(LU.teal), quilt(LU.deep, 8, 12), g => { for (let i = 0; i < 8; i++) g.r(.1 + i * .1, .08 + i * .07, .14, .07, LU.white); }),
    side: compose(flat(LU.teal), quilt(LU.deep, 5, 12)), back: compose(flat(LU.teal), quilt(LU.deep, 8, 12)),
    skirt: [LU.teal, .3, compose(flat(LU.teal), quilt(LU.deep, 9, 5, { across: false }), g => { g.r(0, 0, 1, .2, LU_BELT); g.r(4 / 9, 0, 1 / 9, .2, '#b89a5a'); }, hem(LU.white, .2))],
    legs: LU_HOSE, boot: '#3a2618', sleeve: compose(flat(LU.teal), quilt(LU.deep, 4, 12, { down: false })), cuff: LU_LEATHER,
    face: { iris: nth(k, ['#4a3a1a', '#2e6a4a']), brow: nth(k, HAIRS) },
    extras: f => { headWrap(f); kitSword(f); },
  });
}
/** A Sorrel soldier: rust and cream, an open steel cap; sword and shield (banners and a rout only). */
export function sorrelSoldier(k = 0) {
  return person({
    name: `sorrelSoldier${k}`, skin: nth(k + 2, SKINS), hair: nth(k + 2, HAIRS), robe: SORREL.rust, tall: nth(k, [1, .98]), wide: .52,
    front: compose(flat(SORREL.rust), tabard(SORREL.cream, SORREL.deep)), side: flat(SORREL.rust), back: flat(SORREL.rust),
    skirt: [SORREL.rust, .3, compose(flat(SORREL.rust), hem(SORREL.cream))], legs: '#3a2a20', boot: '#2a1e16', sleeve: SORREL.rust,
    face: { iris: nth(k, ['#4a3a1a', '#2a5a8a']), brow: nth(k + 2, HAIRS) },
    extras: f => { cuffs(f, { seed: 97 }); helmet(f, { glow: null, crest: false, skirt: .5, seed: 99 }); kitSword(f); realmShield(f, SORREL_SHIELD); },
  });
}
/** A raider with a crossbow: the game's pillager as the game draws it (pillager.png on its boxes, its own face), the
 *  game's crossbow. */
export const raiderPillager = (k = 0) => gameMob('pillager', { name: `raiderPillager${k}`, tall: nth(k, [.88, .86, .9]), extras: f => { f.props.crossbow = C.redstoneCrossbow(f.handR, false); } });
/** A raider with an axe: the game's vindicator as the game draws it (illager/vindicator.png, its own face), the game's
 *  iron axe. */
export const raiderVindicator = (k = 0) => gameMob('vindicator', { name: `raiderVindicator${k}`, tall: nth(k, [.9, .87]), extras: f => { f.props.axe = C.axe(f.handR); } });

// ------------------------------------------------------------------ the game's villager and illagers (src/mobs.js)
/** The game's villager and illagers as src/mobs.js draws them (spawnVillager, spawnPillager, createIllagerMesh): their
 *  sheets, and each box's place on its sheet in vanilla's box layout [u, v, w, h, d] (atlas pixels); the colours of
 *  their faces (read off the sheets) for an acting face put over the sheet's own. */
export const GAME_MOBS = {
  villager: { sheet: 'assets/entity/villager.png', head: [0, 0, 8, 10, 8], nose: [24, 0, 2, 4, 2], body: [16, 20, 8, 12, 6], leg: [0, 22, 4, 12, 4], arm: [44, 22, 4, 8, 4],
    skin: '#be886c', cloth: '#6e6a66', face: { iris: '#009611', brow: '#332411' } },
  pillager: { sheet: 'assets/entity/pillager.png', head: [0, 0, 8, 10, 8], nose: [24, 0, 2, 4, 2], body: [16, 20, 8, 12, 6], leg: [0, 22, 4, 12, 4], arm: [40, 46, 4, 12, 4],
    skin: '#959b9b', cloth: '#3a2226', face: { iris: '#32663c', brow: '#393939' } },
  vindicator: { sheet: 'assets/entity/illager/vindicator.png', head: [0, 0, 8, 10, 8], nose: [24, 0, 2, 4, 2], body: [16, 20, 8, 12, 6], leg: [0, 22, 4, 12, 4], arm: [40, 46, 4, 12, 4],
    skin: '#959b9b', cloth: '#2e2226', face: { iris: '#325566', brow: '#393939' } },
};
const SHEET_BASE = import.meta.env?.BASE_URL ?? '/';
const SHEETS = {};
/** The pixels of one of the game's pictures (public/assets/...), as a canvas reads them; null with no browser. */
export function gamePixels(path) {
  return (SHEETS[path] ??= (async () => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
    const img = await new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => no(new Error(`no picture at ${path}`)); im.src = SHEET_BASE + path; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    return { width: c.width, height: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
  })());
}
/** A box's six faces on a sheet in vanilla's layout, by ironFigure's names (right +x, front -z: the figure's own). */
function netRects([u, v, w, h, d]) {
  return { right: [u, v + d, d, h], front: [u + d, v + d, w, h], left: [u + d + w, v + d, d, h], back: [u + 2 * d + w, v + d, w, h], top: [u + d, v, w, d], bottom: [u + d + w, v, w, d] };
}
const FACE_ORDER = ['right', 'left', 'top', 'bottom', 'back', 'front'];
/** One face painted texel by texel from the sheet (rows r0..r1 of its rect), 16 canvas pixels a texel, then `over`. */
function sheetFace(px, [x0, y0, rw, rh], { r0 = 0, r1 = rh, flip = false, over = null } = {}) {
  const n = r1 - r0;
  return canvasTexture(rw * 16, n * 16, g => {
    for (let j = r0; j < r1; j++) for (let i = 0; i < rw; i++) {
      const k = ((y0 + j) * px.width + x0 + i) * 4; if (px.data[k + 3] < 128) continue;
      g.r(i / rw, ((flip ? r1 - 1 - j : j) - r0) / n, 1 / rw, 1 / n, `rgb(${px.data[k]},${px.data[k + 1]},${px.data[k + 2]})`);
    }
    over?.(g);
  });
}
/** The six materials of a box from its place on the sheet (rows: only those rows of the sides, for a fist). */
function sheetMaterials(px, box, { rows = null, over = {}, fill } = {}) {
  const R = netRects(box), h = box[3];
  return FACE_ORDER.map(k => {
    const side = !(k === 'top' || k === 'bottom'), rect = !side && rows ? R.bottom : R[k];
    const map = sheetFace(px, rect, { ...(side && rows ? { r0: rows[0], r1: rows[1] } : {}), flip: k === 'top', over: over[k] });
    const m = new T.MeshStandardMaterial({ roughness: .85, metalness: 0, map }); if (fill) m.color.set('#ffffff');
    return m;
  });
}
/** Put the game's sheet on a kit figure's boxes, as src/mobs.js puts it on the mob's: the head (its painted face put
 *  away: the sheet's face is the game's), the body, the legs (no kit feet: the game's legs end square), the arms and
 *  the fists (the arm's last two rows), and the game's nose box (2 x 4 x 2 px, where src/mobs.js sets it). */
function wearSheet(fig, M, px, over = {}) {
  const meshOf = g => g.children.find(o => o.isSkinnedMesh);
  fig.skull.material = sheetMaterials(px, M.head);
  fig.face?.plane?.parent?.remove(fig.face.plane); // the kit's painted face taken off: the sheet's face is the game's
  meshOf(fig.torso).material = sheetMaterials(px, M.body, { over: { front: over.bodyFront, right: over.bodySide, left: over.bodySide, back: over.bodyBack } });
  for (const k of ['L', 'R']) {
    meshOf(fig['leg' + k]).material = sheetMaterials(px, M.leg);
    for (const c of [...fig['shin' + k].children]) if (c.isMesh) fig['shin' + k].remove(c);
    meshOf(fig['arm' + k]).material = sheetMaterials(px, M.arm);
    if (fig['fist' + k]) fig['fist' + k].material = sheetMaterials(px, M.arm, { rows: [M.arm[3] - 2, M.arm[3]] });
  }
  const [hw, hh, hd] = fig.spec.head.size, nose = new T.Mesh(new T.BoxGeometry(.125, .25, .125), sheetMaterials(px, M.nose));
  nose.position.set(0, hh / 2 - .15, -hd / 2 - .0625); nose.castShadow = nose.receiveShadow = true; nose.name = 'game nose';
  nose.userData.worn = false; nose.userData.gameNose = true; fig.head.add(nose); fig.props.gameNose = nose;
}
/** One of the game's villagers or illagers as a film figure: the cast kit's rig (it walks, turns, holds and acts as
 *  every figure of the film) under the game's own sheet and shape. acts: an acting face (FACIAL_ACTING.md) over the
 *  sheet's face for one the story gives lines and reactions; the rank and file keep the game's face. */
export async function gameMob(kind, { name, tall = .9, legLen = .75, acts = false, over = {}, extras } = {}) {
  const M = GAME_MOBS[kind], px = await gamePixels(M.sheet);
  const fig = person({ name, skin: M.skin, robe: M.cloth, tall, wide: .5, legLen, skirt: false, nose: false, legs: M.cloth, boot: M.cloth, sleeve: M.cloth, face: { ...M.face }, extras });
  if (px) wearSheet(fig, M, px, over);
  fig.userData.gameMob = kind; fig.userData.gameMobActs = acts;
  return fig;
}

// ------------------------------------------------------------------ returning figures in a new look (CONTINUITY.md 1.1)
/** Every box of a figure's body (not its head, not what it holds), with its size, for a change of clothes. */
function bodyBoxes(fig) {
  const props = new Set(Object.values(fig.props ?? {}).filter(p => p?.isObject3D)), under = (o, set) => { for (; o; o = o.parent) if (set.has(o)) return true; return false; };
  const head = new Set([fig.head]), out = [];
  fig.traverse(o => { if (o.isMesh && Array.isArray(o.material) && o.material.length === 6 && !under(o, head) && !under(o, props)) { const p = o.geometry.parameters ?? {}; out.push({ o, w: p.width ?? 0, h: p.height ?? 0, d: p.depth ?? 0 }); } });
  return out;
}
const near = (a, b, e = .02) => Math.abs(a - b) < e;
const px = m => Math.max(1, Math.round(m * 16));
/** Lord Florin retired (STORY I.2: "in silk robe and house slippers"): episode 1's Florin (C.florin, dressed by episode
 *  1's calls: his face, hair and cap as his cast page has them), then this: a vermilion silk dressing gown with gold
 *  lapels and a gold sash, wide gold-edged sleeves, its tail gold-hemmed, silk trousers and velvet house slippers with a
 *  gold band; his sceptre put away. Put on after the dressing, as episode 1 puts on his nightclothes
 *  (fig.wear('pyjamas')), painted as CHARACTER_SURFACE.md paints cloth (mosaic: clean pixels 1/16 m). */
export function silkRobe(fig) {
  const SILK = '#b03a2c', SILK_L = '#c25444', G = '#e8b830', VEL = '#5a1830';
  const cloth = (c, cols, rows, seed, over) => mosaic(c, cols, rows, { kind: 'cloth', seed, over });
  for (const { o, w, h, d } of bodyBoxes(fig)) {
    let faces = null;
    if (near(w, .25) && near(h, .1) && near(d, .29)) faces = { all: cloth(VEL, 4, 2, 7, g => g.r(0, 0, 1, .5, G)), top: cloth(VEL, 4, 5, 8, g => g.r(0, .2, 1, .2, G)), bottom: '#d8c8a8' }; // a slipper
    else if (h < .13) continue;                                                                                                      // hands, the gold bands: his own
    else if (near(h, .75) && near(w, .23)) faces = { sides: cloth(SILK, 4, px(h), 4, g => g.r(0, .74, 1, .26, G)), top: SILK };      // a sleeve, its wide gold cuff
    else if (near(h, .75) && near(w, .24)) faces = { sides: cloth(SILK_L, 4, px(h), 5, g => g.r(0, .92, 1, .08, shade(SILK_L, .8))), top: SILK }; // silk trousers to the ankle
    else if (near(h, .75)) faces = { front: cloth(SILK, px(w), px(h), 1, compose(lapels(G, '#f0e6d2'), band(G, .62, .08))), back: cloth(SILK, px(w), px(h), 2, band(G, .62, .08)), sides: cloth(SILK, px(d), px(h), 3, band(G, .62, .08)), top: SILK, bottom: SILK }; // the gown, its sash
    else faces = { sides: cloth(SILK, Math.max(px(w), px(d)), px(h), 6, hem(G, .2)), top: SILK, bottom: SILK };                         // its tail, hemmed
    const n = boxMaterials([w, h, d], faces, LOOK); if (!faces.bottom) n[3] = o.material[3]; o.material = n;
  }
  if (fig.props.sceptre) fig.props.sceptre.visible = false;
  fig.userData.look = 'silk robe and house slippers';
  return fig;
}
/** Lord Aaron barefoot (STORY V.1: "races barefoot onto the snow-covered wall"): episode 1's Aaron (dressed by episode
 *  1's calls) with bare feet and ankles in his own skin, his trousers and their fur wraps as they are. After the dressing. */
export function bareFeet(fig) {
  const skin = fig.userData.kit?.skin ?? S.dark, TR = '#2a1e18';
  for (const { o, w, h, d } of bodyBoxes(fig)) {
    let faces = null;
    if (near(w, .24) && h > .5) faces = { sides: mosaic(TR, 4, px(h), { kind: 'cloth', seed: 5, over: g => { g.r(0, .66, 1, .12, '#eae8e2'); g.r(0, .78, 1, .22, skin); } }), top: TR, bottom: skin };
    else if (near(w, .25) && near(h, .1) && near(d, .29)) faces = { all: mosaic(skin, 4, 2, { kind: 'skin', seed: 9 }), front: mosaic(skin, 4, 2, { kind: 'skin', seed: 10, over: g => { for (const x of [.24, .49, .74]) g.r(x, .45, .03, .55, shade(skin, .72)); } }), top: mosaic(skin, 4, 5, { kind: 'skin', seed: 11 }), bottom: shade(skin, .8) };
    if (!faces) continue;
    o.material = boxMaterials([w, h, d], faces, LOOK);
  }
  fig.userData.look = 'barefoot';
  return fig;
}

// ------------------------------------------------------------------ faces (FACIAL_ACTING.md section 2b)
const HEAD = [.5, .625];
/** Who each named person is (STORY.md; history in its names line): the face is made from it. */
export const SETUPS = {
  haldor: { role: 'prince', age: 31, sex: 'm', temperament: 'proud', life: 'court' },     // cocky, theatrical; a ruler-to-be
  bors: { role: 'general', age: 38, sex: 'm', temperament: 'stern', life: 'field' },     // honest, steady, loyal
  galen: { role: 'chancellor', age: 35, sex: 'm', temperament: 'cold', life: 'study' },  // cool, dry, deadpan
  jasper: { role: 'prince', age: 33, sex: 'm', temperament: 'haughty', life: 'court' },  // fussy, smug, unhurried
  xander: { role: 'duke', age: 40, sex: 'm', temperament: 'proud', life: 'court' },      // erratic, petulant, unhinged
  wylan: { role: 'schemer', age: 35, sex: 'm', temperament: 'sly', life: 'court' },      // resentful, triumphant
  lucian: { role: 'duke', age: 22, sex: 'm', temperament: 'eager', life: 'court' },      // earnest, impulsive
  luvaleDuke: { role: 'duke', age: 58, sex: 'm', temperament: 'proud', life: 'court' },  // a guest at Xander's table (B-28)
  corin: { role: 'adviser', age: 38, sex: 'm', temperament: 'calm', life: 'field' },     // steady, fearless, flint-eyed
  chef: { role: 'cook', age: 50, sex: 'm', temperament: 'timid', life: 'court' },        // nervous, earnest
  raiderChief: { role: 'captain', age: 46, sex: 'm', temperament: 'cunning', life: 'war' }, // mocking
};
/** The armies' copies, by index. */
export const COPIES = {
  frontierCaptain: k => (k % 2 ? { role: 'veteran', age: 41, sex: 'm', temperament: 'weary', life: 'war' } : { role: 'veteran', age: 46, sex: 'm', temperament: 'grim', life: 'war' }),
  qiNoble: k => ({ role: 'courtier', age: nth(k, [44, 36, 52, 29, 61]), sex: 'm', temperament: nth(k, ['proud', 'wary', 'stern', 'eager', 'weary']), life: 'court' }),
  qiSwordsman: k => ({ role: 'soldier', age: nth(k, [24, 31, 27, 36, 22, 29, 40, 33]), sex: 'm', temperament: nth(k, ['grim', 'stern', 'hard', 'wary', 'eager', 'calm']), life: 'war' }),
  qiArcher: k => ({ role: 'archer', age: nth(k, [21, 28, 34, 25]), sex: 'm', temperament: nth(k, ['wary', 'calm', 'grim']), life: 'war' }),
  qiCavalry: k => ({ role: 'soldier', age: nth(k, [30, 26, 38, 33]), sex: 'm', temperament: nth(k, ['proud', 'hard', 'stern']), life: 'war' }),
  courier: k => ({ role: 'recruit', age: nth(k, [19, 21, 24]), sex: 'm', temperament: 'eager', life: 'field' }),
  luShield: k => ({ role: 'soldier', age: nth(k, [32, 27, 41, 23, 36]), sex: 'm', temperament: nth(k, ['stern', 'calm', 'grim', 'hard']), life: 'field' }),
  luArcher: k => ({ role: 'archer', age: nth(k, [26, 19, 33]), sex: 'm', temperament: nth(k, ['calm', 'wary', 'eager']), life: 'field' }),
  luSwordsman: k => ({ role: 'soldier', age: nth(k, [23, 30, 20, 35]), sex: 'm', temperament: nth(k, ['eager', 'hard', 'calm']), life: 'field' }),
  sorrelSoldier: k => ({ role: 'soldier', age: nth(k, [28, 35, 22]), sex: 'm', temperament: nth(k, ['wary', 'weary', 'grim']), life: 'war' }),
  raiderPillager: k => ({ role: 'soldier', age: nth(k, [34, 27, 42]), sex: 'm', temperament: nth(k, ['cunning', 'hard', 'grim']), life: 'war' }),
  raiderVindicator: k => ({ role: 'soldier', age: nth(k, [38, 30]), sex: 'm', temperament: nth(k, ['hard', 'grim']), life: 'war' }),
  villager: k => ({ role: 'cook', age: nth(k, [33, 47, 26]), sex: 'm', temperament: nth(k, ['timid', 'weary', 'eager']), life: 'field' }), // (B-28, clip 1's border hamlet: the game's villager with an acting face, as the chef)
};
/** What each figure's kit gives its face: hair on the head (none under a helmet or a hood), facial hair, a scar; the
 *  skins are the figures' own (cast.js), read from the figure when its colours go in (ep2Look). */
const FACTS = {
  haldor: { hair: true, moustache: true }, bors: { hair: true, beard: 'full' }, galen: { hair: true, goatee: true },
  jasper: { hair: true }, xander: { hair: true, beard: 'chin' }, wylan: { hair: true, moustache: true, goatee: true },
  lucian: { hair: true }, luvaleDuke: { hair: true, beard: 'full' }, corin: { hair: true, stubble: true }, chef: { hair: false, longNose: true }, raiderChief: { hair: false, longNose: true, scar: 'R', sameSkin: true },
  frontierCaptain: { hair: true, copy: true }, qiNoble: { hair: true, copy: true }, qiSwordsman: { hair: true, copy: true }, qiArcher: { hair: true, copy: true },
  qiCavalry: { hair: true, copy: true }, courier: { hair: true, copy: true }, luShield: { hair: true, copy: true }, luArcher: { hair: true, copy: true },
  luSwordsman: { hair: true, copy: true }, sorrelSoldier: { hair: true, copy: true },
  raiderPillager: { hair: false, copy: true, sameSkin: true, longNose: true }, raiderVindicator: { hair: false, copy: true, sameSkin: true, longNose: true },
  villager: { hair: false, copy: true, longNose: true },
};
/** How far down the face what the head wears comes, in face pixels: a helmet's bowl and brow plate, a hood's brow, a cap. */
const HAIRLINE = { haldor: 1.6, frontierCaptain: 1.6, qiSwordsman: 1.6, qiCavalry: 1.6, luShield: 1.6, qiArcher: 1.6, sorrelSoldier: 1.6,
  raiderPillager: 1, raiderVindicator: 1, villager: .6, galen: .5, luArcher: .5, chef: .6, luSwordsman: .6, xander: .6 };
/** Rulers look like rulers (film/README.md guideline 9): smaller eyes, full brows, no glint, a stern bearing. */
const AUTHORITY = new Set(['haldor', 'xander', 'lucian']);
/** By hand, after faceFor (FACIAL_ACTING.md: "a starting point to make individual by hand"). */
const joined = l => Math.max(l.browW ?? 2, Math.min(2 * l.eyeDX + .2, 2 * (3.9 - l.eyeDX))); // brows that meet over the nose, as the game's villagers and illagers have them
const HAND = {
  // the game's villager and illagers (their sheets' faces, read in rows of 10): the one heavy brow low over both eyes
  // (row 5), the eyes on row 6 two pixels out, the mouth four pixels wide on row 8; the nose is the game's box (gameMob)
  chef: l => ({ browThick: .5, browW: joined({ ...l, eyeDX: 2 }), eyeDX: 2, eyeW: 2, eyeY: .65, nose: false, mouthY: .86, mouthScale: 2 }),
  raiderChief: l => ({ browThick: .5, browW: joined({ ...l, eyeDX: 2 }), eyeDX: 2, eyeW: 2, eyeY: .63, nose: false, mouthY: .86, mouthScale: 2.1 }),
  // the frontier captains came in from a winter on the border: the weather in the face
  frontierCaptain0: { weathered: 1 }, frontierCaptain1: { weathered: 1 },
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
  if (!facts.copy) for (const k of FACIAL_HAIR) delete look[k];
  if (facts.beard) { for (const k of FACIAL_HAIR) delete look[k]; look.beard = '#3a2418'; if (facts.beard !== 'jaw') look.beardStyle = facts.beard; }
  if (facts.goatee) look.goatee = '#3a2418';
  if (facts.moustache) look.moustache = '#3a2418';
  if (facts.stubble) look.stubble = '#3a2418';
  if (facts.scar) look.scar = facts.scar;
  if (facts.sameSkin) { delete look.weathered; for (const k of FACIAL_HAIR) delete look[k]; } // the game's illagers: grey and clean-shaven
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
/** The faces of episode 1 that episode 2's must stand apart from: every named face, and the copies that return. */
export const RETURNING_COPIES = ['qiScholar1', 'yanScout1', 'yanScout2', 'yanScout3'];
let BASE = null, NAMED = null; const COPY = { looks: {}, sigs: [], n: 0 };
function baseSigs() {
  if (BASE) return BASE;
  BASE = [];
  for (const n of [...Object.keys(FACE_SETUPS), ...RETURNING_COPIES]) { const l = episodeFace(n); if (l) BASE.push(faceSignature(l, { size: HEAD })); }
  return BASE;
}
function namedFaces() {
  if (NAMED) return NAMED;
  NAMED = { looks: {}, sigs: [], apart: {} };
  for (const name of Object.keys(SETUPS)) { const r = faceApart({ name, base: name, k: 0 }, [...baseSigs(), ...NAMED.sigs], 1); NAMED.looks[name] = r.look; NAMED.sigs.push(r.sig); NAMED.apart[name] = r.n; }
  return NAMED;
}
/** The designed face (its shape: the colours are the figure's own, ep2Look) of a person of the episode by the figure's
 *  name: the named in SETUPS' order, then the copies round by round (copy 0 of every template, copy 1, ...), each apart
 *  from episode 1's faces, the named and the 200 copies before it. null for a name the episode does not design. */
export function ep2Face(name) {
  const key = keyOf(name); if (!key) return null;
  const N = namedFaces(); if (SETUPS[key.name]) return N.looks[key.name];
  while (!COPY.looks[key.name]) {
    const i = COPY.n++;
    for (const t of Object.keys(COPIES)) { const r = faceApart({ name: t + i, base: t, k: i }, [...baseSigs(), ...N.sigs, ...COPY.sigs.slice(-200)], 1 + i * 3.7); COPY.looks[t + i] = r.look; COPY.sigs.push(r.sig); }
    if (i > 400) return null;
  }
  return COPY.looks[key.name];
}
/** The ministers' own features, put on their designed faces (after the choosing, so nobody else's face moves): the hair over the brow, the beard's cut, the eyes, brows and nose of eight different men. */
const MINISTER_FACES = [
  { fringe: 'receding', beard: 'full', eyeH: 1.4, browThick: .5, weathered: 1 }, { fringe: 'bald', beard: 'chops', eyeH: 1.5, browThick: .5 }, { fringe: 'long', eyeH: 2 }, { fringe: 'highPeak', moustache: true, eyeH: 1.5, browThick: .35 },
  { fringe: 'receding', beard: 'chin', browThick: .5 }, { fringe: 'tufts', beard: 'full', browThick: .5 }, { fringe: 'bald', goatee: true, eyeH: 1.3, weathered: 1 }, { fringe: 'receding', moustache: true, goatee: true },
];
const ministerFace = (shape, k) => W.groomed(shape, nth(k, MINISTER_FACES));
/** How many features of shape each named face stands from its nearest (episode 1's and those before it). */
export const namedApart = () => ({ ...namedFaces().apart });

const toLuma = (c, max) => { const l = lumaOf(c); if (l <= max) return c; const k = Math.max(0, max) / Math.max(1, l), n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * k).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
/** A figure's acting face: its designed face in the figure's own colours (as episode 1's episodeLook puts them in). */
export function ep2Look(a) {
  let shape = ep2Face(a.name); if (!shape) return null;
  const noble = /^qiNoble(\d+)$/.exec(a.name); if (noble) shape = ministerFace(shape, +noble[1]);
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
/** Who has hair with thickness (cineWardrobe.js layeredHair; film/guides/CAST_DIVERSITY.md section 4; the user, 2026-12-28: "improve the cast for both episode 2 and 3 by applying such layered hair design for some characters"): the bare-headed
 *  leads and some of the court. The rest keep the painted hair, so the two kinds are a difference too. Laid on when a figure is dressed, in the hair's colour of that day (an old Haldor's is grey). */
const LOCKS = { corin: 'messy', haldor: 'swept', haldorArmour: 'swept', lucian: 'open', bors: 'curly', xander: 'under' };
export const hairOf = name => LOCKS[name] ?? (m => (m ? [null, null, 'long', null, null, 'messy', null, null][+m[1] % 8] : null))(/^qiNoble(\d+)$/.exec(name ?? ''));
/** Dress one of the episode's new figures as the film will: how it carries what it holds (episode 1's), its acting face,
 *  the hair painted on its one head, its surfaces. Returns the face design's problems (auditFaceDesign). */
export function dressEp2(a, { faces = true, surface = true } = {}) {
  if (a.userData.gameMob) { surface = false; faces &&= !!a.userData.gameMobActs; } // the game's sheet as the game draws it
  carryAsDesigned(a);
  let problems = [];
  if (faces && canAct(a)) {
    const look = ep2Look(a);
    if (look) {
      const size = a.spec.head.size.slice(0, 2), { skinPlane } = replacePaintedFace(a, look, paintedFace);
      a.userData.actingLook = look;
      problems = auditFaceDesign(look, { size, hairline: look.hairline ?? 0 }) ?? [];
      skinPlane.userData.surface = { kind: 'skin', name: 'face skin', designed: true };
      const kit = a.userData.kit, rows = a.spec.head.size[1] / a.spec.head.size[0] > 1.1 ? 10 : 8;
      if (kit.hair) hairOnBox(a, kit.hair, { len: Math.max(look.fringe?.[0] ?? 0, look.fringe?.[7] ?? 0) / rows, skin: skinToneOf(look), seed: 4 });
    } else problems = [`no face designed for "${a.name}"`];
  }
  if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin });
  const locks = hairOf(a.name); if (locks && a.userData.kit?.hair) W.layeredHair(a, a.userData.kit.hair, { style: locks });
  return problems;
}

// ------------------------------------------------------------------ beasts (CONTINUITY.md 1.4)
/** The warhorse: the game's horse at 1.68 with the game's horse armour (src/horseModel.js armorMesh, headArmorMesh,
 *  neckArmorMesh) in the colour of the game's golden horse armour (src/horseInspector.js, as src/horseBehavior.js tints
 *  it). Haldor's (white) and the Qi heavy cavalry's.
 *  (Cast redesign, 2026-12-11: the tinted box read as flat yellow cardboard. The same three meshes now carry barding.js's
 *  gilded barding; 2026-12-12, toned down at the user's word ("too exagerated"): the game's own body and neck boxes,
 *  fitted as the game fits them, in the golden horse armour's gold with the game's few lighter and darker pixels and a
 *  thin line of Qi's azure at the hem, and a small gilt face plate in place of the head box, so the eyes are the
 *  horse's; one gold material; a crowd's copies carry it in two draws where the box took three.) */
export function warhorse({ name = 'warhorse', coat = 'white', size = 1.68 } = {}) {
  const fig = createRideHorse({ name, coat, armour: true, size });
  gildBarding(fig);
  fig.userData.armour = 'golden_horse_armor';
  return fig;
}
/** src/packEquineModel.js coatTexture: the game's donkey coat, its pixels. */
function donkeyCoat() {
  const c = 0x817565, px = new Uint8Array(16 * 16 * 4);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const n = ((x * 13 + y * 17 + x * y * 3) % 11 - 5) * 2, i = (y * 16 + x) * 4; for (let k = 0; k < 3; k++) px[i + k] = ((c >> (16 - k * 8)) & 255) + n; px[i + 3] = 255; }
  const map = new T.DataTexture(px, 16, 16); map.minFilter = map.magFilter = T.NearestFilter; map.colorSpace = T.SRGBColorSpace; map.needsUpdate = true; return map;
}
let DONKEY_SKIN = null;
/**
 * The game's donkey (src/packEquineModel.js createPackEquineModel('donkey'): the horse's rig with the donkey's coat,
 * long dark ears with pale insides, a flat dark mane, a pale muzzle and nostrils, dark ankles, a tufted tail and its two
 * chests) on the film's ridden horse (cineRide.js createRideHorse), at 0.8 of the horse's size as the game scales it, so
 * it walks from a route as a film's horse does. No saddle or bridle: a pack donkey. clips/INVENTIONS.md P-5.
 */
export function donkey({ name = 'donkey', size = 1.68 * .8, chests = true } = {}) {
  const fig = createRideHorse({ name, coat: 'gray', size, tack: false }), h = fig.model;
  const skin = new T.MeshLambertMaterial({ map: DONKEY_SKIN ??= donkeyCoat() }), dark = new T.MeshLambertMaterial({ color: 0x302921 }), pale = new T.MeshLambertMaterial({ color: 0xc1b8a1 });
  fig.traverse(o => { if (o.isMesh && o.material?.map && !o.material.vertexColors) o.material = skin; });
  const box = (parent, nm, size, pos, mat) => { const m = new T.Mesh(new T.BoxGeometry(...size), mat); m.name = nm; m.position.set(...pos); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const skull = fig.skull;
  for (const hinge of fig.ears) { const ear = hinge.children.find(c => c.name === 'ear'); if (!ear) continue; ear.geometry.dispose(); ear.geometry = new T.BoxGeometry(.1, .42, .1); ear.position.y = .31 - hinge.position.y; ear.material = dark; box(ear, 'ear-inner', [.063, .32, .012], [0, .015, .055], pale); }
  const mane = h.mesh.getObjectByName('mane'); if (mane) { mane.geometry.dispose(); mane.geometry = new T.BoxGeometry(.09, .7, .012); mane.position.z = -.175; mane.material = dark; }
  for (const nm of ['muzzle', 'nose']) { const m = skull.getObjectByName(nm); if (m) m.material = pale; }
  for (const s of [-1, 1]) box(skull, 'nostril', [.04, .035, .014], [s * .085, -.055, .611], dark);
  for (const L of fig.limbs) box(L.low, 'dark-ankle', [.195, .2, .195], [0, -(.63 - fig.dims.upper), 0], dark);
  let tailBox = null; h.tail.traverse(o => { if (!tailBox && o.isMesh && o.name === 'tail') tailBox = o; });
  if (tailBox) { tailBox.geometry.dispose(); tailBox.geometry = new T.BoxGeometry(.055, .35, .055); tailBox.position.set(0, -.15, -.025); tailBox.material = skin; }
  box(h.tail, 'tail-tuft', [.13, .16, .12], [0, -.38, -.025], dark);
  if (chests) {
    const g = new T.Group(); g.name = 'pack-chests'; h.mesh.add(g);
    const wood = new T.MeshLambertMaterial({ color: 0x9d6d35 }), trim = new T.MeshLambertMaterial({ color: 0x56371d }), lock = new T.MeshLambertMaterial({ color: 0xbbb8ad });
    for (const s of [-1, 1]) {
      box(g, 'chest-body', [.3, .4, .5], [s * .46, 1.07, -.36], wood); box(g, 'chest-lid', [.32, .1, .52], [s * .46, 1.32, -.36], wood);
      for (const z of [-.62, -.1]) box(g, 'chest-trim', [.32, .5, .025], [s * .46, 1.1, z], trim);
      box(g, 'chest-latch', [.025, .12, .07], [s * .63, 1.25, -.36], lock);
    }
    fig.props.chests = g;
  }
  fig.userData.gameMob = { kind: 'donkey', from: 'src/packEquineModel.js createPackEquineModel(\'donkey\') on cineRide.js createRideHorse' };
  return fig;
}
/**
 * The game's llama as vanilla models it (LlamaModel.createBodyLayer: the head pillar with its snout and ears, the body
 * turned upright, four legs, and the two chests a pack llama carries), on its sheet (assets/entity/llama/*.png, 128 x 64),
 * in the format of src/ravagerModel.js so cineRide.js builds it as it builds the ravager and the hoglin: a beast that
 * walks from a route and turns its head (createRideBeast({ kind: 'llama' })). clips/INVENTIONS.md P-6.
 */
export const LLAMA_MODEL = {
  texture: [128, 64],
  parts: [
    { name: 'head', parent: null, pivot: [0, 7, -6], cubes: [cube(0, 0, [-2, -14, -10], [4, 4, 9]), cube(0, 14, [-4, -16, -6], [8, 18, 6]), cube(17, 0, [-4, -19, -4], [3, 3, 2]), cube(17, 0, [1, -19, -4], [3, 3, 2])] },
    { name: 'body', parent: null, pivot: [0, 5, 2], rot: [Math.PI / 2, 0, 0], cubes: [cube(29, 0, [-6, -10, -7], [12, 18, 10])] },
    { name: 'right_chest', parent: null, pivot: [-8.5, 3, 3], rot: [0, Math.PI / 2, 0], cubes: [cube(45, 28, [-3, 0, 0], [8, 8, 3])] },
    { name: 'left_chest', parent: null, pivot: [5.5, 3, 3], rot: [0, Math.PI / 2, 0], cubes: [cube(45, 41, [-3, 0, 0], [8, 8, 3])] },
    { name: 'right_hind_leg', parent: null, pivot: [-3.5, 10, 6], cubes: [cube(29, 29, [-2, 0, -2], [4, 14, 4])] },
    { name: 'left_hind_leg', parent: null, pivot: [3.5, 10, 6], cubes: [cube(29, 29, [-2, 0, -2], [4, 14, 4])] },
    { name: 'right_front_leg', parent: null, pivot: [-3.5, 10, -5], cubes: [cube(29, 29, [-2, 0, -2], [4, 14, 4])] },
    { name: 'left_front_leg', parent: null, pivot: [3.5, 10, -5], cubes: [cube(29, 29, [-2, 0, -2], [4, 14, 4])] },
  ],
};
/** The llama as a film beast, added to cineRide.js BEASTS from here (that module is not changed): its size 1.2 of the
 *  game's (the cast's people stand 1.17 times the game's player). Call before createRideBeast({ kind: 'llama' }). */
export function addLlama() {
  BEASTS.llama ??= {
    from: 'vanilla LlamaModel.createBodyLayer (episode-2/cast.js LLAMA_MODEL); src/llamaBehavior.js createLlamaModel draws the same boxes in the game',
    vanilla: LLAMA_MODEL, sheet: 'assets/entity/llama/creamy.png', variants: { brown: 'assets/entity/llama/brown.png', gray: 'assets/entity/llama/gray.png', white: 'assets/entity/llama/white.png' },
    coat: '#e6d6b4', size: 1.2, px: 1 / 16,
    head: 'head', legs: ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'], paw: 1,
    seat: { back: 22, z: 0, half: 6, flat: 5, over: 0 }, solid: { barrel: 'body', head: 'head' }, knot: [0, 22, 6],
  };
  return BEASTS.llama;
}
