// The film physics bake (src/cinema/cineBake.js), checked against textbook mechanics: a pendulum's period, a dropped
// body's fall time and bounce, a cloth hanging to its length, and no particle inside a solid.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBake } from '../src/cinema/cineBake.js';

const G = 9.8;

test('a chain link swings with the period of a pendulum, 2π√(L/g)', () => {
  const angle = .1, L = 1, rate = 240;
  const bake = createBake({ duration: 7, rate, substeps: 4, prewarm: 0 });
  const bob = bake.chain({ root: [0, 0, 0], dir: [Math.sin(angle), -Math.cos(angle), 0], count: 2, length: L, drag: 0 });
  bake.run(() => {});
  // the times the bob crosses the vertical going one way
  const x = f => bob.positionsAt(f)[3], crossings = [];
  for (let f = 1; f <= 7 * rate; f++) if (x(f - 1) > 0 && x(f) <= 0) crossings.push((f - 1 + x(f - 1) / (x(f - 1) - x(f))) / rate);
  assert.ok(crossings.length >= 3);
  const period = (crossings.at(-1) - crossings[0]) / (crossings.length - 1);
  // small-angle period, with the first finite-amplitude correction θ²/16
  const want = 2 * Math.PI * Math.sqrt(L / G) * (1 + angle * angle / 16);
  assert.ok(Math.abs(period - want) / want < .01, `period ${period.toFixed(4)} s, want ${want.toFixed(4)} s`);
});

test('a chip dropped from 2 m lands after √(2h/g) and bounces to e²·h', () => {
  const rate = 240, e = .5;
  const bake = createBake({ duration: 2, rate, substeps: 4, prewarm: 0 });
  const chips = bake.debris({ events: [{ t: 0, at: [0, 2.05, 0], count: 1, speed: [0, 0], size: [.1, .1], life: 10 }], ground: () => 0, restitution: e });
  bake.run(() => {});
  const y = f => chips.pieceAt(f, 0).position.y - .05; // the chip's underside
  let landed = 0; while (y(landed + 1) <= y(landed)) landed++; // the step where it stops falling and goes back up
  assert.ok(Math.abs(landed / rate - Math.sqrt(2 * 2 / G)) < 2 / rate, `landed at ${landed / rate}`);
  let peak = 0; for (let f = landed + 1; f < 1.6 * rate; f++) peak = Math.max(peak, y(f));
  assert.ok(Math.abs(peak - e * e * 2) < .03, `bounced to ${peak}`);
});

test('a cloth dropped from the horizontal hangs straight down to its length, every thread its own length', () => {
  const bake = createBake({ duration: 5, rate: 120, prewarm: 0 });
  const cloth = bake.cloth({ top: [[-.5, 0, 0], [.5, 0, 0]], cols: 5, rows: 8, length: 1, down: [0, 0, 1], drag: 1.5 });
  bake.run(() => {});
  const p = cloth.positionsAt(5 * 120), at = (r, c) => new THREE.Vector3().fromArray(p, (r * 5 + c) * 3);
  for (let c = 0; c < 5; c++) {
    const bottom = at(7, c);
    assert.ok(Math.abs(bottom.y + 1) < .05 && Math.abs(bottom.z) < .05, `bottom of column ${c} at ${bottom.toArray()}`);
    for (let r = 0; r < 7; r++) assert.ok(Math.abs(at(r, c).distanceTo(at(r + 1, c)) - 1 / 7) < .03 / 7);
  }
});

test('a falling chain drapes over a turned box and never passes into it', () => {
  const box = new THREE.Object3D(); box.position.set(.1, -.6, 0); box.rotation.z = .15; box.updateMatrixWorld(true);
  const half = [.6, .2, .5], rate = 120;
  const bake = createBake({ duration: 3, rate, prewarm: 0 });
  const rope = bake.chain({ root: [-.6, 0, 0], dir: [1, 0, 0], count: 10, length: 1.5, colliders: [{ object: box, center: [0, 0, 0], half }] });
  bake.run(() => {});
  const inv = box.matrixWorld.clone().invert(), v = new THREE.Vector3();
  const touched = new Set();
  for (let f = 0; f <= 3 * rate; f++) {
    const p = rope.positionsAt(f);
    for (let i = 0; i < 10; i++) {
      v.fromArray(p, i * 3).applyMatrix4(inv);
      const depth = Math.min(...[0, 1, 2].map(d => half[d] - Math.abs(v.getComponent(d))));
      assert.ok(depth < 1e-3, `particle ${i} is ${depth} inside the box at step ${f}`);
      if (depth > -.06) touched.add(i);
    }
  }
  assert.ok(touched.size >= 3, 'the chain met the box'); // it did not simply miss it
});

test('the record is a pure function of time: rebaking matches, and between steps it interpolates', () => {
  const run = () => {
    const holder = new THREE.Object3D(), bake = createBake({ duration: 2, rate: 60 });
    const tail = bake.chain({ object: holder, root: [0, 0, 0], dir: [0, -1, .3], count: 6, length: .6, shape: .05, wind: t => [Math.sin(t * 3) * 4, 0, 1] });
    bake.run(t => { holder.position.set(Math.sin(t * 2), 0, 0); holder.rotation.y = t; holder.updateMatrixWorld(true); });
    holder.position.set(0, 0, 0); holder.rotation.y = 0; holder.updateMatrixWorld(true);
    return tail;
  };
  const a = run(), b = run();
  for (let f = 0; f <= 120; f += 7) assert.deepEqual(a.positionsAt(f), b.positionsAt(f));
  const mid = a.positionsAt(40.5), lo = a.positionsAt(40), hi = a.positionsAt(41);
  for (let i = 0; i < mid.length; i++) assert.ok(Math.abs(mid[i] - (lo[i] + hi[i]) / 2) < 1e-5);
});

test('a cut that moves the actor across the set carries the cloth along, without a whip', () => {
  const holder = new THREE.Object3D(), rate = 120;
  const bake = createBake({ duration: 2, rate });
  const cape = bake.cloth({ object: holder, top: [[-.25, 0, 0], [.25, 0, 0]], cols: 4, rows: 6, length: .8 });
  // the holder strolls along x, then at t = 1 the film cuts to it 10 blocks away, turned round
  bake.run(t => { const cut = t >= 1; holder.position.set(t * .5 + (cut ? 10 : 0), 0, cut ? 4 : 0); holder.rotation.y = cut ? Math.PI : 0; holder.updateMatrixWorld(true); });
  holder.position.set(0, 0, 0); holder.rotation.y = 0; holder.updateMatrixWorld(true);
  // in the holder's own frame, the cape barely changes across the cut
  const before = cape.positionsAt(rate - 1), after = cape.positionsAt(rate + 1);
  let most = 0; for (let i = 0; i < before.length; i++) most = Math.max(most, Math.abs(after[i] - before[i]));
  assert.ok(most < .02, `the cape jumped ${most} across the cut`);
});

test('a spring bone (shape) settles back to its rest shape on the body', () => {
  const holder = new THREE.Object3D(), bake = createBake({ duration: 4, rate: 120 });
  // a ponytail sticking out behind and down; the head turns sharply, then holds still
  const tail = bake.chain({ object: holder, root: [0, 0, 0], dir: [0, -.5, 1], count: 5, length: .5, shape: .08 });
  bake.run(t => { holder.rotation.y = Math.min(t, .5) * 3; holder.updateMatrixWorld(true); });
  const p = tail.positionsAt(4 * 120), rest = tail.shape.rest; // the holder is still turned 1.5 rad; positions follow it
  for (let i = 0; i < 5; i++) assert.ok(new THREE.Vector3().fromArray(p, i * 3).distanceTo(rest[i].clone().applyMatrix4(holder.matrixWorld)) < .06, `particle ${i}`);
});

test('a broken-off splinter falls, lands on its corner and settles lying flat, resting on its thin side', () => {
  const bake = createBake({ duration: 4, rate: 120, prewarm: 0 });
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(.7, .3, .4));
  const bits = bake.debris({ ground: () => 1, events: [{ t: 0, at: [0, 2.5, 0], orient: () => tilt, count: 1, speed: [1, 1], dir: [1, 0, 0], spread: 0, size: [1, 1], shape: [.06, .06, .45], spin: [3, 3], life: 60 }] });
  bake.run(() => {});
  const v = new THREE.Vector3(), corners = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => [a * .03, b * .03, c * .225])));
  for (let f = 0; f <= 4 * 120; f++) { // no corner ever sinks into the ground
    const p = bits.pieceAt(f, 0), low = Math.min(...corners.map(c => v.set(...c).applyQuaternion(p.quaternion).add(p.position).y));
    assert.ok(low > 1 - .02, `a corner is ${1 - low} under the ground at step ${f}`);
  }
  const end = bits.pieceAt(4 * 120, 0), long = v.set(0, 0, 1).applyQuaternion(end.quaternion);
  assert.ok(Math.abs(long.y) < .05, `the splinter lies flat (its length is ${long.y.toFixed(3)} off level)`);
  assert.ok(Math.abs(end.position.y - 1.03) < .01, `it rests on its 0.06 side: centre at ${end.position.y}`);
  assert.ok(end.position.x > .2, 'it was thrown away from where it broke');
});
