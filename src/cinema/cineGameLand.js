// The game's own background for a film: its sky shader, its fog and its terrain (film/README.md, "The first rule" and
// guideline 15: "The background is the game's: its land out to its fog, under its own sky"; the user, 2026-12-04, on
// clip 5: "use fog to cover objects that are too far away. You should just use the shader in the game so that the sun and
// the cloud would look realistic"). A clip asks for it (clip 5 does); the default stage and clips 1-4 and 6 are not touched.
//
//   gameSky(scene)                          the game's `Sky` (src/sky.js: sun disc, sunset and twilight, two cloud layers), following
//                                           the lens as it follows the player in the game
//   aimSky(sky, sunDir, t)                  the sun where the film's light has it; the game's own day and twilight colours for that height
//   gameFog(scene, sky, renderDistance)     the game's fog (src/atmosphere.js overworldFogRange) in the colour the game gives it: the sky's horizon
//   gameShader(stage, sky)                  the game's Lightweight Shader passes (src/lightweightShader.js: its glow and composite fragment shaders, imported, not copied) run on each
//                                           render of the cine renderer, before the film's own bloom, tone mapping and grade
//   gameWind(stage)                         the leaves' and grass's wind, as the Lightweight Shader switches it on
//   gameAnimals(stage, terrain, list)       the game's own sheep and cows (src/mobs.js), standing on the land
//   gameLook(stage, opts)                   all of the above that every clip wants, in one call: the sky, the fog and the shader passes (Cinema and Fast), the film's own sky, box clouds and
//                                           painted ranges not drawn; each clip calls it once (broken-blocks `K.gameLook`, clips/common.js)
//   gameTerrain(stage, opts)                the game's terrain generator (src/world.js, src/biomes.js), meshed as the game meshes it
//                                           (claudeStage.meshWorld, the game's mesher and atlas), set so a chosen hill stands where the film's summit is
import * as T from 'three';
import { World } from '../world.js';
import { BLOCKS } from '../blocks.js';
import { Sky } from '../sky.js';
import { overworldFogRange } from '../atmosphere.js';
import { meshWorld } from './claudeStage.js';
import { mergeLand } from './skillTests/armyRushBattleSet.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { glowFragment, compositeFragment } from '../lightweightShader.js';
import { MobManager } from '../mobs.js';

// the land itself: the first of these under a tree's leaves, a flower or a layer of snow
const GROUND = new Set(['GRASS_BLOCK', 'DIRT', 'STONE', 'SAND', 'GRAVEL', 'COARSE_DIRT', 'PODZOL', 'SNOW_BLOCK', 'ROOTED_DIRT', 'MUD', 'CLAY', 'ANDESITE', 'GRANITE', 'DIORITE', 'TUFF', 'CALCITE', 'RED_SAND', 'SANDSTONE', 'MOSS_BLOCK', 'COBBLESTONE', 'MOSSY_COBBLESTONE', 'TERRACOTTA', 'DEEPSLATE'].map(k => BLOCKS[k]).filter(Boolean));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The game's sky, in the scene, following the lens (the game moves it with the player). */
export function gameSky(scene) {
  const sky = new Sky(scene);
  sky.mesh.onBeforeRender = (_r, _s, camera) => { sky.mesh.position.copy(camera.position); sky.mesh.updateMatrixWorld(); sky.uniforms.uEye.value.copy(camera.position); };
  return sky;
}

/** The sky's sun at `sunDir` (a direction towards the sun): the game's clock time with the same sun height (Sky.setTime sets the
 *  day, twilight and horizon colours from it), then the sun turned to the film's own azimuth. t: the film's time (the cloud drift). */
export function aimSky(sky, sunDir, t = 0) {
  const d = sunDir.clone().normalize(), yOf = wt => { const a = wt / 24000 * Math.PI * 2; return Math.sin(a) / Math.hypot(Math.cos(a), Math.sin(a), Math.sin(a) * .35); };
  let lo = 6000, hi = 18000; // the sun's height falls from noon (6000) to midnight (18000)
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (yOf(mid) > d.y) lo = mid; else hi = mid; }
  sky.setTime((lo + hi) / 2); sky.sunDirection.copy(d); sky.uniforms.uTime.value = t;
}

/** The game's fog at a render distance of `renderDistance` chunks, in the colour the game gives it (the sky's horizon). */
export function gameFog(scene, sky, renderDistance) {
  const r = overworldFogRange(renderDistance);
  scene.fog.color.copy(sky.filmHorizon?.() ?? sky.horizonColor); scene.fog.near = r.near; scene.fog.far = r.far;
  return r;
}

/**
 * The game's terrain round a hill, set into the film.
 * opts: seed, biome ('all': the game's own mixed world), source: [x, z, y] the hill's crest in the generator's own coordinates (its highest solid block),
 *   at: [x, z, y] where that crest is to stand in the film (x, z, y whole numbers: the terrain is moved, never turned), chunks: how many chunks each way
 *   (the fog closes at overworldFogRange(renderDistance).far), flat: { inner, outer, drop, skirt } metres and blocks: the hill's shape (below).
 * Returns { group, world, heightAt(x, z) (film coordinates: the top of the land), dx, dy, dz, stats }.
 */
export function gameTerrain(stage, { seed = 1066, biome = 'all', source, at, chunks = 13, flat = { inner: 9, outer: 110, drop: 27 }, plains = [], flora = null } = {}) {
  const t0 = performance.now(), world = new World(seed, biome); world.structures = null; const stats = {};
  const ground = (x, z) => { for (let y = world.getHighestSolidY(x, z); y > 2; y--) if (GROUND.has(world.getVoxel(x, y, z))) return y; return 2; };
  const [sx, sz] = source, [ax, az, ay] = at, dx = ax - sx, dz = az - sz;
  const ccx = Math.floor(sx / 16), ccz = Math.floor(sz / 16);
  for (let cx = ccx - chunks; cx <= ccx + chunks; cx++) for (let cz = ccz - chunks; cz <= ccz + chunks; cz++) if (Math.hypot(cx - ccx, cz - ccz) <= chunks + .4) world.getOrCreateChunk(cx, cz); // (a disc: the fog hides the corners)
  const sy = source[2] ?? ground(sx, sz), dy = ay - sy; // (the crest's own height, once its chunks are made)
  const t1 = performance.now(), top = ground;
  // the hill (a summit the story's tower stands on): the crest is levelled for the tower's foot (within `inner`); beyond it the land is never higher than a cone
  // falling `drop` blocks to `outer` (the game's own hills above it are cut down to it), and never lower than the cone near the crest (the skirt is built up),
  // blending back to the land's own by `outer`: a summit with slopes, made of the game's own land (its grass, dirt, stone and trees beyond)
  const GRASS = BLOCKS.GRASS_BLOCK, DIRT = BLOCKS.DIRT, STONE = BLOCKS.STONE;
  const setv = (x, y, z, id) => world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel(((x % 16) + 16) % 16, y, ((z % 16) + 16) % 16, id);
  const { inner, outer, drop, skirt = 22 } = flat, slope = drop / (outer - inner), R = Math.ceil(outer);
  for (let x = sx - R; x <= sx + R; x++) for (let z = sz - R; z <= sz + R; z++) {
    const d = Math.hypot(x - sx, z - sz); if (d > outer) continue;
    const bump = (Math.sin(x * .21 + Math.sin(z * .13) * 2) * Math.cos(z * .17 + Math.sin(x * .11) * 2) * 1.3 + Math.sin(x * .06 + z * .045) * 1.1) * smooth(inner, inner + 14, d); // (the cone's contours broken into knolls)
    const old = top(x, z), cap = sy - slope * Math.max(0, d - inner) + bump, w = d <= inner ? 1 : 1 - smooth(outer - 40, outer, d);
    let want = d <= inner ? sy : old - w * Math.max(0, old - cap);
    want = Math.round(want + (1 - smooth(inner + 6, inner + skirt, d)) * Math.max(0, cap - want));
    if (want === old) continue;
    for (let y = Math.max(old, want) + 1; y < 64; y++) setv(x, y, z, 0); // trees, flowers and air above
    if (want < old) { for (let y = want + 1; y <= old; y++) setv(x, y, z, 0); setv(x, want, z, GRASS); setv(x, want - 1, z, DIRT); setv(x, want - 2, z, DIRT); }
    else for (let y = old + 1; y <= want; y++) setv(x, y, z, y === want ? GRASS : DIRT);
  }
  // plains: [{ x, z, r, blend, y }] (film coordinates): the land levelled to the top block y within r, back to its own by r + blend (a site the story's own blocks stand on: a city)
  const plainList = typeof plains === 'function' ? plains({ heightAt: (x, z) => top(Math.floor(x - dx), Math.floor(z - dz)) + 1 + dy }) : plains; // (a function: the land as shaped so far, to choose the plain by)
  for (const P of plainList) { const px = P.x - dx, pz = P.z - dz, py = P.y - dy, R2 = Math.ceil(P.r + P.blend);
    for (let x = Math.floor(px) - R2; x <= px + R2; x++) for (let z = Math.floor(pz) - R2; z <= pz + R2; z++) {
      const d = Math.hypot(x - px, z - pz); if (d > P.r + P.blend || !world.getChunk(Math.floor(x / 16), Math.floor(z / 16))) continue;
      const old = top(x, z), want = Math.round(d <= P.r ? py : py + (old - py) * smooth(P.r, P.r + P.blend, d)); if (want === old) continue;
      for (let y = Math.max(old, want) + 1; y < 64; y++) setv(x, y, z, 0);
      if (want < old) { for (let y = want + 1; y <= old; y++) setv(x, y, z, 0); setv(x, want, z, GRASS); setv(x, want - 1, z, DIRT); setv(x, want - 2, z, STONE); }
      else for (let y = old + 1; y <= want; y++) setv(x, y, z, y === want ? GRASS : DIRT);
    } }
  // flora: the game's own short grass and flowers on the grass near the summit (the biome places few): { r (m from the crest), grass, flowers (chances 0-1), seed }
  if (flora) { const FL = ['POPPY', 'DANDELION', 'AZURE_BLUET', 'OXEYE_DAISY', 'CORNFLOWER', 'ALLIUM', 'RED_TULIP', 'PINK_TULIP', 'WHITE_TULIP', 'ORANGE_TULIP'].map(k => BLOCKS[k]).filter(Boolean);
    const hash = (x, z, k) => { let h = (x * 374761393 + z * 668265263 + k * 2147483647 + (flora.seed ?? 7) * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const patch = (x, z) => .5 + .5 * Math.sin(x * .13 + Math.sin(z * .09) * 2.1) * Math.cos(z * .11 + Math.sin(x * .07) * 1.7); // clumps
    let placed = 0;
    for (let x = Math.floor(sx - flora.r); x <= sx + flora.r; x++) for (let z = Math.floor(sz - flora.r); z <= sz + flora.r; z++) {
      if (Math.hypot(x - sx, z - sz) > flora.r || Math.hypot(x - sx, z - sz) < 7) continue;
      const y = top(x, z); if (y <= 2 || world.getVoxel(x, y, z) !== GRASS || world.getVoxel(x, y + 1, z) !== 0) continue;
      const a = hash(x, z, 1), c = patch(x, z);
      if (a < (flora.flowers ?? 0) * (.3 + 1.4 * c * c) && FL.length) { setv(x, y + 1, z, FL[Math.floor(hash(x, z, 2) * FL.length * (.55 + .45 * c)) % FL.length]); placed++; }
      else if (a < (flora.flowers ?? 0) + (flora.grass ?? 0)) { setv(x, y + 1, z, BLOCKS.SHORT_GRASS); placed++; }
    }
    stats.flora = placed; }
  const t2 = performance.now(), group = new T.Group(); group.name = 'the game\'s terrain'; group.position.set(dx, dy, dz); stage.scene.add(group);
  const { chunkMeshes, water } = meshWorld({ world, textures: stage.textures, scene: group }, { lights: false, water: true });
  const merged = mergeLand({ scene: group }, chunkMeshes, { cell: 32 });
  // the water: the chunks' water meshes, one mesh a 64 m cell
  const cells = new Map(); let waters = 0;
  for (const m of [...group.children]) { if (!m.isMesh || m.material !== water) continue; waters++; m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()), key = `${Math.floor(c.x / 32)}|${Math.floor(c.z / 32)}`; (cells.get(key) ?? cells.set(key, []).get(key)).push(m); }
  for (const list of cells.values()) { if (list.length < 2) continue; const mesh = new T.Mesh(mergeGeometries(list.map(m => m.geometry), false), water); mesh.receiveShadow = true; mesh.renderOrder = list[0].renderOrder; mesh.name = 'water (merged chunks)'; group.add(mesh); for (const m of list) { m.removeFromParent(); m.geometry.dispose(); } }
  const t3 = performance.now();
  return { group, world, dx, dy, dz, heightAt: (x, z) => top(Math.floor(x - dx), Math.floor(z - dz)) + 1 + dy, groundY: sy, biomeAt: (x, z) => world.getBiome(Math.floor(x - dx), Math.floor(z - dz)),
    stats: { ...stats, generateMs: Math.round(t1 - t0), levelMs: Math.round(t2 - t1), meshMs: Math.round(t3 - t2), chunks: (2 * chunks + 1) ** 2, merged, waters } };
}

/** The game's Lightweight Shader on the cine renderer's renders (src/lightweightShader.js: its glow pass and its composite, imported, not copied). Each time the cine renderer
 *  draws the scene into its HDR target the passes run on that picture and its depth, and the result is put back: the film's own bloom, tone mapping and look's grade follow.
 *  Returns { frame(t) } (set the clock: the water's and the mist's time). Not on a render straight to the screen or without a depth texture (the dev page, Fast preset). */
export function gameShader(stage, sky, { sunLight, options = {} } = {}) {
  const { renderer, scene } = stage, vs = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  const quadScene = new T.Scene(), quadCamera = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.material.dispose(); quad.frustumCulled = false; quadScene.add(quad);
  const glowMat = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: glowFragment, depthTest: false, depthWrite: false, uniforms: { sceneColor: { value: null }, sceneDepth: { value: null }, texel: { value: new T.Vector2() }, sunUv: { value: new T.Vector2() }, sunVisible: { value: 0 } } });
  const compMat = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: compositeFragment, depthTest: false, depthWrite: false, uniforms: {
    sceneColor: { value: null }, sceneDepth: { value: null }, glow: { value: null }, glowTexel: { value: new T.Vector2() }, sceneTexel: { value: new T.Vector2(1, 1) },
    fogColor: { value: new T.Color() }, sunColor: { value: new T.Color() }, eye: { value: new T.Vector3() }, sunDirection: { value: new T.Vector3(0, 1, 0) }, inverseViewProjection: { value: new T.Matrix4() },
    rain: { value: 0 }, underwater: { value: 0 }, twilight: { value: 0 }, time: { value: 0 }, waterSurfaceY: { value: -1e4 }, sunUp: { value: 1 }, sharpen: { value: 0 } } });
  const copyMat = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 vUv; uniform sampler2D tex; void main(){gl_FragColor=texture2D(tex,vUv);}', depthTest: false, depthWrite: false, uniforms: { tex: { value: null } } });
  const hdr = { type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.LinearSRGBColorSpace, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
  let outRT = null, glowRT = null, size = '', clock = 0; const inv = new T.Matrix4(), sunPoint = new T.Vector3(), view = new T.Vector3();
  const state = { calls: 0 }, passes = !stage.filmLook; // (under the films' look the blocks and the sky have their light, haze and shine already: filmLook.js)
  scene.onAfterRender = (r, _s, camera) => {
    const rt = r.getRenderTarget(); if (!passes || !rt || !rt.depthTexture || rt.samples > 0 || rt.texture.type !== T.HalfFloatType || state.busy) return;
    state.busy = true; state.calls++;
    try {
      const w = rt.width, h = rt.height, key = w + 'x' + h;
      if (key !== size) { outRT?.dispose(); glowRT?.dispose(); outRT = new T.WebGLRenderTarget(w, h, hdr); glowRT = new T.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), hdr); size = key;
        glowMat.uniforms.texel.value.set(1 / w, 1 / h); compMat.uniforms.sceneTexel.value.set(1 / w, 1 / h); compMat.uniforms.glowTexel.value.set(1 / glowRT.width, 1 / glowRT.height); }
      camera.updateMatrixWorld(); inv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
      const sun = sky.sunDirection; sunPoint.copy(camera.position).addScaledVector(sun, 100).project(camera); camera.getWorldDirection(view);
      const g = glowMat.uniforms; g.sceneColor.value = rt.texture; g.sceneDepth.value = rt.depthTexture; g.sunUv.value.set(sunPoint.x * .5 + .5, sunPoint.y * .5 + .5); g.sunVisible.value = sun.y > -.03 && view.dot(sun) > .05 ? 1 : 0;
      const f = compMat.uniforms; f.sceneColor.value = rt.texture; f.sceneDepth.value = rt.depthTexture; f.glow.value = glowRT.texture; f.inverseViewProjection.value.copy(inv); f.eye.value.copy(camera.position);
      f.fogColor.value.copy(scene.fog?.color ?? sky.horizonColor); f.sunColor.value.copy(sunLight?.color ?? new T.Color(1, 1, 1)); f.sunDirection.value.copy(sun); f.twilight.value = sky.uniforms.uTwilight.value; f.time.value = clock;
      f.sunUp.value = Math.max(0, Math.min(1, sun.y * 3));
      const auto = r.autoClear; r.autoClear = false;
      quad.material = glowMat; r.setRenderTarget(glowRT); r.render(quadScene, quadCamera);
      quad.material = compMat; r.setRenderTarget(outRT); r.render(quadScene, quadCamera);
      copyMat.uniforms.tex.value = outRT.texture; quad.material = copyMat; r.setRenderTarget(rt); r.render(quadScene, quadCamera);
      r.autoClear = auto;
    } finally { r.setRenderTarget(rt); state.busy = false; }
  };
  // Fast (Theater's preset drawn straight to the screen, no cine renderer): the film's render of this scene goes into an HDR target with a depth texture instead (as the game's own LightweightShader does),
  // the same two passes run on it (the hook above), and one more pass puts it on the screen with the renderer's tone mapping and colour space. One pass of each a frame.
  const draw = renderer.render.bind(renderer);
  const finalMat = new T.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, uniforms: { tex: { value: null } },
    fragmentShader: ['varying vec2 vUv; uniform sampler2D tex;', 'void main(){gl_FragColor=vec4(texture2D(tex,vUv).rgb,1.0);', '#include <tonemapping_fragment>', '#include <colorspace_fragment>', '}'].join(String.fromCharCode(10)) });
  let fastRT = null, fastSize = '';
  renderer.render = (s, c) => {
    if (s !== scene || renderer.getRenderTarget() || state.busy) return draw(s, c); // (the cine renderer draws the scene into its own target, then a screen quad: neither is this)
    const v = renderer.getDrawingBufferSize(new T.Vector2()), w = Math.max(1, Math.round(v.x)), h = Math.max(1, Math.round(v.y)), key = w + 'x' + h;
    if (key !== fastSize) { fastRT?.dispose(); const depthTexture = new T.DepthTexture(w, h); fastRT = new T.WebGLRenderTarget(w, h, { ...hdr, depthBuffer: true, depthTexture }); fastSize = key; }
    state.fast = (state.fast || 0) + 1;
    renderer.setRenderTarget(fastRT); renderer.clear(); draw(s, c); // (the hook runs the glow and the composite on it, and puts the result back)
    finalMat.uniforms.tex.value = fastRT.texture; quad.material = finalMat; renderer.setRenderTarget(null); renderer.clear(); draw(quadScene, quadCamera);
  };
  return { frame: t => { clock = t; }, state, dispose: () => { renderer.render = draw; scene.onAfterRender = () => {}; outRT?.dispose(); glowRT?.dispose(); fastRT?.dispose(); } };
}

/** The wind the Lightweight Shader switches on in the leaves and the grass (the game's block materials: windStrength), at the film's own clock. */
export function gameWind(stage, strength = 1) {
  const mats = ['opaqueMaterial', 'transparentMaterial', 'cutoutMaterial', 'lightMaterial'].map(k => stage.textures?.[k]).filter(Boolean);
  for (const m of mats) { if (m.userData.windStrength) m.userData.windStrength.value = strength; m.needsUpdate = true; }
  return { frame: t => { for (const m of mats) if (m.userData.animationTime) m.userData.animationTime.value = t; } };
}

/** The game's own animals (src/mobs.js: its models, its skins) standing on the land. list: [{ type: 'sheep'|'cow', x, z, ry }] (film coordinates). */
export function gameAnimals(stage, terrain, list) {
  const mobs = new MobManager(stage.scene, terrain.world, new Proxy({}, { get: () => () => {} }), { spawnDroppedItem() {}, spawnXpOrbs() {}, spawnDeathParticles() {}, spawnBlockBreakParticles() {} });
  mobs.game = { player: { position: new T.Vector3(0, -50, 0) }, difficulty: 'normal', weather: { weatherType: 'clear' }, mechanisms: { isFeatureEnabled: () => false } };
  const out = [];
  for (const a of list) { const mob = mobs.spawnMob(a.type, 0, -50, 0, { isBaby: false, baby: false }); if (!mob) continue;
    mob.mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); if (!mob.mesh.parent) stage.scene.add(mob.mesh);
    mob.mesh.position.set(a.x, terrain.heightAt(a.x, a.z), a.z); mob.mesh.rotation.y = a.ry ?? 0; mob.mesh.updateMatrixWorld(true); out.push(mob); }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
// The game's terrain round each place of a film (film/README.md guideline 15: "every place stands in the game's terrain"). The place's own blocks stay (its
// `keep` rectangles: the story's buildings and the land they stand on); outside them the land is the game's generator in the biome the story names, out to where the
// fog closes, drawn only where a lens of the film can see it (`views`: [{ pos, look, fov }], sampled from every shot), levelled to the film's ground at the keep's edge
// and blending to the game's own land over `blend` metres. The film's own ground planes, ring hills and far land are not drawn (the caller hides them).
//   places: [{ name, biome, box: [x0, z0, x1, z1] the place's blocks (world, inclusive), keep: [[x0, z0, x1, z1], ...] where the film's blocks stay, top: the film's land top block y (3),
//              coastX: the world x the sea begins (the land sinks under it, east of it), skip(x, z): columns the film's own land or sea keeps }]
// -> { groups: { name: Group }, stats }
const NOT_LAND = /LEAVES|LOG|WOOD|SAPLING|FLOWER|GRASS$|FERN|BUSH|VINE|ROOTS|CORAL|KELP|SEAGRASS|MUSHROOM|CACTUS|BAMBOO|SNOW$|TULIP|POPPY|DANDELION|ORCHID|ALLIUM|AZURE|CORNFLOWER|DAISY|LILY|PEONY|ROSE|LILAC|PETALS|DEAD_BUSH|SWEET_BERRY|CHORUS|PICKLE|SPORE|AZALEA/;
export function gameLand(stage, { places, views = [], seed = 1066, blend = 40, fog = overworldFogRange(16).far, margin = 14, aspect = 16 / 9 } = {}) {
  const names = new Map(Object.entries(BLOCKS).map(([k, v]) => [v, k])), landId = new Map();
  const isLand = id => { let r = landId.get(id); if (r === undefined) { const n = names.get(id) ?? ''; r = !!id && !NOT_LAND.test(n) && n !== 'WATER' && n !== 'LAVA' && n !== 'ICE_X'; landId.set(id, r); } return r; };
  const out = { groups: {}, stats: {} }, GROUND_STEP = 2;
  // One land, whoever builds it (2026-12-09; the user, on Broken Blocks episode 2, clip 2: "the floor ... has really bad
  // flicker ... make it a general fix so that there won't be such flickering issue again"). Each place's land used to clear
  // only its OWN keep, so Goldport's land, built beside Qi's in one world, lay over Qi's villa floor at the same y (4.000):
  // two surfaces in one plane, which the depth buffer cannot order (flicker). Now no place's land stands in ANY place's
  // keep; where two places' lands reach the same column it is built once, by the place whose keep is nearest among those
  // whose lenses want that chunk (two terrains never lie one in the other); and wherever the film's own world has a block
  // in the cell of the land's surface (a clip's set built outside any keep) the land gives way to it. The scout's FLICKER
  // finding (film/scripts/scout-shots.mjs) is the net for any other surfaces in one plane.
  const allKeeps = places.flatMap(p => p.keep ?? []);
  const outsideAll = (x, z) => { let d = Infinity; for (const [x0, z0, x1, z1] of allKeeps) d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))); return d; }; // (metres outside every keep: 0 inside one)
  const prep = [];
  for (const P of places) {
    const t0 = performance.now(), { name, biome, box, keep, top = 3 } = P, [bx0, bz0, bx1, bz1] = box;
    const world = new World(seed, biome); world.structures = null; world.water.initChunk = () => {}; // (the generator's water is at rest; nothing here flows)
    if (P.coastBiome) { const land = world.getBiome.bind(world); world.getBiome = (x, z) => (x >= P.coastX ? P.coastBiome : land(x, z)); } // (a coast: the game's own sea, its ocean biome, east of the shore)
    const e = (x, z) => { let d = Infinity; for (const [x0, z0, x1, z1] of keep) d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))); return d; }; // (metres outside the keep: 0 inside)
    // what each lens can see: inside the fog's reach, inside its frame (with a margin), and not behind the film's own blocks (a horizon of the film's blocks, a tangent a bin of 2 degrees, out to the reach)
    const reach = (typeof fog === 'function' ? fog(name) : fog) + margin, relief = P.relief ?? 22, STEP = 3, NS = Math.ceil(reach / STEP), BINS = 180, seenKey = new Set(), aim = [], shotOf = new Map();
    const heightCache = new Map(), filmTop = (x, z) => { let m = 1e9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) m = Math.min(m, filmTop1(x + i * 2, z + j * 2)); return m; }, filmTop1 = (x, z) => // (the least height of a 5 m patch: a wall or a building hides what is behind it, a tree, a lamp or a banner does not)
       { const k = (Math.floor(x) + 4096) * 8192 + Math.floor(z) + 4096, // (one block a cell: a gate's opening is not the height of its post)
       h = heightCache.get(k); if (h !== undefined) return h; let y = 0; try { y = stage.world.getHighestSolidY(Math.floor(x), Math.floor(z)) ?? 0; } catch { y = 0; } if (!(y > 0)) y = 0; heightCache.set(k, y); return y; };
    for (const v of views) {
      const key = [Math.round(v.pos[0] / 5), Math.round(v.pos[1] / 3), Math.round(v.pos[2] / 5), Math.round(Math.atan2(v.look[0] - v.pos[0], v.look[2] - v.pos[2]) / .26), Math.round(v.fov / 8), v.shot ?? ''].join('|'); if (seenKey.has(key)) continue; seenKey.add(key); // (a view is one lens of one shot: what a shot draws is what its own lenses see)
      const [px, py, pz] = v.pos; if (Math.hypot(px - (bx0 + bx1) / 2, pz - (bz0 + bz1) / 2) > reach + Math.max(bx1 - bx0, bz1 - bz0)) continue; // (a lens of another place)
      const dx = v.look[0] - px, dz = v.look[2] - pz, len = Math.hypot(dx, dz), half = Math.atan(Math.tan(v.fov * Math.PI / 360) * aspect) + .17, pitch = Math.atan2(v.look[1] - py, Math.max(len, 1e-3)), halfV = v.fov * Math.PI / 360 + .12;
      const yaw = Math.atan2(dz, dx), DB = .5 * Math.PI / 180, NB = Math.min(Math.ceil(half / DB) + 2, 360), hor = new Float32Array((2 * NB + 1) * NS); // (a horizon of the film's blocks every half degree across the frame)
      if (len > 1e-3) for (let k = -NB; k <= NB; k++) { const ang = yaw + k * DB, ca = Math.cos(ang), sa = Math.sin(ang); let m = -1e9;
        for (let i = 0; i < NS; i++) { const sd = (i + 1) * STEP, h = filmTop(px + ca * sd, pz + sa * sd); if (h > 0) m = Math.max(m, (h + 1 - py) / sd); hor[(k + NB) * NS + i] = m; } }
      // (a lens inside the keep or at its edge looks out through gates, avenues and trees of the film's own blocks that a block-height horizon cannot tell from a wall: it is culled by its frame and distance alone)
      let roofed = false; for (let dxx = -1; dxx <= 1 && !roofed; dxx++) for (let dzz = -1; dzz <= 1 && !roofed; dzz++) for (let yy = Math.ceil(py) + 1; yy < py + 40 && !roofed; yy++) if (stage.world.getVoxel(Math.floor(px) + dxx, yy, Math.floor(pz) + dzz)) roofed = true; // (a lens under a roof or an arch: the blocks overhead are not a wall in its way)
      aim.push({ shot: v.shot, x: px, y: py, z: pz, dx: len > 1e-3 ? dx / len : 0, dz: len > 1e-3 ? dz / len : 1, cosHalf: Math.cos(Math.min(Math.PI, half)), flat: len < 1e-3, noOcc: roofed, pitch, halfV, yaw, DB, NB, hor });
    }
    const seen = (x, z) => { const hit = new Set(); for (const v of aim) { if (hit.has(v.shot ?? -1)) continue; const ox = x - v.x, oz = z - v.z, d = Math.hypot(ox, oz); if (d > reach) continue;
      if (!(v.flat || d < 30 || (ox * v.dx + oz * v.dz) / d >= v.cosHalf)) continue;
      const i = Math.min(NS - 1, Math.max(0, Math.floor(d / STEP) - 1));
      let diff = Math.atan2(oz, ox) - v.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); const k = Math.round(diff / v.DB), occl = (kk) => v.hor[(Math.max(-v.NB, Math.min(v.NB, kk)) + v.NB) * NS + i - 1];
      if (Math.atan2(top + relief - v.y, d) < v.pitch - v.halfV || Math.atan2(top - 4 - v.y, d) > v.pitch + v.halfV) continue; // (above or below the frame)
      if ((top + relief - v.y) / Math.max(d, 1) >= (i > 0 && !v.flat && !v.noOcc ? Math.min(occl(k - 1), occl(k), occl(k + 1)) : -1e9) - .01) hit.add(v.shot ?? -1); } return hit; }; // (the shots whose lens sees the point; the least of three neighbouring half-degrees: a gate's opening beyond its posts is seen)
    const c0x = Math.floor((bx0 - reach) / 16), c1x = Math.floor((bx1 + reach) / 16), c0z = Math.floor((bz0 - reach) / 16), c1z = Math.floor((bz1 + reach) / 16);
    const wanted = [];
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) {
      const x = cx * 16 + 8, z = cz * 16 + 8; if (P.skip?.(x, z)) continue;
      let inside = true; for (let k = 0; k < 4 && inside; k++) { const px = cx * 16 + (k & 1) * 15, pz = cz * 16 + (k >> 1) * 15; if (outsideAll(px, pz) > 0) inside = false; } // (a chunk wholly inside a keep: the film's blocks are there)
      if (inside) continue;
      const hit = seen(x, z); for (const [ox, oz] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, -6], [0, 6], [-6, 0], [6, 0]]) for (const k of seen(x + ox, z + oz)) hit.add(k); // (a chunk is wanted by the shots that see any part of it: its middle may be behind a wall that its corner is not)
      if (hit.size) { wanted.push([cx, cz]); shotOf.set(cx + '|' + cz, hit); }
    }
    (out.aims ??= {})[name] = aim.map(a => [a.shot, +a.x.toFixed(1), +a.y.toFixed(1), +a.z.toFixed(1), a.noOcc ? 1 : 0, +(a.pitch * 57.3).toFixed(0), +(a.dx).toFixed(2), +(a.dz).toFixed(2)]);
    const tv = performance.now() - t0;
    prep.push({ P, t0, name, biome, keep, top, world, e, wanted, shotOf, tv });
  }
  // the column's builder: of the places whose lenses want its chunk, the one whose keep is nearest (the first on a tie)
  const ownerOf = (x, z) => { const key = Math.floor(x / 16) + '|' + Math.floor(z / 16); let best = null, bd = Infinity; for (const Q of prep) { if (!Q.shotOf.has(key)) continue; const d = Q.e(x, z); if (d < bd) { bd = d; best = Q; } } return best; };
  for (const Q of prep) {
    const { P, t0, name, biome, keep, top, world, e, wanted, shotOf, tv } = Q;
    if (!wanted.length) { out.stats[name] = { chunks: 0 }; continue; }
    // the film's ground level in the generator's: the median of the game's land round the keep, a little outside the blend
    const heights = [], sample = [];
    const top_ = (x, z) => { for (let y = world.getHighestSolidY(x, z); y > 2; y--) if (isLand(world.getVoxel(x, y, z))) return y; return 2; };
    if (!P.coastBiome) for (const [cx, cz] of wanted) if (e(cx * 16 + 8, cz * 16 + 8) > blend && e(cx * 16 + 8, cz * 16 + 8) < blend + 70) sample.push([cx, cz]);
    if (!P.coastBiome && sample.length < 6) { const [x0, z0, x1, z1] = keep[0]; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; sample.push([Math.floor(((x0 + x1) / 2 + Math.cos(a) * ((x1 - x0) / 2 + blend + 20)) / 16), Math.floor(((z0 + z1) / 2 + Math.sin(a) * ((z1 - z0) / 2 + blend + 20)) / 16)]); } }
    for (const [cx, cz] of sample.slice(0, 40)) { world.getOrCreateChunk(cx, cz); heights.push(top_(cx * 16 + 8, cz * 16 + 8)); }
    heights.sort((a, b) => a - b); const base = P.coastBiome ? world.seaLevel : heights[heights.length >> 1], dy = top - base; // (a coast: the land's top block at the sea's own level, as the film's quay stands at its sea)
    for (const [cx, cz] of wanted) world.getOrCreateChunk(cx, cz);
    const t1 = performance.now(), setv = (x, y, z, id) => world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel(((x % 16) + 16) % 16, y, ((z % 16) + 16) % 16, id);
    // the land is only looked at from above: the game's caves under it are filled (stone from 1 to three blocks under the surface), so a chunk draws its skin and not the
    // faces of every cave and overhang below it (they were three quarters of the land's triangles: 3-4 million a clip, 5-8 ms a Fast frame; a shot draws what it sees, and a cave is not seen)
    let filled = 0;
    for (const [cx, cz] of wanted) { const ch = world.getChunk(cx, cz); if (!ch) continue; for (let lx = 0; lx < 16; lx++) for (let lz = 0; lz < 16; lz++) { const t = (P.fillUnder === 'land' ? top_ : (wx, wz) => world.getHighestSolidY(wx, wz))(cx * 16 + lx, cz * 16 + lz) - 3; for (let y = 1; y < t; y++) if (!ch.getVoxel(lx, y, lz)) { ch.setVoxel(lx, y, lz, BLOCKS.STONE); filled++; } } } // (a place's fillUnder: 'land', Broken Blocks episode 5, opt-in: the highest solid block is a tree's crown, and the fill under it stood every tree on a pillar of stone)
    let leveled = 0;
    for (const [cx, cz] of wanted) for (let lx = 0; lx < 16; lx++) for (let lz = 0; lz < 16; lz++) {
      const x = cx * 16 + lx, z = cz * 16 + lz, d = e(x, z);
      if (d <= 0 || P.skip?.(x, z) || outsideAll(x, z) <= 0 || ownerOf(x, z) !== Q) { for (let y = 0; y < 120; y++) if (world.getVoxel(x, y, z)) setv(x, y, z, 0); continue; } // the film's own blocks stand here (any place's keep), or another place's land is built here
      if (d >= blend && !P.coastX) continue;
      const old = top_(x, z), surf = world.getVoxel(x, old, z), sub = world.getVoxel(x, old - 1, z) || surf;
      let want = d >= blend ? old : base + (old - base) * (d / blend) ** 2 * (3 - 2 * d / blend);
      if (P.coastX != null) want += (Math.min(old, base - 3) - want) * smooth(P.coastX - 70, P.coastX - 4, x);
      want = Math.round(want); if (want === old) continue; leveled++;
      for (let y = Math.max(old, want) + 1; y < 120; y++) setv(x, y, z, 0);
      if (want < old) { for (let y = want + 1; y <= old; y++) setv(x, y, z, 0); setv(x, want, z, surf); }
      else for (let y = old + 1; y <= want; y++) setv(x, y, z, y === want ? surf : sub);
    }
    // the film's own blocks outside every keep (a clip's set): where one stands in the cell of the land's surface, the land gives way from that cell up (two faces in
    // one plane flicker) and keeps its ground under it
    let yielded = 0;
    for (const [cx, cz] of wanted) for (let lx = 0; lx < 16; lx++) for (let lz = 0; lz < 16; lz++) {
      const x = cx * 16 + lx, z = cz * 16 + lz; if (!(world.getHighestSolidY(x, z) > 0)) continue;
      const s = top_(x, z); let film = 0; try { film = stage.world.getVoxel(x, s + dy, z); } catch { film = 0; }
      if (!film) continue;
      for (let y = s; y < 120; y++) if (world.getVoxel(x, y, z)) setv(x, y, z, 0);
      yielded++;
    }
    const t2 = performance.now(), group = new T.Group(); group.name = `the game's terrain of ${name}`; group.position.set(0, dy, 0); stage.scene.add(group);
    const { chunkMeshes, water } = meshWorld({ world, textures: stage.textures, scene: group }, { lights: false, water: true });
    // the undersides of the land (the floor of the world under every column, one face a column) are never seen: dropped from the chunk meshes before they are merged
    let dropped = 0;
    for (const meshes of chunkMeshes.values()) for (const m of meshes) { const g = m.geometry, ix = g.index; if (!ix || m.material === water) continue; const nor = g.attributes.normal, pos = g.attributes.position, arr = ix.array, keepIx = [];
      for (let k = 0; k < arr.length; k += 3) { const a0 = arr[k], a1 = arr[k + 1], a2 = arr[k + 2]; if (nor.getY(a0) < -.9 && pos.getY(a0) < world.seaLevel - 2 && pos.getY(a1) < world.seaLevel - 2 && pos.getY(a2) < world.seaLevel - 2) { dropped++; continue; } keepIx.push(a0, a1, a2); }
      if (keepIx.length < arr.length) g.setIndex(keepIx); }
    const merged = mergeLand({ scene: group }, chunkMeshes);
    const cells = new Map(); let waters = 0;
    for (const m of [...group.children]) { if (!m.isMesh || m.material !== water) continue; waters++; m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()), key = `${Math.floor(c.x / 64)}|${Math.floor(c.z / 64)}`; (cells.get(key) ?? cells.set(key, []).get(key)).push(m); }
    for (const list of cells.values()) { if (list.length < 2) continue; const mesh = new T.Mesh(mergeGeometries(list.map(m => m.geometry), false), water); mesh.receiveShadow = true; mesh.renderOrder = list[0].renderOrder; mesh.name = 'water (merged chunks)'; group.add(mesh); for (const m of list) { m.removeFromParent(); m.geometry.dispose(); } }
    const lit = typeof location !== 'undefined' && new URLSearchParams(location.search).get('landshadow') !== '0'; // (the land takes the sun's shadow; ?landshadow=0 is the A/B for its cost: about half a millisecond a frame)
    group.traverse(o => { if (o.isMesh) { o.castShadow = false; if (!lit) o.receiveShadow = false; } }); // (the land round a place casts no shadow into the city: the shadow maps would draw it again each, and the sun is high)
    if (stage.filmWater) group.traverse(o => { if (o.isMesh && o.material === water) o.material = stage.filmWater; }); // (the film's one water: a clip that tints it for a place tints this too)
    // which shots draw which mesh: the union of the shots that see any chunk it covers (the director shows a shot only its own; a free camera shows all)
    let tagged = 0;
    group.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, set = new Set(); let any = false;
      for (let cx = Math.floor(b.min.x / 16); cx <= Math.floor((b.max.x - 1e-3) / 16); cx++) for (let cz = Math.floor(b.min.z / 16); cz <= Math.floor((b.max.z - 1e-3) / 16); cz++) { const h = shotOf.get(cx + '|' + cz); if (h) for (const k of h) { set.add(k); any = true; } }
      if (any && !set.has(-1)) { o.userData.shotSet = set; tagged++; } });
    const t3 = performance.now();
    out.groups[name] = group; out.stats[name] = { biome, chunks: wanted.length, viewsMs: Math.round(tv), base, dy, leveled, yielded, filled, dropped, generateMs: Math.round(t1 - t0), levelMs: Math.round(t2 - t1), meshMs: Math.round(t3 - t2), merged, waters, shotMeshes: tagged };
  }
  return out;
}

/**
 * The game's look for a whole clip, in one call (film/README.md guideline 15). After it:
 *  - the sky is the game's `Sky`, aimed every render at the sun the scene's light has (stage.lightSun, set by K.applyLight, else the stage's sun light; or opts.sunDirection(t));
 *  - the fog is the game's (`overworldFogRange(renderDistance)`), in the colour the game gives it, set as every render starts (after the look rig's haze), so the haze of a shot's look reaches only the figures, not the land; a shot whose look has `haze: { ..., terrain: true }` keeps its haze as the fog and the land's far ridges take it (opt-in);
 *  - the game's glow and composite passes run on the picture, in Cinema and in Fast (gameShader);
 *  - the film's own sky sphere, the look rig's sky, the box clouds and the painted far ranges (stage.sky, 'look-sky', stage.clouds, stage.mountains with the ring hills in it) are not drawn.
 *  The place's own ground, sea and blocks are as they were: the fog is what stands in for the distance.
 * opts: renderDistance (chunks, 16), wind (the leaves' and grass's sway, 0 = off), far (the camera's far plane, at least 700), sunDirection (t => Vector3 | null).
 * Returns { sky, shader, wind } for a clip that wants to reach them.
 */
export function gameLook(stage, { renderDistance: rdOpt = 16, wind = 0, far = 700, sunDirection = null, land = stage.landPlan ?? null } = {}) {
  const { scene, camera } = stage, sky = gameSky(scene), rdOf = place => (typeof rdOpt === 'object' ? (rdOpt[place] ?? rdOpt.default ?? 16) : rdOpt); // (renderDistance: chunks, or { place: chunks, default: chunks }: the fog and the land's reach follow the place the scene is in)
  if (camera.far < far) { camera.far = far; camera.updateProjectionMatrix(); }
  const ours = stage.filmLook?.takeSky(sky) ?? null; if (ours) sky.filmHorizon = ours.horizon;
  const shader = gameShader(stage, sky, { sunLight: stage.sun }), windy = wind > 0 ? gameWind(stage, wind) : null;
  let clock = 0; const before = stage.onFrame;
  stage.onFrame = (t, shot, cam) => { before?.(t, shot, cam); clock = t; shader.frame(t); windy?.frame(t); ours?.setTime(t);
    if (landMeshes.length) { // the land a shot's lenses see is drawn, the rest is not: the shot's own lens (a free camera, 3D Orbit, shows all)
      const k = shot ? shotIdx.get(`${shot.name}@${shot.at}`) : undefined, p = cam?.pos, own = k !== undefined && p && shotPos[k].some(q => Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y) + Math.abs(q[2] - p.z) < 14);
      for (const m of landMeshes) m.visible = !own || m.userData.shotSet.has(k); } }; // (a look rig made later chains this one)
  const dir = new T.Vector3();
  scene.onBeforeRender = () => {
    for (const o of [stage.sky, stage.mountains, stage.clouds, scene.getObjectByName('look-sky')]) if (o) o.visible = false;
    const given = sunDirection?.(clock), L = stage.lightSun;
    if (given) dir.copy(given); else if (L) dir.set(L[0], L[1], L[2]); else dir.copy(stage.sun.position).sub(stage.sun.target.position);
    aimSky(sky, dir.normalize(), clock); if (!scene.userData.keepLookFog) gameFog(scene, sky, rdOf(stage.lightPlace)); // (a shot whose look says haze.terrain: true keeps its own haze as the fog: cineLook.js)
  };
  // the land: a clip that built its world with a land plan (broken-blocks K.buildWorld({ gameLand: true })) gets the game's terrain round each place, drawn where the film's shots look
  let landed = null, landMeshes = [], shotIdx = null, shotPos = [];
  if (land) {
    const hide = o => { if (o) o.visible = false; };
    scene.traverse(o => { if (/^(the ground of|the hills of|far range)/.test(o.name) || (/^the sea of/.test(o.name) && !land.keepSea)) hide(o); });
    for (const h of Object.values(stage.horizons ?? {})) { hide(h.ground); for (const r of h.rings ?? []) hide(r); if (!land.keepSea) hide(h.sea); }
    hide(stage.groundPlane);
    stage.onShots = ({ shots, poseFrame }) => {
      const views = [], T3 = T.Vector3; // (each lens is posed as the film draws it, poseFrame: a lens that follows an actor is where the actor is then)
      shots.forEach((sh, si) => { const n = Math.max(3, Math.ceil((sh.end - sh.at) / (land.step ?? .5)));
        for (let i = 0; i <= n; i++) { const t = sh.at + (sh.end - sh.at) * i / n; let c; try { c = poseFrame ? poseFrame(t, sh) : sh.cam(t, i / n); } catch { c = null; } if (c?.pos && c.look) views.push({ pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov ?? 40, shot: si }); } });
      const shotKey = sh => `${sh.name}@${sh.at}`; shotIdx = new Map(shots.map((sh, i) => [shotKey(sh), i])); shotPos = shots.map((_, i) => views.filter(v => v.shot === i).map(v => v.pos));
      landed = gameLand(stage, { places: land.places, views, blend: land.blend, fog: place => overworldFogRange(rdOf(place)).far });
      console.info('the game land', JSON.stringify(landed.stats));
      stage.landStats = landed.stats; stage.landAims = landed.aims; landMeshes = []; for (const g of Object.values(landed.groups)) g.traverse(o => { if (o.isMesh && o.userData.shotSet) landMeshes.push(o); });
    };
  }
  return { sky, shader, wind: windy, get land() { return landed; } };
}
