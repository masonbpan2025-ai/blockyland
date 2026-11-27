// The CHARACTER skill test (film/guides/CHARACTER.md): one figure walks, runs and turns on the spot in three outfits
// built with flush layers on purpose, posed through the film's own gait (cineGait.js route) and layered every frame
// as the films do (outfitLayers.js watchLayers). Expected values come from CHARACTER.md's numbers (an adult walks at
// about 2 steps a second, runs at 3-4, faces the way he goes, turns on the spot with a step for every 45 degrees) and
// from the depth buffer's rule (no two flush faces drawn at one depth step).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure, part } from '../src/cinema/ironFigure.js';
import { route } from '../src/cinema/cineGait.js';
import { watchLayers, layerConflicts } from '../src/outfitLayers.js';
import { buildOutfits, bodyBoxes } from '../src/cinema/skillTests/characterOutfits.js';

const figure = () => makeFigure({ name: 'kai', scale: 1, leg: { size: [.25, .8, .25], faces: { all: '#555555' } }, torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } }, head: { size: [.5, .5, .5], faces: { all: '#888888' } } });
const poseAt = (f, w, q = {}) => poseFigure(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, run: w.run, ...q });
// steps a second from the gait's phase (two steps a cycle of 2π)
const steps = (r, t0, t1) => Math.abs(r(t1).phase - r(t0).phase) / Math.PI / (t1 - t0);

test('the costume pieces sit on the body: each touches the skin, or another piece it is fixed to (a crown point on its band)', () => {
  const f = figure(), o = buildOutfits(f, part);
  f.updateMatrixWorld(true);
  const body = [];
  f.traverse(m => { if (m.isMesh && !m.parent?.userData?.outfit) { m.geometry.computeBoundingBox(); body.push(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).expandByScalar(.01)); } });
  for (const [name, list] of Object.entries(o.sets)) {
    const boxes = list.map(g => new T.Box3().setFromObject(g, true));
    boxes.forEach((b, i) => assert.ok(body.some(s => s.intersectsBox(b)) || boxes.some((c, j) => j !== i && c.clone().expandByScalar(.01).intersectsBox(b) && body.some(s => s.intersectsBox(c))), `${name}: piece ${i} off the body`));
  }
});

test('the outfits are built flush on purpose: without the layering they would flicker', () => {
  const f = figure(), o = buildOutfits(f, part);
  for (const name of ['traveler', 'soldier', 'lord']) { o.show(name); assert.ok(layerConflicts(f).length > 0, `${name}: flush layers to settle`); }
});

for (const [name, move, keys, extra] of [
  ['traveler', 'walking', [[0, -6, 0], [6, 2.4, 0]], {}],
  ['soldier', 'running', [[0, -10, 0], [5, 10, 0]], {}],
  ['lord', 'turning and gesturing', [[0, 0, 0, { yaw: 0 }], [1.5, 0, 0, { yaw: Math.PI }], [3, 0, 0, { yaw: Math.PI / 2 }]], t => ({ headYaw: .6 * Math.sin(t * 2), armR: [2.4 * (t > 1.5), .3], headPitch: .3 * Math.sin(t * 3) })],
]) {
  test(`${name} ${move}: no flush layer in any frame`, () => {
    const f = figure(), o = buildOutfits(f, part); o.show(name);
    const r = route(keys, { leg: f });
    const end = keys.at(-1)[0] + 1; // past the last key: the last turn happens on arrival
    for (let t = 0; t <= end; t += 1 / 24) {
      poseAt(f, r(t), typeof extra === 'function' ? extra(t) : {}); f.updateMatrixWorld(true);
      watchLayers(f);
      const left = layerConflicts(f);
      assert.equal(left.length, 0, `${t.toFixed(2)} s: ${left.length} flush pairs`);
    }
  });
}

test('the walk: about two steps a second at a walking pace, facing the way he goes', () => {
  const f = figure(), r = route([[0, -6, 0], [6, 2.4, 0]], { leg: f });
  const v = (r(4) .x - r(3).x) / 1;
  assert.ok(v > 1.2 && v < 1.7, `${v.toFixed(2)} m/s`);
  const s = steps(r, 2.5, 4.5); assert.ok(s > 1.6 && s < 2.5, `${s.toFixed(2)} steps a second`);
  const w = r(3.5); assert.ok(Math.abs(Math.atan2(Math.sin(w.yaw + Math.PI / 2), Math.cos(w.yaw + Math.PI / 2))) < .2, `facing ${w.yaw.toFixed(2)} (east is -π/2)`);
});

test('the run: three to four steps a second, a run gait, covering ground at a run', () => {
  const f = figure(), r = route([[0, -10, 0], [5, 10, 0]], { leg: f });
  const v = (r(3).x - r(2).x) / 1;
  assert.ok(v > 3, `${v.toFixed(2)} m/s`);
  const s = steps(r, 1.5, 3.5); assert.ok(s > 2.6 && s < 4.4, `${s.toFixed(2)} steps a second`);
  assert.ok(r(2.5).run > .5, 'the gait is a run');
});

test('a turn on the spot takes small steps, about one for every 45 degrees', () => {
  const f = figure(), r = route([[0, 0, 0, { yaw: 0 }], [1.5, 0, 0, { yaw: Math.PI }]], { leg: f });
  // the route turns on arriving at the key, over about half a second
  const stepsTaken = Math.abs(r(2.4).phase - r(1.3).phase) / Math.PI;
  assert.ok(stepsTaken >= 2.5, `${stepsTaken.toFixed(1)} steps for a half turn`);
  assert.ok(stepsTaken <= 6, 'small steps, not a jog on the spot');
  assert.ok(Math.hypot(r(2.4).x, r(2.4).z) < .05, 'on the spot');
  assert.ok(Math.abs(Math.abs(r(2.4).yaw) - Math.PI) < .1, 'and facing the other way at the end');
});
