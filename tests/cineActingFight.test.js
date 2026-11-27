// The body actions of a fight (src/cinema/cineActing.js, round 07; film/guides/BODY_ACTING.md "A cut is not a point"):
// what a viewer who pauses the film would measure on a swing, a run of blows, a dodge, a kick and a man going down.
// The expected numbers are read off two reference fights at 30 fps, by a critic, frame by frame
// (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md; HR = herobrine-revenge 1:55-2:20,
// HS = herobrine-vs-steve 1:00-1:15), or are a hand calculation written in the test:
//   a cut (section 6.2 F0, eleven cuts on native frames): the MIDDLE third of the blade meets (0.25-0.7 of its length),
//     moving edge-first after a sweep of 45-150 degrees in the two frames before; on a body it carries on 90-180 degrees
//   a swing (section 1.4, seven blows): the trunk turns 60-120 degrees; the front foot lands on the strike frame or one
//     before; the free arm goes the other way
//   an exchange blow (F1): wind-up 2-4 frames, strike 2-3, no hold; contacts 4-16 frames apart (1.7)
//   a dodge (1.3, 2.3: nine of them): starts on or before the strike's first frame; the body 0.2-0.5 H off the blade's path
//   going down (1.2): 4 of 4 men a blade reached are down within 3-14 frames where they stood, none in the air
//   a kick (1.5, HR 2:19.100-.267): chamber 3 frames, the leg straight in 1, the sole on her for 2
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';

const FPS = 30, F = 1 / FPS, DEG = 180 / Math.PI, V = () => new THREE.Vector3();
const figure = (o = {}) => {
  const { leg = .75, torso = .75, arm = .75, wide = .5, scale = 1, hand = 'R' } = o;
  const f = makeFigure({ name: o.name ?? 'fig', scale,
    leg: { size: [.24, leg, .24], gap: wide / 2 - .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [wide, torso, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, arm, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  const blade = new THREE.Group(), tip = new THREE.Object3D(); tip.position.y = 1; blade.add(tip); f['hand' + hand].add(blade);
  const steel = new THREE.Mesh(new THREE.BoxGeometry(.03, .86, .08), new THREE.MeshBasicMaterial()); steel.position.y = .57; blade.add(steel);
  f.props.weapon = blade; f.props.tip = tip; f.userData.legLen = leg;
  return f;
};
const put = (fig, pose, mark = { x: 0, z: 0, yaw: 0, y: 0 }) => { const r = A.resolve(fig, mark, pose); poseFigure(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); return r; };
const heightOf = fig => fig.height * (fig.baseScale ?? 1);
const bladeOf = fig => { const w = fig.props.weapon; return [w.localToWorld(V().set(0, 0, 0)), w.localToWorld(V().set(0, fig.props.tip.position.y, 0))]; };
/** A pose from a list of keys [{ f, pose }] at frame f (what a phrase of key poses does, smoothed). */
const keyed = (fig, keys, f) => { let a = keys[0], b = keys[0]; if (f <= keys[0].f) a = b = keys[0]; else if (f >= keys.at(-1).f) a = b = keys.at(-1); else for (let i = 1; i < keys.length; i++) if (f < keys[i].f) { a = keys[i - 1]; b = keys[i]; break; } const k = a === b ? 0 : (f - a.f) / (b.f - a.f); return A.blendPose(a.pose, b.pose, k * k * (3 - 2 * k), fig); };
const marked = (M, f) => { let a = M[0], b = M[0]; if (f <= M[0].f) a = b = M[0]; else if (f >= M.at(-1).f) a = b = M.at(-1); else for (let i = 1; i < M.length; i++) if (f < M[i].f) { a = M[i - 1]; b = M[i]; break; } const k = a === b ? 0 : (f - a.f) / (b.f - a.f); return { x: a.side + (b.side - a.side) * k, z: a.back + (b.back - a.back) * k, yaw: a.turn + (b.turn - a.turn) * k, y: 0 }; };
/** How near a point comes to the chest, hips and head of a posed figure (m; under 0: inside), boxes as the figure is built. */
const BODY = [['chest', [.25, .375, .15], .375], ['hips', [.25, .2, .15], -.1], ['head', [.25, .3125, .25], .3125]];
const nearBody = (fig, p) => { let best = Infinity; for (const [name, half, cy] of BODY) { const q = fig[name].worldToLocal(p.clone()), dx = Math.abs(q.x) - half[0], dy = Math.abs(q.y - cy) - half[1], dz = Math.abs(q.z) - half[2]; best = Math.min(best, dx <= 0 && dy <= 0 && dz <= 0 ? Math.max(dx, dy, dz) : Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0))); } return best; };

test('TEMPO: an exchange blow is 3 frames of wind-up, 3 of strike and no hold; the showcase beat is the trailer\'s (9, 5, 3, 12, 8)', () => {
  assert.deepEqual(A.TEMPO.exchange, { anticipation: 3, top: 0, strike: 3, hold: 0, settle: 0 }, 'HR 1:57.233-.400 and 1:58.133-.300: 3 + 3, no hold');
  assert.equal(A.TEMPO.showcase, A.TIMING); assert.deepEqual(A.TIMING, { anticipation: 9, top: 5, strike: 3, hold: 12, settle: 8 }, 'the older beat is untouched');
  assert.throws(() => A.act(figure(), { beats: [{ at: 1, tempo: 'waltz', wind: A.POSES.ready, hit: A.POSES.lunge }] }), /no tempo/);
});

test('a swing in every plane: the trunk turns 60-120 degrees, the step lands with the blow, the free arm goes the other way', () => {
  const fig = figure(), H = heightOf(fig);
  for (const plane of Object.keys(A.SWING_PLANES)) {
    const sw = A.swing(fig, { plane }), AT = 2, perf = A.act(fig, { base: A.POSES.ready, beats: [sw.beat(AT, { hold: 8, settle: 6 })], leads: A.SWING_LEAD });
    const at = n => { put(fig, perf(AT + n * F)); return { twist: fig.torso.rotation.y, low: A.lowestOf(fig), sole: A.soleOf(fig, 'R'), handL: fig.handL.getWorldPosition(V()), handR: fig.handR.getWorldPosition(V()) }; };
    const w = at(-sw.frames.strike), m1 = at(-1), c = at(0), far = at(sw.frames.through), turn = Math.abs(far.twist - w.twist) * DEG;
    assert.ok(turn >= 60 && turn <= 120, `${plane}: the trunk turns ${turn.toFixed(0)} degrees from the wind-up to the far side (the references: 60-120)`);
    // the sword-side foot: 0.4 of the body's height ahead of where it stood, down on the strike frame, still travelling or in the air a frame before
    assert.ok(c.low < .02 && c.low > -.05, `${plane}: the lowest corner of his boots is ${(c.low * 100).toFixed(1)} cm from the ground on the strike frame`);
    assert.ok(w.sole.z - c.sole.z > .25 * H, `${plane}: the front foot has stepped ${((w.sole.z - c.sole.z) / H).toFixed(2)} H (the references: 0.3-0.5)`);
    assert.ok(m1.sole.distanceTo(c.sole) > .02 || c.sole.distanceTo(at(1).sole) < .02, `${plane}: the foot lands on the strike frame or one before`);
    assert.ok(c.sole.distanceTo(at(2).sole) < .03, `${plane}: once down the foot stays (${(c.sole.distanceTo(at(2).sole) * 100).toFixed(1)} cm in the next two frames)`);
    const free = c.handL.clone().sub(w.handL).normalize().dot(c.handR.clone().sub(w.handR).normalize());
    assert.ok(free < 0, `${plane}: through the strike the free hand goes against the sword hand (${free.toFixed(2)})`);
  }
});

test('A CUT IS NOT A POINT: the middle of the blade meets, edge-first after a sweep of 45 degrees and more, and goes on 90 degrees past', () => {
  const fig = figure(), H = heightOf(fig), len = A.heldLength(fig);
  for (const plane of Object.keys(A.SWING_PLANES)) {
    const sw = A.swing(fig, { plane }), AT = 2, perf = A.act(fig, { base: A.POSES.ready, beats: [sw.beat(AT, { hold: 8, settle: 6 })], leads: A.SWING_LEAD });
    const at = n => { put(fig, perf(AT + n * F)); const [g, t] = bladeOf(fig); return { g, t, mid: g.clone().lerp(t, .5), dir: t.clone().sub(g).normalize(), arm: A.armOf(fig, 'R') }; };
    const m2 = at(-2), q = at(-.25), c = at(0), p4 = at(4);
    // where it meets: half the blade from the fist (a hand calculation: len / 2), at the plane's height, and the point beyond it
    const meet = new THREE.Vector3(sw.meet[0], sw.meet[1], -sw.meet[2]);
    assert.ok(meet.distanceTo(c.mid) < .03, `${plane}: swing().meet is the middle of the blade on the contact frame (${(meet.distanceTo(c.mid) * 100).toFixed(1)} cm off)`);
    assert.ok(Math.abs(c.g.distanceTo(meet) - len / 2) < .02, `${plane}: what it meets is ${c.g.distanceTo(meet).toFixed(2)} m from the fist: half of a blade ${len.toFixed(2)} m long`);
    assert.ok(Math.abs(sw.meet[1] - sw.tall * H) < .06, `${plane}: the middle of the blade meets at ${(sw.meet[1] / H).toFixed(2)} of his height (asked: ${sw.tall})`);
    assert.ok(c.t.distanceTo(meet) > .3 * len && c.t.distanceTo(meet) < .7 * len, `${plane}: the point is ${(c.t.distanceTo(meet) / len).toFixed(2)} of a blade beyond what it meets (the references: 0.3-0.6)`);
    // how it arrives: the middle of the blade travels across the blade's own length (edge-first), not along it (point-first)
    const travel = c.mid.clone().sub(q.mid), e = travel.angleTo(c.dir) * DEG, edge = Math.min(e, 180 - e), sweep = m2.dir.angleTo(c.dir) * DEG;
    assert.ok(edge >= 60, `${plane}: on the contact frame the blade travels ${edge.toFixed(0)} degrees off its own axis (a cut: 60-90; a thrust: under 15)`);
    assert.ok(sweep >= 45 && sweep <= 150, `${plane}: the blade sweeps ${sweep.toFixed(0)} degrees in the two frames before the contact (the references: 45-150)`);
    // a long cut: the arm straight, the blade in its line (the references' c04, c06, c08, c11: 5-15 degrees, 0-15)
    assert.ok(c.arm.elbow < 20 && c.arm.line < 10, `${plane}: at the contact the elbow is ${c.arm.elbow.toFixed(0)} degrees and the blade ${c.arm.line.toFixed(0)} off the forearm`);
    // on through: 90 degrees or more further round 4 frames later, never held where it met
    assert.ok(c.dir.angleTo(p4.dir) * DEG >= 90, `${plane}: 4 frames after the contact the blade has gone on ${(c.dir.angleTo(p4.dir) * DEG).toFixed(0)} degrees (the references: 90-180)`);
    assert.ok(p4.t.y > .05 && p4.g.y > .05, `${plane}: the far side keeps the blade out of the ground (point at ${p4.t.y.toFixed(2)} m)`);
  }
});

test('a point stays a point: the older calls hold a blade in the arm\'s line on a straight arm, as the notes of 2026-11-26 say', () => {
  const fig = figure();
  for (const [name, pose] of [['pointArm', A.pointArm(fig, A.POSES.heroStand, [.2, 1, .1])], ['thrustArm', A.thrustArm(fig, A.POSES.lunge, [.05, .62, 9])], ['the lunge of the library', A.posesFor(fig).lunge]]) {
    put(fig, pose); const arm = A.armOf(fig, 'R');
    assert.ok(arm.elbow < 15 && arm.line < 5, `${name}: the elbow ${arm.elbow.toFixed(0)} degrees, the blade ${arm.line.toFixed(0)} off the forearm (a point: straight, in line)`);
  }
});

test('a close cut: the elbow bent 45-70, the blade laid across 30-75 degrees off the forearm, its middle on the line between the two', () => {
  const fig = figure(), len = A.heldLength(fig);
  for (const plane of ['diagonalR', 'level']) {
    const sw = A.swing(fig, { plane, close: true }); put(fig, sw.hit);
    const arm = A.armOf(fig, 'R'), [g, t] = bladeOf(fig), dir = t.clone().sub(g).normalize(), line = dir.angleTo(new THREE.Vector3(0, 0, -1)) * DEG;
    assert.ok(arm.elbow >= 45 && arm.elbow <= 70, `${plane}: the elbow is bent ${arm.elbow.toFixed(0)} degrees (the references' c02, c12: 45-70)`);
    assert.ok(arm.line >= 30 && arm.line <= 75, `${plane}: the blade is ${arm.line.toFixed(0)} degrees off the forearm (the references: 30-60, read to 15 degrees)`);
    assert.ok(line >= 40 && line <= 90, `${plane}: the blade lies ${line.toFixed(0)} degrees across the line to the other man (the references' close cuts: c12 80-90, c01 and c09 60-80; a long cut is 10-30)`);
    assert.ok(Math.abs(sw.meet[0]) < .08, `${plane}: its middle is on the line between the two (${(sw.meet[0] * 100).toFixed(0)} cm to the side)`);
    assert.ok(Math.abs(g.distanceTo(new THREE.Vector3(sw.meet[0], sw.meet[1], -sw.meet[2])) - len / 2) < .02, `${plane}: half a blade from the fist`);
  }
  assert.throws(() => A.swing(fig, { plane: 'backhand', close: true }), /close/);
});

test('reach({ blade: "across" }): the blade a chosen angle off the forearm, toward the side it is laid to', () => {
  const fig = figure(), body = A.POSES.lunge;
  for (const off of [35, 50]) { const pose = { ...body, ...A.reach(fig, body, { toward: [.3, 0, 1], extend: .88, blade: 'across', bladeOff: off, lay: [-1, 0, 0] }) }; put(fig, pose);
    const arm = A.armOf(fig, 'R'); assert.ok(Math.abs(arm.line - off) < 6, `asked ${off} degrees off the forearm, got ${arm.line.toFixed(0)}`); assert.ok(arm.blade.x < -.3, 'laid to his left'); }
  // the older two ways of holding it are as they were: in the arm's line, or a direction
  put(fig, { ...body, ...A.reach(fig, body, { toward: [0, 0, 1], extend: 1, blade: 'arm' }) }); assert.ok(A.armOf(fig, 'R').line < 3);
});

test('chain(): four exchange blows take 28 frames and the weapon hand never stops between them', () => {
  const fig = figure(), sws = ['diagonalR', 'backhand', 'overhead', 'level'].map(plane => A.swing(fig, { plane }));
  const beats = A.chain(sws.map(s => s.beat(0)), { at: 1 }), perf = A.act(fig, { base: A.POSES.ready, beats, leads: A.SWING_LEAD });
  // by hand: each blow is 3 frames of wind-up out of the last one's far side + 3 of strike + its contact frame = 7; the first wind-up starts 6 frames before the first contact
  assert.deepEqual(perf.beats.map(b => Math.round((b.at - 1) * FPS)), [0, 7, 14, 21], 'contacts 7 frames apart (the references: 4-16)');
  const first = perf.beats[0].tA, last = perf.beats.at(-1).at;
  assert.equal(Math.round((last - first) * FPS) + 1, 28, 'from the first frame of the first wind-up to the frame after the last contact');
  let slow = Infinity, was = null; for (let t = first; t <= last + 1e-6; t += F) { put(fig, perf(t)); const p = fig.handR.getWorldPosition(V()); if (was) slow = Math.min(slow, p.distanceTo(was)); was = p; }
  assert.ok(slow >= .02, `the weapon hand's slowest frame in the run is ${(slow * 100).toFixed(1)} cm (no guard between blows: 2 cm a frame at least)`);
  // each contact is its own plane's hit: the blade's middle where that swing says
  perf.beats.forEach((b, i) => { put(fig, perf(b.at)); const [g, t] = bladeOf(fig), m = g.lerp(t, .5), want = new THREE.Vector3(sws[i].meet[0], sws[i].meet[1], -sws[i].meet[2]); assert.ok(m.distanceTo(want) < .06, `blow ${i + 1} (${sws[i].plane}) lands where its swing says (${(m.distanceTo(want) * 100).toFixed(0)} cm off)`); });
});

test('an answer waits for the blow: nothing moves before the contact frame, though a beat\'s hips lead by a frame and a half', () => {
  const fig = figure(), AT = 1, parts = () => [fig.hips, fig.chest, fig.head, fig.handL, fig.handR].map(o => o.getWorldPosition(V()));
  const moved = (perf, n) => { put(fig, perf(AT - 8 * F)); const a = parts(); put(fig, perf(AT + n * F)); const b = parts(); return Math.max(...a.map((p, i) => p.distanceTo(b[i]))); };
  // the fault: an ordinary beat arriving 3 frames after the contact has started by the contact frame, and its hips before that
  const plain = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT + 3 * F, wind: A.POSES.ready, hit: A.POSES.recoil, anticipation: 0, top: 0, strike: 3 }] });
  assert.ok(moved(plain, -1) > .005, `a plain beat has moved ${(moved(plain, -1) * 100).toFixed(1)} cm a frame BEFORE the blow lands: this test has something to find`);
  const answer = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, answer: true, hit: A.POSES.recoil, hold: 8 }] });
  for (const n of [-3, -2, -1, 0]) assert.ok(moved(answer, n) < .002, `an answer has moved ${(moved(answer, n) * 100).toFixed(2)} cm ${-n} frame(s) before the frame after the contact`);
  assert.ok(moved(answer, 2) > .2, `two frames after the contact the struck body has moved ${(moved(answer, 2) * 100).toFixed(0)} cm (HR 1:59.867-.933: the head from full height to the waist's in 2 frames)`);
});

test('a dodge starts no later than the strike and takes the body out of the blade\'s path', () => {
  const fig = figure(), H = heightOf(fig);
  // the threats, as boxes swung through where he stands: a level blade at a height (y), or a blade coming down along the line between the two
  const level = y => f => { const a = f * .5, piv = new THREE.Vector3(.25, y, -1.75); return [.7, .95, 1.2, 1.45, 1.7].map(r => piv.clone().add(new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r))); }; // on its contact frame (f = 0) it is in the place where he stood
  const down = f => { const y = 1.2 * H - (f + 3) * .3 * H; return [-.3, 0, .3].map(z => new THREE.Vector3(0, y, z)); };                                                            // down through his crown to his chest
  const cases = { step: level(.68 * H), lean: level(.74 * H), duck: level(.88 * H), turn: down };
  for (const kind of A.DODGES) {
    const dg = A.dodge(fig, { kind }), threat = cases[kind];
    assert.ok(dg.start <= -3, `${kind}: it starts on frame ${dg.start} (the threat's strike starts at -3; the references: all nine on or before)`);
    put(fig, keyed(fig, dg.keys, dg.start), marked(dg.mark, dg.start)); const p0 = [fig.hips, fig.chest, fig.head].map(o => o.getWorldPosition(V()));
    put(fig, keyed(fig, dg.keys, dg.start + 1), marked(dg.mark, dg.start + 1)); const p1 = [fig.hips, fig.chest, fig.head].map(o => o.getWorldPosition(V()));
    assert.ok(Math.max(...p0.map((p, i) => p.distanceTo(p1[i]))) > .01, `${kind}: the body is moving one frame after it starts`);
    // standing in his guard he is hit ...
    let hit = Infinity; for (let f = -3; f <= 1; f += .5) { put(fig, A.POSES.ready); for (const p of threat(f)) hit = Math.min(hit, nearBody(fig, p)); }
    assert.ok(hit < 0, `${kind}: the threat reaches a man who stands still (${(hit * 100).toFixed(0)} cm): this test has something to find`);
    // ... dodging, every point of the blade is 5 cm clear of his chest, hips and head on every frame of the strike
    let clear = Infinity; for (let f = -3; f <= 1; f += .5) { put(fig, keyed(fig, dg.keys, f), marked(dg.mark, f)); for (const p of threat(f)) clear = Math.min(clear, nearBody(fig, p)); }
    assert.ok(clear >= .05, `${kind}: the blade comes within ${(clear * 100).toFixed(0)} cm of his body during the strike (5 cm clear at least)`);
  }
  // a duck is also a wind-up: the head at about 0.6 of standing (HS 1:09.133), the weapon drawn back level
  const duck = A.dodge(fig, { kind: 'duck' }); put(fig, duck.pose); const low = fig.head.localToWorld(V().set(0, .31, 0)).y / H;
  assert.ok(low > .48 && low < .68, `ducked, the middle of the head is at ${low.toFixed(2)} of his height (HS 1:09.133: about 0.6; standing: 0.85)`);
  assert.throws(() => A.dodge(fig, { kind: 'teleport' }), /no kind/);
});

test('going down where one stands: never in the air, within one body\'s height, flat by the reference\'s frame; nothing moves before the blow', () => {
  const fig = figure(), H = heightOf(fig), AT = 1;
  // frames from the blow to the body flat (or, for `knees`, on its knees): HR 2:00.000-.567 (14), 2:02.400-.533 (4), 1:58.967-1:59.067 (3), 2:14.400-.833 (13), 2:03.967-2:04.200 (7)
  const BY = { fold: 14, knees: 4, side: 3, back: 13, guard: 7 };
  for (const [kind, by] of Object.entries(BY)) {
    const fall = A.collapse(fig, { at: AT, kind, from: A.POSES.ready, mark: { x: 2, z: -1, yaw: .7 }, dir: [.4, 1] });
    put(fig, fall(AT - 5 * F), {}); const before = [fig.hips, fig.head, fig.handR].map(o => o.getWorldPosition(V()));
    put(fig, fall(AT), {}); const onIt = [fig.hips, fig.head, fig.handR].map(o => o.getWorldPosition(V()));
    assert.ok(Math.max(...before.map((p, i) => p.distanceTo(onIt[i]))) < 1e-6, `${kind}: nothing moves before the blow lands`);
    const hips0 = onIt[0]; let far = 0, air = 0, headLow = null, hipLow = null;
    for (let n = 1; n <= 45; n++) {
      put(fig, fall(AT + n * F), {});
      const hips = fig.hips.getWorldPosition(V()), head = fig.head.localToWorld(V().set(0, .31, 0));
      far = Math.max(far, Math.hypot(hips.x - hips0.x, hips.z - hips0.z));
      // "in the air": no part of him within 12 cm of the ground (soles, knees, hips, chest or head)
      const lowest = Math.min(A.lowestOf(fig), ...[fig.hips, fig.chest, fig.head].map(o => o.getWorldPosition(V()).y - .2));
      if (lowest > .12) air++;
      if (headLow === null && head.y < .25 * H) headLow = n;
      if (hipLow === null && hips.y < .75 * .75) hipLow = n; // (kneeling: the hips a thigh's length and a shin's thickness above the ground, about 0.5 m; standing: 0.75)
    }
    assert.equal(air, 0, `${kind}: ${air} frame(s) with nothing of him near the ground (a blade never throws: 0 of 6 in the references)`);
    assert.ok(far < H, `${kind}: his hips travel ${(far / H).toFixed(2)} of his height (under one; the references: at most a slide of about 1 H)`);
    if (kind === 'knees') assert.ok(hipLow !== null && hipLow <= by + 1, `knees: the hips are down on frame ${hipLow} (the reference: 4)`);
    else assert.ok(headLow !== null && headLow <= by + 1, `${kind}: the head is under a quarter of his height on frame ${headLow} (the reference: flat ${by} frames after the blow)`);
    assert.equal(Math.round((fall.flat - AT) * FPS), kind === 'knees' ? 20 : by, `${kind}: fn.flat`);
  }
  // what he holds leaves his hand when he folds, 4 frames after the blow (HR 2:00.033: 4-8 frames after); not when he is knocked over on his guard
  assert.equal(Math.round((A.collapse(fig, { at: AT, kind: 'fold' }).release - AT) * FPS), 4);
  assert.equal(A.collapse(fig, { at: AT, kind: 'guard' }).release, null);
  // knocked over on his guard, a man who was not cut gets up again
  const up = A.collapse(fig, { at: AT, kind: 'guard', rise: { after: 6, knees: 6, feet: 6, into: A.POSES.ready } });
  put(fig, up(up.flat + 2 * F), {}); assert.ok(fig.head.localToWorld(V().set(0, .31, 0)).y < .2 * H, 'flat on his back first');
  put(fig, up(up.rise + 2 * F), {}); assert.ok(fig.head.localToWorld(V().set(0, .31, 0)).y > .7 * H, `after the rise he stands (the middle of his head at ${(fig.head.localToWorld(V().set(0, .31, 0)).y / H).toFixed(2)} of his height)`);
  assert.throws(() => A.collapse(fig, { at: 1, kind: 'fly' }), /no kind/);
});

test('dropPath: what leaves a hand falls to the ground and lies level', () => {
  const from = { pos: new THREE.Vector3(1, 1.1, 2), quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .4) }, path = A.dropPath({ from, at: 2, ground: .5, dir: [1, 0] });
  assert.equal(path(1.99), null, 'still held before it is let go');
  const a = path(2), z = path(2 + 9 * F); // (asked a frame after the 8 it takes)
  assert.ok(a.pos.distanceTo(from.pos) < 1e-6 && !a.lying); assert.ok(z.lying && Math.abs(z.pos.y - .54) < 1e-6 && Math.abs(z.pos.x - 1.35) < 1e-6, 'on the ground 0.35 m on, 8 frames later');
  assert.ok(Math.abs(new THREE.Vector3(0, 1, 0).applyQuaternion(z.quat).y) < 1e-6, 'lying level');
});

test('a kick: chambered 3 frames, the leg straight on the contact frame, the sole on the target, held 2', () => {
  const fig = figure(), H = heightOf(fig);
  for (const air of [false, true]) {
    const k = A.kick(fig, { tall: air ? .62 : .5, air }), f = n => k.keys.find(q => q.name === n).f;
    assert.equal(f('chamber') - f('start'), 3, 'knee to the chest: 3 frames (HR 2:19.100-.167)'); assert.equal(f('out') - f('chamber'), 1, 'the leg straight in 1'); assert.equal(f('on him') - f('out'), 2, 'the sole on the target 2');
    const out = k.keys.find(q => q.name === 'out').pose; put(fig, out, { x: 0, z: 0, yaw: 0, y: out.y ?? 0 });
    const sole = A.soleOf(fig, 'R'), knee = Math.abs(fig.shinR.rotation.x) * DEG;
    assert.ok(knee < 15, `${air ? 'flying' : 'standing'}: the knee is ${knee.toFixed(0)} degrees from straight on the contact frame`);
    assert.ok(Math.abs(sole.y / H - (air ? .62 : .5)) < .05, `the sole is at ${(sole.y / H).toFixed(2)} of his height (asked ${air ? .62 : .5})`);
    // stood `sole.ahead` from the front of a chest, the sole is on it: within 5 cm
    assert.ok(Math.abs(-sole.z - k.sole.ahead) < .05 && Math.abs(sole.y - k.sole.up) < .05, 'kick().sole says where the sole is');
    put(fig, k.keys.find(q => q.name === 'chamber').pose, { x: 0, z: 0, yaw: 0, y: 0 }); assert.ok(Math.abs(fig.shinR.rotation.x) * DEG > 90, 'chambered: the knee folded past a right angle');
  }
});

test('the deep lunge: the head at 0.5-0.6 of standing, lower and wider than the lunge, nothing under the ground', () => {
  const fig = figure(), H = heightOf(fig), head = () => fig.head.localToWorld(V().set(0, .31, 0)).y / H; // the middle of the head as a share of the standing height (standing: 0.85)
  put(fig, A.POSES.lunge); const lunge = A.measure(fig), hl = head();
  put(fig, A.POSES.deepLunge); const deep = A.measure(fig), hd = head();
  assert.ok(hd >= .48 && hd <= .62, `the head is at ${hd.toFixed(2)} of his height (HR 2:02.533: about 0.5; 1:57.400)`);
  assert.ok(hd < hl - .06 && deep.stance > lunge.stance, `lower (${hd.toFixed(2)} against ${hl.toFixed(2)}) and wider (${deep.stance.toFixed(2)} against ${lunge.stance.toFixed(2)} of the height) than the lunge`);
  assert.ok(deep.sunk <= .05, `nothing under the ground (${deep.sunk.toFixed(3)} m)`);
});

test('a left-hander swings and dodges in a mirror', () => {
  const fig = figure({ hand: 'L' }), sw = A.swing(fig, { plane: 'diagonalR' }); assert.equal(sw.hand, 'L');
  put(fig, sw.hit); const [g, t] = bladeOf(fig), m = g.lerp(t, .5), want = new THREE.Vector3(sw.meet[0], sw.meet[1], -sw.meet[2]);
  assert.ok(m.distanceTo(want) < .03 && sw.meet[0] < 0, 'the blade in the left hand meets on the left of the line, where swing().meet says');
  assert.equal(A.dodge(fig, { kind: 'lean' }).hand, 'L');
});

test('wounded(): a hero shown hurt holds it 20 frames before he comes back to a guard', () => {
  const fig = figure(), w = A.wounded(fig, { side: 'L' }), f = n => w.keys.find(k => k.name === n).f;
  assert.ok(f('held') - f('hunched') >= 20, 'hunched for 20 frames at least (HS 1:10.600-1:11.167)'); assert.ok(f('guard') > f('held'));
  put(fig, A.POSES.heroStand); const top = fig.head.getWorldPosition(V()).y; put(fig, w.pose); assert.ok(fig.head.getWorldPosition(V()).y < .85 * top, 'hunched over the wound');
});
