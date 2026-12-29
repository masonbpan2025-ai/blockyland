import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SOUND_RANGE, inEarshot, soundsAt, withSoundSource } from '../src/soundRange.js';
import { SoundEngine } from '../src/audio.js';
import { MobManager } from '../src/mobs.js';
import { EntityManager } from '../src/entities.js';

const listener = { position: new THREE.Vector3(100, 60, -40) };
const from = (x, y, z) => new THREE.Vector3(x, y, z).add(listener.position);

test('sounds carry 32 blocks in a straight line, whichever way', () => {
  assert.equal(SOUND_RANGE, 32);
  const sounds = { listener };
  const ways = [[1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 1], [1, -1, 0], [1, 1, 1], [-1, -1, -1]];
  for (const way of ways) {
    const dir = new THREE.Vector3(...way).normalize();
    const at = (d) => dir.clone().multiplyScalar(d).add(listener.position);
    assert.equal(inEarshot(sounds, at(31.9)), true, `31.9 blocks along ${way}`);
    assert.equal(inEarshot(sounds, at(32.1)), false, `32.1 blocks along ${way}`);
  }
  assert.equal(inEarshot(sounds, [100, 20, -40]), false, 'a block given as [x, y, z], 40 below');
});

test('a sound without a place, or with nobody known to hear it, is played', () => {
  let played = 0;
  const sounds = { playPop: () => { played++; } };
  soundsAt(sounds, [900, 0, 0]).playPop();
  sounds.listener = listener;
  soundsAt(sounds, null).playPop();
  assert.equal(played, 2);
  soundsAt(sounds, [900, 0, 0]).playPop();
  soundsAt(sounds, [900, 0, 0]).playAnythingElse?.();
  assert.equal(played, 2, 'out of range: silence');
  assert.equal(soundsAt(null, [0, 0, 0]), null);
});

test('the engine sends what a far source plays nowhere', () => {
  const engine = new SoundEngine(), speakers = { name: 'speakers' }, silence = { name: 'silence' };
  engine.ctx = { createGain: () => silence };
  engine.masterGain = speakers;
  engine.listener = listener;
  assert.equal(engine.masterGain, speakers);
  assert.equal(withSoundSource(engine, from(0, -31, 0), () => engine.masterGain), speakers);
  assert.equal(withSoundSource(engine, from(0, -33, 0), () => engine.masterGain), silence);
  assert.equal(engine.masterGain, speakers, 'and the next sound is heard again');
  assert.throws(() => withSoundSource(engine, from(0, 90, 0), () => { throw new Error('x'); }));
  assert.equal(engine.source, null, 'also after an error');
});

test('a mob is heard from where it stands: when hurt and as it lives', () => {
  const heard = [];
  const sounds = { listener, source: null };
  for (const name of ['playZombie', 'playIronGolem', 'playCow', 'playStep']) sounds[name] = () => { heard.push(inEarshot(sounds, sounds.source)); };
  const manager = new MobManager(new THREE.Scene(), { getVoxel: () => 0, getSurfaceHeight: () => 0 }, sounds, null);
  const at = (d) => { const p = from(d, 0, 0); return manager.spawnMob('iron_golem', p.x, p.y, p.z); };
  manager.damageMob(at(20), 1, null, true, null);
  manager.damageMob(at(40), 1, null, true, null);
  assert.deepEqual(heard, [true, false]);
  assert.equal(sounds.source, null);

  const seen = [];
  manager.updateMobTypeBehavior = (mob) => { seen.push(sounds.source === mob.mesh.position); return true; };
  manager.update(0.05, { position: listener.position.clone(), velocity: new THREE.Vector3(), health: 20 });
  assert.ok(seen.length >= 1 && seen.every(Boolean), 'each mob is the source while it updates');
  assert.equal(sounds.source, null);
});

test('fireworks and TNT far away are silent, near ones are not', () => {
  const heard = [];
  const sounds = { listener, playFireworkLaunch: () => heard.push('rocket'), playBowShoot: () => heard.push('fuse') };
  const entities = new EntityManager(new THREE.Scene(), null, sounds, null);
  entities.spawnFireworkRocket(from(0, 0, 50)); entities.spawnPrimedTNT(from(0, -40, 0));
  assert.deepEqual(heard, []);
  entities.spawnFireworkRocket(from(0, 0, 10)); entities.spawnPrimedTNT(from(0, -10, 0));
  assert.deepEqual(heard, ['rocket', 'fuse']);
});
