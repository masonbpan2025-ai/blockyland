// A film's edit as data (src/cinema/cineTracks.js): keyframe tracks, shot lists and the checks on them, against
// values worked by hand. The test reel's own edit (src/cinema/reelEdit.json) must pass the checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { sampleKeys, trackPose, splineAt, shotsFromEdit, checkEdit, placeCamera } from '../src/cinema/cineTracks.js';

const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('keys interpolate with their ease, hold no value outside their span, and mix arrays per component', () => {
  const keys = e => [[1, 0, e], [3, 10]];
  // halfway (t = 2): linear 5; smoothstep 3u²−2u³ = 5; ease-in u² = 2.5; ease-out 1−(1−u)² = 7.5; step holds 0
  for (const [ease, want] of [['linear', 5], ['smooth', 5], ['in', 2.5], ['out', 7.5], ['step', 0]]) assert.ok(near(sampleKeys(keys(ease), 2), want), ease);
  // a quarter of the way, smooth: 3(1/4)² − 2(1/4)³ = 0.15625 → 1.5625
  assert.ok(near(sampleKeys(keys('smooth'), 1.5), 1.5625));
  assert.equal(sampleKeys(keys(), .99), undefined);
  assert.equal(sampleKeys(keys(), 3.01), undefined);
  assert.equal(sampleKeys(keys('step'), 3), 10);
  assert.deepEqual(sampleKeys([[0, [0, 1]], [2, [2, -1]]], 1), [1, 0]);
  // three keys: the second segment uses the second key's ease
  assert.ok(near(sampleKeys([[0, 0], [1, 1, 'in'], [3, 3]], 2), 1.5));
  const pose = trackPose({ hero: { lean: [[0, 0], [2, .4]], armR: [[1, [1, 0]], [3, [3, 0]]] } }, 'hero', 1.5);
  assert.deepEqual(Object.keys(pose).sort(), ['armR', 'lean']); assert.ok(near(pose.lean, .3)); assert.deepEqual(pose.armR, [1.5, 0]);
  assert.deepEqual(trackPose({}, 'nobody', 1), {});
});

test('a keyed camera passes through every key and is smooth there', () => {
  const ts = [0, 1, 2, 4], ps = [[0, 0, 0], [1, 2, 0], [3, 2, 1], [4, 0, 1]];
  ts.forEach((t, i) => assert.deepEqual(splineAt(ts, ps, t).map(v => +v.toFixed(12)), ps[i]));
  // no corner at a key: the step just before and just after a key point the same way
  const h = 1e-4, a = splineAt(ts, ps, 1 - h), b = splineAt(ts, ps, 1), c = splineAt(ts, ps, 1 + h);
  const d1 = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(), d2 = new THREE.Vector3(...c).sub(new THREE.Vector3(...b)).normalize();
  assert.ok(d1.dot(d2) > .999);
});

test('shots from an edit: a move between two set-ups, a look at an actor, and a focus pull between two actors', () => {
  const cast = { hero: new THREE.Object3D(), partner: new THREE.Object3D() };
  cast.hero.position.set(0, 4, 0); cast.partner.position.set(3, 4, 0);
  const world = { actor: n => cast[n], headPos: a => a.position.clone().add(new THREE.Vector3(0, 1.75, 0)) };
  const [move, pull] = shotsFromEdit([
    { at: 0, scene: 'day', name: 'move', cam: { from: { pos: [0, 5, 10], look: { actor: 'hero', offset: [0, -.5, 0] }, fov: 30 }, to: { pos: [4, 5, 10], look: [4, 5, 0], fov: 50 } } },
    { at: 2, scene: 'day', name: 'pull', lens: { fstop: 2, focus: { pull: ['partner', 'hero'], from: 3, to: 4 } }, cam: { keys: [{ t: 2, pos: [0, 5, 5], look: 'hero' }, { t: 4, pos: [2, 5, 5], look: 'hero' }] } },
  ], world);
  const mid = move.cam(0, .5);
  assert.deepEqual(mid.pos.toArray(), [2, 5, 10]);
  assert.deepEqual(mid.look.toArray(), [2, 5.125, 0]); // halfway between the hero's head less 0.5 (0, 5.25, 0) and (4, 5, 0)
  assert.equal(mid.fov, 40);
  assert.deepEqual(pull.cam(3).look.toArray(), [0, 5.75, 0]);
  const focus = pull.lens.focus;
  assert.deepEqual(focus(2.5).toArray(), [3, 5.75, 0]);       // before the pull: on the partner
  assert.deepEqual(focus(3.5).toArray(), [1.5, 5.75, 0]);     // halfway, smoothly
  assert.deepEqual(focus(5).toArray(), [0, 5.75, 0]);         // after: on the hero
});

test('the checks catch an unknown actor, keys out of order, a bad ease, mixed value shapes and shots out of order', () => {
  const problems = checkEdit({
    shots: [{ at: 0, scene: 'day', cam: { from: { pos: [0, 0, 0], look: 'villain', fov: 30 }, to: { pos: [0, 0, 0], fov: 30 } } }, { at: 0, scene: 'night', cam: {} }],
    tracks: { hero: { lean: [[2, 0], [1, 1, 'wobble']], armR: [[0, [0, 0]], [1, 2]] }, ghost: {} },
  }, { cast: ['hero'], scenes: ['day'] });
  for (const words of ['"villain"', 'before the shot ahead', 'unknown scene "night"', 'no camera', 'comes before the key ahead', 'unknown ease "wobble"', 'different shape', '"ghost"'])
    assert.ok(problems.some(p => p.includes(words)), `no problem mentions ${words}: ${problems.join(' | ')}`);
});

test("the test reel's edit is sound", () => {
  const edit = JSON.parse(readFileSync(new URL('../src/cinema/reelEdit.json', import.meta.url), 'utf8'));
  assert.deepEqual(checkEdit(edit, { cast: ['hero', 'partner'], scenes: ['day', 'cave'] }), []);
});

test('the free camera puts a set-up into a shot: as its start, its end, or a key that the shot then passes through', () => {
  const world = { actor: () => null, headPos: a => a.position.clone() };
  const shot = { at: 4, scene: 'day', cam: { from: { pos: [0, 5, 10], look: [0, 5, 0], fov: 30 }, to: { pos: [4, 5, 10], look: [4, 5, 0], fov: 50 } } };
  placeCamera(shot, { pos: new THREE.Vector3(1, 6, 9), look: [1, 5, 1], fov: 35 }, { as: 'from' });
  let [s] = shotsFromEdit([shot], world);
  assert.deepEqual(s.cam(4, 0).pos.toArray(), [1, 6, 9]);
  assert.deepEqual(s.cam(7, 1).pos.toArray(), [4, 5, 10]); // the end is untouched
  // a key at 5.5 s, in a shot from 4 s to 7 s: the camera starts and ends where it did, and passes through the key
  placeCamera(shot, { pos: [2, 8, 7.12345], look: [2, 5, 0], fov: 44.44 }, { as: 'key', t: 5.5, end: 7 });
  assert.equal(shot.cam.from, undefined);
  assert.deepEqual(shot.cam.keys.map(k => k.t), [4, 5.5, 7]);
  [s] = shotsFromEdit([shot], world);
  const mid = s.cam(5.5);
  assert.deepEqual(mid.pos.toArray(), [2, 8, 7.123]); // to the millimetre
  assert.deepEqual(mid.look.toArray(), [2, 5, 0]);
  assert.ok(Math.abs(mid.fov - 44.4) < 1e-9);
  assert.deepEqual(s.cam(4).pos.toArray(), [1, 6, 9]); assert.deepEqual(s.cam(7).pos.toArray(), [4, 5, 10]);
  // the same time again replaces that key; a start or end on a keyed camera is refused
  placeCamera(shot, { pos: [3, 8, 7], look: [2, 5, 0], fov: 40 }, { as: 'key', t: 5.5 });
  assert.equal(shot.cam.keys.length, 3);
  assert.throws(() => placeCamera(shot, { pos: [0, 0, 0], look: [0, 0, -1], fov: 40 }, { as: 'from' }), /keyed camera/);
});
