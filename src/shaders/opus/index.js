// Opus 5.6's shader for Blockyland. What it does and what each part costs is in README.md beside this file; the contract
// it meets is ../README.md.
//
// A frame: the light of the voxels (CPU, now and then) -> the sun's shadow map -> the world, once, in light above 1 ->
// the water, bending and mirroring a copy of it -> light in the air and the glow, at a quarter of the size -> the haze,
// the eye's exposure and the film -> edges.
import * as THREE from 'three';
import { WaterPass } from '../../waterPass.js';
import { hideOutOfViewMobs, restoreHidden } from '../../entityVisibility.js';
import { hideDistantMobDetails } from '../../mobLod.js';
import { edgeAntialiasFragment } from '../../edgeAntialiasing.js';
import { RenderScaleGovernor, shaderTargetSize } from '../../lightweightShader.js';
import { VoxelLight, LAYERS } from './voxelLight.js';
import { hourLight, eyeExposure, luminance } from './palette.js';
import { noisePixels, wavePixels, stuffPixels, repeating } from './pictures.js';
import * as GLSL from './glsl.js';
import { Patches, WaterSwap, definesFor, patchTerrain, patchFigure, quadMaterial } from './materials.js';

export const OPUS_STORAGE_KEY = 'blockyland-shader-opus';
const TITLE = 'Daylight Shader';

/** What each quality may spend. `voxels`: the side of the lit square; `sun`: the shadow map's side and its reach in blocks. */
export const QUALITIES = Object.freeze({
  low: Object.freeze({ voxels: 64, sun: 1536, reach: 26, air: 0, ssr: 0, mirror: 0, parallax: 0, packShade: 0, sunHz: 20, relief: false, glowLevels: 3, skyClouds: false, puffs: 0 }),
  medium: Object.freeze({ voxels: 96, sun: 2048, reach: 36, air: 8, ssr: 14, mirror: 11, parallax: 14, packShade: 0, sunHz: 30, relief: true, glowLevels: 4, skyClouds: true, puffs: 6 }),
  high: Object.freeze({ voxels: 128, sun: 3072, reach: 50, air: 16, ssr: 26, mirror: 20, parallax: 26, packShade: 5, sunHz: 60, relief: true, glowLevels: 5, skyClouds: true, puffs: 12 }),
});

/** The switches, in the order a viewer meets them. `from` is the lowest quality that has the effect at all. */
const FEATURES = [
  ['volume', 'Room light and shade (sky and lamps by the block)'], ['relief', 'Relief on the textures'], ['gloss', 'Shine on polished, metal and wet surfaces'],
  ['mirror', 'Reflections in puddles, ice and polished floors'], ['wet', 'Rain: wet ground, puddles and rings'], ['water', 'Water: depth, waves and reflections'], ['air', 'Light in the air'], ['glow', 'Glow of lamps and the sun'],
  ['clouds', 'Clouds\' shadows on the ground'], ['haze', 'Haze in the distance'], ['eye', 'Eyes that adapt to the dark'], ['edges', 'Smooth edges'],
];

/** The game's water steps, with the world copied by a blit so that its depth comes too. */
class OpusWaterPass extends WaterPass {
  constructor(owner) { super(); this.owner = owner; }
  ensureTexture() { return this.owner.targets.copy.texture; }
  dispose() { this.texture = null; }
}

export class OpusShader {
  constructor(game, { storage, quality = 'medium' } = {}) {
    this.game = game; this.title = TITLE; try { this.storage = storage ?? globalThis.localStorage; } catch { this.storage = null; }
    this.enabled = false; this.quality = QUALITIES[quality] ? quality : 'medium'; this.edgeAntialiasing = true;
    this.switches = Object.fromEntries(FEATURES.map(([id]) => [id, true]));
    this.governor = new RenderScaleGovernor(); this.fixedScale = null; this.lastFrameAt = 0;
    this.reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    this.patches = new Patches(game.renderer); this.waterSwap = new WaterSwap(); this.size = new THREE.Vector2(); this.targets = null; this.plain = null; this.saved = null; this.pictures = null; this.volume = null;
    this.exposure = 1; this.sunClock = 1; this.figureClock = 9; this.time = 0; this.v = [0, 1, 2, 3].map(() => new THREE.Vector3()); this.forward = new THREE.Vector3();
    const v3 = () => ({ value: new THREE.Vector3() }), c3 = v3, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), v2 = (...a) => ({ value: new THREE.Vector2(...a) }), n = (x = 0) => ({ value: x }), t = () => ({ value: null });
    // One set of values for every program of ours.
    this.u = {
      opZenith: c3(), opHorizon: c3(), opGlow: c3(), opSun: v3(), opDirect: c3(), opLight: v3(), opEye: v3(), opTime: n(), opWet: n(), opRain: n(), opDay: n(1),
      opUp: c3(), opSide: c3(), opDown: c3(), opLeast: c3(), opNoise: t(), opCloud: v4(0, 0, .56, 150), opShadowMatrix: { value: new THREE.Matrix4() }, opShadowTexel: v3(),
      opSkyVol: t(), opLampVol: t(), opLampDir: t(), opVol: v4(), opStuff: t(), opRelief: n(1), opEmit: n(1), opParallax: v2(.055, 16),
      opRays: { value: new THREE.Matrix4() }, opNearFar: v2(.1, 1000), opMirrorMatrix: { value: new THREE.Matrix4() }, opCopy: t(), opCopied: n(), opForward: v3(), opWaves: t(), opDepth: t(), opWaterFog: c3(), opWaterTake: c3(),
      opFog: v4(), opFogFlat: c3(), opUnder: v4(), opExposure: n(1), opOutdoor: n(1), opSaturation: n(1.06), opAir: v4(), opSurface: n(), opSunMap: t(), opHasMap: n(), opCameraWorld: { value: new THREE.Matrix4() },
      sceneColor: t(), sceneDepth: t(), air: t(), airTexel: v2(), glow: t(),
    };
    this.quadScene = new THREE.Scene(); this.quadCamera = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.material.dispose(); this.quad.frustumCulled = false; this.quadScene.add(this.quad); this.quadScene.matrixWorldAutoUpdate = false;
    this.materials = null;
    let on = false; try { on = this.storage?.getItem(OPUS_STORAGE_KEY) === 'on'; } catch { /* a blocked storage */ }
    if (on) this.setEnabled(true, false);
  }

  // ------------------------------------------------------------------ the contract
  get features() { const q = QUALITIES[this.quality]; return FEATURES.map(([id, label]) => ({ id, label, on: this.switches[id] && !(id === 'air' && !q.air) && !(id === 'relief' && !q.relief) && !(id === 'mirror' && !q.mirror) })); }
  setFeature(id, on) {
    if (!(id in this.switches) || this.switches[id] === !!on) return; this.switches[id] = !!on;
    if (!this.enabled) return; if (id === 'water') { if (on) this.#water(); else this.waterSwap.restore(); } this.#rebuild();
  }
  setQuality(quality) {
    if (!QUALITIES[quality] || quality === this.quality) return; this.quality = quality;
    if (!this.enabled) { this.volume = null; return; }
    this.releaseTargets(); this.#dropVolume(); this.#sunMap(); this.#rebuild();
  }
  setRenderScale(scale) { this.fixedScale = scale == null ? null : Math.min(1, Math.max(.25, Number(scale) || 1)); }
  get renderScale() { return this.fixedScale ?? this.governor.scale; }
  materialsChanged() { this.#dropStuff(); if (this.enabled) this.#patch(); }
  bindButton(button) { this.button?.removeEventListener('click', this.click); this.button = button; this.click = () => this.setEnabled(!this.enabled); button?.addEventListener('click', this.click); this.updateButton(); }
  updateButton() { if (this.button) { this.button.textContent = `${TITLE}: ${this.enabled ? 'ON' : 'OFF'}`; this.button.setAttribute('aria-pressed', String(this.enabled)); } }

  setEnabled(on, persist = true) {
    on = !!on; if (on !== this.enabled) { this.enabled = on; if (on) this.#on(); else this.#off(); }
    if (persist) try { this.storage?.setItem(OPUS_STORAGE_KEY, on ? 'on' : 'off'); } catch { /* the choice lasts this session */ }
    this.updateButton();
  }

  /** What the shader has on, from the quality and the switches. */
  get on() {
    const q = QUALITIES[this.quality], s = this.switches;
    return { volume: s.volume, relief: s.relief && q.relief, gloss: s.gloss, mirror: s.mirror ? q.mirror : 0, wet: s.wet, cloudshade: s.clouds, parallax: s.relief ? q.parallax : 0, packShade: q.packShade, air: s.air ? q.air : 0, glow: s.glow, ssr: q.ssr, skyClouds: q.skyClouds, edges: s.edges };
  }

  /** What a frame may spend. A page that looks at a place from afar (a structure page) lights the place and not the lens:
   *  `game.shaderFocus` = { point, reach, sun, voxels, sunHz }, all but the point optional. The game has none. */
  get spend() { const f = this.game.shaderFocus; return f ? { ...QUALITIES[this.quality], ...f } : QUALITIES[this.quality]; }

  // ------------------------------------------------------------------ on and off
  #terrain() { const t = this.game.textures; return [t?.opaqueMaterial, t?.transparentMaterial, t?.cutoutMaterial, t?.lightMaterial].filter(Boolean); }
  #on() {
    const g = this.game, r = g.renderer, s = g.sunLight, map = r.shadowMap, cam = s?.shadow.camera;
    this.saved = {
      map: { enabled: map.enabled, autoUpdate: map.autoUpdate }, scale: null,
      sun: s && { castShadow: s.castShadow, autoUpdate: s.shadow.autoUpdate, size: s.shadow.mapSize.clone(), bias: s.shadow.bias, normalBias: s.shadow.normalBias, radius: s.shadow.radius, box: [cam.left, cam.right, cam.top, cam.bottom, cam.near, cam.far] },
      lamps: (g.blockLighting?.lights || []).map(l => [l, l.castShadow]), sky: g.sky?.uniforms?.uEnhanced?.value, water: g.textures?.waterUniforms?.uEnhanced?.value, weather: g.weather?.enhanced,
      wind: this.#terrain().map(m => [m, m.userData.windStrength?.value]),
    };
    if (!this.pictures) this.pictures = { noise: repeating(noisePixels()), waves: repeating(wavePixels(), 256, Math.min(4, r.capabilities?.getMaxAnisotropy?.() ?? 1)) };
    this.u.opNoise.value = this.pictures.noise; this.u.opWaves.value = this.pictures.waves;
    map.enabled = true; map.autoUpdate = true; map.needsUpdate = true;
    // The lamps' light comes from the voxels, so their shadow cubes, six renders of the world each, are not drawn.
    for (const [l] of this.saved.lamps) { l.castShadow = false; l.shadow.map?.dispose(); l.shadow.map = null; }
    if (g.sky?.uniforms?.uEnhanced) g.sky.uniforms.uEnhanced.value = 1; if (g.textures?.waterUniforms?.uEnhanced) g.textures.waterUniforms.uEnhanced.value = 1; if (g.weather) g.weather.enhanced = true;
    for (const [m, w] of this.saved.wind) if (w != null) m.userData.windStrength.value = this.reducedMotion ? 0 : 1;
    this.sky = new THREE.Mesh(this.quad.geometry, null);
    this.sky.frustumCulled = false; this.sky.renderOrder = 1e5; this.sky.name = 'opus-sky'; this.sky.visible = false; g.scene.add(this.sky);
    this.#sunMap(); this.#rebuild(); this.sunClock = 1; this.figureClock = 9; this.lastFrameAt = 0; this.governor = new RenderScaleGovernor();
  }
  #off() {
    const g = this.game, r = g.renderer, k = this.saved, s = g.sunLight; this.saved = null;
    this.patches.clear(); this.waterSwap.restore(); this.releaseTargets(); this.#dropVolume();
    this.sky?.removeFromParent(); this.sky?.material?.dispose(); this.sky = null; this.#dropPrograms();
    if (!k) return;
    r.shadowMap.enabled = k.map.enabled; r.shadowMap.autoUpdate = k.map.autoUpdate; r.shadowMap.needsUpdate = true;
    if (s && k.sun) { const c = s.shadow.camera; s.castShadow = k.sun.castShadow; Object.assign(s.shadow, { autoUpdate: k.sun.autoUpdate, bias: k.sun.bias, normalBias: k.sun.normalBias, radius: k.sun.radius, needsUpdate: true }); s.shadow.mapSize.copy(k.sun.size); [c.left, c.right, c.top, c.bottom, c.near, c.far] = k.sun.box; c.updateProjectionMatrix(); s.shadow.map?.dispose(); s.shadow.map = null; }
    for (const [l, cast] of k.lamps) { l.castShadow = cast; l.shadow.needsUpdate = true; }
    if (k.sky != null) g.sky.uniforms.uEnhanced.value = k.sky; if (k.water != null) g.textures.waterUniforms.uEnhanced.value = k.water; if (g.weather) g.weather.enhanced = k.weather;
    for (const [m, w] of k.wind) { if (w != null) m.userData.windStrength.value = w; m.needsUpdate = true; }
  }

  #sunMap() {
    const s = this.game.sunLight, q = this.spend; if (!s) return; const c = s.shadow.camera; this.sunReach = q.reach;
    s.castShadow = true; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true; s.shadow.bias = -.0004; s.shadow.normalBias = .06; s.shadow.radius = 1.2;
    this.sunSize = Math.min(q.sun, this.game.renderer.capabilities?.maxTextureSize ?? q.sun); s.shadow.mapSize.set(this.sunSize, this.sunSize); s.shadow.map?.dispose(); s.shadow.map = null; c.left = c.bottom = -q.reach; c.right = c.top = q.reach; c.near = 1; c.far = Math.max(240, q.reach * 3); c.updateProjectionMatrix();
  }

  /** The programs for what is on now. */
  #rebuild() {
    const puffs = QUALITIES[this.quality].puffs; this.sky.material?.dispose();
    this.sky.material = new THREE.ShaderMaterial({ vertexShader: GLSL.SKY_VERTEX, fragmentShader: `${puffs ? `#define OP_PUFF ${puffs}\n` : ''}${puffs > 8 ? '#define OP_PUFF_LIT\n' : ''}${GLSL.SKY_FRAGMENT}`, uniforms: this.u, depthWrite: false, depthTest: true, fog: false, toneMapped: false });
    this.#patch(); if (this.switches.water) this.#water(); this.#dropPrograms();
  }
  #patch() {
    const t = this.game.textures; if (!t) return;
    if (!this.stuff && t.tileCoords && t.atlasGridSize) { this.stuff = new THREE.DataTexture(stuffPixels(t.tileCoords, t.atlasGridSize), t.atlasGridSize, t.atlasGridSize); this.stuff.needsUpdate = true; this.u.opStuff.value = this.stuff; }
    for (const m of this.#terrain()) { const leaf = m === t.cutoutMaterial; this.patches.add(m, shader => { if (this.enabled) patchTerrain(shader, definesFor(this.on, { leaf }), this.u); }, () => this.enabled ? definesFor(this.on, { leaf }) + 'terrain' : 'off'); }
    this.patches.refresh();
  }
  #water() {
    const o = this.on; let d = ''; if (o.volume) d += '#define OP_VOLUME\n'; if (o.wet) d += '#define OP_WET\n'; if (o.cloudshade) d += '#define OP_CLOUDSHADE\n'; if (o.skyClouds) d += '#define OP_SKYCLOUDS\n#define OP_CAUSTICS\n'; if (o.ssr) d += `#define OP_SSR ${o.ssr}\n`;
    this.waterSwap.put(this.game.textures?.waterMaterial, d, this.u);
  }
  #programs() {
    if (this.materials) return this.materials; const o = this.on, u = this.u, own = (extra) => ({ ...extra, opExposure: u.opExposure });
    return this.materials = {
      air: o.air ? quadMaterial(`#define OP_AIR ${o.air}\n${o.volume ? '#define OP_LAMPAIR\n' : ''}${GLSL.AIR_FRAGMENT}`, u, { rays: true }) : null,
      calm: o.air ? quadMaterial(GLSL.CALM_FRAGMENT, { from: { value: null }, texel: { value: new THREE.Vector2() } }) : null,
      down: quadMaterial(GLSL.DOWN_FRAGMENT, own({ from: { value: null }, texel: { value: new THREE.Vector2() }, first: { value: 0 } })), up: quadMaterial(GLSL.UP_FRAGMENT, { from: { value: null }, texel: { value: new THREE.Vector2() }, amount: { value: 1 } }, { blend: true }),
      composite: quadMaterial(`${o.air ? '#define OP_AIRLIGHT\n' : ''}${o.glow ? '#define OP_GLOW\n' : ''}${o.edges ? '' : '#define OP_LAST\n'}${GLSL.COMPOSITE_FRAGMENT}`, u, { rays: true }),
      edge: quadMaterial(GLSL.EDGE_FRAGMENT, { from: { value: null }, texel: { value: new THREE.Vector2() }, sharpen: { value: 0 } }),
    };
  }
  #dropPrograms() { if (this.materials) for (const m of Object.values(this.materials)) m?.dispose(); this.materials = null; }
  #dropStuff() { this.stuff?.dispose(); this.stuff = null; }
  #dropVolume() { if (this.volumeTextures) for (const set of this.volumeTextures) for (const t of set) t.dispose(); this.volumeTextures = null; this.volume = null; this.upload = null; this.u.opSkyVol.value = this.u.opLampVol.value = this.u.opLampDir.value = null; }

  // ------------------------------------------------------------------ targets
  /** A small-float picture where the card can draw one (four bytes a pixel, as an ordinary one), half floats, or bytes. */
  colourType() {
    if (this.colour) return this.colour; const e = this.game.renderer.extensions;
    if (e?.has?.('EXT_color_buffer_float')) this.colour = { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' };
    else if (e?.has?.('EXT_color_buffer_half_float')) this.colour = { type: THREE.HalfFloatType, format: THREE.RGBAFormat };
    else this.colour = { type: THREE.UnsignedByteType, format: THREE.RGBAFormat };
    return this.colour;
  }
  releaseTargets() { const t = this.targets; if (!t) return; for (const x of [t.scene, t.copy, t.air, t.calm, t.film, ...t.glow]) x?.dispose(); this.targets = null; }
  ensureTargets() {
    const r = this.game.renderer; r.getDrawingBufferSize(this.size); const scale = this.renderScale, { width, height } = shaderTargetSize(this.size.x, this.size.y, scale), old = this.targets;
    this.sharpen = scale < .999 || width < this.size.x ? Math.min(.9, .35 + (1 - scale) * 1.5) : 0;
    if (old && old.scene.width === width && old.scene.height === height) return; this.releaseTargets();
    const colour = { ...this.colourType(), minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }, q = QUALITIES[this.quality];
    const world = () => { const t = new THREE.WebGLRenderTarget(width, height, { ...colour, depthBuffer: true, stencilBuffer: true }); t.depthTexture = new THREE.DepthTexture(width, height, THREE.UnsignedInt248Type); t.depthTexture.format = THREE.DepthStencilFormat; return t; };
    const small = k => new THREE.WebGLRenderTarget(Math.max(1, Math.ceil(width / k)), Math.max(1, Math.ceil(height / k)), { ...colour, depthBuffer: false });
    const t = this.targets = { scene: world(), copy: world(), air: q.air ? small(4) : null, calm: q.air ? small(4) : null, glow: Array.from({ length: q.glowLevels }, (_, i) => small(4 << i)), film: new THREE.WebGLRenderTarget(width, height, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }), copyReady: false };
    const u = this.u; u.sceneColor.value = t.scene.texture; u.sceneDepth.value = t.scene.depthTexture; u.air.value = t.calm?.texture ?? null; if (t.air) u.airTexel.value.set(1 / t.air.width, 1 / t.air.height); u.glow.value = t.glow[0].texture; u.opDepth.value = t.copy.depthTexture; u.opCopy.value = t.copy.texture; u.opCopied.value = 0;
  }
  judgeFrame() { const at = now(), ms = this.lastFrameAt ? at - this.lastFrameAt : 0; this.lastFrameAt = at; if (this.fixedScale == null) this.governor.frame(ms); }

  // ------------------------------------------------------------------ the light of the voxels
  #voxels(dt) {
    if (!this.switches.volume) return; const g = this.game, r = g.renderer, u = this.u, side = this.spend.voxels; if (this.volume && this.volume.size !== side) this.#dropVolume();
    if (!this.volume) {
      this.volume = new VoxelLight(side); const S = this.volume.size;
      this.volumeTextures = this.volume.sets.map(set => [set.sky, set.lamp, set.dir].map(data => { const t = new THREE.Data3DTexture(data, S, S, LAYERS); Object.assign(t, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, unpackAlignment: 4, generateMipmaps: false }); return t; }));
    }
    const v = this.volume;
    // A finished square goes to the card one picture a frame, and is shown when all of it is there.
    if (!this.upload) { const first = !v.ready; if (v.update(dt, g.shaderFocus?.point ?? g.camera.position, g.world, g.blockLighting?.chunks, 2.5)) this.upload = { set: v.sets.indexOf(v.front), next: 0, all: first }; }
    if (this.upload) {
      const p = this.upload, textures = this.volumeTextures[p.set], data = v.sets[p.set];
      do { const skip = p.next > 0 && !data.lamps; if (!skip) { textures[p.next].needsUpdate = true; r.initTexture?.(textures[p.next]); } p.next++; } while (p.next < 3 && p.all);
      if (p.next >= 3) { u.opSkyVol.value = textures[0]; u.opLampVol.value = textures[1]; u.opLampDir.value = textures[2]; u.opVol.value.set(data.ox, data.oz, 1 / v.size, data.lamps ? 1 : 0); this.upload = null; }
    }
  }

  /** The game's other lit materials, found twice a second. */
  #figures(dt) {
    if (!this.switches.volume || (this.figureClock += dt) < .5) return; this.figureClock = 0; const mine = new Set(this.#terrain());
    const look = m => { if (!m || mine.has(m) || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial) || this.patches.has(m)) return; this.patches.add(m, shader => { if (this.enabled && this.switches.volume) patchFigure(shader, this.u); }, () => this.enabled && this.switches.volume ? 'figure' : 'off'); };
    this.game.scene.traverse(o => { if (!o.isMesh) return; if (Array.isArray(o.material)) o.material.forEach(look); else look(o.material); });
  }

  // ------------------------------------------------------------------ a frame
  #values(dt) {
    const g = this.game, u = this.u, c = g.camera, sky = g.sky, q = this.spend, s = this.switches; c.updateMatrixWorld();
    const rain = g.weather?.rainIntensity || 0, flash = g.weather?.flashIntensity || 0, outdoor = Boolean(sky && !sky.disabled); this.time += dt;
    const sun = sky?.sunDirection ?? this.v[0].set(.4, .8, .3).normalize(), h = this.hour = hourLight(sun.y, rain, flash), set = (k, a) => u[k].value.set(a[0], a[1], a[2]);
    set('opZenith', h.zenith); set('opHorizon', h.horizon); set('opGlow', h.glow); set('opDirect', h.direct); set('opUp', h.up); set('opSide', h.side); set('opDown', h.bounce); set('opLeast', [.0085, .0090, .0105]);
    u.opSun.value.copy(sun); u.opLight.value.copy(sun); if (sun.y <= 0) u.opLight.value.negate(); u.opEye.value.copy(c.position); u.opTime.value = g.textures?.waterUniforms?.uTime?.value ?? this.time; u.opWet.value = Math.sqrt(rain); /* the game lets the rain come and go slowly; the ground is wet a little before and after */ u.opRain.value = rain; u.opDay.value = h.day;
    if (!outdoor) { const a = g.ambientLight, k = a ? a.intensity / Math.PI : .3, col = a?.color ?? { r: 1, g: 1, b: 1 }, flat = [col.r * k, col.g * k, col.b * k]; set('opDirect', [0, 0, 0]); set('opUp', flat); set('opSide', flat.map(v => v * .8)); set('opDown', flat.map(v => v * .55)); const f = g.scene.fog?.color ?? col; for (const key of ['opZenith', 'opHorizon']) set(key, [f.r, f.g, f.b]); set('opGlow', [0, 0, 0]); set('opLeast', flat.map(v => v * .6)); h.direct = [0, 0, 0]; }
    const wind = g.sky?.uniforms?.uTime?.value ?? this.time; u.opCloud.value.set(wind * .0011, wind * .00045, .545 - rain * .30, 160);
    // The eye, and the rays from it.
    const e = c.matrixWorld.elements, p = c.projectionMatrix.elements, tx = 1 / p[0], ty = 1 / p[5], ox = p[8] / p[0], oy = p[9] / p[5]; this.forward.set(-e[8], -e[9], -e[10]);
    u.opRays.value.set(e[0] * tx, e[4] * ty, -e[8] + e[0] * ox + e[4] * oy, 0, e[1] * tx, e[5] * ty, -e[9] + e[1] * ox + e[5] * oy, 0, e[2] * tx, e[6] * ty, -e[10] + e[2] * ox + e[6] * oy, 0, 0, 0, 0, 1);
    u.opForward.value.copy(this.forward); u.opNearFar.value.set(c.near, c.far); u.opCameraWorld.value.copy(c.matrixWorld);
    // The air: thin at noon, thicker at the two ends of the day and in rain.
    const fog = g.scene.fog, low = Math.max(0, 1 - Math.abs(sun.y - .06) / .24); const haze = s.haze ? .0016 + low * .0022 + rain * .0042 + (1 - h.day) * .0016 : 0; const near = fog?.near ?? 1e4, far = fog?.far ?? 2e4;
    u.opFog.value.set(outdoor ? haze : 0, .034, near, Math.max(far, near + 1)); u.opOutdoor.value = outdoor ? 1 : 0; if (fog) u.opFogFlat.value.set(fog.color.r, fog.color.g, fog.color.b);
    const under = Boolean(g.isUnderwater), surface = g.underwaterSurfaceY ?? c.position.y + 1; u.opUnder.value.set(under ? 1 : 0, surface, 0, 0); u.opSurface.value = surface;
    const bright = .10 + .9 * luminance(h.up) * 2.2 + luminance(h.direct) * .35; set('opWaterFog', [.010 * bright, .078 * bright, .150 * bright]); set('opWaterTake', [.115, .036, .022]);
    const dim = 1 - h.day; u.opAir.value.set(under ? .030 * (h.direct[1] > 0 ? 1 : 0) : outdoor ? .0042 + low * .0040 + rain * .001 : 0, .010 + dim * .016 + rain * .012, under ? 26 : 44, under ? 1 : 0); u.opRelief.value = 1; u.opSaturation.value = 1.07;
    // The eye settles in about a second.
    let at = 1; const eye = this.volume?.ready && s.volume && outdoor ? this.volume.at(c.position.x, c.position.y, c.position.z) : null; if (eye) at = eye.sky;
    const falling = (luminance(h.up) * 1.05 + luminance(h.direct) * .42) * at + (eye ? (eye.r * .3 + eye.g * .6 + eye.b * .1) * .55 : 0), want = s.eye ? eyeExposure(falling) : eyeExposure(luminance(h.up) + luminance(h.direct) * .42);
    this.exposure = this.settled ? this.exposure + (want - this.exposure) * Math.min(1, dt * 1.8) : want; this.settled = true; u.opExposure.value = this.exposure;
    // The sun's map stands over what the eye looks at, a whole texel at a time so that its edges hold still.
    const light = g.sunLight; if (light) {
      if (q.reach !== this.sunReach) { this.#sunMap(); this.sunClock = 1; }
      const dir = u.opLight.value, right = this.v[1].set(0, 1, 0).cross(dir); if (right.lengthSq() < .01) right.set(1, 0, 0); right.normalize(); const up = this.v[2].crossVectors(dir, right).normalize(), texel = q.reach * 2 / this.sunSize, f = this.v[3].set(this.forward.x, 0, this.forward.z); if (f.lengthSq() > 1e-6) f.normalize();
      const mid = this.v[0].copy(c.position).addScaledVector(f, q.reach * .55); mid.y = Math.min(mid.y, 40); if (g.shaderFocus) mid.copy(g.shaderFocus.point); mid.addScaledVector(right, Math.round(mid.dot(right) / texel) * texel - mid.dot(right)).addScaledVector(up, Math.round(mid.dot(up) / texel) * texel - mid.dot(up));
      if (this.sunClock >= 1 / q.sunHz - .002) { this.sunClock = 0; light.shadow.needsUpdate = true; (this.sunAt ??= new THREE.Vector3()).copy(mid).addScaledVector(dir, light.shadow.camera.far / 2); (this.sunTo ??= new THREE.Vector3()).copy(mid); } this.sunClock += dt;
      light.target.position.copy(this.sunTo); light.position.copy(this.sunAt); u.opShadowMatrix.value = light.shadow.matrix; u.opShadowTexel.value.set(1 / this.sunSize, texel, 1); 
    }
  }

  /** The game's lights and fog as ours for the length of a frame. Returns what puts them back. */
  #lend() {
    const g = this.game, h = this.hour, u = this.u, back = [], keep = (o, k, v) => { const was = o[k]; o[k] = v; back.push(() => { o[k] = was; }); };
    const colour = (light, a, by) => { const was = light.color.clone(), i = light.intensity; light.color.setRGB(a[0], a[1], a[2]); light.intensity = by; back.push(() => { light.color.copy(was); light.intensity = i; }); };
    const s = g.sunLight; if (s) { colour(s, h.direct, Math.PI); if (g.world?.dimension) s.visible = s.visible; }
    const a = g.ambientLight, up = u.opUp.value, side = u.opSide.value, down = u.opDown.value;
    if (a) { colour(a, a.isHemisphereLight ? [(up.x + side.x) * .5, (up.y + side.y) * .5, (up.z + side.z) * .5] : [side.x, side.y, side.z], Math.PI); if (a.groundColor) { const was = a.groundColor.clone(); a.groundColor.setRGB(down.x + side.x * .3, down.y + side.y * .3, down.z + side.z * .3); back.push(() => a.groundColor.copy(was)); } }
    if (g.moonLight) keep(g.moonLight, 'visible', false);
    if (this.switches.volume) for (const l of g.blockLighting?.lights || []) keep(l, 'visible', false);
    const f = g.scene.fog; if (f) { keep(f, 'near', 1e7); keep(f, 'far', 2e7); }
    if (g.sky?.mesh) { const shown = g.sky.mesh.visible; keep(g.sky.mesh, 'visible', false); keep(this.sky, 'visible', shown); }
    if (!g.isUnderwater && u.opOutdoor.value && g.scene.background?.isColor) { const was = g.scene.background.clone(); g.scene.background.setRGB(h.horizon[0], h.horizon[1], h.horizon[2]); back.push(() => g.scene.background.copy(was)); }
    if (g.isUnderwater && g.scene.background?.isColor) { const w = u.opWaterFog.value, was = g.scene.background.clone(); g.scene.background.setRGB(w.x, w.y, w.z); back.push(() => g.scene.background.copy(was)); }
    // Snow has its own fill in the game's program, held below white: ours lights it like everything else.
    for (const m of this.#terrain()) if (m.userData.snowDaylight) keep(m.userData.snowDaylight, 'value', 0);
    return () => { for (let i = back.length - 1; i >= 0; i--) back[i](); };
  }

  render(dt = 0) {
    if (!this.enabled) { this.#plain(); return; }
    const g = this.game, r = g.renderer; let back = null; const canvas = r.getRenderTarget?.() ?? null;
    try {
      this.judgeFrame(); this.ensureTargets(); this.#voxels(dt); this.#figures(dt); this.#values(dt); back = this.#lend();
      const t = this.targets, m = this.#programs(), o = this.on, u = this.u;
      r.setRenderTarget(t.scene); r.clear(); this.#world(); back(); back = null;
      if (o.gloss && o.mirror) this.#copy(); // for the next frame's floors: the finished picture, water and all
      // The sun's map is there once the world is drawn; without one (no sun light) the air is not lit.
      const sunMap = g.sunLight?.shadow.map?.depthTexture ?? null; u.opSunMap.value = sunMap; u.opHasMap.value = sunMap ? 1 : 0;
      if (m.air && !sunMap) { r.setRenderTarget(t.calm); r.clear(); } else if (m.air) { this.#draw(m.air, t.air); m.calm.uniforms.from.value = t.air.texture; m.calm.uniforms.texel.value.set(1 / t.air.width, 1 / t.air.height); this.#draw(m.calm, t.calm); }
      if (o.glow) this.#glow(m, t);
      this.#draw(m.composite, o.edges ? t.film : canvas);
      if (o.edges) { const e = m.edge.uniforms; e.from.value = t.film.texture; e.texel.value.set(1 / t.film.width, 1 / t.film.height); e.sharpen.value = this.sharpen; this.#draw(m.edge, canvas); }
    } catch (error) {
      back?.(); this.setEnabled(false, false); r.setRenderTarget(canvas); r.clear(); r.render(g.scene, g.camera); console.warn(`${TITLE} switched off after a rendering error:`, error);
    }
  }
  #draw(material, target) { const r = this.game.renderer; this.quad.material = material; r.setRenderTarget(target); r.render(this.quadScene, this.quadCamera); }
  #glow(m, t) {
    const d = m.down.uniforms, u = m.up.uniforms, g = t.glow; let from = t.scene;
    for (let i = 0; i < g.length; i++) { d.from.value = from.texture; d.texel.value.set(1 / from.width, 1 / from.height); d.first.value = i ? 0 : 1; this.#draw(m.down, g[i]); from = g[i]; }
    for (let i = g.length - 1; i > 0; i--) { u.from.value = g[i].texture; u.texel.value.set(1 / g[i].width, 1 / g[i].height); u.amount.value = .85; this.#draw(m.up, g[i - 1]); }
  }
  #world() {
    const g = this.game, r = g.renderer, hidden = hideOutOfViewMobs(g), details = g.mobDetailLod ? hideDistantMobDetails(g) : [];
    try {
      const water = this.waterFailed ? null : g.textures?.waterMaterial ?? null;
      if (!water) { r.render(g.scene, g.camera); return; }
      this.waterPass ??= new OpusWaterPass(this);
      // The game's pass asks the renderer for a copy of the picture; ours hands it the depth as well.
      this.lender ??= { getRenderTarget: () => r.getRenderTarget(), getDrawingBufferSize: v => r.getDrawingBufferSize(v), render: (s, c) => r.render(s, c), copyFramebufferToTexture: () => this.#copy() };
      try { this.waterPass.render(this.lender, g.scene, g.camera, water, { waterMeshes: this.waterMeshes() }); }
      catch (error) { this.waterFailed = true; console.warn('Water switched to its plain look after a rendering error:', error); this.waterSwap.restore(); r.setRenderTarget(this.targets.scene); r.clear(); r.render(g.scene, g.camera); }
    } finally { restoreHidden(details); restoreHidden(hidden); }
  }
  #copy() {
    const r = this.game.renderer, t = this.targets; if (!t.copyReady) { r.initRenderTarget?.(t.copy); t.copyReady = true; }
    r.copyTextureToTexture(t.scene.texture, t.copy.texture); r.copyTextureToTexture(t.scene.depthTexture, t.copy.depthTexture); r.setRenderTarget(null); r.setRenderTarget(t.scene);
    const c = this.game.camera; this.u.opMirrorMatrix.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.u.opCopied.value = 1;
  }
  * waterMeshes() { const chunks = this.game.world?.chunks; if (!chunks) return; for (const c of chunks.values()) if (c.waterMesh) yield c.waterMesh; }

  /** Switched off: the plain world, as the game draws it without a shader. */
  #plain() {
    const g = this.game, r = g.renderer; this.plainWater ??= new WaterPass(); const canvas = r.getRenderTarget?.() ?? null;
    const world = () => { const hidden = hideOutOfViewMobs(g); try { this.plainWater.render(r, g.scene, g.camera, g.textures?.waterMaterial ?? null, { waterMeshes: this.waterMeshes() }); } finally { restoreHidden(hidden); } };
    if (!this.edgeAntialiasing) { this.#releasePlain(); r.setRenderTarget(canvas); r.clear(); world(); return; }
    r.getDrawingBufferSize(this.size); const w = Math.max(1, Math.round(this.size.x)), h = Math.max(1, Math.round(this.size.y));
    if (this.plain?.target.width !== w || this.plain?.target.height !== h) { this.#releasePlain(); const target = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, stencilBuffer: true }); this.plain = { target, material: new THREE.ShaderMaterial({ vertexShader: GLSL.QUAD_VERTEX, fragmentShader: edgeAntialiasFragment, depthTest: false, depthWrite: false, uniforms: { sceneColor: { value: target.texture }, sceneTexel: { value: new THREE.Vector2(1 / w, 1 / h) } } }) }; }
    r.setRenderTarget(this.plain.target); r.clear(); world(); r.setRenderTarget(canvas); r.clear(); this.quad.material = this.plain.material; r.render(this.quadScene, this.quadCamera);
  }
  #releasePlain() { this.plain?.target.dispose(); this.plain?.material.dispose(); this.plain = null; }

  dispose() {
    this.button?.removeEventListener('click', this.click); if (this.enabled) { this.enabled = false; this.#off(); } this.#releasePlain(); this.plainWater?.dispose(); this.#dropStuff();
    if (this.pictures) for (const t of Object.values(this.pictures)) t.dispose(); this.pictures = null; this.quad.geometry.dispose();
  }
}

function now() { return globalThis.performance?.now?.() ?? Date.now(); }
export function createShader(game, options) { return new OpusShader(game, options); }
