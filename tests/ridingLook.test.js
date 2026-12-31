// The Inspector's Ride: a player going round on a horse, seated on its saddle; and the list of what can be ridden.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LiveStage } from '../src/liveStage.js';
import { RIDES } from '../src/rides.js';
import { SEAT_HEIGHT, seatedAt } from '../src/ridingSeat.js';

test('the player rides a horse in circles, on its saddle, facing the way it goes, and again on Replay', () => {
  const stage = new LiveStage(), view = { live: { ride: 'horse', circle: true, radius: 5, keys: () => ({ KeyW: true }) } };
  for (let round = 0; round < 2; round++) {
    stage.begin(view);
    const { player } = stage, horse = player.ridingMob;
    assert.equal(horse?.type, 'horse');
    let turned = 0, last = null, far = 0, near = 99;
    for (let i = 0; i < 12.5 * 60; i++) {
      stage.tick(1 / 60);
      const { x, z } = horse.mesh.position, a = Math.atan2(z, x);
      if (last !== null) turned += Math.atan2(Math.sin(a - last), Math.cos(a - last));
      last = a;
      if (i > 60) { far = Math.max(far, Math.hypot(x, z)); near = Math.min(near, Math.hypot(x, z)); }
    }
    assert.equal(player.ridingMob, horse, 'still on');
    assert.ok(Math.abs(turned) > 2.7 * Math.PI * 2, `${(Math.abs(turned) / Math.PI / 2).toFixed(2)} rounds`);
    assert.ok(near > 4.3 && far < 5.7, `${near} to ${far} from the middle`);
    const saddle = new THREE.Box3().setFromObject(horse.saddleMesh), seat = player.model.position.y + 0.75 - 0.12;
    assert.ok(Math.abs(seat - saddle.max.y) < 0.15, `seat ${seat}, saddle ${saddle.max.y}`);
    assert.ok(Math.hypot(player.model.position.x - horse.mesh.position.x, player.model.position.z - horse.mesh.position.z) < 0.1);
    const facing = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)), going = horse.velocity.clone().setY(0).normalize();
    assert.ok(facing.dot(going) > 0.95);
  }
  stage.begin({});
  assert.equal(stage.player.ridingMob, null);
  assert.equal(stage.mobManager.mobs.length, 0);
});

test('every mount has a seat on its back; nobody riding is drawn where they stand', () => {
  const stage = new LiveStage().begin({});
  for (const type of Object.keys(SEAT_HEIGHT)) {
    const mob = stage.addMob({ type, frozen: false });
    if (!mob.saddleMesh) continue;
    mob.saddleMesh.visible = true;
    mob.mesh.updateMatrixWorld(true);
    const top = new THREE.Box3().setFromObject(mob.saddleMesh).max.y - mob.mesh.position.y;
    assert.ok(Math.abs(SEAT_HEIGHT[type] + 0.63 - top) < 0.15, `${type}: ${SEAT_HEIGHT[type]} under a saddle at ${top}`);
  }
  const at = { x: 1, y: 2, z: 3 };
  assert.equal(seatedAt(null, at), at);
});

test('the list: each with what it needs and how; those marked are the ones this game lets you ride', () => {
  for (const ride of RIDES) assert.ok(ride.name && ride.need && ride.how && ['yes', 'no'].includes(ride.here), ride.name);
  const said = RIDES.filter((r) => r.here === 'yes').map((r) => r.name.toLowerCase()).join(', ');
  for (const type of Object.keys(SEAT_HEIGHT)) assert.ok(said.includes(type.replace('_', ' ')), type);
});
