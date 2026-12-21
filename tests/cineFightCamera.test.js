// Filming a sword fight (src/cinema/cineShots.js and cineCamera.js, the additions of 2026-11-27; film/guides/
// CAMERA_SHOTS.md "A sword fight seen close"). The expected numbers are read off two reference fights at 30 fps
// (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md sections 1.9, 2.7, 6.3):
//   pace: about 32 shots in 25 s and 22 in 15 s: 8-25 frames a shot inside the fighting, one wide of 64 frames
//   hit-stop: none on any of the 29 contacts of steel on steel; the blow that decides is ~15 frames at 1/4-1/6 speed
//   a whip between two fights: 5 frames (2:05.800-.967) to 8 (2:10.000-.233), against the trailer's 11
// and the lens model is the renderer's own (cineLens.js: a 24 mm sensor height, an aperture of focal / fstop).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { impactTier, fightTier, finisherSlowMo, hitStop, impactCam, paceOf, sequence, FIGHT_PACE, TRAILER_PACE, whipIn, fightWhip, FIGHT_WHIP, smearOf, whipSmear, twoSharp, pushIn } from '../src/cinema/cineCamera.js';

const F = 1 / 30, v = (x, y, z) => new THREE.Vector3(x, y, z);
const base = () => ({ pos: v(0, 1, 0), look: v(0, 1, 6), fov: 40 });

test('a fight\'s tiers: no frozen frame on steel, slow motion on the blow that decides; the older tiers are untouched', () => {
  // impactTier as it was (its own frame rate: 24): a parry 1 frame, a medium landed blow 2, a heavy one 3
  assert.equal(impactTier({ weight: 1, res: 'parry' }).stop, 1 / 24); assert.equal(impactTier({ weight: 2 }).stop, 2 / 24); assert.equal(impactTier({ weight: 3 }).stop, 3 / 24);
  // in a sword fight: steel on steel, a board, a dodge: no stop, whatever the weight (29 of 29 contacts in the references)
  for (const i of [{ weight: 1, res: 'parry' }, { weight: 2, res: 'block' }, { weight: 3, on: 'board' }, { weight: 3, on: 'blade' }, { weight: 2, res: 'dodge' }]) assert.equal(fightTier(i).stop, 0, JSON.stringify(i));
  assert.equal(fightTier({ weight: 3, on: 'board' }).shake, impactTier({ weight: 3 }).shake, 'the shake and the punch-in are still the blow\'s weight');
  // a blow that lands on a body keeps its stop; the finisher has none and asks for slow motion: 15 frames at 1/5 (HS 1:10.067-.567: about 15 at 1/4 to 1/6)
  assert.equal(fightTier({ weight: 2 }).stop, 2 / 24);
  const fin = fightTier({ weight: 3, finisher: true }); assert.equal(fin.stop, 0); assert.deepEqual(fin.slow, { rate: 1 / 5, frames: 15 });
  // hitStop with the fight's tiers: a film of parries is never frozen
  const impacts = [{ t: 1, weight: 2, res: 'parry' }, { t: 2, weight: 3, on: 'board' }, { t: 3, weight: 3, finisher: true }];
  assert.equal(hitStop(impacts, { tier: fightTier }).stops.length, 0); assert.equal(hitStop(impacts).stops.length, 3, 'with the older tiers each of them froze');
});

test('finisherSlowMo: 15 film frames at a fifth of the speed from the frame after the contact, then back; the film is 0.4 s longer', () => {
  assert.equal(finisherSlowMo([{ t: 1, weight: 2 }]), null);
  const warp = finisherSlowMo([{ t: 2, weight: 2 }, { t: 5, weight: 3, finisher: true }]), from = 5 + F, to = from + 15 * F;
  assert.equal(warp(4), 4, 'full speed before it'); assert.ok(Math.abs(warp(from) - from) < 1e-9);
  // by hand: 15 film frames at 1/5 are 3 scene frames
  assert.ok(Math.abs((warp(to) - warp(from)) - 3 * F) < 1e-6, `the scene advances ${((warp(to) - warp(from)) / F).toFixed(2)} frames in the 15 slow ones`);
  assert.ok(Math.abs(warp.rate(from + 5 * F) - 1 / 5) < 1e-9);
  // then back to full speed over 3 frames; what is lost is 12 frames and the ramp's share: about 0.4-0.45 s
  assert.ok(Math.abs(warp.rate(to + 4 * F) - 1) < 1e-6); const lost = warp.lost(to + 1);
  assert.ok(lost > .39 && lost < .47, `the film runs ${lost.toFixed(2)} s behind the scene afterwards`);
  // a cut or a sound for something in the scene goes at warp.film(event)
  const ev = 5.5; assert.ok(Math.abs(warp(warp.film(ev)) - ev) < 1e-4);
});

test('FIGHT_PACE: a sword fight seen close is cut at 0.3-0.8 s, 8 frames the least, with one wide to place everyone', () => {
  // herobrine-revenge 1:57-2:05 as the study logs it: a wide of 64 frames, then shots of 8-25
  const ref = sequence(0, [64, 12, 9, 16, 14, 25, 8, 11, 19, 13, 16, 10, 22, 9, 15].map(frames => ({ frames, name: `shot of ${frames}` })));
  const fight = paceOf(ref, { pace: FIGHT_PACE }), trailer = paceOf(ref, { pace: TRAILER_PACE });
  assert.equal(fight.problems.length, 0, fight.problems.map(p => p.what).join('; '));
  assert.ok(fight.median >= .3 && fight.median <= .8, `median ${fight.median.toFixed(2)} s`);
  assert.ok(trailer.problems.length > 0, 'the trailer\'s pace (median 0.8-1.4 s, nothing under 0.4) refuses the same cut list');
  // 7 frames is under the least; three holds of 2 s in eight shots is too slow
  assert.ok(paceOf(sequence(0, [12, 7, 14, 16].map(frames => ({ frames, name: `shot of ${frames}` }))), { pace: FIGHT_PACE }).problems.some(p => /runs 0\.23/.test(p.what)));
  assert.ok(paceOf(sequence(0, [60, 12, 60, 14, 60, 10, 12, 16].map(frames => ({ frames, name: `s${frames}` }))), { pace: FIGHT_PACE }).problems.some(p => /holds/.test(p.what)));
});

test('a whip between two fights is 6 frames, and its smear is drawn on the whip\'s own frames only', () => {
  assert.equal(FIGHT_WHIP, 6);
  const cam = fightWhip(base, { at: 5, pan: 50 }), yaw = c => Math.atan2(c.look.x - c.pos.x, c.look.z - c.pos.z) * 180 / Math.PI;
  assert.ok(Math.abs(yaw(cam(5, 0))) > 40, 'it opens mid-whip'); assert.ok(Math.abs(yaw(cam(5 + 6 * F, 0))) < 1e-6, 'settled 6 frames later (whipIn: 11)');
  assert.ok(Math.abs(yaw(whipIn(base, { at: 5 })(5 + 6 * F, 0))) > 1, 'the trailer\'s whip is still turning then');
  assert.deepEqual(cam.whip, { from: 5, to: 5 + 6 * F });
  // a blow in the same shot kicks the lens: a bare smearOf answers for the kick too (five ghosts on the contact frame in Theater Mode); whipSmear does not
  const impacts = [{ t: 6, weight: 3, at: [0, 1, 6], dir: [1, 0, 0], shake: 1.2 }], shot = impactCam(cam, impacts);
  assert.deepEqual(shot.whip, cam.whip, 'impactCam passes the whip\'s window on');
  const bare = smearOf(shot), own = whipSmear(shot);
  assert.equal(bare(5 + F), 5); assert.equal(own(5 + F), 5, 'in the whip: smeared by both');
  const kicked = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(n => 6 + n * F).filter(t => bare(t) > 0);
  assert.ok(kicked.length > 0, 'the kick of the blow moves the picture fast enough for the bare one on some frame');
  for (const t of kicked) assert.equal(own(t), 0, `${t.toFixed(3)}: outside the whip's own window`);
  assert.equal(own(4), 0);
  // a camera that carries no window must say one
  assert.throws(() => whipSmear(pushIn(base, { rate: .09 })), /no window/);
  assert.equal(whipSmear(pushIn(base, { rate: .09 }), { from: 1, to: 2 })(1.5), 0, 'a push is not a smear inside a window either');
  // smearOf itself is as it was when no window is given
  assert.equal(smearOf(pushIn(base, { from: 0, rate: .09 }))(1), 0);
});

test('twoSharp: a lens for two, focused between them and stopped down until both are sharp', () => {
  // by hand, with the renderer's lens (focal = 12 mm / tan(fov / 2), aperture = focal / fstop, 1080 lines): two faces 1.5 and 3.5 m from a 40 degree lens
  const near = v(.4, 1.6, 1.5), far = v(-.4, 1.6, 3.5), tan = Math.tan(20 * Math.PI / 180);
  const c = twoSharp(base, near, far)(0, 0), d = c.lens.focus.distanceTo(c.pos);
  assert.ok(Math.abs(d - 2 / (1 / 1.5 + 1 / 3.5)) < 1e-6, `focused ${d.toFixed(2)} m away: where the two are equally out of focus (2.10 m), not half-way (2.5 m)`);
  const blur = z => (12 / tan / c.lens.fstop / 2 / 1000) * (540 / tan) * Math.abs(1 / d - 1 / z); // the radius of the blur disc, pixels
  assert.ok(Math.abs(blur(1.5) - .7) < .02 && Math.abs(blur(3.5) - .7) < .02, `each is blurred by ${blur(1.5).toFixed(2)} and ${blur(3.5).toFixed(2)} px (asked: 0.7)`);
  assert.ok(c.lens.fstop > 6 && c.lens.fstop < 7.5, `f/${c.lens.fstop} (sword-fight round 01 found f/3.6 soft and f/7 sharp for this pair by eye)`);
  // the same pair at f/3.6 would be blurred twice as much
  assert.ok((12 / tan / 3.6 / 2 / 1000) * (540 / tan) * Math.abs(1 / d - 1 / 1.5) > 1.2);
  // two faces at the same depth need no stopping down: the widest allowed
  assert.equal(twoSharp(base, v(-.5, 1.6, 4), v(.5, 1.6, 4))(0, 0).lens.fstop, 2);
  // it follows points that move, and takes figures (their heads)
  const fig = { head: new THREE.Object3D() }; fig.head.position.set(0, 1.5, 3); fig.head.updateMatrixWorld(true);
  assert.ok(twoSharp(base, fig, t => v(0, 1.6, 2 + t))(1, 0).lens.focus.z > 2.9);
});

test('twoSharp (B-52): one of the two behind the lens or off the picture: focused on the one in it, and its face sharp', () => {
  const tan = Math.tan(20 * Math.PI / 180), blur = (c, z) => (12 / tan / c.lens.fstop / 2 / 1000) * (540 / tan) * Math.abs(1 / c.lens.focus.distanceTo(c.pos) - 1 / z);
  // episode 2 clip 2: the runner's close-up 1.9 m away, the man he runs to 20 m BEHIND the lens: was focused 0.5 m away at f/22
  const behind = twoSharp(base, v(0, 1.2, 1.9), v(0, 1.6, -20))(0, 0);
  assert.ok(Math.abs(behind.lens.focus.distanceTo(behind.pos) - 1.9) < .02, `focused ${behind.lens.focus.distanceTo(behind.pos).toFixed(2)} m away: on the runner (1.9 m)`);
  assert.ok(blur(behind, 1.9 - .125) <= .71 && blur(behind, 1.9 + .125) <= .71, `his face, front to back, within 0.7 px (${blur(behind, 1.775).toFixed(2)}, ${blur(behind, 2.025).toFixed(2)})`);
  assert.ok(behind.lens.fstop < 6, `f/${behind.lens.fstop}: no more stopped down than a face asks`);
  // the same far off the frame's edge (40 m to the side at 5 m depth)
  const off = twoSharp(base, v(0, 1.2, 1.9), v(40, 1.6, 5))(0, 0);
  assert.ok(Math.abs(off.lens.focus.distanceTo(off.pos) - 1.9) < .02);
  // both in the picture: as before (between them)
  const both = twoSharp(base, v(.4, 1.6, 1.5), v(-.4, 1.6, 3.5))(0, 0);
  assert.ok(Math.abs(both.lens.focus.distanceTo(both.pos) - 2 / (1 / 1.5 + 1 / 3.5)) < 1e-6);
});
