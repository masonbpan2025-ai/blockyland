// The optics of the cinematic film renderer (src/cinema/cineLens.js), checked against hand calculations and an
// independent projection: three.js's own camera, moved across the aperture.
import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { radicalInverse, samplePlan, focalLengthMm, apertureRadius, shearProjection, blurDiameterPx, shutterTime } from '../src/cinema/cineLens.js';

test('van der Corput sequence: base 2 gives 1/2, 1/4, 3/4, 1/8; base 3 gives 1/3, 2/3, 1/9', () => {
  assert.deepEqual([1, 2, 3, 4].map(i => radicalInverse(i, 2)), [.5, .25, .75, .125]);
  for (const [i, want] of [[1, 1 / 3], [2, 2 / 3], [3, 1 / 9]]) assert.ok(Math.abs(radicalInverse(i, 3) - want) < 1e-12);
});

test('a frame of N samples covers the pixel, the aperture and the shutter evenly', () => {
  for (const n of [4, 16, 32]) {
    const plan = samplePlan(n);
    assert.equal(plan.length, n);
    // every sample stays inside its domain
    for (const s of plan) {
      assert.ok(Math.abs(s.px) <= .5 && Math.abs(s.py) <= .5);
      assert.ok(Math.hypot(...s.lens) <= 1 && Math.hypot(...s.sun) <= 1);
      assert.ok(s.time >= -.5 && s.time < .5);
    }
    // the shutter is stratified: one sample in each of the n equal slices of time
    assert.deepEqual(plan.map(s => Math.floor((s.time + .5) * n)).sort((a, b) => a - b), [...Array(n).keys()]);
    // nothing is lopsided: the aperture, the sun's disc and the pixel jitter all average to their centre (a biased lens
    // would shift every blurred thing in the picture, a biased jitter the whole picture)
    for (const pick of [s => s.lens, s => s.sun, s => [s.px, s.py]]) {
      const cx = plan.reduce((a, s) => a + pick(s)[0], 0) / n, cy = plan.reduce((a, s) => a + pick(s)[1], 0) / n;
      assert.ok(Math.hypot(cx, cy) < 1e-12, `centroid ${cx}, ${cy} for n=${n}`);
    }
    // and the aperture is used out to its edge, not shrunk: some sample lies beyond 80% of the radius
    assert.ok(plan.some(s => Math.hypot(...s.lens) > .8));
  }
  assert.deepEqual(samplePlan(1), [{ px: 0, py: 0, lens: [0, 0], sun: [0, 0], time: 0 }]);
});

test('focal length and aperture follow full-frame optics', () => {
  // a 46.8° vertical field of view on a 24 mm sensor is a 27.7 mm lens: 12 / tan(23.4°)
  assert.ok(Math.abs(focalLengthMm(46.8) - 27.72) < .05);
  // a 50 mm lens (fov = 2·atan(12/50) = 26.99°) at f/2 has a 25 mm aperture: radius 12.5 mm = 0.0125 blocks
  const fov50 = 2 * Math.atan(12 / 50) * 180 / Math.PI;
  assert.ok(Math.abs(apertureRadius(fov50, 2) - .0125) < 1e-9);
  assert.equal(apertureRadius(fov50, 0), 0); // no f-number: a pinhole, everything sharp
});

// Project a world point with a camera moved by (dx, dy) in its own plane and its projection sheared for `focus`.
function project(point, { dx = 0, dy = 0, focus = 5, jx = 0, jy = 0 } = {}) {
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 100);
  camera.position.set(dx, dy, 0); camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  shearProjection(camera.projectionMatrix.elements, dx, dy, focus, jx, jy);
  return point.clone().applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
}

test('a point on the focus plane stays put as the lens moves; nearer and farther points move apart', () => {
  const onFocus = new THREE.Vector3(.4, -.3, -5), far = new THREE.Vector3(.4, -.3, -20), near = new THREE.Vector3(.4, -.3, -2);
  for (const [dx, dy] of [[.02, 0], [0, -.03], [-.015, .01]]) {
    const a = project(onFocus), b = project(onFocus, { dx, dy });
    assert.ok(a.distanceTo(b) < 1e-9, 'the focus plane is sharp');
    assert.ok(project(far).distanceTo(project(far, { dx, dy })) > 1e-4);
    assert.ok(project(near).distanceTo(project(near, { dx, dy })) > 1e-4);
  }
  // a jitter of (jx, jy) in NDC moves every point by exactly that much, whatever its depth
  for (const p of [onFocus, far, near]) {
    const d = project(p, { jx: .002, jy: -.001 }).sub(project(p));
    assert.ok(Math.abs(d.x - .002) < 1e-9 && Math.abs(d.y + .001) < 1e-9);
  }
});

test('blur diameter in pixels matches the shift the moving lens actually gives', () => {
  const height = 1080, focus = 5, radius = .01, depth = 20, p11 = 1 / Math.tan(20 * Math.PI / 180);
  // the lens moves from −radius to +radius across the aperture: measure the point's travel on screen
  const point = new THREE.Vector3(0, 0, -depth);
  const travel = Math.abs(project(point, { dy: radius, focus }).y - project(point, { dy: -radius, focus }).y) * height / 2;
  assert.ok(Math.abs(blurDiameterPx(depth, focus, radius, p11, height) - travel) < 1e-6);
  assert.equal(blurDiameterPx(focus, focus, radius, p11, height), 0);
});

test('no shutter sample of a frame poses a moment outside the shot the frame belongs to', () => {
  // A film at 24 fps with a 180 degree shutter: a frame's samples span 1/48 s centred on the frame. A cut at 3.2 s:
  // frame 77 (3.2083 s) opens its shutter at 3.1979 s, before the cut, and the cut at 20.5 s is frame 492 exactly,
  // half of whose samples lie before it. Posed there, the old shot's staging is drawn under the new shot's camera.
  const fps = 24, shutter = .5 / fps, plan = samplePlan(16);
  for (const [frame, shot] of [[77, { at: 3.2, end: 8.6 }], [492, { at: 20.5, end: 22.4 }], [206, { at: 3.2, end: 8.59 }]]) { // the last: a cut that is not on a frame, 6 ms after frame 206
    const t = frame / fps, times = plan.map(s => shutterTime(t, s.time * shutter, shot));
    assert.ok(plan.some(s => t + s.time * shutter < shot.at || t + s.time * shutter >= shot.end), `frame ${frame}: the open shutter does cross the cut`);
    for (const x of times) assert.ok(x >= shot.at && x < shot.end, `frame ${frame}: a sample at ${x.toFixed(4)} s is outside ${shot.at}-${shot.end}`);
  }
  // inside a shot nothing changes: the samples are where the lens put them (motion blur is untouched)
  const mid = { at: 3.2, end: 8.6 }; for (const s of plan) assert.equal(shutterTime(5, s.time * shutter, mid), 5 + s.time * shutter);
  assert.equal(shutterTime(5, .01), 5.01); // no shot given: as before
});

// The clamp is only as good as its callers: the director's stageFrame and Theater Mode each pose a frame's shutter
// samples in a callback given to cine.render. If either poses `t + dt` itself again, the frames at a cut show two
// stagings at once and no test of shutterTime alone would see it. This reads the two call sites (a wiring contract).
test('every caller that poses a frame\'s shutter samples does it through shutterTime', () => {
  for (const file of ['src/cinema/claudeDirector.js', 'src/cinema/cineTheater.js']) {
    const src = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(src, /import \{[^}]*\bshutterTime\b[^}]*\} from '\.\/cineLens\.js'/, file + ' imports shutterTime');
    const calls = [...src.matchAll(/cine\.render\(\s*dt\s*=>\s*(\{[^]*?\}|[^,]+),\s*\{/g)].map(m => m[1]);
    assert.ok(calls.length >= 1, file + ': a cine.render(dt => ...) call');
    for (const body of calls) { assert.match(body, /shutterTime\(\s*t\s*,\s*dt\s*,\s*shot\s*\)/, file + ': ' + body.slice(0, 80)); assert.doesNotMatch(body.replace(/shutterTime\([^)]*\)/g, ''), /\bt\s*\+\s*dt\b/, file + ' poses t + dt past the clamp'); }
  }
});

