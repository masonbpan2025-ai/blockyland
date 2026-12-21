// Skill test for film/guides/FIGHT_SCENES.md: the fight as a scene, in five acts, each paired with frames of the
// references (fightScenesStory.js has the list). Everything a body does comes from src/cinema/cineMelee.js (pairs, the
// melee, one against several, baked background fights, what breaks) on cineSwordFight.js and cineActing.js, through
// the fights and cameras of fightScenesMoves.js (which film/guides/tests/FIGHT_SCENES/study.mjs also plays, on box
// figures, without a browser). The foundations are used as they stand: a named look of cineLook.js (goldenHour, with a
// bounce for faces turned to each other), figures painted and plated by cineFigureSurface.js, acting faces of
// cineFaceAct.js written as one faceScript from the fights' own contacts, the camera calls of cineCamera.js. This file
// is the set, the cast's dress, the light, the effects, the sound and what the checks need.
//   Qi's men (The Age of Broken Blocks): navy and bronze. The mountain raiders of the Yan siege: pelts and hoods.
//   Seven are full figures; the fighters behind them are copies of two more, posed by baked performances (one crowd a side).
// The weapons are the game's own items: swords held under the guard, the axes the game's axes.
import * as T from 'three';
import { groundFallen } from './groundFallen.js';
import { BLOCKS as B } from '../../blocks.js';
import { FIGHT_SCENES_STORY as story, T as AT, FPS } from './fightScenesStory.js';
import { createFightScenes } from './fightScenesMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import * as SF from '../cineFigureSurface.js';
import { createTerrainScars } from '../cineBattleFx.js';
import { createBake } from '../cineBake.js';
import { modelCrowd } from '../cineCrowd.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera } from '../cineCamera.js';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import * as M from '../cineMelee.js';

const { part, paintedFace } = IF, { person } = CAST_KIT;
const F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const tBoot = performance.now();

// ------------------------------------------------------------------ set: a farmyard below a broken wall, evening
const GY = 3;
const stage = await createStage({ seed: 7341, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  put(x, 2, z, rand(x, z, 2) < .1 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS);
  fill(x, 3, z, x, 16, z, B.AIR);
}
// flowers where nobody fights or films from the ground (the fights: x -20..30, z -14..12)
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 44; z++) {
  const clear = x > -22 && x < 32 && z > -16 && z < 13;
  if (!clear && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-36, -22, 6], [-25, -26, 5], [-10, -28, 6], [5, -27, 5], [20, -26, 6], [35, -25, 5], [-42, -8, 6], [43, -12, 5], [-38, 22, 5], [40, 24, 6], [-28, -34, 5], [14, -36, 6], [-44, -30, 6], [44, -34, 5], [30, -32, 6]]) tree(x, z, h);
// a broken wall beyond the yard, with gaps, and banners of Qi
for (let x = -34; x <= 38; x++) { const h = 2 + (rand(x, 3, 8) < .4 ? 1 : 0) + (x % 6 === 0 ? 1 : 0); if (x % 9 !== 4 && Math.abs(x) % 13 !== 6) for (let y = GY; y < GY + h; y++) put(x, y, -20, (x + y) % 3 ? B.STONE_BRICKS : B.COBBLESTONE); }
function banner(x, z, h = 6, c = B.BLUE_WOOL ?? B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
banner(-16, -18); banner(4, -18, 7); banner(24, -18);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt });
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a7a5a, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xffe0b0, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage);

// ------------------------------------------------------------------ cast: Qi's men and the raiders, on the foundations
const M_ = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
const NAVY = '#1b3878', BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' };
function withFace(name, look, o) {
  FACE_STYLE.human = true;
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin; fig.userData.look = look;
  return fig;
}
/** One of Qi's men: navy cloth, bronze on the shoulders (a captain: a breastplate and a beard; a soldier of the line: a helmet). */
function qiMan(name, { skin = '#b98058', iris = '#2f6a3a', hair = '#3e2414', beard = null, tall = 1.03, wide = .52, captain = false, helm = false, seed = 40 } = {}) {
  const look = { skin, iris, hair: [hair, 0], beard: beard ?? undefined, browThick: .42 };
  return withFace(name, look, {
    robe: NAVY, skirt: false, tall, wide, boot: '#301d12', hand: '#3a2a20',
    legs: M_('#2e2a32', 4, 12, 'cloth', seed + 1), sleeve: M_(NAVY, 4, 12, 'cloth', seed + 2),
    front: M_(NAVY, 8, 12, 'cloth', seed + 3, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M_(NAVY, 5, 12, 'cloth', seed + 4), back: M_(NAVY, 8, 12, 'cloth', seed + 5),
    extras: f => {
      if (helm) SF.helmet(f, { glow: null, crest: false }); else SF.hairShell(f, hair, { crown: .08, len: .3, seed: 5 });
      SF.pauldrons(f, { ...BRONZE, glow: captain ? '#d8b04c' : null }); if (captain) SF.breastplate(f, { ...BRONZE, glow: '#d8b04c' });
      SF.cuffs(f, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(f, { colour: '#3d2516', buckle: '#c8a248' });
    },
  });
}
/** A mountain raider: pelts, a hood cut back from the face (horns for some), leather cuffs. */
function raiderMan(name, { skin = '#a8845e', iris = '#5a2a1a', hair = '#241c16', pelt = '#6e5a46', hoodC = '#5e5448', tall = 1.05, wide = .5, horns = false, seed = 50 } = {}) {
  const look = { skin, iris, hair: [hair, 0], beard: hair, browThick: .46 };
  return withFace(name, look, {
    robe: pelt, skirt: false, tall, wide, boot: '#1e1612', hand: '#2a2018',
    legs: M_('#2c2622', 4, 12, 'cloth', seed + 1), sleeve: M_(pelt, 4, 12, 'leather', seed + 2),
    front: M_(pelt, 8, 12, 'leather', seed + 3, g => { g.r(.375, 0, .25, 1 / 12, skin); g.r(.1, .08, .12, .62, SF.tone('#1e1612', 1, 'leather')); }), side: M_(pelt, 5, 12, 'leather', seed + 4), back: M_(pelt, 8, 12, 'leather', seed + 5),
    extras: f => {
      SF.hood(f, hoodC, { edge: '#8a8072' });
      // the hood's sides end behind the plane of his face: from the side a cheek, the beard and an eye show (SWORD_FIGHT.md)
      { const hd = f.spec.head.size[2]; for (const m of f.props.hood.children) { if (m.name === 'hood side') { m.scale.z = .5; m.position.z += hd * .27; } else if (m.name === 'hood edge' && Math.abs(m.position.x) > .1) m.position.z += hd * .5; } }
      if (horns) { const [, hh] = f.spec.head.size; for (const s of [-1, 1]) part(f.head, [.08, .22, .08], [s * .31, hh + .02, 0], '#d8d0be', null, [0, 0, s * -.4]); }
      SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#1e1612', buckle: '#8a8e94' });
    },
  });
}
const cast = {
  qc: qiMan('captain', { captain: true, beard: '#3e2414', tall: 1.04, wide: .54, seed: 40 }),
  qs: qiMan('swordsman', { skin: '#c08c62', hair: '#2a1a10', tall: 1.02, seed: 60 }),
  rl: raiderMan('lefty', { horns: true, tall: 1.06, seed: 50 }),
  rr: raiderMan('raider2', { pelt: '#5c4a3a', hoodC: '#4e463c', tall: 1.03, seed: 70 }),
  r5: raiderMan('raider3', { pelt: '#74624e', hoodC: '#665a4c', skin: '#b08a62', tall: 1.05, seed: 80 }),
  ra: raiderMan('axeman', { pelt: '#57483a', hoodC: '#3e3830', horns: true, tall: 1.08, wide: .56, seed: 90 }),
  rs: raiderMan('shieldman', { pelt: '#6a5642', hoodC: '#58503f', tall: 1.05, seed: 100 }),
  // the two the background fights are made of: a soldier of Qi's line and a raider with an axe (each the template of a crowd of copies)
  tq: qiMan('qi soldier', { helm: true, skin: '#b58258', tall: 1.02, seed: 110 }),
  tr: raiderMan('raider with an axe', { pelt: '#66543f', hoodC: '#544a3c', tall: 1.05, seed: 120 }),
};
const heroes = [cast.qc, cast.qs, cast.rl, cast.rr, cast.r5, cast.ra, cast.rs], puppets = [cast.tq, cast.tr];
for (const f of heroes) SF.surfaceFigure(f, { skin: f.userData.skin });
for (const f of puppets) SF.surfaceFigure(f, { skin: f.userData.skin, floor: false });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, hand, item, length) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06 });
  f.props.tip = tipOf(f.props.weapon, length);
  if (item.endsWith('_axe')) M.markAxe(f, length); else A.gripAtGuard?.(f.props.weapon); // an axe is held on its haft; a sword under its guard
  IF.wristFists?.(f);
  return f;
}
const board = (f, o = {}) => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, ...o }); };
await Promise.all([arm(cast.qc, 'R', 'iron_sword', 1.05), arm(cast.qs, 'R', 'iron_sword', 1.05), arm(cast.rl, 'L', 'golden_sword', 1.05), arm(cast.rr, 'R', 'stone_sword', 1.05), arm(cast.r5, 'R', 'stone_sword', 1.05),
  arm(cast.ra, 'L', 'iron_axe', 1.1), arm(cast.rs, 'R', 'stone_sword', 1.05), arm(cast.tq, 'R', 'iron_sword', 1.05), arm(cast.tr, 'L', 'iron_axe', 1.1)]);
board(cast.qc); board(cast.tq); board(cast.rs, { plankColor: '#5a4630', plankDark: '#40301e', trimColor: '#8a8e94' });
for (const a of heroes) scene.add(a);
// ------------------------------------------------------------------ one material a piece (an experiment: ?atlas=1)
// What a frame of this film costs is its figures' draws, not its fights: posing every fighter is about 1 ms a frame
// (outputs/skill-tests/fight-scenes/round-01/tools/posecost.mjs), and the archery round's profile found three.js's
// per-draw uniform work in the picture pass to be 113 of 132 ms, about 190 draws a figure because every face of every
// box is a material of its own. atlasPiece is that round's answer, copied whole from src/cinema/skillTests/archeryFilm.js
// (which is not this builder's to edit; it belongs in the figures' surface module): a piece's face pictures side by
// side on one canvas, one material, one draw. OFF unless the page is opened with ?atlas=1: the round measures the
// Theater both ways and looks at frames of both; nothing is delivered with it on.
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
const ATLAS = new URLSearchParams(location.search).get('atlas') === '1', atlas = { on: ATLAS, pieces: 0, left: 0, callsBefore: 0, callsAfter: 0 };
if (ATLAS) {
  const uses = new Map(); for (const a of [...heroes, ...puppets]) a.traverse(o => { if (o.isMesh) uses.set(o.geometry, (uses.get(o.geometry) ?? 0) + 1); });
  for (const a of [...heroes, ...puppets]) a.traverse(o => {
    if (!o.isMesh || !Array.isArray(o.material)) return;
    const n = o.geometry.groups?.length || 1; atlas.callsBefore += n;
    let done = false; try { done = uses.get(o.geometry) === 1 && atlasPiece(o); } catch (e) { console.warn('atlasPiece', o.name, e.message); }
    if (done) { atlas.pieces++; atlas.callsAfter++; } else { atlas.left++; atlas.callsAfter += n; }
  });
  console.log('[fight-scenes] ?atlas=1: ' + JSON.stringify(atlas));
}
// the crowds, made while their templates stand in the rest pose (before any kit poses them): one instanced mesh per body part and surface
const before = new Set(scene.children);
for (const f of puppets) f.face?.set?.({}) ;
const crowds = { qi: M.crowdOf(scene, modelCrowd, cast.tq, 24), raider: M.crowdOf(scene, modelCrowd, cast.tr, 24) };
const crowdMeshes = scene.children.filter(o => !before.has(o) && o.isInstancedMesh);
SF.floorMaterials(crowdMeshes); for (const m of crowdMeshes) { m.userData.surfaceArmy = true; m.castShadow = false; }
const dust = A.createDust(scene, { color: 0x5e4a30, size: 1.25 }); // the ground's own brown

const D = await createDirector({ story, stage, cast: heroes, audioDir: null });
// (2026-12-16, the skill tests' own contacts: a man down is lifted by whatever of him is under the ground on that frame, as the body-acting test
//  lays its man: the scout's SUNK found the heads of three men down 9-12 cm in it, past what the rig's own lie puts there)
const posePuppet = (fig, w, t, q = {}) => { IF.poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); groundFallen(fig, { ground: GY }); };
const tFights = performance.now();
const MV = createFightScenes(cast, { GY, pose: (fig, w, t, q) => { D.act(fig, w, t, q); groundFallen(fig, { ground: GY }); }, posePuppet });
const tBuilt = performance.now();
const TM = MV.times, back = MV.backdrop(crowds);

// ------------------------------------------------------------------ what breaks, and stays broken
const breakables = MV.breakSpecs.map(spec => M.createBreakable(scene, spec));
{ // a board split in two: its halves as the board is on the frame it breaks (the captain's under the axe, the shield man's under the great blow)
  for (const [fig, at, by] of [[cast.qc, TM.T_SPLIT, cast.ra], [cast.rs, TM.T_BREAK5, cast.qc]]) {
    MV.poseAll(at - F); fig.props.shield.visible = true; fig.updateMatrixWorld(true);
    const c = fig.props.shield.getWorldPosition(v(0, 0, 0)), from = by.position, dir = [c.x - from.x, c.z - from.z];
    breakables.push(M.createBreakable(scene, { name: `${fig.name}'s board`, pieces: M.splitBoardPieces(fig.props.shield, fig === cast.rs ? { colors: [0x5a4630, 0x40301e] } : {}), breakAt: at, hidden: true, radius: 9, hit: c.toArray(), dir, energy: .32, ground: GY, seed: 3 }));
  }
}

// ------------------------------------------------------------------ faces, written from the fights' own contacts
const nameOf = f => f.name, byName = Object.fromEntries(heroes.map(f => [f.name, f]));
const beats = [];
for (const f of heroes) beats.push({ t: 0, who: f.name, emotion: f === cast.qc || f === cast.qs ? 'resolve' : 'fury', snap: true });
// everyone looks at the man he fights, from the moment that fight has him
for (const p of MV.melee.pairs) { beats.push({ t: Math.max(0, p.t0), who: p.a.name, emotion: 'resolve', look: p.b.name, snap: MV.cuts.some(c => Math.abs(c - p.t0) < 1e-6) }, { t: Math.max(0, p.t0), who: p.b.name, emotion: 'fury', look: p.a.name, snap: MV.cuts.some(c => Math.abs(c - p.t0) < 1e-6) }); }
for (const c of MV.melee.contacts) {
  beats.push({ t: c.t - .12, who: nameOf(c.byFig), emotion: 'shout', blink: false });
  beats.push({ t: c.t, who: nameOf(c.toFig), emotion: c.take === 'void' ? 'alarm' : c.take === 'brace' || c.take === 'parry' ? 'fury' : c.take === 'down' ? 'surprise' : 'pain', blink: false, ...(c.take === 'down' ? { look: null } : {}) });
  if (c.take !== 'down') beats.push({ t: c.t + .55, who: nameOf(c.byFig), emotion: c.byFig === cast.qc || c.byFig === cast.qs ? 'resolve' : 'fury' });
  else beats.push({ t: c.t + .7, who: nameOf(c.byFig), emotion: 'resolve' }, { t: c.t + .4, who: nameOf(c.toFig), emotion: 'pain', look: null, blink: false });
}
beats.sort((a, b) => a.t - b.t);
const script = faceScript({ cast: byName, lines: [], duration: story.duration, opening: Object.fromEntries(heroes.map(f => [f.name, f === cast.qc || f === cast.qs ? 'resolve' : 'fury'])), cuts: MV.cuts, beats });
function faces(t) { for (const a of heroes) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ effects: each blade's own smear, dust, sparks, chips, the broken ground
for (const e of MV.events) if (e.kind === 'land' || e.kind === 'skid') dust.burst(e, e.n);
const sweeps = new Map(heroes.map(f => [f, S.createSweep(scene, { color: f === cast.qc || f === cast.qs ? 0xdfefff : 0xffe0b0 })]));
const scars = createTerrainScars(scene, { ground: groundAt, events: MV.scars });
function settle() { for (const a of heroes) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
const physics = createBake({ duration: story.duration });
const CLOTH = [0x5a4a3a, 0x6e5a46, 0x3a2e24], SPARK = [0xfff2a8, 0xffca66, 0xffffff], WOOD = [0x6a4424, 0x8a5b32, 0xb8c0cc, 0x4a2e16], CLOD = [0x6b4d2e, 0x584028, 0x4e7a30, 0x5f5a50];
const hits = MV.impacts.filter(i => i.felt);
// (every burst from a fixed point, known when the fights are built: a burst whose place is read from the film makes the bake pose the whole film 120 times a second: 13 s of loading)
physics.debris({ ground: groundAt, events: [
  // sparks where steel is stopped (a board, a blade); a few scraps where a body is struck; chips from a board under an axe
  ...hits.map((i, n) => { const steel = i.take === 'brace' || i.take === 'parry'; return { t: i.t, at: [...i.at], dir: [i.dir[0], .5, i.dir[2]], count: steel ? (i.weight >= 3 ? 22 : 12) : 6, speed: steel ? [2.2, 5.2] : [1.2, 2.6], spread: .8, up: .45, size: [.02, .04], colors: steel ? SPARK : CLOTH, life: .5, seed: 7 + n }; }),
  ...hits.filter(i => i.take === 'brace' && i.kind === 'axe').map((i, n) => ({ t: i.t, at: [...i.at], dir: [i.dir[0], .6, i.dir[2]], count: 10, speed: [1.5, 3.4], spread: .9, up: .5, size: [.03, .07], colors: WOOD, life: 1.8, seed: 41 + n })),
  ...[TM.T_SPLIT, TM.T_BREAK5].map((t, n) => ({ t, at: breakables[breakables.length - 2 + n].pieces[0].at.toArray(), dir: [0, .5, 0], count: 26, speed: [2, 4.6], spread: 1.1, up: .5, size: [.05, .13], colors: WOOD, life: 4, seed: 51 + n })),
  { t: TM.T_BREAK, at: [MV.marks.fenceMid[0], GY + .8, MV.marks.fenceMid[1]], dir: [MV.marks.LF[0], .5, MV.marks.LF[1]], count: 40, speed: [2.2, 5.4], spread: 1.1, up: .5, size: [.04, .12], colors: WOOD, life: 5, seed: 61 },
  // the ground breaks where a man lands: 60 clods, low, out to 2 m in 10 frames (FR 10:03.2, 10:06.5)
  ...MV.scars.map((s, n) => ({ t: s.t, at: [s.at[0], GY + .08, s.at[1]], dir: [0, 1, 0], count: 60, speed: [2.5, 6], spread: 1.5, up: .25, size: [.08, .15], colors: CLOD, life: 6, seed: 91 + n })),
] });
function reset(t) { dust.update(t); scars.update(t); for (const b of breakables) b.update(t); }

// ------------------------------------------------------------------ shots: the moves' cameras, lit by a look that is ready for close shots
const BOUNCE = { color: '#f2c8a8', intensity: 1, az: 20, el: -8 };
const shots = rig.shots(MV.shots.map(({ look, subject, side, pair, ...s }) => ({ ...s, look: { name: look, subject, bounce: BOUNCE, ...(side ? { side } : {}) } })));
let lastT = 0, poseMs = 0;
const directors = { melee: t => {
  lastT = t; const p0 = performance.now();
  const live = M.sweepSamples(MV.melee, t);          // (poses only the men who are striking, and only inside their strikes)
  MV.direct(t); back.draw(t); settle(); faces(t);
  for (const [f, s] of sweeps) { const l = live.find(x => x.fig === f); if (!l || !f.visible) { s.hide(); continue; } f.updateMatrixWorld(true); s.show([...l.samples, M.edgeOf(f)], { strength: l.blow.weight >= 3 ? 1.25 : 1 }); }
  poseMs = performance.now() - p0;
} };

// ------------------------------------------------------------------ sound: cloth and steel on the blows, wood where it breaks
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 53 });
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, AT.three, ['D3', 'A3', 'F4'], { gain: .032 });
  E.strings(AT.three, AT.axe - AT.three, ['Bb2', 'F3', 'D4'], { gain: .036, trem: .2 });
  E.strings(AT.axe, AT.set - AT.axe, ['C3', 'G3', 'Eb4'], { gain: .036 });
  E.strings(AT.set, AT.end - AT.set, ['D3', 'A3', 'D4'], { gain: .038, trem: .2 });
  for (const i of MV.impacts) {
    const far = i.pair === 'I east' ? .5 : 1, heavy = i.weight >= 3;
    E.swish(i.t - .1, { gain: (heavy ? .26 : .18) * far, len: .16, pitch: heavy ? .8 : 1.15 });
    if (!i.felt) continue;
    if (i.take === 'parry') E.swordClash(i.t, { gain: .5 * far, heavy: 1.3 });
    else if (i.take === 'brace') { E.shieldHit(i.t, { gain: (heavy ? .6 : .45) * far, breaks: false }); if (i.kind !== 'axe') E.swordClash(i.t, { gain: .22 * far, heavy: 1.1 }); if (heavy) E.warDrum(i.t, { gain: .45, pitch: .8 }); }
    else { if (i.kind === 'bash') E.shieldHit(i.t, { gain: .4 * far, breaks: false }); E.bodyHit(i.t, { gain: .45 * far }); E.grunt(i.t + .03, { gain: .13 * far, pitch: .85, vowel: 'a', len: .2 }); if (heavy) E.warDrum(i.t, { gain: .5, pitch: .75 }); }
  }
  for (const t of [TM.T_SPLIT, TM.T_BREAK5, TM.T_BREAK]) E.shieldHit(t, { gain: .6, breaks: true });
  for (const s of MV.scars) { E.bodyFall(s.t, { gain: .6 }); E.mail(s.t + .04, { gain: .14, len: .4 }); }
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', physics, soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = heroes;
window.pilot.crowd = () => back.figures(lastT); window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: MV, back, breakables, crowds };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = TM;
window.pilot.build = { set: +(tFights - tBoot).toFixed(0), fights: +(tBuilt - tFights).toFixed(0), rest: +(performance.now() - tBuilt).toFixed(0), problems: MV.problems };
/** What a frame costs: the draw calls and triangles of every pass, the milliseconds the fights took to pose (every fighter, the copies, faces, smears) and the whole frame's. */
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; window.pilot.renderFrame(t); info.reset(); const a = performance.now(); window.pilot.renderFrame(t); const ms = performance.now() - a; const r = { t: +t.toFixed(2), calls: info.render.calls, triangles: info.render.triangles, ms: +ms.toFixed(1), poseMs: +poseMs.toFixed(1), figures: heroes.filter(h => h.visible).length, copies: back.figures(t).length, atlas: atlas.on ? atlas.pieces + ' pieces of ' + (atlas.pieces + atlas.left) : 'off' }; info.autoReset = auto; return r; };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: heroes, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.impacts.map(i => ({ ...i }));
// a shove with the empty hand and a bash with the board are on the man, meant: his fist and his board in the man's chest (the scout's INTO reads them so)
window.pilot.solidsAllow = MV.blows.filter(b => b.tool === 'hand' || b.tool === 'board').map(b => ({ a: b.by.name, b: b.to.name, from: b.at - .25, to: b.at + .2, why: `${b.name}: the fist or the board on him, meant` }));
window.pilot.combat = () => [[AT.yard, AT.three, 'three fights'], [AT.three, AT.axe, 'one against three'], [AT.axe, AT.set, 'axe and shield'], [AT.set, AT.field, 'through the set'], [AT.field, TM.T_LAST + .8, 'the duel in the melee']].map(([from, to, name]) => ({ name, from, to, holds: [] }));
const plan = Object.fromEntries(MV.shots.map(s => [s.name, { kind: 'free', subject: s.subject[0], weapon: true }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast: heroes, fps: FPS, ...o });
const ACTIONS = MV.blows.filter(b => b.kind !== 'bash' && b.tool !== 'hand').map(b => ({ who: b.by, tip: b.by.props.tip, at: b.at, name: b.name, ...(b.stopped ? { reach: false } : {}), swing: true }));
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: heroes, groups: [], cuts: MV.cuts, actions: ACTIONS, landings: [], ...o });
/** The melee's check (cineMelee.auditMelee) on the film's own figures: every declared blow by the sword fight's audit, an axe by its head, idle fighters, overlaps, a man who is up again, two background pairs in one pose, dead relays. */
window.pilot.checkMelee = (o = {}) => M.auditMelee({ render: t => window.pilot.renderFrame(t), melee: MV.melee, backdrop: back, relays: MV.relays, from: 0, to: story.duration - F, ...o }).map(f => ({ ...f }));
window.pilot.checkBlows = window.pilot.checkMelee;
/** Every declared contact as the film's own figures play it: what struck, on what, how deep (m; a bind: how far apart the blades are), the state it leaves. */
window.pilot.contactReport = () => MV.melee.contacts.map(c => {
  window.pilot.renderFrame(c.t); c.byFig.updateMatrixWorld(true); c.toFig.updateMatrixWorld(true);
  const m = c.take === 'parry' ? { depth: -M.bladeGap(c.byFig, c.toFig).gap, part: 'blade' } : M.meet(c.byFig, c.toFig, { tool: c.tool, on: c.on, parts: c.on === 'body' && (c.tool === 'blade' || c.tool === 'head') ? M.BODY_PARTS : null });
  return { t: +c.t.toFixed(3), name: c.name, by: c.byFig.name, to: c.toFig.name, tool: c.tool, on: c.on, take: c.take, state: c.state, depth: +m.depth.toFixed(3), part: m.part, built: +c.depth.toFixed(3), elbow: +A.armOf(c.byFig, c.tool === 'board' || c.tool === 'hand' ? (c.byFig.props.weapon.parent === c.byFig.handL ? 'R' : 'L') : (c.byFig.props.weapon.parent === c.byFig.handL ? 'L' : 'R')).elbow.toFixed(1) };
});
/** What each pair's stands found, for createPair({ table }) (a film can hand it back and skip the search). */
window.pilot.stands = () => Object.fromEntries(MV.melee.pairs.map(p => [p.name, { table: p.table(), solve: p.solve }]));

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/**
 * Every 1/12 s (or at `times`): each shown fighter's hips, chest, head and soles and three points along his weapon
 * against the world's blocks and against what still stands of the fence and the barrels; each weapon against every
 * other shown fighter's head, chest and hips (inside the box: through him; a declared hit may be 8 cm in on its contact
 * and hold frames) and against the board on his arm (over 5 cm behind its face: through it); and the lens against the blocks.
 */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  const inBox = (p, b) => p.x > b.min[0] && p.x < b.max[0] && p.y > b.min[1] && p.y < b.max[1] && p.z > b.min[2] && p.z < b.max[2];
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    const standing = breakables.slice(0, MV.breakSpecs.length).flatMap(b => b.solid(t).map(box => ({ box, name: b.name })));
    const shown = heroes.filter(shownIn);
    for (const a of shown) {
      const lying = !!a.userData.gait?.lie;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      const len = a.props.tip.position.y, along = k => a.props.weapon.localToWorld(P.set(0, len * k, 0).clone());
      if (!lying) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, along(k)]);
      for (const [name, p] of pts) { if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t); const s = standing.find(s => inBox(p, s.box)); if (s && !a.userData.airborne) note(`${a.name}'s ${name}`, `the ${s.name}`, t); }
      if (lying) continue;
      for (const b of shown) {
        if (b === a) continue;
        const hit = MV.blows.find(o => o.by === a && o.to === b && !o.unfelt && !o.stopped && t >= o.at - 1e-6 && t <= o.at + (o.stop ?? 0) + ((o.hold ?? 0) + 3) * F);
        const c = M.isAxe(a) ? M.headContact(a, b) : S.contact(a, b, { hands: false });
        if (c.depth > (hit ? .085 : 0)) note(`${a.name}'s ${M.isAxe(a) ? 'axe' : 'blade'}`, `${b.name}'s ${c.part}${hit ? ' (deeper than a declared hit: 8 cm)' : ''}`, t);
        if (b.props.shield && shownIn(b.props.shield)) { const on = M.isAxe(a) ? M.headContact(a, b, { on: 'board' }) : S.contact(a, b, { on: 'board' }); if (on.over && on.depth > .05 && on.depth < .9) note(`${a.name}'s ${M.isAxe(a) ? 'axe' : 'blade'}`, `${b.name}'s board`, t); }
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
