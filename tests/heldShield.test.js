// A held shield in first person, as Java draws it: a 12 x 22 plate with a grip behind, big at the lower left in the off
// hand (lower right in the main hand), its face to the player, and raised up and in while the player blocks.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { HeldItemRenderer, shieldFacePixels, shieldPose, SHIELD_PIXEL } from '../src/heldItem.js';

const camera = () => new THREE.PerspectiveCamera(55, 16 / 9, 0.05, 10);

/** The shield's face normal and its top-to-bottom direction, in the overlay camera's space, for a pose. */
function orientation(pose) {
  const object = new THREE.Object3D();
  object.position.set(pose.position.x, pose.position.y, pose.position.z);
  object.rotation.set(pose.rotation.x, pose.rotation.y, pose.rotation.z);
  object.updateMatrixWorld(true);
  const normal = new THREE.Vector3(0, 0, 1).transformDirection(object.matrixWorld);
  const up = new THREE.Vector3(0, 1, 0).transformDirection(object.matrixWorld);
  return { normal, up };
}

test('the shield face is 12 x 22 in the colours of the game\'s shield icon: an iron rim, planks, a dark middle board and a boss', () => {
  const face = shieldFacePixels();
  assert.equal(face.length, 22);
  for (const row of face) assert.equal(row.length, 12);
  const rim = new Set(['#c8cdd7', '#a0a5af']);
  for (let x = 0; x < 12; x++) { assert.ok(rim.has(face[0][x])); assert.ok(rim.has(face[21][x])); }
  for (let y = 0; y < 22; y++) { assert.ok(rim.has(face[y][0])); assert.ok(rim.has(face[y][11])); }
  // The boss: a 2 x 2 highlight in the middle, ringed by darker iron.
  assert.equal(face[10][5], '#dce1eb');
  assert.equal(face[11][6], '#dce1eb');
  assert.equal(face[9][4], '#787d87');
  // The dark middle board above and below the boss, planks on both sides.
  assert.equal(face[3][5], '#6e461e');
  assert.equal(face[18][6], '#6e461e');
  const planks = new Set(['#9e6633', '#986231', '#925e2f', '#8c5a2d']);
  assert.ok(planks.has(face[3][2]) && planks.has(face[18][9]));
});

test('the off-hand shield sits at the lower left and the main-hand one at the lower right, faces to the player, tops leaning away', () => {
  for (const [hand, side] of [['off', -1], ['main', 1]]) {
    const pose = shieldPose(hand, 0);
    assert.ok(Math.sign(pose.position.x) === side, `${hand} hand on its own side`);
    assert.ok(pose.position.y < -0.4, `${hand} hand held low`);
    const { normal, up } = orientation(pose);
    assert.ok(normal.z > 0.9, `${hand}: the face is to the player (normal z ${normal.z.toFixed(2)})`);
    assert.ok(Math.sign(normal.x) === -side, `${hand}: the face is turned a little inward, toward the middle of the screen`);
    assert.ok(up.z < 0, `${hand}: the top leans away from the player`);
  }
  // Mirror images of each other.
  const off = shieldPose('off', 0), main = shieldPose('main', 0);
  assert.equal(off.position.x, -main.position.x);
  assert.equal(off.rotation.y, -main.rotation.y);
});

test('blocking brings the shield up and in, toward the middle of the screen, still facing the player', () => {
  const low = shieldPose('off', 0), high = shieldPose('off', 1);
  assert.ok(high.position.y > low.position.y + 0.15, 'raised');
  assert.ok(Math.abs(high.position.x) < Math.abs(low.position.x) - 0.15, 'brought in');
  assert.ok(orientation(high).normal.z > 0.95, 'squarer to the player');
  // A big shield: its top half is on the screen, and when raised its top is above the middle of the picture's lower half.
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(55 / 2)) * Math.abs(low.position.z);
  const top = low.position.y + 11 * SHIELD_PIXEL;
  assert.ok(top > -halfHeight && low.position.y - 11 * SHIELD_PIXEL < -halfHeight, 'held: the top on the screen, the bottom below it');
});

test('a shield in the off hand is drawn there, and nothing else is', () => {
  const held = new HeldItemRenderer(camera());
  held.setOffhandItem({ id: 'shield', count: 1 });
  assert.ok(held.offhandMesh, 'a shield mesh in the off hand');
  assert.equal(held.offhandContainer.children.length, 1);
  assert.equal(held.offhandMesh.userData.isShield, true);
  // The plate 12 x 22 x 1 pixels, the grip behind it.
  const size = new THREE.Box3().setFromObject(held.offhandMesh).getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.x - 12 * SHIELD_PIXEL) < 1e-6 && Math.abs(size.y - 22 * SHIELD_PIXEL) < 1e-6);
  assert.ok(size.z > 6 * SHIELD_PIXEL, 'the grip stands out behind the plate');
  const mesh = held.offhandMesh;
  held.setOffhandItem({ id: 'shield', count: 1 });
  assert.equal(held.offhandMesh, mesh, 'not rebuilt every frame');
  held.setOffhandItem({ id: 'torch', count: 3 });
  assert.equal(held.offhandMesh, null);
  assert.equal(held.offhandContainer.children.length, 0);
});

test('blocking raises the off-hand shield over a tenth of a second and lowers it again; the main hand keeps its sword', () => {
  const held = new HeldItemRenderer(camera());
  held.setItem({ id: 'diamond_sword', count: 1 });
  held.setOffhandItem({ id: 'shield', count: 1 });
  held.update(1 / 60, 0, null, false);
  const restY = held.offhandContainer.position.y;
  assert.ok(held.offhandContainer.position.x < -0.4, 'at the lower left');
  const swordPos = held.container.position.clone();

  held.update(0.05, 0, null, true);
  assert.ok(held.shieldRaise.off > 0.4 && held.shieldRaise.off < 0.6, 'half way up after 0.05 s');
  held.update(0.1, 0, null, true);
  assert.equal(held.shieldRaise.off, 1);
  assert.ok(held.offhandContainer.position.y > restY + 0.15, 'up');
  assert.equal(held.shieldRaise.main, 0, 'the sword hand does not raise');
  assert.ok(held.container.position.distanceTo(swordPos) < 1e-9, 'the sword stays where it was');

  held.update(0.2, 0, null, false);
  assert.equal(held.shieldRaise.off, 0, 'back down');
});

test('a shield in the main hand is held at the lower right and stays there: the left hand\'s blocks', () => {
  const held = new HeldItemRenderer(camera());
  held.setItem({ id: 'shield', count: 1 });
  held.setOffhandItem({ id: 'shield', count: 1 });
  assert.equal(held.currentMesh.userData.isShield, true);
  held.update(0.2, 0, null, true);
  assert.equal(held.shieldRaise.main, 0);
  assert.equal(held.shieldRaise.off, 1, 'one shield blocks: the left hand\'s');
  const pose = shieldPose('main', 0);
  assert.ok(Math.abs(held.container.position.x - pose.position.x) < 0.03);
  assert.ok(Math.abs(held.container.position.y - pose.position.y) < 0.04);
});
