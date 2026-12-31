// The films' look (src/cinema/filmLook.js): the parts that need no graphics card.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { atHome, BY_DEFAULT, createFilmLook, filmLight, filmLookWanted, filmSky, filmSkyFragment, filmWaterFragment, patchFilmTerrain, repaint, spotOf, tilesOf } from '../src/cinema/filmLook.js';
import { surfacedMaterial } from '../src/cinema/cineSurfaces.js';
import { luminance } from '../src/shaders/opus/palette.js';
import { World, Chunk } from '../src/world.js';

const day = { height: .7, direct: [3.2, 2.8, 2.0], sky: [1.2, 1.5, 1.9], ground: [.4, .36, .16] }, night = { height: .5, direct: [.6, .6, .9], sky: [.05, .09, .22], ground: [.03, .04, .07] };
const program = m => { const sh = { vertexShader: T.ShaderLib.lambert.vertexShader, fragmentShader: T.ShaderLib.lambert.fragmentShader, uniforms: {} }; m.onBeforeCompile(sh, null); return sh; };
function look() {
  const textures = { atlasTexture: new T.Texture(), atlasCanvas: { width: 2048, height: 2048 }, tileSize: 64, atlasGridSize: 32, tileCoords: { 'stone.png': { col: 1, row: 2 }, 'oak_leaves.png': { col: 2, row: 2 } } };
  for (const k of ['opaqueMaterial', 'transparentMaterial', 'cutoutMaterial', 'lightMaterial']) textures[k] = new T.MeshLambertMaterial({ side: T.DoubleSide });
  const sun = new T.DirectionalLight(), world = new World(); world.chunks.set('0,0', new Chunk(0, 0));
  return { textures, film: createFilmLook({ renderer: { info: { render: { frame: 1 } }, initTexture() {} }, textures, scene: new T.Scene(), camera: new T.PerspectiveCamera(), sun, hemi: new T.HemisphereLight(), world }) };
}

test('the page decides first, then the bundle, then the film', () => {
  assert.equal(BY_DEFAULT, true); assert.equal(filmLookWanted(undefined, '', undefined, true), true); assert.equal(filmLookWanted(undefined, '', undefined, false), false);
  assert.deepEqual(['127.0.0.1', 'localhost', '', 'blockyland.example'].map(hostname => atHome({ hostname }, undefined)), [true, true, true, false]); assert.equal(atHome({ hostname: 'localhost' }, 'broken-blocks-ep2'), false); assert.equal(filmLookWanted(false, '', undefined), false); assert.equal(filmLookWanted(true, '', { filmLook: false }), false);
  assert.equal(filmLookWanted(false, '?filmlook=on', { filmLook: false }), true); assert.equal(filmLookWanted(true, '?export&filmlook=off', { filmLook: true }), false);
});
test('by day the shade is the shader\'s and darker than the film\'s flat fill; the sun stays the film\'s', () => {
  const L = filmLight(day); L.sun.forEach((v, k) => assert.ok(Math.abs(v * Math.PI / day.direct[k] - 1) < .16)); assert.ok(L.day > .75); assert.ok(L.lamps < .7 && filmLight({ ...night, height: -.3 }).lamps === 1, 'lamps are for the night');
  assert.ok(luminance(L.up) < luminance(day.sky) / Math.PI * .8); assert.ok(L.up[2] > L.up[0], 'blue from above'); assert.ok(L.down[0] > L.down[2], 'warm from the lit ground');
});
test('a night keeps the film\'s own fill, and a light twice as strong gives twice the shade by day', () => {
  const L = filmLight({ ...night, height: -.3 }); assert.equal(L.day, 0); L.up.forEach((v, k) => assert.ok(Math.abs(v - night.sky[k] / Math.PI) < 1e-9));
  const weak = filmLight(night); assert.ok(luminance(weak.up) < .1, 'moonlight from above does not bring the day\'s sky');
  const a = filmLight(day), b = filmLight({ ...day, direct: day.direct.map(v => v * 2), sky: day.sky.map(v => v * 2), ground: day.ground.map(v => v * 2) }); assert.ok(Math.abs(luminance(b.up) / luminance(a.up) - 2) < 1e-6);
});
test('the block light\'s square is the same from any way a frame is reached, and holds what the lens sees near by', () => {
  for (let i = 0; i < 40; i++) { const eye = { x: i * 7.3 - 90, z: i * 3.1 }, at = { x: eye.x + Math.cos(i) * 30, z: eye.z + Math.sin(i) * 30 }, [x, z] = spotOf(eye, at); assert.equal(Math.abs(x % 32) + Math.abs(z % 32), 0); assert.ok(Math.abs(eye.x + Math.cos(i) * 20 - x) <= 16.001 && Math.abs(eye.z + Math.sin(i) * 20 - z) <= 16.001); }
});
test('the tiles a mesh shows are read from the middle of its faces', () => {
  const g = 32, face = (col, row) => { const u = col / g, v = (g - 1 - row) / g, s = 1 / g; return [u, v, u + s, v, u, v + s, u + s, v + s]; };
  const uv = { array: new Float32Array([...face(1, 2), ...face(3, 0)]) }; assert.deepEqual([...tilesOf(uv, { 'stone.png': { col: 1, row: 2 }, 'dirt.png': { col: 3, row: 0 }, 'sand.png': { col: 2, row: 2 } }, g)].sort(), ['dirt.png', 'stone.png']);
});
test('a block\'s program has the shader\'s light, the film\'s lamps and fog, and none of three.js\'s suns', () => {
  const { film } = look();
  for (const kind of ['opaque', 'cutout', 'light']) {
    const f = program(film.material(kind)).fragmentShader;
    assert.ok(f.includes('opShadowAt(directionalShadowMap[0]')); assert.ok(f.includes('pointLights')); assert.ok(!f.includes('directionalLights[ i ]'));
    assert.ok(!/\/\*op_(lit|lamps|far|fog)\*\//.test(f), 'every join is made'); assert.ok(f.includes('mix(1.0, opLit, opShadowK)') && f.includes('reflectedLight.directDiffuse')); assert.equal(f.includes('#define OP_LEAF'), kind === 'cutout');
  }
});
test('a clone is the same material, a merge cannot mix the kinds, and no second relief is laid on', () => {
  const { film } = look(), a = film.material('opaque'), b = a.clone(), c = film.material('cutout');
  assert.equal(a.customProgramCacheKey(), b.customProgramCacheKey()); assert.notEqual(a.customProgramCacheKey(), c.customProgramCacheKey()); assert.notEqual(a.alphaTest, c.alphaTest); assert.equal(surfacedMaterial(a, {}, { pbr: true }), a);
});
test('the water reads the picture behind it only when there is a copy, and goes into the distance as the land does', () => {
  const f = filmWaterFragment({ steps: 14 }); assert.equal(f.match(/opCopied > 0\.5/g).length, 5); assert.ok(f.includes('#define OP_SSR 14') && f.includes('fogFar'));
});

test('a block a clip paints anew keeps its new colour under the pack, once, and its neighbours are left alone', () => {
  const px = (...v) => new Uint8Array(v.flatMap(x => [x, x, x, 255])), data = { surfaces: { dirt: { w: 1, h: 1 }, mud: { w: 2, h: 1 }, stone: { w: 1, h: 1 } }, colour: [{ width: 1, height: 1, data: px(80, 40, 60, 90) }] };
  repaint(data, { mud: [100, 50, 25] }); assert.deepEqual([...data.colour[0].data], [80, 80, 80, 255, 80, 40, 20, 255, 120, 60, 30, 255, 90, 90, 90, 255]);
  repaint(data, { mud: [100, 50, 25] }); assert.equal(data.colour[0].data[4], 80); repaint(data, undefined); assert.equal(data.colour[0].data[0], 80);
});

test("a film's sun is a disc that does not burn a window white", () => { assert.match(filmSkyFragment(), /sunColour \* disc \* \(1\.0 - opPale\.a\) \* 2\.5/); assert.doesNotMatch(filmSkyFragment(), /disc \* 9\.0/); });

test('the water is drawn before every see-through thing, so a splash in front of it stays', () => {
  const { textures } = look(), scene = new T.Scene(), camera = new T.PerspectiveCamera(), drawn = [];
  const target = { width: 8, height: 8, samples: 0, depthTexture: new T.DepthTexture(8, 8), texture: Object.assign(new T.Texture(), { type: T.HalfFloatType }) };
  const renderer = { info: { render: { frame: 1 } }, shadowMap: { autoUpdate: true }, autoClear: true, initTexture() {}, initRenderTarget() {}, copyTextureToTexture() {}, setRenderTarget() {}, getRenderTarget: () => target,
    render(s, c) { s.traverse(o => { if (o.isMesh && o.layers.test(c.layers)) drawn.push(o); }); } };
  const film = createFilmLook({ renderer, textures, scene, camera, sun: new T.DirectionalLight(), hemi: new T.HemisphereLight(), world: new World() });
  const wet = film.water(new T.ShaderMaterial({ transparent: true, uniforms: { tRefraction: { value: null }, uResolution: { value: new T.Vector2() } } }));
  const water = new T.Mesh(new T.PlaneGeometry(4, 4), wet), splash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true })), post = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial());
  water.position.z = -3; splash.position.z = -5; post.position.z = -4; scene.add(splash, water, post); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  renderer.render(scene, camera); assert.deepEqual(drawn, [post, splash, water]); // the solid things first, then the two seen through
  drawn.length = 0; target.samples = 4; renderer.render(scene, camera); const name = o => (o === post ? 'post' : o === splash ? 'splash' : 'water'), seen = drawn.map(name); // (names: a failed deepEqual of meshes takes minutes to print)
  assert.equal(seen[0], 'post'); assert.deepEqual(seen.slice(1).sort(), ['post', 'splash', 'water']); // in a preview, smoothed: the solid things for the copy, then the whole picture
  assert.ok(water.renderOrder < splash.renderOrder); assert.equal(splash.layers.mask, 1); assert.equal(renderer.autoClear, true);
});

test('a clip still asks the sky for grey cloud (rain) and for white (white), and a fair sky is left as it was', () => {
  const blue = c => c[2] - c[0], light = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722, fair = filmSky(.5), grey = filmSky(.5, { rain: .9 }), white = filmSky(.5, { white: .5 }), night = filmSky(-.5, { white: .5 });
  assert.deepEqual(filmSky(.5, { rain: undefined, white: undefined }), fair); assert.deepEqual(fair.zenith, fair.open.zenith); assert.equal(fair.pale[3], 0);
  assert.ok(blue(grey.zenith) < blue(fair.zenith) * .35 && light(grey.horizon) < light(fair.horizon)); assert.ok(light(grey.direct) < light(fair.direct) * .3);
  assert.ok(light(white.zenith) > light(fair.zenith) * 1.3 && blue(white.zenith) < blue(fair.zenith)); assert.ok(light(night.zenith) < light(white.zenith) * .3);
  assert.deepEqual(filmSky(.5, { rain: 4 }), filmSky(.5, { rain: 1 }));
  const half = filmSky(.2, { white: .2, level: .5 }), full = filmSky(.2, { white: .2 }); for (const k of ['zenith', 'horizon', 'glow', 'direct']) half[k].forEach((v, i) => assert.ok(Math.abs(v - full[k][i] / 2) < 1e-9)); assert.equal(half.pale[3], full.pale[3]);
});

test('the sun\'s net fades out on a deck just awash, and far leaves do not glow', () => {
  assert.ok(filmWaterFragment({ steps: 14 }).includes('smoothstep(0.2, 1.8, deep)'));
  const of = defines => { const sh = { uniforms: {}, vertexShader: T.ShaderLib.lambert.vertexShader, fragmentShader: T.ShaderLib.lambert.fragmentShader }; patchFilmTerrain(sh, defines, {}); return sh.fragmentShader; };
  assert.ok(of('#define OP_LEAF\n').includes('smoothstep(16.0, 48.0, distance(opEye, vOpP))')); assert.ok(!of('').includes('distance(opEye, vOpP)'));
});

test('the blocks and the water know both of three.js\'s fogs: the studio logo\'s thickening fog left its floor undrawn', () => {
  const { film } = look(), all = [...['opaque', 'cutout', 'light'].map(k => program(film.material(k)).fragmentShader), filmWaterFragment({ steps: 14 })];
  for (const f of all) {
    const define = f.indexOf('#ifdef FOG_EXP2\n#define opFogEnd(d)'), rest = f.split('#define opFogEnd(d) smoothstep(fogNear, fogFar, (d))').join('');
    assert.ok(define >= 0 && f.indexOf('opFogEnd(vFogDepth)') !== 0); assert.ok(define === 0 || f[define - 1] === '\n', 'a directive stands at the start of its line');
    const used = f.search(/opFogEnd\((vFogDepth|ahead)\)/); assert.ok(used > define, 'defined before it is used'); assert.ok(!/\bfog(Near|Far)\b/.test(rest), 'no other use of the plain fog\'s numbers');
  }
});
