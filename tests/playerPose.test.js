// The player's body in third person (src/playerPose.js, src/playerHands.js): Minecraft Java's pose rules in Java's own
// numbers, turned onto this game's model the right way round, and the items in its hands placed as Java places them.
// One module poses every player body -- the player's own (player.js poseBody), the other players of a shared world
// (multiplayer/remotePlayerManager.js) and the Player Inspector -- so the last tests drive the game's Player itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WalkAnimation, PlayerAnimator, humanoidPose, applyPlayerPose, armPoseFor, isHandheld, deathTilt, SWING_SECONDS, ARM, SNEAK } from '../src/playerPose.js';
import { heldItemKind, handItemMatrix, setHandItem, holdItems, handSlots } from '../src/playerHands.js';
import { createPlayerModel } from '../src/playerModel.js';
import { deathTilt as remoteDeathTilt } from '../src/multiplayer/remotePlayerManager.js';
import { Player } from '../src/player.js';
import { Inventory } from '../src/inventory.js';
import { BLOCKS } from '../src/blocks.js';

const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const model = () => createPlayerModel({ followEquippedSkin: false });
/** A point of a part, in the body's own frame (it faces -Z, y up, from its feet). */
function local(m, part, x = 0, y = 0, z = 0) {
  m.updateMatrixWorld(true);
  return m.worldToLocal(part.localToWorld(new THREE.Vector3(x, y, z)));
}

test('the walk swings as Java\'s WalkAnimationState: 4 x the blocks a tick, eased 40% a tick, at most 1', () => {
  const walk = new WalkAnimation();
  for (let i = 0; i < 40; i++) walk.tick(4.317 / 20);
  assert.ok(near(walk.amount(), 0.8634, 1e-3), `walking swings ${walk.amount()}`);
  const sprint = new WalkAnimation();
  for (let i = 0; i < 40; i++) sprint.tick(5.612 / 20);
  assert.ok(near(sprint.amount(), 1, 1e-6), 'sprinting reaches the cap');
  for (let i = 0; i < 40; i++) sprint.tick(1);
  assert.ok(sprint.amount() <= 1, 'and never goes past it');
  const first = new WalkAnimation();
  first.tick(1);
  assert.ok(near(first.speed, 0.4) && near(first.position, 0.4), 'one tick eases 40% of the way and moves on by it');
  assert.ok(near(first.at(0.5), 0.2) && near(first.amount(0.5), 0.2), 'read between ticks');
  // The clock runs in whole ticks, whatever the frame rate.
  const a = new PlayerAnimator(), b = new PlayerAnimator();
  for (let i = 0; i < 60; i++) a.update(1 / 60, { distance: 4.317 / 60 });
  for (let i = 0; i < 20; i++) b.update(1 / 20, { distance: 4.317 / 20 });
  assert.equal(a.ticks, 20);
  assert.ok(near(a.walk.position, b.walk.position, 1e-9), 'the same stride at 60 and 20 frames a second');
});

test('the pose is Java\'s HumanoidModel: the stride, the crouch, the arm poses, the attack', () => {
  // Mid-stride at full swing, at age 0 (the sway adds 0.1 out to each arm and nothing forward).
  const stride = humanoidPose({ limbSwing: 0, limbSwingAmount: 1 });
  assert.ok(near(stride.rightLeg.x, 1.4) && near(stride.leftLeg.x, -1.4), 'legs cos(0) x 1.4, opposite');
  assert.ok(near(stride.rightArm.x, -1) && near(stride.leftArm.x, 1), 'each arm the other way, x 1.0');
  assert.ok(near(stride.rightArm.z, 0.1) && near(stride.leftArm.z, -0.1), 'the arms sway out');
  const crouch = humanoidPose({ crouching: true });
  assert.ok(near(crouch.body.x, SNEAK.bodyTilt) && near(crouch.rightArm.x, 0.4) && crouch.head.py === 4.2 && crouch.rightLeg.pz === 4, 'crouch');
  assert.ok(near(crouch.root.shift.y, -0.125), 'drawn 0.125 lower');
  const block = humanoidPose({ leftArmPose: 'block', usingArm: 'left' });
  assert.ok(near(block.leftArm.x, -ARM.block) && near(block.leftArm.y, Math.PI / 6), 'a raised shield: 54 degrees up, 30 in');
  const item = humanoidPose({ rightArmPose: 'item' });
  assert.ok(near(item.rightArm.x, -Math.PI / 10) && item.rightArm.y === 0, 'an item: 18 degrees forward');
  // A bow drawn in the right hand with the left empty: the right arm is posed last, so the left keeps its turn.
  const bow = humanoidPose({ rightArmPose: 'bow', leftArmPose: 'empty', usingArm: 'right', pitch: 0.3 });
  assert.ok(near(bow.rightArm.x, -Math.PI / 2 - 0.3) && near(bow.leftArm.x, -Math.PI / 2 - 0.3), 'both arms along the look (Java pitch is down-positive)');
  assert.ok(near(bow.rightArm.y, -0.1) && near(bow.leftArm.y, 0.5), 'the string arm turned 0.5 in');
  const hold = humanoidPose({ rightArmPose: 'crossbow_hold' });
  assert.ok(near(hold.rightArm.y, -0.3) && near(hold.leftArm.y, 0.6) && near(hold.leftArm.x, -1.5), 'a loaded crossbow');
  // The attack at its middle: the body twists back past 0 and the arm comes down across.
  const swing = humanoidPose({ attackTime: 0.25 });
  assert.ok(near(swing.body.y, Math.sin(0.5 * Math.PI * 2) * 0.2), 'the body twist');
  assert.ok(swing.rightArm.x < -1, `the arm lifted forward (${swing.rightArm.x})`);
  const ride = humanoidPose({ riding: true });
  assert.ok(near(ride.rightLeg.x, -1.4137167) && near(ride.rightLeg.y, Math.PI / 10) && near(ride.leftLeg.y, -Math.PI / 10), 'riding');
  assert.ok(near(deathTilt(1), Math.PI / 2) && deathTilt(0.05) === 0 && remoteDeathTilt === deathTilt, 'one death tilt for every body');
});

test('Java holds what each hand holds: a shield raised, a bow drawn, food held as any item', () => {
  assert.equal(armPoseFor(null), 'empty');
  assert.equal(armPoseFor({ id: 'iron_sword' }), 'item');
  assert.equal(armPoseFor({ id: 'shield' }), 'item', 'a shield carried');
  assert.equal(armPoseFor({ id: 'shield' }, { using: true }), 'block');
  assert.equal(armPoseFor('bow', { using: true }), 'bow');
  assert.equal(armPoseFor('trident', { using: true }), 'throw_spear');
  assert.equal(armPoseFor('cooked_beef', { using: true }), 'item', 'eating has no pose of its own');
  assert.equal(armPoseFor('crossbow', { charged: true }), 'crossbow_hold');
  assert.equal(armPoseFor('crossbow', { charged: true, swinging: true }), 'item');
  assert.equal(armPoseFor(BLOCKS.STONE), 'item');
  assert.ok(isHandheld('diamond_sword') && isHandheld('iron_pickaxe') && isHandheld('stick') && !isHandheld('apple') && !isHandheld('bow'));
  assert.deepEqual(['shield', 'bow', 'crossbow', 'diamond_sword', 'apple', BLOCKS.STONE, null].map(heldItemKind), ['shield', 'bow', 'bow', 'handheld', 'generated', 'block', null]);
});

test('a Java pose turns this model the right way round: a raised arm is in front, the face looks where the head does', () => {
  const m = model();
  // The old third-person punch and the other players' bow turned the arm to -PI/2 here, which is behind the back.
  applyPlayerPose(m, humanoidPose({ rightArmPose: 'bow', usingArm: 'right' }), { position: new THREE.Vector3(), yaw: 0 });
  for (const arm of [m.rightArm, m.leftArm]) {
    const hand = local(m, arm, 0, -0.7, 0);
    assert.ok(hand.z < -0.6 && near(hand.y, 1.375, 0.1), `the hand out in front (${hand.toArray()})`);
  }
  const up = humanoidPose({ pitch: 0.5 });
  applyPlayerPose(m, up, { position: new THREE.Vector3(), yaw: 0 });
  const nose = local(m, m.head, 0, 0.25, -0.25), crown = local(m, m.head, 0, 0.25, 0);
  assert.ok(nose.y > crown.y, 'looking up turns the face up');
  applyPlayerPose(m, humanoidPose({ riding: true }), { position: new THREE.Vector3(), yaw: 0 });
  assert.ok(local(m, m.rightLeg, 0, -0.75, 0).z < -0.6, 'a rider\'s feet are in front');
  // The yaw turns the whole body; the swim lays it along the look and the crouch lowers it.
  applyPlayerPose(m, humanoidPose({ crouching: true }), { position: new THREE.Vector3(5, 10, 5), yaw: Math.PI / 2 });
  assert.ok(near(m.position.y, 9.875), 'crouched 0.125 lower');
  const facing = new THREE.Vector3(0, 0, -1).applyQuaternion(m.quaternion);
  assert.ok(near(facing.x, -1, 1e-9), 'yaw PI/2 faces -X, as the game\'s view does');
  applyPlayerPose(m, humanoidPose({ swimAmount: 1, swimming: true }), { position: new THREE.Vector3(), yaw: 0 });
  assert.ok(near(new THREE.Vector3(0, 1, 0).applyQuaternion(m.quaternion).z, -1, 1e-9), 'a swimmer lies head first along the look');
  // A later single-angle change (a dying body's tip) keeps the facing.
  applyPlayerPose(m, humanoidPose(), { position: new THREE.Vector3(), yaw: 3 });
  m.rotation.z = 0.5;
  assert.ok(near(m.rotation.y, 3, 1e-9) && near(m.rotation.x, 0, 1e-9), 'the yaw survives');
});

test('items sit where Java puts them: a sword forward from the fist, a shield at the side or raised before the chest', () => {
  const m = model();
  applyPlayerPose(m, humanoidPose({ rightArmPose: 'item', leftArmPose: 'block', usingArm: 'left' }), { position: new THREE.Vector3(), yaw: 0 });
  holdItems(m, { right: 'diamond_sword', left: 'shield', blocking: 'left' });
  const slots = handSlots(m);
  const fist = local(m, m.rightArm, 0, -0.7, 0), tip = local(m, slots.right, 0.4, 0.4, 0);
  assert.ok(tip.z < fist.z - 0.3, 'the blade points ahead');
  const plate = slots.left.getObjectByName('shield_plate');
  m.updateMatrixWorld(true);
  const at = m.worldToLocal(plate.getWorldPosition(new THREE.Vector3()));
  const face = new THREE.Vector3(0, 0, -1).transformDirection(plate.matrixWorld);
  assert.ok(at.z < -0.4 && at.y > 0.7 && at.y < 1.3 && face.z < -0.9, `raised before the chest, facing forward (${at.toArray()})`);
  // Lowered, the same shield is carried at the side, its face out.
  applyPlayerPose(m, humanoidPose({ rightArmPose: 'item', leftArmPose: 'item' }), { position: new THREE.Vector3(), yaw: 0 });
  holdItems(m, { right: 'diamond_sword', left: 'shield' });
  m.updateMatrixWorld(true);
  const side = new THREE.Vector3(0, 0, -1).transformDirection(plate.matrixWorld);
  assert.ok(side.x < -0.9, 'lowered: its face to the left');
  // The two hands mirror each other.
  const r = new THREE.Vector3().setFromMatrixPosition(handItemMatrix('shield', 'right'));
  const l = new THREE.Vector3().setFromMatrixPosition(handItemMatrix('shield', 'left'));
  assert.ok(near(r.x, -l.x, 1e-9) && near(r.y, l.y, 1e-9) && near(r.z, l.z, 1e-9), 'the left hand mirrors the right');
});

test('a hand keeps its item until it changes, and an empty hand is empty', () => {
  const m = model();
  const first = setHandItem(m, 'right', { id: 'iron_sword' });
  assert.equal(first.userData.itemId, 'iron_sword');
  assert.equal(setHandItem(m, 'right', { id: 'iron_sword' }), undefined, 'unchanged: kept');
  const block = setHandItem(m, 'right', BLOCKS.STONE);
  assert.equal(block.userData.itemId, BLOCKS.STONE);
  assert.equal(handSlots(m).right.children.length, 1, 'one item at a time');
  assert.equal(setHandItem(m, 'right', null), null);
  assert.equal(handSlots(m).right.children.length, 0);
  assert.equal(handSlots(m).right.name, 'hand_slot', 'named as the invisibility rule expects');
  // With a pool of item pictures (the game's ItemVisuals), a changed item goes back to it and leaves the hand, even
  // when the pool only takes it back.
  const given = [], returned = [];
  const visuals = { create: (id) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1)), new THREE.Mesh(new THREE.PlaneGeometry(1, 1))); given.push(id); return g; }, release: (o) => returned.push(o) };
  const apple = setHandItem(m, 'left', 'apple', { visuals });
  setHandItem(m, 'left', 'cooked_beef', { visuals });
  assert.deepEqual(given, ['apple', 'cooked_beef']);
  assert.deepEqual(returned, [apple], 'the apple back to the pool');
  assert.equal(handSlots(m).left.children.length, 1, 'and out of the hand');
  assert.equal(handSlots(m).left.children[0].userData.itemId, 'cooked_beef');
});

/** The game's Player, headless, in third person. */
function gamePlayer({ main = null, off = null } = {}) {
  const player = new Player(new THREE.PerspectiveCamera(), null, { getVoxel: () => BLOCKS.AIR }, null);
  player.inventory = new Inventory();
  if (main) player.inventory.hotbar[0] = { id: main, count: 1 };
  if (off) player.inventory.offhand = { id: off, count: 1 };
  player.perspective = 1;
  return player;
}

test('the game\'s own body in third person: a punch swings the fist forward over 6 ticks, and the hands hold their items', () => {
  const player = gamePlayer({ main: 'iron_sword', off: 'shield' });
  player.updateCameraAndModel(0.016);
  assert.equal(player.model.visible, true);
  assert.equal(handSlots(player.model).right.children[0]?.userData.itemId, 'iron_sword');
  assert.equal(handSlots(player.model).left.children[0]?.userData.itemId, 'shield');
  player.triggerPunch();
  let reach = 0, until = 0;
  for (let t = 0; t < 0.6; t += 0.01) {
    player.punchTimer = Math.max(0, player.punchTimer - 0.01);
    if (player.punchTimer <= 0) player.isPunching = false;
    player.updateCameraAndModel(0.01);
    const hand = local(player.model, player.model.rightArm, 0, -0.7, 0);
    reach = Math.max(reach, -hand.z);
    if (player.model.rightArm.rotation.x > Math.PI / 10 + 0.3) until = t;
  }
  assert.ok(reach > 0.5, `the fist goes out in front (${reach.toFixed(2)}), never behind the back`);
  assert.ok(until > 0.05 && until <= SWING_SECONDS + 0.02, `and is back by 6 ticks (${until.toFixed(2)} s)`);
  // Blocking raises the off hand's shield; a main-hand shield is used first, as Java does.
  player.isBlocking = true;
  player.updateCameraAndModel(0.05);
  assert.ok(player.model.leftArm.rotation.x > 0.8, 'the off hand\'s shield raised');
  const both = gamePlayer({ main: 'shield', off: 'shield' });
  both.isBlocking = true;
  both.updateCameraAndModel(0.05);
  assert.ok(both.model.rightArm.rotation.x > 0.8 && both.model.leftArm.rotation.x < 0.5, 'the main hand\'s shield first');
  // In first person the body is not drawn.
  player.perspective = 0;
  player.updateCameraAndModel(0.016);
  assert.equal(player.model.visible, false);
});
