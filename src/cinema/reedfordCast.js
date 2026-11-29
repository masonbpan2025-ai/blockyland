// The people of the battle of Reedford (The Age of Broken Blocks, episode 2, section VII), as the series' own designs
// (the user, 2026-11-26: "own design which match the story of Chu - Qi battle is good"): nothing of the reference
// trailer's raiders or witches, and nothing of the game's mobs. (Round 02 had a war-beast; the user's review took it out:
// "something new not in the skill".)
//   Chu (the south, its swamps and its shamans; the lacquer of Chu is black and vermilion):
//     chuShaman(i)      a hooded shaman archer: plum and black robes, a vermilion edge, a bone mask, eyes that glow
//     chuWitch()        the elder who calls the lightning: black lacquer robes, a crook staff with a crystal in the crook
//     bogWarrior(i)     Chu's bog-warriors: moss and brown cloth under black-and-vermilion lacquered plates, a hood or a
//                       bronze helm, an axe or a sword and a lacquered board
//   The eight realms of the alliance (the north; Qi's navy and bronze, each realm its own colour):
//     allianceSoldier(i, realm), jinAxeman(i), allianceArcher(i), galen(), balin(), tusker(), allianceRider(i)
// Every person is the cast kit's person() (brokenCastGemini4.js), dressed and plated by cineFigureSurface.js. The
// weapons are the game's own items (minecraftWeapons.js) and are mounted by the film (they load textures).
import * as T from 'three';
import { CAST_KIT, FACE_STYLE } from './brokenCastGemini4.js';
import * as SF from './cineFigureSurface.js';
import { GLOW } from './cineMagicFx.js';
import { paintedFace } from './ironFigure.js';
import { replacePaintedFace } from './cineFaceAct.js';

/** The heroes' faces act (FACIAL_ACTING.md: eyes with whites, irises and lids, brows, a mouth; installActingFace): their looks. */
export const HERO_LOOKS = {
  galen: { skin: '#c49068', iris: '#2a4a6a', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .4 },
  balin: { skin: '#b98058', iris: '#2f6a3a', hair: ['#3e2414', 0], beard: '#3e2414', browThick: .42 },
  tusker: { skin: '#b07a52', iris: '#5a3a1a', hair: ['#8a3a1a', 0], beard: '#8a3a1a', browThick: .5 },
};
const heroFace = (name, o) => { const look = HERO_LOOKS[name]; FACE_STYLE.human = true; const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o }); fig.userData.skin = look.skin; return fig; };
/** The acting face goes on after the figure is surfaced (cineFigureSurface paints the head; the face's skin and pieces are laid over it). */
const actingFace = (fig, name) => { replacePaintedFace(fig, HERO_LOOKS[name], paintedFace); return fig; };

const { person, SKIN } = CAST_KIT;
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
const hx = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const h1 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const shadeHex = (c, k) => hx(SF.rgbOf(c).map(v => Math.min(255, v * k)));

// ================================================================== colours
export const CHU = { lacquer: '#141012', vermilion: '#8e2418', bronze: '#8a6a34', moss: '#3e4a2a', brown: '#5a4028', plum: '#3a1f36', hide: '#4a4636' };
export const REALMS = {
  qi: { cloth: '#1d3a78', trim: '#c8a248' }, yan: { cloth: '#4a5462', trim: '#9aa2ac' }, westmarch: { cloth: '#4a2a62', trim: '#b89a5a' },
  jin: { cloth: '#7a2a1a', trim: '#c8a248' }, song: { cloth: '#8c502c', trim: '#d8c08a' }, luvale: { cloth: '#2a5a44', trim: '#c8a248' },
};
const SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark];
const cloth = (c, skin, seed, kind = 'cloth') => ({ legs: M(shadeHex(c, .7), 4, 12, 'cloth', seed), sleeve: M(c, 4, 12, kind, seed + 1), front: M(c, 8, 12, kind, seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M(c, 5, 12, kind, seed + 3), back: M(c, 8, 12, kind, seed + 4) });
const STEEL = SF.STEEL, BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' }, LACQUER = { base: '#1a1416', mid: '#2a1e1e', plateC: '#7e2218' };

/** Two eyes that glow, on a figure's face (in front of its painted face, inside its hood): userData.eyes for the effects kit. */
export function glowEyes(fig, { colour = GLOW.eye, k = .8 } = {}) {
  const [hw, hh, hd] = fig.spec?.head?.size ?? [.5, .625, .5], c = hx(colour), eyes = [];
  for (const s of [-1, 1]) {
    const m = new T.Mesh(new T.BoxGeometry(.1, .055, .02), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .4 }));
    m.name = 'glowing eye'; m.position.set(s * hw * .21, hh * .52, -hd / 2 - .016); m.userData.compact = false; m.castShadow = false; fig.head.add(m); eyes.push(m);
  }
  fig.userData.eyes = eyes; return eyes;
}

// ================================================================== Chu
/** A hooded shaman archer of Chu (i varies height, skin, robe, the mask). The film makes him an archer (cineArchery.createArcher). */
export function chuShaman(i = 0) {
  FACE_STYLE.human = true;
  const robe = ['#3a1f36', '#2d1a30', '#341c2c', '#2a1c34'][i % 4], skin = ['#8a7a62', '#7a6a54', '#9a8668', '#6e5e4c'][i % 4];
  const f = person({ name: `shaman${i}`, skin, robe, skirt: [robe, .5], tall: [1, .97, 1.03, .99, 1.01][i % 5], boot: '#1e1412', hand: '#2a1e1a', ...cloth(robe, skin, 300 + i * 7),
    face: { iris: '#1a1010', brow: '#141010', mask: '#d4cbb6' },
    extras: g => {
      SF.hood(g, shadeHex(robe, .85), { edge: CHU.vermilion, seed: 7 + i }); g.userData.cheek = .055;
      SF.cuffs(g, { kind: 'leather', colour: '#2a1c18', band: CHU.vermilion });
      SF.belt(g, { colour: CHU.lacquer, buckle: CHU.bronze });
      if (i % 2 === 0) SF.plate(g.chest, [.36, .2, .04], [0, .5, -.17], { kind: 'leather', colour: CHU.vermilion, name: 'lacquer plate' });
    } });
  SF.surfaceFigure(f, { skin }); glowEyes(f); f.userData.side = 'chu'; return f;
}
/** The elder who calls the lightning: taller, black lacquer robes with vermilion, a hood with a bronze circlet; the crook staff is chuStaff(). */
export function chuWitch() {
  FACE_STYLE.human = true;
  const robe = '#1a1418', skin = '#8a7a64';
  const f = person({ name: 'witch', skin, robe, skirt: [robe, .62], tall: 1.06, boot: '#140e0c', hand: '#241a16', ...cloth(robe, skin, 401),
    face: { iris: '#1a1010', brow: '#e8e0d0', mask: '#d8cfb8', beard: '#d8d0c0' },
    extras: g => {
      SF.hood(g, '#241a20', { edge: CHU.vermilion, seed: 41 }); g.userData.cheek = .055;
      SF.circlet(g, { colour: CHU.bronze, gem: hx(GLOW.spark) });
      SF.pauldrons(g, { ...LACQUER, glow: null, k: .9, seed: 43 });
      SF.belt(g, { colour: CHU.vermilion, buckle: CHU.bronze });
    } });
  SF.surfaceFigure(f, { skin }); glowEyes(f); f.userData.side = 'chu'; return f;
}
/**
 * The witch's crook staff, held in a hand: a black lacquered shaft 2.05 m long gripped a third of the way up, a crook
 * at its top with a violet crystal blade inside it (PI 46.0: a staff as long as he is tall, a crystal in the crook).
 * Returns the staff group; staff.userData.crystal is the crystal (its world position is where the light is).
 */
export function chuStaff(hand, { length = 2.05, grip = .62 } = {}) {
  const g = new T.Group(); g.name = 'crook staff'; hand.add(g);
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: .05 });
  const box = (s, p, c, rot) => { const m = new T.Mesh(new T.BoxGeometry(...s), mat(c)); m.position.set(...p); if (rot) m.rotation.set(...rot); m.castShadow = true; g.add(m); return m; };
  const y0 = -grip, y1 = length - grip;
  box([.055, length, .055], [0, (y0 + y1) / 2, 0], '#161214');
  for (const y of [y0 + .1, -.02, .3, y1 - .3]) box([.075, .05, .075], [0, y, 0], CHU.vermilion);   // vermilion bands
  // the crook: up, over and down at its top
  box([.06, .3, .06], [0, y1 + .12, 0], '#161214'); box([.28, .06, .06], [.12, y1 + .27, 0], '#161214'); box([.06, .26, .06], [.24, y1 + .14, 0], '#161214'); box([.08, .06, .06], [.2, y1 + .02, 0], '#161214');
  const crystal = new T.Mesh(new T.BoxGeometry(.1, .2, .05), new T.MeshStandardMaterial({ color: hx(GLOW.spark), emissive: hx(GLOW.spark), emissiveIntensity: 1.6, roughness: .3 }));
  crystal.name = 'staff crystal'; crystal.position.set(.12, y1 + .13, 0); crystal.rotation.z = .3; crystal.userData.compact = false; g.add(crystal);
  g.userData.crystal = crystal; g.userData.length = length; g.userData.noFrame = true;
  return g;
}
/** A bog-warrior of Chu: weapon 'axe' or 'sword' (mounted by the film); i varies height, skin, cloth, hood or helm. */
export function bogWarrior(i = 0, { weapon = 'axe', floor = true } = {}) {
  FACE_STYLE.human = true;
  const c = [CHU.moss, CHU.brown, '#2e3a26', '#4a3a24'][i % 4], skin = SKINS[(i + 2) % 4];
  const f = person({ name: `bog${i}`, skin, robe: c, skirt: [c, .32], tall: [1, .97, 1.04, .99, 1.02, .96][i % 6], wide: [.5, .54, .5, .52][i % 4], boot: '#2a1a10', hand: '#2a2018', ...cloth(c, skin, 500 + i * 7, i % 3 ? 'cloth' : 'leather'),
    face: { iris: '#3a5a2a', brow: '#141010', beard: i % 3 === 1 ? '#2a1c14' : undefined },
    extras: g => {
      if (i % 3 === 2) SF.helmet(g, { ...BRONZE, glow: null, crest: true, seed: 3 + i }); else SF.hood(g, shadeHex(c, .8), { edge: i % 2 ? CHU.vermilion : null, seed: 9 + i });
      SF.breastplate(g, { ...LACQUER, glow: null, seed: 11 + i });
      if (i % 2 === 0) SF.pauldrons(g, { ...LACQUER, glow: null, k: .85, seed: 5 + i });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: CHU.vermilion });
      SF.belt(g, { colour: '#2a1c14', buckle: CHU.bronze });
    } });
  SF.surfaceFigure(f, { skin, floor }); f.userData.side = 'chu'; f.userData.weapon = weapon; return f;
}

// ================================================================== the alliance
/** A soldier of one of the eight realms: sword and board (mounted by the film). */
export function allianceSoldier(i = 0, realm = 'qi', { floor = true } = {}) {
  FACE_STYLE.human = true;
  const R = REALMS[realm], skin = SKINS[i % 4];
  const f = person({ name: `${realm}${i}`, skin, robe: R.cloth, skirt: false, tall: [1.01, .98, 1.02, 1, .99][i % 5], boot: '#241a14', hand: '#3a2a20', ...cloth(R.cloth, skin, 600 + i * 7),
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 3 === 1 ? '#3a2a1c' : undefined },
    extras: g => {
      SF.helmet(g, { glow: null, crest: i % 2 === 0, seed: 3 + i });
      SF.breastplate(g, { glow: null, seed: 11 + i }); if (i % 2 === 0) SF.pauldrons(g, { glow: null, k: .85, seed: 5 + i });
      SF.cuffs(g, { colour: STEEL.base, band: STEEL.mid, glow: null }); SF.belt(g, { colour: '#2a1c14', buckle: R.trim });
    } });
  SF.surfaceFigure(f, { skin, floor }); f.userData.side = 'alliance'; f.userData.realm = realm; return f;
}
/** A Jin axeman (Tusker's five hundred): red-brown under iron, a helm with a crest, an axe (mounted by the film). */
export function jinAxeman(i = 0, { floor = true } = {}) {
  FACE_STYLE.human = true;
  const R = REALMS.jin, skin = SKINS[(i + 1) % 4];
  const f = person({ name: `jin${i}`, skin, robe: R.cloth, skirt: [R.cloth, .3], tall: [1.03, 1, 1.05, 1.01][i % 4], wide: .54, boot: '#201410', hand: '#3a2a20', ...cloth(R.cloth, skin, 700 + i * 7),
    face: { iris: '#4a3a1e', brow: '#1e1410', beard: i % 2 ? '#2a1c14' : '#3a2416' },
    extras: g => { SF.helmet(g, { base: '#2c2e36', mid: '#42454e', plateC: '#666a76', glow: null, crest: true, seed: 13 + i }); SF.breastplate(g, { base: '#2c2e36', mid: '#42454e', plateC: '#666a76', glow: null, seed: 15 + i }); SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#1e1612', buckle: R.trim }); } });
  SF.surfaceFigure(f, { skin, floor }); f.userData.side = 'alliance'; f.userData.realm = 'jin'; return f;
}
/** An archer of the alliance: blue-grey cloth under steel lamellar, a hood or bare hair (the film makes him an archer). */
export function allianceArcher(i = 0, { floor = true } = {}) {
  FACE_STYLE.human = true;
  const c = ['#33435a', '#2f3e56', '#37475e', '#2c3a50'][i % 4], skin = SKINS[i % 4];
  const f = person({ name: `archer${i}`, skin, robe: c, skirt: false, tall: [1, .97, 1.03, .99][i % 4], boot: '#241a14', ...cloth(c, skin, 800 + i * 7),
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 3 === 1 ? '#3a2a1c' : undefined },
    extras: g => {
      if (i % 3 === 0) { SF.hood(g, '#2c3a50', { edge: '#56647a' }); g.userData.cheek = .055; } else SF.hairShell(g, ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], { crown: .08, len: .32, seed: 5 + i });
      SF.breastplate(g, { glow: null, seed: 11 + i }); if (i % 2 === 0) SF.pauldrons(g, { glow: null, k: .85, seed: 5 + i });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: '#8a8e94' });
    } });
  SF.surfaceFigure(f, { skin, floor }); f.userData.side = 'alliance'; return f;
}
/** Galen, the coalition's strategist (episode 2): Qi navy robes, a scholar's cap, a straight sword; he gives the orders. */
export function galen() {
  FACE_STYLE.human = true;
  const skin = '#c49068', robe = '#1d3a78';
  const f = heroFace('galen', { robe, skirt: [robe, .55], tall: 1.02, boot: '#241a14', hand: '#3a2a20', ...cloth(robe, skin, 901),
    extras: g => { SF.hairShell(g, '#2a1c14', { crown: .1, len: .3, seed: 7 }); SF.circlet(g, { colour: '#c8a248', gem: '#2a6ad8' }); SF.pauldrons(g, { ...BRONZE, glow: '#d8b04c', k: .8 }); SF.belt(g, { colour: '#3d2516', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); actingFace(f, 'galen'); f.userData.side = 'alliance'; f.userData.hero = true; return f;
}
/** Balin of Qi (episode 2; the sword-fight test's design): navy and bronze, a short beard, sword and board. */
export function balin() {
  FACE_STYLE.human = true;
  const skin = '#b98058', NAVY = '#1b3878';
  const f = heroFace('balin', { robe: NAVY, skirt: false, tall: 1.04, wide: .54, boot: '#301d12', hand: '#3a2a20',
    legs: M('#2e2a32', 4, 12, 'cloth', 41), sleeve: M(NAVY, 4, 12, 'cloth', 42), front: M(NAVY, 8, 12, 'cloth', 43, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M(NAVY, 5, 12, 'cloth', 44), back: M(NAVY, 8, 12, 'cloth', 45),
    extras: g => { SF.hairShell(g, '#3e2414', { crown: .08, len: .3, seed: 5 }); SF.pauldrons(g, { ...BRONZE, glow: '#d8b04c' }); SF.breastplate(g, { ...BRONZE, glow: '#d8b04c' }); SF.cuffs(g, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(g, { colour: '#3d2516', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); actingFace(f, 'balin'); f.userData.side = 'alliance'; f.userData.hero = true; return f;
}
/** Tusker of Jin (episode 2): a head taller and broader than his men, a red beard, dark iron, a great axe. */
export function tusker() {
  FACE_STYLE.human = true;
  const skin = '#b07a52', robe = '#6a2416';
  const f = heroFace('tusker', { robe, skirt: [robe, .34], tall: 1.14, wide: .62, boot: '#1a1410', hand: '#2a2018', ...cloth(robe, skin, 951, 'leather'),
    extras: g => { SF.hairShell(g, '#8a3a1a', { crown: .06, len: .2, seed: 9 }); SF.pauldrons(g, { base: '#2c2e36', mid: '#42454e', plateC: '#666a76', glow: null, k: 1.3 }); SF.breastplate(g, { base: '#2c2e36', mid: '#42454e', plateC: '#666a76', glow: null }); SF.cuffs(g, { colour: '#2c2e36', band: '#42454e', glow: null }); SF.belt(g, { colour: '#1e1612', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); actingFace(f, 'tusker'); f.userData.side = 'alliance'; f.userData.hero = true; return f;
}
/** A rider of the alliance's horse: Qi navy under steel, a helm with a crest, a sword (and the reins). */
export function allianceRider(i = 0, { floor = true } = {}) {
  // (round 03: the riders the lens follows are in Qi's dress. Rider 1's sword arm read 0.11-0.19 m off his body through the wedge's shots in
  //  check-film-bodies in Yan's dress and still in Qi's: not the dress; open in the test's DELIVERY.md)
  const f = allianceSoldier(10 + i, ['qi', 'qi', 'qi', 'luvale', 'qi', 'song'][i % 6], { floor }); f.name = `rider${i}`; return f;
}
