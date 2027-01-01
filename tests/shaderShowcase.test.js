// The shader showcase's pure parts (src/shaders/showcase): block compression, mips, the pack's lookup table, the
// scenes and camera paths, the benchmark's arithmetic, and the material patch on the game's real shader source.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { compress, mipChain } from '../src/shaders/showcase/blockCompress.js';
import { packCells, patchPackMaterial, TINTS } from '../src/shaders/showcase/packMaterial.js';
import { SCENES, pathAt, sway, clockOf, seeded, buildScene } from '../src/shaders/showcase/scenes.js';
import { benchRows, turned, median, packOf, packName, hourName, sideName } from '../src/shaders/showcase/stats.js';
import { TextureManager } from '../src/textures.js';
import { vegetationTint } from '../src/vegetationRendering.js';
import { BLOCKS } from '../src/blocks.js';

// a decoder written from the format's description, not from the encoder
function bc4(b, o) {
  const [a, c] = [b[o], b[o + 1]], p = [a, c]; for (let i = 1; i < 7; i++) p.push(a > c ? ((7 - i) * a + i * c) / 7 : i < 5 ? ((5 - i) * a + i * c) / 5 : i === 5 ? 0 : 255);
  let bits = 0n; for (let i = 7; i >= 2; i--) bits = (bits << 8n) | BigInt(b[o + i]); return Array.from({ length: 16 }, (_, i) => p[Number((bits >> BigInt(3 * i)) & 7n)]);
}
function bc1(b, o) {
  const e = [b[o] | b[o + 1] << 8, b[o + 2] | b[o + 3] << 8].map(c => [(c >> 11) * 255 / 31, (c >> 5 & 63) * 255 / 63, (c & 31) * 255 / 31]), m = (s, t) => e[0].map((v, k) => (v * s + e[1][k] * t) / 3), p = [e[0], e[1], m(2, 1), m(1, 2)];
  return Array.from({ length: 16 }, (_, i) => p[(b[o + 4 + (i >> 2)] >> (2 * (i & 3))) & 3]);
}
const picture = (s, f) => { const a = new Uint8ClampedArray(s * s * 4); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) a.set(f(x, y), (y * s + x) * 4); return a; };

test('BC5 keeps two channels, and BC3 colour and alpha, close to the picture', () => {
  const src = picture(16, (x, y) => [x * 16, 255 - y * 15, 90 + x * 4, (x + y) * 8]), five = compress(src, 16, 'bc5'), three = compress(src, 16, 'bc3');
  assert.equal(five.length, 256);
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    const o = (by * 4 + bx) * 16, [r, g, a, c] = [bc4(five, o), bc4(five, o + 8), bc4(three, o), bc1(three, o + 8)];
    for (let i = 0; i < 16; i++) { const p = ((by * 4 + (i >> 2)) * 16 + bx * 4 + (i & 3)) * 4; assert.ok(Math.abs(r[i] - src[p]) <= 5); assert.ok(Math.abs(g[i] - src[p + 1]) <= 5); assert.ok(Math.abs(a[i] - src[p + 3]) <= 5); }
    const mean = k => c.reduce((n, v) => n + v[k], 0) / 16, want = k => { let n = 0; for (let i = 0; i < 16; i++) n += src[((by * 4 + (i >> 2)) * 16 + bx * 4 + (i & 3)) * 4 + k]; return n / 16; };
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(mean(k) - want(k)) < 9, `colour ${k}: ${mean(k)} for ${want(k)}`);
  }
});

test('BC3 keeps red falling where green rises, and a flat block exact', () => {
  const c = bc1(compress(picture(4, x => [240 - x * 70, 20 + x * 70, 0, 255]), 4, 'bc3'), 8);
  assert.ok(c[0][0] > c[3][0] + 120 && c[3][1] > c[0][1] + 120);
  for (const v of bc4(compress(picture(4, () => [77, 77, 77, 201]), 4, 'bc3'), 0)) assert.equal(v, 201);
});

test('mips run to one pixel, average colour as light, and leave holes their share', () => {
  const half = mipChain(picture(8, x => x & 1 ? [255, 255, 255, 255] : [0, 0, 0, 255]), 8, { light: true });
  assert.equal(half.length, 4); assert.equal(half.at(-1).length, 4); assert.ok(Math.abs(half[1][0] - 188) <= 1, 'half black, half white is 188 in sRGB');
  const leaf = mipChain(picture(32, (x, y) => ((x * 7 + y * 13) % 10) < 4 ? [20, 200, 20, 255] : [255, 0, 255, 0]), 32, { light: true, holes: true });
  const share = a => { let n = 0; for (let i = 3; i < a.length; i += 4) n += a[i] >= 127; return n / (a.length / 4); };
  assert.ok(Math.abs(share(leaf[2]) - share(leaf[0])) < .15, `${share(leaf[2])} of ${share(leaf[0])}`);
  for (let i = 0; i < leaf[1].length; i += 4) assert.ok(leaf[1][i + 1] > leaf[1][i], 'the colour under a hole never rims the leaf');
});

test('the lookup table puts each texture in its atlas cell, its layers one after another', () => {
  const { cells, layers } = packCells({ a: { w: 4, h: 4, flags: 1, tint: 0 }, gone: { w: 2, h: 1, flags: 1, tint: 0 }, b: { w: 1, h: 1, flags: 2, tint: 3 } }, { 'a.png': { col: 1, row: 0 }, 'b.png': { col: 0, row: 7 } }, 8);
  assert.equal(layers, 19); assert.deepEqual([...cells.slice((7 * 8 + 1) * 4, (7 * 8 + 2) * 4)], [0, 4 + 4 * 256, 1, 1]); assert.deepEqual([...cells.slice(0, 4)], [18, 1 + 256, 2 + 3 * 256, 1]);
});

test('the tints taken out are the ones the mesher puts in', () => {
  for (const [name, i] of [['Short Grass', 1], ['Oak Leaves', 2], ['Birch Leaves', 3], ['Spruce Leaves', 4]]) assert.deepEqual(TINTS[i], vegetationTint({ name }));
});

test("the patch finds its places in the game's terrain shader, and without a pack changes nothing", async () => {
  const textures = new TextureManager(); await textures.init(); const m = textures.cutoutMaterial, state = { on: false, uniforms: { packGrid: { value: 32 } } };
  const source = () => ({ uniforms: {}, vertexShader: THREE.ShaderLib.lambert.vertexShader, fragmentShader: THREE.ShaderLib.lambert.fragmentShader });
  const plain = source(); m.onBeforeCompile(plain, null); const key = m.customProgramCacheKey(); patchPackMaterial(m, state);
  const off = source(); m.onBeforeCompile(off, null); assert.equal(off.fragmentShader, plain.fragmentShader); assert.equal(off.vertexShader, plain.vertexShader); assert.equal(m.customProgramCacheKey(), key);
  assert.equal(off.uniforms.packGrid, state.uniforms.packGrid, 'the uniforms are there with the pack off too: three.js keeps the last ones when it goes back to an earlier program');
  state.on = true; const on = source(); m.onBeforeCompile(on, null); assert.notEqual(m.customProgramCacheKey(), key);
  for (const promised of ['#define USE_BLOCK_PACK', 'bool packHit', 'vec3 packNormal', 'float packAO', 'packHeight', 'packSmooth', 'packF0', 'packMetal', 'packEmissive', 'varying vec3 vPackP', 'varying vec3 vPackN', 'packT', 'packB', 'vec2 packSt', 'float packHeightAt(vec2 st)', '/*pack_parallax*/', '/*pack_surface*/']) assert.ok(on.fragmentShader.includes(promised), promised);
  assert.ok(on.fragmentShader.indexOf('/*pack_parallax*/') < on.fragmentShader.indexOf('textureGrad(packColorMap')); assert.ok(on.vertexShader.includes('#define USE_BLOCK_PACK'));
});

test('every scene has its words, a light, a path through open air, and the same world every time', () => {
  assert.equal(new Set(SCENES.map(s => s.id)).size, 11);
  for (const s of SCENES) {
    assert.ok(s.name && s.shows && s.path.length >= 2 && s.hour >= 0 && s.hour < 24 && s.still >= 0 && s.still <= 1, s.id); assert.ok((s.r - 1) * 16 >= Math.min(s.far, 5) * 14 || s.far <= 3, `${s.id}: the world ends beyond what can be seen`);
    const world = buildScene(s), sum = () => { let h = 0; for (const c of (h, buildScene(s)).chunks.values()) for (const v of c.voxels) h = (h * 31 + v) | 0; return h; };
    for (let t = 0; t <= 1; t += .02) { const [x, y, z] = pathAt(s.path, t), id = world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); assert.ok([BLOCKS.AIR, BLOCKS.SHORT_GRASS, BLOCKS.FERN, BLOCKS.SUGAR_CANE].includes(id) || (id === BLOCKS.SNOW_LAYER && y % 1 > .3), `${s.id}: at ${t.toFixed(2)} the camera is inside block ${id}`); }
    if (s.id === 'ruins') assert.equal(sum(), sum());
  }
});

test('paths, clock and chance', () => {
  const p = SCENES[0].path; assert.deepEqual(pathAt(p, 0), p[0]); pathAt(p, 1).forEach((v, i) => assert.ok(Math.abs(v - p.at(-1)[i]) < 1e-9));
  assert.equal(sway(0, 10), 0); assert.ok(Math.abs(sway(10, 10) - 1) < 1e-9); assert.ok(Math.abs(sway(20, 10)) < 1e-9);
  assert.deepEqual([6, 12, 18, 0].map(clockOf), [0, 6000, 12000, 18000]); const a = seeded(5), b = seeded(5); assert.equal(a(), b());
});

test('the benchmark compares round by round, so a busy minute weighs on both alike', () => {
  const rows = benchRows({ lightweight: [[10, 10, 10], [30, 30, 30], [10, 11, 10]], x: [[15, 15, 90], [45, 45, 45], [15, 15, 15]] }, 'lightweight'), x = rows.find(r => r.entry === 'x');
  assert.equal(x.ratio, 1.5); assert.equal(rows[0].ratio, 1); assert.equal(x.ms, 15); assert.equal(x.slow, 90); assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.deepEqual([0, 1, 2].map(r => turned(['a', 'b', 'c'], r)[0]), ['a', 'b', 'c']);
});

test('names say what a side is', () => {
  assert.deepEqual(packOf('optimum-realism-64'), { tag: 'optimum-realism', size: 64 }); assert.equal(packOf('game'), null); assert.equal(packName('opus-256'), 'Opus 5.6 pack 256');
  assert.equal(sideName({ shader: 'fable', quality: 'low', pack: 'game' }), "Fable 5.2, low · The game's own textures"); assert.equal(sideName({ shader: 'none', quality: 'low', pack: 'fable-128' }), 'No shader · Fable 5.2 pack 128'); assert.equal(hourName(17.55), '17:33');
});
