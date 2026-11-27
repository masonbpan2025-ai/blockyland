// Walking and running from a path (src/cinema/cineGait.js; how characters should move: film/guides/CHARACTER.md).
// Expected values come from human gait data, not from the code: people walk at about 100-120 steps a minute and run
// at 160-180 (a sprint near 240); they switch from a walk to a run near a Froude number (speed² / (g · leg length))
// of 0.5 (R. McN. Alexander, "Optima for animals"), so a child with 0.55 m legs breaks into a run near 1.6 m/s.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gaitFor, route, timed } from '../src/cinema/cineGait.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a.toFixed(3)}, expected ${b} ± ${tol}`);

describe('the gait for a speed', () => {
  it('walks at an adult walking pace at about two steps a second', () => {
    const g = gaitFor(1.3, .9);
    near(g.cadence, 1.85, .25, 'steps a second');
    assert.equal(g.run, 0);
  });
  it('runs at a running pace, faster steps; a sprint near four a second', () => {
    const run = gaitFor(3.5, .9), sprint = gaitFor(7, .9);
    assert.equal(run.run, 1);
    near(run.cadence, 2.8, .3, 'running steps a second');
    near(sprint.cadence, 4, .5, 'sprinting steps a second');
  });
  it('switches to a run near Froude 0.5: a child earlier than an adult', () => {
    const switchAt = leg => { for (let v = .5; v < 5; v += .01) if (gaitFor(v, leg).run > .5) return v; };
    near(switchAt(.55), Math.sqrt(.5 * 9.8 * .55), .15, 'child (0.55 m legs) breaks into a run at');
    near(switchAt(.9), Math.sqrt(.5 * 9.8 * .9), .2, 'adult (0.9 m legs) breaks into a run at');
  });
  it('takes steps whose length times their rate is the speed: the feet keep pace with the ground', () => {
    for (const v of [.6, 1.2, 2.5, 4]) { const g = gaitFor(v, .7); near(g.step * g.cadence, v, 1e-9, `at ${v} m/s`); }
  });
});

describe('a route', () => {
  // a child (legs 0.55 m) walks 6 m east in 5 s, stops, and turns to face north
  const N = 0, E = -Math.PI / 2; // facing(dx, dz) = atan2(-dx, -dz): north is -z (yaw 0), east is +x (yaw -π/2)
  const r = route([[0, 0, 0], [5, 6, 0, { yaw: N }]], { leg: .55 });

  it('is where the keys say, when they say', () => {
    assert.deepEqual([r(0).x, r(0).z], [0, 0]);
    near(r(5).x, 6, 1e-9, 'x at the end');
    near(r(2.5).x, 3, .05, 'halfway at half time (the speeding up and slowing down are even)');
  });
  it('faces the way it goes, and turns to the key\'s facing after it stops', () => {
    near(r(2.5).yaw, E, .02, 'yaw walking east');
    near(r(6).yaw, N, .02, 'yaw once turned north');
    assert.ok(r(2.5).stride > .1 && r(7).stride === 0, 'steps while walking, still once stopped and turned');
  });
  it('covers the ground with its steps: the steps taken times their length is the distance', () => {
    // a step is half a cycle (π of phase); its length at each moment is speed / cadence
    let covered = 0; const dt = 1 / 240;
    for (let t = 0; t < 5; t += dt) { const a = r(t), b = r(t + dt), steps = (b.phase - a.phase) / Math.PI, g = gaitFor(a.speed, .55); covered += steps * g.step; }
    near(covered, 6, .3, 'metres covered by the steps');
  });
  it('speeds up from a standstill and slows into its stop, rather than starting at full speed', () => {
    assert.ok(r(.05).speed < r(2.5).speed / 3, `starting speed ${r(.05).speed.toFixed(2)} vs ${r(2.5).speed.toFixed(2)}`);
    assert.ok(r(4.97).speed < r(2.5).speed / 3);
  });
  it('walks backwards along a leg marked back: facing away from where it goes, the steps running backwards', () => {
    const b = route([[0, 0, 0, { back: true }], [2, 0, 1.5]], { leg: .55 }); // backing away south (+z)
    near(b(1).yaw, N, .02, 'faces north while backing south');
    assert.ok(b(1.2).phase < b(1).phase, 'the step cycle runs backwards');
    assert.equal(b(1).back, true);
  });
  it('runs when the path is fast for its legs, walks when it is slow', () => {
    assert.equal(route([[0, 0, 0], [2, 7, 0]], { leg: .55 })(1).run, 1, '3.5 m/s for a child is a run');
    assert.equal(route([[0, 0, 0], [6, 5, 0]], { leg: .55 })(3).run, 0, 'under 1 m/s is a walk');
  });
});

describe('timed keys', () => {
  it('spread the time over the waypoints by distance, for an even pace', () => {
    const k = timed(10, 16, [[0, 0], [3, 0], [3, 3]]);
    assert.deepEqual(k.map(x => x[0]), [10, 13, 16]);
  });
});
