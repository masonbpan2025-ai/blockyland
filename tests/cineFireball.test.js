// Fireballs and explosions (src/cinema/cineFireball.js): a film scrubs and re-renders frames, so the fire must be the same
// at the same moment whatever came before; the clods a blast throws come down on the ground and stay there; the blast's
// light bursts and dies away; the ball flies a lob that lands where it was aimed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFireMagic, fireballAt } from '../src/cinema/cineFireball.js';

const ball = { from: [0, 4, 0], to: [12, 0, 0], t0: 1, T: 1, arc: 3 };
const read = fx => Array.from(fx.fire.geometry.attributes.iPos.array.slice(0, fx.fire.geometry.instanceCount * 3));

test('the same moment draws the same fire, whatever was drawn before', () => {
  const fx = createFireMagic(new THREE.Scene(), { ground: () => 0 });
  fx.show({ balls: [ball] }, 2.4); const a = read(fx);
  fx.show({ balls: [ball] }, 1.3); fx.show({ balls: [ball] }, 3.9);
  fx.show({ balls: [ball] }, 2.4); const b = read(fx);
  assert.ok(a.length > 30, `${a.length / 3} particles`);
  assert.deepEqual(b, a);
});

test('the ball flies a lob to its mark: highest midway, down on the target at the end', () => {
  const mid = fireballAt(ball, 1.5), end = fireballAt(ball, 2);
  assert.ok(Math.abs(mid[1] - (2 + 3)) < 1e-9, `midway ${mid[1]} m up (the line at 2 m plus the 3 m arc)`);
  assert.deepEqual(end.map(v => +v.toFixed(6)), ball.to);
  assert.equal(fireballAt(ball, 2.1), null);
});

test('the clods come down on the ground and stay where they fell', () => {
  const fx = createFireMagic(new THREE.Scene(), { ground: () => 0 });
  const at = t => { fx.show({ blasts: [{ t: 0, at: [5, 0, 5] }] }, t); const m = new THREE.Matrix4(), p = new THREE.Vector3(), out = [];
    for (let i = 0; i < fx.clods.count; i++) { fx.clods.getMatrixAt(i, m); p.setFromMatrixPosition(m); out.push(p.clone()); } return out; };
  const mid = at(.3), late = at(6), later = at(20);
  assert.ok(mid.some(p => p.y > .8), 'thrown up');
  assert.ok(late.every(p => p.y < .3), 'all down');
  late.forEach((p, i) => assert.ok(p.distanceTo(later[i]) < 1e-9, 'and they stay'));
  assert.ok(late.some(p => Math.hypot(p.x - 5, p.z - 5) > 1.2), 'scattered out of the crater');
});

test('the blast lights up the ground at once and dies away within a second', () => {
  const fx = createFireMagic(new THREE.Scene(), { ground: () => 0 });
  const light = t => { fx.show({ blasts: [{ t: 0, at: [0, 0, 0] }] }, t); return Math.max(...fx.lights.map(l => l.intensity)); };
  assert.ok(light(.04) > 60);
  assert.ok(light(.5) < light(.1));
  assert.ok(light(1.2) < 2);
});
