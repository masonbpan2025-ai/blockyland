// Skill test for film/guides/ARCHERY.md: five acts of archery, each paired with frames of the references
// (archeryStory.js has the list). Everything an archer does comes from src/cinema/cineArchery.js, through the moves
// and cameras of archeryMoves.js (which film/guides/tests/ARCHERY/study.mjs also plays, on box figures, without a
// browser); Act II is the camera skill's archer's shot (cineArcherShot.archerShot) played by this skill's archer.
// The foundations are used as they stand: a named look of cineLook.js (goldenHour, with a bounce), figures painted
// and plated by cineFigureSurface.js, acting faces of cineFaceAct.js on the two leads, bodies posed by cineActing.js.
// This file is the set, the cast's dress, the light, the dust, the sound and what the checks need.
//   Wei, captain of the northern archers, and twelve of his rank: dark blue-grey cloth under steel lamellar, quivers.
//   A sentry, four shield men and a champion of a southern kingdom: ochre and red under bronze; the champion in iron.
// All of them are this project's own figures (the cast kit's person(), dressed here).
//   ?fault=<name>   breaks every archer in one way (cineArchery's mutants: early, bent-arm, short-draw, no-follow,
//                   string-off, off-string, off-hand, never, slow, vanish, unison, no-answer): the "before" for the check
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { ARCHERY_STORY as story, T as AT, FPS } from './archeryStory.js';
import { createMoves } from './archeryMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe, lookLens, LOOKS as LOOK_TABLE } from '../cineLook.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import * as SF from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera } from '../cineCamera.js';
import { createArrowTrail } from '../cineArcherShot.js';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import { compactCast, compactPilot } from '../cineCompact.js';

const { part, paintedFace } = IF, { person, SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const FAULT = new URLSearchParams(location.search).get('fault');

// ------------------------------------------------------------------ set: an evening field between two camps
const GY = 3;
const stage = await createStage({ seed: 7341, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  put(x, 2, z, rand(x, z, 2) < .07 && !(x > -44 && x < 46 && z > -17 && z < 21) ? B.COARSE_DIRT ?? B.DIRT : B.GRASS);
  fill(x, 3, z, x, 16, z, B.AIR);
}
// flowers where nobody stands, walks or films from the ground (the field of fire: x -40..42, z -14..18)
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 44; z++) {
  const clear = x > -42 && x < 44 && z > -15 && z < 19;
  if (!clear && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-30, -24, 6], [-19, -27, 5], [-6, -25, 6], [9, -23, 5], [21, -26, 6], [33, -22, 5], [-41, -19, 6], [43, -18, 5], [-36, 27, 5], [-22, 30, 6], [-8, 26, 5], [8, 29, 6], [24, 26, 5], [38, 28, 6], [-45, 6, 6], [45, 9, 5], [-46, -30, 6], [46, -31, 5]]) tree(x, z, h);
// the northern camp behind the rank: a low palisade with gaps, tents, two blue banners; red banners behind the shield line
for (let z = -12; z <= 16; z++) { const h = 2 + (rand(z, 3, 8) < .4 ? 1 : 0); if (z % 7 !== 3) for (let y = GY; y < GY + h; y++) put(-42, y, z, (z + y) % 3 ? B.SPRUCE_PLANKS ?? B.OAK_PLANKS : B.OAK_LOG); }
function tent(x0, z0, c = B.WHITE_WOOL) { for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? B.BLUE_WOOL ?? B.WHITE_WOOL : c); }
tent(-47, -8); tent(-47, 2); tent(-47, 11);
function banner(x, z, h = 6, c = B.BLUE_WOOL ?? B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
banner(-40, -9); banner(-40, 12, 7); banner(42, -8, 6, B.RED_WOOL); banner(43, 7, 7, B.RED_WOOL); banner(10, 20, 6, B.RED_WOOL);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt });
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a7a5a, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xffe0b0, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage);

// ------------------------------------------------------------------ cast, on the foundations
const LOOKS = {
  wei: { skin: '#c08a60', iris: '#3a6a8a', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .42 },
  gor: { skin: '#a67c58', iris: '#7a3a1a', hair: ['#1e1814', 0], beard: '#1e1814', browThick: .48 },
};
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
FACE_STYLE.human = true; // every face in this film is a human one of our own (a small nose bridge, never the kit's long box nose)
function withFace(name, o) {
  const look = LOOKS[name];
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin;
  return fig;
}
const BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' }, IRON = { base: '#2c2e36', mid: '#42454e', plateC: '#666a76' };
const cloth = (c, skin, seed) => ({ legs: M('#2a2c36', 4, 12, 'cloth', seed), sleeve: M(c, 4, 12, 'cloth', seed + 1), front: M(c, 8, 12, 'cloth', seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M(c, 5, 12, 'cloth', seed + 3), back: M(c, 8, 12, 'cloth', seed + 4) });
// Wei: the captain. Navy-grey under steel, an azure gem on the breast, bare-headed (his face acts)
const wei = withFace('wei', {
  robe: '#2f3d55', skirt: false, tall: 1.03, boot: '#241a14', ...cloth('#2f3d55', LOOKS.wei.skin, 41),
  extras: f => { SF.hairShell(f, LOOKS.wei.hair[0], { crown: .08, len: .3, seed: 5 }); SF.pauldrons(f); SF.breastplate(f); SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#2a1c14', buckle: '#c8a248' }); },
});
SF.surfaceFigure(wei, { skin: LOOKS.wei.skin });
// the rank: twelve, each a little different (height, skin, hair or hood, one pauldron or none)
const SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark], NORTH = ['#33435a', '#2f3e56', '#37475e', '#2c3a50'];
const archers = Array.from({ length: 12 }, (_, i) => {
  const skin = SKINS[i % 4], c = NORTH[i % 4];
  const f = person({ name: `archer${i}`, skin, robe: c, skirt: false, tall: [1, .97, 1.03, .99][i % 4], boot: '#241a14', ...cloth(c, skin, 60 + i * 7),
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 3 === 1 ? '#3a2a1c' : undefined },
    extras: g => {
      if (i % 3 === 0) { SF.hood(g, '#2c3a50', { edge: '#56647a' }); g.userData.cheek = .055; } else SF.hairShell(g, ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], { crown: .08, len: .32, seed: 5 + i });
      SF.breastplate(g, { glow: null, seed: 11 + i }); if (i % 2 === 0) SF.pauldrons(g, { glow: null, k: .85, seed: 5 + i });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: '#8a8e94' });
    } });
  SF.surfaceFigure(f, { skin }); return f;
});
// the southern soldiers: ochre and red under bronze, a shield and a sword each
const SOUTH = ['#8a4a22', '#93502a', '#7e4220', '#8f4826', '#84461e'];
const southern = (name, i) => {
  const skin = SKINS[(i + 1) % 4], c = SOUTH[i % 5];
  const f = person({ name, skin, robe: c, skirt: false, tall: [1.01, .98, 1.02, 1, .99][i % 5], boot: '#301d12', hand: '#3a2a20', ...cloth(c, skin, 140 + i * 7),
    face: { iris: '#4a3a1e', brow: '#2a1a12', beard: i % 2 ? '#2a1c14' : undefined },
    extras: g => { SF.helmet(g, { ...BRONZE, glow: null, crest: i % 2 === 0, seed: 3 + i }); SF.pauldrons(g, { ...BRONZE, glow: null, seed: 5 + i }); SF.breastplate(g, { ...BRONZE, glow: null, seed: 11 + i }); SF.cuffs(g, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(g, { colour: '#3d2516', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); return f;
};
const sentry = southern('sentry', 0), shields = [1, 2, 3, 4].map(i => southern(`shield${i - 1}`, i));
// the champion: a third taller, in dark iron with an ember on the breast, a long axe
const gor = withFace('gor', {
  robe: '#3a2c2a', skirt: false, tall: 1.33, wide: .68, boot: '#1a1410', hand: '#2a2018', ...cloth('#3a2c2a', LOOKS.gor.skin, 201),
  extras: f => { SF.hairShell(f, LOOKS.gor.hair[0], { crown: .08, len: .34, seed: 9 }); SF.pauldrons(f, { ...IRON, glow: '#ff6a2a', k: 1.3 }); SF.breastplate(f, { ...IRON, glow: '#ff6a2a' }); SF.cuffs(f, { colour: IRON.base, band: IRON.mid, glow: null }); SF.belt(f, { colour: '#1e1612', buckle: '#8a8e94' }); },
});
SF.surfaceFigure(gor, { skin: LOOKS.gor.skin });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, item, length, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...o }); f.props.tip = tipOf(f.props.weapon, length); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; } // (hand: 'R': what has one working side, an axe, is turned so its edge faces forward and down in a carry and leads a chop: minecraftWeapons.js faceHeld; the user, 2026-11-27: "why the axe is hold is the reverse way?")
await Promise.all([...[sentry, ...shields].map((f, i) => arm(f, ['iron_sword', 'stone_sword', 'iron_sword', 'iron_axe', 'stone_sword'][i], 1.0)), arm(gor, 'iron_axe', 1.25, { depth: .09 })]);
for (const f of [sentry, ...shields]) { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125 }); f.props.shield.userData.face = .185; }
const cast = [wei, ...archers, sentry, ...shields, gor];
// (round 02, the frame rate: a figure's small pieces (a plate of a breastplate, a cuff's band, a buckle, a lock of hair under 0.2 m) lie on a body that
//  throws the shadow already; each was one more draw into the shadow map, and the rank is thirteen figures)
let shadowsOff = 0;
for (const a of cast) a.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return; o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale); if (Math.max(s.x, s.y, s.z) < .2) { o.castShadow = false; shadowsOff++; } });
// the rank's twelve are never closer than a medium shot: their shadows come from the body, the head and the bow alone (what is worn lies on the body)
for (const a of archers) a.traverse(o => { if (o.isMesh && o.castShadow && !o.isSkinnedMesh && o !== a.skull && o.name !== 'bow wood') { o.castShadow = false; shadowsOff++; } });
for (const a of cast) scene.add(a);
const dust = A.createDust(scene, { color: 0xd8c4a0 });

// ------------------------------------------------------------------ one material a piece (round 02, the frame rate)
/**
 * A box piece of a figure is drawn once for each of its faces (six materials; seven for a bevelled plate): about 190 draw calls a figure in the
 * picture and as many into the shadow map. Thirteen figures in the rank's two shots were 5000 calls a frame: 13-15 frames a second in the Theater.
 * atlasPiece(mesh) paints the faces' own canvases side by side on one canvas and gives the piece ONE material that reads it (each face's uv are moved
 * into its cell): the same pixels, one draw call. A piece that is transparent or shares its geometry is left as it is.
 * (This belongs to the figures' surface, not to archery: it is here, for the rank's twelve only, because the rank is this test's. ?atlas=1 turns it on.)
 * The browser's profile of the rank shot (outputs/skill-tests/archery/round-02/checks/profile-rank.txt): 113 of 132 ms a frame are three.js's setProgram,
 * the uniforms of each draw of the picture pass; the twelve archers are 2332 of those draws and would be about 390.
 */
function atlasPiece(mesh) {
  const mats = mesh.material, geo = mesh.geometry, uv = geo?.attributes?.uv;
  if (!Array.isArray(mats) || mats.length < 2 || !uv || !geo.groups?.length || geo.userData.atlased) return false;
  const m0 = mats[0];
  // (a material's emissive picture, the surface skill's "floor" under dark cloth and hair, is carried into a second canvas in the same cells)
  const lit = m => !!m.emissiveMap || m.emissive.getHex() !== 0, glow = mats.find(lit) ?? null;
  if (!mats.every(m => m?.isMeshStandardMaterial && !m.normalMap && !m.alphaMap && !m.transparent && !m.alphaTest && !m.vertexColors && m.side === m0.side
    && Math.abs(m.metalness - m0.metalness) < .06 && Math.abs(m.roughness - m0.roughness) < .15 && (!lit(m) || m.emissiveIntensity === glow.emissiveIntensity)
    && (!m.map || m.map.image?.width > 0) && (!m.emissiveMap || m.emissiveMap.image?.width > 0))) return false;
  if (geo.groups.some(g => !mats[g.materialIndex])) return false;
  const G = 2, cells = mats.map(m => { const im = m.map?.image, k = im ? Math.max(1, Math.ceil(8 / Math.min(im.width, im.height))) : 1; return { m, im, w: im ? im.width * k : 4, h: im ? im.height * k : 4 }; });
  let x = 0; for (const c of cells) { c.x = x + G; x += c.w + 2 * G; }
  const W = x, H = Math.max(...cells.map(c => c.h)) + 2 * G, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const p = cv.getContext('2d'); p.imageSmoothingEnabled = false;
  // each face's picture in its cell (or its plain colour), its edge pixels drawn out into a gutter of 2
  const paint = (ctx, c, im, hex) => {
    if (im) { ctx.drawImage(im, c.x - G, 0, c.w + 2 * G, c.h + 2 * G); ctx.drawImage(im, c.x, G, c.w, c.h); if (hex !== '#ffffff') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = hex; ctx.fillRect(c.x - G, 0, c.w + 2 * G, c.h + 2 * G); ctx.globalCompositeOperation = 'source-over'; } }
    else { ctx.fillStyle = hex; ctx.fillRect(c.x - G, 0, c.w + 2 * G, c.h + 2 * G); }
  };
  for (const c of cells) paint(p, c, c.im, '#' + c.m.color.getHexString());
  let ev = null;
  if (glow) { ev = document.createElement('canvas'); ev.width = W; ev.height = H; const e = ev.getContext('2d'); e.imageSmoothingEnabled = false; e.fillStyle = '#000000'; e.fillRect(0, 0, W, H);
    for (const c of cells) paint(e, c, c.m.emissiveMap?.image ?? null, '#' + c.m.emissive.getHexString()); }
  const index = geo.index, seen = new Uint8Array(uv.count), c01 = v => Math.min(1, Math.max(0, v));
  for (const g of geo.groups) {
    const c = cells[g.materialIndex], top = c.m.map ? c.m.map.flipY !== false : true;
    for (let i = g.start; i < g.start + g.count; i++) {
      const vi = index ? index.getX(i) : i; if (seen[vi]) continue; seen[vi] = 1;
      const u = c01(uv.getX(vi)), v = c01(uv.getY(vi)), up = top ? v : 1 - v;   // up: 1 at the top row of the face's picture
      uv.setXY(vi, (c.x + u * c.w) / W, 1 - (G + (1 - up) * c.h) / H);
    }
  }
  uv.needsUpdate = true;
  const src = cells.find(c => c.m.map)?.m.map, tex = new T.CanvasTexture(cv);
  tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = src?.colorSpace ?? T.SRGBColorSpace; tex.anisotropy = src?.anisotropy ?? 1;
  const mat = m0.clone(); mat.map = tex; mat.color.set(0xffffff); mat.userData = { ...m0.userData }; delete mat.userData.lookShade;
  if (ev) { const et = new T.CanvasTexture(ev); et.magFilter = T.NearestFilter; et.minFilter = T.LinearFilter; et.generateMipmaps = false; et.colorSpace = T.SRGBColorSpace; mat.emissiveMap = et; mat.emissive.set(0xffffff); mat.emissiveIntensity = glow.emissiveIntensity; }
  else { mat.emissiveMap = null; mat.emissive.set(0x000000); }
  mat.needsUpdate = true;
  geo.clearGroups(); geo.userData.atlased = true; mesh.material = mat;
  return true;
}
// OFF unless the page is opened with ?atlas=1: the second build had it on and it made 0 pieces of 352 (it declined every material with the floor's emissive picture);
// it now carries that picture, and no figure drawn with it has been looked at
const ATLAS = new URLSearchParams(location.search).get('atlas') === '1', atlas = { on: ATLAS, pieces: 0, left: 0, callsBefore: 0, callsAfter: 0 };
if (ATLAS) {
  const uses = new Map(); for (const a of cast) a.traverse(o => { if (o.isMesh) uses.set(o.geometry, (uses.get(o.geometry) ?? 0) + 1); });
  for (const a of archers) a.traverse(o => {
    if (!o.isMesh || !Array.isArray(o.material)) return;
    const n = o.geometry.groups?.length || 1; atlas.callsBefore += n;
    let done = false; try { done = uses.get(o.geometry) === 1 && atlasPiece(o); } catch (e) { console.warn('atlasPiece', o.name, e.message); }
    if (done) { atlas.pieces++; atlas.callsAfter++; } else { atlas.left++; atlas.callsAfter += n; }
  });
}

const D = await createDirector({ story, stage, cast, audioDir: null });
const MV = createMoves({ wei, archers, sentry, shields, gor }, { GY, pose: (fig, w, t, q) => D.act(fig, w, t, q), root: scene, fault: FAULT });
// Theater Mode: every figure is drawn in a few calls (cineCompact.js: its body and what it wears as one mesh, one material a kind of surface; the face,
// the bow, the quiver and what the hands hold as they were). ?compact=0 draws the figures' own pieces; the checks' pages do too (they are not Theater pages).
const compacted = compactCast(cast);
const TM = MV.times, M_ = MV.marks;

// ------------------------------------------------------------------ faces: the two leads act; the soldiers keep one look each
const MARK1 = v(M_.S0.x, GY + 1.4, M_.S0.z), FIELD = v(M_.TX, GY + 1.5, 0), CHAMP = v(M_.G_TO[0] + 8, GY + 1.6, M_.GZ), RANKP = v(M_.RX, GY + 1.5, 0);
const script = faceScript({
  cast: { wei, gor }, lines: [], duration: story.duration, opening: { wei: 'calm', gor: 'contempt' }, cuts: MV.cuts,
  beats: [
    { t: 0, who: 'wei', emotion: 'calm', look: MARK1, snap: true }, { t: 0, who: 'gor', emotion: 'contempt', look: RANKP, snap: true },
    // I: his brows come down as the bow comes up; they ease as he watches it land
    { t: AT.loose1 + .2, who: 'wei', emotion: 'resolve', blink: false }, { t: AT.again, who: 'wei', emotion: 'resolve', snap: true }, { t: AT.again + .5, who: 'wei', emotion: 'calm' },
    // II
    { t: AT.draw, who: 'wei', emotion: 'resolve', snap: true }, { t: TM.TM2.anchor - .15, who: 'wei', emotion: 'fury', blink: false }, { t: AT.slow, who: 'wei', emotion: 'fury', snap: true },
    // III: the order
    { t: AT.rank, who: 'wei', emotion: 'resolve', look: FIELD, snap: true }, { t: TM.T_UP - .15, who: 'wei', emotion: 'shout', blink: false }, { t: TM.T_UP + .5, who: 'wei', emotion: 'resolve' },
    { t: AT.order, who: 'wei', emotion: 'resolve', snap: true }, { t: TM.T_ORD - .12, who: 'wei', emotion: 'shout', blink: false }, { t: TM.T_ORD + .6, who: 'wei', emotion: 'resolve' },
    // V
    { t: AT.comes, who: 'gor', emotion: 'contempt', snap: true }, { t: AT.comes + 1.0, who: 'gor', emotion: 'fury', blink: false },
    { t: AT.through, who: 'gor', emotion: 'fury', snap: true }, { t: AT.knee, who: 'gor', emotion: 'fury', snap: true }, { t: TM.T_KNEE + .03, who: 'gor', emotion: 'pain', blink: false }, { t: TM.T_KNEE + 13 * F, who: 'gor', emotion: 'fury', blink: false },
    { t: AT.last, who: 'wei', emotion: 'resolve', look: CHAMP, snap: true }, { t: AT.last + .5, who: 'wei', emotion: 'fury', blink: false },
    { t: AT.falls, who: 'gor', emotion: 'fury', snap: true }, { t: TM.T_FALL, who: 'gor', emotion: 'surprise', look: null, blink: false }, { t: AT.after, who: 'gor', emotion: 'pain', snap: true },
  ],
});
// (the eyes only: an archer's head is placed by the aim, and the string hand is beside its jaw)
function faces(t) { for (const a of [wei, gor]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: 0 }); }
archers.forEach((a, i) => D.expressions(a.name, [[0, 'stern'], [AT.rank, i % 2 ? 'fierce' : 'stern'], [AT.comes, 'fierce']]));
[sentry, ...shields].forEach((a, i) => D.expressions(a.name, [[0, i % 2 ? 'bored' : 'stern'], [TM.H1, 'strain'], [AT.rank, 'stern'], [TM.T_SEE, 'strain'], [AT.walk, 'fierce']]));

// ------------------------------------------------------------------ effects: dust where things land; the slow arrow's sparks
for (const e of MV.events) dust.burst(e, e.n);
for (const i of MV.impacts) if (i.to === 'the ground') dust.burst({ t: i.t, kind: 'skid', at: [i.at[0], GY, i.at[2]], dir: [1, 0], strength: .35, n: 4, low: .2, back: .2, size: .3 }, 4);
const trail = createArrowTrail(scene);   // (larger, denser sparks were tried: with the slow motion's lens nearly on the line of fire they hung over the archer's face)
// the layers' watch, fast (outfitLayers.js): the matrices were just made, and only pieces near a piece on another bone are compared
const WATCH = { fresh: true, quick: true };
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); } }
function reset(t) { dust.update(t); MV.hideArrows(); trail.update(null); }

// ------------------------------------------------------------------ shots: the moves' cameras under a look that is ready for close shots
const BOUNCE = { color: '#f2c8a8', intensity: 1, az: 20, el: -8 };
const shots = rig.shots(MV.shots.map(({ look, subject, side, id, ...s }) => ({ ...s, look: { name: look, subject, bounce: BOUNCE, ...(side ? { side } : {}) },
  ...(MV.focus[id] ? { cam: (t, k) => { const c = s.cam(t, k), focus = MV.focus[id](t); return { ...c, lens: { fstop: lookLens(LOOK_TABLE[look], c.fov, focus.distanceTo(c.pos)).fstop || story.lens.fstop, focus } }; } } : {}) })));
const directors = Object.fromEntries(Object.entries(MV.direct).map(([scene_, fn]) => [scene_, t => {
  const sc = fn(t);
  if (scene_ === 'two') trail.update(MV.SEQ2.flight, sc);
  settle(); faces(t);
}]));

// ------------------------------------------------------------------ sound: the creak, the snap, the air, the thud; never a twang
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 53 });
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, AT.draw, ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(AT.draw, AT.rank - AT.draw, ['Bb2', 'F3', 'D4'], { gain: .034 });
  E.strings(AT.rank, AT.walk - AT.rank, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(AT.walk, AT.end - AT.walk, ['D3', 'A3', 'D4'], { gain: .036 });
  const T2 = TM.TM2;
  for (const [name, [rel, hit]] of Object.entries(TM.release)) {
    const far = name.startsWith('III'), p = far ? -.4 : name.startsWith('V') ? -.2 : -.3;
    E.bowCreak(rel - .4, { len: .36, gain: far ? .05 : .14, p }); E.bowRelease(rel, { gain: far ? .12 : .26, p });
    const imp = MV.impacts.find(i => Math.abs(i.t - hit) < 1e-3);
    E.arrowHit(hit, imp?.res === 'block' ? 'wood' : imp?.res === 'hit' ? 'armor' : 'earth', { gain: far ? .2 : .42, p: far ? .5 : .2 });
    if (imp?.res === 'hit') E.grunt(hit + .05, { gain: .1, pitch: .7, vowel: 'o', len: .22 });
  }
  E.arrowBy(TM.T_ORD + .9, { len: .2, gain: .22 }); E.arrowBy(TM.T_ORD + 1.05, { len: .18, gain: .2, pitch: 1.1 }); E.arrowBy(TM.T_ORD + 1.2, { len: .2, gain: .2, pitch: .9 });
  // the archer's shot: the creak of the draw, the release at its full-speed frame, a long low breath through the slow motion, the arrival where the film's clock puts it
  E.bowCreak(T2.drawAt, { len: .5, gain: .2 }); E.bowRelease(T2.release, { gain: .3 });
  E.warDrum(T2.cut, { gain: .34, pitch: .6 }); E.swish(T2.cut, { gain: .12, len: T2.slowEnd - T2.cut, pitch: .3 }); E.swish(T2.slowEnd, { gain: .16, len: T2.hit - T2.slowEnd, pitch: .7 });
  E.arrowHit(T2.hit, 'armor', { gain: .5 }); E.warDrum(T2.hit, { gain: .4, pitch: .7 }); E.grunt(T2.hit + .08, { gain: .16, pitch: .8, vowel: 'o', len: .3 }); E.mail(T2.hit + .05, { gain: .1 });
  // the order: two shouts; the champion: steps that slow, the fall
  E.grunt(TM.T_UP - .1, { gain: .14, pitch: 1.0, vowel: 'a', len: .3 }); E.grunt(TM.T_ORD - .08, { gain: .18, pitch: 1.1, vowel: 'a', len: .26 }); E.swish(TM.T_ORD - .1, { gain: .14, len: .14 });
  for (let t = AT.comes, n = 0; t < TM.T_KNEE; n++) { E.steps(t, t + .001, { rate: 1000, gain: .16 }); t += .42 + .05 * n; }
  E.bodyFall(TM.T_KNEE + TM.KN.down * F, { gain: .4 }); E.mail(TM.T_KNEE + TM.KN.down * F + .03, { gain: .14, len: .3 }); E.grunt(TM.T_KNEE + .06, { gain: .14, pitch: .6, vowel: 'o', len: .35 });
  E.arrowHit(TM.T_FALL + TM.AXE_AIR, 'earth', { gain: .5, p: -.1 }); E.mail(TM.T_FALL + TM.AXE_AIR + .02, { gain: .12, len: .25 });
  E.bodyFall(TM.T_FALL + TM.FALL_FRAMES * F, { gain: .8 }); E.mail(TM.T_FALL + TM.FALL_FRAMES * F + .04, { gain: .2, len: .5 }); E.timpani(TM.T_FALL + TM.FALL_FRAMES * F, 'A1', { gain: .3 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = cast;
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: MV };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = TM;
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.impacts.map(i => ({ ...i }));
window.pilot.combat = () => [{ name: 'the champion', from: AT.comes, to: AT.after, holds: [] }];
const plan = Object.fromEntries(MV.shots.map(s => [s.name, s.id === 'draw' ? MV.SEQ2.plan.draw : s.id === 'slow' ? MV.SEQ2.plan.loose : s.id === 'hit2' ? MV.SEQ2.plan.hit : { kind: 'free', subject: s.subject[0], ...(s.id === 'sky' ? { lets: ['face-out', 'head-hidden', 'crown', 'first-frame'] } : {}) }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast, fps: FPS, arrows: MV.SEQ2.arrows, ...o });
/** film/scripts/check-film-acting.mjs: every body read for stiffness, frozen holds and elbows (cineActing.auditActing); this film declares no blows. */
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast, groups: [], cuts: MV.cuts, actions: [], landings: [], ...o });
window.pilot.actingReport = () => [];
/** film/scripts/check-film-archery.mjs: what a viewer would name on a paused frame (cineArchery.auditArchery) ... */
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: MV.audit, ranks: MV.ranks, fps: FPS, ...o });
/** ... and the story's side of every arrow, in the shape that script has always printed. */
window.pilot.checkArchery = async () => MV.audit.map(S => ({ label: S.who, release: (S.film ?? (s => s))(S.shot.release), flight: S.shot.flight.time, distance: S.shot.flight.from.distanceTo(S.shot.flight.to), problems: S.shot.flight.speed < AR.ARCHERY_LIMITS.speed[0] || S.shot.flight.speed > AR.ARCHERY_LIMITS.speed[1] ? [`the arrow flies at ${S.shot.flight.speed.toFixed(0)} m/s (a bow's arrow: ${AR.ARCHERY_LIMITS.speed.join('-')} m/s)`] : [] }));
window.__armyTemplates = []; // (no instanced crowd in this film: every archer is a figure)
/** Each declared shot's numbers as drawn, for the delivery's tables: pilot.archeryReport(). */
window.pilot.archeryReport = () => MV.audit.map(S => { const film = S.film ?? (s => s), sh = S.shot, fig = S.archer.fig, B = S.archer.hand, Dh = S.archer.stringHand, tLast = Math.ceil(film(sh.release) * FPS - 1e-6) / FPS - F;
  window.pilot.renderFrame(tLast); fig.updateMatrixWorld(true);
  const P = o => o.getWorldPosition(new T.Vector3()), el = k => { const S_ = P(fig['arm' + k]), E = P(fig['fore' + k]), W = P(fig['hand' + k]); return +(E.clone().sub(S_).angleTo(W.clone().sub(E)) * 180 / PI).toFixed(1); };
  return { who: S.who, anchor: +film(sh.tm.anchor).toFixed(3), release: +film(sh.release).toFixed(3), arrives: +film(sh.flight.hit).toFixed(3), speed: +sh.flight.speed.toFixed(1), range: +sh.flight.range.toFixed(1), elevation: +(sh.flight.elevation * 180 / PI).toFixed(1), bowElbow: el(B), drawElbow: el(Dh), drawLength: +S.archer.state.drawLength.toFixed(2), limbBend: +(S.archer.bow.userData.bend * 180 / PI).toFixed(0) }; });

/** Round 02: where every stuck arrow's point is in what it is said to be in, on the film's own figures (cineArchery.arrowSeat), on the frame after the
 *  arrival, six frames later and at the end of its scene: pilot.arrowSeats() -> [{ who, target, at: [{ t, shown, depth, thickness, inside, off }] }] (cm, degrees). */
window.pilot.arrowSeats = () => MV.audit.filter(S => S.shot.stuck?.box).map(S => { const film = S.film ?? (s => s), hitF = Math.ceil(film(S.shot.flight.hit) * FPS - 1e-6) / FPS;
  return { who: S.who, target: S.target?.name ?? S.shot.stuck.part.name, hit: +film(S.shot.flight.hit).toFixed(3), turned: +((S.shot.stuck.turned ?? 0) * 180 / PI).toFixed(1), moved: +((S.shot.stuck.moved ?? 0) * 100).toFixed(1),
    at: [hitF + F, hitF + 6 * F, S.until].map(t => { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); const seat = AR.arrowSeat(S.shot), shown = S.shot.mesh.visible && shownIn(S.shot.stuck.part);
      return { t: +t.toFixed(3), shown, depth: +(seat.depth * 100).toFixed(1), thickness: +(seat.thickness * 100).toFixed(1), inside: +(seat.inside * 100).toFixed(1), off: +seat.off.toFixed(0) }; }) }; });
/** Round 02: the champion's axe on every frame from `from` to `to`: drawn or not, in his hand or not, its lowest point over the ground (m). */
window.pilot.axeReport = (from = AT.comes, to = story.duration - F) => { const out = [], box = new T.Box3(), w = gor.props.weapon;
  for (let f = Math.round(from * FPS); f <= Math.round(to * FPS); f++) { window.pilot.renderFrame(f / FPS); scene.updateMatrixWorld(true); const shown = shownIn(w); box.setFromObject(w);
    out.push({ f, shown, held: w.parent === gor.handR, gorShown: gor.visible, low: +(box.min.y - GY).toFixed(3) }); }
  return out; };
/** Round 02: what one frame costs to draw: draw calls and triangles of every pass, figures drawn. */
window.pilot.atlas = atlas;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted }); window.pilot.watch = WATCH;
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: cast.filter(a => a.visible).length, shadowsOff }; info.autoReset = auto; return r; };

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/**
 * Every 1/12 s (or at `times`): each shown figure's hips, chest, head, hands and soles against the world's blocks; a
 * held sword's or axe's blade against them; each bow's tips against them; and the lens. (A body that lies on the
 * ground is read at its chest and head only.) Arrows are meant to be in what they hit, 12-16 cm deep.
 */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!shownIn(a)) continue;
      const lying = !!a.userData.gait?.lie || Math.abs(a.userData.gait?.fly ?? 0) > .5;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left hand', a.handL.getWorldPosition(P.clone())], ['right hand', a.handR.getWorldPosition(P.clone())], ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      if (a.props.tip && !lying) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone())]);
      if (a.props.bow && !lying) for (const [i, tip] of (a.props.bow.userData.tips ?? []).entries()) pts.push([`bow's ${i ? 'lower' : 'upper'} tip`, a.props.bow.localToWorld(tip.clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
