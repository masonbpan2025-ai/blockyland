// A bow that shoots for any figure (src/cinema/cineBow.js; film/guides/ARCHERY.md): the solved arms put the string hand
// at the anchor by the chin and the bow hand out along the line to the target, so the arrow leaves pointing at it, at a
// standing target and one ahead of a rider; the string is drawn to the hand. Distances are measured on the posed figure.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { attachBowWithStrings, solveBow, aimBowRig, bowHandsPose } from '../src/cinema/cineBow.js';

const archer = () => makeFigure({
  name: 'archer', scale: 1,
  leg: { size: [.25, .8, .25], faces: { all: '#555555' } },
  torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } },
  head: { size: [.5, .5, .5], faces: { all: '#888888' } },
});
const at = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); };
const deg = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.clone().normalize().dot(b.clone().normalize())))) * 180 / Math.PI;

for (const [name, base, target] of [
  ['side-on to a target 20 m off', { x: 0, z: 0, yaw: Math.atan2(0, -20), twist: .3, headYaw: .9 }, new THREE.Vector3(20, 1.6, 0)],
  ['a target ahead and to the left', { x: 0, z: 0, yaw: -Math.PI / 2, twist: -.26, headYaw: -.24 }, new THREE.Vector3(18, 1.4, -4)],
]) {
  test(`at the anchor the arrow points at ${name}`, () => {
    const f = archer(), pose = q => poseFigure(f, q);
    const sol = solveBow(f, pose, base, target);
    // the pose held at anchor, a moment before the release
    pose({ ...base, ...bowHandsPose(sol, 2.9, 1, 1.5, 2, 3, base.twist, base.headYaw) });
    const string = at(f.handR), bowHand = at(f.handL), head = at(f.head);
    assert.ok(string.distanceTo(head) < .45, `string hand ${string.distanceTo(head).toFixed(2)} m from the head`);
    const off = deg(bowHand.clone().sub(string), target.clone().sub(string));
    assert.ok(off < 15, `the arrow line is ${off.toFixed(1)} degrees off the target`);
    assert.ok(bowHand.distanceTo(string) > .45, 'the bow arm is out, the string drawn back');
  });
}

test('the string is drawn to the hand at the nock, and straight again when let go', () => {
  const f = archer(), rig = attachBowWithStrings(f);
  f.updateMatrixWorld(true);
  const nock = at(f.handL).add(new THREE.Vector3(.5, .05, 0));
  aimBowRig(rig, new THREE.Vector3(-1, 0, 0), nock);
  assert.ok(rig.drawn.every(s => s.visible) && !rig.staticStr.visible);
  rig.bowG.updateMatrixWorld(true);
  for (const s of rig.drawn) { // each half reaches from its limb tip to the nock: its far end is at the nock
    const end = new THREE.Vector3(0, .5, 0).applyMatrix4(s.matrixWorld), end2 = new THREE.Vector3(0, -.5, 0).applyMatrix4(s.matrixWorld);
    assert.ok(Math.min(end.distanceTo(nock), end2.distanceTo(nock)) < .02, 'drawn to the nock');
  }
  aimBowRig(rig, null, null);
  assert.ok(rig.staticStr.visible && rig.drawn.every(s => !s.visible));
});
