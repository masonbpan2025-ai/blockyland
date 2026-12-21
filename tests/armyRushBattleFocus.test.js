// The army-rush-battle test's round-06 lens (CAMERA_SHOTS.md section 21, "The few in focus are sharp", the user's note of 2026-11-30): every one of a
// shot's few is sharp whatever their spread in depth, the men behind them are soft where that is possible, and the copies a viewer would still read,
// or who stand in front of the few, or in the lens, are left out of the shot. The blur is worked by hand here from the thin lens the renderer uses
// (a 24 mm sensor height, the aperture focal / f-number: cineLens.js), not taken from the code under test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { fewSharp } from '../src/cinema/cineCrowdShots.js';
import { fewLensOf, keepOut, focusOf } from '../src/cinema/skillTests/armyRushBattleFocus.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
// the thin lens: focal length from the vertical field (24 mm sensor), the circle of confusion of a point at z when focused at d, as a radius in px of 1080
const blurPx = (fov, fstop, d, z) => { const f = 12 / Math.tan(fov * Math.PI / 360) / 1000, c = f * f / fstop * Math.abs(1 / d - 1 / z); return c / .024 * 1080 / 2; };
const headPx = (fov, z) => .5 / (2 * z * Math.tan(fov * Math.PI / 360)) * 1080;
const cam = { pos: V(0, 1.6, 0), look: V(0, 1.6, 10), fov: 40, roll: 0 };

test('every one of the few is sharp, near and far, wherever the lens is focused', () => {
  for (const [near, far] of [[3, 5], [1.5, 6], [8.6, 11.1], [4, 4.3]]) {
    const c = fewSharp(cam, [V(.3, 1.6, near), V(-.4, 1.6, far)], { behind: 4 }), { fstop, focus } = c.lens;
    for (const z of [near, far]) assert.ok(blurPx(40, fstop, focus, z) <= .71, `a head at ${z} m blurred ${blurPx(40, fstop, focus, z).toFixed(2)} px (f/${fstop} focused at ${focus} m)`);
  }
});

test('the men behind the few are made too soft to read when the few stand at one depth', () => {
  const c = fewSharp(cam, [V(-.6, 1.6, 4), V(.6, 1.6, 4.05)], { behind: 6 }), { fstop, focus } = c.lens, z = 4.05 + 6;
  assert.ok(blurPx(40, fstop, focus, z) >= .17 * headPx(40, z), `a head 6 m behind them blurred ${blurPx(40, fstop, focus, z).toFixed(1)} of ${headPx(40, z).toFixed(0)} px`);
  // spread far apart in depth, the few win: they stay sharp and the man behind them cannot be made soft (he is for the keep-out)
  const s = fewSharp(cam, [V(0, 1.6, 1.5), V(0, 1.6, 6)], { behind: 6 });
  assert.ok(s.lens.fstop > c.lens.fstop, 'stopped down further for a deep few');
});

test('a shot leaves out the copies a viewer would read, the men in front of its few and the men in its lens, and keeps the far and the dead', () => {
  const at = { few: [0, 6], front: [.4, 3], beside: [1.2, 6.3], far: [3, 45], lens: [.5, -1.2], dead: [-1, 5], edge: [2.1, 3] };   // (edge: his head just outside the frame's right side, his shoulders inside it)
  const men = Object.keys(at).map((id, idx) => ({ id, idx, kind: 'foot', tall: 1 }));
  const battle = { men, where: i => ({ x: at[men[i].id][0], z: at[men[i].id][1], yaw: 0 }) };
  const lensed = fewLensOf(() => cam, () => [V(0, 1.6, 6)], { behind: 3 });
  const out = keepOut({ battle, cam: lensed, from: 0, to: .2, few: ['few'], heads: lensed.heads, ground: 0, dead: m => m.id === 'dead' });
  assert.deepEqual([...out].sort(), ['beside', 'edge', 'front', 'lens']);
});

test('the lens of the few keeps a whip\'s window, so its smear is still found', () => {
  const whipped = Object.assign(() => cam, { whip: { from: 1, to: 1.4 } });
  assert.deepEqual(fewLensOf(whipped, () => [V(0, 1.6, 5)]).whip, { from: 1, to: 1.4 });
});

test('the count sees the army left behind the few: soft men in view are counted, and not as readable', () => {
  const c = fewSharp(cam, [V(-.5, 1.6, 5), V(.5, 1.6, 5)], { behind: 6 });
  const band = Array.from({ length: 12 }, (_, i) => ({ x: -6 + i, y: 0, z: 17 }));   // a rank 12 m behind them
  const r = focusOf(c, { copies: band });
  assert.equal(r.copies, 0, 'none of the rank behind is readable');
  assert.ok(r.soft >= 8, `the rank is in view as a soft band (${r.soft} counted)`);
});

test('a few who are out of the picture do not pull the focus (clip 13 `under`: the lead rider dives over a lens on the ground)', () => {
  const ground = { pos: V(0, .1, 0), look: V(0, 1.4, -14), fov: 50, roll: 0 };            // on the ground, looking back along the troop
  const over = V(0, 2.5, -.9);                                                              // the lead's head 2.5 m up, nearly over the lens: 70 degrees above the axis
  const c = fewSharp(ground, [over], { behind: 6 });
  assert.ok(c.lens.focus.isVector3 || c.lens.focus > 8, `the focus is the camera's look (14 m), not the head overhead: ${c.lens.focus.isVector3 ? 'point' : c.lens.focus}`);
  const seen = fewSharp(ground, [V(0, 1.5, -7)], { behind: 6 });                           // the same lens with a head in the picture: focused on it
  assert.ok(Math.abs(seen.lens.focus - 7) < .5, `a head in frame is the focus: ${seen.lens.focus}`);
  const both = fewSharp(ground, [over, V(0, 1.5, -7)], { behind: 6 });
  assert.ok(Math.abs(both.lens.focus - 7) < .5 && both.lens.near > 6, 'with one in frame and one overhead the in-frame one is the focus');
});
