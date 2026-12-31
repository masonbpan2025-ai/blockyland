// The new look of a film's structure page (src/cinema/realismLook.js): the parts that need no graphics card.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { cutWorld, heldUniforms, reachOf, hungLamps } from '../src/cinema/realismLook.js';
import { World, Chunk } from '../src/world.js';
import { BLOCKS } from '../src/blocks.js';

test('the cut opens a roof for the light and leaves the film\'s world whole', () => {
  const world = new World(); world.chunks.set('0,0', new Chunk(0, 0)); world.setVoxel(3, 9, 5, BLOCKS.STONE); world.setVoxel(3, 10, 5, BLOCKS.STONE); world.setVoxel(3, 20, 5, BLOCKS.STONE);
  const at = (w, y) => w.chunks.get('0,0').voxels[(y * 16 + 5) * 16 + 3], open = cutWorld(world, 10);
  assert.deepEqual([9, 10, 20].map(y => at(open, y)), [BLOCKS.STONE, 0, 0]);
  assert.deepEqual([9, 10, 20].map(y => world.getVoxel(3, y, 5)), [BLOCKS.STONE, BLOCKS.STONE, BLOCKS.STONE]);
  assert.equal(cutWorld(world, 1e4).chunks.get('0,0').voxels, world.chunks.get('0,0').voxels, 'uncut, nothing is copied');
});
test('the light reaches over the whole of a place, within what a page can hold', () => {
  for (const box of [[0, 0, 20, 20], [-176, -64, 47, 127], [-14, -8, 14, 14]]) { const { reach, voxels } = reachOf(box), side = Math.max(box[2] - box[0], box[3] - box[1]); assert.ok(reach * 2 >= side && voxels >= side && voxels % 16 === 0 && voxels <= 256); }
  assert.deepEqual(reachOf([0, 0, 900, 900]), { reach: 180, voxels: 256 });
});
test('the water gets its numbers back and keeps the tables of its scene\'s lights', () => {
  const lights = [{ shadowIntensity: 1 }], t = { uTime: { value: 3 }, uSky: { value: new T.Color(1, 0, 0) }, directionalLightShadows: { value: [] } }, colour = t.uSky.value, back = heldUniforms(t);
  t.uTime.value = 9; t.uSky.value.set(0, 1, 0); t.directionalLightShadows.value = lights; for (const put of back) put();
  assert.equal(t.uTime.value, 3); assert.equal(t.uSky.value, colour); assert.deepEqual(colour.toArray(), [1, 0, 0]); assert.equal(t.directionalLightShadows.value, lights);
});

test('the lamps a set hangs as props light the page, once each', () => {
  const root = new T.Group(), hall = new T.Group(), lamp = (x, y, z, far, i = 0) => { const l = new T.PointLight(0xffa050, i, far); l.position.set(x, y, z); hall.add(l); return l; }; hall.position.set(16, 0, -32); root.add(hall);
  lamp(1, 7, 2, 19); lamp(9, 7, 2, 11, 3); lamp(4, 5, 4, 0); lamp(20, 5, 2, 6).visible = false; root.add(new T.DirectionalLight());
  const taken = [{ position: new T.Vector3(20.5, 5, -28) }], got = hungLamps(root, taken);
  assert.deepEqual([...got].map(([k, v]) => [k, v.map(l => [l.position.x, l.position.z, l.level, l.color])]), [['1,-2', [[17, -30, 15, 0xffa050], [25, -30, 9, 0xffa050]]], ['2,-2', [[36, -30, 8, 0xffa050]]]]);
});
