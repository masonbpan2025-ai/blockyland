// The films' look (the user, 2026-12-22: "Opus shader + Fable 128x looks good. Let's use this setup as default setup for all
// films"): the Daylight Shader (src/shaders/opus) with the Fable 128x textures, on every block a film draws and in its sky.
//
// The film keeps its own renderer (cineRender.js: the lens, the exposure, the grade) and its own lights (cineLook.js, a clip's
// light()): this file only gives the BLOCKS the shader's program, fed from the film's sun and fill, so a night stays the film's
// night and a face keeps the exposure its look set. What the blocks gain: relief and wide patterns, shine, the light of the room
// by the block (sky through a window, lamps round a corner), the soft sun shadow, a leaf the sun shines through, haze.
//
//   createStage() puts it on the stage (stage.filmLook); meshWorld() asks it for its materials; the director awaits prepare().
//   Off (the look the films had before 2026-12-22): ?filmlook=off on the page, createStage({ filmLook: false }), or
//   window.__THEATER_CONFIG__.filmLook = false (build-theater.mjs --film-look=off).
//
// The textures are in film/look/ (made by src/shaders/showcase/prepare_packs.py); a bundle carries them in look/.
import * as T from 'three';
import * as GLSL from '../shaders/opus/glsl.js';
import { definesFor, patchTerrain } from '../shaders/opus/materials.js';
import { hourLight, luminance } from '../shaders/opus/palette.js';
import { noisePixels, repeating, stuffPixels, wavePixels } from '../shaders/opus/pictures.js';
import { VoxelLight, LAYERS } from '../shaders/opus/voxelLight.js';
import { PackMaterials } from '../shaders/showcase/packMaterial.js';
import { enableBlockEmission } from '../blockGeometry.js';
import { filterAtlasMaterial } from '../atlasFiltering.js';

export { here as atHome };
export const FILM_PACK = 'fable-128';
/** The block light is laid in squares this wide, on a grid of this many blocks: the same picture whichever way a frame is reached. */
export const SPOT = 96, SPOT_GRID = 32;
/** The shader's own film curve is lighter than the film's (cineRender.js, ACES): its sky and shade are raised by this to look the same through it. */
const GAIN = 1.4, SKY_GAIN = 1.15; // (the sky less: through a window it would glare)
const KEEP = 12; // squares held at once, about 2.4 MB each (7 with lamps in them)

/** What a film gets that says nothing. */
export const BY_DEFAULT = true; // (the user, 2026-12-22: "Let's use this setup as default setup for all films")
/** Where that holds: on the machine that has film/look/ (a dev server, a bundle, a render). Not on the public site, which does not carry
 *  the textures, and not on a cast or structure page (build-inspectors.mjs has its own switch). */
const here = (at = globalThis.location, inspector = globalThis.__INSPECT_FILM__) => !inspector && (!at?.hostname || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(at.hostname));
/** Is the look on? The page's address first, then the bundle's settings, then what the film asked for. */
export function filmLookWanted(asked, search = globalThis.location?.search ?? '', config = globalThis.__THEATER_CONFIG__, home = here()) {
  const q = new URLSearchParams(search).get('filmlook'); if (q !== null) return q !== 'off' && q !== '0';
  if (config?.filmLook !== undefined) return config.filmLook !== false; return asked ?? (BY_DEFAULT && home);
}
/** The middle of the square that lights what a lens at `eye` looks at: 20 blocks on, or less where its subject is nearer. */
export function spotOf(eye, look) {
  const dx = look.x - eye.x, dz = look.z - eye.z, d = Math.hypot(dx, dz), k = d > 1e-6 ? Math.min(20, d) / d : 0, at = v => Math.round(v / SPOT_GRID) * SPOT_GRID;
  return [at(eye.x + dx * k), at(eye.z + dz * k)];
}
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/**
 * The film's light in the shader's terms. `direct`, `sky`, `ground`: a light's colour times its strength, linear, as three.js holds
 * them (a white wall in full sun gives back direct / PI). By day the shade takes the shader's colours, at the strength the sun has
 * here; at night, in a room or under a weak sun it stays the film's own.
 */
export function filmLight({ height, direct, sky, ground }) {
  const per = v => v.map(x => x / Math.PI), sun = per(direct), h = hourLight(height), over = per(sky), under = per(ground), beside = mix(under, over, .5);
  const strong = luminance(h.direct), now = luminance(sun), day = height > 0 && strong > .1 ? Math.min(1, now / .7) * h.day : 0, k = strong > .1 ? now / strong : 0, w = .8 * day;
  const its = c => c.map(v => v * k * GAIN);
  return { sun: sun.map(v => v * (1 + .15 * w)), lamps: 1 - .55 * w, up: mix(over, its(h.up), w), side: mix(beside, its(h.side), w), down: mix(under, its(h.bounce), w), least: beside.map(v => v * (.44 - .20 * w)), hour: h, day: w };
}

const LAMPS = T.ShaderChunk.lights_fragment_begin; // the film's fires and lamps, without the suns: ours take their place
const lampChunk = () => { const a = LAMPS.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), b = LAMPS.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (a < 0 || b < a) throw new Error('filmLook: three.js has changed lights_fragment_begin'); return LAMPS.slice(0, a) + LAMPS.slice(b); };
function must(s, from, to) { if (!s.includes(from)) throw new Error(`filmLook: no "${from.slice(0, 50)}" in the program`); return s.replace(from, () => to); }
/** A clip that paints a block anew in the atlas names its new mean colour in `textures.repainted` ({ mud: [r, g, b] }, 0-255): the pack's
 *  picture of that block is brought to that colour, its detail kept. `data` is loadPack's; a picture is brought there once. */
export function repaint(data, colours) {
  const done = data.repainted ??= {}; let base = 0;
  for (const [name, { w, h }] of Object.entries(data.surfaces)) {
    const to = colours?.[name], n = w * h;
    if (to && !done[name]) { done[name] = to; const sum = [0, 0, 0], first = data.colour[0], size = first.width * first.height * 4;
      for (let i = base * size; i < (base + n) * size; i += 4) for (let c = 0; c < 3; c++) sum[c] += first.data[i + c];
      const by = sum.map((v, c) => to[c] / Math.max(1, v / (n * size / 4)));
      for (const m of data.colour) { const one = m.width * m.height * 4; for (let i = base * one; i < (base + n) * one; i += 4) for (let c = 0; c < 3; c++) m.data[i + c] = Math.min(255, m.data[i + c] * by[c]); } }
    base += n;
  }
  return data;
}

/** How much of the fog lies before a point `d` metres off, in either of three.js's fogs: from near to far (T.Fog), or thickening (T.FogExp2). The studio logo
 *  has the second; the program knew only the first, did not compile, and the studio's floor was not drawn (episodes 5 to 9, clip 0, 2026-12-24). */
const FOG_END = `#ifdef FOG_EXP2
#define opFogEnd(d) (1.0 - exp(-fogDensity * fogDensity * (d) * (d)))
#else
#define opFogEnd(d) smoothstep(fogNear, fogFar, (d))
#endif
`;
/** The shader's terrain program, for a film: with its point and spot lights, its shadow's strength and its fog. */
export function patchFilmTerrain(shader, defines, uniforms) {
  patchTerrain(shader, defines, uniforms, { lights: `#include <lights_lambert_fragment>\n${lampChunk()}` });
  let f = shader.fragmentShader;
  f = must(f, 'uniform vec3 opUp,', `${FOG_END}uniform float opShadowK, opFilmSky, opHaze, opLampK;\nuniform vec3 opUp,`);
  f = must(f, '/*op_lit*/', 'opLit = mix(1.0, opLit, opShadowK);');
  f = must(f, 'opLamp *= 1.0 - 0.92', 'opLamp *= opLampK; opLamp *= 1.0 - 0.92');
  f = must(f, '/*op_lamps*/', 'outgoingLight += reflectedLight.directDiffuse * (1.0 - opMetal * 0.6) * mix(1.0, opCrack, 0.6);\n#ifdef OP_GLASS\n  if (opKind.a < 0.75) outgoingLight *= 0.5; // the pack\'s glass has twice the frame of the old: as bright, a window\'s bloom veiled the room\n#endif');
  // Near by the sun comes through a leaf; far off the leaves of a clump shade each other, and a row of reeds glowed through the haze.
  if (defines.includes('OP_LEAF')) f = must(f, 'opThrough = opThrough * opThrough * opThrough;', 'opThrough = opThrough * opThrough * opThrough * (1.0 - 0.85 * smoothstep(16.0, 48.0, distance(opEye, vOpP)));');
  // Under the shader's sky the distance goes into that sky, before the exposure; under a film's own sky the fog is the film's.
  f = must(f, '/*op_far*/', `#ifdef USE_FOG
    if (opFilmSky > 0.5) { vec3 opD = -opV; float opEnd = opFogEnd(vFogDepth), opAirK = min(1.0 - exp(-opHaze * opFar), 0.85);
      outgoingLight = mix(outgoingLight, opSky(normalize(vec3(opD.x, max(opD.y, 0.0) + 0.02, opD.z))), max(opEnd, opAirK)); }
  #endif`);
  f = must(f, '/*op_fog*/', `#ifdef USE_FOG
    if (opFilmSky < 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, opFogEnd(vFogDepth));
  #endif`);
  shader.fragmentShader = f;
}

/** The shader's sky, for a film: its sun a white disc, not a lamp. At the game's nine times its light it burned a window white. */
export const filmSkyFragment = () => must(must(GLSL.SKY_FRAGMENT, 'void main() {', 'uniform vec4 opPale;\nvoid main() {'), 'c += sunColour * disc * 9.0;', 'c = mix(c, opPale.rgb, opPale.a); c += sunColour * disc * (1.0 - opPale.a) * 2.5;');

/**
 * The sky's colours as a clip asks for them, by the game's own two values (src/sky.js): `rain` (uRain, 0-1) closes it to grey cloud,
 * `white` (uFlash, 0-1) pales it, clouds and all. The scene's light is not touched: a clip sets that itself. `open` is the sky before
 * it is paled (the dome pales its clouds with it); `zenith` and `horizon` are what the distance and the water take.
 * `level` (scene.userData.skyLevel; 1): how bright all of it is. A window or a doorway seen from a dark room burns white at the room's
 * exposure: a shot there asks for less, 0.3-0.6, and sets it back to 1 for the next.
 */
export function filmSky(height, { rain = 0, white = 0, level = 1 } = {}) {
  const one = x => Math.min(1, Math.max(0, x || 0)), h = hourLight(height, one(rain)), pale = one(white) * .85, gain = Math.max(0, level), up = c => c.map(v => v * SKY_GAIN * gain);
  const tone = (.10 + .90 * h.day) * gain, to = [.60 * tone, .655 * tone, .72 * tone], open = { zenith: up(h.zenith), horizon: up(h.horizon) };
  return { open, zenith: mix(open.zenith, to, pale), horizon: mix(open.horizon, to, pale), glow: up(h.glow).map(v => v * (1 - pale)), direct: up(h.direct), pale: [...to, pale], day: h.day, rain: one(rain) };
}

/** The shader's water, for a film: what lies behind it only where a copy of the picture was made (opCopied), and the film's distance. */
export function filmWaterFragment({ steps, volume = true }) {
  let f = `${volume ? '#define OP_VOLUME\n' : ''}#define OP_SKYCLOUDS\n#define OP_CAUSTICS\n#define OP_SSR ${steps}\n${FOG_END}${GLSL.WATER_FRAGMENT}`;
  f = must(f, 'uniform sampler2D opWaves;', 'uniform sampler2D opWaves;\nuniform float opCopied, opHaze, opFilmSky;');
  f = must(f, 'float through = max(opAway(uv) - ahead, 0.0);', 'float through = opCopied > 0.5 ? max(opAway(uv) - ahead, 0.0) : 5.0;');
  f = must(f, 'float past = opAway(at) - ahead;', 'float past = opCopied > 0.5 ? opAway(at) - ahead : through;');
  f = must(f, 'vec3 behind = texture2D(tRefraction, at).rgb;', 'vec3 behind = opCopied > 0.5 ? texture2D(tRefraction, at).rgb : opWaterFog;');
  f = must(f, 'if (hit.z > 0.0) mirrored', 'if (opCopied > 0.5 && hit.z > 0.0) mirrored');
  f = must(f, 'if (hit.z < 0.0) mirrored', 'if (opCopied > 0.5 && hit.z < 0.0) mirrored');
  // The sun's net on the floor comes in with the depth, and less on what is pale already: a deck just awash wore it as a yellow net.
  f = must(f, 'behind *= 1.0 + min(a, b) * 3.4 * lit * exp(-deep * 0.22) * smoothstep(0.05, 0.5, deep) * min(1.0, opDirect.g);', 'behind *= 1.0 + min(a, b) * 3.4 * lit * exp(-deep * 0.22) * smoothstep(0.2, 1.8, deep) * min(1.0, opDirect.g) / (1.0 + 2.0 * max(behind.r, max(behind.g, behind.b)));');
  return must(f, 'gl_FragColor = vec4(max(colour, vec3(0.0)), 1.0);', `#ifdef USE_FOG
    { float end = opFogEnd(ahead), haze = min(1.0 - exp(-opHaze * dist), 0.85); colour = mix(colour, opFilmSky > 0.5 ? opSky(normalize(vec3(-V.x, max(-V.y, 0.0) + 0.02, -V.z))) : fogColor, max(end, haze)); }
  #endif
  gl_FragColor = vec4(max(colour, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`);
}

/** The tiles a mesh's faces show, by the atlas's own names. */
export function tilesOf(uv, tileCoords, grid, into = new Set()) {
  const at = new Map(); for (const [name, t] of Object.entries(tileCoords)) at.set((grid - 1 - t.row) * grid + t.col, name);
  const seen = new Set(), a = uv.array;
  for (let i = 0; i + 7 < a.length; i += 8) { const u = (a[i] + a[i + 2] + a[i + 4] + a[i + 6]) / 4, v = (a[i + 1] + a[i + 3] + a[i + 5] + a[i + 7]) / 4; seen.add(Math.floor(v * grid) * grid + Math.floor(u * grid)); } // the middle of each face
  for (const k of seen) { const n = at.get(k); if (n) into.add(n); } return into;
}

export function createFilmLook({ renderer, textures, scene, camera, sun, hemi, world }, { exporting = false } = {}) {
  const v3 = () => ({ value: new T.Vector3() }), n = (x = 0) => ({ value: x }), tex = () => ({ value: null }), v4 = (...a) => ({ value: new T.Vector4(...a) });
  const u = {
    opZenith: v3(), opHorizon: v3(), opGlow: v3(), opSun: v3(), opDirect: v3(), opLight: v3(), opEye: v3(), opTime: n(), opWet: n(), opRain: n(), opDay: n(1),
    opUp: v3(), opSide: v3(), opDown: v3(), opLeast: v3(), opNoise: tex(), opCloud: v4(0, 0, .545, 160), opShadowMatrix: { value: new T.Matrix4() }, opShadowTexel: v3(),
    opSkyVol: tex(), opLampVol: tex(), opLampDir: tex(), opVol: v4(), opStuff: tex(), opRelief: n(1), opEmit: n(1), opParallax: { value: new T.Vector2(.055, 16) }, opRays: { value: new T.Matrix4() },
    opShadowK: n(1), opFilmSky: n(0), opHaze: n(0), opLampK: n(1),
    opWaves: tex(), opForward: v3(), opWaterFog: v3(), opDepth: tex(), opNearFar: { value: new T.Vector2(.1, 1000) }, opMirrorMatrix: { value: new T.Matrix4() }, opCopied: n(0),
  };
  const on = { volume: true, relief: true, gloss: true, mirror: 0, wet: false, cloudshade: false, parallax: exporting ? 26 : 14, packShade: exporting ? 5 : 0 };
  u.opNoise.value = repeating(noisePixels());
  { const d = new T.DataTexture(stuffPixels(textures.tileCoords, textures.atlasGridSize), textures.atlasGridSize, textures.atlasGridSize); d.needsUpdate = true; u.opStuff.value = d; }
  textures.renderer ??= renderer;
  // The pack lies on the materials made below; PackMaterials patches a list it is given, so ours are handed to it one by one.
  const pack = new PackMaterials(textures, renderer, []), made = new Set(), used = new Set();
  const api = { uniforms: u, sky: null, spots: new Map(), stats: { spots: 0, ms: 0 }, lamps: new Map() };

  // ------------------------------------------------------------------ the blocks' materials
  // The cut-outs' thresholds differ by a hair, so that a film's merge of its chunks never puts one kind under another's program.
  const KINDS = { opaque: [() => textures.opaqueMaterial, .3, false], cutout: [() => textures.transparentMaterial, .301, true], light: [() => textures.lightMaterial, .299, false] };
  /** A block material of the look: 'opaque', 'cutout' (leaves, plants, glass) or 'light'. A clone of it is one too. */
  function material(kind) {
    const [source, cut, leaf] = KINDS[kind], from = source(), m = new T.MeshLambertMaterial({ map: textures.atlasTexture, vertexColors: true, side: from.side, alphaTest: cut });
    enableBlockEmission(m); filterAtlasMaterial(m, textures); pack.add(m); m.userData.filmLook = kind;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey, defines = `${definesFor(on, { leaf })}#define OP_GLASS\n`;
    m.onBeforeCompile = function (sh, r) { before.call(this, sh, r); patchFilmTerrain(sh, defines, u); };
    m.customProgramCacheKey = function () { return `${key.call(this)}|film|${kind}|${defines}`; };
    m.onBeforeRender = () => aim();
    m.clone = () => { const c = material(kind); c.color.copy(m.color); c.map = m.map; c.visible = m.visible; c.side = m.side; c.clippingPlanes = m.clippingPlanes; return c; };
    made.add(m); m.addEventListener('dispose', () => made.delete(m)); return m;
  }
  api.material = material;
  /** What meshWorld has just drawn: whose textures to load, whose lamps to light by. */
  api.meshed = (geometries, sources = [], where = null) => {
    for (const g of geometries) if (g?.attributes?.uv) tilesOf(g.attributes.uv, textures.tileCoords, textures.atlasGridSize, used);
    if (where && where === world) { api.lamps.set('film', [...(api.lamps.get('film') ?? []), ...sources]); }
  };

  // ------------------------------------------------------------------ the light by the block
  let voxels = null; const blank = new T.Data3DTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, 1); blank.needsUpdate = true;
  const volume = data => { const t = new T.Data3DTexture(data.slice(), SPOT, SPOT, LAYERS); Object.assign(t, { format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 4, generateMipmaps: false, needsUpdate: true }); return t; };
  function spot(x, z) {
    const id = `${x},${z}`, held = api.spots.get(id); if (held) { api.spots.delete(id); api.spots.set(id, held); return held; }
    const t0 = performance.now(); voxels ??= new VoxelLight(SPOT); for (const _ of voxels.build(world, api.lamps, x - SPOT / 2, z - SPOT / 2)); // eslint-disable-line no-unused-vars
    const b = voxels.back, s = { sky: volume(b.sky), lamp: b.lamps ? volume(b.lamp) : blank, dir: b.lamps ? volume(b.dir) : blank, ox: b.ox, oz: b.oz, lamps: b.lamps };
    for (const t of [s.sky, s.lamp, s.dir]) if (t !== blank) renderer.initTexture(t);
    api.spots.set(id, s); while (api.spots.size > KEEP) { const [k, old] = api.spots.entries().next().value; api.spots.delete(k); for (const t of [old.sky, old.lamp, old.dir]) if (t !== blank) t.dispose(); }
    api.stats.spots++; api.stats.ms += performance.now() - t0; return s;
  }
  /** After a film changes its blocks: their light is worked out again when next seen. */
  api.relight = () => { for (const s of api.spots.values()) for (const t of [s.sky, s.lamp, s.dir]) if (t !== blank) t.dispose(); api.spots.clear(); };

  // ------------------------------------------------------------------ a render's values, from the film's lights as they stand
  const dir = new T.Vector3(), fwd = new T.Vector3(), look = new T.Vector3(); let frame = -1;
  const rgb = (c, k) => [c.r * k, c.g * k, c.b * k], set = (k, a) => u[k].value.set(a[0], a[1], a[2]);
  function aim() {
    const now = renderer.info.render.frame; if (now === frame) return; frame = now;
    dir.subVectors(sun.position, sun.target.position).normalize(); const L = filmLight({ height: dir.y, direct: rgb(sun.color, sun.visible ? sun.intensity : 0), sky: rgb(hemi.color, hemi.intensity), ground: rgb(hemi.groundColor, hemi.intensity) });
    set('opDirect', L.sun); set('opUp', L.up); set('opSide', L.side); set('opDown', L.down); set('opLeast', L.least); u.opLampK.value = L.lamps; u.opLight.value.copy(dir);
    const e = camera.matrixWorld.elements, p = camera.projectionMatrix.elements, tx = 1 / p[0], ty = 1 / p[5], ox = p[8] / p[0], oy = p[9] / p[5]; u.opEye.value.setFromMatrixPosition(camera.matrixWorld);
    u.opRays.value.set(e[0] * tx, e[4] * ty, -e[8] + e[0] * ox + e[4] * oy, 0, e[1] * tx, e[5] * ty, -e[9] + e[1] * ox + e[5] * oy, 0, e[2] * tx, e[6] * ty, -e[10] + e[2] * ox + e[6] * oy, 0, 0, 0, 0, 1);
    const s = sun.shadow, c = s.camera; u.opShadowMatrix.value = s.matrix; u.opShadowTexel.value.set(1 / s.mapSize.x, (c.right - c.left) / s.mapSize.x, 1); u.opShadowK.value = sun.castShadow ? s.intensity ?? 1 : 0;
    if (api.sky) {
      const sky = api.sky.of.sunDirection, h = api.sky.now(), low = Math.max(0, 1 - Math.abs(sky.y - .06) / .24); u.opSun.value.copy(sky); u.opDay.value = h.day; set('opZenith', h.zenith); set('opHorizon', h.horizon); set('opGlow', h.glow); u.opRain.value = h.rain; u.opCloud.value.z = .545 - h.rain * .30;
      api.sky.light.value.fromArray(h.direct); api.sky.zenith.value.fromArray(h.open.zenith); api.sky.above.value.fromArray(h.open.horizon); api.sky.pale.value.fromArray(h.pale);
      const own = scene.userData.keepLookFog === true; u.opFilmSky.value = own ? 0 : 1; u.opHaze.value = own ? 0 : .0006 + low * .0012 + (1 - h.day) * .0008;
    } else { // a film's own sky: what shines mirrors its fog and its fill
      const f = scene.fog?.color ?? hemi.color; u.opSun.value.copy(dir); u.opDay.value = L.hour.day; set('opHorizon', [f.r, f.g, f.b]); set('opZenith', rgb(hemi.color, Math.min(1, hemi.intensity) * .7)); u.opGlow.value.set(0, 0, 0); u.opFilmSky.value = 0; u.opHaze.value = 0;
    }
    const bright = .10 + luminance(L.up) * 2 + luminance(L.sun) * .35; u.opWaterFog.value.set(.010 * bright, .078 * bright, .150 * bright); u.opNearFar.value.set(camera.near, camera.far); u.opMirrorMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    fwd.set(-e[8], -e[9], -e[10]); u.opForward.value.copy(fwd); look.copy(u.opEye.value).addScaledVector(fwd, 40); const q = spot(...spotOf(u.opEye.value, look));
    u.opSkyVol.value = q.sky; u.opLampVol.value = q.lamp; u.opLampDir.value = q.dir; u.opVol.value.set(q.ox, q.oz, 1 / SPOT, q.lamps ? 1 : 0);
  }
  api.aim = aim;

  // ------------------------------------------------------------------ the water
  // It bends and mirrors a copy of the picture: the scene is drawn without it and without what can be seen through (smoke, glass,
  // a spell), copied, and then those are drawn over it in their usual order. A frame with no water in view is drawn as ever.
  // The water goes first of them: its picture is whole, not see-through, and a splash sorted behind a patch of it was painted over.
  // (FRONT: a layer of its own. 30 is where compactFigure parks a figure's pieces (COMPACT_LAYER, "no camera draws it"): with 30 here too this pass drew every figure of a frame again, piece by piece: 7,000 draws for 18 people, 2026-12-28)
  const FRONT = 27, FIRST = -500, frustum = new T.Frustum(), seenBy = new T.Matrix4(), ball = new T.Sphere(); let wet = null, copy = null; const draw = renderer.render?.bind(renderer);
  api.water = mat => {
    if (mat.userData.filmLook) return mat; mat.userData.filmLook = 'water'; wet = mat; u.opWaves.value = repeating(wavePixels(), 256, 4);
    for (const [k, v] of Object.entries(u)) mat.uniforms[k] = v; mat.fragmentShader = filmWaterFragment({ steps: exporting ? 26 : 14 }); mat.needsUpdate = true; return mat;
  };
  function drawWithWater(s, c, target) {
    const clear = [], water = [], lights = []; seenBy.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frustum.setFromProjectionMatrix(seenBy);
    s.traverseVisible(o => {
      if (o.isLight) { lights.push(o); return; } const m = o.material; if (!m) return;
      if (m === wet) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (frustum.intersectsSphere(ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld))) { water.push(o); o.renderOrder = FIRST; } clear.push(o); } else if (Array.isArray(m) ? m.some(x => x.transparent) : m.transparent) clear.push(o);
    });
    if (!water.length) return draw(s, c);
    const { width: w, height: h } = target, d = target.depthTexture;
    if (copy?.width !== w || copy?.height !== h) { copy?.dispose(); const depthTexture = new T.DepthTexture(w, h, d.type); depthTexture.format = d.format; copy = new T.WebGLRenderTarget(w, h, { type: target.texture.type, format: target.texture.format, colorSpace: target.texture.colorSpace, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthTexture }); renderer.initRenderTarget(copy); }
    const many = target.samples > 0, masks = clear.map(o => o.layers.mask), lit = lights.map(o => o.layers.mask), eye = c.layers.mask, auto = renderer.autoClear, sunMap = renderer.shadowMap.autoUpdate, before = s.onBeforeRender;
    try {
      for (const o of clear) o.layers.mask = 0;
      // A preview's target has 4 samples a pixel: the copy is drawn, and then the whole picture. (Drawn once, as an export's is, the near
      // river of episode 3's clip 20 went missing at 7.1 and 17.8 s, and no frame was faster: 2026-12-23.)
      if (many) { renderer.setRenderTarget(copy); draw(s, c); renderer.setRenderTarget(target); } else {
      draw(s, c); renderer.copyTextureToTexture(target.texture, copy.texture); renderer.copyTextureToTexture(d, copy.depthTexture); renderer.setRenderTarget(null); renderer.setRenderTarget(target); }
      u.opCopied.value = 1; u.opDepth.value = copy.depthTexture; wet.uniforms.tRefraction.value = copy.texture; wet.uniforms.uResolution.value.set(w, h);
      renderer.shadowMap.autoUpdate = false;
      if (many) { clear.forEach((o, i) => { o.layers.mask = masks[i]; }); draw(s, c); return; }
      clear.forEach((o, i) => { o.layers.mask = masks[i] & eye ? 1 << FRONT : 0; }); for (const o of lights) o.layers.enable(FRONT);
      c.layers.set(FRONT); renderer.autoClear = false; draw(s, c);
    } finally { clear.forEach((o, i) => { o.layers.mask = masks[i]; }); lights.forEach((o, i) => { o.layers.mask = lit[i]; }); c.layers.mask = eye; renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sunMap; u.opCopied.value = 0; s.onBeforeRender = before; }
  }
  if (draw) renderer.render = (s, c) => { const target = wet && s === scene ? renderer.getRenderTarget() : null; return target?.depthTexture && target.texture.type === T.HalfFloatType ? drawWithWater(s, c, target) : draw(s, c); };

  // ------------------------------------------------------------------ the sky (cineGameLand.js gameLook asks for it)
  /** The shader's sky in place of the game's `sky` (src/sky.js), which goes on telling the hour. setTime(t): the clouds' clock. */
  api.takeSky = sky => {
    const light = v3(), zenith = v3(), above = v3(), pale = v4(); // the clouds are lit by the hour's own sun, not by a scene's key
    const m = new T.ShaderMaterial({ vertexShader: GLSL.SKY_VERTEX, fragmentShader: `#define OP_PUFF ${exporting ? 12 : 6}\n${exporting ? '#define OP_PUFF_LIT\n' : ''}${filmSkyFragment().replace(/\}\s*$/, '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}')}`, uniforms: { ...u, opDirect: light, opZenith: zenith, opHorizon: above, opPale: pale }, depthWrite: false, depthTest: true, fog: false });
    const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), m); mesh.frustumCulled = false; mesh.renderOrder = -1e3; mesh.name = 'the shader\'s sky'; mesh.onBeforeRender = () => aim(); scene.add(mesh); sky.mesh.removeFromParent(); sky.mesh = mesh; // (a clip that hides the sky hides this one)
    const horizon = new T.Color(), ask = () => ({ rain: sky.uniforms?.uRain?.value, white: sky.uniforms?.uFlash?.value, level: scene.userData.skyLevel ?? 1 });
    api.sky = { of: sky, mesh, light, zenith, above, pale, now: () => filmSky(sky.sunDirection.y, ask()), horizon: () => horizon.setRGB(...api.sky.now().horizon), setTime: t => { u.opCloud.value.set(t * .0011, t * .00045, u.opCloud.value.z, 160); u.opTime.value = t; } };
    return api.sky;
  };

  // ------------------------------------------------------------------ before the first frame
  /** Load the pictures of the blocks drawn, and lay the block light where the shots look. The director awaits it. */
  api.prepare = async ({ shots = [], poseFrame = null } = {}) => {
    const t0 = performance.now(), { loadPack, packIndex } = await import('../shaders/showcase/packLoader.js'); // (its worker is Vite's: not for Node)
    window.__SHOWCASE_DATA__ ??= import.meta.env?.DEV ? '/film/look/' : './look/';
    const index = await packIndex(); if (!index[FILM_PACK]) throw new Error(`the film look's textures are not at ${window.__SHOWCASE_DATA__}: rebuild the bundle (build-theater.mjs copies film/look), or open the page with ?filmlook=off`);
    const data = await loadPack(FILM_PACK, [...used], renderer); repaint(data, textures.repainted); pack.setPack(data);
    const t1 = performance.now(), wanted = new Map();
    for (const s of shots) for (const k of [0, .5, 1]) { const t = s.at + (s.end - s.at) * Math.min(k, .999); let c = null; try { c = poseFrame ? poseFrame(t, s) : s.cam(t, k); } catch { /* a shot that can't be posed yet is lit when it is drawn */ } if (c?.pos && c.look) wanted.set(String(spotOf(c.pos, c.look)), spotOf(c.pos, c.look)); }
    for (const at of [...wanted.values()].slice(0, KEEP)) spot(...at);
    api.report = { textures: used.size, inPack: pack.pack ? Object.keys(pack.pack.surfaces).length : 0, layers: pack.pack?.layers, packMs: Math.round(t1 - t0), spots: wanted.size, lightMs: Math.round(performance.now() - t1) }; console.info('the film look', JSON.stringify(api.report));
  };
  return api;
}
