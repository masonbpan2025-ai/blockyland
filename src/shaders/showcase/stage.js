// One picture of the showcase: a canvas with its own renderer, the game's sky, lights, water and weather, a scene's world,
// one pack and one shader. A comparison is two stages told the same time and the same camera, so nothing one shader sets
// can reach the other side. The frame follows the game's own order (src/main.js updateDayNightCycle).
import * as THREE from 'three';
import { TextureManager } from '../../textures.js';
import { ChunkMesher } from '../../mesher.js';
import { Sky } from '../../sky.js';
import { WeatherManager } from '../../weather.js';
import { BlockLighting, configureSunShadows, followSun, createEnvironmentLight, updateOutdoorLighting } from '../../lighting.js';
import { snowDaylightStrength } from '../../snowShading.js';
import { overworldFogRange } from '../../atmosphere.js';
import { markOverWater, markWater } from '../../waterPass.js';
import { LightweightShader } from '../../lightweightShader.js';
import { BLOCKS, BLOCK_DEFS } from '../../blocks.js';
import { UNDERWATER_FOG_COLOR } from '../../waterRules.js';
import { buildScene, sceneById, clockOf, seeded } from './scenes.js';
import { PackMaterials } from './packMaterial.js';
import { loadPack } from './packLoader.js';

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const silent = new Proxy({}, { get: () => () => {} });

// Worlds are built and meshed once and shared by both sides (geometry may be drawn by several renderers).
const worlds = new Map();
async function sceneWorld(id, textures, progress) {
  if (!worlds.has(id)) worlds.set(id, (async () => {
    const world = buildScene(sceneById(id)), mesher = new ChunkMesher(textures), geometry = [], names = new Set(), grid = textures.atlasGridSize, tileAt = new Map();
    for (const [name, t] of Object.entries(textures.tileCoords)) tileAt.set(t.row * grid + t.col, name);
    const chunks = [...world.chunks.values()]; let n = 0, at = performance.now();
    for (const chunk of chunks) {
      const geos = mesher.meshChunk(chunk, world); geometry.push([chunk, geos]); chunk.meshedOnce = true; n++;
      for (const g of [geos.opaqueGeo, geos.transparentGeo, geos.lightGeo]) if (g) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) names.add(Math.floor((1 - uv.getY(i)) * grid) * grid + Math.floor(uv.getX(i) * grid)); }
      if (performance.now() - at > 30) { progress(n / chunks.length); await new Promise(r => setTimeout(r)); at = performance.now(); }
    }
    return { world, geometry, tiles: [...names].map(k => tileAt.get(k)).filter(Boolean) };
  })());
  return worlds.get(id);
}

export class Stage {
  /** @param {HTMLCanvasElement} canvas  @param {Record<string, {title: string, create: Function}>} shaders  the built-in ones by tag */
  constructor(canvas, shaders) {
    this.canvas = canvas; this.makers = shaders; this.shaders = new Map(); this.shaderTag = 'none'; this.packKey = 'game'; this.time = 0;
    const renderer = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.debug.checkShaderErrors = true;
    const scene = this.scene = new THREE.Scene(); scene.background = new THREE.Color(0xb4d4e8); scene.fog = new THREE.Fog(0xb4d4e8, 60, 80);
    this.camera = new THREE.PerspectiveCamera(65, 16 / 9, .1, 1000);
    this.ambientLight = createEnvironmentLight(); scene.add(this.ambientLight);
    this.sunLight = new THREE.DirectionalLight(0xfffaed, .85); scene.add(this.sunLight); configureSunShadows(this.sunLight, scene);
    this.blockLighting = new BlockLighting(scene); this.sky = new Sky(scene);
    this.moonLight = new THREE.DirectionalLight(0x9db9ee, 0); scene.add(this.moonLight);
    this.group = null;
    const gl = renderer.getContext(); this.timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.queries = []; this.gpu = [];
    const info = gl.getExtension('WEBGL_debug_renderer_info'); this.gpuName = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'not told by this browser';
  }
  async init() {
    this.textures = new TextureManager(); await this.textures.init(); this.textures.renderer = this.renderer;
    this.pack = new PackMaterials(this.textures, this.renderer);
    // one seeded chance for rain and drifting leaves, wound back by restart(); the weather's own dice for snow settling and lightning never fall
    let roll = seeded(1); this.reseed = () => { roll = seeded(1); };
    this.weather = new WeatherManager(this.scene, silent, { random: () => .999999, particleRandom: () => roll() });
    this.game = { scene: this.scene, camera: this.camera, renderer: this.renderer, sky: this.sky, sunLight: this.sunLight, ambientLight: this.ambientLight, moonLight: this.moonLight, blockLighting: this.blockLighting, textures: this.textures, weather: this.weather, world: null, isUnderwater: false, underwaterSurfaceY: null, renderDistance: 5, gamerules: { doWeatherCycle: false } };
    this.weather.game = this.game;
    this.plain = new LightweightShader(this.game, { storage: memory() }); // switched off it draws the game without a shader; switched on it is the game's shader today
    this.plain.setRenderScale(1);
    return this;
  }
  get shader() { return this.shaderTag === 'none' || this.shaderTag === 'lightweight' ? this.plain : this.shaders.get(this.shaderTag); }
  /** One shader on, whatever was on before switched off first. */
  setShader(tag, { quality = 'medium' } = {}) {
    if (tag !== 'none' && tag !== 'lightweight' && !this.makers[tag]) throw new Error(`no shader "${tag}" in this page`);
    if (tag !== this.shaderTag) {
      if (this.shaderTag !== 'none') this.shader.setEnabled(false, false);
      this.shaderTag = tag;
      if (!this.shader) { const s = this.makers[tag].create(this.game, { storage: memory(), quality }); s.setRenderScale(this.scale ?? 1); this.shaders.set(tag, s); }
      if (tag !== 'none') this.shader.setEnabled(true, false);
    }
    if (tag !== 'none' && this.shader.setQuality && this.shader.quality !== quality) this.shader.setQuality(quality);
    this.gpu.length = 0;
  }
  setRenderScale(n) { this.scale = n; for (const s of [this.plain, ...this.shaders.values()]) s.setRenderScale(n); }
  get features() { return this.shaderTag === 'none' ? [] : this.shader.features ?? []; }
  setFeature(id, on) { this.shader.setFeature?.(id, on); this.gpu.length = 0; }
  /** Show a scene (`id`) with a pack ('game' = the game's own textures). */
  async show(id, packKey, progress = () => {}) {
    const ticket = this.ticket = {}; const built = await sceneWorld(id, this.textures, f => progress('world', f));
    const pack = packKey === 'game' ? null : await loadPack(packKey, built.tiles, this.renderer, f => progress('pack', f));
    if (ticket !== this.ticket) return false;
    if (this.sceneId !== id) this.#place(id, built);
    if (this.pack.pack !== pack) this.#wear(pack);
    this.packKey = packKey; this.gpu.length = 0; return true;
  }
  #wear(pack) { this.pack.setPack(pack); for (const s of this.shaders.values()) s.materialsChanged?.(); }
  /** Gives a pack's memory back while this side is not shown. */
  dropPack() { this.ticket = null; if (this.pack?.pack) this.#wear(null); this.packKey = null; }
  #place(id, { world, geometry }) {
    this.sceneId = id; const s = sceneById(id), t = this.textures;
    this.group?.removeFromParent(); this.blockLighting.chunks.clear(); this.blockLighting.dirty = true;
    const group = this.group = new THREE.Group(); group.matrixAutoUpdate = false;
    for (const [chunk, geos] of geometry) {
      const add = (g, material, water) => { if (!g) return null; const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = !water; group.add(m); return m; };
      this.blockLighting.setChunk(chunk.cx, chunk.cz, geos.lightGeo?.userData.sources || []);
      const light = add(geos.lightGeo, t.lightMaterial); if (light) light.customDistanceMaterial = t.lightDistanceMaterial;
      add(geos.opaqueGeo, t.opaqueMaterial);
      const water = add(geos.waterGeo, t.waterMaterial, true); if (water) { markWater(water); water.renderOrder = 1; } chunk.waterMesh = water;
      const clear = add(geos.transparentGeo, t.transparentMaterials); if (clear) { markOverWater(clear); clear.renderOrder = 2; }
    }
    this.scene.add(group); this.game.world = world; this.game.renderDistance = s.far; this.weather.columns.clear(); this.weather.ambientParticles.clear();
    this.camera.fov = s.fov; this.camera.updateProjectionMatrix(); this.renderer.shadowMap.needsUpdate = true;
  }
  setSize(w, h) { if (this.canvas.width !== w || this.canvas.height !== h) this.renderer.setSize(w, h, false); const a = w / h; if (this.camera.aspect !== a) { this.camera.aspect = a; this.camera.updateProjectionMatrix(); } }
  /** The same moment on every stage: clocks wound to `time` seconds, rain already falling where it falls. */
  restart(time, weather) {
    this.time = time; this.reseed(); const w = this.weather, t = this.textures;
    this.sky.uniforms.uTime.value = t.waterUniforms.uTime.value = time;
    for (const m of [t.opaqueMaterial, t.transparentMaterial, t.cutoutMaterial, t.lightMaterial]) m.userData.animationTime.value = time;
    w.windTime = time; w.ambientParticles.clear(); w.ambientParticles.time = 0; w.ambientParticles.emission = 0; w.setWeather(weather, 1e6); w.rainIntensity = weather === 'clear' ? 0 : 1;
    for (let i = 0; i < w.rainCount; i++) w.resetParticle(i, false);
    this.blockLighting.elapsed = 1; this.gpu.length = 0;
  }
  /** One frame: `view` = [x, y, z, lookX, lookY, lookZ], `hour` 0-24, `weather` 'clear' or 'rain'. */
  frame(dt, view, hour, weather) {
    const { camera, sky, scene, sunLight, ambientLight, moonLight, textures, game } = this, w = this.weather;
    this.time += dt; camera.position.set(view[0], view[1], view[2]); camera.lookAt(view[3], view[4], view[5]); camera.updateMatrixWorld();
    if (w.weatherType !== weather) w.setWeather(weather, 1e6);
    sky.setTime(clockOf(hour)); followSun(sunLight, sky.sunDirection, camera.position); sunLight.updateMatrixWorld(); sunLight.target.updateMatrixWorld(); moonLight.position.copy(sky.sunDirection).multiplyScalar(-100);
    const on = this.shaderTag !== 'none';
    updateOutdoorLighting(ambientLight, sunLight, moonLight, sky, on, w.rainIntensity);
    textures.setSnowDaylight(snowDaylightStrength(sky.sunDirection.y, w.rainIntensity));
    const fog = overworldFogRange(game.renderDistance); scene.background.copy(sky.horizonColor); scene.fog.color.copy(sky.horizonColor); scene.fog.near = fog.near; scene.fog.far = fog.far;
    const at = game.world?.getVoxel(Math.floor(view[0]), Math.floor(view[1]), Math.floor(view[2])); this.#under(at === BLOCKS.WATER || BLOCK_DEFS[at]?.waterPlant, view);
    w.update(dt, camera.position, ambientLight, sunLight, scene.fog, scene.background);
    sky.update(dt, camera, w, game.isUnderwater);
    this.blockLighting.update(dt, camera.position); textures.update(dt, sunLight, scene.background, scene.fog);
    if (!on) this.renderer.shadowMap.enabled = false;
    this.#timed(() => this.shader.render(dt));
  }
  #under(under, view) {
    const { game, scene, textures } = this; game.isUnderwater = Boolean(under); textures.waterUniforms.uIsUnderwater.value = under ? 1 : 0; game.underwaterSurfaceY = null;
    if (!under) return;
    let y = Math.floor(view[1]); while (y < 63 && game.world.getVoxel(Math.floor(view[0]), y + 1, Math.floor(view[2])) === BLOCKS.WATER) y++; game.underwaterSurfaceY = y + .9;
    scene.fog.color.setHex(UNDERWATER_FOG_COLOR); scene.background.setHex(UNDERWATER_FOG_COLOR); scene.fog.near = .1; scene.fog.far = 24;
  }
  /** GPU time of the drawing, by timer queries that come back some frames later, into this.gpu (milliseconds, the last 240). */
  #timed(draw) {
    const gl = this.renderer.getContext(), ext = this.timer; if (!ext) { draw(); return; }
    this.drain(); const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    try { draw(); } finally { gl.endQuery(ext.TIME_ELAPSED_EXT); }
    this.queries.push({ q, tag: this.queryTag }); gl.flush();
  }
  /** Takes in the times that have come back. Returns how many frames the graphics card still owes: over two, wait before drawing another. */
  drain() {
    if (!this.timer) return 0;
    const gl = this.renderer.getContext(), late = gl.getParameter(this.timer.GPU_DISJOINT_EXT);
    while (this.queries.length && gl.getQueryParameter(this.queries[0].q, gl.QUERY_RESULT_AVAILABLE)) {
      const { q, tag } = this.queries.shift(), ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q);
      if (!late && tag === this.queryTag) { this.gpu.push(ms); if (this.gpu.length > 240) this.gpu.shift(); }
    }
    return this.queries.length;
  }
  /** What the pack and the canvas hold on the graphics card, in megabytes (the parts this page knows). */
  get packMB() { return (this.pack.bytes ?? 0) / 1e6; }
  dispose() { this.ticket = null; for (const s of this.shaders.values()) s.dispose?.(); this.plain.dispose(); this.pack.dispose(); this.weather.dispose(); this.sky.dispose(); this.blockLighting.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss(); }
}
