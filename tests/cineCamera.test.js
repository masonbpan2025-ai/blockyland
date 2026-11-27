// The camera side of a fight (src/cinema/cineCamera.js, film/guides/CAMERA_SHOTS.md): hit-stops hold the bodies for
// 2-3 frames at 24 fps and then catch up without a jump, the lens kicks and punches in on blows it sees, and the cut
// pace of a battle is measured against 1.5-2.5 s a shot.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { hitStop, impactCam, inFrame, cutPace, combatWindows } from '../src/cinema/cineCamera.js';

const F = 1 / 24; // one frame at 24 fps
// the frames of the film grid at or after t, n of them
const frames = (t, n) => Array.from({ length: n }, (_, k) => (Math.ceil(t * 24 - 1e-9) + k) / 24);

describe('hitStop', () => {
  // how many frames of the 24 fps grid show the contact pose c
  const held = (warp, c) => frames(c, 8).filter(f => Math.abs(warp(f) - c) < 1e-9).length;
  it('holds a heavy blow for 3-4 frames and a medium one for 2-3, wherever it falls between frames', () => {
    for (const off of [0, .3, .7]) {
      const h = 10 + off * F, m = 20 + off * F;
      const warp = hitStop([{ t: h, weight: 3 }, { t: m, weight: 2, res: 'hit' }]);
      const nh = held(warp, h), nm = held(warp, m);
      assert.ok(nh >= 3 && nh <= 4, `heavy held ${nh} frames (offset ${off})`);
      assert.ok(nm >= 2 && nm <= 3, `medium held ${nm} frames (offset ${off})`);
    }
  });
  it('does not stop on a blocked light blow', () => {
    const warp = hitStop([{ t: 5, weight: 1, res: 'block' }]);
    assert.equal(warp(5 + F), 5 + F);
  });
  it('catches up after the freeze without a jump, and is back on time', () => {
    const warp = hitStop([{ t: 10, weight: 3 }], { catchUp: .12 });
    let prev = warp(9.9), biggest = 0;
    for (let t = 9.9; t < 10.5; t += .001) { const w = warp(t); assert.ok(w >= prev - 1e-9, `time runs backwards at ${t}`); biggest = Math.max(biggest, w - prev); prev = w; }
    // fastest catch-up rate (0.125 + 0.12) / 0.12 ≈ 2.04 times real time: no step bigger than ~2 ms per ms
    assert.ok(biggest < .0025, `jump of ${biggest}`);
    assert.equal(warp(10.3), 10.3);
  });
  it('treats two blows inside one freeze and its catch-up as one', () => {
    const warp = hitStop([{ t: 10, weight: 3 }, { t: 10.1, weight: 3 }]);
    assert.equal(warp.stops.length, 1);
  });
});

const still = () => ({ pos: new T.Vector3(0, 1.6, 7), look: new T.Vector3(0, 1.4, 0), fov: 40, roll: 0 });

describe('impactCam', () => {
  it('leaves the camera alone before the blow and after it settles', () => {
    const cam = impactCam(still, [{ t: 2, weight: 3, at: [0, 1.5, 0] }]);
    assert.deepEqual(cam(1.99, .5).pos.toArray(), [0, 1.6, 7]);
    assert.ok(cam(3.2, .5).pos.distanceTo(new T.Vector3(0, 1.6, 7)) < 1e-9);
  });
  it('kicks the lens along the blow on the impact frame, then rebounds and decays', () => {
    const cam = impactCam(still, [{ t: 2, weight: 3, at: [0, 1.5, 0], dir: [1, 0, 0] }]);
    const first = cam(2, .5).pos.x;
    assert.ok(first > .15 && first < .35, `first-frame kick ${first} m (heavy: 0.15-0.3)`);
    const later = Math.max(...[.3, .4, .5].map(d => Math.abs(cam(2 + d, .5).pos.x)));
    assert.ok(later < first * .25, 'decayed by a third of a second');
  });
  it('punches the lens in 5-8% on a heavy blow and eases back', () => {
    const cam = impactCam(still, [{ t: 2, weight: 3, at: [0, 1.5, 0] }]);
    const k0 = 1 - cam(2, .5).fov / 40;
    assert.ok(k0 >= .05 && k0 <= .08, `punch ${k0}`);
    assert.ok(1 - cam(2.6, .5).fov / 40 < .01);
  });
  it('shakes far less for a blow out of the picture, unless the whole shot feels it', () => {
    const behind = [0, 1.5, 20]; // behind the camera
    const seen = impactCam(still, [{ t: 2, weight: 3, at: [0, 1.5, 0], dir: [1, 0, 0] }])(2, .5).pos.x;
    const unseen = impactCam(still, [{ t: 2, weight: 3, at: behind, dir: [1, 0, 0] }])(2, .5).pos.x;
    const felt = impactCam(still, [{ t: 2, weight: 3, at: behind, dir: [1, 0, 0], felt: true }])(2, .5).pos.x;
    assert.ok(unseen < seen * .5);
    assert.ok(felt > unseen * 2);
    assert.equal(impactCam(still, [{ t: 2, weight: 3, at: behind }])(2, .5).fov, 40, 'no punch-in on what we do not see');
  });
});

describe('inFrame', () => {
  it('places a point in the 16:9 picture by hand calculation', () => {
    const c = { pos: new T.Vector3(0, 0, 10), look: new T.Vector3(0, 0, 0), fov: 90 };
    // fov 90: half-height = distance; a point 5 up at 10 m is at ndc y 0.5; 10 m to the right at x = 10/(10*16/9) = 0.5625
    const r = inFrame(c, new T.Vector3(10, 5, 0));
    assert.ok(Math.abs(r.ndc[0] - .5625) < 1e-9 && Math.abs(r.ndc[1] - .5) < 1e-9 && r.seen);
    assert.equal(inFrame(c, new T.Vector3(0, 0, 20)).seen, false);
  });
});

describe('cutPace', () => {
  const shots = [{ at: 0, end: 2, name: 'a' }, { at: 2, end: 6, name: 'wide' }, { at: 6, end: 6.2, name: 'flash' }, { at: 6.2, end: 8, name: 'b' }];
  it('measures the mean and names shots too long and too short', () => {
    const [w] = cutPace(shots, [{ from: 0, to: 8 }]);
    assert.equal(w.mean, 2); // (2 + 4 + 0.2 + 1.8) / 4
    assert.deepEqual(w.long.map(s => s.name), ['wide']);
    assert.deepEqual(w.short.map(s => s.name), ['flash']);
    assert.equal(w.onPace, false);
  });
  it('lets a declared hold run to 3.5 s', () => {
    const [w] = cutPace(shots, [{ from: 0, to: 8, holds: ['wide'] }], { hold: 4 });
    assert.equal(w.long.length, 0);
  });
});

describe('combatWindows', () => {
  it('groups blows closer than the gap into one fight', () => {
    const w = combatWindows([{ t: 1 }, { t: 2.5 }, { t: 4 }, { t: 20 }, { t: 21 }], { gap: 3, pad: .5 });
    assert.deepEqual(w, [{ from: .5, to: 4.5 }, { from: 19.5, to: 21.5 }]);
  });
});
