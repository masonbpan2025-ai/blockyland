// A head in a wall (src/cinema/cineInto.js headsInSolid, the scout's FACE). The user, 2026-12-28, on Broken Blocks episode 3,
// clip 12: "their face are in the stone": two masons bent over a wall drawn as an instanced mesh.
// Expected values from the figure's box: a head .5 deep, so its face is .25 in front of the figure's middle.
import { it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { headsInSolid } from '../src/cinema/cineInto.js';

const mason = (z, x = .5) => { const f = makeFigure({ name: 'mason', scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } }, arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .5, .5], neck: .01, faces: { all: '#888888' } } });
  poseFigure(f, { y: 0, phase: 0, stride: 0 }); f.position.set(x, f.position.y, z); f.updateMatrixWorld(true); return f; };
/** a wall three blocks high whose near face is z = 0, as the film's own instanced blocks */
const drawn = (count = 3) => { const s = new T.Scene(), m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 3); for (let y = 0; y < 3; y++) m.setMatrixAt(y, new T.Matrix4().makeTranslation(.5, y + .5, -.5)); m.count = count; s.add(m); return s; };
const world = { getVoxel: (x, y, z) => (x === 0 && y >= 0 && y < 3 && z === -1 ? 1 : 0) };

it('a face 10 cm in a wall is found, in drawn blocks and in the world\'s alike', () => {
  for (const o of [{ scene: drawn() }, { world }]) { const r = headsInSolid([mason(.15)], o); assert.equal(r.length, 1); assert.equal(r[0].who, 'mason'); assert.ok(Math.abs(r[0].depth - .1) < .025, JSON.stringify(r)); }
});
it('a face 10 cm clear of the wall is no finding, nor is a block not set yet', () => {
  assert.deepEqual(headsInSolid([mason(.35)], { scene: drawn(), world }), []);
  assert.deepEqual(headsInSolid([mason(.15)], { scene: drawn(0) }), []);
});
it('a head the page declares, or not in the picture, is left out', () => {
  assert.deepEqual(headsInSolid([mason(.15)], { world, t: 2, allow: [{ who: 'mason', from: 1, to: 3 }] }), []);
  assert.equal(headsInSolid([mason(.15)], { world, t: 4, allow: [{ who: 'mason', from: 1, to: 3 }] }).length, 1);
  assert.deepEqual(headsInSolid([mason(.15)], { world, names: ['galen'] }), []);
});
