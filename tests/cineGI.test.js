// Film set lighting bakes (src/cinema/cineGI.js bounce light, src/cinema/cineSurfaces.js surface maps), checked against
// radiometry worked by hand: an infinite lit plane fills the lower half of the sky with its exitance ρ·E, an enclosed
// room sees no sky, and a height ramp has a known slope.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bakeVoxelGI, sphereDirections } from '../src/cinema/cineGI.js';
import { normalMapPixels, finishMapPixels } from '../src/cinema/cineSurfaces.js';

const N = 41, H = 12, cellOf = (gi, x, y, z) => (x + gi.size[0] * (y + gi.size[1] * z)) * 4;
const field = (solid, albedo = [.5, .5, .5]) => ({ min: [0, 0, 0], size: [N, H, N], opacity: (x, y, z) => solid(x, y, z) ? 1 : 0, albedo: () => albedo });
// the sun 60° up; sunE is the irradiance on a surface square to it, skyE on an upward face under open sky
const sun = [Math.cos(Math.PI / 3), Math.sin(Math.PI / 3), 0], light = { sun, sunE: [3, 3, 3], skyE: [1, 1, 1], groundE: [.2, .2, .2] };

test('above a sunlit floor: all of the sky above, none below, and the floor sends back ρ·E from below', () => {
  const rho = .5, gi = bakeVoxelGI(field((x, y) => y === 0, [rho, rho, rho]), light, { rays: 96 });
  const c = cellOf(gi, 20, 1, 20);
  assert.ok(gi.upper[c + 3] > .97, `sky seen above ${gi.upper[c + 3]}`);
  assert.ok(gi.lower[c + 3] < .03, `sky seen below ${gi.lower[c + 3]}`);
  // the floor's exitance: ρ × (sun at 60° elevation: E·sin 60° + the open sky on an upward face)
  const B = rho * (3 * Math.sin(Math.PI / 3) + 1);
  assert.ok(Math.abs(gi.lower[c] - B) / B < .06, `bounce from below ${gi.lower[c]}, want ${B}`);
  assert.ok(gi.upper[c] < .02 * B, 'nothing bounces down from the empty sky');
});

test('inside a closed room no sky is seen and no sunlight bounces in', () => {
  const wall = (x, y, z) => (x >= 15 && x <= 25 && y >= 1 && y <= 7 && z >= 15 && z <= 25) && (x === 15 || x === 25 || y === 1 || y === 7 || z === 15 || z === 25);
  const gi = bakeVoxelGI(field((x, y, z) => y === 0 || wall(x, y, z)), light);
  const c = cellOf(gi, 20, 4, 20);
  for (const half of [gi.upper, gi.lower]) {
    assert.equal(half[c + 3], 0);
    assert.ok(half[c] < .1, `light inside ${half[c]}`); // only the sky's light on the room's own inside walls, which is none
  }
});

test('under a wide roof the sky is hidden overhead, and the floor in its shadow sends back less', () => {
  const roof = (x, y, z) => y === 4 && x >= 8 && x <= 32 && z >= 8 && z <= 32;
  const open = bakeVoxelGI(field((x, y) => y === 0), light), covered = bakeVoxelGI(field((x, y, z) => y === 0 || roof(x, y, z)), light);
  const c = cellOf(covered, 20, 1, 20);
  assert.ok(covered.upper[c + 3] < .15, `sky under the roof ${covered.upper[c + 3]}`);
  assert.ok(covered.lower[c] < open.lower[c] * .5, 'the shaded floor is darker than the sunlit one');
});

test('sample directions cover the sphere evenly', () => {
  const d = sphereDirections(64), mean = [0, 1, 2].map(k => d.reduce((a, v) => a + v[k], 0) / 64);
  for (const v of d) assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-9);
  assert.ok(Math.hypot(...mean) < .02);
  assert.equal(d.filter(v => v[1] > 0).length, 32);
});

test('a normal map tilts each texel against the slope of its brightness, within its own tile', () => {
  // two 4×4 tiles: the left one brightens to the right by 40 levels a texel, the right one is flat white
  const W = 8, T = 4, rgba = new Uint8ClampedArray(W * T * 4);
  for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { const v = x < T ? 40 + 40 * x : 255; rgba.set([v, v, v, 255], (y * W + x) * 4); }
  const k = 2.5, out = normalMapPixels(rgba, W, T, T, k), decode = i => [0, 1, 2].map(c => out[i + c] / 255 * 2 - 1);
  // inside the ramp the slope is 40/255 per texel: n = normalize(−k·slope, 0, 1)
  const slope = 40 / 255, len = Math.hypot(k * slope, 1);
  for (const x of [1, 2]) {
    const [nx, ny, nz] = decode((1 * W + x) * 4);
    assert.ok(Math.abs(nx + k * slope / len) < 2 / 255 && Math.abs(ny) < 2 / 255 && Math.abs(nz - 1 / len) < 2 / 255);
  }
  // the flat tile is flat right to its edge: its neighbour's ramp does not leak in
  for (let y = 0; y < T; y++) for (const x of [4, 7]) assert.deepEqual([...out.subarray((y * W + x) * 4, (y * W + x) * 4 + 3)], [128, 128, 255]);
});

test('finish maps: an iron block is smooth and metallic, dirt rough and not', () => {
  const rgba = new Uint8ClampedArray(2 * 1 * 4).fill(128);
  const out = finishMapPixels(rgba, 2, 1, [{ x0: 0, y0: 0, size: 1, name: 'iron_block' }, { x0: 1, y0: 0, size: 1, name: 'dirt' }]);
  assert.ok(out[1] / 255 < .45 && out[2] > 100, 'iron');
  assert.ok(out[5] / 255 > .8 && out[6] === 0, 'dirt');
});
