// War drums played like drums (src/cinema/cineDrum.js, film/guides/DRUMMING.md): the stick lands on the drum's sound
// (beatTimes, two strikes a beat, right then left), the strike is a fast whip and the lift slow, the stick bounces off
// the skin, and a stick in a drummer's fist points ahead of him onto the drum at the strike, never back into his body.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { drumStroke, drumPose, makeDrumStick, STROKE } from '../src/cinema/cineDrum.js';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';

for (const bpm of [90, 120, 170]) {
  test(`at ${bpm} bpm each stick lands on its sound: right on the beat, left half a beat later`, () => {
    const beat = 60 / bpm;
    for (let n = 1; n < 6; n++) {
      const tR = n * beat, tL = n * beat + beat / 2;
      assert.ok(drumStroke(tR, bpm, 'R').contact && drumStroke(tL, bpm, 'L').contact, `strike ${n}`);
      assert.ok(Math.abs(drumStroke(tR, bpm, 'R').arm - STROKE.hit) < 1e-9, 'the right arm at its lowest on the beat');
      assert.ok(!drumStroke(tR + beat * .25, bpm, 'R').contact, 'and not between strikes');
    }
  });
}

test('the strike is a whip (fast down, slow up), and the stick bounces off the skin', () => {
  const bpm = 120, beat = .5;
  // the fall from the top of the lift to the head takes 0.3 of the stroke, the climb back 0.7
  assert.ok(1 - STROKE.lift <= .32);
  // just after contact the arm is already coming up (the rebound), just before it was coming down fast
  const at = dt => drumStroke(beat * 3 + dt, bpm, 'R').arm;
  assert.ok(at(.03) > at(0) + .05, 'rebound');
  const vDown = (at(-.005) - at(-.025)) / .02, vUp = (at(.2) - at(.18)) / .02;
  assert.ok(Math.abs(vDown) > 2 * Math.abs(vUp), `down ${vDown.toFixed(1)} rad/s, up ${vUp.toFixed(1)} rad/s`);
  // the elbow cocks on the lift and opens into the strike
  assert.ok(drumStroke(beat * 3 + beat * .65, bpm, 'R').elbow > 1.2 && drumStroke(beat * 3, bpm, 'R').elbow < .3);
});

test('the stick is in the fist and lands ahead of the drummer, below his hands, at the strike', () => {
  const f = makeFigure({ name: 'drummer', scale: 1, leg: { size: [.25, .8, .25], faces: { all: '#555555' } }, torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
    arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } }, head: { size: [.5, .5, .5], faces: { all: '#888888' } } });
  const stick = makeDrumStick(f.handR);
  const p = drumPose(0, 120);
  poseFigure(f, { yaw: 0, armR: [p.armR, 0, 0], elbowR: p.elbowR });
  f.updateMatrixWorld(true);
  const hand = f.handR.getWorldPosition(new THREE.Vector3()), chest = f.chest.getWorldPosition(new THREE.Vector3());
  const butt = stick.localToWorld(new THREE.Vector3(0, 0, 0)), tip = stick.localToWorld(stick.userData.tip.clone());
  assert.ok(butt.distanceTo(hand) < .12, `gripped: the grip ${butt.distanceTo(hand).toFixed(2)} m from the fist`);
  assert.ok(tip.z < hand.z - .15, `the tip ahead of the fist (front is -z): tip ${tip.z.toFixed(2)}, hand ${hand.z.toFixed(2)}`);
  assert.ok(tip.z < chest.z - .4, 'well ahead of his chest, over the drum');
  assert.ok(tip.y < hand.y, 'coming down onto the head');
});
