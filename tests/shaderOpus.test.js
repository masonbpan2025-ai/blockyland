import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createShader, QUALITIES, OPUS_STORAGE_KEY } from '../src/shaders/opus/index.js';
import { VoxelLight, LAYERS } from '../src/shaders/opus/voxelLight.js';
import { hourLight, eyeExposure, luminance, HOURS } from '../src/shaders/opus/palette.js';
import { noisePixels, wavePixels, stuffOf, stuffPixels } from '../src/shaders/opus/pictures.js';
import { definesFor, patchTerrain, patchFigure, Patches } from '../src/shaders/opus/materials.js';
import * as GLSL from '../src/shaders/opus/glsl.js';
import { Sky } from '../src/sky.js';
import { createWaterMaterial } from '../src/water.js';
import { World, Chunk } from '../src/world.js';
import { BLOCKS } from '../src/blocks.js';
import { enableBlockEmission } from '../src/blockGeometry.js';
import { filterAtlasMaterial } from '../src/atlasFiltering.js';

// ---------------------------------------------------------------- a small game, with a renderer that only counts
function flatWorld(build) {
  const world = new World();
  for (let cx = -3; cx <= 3; cx++) for (let cz = -3; cz <= 3; cz++) world.chunks.set(`${cx},${cz}`, new Chunk(cx, cz));
  for (let x = -48; x < 64; x++) for (let z = -48; z < 64; z++) world.setVoxel(x, 10, z, BLOCKS.STONE);
  build?.(world); return world;
}
function terrainMaterial(name, extra = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra }); m.name = name; m.map = new THREE.Texture();
  enableBlockEmission(m); filterAtlasMaterial(m, { atlasCanvas: { width: 2048, height: 2048 }, atlasGridSize: 32, tileSize: 64 }); return m;
}
function setup({ extensions = ['EXT_color_buffer_float'], missing = [], fail = false, world = null } = {}) {
  const state = { renders: 0, targets: [], copies: 0, width: 1920, height: 1080, target: null };
  const renderer = {
    shadowMap: { enabled: false, autoUpdate: true }, capabilities: { getMaxAnisotropy: () => 8 }, extensions: { has: n => extensions.includes(n) },
    getDrawingBufferSize: v => v.set(state.width, state.height), getRenderTarget: () => state.target, setRenderTarget(t) { state.target = t; state.targets.push(t); }, clear() {}, clearStencil() {},
    render() { state.renders++; if (fail && state.renders === fail) throw new Error('planned'); }, copyTextureToTexture() { state.copies++; }, copyFramebufferToTexture() {}, initTexture() {}, initRenderTarget() {},
  };
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x9abacb, 10, 150); scene.background = new THREE.Color(0x9abacb); const sky = new Sky(scene); sky.setTime(6000); const water = createWaterMaterial();
  const sunLight = new THREE.DirectionalLight(0xfff0dd, .85); scene.add(sunLight, sunLight.target); const lamp = new THREE.PointLight(0xffaa55, 3); lamp.castShadow = true; scene.add(lamp);
  const textures = { waterUniforms: water.uniforms, waterMaterial: water, opaqueMaterial: terrainMaterial('opaque'), transparentMaterial: terrainMaterial('transparent', { transparent: true }), cutoutMaterial: terrainMaterial('cutout', { alphaTest: .5 }), lightMaterial: terrainMaterial('light'), atlasGridSize: 32, tileCoords: { iron_block: { col: 3, row: 2 }, 'dirt.png': { col: 0, row: 0 } } };
  const pig = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffaaaa })); scene.add(pig);
  const game = { renderer, scene, sky, camera: new THREE.PerspectiveCamera(70, 16 / 9, .1, 1000), sunLight, ambientLight: new THREE.HemisphereLight(0xffffff, 0x888888, .6), moonLight: new THREE.DirectionalLight(), blockLighting: { lights: [lamp, new THREE.PointLight()], chunks: new Map([['0,0', [{ position: new THREE.Vector3(6.5, 12.5, 6.5), level: 14, color: 0xffc477 }]]]) }, textures, weather: { rainIntensity: 0, enhanced: false }, world: world ?? flatWorld(), isUnderwater: false };
  game.camera.position.set(8, 13, 8); scene.add(game.ambientLight, game.moonLight);
  for (const k of missing) delete game[k];
  let saved = null; const storage = { getItem: k => { assert.equal(k, OPUS_STORAGE_KEY); return saved; }, setItem: (k, v) => { assert.equal(k, OPUS_STORAGE_KEY); saved = v; } };
  return { game, state, storage, pig, lamp, saved: () => saved };
}
/** Everything the shader may have touched, as plain values. */
function snapshot({ game, pig }) {
  const s = game.sunLight, c = s.shadow.camera, materials = [game.textures.opaqueMaterial, game.textures.transparentMaterial, game.textures.cutoutMaterial, game.textures.lightMaterial, pig.material];
  return {
    map: [game.renderer.shadowMap.enabled, game.renderer.shadowMap.autoUpdate], sun: [s.castShadow, s.intensity, s.color.getHex(), s.shadow.autoUpdate, s.shadow.bias, s.shadow.normalBias, s.shadow.radius, s.shadow.mapSize.x, s.shadow.mapSize.y, c.left, c.right, c.top, c.bottom, c.near, c.far],
    ambient: game.ambientLight && [game.ambientLight.intensity, game.ambientLight.color.getHex(), game.ambientLight.groundColor.getHex()], moon: game.moonLight?.visible, lamps: game.blockLighting.lights.map(l => [l.visible, l.castShadow, l.intensity]),
    fog: [game.scene.fog.near, game.scene.fog.far, game.scene.fog.color.getHex()], background: game.scene.background.getHex(), sky: [game.sky.mesh?.visible, game.sky.uniforms.uEnhanced.value], water: [game.textures.waterMaterial.fragmentShader, Object.keys(game.textures.waterUniforms).join(), game.textures.waterUniforms.uEnhanced.value], weather: game.weather?.enhanced,
    materials: materials.map(m => [m.onBeforeCompile, m.customProgramCacheKey, m.userData.windStrength?.value, m.userData.snowDaylight?.value]), children: game.scene.children.length,
  };
}

// ---------------------------------------------------------------- the contract
test('the shader has every member of the contract, off until asked, and remembers the choice', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage });
  for (const k of ['setEnabled', 'setQuality', 'render', 'setRenderScale', 'setFeature', 'materialsChanged', 'bindButton', 'dispose']) assert.equal(typeof fx[k], 'function', k);
  assert.equal(typeof fx.title, 'string'); assert.equal(fx.enabled, false); assert.equal(fx.quality, 'medium'); assert.equal(fx.edgeAntialiasing, true);
  for (const f of fx.features) { assert.equal(typeof f.id, 'string'); assert.ok(f.label.length > 3); assert.equal(typeof f.on, 'boolean'); }
  fx.setEnabled(true); assert.equal(x.saved(), 'on'); fx.setEnabled(false, false); assert.equal(x.saved(), 'on', 'not saved when asked not to'); fx.dispose();
  const again = createShader(x.game, { storage: x.storage }); assert.equal(again.enabled, true, 'the choice comes back'); again.dispose();
  const blocked = createShader(x.game, { storage: { getItem() { throw Error('no'); }, setItem() { throw Error('no'); } } }); blocked.setEnabled(true); assert.equal(blocked.enabled, true); blocked.dispose();
  const button = { textContent: '', attrs: {}, listeners: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.listeners[k] = f; }, removeEventListener(k) { delete this.listeners[k]; } };
  const b = createShader(x.game, {}); b.setEnabled(false, false); b.bindButton(button); assert.match(button.textContent, /OFF/); button.listeners.click(); assert.match(button.textContent, /ON/); assert.equal(button.attrs['aria-pressed'], 'true'); b.dispose(); assert.equal(button.listeners.click, undefined);
});

test('off puts back every material, light, uniform and renderer setting, at any quality and with any switch turned', () => {
  for (const quality of Object.keys(QUALITIES)) {
    const x = setup(), before = snapshot(x), fx = createShader(x.game, { storage: x.storage, quality });
    fx.setEnabled(true, false); fx.render(.6); fx.render(.016); assert.notDeepEqual(snapshot(x), before, 'on it does change them');
    for (const f of fx.features) fx.setFeature(f.id, false); fx.render(.6); for (const f of fx.features) fx.setFeature(f.id, true); fx.setQuality(quality === 'low' ? 'high' : 'low'); fx.render(.6);
    fx.setEnabled(false, false); assert.deepEqual(snapshot(x), before, quality); assert.equal(fx.targets, null);
    fx.setEnabled(true, false); fx.render(.6); fx.dispose(); assert.deepEqual(snapshot(x), before, 'and dispose does the same');
  }
});

test('a frame lends the lights, the fog and the sky, and gives them back before it ends', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage }); fx.setEnabled(true, false); fx.render(.6);
  const between = snapshot(x); let seen = null; const draw = x.game.renderer.render; x.game.renderer.render = (s, c) => { if (s === x.game.scene && !seen) seen = { fog: s.fog.near, lamp: x.lamp.visible, sky: x.game.sky.mesh.visible }; draw(s, c); };
  fx.render(.016); assert.ok(seen.fog > 1e6); assert.equal(seen.lamp, false); assert.equal(seen.sky, false);
  const after = snapshot(x); delete between.sun; delete after.sun; assert.deepEqual(after, between); assert.equal(x.state.target, null, 'the canvas is current again'); fx.dispose();
});

test('an error inside a frame switches the shader off, restores the game and still draws it', () => {
  const x = setup(), before = snapshot(x), fx = createShader(x.game, { storage: x.storage }), warn = console.warn; let said = 0; console.warn = () => { said++; };
  try { fx.setEnabled(true, false); x.game.renderer.copyTextureToTexture = () => { throw new Error('planned'); }; fx.ensureTargets = () => { throw new Error('planned'); }; fx.render(.016); } finally { console.warn = warn; }
  assert.equal(fx.enabled, false); assert.equal(said, 1); assert.ok(x.state.renders >= 1); assert.deepEqual(snapshot(x), before); fx.dispose();
});

test('the fields the contract marks as optional may be missing', () => {
  const x = setup({ missing: ['ambientLight', 'moonLight', 'isUnderwater'] }), fx = createShader(x.game, { storage: x.storage }); fx.setEnabled(true, false); fx.render(.016); assert.equal(fx.enabled, true, 'no error switched it off'); fx.dispose();
  const y = setup(), warn = console.warn; delete y.game.world; const g = createShader(y.game, { storage: y.storage }); let said = ''; console.warn = (...a) => { said += a.join(' '); };
  try { g.setEnabled(true, false); g.render(.016); } finally { console.warn = warn; } assert.equal(said, ''); assert.equal(g.enabled, true); g.dispose();
});

// ---------------------------------------------------------------- budgets
test('each quality spends more than the one below it, and low leaves out what costs most', () => {
  const { low, medium, high } = QUALITIES;
  for (const k of ['voxels', 'sun', 'reach', 'air', 'ssr', 'mirror', 'parallax', 'glowLevels']) { assert.ok(low[k] <= medium[k], k); assert.ok(medium[k] < high[k] || medium[k] === high[k], k); }
  assert.equal(low.air + low.ssr + low.mirror + low.parallax, 0); assert.equal(low.relief, false); assert.ok(high.sun <= 4096);
  for (const q of Object.values(QUALITIES)) assert.equal(q.voxels % 16, 0);
});

test('targets follow the screen and the render scale, stay within the budget, and are freed', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage }); fx.setRenderScale(1); fx.setEnabled(true, false); fx.render(.016);
  assert.equal(fx.targets.scene.width, 1920); assert.equal(fx.targets.air.width, 480); const t = fx.targets.scene; fx.render(.016); assert.equal(fx.targets.scene, t, 'made once');
  let gone = 0; t.addEventListener('dispose', () => gone++); fx.setRenderScale(.5); fx.render(.016); assert.equal(gone, 1); assert.equal(fx.targets.scene.width, 960); assert.ok(fx.sharpen > 0);
  x.state.width = 3840; x.state.height = 2160; fx.setRenderScale(1); fx.render(.016); assert.ok(fx.targets.scene.width * fx.targets.scene.height <= 2080000, 'a 4K screen is not drawn at 4K');
  fx.setQuality('low'); fx.render(.016); assert.equal(fx.targets.air, null, 'low draws no light in the air'); fx.dispose(); assert.equal(fx.targets, null);
});

test('without small-float targets it falls back to half floats, and without those to bytes', () => {
  for (const [extensions, type] of [[['EXT_color_buffer_float'], THREE.UnsignedInt101111Type], [['EXT_color_buffer_half_float'], THREE.HalfFloatType], [[], THREE.UnsignedByteType]]) { const x = setup({ extensions }), fx = createShader(x.game, { storage: x.storage }); fx.setEnabled(true, false); fx.render(.016); assert.equal(fx.targets.scene.texture.type, type); assert.equal(fx.enabled, true); fx.dispose(); }
});

test('a switched-off effect is compiled out of the programs, not multiplied by zero', () => {
  const all = { volume: true, relief: true, gloss: true, mirror: 11, wet: true, cloudshade: true, parallax: 14, packShade: 5 };
  for (const [k, d] of [['volume', 'OP_VOLUME'], ['relief', 'OP_RELIEF'], ['gloss', 'OP_GLOSS'], ['mirror', 'OP_MIRROR'], ['wet', 'OP_WET'], ['cloudshade', 'OP_CLOUDSHADE'], ['parallax', 'OP_PARALLAX']]) { assert.match(definesFor(all), new RegExp(`#define ${d}\\b`)); assert.doesNotMatch(definesFor({ ...all, [k]: false }), new RegExp(`#define ${d}\\b`)); }
  assert.doesNotMatch(definesFor(all, { leaf: true }), /OP_RELIEF|OP_GLOSS|OP_MIRROR|OP_PARALLAX/); assert.match(definesFor(all, { leaf: true }), /OP_LEAF/);
  const x = setup(), fx = createShader(x.game, { storage: x.storage }); fx.setEnabled(true, false); const m = x.game.textures.opaqueMaterial, key = m.customProgramCacheKey(); fx.setFeature('gloss', false); assert.notEqual(m.customProgramCacheKey(), key); fx.setFeature('gloss', true); assert.equal(m.customProgramCacheKey(), key);
  fx.render(.016); const renders = () => { const n = x.state.renders; fx.render(.016); return x.state.renders - n; }, full = renders(); fx.setFeature('glow', false); fx.setFeature('air', false); fx.setFeature('edges', false); assert.ok(renders() < full - 7, 'passes that nothing needs are not drawn'); fx.dispose();
});

// ---------------------------------------------------------------- the materials
/** The text three.js would hand to WebGL, before its own chunks are put in. */
function program(material) { const s = { uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; material.onBeforeCompile(s, {}); return s; }
const closed = s => { let d = 0; for (const c of s) { if (c === '{') d++; if (c === '}') { d--; assert.ok(d >= 0); } } return d === 0; };

test('the terrain programs keep the game\'s own patches and take our light in place of three.js\'s', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage, quality: 'high' }); fx.setEnabled(true, false);
  for (const k of ['opaqueMaterial', 'transparentMaterial', 'cutoutMaterial', 'lightMaterial']) {
    const s = program(x.game.textures[k]); assert.match(s.fragmentShader, /sampleBlockAtlas/, 'the atlas filter stays'); assert.match(s.fragmentShader, /vBlockEmission/); assert.match(s.vertexShader, /windStrength/, 'the wind stays'); assert.match(s.fragmentShader, /opSkyVol/);
    assert.doesNotMatch(s.fragmentShader, /#include <lights_(lambert_fragment|fragment_)/); assert.doesNotMatch(s.fragmentShader, /#include <fog_fragment>/); assert.ok(closed(s.fragmentShader) && closed(s.vertexShader)); assert.equal(s.fragmentShader.split('vec3 outgoingLight').length, 2);
    for (const u of ['opSkyVol', 'opDirect', 'opNoise', 'opStuff']) assert.equal(s.uniforms[u], fx.u[u], u);
  }
  assert.match(program(x.game.textures.cutoutMaterial).fragmentShader, /#define OP_LEAF/); fx.setEnabled(false, false); assert.doesNotMatch(program(x.game.textures.opaqueMaterial).fragmentShader, /opSkyVol/); fx.dispose();
});

test('a page\'s texture pack is patched under ours: its values are used and the parallax goes in at its marker', () => {
  const m = terrainMaterial('packed'), theirs = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) { theirs.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('vec4 sampledDiffuseColor', '#ifdef USE_BLOCK_PACK\nvec2 packSt;\n/*pack_parallax*/\n#endif\nvec4 sampledDiffuseColor'); s.pack = true; }; m.customProgramCacheKey = () => `${key.call(m)}|pack-v1`;
  const packed = m.onBeforeCompile, p = new Patches(); p.add(m, s => patchTerrain(s, definesFor({ parallax: 14, volume: true }), {}), () => 'x'); const s = program(m);
  assert.equal(s.pack, true); assert.match(m.customProgramCacheKey(), /pack-v1.*opus/); assert.match(s.fragmentShader, /packSt \+= opWay/); assert.match(s.fragmentShader, /packHit/); assert.doesNotMatch(s.fragmentShader, /\/\*pack_parallax\*\//); p.clear(); assert.equal(m.onBeforeCompile, packed);
});

test('a program without the pieces we replace fails loudly; an unknown lit material is left alone', () => {
  assert.throws(() => patchTerrain({ uniforms: {}, vertexShader: 'void main() {}', fragmentShader: 'void main() {}' }, '', {}), /opus shader/);
  const s = { uniforms: {}, vertexShader: 'void main() {}', fragmentShader: 'void main() {}' }; patchFigure(s, { a: 1 }); assert.deepEqual(s.uniforms, {}); assert.equal(s.fragmentShader, 'void main() {}');
});

test('a cached program finds its own uniforms again after another shader has been on', () => {
  // As three.js 0.186 keeps them: programs by key, and one table of uniforms, that of the last compile.
  const x = setup(), store = new WeakMap(), renderer = x.game.renderer; renderer.properties = { get: o => { if (!store.has(o)) store.set(o, { programs: new Set() }); return store.get(o); } };
  const use = m => { const p = renderer.properties.get(m), key = m.customProgramCacheKey(); if (!p.programs.has(key)) { p.programs.add(key); p.uniforms = program(m).uniforms; } return p.uniforms; };
  const m = x.game.textures.opaqueMaterial, fx = createShader(x.game, { storage: x.storage }); const plain = use(m); assert.equal('opVol' in plain, false);
  for (let i = 0; i < 3; i++) { fx.setEnabled(true, false); assert.equal(use(m).opVol, fx.u.opVol, `on, time ${i}`); fx.setFeature('gloss', false); fx.setFeature('gloss', true); assert.equal(use(m).opVol, fx.u.opVol); fx.setEnabled(false, false); assert.equal(use(m), plain, `off, time ${i}`); } fx.dispose();
});

test('a patch laid over ours by somebody else survives our leaving', () => {
  const m = new THREE.MeshLambertMaterial(), p = new Patches(); let on = true, ours = 0, other = 0; p.add(m, () => { if (on) ours++; }, () => 'k'); const under = m.onBeforeCompile, top = function (s, r) { under.call(this, s, r); other++; }; m.onBeforeCompile = top;
  program(m); assert.equal(ours + other, 2); on = false; p.remove(m); assert.equal(m.onBeforeCompile, top); program(m); assert.equal(ours, 1); assert.equal(other, 2);
});

test('creatures and items take the light of the blocks, and new ones are found within a second', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage }); fx.setEnabled(true, false); fx.render(.016); assert.match(program(x.pig.material).fragmentShader, /opLampVol/);
  const cow = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial()); x.game.scene.add(cow); fx.render(.3); fx.render(.3); assert.match(program(cow.material).fragmentShader, /opLampVol/); fx.setEnabled(false, false); assert.doesNotMatch(program(cow.material).fragmentShader, /opLampVol/); fx.dispose();
});

test('every uniform a program of ours declares is given a value', () => {
  const x = setup(), fx = createShader(x.game, { storage: x.storage, quality: 'high' }); fx.setEnabled(true, false); fx.render(.016);
  const names = s => [...s.matchAll(/uniform\s+(?:highp\s+|mediump\s+)?\w+\s+([^;]+);/g)].flatMap(m => m[1].split(',').map(n => n.trim().split('[')[0]));
  const check = (source, uniforms, what) => { for (const n of names(source)) assert.ok(n in uniforms, `${what}: ${n}`); };
  for (const [k, m] of Object.entries(fx.materials)) check(m.vertexShader + m.fragmentShader, m.uniforms, k); check(GLSL.SKY_VERTEX + GLSL.SKY_FRAGMENT, fx.u, 'sky'); check(GLSL.WATER_FRAGMENT, x.game.textures.waterMaterial.uniforms, 'water'); check(GLSL.TERRAIN_HEAD, fx.u, 'terrain'); fx.dispose();
});

// ---------------------------------------------------------------- the light of the voxels
const lit = (world, lamps = new Map(), size = 64) => { const v = new VoxelLight(size); assert.equal(v.update(0, { x: 8, z: 8 }, world, lamps), true, 'the first set is made at once'); return v; };
const torch = (x, y, z, level = 14, color = 0xffc477) => new Map([['0,0', [{ position: new THREE.Vector3(x + .5, y + .5, z + .5), level, color }]]]);
/** A closed stone box with its inside from (2, 11, 2) to (12, 15, 12). */
const room = (w, window) => { for (let x = 1; x <= 13; x++) for (let z = 1; z <= 13; z++) for (let y = 11; y <= 16; y++) if (x === 1 || z === 1 || x === 13 || z === 13 || y === 16) w.setVoxel(x, y, z, BLOCKS.STONE); if (window) for (const y of [12, 13]) for (const z of [6, 7, 8]) w.setVoxel(1, y, z, BLOCKS.AIR); };

test('open ground sees the whole sky, a closed room none of it, and a room with a window is lit from the window', () => {
  assert.ok(lit(flatWorld()).at(8, 11, 8).sky > .98); assert.ok(lit(flatWorld(w => room(w, false))).at(7, 12, 7).sky < .01);
  const v = lit(flatWorld(w => room(w, true))), near = v.at(2, 12, 7), middle = v.at(6, 12, 7), far = v.at(12, 12, 12); assert.ok(near.sky > middle.sky && middle.sky > far.sky && far.sky > .005, [near.sky, middle.sky, far.sky].join()); assert.ok(near.sky > .25);
  const o = v.index(5 - v.front.ox, 12, 7 - v.front.oz) * 4; assert.ok(v.front.sky[o + 1] < 120, 'and the direction points at it');
});

test('a lamp lights what it sees, with a direction towards it, and a wall keeps it out', () => {
  const v = lit(flatWorld(w => room(w, false)), torch(4, 13, 7)), near = v.at(6, 13, 7), far = v.at(11, 13, 7), outside = v.at(4, 13, -2), above = v.at(4, 18, 7);
  assert.ok(near.r > far.r && far.r > .02); assert.ok(near.r > near.g && near.g > near.b, 'its colour'); assert.ok(near.dir[0] < -.45, 'towards the lamp'); assert.equal(outside.r, 0); assert.equal(above.r, 0);
  const pillar = lit(flatWorld(w => { room(w, false); for (let y = 11; y < 16; y++) w.setVoxel(7, y, 7, BLOCKS.STONE); }), torch(4, 13, 7)); assert.ok(pillar.at(8, 13, 7).r < v.at(8, 13, 7).r * .5, 'a pillar casts a shadow'); assert.ok(pillar.at(8, 13, 7).r > 0, 'which is soft');
});

test('solid blocks hold nothing, so the filter between blocks darkens the corners', () => { const v = lit(flatWorld()), at = v.index(8 - v.front.ox, 10, 8 - v.front.oz) * 4; assert.deepEqual([...v.front.sky.slice(at, at + 4)], [0, 0, 0, 0]); assert.equal(v.front.sky[at + v.size * v.size * 4 + 3], 255); });

test('it is worked out again only when a block, a lamp or the square changes, and then in slices', () => {
  const world = flatWorld(), v = lit(world), eye = { x: 8, z: 8 }; for (let i = 0; i < 20; i++) assert.equal(v.update(.2, eye, world, new Map()), false); assert.equal(v.stats.builds, 1); for (let i = 0; i < 20; i++) v.update(.2, { x: 14, z: 3 }, world, new Map()); assert.equal(v.stats.builds, 1, 'a few steps change nothing');
  world.setVoxel(8, 12, 8, BLOCKS.STONE); let frames = 0; while (!v.update(.2, eye, world, new Map(), 0) && frames < 5000) frames++; assert.ok(frames > 20 && frames < 5000, `spread over ${frames} slices`); assert.equal(v.at(8, 12, 8).air, 0);
  let x = 14; frames = 0; while (v.front.ox !== 8 && frames < 9000) { x = Math.min(40, x + 1); v.update(.2, { x, z: 8 }, world, new Map(), 0); frames++; } assert.equal(v.front.ox, 8, 'and follows the eye');
  assert.equal(v.update(.016, { x: 8, z: 8 }, world, new Map(), 0), true, 'a jump is answered in the same frame'); assert.equal(v.update(.016, { x: 8, z: 8 }, flatWorld(w => room(w, false)), new Map(), 0), true, 'and so is another world'); assert.ok(v.at(7, 12, 7).sky < .01); assert.equal(v.at(200, 12, 8).sky, 1, 'outside it is open sky');
});

// ---------------------------------------------------------------- colours and pictures
test('the light of the hours is warm at the ends of the day, cool in the shade, and never black at night', () => {
  const noon = hourLight(.9), dusk = hourLight(.06), night = hourLight(-.8), rain = hourLight(.9, 1); assert.ok(noon.direct[0] / noon.direct[2] < 1.8); assert.ok(dusk.direct[0] / dusk.direct[2] > 3); assert.ok(noon.up[2] > noon.up[0], 'shade is blue');
  assert.ok(luminance(noon.direct) > luminance(noon.up) * 2.5, 'and there is contrast'); assert.ok(luminance(night.up) > .004 && luminance(night.up) < .05); assert.ok(night.direct[2] > night.direct[0], 'moonlight is blue'); assert.ok(luminance(rain.direct) < luminance(noon.direct) * .1);
  for (let i = 1; i < HOURS.length; i++) assert.ok(HOURS[i][0] > HOURS[i - 1][0]); let last = null; for (let h = -1; h <= 1; h += .01) { const l = luminance(hourLight(h).up); if (last != null) assert.ok(Math.abs(l - last) < .05, 'no jump in the day'); last = l; }
});
test('the eye opens in the dark, within bounds', () => { assert.ok(eyeExposure(.01) > eyeExposure(.2) && eyeExposure(.2) > eyeExposure(1)); assert.ok(eyeExposure(0) <= 2.5 && eyeExposure(9) >= .9); });
test('the pictures tile without a seam and use their range', () => {
  for (const make of [noisePixels, wavePixels]) { const n = 64, p = make(n); assert.equal(p.length, n * n * 4); assert.deepEqual(p, make(n), 'the same each time'); for (const c of [0, 1]) { let lo = 255, hi = 0, inside = 0, across = 0; for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { const v = p[(y * n + x) * 4 + c]; lo = Math.min(lo, v); hi = Math.max(hi, v); if (x) inside = Math.max(inside, Math.abs(v - p[(y * n + x - 1) * 4 + c])); } across = Math.max(across, Math.abs(p[y * n * 4 + c] - p[(y * n + n - 1) * 4 + c])); } assert.ok(hi - lo > 120); assert.ok(across <= inside * 1.25, `${across} at the seam, ${inside} inside`); } }
});
test('metal, polished stone and earth are told apart by name', () => {
  assert.equal(stuffOf('iron_block')[2], 1); assert.equal(stuffOf('oxidized_copper')[2], 0); assert.equal(stuffOf('waxed_copper_block')[2], 1); assert.ok(stuffOf('polished_andesite')[0] > stuffOf('andesite')[0]); assert.ok(stuffOf('dirt.png')[0] < .1); assert.equal(stuffOf('concrete_powder')[0], .08);
  const p = stuffPixels({ iron_block: { col: 3, row: 2 } }, 32), at = ((31 - 2) * 32 + 3) * 4; assert.ok(p[at] > 150 && p[at + 2] === 255); assert.equal(p[0 + 2], 0);
});
test('the volume has the world\'s height', () => { assert.equal(LAYERS, 64); });

test('no colour jumps as the sun goes down and the moon takes the shadows over', () => {
  const all = h => Object.entries(hourLight(h)).filter(([, v]) => Array.isArray(v)).flatMap(([k, v]) => v.map((x, i) => [`${k}[${i}]`, x]));
  let before = all(-.4);
  for (let h = -.399; h < .9; h += .001) { const now = all(h); now.forEach(([k, v], i) => assert.ok(Math.abs(v - before[i][1]) < .05, `${k} jumps at ${h.toFixed(3)}: ${before[i][1]} to ${v}`)); before = now; }
});

test('the ground under a closed sky by day is not darker than half of what it is in the shade of a clear one', () => {
  assert.ok(luminance(hourLight(.6, 1).up) > luminance(hourLight(.6, 0).up) * .5);
});

test('shade keeps a grey wall grey: by day it is at most a fifth bluer than it is red', () => {
  for (const h of [.2, .4, .6, .9]) { const { up, side } = hourLight(h); for (const c of [up, side]) assert.ok(c[2] / c[0] < 1.5, `${c}`); }
});

test('a page may light a place far from the lens; without one the game lights what is round the eye', () => {
  const far = new THREE.Vector3(400, 12, -300), fx = setup({ world: flatWorld() }), s = createShader(fx.game, { storage: fx.storage }); s.setEnabled(true); s.render(.02);
  const cam = fx.game.sunLight.shadow.camera; assert.deepEqual([cam.right, cam.far, s.volume.size], [QUALITIES.medium.reach, 240, QUALITIES.medium.voxels]); assert.ok(fx.game.sunLight.target.position.distanceTo(fx.game.camera.position) < 40);
  fx.game.shaderFocus = { point: far, reach: 140, voxels: 160, sun: 4096, sunHz: 2 }; s.render(.02);
  assert.deepEqual([cam.right, cam.far, s.volume.size, fx.game.sunLight.shadow.mapSize.x], [140, 420, 160, 4096]); assert.ok(fx.game.sunLight.target.position.distanceTo(far) < .2); assert.ok(Math.abs(s.volume.front.ox + 80 - far.x) <= 8);
  assert.ok(Math.abs(fx.game.sunLight.position.distanceTo(fx.game.sunLight.target.position) - 210) < .01, 'the sun stands in the middle of its map\'s depth');
  delete fx.game.shaderFocus; s.render(.02); assert.deepEqual([cam.right, cam.far, s.volume.size], [QUALITIES.medium.reach, 240, QUALITIES.medium.voxels]); assert.ok(s.enabled); s.dispose();
});
