// Which face the lens focuses on (src/cinema/cineFocus.js; the look rig's `shots`, cineLook.js): the subject's eyes, unless another
// head covers them. The numbers are episode 2 clip 4's `bors2` at 9.0 s as the render drew it (B-49).
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { FACE_DETAIL_BLUR, faceCovered, faceFocus, focusDepth, focusLens, headCovering, lensBlur, subjectFocus } from '../src/cinema/cineFocus.js';
import { rackFocus } from '../src/cinema/cineShots.js';
import { apertureRadius, blurDiameterPx } from '../src/cinema/cineLens.js';

const P = (x, y, z) => ({ x, y, z });
const cam = P(4486.81, 5.83, 52.53), haldorFace = P(4488.46, 5.86, 50.57);
const bors = { at: P(4487.84, 5.59 + .318, 50.97), r: .318, ref: 'bors' };

test('bors2 as rendered: Bors\'s head is between the lens and Haldor\'s face, so the picture shows Bors', () => {
  assert.equal(headCovering(cam, haldorFace, [bors])?.ref, 'bors');
});

test('the same two heads with the lens moved round (13 degrees of Bors off the axis): Haldor\'s eyes are the focus', () => {
  const round = P(4487.70, 5.83, 53.05);
  assert.equal(headCovering(round, haldorFace, [bors]), null);
});

test('a head beside the line, behind the subject, behind the lens or farther than the eyes covers nothing', () => {
  const side = { at: P(4487.0, 6.0, 51.9), r: .3 }, behind = { at: P(4489.4, 5.9, 49.4), r: .3 }, back = { at: P(4486.5, 5.9, 54), r: .3 };
  assert.equal(headCovering(cam, haldorFace, [side]), null);
  assert.equal(headCovering(cam, haldorFace, [behind]), null);
  assert.equal(headCovering(cam, haldorFace, [back]), null);
  assert.equal(headCovering(cam, haldorFace, []), null);
});

test('of two heads in line the nearer to the lens is the face shown', () => {
  const far = { at: P(4487.7, 5.9, 51.2), r: .3, ref: 'far' }, near = { at: P(4487.3, 5.9, 51.9), r: .3, ref: 'near' };
  assert.equal(headCovering(cam, haldorFace, [far, near])?.ref, 'near');
});

const camera = new PerspectiveCamera(34, 16 / 9, .1, 100);
camera.position.set(0, .33, 0);
camera.updateMatrixWorld();
const figure = (x, z, yaw = Math.PI) => {
  const actor = new Group();
  actor.head = new Group();
  actor.face = {};
  actor.add(actor.head);
  actor.position.set(x, 0, z);
  actor.head.rotation.y = yaw;
  actor.updateMatrixWorld();
  return actor;
};
const blur = (z, lens) => blurDiameterPx(z, lens.focus, apertureRadius(camera.fov, lens.fstop), camera.projectionMatrix.elements[5], 1080);

test('focus uses camera depth for an off-axis face', () => {
  const face = new Vector3(.7, .3, -1.5);
  assert.equal(focusDepth(camera, face), 1.5);
  assert.ok(face.distanceTo(camera.position) > 1.65);
});

test('a close-up focused at the old head centre keeps the intended face sharp through its turn', () => {
  const actor = figure(.3, -1.45, Math.PI - .48);
  const old = { fstop: .32, focus: 1.45, focusTargets: [actor.head.localToWorld(new Vector3(0, .12, 0))] };
  const lens = subjectFocus(camera, old, [actor], { farBlur: 20 });
  const [face] = lens.subjects;
  assert.equal(face.actor, actor);
  assert.equal(lens.focus, face.depth);
  assert.ok(blur(face.depth, old) > 8);
  assert.ok(Math.max(blur(face.near, lens), blur(face.far, lens)) <= FACE_DETAIL_BLUR + 1e-12);
  assert.ok(lens.fstop > old.fstop);
  assert.ok(lens.backgroundBlur.start >= face.far);
  assert.ok(blur(4, lens) > 4);
});

test('a two-shot holds both displayed faces sharp and ignores a head outside the frame', () => {
  const a = figure(-.32, -1.5), b = figure(.5, -2.1), off = figure(3, -.8);
  const lens = subjectFocus(camera, { fstop: .6, focus: .8, focusTargets: [a, b, off] }, [a, b, off]);
  assert.deepEqual(lens.subjects.map(s => s.actor), [a, b]);
  assert.ok(lens.focus > lens.subjects[0].depth && lens.focus < lens.subjects[1].depth);
  for (const s of lens.subjects) assert.ok(Math.max(blur(s.near, lens), blur(s.far, lens)) <= FACE_DETAIL_BLUR + 1e-12);
});

test('a focus mark on a prop stays where it was authored', () => {
  const lens = { fstop: .5, focus: 2, focusTargets: [new Vector3(0, -.4, -2)] };
  assert.equal(subjectFocus(camera, lens, [figure(0, -2)]), lens);
});

// ---- B-54, the face rule for every lens (cineFocus.js focusLens): a lens written as a bare distance, a rack's ends.
const faceSoftness = (lens, actor) => { const d = faceFocus(camera, actor); return Math.max(lensBlur(camera, lens, d.near), lensBlur(camera, lens, d.far)); };

test('a lens given only a distance, behind the face and wide open, is moved onto the face a viewer reads', () => {
  const actor = figure(.1, -1.5), lens = { fstop: .5, focus: 1.9 };   // (clip 11's sharpOn: the distance to a point in the head)
  assert.ok(faceSoftness(lens, actor) > 8, 'the face is soft under the lens as written');
  const out = focusLens(camera, lens, [actor]);
  assert.equal(out.guard?.actor, actor);
  assert.ok(out.guard.weight > .999);
  assert.ok(faceSoftness(out, actor) <= FACE_DETAIL_BLUR + 1e-9, `the face is blurred ${faceSoftness(out, actor).toFixed(2)} px`);
});

test('a lens that holds a read face sharp, a face turned away, and a shot whose focus is meant elsewhere are left alone', () => {
  const actor = figure(.1, -1.5), sharp = { fstop: 4, focus: focusDepth(camera, faceFocus(camera, actor).point) };
  assert.equal(focusLens(camera, sharp, [actor]), sharp);
  const away = figure(.1, -1.5, 0), soft = { fstop: .5, focus: 1.9 };
  assert.equal(focusLens(camera, soft, [away]), soft);
  const object = { fstop: .5, focus: 1.9, focusIntent: 'object' };
  assert.equal(focusLens(camera, object, [actor]), object);
});

test('the guard comes in smoothly as a face turns to the lens: no jump of the focus from one frame to the next', () => {
  let last = null, biggest = 0;
  for (let k = 0; k <= 60; k++) {
    const actor = figure(.1, -1.5, Math.PI - 1.6 + 1.6 * k / 60), out = focusLens(camera, { fstop: .5, focus: 1.9 }, [actor]);
    if (last !== null) biggest = Math.max(biggest, Math.abs(1 / out.focus - 1 / last));
    last = out.focus;
  }
  const whole = Math.abs(1 / last - 1 / 1.9);
  assert.ok(whole > .1, 'the focus moved onto the face');
  assert.ok(biggest < whole / 6, `a step of ${biggest.toFixed(3)} dioptres of ${whole.toFixed(3)}`);
});

test('a rack focus holds the face it starts on and the face it ends on sharp, and pulls without a jump', () => {
  const a = figure(-.3, -1.2), b = figure(.35, -2.6), F = 1 / 30;
  const cam = rackFocus(() => ({ pos: new Vector3(0, .33, 0), look: new Vector3(0, .33, -1), fov: 34 }), { from: () => a.head.localToWorld(new Vector3(0, .12, 0)), to: () => b.head.localToWorld(new Vector3(0, .12, 0)), at: 1, frames: 12, fstop: .7 });
  const lensAt = t => { const l = cam(t).lens; return focusLens(camera, { fstop: l.fstop, focus: l.focus, focusIntent: l.focusIntent, rack: l.rack }, [a, b]); };
  assert.ok(faceSoftness(lensAt(.5), a) <= FACE_DETAIL_BLUR + 1e-9, 'the first face is sharp before the pull');
  assert.ok(faceSoftness(lensAt(2), b) <= FACE_DETAIL_BLUR + 1e-9, 'the second face is sharp after it');
  const steps = [];
  for (let t = .5; t <= 2; t += F) steps.push(Math.abs(1 / lensAt(t + F).focus - 1 / lensAt(t).focus));
  const whole = Math.abs(1 / lensAt(2).focus - 1 / lensAt(.5).focus);
  assert.ok(Math.max(...steps) < whole / 4, `a frame's step of ${Math.max(...steps).toFixed(3)} dioptres of ${whole.toFixed(3)}`);
});

test('a lens named on the back of a head (over the shoulder) holds the face that looks at the lens sharp', () => {
  const near = figure(-.15, -1.1, 0), far = figure(.25, -3.4);   // (near: his back to the lens; far: facing it)
  const lens = subjectFocus(camera, { fstop: .6, focus: 1, focusTargets: [near] }, [near, far]);
  assert.ok(faceSoftness(lens, far) > 8, 'the face is soft when the lens holds only the back of the head');
  const out = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [near] }, [near, far]);
  assert.equal(out.guard?.actor, far);
  assert.ok(faceSoftness(out, far) <= FACE_DETAIL_BLUR + 1e-9, `the face is blurred ${faceSoftness(out, far).toFixed(2)} px`);
  const profile = figure(-.15, -1.1, -Math.PI / 2), kept = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [profile] }, [profile, far]);
  assert.equal(kept.guard, undefined, 'a named face in profile is a face shown: its lens is kept');
});

test('a named head half turned away holds both faces; a named face too small to read gives the focus to the face that is read', () => {
  const reader = figure(.25, -1.6), half = figure(-.2, -3.4, -1.25), small = figure(-.3, -25);   // (half turned: facing -0.33; small: 35 px)
  const both = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [half] }, [half, reader]);
  assert.ok(faceSoftness(both, reader) <= 3 && faceSoftness(both, half) <= 3, `half turned: the reader ${faceSoftness(both, reader).toFixed(1)} px, the named ${faceSoftness(both, half).toFixed(1)} px`);
  const far = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [small] }, [small, reader]);
  assert.ok(faceSoftness(far, reader) <= FACE_DETAIL_BLUR + 1e-9, `a 35 px named face is not one a viewer reads: the reader ${faceSoftness(far, reader).toFixed(1)} px`);
  const back = figure(-.2, -3.4, -1.0), out = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [back] }, [back, reader]);
  assert.ok(faceSoftness(out, reader) <= FACE_DETAIL_BLUR + 1e-9, 'the back of the head (facing -0.54) is let go: the reader is the focus');
  assert.ok(out.fstop < 1.5, `and the lens opens again (f/${out.fstop.toFixed(2)})`);
});

test('as a named head turns from profile to the back of the head, the focus goes to the face behind it without a jump', () => {
  const reader = figure(.25, -1.6), F = [], N = [];
  for (let k = 0; k <= 80; k++) {
    const named = figure(-.2, -3.4, -1.6 + .8 * k / 80), out = focusLens(camera, { fstop: .6, focus: 1, focusTargets: [named] }, [named, reader]);
    F.push(1 / out.focus); N.push(1 / out.fstop);
  }
  const step = a => Math.max(...a.slice(1).map((v, i) => Math.abs(v - a[i]))), range = a => Math.max(...a) - Math.min(...a);
  assert.ok(range(F) > .2, 'the focus moved');
  assert.ok(step(F) < range(F) / 5, `a step of ${step(F).toFixed(3)} dioptres of ${range(F).toFixed(3)}`);
  assert.ok(step(N) < range(N) / 5, `a step of ${step(N).toFixed(3)} in aperture of ${range(N).toFixed(3)}`);
});

// (episode 2 clip 20 `storm`: the lens named on the back of Haldor's head; Corin's face, turned to the lens, was behind Haldor's shoulder)
const shoulder = x => { const o = new Group(), m = new Mesh(new BoxGeometry(.5, .6, .3)); m.position.y = 1; o.add(m); o.position.set(x, -.7, -2.2); o.updateMatrixWorld(true); return o; };

test('a face behind another figure is no face the viewer reads: the guard leaves the lens on the named head', () => {
  const near = figure(-.15, -1.1, 0), far = figure(.25, -3.4), named = { fstop: .6, focus: 1, focusTargets: [near] };
  const open = focusLens(camera, named, [near, far, shoulder(-1.2)]);
  assert.equal(open.guard?.actor, far, 'in the clear, the face that looks at the lens is held');
  assert.equal(faceCovered(camera, far, [near, far, shoulder(.16)]), 1, 'a shoulder across the line to the face covers all of it');
  const hidden = focusLens(camera, named, [near, far, shoulder(.16)]);
  assert.ok(!(hidden.guard?.weight > 0), 'behind the shoulder it is not pulled to');
  assert.ok(Math.abs(hidden.focus - subjectFocus(camera, named, [near, far]).focus) < 1e-9, 'the lens stays as the shot named it');
});

// (the shoulder 0.03 m a frame at 2.2 m, a man walking past at 0.9 m/s: the face comes out from behind it in about 6 frames, and
// the pull cannot be slower than that without the lens keeping a memory of earlier frames, which a frame drawn alone has not)
test('as a figure slides across the face, the focus moves to it and back over the frames the face takes to come out', () => {
  const near = figure(-.15, -1.1, 0), far = figure(.25, -3.4), F = [];
  for (let k = 0; k <= 90; k++) F.push(1 / focusLens(camera, { fstop: .6, focus: 1, focusTargets: [near] }, [near, far, shoulder(-1.2 + 2.7 * k / 90)]).focus);
  const steps = F.slice(1).map((v, i) => Math.abs(v - F[i])), step = Math.max(...steps), range = Math.max(...F) - Math.min(...F);
  assert.ok(range > .2, 'the focus moved');
  assert.ok(step < range / 3, `a step of ${step.toFixed(3)} dioptres of ${range.toFixed(3)}`);
  assert.ok(steps.filter(s => s > range / 50).length >= 8, 'each pull (there and back) spread over 4 frames or more');
});

test('two faces near the focus are both held, and as one walks past the other the focus does not jump from face to face', () => {
  const back = figure(-.15, -1.1, 0), other = figure(.5, -6.8), F = [];
  const both = (z) => { const one = figure(-.4, z); return [one, focusLens(camera, { fstop: .6, focus: 1, focusTargets: [back] }, [back, one, other])]; };
  const [one, lens] = both(-5.5);
  assert.ok(faceSoftness(lens, one) <= 3 && faceSoftness(lens, other) <= 3, `both sharp: ${faceSoftness(lens, one).toFixed(1)} and ${faceSoftness(lens, other).toFixed(1)} px`);
  for (let k = 0; k <= 60; k++) F.push(1 / both(-5 - 3 * k / 60)[1].focus);
  const step = Math.max(...F.slice(1).map((v, i) => Math.abs(v - F[i]))), range = Math.max(...F) - Math.min(...F);
  assert.ok(step < Math.max(range / 6, .01), `a step of ${step.toFixed(3)} dioptres of ${range.toFixed(3)}`);
});
