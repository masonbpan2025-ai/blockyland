// The shot grammar (src/cinema/cineShots.js, exported by cineCamera.js; film/guides/CAMERA_SHOTS.md sections 10-16).
// What a viewer would see is measured here through three.js's own camera (an independent projection), and the
// expected numbers are the reference trailer's, measured on full-size frames (the guide's section 10), or geometry
// written out in the test. Nothing is read back from the module's own tables.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { frameFor, framedShot, inPicture, pushIn, truck, snapZoom, travelCam, whipIn, blowOrbit, rackFocus, wipeAcross, sequence, flashMontage, paceOf, judgeShot, judgeFilm, summarise, auditCamera, headSeen, shotKind, poseOf, timeRamp, slowMo, smearOf, judgeArrow, bestSide } from '../src/cinema/cineCamera.js';

const F = 1 / 30, DEG = Math.PI / 180;
const VISIBLE = 1 - 2 * 38 / 720; // the films' letterbox: 38 px of 720 at the top and at the bottom
/** three's own camera at a shot camera's pose. */
function lens(c) {
  const cam = new T.PerspectiveCamera(c.fov, 16 / 9, .05, 500);
  cam.position.copy(c.pos); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  return cam;
}
const ndc = (c, p) => p.clone().project(lens(c));
/** A box figure 1.9 m tall facing -z, a blade `blade` m long in its right hand at `hand`, pointing along `dir`. */
function figure({ at = [0, 0, 0], yaw = 0, hand = [.4, 1.9, 0], blade = 1.1, dir = [0, 1, 0], shield = false } = {}) {
  const g = new T.Group(); g.position.set(...at); g.rotation.y = yaw; g.name = 'fig';
  const body = new T.Mesh(new T.BoxGeometry(.5, 1.3, .25)); body.position.y = .65; g.add(body);
  const head = new T.Group(); head.position.y = 1.3; g.add(head); const hm = new T.Mesh(new T.BoxGeometry(.5, .6, .5)); hm.position.y = .3; head.add(hm); g.head = head;
  const h = new T.Group(); h.position.set(...hand); g.add(h);
  const w = new T.Group(); w.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize()); h.add(w);
  const b = new T.Mesh(new T.BoxGeometry(.08, blade, .02)); b.position.y = blade / 2; w.add(b);
  const tip = new T.Object3D(); tip.position.y = blade; w.add(tip); g.props = { weapon: w, tip };
  if (shield) { const s = new T.Mesh(new T.BoxGeometry(.9, .9, .05)); s.position.set(0, 1.6, -.6); g.add(s); } // a board held up in front of the face
  g.updateMatrixWorld(true); return g;
}
const top = f => f.head.localToWorld(new T.Vector3(0, .6, 0)), feet = f => f.getWorldPosition(new T.Vector3());
/** The figure's share of the visible picture's height, feet to the top of the head, by three's camera. */
const sizeBy = (c, f) => Math.abs(ndc(c, top(f)).y - ndc(c, feet(f)).y) / 2 / VISIBLE;

describe('frameFor: a lens for a size, a side and a height', () => {
  it('frames a figure at the size asked for, as a share of the picture inside the letterbox', () => {
    const f = figure();
    for (const size of [.4, .67, .86]) assert.ok(Math.abs(sizeBy(frameFor(f, { size, height: 'knee' }), f) - size) < .01, `size ${size}`);
    // the reference's low hero: the body 1.2 frames high, the legs cut, the head kept
    const c = frameFor(f, { size: 1.2, height: 'knee' });
    assert.ok(Math.abs(sizeBy(c, f) - 1.2) < .015);
    assert.ok(ndc(c, top(f)).y < VISIBLE && ndc(c, top(f)).y > 0, 'the head is in the picture, under the bar');
    assert.ok(ndc(c, feet(f)).y < -1, 'the feet are below it');
  });
  it('puts the lens at the height and on the side named', () => {
    const f = figure({ at: [3, 2, -4] });
    assert.ok(Math.abs(frameFor(f, { height: 'shin' }).pos.y - (2 + .15 * 1.9)) < .01);  // below the knee: 15% of the height
    assert.ok(Math.abs(frameFor(f, { height: 'knee' }).pos.y - (2 + .28 * 1.9)) < .01);
    assert.ok(Math.abs(frameFor(f, { height: 1.1 }).pos.y - 3.1) < 1e-6);
    const front = frameFor(f, { side: 'front' }), right = frameFor(f, { side: 'right' }), back = frameFor(f, { side: 180 });
    assert.ok(front.pos.z < -4 - 1 && Math.abs(front.pos.x - 3) < .2, 'in front of a figure that faces -z');
    assert.ok(right.pos.x > 3 + 1 && Math.abs(right.pos.z + 4) < .2, 'on its sword-hand side');
    assert.ok(back.pos.z > -4 + 1);
    // a figure turned a quarter round: its front is now on -x
    const t = figure({ yaw: Math.PI / 2 }); assert.ok(frameFor(t, { side: 'front' }).pos.x < -1);
  });
  it('tilts the horizon by the degrees asked for', () => {
    const c = frameFor(figure(), { size: .5, tilt: 12, height: 'eye' });
    const a = ndc(c, new T.Vector3(-40, 1.7, 300)), b = ndc(c, new T.Vector3(40, 1.7, 300));
    const slope = Math.atan((b.y - a.y) / ((b.x - a.x) * 16 / 9)) / DEG;
    assert.ok(Math.abs(Math.abs(slope) - 12) < .6, `the horizon lies at ${slope.toFixed(1)} degrees`);
  });
  it('keeps the share of a raised weapon that is asked for inside the picture', () => {
    // a blade 2 m long straight up from a fist over the head, the body 1.2 frames high: framed on the body alone the
    // blade leaves the top (the body-acting test's order: the whole sword out for 11 frames)
    const f = figure({ hand: [.3, 2.1, 0], blade: 2 });
    const third = f.props.weapon.localToWorld(new T.Vector3(0, 2 / 3, 0)), tip = f.props.tip.getWorldPosition(new T.Vector3());
    const plain = frameFor(f, { size: 1.2, height: 'knee' });
    assert.ok(ndc(plain, third).y > VISIBLE, 'without the floor a third of the blade is not in the picture');
    const kept = frameFor(f, { size: 1.2, height: 'knee', weapon: 1 / 3 });
    assert.ok(ndc(kept, third).y <= VISIBLE + 1e-3, 'a third of the blade is under the bar');
    assert.ok(ndc(kept, top(f)).y <= VISIBLE, 'and so is the head');
    assert.ok(inPicture(kept, f).weapon >= 1 / 3 - .04);
    const all = frameFor(f, { size: 1.2, height: 'knee', whole: true });
    assert.ok(Math.abs(ndc(all, tip).y) <= VISIBLE + 1e-3 && Math.abs(ndc(all, feet(f)).y) <= VISIBLE + 1e-3, 'whole: the tip and the feet are inside');
    assert.equal(all.fit.short, true); assert.ok(sizeBy(all, f) < 1, 'and the size gave way, and says so');
  });
  it('puts the subject where it is asked across the frame', () => {
    const f = figure(), c = frameFor(f, { size: .6, x: .4 }), mid = ndc(c, new T.Vector3(0, .95, 0));
    assert.ok(Math.abs(mid.x - .4) < .03, `the body's middle is at ${mid.x.toFixed(2)}`);
  });
  it('a shot through two keys travels from one framing to the other and is the same at any time it is asked', () => {
    const f = figure(); let posed = [];
    const cam = framedShot({ pose: t => posed.push(t), subject: f, keys: [{ t: 1, size: .5, height: 'knee' }, { t: 2, size: 1.2, height: 'knee' }] });
    assert.deepEqual(posed, [1, 2]);
    assert.ok(Math.abs(sizeBy(cam(1), f) - .5) < .01 && Math.abs(sizeBy(cam(2), f) - 1.2) < .02);
    const mid = sizeBy(cam(1.5), f); assert.ok(mid > .55 && mid < 1.1);
    assert.deepEqual(cam(1.5).pos.toArray(), cam(1.5).pos.toArray());
  });
  it('a key can be reached before the moment it frames, and the travel between keys can be even', () => {
    const f = figure(), posed = [];
    // the second key frames the pose of t = 2 and the lens is there at 1.5: half a second before the move it frames
    const early = framedShot({ pose: t => posed.push(t), subject: f, keys: [{ t: 1, size: .5, height: 'knee' }, { t: 2, at: 1.5, size: 1.2, height: 'knee' }] });
    assert.deepEqual(posed, [1, 2]);
    assert.ok(Math.abs(sizeBy(early(1.5), f) - 1.2) < .02 && Math.abs(sizeBy(early(2), f) - 1.2) < .02, 'there from 1.5 on');
    // even travel: a quarter of the way at a quarter of the time (a smooth step is 16% of the way there)
    const even = framedShot({ subject: f, ease: false, keys: [{ t: 0, size: .5, height: 'knee' }, { t: 1, size: .5, height: 'knee', side: 'right' }] });
    const a = even(0).pos, b = even(1).pos, q = even(.25).pos;
    assert.ok(Math.abs(q.distanceTo(a) / b.distanceTo(a) - .25) < 1e-6);
    const eased = framedShot({ subject: f, keys: [{ t: 0, size: .5, height: 'knee' }, { t: 1, size: .5, height: 'knee', side: 'right' }] })(.25).pos;
    assert.ok(Math.abs(eased.distanceTo(a) / b.distanceTo(a) - .15625) < 1e-6);
  });
});

describe('inPicture: the letterbox is not picture', () => {
  it('a head under the bar is out, though it is inside the frame', () => {
    const f = figure();
    // level lens 4 m off at head height, aimed so the top of the head lands between the bar's edge and the frame's
    const c = { pos: new T.Vector3(0, 1.6, -4), look: new T.Vector3(0, 1.6, 0), fov: 40 }, edge = Math.tan(20 * DEG) * 4; // half the frame's height at the figure, m
    c.look.y = 1.9 - .92 * edge; c.pos.y = c.look.y;                    // the top of the head at 92% of the half-height (its near edge, 0.25 m closer, at 98%)
    assert.ok(Math.abs(ndc(c, top(f)).y - .92) < .01);
    assert.ok(inPicture(c, f).headOut > .02, 'under the bar: out of the picture');
    assert.equal(inPicture(c, f, { letterbox: 0 }).headOut, 0);
  });
  it('says how much of a weapon is in the picture, and how far the whole figure runs past it', () => {
    const f = figure({ hand: [.3, 2.1, 0], blade: 2 }), c = { pos: new T.Vector3(0, 1.2, -3.2), look: new T.Vector3(0, 1.2, 0), fov: 40 };
    // half the visible height at 3.2 m is 3.2 tan 20 * 0.894 = 1.04 m: the picture ends 2.24 m up; the blade runs 2.1 to 4.1
    const m = inPicture(c, f); assert.ok(Math.abs(m.weapon - .14 / 2) < .06, `weapon ${m.weapon}`);
    assert.ok(m.out > .8, 'the tip is most of a picture above the top');
    assert.equal(m.faceIn, true);
  });
});

describe('the move every hold has', () => {
  const f = figure(), base = () => ({ pos: new T.Vector3(0, 1, -5), look: new T.Vector3(0, 1, 0), fov: 40 });
  it('pushIn grows the subject 9% in a second (the reference two-shot), from the first frame', () => {
    const cam = pushIn(base, { from: 10, rate: .09 });
    assert.ok(Math.abs(sizeBy(cam(11), f) / sizeBy(cam(10), f) - 1.09) < .004);
    assert.ok(sizeBy(cam(10 + F), f) / sizeBy(cam(10), f) > 1.002, 'it is moving on the first frame after the cut');
  });
  it('truck carries the lens across at a steady speed: a dolly keeps its direction, a crane keeps its subject', () => {
    const dolly = truck(base, { from: 0, across: .65 })(2), crane = truck(base, { from: 0, up: .3, pan: 0 })(2);
    assert.ok(Math.abs(dolly.pos.distanceTo(base().pos) - 1.3) < 1e-6 && Math.abs(dolly.pos.y - 1) < 1e-9);
    assert.ok(dolly.look.clone().sub(dolly.pos).normalize().distanceTo(new T.Vector3(0, 0, 1)) < 1e-6, 'still looking the same way');
    assert.ok(Math.abs(crane.pos.y - 1.6) < 1e-9 && crane.look.distanceTo(base().look) < 1e-9);
  });
  it('snapZoom is 15% tighter two frames later and stays', () => {
    const cam = snapZoom(base, { at: 3, by: .15, frames: 2 });
    assert.equal(sizeBy(cam(3), f), sizeBy(base(), f));
    for (const t of [3 + 2 * F, 4]) assert.ok(Math.abs(sizeBy(cam(t), f) / sizeBy(base(), f) - 1.15) < .003);
  });
});

describe('travelCam: beside a charge', () => {
  // a runner at 5.6 m/s along +x with a stride that bounces 6 cm and wobbles 5 cm at 3 Hz
  const run = t => ({ x: 5.6 * t + .05 * Math.sin(t * 19), z: 2, y: .06 * Math.abs(Math.sin(t * 9.4)) });
  const cam = travelCam(run, { side: 1, dist: 8.5, height: .5, ground: 0, gain: .5, fov: 40, from: 0 });
  it('holds the runner in the frame while the ground streams past at over half the width a second', () => {
    const x = t => ndc(cam(t), new T.Vector3(5.6 * t, 1, 2)).x / 2;                // the runner, in frame widths
    const slip = Math.abs(x(2) - x(1)); assert.ok(slip < .12, `the runner slips ${(slip * 100).toFixed(1)}% of the width a second (reference 3-12%)`);
    const g = t => ndc(cam(t), new T.Vector3(8, 0, 2)).x / 2;                      // a stone on their line
    const stream = Math.abs(g(1.5 + F) - g(1.5)) * 30; assert.ok(stream > .5 && stream < .65, `the ground passes at ${(stream * 100).toFixed(0)}% of the width a second (reference 53%)`);
  });
  it('is at knee height, level, and takes none of the stride into the lens', () => {
    const ys = [], vs = [];
    for (let i = 0; i < 60; i++) { const a = cam(i * F), b = cam((i + 1) * F); ys.push(a.pos.y); vs.push((b.pos.x - a.pos.x) * 30); }
    assert.ok(ys.every(y => y === .5)); assert.equal(cam(1).roll, 0);
    assert.ok(Math.max(...vs) - Math.min(...vs) < .45, `the lens's speed varies ${(Math.max(...vs) - Math.min(...vs)).toFixed(2)} m/s (the stride's own: 1.9)`);
  });
  it('from ahead with aim 1 it looks back at a run that comes at the lens, and the runner grows', () => {
    const at = travelCam(run, { dist: .5, height: .22, ahead: 9.4, gain: -4.3, aim: 1, fov: 34, tilt: 11, from: 0 }), f0 = figure({ at: [0, 0, 2] }), f1 = figure({ at: [5.6, 0, 2] });
    assert.ok(sizeBy(at(1), f1) > sizeBy(at(0), f0) * 1.6);
    assert.ok(Math.abs(at(.5).roll / DEG - 11) < 1e-6 && at(.5).pos.y < .25);
  });
});

describe('whipIn: the cut is the first frame of the whip', () => {
  const base = () => ({ pos: new T.Vector3(0, 1, 0), look: new T.Vector3(0, 1, 6), fov: 40 }), cam = whipIn(base, { at: 5, frames: 11, pan: 50 });
  const off = t => { const c = cam(t), d = c.look.clone().sub(c.pos).normalize(); return Math.acos(Math.min(1, d.dot(new T.Vector3(0, 0, 1)))) / DEG; };
  it('opens 50 degrees off, turns fastest on the first frame, and has arrived 11 frames after the cut', () => {
    assert.ok(Math.abs(off(5) - 50) < .01);
    const first = off(5) - off(5 + F), later = off(5 + 6 * F) - off(5 + 7 * F);
    assert.ok(first > 10, `${first.toFixed(1)} degrees in the first frame: a smear`); assert.ok(first > later * 4);
    assert.ok(off(5 + 11 * F) < 1e-6 && off(6) < 1e-6);
    assert.ok(off(5 + 9 * F) < 1, 'within a degree two frames before');
  });
});

describe('blowOrbit: one shot through a blow (reference shot 19)', () => {
  const her = () => ({ x: 0, y: 0, z: 0 }), him = () => ({ x: 3.2, y: 0, z: 0 }), at = 10;
  const cam = blowOrbit(her, { at, a0: -122, sweep: 66, target: him, from: at - 1.5, drift: 12 });
  const az = t => { const c = cam(t); return Math.atan2(c.pos.x, c.pos.z) / DEG; };
  it('goes round her about 66 degrees in the 10 frames before the raise: 200 degrees a second', () => {
    const turned = az(at - 16 * F) - az(at - 26 * F);
    assert.ok(turned > 62 && turned < 74, `${turned.toFixed(0)} degrees`);
    const peak = Math.max(...Array.from({ length: 10 }, (_, i) => (az(at - (25 - i) * F) - az(at - (26 - i) * F)) * 30));
    assert.ok(peak > 180 && peak < 330, `fastest ${peak.toFixed(0)} degrees a second`);
  });
  it('is tilted 12 degrees before it and level after', () => {
    assert.ok(Math.abs(cam(at - 1).roll / DEG - 12) < 1e-6); assert.ok(Math.abs(cam(at - 10 * F).roll) < 1e-6);
  });
  it('is out at a ground-level wide for the top of the raise, with both of them in the picture, and in on the strike', () => {
    const c = cam(at - 6 * F); assert.ok(c.pos.y <= .3, `lens ${c.pos.y.toFixed(2)} m up`);
    const a = figure({ yaw: -Math.PI / 2 }), b = figure({ at: [3.2, 0, 0], yaw: Math.PI / 2 });
    for (const f of [a, b]) for (const p of [top(f), feet(f)]) { const q = ndc(c, p); assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < VISIBLE, 'both whole inside the picture'); }
    assert.ok(sizeBy(c, a) > .3 && sizeBy(c, a) < .5, `she is ${(sizeBy(c, a) * 100).toFixed(0)}% of the height (reference 40%)`);
    const dist = t => Math.hypot(cam(t).pos.x, cam(t).pos.z);
    assert.ok(dist(at - 6 * F) > dist(at - 20 * F) + 2 && dist(at + 2 * F) < dist(at - 6 * F) - 1.5);
  });
  it('never stops', () => { for (let i = -45; i < 20; i++) assert.ok(cam(at + i * F).pos.distanceTo(cam(at + (i + 1) * F).pos) > .008, `frame ${i}`); });
});

describe('rackFocus and wipeAcross', () => {
  const base = () => ({ pos: new T.Vector3(0, 1.5, 0), look: new T.Vector3(0, 1.5, 4), fov: 34 });
  it('pulls the focus from the near face to the far one in 12 frames', () => {
    const cam = rackFocus(base, { from: [0, 1.5, 2], to: [0, 1.5, 5], at: 1, frames: 12, fstop: 1.6 });
    assert.equal(cam(.9).lens.focus, 2); assert.equal(cam(1 + 12 * F).lens.focus, 5); assert.equal(cam(1).lens.fstop, 1.6);
    const mid = cam(1 + 6 * F).lens.focus; assert.ok(Math.abs(mid - 3.5) < .01);
    let last = 2; for (let i = 1; i <= 12; i++) { const d = cam(1 + i * F).lens.focus; assert.ok(d >= last); last = d; }
  });
  it('a wipe crosses the lens from one edge to the other in 6 frames, a body-width off the frame at each end', () => {
    const w = wipeAcross(base, { at: 2, frames: 6, dist: 1.3, from: -1, half: .4 });
    const x = t => ndc(base(), w(t).pos).x, halfNdc = .4 / (Math.tan(17 * DEG) * 16 / 9 * 1.3);
    assert.ok(Math.abs(x(2) + (1 + halfNdc)) < .01 && Math.abs(x(2 + 3 * F)) < .01 && Math.abs(x(2 + 6 * F) - (1 + halfNdc)) < .01);
    assert.equal(w(2 + 3 * F).on, true); assert.equal(w(2 + 7 * F).on, false); assert.equal(w(1.9).on, false);
    assert.ok(Math.abs(w(2.05).pos.z - 1.3) < 1e-6, '1.3 m in front of the lens');
  });
});

// cuts.txt of outputs/references/pillager-invasion: its 35 shots, seconds
const REF_CUTS = [3.833, 3.6, 2, .933, .934, 1, 2.833, 3.8, 2.767, 2.367, 6.132, 1.2, 1.1, 1.167, 1.267, 1.066, .8, 1, 2.068, .633, 2, .867, 1.932, 1.234, .466, .734, 1.433, 1.867, 1.066, 1.267, .3, .3, .3, .3, 2.233];
describe('the cut list and its pace', () => {
  it('sequence and flashMontage put cuts on whole frames, a flash exactly 9 frames', () => {
    const s = sequence(1, [{ frames: 78, name: 'a' }, { len: 1.3, name: 'b' }, { frames: 9, name: 'c' }]);
    assert.deepEqual(s.map(x => x.at), [1, 3.6, 4.9]); assert.equal(s.end, 5.2);
    const m = flashMontage(54.0333, [{ name: '1' }, { name: '2' }, { name: '3' }, { name: '4' }]);
    assert.deepEqual(m.map(x => Math.round(x.at * 30)), [1621, 1630, 1639, 1648]); assert.ok(m.every(x => x.flash));
    assert.throws(() => flashMontage(0, [{ name: '1' }, { name: '2' }]));
  });
  it('passes the reference trailer cut as it is (its 6.1 s shot is three set-ups joined by whips: cut there)', () => {
    const lens = REF_CUTS.flatMap(l => (l === 6.132 ? [.533, 3.733, 1.866] : [l])); // 24.73 close-up, 25.27 whip to the charge, 29.0 the aerial
    const p = paceOf(sequence(0, lens.map((len, i) => ({ len, name: `shot ${i + 1}` }))));
    assert.deepEqual(p.problems, []); assert.ok(Math.abs(p.median - 1.17) < .04, `median ${p.median}`);
  });
  it('and its 6.1 s shot, if nobody says it is three set-ups, is too long', () => {
    const p = paceOf(sequence(0, REF_CUTS.map((len, i) => ({ len, name: `shot ${i + 1}` }))));
    assert.equal(p.problems.length, 1); assert.match(p.problems[0].what, /6\.1/);
  });
  it('fails the same minute cut into long shots, and a single 0.3 s shot', () => {
    const slow = paceOf(sequence(0, Array.from({ length: 12 }, (_, i) => ({ len: [3.5, 5.2, 2.8, 4.6][i % 4], name: `s${i}` }))));
    assert.ok(slow.problems.some(p => /median/.test(p.what)) && slow.problems.some(p => /holds/.test(p.what)) && slow.problems.filter(p => /runs/.test(p.what)).length === 6);
    // a cut that is only a little slow: a median of 1.8 s (the reference: 1.2), and one that is half holds
    const slowish = paceOf(sequence(0, [1.6, 1.8, 1.9, 1.7, 2.0, 1.8, 1.5, 2.2].map((len, i) => ({ len, name: `s${i}` })))); assert.deepEqual(slowish.problems.map(p => /median/.test(p.what)), [true]);
    const held = paceOf(sequence(0, [.9, 2.6, 1.0, 2.8, .8, 3.0, 1.1, 1.2, .9, 1.0].map((len, i) => ({ len, name: `s${i}` })))); assert.equal(held.problems.length, 1); assert.match(held.problems[0].what, /30% of the shots are holds/);
    const glitch = paceOf(sequence(0, [1.2, .3, 1.1, 1.3, .9].map((len, i) => ({ len, name: `s${i}` })))); assert.equal(glitch.problems.length, 1);
    const two = paceOf(sequence(0, [1.2, .3, .3, 1.3, .9, 1.1].map((len, i) => ({ len, name: `s${i}` })))); assert.equal(two.problems.length, 2);
  });
});

// the reference's shots as measured (CAMERA_SHOTS.md section 10): flow in picture heights a second
const calm = { dead: { n: 0 }, faceOut: { n: 0 }, weaponOut: { n: 0 }, hidden: { n: 0 }, boxOut: { n: 0 }, crown: 0, first: [.1, .1], settle: 1, facing: .8 };
const REF_SHOTS = {
  twoShot: { ...calm, flow: .045, tilt: 0, peakTilt: 2, lens: .45, size: 1.6, peak: 2.2 },          // shot 1: a push of 9% a second
  lineUp: { ...calm, flow: .116 * 16 / 9, tilt: 0, peakTilt: 0, lens: .15, size: .675, peak: .68 }, // shot 7: 11.6% of the width a second
  crowdHold: { ...calm, flow: .025, tilt: 0, peakTilt: 0, lens: 1.4, size: .92, peak: .95 },        // shot 8: 2.5% of the height a second
  closeUp: { ...calm, flow: .04, tilt: 10.3, peakTilt: 13, lens: .7, size: 2.08, peak: 2.2 },       // shot 11: helmet to chin 52%
  travel: { ...calm, flow: .53 * 16 / 9, tilt: 0, peakTilt: 10, lens: .28, size: .34, peak: .6 },   // shot 12
  lowHero: { ...calm, flow: .05, tilt: 3, peakTilt: 5, lens: .3, size: 1.3, peak: 1.45 },           // shot 16
  runAtLens: { ...calm, flow: .3, tilt: 11.1, peakTilt: 12, lens: .12, size: .6, peak: .86 },       // shot 17
  blow: { ...calm, flow: .6, tilt: 3, peakTilt: 14, lens: .1, size: .46, peak: 1.2, facing: .2 },   // shot 19: her face through the leap and the landing, profile at the top of the raise, behind her after the strike (round 01's review)
  flash: { ...calm, flow: .2, tilt: 5, peakTilt: 6, lens: .7, size: 1.8, peak: 1.9 },               // shots 31-34
};
describe('the check\'s limits are the reference\'s numbers', () => {
  it('every reference shot passes as its kind', () => {
    for (const [kind, s] of Object.entries(REF_SHOTS)) assert.deepEqual(judgeShot(s, { kind }), [], kind);
  });
  it('the reference shots filmed plainly fail: eye level, level, locked', () => {
    const plain = { ...calm, flow: .002, tilt: 0, peakTilt: 0, lens: .9, size: .5, peak: .5 };
    for (const kind of ['lineUp', 'closeUp', 'lowHero', 'runAtLens', 'travel']) {
      const kinds = judgeShot(plain, { kind }).map(p => p.kind);
      assert.ok(kinds.includes('still') && kinds.includes('height'), `${kind}: ${kinds}`);
    }
    assert.ok(judgeShot(plain, { kind: 'closeUp' }).some(p => p.kind === 'tilt') && judgeShot(plain, { kind: 'closeUp' }).some(p => p.kind === 'size'));
  });
  it('a slow crane is a move (shot 8: 2.5% a second); under 2% is a still; 8 frames at rest is a dead start', () => {
    assert.deepEqual(judgeShot({ ...REF_SHOTS.crowdHold, flow: .025 }, { kind: 'crowdHold' }), []);
    assert.equal(judgeShot({ ...REF_SHOTS.crowdHold, flow: .015 }, { kind: 'crowdHold' })[0].kind, 'still');
    assert.equal(judgeShot({ ...REF_SHOTS.lineUp, dead: { n: 8, t: 2 } }, { kind: 'lineUp' })[0].kind, 'dead');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.lineUp, dead: { n: 5, t: 2 } }, { kind: 'lineUp' }), []);
  });
  it('what body-acting\'s last review found: a sword out of the picture for 11 frames, a head behind its own body', () => {
    assert.equal(judgeShot({ ...REF_SHOTS.lowHero, weaponOut: { n: 11, t: 8.63 } }, { kind: 'lowHero' })[0].kind, 'weapon-out');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.lowHero, weaponOut: { n: 2, t: 8.63 } }, { kind: 'lowHero' }), [], 'the two frames it arrives in');
    assert.equal(judgeShot({ ...REF_SHOTS.blow, hidden: { n: 9, t: 16.9 } }, { kind: 'blow' })[0].kind, 'head-hidden');
    assert.equal(judgeShot({ ...REF_SHOTS.lineUp, boxOut: { n: 6, t: 3 } }, { kind: 'lineUp' })[0].kind, 'box-out');
    assert.equal(judgeShot({ ...REF_SHOTS.lineUp, faceOut: { n: 4, t: 3 } }, { kind: 'lineUp' })[0].kind, 'face-out');
    assert.equal(judgeShot({ ...REF_SHOTS.lineUp, crown: .2 }, { kind: 'lineUp' })[0].kind, 'crown');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.closeUp, crown: .2 }, { kind: 'closeUp' }), [], 'a close-up may cut the top of a helmet (reference shot 1 at 4.43 s)');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.lineUp, faceOut: { n: 4, t: 3 } }, { kind: 'lineUp', lets: ['face-out'] }), []);
  });
  it('the back of a head is found, and a face 80 degrees off in a shot that is about a face', () => {
    assert.equal(judgeShot({ ...REF_SHOTS.lineUp, facing: -.7 }, { kind: 'lineUp' })[0].kind, 'face-away');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.travel, facing: 0 }, { kind: 'travel' }), [], 'a charge in profile');
    assert.equal(judgeShot({ ...REF_SHOTS.closeUp, facing: Math.cos(80 * DEG) }, { kind: 'closeUp' })[0].kind, 'face-away');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.closeUp, facing: Math.cos(45 * DEG) }, { kind: 'closeUp' }), [], 'a three-quarter face');
    assert.deepEqual(judgeShot({ ...REF_SHOTS.lineUp, facing: -.7 }, { kind: 'lineUp', back: true }), []);
    // by geometry: the box figure faces -z
    const f = figure(), from = (x, z) => inPicture({ pos: new T.Vector3(x, 1.6, z), look: new T.Vector3(0, 1.6, 0), fov: 40 }, f).facing;
    assert.ok(Math.abs(from(0, -4) - 1) < 1e-6 && Math.abs(from(0, 4) + 1) < 1e-6 && Math.abs(from(4, 0)) < 1e-6 && Math.abs(from(-3, -3) - Math.SQRT1_2) < 1e-6);
  });
  it('a whip-in must smear and settle', () => {
    const s = { ...REF_SHOTS.travel, first: [4.1, 3.2], settle: 12 };
    assert.deepEqual(judgeShot(s, { kind: 'free', whip: true }), []);
    assert.equal(judgeShot({ ...s, first: [.2, .2] }, { kind: 'free', whip: true })[0].kind, 'whip');
    assert.equal(judgeShot({ ...s, settle: 22 }, { kind: 'free', whip: true })[0].kind, 'whip');
  });
  it('a film of eye-level, level shots is found; the reference\'s mix is not', () => {
    const shot = (summary, i, len = 1.2) => ({ name: `s${i}`, at: i * len, end: (i + 1) * len, summary });
    const ref = ['twoShot', 'lineUp', 'crowdHold', 'closeUp', 'travel', 'lowHero', 'runAtLens', 'blow', 'flash'].map((k, i) => shot(REF_SHOTS[k], i));
    assert.deepEqual(judgeFilm(ref), []);
    const eye = Array.from({ length: 8 }, (_, i) => shot({ ...calm, flow: .05, tilt: 0, peakTilt: 0, lens: .9, size: .5, peak: .5 }, i));
    assert.deepEqual(judgeFilm(eye).map(p => p.kind).sort(), ['eye-level', 'level']);
  });
  it('summarise counts frames in a row, not frames in all', () => {
    const fr = [.5, .2, .2, .5, .2, .2, .2, .5].map((weapon, i) => ({ t: i / 30, weapon, flow: .1, tilt: -9, lens: .2, size: .6, faceIn: i !== 3, headOut: 0, headSeen: 1, out: 0 }));
    const s = summarise(fr); assert.equal(s.weaponOut.n, 3); assert.ok(Math.abs(s.weaponOut.t - 4 / 30) < 1e-9); assert.equal(s.faceOut.n, 1); assert.equal(s.tilt, 9);
  });
});

describe('auditCamera: a drawn film, measured', () => {
  // a figure standing still, three's own camera driven by shot cameras, as a film's pilot would draw them
  const f = figure({ hand: [.3, 2.1, 0], blade: 2 }), camera = new T.PerspectiveCamera(40, 16 / 9, .05, 500);
  const hero = frameFor(f, { ...shotKind('lowHero'), side: 'frontLeft', weapon: .5 }); // half kept at the start: the push-in of 8% a second takes some of it, and a third must be left
  const cams = {
    locked: () => frameFor(f, { size: .5, height: 'eye' }),                                    // eye level, level, still
    hold: pushIn(() => frameFor(f, { size: .5, height: 'knee' }), { from: 2, rate: .09 }),      // the same size, low, pushing in
    swordOut: pushIn(() => frameFor(f, { size: 1.2, height: 'knee' }), { from: 4, rate: .06 }), // framed on the body: the blade leaves
    hero: pushIn(() => hero, { from: 6, rate: .08 }),
    crane: truck(() => frameFor(f, { size: .5, height: 'over' }), { from: 7.2, up: .5, pan: 0 }),
    lost: () => ({ pos: new T.Vector3(0, 1.6, 3), look: new T.Vector3(0, 1.6, 9), fov: 40 }),          // locked, with its subject behind it (a runner who has passed the lens)   // rising and looking at the same point: the subject stays put in the frame, the ground behind it does not
  };
  const shots = [{ name: 'locked', at: 0, end: 2 }, { name: 'hold', at: 2, end: 4 }, { name: 'swordOut', at: 4, end: 6 }, { name: 'hero', at: 6, end: 7.2 }, { name: 'crane', at: 7.2, end: 9.2 }, { name: 'lost', at: 9.2, end: 10.2 }];
  const render = t => { const c = cams[shots.findLast(s => t >= s.at).name](t); camera.position.copy(c.pos); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); };
  const plan = { locked: { kind: 'free', subject: f, weapon: true }, hold: { kind: 'free', subject: f }, swordOut: { kind: 'lowHero', subject: f }, hero: { kind: 'lowHero', subject: f }, crane: { kind: 'free', subject: f }, lost: { kind: 'free', subject: f } };
  it('finds the locked shot and the sword out of the picture, and passes the hold that pushes in and the hero that keeps its sword', async () => {
    const r = await auditCamera({ render, camera, shots, plan, cast: [f], pace: null });
    const of = name => r.problems.filter(p => p.shot === name).map(p => p.kind);
    assert.deepEqual(of('locked'), ['still']);
    assert.deepEqual(of('hold'), []);
    assert.deepEqual(of('swordOut'), ['weapon-out']);
    assert.deepEqual(of('hero'), []);
    assert.deepEqual(of('crane'), [], 'a crane that keeps its subject centred is a move: the ground 8 m behind passes');
    assert.ok(of('lost').includes('still') && of('lost').includes('face-out'), `a locked camera is a still wherever its subject is: ${of('lost')}`);
    const s = Object.fromEntries(r.shots.map(x => [x.name, x.summary]));
    assert.ok(Math.abs(s.hold.flow - .045) < .008, `a 9% push is ${(s.hold.flow * 100).toFixed(1)}% of the height a second of flow`);
    assert.ok(s.locked.flow < .001, `locked: ${s.locked.flow}`);
    assert.ok(Math.abs(s.locked.lens - .9) < .02, `the eye-level lens is at ${s.locked.lens} of the height`);
    assert.ok(s.hero.lens > .25 && s.hero.lens < .4, `the hero's lens is at ${s.hero.lens} of the height: knee to under the waist`);
    assert.ok(Math.abs(s.hero.tilt - 5) < .2, `poseOf reads the tilt back from the camera: ${s.hero.tilt}`);
  });
  it('poseOf gives back the pose a camera was set to', () => {
    const c = { pos: new T.Vector3(1, 2, 3), look: new T.Vector3(4, 2.5, -2), fov: 33, roll: -14 * DEG };
    const p = poseOf(lens(c)); assert.ok(Math.abs(p.roll - c.roll) < 1e-6 && p.pos.distanceTo(c.pos) < 1e-9 && p.fov === 33);
    assert.ok(p.look.clone().sub(p.pos).normalize().distanceTo(c.look.clone().sub(c.pos).normalize()) < 1e-6);
  });
  it('headSeen: a head behind the figure\'s own raised board is hidden; from behind it is seen', () => {
    const g = figure({ shield: true }), front = lens({ pos: new T.Vector3(0, 1.6, -5), look: new T.Vector3(0, 1.6, 0), fov: 40 }), back = lens({ pos: new T.Vector3(0, 1.6, 5), look: new T.Vector3(0, 1.6, 0), fov: 40 });
    assert.equal(headSeen(front, g), 0); assert.equal(headSeen(back, g), 1);
    assert.equal(headSeen(front, figure()), 1);
    const other = figure({ at: [0, 0, -2] }); assert.equal(headSeen(front, figure(), [other]), 0, 'someone standing between');
  });
});

// ------------------------------------------------------------------------------------------------- round 02
// Slow motion (the reference's shot 35, wide: 52-53 frames in which the bolt moves 1/18 of its release speed at first and
// 1/12 at the end, taken back to the release at the cut, never back to full speed), the smear a whip asks of a one-sample
// renderer, a whip that lands on a face, a blow filmed from her face side and over her head, and the rules round 01's
// review found missing in the check. Expected numbers: REFERENCE-02.md and the review's measurements, or arithmetic here.
describe('timeRamp and slowMo: the scene\'s clock in slow motion', () => {
  it('runs the scene 12 to 18 times slower for 53 frames and never catches up', () => {
    const from = 10, to = 10 + 53 * F, w = slowMo({ from, to });
    assert.equal(w(9.5), 9.5, 'the film\'s clock before it');
    // 53 frames of film at 1/18 rising to 1/12: by hand, the mean of a geometric ramp is (r1 - r0) / ln(r1 / r0) = 0.0685
    const scene = w(to) - w(from), mean = (1 / 12 - 1 / 18) / Math.log(18 / 12);
    assert.ok(Math.abs(scene - 53 * F * mean) < 1e-6, `53 frames hold ${scene.toFixed(4)} s of the scene (${(53 * F * mean).toFixed(4)})`);
    assert.ok(scene > 53 * F / 18 && scene < 53 * F / 12, 'between 1/18 and 1/12 of the film\'s time');
    for (let i = 0; i <= 53; i++) { const r = w.rate(from + i * F); assert.ok(r >= 1 / 18 - 1e-9 && r <= 1 / 12 + 1e-9, `frame ${i}: 1/${(1 / r).toFixed(1)}`); }
    assert.ok(w.rate(from + 50 * F) > w.rate(from + 3 * F) * 1.3, 'it ramps up through the shot (the reference: 1.4 times)');
    // it stays slow after `to` (the reference cuts away while slow), and the time lost is never made up
    assert.ok(Math.abs(w.rate(to + 1) - 1 / 12) < 1e-9);
    assert.ok(Math.abs(w.lost(to) - (53 * F - scene)) < 1e-9 && w.lost(to) > 1.6, `the film is ${w.lost(to).toFixed(2)} s longer than the action`);
  });
  it('a slow motion that returns to full speed stays behind by what it lost (a hit-stop would catch up)', () => {
    const w = slowMo({ from: 2, to: 3, rate: 1 / 15, rate1: 1 / 15, out: 0 });
    assert.ok(Math.abs(w(3) - (2 + 1 / 15)) < 1e-9);
    assert.ok(Math.abs(w(5) - (2 + 1 / 15 + 2)) < 1e-4, `at full speed again, ${(5 - w(5)).toFixed(3)} s behind for good`);
    assert.ok(Math.abs(w.rate(4) - 1) < 1e-9);
  });
  it('takes the action back at the cut: the wide shows the release again', () => {
    // the close-up runs 5 frames past the release at 1.0 s; the cut at 1.1667 s goes back to it
    const w = slowMo({ from: 1 + 5 * F, to: 1 + 58 * F, back: 5 * F });
    assert.ok(Math.abs(w(1 + 5 * F - 1e-9) - (1 + 5 * F)) < 1e-6, 'full speed up to the cut');
    assert.ok(Math.abs(w(1 + 5 * F) - 1) < 1e-9, 'the first frame of the wide is the release');
  });
  it('film(s) says when the film reaches a moment of the scene: where its sound goes', () => {
    const w = timeRamp([{ t: 4, rate: 1 / 15, cut: true, back: .1 }, { t: 6, rate: 1 / 15 }, { t: 6.5, rate: 1 }]);
    for (const t of [4.3, 5.9, 6.2, 6.49, 7.5]) assert.ok(Math.abs(w.film(w(t)) - t) < 1e-5, `film(warp(${t})) = ${w.film(w(t))}`);
    // a moment shown twice (before the cut at speed, after it slowly): the later showing is the answer
    assert.ok(w.film(3.95) > 4, `the scene's 3.95 s is seen again at ${w.film(3.95).toFixed(3)} s`);
    assert.throws(() => timeRamp([{ t: 0, rate: 0 }]), /hitStop/);
  });
  it('a ramp is geometric: halfway through a ramp from 1/16 to 1 the rate is 1/4, not 1/2', () => {
    const w = timeRamp([{ t: 0, rate: 1 / 16, cut: true }, { t: 1, rate: 1 }]);
    assert.ok(Math.abs(w.rate(.5) - 1 / 4) < 1e-9);
  });
});

describe('smearOf: the shutter a whip asks for where a frame is one sample', () => {
  it('asks for samples on the frames of a whip and for none on a push or a dolly', () => {
    const base = () => ({ pos: new T.Vector3(0, 1, 0), look: new T.Vector3(0, 1, 6), fov: 40 });
    const whip = smearOf(whipIn(base, { at: 5, frames: 11, pan: 50 }));
    assert.ok(whip(5 + 1.5 * F) >= 4, `the second frame of a whip: ${whip(5 + 1.5 * F)} samples`);
    assert.equal(whip(5 + 20 * F), 0, 'settled');
    assert.equal(smearOf(pushIn(base, { from: 0, rate: .09 }))(1), 0, 'a push of 9% a second is not a smear');
    assert.equal(smearOf(truck(base, { from: 0, across: .65 }))(1), 0, 'a dolly of 0.65 m/s is not a smear');
  });
});

describe('frameFor: other figures inside too', () => {
  it('keeps the men behind a hero in the picture, head to feet, and says when that cost him size', () => {
    const hero = figure({ hand: [.3, 2.4, 0], blade: 1.0 }), men = [figure({ at: [-2.5, 0, 7] }), figure({ at: [-1, 0, 8] })];
    const alone = frameFor(hero, { ...shotKind('lowHero'), weapon: 1 });
    const cut = men.some(m => { const a = ndc(alone, feet(m)), b = ndc(alone, top(m)); return Math.abs(a.y) > VISIBLE || Math.abs(b.y) > VISIBLE || Math.abs(a.x) > 1; });
    assert.ok(cut, 'framed on the hero alone, from his knee with the sword up, the men behind are cut by the frame');
    const c = frameFor(hero, { ...shotKind('lowHero'), weapon: 1, also: men });
    for (const m of men) for (const p of [feet(m), top(m)]) { const q = ndc(c, p); assert.ok(Math.abs(q.x) <= 1 && Math.abs(q.y) <= VISIBLE, `a man is inside: ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`); }
    assert.ok(inPicture(c, hero).weapon === 1, 'and so is the whole sword');
    assert.ok(c.fit.short === (c.fit.size < 1.2 - .02), `short says the size was not reached (${c.fit.size.toFixed(2)})`);
  });
});

describe('bestSide: the side a face is clear from', () => {
  it('goes round a board held up in front of the face, and keeps the first side when it is clear', () => {
    const g = figure({ shield: true }), r = bestSide(g, { size: .7, height: 'chest' }, { sides: ['front', 65, -65] });
    assert.equal(r.side, 65, `from the front the board hides the head (${r.all[0].seen}); from 65 degrees round it is seen (${r.all[1].seen})`);
    assert.ok(r.all[0].seen < .3 && r.seen >= .6);
    assert.equal(bestSide(figure(), { size: .7 }, { sides: ['front', 65] }).side, 'front');
    // a side from which the lens would see the back of the head scores nothing, however clear
    assert.equal(bestSide(g, { size: .7, height: 'chest' }, { sides: [150, 65] }).side, 65);
  });
});

describe('whipIn from a face: the cut lands on something', () => {
  it('opens on the face, a head over 60% of the picture, and whips out to the shot in 11 frames', () => {
    const f = figure({ at: [0, 0, -4], yaw: Math.PI }), wide = () => ({ pos: new T.Vector3(8, .5, 6), look: new T.Vector3(8, 1, -6), fov: 46 });
    const cam = whipIn(wide, { at: 5, frames: 11, from: f });
    const first = inPicture(cam(5 + .001), f), headTop = ndc(cam(5 + .001), top(f)), chin = ndc(cam(5 + .001), f.head.localToWorld(new T.Vector3(0, 0, 0)));
    assert.ok(Math.abs(headTop.y - chin.y) / 2 / VISIBLE >= .6, `the head is ${(Math.abs(headTop.y - chin.y) / 2 / VISIBLE * 100).toFixed(0)}% of the picture's height on the first frame (the reference: 90%)`);
    assert.ok(first.faceIn && first.facing > .3, 'and it is a face, to the lens');
    const mid = cam(5 + 6 * F), end = cam(5 + 13 * F), w = wide();
    assert.ok(end.pos.distanceTo(w.pos) < 1e-6 && end.fov === 46, 'on the shot itself 12 frames after the cut (1 held, 11 of whip; the reference: 12)');
    assert.ok(mid.pos.distanceTo(w.pos) > 1 && mid.pos.distanceTo(cam(5 + .001).pos) > 1, 'travelling in between');
  });
});

describe('blowOrbit from her face side, and over her head on the strike', () => {
  // she stands at the origin and strikes someone 3 m off along +x, whichever way the world faces
  for (const [name, tx, tz] of [['along +x', 3, 0], ['along -z', 0, -3], ['along a diagonal', -2.1, 2.1]]) {
    it(`a fight ${name}: her face before the contact, profile at the raise, over her head after`, () => {
      const yaw = Math.atan2(-tx, -tz), her = figure({ yaw }), cam = blowOrbit(() => ({ x: 0, y: 0, z: 0 }), { at: 10, side: 'frontLeft', swing: 70, into: [4, -1], h1: 2.6, tight: 2.6, drift: 8, from: 8.5, target: () => ({ x: tx, y: 0, z: tz }) });
      let front = 0, n = 0; for (let t = 8.5; t < 10 - 1e-6; t += F) { n++; if (inPicture(cam(t), her).facing > 0) front++; }
      assert.ok(front / n >= .6, `her face is on the lens's side on ${Math.round(front / n * 100)}% of the frames before the contact (the reference: all of the leap and the landing; round 01: none)`);
      assert.ok(inPicture(cam(8.5), her).facing > .6, 'it starts three-quarter front');
      const raise = inPicture(cam(10 - 9 * F), her).facing; assert.ok(Math.abs(raise) < .25, `at the top of the raise she is in profile (${raise.toFixed(2)})`);
      // with the strike the lens goes 65-75 degrees round her in 5 frames and over her head
      const b = a => Math.atan2(a.pos.x, a.pos.z) / DEG, turned = Math.abs(((b(cam(10 + F)) - b(cam(10 - 4 * F)) + 540) % 360) - 180);
      assert.ok(turned >= 60 && turned <= 80, `${turned.toFixed(0)} degrees in the 5 frames of the strike (the reference: 65-75)`);
      assert.ok(cam(10 + 2 * F).pos.y >= 1.3 * 1.9, `the lens is ${cam(10 + 2 * F).pos.y.toFixed(2)} m up after it: over her head`);
      for (let t = 8.5; t < 10.6; t += F) assert.ok(Math.hypot(cam(t).pos.x - tx, cam(t).pos.z - tz) >= 1 - 1e-6, 'never within a metre of the one she strikes');
    });
  }
  it('the lens is pushed out round the one she strikes when its path would go through him', () => {
    // he stands 1.5 m in front of her and the lens starts in front of her at 1.5 m: on top of him
    const cam = blowOrbit(() => ({ x: 0, y: 0, z: 0 }), { at: 10, side: 'front', near: 1.5, drift: 0, from: 8.5, target: () => ({ x: 1.5, y: 0, z: 0 }) });
    assert.ok(Math.hypot(cam(8.5).pos.x - 1.5, cam(8.5).pos.z) >= 1 - 1e-6, `${Math.hypot(cam(8.5).pos.x - 1.5, cam(8.5).pos.z).toFixed(2)} m from him`);
  });
  it('needs the one struck to find a side from', () => { assert.throws(() => blowOrbit(() => ({ x: 0, z: 0 }), { at: 1, side: 'frontLeft' }), /target/); });
});

describe('the tools\' defaults are the reference\'s numbers (round 01\'s probe found none of them held)', () => {
  const base = () => ({ pos: new T.Vector3(0, 1, 0), look: new T.Vector3(0, 1, 6), fov: 40 }), f = figure({ at: [0, 0, 6] });
  it('pushIn: 8-9% a second', () => { const g = sizeBy(pushIn(base)(1), f) / sizeBy(base(), f); assert.ok(g > 1.07 && g < 1.1, `${g}`); });
  it('snapZoom: 15% tighter in 2 frames, and no earlier', () => {
    const z = snapZoom(base, { at: 1 }); assert.equal(z(1).fov, 40);
    const g = sizeBy(z(1 + 2 * F), f) / sizeBy(base(), f); assert.ok(g > 1.12 && g < 1.2, `${g} in 2 frames (the reference: 1.2-1.4 in 1)`);
  });
  it('whipIn: 40 degrees or more off on the cut, on the shot within 12 frames', () => {
    const w = whipIn(base, { at: 2 }), off = c => Math.atan2(c.look.x - c.pos.x, c.look.z - c.pos.z) / DEG;
    assert.ok(Math.abs(off(w(2))) >= 40, `${off(w(2))} degrees`); assert.ok(Math.abs(off(w(2 + 12 * F))) < 1e-6); assert.ok(Math.abs(off(w(2 + 9 * F))) > .01, 'still arriving at 9 frames');
  });
  it('travelCam: from the knee, and the runners slip back 3-12% of the width a second', () => {
    const run = t => ({ x: 5.6 * t, z: 0 }), c0 = travelCam(run)(1), c1 = travelCam(run)(2), r = figure({ at: [5.6, 0, 0] }), r2 = figure({ at: [11.2, 0, 0] });
    assert.ok(c0.pos.y <= .55, `the lens is ${c0.pos.y} m up`);
    const slip = Math.abs(ndc(c1, feet(r2)).x - ndc(c0, feet(r)).x) / 2; assert.ok(slip >= .03 && slip <= .12, `${(slip * 100).toFixed(1)}% of the width in a second`);
  });
  it('blowOrbit: 60-70 degrees round her in the 10 frames of the turn', () => {
    const cam = blowOrbit(() => ({ x: 0, y: 0, z: 0 }), { at: 10, drift: 0 }), b = a => Math.atan2(a.pos.x, a.pos.z) / DEG;
    const turned = Math.abs(b(cam(10 - 16 * F)) - b(cam(10 - 26 * F))); assert.ok(turned >= 60 && turned <= 70, `${turned}`);
  });
  it('rackFocus: 12 frames (the reference: 12 to 20), on the head it goes to', () => {
    const hi = () => ({ pos: new T.Vector3(0, 1.9, 0), look: new T.Vector3(0, 1.6, 6), fov: 40 }), a = figure({ at: [.6, 0, 1.2] }), b = figure({ at: [0, 0, 2] }), cam = rackFocus(hi, { from: a, to: b, at: 1 });
    // a lens at head height 2 m from him: his head is 2.0 m off, his feet 2.76 m (by hand: hypot(2, 1.9))
    const d = t => cam(t).lens.focus;
    assert.ok(Math.abs(d(1 + 12 * F) - 2.0) < .2, `focused ${d(1 + 12 * F).toFixed(2)} m off: on the head 2.0 m away, not on the feet 2.76 m away`);
    assert.ok(d(1 + 8 * F) < d(1 + 12 * F) - .1, 'not there 4 frames sooner'); assert.ok(Math.abs(d(1) - d(.5)) < 1e-9, 'and not started before `at`');
  });
  it('wipeAcross: across the lens in 6 frames', () => { const w = wipeAcross(base, { at: 1 }); assert.ok(w(1 + 5 * F).on && !w(1 + 7 * F).on); });
  it('frameFor: never the eye by default; "ground" and "chest" are where their names say', () => {
    const g = figure(), y = o => frameFor(g, o).pos.y;
    assert.ok(y({}) < 1.2, `the default lens is ${y({})} m up, under the chest`);
    assert.ok(y({ height: 'ground' }) < .3, 'ground: under 0.3 m'); assert.ok(y({ height: 'chest' }) > 1.1 && y({ height: 'chest' }) < 1.55, `chest: ${y({ height: 'chest' })} m of 1.9`);
  });
  it('frameFor: a figure the frame cuts keeps its head under the top edge, and nothing kept touches an edge', () => {
    const g = figure(), c = frameFor(g, { size: 1.6, height: 'knee' }), t = ndc(c, top(g));
    assert.ok(t.y < VISIBLE * (1 - .1) && t.y > 0, `the top of the head is ${((1 - t.y / VISIBLE) / 2 * 100).toFixed(0)}% under the top edge: inside the picture, clear of the edge`);
    const w = frameFor(figure({ hand: [.3, 2.1, 0], blade: 2 }), { size: .9, height: 'knee', weapon: 1 });
    assert.ok(w.fit.short && w.fit.weapon === 1 && w.fit.size < .9, `a 2 m blade held up does not fit at 0.9: the lens backs off to ${w.fit.size.toFixed(2)} and says so`);
    assert.ok(w.fit.size > .4, `and no further than it must: by hand, a figure 1.9 m with 2.2 m of blade over its head fills the picture at about 0.45 (${w.fit.size.toFixed(2)})`);
  });
});

describe('the check: what round 01\'s review found it passing', () => {
  const calm2 = { dead: { n: 0 }, faceOut: { n: 0 }, weaponOut: { n: 0 }, hidden: { n: 0 }, boxOut: { n: 0 }, crown: 0, first: [.1, .1], settle: 1, facing: .8, frames: 60 };
  const kinds = (s, plan) => judgeShot({ ...calm2, ...s }, plan).map(p => p.kind);
  it('a blow filmed from behind her before the contact (round 01: her face on 0% of the frames; the reference: all of them)', () => {
    const blow = { flow: .6, tilt: 3, peakTilt: 14, lens: .1, size: .46, peak: 1.2, facing: -.76 };
    assert.deepEqual(kinds({ ...blow, before: 0, over: .6 }, { kind: 'blow', contact: 17.6 }), ['face-away']);
    assert.deepEqual(kinds({ ...blow, facing: .2, before: .7, over: 1.4 }, { kind: 'blow', contact: 17.6, over: true }), []);
    assert.deepEqual(kinds({ ...blow, facing: .2, before: .7, over: .6 }, { kind: 'blow', contact: 17.6, over: true }), ['blow-low'], 'the lens stays at her waist through the strike (the reference: over her head)');
  });
  it('a sword cut by the frame on the frames it is up (round 01: 0.56 of it for 27 frames; the reference: all of it for 12)', () => {
    const hero = { flow: .05, tilt: 3, peakTilt: 5, lens: .3, size: 1.3, peak: 1.45 };
    assert.deepEqual(kinds({ ...hero, weaponTop: { n: 12, t: 8.1 } }, { kind: 'lowHero', weaponAt: [8.1, 8.5] }), ['weapon-cut']);
    assert.deepEqual(kinds({ ...hero, weaponTop: { n: 0, t: null } }, { kind: 'lowHero', weaponAt: [8.1, 8.5] }), []);
  });
  it('a flash that opens on a back or on a head behind an arm (round 01: flashes B and C)', () => {
    const flash = { flow: .2, tilt: 5, peakTilt: 6, lens: .7, size: 1.8, peak: 1.9, frames: 9 };
    assert.deepEqual(kinds({ ...flash, frame1: { facing: -.31, headSeen: 1 } }, { kind: 'flash' }), ['first-frame']);
    assert.deepEqual(kinds({ ...flash, frame1: { facing: .8, headSeen: .4 } }, { kind: 'flash' }), ['first-frame']);
    assert.deepEqual(kinds({ ...flash, frame1: { facing: .5, headSeen: .8 } }, { kind: 'flash' }), []);
    assert.deepEqual(kinds({ ...flash, frames: 60, frame1: { facing: -.31, headSeen: 1 } }, { kind: 'closeUp', lets: ['tilt', 'size'] }), [], 'a hold may open on a turned head');
  });
  it('a whip-pan cut that lands on an empty field (round 01: no head for 4 frames; the reference: a head 90% of the height)', () => {
    const whip = { flow: .5, tilt: 4, peakTilt: 4, lens: .25, size: .5, peak: .6, first: [3, 3], settle: 12 };
    assert.deepEqual(kinds({ ...whip, headIn2: .02 }, { kind: 'free', whip: true, whipOn: true }), ['whip-empty']);
    assert.deepEqual(kinds({ ...whip, headIn2: .3 }, { kind: 'free', whip: true, whipOn: true }), ['whip-empty'], 'a medium is not a face: the head 30% of the height');
    assert.deepEqual(kinds({ ...whip, headIn2: .66 }, { kind: 'free', whip: true, whipOn: true }), []);
  });
  it('a shot of no kind keeps the size and the lens height its film states', () => {
    const s = { flow: .05, tilt: 0, peakTilt: 0, lens: .9, size: .5, peak: .5 };
    assert.deepEqual(kinds(s, { kind: 'free' }), [], 'a free shot with nothing stated has no limits (round 01)');
    assert.deepEqual(kinds(s, { kind: 'free', size: [.6, .9], lens: [0, .35] }).sort(), ['height', 'size']);
  });
  it('four flashes at one size (round 01: 1.2, 1.1, 1.05, 1.1; the reference: a wide, a close-up, a medium, a close-up)', () => {
    const shot = (name, at, size, kind = 'flash') => ({ name, at, end: at + .3, kind, summary: { ...calm2, flow: .2, tilt: 5, lens: .3, size, peak: size } });
    const alike = judgeFilm([shot('a', 0, 1.2), shot('b', .3, 1.1), shot('c', .6, 1.05), shot('d', .9, 1.1)], { pace: null }).filter(p => p.kind === 'montage');
    assert.equal(alike.length, 3);
    const varied = judgeFilm([shot('a', 0, .5), shot('b', .3, 2.1), shot('c', .6, 1.0), shot('d', .9, 1.8)], { pace: null }).filter(p => p.kind === 'montage');
    assert.deepEqual(varied, []);
  });
  it('"low" is the shin and the knee, not the waist: a film at 0.45 of its figures is eye-level work', () => {
    const shot = (i, lens) => ({ name: `s${i}`, at: i, end: i + 1, kind: 'free', summary: { ...calm2, flow: .1, tilt: i % 2 ? 9 : 0, lens, size: .6, peak: .6 } });
    assert.ok(judgeFilm([0, 1, 2, 3, 4].map(i => shot(i, .45)), { pace: null }).some(p => p.kind === 'eye-level'));
    assert.ok(!judgeFilm([0, 1, 2, 3, 4].map(i => shot(i, i < 2 ? .2 : .9)), { pace: null }).some(p => p.kind === 'eye-level'), 'two of five from the knee: 40%');
  });
  it('each kind\'s limits hold the fault they are for', () => {
    const one = (kind, s, want) => assert.ok(kinds(s, { kind }).includes(want), `${kind}: ${want} (got ${kinds(s, { kind })})`);
    one('lowHero', { flow: .05, tilt: 3, peakTilt: 5, lens: .3, size: .6, peak: .6 }, 'size');            // the reference: 1.1 to 1.55
    one('runAtLens', { flow: .3, tilt: 11, peakTilt: 12, lens: .12, size: .3, peak: .3 }, 'size');        // grows to 0.86-0.91
    one('blow', { flow: .6, tilt: 0, peakTilt: 0, lens: .1, size: .46, peak: 1.2 }, 'tilt');             // 14 degrees unwinding
    one('twoShot', { flow: .045, tilt: 20, peakTilt: 20, lens: .45, size: 1.6, peak: 2.2 }, 'tilt');     // level: 0-3
    one('crowdHold', { flow: .025, tilt: 0, peakTilt: 0, lens: .9, size: .92, peak: .95 }, 'height');    // from above the heads
    one('travel', { flow: .9, tilt: 0, peakTilt: 0, lens: .9, size: .34, peak: .6 }, 'height');          // from the knee
    one('flash', { flow: .2, tilt: 5, peakTilt: 6, lens: .7, size: .3, peak: .3, frames: 9 }, 'size');   // the widest of the four: about 0.5
    assert.ok(paceOf(sequence(0, [1.2, .5, .5, .5, 1.1, 1.3].map((len, i) => ({ len, name: `s${i}` })))).problems.length === 0);
    assert.equal(paceOf(sequence(0, [1.2, .38, .38, .38, 1.1, 1.3, 1.2, 1.2].map((len, i) => ({ len, name: `s${i}` })))).problems.filter(q => /glitch/.test(q.what)).length, 3, 'a "flash" of 11 frames is neither a flash (9) nor a shot (12 and more)');
  });
});

describe('judgeArrow: an archer\'s shot against the reference\'s shot 35', () => {
  // the frames a film would give: a close-up of 37 frames with the release on its 32nd, 53 slow frames, then the pull-out and the hit
  const film = ({ kind = 'archerDraw', releaseAt = 32, drawLen = 37, slow = 53, rate = () => 1 / 15, lost = [], targetAtHit = true } = {}) => {
    const frames = [], rel = 20 + releaseAt * F, cut = 20 + drawLen * F, slowEnd = cut + slow * F, hit = slowEnd + 28 * F;
    for (let i = 0; i < drawLen; i++) frames.push({ t: 20 + i * F, shot: 'draw', kind, i, n: drawLen, arrow: true, target: false, rate: 1 });
    for (let i = 0; i < slow + 26; i++) frames.push({ t: cut + i * F, shot: 'loose', kind: 'arrowSlow', i, n: slow + 26, arrow: !lost.includes(i), target: i > slow + 10, rate: i < slow ? rate(i) : 1 / 4 });
    for (let i = 0; i < 28; i++) frames.push({ t: hit - 2 * F + i * F, shot: 'hit', kind: 'free', i, n: 28, arrow: true, target: targetAtHit, rate: 1 });
    return { a: { name: 'the arrow', release: rel, slow: [cut, slowEnd], hit, target: [0, 0, 0] }, frames };
  };
  const kindsOf = o => { const { a, frames } = film(o); return judgeArrow(a, frames).map(p => p.kind); };
  it('passes the reference\'s numbers: 10 frames held, the cut 5 after the release, 53 frames at 1/18 to 1/12, the target struck on screen', () => {
    assert.deepEqual(kindsOf({ rate: i => (1 / 18) * 1.5 ** (i / 53) }), []);
  });
  it('the release must be inside the close-up, after the hold and before the cut', () => {
    assert.deepEqual(kindsOf({ kind: 'free' }), ['release'], 'released in a wide: nobody sees the string leave the fingers');
    assert.deepEqual(kindsOf({ releaseAt: 3 }), ['release'], 'no hold at full draw');
    assert.deepEqual(kindsOf({ releaseAt: 36 }), ['release'], 'cut on the release frame: the arrow is never seen to go');
  });
  it('the arrow stays in the picture through the slow motion', () => { assert.deepEqual(kindsOf({ lost: [40, 41, 42, 43] }), ['arrow-out']); });
  it('slow motion is 11 to 20 times slower, for 30 frames at least', () => {
    assert.deepEqual(kindsOf({ rate: () => 1 / 4 }), ['slow-rate'], 'a quarter speed is not the reference\'s slow motion');
    assert.deepEqual(kindsOf({ rate: () => 1 / 40 }), ['slow-rate'], 'nor is a freeze');
    assert.deepEqual(kindsOf({ slow: 12 }), ['slow-rate']);
  });
  it('what it was shot at is in the picture when it arrives', () => { assert.deepEqual(kindsOf({ targetAtHit: false }), ['target-out']); });
});

describe('auditCamera: round 02\'s measures on a drawn film', () => {
  const camera = new T.PerspectiveCamera(40, 16 / 9, .05, 500);
  const run = (cams, shots, plan, extra = {}) => auditCamera({ render: t => { const c = cams[shots.findLast(s => t >= s.at).name](t); camera.position.copy(c.pos); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); }, camera, shots, plan, pace: null, ...extra });
  const of = (r, shot, kind) => r.problems.filter(p => p.shot === shot && p.kind === kind).length;
  it('a raised sword cut by the frame on the frames a plan names (weaponAt), and one kept whole', async () => {
    const f = figure({ hand: [.3, 2.1, 0], blade: 1.4 });
    const cams = { cut: pushIn(() => frameFor(f, { ...shotKind('lowHero'), weapon: .5 }), { from: 0, rate: .08 }), kept: pushIn(() => frameFor(f, { ...shotKind('lowHero'), size: 1.0, weapon: 1, fov: 60, margin: .06 }), { from: 1, rate: .03 }) };
    const r = await run(cams, [{ name: 'cut', at: 0, end: 1 }, { name: 'kept', at: 1, end: 2 }], { cut: { kind: 'lowHero', subject: f, weaponAt: [.2, .6] }, kept: { kind: 'lowHero', subject: f, weaponAt: [1.2, 1.6] } });
    assert.equal(of(r, 'cut', 'weapon-cut'), 1, 'half a sword through the 12 frames it is up (round 01\'s shot 4)');
    assert.equal(of(r, 'kept', 'weapon-cut'), 0);
    const s = r.shots.find(x => x.name === 'cut').summary; assert.ok(s.weaponTop.n >= 12 && s.weaponOut.n === 0, `${s.weaponTop.n} frames under 0.95 of the sword, none under a third: only the new rule sees it`);
  });
  it('a two-shot that ends with the face the focus left wider than the sharp one, and one that ends on the sharp face', async () => {
    const sharp = figure({ at: [.9, 0, 0] }), soft = figure({ at: [-.5, 0, -1.6] }); // she is nearer the lens (in front of -z-facing figures)
    const cams = { both: pushIn(() => frameFor([soft, sharp], { ...shotKind('twoShot'), size: 1.3 }), { from: 0, rate: .09 }), his: pushIn(() => frameFor(sharp, { ...shotKind('twoShot'), size: 1.4, x: .3 }), { from: 1, rate: .09 }) };
    const r = await run(cams, [{ name: 'both', at: 0, end: 1 }, { name: 'his', at: 1, end: 2 }], { both: { kind: 'twoShot', subject: sharp, soft }, his: { kind: 'twoShot', subject: sharp, soft } }, { cast: [sharp, soft] });
    assert.equal(of(r, 'both', 'soft-larger'), 1, 'round 01\'s shot 1: the soft face 28% of the width, the sharp one 16%');
    assert.equal(of(r, 'his', 'soft-larger'), 0);
  });
  it('an arrow that leaves the picture in its slow motion, a rate that is not slow motion, a target out of the picture at the hit', async () => {
    const f = figure(), cams = { a: pushIn(() => frameFor(f, { size: .62, height: 'chest' }), { from: 0, rate: .055 }) }, shots = [{ name: 'a', at: 0, end: 2 }], plan = { a: { kind: 'arrowSlow', subject: f } };
    const good = { name: 'the arrow', pos: () => new T.Vector3(.4, 1.5, -.5), slow: [0, 1.8], rate: () => 1 / 15, target: new T.Vector3(.5, 1.3, 0), hit: 1.9 };
    assert.deepEqual((await run(cams, shots, plan, { arrows: [good] })).problems.filter(p => /arrow|slow|target/.test(p.kind)), []);
    const kinds = async a => (await run(cams, shots, plan, { arrows: [{ ...good, ...a }] })).problems.map(p => p.kind);
    assert.ok((await kinds({ pos: t => new T.Vector3(.4 + 30 * Math.max(0, t - 1), 1.5, -.5) })).includes('arrow-out'), 'it flies out of the side of the frame');
    assert.ok((await kinds({ rate: () => 1 / 3 })).includes('slow-rate'));
    assert.ok((await kinds({ target: new T.Vector3(40, 1.3, 0) })).includes('target-out'));
  });
});
