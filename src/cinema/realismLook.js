// The game's new look on a film's structure page: the Daylight Shader (src/shaders/opus) with the Fable 128x textures, beside
// the look the films have today (the user, 2026-12-22: "re-make episode 2 structure.html so that I can switch between current
// setting and the Opus shader + Fable 128x texture pack setting so that I can see the difference").
// The same blocks are drawn: a second scene holds the page's own geometry under the game's terrain materials, its sky, sun and
// lamps, so nothing of the page's first scene is touched. The renderer is shared; what this look sets on it is put back.
// The pack is inside the page (film/scripts/build-inspectors.mjs --look=<folder>), with its relief and its wide patterns.
import * as T from 'three';
import { createShader } from '../shaders/opus/index.js';
import { PackMaterials } from '../shaders/showcase/packMaterial.js';
import { Sky } from '../sky.js';
import { BlockLighting, createEnvironmentLight } from '../lighting.js';
import { markOverWater, markWater } from '../waterPass.js';
import { repaint } from './filmLook.js';

export const LOOK_PACK = 'fable-128';
const HEIGHT = 64, LAYER = 256; // a chunk's blocks lie layer on layer, 16 x 16 each

/** How far the sun's map and the block light must reach for a box [x0, z0, x1, z1], in blocks. */
export function reachOf([x0, z0, x1, z1], margin = 12) {
  const x = x1 - x0 + margin * 2, z = z1 - z0 + margin * 2;
  return { reach: Math.min(180, Math.max(36, Math.ceil(Math.hypot(x, z) / 2))), voxels: Math.min(256, Math.max(96, Math.ceil(Math.max(x, z) / 16) * 16)) };
}
/** The world as the light sees it under the page's cut: no block above `top`, so that an opened hall is lit through its open roof. */
export function cutWorld(world, top) {
  const y = Math.max(0, Math.ceil(top)), chunks = new Map();
  for (const [k, c] of world.chunks) { let voxels = c.voxels; if (y < HEIGHT) { voxels = voxels.slice(); voxels.fill(0, y * LAYER); } chunks.set(k, { voxels, weatherRevision: c.weatherRevision, waterMesh: null }); }
  return { chunks };
}

/** The numbers, colours and vectors of a table of uniforms, as calls that put them back. The arrays stay: three.js ties a
 *  material to its scene's lights by them, once, and a table with the old ones back in it stops the frame. */
export function heldUniforms(table) {
  return Object.values(table).flatMap(u => {
    const v = u.value; if (typeof v === 'number' || typeof v === 'boolean') return [() => { u.value = v; }];
    if (!(v?.isColor || v?.isVector2 || v?.isVector3 || v?.isVector4)) return []; const kept = v.clone(); return [() => { v.copy(kept); }];
  });
}

/**
 * The lamps a set hangs as props (a torch on a pillar, a lamp over a table: a PointLight each, whatever strength the clips
 * give it), as the game's own records of lamp blocks, by chunk: this look lights a room by its lamp blocks, and a hall whose
 * torches are props stood black. Nothing is added that the set does not have. taken: the lamp blocks there are already.
 */
export function hungLamps(root, taken = []) {
  const out = new Map(), at = new T.Vector3(), all = taken.map(s => s.position);
  root.updateMatrixWorld(true); root.traverse(o => {
    if (!o.isPointLight) return; o.getWorldPosition(at); if (all.some(p => p.distanceToSquared(at) < 2.25)) return;
    const position = at.clone(), key = `${Math.floor(at.x / 16)},${Math.floor(at.z / 16)}`; all.push(position);
    if (!out.has(key)) out.set(key, []); out.get(key).push({ position, color: o.color.getHex(), level: o.distance > 0 ? Math.max(8, Math.min(15, Math.round(o.distance * .85))) : 14 });
  }); return out;
}

/**
 * @param {{ stage: object, meshed: object, camera: T.Camera, cut: T.Plane, sun: T.Vector3 }} page  `sun`: where the page's sun stands
 * @returns {Promise<{ enter(), leave(), focus(box, y), recut(), setQuality(q), render(dt), shader }>}
 */
export async function createRealismLook({ stage, meshed, camera, cut, sun }, { info, textures: packTextures }, progress = () => {}) {
  const { renderer, textures, world } = stage, scene = new T.Scene(), was = {}; textures.renderer ??= renderer;
  scene.background = new T.Color(0xb4d4e8); scene.fog = new T.Fog(0xb4d4e8, 1e4, 2e4); // the page shows places whole: no edge of the world
  const sky = new Sky(scene), ambientLight = createEnvironmentLight(), sunLight = new T.DirectionalLight(0xfffaed, .85), moonLight = new T.DirectionalLight(0x9db9ee, 0), blockLighting = new BlockLighting(scene);
  sky.setTime(4500); sky.sunDirection.copy(sun).normalize(); // the page's own sun, so that both looks are lit from one side
  sunLight.castShadow = true; scene.add(ambientLight, sunLight, sunLight.target, moonLight);
  const weather = { rainIntensity: 0, flashIntensity: 0, enhanced: false }, own = [textures.opaqueMaterial, textures.transparentMaterial, textures.cutoutMaterial, textures.lightMaterial];
  const game = { scene, camera, renderer, sky, sunLight, ambientLight, moonLight, blockLighting, textures, weather, world: cutWorld(world, HEIGHT), isUnderwater: false, underwaterSurfaceY: null, renderDistance: 64, shaderFocus: { point: new T.Vector3(), reach: 60, voxels: 96, sun: 4096, sunHz: 2 } };

  // the page's geometry again, under the game's materials; what the page hides is hidden here
  const pairs = [], water = [], blocks = new Map();
  for (const [ck, meshes] of meshed.chunkMeshes) {
    const [cx, cz] = ck.split(',').map(Number);
    for (const m of meshes) {
      const light = Boolean(m.geometry.userData.sources), clear = !light && m.geometry.groups.length > 0;
      const mesh = new T.Mesh(m.geometry, light ? textures.lightMaterial : clear ? textures.transparentMaterials : textures.opaqueMaterial); mesh.receiveShadow = mesh.castShadow = true;
      if (light) { mesh.castShadow = false; blocks.set(ck, [...(blocks.get(ck) ?? []), ...m.geometry.userData.sources]); }
      if (clear) { markOverWater(mesh); mesh.renderOrder = 2; }
      scene.add(mesh); pairs.push([m, mesh]);
    }
  }
  // a thing a film stands in a place that is not of blocks (stakes): stage.standing, drawn here too
  for (const m of stage.standing ?? []) { const mesh = new T.Mesh(m.geometry, m.material); mesh.matrixAutoUpdate = false; m.updateWorldMatrix(true, false); mesh.matrix.copy(m.matrixWorld); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); }
  for (const [ck, lamps] of hungLamps(stage.scene, [...blocks.values()].flat())) blocks.set(ck, [...(blocks.get(ck) ?? []), ...lamps]);
  for (const [ck, lamps] of blocks) blockLighting.setChunk(...ck.split(',').map(Number), lamps);
  if (meshed.water) stage.scene.traverse(o => { if (o.isMesh && o.material === meshed.water) water.push(o); });
  const waterOf = new Map(water.map(o => { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, mesh = markWater(new T.Mesh(o.geometry, textures.waterMaterial)); mesh.renderOrder = 1; mesh.receiveShadow = true; scene.add(mesh); return [`${Math.floor((b.min.x + b.max.x) / 32)},${Math.floor((b.min.z + b.max.z) / 32)}`, mesh]; }));
  const wet = () => { for (const [k, m] of waterOf) { const c = game.world.chunks.get(k); if (c) c.waterMesh = m; } }; wet();
  // the cut, in the sun's shadows too
  for (const m of own) { m.clippingPlanes = [cut]; m.clipShadows = true; }

  const pack = new PackMaterials(textures, renderer); const { addPack, loadPack } = await import('../shaders/showcase/packLoader.js'); /* (its worker is Vite's: not for Node) */ addPack(LOOK_PACK, info, packTextures);
  pack.setPack(repaint(await loadPack(LOOK_PACK, info.textures.map(n => `${n}.png`), renderer, progress), textures.repainted));
  const memory = new Map(), shader = createShader(game, { quality: 'medium', storage: { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) } });

  const api = {
    shader, game, on: false, waterDrawn: water.length,
    enter() {
      if (api.on) return; api.on = true; const w = textures.waterMaterial;
      Object.assign(was, { tone: renderer.toneMapping, clear: renderer.autoClear, type: renderer.shadowMap.type, before: w && Object.hasOwn(w, 'onBeforeRender') ? w.onBeforeRender : null, uniforms: w ? heldUniforms(w.uniforms) : [] });
      if (was.before) delete w.onBeforeRender; // a film's own water reads the first scene's sun
      renderer.toneMapping = T.NoToneMapping; renderer.autoClear = false; renderer.shadowMap.type = T.PCFShadowMap;
      shader.setEnabled(true, false);
    },
    leave() {
      if (!api.on) return; api.on = false; shader.setEnabled(false, false); const w = textures.waterMaterial;
      if (was.before) w.onBeforeRender = was.before;
      for (const put of was.uniforms) put();
      renderer.toneMapping = was.tone; renderer.autoClear = was.clear; renderer.shadowMap.type = was.type; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(null);
    },
    /** The place shown: the shadows and the block light are laid round it. */
    focus(box, y) { game.shaderFocus.point.set((box[0] + box[2]) / 2, y, (box[1] + box[3]) / 2); Object.assign(game.shaderFocus, reachOf(box)); sunLight.shadow.needsUpdate = true; },
    recut() { game.world = cutWorld(world, Math.min(HEIGHT, cut.constant)); wet(); sunLight.shadow.needsUpdate = true; },
    setQuality(q) { shader.setQuality(q); },
    /** The haze and the clouds' shadows: laid for a player's eye, they veil or darken a whole place seen from afar. */
    setAir(on) { shader.setFeature('haze', on); shader.setFeature('clouds', on); },
    render(dt) {
      for (const [m, mine] of pairs) mine.visible = m.visible; for (const [k, m] of waterOf) m.visible = meshed.chunkMeshes.get(k)?.some(x => x.visible) ?? true;
      sky.update(dt, camera, weather, false); blockLighting.update(dt, game.shaderFocus.point); textures.update(dt, sunLight, scene.background, scene.fog);
      shader.render(dt);
    },
  };
  api.setAir(false); return api;
}
