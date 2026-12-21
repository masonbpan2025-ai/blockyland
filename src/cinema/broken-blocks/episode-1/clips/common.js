// The Age of Broken Blocks, episode 1 (Ashes of the Oath): what every clip shares. The plan of this file is
// ANNOTATED_COMMON.md beside this file (COMMON); each export
// names the section it builds. Written for clip 1 (2026-12-03) from the plan, the cast and sets modules and the
// engine, never from the old episode (NOTES.md B-01). A later clip adds its own exports and says so in COMMON §5/§9.
import * as T from 'three';
import { gameLook as gameLookOf } from '../../../cineGameLand.js';
import { atlasSurfaceMaps, surfacedMaterial } from '../../../cineSurfaces.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, ringHills, groundAround } from '../../../claudeStage.js';
import { buildSets, flag, EMBLEMS, G0, PLACES, placeAt, siteOf, APART, PACKED } from '../../../brokenSetsGemini4.js';
import { BLOCKS, BLOCK_DEFS } from '../../../../blocks.js';
import { texBox, blockMaterial, blockTex } from '../../../claudeStage.js'; // (relayChain: clip 16, 2026-12-08)
import { beam } from '../../../brokenSetsGemini4.js';
import * as C from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../brokenCastIndexGemini4.js';
import { gameItems, dressFigure } from '../brokenDressGemini4.js';
import { MobManager } from '../../../../mobs.js';
import { mergeLand } from '../../../skillTests/armyRushBattleSet.js';
import { crowdOptions } from '../../../cineCrowd.js';
crowdOptions.slimLower = .985; // (2026-12-11, flicker fix: a crowd's split limbs, cineCrowd.js crowdOptions: the lower piece's copy of the blend zone 1.7 mm inside the upper's)
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SFK from '../../../cineSwordFight.js'; // (kitScript, kitMarks: clip 16 round 03, 2026-12-08)
import * as AK from '../../../cineActing.js';
import { createLookRig } from '../../../cineLook.js'; // (siegeNight: clip 15 round 08, 2026-12-08)
import { WaterSplashes, waterEntry } from '../../../../waterSplashes.js'; // (the game's splash for every clip: gameSplashes, B-63, 2026-12-09)
import { WATER_COLORS } from '../../../../water.js'; // (the game's water tint: gameWaterSheet, B-63)

export const FPS = 30;
export { G0 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ COMMON §1.1: the world
// (2026-12-03, the user on clip 1: "each realm should be far away from the Hallowed Citadel and from each other so that
//  the background is consistent with the realm's setup". The world is now the sets' 'apart' layout: each place where
//  brokenSetsGemini4.js PLACES puts it, 2.0 km or more from any other, with its own ground and hills to its own horizon.
//  A mark is written in its place's own coordinates, the numbers measured so far, and moved with placeAt(place, ...).
//  CONTINUITY.md section 3; round-02/WORLD.md.)
export { PLACES, placeAt, siteOf };
/** The far land of today's packed world (buildWorld({ layout: 'packed' })): [cx, cz, dirX, dirZ, count, colour, seed]
 *  for addSkyAndHorizon, one set round the origin, every realm's colours in it. None in the east: sea. */
export const RANGES_PACKED = [
  [-235, 0, 1, 0, 14, 0x9a6a50, 3],   // west, beyond Qin: red-brown mesas
  [0, -240, 0, 1, 16, 0x8f9aa8, 5],   // north
  [200, -200, 0, 1, 10, 0xd6dce4, 7], // north-east: white peaks behind Yan
  [0, 240, 0, -1, 16, 0x8a98ac, 9],   // south
];
/**
 * Each place's own horizon (the 'apart' layout), round its centre (PLACES[place].centre): its ground beyond its blocks
 * out to 900 m, in its colour and at its blocks' scale (claudeStage groundAround's grain and tints: one texel a metre in
 * the blocks' colours, so the land does not end in a smooth plane: clip 1 round 02's fix, F-01), and two rings of far hills in its colours (claudeStage
 * ringHills; the second, farther ring paler), Qi's sea to the east of its shore. The Citadel's: its green plain and blue
 * hills, no realm anywhere.
 */
export const RANGES = {
  citadel: { ground: 0x5d7a3e, grain: .1, rings: [ // the green plain (clip 1's colour for it, which meets the blocks' grass); blue-grey hills all round, behind the beacon's mountain too
    { radius: 330, count: 96, color: 0x8f9aa8, seed: 5, height: [16, 40], width: [28, 46] },
    { radius: 440, count: 120, color: 0x9aa6b6, seed: 9, height: [26, 60], width: [30, 50], far: true }] },
  qin: { ground: 0xa65f3a, grain: .08, tints: [[[1.14, 1.07, .57], .55], [[.97, .87, .64], .25], [[.92, .99, 1.16], .2]], rings: [ // red sand; red-brown mesas, flat-topped
    { radius: 300, count: 64, color: 0x9a6a50, seed: 3, height: [14, 34], width: [30, 64], taper: .25, tiers: 3 },
    { radius: 420, count: 84, color: 0xa87458, seed: 4, height: [22, 48], width: [34, 70], taper: .3, tiers: 3, far: true }] },
  chu: { ground: 0x4d5a3c, grain: .12, tints: [[[1, 1, 1], .6], [[.78, .72, .95], .3], [[1.02, 1.15, .8], .1]], rings: [ // mud and moss; low swamp country going into the mist
    { radius: 260, count: 80, color: 0x6f8278, seed: 11, height: [8, 20], width: [30, 52], taper: .8, tiers: 4 },
    { radius: 380, count: 100, color: 0x8a9a94, seed: 12, height: [14, 30], width: [34, 56], taper: .8, tiers: 4, far: true }] },
  ash: { ground: 0x57524f, grain: .12, rings: [ // grey ash; dark jagged hills at the world's edge
    { radius: 300, count: 80, color: 0x4f4a55, seed: 13, height: [18, 46] },
    { radius: 420, count: 100, color: 0x6a6472, seed: 14, height: [30, 70], far: true }] },
  jin: { ground: 0x5d7a3e, grain: .1, rings: [ // the plains; copper-brown hills, green farmland hills beyond
    { radius: 320, count: 80, color: 0x9c7a52, seed: 15, height: [10, 26], width: [34, 60], taper: .7, tiers: 4 },
    { radius: 440, count: 100, color: 0x86a07e, seed: 16, height: [18, 40], width: [36, 64], taper: .7, tiers: 4, far: true }] },
  yan: { ground: 0xe6edf3, grain: .04, rings: [ // snow; white peaks
    { radius: 300, count: 80, color: 0xd6dce4, seed: 7, height: [40, 90] },
    { radius: 430, count: 100, color: 0xc2cad6, seed: 8, height: [60, 120], far: true }] },
  qi: { ground: 0xd6c58e, grain: .06, sea: { color: 0x2f5aa8, shore: 102 }, rings: [ // sand; low golden hills behind the port, the sea east
    { radius: 300, count: 40, color: 0xa8a070, seed: 17, height: [10, 24], width: [34, 60], taper: .7, tiers: 4, arc: [190, 350] },
    { radius: 420, count: 50, color: 0xa9b0a0, seed: 18, height: [18, 36], width: [36, 64], taper: .7, tiers: 4, arc: [185, 355], far: true }] },
  eastPalace: { ground: 0x5d7a3e, grain: .1, rings: [ // a green valley; soft green hills
    { radius: 300, count: 80, color: 0x7f9480, seed: 19, height: [12, 30], taper: .8 },
    { radius: 420, count: 100, color: 0x95a6a0, seed: 20, height: [20, 42], taper: .8, far: true }] },
};
const GROUND_RADIUS = 900;

/**
 * The game's land round each place (film/README.md guideline 15; cineGameLand.js gameLand): the biome of each place and what of the film's own land stays.
 * `keep` is where the film's blocks stand (the story's buildings and the land under them), in the place's own coordinates, inclusive; outside it the land is the game's,
 * in `biome`, levelled to the film's ground at the keep's edge. Default keep: the place's whole box (its realm's blocks, its parade ground, lava channels, peaks, sea and quay
 * are the story's). The Citadel keeps the city and the field before its gate (x -34.., z -24..) and the beacon's mountain; the plain round them is the game's (the user,
 * 2026-12-05: "Plain land, not blocks"). `mesas` (Qin): the film's own banded mesas (brokenSetsGemini4 qin()), invented far land, are not built: the badlands have their own.
 */
export const LAND_PLAN = {
  citadel: { biome: 'plains', relief: 14, keep: [[-34, -24, 127, 127], [-144, -144, -18, -18]],
    why: 'the story\'s "green plain" the horde crosses (VII.6), under a cherry-blossom city; the game\'s plains: gentle land, grass, flowers, a few oaks' },
  qin: { biome: 'badlands', relief: 42, mesas: true, why: '"volcanic west ... red sand, terracotta mesas" (I.3): the game\'s badlands has red sand and banded terracotta mesas of its own' },
  chu: { biome: 'mangrove_swamp', relief: 14, why: '"the Bog-Benders ... mangroves and black water, mist" (I.4): the game\'s mangrove swamp' },
  qi: { biome: 'beach', relief: 8, sea: 'warm_ocean', why: 'a port on a sea, sand and low golden land behind (I.5): the game\'s beach; east of the shore the game\'s own sea, its warm ocean' },
  yan: { biome: 'snowy_slopes', relief: 60, why: '"the frozen north ... white peaks" (I.6): the game\'s snowy slopes' },
  jin: { biome: 'savanna', relief: 18, why: '"the plains of the north, copper-brown hills" (I.7): the game\'s savanna, brown grass and acacias' },
  eastPalace: { biome: 'plains', why: 'a green valley' },
};
const QIN_MESAS = [[-150, -66, 8, 7, 16], [-146, 26, 6, 8, 13], [-130, -74, 5, 6, 11], [-46, -66, 6, 5, 10], [-48, 30, 5, 6, 12], [-152, -14, 7, 6, 17], [-104, 34, 6, 5, 9], [-80, -72, 7, 6, 14]]; // (the sets' qin())
/** Before the blocks are meshed: take away the film's own land that the game's replaces (Qin's mesas; the Citadel's plain outside its keep). -> the land plan gameLook reads. */
function carveForLand(stage, places) {
  const t0 = performance.now(), w = stage.world, plan = { places: [], keepSea: false };
  for (const name of places) {
    const L = LAND_PLAN[name]; if (!L) continue;
    const P = PLACES[name], [ox, oz] = P.offset, [x0, z0, x1, z1] = P.box, W = r => [r[0] + ox, r[1] + oz, r[2] + ox, r[3] + oz];
    const keep = (L.keep ?? [P.box]).map(W), inKeep = (x, z) => keep.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    if (L.mesas) for (const [mx, mz, mw, md, h] of QIN_MESAS) for (let x = mx - 1; x <= mx + mw; x++) for (let z = mz - 1; z <= mz + md; z++) for (let y = G0; y < G0 + h; y++) stage.put(x + ox, y, z + oz, 0);
    if (L.keep) for (let x = x0 + ox; x <= x1 + ox; x++) for (let z = z0 + oz; z <= z1 + oz; z++) { if (inKeep(x, z)) continue; for (let y = 0; y < 48; y++) if (w.getVoxel(x, y, z)) stage.put(x, y, z, 0); }
    const entry = { name, biome: L.biome, box: W(P.box), keep, top: G0 - 1, relief: L.relief, why: L.why };
    if (L.sea) { entry.coastX = RANGES[name].sea.shore + ox; entry.coastBiome = L.sea; }
    plan.places.push(entry);
  }
  console.info('the game land: carve', Math.round(performance.now() - t0), 'ms');
  return plan;
}


/**
 * Snow laid on leaves (the Yan spruces, brokenSetsGemini4.js tree()): the snow layer's face against a leaf block (its bottom on the
 * leaf's top, its sides on the leaves beside it) lies in the very plane of that leaf's own face, and both are drawn double sided in two
 * meshes, so the two fight from frame to frame (981 quads in one 64 m cell; the scout's FLICKER on clips 1, 2, 10, 11, 16 and 20, 2026-12-11).
 * The game's mesher keeps a face next to anything not opaque. This takes those faces out of the meshes (the leaf keeps its own):
 * one surface where there were two, nothing laid over anything. -> the number of triangles dropped. snowOnLeaves: false leaves them.
 */
function dropSnowFacesOnLeaves({ world }, chunkMeshes) {
  const leaves = new Set(Object.entries(BLOCK_DEFS).filter(([, d]) => /leaves/i.test(d?.name ?? '')).map(([id]) => +id)), SNOW = BLOCKS.SNOW_LAYER;
  if (!SNOW || !leaves.size) return 0;
  let dropped = 0;
  for (const meshes of chunkMeshes.values()) for (const m of meshes) {
    const g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal, idx = g.index; if (!pos || !nor || !g.attributes.snowExposure) continue; // (the shaped blocks' mesh: it holds the snow layers)
    const n = idx ? idx.count : pos.count, keep = []; let drop = 0;
    for (let i = 0; i < n; i += 3) {
      const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2;
      const nx = Math.round(nor.getX(a)), ny = Math.round(nor.getY(a)), nz = Math.round(nor.getZ(a));
      let covered = false;
      if (Math.abs(nx) + Math.abs(ny) + Math.abs(nz) === 1 && ny <= 0) { // (not its top)
        const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3, cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3, cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
        const ox = Math.floor(cx - nx * .01), oy = Math.floor(cy - ny * .01), oz = Math.floor(cz - nz * .01); // (the block the face belongs to)
        if (world.getVoxel(ox, oy, oz) === SNOW && leaves.has(world.getVoxel(ox + nx, oy + ny, oz + nz))) covered = true;
      }
      if (covered) drop++; else keep.push(a, b, c);
    }
    if (!drop) continue;
    dropped += drop;
    if (idx) g.setIndex(keep); else { for (const k of Object.keys(g.attributes)) { const at = g.attributes[k], out = new at.array.constructor(keep.length * at.itemSize); keep.forEach((v, j) => { for (let q = 0; q < at.itemSize; q++) out[j * at.itemSize + q] = at.array[v * at.itemSize + q]; }); g.setAttribute(k, new T.BufferAttribute(out, at.itemSize, at.normalized)); } }
    g.computeBoundingBox(); g.computeBoundingSphere();
  }
  return dropped;
}

/**
 * The film's world (COMMON §1.1): createStage (seed 1066, chunks 7, the cinematic renderer), the sets, the meshes
 * (lights and water), the sky and the far land. The near land is merged into blocks of 64 m
 * (armyRushBattleSet.mergeLand, the army-rush-battle test's way) for the draw budget.
 * layout: 'apart' (the default since 2026-12-03): the places far apart, each with its own horizon (placeHorizons);
 *   'packed': today's world of the old film, every place in one square, the far land round the origin and the sea past
 *   its east edge (only to compare; ?layout=packed on a page's address does the same).
 * places: in 'apart', only these places are built (['citadel', 'qin']); a clip builds the places it shows.
 * keep: { lenses: [[x, y, z], ...], far = 80 } drops every chunk whose centre is farther than `far` from every lens
 * position (a clip is a film set); clip 1 sees the whole world and passes none.
 * -> { stage, meshed, land, groundAt, landHeight, sea, layout, horizons }
 */
export async function buildWorld({ keep = null, merge = true, layout = null, places = null, edit = null, gameLand = false, surfaceChunks = null, snowOnLeaves = true } = {}) {
  layout ??= new URLSearchParams(globalThis.location?.search ?? '').get('layout') === PACKED ? PACKED : APART;
  const stage = await createStage({ seed: 1066, chunks: 7, cine: true });
  const built = layout === APART ? buildSets(stage, { layout, places }) : buildSets(stage);
  const { groundAt, landHeight } = built;
  stage.layout = layout; stage.places = built.places ?? Object.keys(PLACES);
  if (new URLSearchParams(globalThis.location?.search ?? '').get('gameland') === 'off') gameLand = false; // (?gameland=off: the film's own land, to compare load times and pictures)
  if (gameLand && layout === APART) stage.landPlan = carveForLand(stage, stage.places); // (opt-in: the game's land round each place, cineGameLand.js gameLand, built by K.gameLook; clip 8 and clip 5 pass none)
  edit?.(stage); // (opt-in, clip 2: a clip's own change to the blocks before they are meshed; clip 1 passes none)
  const meshed = meshWorld(stage, { lights: true, water: 'game' }); // (2026-12-09, B-56: the game's own water for the whole episode, so every clip's water is the game's and the seams match; claudeStage.js meshWorld)
  if (surfaceChunks) { // (opt-in, clip 0, 2026-12-09, B-64: the studio floor's chunks get the skill's { surfaces: { pbr: true } } (normal, roughness and metalness maps, cineSurfaces.js) as its test meshes it; every other chunk is as before)
    const maps = atlasSurfaceMaps(stage.textures, {});
    for (const [key, meshes] of meshed.chunkMeshes) { const [cx, cz] = String(key).split(',').map(Number); if (!surfaceChunks(cx, cz)) continue; for (const m of meshes) if (m.material?.map) m.material = surfacedMaterial(m.material, maps, { pbr: true }); }
  }
  if (keep?.lenses?.length) {
    const far = keep.far ?? 80;
    for (const [key, meshes] of meshed.chunkMeshes) {
      const [cx, cz] = String(key).split(',').map(Number); if (!Number.isFinite(cx)) continue;
      const x = cx * 16 + 8, z = cz * 16 + 8;
      if (!keep.lenses.some(p => Math.hypot(p[0] - x, p[2] - z) <= far)) for (const m of meshes) m.visible = false;
    }
  }
  if (snowOnLeaves) stage.snowOnLeaves = dropSnowFacesOnLeaves(stage, meshed.chunkMeshes);
  const land = merge ? mergeLand(stage, meshed.chunkMeshes) : null;
  const water = merge ? mergeWater(stage, meshed.water) : null;
  Object.assign(stage, addSkyAndHorizon(stage, layout === APART ? [] : RANGES_PACKED), { groundAt });
  stage.horizonMerge = mergeHorizon(stage);
  const horizons = layout === APART ? placeHorizons(stage, stage.places) : null;
  rememberHills(stage);
  stage.horizons = horizons; stage.filmWater = meshed.water ?? null;
  // (B-63, 2026-12-09) the game's waves on the film's clock in every clip: the director calls stage.onFrame(t) once each frame
  // is posed (claudeDirector.js); a look rig or the game's land set later chain after this one
  { const before = stage.onFrame; stage.onFrame = (t, shot, cam) => { before?.(t, shot, cam); stage.filmWater?.userData.setTime?.(t); if (stage.waterTints) tintNewWater(stage); }; }
  const sea = layout === APART ? horizons.qi?.sea ?? null : seaPlane(stage);
  wireScenery(stage, layout);
  return { stage, meshed, land, water, groundAt, landHeight, sea, layout, horizons };
}

/**
 * Each place's own horizon in the 'apart' layout (RANGES): its ground out to 900 m round its centre, flush with its
 * flat land at y 4, with a hole where its blocks are; its two rings of far hills (under stage.mountains, so applyLight
 * paints them); a copy of the clouds over it; Qi's sea. The Citadel's ground takes the place of addSkyAndHorizon's
 * plane (stage.groundPlane is the Citadel's ground, so a clip's colour for it still works). -> { [place]: { ground,
 * rings, clouds, sea } }
 */
export function placeHorizons(stage, places = Object.keys(PLACES)) {
  const out = {}, cloudMesh = stage.clouds?.children.find(o => o.isMesh) ?? null;
  for (const name of places) {
    const p = PLACES[name], R = RANGES[name], [ox, oz] = p.offset, [cx, cz] = placeAt(name, p.centre), [x0, z0, x1, z1] = p.box;
    const hole = [x0 + ox, z0 + oz, x1 + 1 + ox, z1 + 1 + oz], shore = R.sea ? R.sea.shore + ox : Infinity;
    const ground = groundAround(stage.scene, { centre: [cx, cz], radius: GROUND_RADIUS, color: R.ground, grain: R.grain ?? 0, tints: R.tints ?? null, hole, keep: (x) => x < shore, seed: 7 + name.length, name: `the ground of ${name}` });
    const sea = R.sea ? groundAround(stage.scene, { centre: [cx, cz], radius: GROUND_RADIUS, y: 3.95, hole, keep: (x) => x >= shore, vary: .02, material: new T.MeshStandardMaterial({ color: R.sea.color, roughness: .14, metalness: 0 }), name: `the sea of ${name}` }) : null;
    const rings = R.rings.map((r, i) => ringHills(stage.mountains, { ...r, centre: [cx, cz], name: `the hills of ${name} (${i ? 'far' : 'near'})` }));
    let clouds = null;
    if (name === 'citadel') { stage.groundPlane?.removeFromParent(); stage.groundPlane = ground; }
    else if (cloudMesh) { clouds = cloudMesh.clone(); clouds.position.set(cx, 0, cz); stage.clouds.add(clouds); }
    out[name] = { ground, sea, rings, clouds };
  }
  return out;
}

// For film/scripts/check-film-scenery.mjs (its kind `elsewhere`: a block of another place in view): which place a
// point belongs to, which place a shot is at (its scene's or its own name's SCENE_LIGHT row), and the blocks' names.
const NAME_OF = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k]));
function wireScenery(stage, layout) {
  if (typeof window === 'undefined') return;
  window.__scenery = {
    ...(window.__scenery ?? {}), layout,
    nameOf: id => NAME_OF[id] ?? String(id),
    siteOf: (x, z) => siteOf(x, z, layout),
    placeOfShot: sh => (SCENE_LIGHT[sh.name] ?? SCENE_LIGHT[sh.scene])?.place ?? null,
  };
}

// meshWorld adds each chunk's water as a mesh of its own at the scene's top (not in chunkMeshes, so mergeLand leaves it):
// over the whole world that was about 140 draws in an aerial (probe p5). The same merge, by 64 m cells, one material.
function mergeWater({ scene }, mat, cell = 64) {
  if (!mat) return null;
  const groups = new Map(); let before = 0;
  for (const m of [...scene.children]) { if (!m.isMesh || m.material !== mat || !m.visible) continue; before++;
    m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()), key = `${Math.floor(c.x / cell)}|${Math.floor(c.z / cell)}`;
    (groups.get(key) ?? groups.set(key, []).get(key)).push(m); }
  let after = 0;
  for (const list of groups.values()) {
    const merged = list.length > 1 ? mergeGeometries(list.map(m => m.geometry), false) : null;
    if (!merged) { after += list.length; continue; }
    const mesh = new T.Mesh(merged, mat); mesh.receiveShadow = true; mesh.renderOrder = list[0].renderOrder; mesh.name = 'water (merged chunks)';
    scene.add(mesh); after++;
    for (const m of list) { m.removeFromParent(); m.geometry.dispose(); }
  }
  return { before, after };
}

// addSkyAndHorizon builds one mesh per tier per peak (4 ranges x 56 peaks x 6 tiers = 336 boxes) and one per cloud box
// (46 x 4 = 184): each its own draw (round 01's review, F-16: about 580 of a Qin frame's 700-818 draws were the world).
// The same merge as the water's: each range's boxes into one mesh of its own material, the clouds into one mesh. Nothing
// in the picture changes: the same boxes, the same materials, the same groups (applyLook's setHills still paints them).
function mergeHorizon({ mountains, clouds }) {
  const out = { before: 0, after: 0 };
  for (const group of [mountains, clouds]) {
    if (!group) continue;
    group.updateMatrixWorld(true);
    const byMat = new Map();
    group.traverse(o => { if (o.isMesh) (byMat.get(o.material) ?? byMat.set(o.material, []).get(o.material)).push(o); });
    for (const [mat, list] of byMat) {
      out.before += list.length;
      const inv = new T.Matrix4().copy(group.matrixWorld).invert();
      const geos = list.map(m => m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)));
      const merged = mergeGeometries(geos, false); if (!merged) { out.after += list.length; continue; }
      const mesh = new T.Mesh(merged, mat); mesh.name = `${group === clouds ? 'clouds' : 'far range'} (merged, F-16)`;
      mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow; mesh.renderOrder = list[0].renderOrder;
      for (const m of list) { m.removeFromParent(); m.geometry.dispose(); }
      for (const g of geos) g.dispose();
      for (const c of [...group.children]) if (c.isGroup && !c.children.length) c.removeFromParent(); // the clouds' empty groups
      group.add(mesh); out.after++;
    }
  }
  return out;
}

// applyLook paints every far range one colour (claudeStage setHills); the film's ranges keep their realm's colours,
// the far ones of a pair paler (aerial perspective), so they are put back after it
function rememberHills(stage) {
  const mats = new Set(); stage.mountains?.traverse(o => { if (o.isMesh) mats.add(o.material); });
  stage.hillMats = [...mats].map(m => ({ m, c: m.color.clone() }));
}
function restoreHills(stage, fog) {
  for (const { m, c } of stage.hillMats ?? []) m.color.copy(c).lerp(fog, m.userData.far ? .42 : .3);
}

/** The sea past the world's edge in today's packed world (COMMON §1.1, INVENTIONS I-01): one plane in the meshed water's
 *  colour, x 127..800, z -36..800, at y 3.95. The meshed water is claudeStage's 0x3a68b8 (code wins over COMMON's
 *  0x3f76e4). In the 'apart' layout the sea is Qi's own, east of its shore (placeHorizons), and nowhere else. */
export function seaPlane(stage, { color = 0x2f5aa8 } = {}) {
  const w = 800 - 127, d = 800 + 36;
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color, roughness: .14, metalness: 0 }));
  m.rotation.x = -Math.PI / 2; m.position.set(127 + w / 2, 3.95, -36 + d / 2); m.receiveShadow = true; m.name = 'sea past the edge (I-01)';
  stage.scene.add(m);
  return m;
}

// ------------------------------------------------------------------ COMMON §6: light by chapter
/** Chapter I outside (COMMON §6; clip 1's plan §3.3): late morning, the sun at bearing 149, 58 degrees up. */
export const LIGHT_I = { sun: [.27, .85, .45], sunColor: 0xfff0d6, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .9,
  top: 0x4f86d6, horizon: 0xcfe0f2, glow: 0xfff3d8, fog: 0xd8e4ee, exposure: 1.0, hills: 0x8a98ac, focus: [28, 4, 32] };

/** Chapter II, the summit of the Great Beacon (clip 5; CONTINUITY section 5): late afternoon, a low gold sun from the west (bearing 268, 15 degrees up),
 *  and the same evening's last light (bearing 282, 3 degrees up) for II.4. The sky goes from a clear blue to a warm horizon. */
export const LIGHT_II = { sun: [-.965, .259, .034], sunColor: 0xffd49a, sunI: 2.6, hemiSky: 0xc8dcff, hemiGround: 0x9a8666, hemiI: .85,
  top: 0x6f9bd4, horizon: 0xf4dcb4, glow: 0xffe2a8, fog: 0xe8d8c0, exposure: 1.0, hills: 0x8a98ac, focus: [-82, 44, -82] };
export const LIGHT_II_DUSK = { sun: [-.977, .052, -.208], sunColor: 0xff9a52, sunI: 2.0, hemiSky: 0x9fb4e0, hemiGround: 0x6e5a4a, hemiI: .6,
  top: 0x33467a, horizon: 0xf0a070, glow: 0xffb070, fog: 0xd8a888, exposure: .85, hills: 0x6c7288, focus: [-82, 44, -82] };

/** Chapter III, the East Garden (clip 6; CONTINUITY section 5): a warm afternoon, the sun in the south-west (bearing 225, 35 degrees up), a soft blue sky. */
export const LIGHT_III = { sun: [-.579, .574, .579], sunColor: 0xffe6c0, sunI: 2.9, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .9,
  top: 0x4f86d6, horizon: 0xd8e6f2, glow: 0xfff0d0, fog: 0xdce6ee, exposure: 1.0, hills: 0x8a98ac, focus: [58.5, 4, 8.5] };

/** Fog, focus and haze by scene or shot (clip 1's plan §3.3 table): { place, focus (in the place's own coordinates),
 *  fogNear, fogFar, horizon, shadow (half the sun's shadow box, metres: an aerial needs the whole city, a close shot its
 *  few metres sharp) }. The haze ends (fogFar, at most 680 m) long before any other place (2.0 km or more). */
export const SCENE_LIGHT = {
  citadelAir: { place: 'citadel', focus: [28, 4, 32], fogNear: 120, fogFar: 520, horizon: 0xcfe0f2, shadow: 90 },
  landAir: { place: 'citadel', focus: [10, 4, 0], fogNear: 300, fogFar: 680, horizon: 0xd6e2ee, shadow: 130 }, // (round 01 fix, F-07: 200-560 washed the lower half white)
  realmQin: { place: 'qin', focus: [-84, 4, -6], fogNear: 90, fogFar: 420, horizon: 0xe2c9a8, shadow: 40 },
  realmChu: { place: 'chu', focus: [-70, 4, 38], fogNear: 25, fogFar: 160, horizon: 0xc8d4d0, shadow: 40 },
  realmQi: { place: 'qi', focus: [111, 4, 24], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 40 },
  realmYan: { place: 'yan', focus: [100, 4, -76], fogNear: 110, fogFar: 480, horizon: 0xe6edf4, shadow: 40 },
  realmJin: { place: 'jin', focus: [7, 4, -87], fogNear: 100, fogFar: 450, horizon: 0xd8dccf, shadow: 40 },
  qin: { place: 'qin', focus: [-80, 4, 10], fogNear: 80, fogFar: 420, horizon: 0xe2c9a8, shadow: 34 },
  // (2026-12-03, for the world's probe and the clips to come; not yet planned by any clip)
  ashenMarch: { place: 'ash', focus: [-84, 4, 104], fogNear: 60, fogFar: 380, horizon: 0xc4bcc0, shadow: 40 },
  eastKeep: { place: 'eastPalace', focus: [68, 4, -30], fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 40 },
  // (clip 2, 2026-12-03: its scenes and big views, I.4-I.7; clip 1's realm shots keep their own rows above. A close
  //  shot's shadow box is a few metres, a big view's the whole set: CONTINUITY 3.9-3.12)
  chu: { place: 'chu', focus: [-79, 6, 42], fogNear: 18, fogFar: 140, horizon: 0xc6d2cc, shadow: 16 },
  chuWide: { place: 'chu', focus: [-76, 6, 41], fogNear: 22, fogFar: 150, horizon: 0xc6d2cc, shadow: 30 },
  qi: { place: 'qi', focus: [101, 4, 21], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 16 },
  qiWide: { place: 'qi', focus: [108, 4, 22], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 34 },
  yan: { place: 'yan', focus: [97, 8, -58], fogNear: 70, fogFar: 380, horizon: 0xe6edf4, shadow: 24 },
  jin: { place: 'jin', focus: [10, 6, -77], fogNear: 100, fogFar: 450, horizon: 0xd8dccf, shadow: 18 },
  jinWide: { place: 'jin', focus: [10, 4, -80], fogNear: 100, fogFar: 450, horizon: 0xd8dccf, shadow: 40 },
  // (clip 3, 2026-12-03: the throne hall's forum and the marble avenue; clips 1 and 2 use neither)
  hall: { place: 'citadel', focus: [29.5, 4, 8], fogNear: 90, fogFar: 420, horizon: 0xdfe8ee, shadow: 30 },
  avenue: { place: 'citadel', focus: [29.5, 4, 45], fogNear: 110, fogFar: 480, horizon: 0xdfe8ee, shadow: 60 },
  // (clip 5, 2026-12-04: the summit of the Great Beacon, in the Citadel's own place: its mountain, 158 m from the city's middle)
  peak: { place: 'citadel', focus: [-82, 44, -82], fogNear: 200, fogFar: 640, horizon: 0xf0d8b0, shadow: 36 },
  peakDusk: { place: 'citadel', focus: [-82, 44, -82], fogNear: 160, fogFar: 560, horizon: 0xe8a878, shadow: 36 },
  // (clip 6, 2026-12-04: the East Garden, the fountain's lawn, in the Citadel's own place)
  garden: { place: 'citadel', focus: [58.5, 4, 8.5], fogNear: 120, fogFar: 480, horizon: 0xd8e6f2, shadow: 30 },
  peakLate: { place: 'citadel', focus: [-82, 44, -82], fogNear: 180, fogFar: 600, horizon: 0xf0c090, shadow: 36 }, // (clip 5, B-14: the sun going down between the afternoon and the dusk)
  peakFar: { place: 'citadel', focus: [-82, 44, -82], fogNear: 400, fogFar: 1100, horizon: 0xf0d8b0, shadow: 36 }, // (clip 5, round-01 fix F-05: the chain's long lenses, the fog far out so the last towers are specks, not gone)
};
/** A scene's light with its focus in the world (layout 'apart' moves it to its place; 'packed' leaves it). */
export const lightOf = (key, layout = APART) => { const s = SCENE_LIGHT[key] ?? SCENE_LIGHT.qin; return { ...s, focus: s.place ? placeAt(s.place, s.focus, layout) : s.focus }; };

/** Light a scene with the chapter's light and the scene's fog (applyLook), the far ranges in their own colours, the
 *  sun's shadow box sized to what the lens sees. */
export function applyLight(stage, L, key) {
  const s = lightOf(key, stage.layout ?? APART), horizon = new T.Color(s.horizon);
  applyLook(stage, L, { focus: s.focus, fogNear: s.fogNear, fogFar: s.fogFar, horizon });
  restoreHills(stage, stage.scene.fog.color);
  const cam = stage.sun.shadow.camera, r = s.shadow ?? 24;
  if (cam.right !== r) { Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, far: Math.max(140, r * 2.6) }); cam.updateProjectionMatrix(); }
  stage.sun.position.copy(new T.Vector3(...s.focus)).addScaledVector(new T.Vector3(...L.sun).normalize(), Math.max(70, r * 1.2));
  stage.lightSun = L.sun; // the scene's own sun, for the game's sky (gameLook)
  stage.lightPlace = s.place ?? null; // the place the scene is in: its fog distance (gameLook's renderDistance by place)
}

/** The game's look for the whole clip, one call (film/README.md guideline 15; src/cinema/cineGameLand.js gameLook): the game's Sky aimed at each scene's sun, its fog (a 16-chunk view),
 *  its glow and composite passes in Cinema and in Fast; the film's own sky, box clouds and painted ranges are not drawn. Call it once, after buildWorld (before or after createLookRig). */
export const gameLook = (stage, opts = {}) => gameLookOf(stage, { renderDistance: { citadel: 16, default: 12 }, ...opts }); // (the Citadel: the game's 16 chunks, 184-253 m, as clip 5; a realm: 12 chunks, 138-190 m, to keep the land to build small)

// ------------------------------------------------------------------ held things clear of the blocks (2026-12-11, the scout's HELD)
const PARTIAL_BLOCK = ['slab', 'stair', 'fence', 'fenceGate', 'wall', 'pane', 'door', 'trapdoor', 'carpet', 'snowLayer', 'chain', 'rod', 'sign', 'wallSign', 'hangingSign', 'banner', 'button', 'pressurePlate', 'rail', 'bed', 'flowerPot', 'candle', 'head', 'wallHead', 'wallTorch', 'wallFan', 'pointedDripstone', 'caveVines', 'waterPlant', 'crop', 'leaves', 'liquid', 'plant', 'portal', 'endPortal'];
/** Is this point inside a block a held thing cannot be in? The scout's own test (film/scripts/scout-shots.mjs solidAt, src/blocks.js): a full cube or inside a model's box; slabs, panes, plants, liquids... are not. */
function solidPoint(world, x, y, z) {
  let id = 0; try { id = world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0; } catch { return false; }
  if (!id) return false;
  const d = BLOCK_DEFS[id]; if (!d) return true;
  if (d.solid === false || PARTIAL_BLOCK.some(k => d[k]) || /leaves/i.test(d.name ?? '')) return false;
  const f = [x, y, z].map(v => (v - Math.floor(v)) * 16);
  if (d.model?.boxes) return d.model.boxes.some(([a, b, c, A, B, C]) => f[0] >= a && f[0] <= A && f[1] >= b && f[1] <= B && f[2] >= c && f[2] <= C);
  if (d.shape && d.shape !== 'cube') return false;
  return true;
}
const HELD_TOL = .01;
const HELD_OFF = [[0, 0, 0], [.03, 0, 0], [-.03, 0, 0], [0, .03, 0], [0, -.03, 0], [0, 0, .03], [0, 0, -.03]];
/**
 * Held things never in a block (film/scripts/scout-shots.mjs HELD; the user on episode 2, clip 3: "swords are inside the floor"; on episode
 * 1, 2026-12-11: a fallen man's weapon lies ON the ground, never in it, and a carried one is clear of steps and walls). Every frame, after
 * the film has posed its figures (stage.onFrame, the director calls it once a frame), each thing in a fist (fig.handR / fig.handL children)
 * that has a point 3 cm deep or more in a solid block is turned about the fist, the way the grip angle is turned, the smallest turn
 * that brings that point out of the block by 1 cm (a point too near the fist to turn is moved out instead), up to 0.8 rad in all. The film's
 * own pose is kept: what the film set on the frame is the base, and a frame that it does not set again starts from the base it
 * had, so a seek to any frame gives the same picture (the renders cut and seek). figures: an array, or a function returning one.
 */
export function keepHeldClear(stage, figures, { margin = 0, maxTurn = .8 } = {}) {
  const before = stage.onFrame, G = new T.Vector3(), Mh = new T.Matrix4(), V = new T.Vector3(), W = new T.Vector3(), D = new T.Vector3();
  const offenders = (world, prop) => {
    const out = []; prop.updateMatrixWorld(true);
    prop.traverse(o => { if (!o.isMesh || o.visible === false) return; const pos = o.geometry?.attributes?.position; if (!pos) return;
      for (let i = 0; i < pos.count; i++) { o.getVertexPosition ? o.getVertexPosition(i, V) : V.fromBufferAttribute(pos, i); V.applyMatrix4(o.matrixWorld);
        if (!solidPoint(world, V.x, V.y, V.z)) continue;
        // the shortest way out of the cell: to its nearest face whose neighbour is not solid
        let best = null; const c = [Math.floor(V.x), Math.floor(V.y), Math.floor(V.z)], f = [V.x - c[0], V.y - c[1], V.z - c[2]];
        for (const [ax, sgn] of [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]]) { const n = [...c]; n[ax] += sgn; if (solidPoint(world, n[0] + .5, n[1] + .5, n[2] + .5)) continue; const dist = sgn < 0 ? f[ax] : 1 - f[ax]; if (!best || dist < best.dist) best = { ax, sgn, dist }; }
        // (continuous: only what is deeper than 1 cm is lifted out, by exactly that excess, so a prop easing into a floor is turned from nothing, and a
        //  correction never switches on or off at a depth: the first version's 3 cm threshold snapped a bow back 6 degrees in one step, strip c4-aaron-6.0)
        if (best && best.dist > HELD_TOL) out.push({ at: V.clone(), dist: best.dist - HELD_TOL, ax: best.ax, sgn: best.sgn }); } });
    return out;
  };
  stage.onFrame = (t, shot, cam) => {
    before?.(t, shot, cam);
    const world = stage.world; if (!world?.getVoxel) return;
    for (const fig of typeof figures === 'function' ? figures() : figures) {
      if (!fig?.visible) continue; fig.updateMatrixWorld(true);
      for (const hand of [fig.handR, fig.handL]) { if (!hand) continue;
        for (const prop of hand.children) { if (prop.visible === false) continue;
          const hc = prop.userData.heldClear;
          if (hc && prop.position.equals(hc.setP) && prop.quaternion.equals(hc.setQ)) { prop.position.copy(hc.baseP); prop.quaternion.copy(hc.baseQ); prop.updateMatrixWorld(true); } // (the film did not pose it this frame: back to its pose)
          const baseP = prop.position.clone(), baseQ = prop.quaternion.clone(); let turned = 0, changed = false;
          for (let k = 0; k < 8; k++) {
            const bad = offenders(world, prop); if (!bad.length) break;
            const worst = bad.reduce((a, b) => (b.dist > a.dist ? b : a));
            hand.updateMatrixWorld(true); hand.getWorldPosition(G);
            D.set(0, 0, 0).setComponent(worst.ax, worst.sgn * (worst.dist + margin));
            V.copy(worst.at).sub(G); const r = V.length(); W.copy(V).add(D);
            // the turn that lifts this vertex by D: about the axis V x D, by the least angle (0.01 rad steps) that brings it D along D (a prop hanging straight down
            // needs a large turn for a small rise, so one unit-vector step crept 4 mm a pass: clip 20's sceptre)
            const q = new T.Quaternion(); let ang = 0; if (r > .15) { const ax = V.clone().cross(D), dh = D.clone().normalize(), need = D.length(), P1 = new T.Vector3(); if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0).cross(D).lengthSq() > 1e-8 ? ax.set(1, 0, 0).cross(D) : ax.set(0, 0, 1).cross(D); ax.normalize();
              for (let th = .01; th <= maxTurn; th += .01) { q.setFromAxisAngle(ax, th); P1.copy(V).applyQuaternion(q).sub(V); if (P1.dot(dh) >= need) { ang = th; break; } ang = th; }
              if (ang > 0 && ang < maxTurn - 1e-9) { let lo = Math.max(0, ang - .01), hi = ang; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; q.setFromAxisAngle(ax, m); P1.copy(V).applyQuaternion(q).sub(V); if (P1.dot(dh) >= need) hi = m; else lo = m; } ang = hi; q.setFromAxisAngle(ax, ang); } // (bisected: the turn is as much as the depth needs, not the next 0.01 rad: a 1 mm touch turned a bow 6 degrees and let go in one frame, strip c4-aaron-6.0)
              if (!(ang > 0)) q.identity(); } else q.identity();
            if (turned + ang > maxTurn || r <= .15) { // (too near the fist to turn, or turned enough: moved out)
              prop.updateMatrixWorld(true); Mh.copy(hand.matrixWorld).invert(); const mv = D.clone().transformDirection(Mh).multiplyScalar(D.length()); prop.position.add(mv); changed = true; continue; }
            turned += ang; changed = true;
            // the turn about the fist, in the fist's own frame
            const hq = new T.Quaternion(); hand.getWorldQuaternion(hq);
            const ql = hq.clone().invert().multiply(q).multiply(hq);
            prop.quaternion.premultiply(ql); prop.position.applyQuaternion(ql); prop.updateMatrixWorld(true);
          }
          if (changed) prop.userData.heldClear = { baseP, baseQ, setP: prop.position.clone(), setQ: prop.quaternion.clone() }; else delete prop.userData.heldClear;
        } }
    }
  };
}

/**
 * A crowd template's knees and elbows: a shin (or forearm) is a box as wide as the thigh (or arm) it hangs from, so wherever the limb bends
 * the two boxes' sides lie in one plane over the bend, and the crowd's copies, drawn merged and instanced, fight there (the scout's FLICKER
 * on the seated and standing courtiers of clips 3, 4, 6 and 7, 2026-12-11). The lower segment is made 1.5% narrower, about 3 mm: the same
 * limb to the eye, no shared plane. Call it on a template before createSurfacedArmy.
 */
export function slimJoints(tpl, k = .985) {
  // (the boxes themselves, not the segment: the crowd draws each box relative to its segment's rest, which cancels the segment's own scale)
  for (const seg of ['shinL', 'shinR', 'foreL', 'foreR']) tpl[seg]?.traverse(o => { if (o.isMesh) { o.scale.x *= k; o.scale.z *= k; } });
  // the 0.31 x 0.12 x 0.33 pad at the limb's top (hip/shoulder cap): one of its sides lies in the limb's side plane (probe, clip 3 at 2.93 s: the limb's
  // blend-zone triangles and the pad's side, 0 mm apart); 1.2% bigger about its centre it stands 2 mm proud of the limb's side, not in it
  tpl.traverse(o => { if (!o.isMesh || !o.geometry) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new T.Vector3()); // (the pad is a 44-triangle mesh, not a box)
    if (Math.abs(s.x - .31) < .012 && Math.abs(s.y - .12) < .012 && Math.abs(s.z - .33) < .012 && !o.userData.padBig) { o.userData.padBig = true; o.scale.x *= 1.012; o.scale.z *= 1.012; } });
  tpl.updateMatrixWorld(true);
  return tpl;
}

/** A figure in a bell skirt (Selene, Queen Maren) walks with `robeWalk` (film/README.md guideline 16: the short .3 step inside the bell, no hip roll), whoever poses it (director.act, pose, poseFigure's caller). */
export const robeWalking = fig => { if (fig.poseFn && !fig.userData.robeWalking) { fig.poseFn = (f, q) => C.robeWalk(f, q); fig.userData.robeWalking = true; } return fig; };

// ------------------------------------------------------------------ COMMON §3: the cast
// a cast entry built again with its own index (five Qin soldiers are one entry, C.qinSoldier(k)): the same three steps
const NUMBERED = { qinCrossbow: k => C.qinSoldier(k, 'crossbow'),
  // (clip 2, 2026-12-03: the realms' people, each another of a numbered builder; clip 1 makes none of them)
  bogBoatman: k => C.bogBoatman(k), qiMariner: k => C.qiMariner(k), qiScholar: k => C.qiScholar(k), yanScout: k => C.yanScout(k),
  jinWarden: k => C.jinWarden(k), piglinBrute: k => C.piglinBrute(k),
  // (clip 3, 2026-12-03: the court's six looks; clips 1 and 2 make no courtier)
  courtier: k => C.courtier(k) };
/**
 * A figure of the cast (COMMON §3.1): buildEntry on the cast index's entry, so it is what cast.html shows. k: another
 * of a numbered entry (a soldier: the builder with its own index, then gameItems and dressFigure as buildEntry does).
 * faces: false keeps the kit's painted face (a crowd's template: copies are drawn with the painted face's variants).
 * name: the figure's name (the director and faceScript find figures by it).
 */
export async function makeFigure(id, k = null, { faces = true, name = null } = {}) {
  const entry = CAST.find(e => e.id === id); if (!entry) throw new Error(`makeFigure: no cast entry ${id}`);
  let figure;
  if (k === null && faces) figure = (await buildEntry(entry)).figure;
  else {
    figure = await (k !== null && NUMBERED[id] ? NUMBERED[id](k) : entry.make());
    await gameItems(figure);
    dressFigure(figure, { faces });
    entry.after?.(figure);
  }
  if (name) figure.name = name;
  return figure;
}

// ------------------------------------------------------------------ COMMON §3.4: the game's mobs
let MOBS = null;
/** One of the game's mobs as the closed archery skill makes them (archeryPiglinFilm.js 69-71): its AI never runs; the
 *  film moves mob.mesh, mob.head and mob.legs itself. yaw: mesh.rotation.y (+PI/2 faces east, 0 south). */
export function gameMob(stage, type, { at = [0, 0, 0], yaw = 0, opts } = {}) {
  if (!MOBS) {
    MOBS = new MobManager(stage.scene, stage.world, new Proxy({}, { get: () => () => {} }), { spawnDroppedItem() {}, spawnXpOrbs() {}, spawnDeathParticles() {}, spawnBlockBreakParticles() {} });
    MOBS.game = { player: { position: new T.Vector3(0, -50, 0) }, difficulty: 'normal', weather: { weatherType: 'clear' }, mechanisms: { isFeatureEnabled: () => false } };
  }
  const r = Math.random; Math.random = () => .99; // .99: no random armour
  let mob; try { mob = MOBS.spawnMob(type, 0, -50, 0, opts); } finally { Math.random = r; }
  mob.mesh.position.set(...at); mob.mesh.rotation.y = yaw;
  return mob;
}

// ------------------------------------------------------------------ COMMON §4: words on the picture
/** A chapter card (COMMON §4, INVENTIONS I-04): centred, English (Georgia 40 px) over Chinese (Microsoft YaHei 30 px),
 *  on a soft dark band, 0.5 s in and out. ink: the theater's 1280x720 overlay canvas. */
export function chapterCard(ink, t, { at, len, en, zh, fade = .5, band = [.395, .605] }) { // band: the card's top and bottom, fractions of the height (round 01 fix: clip 1 puts it over the sky)
  if (!ink || t < at || t > at + len) return;
  const a = clamp(Math.min((t - at) / fade, (at + len - t) / fade)), W = 1280, H = 720, k = 1; // (the overlay draws in a 1280 x 720 space in both the film page and the Theater: claudeDirector, cineTheater)
  ink.save(); ink.globalAlpha = a;
  const y0 = H * band[0], y1 = H * band[1], ym = (y0 + y1) / 2, g = ink.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(12,9,6,0)'); g.addColorStop(.25, 'rgba(12,9,6,.46)'); g.addColorStop(.75, 'rgba(12,9,6,.46)'); g.addColorStop(1, 'rgba(12,9,6,0)');
  const gx = ink.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.22, 'rgba(0,0,0,1)'); gx.addColorStop(.78, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  ink.fillStyle = g; ink.fillRect(W * .12, y0, W * .76, y1 - y0);
  ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8';
  ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6 * k;
  ink.font = `${Math.round(40 * k)}px Georgia, "Times New Roman", serif`; ink.fillText(en, W / 2, ym - H * .003);
  ink.font = `${Math.round(30 * k)}px "Microsoft YaHei", "PingFang SC", sans-serif`; ink.fillText(zh, W / 2, ym + H * .065);
  ink.restore();
}

// ------------------------------------------------------------------ COMMON §7: banners
export const REALM_FLAGS = {
  citadel: { colour: '#8e1814', emblem: 'crown' }, qin: { colour: '#7e1a16', emblem: 'sun' }, chu: { colour: '#1a8e9c', emblem: 'wave' },
  qi: { colour: '#2a5ab0', emblem: 'anchor' }, yan: { colour: '#9aa0a8', emblem: 'owl' }, jin: { colour: '#5a2a7a', emblem: 'jin' },
};
/** A realm's flag (COMMON §7, INVENTIONS I-03) placed by the middle of its cloth, turned by yaw (the cloth's face
 *  toward (sin yaw, 0, cos yaw)): the sets' flag() on a pole whose base is worked out from the middle. */
export function realmFlag(scene, realm, middle, { yaw = 0, h = 4, w = 1.8 } = {}) {
  const f = REALM_FLAGS[realm], dx = w / 2 + .05, dy = h - w * .72;
  const base = [middle[0] - dx * Math.cos(yaw), middle[1] - dy, middle[2] + dx * Math.sin(yaw)];
  const g = flag(scene, base, f.colour, EMBLEMS[f.emblem], h, { w }); g.rotation.y = yaw;
  return g;
}
/** A flag by its pole's foot, turned by yaw. */
export function poleFlag(scene, realm, at, { yaw = 0, h = 6, w = 3 } = {}) {
  const f = REALM_FLAGS[realm], g = flag(scene, at, f.colour, EMBLEMS[f.emblem], h, { w }); g.rotation.y = yaw; return g;
}

// ------------------------------------------------------------------ set pieces (INVENTIONS I-02, I-06)
/**
 * Mist (INVENTIONS I-06): sheets of soft white over a box [x0, z0, x1, z1], one per layer { y, opacity }, fogged,
 * never writing depth, their pattern drifting slowly. -> { group, update(t) }
 */
export function mist(scene, [x0, z0, x1, z1], layers = [{ y: 4.6, opacity: .22 }, { y: 6.2, opacity: .12 }]) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const p = c.getContext('2d');
  let s = 91; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  p.fillStyle = 'rgba(255,255,255,0)'; p.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { const x = rnd() * 256, y = rnd() * 256, r = 18 + rnd() * 46, g = p.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${.25 + .35 * rnd()})`); g.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = g; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { p.save(); p.translate(ox, oy); p.fillRect(x - r, y - r, 2 * r, 2 * r); p.restore(); } }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set((x1 - x0) / 30, (z1 - z0) / 30); tex.colorSpace = T.SRGBColorSpace;
  const group = new T.Group(); group.name = 'mist (I-06)'; scene.add(group);
  // the sheet's edges fade out (an alpha map), so no hard line is ever seen
  const e = document.createElement('canvas'); e.width = e.height = 64; const q = e.getContext('2d'), eg = q.createImageData(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const k = Math.min(x, 63 - x, y, 63 - y) / 14, v = Math.round(255 * Math.min(1, k * k * (3 - 2 * Math.min(1, k)))); const i = (y * 64 + x) * 4; eg.data[i] = eg.data[i + 1] = eg.data[i + 2] = v; eg.data[i + 3] = 255; }
  q.putImageData(eg, 0, 0); const edge = new T.CanvasTexture(e);
  const sheets = layers.map(({ y, opacity }, i) => {
    const mat = new T.MeshBasicMaterial({ map: i ? tex.clone() : tex, alphaMap: edge, transparent: true, opacity, depthWrite: false, color: 0xf4f6f4 });
    if (i) { mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping; mat.map.repeat.copy(tex.repeat); mat.map.needsUpdate = true; }
    const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.renderOrder = 2; group.add(m); return m;
  });
  return { group, sheets, update(t) { sheets.forEach((m, i) => { m.material.map.offset.set(t * (.006 + .003 * i), t * (.004 - .002 * i)); }); } };
}

/**
 * Swallows (INVENTIONS I-02): n birds wheeling round each centre [x, y, z] (radius 4-7 m, 1.5-4 m above it, 8-11 m/s,
 * banked into the circle, wings at 9 beats a second): one merged mesh of dark quads (a body 0.18 m, two wings 0.16 x
 * 0.12 m), its corners moved every frame. -> { mesh, update(t) }
 */
export function swallows(scene, centres, n = 5) {
  const birds = [];
  centres.forEach((c, j) => { for (let i = 0; i < n; i++) {
    const r1 = ((Math.sin((j * 31 + i * 7 + 1) * 91.7) * 4375.5) % 1 + 1) % 1, r2 = ((Math.sin((j * 17 + i * 13 + 2) * 57.3) * 2375.1) % 1 + 1) % 1, r3 = ((Math.sin((j * 5 + i * 3 + 3) * 33.1) * 9731.7) % 1 + 1) % 1;
    const radius = 4 + 3 * r1, speed = 8 + 3 * r2, dir = (i + j) % 2 ? 1 : -1;
    birds.push({ c, radius, w: dir * speed / radius, ph: r3 * Math.PI * 2, up: 1.5 + 2.5 * r2, bob: .6 * r1, flap: 9 * (.9 + .2 * r3), fp: r1 * 6.28 }); } });
  const quads = birds.length * 3, pos = new Float32Array(quads * 4 * 3), idx = [];
  for (let q = 0; q < quads; q++) idx.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x1c1e26, side: T.DoubleSide })); mesh.frustumCulled = false; mesh.name = 'swallows (I-02)'; scene.add(mesh);
  const P = new T.Vector3(), F = new T.Vector3(), U = new T.Vector3(), R = new T.Vector3(), tmp = new T.Vector3();
  const put = (q, k, v) => { pos[(q * 4 + k) * 3] = v.x; pos[(q * 4 + k) * 3 + 1] = v.y; pos[(q * 4 + k) * 3 + 2] = v.z; };
  function update(t) {
    birds.forEach((b, i) => {
      const a = b.ph + b.w * t, s = Math.sign(b.w);
      P.set(b.c[0] + b.radius * Math.cos(a), b.c[1] + b.up + b.bob * Math.sin(a * 2.3 + b.ph), b.c[2] + b.radius * Math.sin(a));
      F.set(-Math.sin(a) * s, 0, Math.cos(a) * s).normalize();                 // along the circle
      const inward = tmp.set(-Math.cos(a), 0, -Math.sin(a)), bank = .55;
      U.set(0, 1, 0).multiplyScalar(Math.cos(bank)).addScaledVector(inward, Math.sin(bank)).normalize();
      R.crossVectors(F, U).normalize();
      const q0 = i * 3, L = .09, Wd = .02, flap = Math.sin(t * b.flap * Math.PI * 2 + b.fp) * .7;
      // the body: a thin quad along F
      put(q0, 0, P.clone().addScaledVector(F, L).addScaledVector(R, Wd)); put(q0, 1, P.clone().addScaledVector(F, -L).addScaledVector(R, Wd * .6));
      put(q0, 2, P.clone().addScaledVector(F, -L).addScaledVector(R, -Wd * .6)); put(q0, 3, P.clone().addScaledVector(F, L).addScaledVector(R, -Wd));
      // the wings: from the body out to each side, swept back, flapping about F
      for (const [k, side] of [[1, 1], [2, -1]]) {
        const out = R.clone().multiplyScalar(side * Math.cos(flap)).addScaledVector(U, Math.sin(flap));
        const root0 = P.clone().addScaledVector(F, .04), root1 = P.clone().addScaledVector(F, -.03);
        put(q0 + k, 0, root0); put(q0 + k, 1, root0.clone().addScaledVector(out, .16).addScaledVector(F, -.05));
        put(q0 + k, 2, root1.clone().addScaledVector(out, .16).addScaledVector(F, -.11)); put(q0 + k, 3, root1);
      }
    });
    geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
  }
  update(0);
  return { mesh, update };
}

/** The crowd copies within r metres of the lens are left out (crowdShotsFilm.js line 153's filter). */
export const offLens = (list, c, r = 2.6) => (c ? list.filter(f => (f.x - c.pos.x) ** 2 + (f.z - c.pos.z) ** 2 > r * r) : list);

// ================================================================== Aaron's silver tray (I-200; the user's B-15, 2026-12-04)
// STORY I.12: "a silver tray ... a puddle of water and a sliver of ice the size of a thumb". The user, on clip 4 at
// 0:02: "the plate is too small and has no depth. The blue patch doesn't look like water, and there seems to be arm
// piece penetrated through plate. Make the plate have depth and the water really look like water." Built once here for
// clips 3 and 4 (the cut between them finds it in his hands), from the game's own pictures:
//  - silver: the game's iron block; a floor 2 cm thick, a rim standing 6.5 cm (4.5 above the floor), 3.5 cm thick;
//  - a handle on each short side, its bar 17 cm out from the rim, where a fist closes round it (`grips`);
//  - six studs of the game's lapis block on the rim (Yan's navy);
//  - the puddle: the game's water picture (water_still.png, the game's own 32-frame strip, played at 8 frames a second),
//    tinted the game's water blue (#3f76e4), the floor seen through it, small ripples that move the light on it;
//  - the sliver: the game's ice, glassy and pale, 9 x 3.5 x 5 cm, half sunk in the puddle.
// silverTray(scene, blockTex) -> { group, grips: [V, V] (tray-local: the middle of each handle's bar), size,
//   hands(right) -> { ikL, ikR } (the two grips in the world, each to the fist on its side; right: the figure's right),
//   update(t) (the water's frame and ripples at the film's time t: any frame renders the same on its own) }.
// The group's origin is the middle of its underside; +x and -x are the handle sides. Level, its water is level.
export const TRAY_SIZE = { w: .76, d: .56, floor: .02, rim: .065, wall: .035, reach: .17 };
export async function silverTray(scene, blockTex, { w = TRAY_SIZE.w, d = TRAY_SIZE.d, water: gameWater = null } = {}) { // water: the game's water material (stage.filmWater; B-63: the puddle is the game's water, gameWaterSheet)
  const { floor, rim, wall, reach } = TRAY_SIZE, g = new T.Group(); g.name = 'silverTray'; g.rotation.order = 'YXZ'; scene.add(g);
  const [iron, lapis, ice, strip] = await Promise.all(['iron_block.png', 'lapis_block.png', 'ice.png', 'water_still.png'].map(blockTex));
  const silver = new T.MeshLambertMaterial({ map: iron, color: 0xf2f6ff }), navy = new T.MeshLambertMaterial({ map: lapis });
  const box = (size, at, mat, name) => { const m = new T.Mesh(new T.BoxGeometry(...size), mat); m.position.set(...at); m.name = name; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // (2026-12-11, flicker fix: the floor was the rims' own footprint, its underside and its ends in the rims' planes, and fought them from every low angle: the scout's FLICKER on clips 3 and 4. Now the pan is tucked 4 mm into the rims and its underside 3 mm above theirs: the same top, no shared plane)
  box([w - 2 * wall + .008, floor - .003, d - 2 * wall + .008], [0, .003 + (floor - .003) / 2, 0], silver, 'tray-floor');
  const bar = rim - .012;
  for (const s of [-1, 1]) {
    box([w, rim, wall], [0, rim / 2, s * (d - wall) / 2], silver, 'tray-rim');
    box([wall, rim, d - 2 * wall], [s * (w - wall) / 2, rim / 2, 0], silver, 'tray-rim');
    for (const z of [-.065, .065]) box([reach, .025, .025], [s * (w / 2 + reach / 2), bar, z], silver, 'tray-handle');
    box([.03, .03, .16], [s * (w / 2 + reach), bar, 0], silver, 'tray-handle');
  }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) box([.03, .018, .03], [x * (w - wall) / 2, rim + .009, z * (d - wall) / 2], navy, 'tray-stud');
  // the puddle: one frame of the game's water strip at a time, drawn into a 16 px canvas
  const cv = document.createElement('canvas'); cv.width = cv.height = 16; const cx = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv); tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1.5, 1.1);
  const waterM = new T.MeshStandardMaterial({ map: tex, color: 0x3f76e4, roughness: .06, metalness: 0, transparent: true, opacity: .96, depthWrite: false });
  const uTime = { value: 0 };
  waterM.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTrayP; varying vec3 vTrayT, vTrayB, vTrayN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTrayP = position.xy; vTrayT = normalize(normalMatrix * vec3(1., 0., 0.)); vTrayB = normalize(normalMatrix * vec3(0., 1., 0.)); vTrayN = normalize(normalMatrix * vec3(0., 0., 1.));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vTrayP; varying vec3 vTrayT, vTrayB, vTrayN; uniform float uTime;
float trayH(vec2 p) { float t = uTime;
  return .0012 * sin(dot(p, vec2(41., 17.)) + t * 2.3) + .0009 * sin(dot(p, vec2(-23., 37.)) - t * 2.9) + .0005 * sin(dot(p, vec2(67., -53.)) + t * 4.1); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float e = .004, h0 = trayH(vTrayP);
  vec3 nL = normalize(vec3(-(trayH(vTrayP + vec2(e, 0.)) - h0) / e, -(trayH(vTrayP + vec2(0., e)) - h0) / e, 1.));
  normal = normalize(vTrayT * nL.x + vTrayB * nL.y + vTrayN * nL.z);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .9, 1.), clamp((1. - nL.z) * 30., 0., .4)); }`);
  };
  waterM.customProgramCacheKey = () => 'silverTrayWater';
  const water = gameWater ? gameWaterSheet(gameWater, w - 2 * wall, d - 2 * wall, { depth: .013 }) : new T.Mesh(new T.PlaneGeometry(w - 2 * wall, d - 2 * wall), waterM); water.name = 'tray-water';
  water.rotation.x = -Math.PI / 2; water.position.y = floor + .013; water.renderOrder = 1; water.receiveShadow = true; g.add(water);
  // the sliver: the game's ice, pale and glassy (it catches the light), drawn after the water
  const iceM = new T.MeshStandardMaterial({ map: ice, color: 0xeef8ff, roughness: .04, metalness: 0, transparent: true, opacity: .9, emissive: 0x9cc4e8, emissiveIntensity: .25 });
  const sliver = box([.09, .035, .05], [.13, floor + .011, -.07], iceM, 'tray-ice'); sliver.rotation.y = .45; sliver.renderOrder = 2;
  const grips = [new T.Vector3(-(w / 2 + reach), bar, 0), new T.Vector3(w / 2 + reach, bar, 0)];
  let shown = -1;
  const update = t => {
    uTime.value = t;
    const k = ((Math.floor(t * 8) % 32) + 32) % 32;
    if (k !== shown && strip.image) { cx.clearRect(0, 0, 16, 16); cx.drawImage(strip.image, 0, k * 16, 16, 16, 0, 0, 16, 16); tex.needsUpdate = true; shown = k; }
  };
  const hands = right => {
    g.updateMatrixWorld(true);
    const [a, b] = grips.map(p => g.localToWorld(p.clone())), aRight = a.clone().sub(b).dot(right) > 0;
    return aRight ? { ikR: a, ikL: b } : { ikR: b, ikL: a };
  };
  update(0);
  return { group: g, grips, size: { ...TRAY_SIZE, w, d }, hands, update };
}
/** Where a tray carried in both fists sits before a figure (B-15): from its two shoulders as posed (so a chest the
 *  idle turns or leans carries it along, and both arms reach it alike), `drop` m under them and `fwd` m before them,
 *  `tip` about its handles (+: its far edge up). Sets the tray (visible, placed, turned); returns { ik: { ikL, ikR,
 *  poleL, poleR } (for the figure's pose: the fists on the handles, the elbows out past its sides so no forearm crosses
 *  its rim), right, yaw }. Pose the figure once without `ik` first (its shoulders), then again with it. */
export function trayBefore(fig, kit, { drop = .385, fwd = .5, tip = 0 } = {}) {
  const L = fig.armL.getWorldPosition(new T.Vector3()), R = fig.armR.getWorldPosition(new T.Vector3());
  const right = R.clone().sub(L).setY(0).normalize(), f = new T.Vector3(right.z, 0, -right.x), yaw = Math.atan2(-f.x, -f.z);
  const c = L.add(R).multiplyScalar(.5).addScaledVector(f, fwd); c.y -= drop + kit.grips[0].y;
  kit.group.visible = true; kit.group.position.copy(c); kit.group.rotation.set(tip, yaw, 0);
  return { ik: { ...kit.hands(right), ...TRAY_POLES }, right, yaw };
}
/** The elbows of a two-handed tray carry, out, down and back (chest space, ironFigure.js's IK pole) */
export const TRAY_POLES = { poleL: [-.8, -.4, .6], poleR: [.8, -.4, .6] };

// ---- the chain of beacon towers (2026-12-08, clip 16 round 02, the user's B-47: "apart from the main beacon, there should be many
// smaller beacon shooting the light beam, if you check previous clips"). Clip 9's (clip09/sets.js `relays`, built in stage.onShots):
// five bearings from the Great Beacon, a stone tower at 50, 82, 118, 158 and 205 m along each, stepped 10-25 m off the line by turns,
// its flare a far beam of its own width and height. The same places and sizes; clip 9 keeps its own code. New: changes no approved clip.
export const RELAYS = { jin: 2.5, yan: 48, qi: 92, chu: 222, qin: 267 };
export const RELAY_RANGES = [50, 82, 118, 158, 205];
/** The towers' places (world x, z: the Citadel's own coordinates, at the world's origin) and sizes, as clip 9 sets them. */
export function relayPlaces(basin = [-82, -82]) {
  const out = [];
  for (const [realm, bearing] of Object.entries(RELAYS)) RELAY_RANGES.forEach((r, k) => {
    const a = T.MathUtils.degToRad(bearing), off = (k % 2 ? 1 : -1) * (10 + ((k * 13 + bearing) % 4) * 5);
    out.push({ realm, k, x: basin[0] + Math.sin(a) * r + Math.cos(a) * off, z: basin[1] - Math.cos(a) * r + Math.sin(a) * off,
      s: 2 * (1 - .04 * k), width: .26 + (5 - k) * .055, height: 118 + (5 - k) * 10 });
  });
  return out;
}
/**
 * Build the chain on the land the shots load, as clip 9 does (after gameLook's own stage.onShots): each tower on the higher of the
 * voxel ground and the game's land, its body of stone bricks, an iron cap and a glass lamp, its flare a far beam (its glow ball hidden).
 * look: what K.gameLook returned (its land); onBuilt(towers): called once, with [{ realm, k, x, z, s, width, height, base, top, group, flare }].
 * Light them with tower.flare.userData.update(t, k).
 */
export async function relayChain(stage, { look = null, onBuilt = null } = {}) {
  const { scene } = stage;
  const [stone, iron, glass] = await Promise.all(['stone_bricks', 'iron_block', 'glass'].map(async n => blockMaterial(await blockTex(n + '.png'))));
  const towers = [], landForShots = stage.onShots;
  stage.onShots = context => {
    landForShots?.(context);
    if (towers.length) return;
    const land = look?.land?.groups?.citadel;
    land?.updateMatrixWorld(true);
    const probe = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 220);
    for (const p of relayPlaces()) {
      const hy = stage.world.getHighestSolidY(Math.floor(p.x), Math.floor(p.z)), y = hy > 2 ? hy + 1 : 4;
      probe.ray.origin.set(p.x, 150, p.z);
      const landY = land ? probe.intersectObject(land, true)[0]?.point.y : null;
      const base = Math.max(y, landY ?? 3), s = p.s;
      const g = new T.Group(); g.position.set(p.x, base, p.z); scene.add(g);
      texBox(g, [2.7 * s, 6, 2.7 * s], [0, -2, 0], stone);
      texBox(g, [2.6 * s, 4.6 * s, 2.6 * s], [0, 2.3 * s, 0], stone);
      texBox(g, [3.2 * s, .5 * s, 3.2 * s], [0, 4.85 * s, 0], stone);
      texBox(g, [1.9 * s, .5 * s, 1.9 * s], [0, 5.35 * s, 0], iron);
      texBox(g, [s, s, s], [0, 6.1 * s, 0], glass);
      const flare = beam(scene, [p.x, base + 6.4 * s, p.z], { width: p.width, height: p.height, far: true });
      for (const part of flare.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
      towers.push({ ...p, base, top: base + 6.4 * s, group: g, flare });
    }
    onBuilt?.(towers);
  };
  return towers;
}

// ---- the burning roofs (2026-12-08, clip 16 round 02, the lead's continuity item; clip 15 round 06, I-247: clip15/sets.js `sites`,
// `siteFires`, its rule and its fire copied here; clip 15 keeps its own code). The roofs are found in the world as built: the top block of
// each column inside the walls (z 30-73), roofing, not a tree; fourteen of those 17 or more high, 5 m apart, the highest first, then the
// houses' roofs near the wall (to 20), 4 m apart, none within 4 m of the three first fires (roofFires: [[x, y, z, size]]). Each burns with the
// game's fire block: its cross of two faces and its texture (fire.svg), a patch of seven, 1.6-2.9 m high, flickering on the film's clock.
// New: changes no approved clip.
const ROOF_NAME = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k]));
/** The roofs clip 15's fire arrows set burning: [{ x, y, z }] in the Citadel's coordinates. at(x, y, z): the Citadel's place to the world. */
export function roofSites(stage, at, roofFires = []) {
  const sites = [], get = (x, y, z) => { const [wx, wy, wz] = at(x, y, z); return stage.world.getVoxel(Math.floor(wx), Math.floor(wy), Math.floor(wz)); };
  const roofing = id => !/LEAVES|LOG|WOOD|GLASS|PANE|FENCE|TORCH|LANTERN|WATER|FIRE|FLOWER|GRASS|BANNER|WOOL|CARPET/.test(ROOF_NAME[id] ?? 'AIR');
  const tops = [];
  for (let x = -22; x <= 44; x++) for (let z = 30; z <= 73; z++) {
    for (let y = 34; y >= 12; y--) { const id = get(x, y, z); if (!id) continue; if (roofing(id) && y >= 10) tops.push({ x: x + .5, y: y + 1, z: z + .5 }); break; }
  }
  const h = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
  const clear = (p, d) => sites.every(q => Math.hypot(q.x - p.x, q.z - p.z) >= d) && roofFires.every(([x, , z]) => Math.hypot(x - p.x, z - p.z) >= 4);
  for (const p of tops.filter(p => p.y >= 17).sort((a, b) => b.y - a.y || h(a.x, a.z) - h(b.x, b.z))) if (sites.length < 14 && clear(p, 5)) sites.push(p);
  for (const p of tops.filter(p => p.z >= 48 && p.z <= 72 && p.x >= -8 && p.x <= 26).sort((a, b) => h(a.x, a.z) - h(b.x, b.z))) if (sites.length < 20 && clear(p, 4)) sites.push(p);
  return sites;
}
/**
 * The roofs burning (clip 15's fire on each of roofSites): returns { sites, update(t, on) }. lightEvery: a PointLight on every n-th roof (1: each,
 * as clip 15; 2: every second one, a third brighter, for the frame rate). The lights stay in the scene (intensity 0 when off), so turning them
 * on and off never rebuilds a shader.
 */
export async function burningRoofs(stage, at, { roofFires = [], lightEvery = 1 } = {}) {
  const { scene } = stage, sites = roofSites(stage, at, roofFires);
  const fireTex = await blockTex('fire.svg'), cross = (() => {
    const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0).toNonIndexed(), b = a.clone(); a.rotateY(Math.PI / 4); b.rotateY(-Math.PI / 4);
    const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)); return g; })();
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: .3, side: T.DoubleSide, color: new T.Color(1.5, 1.35, 1.2) }), fireMatB = fireMat.clone();
  fireMatB.map = fireTex.clone(); fireMatB.map.repeat.set(-1, 1); fireMatB.map.offset.set(1, 0); fireMatB.map.needsUpdate = true;
  const fires = sites.map((p, i) => {
    const r = Math.sin(i * 91.7) * .5 + .5, g = new T.Group(); g.position.set(...at(p.x, p.y, p.z)); scene.add(g);
    for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, d = j ? .6 + .45 * ((j * 7 + i) % 3) / 2 : 0, sz = (2.0 + .9 * r) * (j ? .8 + .1 * (j % 3) : 1);
      const m = new T.Mesh(cross, fireMat); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.setScalar(sz); m.userData.sz = sz; m.castShadow = false; g.add(m); }
    let l = null; if (i % lightEvery === 0) { l = new T.PointLight(0xff7a2a, 0, 15 + 3 * (lightEvery - 1), 2); l.position.set(...at(p.x, p.y + 1.7, p.z)); scene.add(l); }
    return { g, l, power: (34 + 14 * r) * (lightEvery > 1 ? 1.35 : 1) };
  });
  return { sites, fires, update(t, on = true) {
    fires.forEach((f, i) => {
      f.g.visible = on; const tt = t + 2.3 * i;
      if (on) f.g.children.forEach((m, j) => { const u = tt + j * .7; m.scale.set(m.userData.sz * (1 + Math.sin(u * 23) * .06), m.userData.sz * (1 + Math.sin(u * 17) * .1), m.userData.sz); m.material = Math.floor(u * 8) % 2 ? fireMatB : fireMat; });
      if (f.l) f.l.intensity = on ? f.power * (.85 + .15 * Math.sin(t * 17 + i)) : 0;
    });
  } };
}

// ---------------------------------------------------------------- a duel stood for its own two bodies (clip 16 round 03, B-51, 2026-12-08)
// The sword-fight test's own way of writing a fighter's keys and a pair's marks (swordFightMoves.js 41-79), so a clip can stand every blow of
// a duel for ITS two figures with the kit (SWORD_FIGHT.md §3-§4: swordKit, kit.cut, standCut / standFor) instead of replaying the test's act
// on other bodies. Clip 15's three duels can use the same: kitScript(fig, t0, to, seed).key(...).cut(kit.cut(...), f, {...}).perf(marks).
/** One fighter's keys through an exchange (the test's script()): a phrase with the blade kept to its plane through every strike, on feet that step. */
export function kitScript(fig, t0, to, seed = 1, leads = AK.SWING_LEAD, fps = 30) {
  const F = 1 / fps, keys = []; let played = null;
  const body = () => {
    if (played) return played;
    const ph = SFK.phrase(fig, keys, { t0, fps, life: SFK.breath(seed, .6), leads });
    const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' });
    return (played = SFK.keepBlade(fig, ph, all));
  };
  const api = {
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
    keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
    cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top, rebound = false } = {}) {
      const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) };
      if (!rebound) keys.push(...SFK.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } }));
      else keys.push(...SFK.blowKeys(c, f, { from, then: c.hit, stopped: true, hold, press: 0, frames: { settle: 0, ...fr } }).slice(0, -1), { f: f + hold + 5, pose: AK.addPose(c.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), ease: 'out', name: 'rebound' }, { f: f + hold + 5 + settle, pose: then, ease: 'smooth', name: 'end' });
      return api;
    },
    blow(b, f, o) { keys.push(...SFK.blowKeys(b, f, o)); return api; },
    pose: t => body()(t),
    perf(mark, { slack } = {}) { const fw = SFK.footwork(fig, body(), mark, { from: t0, to, fps, ...(slack ? { slack } : {}) }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
  };
  return api;
}
/** Two marks that face each other (the test's facingMarks); a key's own `yaw` is an offset from facing the other (a stand's `turn`). */
export const kitMarks = (keysA, keysB, t0, fps = 30) => { const pa = SFK.markPath(keysA, { t0, fps }), pb = SFK.markPath(keysB, { t0, fps }); return [SFK.markPath(keysA, { t0, fps, face: t => { const p = pb(t); return [p.x, p.z]; } }), SFK.markPath(keysB, { t0, fps, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
/** A mark key at frame f (a stand's `turn` becomes the key's yaw offset), and "on his mark 5 frames before the contact" (the test's mk, inAt). */
export const kitMark = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
export const kitInAt = (f, m) => [kitMark(f - 5, m, { ease: 'smooth' }), kitMark(f, m)];
/** A pair's marks found three times: by the kit's poses, then twice by the bodies as they are played on their feet (the test's settle). */
export const kitSettle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };

// ---------------------------------------------------------------- the siege's night (clip 15 round 08, B-53, the critic's F6; for clip 16 too)
/** The siege's own light for applyLight (clip 16's siege night, opened for the night rule, measure-look --judge --night: a frame's mean 0.16 at the
 *  least where clip 15 measured 0.10-0.13). Clip 16's Citadel can take it as it is: the same moon, sky, haze and glow, the exposure and fill raised. */
export const SIEGE_NIGHT = { sun: [.58, .38, -.68], sunColor: 0xaab8ea, sunI: 1.3, exposure: 1.5, hemiSky: 0x9baed9, hemiGround: 0x7c6a6c, hemiI: 1.42,
  top: 0x1c2446, fog: 0x3a2c36, glow: 0xa85a3a, hills: 0x30344e };
/**
 * THE SIEGE NIGHT: cinematic-look's natural look over the film's own siege light (CINEMATIC_LOOK.md section 4, "A film that already lights its scenes
 * keeps its light": no time and no sun named, so the film's light() keeps its moon, sky, haze and lamps, and the look adds the lens, the weak fill,
 * each face's exposure on a close shot), with the night's real lights declared as its sources; and L3, the backlitFire look, where burning roofs stand
 * behind what the lens sees (the roofs, the sky on fire).
 *   siegeNight(stage, { moon, sources, light, key }) -> { rig, sources, light, apply(light?, key?), look({ subject, close, fire, sources }) }
 *     rig       createLookRig(stage, { default: 'natural' }): give the film's shots to rig.shots(shots), each with its look (look() below)
 *     apply     the stage lit by the siege light (applyLight(stage, light, key)): the film's light() calls it when the site changes, and again
 *               after a shot a named look lit (backlitFire lights its shot itself)
 *     look      a shot's look: { name: 'natural', subject, expose (close: true, each face exposed for itself), sources } or, fire: true,
 *               { name: 'backlitFire', subject, sources }; sources adds the shot's own to the declared ones
 *     sources   what was declared: the moon ({ kind: 'moon', dir }, where the siege light's sun stands) and each source handed in
 *   moon      [x, y, z] toward the moon (default: SIEGE_NIGHT.sun)
 *   sources   [{ at: [x, y, z] world, kind: 'fire' | 'lamp', color, intensity }] (rig.practical's data): clip 15 declares the burning roofs that
 *             carry a real light (sets.fireAt()), the signal brazier, the gate's torches and the Great Beacon; clip 16 its own fires
 */
export function siegeNight(stage, { moon = SIEGE_NIGHT.sun, sources = [], light = SIEGE_NIGHT, key = 'avenue' } = {}) {
  const rig = createLookRig(stage, { default: 'natural' }), declared = [{ kind: 'moon', dir: moon }, ...sources];
  return {
    rig, light, sources: declared,
    apply(L = light, k = key) { applyLight(stage, L, k); },
    look({ subject = null, close = false, fire = false, sources: own = [], exposure = 1 } = {}) { // (exposure: backlitFire's own .9, times this)
      const src = [...declared, ...own], s = subject ? { subject } : {};
      // (backlitFire at night: its .9 exposure and .45 ambient left a roofs shot at mean 0.10, 45 % black; the night's fill comes up under it)
      return fire ? { name: 'backlitFire', ...s, sources: src, exposure: .9 * exposure, ambient: { sky: '#8a9ad0', ground: '#6a5e6c', intensity: .85 } }
        : { name: 'natural', ...s, ...(close ? { expose: true } : {}), sources: src };
    },
  };
}

// ------------------------------------------------------------------ the game's water and splash (B-63, 2026-12-09)
// The user (2026-12-09): "you must use items and mechanisms in the game as much as possible, and not invent new things
// unless absolutely necessary". The world's water is the game's (claudeStage meshWorld { water: 'game' }, buildWorld);
// its waves run on the film's clock (buildWorld's stage.onFrame); these give the game's splash and drop to every clip.

/** Where a body goes through the game's water, by the game's own rule (src/waterSplashes.js: waterEntry, and the
 *  splash's update: an entry each time a point crosses a free water surface going down, none from the same point within
 *  0.25 s of its last, its speed at least 2 m/s): pose(t) poses the body; body's `parts` are tracked (their pivots in
 *  the world, or with `lowest` the lowest point of each part and all it carries: the hips are the whole body, the head
 *  its crown when he goes in head first; or points(t) -> { name: Vector3 }), from `from` to `to` every `step` s.
 *  -> [{ part, t, at, speed }], in time order. */
export function waterEntries(world, { from, to, pose, body = null, parts = ['head', 'hips', 'shinL', 'shinR'], lowest = false, points = null, step = 1 / 120 }) {
  const out = [], prev = {}, cool = {}, box = new T.Box3(), mid = new T.Vector3();
  const pointOf = o => lowest ? (box.setFromObject(o), box.getCenter(mid), new T.Vector3(mid.x, box.min.y, mid.z)) : o.getWorldPosition(new T.Vector3());
  const named = points ?? (() => Object.fromEntries(parts.filter(n => body?.[n]?.isObject3D).map(n => [n, pointOf(body[n])])));
  for (let t = from; t < to; t += step) {
    pose(t);
    for (const [n, p] of Object.entries(named(t))) {
      cool[n] = Math.max(0, (cool[n] ?? 0) - step);
      const hit = prev[n] ? waterEntry(world, prev[n], p) : null;
      if (hit && !cool[n]) { out.push({ part: n, t, at: new T.Vector3(hit.x, hit.y, hit.z), speed: Math.max(2, (prev[n].y - p.y) / step) }); cool[n] = .25; }
      prev[n] = p.clone();
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/** The game's splash (src/waterSplashes.js WaterSplashes: its drops and its ring, drawn as the game draws them) at each
 *  entry (waterEntries, or [{ t, at, speed }]), on the film's clock: at(t, shown) replays the game's update at 60 a
 *  second from the first entry of the burst t is in (entries under 1.1 s apart are one burst: a drop lives 0.85 s at
 *  most, a ring 1 s), Math.random seeded for the burst, so any frame draws the same on its own (clip 15's splashAt,
 *  round 09, made shared). shown false: posed but hidden (a shot that must not see it). -> { splashes, entries, at } */
export function gameSplashes(stage, entries, { seed = 4242 } = {}) {
  const G = new WaterSplashes(stage.scene, stage.world), FAR = new T.Vector3(0, 999, 0);
  const list = entries.map(e => ({ ...e, at: e.at.isVector3 ? e.at.clone() : new T.Vector3(...e.at) })).sort((a, b) => a.t - b.t);
  const bursts = [];
  list.forEach((e, i) => { if (!i || e.t - list[i - 1].t > 1.1) bursts.push({ i, t: e.t, end: e.t }); else bursts.at(-1).end = e.t; });
  function at(t, shown = true) {
    for (const d of G.drops) d.life = 0; for (const r of G.rings) r.life = 0; G.cursor = G.ringCursor = 0;
    const k = bursts.findLastIndex(b => b.t <= t + 1e-6), b = bursts[k];
    if (b && t - b.end < 1.1) {
      const random = Math.random; let s = seed + 7919 * k; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647;
      try {
        let i = b.i;
        for (let u = b.t; u <= t; u += 1 / 60) { while (i < list.length && list[i].t <= u + 1e-6) { G.splash(list[i].at, list[i].speed); i++; } G.previous = null; G.update(1 / 60, FAR); }
      } finally { Math.random = random; }
    }
    G.previous = null; G.update(0, FAR);
    if (!shown) { G.mesh.visible = false; for (const r of G.rings) r.mesh.visible = false; }
  }
  return { splashes: G, entries: list, at };
}

/** The game's water drop (src/waterSplashes.js: its splash's drop, 0xa9dfff, unlit, 0.8 opaque), for a drop the game
 *  has no splash for (a drip off a wet body, a drop off a tray): the drop's path is the clip's, its look the game's. */
export const gameDropMaterial = () => new T.MeshBasicMaterial({ color: 0xa9dfff, transparent: true, opacity: .8, depthWrite: false });

/** A flat sheet of the game's water (a tray's puddle): the game's water material (stage.filmWater, src/water.js's
 *  shader, as the world's water is drawn) on a w x d plane in its x-y (+z its face: turn it flat as a PlaneGeometry),
 *  carrying what the game's mesher gives each water vertex (mesher.js): its tint (the game's water, src/water.js
 *  WATER_COLORS), its depth (blocks of water under it) and its flow (still). */
/** A place's water in a tint of its own (B-63): the game draws water in its biome's tint, a colour on each water vertex
 *  (mesher.js: src/water.js WATER_COLORS by biome); a place whose story names its water's colour (Chu's "black water",
 *  INVENTIONS I-180) has that tint on its own water's vertices (siteOf: the place nearest, within 1 km), the game's
 *  shader drawing it as ever (its waves, the sky in it). Water meshed later (the game's land round a place, built when
 *  the shots are known) is tinted on the first frame after it is there (buildWorld's stage.onFrame). */
export function tintWater(stage, place, color) {
  (stage.waterTints ??= []).push({ place, color: new T.Color(color) }); stage.waterTinted ??= new WeakSet(); stage.waterSeen = -1;
  return tintNewWater(stage);
}
function tintNewWater(stage) {
  const S = stage.scene, seen = S.children.length; if (seen === stage.waterSeen) return 0; stage.waterSeen = seen;
  const v = new T.Vector3(); let n = 0;
  S.traverse(o => {
    if (!o.isMesh || o.material !== stage.filmWater || stage.waterTinted.has(o) || !o.geometry.attributes.color) return;
    stage.waterTinted.add(o); o.updateMatrixWorld(true);
    const p = o.geometry.attributes.position, col = o.geometry.attributes.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const at = siteOf(v.x, v.z, stage.layout ?? APART), w = stage.waterTints.find(x => x.place === at); if (w) { col.setXYZ(i, w.color.r, w.color.g, w.color.b); n++; } }
    col.needsUpdate = true;
  });
  return n;
}

export function gameWaterSheet(material, w, d, { depth = 1, tint = WATER_COLORS.plains } = {}) {
  const g = new T.PlaneGeometry(w, d), n = g.attributes.position.count;
  g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: n }, () => [tint.r, tint.g, tint.b]).flat(), 3));
  g.setAttribute('waterDepth', new T.Float32BufferAttribute(new Array(n).fill(depth), 1));
  g.setAttribute('waterFlow', new T.Float32BufferAttribute(new Array(2 * n).fill(0), 2));
  return new T.Mesh(g, material);
}

/**
 * (2026-12-11, flicker fix) The game-set bed's quilt (brokenSetsGemini4.js bed(), shared with episode 2, so mended here): the turned-down yellow top
 * (0.74 x 0.06 x 0.32) starts at the quilt middle's end (z = -0.95) and the two end faces lie in one plane: the scout's FLICKER in clip 16's qiDoor
 * (1656 px) and clip 10's underBed. The top is moved 1 cm toward the foot. Returns the bed.
 */
export function clearBedQuilt(bed) {
  bed.traverse(o => { const p = o.geometry?.parameters; if (!o.isMesh || !p) return;
    if (Math.abs(p.width - .74) < .005 && Math.abs(p.height - .06) < .005 && Math.abs(p.depth - .32) < .005) o.position.z += .01;
    // the head and foot boards (2.2 x 1.5 or .8 x .15) share the frame's side planes (x = +-1.1): 1 cm narrower each side
    else if (Math.abs(p.width - 2.2) < .005 && Math.abs(p.depth - .15) < .005) { o.scale.x *= (2.2 - .02) / 2.2; o.position.z += Math.sign(o.position.z) * .008; } }); // (and 8 mm outward: their outer ends lay in the frame's end planes)
  return bed;
}

/**
 * (2026-12-11, flicker fix) The game wolf (cineRide.js createRideBeast kind 'wolf', shared): its snout box (3 x 3 x 4, centre y -1.5) has its underside
 * in the head box's underside plane (y -3), over the 1 unit where they overlap: the scout's FLICKER on clip 10's snowLeap (172 px, 2 wolves). The
 * snout is made 3% shorter about its top, so its underside lies 0.09 unit (5 mm at the big wolf) above the head's. Returns the beast.
 */
export function clearWolfSnout(beast) {
  beast.traverse(o => { if (o.isMesh && o.name === 'snout' && !o.userData.snoutClear) { o.userData.snoutClear = true; o.geometry.computeBoundingBox(); const top = o.geometry.boundingBox.max.y; o.geometry = o.geometry.clone(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, top + (p.getY(i) - top) * .97); p.needsUpdate = true; } });
  return beast;
}

/**
 * (2026-12-11, the glare fix; film/scripts/glarePass.mjs) A shot whose face or frame the Cinema bloom washes white (the beacon's glow, a fire, the
 * dawn's beam behind a figure) takes its own exposure and bloom: table[shotName or '*' for every other shot] = { exposure: 0.6, bloom: { threshold: 3, strength: .2 } }.
 * `exposure` multiplies what the film's light set; `bloom` is assigned over the renderer's (cine) bloom for the shot, and both are put back when
 * the shot ends. Chains stage.onFrame (call it after createDirector, with keepHeldClear).
 */
export function glareGuard(stage, table) {
  stage.glareTable = table; // (read live every frame: a probe can try other numbers without a rebuild)
  const before = stage.onFrame; let on = null, saved = null, beams = null;
  const beamsOf = () => beams ??= (() => { const out = []; stage.scene?.traverse(o => { if (o.isMesh && o.material?.blending === T.AdditiveBlending && o.geometry?.type === 'BoxGeometry' && o.geometry.parameters.height === 1 && o.parent?.userData?.update) out.push([o, o.material.color.clone()]); }); return out; })();
  const dim = k => { for (const [o, c0] of beamsOf()) o.material.color.copy(c0).multiplyScalar(k); };
  let flames = null; // the beacon's own fire: the additive boxes (not the tall ones) within 5 m, across, of the pillar's foot
  const flamesOf = () => flames ??= (() => { const out = [], ps = beamsOf().map(([b]) => b.getWorldPosition(new T.Vector3())); if (!ps.length) return out; stage.scene.traverse(o => { if (o.isMesh && o.material?.blending === T.AdditiveBlending && o.geometry?.type === 'BoxGeometry' && o.geometry.parameters.height !== 1) { const q = o.getWorldPosition(new T.Vector3()); if (ps.some(p => Math.hypot(q.x - p.x, q.z - p.z) < 5)) out.push([o, o.material.color.clone()]); } }); return out; })();
  const fire = k => { for (const [o, c0] of flamesOf()) o.material.color.copy(c0).multiplyScalar(k); };
  stage.onFrame = (t, shot, cam) => {
    before?.(t, shot, cam);
    const g = table[shot?.name] ?? table['*'], r = stage.renderer, c = stage.cineRenderer;
    if (g && on !== shot?.name) { if (on) { /* a guarded shot straight after another: restore first */ if (c?.bloom && saved) Object.assign(c.bloom, saved.bloom); if (r && saved) r.toneMappingExposure = saved.ex; }
      saved = { bloom: c?.bloom ? { ...c.bloom } : null, ex: r?.toneMappingExposure }; on = shot?.name ?? '*'; }
    if (g) {
      if (c?.bloom && g.bloom) Object.assign(c.bloom, g.bloom);
      dim(g.beam ?? 1); fire(g.fire ?? 1);
      if (r && g.exposure) { if (saved.last !== undefined && Math.abs(r.toneMappingExposure - saved.last) > 1e-9) saved.ex = r.toneMappingExposure; r.toneMappingExposure = saved.ex * g.exposure; saved.last = r.toneMappingExposure; } // (the film's own light() may set the exposure again: that is the new base)
    } else if (on) { dim(1); fire(1); if (c?.bloom && saved?.bloom) Object.assign(c.bloom, saved.bloom); if (r && saved) r.toneMappingExposure = saved.ex; on = null; saved = null; }
  };
}
