import test from 'node:test';
import assert from 'node:assert/strict';
import { solveThrow, armAngle, boulderAt, cupPoint, arrival, ARM, DEG, G } from '../src/cinema/cineCatapultOpusFlight.js';

const throws = [
  solveThrow({ pivot: [-12, 8, 46], target: [-31, 34, -102], hit: 15.02, flight: 4 }),
  solveThrow({ pivot: [20, 8, 46], target: [3, 27, -122], hit: 25.65, flight: 3.7 }),
];
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} against ${b}`);

test('the boulder arrives at the target on the hit time', () => {
  for (const q of throws) { const b = boulderAt(q, q.hit); for (let i = 0; i < 3; i++) near(b.p[i], q.target[i], 1e-6, `axis ${i}`); }
});
test('it leaves the cup with the cup\'s own place and speed: no jump at the release', () => {
  for (const q of throws) {
    const h = 1e-5, a = cupPoint(q, armAngle(q, q.release - 2 * h)), b = cupPoint(q, armAngle(q, q.release)), c = boulderAt(q, q.release + 1e-9);
    for (let i = 0; i < 3; i++) { near(c.p[i], b[i], 1e-5, 'place'); near((b[i] - a[i]) / (2 * h), q.v0[i], .02, 'speed'); }
  }
});
test('the whip is 0.4-0.6 s over 95-110 degrees and never goes past the bar', () => {
  for (const q of throws) {
    assert.ok(q.stopAt - q.start > .4 && q.stopAt - q.start < .62, `whip ${q.stopAt - q.start}`);
    let top = -9; for (let t = q.start - .1; t < q.stopAt + 3; t += .002) top = Math.max(top, armAngle(q, t));
    near(top, ARM.stop, .02, 'stop'); assert.ok((top - ARM.rest) / DEG > 95 && (top - ARM.rest) / DEG < 110);
    assert.ok(q.A < ARM.stop - 5 * DEG, 'it lets go before the bar');
  }
});
test('in the air it is under gravity only, and clears the engine\'s own bar', () => {
  for (const q of throws) {
    const h = .01, t = q.release + 1, a = boulderAt(q, t - h).p, b = boulderAt(q, t).p, c = boulderAt(q, t + h).p;
    near((a[1] - 2 * b[1] + c[1]) / h / h, -G, 1e-3, 'fall'); near((a[0] - 2 * b[0] + c[0]) / h / h, 0, 1e-6, 'side');
    let least = 9; const n = 2.5, bar = [q.pivot[0] + q.f[0] * .37, q.pivot[1] + n, q.pivot[2] + q.f[1] * .37];
    for (let s = q.start; s < q.release + 1; s += .004) { const p = boulderAt(q, s).p; least = Math.min(least, Math.hypot(p[0] - bar[0], p[1] - bar[1], p[2] - bar[2])); }
    assert.ok(least > .9 + .5, `${least} m from the bar`);
    const g = arrival(q); assert.ok(g.fall > 0 && g.speed > 30, 'it comes down on the wall');
  }
});
