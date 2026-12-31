// Shared stage for Blockyland films: renderer and lights, real block textures for prop meshes,
// an authored voxel world meshed with the game's own mesher, sky dome, horizon ground,
// distant mountain ranges (unlit silhouettes with aerial perspective), clouds and flush path decals.
// A film's set file builds its terrain and buildings with put()/fill(), then calls meshWorld().
import { settleNature } from './settle.js';
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';
import { orRetryGpu } from './cineGpuLoss.js';
import { World } from '../world.js';
import { TextureManager } from '../textures.js';
import { atlasSurfaceMaps, surfacedMaterial } from './cineSurfaces.js';
import { ChunkMesher } from '../mesher.js';
import { markWater } from '../waterPass.js';
import { createFilmLook, filmLookWanted } from './filmLook.js';
import { REALISM_128X_FILES } from '../realism128xManifest.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
export const rand = (x, z, s = 0) => { let h = Math.imul((x | 0) + s * 131 + 71, 374761393) ^ Math.imul((z | 0) + 613, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

const loader = new T.TextureLoader();
const texCache = {};
export async function blockTex(name) {
  // Under the films' look a prop made of a block shows the pack's picture of it, smooth as the blocks beside it.
  const fine = filmLookWanted() && REALISM_128X_FILES.includes(name);
  if (!texCache[name]) texCache[name] = loader.loadAsync(fine ? `${BASE}assets/packs/realism_128x/${name.replace(/\.png$/, '.webp')}` : `${BASE}assets/blocks/${name}`).then(t => { t.magFilter = fine ? T.LinearFilter : T.NearestFilter; t.minFilter = fine ? T.LinearMipmapLinearFilter : T.NearestFilter; t.generateMipmaps = fine; if (fine) t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; });
  return texCache[name];
}
/** A material showing a block texture at one texel per 1/16 block, whatever the box size. */
export function blockMaterial(tex, tint = 0xffffff) { return new T.MeshLambertMaterial({ map: tex, color: tint }); }
/** Box whose UVs tile the texture at world scale (1 block = 1 repeat). */
export function texBox(parent, size, at, mat, rot) {
  const g = new T.BoxGeometry(...size), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [w, h] = ax > .5 ? [size[2], size[1]] : ay > .5 ? [size[0], size[2]] : [size[0], size[1]];
    uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
  }
  const m = new T.Mesh(g, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
/** A flat texture decal on the ground (paths, roads): sits flush instead of sinking a block. */
export function decal(parent, x0, z0, x1, z1, mat, y = 3.012) {
  const w = x1 - x0, d = z1 - z0, g = new T.PlaneGeometry(w, d), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + x0, uv.getY(i) * d + z0);
  const m = new T.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; parent.add(m); return m;
}

const TEXTURES = ['oak_planks.png', 'spruce_planks.png', 'dark_oak_planks.png', 'oak_log.png', 'spruce_log.png', 'hay_block_side.png', 'hay_block_top.png', 'dirt_path_top.png', 'cobblestone.png', 'stone_bricks.png', 'iron_block.png', 'smooth_stone.png', 'white_wool.png', 'red_wool.png', 'stripped_oak_log.png', 'gravel.png', 'coarse_dirt.png', 'podzol_top.png'];

/** Output frame: the live preview draws 1280×720; an export (?export) draws 1920×1080 from a 2× supersampled picture,
 *  which averages away the shimmer of thin texture lines on distant blocks. */
const EXPORTING = new URLSearchParams(globalThis.location?.search ?? '').has('export');
/** ?export&check: a test picture (film/scripts/check-quality.mjs), the export's page at the preview's size and cost. */
const CHECKING = EXPORTING && new URLSearchParams(globalThis.location?.search ?? '').has('check');
const THEATER = !EXPORTING && (new URLSearchParams(globalThis.location?.search ?? '').has('theater') || Boolean(globalThis.__THEATER_CONFIG__));
export const FRAME = EXPORTING && !CHECKING ? { width: 1920, height: 1080, supersample: 2 } : { width: 1280, height: 720, supersample: 1 };
/** The world's cut-out threshold in Theater Mode (meshWorld): clear of every pack's glass alpha (0.40 in the 64x pack). */
export const CUTOUT_THEATER = .3;
const QUERY = new URLSearchParams(globalThis.location?.search ?? '');
/** Theater Mode draws the world's textures smoothed (meshWorld); ?world=export draws them as the export does, for a
 *  before-and-after in one bundle (film/scripts/check-theater-shimmer.mjs --query=world=export). */
const SMOOTH_WORLD = THEATER && QUERY.get('world') !== 'export';
/** The cinematic renderer (cineRender.js) for a film that asks for it with createStage({ cine }), or any film with
 *  ?cine; ?cine=off draws the old way. An export averages 16 renders per frame (?samples=N), the preview/theater one. */
export function cineSettings(requested) {
  const q = QUERY.get('cine'), on = q === null ? (!!requested || THEATER) : q !== 'off' && q !== '0';
  if (!on) return null;
  // ?cine.<setting>=<number> overrides one setting (cineRender.js `settings`), e.g. ?cine.aoIntensity=0
  const overrides = Object.fromEntries([...QUERY].filter(([k]) => k.startsWith('cine.')).map(([k, v]) => [k.slice(5), Number(v)]));
  const theaterDefaults = THEATER ? { ao: { ...(typeof requested === 'object' ? requested.ao : {}), intensity: 0 }, shaftSteps: 16 } : {};
  return { ...(typeof requested === 'object' ? requested : {}), ...theaterDefaults, samples: Number(QUERY.get('samples') ?? (EXPORTING && !CHECKING ? 16 : 1)), overrides };
}

/** Renderer, lights, textures, prop materials and an empty authored world of (2·chunks+1)² chunks. */
export async function createStage({ seed = 1907, chunks = 4, extraTextures = [], cine, filmLook } = {}) {
  const renderer = orRetryGpu(() => new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }));
  renderer.setPixelRatio(FRAME.supersample); renderer.setSize(FRAME.width, FRAME.height);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene(); scene.fog = new T.Fog(0xcfe0e6, 60, 230);
  const camera = new T.PerspectiveCamera(40, 16 / 9, .1, 600);
  const hemi = new T.HemisphereLight(0xdcecff, 0x7d7a52, 1.9), sun = new T.DirectionalLight(0xfff0d0, 3.2);
  const shadowRes = THEATER || CHECKING ? 2048 : 4096;
  sun.castShadow = true; sun.shadow.mapSize.set(shadowRes, shadowRes); sun.shadow.normalBias = .03; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
  scene.add(hemi, sun, sun.target);

  const tex = Object.fromEntries(await Promise.all([...TEXTURES, ...extraTextures].map(async n => [n.replace('.png', ''), await blockTex(n)])));
  const M = {
    oak: blockMaterial(tex.oak_planks), spruce: blockMaterial(tex.spruce_planks), dark: blockMaterial(tex.dark_oak_planks), log: blockMaterial(tex.oak_log), spruceLog: blockMaterial(tex.spruce_log),
    hay: blockMaterial(tex.hay_block_side), hayTop: blockMaterial(tex.hay_block_top), cobble: blockMaterial(tex.cobblestone), brick: blockMaterial(tex.stone_bricks), iron: blockMaterial(tex.iron_block, 0x9aa0a6),
    stone: blockMaterial(tex.smooth_stone), wool: blockMaterial(tex.white_wool, 0xe8dcc0), red: blockMaterial(tex.red_wool), stripped: blockMaterial(tex.stripped_oak_log), wheelWood: blockMaterial(tex.spruce_planks, 0xb59a7a),
  };

  const textures = new TextureManager(); await textures.init();
  const world = new World(seed, 'plains'); world.generationMode = 'authored'; world.structures = null;
  for (let cx = -chunks; cx <= chunks; cx++) for (let cz = -chunks; cz <= chunks; cz++) world.getOrCreateChunk(cx, cz);
  const put = (x, y, z, id) => world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, id);
  const fill = (x0, y0, z0, x1, y1, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  const look = filmLookWanted(filmLook) ? createFilmLook({ renderer, textures, scene, camera, sun, hemi, world }, { exporting: EXPORTING && !CHECKING }) : null;
  textures.filmLook = look; // (meshWorld is handed the textures, not always the stage)
  return { renderer, scene, camera, hemi, sun, tex, M, textures, world, put, fill, filmLook: look, cine: cineSettings(cine) };
}

/** The atlas tiles whose holes fillLeafHoles fills: the leaves of every tree (a cube face with holes). Bamboo's leaves
 *  are a plant, drawn on crossed quads: filled, each would be a green square. */
export const LEAF_TILE = /(^|_)leaves\.png$/, LEAF_SKIP = /bamboo/;

/** Theater Mode (meshWorld): the leaves' holes filled in the atlas's far mip levels. A leaf's holes are a vanilla texel
 *  wide (4 x 4 texels in the 64x pack); from the mip level where that is one texel (level 2 of 64-px tiles, 1 of 16-px)
 *  a hole is a pixel or less on screen and twinkles onto the snow or sky behind as the lens moves (Broken Blocks ep. 1
 *  clip 1, realmYan and realmChu; round-02/STRIPES.md). There every leaf texel is made opaque over the mean of the tile's
 *  darkest quarter of opaque texels (the shaded inside of the tree the holes showed: never black, and a far canopy keeps
 *  its tone; the leaf's plain average lit the filled holes by a third). Trilinear minification blends the filled level in
 *  from lod (level - 1 + CUTOUT_THEATER), where the blend's alpha reaches the cut-out: a block under about 26 pixels (64x)
 *  draws its leaves solid, as Minecraft's own mipmapped leaves do. Level 0 and the level above the first filled one are
 *  untouched: leaves near the lens look exactly as before. Mutates mipmaps[level][...] in place. */
export function fillLeafHoles(textures, mipmaps) {
  const ts = textures.tileSize, tc = textures.tileCoords ?? {}, first = Math.max(1, Math.round(Math.log2(ts / 16)));
  const tiles = Object.keys(tc).filter(n => LEAF_TILE.test(n) && !LEAF_SKIP.test(n)).map(n => tc[n]);
  for (let level = first; level < mipmaps.length; level++) {
    const s = ts >> level, g = s >= 1 && mipmaps[level].getContext?.('2d'); if (!g) break;
    for (const { col, row } of tiles) {
      const d = g.getImageData(col * s, row * s, s, s), p = d.data, lum = [];
      for (let i = 0; i < p.length; i += 4) if (p[i + 3] >= 128) lum.push([.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2], i]);
      if (!lum.length) { let w = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > w) { w = p[i + 3]; lum[0] = [0, i]; } }
      if (!lum.length) continue; // an empty tile
      lum.sort((a, b) => a[0] - b[0]); const dark = lum.slice(0, Math.ceil(lum.length / 4));
      const fill = [0, 1, 2].map(k => dark.reduce((t, [, i]) => t + p[i + k], 0) / dark.length);
      for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255; for (let k = 0; k < 3; k++) p[i + k] = p[i + k] * a + fill[k] * (1 - a); p[i + 3] = 255; }
      g.putImageData(d, col * s, row * s);
    }
  }
}

/** The atlas sampled inside the block's own tile: GLSL for map_pars_fragment (sampleInTile). `grid` tiles a side,
 *  `maxLod` the level of one texel a tile. `uv` is taken inside the face (centroid) and picks the tile; the level comes
 *  from `duv`, the plain UV (a centroid UV's derivatives jump at every triangle's edge, and near blocks flickered along
 *  their edges). From level 1 on, each of the two mip levels a trilinear sample blends is read with its UV kept half a
 *  texel of THAT level inside the tile. Nearer (lod under 1: a block of the 64x pack over 32 pixels on screen) the
 *  texture unit's own sample is taken, of the centroid UV: there the bleed is a 64th of a block at most, and the manual sample
 *  made the near ground crawl (the reel's roadGround, its near ground 2.04 -> 3.06; with the texture unit's 2.18). */
export const TILE_SAMPLE_GLSL = (grid, maxLod) => `
#ifdef USE_MAP
vec4 tileSample(sampler2D tex, vec2 uv, vec2 duv) {
  vec2 size = vec2(textureSize(tex, 0)), px = duv * size, dx = dFdx(px), dy = dFdy(px);
  float raw = 0.5 * log2(max(max(dot(dx, dx), dot(dy, dy)), 1e-12));
  if (raw < 1.0) return texture(tex, uv);
  vec2 cell = floor(uv * ${grid.toFixed(1)}) / ${grid.toFixed(1)}, cw = vec2(1.0 / ${grid.toFixed(1)});
  float lod = min(raw, ${maxLod.toFixed(1)}), l0 = floor(lod), l1 = min(l0 + 1.0, ${maxLod.toFixed(1)});
  vec2 h0 = vec2(0.5 * exp2(l0)) / size, h1 = vec2(0.5 * exp2(l1)) / size;
  return mix(textureLod(tex, clamp(uv, cell + h0, cell + cw - h0), l0), textureLod(tex, clamp(uv, cell + h1, cell + cw - h1), l1), lod - l0);
}
#endif`;

/** Theater Mode (meshWorld): the world atlas sampled inside each block's own tile. Trilinear minification blends a texel
 *  with its neighbours, and at a block's edge the neighbour is the NEXT TILE OF THE ATLAS: half a texel of a far level is
 *  a quarter of the block at level 5 of 64-px tiles. And a face's edge pixels are shaded at the pixel's centre (MSAA),
 *  outside the face, where the UV has already run into the next tile. So every far block was drawn with a line of
 *  another block's colour round it, a grid of lines a block apart that beat into stripes as the lens moved: the white
 *  and yellow bands across the red carpet of the marble road, the grid on Yan's snow (Broken Blocks ep. 1, the user,
 *  2026-12-03, "most obvious on white objects like snow, or the white marble road"; round-02/STRIPES.md, round 3). Here
 *  the UV is taken inside the face (centroid) and each level is read inside the tile (TILE_SAMPLE_GLSL). Chains the
 *  material's own onBeforeCompile; the program cache key says so. */
export function sampleInTile(mat, atlas) {
  const grid = atlas.mipmaps.at(-1).width, maxLod = atlas.mipmaps.length - 1, prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  const decl = `
#ifdef USE_MAP
centroid varying vec2 vMapUvC;
#endif
`;
  mat.onBeforeCompile = function (sh, renderer) {
    prev.call(this, sh, renderer);
    sh.vertexShader = sh.vertexShader.replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>' + decl)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
#ifdef USE_MAP
	vMapUvC = vMapUv;
#endif
`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <uv_pars_fragment>', '#include <uv_pars_fragment>' + decl)
      .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>' + TILE_SAMPLE_GLSL(grid, maxLod))
      .replace('#include <map_fragment>', T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'tileSample( map, vMapUvC, vMapUv )'));
  };
  mat.customProgramCacheKey = function () { return key.call(this) + `|tile${grid}`; };
  mat.userData.inTile = true;
  return mat;
}

/** The game's water material for a film (meshWorld's { water: 'game' }): each time it is drawn, its sun, sky and horizon are read
 *  from the stage as src/textures.js update() reads them from the game's (the sun's direction, colour and strength; the sky's colour,
 *  here the scene's background or its fog). Its refraction (src/waterPass.js WaterPass) needs the scene drawn twice a frame and a copy
 *  of the picture: without it the game's shader draws its own translucent water, as the game does when that pass is off.
 *  setTime(t): the waves' clock, the film's own time (a frame drawn twice, or out of order, has the same water). */
function gameWater(textures, scene, sun) {
  const mat = textures.waterMaterial, u = mat.uniforms;
  mat.userData.setTime = t => { u.uTime.value = t; };
  mat.onBeforeRender = () => {
    if (sun) { u.uSunDirection.value.copy(sun.position).sub(sun.target.position).normalize(); u.uSunColor.value.copy(sun.color); u.uSunIntensity.value = sun.intensity; }
    const sky = scene.background?.isColor ? scene.background : scene.fog?.color;
    if (sky) { u.uSkyColor.value.copy(sky); u.uHorizonColor.value.copy(scene.fog?.color ?? sky); }
  };
  return mat;
}

/** Light and mesh the authored world with the game's mesher (cutout leaves, no sorting). With { lights: true } the
 *  light blocks (torches, lanterns) are drawn too, and their positions returned for the film to light. With
 *  { water: true } (or { water: { color, opacity } }) draws the water blocks too.
 *  { water: 'game' } (opt-in, 2026-12-09, B-56) draws them with the game's own water: textures.waterMaterial (src/water.js) on the
 *  mesher's own water geometry, its sun, sky and fog read from the stage each time it is drawn, as the game's TextureManager.update
 *  sets them; its waves' clock is the film's: water.userData.setTime(t) once a frame (a film that does not call it has still water).
 *  { surfaces: true } (or { surfaces: { pbr, normalScale, strength } }) blocks get normal maps made from their textures,
 *  and with pbr roughness and metalness too (cineSurfaces.js). */
export function meshWorld({ world, textures, scene, sun = null }, { lights = false, surfaces = false, water = false } = {}) {
  const cut = globalThis.__beforeMesh?.(world);   // (structurePage.js: the trees its edges would slice)
  if (settleNature(world).length || cut) world.light.relightAll?.();   // no crown without its trunk, in any film (settle.js)
  world.light.skyDarken = 0; world.light.update(40000);
  const mesher = new ChunkMesher(textures);
  // The game's atlas has no mipmaps, so distant floors flicker as the camera drifts; films get a mipmapped copy.
  // The chain stops at one pixel per tile, so a level never blends neighbouring tiles,
  // and nearest-texel sampling within a level keeps near blocks crisp (the export: its sixteen renders a frame average
  // the crawl of far textures away). Theater Mode draws one render a frame, and there a far texture sampled nearest within
  // its level crawls as the lens moves: the keep's tiled roofs in stripes (Broken Blocks ep. 1 clip 1, 2026-12-03,
  // round-02/STRIPES.md: shimmer halved, 3.2 -> 1.8). So Theater minifies trilinearly; blocks near the lens are
  // magnified and stay crisp either way (magFilter nearest).
  // Under the films' look (filmLook.js, the default since 2026-12-22) the blocks have its materials instead of these copies.
  const film = textures.filmLook ?? null, filmKind = { opaqueGeo: 'opaque', transparentGeo: 'cutout', lightGeo: 'light' }, filmMats = film && Object.fromEntries(Object.entries(filmKind).map(([k, kind]) => [k, film.material(kind)]));
  const src = textures.atlasTexture.image, mipmaps = [src];
  for (let size = src.width / 2, tile = textures.tileSize / 2; tile >= 1; size /= 2, tile /= 2) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.drawImage(mipmaps.at(-1), 0, 0, size, size); mipmaps.push(c);
  }
  if (SMOOTH_WORLD) fillLeafHoles(textures, mipmaps);
  const atlas = new T.CanvasTexture(src); Object.assign(atlas, { mipmaps, generateMipmaps: false, magFilter: T.NearestFilter, minFilter: SMOOTH_WORLD ? T.LinearMipmapLinearFilter : T.NearestMipmapLinearFilter, colorSpace: T.SRGBColorSpace });
  const sources = [], finish = surfaces && { ...(typeof surfaces === 'object' ? surfaces : {}) }; let waterMat = null, unseenWater = false;
  const maps = finish && !film && atlasSurfaceMaps(textures, finish);
  const chunkMeshes = new Map(); // chunk key -> its block meshes (remesh() below swaps a chunk for an edited copy)
  const meshesOf = (c, parent, lightOut) => {
    const g = mesher.meshChunk(c, world), out = [];
    for (const [key, source] of [['opaqueGeo', textures.opaqueMaterial], ['transparentGeo', textures.transparentMaterial], ...(lights ? [['lightGeo', textures.lightMaterial]] : [])]) if (g[key]) {
      // cut-outs: a texel is drawn or dropped at alphaTest. The 64x pack's stained glass panes are alpha 102/255 = 0.40,
      // ON the export's 0.4: each pane texel was kept or dropped by rounding, a different few each frame and mip level, and
      // the dark window recess showed through in patches that crawled as the lens moved (Broken Blocks ep. 1 clip 1, the
      // keep's yellow windows read as gold blocks with black corners; round-02/STRIPES.md). Theater Mode cuts at 0.3,
      // clear of the glass; the export keeps 0.4 (its sixteen renders average the speckle; finished films unchanged).
      let mat = source.clone(); mat.map = atlas; mat.transparent = false; mat.alphaTest = SMOOTH_WORLD ? CUTOUT_THEATER : .4;
      if (maps && key === 'opaqueGeo') mat = surfacedMaterial(mat, maps, finish); // cut-outs (leaves, plants) stay matt
      if (SMOOTH_WORLD) sampleInTile(mat, atlas); // no neighbour tile bled round a far block (sampleInTile)
      if (film) { mat = filmMats[key]; film.meshed([g[key]], g[key].userData.sources, world); }
      const mesh = new T.Mesh(g[key], mat); mesh.castShadow = key !== 'lightGeo'; mesh.receiveShadow = true; parent.add(mesh); out.push(mesh);
      if (key === 'lightGeo' && lightOut) lightOut.push(...(g.lightGeo.userData.sources ?? []));
    }
    return { g, out };
  };
  for (const [ck, c] of world.chunks) {
    const { g, out } = meshesOf(c, scene, sources); chunkMeshes.set(ck, out);
    // { water: true }: the water blocks too (a moat, a fountain, the sea), clear blue over what lies beneath; without it
    // a film's water blocks are not drawn at all and a pool shows its dry floor
    if (!water && g.waterGeo) unseenWater = true;
    if (water === 'game' && g.waterGeo) { // (B-56, the user: "Water in the movie also doesn't look like that in the game. Just use the water ... in the game")
      waterMat ??= gameWater(textures, scene, sun); film?.water(waterMat);
      const mesh = markWater(new T.Mesh(g.waterGeo, waterMat)); mesh.receiveShadow = true; mesh.renderOrder = 1; scene.add(mesh);
    } else if (water && g.waterGeo) {
      waterMat ??= new T.MeshStandardMaterial({ color: typeof water === 'object' ? water.color ?? 0x3a68b8 : 0x3a68b8, roughness: .12, metalness: 0, transparent: true, opacity: typeof water === 'object' ? water.opacity ?? .84 : .84, depthWrite: false }); // a plain colour: the game draws water with its own shader, and the atlas tile alone is see-through
      const mesh = new T.Mesh(g.waterGeo, waterMat); mesh.receiveShadow = true; mesh.renderOrder = 1; scene.add(mesh);
    }
  }
  if (unseenWater) console.warn('meshWorld: this world has water blocks, but they are not drawn: pass { water: true } so a moat or a fountain is not dry');
  // remesh(keys, parent): mesh those chunks again as the world now stands (after a film edits its blocks: a city in
  // ruins) into `parent`, leaving the first meshes alone; the film shows one set or the other (brokenSetsGemini4.js).
  const remesh = (keys, parent) => { const out = new Map(); for (const ck of keys) { const c = world.chunks.get(ck); if (c) out.set(ck, meshesOf(c, parent, null).out); } return out; };
  return { lightSources: sources, water: waterMat, chunkMeshes, remesh }; // water: the water blocks' material (cineWater.js animateWater)
}

/** Sky dome (gradient + sun glow), horizon ground plane, mountain ranges and clouds. */
export function addSkyAndHorizon({ scene }, ranges) {
  const sky = new T.Mesh(new T.SphereGeometry(500, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { linearOut: { value: 0 }, top: { value: new T.Color(0x7fb2dc) }, horizon: { value: new T.Color(0xdcebee) }, glow: { value: new T.Color(0xfff2d0) }, sunDir: { value: new T.Vector3(0, .5, -1).normalize() } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.0); }',
    fragmentShader: 'uniform float linearOut; uniform vec3 top; uniform vec3 horizon; uniform vec3 glow; uniform vec3 sunDir; varying vec3 vDir; void main(){ float h = clamp(vDir.y * 1.6 + .08, 0., 1.); vec3 c = mix(horizon, top, pow(h, .7)); float s = max(dot(vDir, sunDir), 0.); c += glow * (pow(s, 12.) * .55 + pow(s, 400.) * 1.2); if (linearOut > .5) c = pow(c, vec3(2.2)) * 1.25; gl_FragColor = vec4(c, 1.); }',
  }));
  sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  sky.userData.background = 'invented'; sky.name ||= 'the sky sphere'; // (film/scripts/check-film-background.mjs: the invented background, whatever the page draws of it)
  const groundPlane = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshLambertMaterial({ color: 0x6f8f4b })); groundPlane.rotation.x = -Math.PI / 2; groundPlane.position.y = 2.96; groundPlane.receiveShadow = true; scene.add(groundPlane);
  groundPlane.userData.background = 'invented'; groundPlane.name ||= 'the ground plane';
  const mountains = new T.Group(); scene.add(mountains);
  mountains.userData.background = 'invented'; mountains.name ||= 'the painted ranges';
  const hillMats = [];
  // [cx, cz, dirX, dirZ, count, color, seed]: a range of stepped peaks along x (dirZ ≠ 0) or z (dirX ≠ 0)
  for (const [cx, cz, dirX, dirZ, count, color, seed] of ranges) {
    const mat = new T.MeshBasicMaterial({ color, fog: false }); mat.userData.far = hillMats.length % 2; hillMats.push(mat);
    for (let i = 0; i < count; i++) {
      const along = (i - count / 2) * 22, w = 26 + rand(i, seed) * 18, hgt = 22 + rand(seed, i) * 36;
      for (let tier = 0; tier < 6; tier++) {
        const k = 1 - tier / 6, px = cx + dirZ * along + dirX * rand(i, tier, seed) * 10, pz = cz + dirX * along + dirZ * rand(tier, i, seed) * 10;
        const m = new T.Mesh(new T.BoxGeometry(dirZ ? w * k : 14 * k + 6, hgt / 6, dirZ ? 14 * k + 6 : w * k), mat); m.position.set(px, 3 + hgt / 12 + tier * hgt / 6, pz); mountains.add(m);
      }
    }
  }
  const clouds = new T.Group(); scene.add(clouds);
  clouds.userData.background = 'invented'; clouds.name ||= 'the box clouds';
  const cloudMat = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa4b0, transparent: true, opacity: .92 });
  for (let i = 0; i < 46; i++) {
    const cx = (rand(i, 1) - .5) * 520, cz = (rand(i, 2) - .5) * 520, g = new T.Group(); g.position.set(cx, 62 + rand(i, 3) * 18, cz);
    for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.BoxGeometry(10 + rand(i, k) * 18, 3, 8 + rand(k, i) * 12), cloudMat); m.position.set((rand(k, i, 4) - .5) * 16, 0, (rand(i, k, 5) - .5) * 10); g.add(m); }
    clouds.add(g);
  }
  // distant ranges are unlit silhouettes; the far ridge is paler (aerial perspective)
  const setHills = (color, dusk = 0) => { const near = new T.Color(color), far = near.clone().lerp(new T.Color(0xffffff), .28); if (dusk) { near.lerp(new T.Color(0x2b2d45), dusk * .6); far.lerp(new T.Color(0x3a3a58), dusk * .6); } for (const m of hillMats) m.color.copy(m.userData.far ? far : near); };
  return { sky, groundPlane, mountains, clouds, setHills };
}

/** Apply a named look: sun direction/colour, sky gradient, fog, exposure and hill colour. */
export function applyLook(stage, L, { focus = L.focus, sunDir, top, horizon, sunI = L.sunI, dusk = 0, fogNear = 60, fogFar = 240 } = {}) {
  const { sun, hemi, sky, scene, renderer } = stage, f = new T.Vector3(...focus);
  sunDir ??= new T.Vector3(...L.sun).normalize(); top ??= new T.Color(L.top); horizon ??= new T.Color(L.horizon);
  sun.position.copy(f).addScaledVector(sunDir, 70); sun.target.position.copy(f); sun.target.updateMatrixWorld();
  sun.color.setHex(L.sunColor); sun.intensity = sunI; hemi.color.setHex(L.hemiSky); hemi.groundColor.setHex(L.hemiGround); hemi.intensity = L.hemiI;
  sky.material.uniforms.top.value.copy(top); sky.material.uniforms.horizon.value.copy(horizon); sky.material.uniforms.glow.value.setHex(L.glow); sky.material.uniforms.sunDir.value.copy(sunDir);
  scene.fog.color.copy(horizon).lerp(new T.Color(L.fog), .5); scene.fog.near = fogNear; scene.fog.far = fogFar;
  renderer.toneMappingExposure = L.exposure;
  stage.setHills(L.hills, dusk);
}

// ------------------------------------------------------------------ a place's own horizon (2026-12-03)
// For a film whose places stand far apart, each with its own land to its own horizon (src/cinema/broken-blocks/GUIDELINE.md
// section 0, "Places far apart"): far hills in a ring round any point, and the ground round any point beyond its blocks.
// One mesh each (one draw), built from boxes and quads merged here.
const mergeBoxes = (boxes) => { // [{ w, h, d, x, y, z, yaw }] -> one BufferGeometry
  const pos = [], nor = [], idx = [];
  for (const b of boxes) {
    const g = new T.BoxGeometry(b.w, b.h, b.d); g.rotateY(b.yaw ?? 0); g.translate(b.x, b.y, b.z);
    const base = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (const i of g.index.array) idx.push(base + i); g.dispose();
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  geo.computeBoundingSphere(); return geo;
};
/**
 * Far hills in a ring round any point: `count` hills of stepped boxes along the ring, each its own width and height,
 * unlit and unfogged like addSkyAndHorizon's ranges (put them under stage.mountains, so a film's hill colours reach
 * them). taper 1 gives peaks narrowing to a point, .2-.3 flat-topped mesas; `arc` keeps them to bearings [from, to]
 * (degrees clockwise from north: [180, 360] is the western half); `far` marks the paler, farther ring of a pair
 * (material.userData.far, as setHills reads it). -> the mesh
 */
export function ringHills(parent, { centre: [cx, cz], radius, count, color, seed = 1, height = [22, 58], width = [26, 44], depth = 18, taper = 1, tiers = 6, arc = [0, 360], jitter = 30, y = 3, far = false, name = 'ring of hills' }) {
  const boxes = [], full = Math.abs(arc[1] - arc[0]) >= 360;
  for (let i = 0; i < count; i++) {
    const deg = arc[0] + (arc[1] - arc[0]) * (i + (full ? rand(i, seed, 3) : .5 + (rand(i, seed, 3) - .5) * .8)) / count, b = deg * Math.PI / 180;
    const r = radius + (rand(seed, i, 5) - .5) * 2 * jitter, w = width[0] + rand(i, seed) * (width[1] - width[0]), hgt = height[0] + rand(seed, i) * (height[1] - height[0]);
    const px = cx + Math.sin(b) * r, pz = cz - Math.cos(b) * r, step = hgt / tiers;
    for (let t = 0; t < tiers; t++) {
      const k = 1 - (t / tiers) * taper, s = (rand(i, t, seed) - .5) * 8;
      boxes.push({ w: w * k, h: step, d: depth * k + 6, x: px + Math.cos(b) * s, y: y + step / 2 + t * step, z: pz + Math.sin(b) * s, yaw: -b });
    }
  }
  const mat = new T.MeshBasicMaterial({ color, fog: false }); mat.userData.far = far ? 1 : 0;
  const mesh = new T.Mesh(mergeBoxes(boxes), mat); mesh.name = name; parent.add(mesh); mesh.userData.background = 'invented';
  return mesh;
}
/**
 * The ground round any point beyond its blocks: square cells of `cell` metres (on the world's grid, so they meet a
 * chunk-aligned block area edge to edge) out to `radius`, flat at y (4: flush with flat land whose top block is at 3),
 * none inside `hole` [x0, z0, x1, z1] (metres, the blocks' area) nor where keep(x, z) (the cell's middle) says no; each
 * cell's colour varied by `vary`. material: one of the film's own (a sea), else a matt one of `color`. -> the mesh
 * grain (0: off): the ground wears the blocks' scale (2026-12-03, clip 1 of Broken Blocks' rebuild, F-01: "the land is
 * seen ending", a textured block land against a smooth plane): a texture of one texel a metre on the world's grid, each
 * texel a block's colour, its brightness varied by `grain` and its tint one of `tints` ([[r, g, b], weight], each a
 * multiplier of `color`: a place whose surface mixes blocks, as Qin's red sand and terracottas), repeating every 64 m.
 * The texels' mean is 1, so the ground's mean colour is still `color` (mesh.userData.gain: what the material's colour
 * was multiplied by; a clip that sets the colour again multiplies by it).
 */
export function groundAround(parent, { centre: [cx, cz], radius, color = 0x6f8f4b, y = 4, cell = 16, hole = null, keep = null, vary = .05, seed = 7, material = null, grain = 0, tints = null, name = 'ground round a place' }) {
  const pos = [], col = [], idx = [], uv = [], c = new T.Color(), TILE = 64;
  const i0 = Math.floor((cx - radius) / cell), i1 = Math.ceil((cx + radius) / cell), j0 = Math.floor((cz - radius) / cell), j1 = Math.ceil((cz + radius) / cell);
  for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
    const x0 = i * cell, z0 = j * cell, x1 = x0 + cell, z1 = z0 + cell, mx = x0 + cell / 2, mz = z0 + cell / 2;
    if (Math.hypot(mx - cx, mz - cz) > radius) continue;
    if (hole && x0 >= hole[0] && x1 <= hole[2] && z0 >= hole[1] && z1 <= hole[3]) continue;
    if (keep && !keep(mx, mz)) continue;
    const base = pos.length / 3, k = 1 + (rand(i, j, seed) - .5) * 2 * vary;
    pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0); c.setRGB(k, k, k); for (let v = 0; v < 4; v++) col.push(c.r, c.g, c.b);
    uv.push(x0 / TILE, z0 / TILE, x0 / TILE, z1 / TILE, x1 / TILE, z1 / TILE, x1 / TILE, z0 / TILE);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  if (grain || tints) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  const mat = material ?? new T.MeshLambertMaterial({ color }); mat.vertexColors = true;
  const mesh = new T.Mesh(geo, mat); mesh.name = name; mesh.receiveShadow = true; parent.add(mesh);
  mesh.userData.background = 'invented'; mesh.userData.gain = [1, 1, 1];
  if ((grain || tints) && !material) {
    // the texels: a tint picked by weight, times a brightness of 1 +- grain; then each channel divided by its largest
    // texel (a texture holds 0..1) and the material's colour multiplied by it, so colour x texel keeps the mean
    const tw = tints ?? [[[1, 1, 1], 1]], sum = tw.reduce((s, [, w]) => s + w, 0), mean = [0, 1, 2].map(ch => tw.reduce((s, [t, w]) => s + t[ch] * w, 0) / sum);
    const raw = new Float32Array(TILE * TILE * 3);
    for (let i = 0; i < TILE; i++) for (let j = 0; j < TILE; j++) {
      let r = rand(i, j, seed + 11) * sum, pick = tw[0][0]; for (const [t, w] of tw) { if ((r -= w) <= 0) { pick = t; break; } }
      const b = 1 + (rand(j, i, seed + 13) - .5) * 2 * grain;
      for (let ch = 0; ch < 3; ch++) raw[(j * TILE + i) * 3 + ch] = pick[ch] / mean[ch] * b;
    }
    const top = [0, 1, 2].map(ch => { let m = 0; for (let p = ch; p < raw.length; p += 3) m = Math.max(m, raw[p]); return m; });
    const data = new Uint8Array(TILE * TILE * 4);
    for (let p = 0; p < TILE * TILE; p++) { for (let ch = 0; ch < 3; ch++) data[p * 4 + ch] = Math.round(255 * raw[p * 3 + ch] / top[ch]); data[p * 4 + 3] = 255; }
    const tex = new T.DataTexture(data, TILE, TILE, T.RGBAFormat); tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
    mat.map = tex; mat.color.setRGB(mat.color.r * top[0], mat.color.g * top[1], mat.color.b * top[2]); mesh.userData.gain = top;
  }
  return mesh;
}
