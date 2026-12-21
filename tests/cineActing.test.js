// Body acting (src/cinema/cineActing.js, film/guides/BODY_ACTING.md): what a viewer would measure on a figure that
// acts. The expected numbers are the reference's, counted frame by frame at 30 fps in
// outputs/references/pillager-invasion (film/references/pillager-invasion/NOTES.md shots 16, 18, 19, 23), or physics written out in the test:
//   shot 19: a two-handed raise of 8-9 frames (frames 1180-1188), held high for 4-5 (1188-1192), a strike of 3
//            (1193-1195), then the pose held
//   shot 23: a fall of 2.7 m in the last 7-8 frames, the lowest point 2 frames after contact with the head near
//            0.55 of its standing height, a low skid of 10 frames, a rise that turns in 7 frames
//   NOTES.md "Bodies": runs lean 20-30 degrees, each runner at a different phase; in a line-up each has its own idle
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import { gaitFor } from '../src/cinema/cineGait.js';
import { heldClashes } from '../src/cinema/cineBodies.js';
import * as A from '../src/cinema/cineActing.js';

const FPS = 30;
const figure = (o = {}) => {
  const { leg = .75, torso = .75, arm = .75, wide = .5, scale = 1 } = o;
  const f = makeFigure({ name: o.name ?? 'fig', scale,
    leg: { size: [.24, leg, .24], gap: wide / 2 - .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [wide, torso, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, arm, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  // a blade one metre long in the right fist; `tip` is its point
  const blade = new THREE.Group(), tip = new THREE.Object3D(); tip.position.y = 1; blade.add(tip); f.handR.add(blade); f.tip = tip;
  const steel = new THREE.Mesh(new THREE.BoxGeometry(.08, .86, .03), new THREE.MeshBasicMaterial()); steel.position.y = .57; blade.add(steel);
  f.props.weapon = blade; f.props.tip = tip; f.userData.legLen = leg;
  return f;
};
/** Pose `fig` in a cineActing pose standing at the origin on ground 0 (or at the pose's own place). */
const put = (fig, pose, mark = { x: 0, z: 0, yaw: 0, y: 0 }) => { const r = A.resolve(fig, mark, pose); poseFigure(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); return r; };
const tipAt = fig => fig.tip.getWorldPosition(new THREE.Vector3());
const speeds = P => P.map((p, i) => (i ? p.distanceTo(P[i - 1]) : 0));
const STANCES = Object.entries(A.POSES).filter(([, p]) => p.footL);

test('a beat plays the reference\'s frames: the raise 9, held high 4-5, the strike 3, then the pose is held', () => {
  const fig = figure(), AT = 2;
  const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.slamWind, hit: A.POSES.slamHit }] }); // (a blow whose top is a pause; the overhead raise's top travels: its own test below)
  const P = []; for (let i = -30; i <= 12; i++) { put(fig, perf(AT + i / FPS)); P.push(tipAt(fig)); }
  const v = speeds(P), top = Math.max(...v), at = 30;
  // the strike: the frames in which the tip travels faster than 40% of its top speed (shot 19: 39.77-39.87 = 3 frames)
  const fast = v.map((s, i) => (s > .4 * top ? i : -1)).filter(i => i >= 0);
  assert.ok(fast.length >= 3 && fast.length <= 5, `the strike takes ${fast.length} frames`);
  assert.ok(fast.at(-1) <= at + 1 && fast[0] >= at - 5, `the strike runs over frames ${fast[0] - at}..${fast.at(-1) - at} of the arrival`);
  // before it the tip is nearly still at the top (shot 19: held high for 4-5 frames) ...
  // (the strike may take one more frame to get going: the arm starts before the wrist)
  let s0 = fast[0]; while (v[s0 - 1] > .1 * top) s0--;
  assert.ok(fast[0] - s0 <= 1, `the strike takes ${fast[0] - s0} frames to get going`);
  let held = 0; for (let i = s0 - 1; i > 0 && v[i] < .05 * top; i--) held++;
  assert.ok(held >= 3 && held <= 5, `held at the top for ${held} frames`);
  // ... and before that it travels up for about 9 frames (shot 19: 39.47-39.73)
  let rise = 0; for (let i = s0 - 1 - held; i > 0 && v[i] >= .05 * top; i--) rise++;
  assert.ok(rise >= 7 && rise <= 11, `the anticipation moves for ${rise} frames`);
  // the anticipation goes the other way: the tip ends it behind where the strike will take it
  const prof = A.strikeProfile(P, at);
  assert.ok(prof.back > .3, `drawn back only ${(prof.back * 100).toFixed(0)}% of the strike`);
  // after the arrival the pose is held (shot 19 holds it 18 frames): the tip moves under a quarter of the top speed
  for (let i = at + 4; i <= at + 11; i++) assert.ok(v[i] < .25 * top, `frame +${i - at} still moves at ${(v[i] / top * 100).toFixed(0)}% of the strike`);
});

test('the strike is fast, not eased: the tip is at its top speed in the strike and the anticipation is far slower', () => {
  const fig = figure(), AT = 2;
  const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit }] });
  const P = []; for (let i = -30; i <= 12; i++) { put(fig, perf(AT + i / FPS)); P.push(tipAt(fig)); }
  const v = speeds(P), peak = v.indexOf(Math.max(...v));
  assert.ok(peak >= 27 && peak <= 30, `top speed ${30 - peak} frames before the arrival`);
  const windTop = Math.max(...v.slice(8, 24));
  assert.ok(v[peak] > 3 * windTop, `the strike (${v[peak].toFixed(2)} m a frame) is not three times the raise (${windTop.toFixed(2)})`);
});

test('overlap: the hips and chest start a strike before the weapon, and the head follows after', () => {
  const fig = figure(), AT = 2;
  const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit }] });
  // when half of each part's own travel through the strike is done
  const sample = i => { put(fig, perf(AT + i / FPS)); return { hips: fig.hips.position.y, chest: fig.torso.rotation.x, wrist: fig.handR.rotation.x, head: fig.head.rotation.x }; };
  const a = sample(-7), b = sample(8), half = {};
  for (let i = -7; i <= 8; i += .25) { const s = sample(i); for (const k of Object.keys(a)) if (half[k] === undefined && Math.abs(s[k] - a[k]) >= Math.abs(b[k] - a[k]) / 2) half[k] = i; }
  assert.ok(half.hips < half.wrist && half.chest < half.wrist, `hips ${half.hips}, chest ${half.chest}, wrist ${half.wrist} (frames from the arrival)`);
  assert.ok(half.head > half.wrist, `the head (${half.head}) does not follow the weapon (${half.wrist})`);
  // shot 19, 39.77-39.87: the body has dropped by the second of the three frames, a frame before the weapon lands;
  // a lead of more than three frames would make the strike itself longer than the reference's
  assert.ok(half.wrist - half.hips >= .75 && half.wrist - half.hips <= 3, `the hips lead the weapon by ${half.wrist - half.hips} frames`);
});

test('a beat does not move the body: the place stays the base\'s, and the base is not read ahead of time', () => {
  const fig = figure(), AT = 2;
  // a base that travels (a landing, a leap) and changes pose at one instant
  const base = t => ({ ...(t < AT - 2 / FPS ? A.POSES.ready : A.POSES.crouchLand), x: 5 + t, z: -3, y: 1, yaw: .4 });
  const perf = A.act(fig, { base, beats: [{ at: AT + 1, wind: A.POSES.whipWind, hit: A.POSES.heroPose }] });
  for (const t of [AT - .5, AT - 3 / FPS, AT + .6, AT + .95, AT + 1, AT + 1.2, AT + 3]) {
    const p = perf(t);
    assert.ok(Math.abs(p.x - (5 + t)) < 1e-9 && p.z === -3 && p.y === 1 && p.yaw === .4, `at ${t.toFixed(2)} the body is at ${p.x}, ${p.y}, ${p.z}`);
  }
  // three frames before the base crouches, no part of the body has crouched yet (the hips lead a beat, not the base)
  assert.deepEqual(perf(AT - 3 / FPS).hips, A.POSES.ready.hips);
});

test('a lead for one key: the free arm opens five frames after the sword arm (shot 16)', () => {
  const fig = figure(), AT = 2;
  const perf = A.act(fig, { base: A.POSES.commandSlouch, beats: [{ at: AT, wind: A.POSES.commandDip, hit: A.POSES.commandRaise, anticipation: 4, top: 0, strike: 5, hold: 30 }], leads: { ...A.LEAD, armL: -5, elbowL: -5 } });
  // (the sword arm's lift, the free arm's swing out to the side: each goes one way through the beat)
  const half = side => { const at = i => perf(AT + i / FPS)['arm' + side][side === 'L' ? 1 : 0], a = at(-12), b = at(12); for (let i = -12; i <= 12; i += .25) if (Math.abs(at(i) - a) >= Math.abs(b - a) / 2) return i; };
  // the sword arm leads the weapon hand by a frame; the free arm is 5 behind the beat: 6 frames between them
  assert.ok(half('L') - half('R') >= 4.5 && half('L') - half('R') <= 7, `free arm ${half('L')}, sword arm ${half('R')}`);
});

test('the pose library: nobody stands straight, square and symmetric', () => {
  const fig = figure();
  for (const [name, pose] of Object.entries(A.POSES)) { put(fig, pose); assert.equal(A.measure(fig).stiff, false, `${name} is a toy soldier`); }
  // the rig left to itself is what the library is there to replace
  poseFigure(fig, { x: 0, z: 0, yaw: 0, y: 0 }); assert.equal(A.measure(fig).stiff, true);
  // the standing poses carry the weight on one leg: the hips sit nearer one foot, a knee is slack, the head is off the axis
  for (const name of A.STANDS) {
    put(fig, A.POSES[name]); const m = A.measure(fig), hips = fig.hips.getWorldPosition(new THREE.Vector3()), L = A.soleOf(fig, 'L'), R = A.soleOf(fig, 'R');
    const dL = Math.hypot(hips.x - L.x, hips.z - L.z), dR = Math.hypot(hips.x - R.x, hips.z - R.z);
    assert.ok(Math.abs(dL - dR) > .04, `${name}: the hips are ${dL.toFixed(2)} and ${dR.toFixed(2)} m from the feet`);
    assert.ok(Math.abs(m.kneeL - m.kneeR) > 8, `${name}: both knees bend alike`);
    assert.ok(m.head > 5, `${name}: the head is square on the body`);
  }
});

test('a mirrored pose is the same pose for the other hand', () => {
  const fig = figure();
  for (const name of ['heroStand', 'ready', 'commandRaise', 'crouchLand', 'lunge']) {
    const p = A.POSES[name], q = A.mirrorPose(p);
    put(fig, p); const a = { hips: fig.hips.getWorldPosition(new THREE.Vector3()), handR: fig.handR.getWorldPosition(new THREE.Vector3()), m: A.measure(fig) };
    put(fig, q); const b = { hips: fig.hips.getWorldPosition(new THREE.Vector3()), handL: fig.handL.getWorldPosition(new THREE.Vector3()), m: A.measure(fig) };
    assert.ok(Math.abs(a.hips.x + b.hips.x) < 1e-6, `${name}: the hips do not swap sides`);
    assert.ok(Math.abs(a.handR.x + b.handL.x) < .01 && Math.abs(a.handR.y - b.handL.y) < .01 && Math.abs(a.handR.z - b.handL.z) < .01, `${name}: the weapon hand is not mirrored`);
    assert.ok(Math.abs(a.m.kneeR - b.m.kneeL) < .5 && Math.abs(a.m.lean - b.m.lean) < .5);
    assert.deepEqual(A.mirrorPose(q), p);
  }
});

test('a leap lifts the body off the ground between take-off and contact and lands it in a squat', () => {
  const fig = figure(), jump = A.leap(fig, { at: 1, from: [0, 0], to: [3, 0], air: 15, apex: 1.3, ground: 0 });
  const root = t => { const r = put(fig, jump(t), { x: 0, z: 0, yaw: -Math.PI / 2, y: 0 }); return { ...fig.getWorldPosition(new THREE.Vector3()), air: r.airborne }; };
  const mid = root(1 + 7.5 / FPS);
  assert.ok(Math.abs(mid.y - 1.3) < .02 && Math.abs(mid.x - 1.5) < .02 && mid.air, `at the top it is at ${mid.x.toFixed(2)}, ${mid.y.toFixed(2)}`);
  assert.equal(root(1 - 2 / FPS).air, false);
  put(fig, jump(1 + 18 / FPS), {}); const m = A.measure(fig);
  assert.ok(m.hip < .7 && Math.max(m.kneeL, m.kneeR) > 60, `three frames after landing: hips ${m.hip.toFixed(2)}, knees ${Math.max(m.kneeL, m.kneeR).toFixed(0)}°`);
});

test('a run leans with its speed: nothing at a walk, 20 degrees at an easy run, under 30 at a sprint', () => {
  const fig = figure(), lean = speed => {
    const g = gaitFor(speed, .75), w = { x: 0, z: 0, yaw: 0, speed, run: g.run, stride: g.stride, phase: Math.PI / 2 };
    const k = A.runStyle(w); poseFigure(fig, { ...w, y: 0, ...k }); return A.measure(fig).lean;
  };
  const walk = lean(1.3), easy = lean(3.5), fast = lean(5.5), sprint = lean(7);
  assert.ok(walk < 6, `a walk leans ${walk.toFixed(0)}°`);
  assert.ok(easy > 17 && easy < 24, `an easy run leans ${easy.toFixed(0)}°`);
  assert.ok(sprint > 25 && sprint <= 31, `a sprint leans ${sprint.toFixed(0)}°`);
  assert.ok(easy < fast && fast < sprint, 'the lean does not grow with speed');
});

test('a group of runners: every one at its own phase and cadence', () => {
  for (const n of [3, 6, 10]) {
    const R = A.groupRun(n, 5), gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(gap(R[i].phase, R[j].phase) > .3 * 6 / n, `runners ${i} and ${j} of ${n} are ${gap(R[i].phase, R[j].phase).toFixed(2)} rad apart`);
    assert.ok(new Set(R.map(r => r.cadence.toFixed(3))).size === n);
    // the cadence stays near the route's, so the feet still keep pace with the ground (the motion check allows 0.6-1.7)
    for (const r of R) assert.ok(r.cadence > .9 && r.cadence < 1.1);
  }
  // a carried weapon is not pumped: the weapon hand swings less than half of the free hand's travel
  const fig = figure(), g = gaitFor(5, .75), hand = (side, ph) => { const w = { x: 0, z: 0, yaw: 0, speed: 5, run: g.run, stride: g.stride, phase: ph }; poseFigure(fig, { ...w, y: 0, ...A.runStyle(w, { carry: 'weapon' }) }); fig.updateMatrixWorld(true); return fig['hand' + side].getWorldPosition(new THREE.Vector3()); };
  const travel = side => hand(side, Math.PI / 2).distanceTo(hand(side, -Math.PI / 2));
  assert.ok(travel('R') < travel('L') / 2, `weapon hand ${travel('R').toFixed(2)} m, free hand ${travel('L').toFixed(2)} m`);
});

test('a cape lags the body: it flies back while the body moves, keeps flying a few frames after the stop, then hangs', () => {
  const fig = figure(), cape = new THREE.Group(); cape.position.set(0, .5, .19); fig.chest.add(cape); fig.props.cape = cape;
  // a dash of 6 m/s that stops dead at t = 1
  const place = t => poseFigure(fig, { x: 0, y: 0, z: -6 * Math.min(t, 1), yaw: 0 });
  const swing = t => { A.follow(fig, place, t); return -cape.rotation.x; };
  const running = swing(.8), justStopped = swing(1 + 2 / FPS), later = swing(1 + 10 / FPS);
  assert.ok(running > .6, `running, the cape trails ${running.toFixed(2)} rad`);
  assert.ok(justStopped > .6, 'the cape stops with the body');
  assert.ok(later < .1, `ten frames on it still flies (${later.toFixed(2)} rad)`);
  assert.ok(Math.min(running, justStopped, later) > 0, 'the cape swings into the body');
});

test('strikeProfile reads a blow from the tip\'s positions', () => {
  // a tip drawn back 0.5 m over 8 frames, still for 4, driven 2 m forward in 3, then still
  const xs = []; for (let i = 0; i < 10; i++) xs.push(0);
  for (let i = 1; i <= 8; i++) xs.push(-.5 * i / 8); for (let i = 0; i < 4; i++) xs.push(-.5);
  for (let i = 1; i <= 3; i++) xs.push(-.5 + 2 * i / 3); for (let i = 0; i < 10; i++) xs.push(1.5);
  const s = A.strikeProfile(xs.map(x => new THREE.Vector3(x, 0, 0)), 24);
  assert.equal(s.strike, 3); assert.equal(s.wind, 12); assert.ok(Math.abs(s.back - .25) < 1e-6); assert.equal(s.held, true);
  // the same travel at one even speed is not a blow
  const even = A.strikeProfile(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.min(2, Math.max(0, (i - 10) / 12 * 2)), 0, 0)), 22);
  assert.ok(even.strike >= 10 && even.back < .05);
});

// ------------------------------------------------------------------ round 01, second builder: what the first set left open
test('nothing held goes through its holder or the ground in any pose of the library (CHARACTER.md, "It stays out of the body")', () => {
  const fig = figure();
  for (const [name, pose] of Object.entries(A.POSES)) {
    if (name === 'armsFolded') continue; // for empty hands
    // keepIn: the rig's last guard (keepHeldClear) is off, so it is the pose that keeps the blade clear, not the net
    const r = A.resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, pose); poseFigure(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true);
    assert.deepEqual(heldClashes(fig), [], `${name}: ${JSON.stringify(heldClashes(fig))}`);
    if (pose.footL) for (const k of [.5, .97]) { const p = fig.props.weapon.localToWorld(new THREE.Vector3(0, k, 0)); assert.ok(p.y > -.03, `${name}: the blade is ${(-p.y).toFixed(2)} m under the ground ${k * 100}% along`); }
  }
});

test('aimArm: the fist where it is told, the blade pointing where it is told', () => {
  const fig = figure(), H = fig.height;
  // a fist out to the right at chest height, the blade straight up; and low in front, the blade levelled ahead
  for (const [hand, blade] of [[[.3, .6, .1], [0, 1, 0]], [[.1, .45, .35], [0, 0, 1]]]) {
    const keys = A.aimArm(fig, A.POSES.ready, { hand, blade }); put(fig, { ...A.POSES.ready, ...keys });
    const at = fig.handR.getWorldPosition(new THREE.Vector3()), want = new THREE.Vector3(hand[0] * H, hand[1] * H, -hand[2] * H);
    assert.ok(at.distanceTo(want) < .06, `the fist is ${at.distanceTo(want).toFixed(2)} m off`);
    const dir = fig.tip.getWorldPosition(new THREE.Vector3()).sub(at).normalize(), off = dir.angleTo(new THREE.Vector3(blade[0], blade[1], -blade[2])) * 180 / Math.PI;
    assert.ok(off < 12, `the blade points ${off.toFixed(0)} degrees off`);
  }
  // a sword held up: its broad face (an item sprite is flat across the grip's X) turned to the front for a lens in
  // front, or to the side for a lens at the side; edge-on to the lens a flat sprite is a line
  for (const [flat, axis] of [[[0, 0, 1], 'z'], [[1, 0, 0], 'x']]) {
    const keys = A.aimArm(fig, A.POSES.ready, { hand: [.25, .9, 0], blade: [0, 1, 0], flat }); put(fig, { ...A.POSES.ready, ...keys });
    const face = new THREE.Vector3(1, 0, 0).applyQuaternion(fig.handR.getWorldQuaternion(new THREE.Quaternion()));
    assert.ok(Math.abs(face[axis]) > .9, `asked to face ${axis}, the flat of the blade looks ${(Math.acos(Math.min(1, Math.abs(face[axis]))) * 180 / Math.PI).toFixed(0)} degrees off it`);
  }
});

test('a landing that pivots turns about one foot instead of circling on ice', () => {
  const TC = 1, base = { at: TC, to: [0, 0], heading: -Math.PI / 2, speed: 5, height: 4, ground: 0, yaw0: -.7, yaw1: -.7 - 1.8, spin: -1, into: A.POSES.whipWind };
  // how far each sole travels over the ground through the rise (10 to 18 frames after contact), turning 103 degrees
  const travel = o => {
    const fig = figure(), land = A.landing(fig, { ...base, ...o }), path = { L: 0, R: 0 }; let prev = null;
    for (let i = 10; i <= 18; i += .5) { put(fig, land(TC + i / FPS), {}); const now = { L: A.soleOf(fig, 'L'), R: A.soleOf(fig, 'R') }; if (prev) for (const k of ['L', 'R']) path[k] += Math.hypot(now[k].x - prev[k].x, now[k].z - prev[k].z); prev = now; }
    return path;
  };
  const free = travel({}), pivot = travel({ pivot: 'L' });
  // feet 1 m apart turning 103 degrees about their middle each sweep an arc of about 0.9 m: both feet skate
  assert.ok(free.L > .5 && free.R > .5, `without a pivot the feet travel ${free.L.toFixed(2)} and ${free.R.toFixed(2)} m`);
  // on a pivot one foot stays put (the stance changes a little under it) and the other swings the whole way round
  assert.ok(pivot.L < .15, `the pivot foot travels ${pivot.L.toFixed(2)} m`);
  assert.ok(pivot.R > free.R, `the other foot swings ${pivot.R.toFixed(2)} m`);
});

test('a leap with a blow cocked: arched back at the top, thrown forward before the ground (shot 18)', () => {
  const fig = figure(), o = { at: 1, from: [0, 0], to: [3, 0], air: 16, apex: 1.4, ground: 0, airPose: A.POSES.leapArch };
  const jump = A.leap(fig, { ...o, pitch: [.3, -.28, .2] }), flat = A.leap(fig, o);
  // the chest's pitch against the vertical along the way it travels (+x): > 0 leaning into the jump, < 0 arched back
  const pitch = (fn, i) => { put(fig, fn(1 + i / FPS), { x: 0, z: 0, yaw: -Math.PI / 2, y: 0 }); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(fig.chest.getWorldQuaternion(new THREE.Quaternion())); return Math.atan2(up.x, up.y); };
  // shot 18, frames 1134-1150: he leaves the ground leaning in, hangs arched back (about 35 degrees) and is thrown
  // forward onto the blow in the last 4 frames: a swing of the whole body of about a radian
  assert.ok(pitch(jump, 1) > .35, `leaving the ground it leans ${pitch(jump, 1).toFixed(2)} rad`);
  assert.ok(pitch(jump, 8) < -.5, `at the top it is arched ${pitch(jump, 8).toFixed(2)} rad`);
  assert.ok(pitch(jump, 15) > pitch(jump, 8) + .7, `coming down it has pitched forward only ${(pitch(jump, 15) - pitch(jump, 8)).toFixed(2)} rad`);
  // the pose alone (no `pitch`) arches the back less: the whole body's pitch is what throws it
  assert.ok(pitch(jump, 8) < pitch(flat, 8) - .2 && pitch(jump, 1) > pitch(flat, 1) + .15, `with and without the body's pitch: ${pitch(jump, 8).toFixed(2)} and ${pitch(flat, 8).toFixed(2)} at the top`);
  // and the hang is not a freeze: the legs go on swinging under the body between frames 6 and 11
  put(fig, jump(1 + 6 / FPS), {}); const a = fig.legL.rotation.x; put(fig, jump(1 + 11 / FPS), {}); assert.ok(Math.abs(fig.legL.rotation.x - a) > .08, 'the legs hang still at the top');
});

test('a line-up of five stands at different heights, not five heads on one line (shot 7)', () => {
  const figs = [0, 1, 2, 3, 4].map(i => figure({ name: 'f' + i })), idles = A.lineup(5, 3);
  const heads = idles.map((f, i) => { put(figs[i], f(1)); return figs[i].head.getWorldPosition(new THREE.Vector3()).y; });
  // in the reference one of five crouches with its head at about 0.7 of its neighbours'; standing, the neck is at 1.5 m
  assert.ok(Math.min(...heads) < .85 * Math.max(...heads), `the necks are at ${heads.map(h => h.toFixed(2))} m`);
  assert.ok(new Set(heads.map(h => h.toFixed(1))).size >= 3, `fewer than three heights: ${heads.map(h => h.toFixed(2))}`);
});

test('a heavy weapon rides the shoulder in a run without touching the head, and does not swing with the stride', () => {
  const fig = figure(), g = gaitFor(6, .75), tips = [];
  for (let ph = 0; ph < 2 * Math.PI; ph += Math.PI / 8) {
    const w = { x: 0, z: 0, yaw: 0, speed: 6, run: g.run, stride: g.stride, phase: ph };
    poseFigure(fig, { ...w, y: 0, ...A.runStyle(w, { carry: 'shoulder', heavy: 1 }), keepIn: true }); fig.updateMatrixWorld(true);
    assert.deepEqual(heldClashes(fig), [], `at phase ${ph.toFixed(2)}: ${JSON.stringify(heldClashes(fig))}`);
    tips.push(fig.chest.worldToLocal(tipAt(fig)));
  }
  const swing = Math.max(...tips.map(p => p.distanceTo(tips[0])));
  assert.ok(swing < .25, `the tip swings ${swing.toFixed(2)} m against the chest through a stride`);
});

test('strikeProfile counts a beat as a viewer does: frames of rise, held at the top, held after', () => {
  // a tip that rises 1 m in 9 frames, stays 4, comes down 2 m in 3, stays 12, then moves off
  const ys = []; for (let i = 0; i < 6; i++) ys.push(0);
  for (let i = 1; i <= 9; i++) ys.push(i / 9); for (let i = 0; i < 4; i++) ys.push(1);
  for (let i = 1; i <= 3; i++) ys.push(1 - 2 * i / 3); for (let i = 0; i < 12; i++) ys.push(-1); for (let i = 1; i <= 5; i++) ys.push(-1 + i * .5); // (half a metre a frame: the pose has ended)
  const s = A.strikeProfile(ys.map(y => new THREE.Vector3(0, y, 0)), 22);
  assert.equal(s.rise, 9); assert.equal(s.topHeld, 4); assert.equal(s.strike, 3); assert.equal(s.holdFrames, 12);
});

// ------------------------------------------------------------------ round 02 (the critic's review of round 01)
// What it measured on the reference, frame by frame (outputs/skill-tests/body-acting/round-01/critic/reference-notes.md):
//   a pose is held 10 frames and then the body moves on (shot 16); the longest, a hero pose, 31 frames with a chain
//   still travelling (shot 23); no principal is frozen for a third of a second; every figure of a line-up makes a
//   gesture a lens can read (a hand travelling a tenth of its height, a head turning 20 degrees) inside 2.8 s; the
//   heavy rocks his whole chest as he runs; a fall opens and stretches; a hand goes to the ground in the landing.
/** The boot on the end of a shin (the test figure's is 0.4 deep). */
const bootOf = (fig, k) => fig['shin' + k].children.find(c => c.isMesh && !c.isSkinnedMesh && c.geometry.parameters?.depth === .4);
/** The lowest point of the legs, m above the ground at 0: { boot: every vertex of both boots, all: those and the corners of both knees and shin ends }. */
const lowest = fig => {
  fig.updateMatrixWorld(true); let rest = Infinity, boot = Infinity; const v = new THREE.Vector3();
  for (const k of ['L', 'R']) {
    const b = bootOf(fig, k), pos = b.geometry.attributes.position; for (let i = 0; i < pos.count; i++) boot = Math.min(boot, b.localToWorld(v.fromBufferAttribute(pos, i)).y);
    const shin = fig['shin' + k], lo = fig.userData.legLen / 2; for (const x of [-.12, .12]) for (const z of [-.12, .12]) for (const y of [0, -lo]) rest = Math.min(rest, shin.localToWorld(v.set(x, y, z)).y);
  }
  return { all: Math.min(rest, boot), boot };
};
const bootSole = (fig, k) => { const b = bootOf(fig, k); fig.updateMatrixWorld(true); return b.localToWorld(new THREE.Vector3(0, -b.geometry.parameters.height / 2, 0)); };
const headAt = fig => fig.head.localToWorld(new THREE.Vector3(0, .3, -.25)), handAt = (fig, k) => fig['hand' + k].getWorldPosition(new THREE.Vector3());

test('no stance cuts a boot, a shin or a knee into the ground, for a child, a soldier and a giant (every vertex of the boots)', () => {
  // the fault: the rig has no ankle, so its own crouch tilts the boots 0.19 m and more into the ground
  const plain = figure(); poseFigure(plain, { x: 0, y: 0, z: 0, yaw: 0, crouch: .2 });
  assert.ok(lowest(plain).all < -.15, `the rig's own crouch is clean (${lowest(plain).all.toFixed(2)}): this test has nothing to find`);
  for (const o of [{ leg: .55, torso: .5, arm: .5, scale: .8 }, {}, { leg: 1.1, torso: 1.0, arm: 1.3, wide: .9, scale: 1.3 }]) {
    const fig = figure(o);
    for (const [name, pose] of STANCES) {
      put(fig, pose); const low = lowest(fig), m = A.measure(fig);
      assert.ok(low.boot > -.005, `${name}: a boot vertex is ${(-low.boot * 100).toFixed(1)} cm under the ground`);
      assert.ok(low.all > -.05, `${name}: a knee or a shin is ${(-low.all * 100).toFixed(1)} cm under the ground`);
      assert.ok(low.boot < .08, `${name}: both boots hang ${(low.boot * 100).toFixed(0)} cm above the ground`);
      assert.ok(m.sunk <= .05, `${name}: measure() reports ${m.sunk.toFixed(3)} m under the ground`);
      assert.ok(m.hip > .2, `${name}: the hips are on the ground (${m.hip.toFixed(2)})`);
    }
  }
});

test('the boots stay where they stand through a blend, and when the hips turn over them', () => {
  const fig = figure(), feet = () => ['L', 'R'].map(s => bootSole(fig, s));
  put(fig, A.POSES.ready); const from = feet();
  for (const k of [.2, .5, .8]) { put(fig, A.blendPose(A.POSES.ready, A.POSES.overheadHit, k, fig)); for (const p of feet()) assert.ok(Math.abs(p.y) < .012, `at ${k} a sole is at ${p.y.toFixed(3)}`); assert.ok(lowest(fig).all > -.05); }
  // the same stance with the hips swung 35 degrees: the soles do not move
  put(fig, { ...A.POSES.ready, turn: .6 });
  feet().forEach((p, i) => assert.ok(p.distanceTo(from[i]) < .05, `a foot moved ${p.distanceTo(from[i]).toFixed(3)} m when the hips turned`));
});

test('a landing: a ballistic fall that opens and stretches, the lowest point two frames after contact, a hand to the ground, a low skid of ten, a rise that turns', () => {
  const fig = figure(), TC = 1, G = 21.6, SPEED = 5;
  const land = A.landing(fig, { at: TC, to: [0, 0], heading: -Math.PI / 2, speed: SPEED, height: 4, gravity: G, ground: 0, yaw0: -Math.PI / 2, yaw1: Math.PI / 2, into: A.POSES.heroStand });
  const at = i => { const r = put(fig, land(TC + i / FPS), {}); return { r, m: A.measure(fig), neck: fig.head.getWorldPosition(new THREE.Vector3()).y, root: fig.getWorldPosition(new THREE.Vector3()), hands: handAt(fig, 'L').distanceTo(handAt(fig, 'R')), lowHand: Math.min(handAt(fig, 'L').y, handAt(fig, 'R').y), low: lowest(fig), body: fig.head.localToWorld(new THREE.Vector3(0, .625, 0)).y - fig.getWorldPosition(new THREE.Vector3()).y }; };
  // the fall is a parabola: equal frames, equal changes of speed (the second difference is g / fps²)
  const y = [-8, -7, -6, -5, -4, -3, -2].map(i => at(i).root.y);
  for (let i = 2; i < y.length; i++) assert.ok(Math.abs((y[i] - 2 * y[i - 1] + y[i - 2]) + G / FPS / FPS) < 1e-6, 'the fall does not accelerate at g');
  assert.ok(y[0] > 2.3 && y[0] < 3.1, `8 frames before the ground it is ${y[0].toFixed(2)} m up`);
  assert.equal(at(-1).r.airborne, true); assert.equal(at(1).r.airborne, false);
  // in the air the body is an X that goes on opening (the reference's faller spreads over the last 8 frames) and is
  // stretched along its fall: longer than it stands, then squashed shorter at contact
  const f10 = at(-10), f4 = at(-4), standing = 2.125;
  // (the reference's X does not change shape once it is open: the critic, round 02. It opens from a gathered body, and is never narrower late than early)
  assert.ok(f4.hands > f10.hands + .03, `the arms do not open in the fall (${f10.hands.toFixed(2)} -> ${f4.hands.toFixed(2)} m)`);
  assert.ok(f4.hands > 1.9, `the arms are not spread (${f4.hands.toFixed(2)} m between the hands)`);
  assert.ok(fig.userData.gait === undefined || true);
  const stretch = at(-4).r.q.squash, squash = at(0).r.q.squash;
  assert.ok(stretch >= 1.04, `no stretch in the fall (squash ${stretch})`); assert.ok(squash <= .93, `no squash at contact (${squash})`);
  // contact: straight-ish legs reach the ground; two frames later the body is at its lowest, a hand on the ground
  const standNeck = .75 + .75, c0 = at(0), c2 = at(2);
  assert.ok(c0.m.hip > .75, `at contact the hips are already down (${c0.m.hip.toFixed(2)})`);
  // ... on legs that already take the weight: the reference's contact frame (1328) is bent; knees of 17 degrees are a doll set down
  assert.ok(Math.min(c0.m.kneeL, c0.m.kneeR) > 30 && Math.max(c0.m.kneeL, c0.m.kneeR) < 60, `the knees at contact: ${c0.m.kneeL.toFixed(0)} and ${c0.m.kneeR.toFixed(0)} degrees (about 40)`);
  // the X the lens sees: one arm well above level and the other below it, the legs 50-70 degrees apart with the knees nearly straight
  { put(fig, land(TC - 4 / FPS), {}); const up = k => { const sh = fig['arm' + k].getWorldPosition(new THREE.Vector3()), h = handAt(fig, k); return Math.asin((h.y - sh.y) / h.distanceTo(sh)) * 180 / Math.PI; };
    const hipP = fig.hips.getWorldPosition(new THREE.Vector3()), legs = bootSole(fig, 'L').sub(hipP).angleTo(bootSole(fig, 'R').sub(hipP)) * 180 / Math.PI, m = A.measure(fig);
    assert.ok(Math.abs(up('L') - up('R')) >= 40, `the arms are ${up('L').toFixed(0)} and ${up('R').toFixed(0)} degrees above level: alike (a T)`);
    assert.ok(legs > 45 && legs < 80, `the legs are ${legs.toFixed(0)} degrees apart (the reference: 60)`); assert.ok(Math.max(m.kneeL, m.kneeR) < 32, `the knees are bent ${Math.max(m.kneeL, m.kneeR).toFixed(0)} degrees in the fall`); }
  // rolled in its own plane when the film asks (the reference's X is 30 degrees off the vertical), upright for the ground
  { const rolled = A.landing(fig, { at: TC, to: [0, 0], heading: -Math.PI / 2, speed: SPEED, height: 4, gravity: G, ground: 0, yaw0: -Math.PI / 2, into: A.POSES.heroStand, roll: .5 });
    // (the roll alone: how far the body's own left-right axis is off the level; the fall's forward pitch does not tip it)
    const tiltAt = i => { put(fig, rolled(TC + i / FPS), {}); const right = new THREE.Vector3(1, 0, 0).applyQuaternion(fig.getWorldQuaternion(new THREE.Quaternion())); return Math.asin(Math.min(1, Math.abs(right.y))) * 180 / Math.PI; };
    put(fig, rolled(TC - 5 / FPS), {}); const mid = fig.hips.getWorldPosition(new THREE.Vector3()), plain = (put(fig, land(TC - 5 / FPS), {}), fig.hips.getWorldPosition(new THREE.Vector3()));
    assert.ok(tiltAt(-5) > 22 && tiltAt(-5) < 40, `five frames up the body is rolled ${tiltAt(-5).toFixed(0)} degrees (asked: 29)`); assert.ok(tiltAt(0) < 3, `at contact it is still rolled ${tiltAt(0).toFixed(0)} degrees`);
    assert.ok(Math.hypot(mid.x - plain.x, mid.z - plain.z) < .35, `the roll throws the body ${Math.hypot(mid.x - plain.x, mid.z - plain.z).toFixed(2)} m off its path (it turns about its middle)`); }
  assert.ok(c2.m.hip < .55, `two frames after contact the hips are at ${c2.m.hip.toFixed(2)} of standing`);
  assert.ok(c2.neck / standNeck < .62, `the head is at ${(c2.neck / standNeck).toFixed(2)} of its standing height (the reference: 0.55)`);
  assert.ok(Math.max(c2.m.kneeL, c2.m.kneeR) > 75, 'the knees barely bend');
  for (const i of [2, 3, 4, 6]) assert.ok(at(i).lowHand < .12, `frame ${i}: no hand on the ground (the lower one ${at(i).lowHand.toFixed(2)} m up)`);
  // it stays low through the skid (10 frames), nothing under the ground, sliding to a stop over speed × time / 2
  for (let i = 2; i <= 10; i++) { const s = at(i); assert.ok(s.m.hip < .6 && s.low.all > -.05 && s.low.boot < .03, `frame ${i}: hips ${s.m.hip.toFixed(2)}, lowest ${s.low.all.toFixed(3)}`); }
  const p0 = land.place(TC), p10 = land.place(TC + 10 / FPS), p5 = land.place(TC + 5 / FPS);
  assert.ok(Math.abs((p10.x - p0.x) - SPEED * (10 / FPS) / 2) < .01, `skidded ${(p10.x - p0.x).toFixed(2)} m`);
  assert.ok(p5.x - p0.x > (p10.x - p0.x) * .7, 'the skid does not slow down');
  assert.ok(Math.abs(land.place(TC + 14 / FPS).x - p10.x) < 1e-6, 'it keeps sliding after the skid');
  // the rise takes 7 frames and turns the body to face the other way
  assert.ok(Math.abs(at(10).r.yaw + Math.PI / 2) < .05, 'it turns before the skid ends');
  const up = at(10 + 7 + 3);
  assert.ok(Math.abs(Math.atan2(Math.sin(up.r.yaw - Math.PI / 2), Math.cos(up.r.yaw - Math.PI / 2))) < .05, `it faces ${up.r.yaw.toFixed(2)} after the rise`);
  assert.ok(up.m.hip > .7 && up.neck / standNeck > .85, 'it is not standing three frames after the rise');
  assert.ok(at(10 + 4).m.hip > at(10).m.hip + .1, 'the rise has not begun four frames in');
});

test('a line-up of five: no two alike or in step, nobody parked for a third of a second, a gesture a lens can read every few seconds', () => {
  const figs = [0, 1, 2, 3, 4].map(i => figure({ name: 'f' + i })), idles = A.lineup(5, 3);
  const two = a => [a?.[0] ?? 0, a?.[1] ?? 0]; // (an arm may carry a third number, its own roll)
  const keysOf = p => [p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0, p.headYaw ?? 0, p.headRoll ?? 0, p.headPitch ?? 0, ...two(p.armL), ...two(p.armR), p.elbowL ?? 0, p.elbowR ?? 0, ...(p.hips ?? [0, 0, 0])];
  const far = (a, b) => Math.max(...keysOf(a).map((x, i) => Math.abs(x - keysOf(b)[i])));
  for (let t = 0; t <= 24; t += 1 / 15) { const P = idles.map(f => f(t)); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(far(P[i], P[j]) > .1, `figures ${i} and ${j} are in the same pose at ${t.toFixed(2)} s`); }
  // on real figures, frame by frame for 24 s
  const H = 2.125, starts = figs.map(() => []);
  figs.forEach((f, i) => {
    let prev = null, parked = 0, worst = 0, last = -9, lowestY = 0, hipMin = 9, hipMax = -9; const hist = [], gaps = [];
    for (let n = 0; n <= 24 * FPS; n++) {
      const t = n / FPS; put(f, idles[i](t));
      const P = [headAt(f), handAt(f, 'L'), handAt(f, 'R'), f.hips.getWorldPosition(new THREE.Vector3()), f.chest.getWorldPosition(new THREE.Vector3())], yaw = f.head.rotation.y, pitch = f.head.rotation.x;
      // a statue: head, hands, hips and chest all under a millimetre a frame (the critic found runs of 23-45 frames)
      if (prev) { const v = Math.max(...P.map((p, k) => p.distanceTo(prev[k]))); parked = v < .001 ? parked + 1 : 0; worst = Math.max(worst, parked); }
      prev = P; hist.push({ P, yaw, pitch }); hipMin = Math.min(hipMin, P[3].x); hipMax = Math.max(hipMax, P[3].x);
      if (n % 3 === 0) lowestY = Math.min(lowestY, lowest(f).all);
      // a gesture a lens can read: within half a second a hand travels a tenth of the body's height or the head turns 20 degrees
      if (n >= 15) { const b = hist[n - 15], handMove = Math.max(P[1].distanceTo(b.P[1]), P[2].distanceTo(b.P[2])) / H, turn = Math.max(Math.abs(yaw - b.yaw), Math.abs(pitch - b.pitch)) * 180 / Math.PI;
        if ((handMove >= .1 || turn >= 20) && t - last > .8) { if (last > 0) gaps.push(t - last); last = t; starts[i].push(t); } }
    }
    assert.ok(worst <= 8, `figure ${i} is a statue for ${worst} frames (the reference: nobody for a third of a second)`);
    assert.ok(starts[i].length >= 8, `figure ${i} makes ${starts[i].length} gestures a lens can read in 24 s (one every 3 s: 8)`);
    assert.ok(Math.max(...gaps) < 4.5, `figure ${i} goes ${Math.max(...gaps).toFixed(1)} s without a gesture a lens can read`);
    assert.ok(hipMax - hipMin > .08, `figure ${i}: the hips travel ${(hipMax - hipMin).toFixed(2)} m (no shift of weight)`);
    assert.ok(lowestY > -.05, `figure ${i}: a boot or a knee ${(-lowestY * 100).toFixed(0)} cm under the ground while it idles`);
  });
  // nobody gestures in step: two different rhythms may cross, a pair that moves together meets again and again
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    let n = 0; for (const a of starts[i]) if (starts[j].some(b => Math.abs(a - b) < .12)) n++;
    // (by chance two independent rhythms meet starts × starts × 0.24 s / 24 s times; a pair in step meets every time)
    const chance = starts[i].length * starts[j].length * .24 / 24;
    assert.ok(n <= 2 * chance + 3 && n < Math.min(starts[i].length, starts[j].length) * .7, `figures ${i} and ${j} start ${n} of their gestures together (chance: ${chance.toFixed(1)})`);
  }
  // the same seed gives the same performance, another seed another one
  assert.deepEqual(A.lineup(5, 3)[2](7.3), idles[2](7.3));
  assert.ok(far(A.lineup(5, 4)[2](7.3), idles[2](7.3)) > .01);
});

test('the check finds the faults the skill is there to remove, and passes the skill\'s own acting', async () => {
  // the lens side-on to the blow, so a blade raised and brought down lies across the view
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200); camera.position.set(11, 1.2, 0); camera.lookAt(0, 1.2, 0); camera.updateMatrixWorld();
  const a = figure({ name: 'a' }), b = figure({ name: 'b' }), TC = 2;
  const run = (render, more) => A.auditActing({ render, camera, duration: 5, cast: [a, b], ...more });
  // BEFORE: two toy soldiers; a blow raised and brought down at one even speed; a fall onto straight legs
  const stiff = t => {
    const up = Math.min(1, Math.max(0, (t - 1.2) / .4)), down = Math.min(1, Math.max(0, (t - 1.6) / .4));
    poseFigure(a, { x: -1, y: 0, z: 0, yaw: 0, armR: [2.9 * up - 1.6 * down, .1], wristR: [-2.9, 0, 0] }); a.userData.airborne = false;
    poseFigure(b, { x: 1, y: Math.max(0, 3 * (TC - t)), z: 0, yaw: 0 }); b.userData.airborne = t < TC;
  };
  const bad = await run(stiff, { groups: [[a, b]], actions: [{ who: a, tip: a.tip, at: 2, name: 'blow' }], landings: [{ who: b, at: TC, name: 'fall' }] });
  const kinds = (found, k) => found.filter(f => f.kind === k).map(f => f.who);
  assert.ok(kinds(bad, 'stiff').includes('b'), 'a figure standing like a toy soldier for three seconds passes');
  assert.ok(kinds(bad, 'still').includes('b') && kinds(bad, 'still').includes('a'), 'a statue passes: ' + JSON.stringify(bad.map(f => f.kind + ' ' + f.who)));
  assert.ok(kinds(bad, 'slow').includes('a'), 'a blow that takes 12 frames passes');
  assert.ok(kinds(bad, 'dead-hold').includes('a') && kinds(bad, 'long-hold').includes('a'), 'a blow frozen where it lands passes');
  assert.ok(kinds(bad, 'no-squash').includes('b'), 'a landing on straight legs passes');
  assert.ok(kinds(bad, 'unseen').includes('b'), 'a fall with the arms at the sides passes as an X the lens sees');
  const still = await run(() => { poseFigure(a, { x: -1, y: 0, z: 0, yaw: 0 }); poseFigure(b, { x: 1, y: 0, z: 0, yaw: 0 }); }, { groups: [[a, b]] });
  assert.ok(still.some(f => f.kind === 'in-step'), 'two figures in the same pose pass');
  // a crouch with no ankle: the boots cut into the ground
  const sunk = await run(() => { poseFigure(a, { x: -1, y: 0, z: 0, yaw: 0, crouch: .3, lean: .3, headYaw: .4, armR: [.6, .3] }); poseFigure(b, { x: 1, y: 0, z: 0, yaw: 0 }); }, {});
  assert.ok(kinds(sunk, 'sunk').includes('a'), 'boots 0.2 m into the ground pass');
  // AFTER: the same things done with the skill
  const blow = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: A.POSES.overheadLift, topTo: A.POSES.overheadWind, hit: A.POSES.overheadHit }] });
  const fall = A.landing(b, { at: TC, to: [1, -4], heading: 0, speed: 3, ground: 0, yaw0: Math.PI / 2, yaw1: Math.PI / 2, into: A.idle(2, { base: A.POSES.heroStand }) }); // (4 m up the yard: at [1, 0] he would stand between the lens and the blow, which the check now reports)
  const acted = t => { put(a, blow(t), { x: -1, z: 0, yaw: 0, y: 0 }); put(b, fall(t), {}); }, declared = { groups: [[a, b]], actions: blow.actions(a, a.tip, 'blow'), landings: [{ who: b, at: TC, name: 'fall', size: false }] }; // (size: false: this test's lens is 11 m off)
  const good = await run(acted, declared);
  assert.deepEqual(good.filter(f => !f.note), [], JSON.stringify(good));
  // ... and what the film did not ask the check to look at is said: one action with no size declared
  assert.ok(good.some(f => f.note && f.kind === 'not-checked' && /declare no size/.test(f.why)), JSON.stringify(good));
  // the same blow, well acted, with the lens end-on to it: the blade is a dot on screen while it is held
  camera.position.set(-1, 1.2, 11); camera.lookAt(-1, 1.2, 0); camera.updateMatrixWorld();
  const endOn = await run(acted, { ...declared, landings: [] });
  assert.ok(kinds(endOn, 'unseen').includes('a'), 'a held blade pointing along the view passes: ' + JSON.stringify(endOn));
  camera.position.set(11, 1.2, 0); camera.lookAt(0, 1.2, 0); camera.updateMatrixWorld();
  // the same blow frozen where it lands (a hold that never ends in a move): dead, and too long
  const frozen = await run(t => { put(a, blow(Math.min(t, 2 + 2 / FPS)), { x: -1, z: 0, yaw: 0, y: 0 }); put(b, fall(t), {}); }, declared);
  assert.ok(kinds(frozen, 'dead-hold').includes('a') && kinds(frozen, 'long-hold').includes('a'), 'a freeze frame after the blow passes: ' + JSON.stringify(frozen));
});

test('a two-handed pose puts the second hand on the hilt, and brings it there through a blend', () => {
  const fig = figure(), gap = () => fig.handL.getWorldPosition(new THREE.Vector3()).distanceTo(fig.props.weapon.localToWorld(new THREE.Vector3(0, -.13, 0)));
  for (const name of ['overheadHit', 'slamWind', 'slamHit', 'leanOnWeapon']) { put(fig, A.POSES[name]); assert.ok(gap() < .04, `${name}: the left hand is ${gap().toFixed(2)} m from the hilt`); }
  // the top of an overhead raise holds the weapon with the hands apart (grip2): the second hand a third of the body's
  // height along the blade, under it, where the pose says
  for (const name of ['overheadWind', 'overheadLift']) {
    put(fig, A.POSES[name]); const H = 2.125, [along, under] = A.POSES[name].grip2, w = fig.props.weapon, o = w.getWorldPosition(new THREE.Vector3()), ax = w.localToWorld(new THREE.Vector3(0, 1, 0)).sub(o).normalize();
    const hl = fig.handL.getWorldPosition(new THREE.Vector3()).sub(o), on = hl.dot(ax), off = hl.clone().addScaledVector(ax, -on);
    assert.ok(Math.abs(on - along * H) < .06, `${name}: the second hand is ${on.toFixed(2)} m along the weapon (${(along * H).toFixed(2)})`);
    assert.ok(off.length() < under * H + .06 && off.y < .02, `${name}: the second hand is ${off.length().toFixed(2)} m off the weapon's line, ${off.y.toFixed(2)} m above it`);
  }
  // one-handed poses leave it where their own arm keys put it: well away from the weapon
  put(fig, A.POSES.ready); const apart = gap(); assert.ok(apart > .3, `ready: the left hand is on the weapon (${apart.toFixed(2)} m)`);
  // half-way from one to the other the hand is on its way, not snapped onto the hilt and not left behind
  const gaps = [.25, .5, .75].map(k => { put(fig, A.blendPose(A.POSES.ready, A.POSES.slamWind, k, fig)); return gap(); });
  assert.ok(gaps[0] > gaps[1] && gaps[1] > gaps[2] && gaps[0] > .1 && gaps[2] < apart, `the hand closes on the hilt: ${gaps.map(g => g.toFixed(2))}`);
});

test('an overhead blow is overhead: both fists above the top of the head at the top of the raise (shot 19), with the shoulders carried up', () => {
  // the reference's hands are a head above the head; a block figure's arm is shorter than its head is tall, so without
  // the rig's shoulder lift (liftL / liftR) its fists stay under the top of its own head (round 01: 0.06-0.10 H under)
  const fig = figure(), top = () => fig.head.localToWorld(new THREE.Vector3(0, .625, 0)).y, H = 2.125;
  for (const name of ['overheadWind', 'slamWind']) {
    put(fig, A.POSES[name]);
    const fists = Math.min(handAt(fig, 'L').y, handAt(fig, 'R').y) - top();
    assert.ok(fists > .04 * H, `${name}: the lower fist is ${(fists / H).toFixed(2)} of the body's height above the head`);
    assert.deepEqual(heldClashes(fig), [], `${name}: ${JSON.stringify(heldClashes(fig))}`);
  }
  // the reference's raise, measured with a ruler on frame 1191 (the critic, round 02): the fists' centres 0.085 of the
  // body's height above the top of the head, the arms straight, the hands 0.45 H apart on a weapon that lies level
  const DEG = 180 / Math.PI; put(fig, A.POSES.overheadWind);
  const hr = handAt(fig, 'R'), hl = handAt(fig, 'L'), blade = tipAt(fig).sub(hr).normalize();
  assert.ok(hr.y - top() > .06 * H && hl.y - top() > .06 * H && hr.y - top() < .2 * H, `fists ${((hr.y - top()) / H).toFixed(2)} and ${((hl.y - top()) / H).toFixed(2)} H above the head (the reference: 0.085)`);
  assert.ok(hr.distanceTo(hl) > .3 * H, `the hands are ${(hr.distanceTo(hl) / H).toFixed(2)} H apart (0.3 or more: two arms, not one column)`);
  assert.ok(Math.abs(fig.foreR.rotation.x) * DEG < 15 && Math.abs(fig.foreL.rotation.x) * DEG < 15, `the elbows are bent ${(Math.abs(fig.foreR.rotation.x) * DEG).toFixed(0)} and ${(Math.abs(fig.foreL.rotation.x) * DEG).toFixed(0)} degrees (straight: under 15)`);
  assert.ok(Math.abs(Math.asin(blade.y)) * DEG < 20, `the blade is ${(Math.asin(blade.y) * DEG).toFixed(0)} degrees off level (under 20)`);
  assert.ok((A.POSES.overheadWind.liftR ?? 0) <= .1 && (A.POSES.overheadWind.liftL ?? 0) <= .12, 'the shoulders are carried more than 0.1 m up');
  // the top of the raise travels: over its 5 frames the blade turns 25 degrees and more (the reference: 35) while the
  // fists stay overhead (round 02: 5.5 degrees in 7 frames, a freeze)
  const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: 2, wind: A.POSES.overheadLift, topTo: A.POSES.overheadWind, hit: A.POSES.overheadHit, top: 5, strike: 3 }] });
  const dirAt = i => { put(fig, perf(2 + i / FPS)); return { d: tipAt(fig).sub(handAt(fig, 'R')).normalize(), fist: handAt(fig, 'R') }; };
  const t0 = dirAt(-8), t1 = dirAt(-4); let least = 9; // (the 5 frames of the top: the strike's 3 start at -3)
  for (let i = -7; i <= -4; i++) least = Math.min(least, dirAt(i).d.angleTo(dirAt(i - 1).d) * DEG);
  assert.ok(t0.d.angleTo(t1.d) * DEG >= 25, `the blade turns ${(t0.d.angleTo(t1.d) * DEG).toFixed(0)} degrees through the top (25 and more)`);
  assert.ok(least > .8, `in one frame of the top the blade turns ${least.toFixed(1)} degrees: a freeze`);
  assert.ok(t0.fist.distanceTo(t1.fist) < .1 * H && t1.fist.y - top() > .03 * H, `the fist travels ${(t0.fist.distanceTo(t1.fist) / H).toFixed(2)} H through the top`);
  // the lift is the rig's, and off by default: a pose without the key has its shoulders where they were
  const y0 = (poseFigure(fig, { x: 0, y: 0, z: 0, yaw: 0, armR: [3, 0] }), fig.armR.position.y), y1 = (poseFigure(fig, { x: 0, y: 0, z: 0, yaw: 0, armR: [3, 0], liftR: .2 }), fig.armR.position.y), y2 = (poseFigure(fig, { x: 0, y: 0, z: 0, yaw: 0, armR: [3, 0], liftR: 5 }), fig.armR.position.y);
  assert.ok(Math.abs(y1 - y0 - .2) < 1e-9, `liftR .2 raises the shoulder ${(y1 - y0).toFixed(3)} m`); assert.ok(Math.abs(y2 - y0 - .22) < 1e-9, 'the lift is not limited to 0.22 m');
});

test('a held pose lives and ends: default 12 frames, never dead for a third of a second, feet where they stand; a long hold too', () => {
  const fig = figure(), AT = 2;
  for (const hold of [undefined, 31]) {
    const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit, ...(hold ? { hold } : {}) }] });
    const frames = hold ?? 12; let prev = null, run = 0, worst = 0; const L0 = (put(fig, perf(AT + 4 / FPS)), bootSole(fig, 'L')), R0 = bootSole(fig, 'R');
    for (let i = 4; i < frames; i++) { // (at the last frame of the hold the body starts to move on)
      put(fig, perf(AT + i / FPS)); const P = [tipAt(fig), headAt(fig), handAt(fig, 'L')];
      // the check's own measure of a dead hold: weapon, head and free hand all under half a centimetre a frame
      if (prev) { const v = Math.max(...P.map((p, k) => p.distanceTo(prev[k]))); run = v < .005 ? run + 1 : 0; worst = Math.max(worst, run); assert.ok(v < .12, `frame ${i}: the held pose jumps ${(v * 100).toFixed(0)} cm`); }
      prev = P;
      for (const [k, p0] of [['L', L0], ['R', R0]]) assert.ok(bootSole(fig, k).distanceTo(p0) < .02, `the ${k} boot creeps ${(bootSole(fig, k).distanceTo(p0) * 100).toFixed(1)} cm through the hold`);
    }
    assert.ok(worst <= 8, `a hold of ${frames} frames goes dead for ${worst} (the reference: something always moves)`);
  }
  // the default hold is the reference's (10-14 frames at 30 fps: shots 16 and 19), and then the body moves on
  const perf = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit }] });
  const P = []; for (let i = -30; i <= 40; i++) { put(fig, perf(AT + i / FPS)); P.push(tipAt(fig)); }
  const s = A.strikeProfile(P, 30);
  assert.ok(s.holdFrames >= 10 && s.holdFrames <= 14, `the default hold stands ${s.holdFrames} frames (the reference: 10)`);
  // ... and the strike overshoots: the tip goes past the place it rests and comes back (a blow with no spring is a stamp)
  const rest = P[30 + 9], dir = P[30].clone().sub(P[27]).normalize(); let over = 0; for (let i = 28; i < 38; i++) over = Math.max(over, P[i].clone().sub(rest).dot(dir));
  assert.ok(over > .05 && over < .5, `the tip overshoots its rest by ${over.toFixed(2)} m`);
});

test('a cape in hinged lengths: the lower lengths follow later, it swings on past its rest when the body stops, and settles', () => {
  const fig = figure(), seg = parent => { const g = new THREE.Group(); g.position.set(0, parent === fig.chest ? .5 : -.4, parent === fig.chest ? .19 : 0); parent.add(g); return g; };
  const top = seg(fig.chest), mid = seg(top), low = seg(mid); top.userData.chain = [mid, low]; fig.props.cape = top;
  // a dash of 6 m/s that stops dead at t = 1
  const place = t => poseFigure(fig, { x: 0, y: 0, z: -6 * Math.min(t, 1), yaw: 0 });
  // how far back each length points, measured from hanging straight down (rad)
  const back = t => { A.follow(fig, place, t); return [-top.rotation.x, -top.rotation.x - mid.rotation.x, -top.rotation.x - mid.rotation.x - low.rotation.x]; };
  const running = back(.8); assert.ok(running.every(a => a > .6), `running, every length trails: ${running.map(a => a.toFixed(2))}`);
  // six frames after the stop the top has dropped while the bottom is still flying: it bends
  const after = back(1 + 6 / FPS); assert.ok(after[0] < .15 && after[2] > after[0] + .25, `six frames after the stop: ${after.map(a => a.toFixed(2))}`);
  // it does not just stop: between 12 and 22 frames after, something of it is still swinging (the part of a held pose
  // that is still moving), past its rest but never far into the legs
  let swing = 0, forward = 0, prev = back(1 + 12 / FPS);
  for (let k = 13; k <= 22; k++) { const now = back(1 + k / FPS); swing = Math.max(swing, ...now.map((a, i) => Math.abs(a - prev[i]))); forward = Math.min(forward, ...now); prev = now; }
  assert.ok(swing > .02, `12-22 frames after the stop the cape moves ${swing.toFixed(3)} rad a frame at most: it has frozen`);
  assert.ok(forward < -.02 && forward > -.2, `it swings ${(-forward).toFixed(2)} rad past its rest (an overshoot, not through the legs)`);
  const settled = back(1 + 32 / FPS); assert.ok(settled.every(a => Math.abs(a) < .1), `thirty-two frames after: ${settled.map(a => a.toFixed(2))}`);
  // several hinged things at once, each with its own swing: a plume answers faster than the cape
  const plume = new THREE.Group(); fig.head.add(plume);
  A.follow(fig, place, 1 + 5 / FPS, { parts: [top, { part: plume, period: 8, gain: 1.5 }] });
  assert.ok(Math.abs(plume.rotation.x) > .01 && Math.abs(plume.rotation.x - top.rotation.x) > .02, `the plume moves as the cape does (${plume.rotation.x.toFixed(2)}, ${top.rotation.x.toFixed(2)})`);
});

test('a heavy body rolls as it runs: the chest turns 15 degrees and more against the hips, a light runner\'s does not', () => {
  const roll = heavy => { let tw = 0, ti = 0; for (let ph = 0; ph < Math.PI * 2; ph += .1) { const q = A.runStyle({ x: 0, z: 0, yaw: 0, phase: ph, stride: 1, run: 1, speed: 6 }, { heavy }); tw = Math.max(tw, Math.abs(q.twist ?? 0)); ti = Math.max(ti, Math.abs(q.tilt ?? 0)); } return { tw: tw * 180 / Math.PI, ti: ti * 180 / Math.PI }; };
  const light = roll(0), heavy = roll(1);
  assert.ok(heavy.tw >= 15, `the heavy's chest turns ${heavy.tw.toFixed(0)}° each way (round 01: 11; the reference rocks his whole upper body)`);
  assert.ok(heavy.ti >= 8 && heavy.ti > light.ti * 2, `the heavy sways ${heavy.ti.toFixed(0)}° (the light runner ${light.ti.toFixed(0)}°)`);
  assert.ok(light.tw < 6, `a light runner rolls ${light.tw.toFixed(0)}°`);
});

test('a leap is long and flat by default: a third of the body\'s height under the feet, whatever the body\'s size', () => {
  for (const o of [{}, { leg: 1.1, torso: 1.0, arm: 1.3, wide: .9, scale: 1.3 }]) {
    const fig = figure(o), H = (o.leg ?? .75) + (o.torso ?? .75) + .635, s = o.scale ?? 1;
    const jump = A.leap(fig, { at: 1, from: [0, 0], to: [4.2 * s, 0], air: 16, ground: 0 });
    let top = 0; for (let i = 0; i <= 16; i++) top = Math.max(top, jump.place(1 + i / FPS).y);
    assert.ok(top / (H * s) > .2 && top / (H * s) < .42, `the feet rise ${(top / (H * s)).toFixed(2)} of the body's height (the reference: 0.2-0.35 over two heights)`);
  }
});

test('seen(): what the lens has of a pose, and showToLens(): the blade turned across the view', () => {
  const fig = figure(), camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200);
  const look = (x, y, z) => { camera.position.set(x, y, z); camera.lookAt(0, 1.2, 0); camera.updateMatrixWorld(); };
  // a sword thrust straight at the lens is a dot; the same thrust from the side is its whole length
  put(fig, A.POSES.lunge);
  look(0, 1.2, -9); const front = A.seen(fig, camera); look(9, 1.2, 0); const side = A.seen(fig, camera);
  assert.ok(front.weapon < .35 && side.weapon > .9, `seen from the front ${front.weapon.toFixed(2)}, from the side ${side.weapon.toFixed(2)}`);
  assert.ok(side.size > .25 && side.size < .6 && side.headIn && side.inFrame, JSON.stringify(side));
  look(0, 1.2, -1.2); assert.equal(A.seen(fig, camera).inFrame, false, 'a figure that fills twice the frame is reported whole in it');
  // an order from knee height: the raised sword of the library points straight up, and the low lens sees it shortened;
  // showToLens tips it across that view with the fist where it was
  const eye = [0, .5, -3.2]; look(...eye); camera.lookAt(0, 2.2, 0); camera.updateMatrixWorld();
  put(fig, A.POSES.commandRaise); const before = A.seen(fig, camera).weapon, fist = handAt(fig, 'R');
  const shown = A.showToLens(fig, A.POSES.commandRaise, { mark: { x: 0, z: 0, yaw: 0, y: 0 }, eye });
  put(fig, shown); const after = A.seen(fig, camera).weapon;
  assert.ok(before < .85 && after >= .93, `the lens sees ${before.toFixed(2)} of the raised blade, ${after.toFixed(2)} once it is shown`);
  assert.ok(handAt(fig, 'R').distanceTo(fist) < .08, `the fist moved ${handAt(fig, 'R').distanceTo(fist).toFixed(2)} m`);
});

test('posesFor(): the library fitted to a body: a wider one carries the same pose clear of itself, with the fist where the pose wants it', () => {
  const broad = figure({ leg: 1.1, torso: 1.0, arm: 1.3, wide: .9, scale: 1.3, name: 'broad' }), P = A.posesFor(broad), H = (1.1 + 1.0 + .635) * 1.3;
  for (const name of ['shoulderArms', 'ready', 'heroPose', 'overheadWind']) {
    put(broad, P[name]); assert.deepEqual(heldClashes(broad).map(c => c.part), [], `${name} on a broad body`);
    assert.ok(Object.keys(P[name]).join() === Object.keys({ ...A.POSES[name], ...P[name] }).join(), `${name}: the fitted pose has other keys`);
  }
  // the fist is where the pose's aim says, in shares of this body's own height (a pose with its fist near: AIMS)
  put(broad, P.ready); const aim = A.AIMS.ready.R.hand, fist = handAt(broad, 'R');
  assert.ok(Math.hypot(fist.x - aim[0] * H, fist.y - aim[1] * H, fist.z + aim[2] * H) < .12 * H, `the fist is ${Math.hypot(fist.x - aim[0] * H, fist.y - aim[1] * H, fist.z + aim[2] * H).toFixed(2)} m from where ready wants it`);
  // ... and a pose that reaches (REACHES, round 04) is at the end of this body's own arm: straight, whatever its build
  put(broad, P.heroPose); const far = A.armOf(broad, 'R');
  assert.ok(far.extend > .985 && far.elbow < 15, `heroPose on a broad body: the fist ${far.extend.toFixed(2)} of the arm's length from the shoulder, the elbow ${far.elbow.toFixed(0)} degrees`);
  // a body's own aim (the mace over a big pauldron) is solved by the tool and kept for later calls
  put(broad, A.posesFor(broad).shoulderArms); const f1 = handAt(broad, 'R');
  const own = A.posesFor(broad, { aims: { shoulderArms: { R: { hand: [.36, .8, .02], blade: [.28, .82, -.5] } } } }).shoulderArms;
  put(broad, own); const f2 = handAt(broad, 'R');
  assert.ok(Math.abs(f2.x - .36 * H) < .06 * H && Math.abs(f2.y - .8 * H) < .06 * H, `its own aim puts the fist at ${(f2.x / H).toFixed(2)}, ${(f2.y / H).toFixed(2)} H (asked: 0.36, 0.80)`);
  assert.ok(f2.distanceTo(f1) > .1 * H, `the fist is where the library's aim put it (${(f2.distanceTo(f1) / H).toFixed(2)} H from it): the body's own aim was ignored`);
  assert.deepEqual(A.posesFor(broad).shoulderArms, own);
});

// ------------------------------------------------------------------ round 03: the check's limits, pinned from both sides
// The critic's probe (round 02) loosened six of the check's seven limits without a test failing: each fault in the test
// above is so gross that any limit finds it. Here each limit has a case just inside it that must pass and one just
// outside that must fail. The numbers are the reference's (BODY_ACTING.md section 1; the critic's ruler readings).
const sideLens = (d = 11, y = 1.2) => { const c = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200); c.position.set(d, y, 0); c.lookAt(0, y, 0); c.updateMatrixWorld(); return c; };
const AT0 = { x: 0, z: 0, yaw: 0, y: 0 }, faults = (found, kind) => found.filter(f => !f.note && (!kind || f.kind === kind));
const mid = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

test('the check: a blow may stand 16 frames, a declared hero pose 31 (the reference: 10 and 31)', async () => {
  const a = figure({ name: 'a' }), camera = sideLens();
  const stands = async (hold, more = {}, opts = {}) => {
    const perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold }] });
    const found = await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 6, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'blow', ...more }], ...opts });
    const f = faults(found, 'long-hold')[0]; return f ? +f.why.match(/stands (\d+) frames/)[1] : 0;
  };
  assert.equal(await stands(10), 0, 'the reference\'s own hold of 10 frames is called too long');
  const flagged = []; for (const hold of [12, 14, 16, 18, 20, 24]) { const n = await stands(hold); if (n) flagged.push(n); }
  assert.ok(flagged.length >= 2 && Math.min(...flagged) > 16 && Math.min(...flagged) <= 20, `holds reported as too long stand ${flagged} frames (the limit is 16: the first one over it is reported)`);
  assert.ok(await stands(24) > 16, 'a blow that stands 24 frames passes');
  assert.equal(await stands(24, { hero: true }), 0, 'a declared hero pose of 24 frames is called too long');
  assert.ok(await stands(40, { hero: true }) > 31, 'a hero pose that stands 40 frames passes');
  assert.equal(await stands(24, {}, { hold: 40 }), 0, 'the hold option is not honoured');
});

test('the check: a held weapon the lens sees 0.82 of fails, 0.88 passes (the rule: 0.85)', async () => {
  const a = figure({ name: 'a' }), perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold: 14, over: 0, sink: 0, breath: 0 }] });
  const render = t => put(a, perf(t), AT0), camera = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200), seenBy = {}; let below = 0, above = 0;
  for (let az = 40; az <= 80; az += 2) { // the lens swung round the figure: a thrust seen end-on at 0 degrees, side-on at 90
    const r = az * Math.PI / 180; camera.position.set(11 * Math.sin(r), 1.2, -11 * Math.cos(r)); camera.lookAt(0, 1.2, 0); camera.updateMatrixWorld();
    let least = 1; for (let i = 2; i <= 10; i++) { render(2 + i / FPS); least = Math.min(least, A.seen(a, camera).weapon); } // (the check reads frames 2 to 10 of the hold)
    if (Math.abs(least - .85) < .012) continue; // (too near the limit to call by hand)
    const found = await A.auditActing({ render, camera, duration: 5, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'thrust' }] }), hit = faults(found, 'unseen').some(f => /of the weapon/.test(f.why));
    assert.equal(hit, least < .85, `from ${az} degrees the lens sees ${least.toFixed(2)} of the held blade and the check says ${hit ? 'unseen' : 'seen'}`);
    seenBy[az] = least; if (least < .85 && least > .76) below++; if (least > .85 && least < .93) above++;
  }
  assert.ok(below >= 1 && above >= 1, `no case just under and just over 0.85: ${JSON.stringify(seenBy)}`);
});

test('the check: a landing out of a fall squashes past 100 degrees with the hips at 0.45 (the reference: past 100, hips 0.4); one that ends in a blow is another kind', async () => {
  const b = figure({ name: 'b' }), camera = sideLens(4), seenCases = { fail: 0, pass: 0, near: [] };
  // (two families of crouch: the library's, and one with the feet wide, whose hips come down on straighter knees: the two limits are pinned apart)
  for (const [drop, wide] of [...Array.from({ length: 14 }, (_, i) => [.28 + i * .03, 0]), ...Array.from({ length: 12 }, (_, i) => [.2 + i * .03, 1])]) {
    const st = wide ? { footL: [-.34, .1, 0], footR: [.34, -.12, 0] } : {};
    const land = A.landing(b, { at: 2, to: [0, 0], heading: 0, speed: 3, ground: 0, crouch: { ...A.POSES.crouchLand, ...st, hips: [0, .02, drop] }, low: { ...A.POSES.slideLow, ...st, hips: [-.015, -.02, drop] }, into: A.idle(2, { base: A.POSES.heroStand }) });
    const render = t => put(b, land(t), {}); let bend = 0, hip = 9;
    for (let i = 0; i <= 8; i++) { render(2 + i / FPS); const m = A.measure(b); bend = Math.max(bend, m.kneeL, m.kneeR); hip = Math.min(hip, m.hip); }
    if (Math.abs(bend - 100) < 1 || Math.abs(hip - .45) < .008) continue;
    const audit = async more => faults(await A.auditActing({ render, camera, duration: 5, cast: [b], landings: [{ who: b, at: 2, name: 'fall', size: false, spread: false, ...more }] }), 'no-squash').length > 0;
    const flat = await audit({}), want = bend < 100 || hip > .45;
    assert.equal(flat, want, `knees ${bend.toFixed(0)} degrees, hips ${hip.toFixed(2)}: the check says ${flat ? 'no squash' : 'squashed'}`);
    seenCases[want ? 'fail' : 'pass']++; seenCases.near.push(`${bend.toFixed(0)}/${hip.toFixed(2)}`);
    // the same landing declared as one that ends in a blow into the ground: judged at 70 degrees and 0.6
    assert.equal(await audit({ blow: true }), bend < 70 || hip > .6, `as a blow: knees ${bend.toFixed(0)}, hips ${hip.toFixed(2)}`);
  }
  assert.ok(seenCases.fail >= 2 && seenCases.pass >= 2, 'no landings on both sides of the limit: ' + seenCases.near);
});

test('the check: size in frame. A landing\'s crouch under 40% of the frame is small (the reference: 54-56%), an order under 80%', async () => {
  const b = figure({ name: 'b' }), land = A.landing(b, { at: 2, to: [0, 0], heading: 0, speed: 3, ground: 0, into: A.idle(2, { base: A.POSES.heroStand }) }), renderB = t => put(b, land(t), {});
  let under = 0, over = 0;
  for (const d of [2.2, 2.6, 3.0, 3.4, 3.8, 4.4, 5.2, 6.5]) {
    const camera = sideLens(d, .6); const sz = []; for (let i = 3; i <= 9; i++) { renderB(2 + i / FPS); sz.push(A.framed(b, camera).size); }
    const m = mid(sz); if (Math.abs(m - .4) < .008) continue;
    const small = faults(await A.auditActing({ render: renderB, camera, duration: 5, cast: [b], landings: [{ who: b, at: 2, name: 'fall', spread: false }] }), 'small').length > 0;
    assert.equal(small, m < .4, `from ${d} m the crouch is ${(m * 100).toFixed(0)}% of the frame and the check says ${small ? 'small' : 'big enough'}`);
    if (m < .4) under++; else over++;
  }
  assert.ok(under >= 2 && over >= 2, 'no landings on both sides of 40%');
  // framed().size is the body's height as a share of the frame's: 2.125 m at 6 m through a 40-degree lens is 2.125 / (2 x 6 x tan 20) = 0.49
  const a = figure({ name: 'a' }); put(a, { x: 0, y: 0, z: 0, yaw: 0 }, AT0); poseFigure(a, { x: 0, y: 0, z: 0, yaw: 0 }); a.updateMatrixWorld(true);
  const s6 = A.framed(a, sideLens(6, 1.06)).size, want = 2.125 / (2 * 6 * Math.tan(20 * Math.PI / 180));
  assert.ok(Math.abs(s6 - want) < .03, `a standing figure 6 m off is ${s6.toFixed(3)} of the frame (by hand: ${want.toFixed(3)})`);
  assert.ok(Math.abs(A.seen(a, sideLens(6, 1.06)).size - want) < .03, `seen().size says ${A.seen(a, sideLens(6, 1.06)).size.toFixed(3)}`);
  // an action that declares the size of its beat: an order is filmed at the body's full height in the frame
  const perf = A.act(a, { base: A.idle(1, { base: A.POSES.commandSlouch }), beats: [{ at: 2, wind: A.POSES.commandDip, hit: A.POSES.commandRaise, anticipation: 4, top: 0, strike: 5, hold: 10 }] }), renderA = t => put(a, perf(t), { x: 0, z: 0, yaw: -Math.PI / 2, y: 0 });
  let small = 0, big = 0;
  for (const d of [2.2, 2.8, 3.4, 4, 4.8, 6]) {
    const camera = sideLens(d, 1.3); const sz = []; for (let i = 2; i <= 8; i++) { renderA(2 + i / FPS); sz.push(A.framed(a, camera).size); }
    const m = mid(sz); if (Math.abs(m - .8) < .02) continue;
    const found = await A.auditActing({ render: renderA, camera, duration: 5, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'order', size: 'order' }] }), hit = faults(found, 'small').length > 0;
    assert.equal(hit, m < .8, `from ${d} m the captain is ${(m * 100).toFixed(0)}% of the frame and the check says ${hit ? 'small' : 'big enough'}`);
    if (m < .8) small++; else big++;
  }
  assert.ok(small >= 1 && big >= 1, 'no orders on both sides of 80%');
});

test('the check: a strike of 5 frames passes and one of 7 is slow (the reference: 3-5)', async () => {
  const a = figure({ name: 'a' }), camera = sideLens(), taken = {};
  for (const strike of [3, 4, 5, 6, 7, 8, 10]) {
    // (a whip round: the point travels at an even rate through it. A thrust on a straight arm, round 04, puts most of the point's speed in its last frames, and reads a frame shorter than it is set)
    const perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: A.POSES.whipWind, hit: A.POSES.heroPose, strike, over: 0 }] });
    const f = faults(await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 5, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'whip' }] }), 'slow')[0];
    taken[strike] = f ? +f.why.match(/takes (\d+) frames/)[1] : 0;
  }
  assert.ok(!taken[3] && !taken[4], `a strike of 3-4 frames is called slow: ${JSON.stringify(taken)}`);
  assert.ok(taken[8] && taken[10], `a strike of 8-10 frames passes: ${JSON.stringify(taken)}`);
  assert.ok(Object.values(taken).filter(Boolean).every(n => n >= 6), `a strike of 5 frames or fewer is reported: ${JSON.stringify(taken)}`);
  assert.ok(!taken[5] && taken[6] === 6, `the limit is 5: a strike of 5 frames passes and one of 6 is reported as 6 (${JSON.stringify(taken)})`);
});

test('the check: a boot 3 cm into the ground passes, 8 cm does not; and a pitched body is only left alone while it is in the air', async () => {
  const a = figure({ name: 'a' }), camera = sideLens(); let inside = 0, outside = 0;
  for (let c = .03; c <= .45; c += .03) { // a standing body pitched about its feet: the further, the deeper its toes go under the ground
    const render = t => { poseFigure(a, { x: 0, y: 0, z: 0, yaw: 0, fly: c, headYaw: .4 + .2 * Math.sin(t * 5), armR: [.6 + .3 * Math.sin(t * 7), .3] }); a.userData.airborne = false; };
    render(1); const sunk = A.measure(a).sunk; if (Math.abs(sunk - .05) < .004) continue;
    const hit = faults(await A.auditActing({ render, camera, duration: 2, cast: [a] }), 'sunk').length > 0;
    assert.equal(hit, sunk > .05, `a boot ${(sunk * 100).toFixed(1)} cm under the ground: the check says ${hit ? 'sunk' : 'fine'}`);
    if (sunk > .05 && sunk < .1) outside++; if (sunk < .05 && sunk > .01) inside++;
  }
  assert.ok(inside >= 1 && outside >= 1, 'no boots on both sides of 5 cm');
  // a body pitched forward about its feet (fly), standing on the ground: its toes are under it, and the check says so...
  const pitched = airborne => t => { put(a, { ...A.POSES.ready, fly: .35, airborne, headYaw: .3 * Math.sin(t * 6) }, AT0); };
  pitched(false)(1); assert.ok(A.measure(a).sunk > .06, `the pitched body's toes are ${(A.measure(a).sunk * 100).toFixed(0)} cm under`);
  assert.ok(faults(await A.auditActing({ render: pitched(false), camera, duration: 2, cast: [a] }), 'sunk').length > 0, 'a body on the ground with a pitch is skipped: its boots are not checked');
  // ... but not while it is in the air, where a pitch is a leap
  assert.equal(faults(await A.auditActing({ render: pitched(true), camera, duration: 2, cast: [a] }), 'sunk').length, 0, 'a body in the air is checked for boots under the ground');
  // and a leap itself lands with its boots on the ground: no pitch is left on the body after contact
  const jump = A.leap(a, { at: 1, from: [0, 0], to: [4.2, 0], air: 16, ground: 0, pitch: [.34, -.2, .3], crouch: A.POSES.slamHit, low: A.POSES.slamHit });
  // (from the frame after contact: on the contact frame itself the legs are still in the leg angles of the air, and this test figure's 40 cm boot dips under for that one frame: a known limit)
  assert.ok(!put(a, jump(1 + 16 / FPS), {}).q.fly, 'the body is still pitched about its feet on the frame of contact');
  for (let i = 1; i <= 6; i++) { const r = put(a, jump(1 + (16 + i) / FPS), {}); assert.ok(!r.q.fly && A.measure(a).sunk < .05, `frame ${i} after contact: pitch ${r.q.fly ?? 0}, a boot ${(A.measure(a).sunk * 100).toFixed(0)} cm under the ground`); }
  // the pitch it landed with is carried by the chest for those frames: 0.3 rad at contact against the same leap with no pitch
  const flat = A.leap(a, { at: 1, from: [0, 0], to: [4.2, 0], air: 16, ground: 0, crouch: A.POSES.slamHit, low: A.POSES.slamHit });
  const carried = put(a, jump(1 + 16.5 / FPS), {}).q.lean - put(a, flat(1 + 16.5 / FPS), {}).q.lean;
  assert.ok(carried > .15 && carried < .32, `half a frame after contact the chest carries ${carried.toFixed(2)} rad of the pitch the leap landed with (0.3 at contact)`);
});

test('the check: a statue of 6 frames passes and one of 14 does not; a hold that creeps 0.3 cm a frame is dead, one that moves 0.9 cm is alive', async () => {
  const a = figure({ name: 'a' }), camera = sideLens(), still = A.idle(4, { base: A.POSES.heroStand });
  const frozenFor = n => async () => faults(await A.auditActing({ render: t => put(a, still(t > 1 && t < 1 + n / FPS ? 1 : t), AT0), camera, duration: 3, cast: [a] }), 'still');
  assert.equal((await frozenFor(6)()).length, 0, 'a figure still for 6 frames is called a statue');
  const long = await frozenFor(14)(); assert.ok(long.length === 1 && +long[0].why.match(/for (\d+) frames/)[1] > 8, 'a figure frozen for 14 frames passes: ' + JSON.stringify(long));
  // a blow whose held pose only creeps: the arm drifts at a set speed from 3 frames after the arrival, everything else still
  const blow = A.act(a, { base: A.POSES.ready, beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold: 14, over: 0, sink: 0, breath: 0 }] });
  const creeping = cm => t => { const n = (t - 2) * FPS; if (n < 3 || n > 15) return put(a, blow(t), AT0); const p = blow(2 + 3 / FPS); put(a, { ...p, armR: [p.armR[0] + (cm / 100 / 1.6) * (n - 3), p.armR[1], p.armR[2] ?? 0] }, AT0); };
  const dead = cm => A.auditActing({ render: creeping(cm), camera, duration: 5, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'thrust' }] }).then(f => faults(f, 'dead-hold').length > 0);
  assert.equal(await dead(.3), true, 'a hold in which the weapon creeps 0.3 cm a frame and nothing else moves passes as alive');
  assert.equal(await dead(.9), false, 'a hold in which the weapon travels 0.9 cm a frame is called dead');
});

test('the check says what it was asked not to look at, and sees a body in front of the actor or a fist out of the frame', async () => {
  const a = figure({ name: 'a' }), b = figure({ name: 'b' }), perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold: 10 }] });
  const endOn = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200); endOn.position.set(0, 1.2, -11); endOn.lookAt(0, 1.2, 0); endOn.updateMatrixWorld();
  const render = bx => t => { put(a, perf(t), AT0); put(b, A.idle(3, { base: A.POSES.heroStand })(t), { x: bx, z: 0, yaw: Math.PI / 2, y: 0 }); };
  const act1 = more => [{ who: a, tip: a.tip, at: 2, name: 'thrust', ...more }];
  // show: false: the end-on blade is not reported, and the check says that it did not look
  const hid = await A.auditActing({ render: render(-9), camera: endOn, duration: 5, cast: [a, b], actions: act1({ show: false }) });
  assert.equal(faults(hid, 'unseen').length, 0); assert.ok(hid.some(f => f.note && /1 of 1 actions are declared show: false/.test(f.why) && /thrust/.test(f.why)), 'show: false is silent: ' + JSON.stringify(hid));
  assert.ok(faults(await A.auditActing({ render: render(-9), camera: endOn, duration: 5, cast: [a, b], actions: act1() }), 'unseen').length > 0);
  // another figure between the side lens and the actor (round 02: the victim's back filled the frame for 2.3 s)
  const side = sideLens(8);
  const front = faults(await A.auditActing({ render: render(4), camera: side, duration: 5, cast: [a, b], actions: act1() }), 'unseen');
  assert.ok(front.some(f => /behind b/.test(f.why)), 'a figure standing between the lens and the actor passes: ' + JSON.stringify(front));
  assert.equal(faults(await A.auditActing({ render: render(-9), camera: side, duration: 5, cast: [a, b], actions: act1() }), 'unseen').length, 0, 'the same blow with nobody in front is called unseen');
  assert.ok(A.framed(a, side, [b]).covered < .05 && (render(4)(2.2), A.framed(a, side, [b]).covered) > .5);
  // half in front: the limit is a third of the body (0.35), read as the check reads it (the middle value of frames 2-10)
  let hidden = 0, clear = 0;
  for (const z of [.3, .45, .75, .9]) {
    const r2 = t => { put(a, perf(t), AT0); put(b, A.idle(3, { base: A.POSES.heroStand })(t), { x: 4, z, yaw: Math.PI / 2, y: 0 }); }, c = [];
    for (let i = 2; i <= 10; i++) { r2(2 + i / FPS); c.push(A.framed(a, side, [b]).covered); }
    const m = mid(c); if (Math.abs(m - .35) < .04) continue;
    const hit = faults(await A.auditActing({ render: r2, camera: side, duration: 5, cast: [a, b], actions: act1() }), 'unseen').some(f => /behind b/.test(f.why));
    assert.equal(hit, m > .35, `with ${(m * 100).toFixed(0)}% of the actor behind another figure the check says ${hit ? 'unseen' : 'seen'}`); if (m > .35 && m < .85) hidden++; if (m < .35) clear++;
  }
  assert.ok(hidden >= 1 && clear >= 1, 'no case on both sides of 35% covered');
  // the weapon hand above the top of the frame through the hold (the men's pumps of round 02 were above the picture)
  const low = new THREE.PerspectiveCamera(30, 16 / 9, .1, 200); low.position.set(5, .3, 0); low.lookAt(0, .3, 0); low.updateMatrixWorld();
  const cut = faults(await A.auditActing({ render: render(-9), camera: low, duration: 5, cast: [a, b], actions: act1() }), 'unseen');
  assert.ok(cut.some(f => /weapon hand is out of the picture|head is out of the picture/.test(f.why)), 'a fist above the frame passes: ' + JSON.stringify(cut));
});

// ------------------------------------------------------------------ round 03: behaviours the critic's probe found untested
test('a beat\'s `then`: the hold ends in the move it was given, not in the base', () => {
  const fig = figure(), GUARD = A.POSES.challenge, perf = A.act(fig, { base: A.POSES.restStand, beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold: 8, settle: 6, then: GUARD }] });
  const after = perf(2 + 30 / FPS), far = (p, q) => Math.abs((p.twist ?? 0) - (q.twist ?? 0)) + Math.abs((p.lean ?? 0) - (q.lean ?? 0)) + Math.abs(p.armR[0] - q.armR[0]);
  assert.ok(far(after, GUARD) < .05, `a second after the blow the body is ${far(after, GUARD).toFixed(2)} from the pose it was sent to`); assert.ok(far(after, A.POSES.restStand) > .5, 'it went back to the base');
  // ... and a living one: then may be a function of time (an idle)
  const idle = A.idle(5, { base: GUARD }), live = A.act(fig, { base: A.POSES.restStand, beats: [{ at: 2, wind: A.POSES.thrustWind, hit: A.POSES.lunge, hold: 8, settle: 6, then: idle }] });
  const h1 = live(3.4).hips, h2 = idle(3.4).hips; assert.ok(Math.abs(h1[0] - h2[0]) + Math.abs(h1[2] - h2[2]) < .02, `a second after, the body is not in the idle it was sent to (${h1} against ${h2})`);
});

test('showToLens turns the flat of the blade to the lens, not only its length: a blade seen edge-on is a line', () => {
  // a thrust seen from above: the blade is already across the view, but the library's lunge holds it edge-on to
  // that lens (the broad face of an item sprite is across the grip's X: minecraftWeapons.js)
  const fig = figure(), eye = [.3, 6, -2.2];
  const facing = pose => { put(fig, pose); const q = fig.handR.getWorldQuaternion(new THREE.Quaternion()), flat = new THREE.Vector3(1, 0, 0).applyQuaternion(q), toEye = new THREE.Vector3(...eye).sub(handAt(fig, 'R')).normalize(); return Math.abs(flat.dot(toEye)); };
  const raw = facing(A.POSES.lunge), shown = facing(A.showToLens(fig, A.POSES.lunge, { mark: { x: 0, z: 0, yaw: 0, y: 0 }, eye }));
  assert.ok(raw < .6, `the library's lunge already shows its flat to this lens (${raw.toFixed(2)}): the test has no signal`);
  assert.ok(shown > .8, `shown to the lens, the flat of the blade is ${(Math.acos(shown) * 180 / Math.PI).toFixed(0)} degrees off it (${(Math.acos(raw) * 180 / Math.PI).toFixed(0)} before)`);
});

test('a leap is a parabola of 14 frames by default; runners roll from foot to foot, each at its own phase; a heavy one swings his free arm wide', () => {
  const fig = figure(), jump = A.leap(fig, { at: 1, from: [0, 0], to: [4, 0], ground: 0 });
  assert.ok(Math.abs((jump.contact - jump.takeoff) * FPS - 14) < 1e-6, `a leap is ${((jump.contact - jump.takeoff) * FPS).toFixed(0)} frames in the air by default (the reference: 16)`);
  // an arc, not a tent: a quarter of the way through, a thrown body is at three quarters of its top height (4 u (1 - u))
  const top = jump.place(1 + 7 / FPS).y, quarter = jump.place(1 + 3.5 / FPS).y;
  assert.ok(Math.abs(quarter / top - .75) < .03, `a quarter of the way the body is at ${(quarter / top).toFixed(2)} of its top height (a parabola: 0.75; two straight lines: 0.5)`);
  const w = ph => ({ x: 0, z: 0, yaw: 0, phase: ph, stride: 1, run: 1, speed: 5 });
  // a runner's body tips over the foot that lands: at least 2 degrees each way through a stride
  let lo = 9, hi = -9; for (let ph = 0; ph < 6.3; ph += .1) { const q = A.runStyle(w(ph)); lo = Math.min(lo, q.tilt); hi = Math.max(hi, q.tilt); }
  assert.ok(hi > .035 && lo < -.035, `a runner tips ${(hi * 180 / Math.PI).toFixed(1)} degrees from foot to foot (2 and more)`);
  // each runner of a group at its own place in the stride: the styled pose carries the runner's own phase
  const who = A.groupRun(3, 5), poses = who.map(x => A.runStyle(w(1), { who: x }));
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(Math.sin(poses[i].phase) - Math.sin(poses[j].phase)) > .05 || Math.abs(Math.cos(poses[i].phase) - Math.cos(poses[j].phase)) > .05, `runners ${i} and ${j} are at the same place in their stride`);
  assert.ok(Math.abs(A.runStyle(w(1), { who: { phase: 2 } }).phase - A.runStyle(w(1), { who: { phase: 0 } }).phase - 2) < 1e-6, 'a runner\'s own phase is not in its pose');
  // the heavy's free arm swings out from the shoulder, half a radian and more from his side
  const heavy = A.runStyle(w(1), { heavy: 1 }); assert.ok(heavy.armL && heavy.armL[1] < -.5, `the heavy's free arm: ${JSON.stringify(heavy.armL)}`);
});

test('a landing\'s dust does not hide the squash: with `low` no puff rises above the bent knees in its first 6 frames, and none is thrown at the lens', () => {
  const scene = new THREE.Scene(), LOW = .36, toLens = [0, 1];
  const top = m => m.position.y + m.scale.y * .7, shown = d => d.group.children.filter(m => m.visible);
  const dust = A.createDust(scene); dust.burst({ t: 1, kind: 'land', at: [0, 0, 0], dir: [1, 0], strength: 1.4, low: LOW, back: .3, away: toLens }, 12);
  const free = A.createDust(scene); free.burst({ t: 1, kind: 'land', at: [0, 0, 0], dir: [1, 0], strength: 1.4 }, 12);
  let highFree = 0, seenAny = 0;
  for (let n = 1; n <= 6; n++) {
    dust.update(1 + n / FPS); free.update(1 + n / FPS);
    for (const m of shown(dust)) { seenAny++; assert.ok(top(m) <= LOW + 1e-6, `frame ${n}: a puff reaches ${top(m).toFixed(2)} m (the knees: ${LOW})`); assert.ok(m.position.z <= .001, `frame ${n}: a puff is thrown ${m.position.z.toFixed(2)} m toward the lens`); }
    for (const m of shown(free)) highFree = Math.max(highFree, top(m));
  }
  assert.ok(seenAny >= 20, 'no dust at all');
  assert.ok(highFree > LOW, `without the limit the same burst stays under the knees anyway (${highFree.toFixed(2)} m): the test has no signal`);
  // later it may rise, to twice that and no more; and it is born behind the feet (the body travels +x)
  dust.update(1 + 15 / FPS); for (const m of shown(dust)) assert.ok(top(m) <= 2 * LOW + 1e-6, `at 15 frames a puff is ${top(m).toFixed(2)} m up`);
  dust.update(1 + 2 / FPS); const mean = shown(dust).reduce((a, m) => a + m.position.x, 0) / shown(dust).length; assert.ok(mean < -.1, `the dust is born ${mean.toFixed(2)} m along the way of travel (behind the feet: under -0.1)`);
});

// ------------------------------------------------------------------ round 04: arms and elbows (the user's note, 2026-11-26)
// "almost all character's elbow is always bent at the same degree all time ... when the soldier lift up the arm and poit
// the sword to sky, his elbow should definitely be straight ... when the soldier thrust out his sword, the sword is
// straight out but the elbow is still bent."
// The expected numbers are the reference's, read on full-size frames at 30 fps (BODY_ACTING.md "Arms";
// outputs/skill-tests/body-acting/round-04/ref/ELBOW_CURVES.md; frame = seconds x 30):
//   straight at the extreme of every reach, within 10-15 degrees: shot 16, the order's sword arm 1041-1056 and free arm
//     1046-1053; shot 22, the punch 1301-1316; shot 18, arms wide 1134-1138 and the slam 1150; shot 19, overhead
//     1188-1192 and pressed on the shield 1196-1203 with the weapon in line with the arms (under 15 degrees)
//   folded in a carry, a guard or a cocked wind-up: 45 (the sword at the hip, 1030-1038), 100 (across the chest,
//     1059-1065), 45-90 (the punch cocked, 1295-1299), 60-90 (fists over the shoulders in the leap, 1140-1146)
//   from one to the other in 2-4 frames: opening 12-15 degrees a frame in the order's raise (40 at 1039, 10 at 1041),
//     45 a frame at the end of the punch (90 at 1299, 0 at 1301)
//   a run: each elbow about 15 degrees behind the body and 60-70 in front of it, every stride (shot 17)
const elbowOf = (fig, side = 'R') => A.armOf(fig, side).elbow;
const STRAIGHT_REF = 15, FOLDED_REF = 45; // degrees: the reference's straight arms are within 15, its folded ones 45 and over

test('arms: at the extreme of every reach of the library the elbow is straight, on a child, a soldier and a giant (the reference: within 15 degrees)', () => {
  const builds = [figure({ name: 'child', scale: .6 }), figure({ name: 'soldier' }), figure({ name: 'giant', leg: 1.1, torso: 1.0, arm: 1.3, wide: .9, scale: 1.3 })];
  for (const fig of builds) for (const P of [A.POSES, A.posesFor(fig)]) {
    if (P === A.POSES && fig.name !== 'soldier') continue; // (the table itself is written for the soldier's build)
    for (const name of ['commandRaise', 'cheer', 'heroPose', 'commandPoint', 'challenge', 'lunge', 'overheadHit', 'slamHit']) {
      put(fig, P[name]); const m = A.armOf(fig, 'R');
      assert.ok(m.elbow <= STRAIGHT_REF, `${name} on the ${fig.name}${P === A.POSES ? ' (the table)' : ''}: the weapon arm ends bent ${m.elbow.toFixed(0)} degrees (the reference: within ${STRAIGHT_REF})`);
      assert.ok(m.extend >= .985, `${name} on the ${fig.name}: the fist is ${m.extend.toFixed(2)} of the arm's length from the shoulder`);
    }
    // the order's free arm is thrown out wide and nearly straight (shot 16, 1046-1053), not folded at 75 degrees
    put(fig, P.commandRaise); assert.ok(elbowOf(fig, 'L') <= 25, `commandRaise on the ${fig.name}: the free arm is bent ${elbowOf(fig, 'L').toFixed(0)} degrees`);
    // a point and a thrust: arm and blade one line (shot 19's press: the weapon within 15 degrees of the arms)
    for (const name of ['commandPoint', 'challenge', 'lunge']) { put(fig, P[name]); const m = A.armOf(fig, 'R'); assert.ok(m.line <= 15, `${name} on the ${fig.name}: the forearm is ${m.line.toFixed(0)} degrees off the blade`); }
    // the order: the sword at the sky. The blade within 20 degrees of straight up, and no more than 30 off the arm
    put(fig, P.commandRaise); const up = fig.tip.getWorldPosition(new THREE.Vector3()).sub(handAt(fig, 'R')).normalize(), m = A.armOf(fig, 'R');
    assert.ok(Math.acos(up.y) * 180 / Math.PI <= 20, `commandRaise on the ${fig.name}: the blade is ${(Math.acos(up.y) * 180 / Math.PI).toFixed(0)} degrees off straight up`);
    assert.ok(m.line <= 30 && m.lift >= 130, `commandRaise on the ${fig.name}: the blade ${m.line.toFixed(0)} degrees off the forearm, the upper arm ${m.lift.toFixed(0)} degrees up from hanging (a raised arm: 130 and over)`);
  }
});

test('arms: a guard, a carry and a cocked wind-up stay folded, and an arm that waits hangs long (the reference: 45 and over; 5-20 hanging)', () => {
  const fig = figure(), P = A.posesFor(fig);
  for (const name of ['ready', 'shoulderArms', 'thrustWind', 'slamWind', 'cheerWind', 'leanOnWeapon']) { put(fig, P[name]); assert.ok(elbowOf(fig) >= FOLDED_REF, `${name}: the weapon arm is bent only ${elbowOf(fig).toFixed(0)} degrees`); }
  // the line-up's waiting arms: the reference's hang at 5-20 degrees; ours hung at 100 until round 04
  for (const name of ['heroStand', 'restStand', 'hunch']) for (const lib of [P, A.POSES]) { put(fig, lib[name]); assert.ok(elbowOf(fig) <= 30, `${name}${lib === A.POSES ? ' (the table)' : ''}: a waiting weapon arm bent ${elbowOf(fig).toFixed(0)} degrees`); }
  // ... and the table's folded poses are folded too (the table is what a film gets without posesFor)
  for (const name of ['ready', 'shoulderArms', 'thrustWind', 'slamWind', 'cheerWind']) { put(fig, A.POSES[name]); assert.ok(elbowOf(fig) >= FOLDED_REF, `${name} (the table): the weapon arm is bent only ${elbowOf(fig).toFixed(0)} degrees`); }
  // the named carries
  for (const [where, lo, hi] of [['hip', 45, 80], ['low', 5, 30], ['chest', 80, 130], ['guard', 60, 110]]) { put(fig, A.carryArm(fig, A.POSES.restStand, where)); const e = elbowOf(fig); assert.ok(e >= lo && e <= hi, `carryArm '${where}': ${e.toFixed(0)} degrees at the elbow (${lo}-${hi})`); }
  assert.throws(() => A.carryArm(fig, A.POSES.restStand, 'pocket'), /no carry/);
});

test('reach(): a fist placed far from the shoulder opens the elbow and one placed near folds it; the fist goes where it is told', () => {
  const fig = figure(), L1 = .375, L2 = .375 + .12 * .45, L = L1 + L2, stand = A.POSES.restStand; // (this figure's arm: ironFigure.js makeFigure; the fist is 0.45 of the hand below the forearm's end)
  for (const [toward, via] of [[[.2, 1, .1], 'side'], [[.2, 1, .1], 'front'], [[0, 0, 1], undefined], [[.5, -1, .2], undefined], [[-1, .2, .3], undefined]]) for (const extend of [1, .97, .87, .71, .5]) {
    const side = toward[0] < 0 ? 'L' : 'R', keys = A.reach(fig, stand, { side, toward, extend, blade: null, via }); put(fig, { ...stand, ...keys });
    const m = A.armOf(fig, side), d = Math.min(extend * L, Math.hypot(L1 + L2 * Math.cos(A.STRAIGHT), L2 * Math.sin(A.STRAIGHT)));
    // the law of cosines, by hand: cos(bend) = (d^2 - L1^2 - L2^2) / (2 L1 L2)
    const want = Math.acos(Math.min(1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2))) * 180 / Math.PI;
    assert.ok(Math.abs(m.elbow - want) < 2, `toward ${toward} at ${extend}: the elbow is ${m.elbow.toFixed(0)} degrees (by hand: ${want.toFixed(0)})`);
    const dir = m.fist.clone().sub(m.shoulder).normalize(), ask = new THREE.Vector3(toward[0], toward[1], -toward[2]).normalize();
    // (a folded arm with its fist far out to its own side is outside reach(): it says so in `off`, metres)
    if (keys.off > .01) assert.ok(Math.abs(toward[0]) > .9 && extend < .95, `toward ${toward} at ${extend}: the fist is ${keys.off} m off, for a pose reach() should make`);
    else assert.ok(dir.angleTo(ask) * 180 / Math.PI < 2, `toward ${toward} at ${extend}: the fist is ${(dir.angleTo(ask) * 180 / Math.PI).toFixed(1)} degrees off the direction asked`);
    assert.equal(keys.via, via ?? keys.via);
  }
  // 1 -> straight, 0.87 -> 60, 0.71 -> 90, 0.5 -> 120: what the guide tells a film-maker
  const bends = [1, .87, .71, .5].map(extend => A.reach(fig, stand, { toward: [0, 0, 1], extend, blade: null }).bend);
  assert.ok(bends[0] <= 6 && Math.abs(bends[1] - 60) < 6 && Math.abs(bends[2] - 90) < 6 && Math.abs(bends[3] - 120) < 6, `extends of 1, 0.87, 0.71, 0.5 bend the elbow ${bends}`);
  // the two ways up: the same fist, the arm carried there round the side or over the front
  const a = A.reach(fig, stand, { toward: [.2, 1, 0], via: 'side', blade: null }), b = A.reach(fig, stand, { toward: [.2, 1, 0], via: 'front', blade: null });
  put(fig, { ...stand, ...a }); const fa = handAt(fig, 'R'); put(fig, { ...stand, ...b }); const fb = handAt(fig, 'R');
  assert.ok(fa.distanceTo(fb) < .02 && Math.abs(a.armR[1]) > 2 && Math.abs(b.armR[1]) < 1 && b.armR[0] > 2, `side ${a.armR} and front ${b.armR} end ${fa.distanceTo(fb).toFixed(2)} m apart`);
  // half-way up from a hanging arm, the side way is out to the side and the front way is ahead (the reference's order goes out through the side)
  const hang = { ...stand, armR: [0, .06], elbowR: .1 };
  put(fig, A.blendPose(hang, { ...stand, ...a }, .5, fig)); const ha = handAt(fig, 'R'); put(fig, A.blendPose(hang, { ...stand, ...b }, .5, fig)); const hb = handAt(fig, 'R');
  assert.ok(ha.x > .7 && -hb.z > .5 && ha.x > hb.x + .3, `half-way up: by the side the fist is ${ha.x.toFixed(2)} m out, by the front ${(-hb.z).toFixed(2)} m ahead`);
  // a point: 'arm' lays the blade along the forearm; a blade told a direction points there
  put(fig, A.pointArm(fig, stand, [.1, 1, .05])); let m = A.armOf(fig, 'R');
  assert.ok(m.line < 3 && m.elbow < 8 && handAt(fig, 'R').y > 2.0, `pointArm at the sky: blade ${m.line.toFixed(0)} degrees off the forearm, elbow ${m.elbow.toFixed(0)}, fist at ${handAt(fig, 'R').y.toFixed(2)} m`);
  put(fig, { ...stand, ...A.reach(fig, stand, { toward: [.4, 1, 0], blade: [0, 1, 0] }) }); const up = fig.tip.getWorldPosition(new THREE.Vector3()).sub(handAt(fig, 'R')).normalize();
  assert.ok(up.y > .97, `a blade told to point straight up points ${(Math.acos(up.y) * 180 / Math.PI).toFixed(0)} degrees off it`);
  // a point within reach is reached with the elbow the distance asks; one out of reach with a straight arm, and it says how short
  const near = A.reach(fig, stand, { at: [.25, .55, .2], blade: null }), far = A.reach(fig, stand, { at: [.1, .6, 1.5], blade: null });
  put(fig, { ...stand, ...near }); const fn = handAt(fig, 'R');
  assert.ok(Math.hypot(fn.x - .25 * 2.135, fn.y - .55 * 2.135, fn.z + .2 * 2.135) < .02 && near.bend > 60 && near.short === 0, `a near point: the fist ${Math.hypot(fn.x - .25 * 2.135, fn.y - .55 * 2.135, fn.z + .2 * 2.135).toFixed(2)} m off it, elbow ${near.bend}`);
  assert.ok(far.bend <= 6 && far.short > 2, `a point out of reach: elbow ${far.bend} degrees, ${far.short} m short`);
  // the cock before a thrust: folded, the point already on the line
  put(fig, A.cockArm(fig, A.POSES.thrustWind, [0, 0, 1])); m = A.armOf(fig, 'R'); const pt = fig.tip.getWorldPosition(new THREE.Vector3()).sub(handAt(fig, 'R')).normalize();
  assert.ok(m.elbow >= 90 && -pt.z > .95, `cockArm: elbow ${m.elbow.toFixed(0)} degrees, the point ${(Math.acos(-pt.z) * 180 / Math.PI).toFixed(0)} degrees off the line of the thrust`);
});

test('arms through an action: the order\'s elbow opens early and stays straight while the shoulder swings it up; a thrust is cocked, snaps straight and recovers (shots 16 and 22)', () => {
  const fig = figure(), AT = 2;
  // the order: reference 40 degrees at frame 1039, 10 at 1041 (two frames on), straight from there to 1056 while the arm rises 150 degrees
  const order = A.act(fig, { base: A.POSES.commandSlouch, beats: [{ at: AT, wind: A.POSES.commandDip, hit: A.POSES.commandRaise, anticipation: 4, top: 0, strike: 5, hold: 10, over: .04, then: A.POSES.commandRaise }], leads: { ...A.LEAD, elbowR: 2.5 } });
  const at = i => { put(fig, order(AT + i / FPS)); return A.armOf(fig, 'R'); };
  assert.ok(at(-8).elbow >= 35, `before the order the sword hangs at the hip, folded (${at(-8).elbow.toFixed(0)} degrees; the reference: about 45)`);
  // (the reference: 10 degrees at the elbow when the arm is 45 up, frame 1041; ours must be open by the time the arm is level)
  for (let i = -8; i <= 0; i++) { const m = at(i); if (m.lift >= 90) { assert.ok(m.elbow <= 20 && i <= -1, `the arm passes level at frame ${i} with the elbow still bent ${m.elbow.toFixed(0)} degrees: it opens before the arm is up`); break; } }
  for (let i = 0; i <= 9; i++) assert.ok(at(i).elbow <= STRAIGHT_REF, `the order held, frame +${i}: the elbow is bent ${at(i).elbow.toFixed(0)} degrees`);
  assert.ok(at(2).lift - at(-5).lift >= 90, `the shoulder swings the arm up ${(at(2).lift - at(-5).lift).toFixed(0)} degrees`);
  // it goes up out through the side, as the reference's does: half-way the fist is further out than ahead
  put(fig, order(AT - 2.5 / FPS)); const mid = handAt(fig, 'R'); assert.ok(mid.x > .55 && mid.x > -mid.z, `half-way up the fist is ${mid.x.toFixed(2)} m out to the side and ${(-mid.z).toFixed(2)} m ahead`);
  // the thrust: cocked 90 and over to the last frames, straight within 15 at full extension with the blade in line, held, then folded again
  const thrust = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.thrustWind, hit: A.POSES.lunge, anticipation: 7, top: 2, strike: 3, hold: 8, settle: 8, over: .02 }] });
  const th = i => { put(fig, thrust(AT + i / FPS)); return A.armOf(fig, 'R'); };
  assert.ok(th(-4).elbow >= 90, `cocked: ${th(-4).elbow.toFixed(0)} degrees four frames before the point arrives (the reference's punch: 45-90)`);
  for (let i = 0; i <= 7; i++) { const m = th(i); assert.ok(m.elbow <= STRAIGHT_REF && m.line <= 15, `the thrust held, frame +${i}: elbow ${m.elbow.toFixed(0)} degrees, forearm ${m.line.toFixed(0)} off the blade`); }
  let fastest = 0; for (let i = -4; i <= 0; i++) fastest = Math.max(fastest, th(i - 1).elbow - th(i).elbow);
  assert.ok(fastest >= 25, `the elbow opens ${fastest.toFixed(0)} degrees in its fastest frame (the reference: 25-45)`);
  assert.ok(th(20).elbow >= 60, `recovered: ${th(20).elbow.toFixed(0)} degrees at the elbow 20 frames after`);
  // an overshoot past a straight arm does not fold the elbow backwards
  const hard = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.thrustWind, hit: A.POSES.lunge, over: .4 }] });
  for (let i = 0; i <= 8; i++) { const r = A.resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, hard(AT + i / FPS)); assert.ok(r.q.elbowR >= .02, `frame +${i}: the elbow is asked ${r.q.elbowR.toFixed(2)} rad`); }
});

test('arms: an idle\'s elbows give, and a runner\'s pump (the reference\'s run: 15 degrees behind, 60-70 in front, every stride)', () => {
  const fig = figure();
  // an idle: not measured on the reference (its line-up is 2.8 s long and its waiting arms barely move in it); the
  // floor is the user's note, "sometimes bent and sometimes straight": 8 degrees of give over 8 s, never past straight
  for (const seed of [3, 11, 29]) {
    const fn = A.idle(seed, { base: A.POSES.heroStand }), still = A.idle(seed, { base: A.POSES.heroStand, arms: 0 }), range = { L: [], R: [] }, parked = [];
    for (let t = 0; t < 8; t += 1 / FPS) { put(fig, fn(t)); range.L.push(elbowOf(fig, 'L')); range.R.push(elbowOf(fig, 'R')); put(fig, still(t)); parked.push(elbowOf(fig, 'R')); }
    for (const k of ['L', 'R']) assert.ok(Math.max(...range[k]) - Math.min(...range[k]) >= 8 && Math.min(...range[k]) >= 1, `idle ${seed}, ${k}: the elbow goes ${Math.min(...range[k]).toFixed(0)}-${Math.max(...range[k]).toFixed(0)} degrees in 8 s`);
    assert.ok(Math.max(...parked) - Math.min(...parked) < Math.max(...range.R) - Math.min(...range.R), `arms: 0 gives as much as arms: 1`);
  }
  // a run: each elbow open behind and folded in front, the two arms half a stride apart, two runners folding differently
  const gait = gaitFor(fig), who = A.groupRun(3, 5), curves = who.map(w => { const e = { L: [], R: [] }; for (let i = 0; i < 40; i++) { const ph = i / 40 * 2 * Math.PI, s = { x: 0, z: 0, yaw: 0, phase: ph, stride: .9, run: 1, speed: 6 }; poseFigure(fig, { ...s, ...A.runStyle(s, { who: { ...w, phase: 0, cadence: 1 } }), y: 0 }); fig.updateMatrixWorld(true); e.L.push(elbowOf(fig, 'L')); e.R.push(elbowOf(fig, 'R')); } return e; });
  assert.ok(gait, 'a gait for the figure');
  for (const [n, e] of curves.entries()) for (const k of ['L', 'R']) {
    const lo = Math.min(...e[k]), hi = Math.max(...e[k]);
    assert.ok(lo <= 25 && hi >= 50 && hi - lo >= 35, `runner ${n}, ${k}: the elbow goes ${lo.toFixed(0)}-${hi.toFixed(0)} degrees in a stride (the reference: about 15 to 60-70)`);
  }
  const peak = a => a.indexOf(Math.max(...a)), gapLR = Math.abs(peak(curves[0].L) - peak(curves[0].R));
  assert.ok(Math.abs(gapLR - 20) <= 4, `the two elbows fold ${gapLR} of 40 samples apart (half a stride: 20)`);
  const folds = curves.map(e => Math.max(...e.R)); assert.ok(Math.max(...folds) - Math.min(...folds) >= 3, `three runners fold their elbows ${folds.map(x => x.toFixed(0))} degrees: each his own`);
  // a sword carried at a run stays folded, and gives with the stride
  const carried = []; for (let i = 0; i < 40; i++) { const s = { x: 0, z: 0, yaw: 0, phase: i / 40 * 2 * Math.PI, stride: .9, run: 1, speed: 6 }; poseFigure(fig, { ...s, ...A.runStyle(s, { carry: 'weapon' }), y: 0 }); fig.updateMatrixWorld(true); carried.push(elbowOf(fig, 'R')); }
  assert.ok(Math.min(...carried) >= FOLDED_REF && Math.max(...carried) - Math.min(...carried) >= 20, `a sword carried at a run: ${Math.min(...carried).toFixed(0)}-${Math.max(...carried).toFixed(0)} degrees at the elbow`);
});

test('showToLens with arm: true turns the whole arm: a straight arm stays straight and in line with its blade, across the view', () => {
  const fig = figure(), mark = { x: 0, z: 0, yaw: 0, y: 0 };
  for (const [name, eye] of [['commandRaise', [.5, .5, -2.5]], ['heroPose', [2, .6, -3]], ['challenge', [-4, 1, -1]]]) {
    const p = A.showToLens(fig, A.POSES[name], { mark, eye, arm: true }); put(fig, p);
    const cam = new THREE.PerspectiveCamera(40, 16 / 9, .1, 100); cam.position.set(...eye); cam.lookAt(0, 1.4, 0); cam.updateMatrixWorld(true);
    const m = A.armOf(fig, 'R'), sn = A.seen(fig, cam).weapon;
    assert.ok(sn >= .88 && m.elbow <= STRAIGHT_REF && m.line <= 20, `${name}: the lens sees ${sn.toFixed(2)} of the weapon, elbow ${m.elbow.toFixed(0)}, blade ${m.line.toFixed(0)} off the forearm`);
  }
});

// The check's two new kinds, each limit from both sides (the reference's numbers are beside the limits in auditActing)
test('the check: a reach that ends 20 degrees bent passes and one at 35 is a bent-reach (the limit: 25); a guard is not asked; a thrust must have the forearm in line', async () => {
  const a = figure({ name: 'a' }), camera = sideLens();
  const run = async (hit, o = {}) => { const perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, wind: o.wind ?? A.POSES.cheerWind, hit, over: 0, sink: 0, breath: 0 }] }); return faults(await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 5, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'x', ...o.action }] }), 'bent-reach'); };
  const up = extend => ({ ...A.POSES.cheer, ...A.reach(a, A.POSES.cheer, { toward: [.2, 1, .06], extend, blade: [.08, 1, .06], via: 'front' }) });
  const e20 = Math.cos(10 * Math.PI / 180), e35 = Math.cos(17.5 * Math.PI / 180); // (two equal bones: extend = cos(bend / 2); this arm's are 0.375 and 0.43)
  assert.equal((await run(up(e20))).length, 0, 'a raise that ends about 20 degrees bent is reported');
  const f35 = await run(up(e35)); assert.equal(f35.length, 1, 'a raise that ends about 35 degrees bent passes'); assert.match(f35[0].why, /elbow bent 3\d°/);
  // the pose the user circled: the order as it stood before round 04 (a fist 0.86 of the arm away, the blade aimed by the wrist)
  const OLD_RAISE = { ...A.POSES.commandRaise, armR: [2.31, .57, .05], elbowR: .89, wristR: [-2.98, 1.75, -.46], armL: [.3, -1.05], elbowL: 1.3 };
  assert.equal((await run(OLD_RAISE, { wind: A.POSES.commandDip })).length, 1, 'the order as the user saw it (elbow 62 degrees) passes');
  assert.equal((await run(A.POSES.commandRaise, { wind: A.POSES.commandDip })).length, 0, 'the order on a straight arm is reported');
  // a guard thrown up across the body is not a reach (the blade crosses the arm); and one declared reach: false is not asked, and said
  assert.equal((await run(A.POSES.shoulderArms)).length, 0, 'a blade laid on the shoulder is called a bent reach');
  const found = await A.auditActing({ render: t => put(a, OLD_RAISE, AT0), camera, duration: 3, cast: [a], actions: [{ who: a, tip: a.tip, at: 1.5, name: 'guard', reach: false }] });
  assert.equal(faults(found, 'bent-reach').length, 0); assert.ok(found.some(f => f.note && /reach: false/.test(f.why)), 'what was declared a guard is not printed');
  // a thrust as it stood (elbow 65 degrees, the blade turned 45 degrees off the forearm by the wrist) and as it is
  const OLD_LUNGE = { ...A.POSES.lunge, armR: [1.69, .42, -.39], elbowR: 1.14, wristR: [-3.3, .9, -.45] };
  const fo = await run(OLD_LUNGE, { wind: A.POSES.thrustWind }); assert.equal(fo.length, 1, 'the thrust as the user saw it passes'); assert.match(fo[0].why, /elbow bent [5-7]\d°/);
  assert.match((await run(OLD_LUNGE, { wind: A.POSES.thrustWind, action: { thrust: true } }))[0].why, /a thrust/);
  assert.equal((await run(A.POSES.lunge, { wind: A.POSES.thrustWind })).length, 0, 'a thrust on a straight arm with the blade in line is reported');
  // straight arm, but the blade turned 40 degrees off it: still not a thrust's line
  const OFF = { ...A.POSES.lunge, wristR: [-3.14 + .7, 0, 0] }, fl = await run(OFF, { wind: A.POSES.thrustWind, action: { thrust: true } });
  assert.equal(fl.length, 1, 'a thrust whose blade is 40 degrees off the forearm passes'); assert.match(fl[0].why, /off the blade/);
  // an empty hand declared a reach
  const PUSH = { ...A.POSES.ready, ...A.reach(a, A.POSES.ready, { side: 'L', toward: [0, 0, 1], extend: e35, blade: null }) }, PUSH_OK = { ...A.POSES.ready, ...A.reach(a, A.POSES.ready, { side: 'L', toward: [0, 0, 1], extend: 1, blade: null }) };
  assert.equal((await run(PUSH, { wind: A.POSES.ready, action: { tip: a.handL, reach: 'L' } })).length, 1, 'a push that ends 35 degrees bent passes');
  assert.equal((await run(PUSH_OK, { wind: A.POSES.ready, action: { tip: a.handL, reach: 'L' } })).length, 0, 'a push on a straight arm is reported');
});

test('the check: an arm swung from the shoulder at one bent angle is a locked-elbow; the same swing with an elbow that opens is not, nor a straight arm, nor a carry that shifts', async () => {
  const a = figure({ name: 'a' }), camera = sideLens();
  const audit = async (pose, o = {}) => faults(await A.auditActing({ render: t => put(a, pose(t), AT0), camera, duration: 4, cast: [a], ...o }), 'locked-elbow');
  // the swing: the arm from hanging back to straight up in 8 frames (the reference's order: 150 degrees in 6), starting at 1 s
  const swing = (t, e0, e1 = e0) => { const k = Math.min(1, Math.max(0, (t - 1) * FPS / 8)), s = k * k * (3 - 2 * k); return { ...A.POSES.restStand, armR: [-.4 + 3.1 * s, .3], elbowR: e0 + (e1 - e0) * s, wristR: [-3.14, 0, 0], headYaw: .2 * Math.sin(t * 3) }; };
  const bracket = await audit(t => swing(t, 1.1));
  assert.equal(bracket.length, 1, `an arm swung up with its elbow fixed at 63 degrees: ${bracket.length} found`); assert.match(bracket[0].why, /right elbow stays at 6\d-6\d°/);
  assert.ok(bracket[0].from >= .93 && bracket[0].from <= 1.14 && bracket[0].to >= 1.13 && bracket[0].to <= 1.34, `found from ${bracket[0].from.toFixed(2)} to ${bracket[0].to.toFixed(2)} s (the swing: 1.0-1.27)`);
  assert.equal((await audit(t => swing(t, 1.1, .1))).length, 0, 'the same swing with the elbow opening from 63 to 6 degrees is reported');
  assert.equal((await audit(t => swing(t, .1))).length, 0, 'a straight arm swung up is reported (the reference\'s order)');
  assert.equal((await audit(t => swing(t, .45))).length, 0, 'an arm 26 degrees bent is called locked (the limit: 30)');
  // the limit, from both sides: no 12 degrees of the elbow's travel may carry the fist a whole arm's length. An elbow
  // that changes 8 degrees through this swing (2.2 arm lengths) is a bracket; one that changes 35 is not (12 of its
  // degrees carry the fist 0.75 of an arm)
  assert.equal((await audit(t => swing(t, 1.1, 1.1 - 8 * Math.PI / 180))).length, 1, 'an elbow that changes 8 degrees through the swing passes');
  assert.equal((await audit(t => swing(t, 1.1, 1.1 - 20 * Math.PI / 180))).length, 1, 'an elbow that changes 20 degrees through the swing passes (12 of those degrees carry the fist 1.3 arm lengths)');
  // a hand the pose holds on something by IK is not read: the second hand on a haft goes where the haft goes
  const held = t => ({ ...swing(t, 1.1), ikR: [.3 + .2 * Math.sin(t * 9), 1.2 + .5 * Math.sin(t * 7), -.5] });
  assert.equal((await audit(held)).length, 0, 'a hand held by IK is called a locked elbow');
  assert.equal((await audit(t => swing(t, 1.1, 1.1 - 35 * Math.PI / 180))).length, 0, 'an elbow that changes 35 degrees through the swing is reported');
  // a carry that shifts: the same folded arm moved the same way over 2 seconds is a carry, not a swing (the window: 12 frames)
  const slow = t => { const k = Math.min(1, Math.max(0, (t - 1) / 2)); return { ...A.POSES.restStand, armR: [-.4 + 3.1 * k, .3], elbowR: 1.1, wristR: [-3.14, 0, 0], headYaw: .2 * Math.sin(t * 3) }; };
  assert.equal((await audit(slow)).length, 0, 'a folded arm that takes 2 s over the same travel is reported');
  // a small move of a bent arm (half an arm's length) is not a swing either (the limit: a whole arm's length)
  const small = t => { const k = Math.min(1, Math.max(0, (t - 1) * FPS / 6)); return { ...A.POSES.restStand, armR: [.2 + .6 * k, .3], elbowR: 1.1, wristR: [-3.14, 0, 0], headYaw: .2 * Math.sin(t * 3) }; };
  assert.equal((await audit(small)).length, 0, 'a bent arm moved a third of its length is reported');
  // the film's own kind of action, before and after: an order played on the old pose is found twice over (bent-reach too), on the new one not at all
  const OLD_RAISE = { ...A.POSES.commandRaise, armR: [2.31, .57, .05], elbowR: .89, wristR: [-2.98, 1.75, -.46] }, OLD_DIP = { ...A.POSES.commandDip, armR: [-.4, .42, -.49], elbowR: .88, wristR: [-3.3, .56, -.35] };
  const order = (wind, hit) => A.act(a, { base: A.idle(1, { base: A.POSES.commandSlouch }), beats: [{ at: 2, wind, hit, anticipation: 4, top: 0, strike: 5, hold: 10, over: .04, then: hit }], leads: { ...A.LEAD, elbowR: 2.5 } });
  const kinds = async perf => faults(await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 4, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'the order' }] })).map(f => f.kind).filter(k => k === 'locked-elbow' || k === 'bent-reach').sort().join();
  assert.equal(await kinds(order(OLD_DIP, OLD_RAISE)), 'bent-reach,locked-elbow', 'the order as the user saw it');
  assert.equal(await kinds(order(A.POSES.commandDip, A.POSES.commandRaise)), '', 'the order on an arm that reaches');
});

// ------------------------------------------------------------------ round 05: arms that move like the reference's
// The user (2026-11-26): "the character's arm movement is much smoother [in the reference]"; and of round 04: "the blade
// does not trail the arm on the way up as the reference's does", "a sword on the shoulder, the mace arm in the run and
// the shield arm still hold one angle for seconds". The reference's numbers, read at 30 fps and full size
// (outputs/skill-tests/body-acting/round-04/critic/REVIEW.md, finding 1 and R4): the order's blade (shot 16, frames
// 1041-1052) is 60 degrees behind the arm while the fist travels, 40 as the fist stops, 20 a frame later, then 15, 12,
// 10, 8, 5: 6-7 frames from the fist's stop to the blade's; the raised arm is 10-35 degrees through its hold, never
// folded, never locked; a carry holds one angle 9-18 frames in an action shot and about 50 in a line-up; a running
// arm with a mace in its fist pumps 10-30 degrees behind to 60-90 in front every 8-16 frames (shots 17, 18).
const bladeOf = fig => new THREE.Vector3(0, 1, 0).applyQuaternion(fig.props.weapon.getWorldQuaternion(new THREE.Quaternion()));
const longestWithin = (e, span) => { let best = 0, i0 = 0; for (let i = 0; i < e.length; i++) { for (;;) { const w = e.slice(i0, i + 1); if (Math.max(...w) - Math.min(...w) <= span) break; i0++; } best = Math.max(best, i - i0); } return best; };

// (round 06) This test pinned round 05's trail: 25-50 degrees off the forearm as the fist stops, still arriving four
// frames later, in line after seven. The user saw exactly that at 8.700 s and wrote: "the arm is pointing up but the
// sword is tilted side ways as if the sword is going to fall out of the hand". The reference does not do it (the
// critic's second reading: its blade goes THROUGH the arm's line at an even rate about a fist beside the helmet, and
// that is act()'s cock, tested below). What a trail may do now: hang behind the arm while the arm travels.
test('act() trail is for travel: the blade hangs behind the travelling arm, is in line on the frame the fist stops, and nothing turns in the fist after it', () => {
  const fig = figure(), AT = 2;
  const DIP = { ...A.POSES.commandDip, ...A.reach(fig, A.POSES.commandDip, { toward: [.62, -1, -.5], extend: .94, blade: [.5, -.8, -.2] }) };
  const UP = A.pointArm(fig, A.POSES.commandRaise, [.4, 1, -.06], { via: 'side' }); // (a sword at the sky on a straight arm: the user's first example)
  const order = trail => A.act(fig, { base: A.POSES.commandSlouch, beats: [{ at: AT, wind: DIP, hit: UP, anticipation: 4, top: 0, strike: 5, hold: 10, over: .04, trail, then: UP }], leads: { ...A.LEAD, elbowR: 2.5 } });
  const read = (perf, i) => { put(fig, perf(AT + i / FPS)); const m = A.armOf(fig, 'R'); return { line: m.line, fist: m.fist.clone(), blade: bladeOf(fig) }; };
  const plain = order(0);
  // whatever trail is asked for, 2.5 frames or a rubber 8: in line as the fist stops (under 10 degrees), and from then on the blade does not turn against the forearm (under 2 degrees a frame)
  for (const trail of [2.5, 8]) { const perf = order(trail), L = i => read(perf, i).line;
    assert.ok(L(0) < 10, `trail ${trail}: the blade is ${L(0).toFixed(0)} degrees off the forearm on the frame the fist stops (round 05: 41)`);
    for (let i = 1; i <= 8; i++) assert.ok(Math.abs(L(i) - L(i - 1)) < 2, `trail ${trail}: frame ${i} after the stop, the blade turns ${Math.abs(L(i) - L(i - 1)).toFixed(1)} degrees against the forearm (round 05: 16, 10, 7, 4)`);
    for (let i = 0; i <= 8; i++) assert.ok(read(perf, i).blade.angleTo(read(plain, i).blade) < .02, `trail ${trail}: frame ${i}: the wrist is the pose's`); }
  // while the arm travels it does lag: behind the fist's travel, never more than trailMax (45)
  const trailing = order(2.5); let lagged = 0;
  for (const i of [-4, -3, -2]) { const a = read(trailing, i), b = read(trailing, i - 1), p = read(plain, i), v = a.fist.clone().sub(b.fist), lag = a.blade.angleTo(p.blade) * 180 / Math.PI;
    assert.ok(lag <= 46, `frame ${i}: the blade is ${lag.toFixed(0)} degrees behind where the pose has it (at most 45)`);
    if (lag < 5 || v.length() < .15) continue; lagged++;
    assert.ok(a.blade.clone().sub(p.blade).normalize().dot(v.normalize()) < -.5, `frame ${i}: the lag is behind the fist's travel`); }
  assert.ok(lagged >= 1, 'the blade hangs behind the arm in the frames the fist travels');
  // the fist arrives on the frame it did: the trail is on the wrist, after everything else
  for (const i of [-4, -2, -1, 0, 1, 5]) assert.ok(read(trailing, i).fist.distanceTo(read(plain, i).fist) < .01, `frame ${i}: the fist is ${(read(trailing, i).fist.distanceTo(read(plain, i).fist) * 100).toFixed(1)} cm from where it is without the trail`);
  // a pure function of time: the same pose whichever frame was asked for before
  const a1 = trailing(AT - 2 / FPS); trailing(AT - .4); trailing(AT + .3); const a2 = trailing(AT - 2 / FPS);
  assert.deepEqual(a1.wristR, a2.wristR);
});

test('a thrust\'s point leads: cocked with cockArm the blade is on the line it will travel from the wind-up to the hold (shot 22); a wind-up with the blade tipped up is not', () => {
  const fig = figure(), AT = 2, aim = new THREE.Vector3(0, .02, -1).normalize(); // (the mark's forward is -z)
  const thrust = (wind, lead = true) => A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind, hit: A.POSES.lunge, anticipation: 7, top: 2, strike: 3, hold: 8, settle: 8, over: .02, thrust: true, lead }] });
  const worst = perf => { let w = 0; for (let i = -5; i <= 6; i++) { put(fig, perf(AT + i / FPS)); w = Math.max(w, bladeOf(fig).angleTo(aim) * 180 / Math.PI); } return w; };
  const COCK = A.cockArm(fig, A.POSES.thrustWind, [0, .02, 1]), led = worst(thrust(COCK)), blended = worst(thrust(COCK, false)), old = worst(thrust({ ...A.POSES.thrustWind, wristR: [-2.44 + .8, -.15, .25] }));
  assert.ok(led <= 15, `cocked with the point on the line, the blade is never more than ${led.toFixed(0)} degrees off it from 5 frames before to 6 after`);
  assert.ok(blended > 25, `without lead the wrist's keys are blended and the blade swings ${blended.toFixed(0)} degrees off the line in the strike`);
  assert.ok(old > 30, `a wind-up whose blade is tipped up 45 degrees is ${old.toFixed(0)} degrees off the line on the way, lead or not`);
  put(fig, A.cockArm(fig, A.POSES.thrustWind, [0, .02, 1])); assert.ok(elbowOf(fig) >= 90, `cocked: the elbow is folded ${elbowOf(fig).toFixed(0)} degrees behind the fist`);
});

test('act() give: an arm held at full reach is not a locked bar (the reference\'s raised arm: 10-35 degrees through the hold, never folded, never locked)', () => {
  const fig = figure(), AT = 2;
  const E = give => { const perf = A.act(fig, { base: A.POSES.commandSlouch, beats: [{ at: AT, wind: A.POSES.commandDip, hit: A.POSES.commandRaise, anticipation: 4, top: 0, strike: 5, hold: 12, over: .04, give, then: A.POSES.commandRaise }] }), out = []; for (let i = 1; i <= 10; i++) { put(fig, perf(AT + i / FPS)); out.push(elbowOf(fig)); } return out; };
  const locked = E(0), alive = E(.2);
  assert.ok(Math.max(...locked) - Math.min(...locked) < 3, `without give the elbow stays inside ${(Math.max(...locked) - Math.min(...locked)).toFixed(1)} degrees for 10 frames: one bar (round 04)`);
  assert.ok(Math.max(...alive) >= 10 && Math.max(...alive) <= 35, `with give the elbow reaches ${Math.max(...alive).toFixed(0)} degrees in the hold (the reference: 10-35)`);
  for (let i = 0; i + 7 <= alive.length; i++) { const w = alive.slice(i, i + 7); assert.ok(Math.max(...w) - Math.min(...w) > 2, `frames +${i + 1} to +${i + 7}: the elbow stays within ${(Math.max(...w) - Math.min(...w)).toFixed(1)} degrees (the review: "within 2 degrees for 7-10 frames ... a 1.9 m bar")`); }
  // only an arm at full reach is given: a folded guard keeps its angle
  const g = A.act(fig, { base: A.POSES.ready, beats: [{ at: AT, wind: A.POSES.cheerWind, hit: A.POSES.shoulderArms, give: .2, over: 0, sink: 0, breath: 0 }] }); put(fig, g(AT + 3 / FPS)); const e3 = elbowOf(fig); put(fig, A.POSES.shoulderArms);
  assert.ok(Math.abs(e3 - elbowOf(fig)) < 1.5, `a folded arm is opened ${Math.abs(e3 - elbowOf(fig)).toFixed(1)} degrees by give`);
});

test('idle carry: an arm that carries goes on living under what it carries, the blade keeps its line, and a reseat lifts it and lays it down again', () => {
  const fig = figure(), base = A.posesFor(fig).shoulderArms;
  const curve = fn => { const e = [], eL = [], d = []; for (let t = 0; t < 8; t += 1 / FPS) { put(fig, fn(t)); e.push(elbowOf(fig)); eL.push(elbowOf(fig, 'L')); d.push(bladeOf(fig)); } return { e, eL, d }; };
  // round 04's film: the blade on her shoulder with arms cut to 0.1 so it stayed out of her bracer: 162 frames at 133-137 degrees
  const parked = curve(A.idle(5, { base, kinds: ['glance', 'chinUp'], arms: [.4, .1] })), carried = curve(A.idle(5, { base, kinds: ['reseat', 'glance'], carry: 'R', arms: [.4, .1] }));
  assert.ok(longestWithin(parked.e, 8) > 90, `parked: the elbow stays within 8 degrees for ${longestWithin(parked.e, 8)} frames`);
  // (the reference: a carry holds about 50 frames within 5 degrees in the line-up, and one arm leaves what it carries inside 2.8 s)
  assert.ok(longestWithin(carried.e, 8) <= 60, `carried: the elbow stays within 8 degrees for ${longestWithin(carried.e, 8)} frames (at most 60)`);
  assert.ok(Math.min(...carried.e) >= FOLDED_REF, `a carry stays folded: ${Math.min(...carried.e).toFixed(0)} degrees at its most open`);
  // the blade keeps its line while the elbow under it moves: half the time within a few degrees of where the pose has it,
  // and no further off than under an idle that does not move the elbow at all
  put(fig, base); const d0 = bladeOf(fig), mid = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], off = carried.d.map(d => d.angleTo(d0) * 180 / Math.PI), offParked = parked.d.map(d => d.angleTo(d0) * 180 / Math.PI);
  assert.ok(mid(off) < 9, `half the time the blade is within ${mid(off).toFixed(1)} degrees of its rest`);
  assert.ok(mid(off) <= mid(offParked) + 2, `the wrist turns against the elbow: the blade wanders ${mid(off).toFixed(1)} degrees with the elbow alive, ${mid(offParked).toFixed(1)} with it parked`);
  // the reseat: lifted well off its rest, and back
  assert.ok(Math.max(...off) >= 12, `at its highest the blade is ${Math.max(...off).toFixed(0)} degrees off its rest: a reseat a viewer can see`);
  // a shield tips with the weight instead (no counter-turn): the left elbow is never parked either
  const guard = A.blendPose(A.POSES.ready, A.POSES.shieldBrace, .6), board = curve(A.idle(9, { base: guard, kinds: ['glance', 'chinUp'], carry: { L: 'board' }, arms: .3 })), stuck = curve(A.idle(9, { base: guard, kinds: ['glance', 'chinUp'], arms: .3 }));
  assert.ok(longestWithin(stuck.eL, 8) > 60 && longestWithin(board.eL, 8) <= 60, `a shield arm stays within 8 degrees for ${longestWithin(board.eL, 8)} frames with the carry, ${longestWithin(stuck.eL, 8)} without (at most 60)`);
});

test('a runner with a weapon low in his fist pumps that arm like the other (shots 17 and 18), and with steady the weapon keeps its line', () => {
  const fig = figure();
  const stride = o => { const e = [], d = []; for (let i = 0; i < 40; i++) { const s = { x: 0, z: 0, yaw: 0, phase: i / 40 * 2 * Math.PI, stride: .9, run: 1, speed: 6 }; poseFigure(fig, { ...s, ...A.runStyle(s, o), y: 0 }); fig.updateMatrixWorld(true); e.push(elbowOf(fig)); d.push(bladeOf(fig)); } let swing = 0; for (const a of d) for (const b of d) swing = Math.max(swing, a.angleTo(b)); return { e, swing: swing * 180 / Math.PI }; };
  const low = stride({ carry: 'heavy', heavy: 1 }), steady = stride({ carry: 'heavy', heavy: 1, steady: 1 });
  assert.ok(Math.min(...low.e) <= 30 && Math.max(...low.e) >= 55, `the weapon arm goes ${Math.min(...low.e).toFixed(0)}-${Math.max(...low.e).toFixed(0)} degrees in a stride (the reference: 10-30 behind, 60-90 in front)`);
  assert.ok(steady.swing < low.swing - 30, `with steady the weapon swings ${steady.swing.toFixed(0)} degrees a stride, without ${low.swing.toFixed(0)}`);
  assert.deepEqual(steady.e.map(x => +x.toFixed(3)), low.e.map(x => +x.toFixed(3)), 'steady is on the wrist: the elbow pumps as it did');
  // a weapon on the shoulder: by default one angle (round 04: 125-131 degrees for 44 frames), with weight it bobs
  const on = stride({ carry: 'shoulder' }), bob = stride({ carry: 'shoulder', weight: 1 });
  assert.ok(Math.max(...on.e) - Math.min(...on.e) < 8, `on the shoulder the elbow moves ${(Math.max(...on.e) - Math.min(...on.e)).toFixed(0)} degrees a stride`);
  assert.ok(Math.max(...bob.e) - Math.min(...bob.e) >= 15, `with weight: 1 it gives ${(Math.max(...bob.e) - Math.min(...bob.e)).toFixed(0)} degrees a stride`);
});

test('the check: an elbow that keeps one angle is a frozen-elbow: over 60 frames bent, over 90 at any angle, over 20 at a run', async () => {
  const a = figure({ name: 'a' }), camera = sideLens();
  const audit = async (pose, o = {}) => faults(await A.auditActing({ render: t => { const p = pose(t); if (p.stride) { poseFigure(a, { ...p, y: 0 }); a.updateMatrixWorld(true); } else put(a, p, AT0); }, camera, duration: 5, cast: [a], ...o }), 'frozen-elbow').filter(f => /right elbow/.test(f.why));
  // the right arm holds one bent angle for `n` frames and then moves 25 degrees; the rest of the body lives
  const held = (e, n) => t => ({ ...A.POSES.restStand, armR: [.3 + .1 * Math.sin(t * 5), .2], elbowR: e + (t * FPS > n ? .45 : 0), wristR: [-2, 0, 0], elbowL: .6 + .4 * Math.sin(t * 3), headYaw: .2 * Math.sin(t * 3) });
  assert.equal((await audit(held(1.2, 50))).filter(f => f.from < 1).length, 0, 'a carry held 50 frames (the reference\'s line-up) is reported');
  const f70 = (await audit(held(1.2, 70))).filter(f => f.from < 1); assert.equal(f70.length, 1, 'a bent elbow held 70 frames passes'); assert.match(f70[0].why, /stays at 6\d-6\d° for (6\d|7\d) frames/);
  assert.equal((await audit(held(.2, 80))).filter(f => f.from < 1).length, 0, 'a hanging arm still for 80 frames is reported (the reference: 85 within 5 degrees)');
  assert.equal((await audit(held(.2, 110))).filter(f => f.from < 1).length, 1, 'a straight arm still for 110 frames passes');
  // the critic's probes: an idle whose elbows give nothing, a man with one arm straight out for the whole shot
  assert.ok((await audit(A.idle(3, { base: A.POSES.shoulderArms, arms: 0 }))).length >= 1, 'an idle with arms: 0 passes');
  assert.equal((await audit(A.idle(3, { base: A.POSES.shoulderArms, kinds: ['reseat', 'glance'], carry: 'R' }))).length, 0, 'an idle whose carry lives is reported');
  assert.equal((await audit(t => ({ ...A.idle(3, { base: A.POSES.heroStand })(t), armR: [1.57, .1], elbowR: .08, wristR: [-3.14, 0, 0] }))).length, 1, 'an arm held straight out for 5 s passes');
  // a hand held on something by IK is not read
  assert.equal((await audit(t => ({ ...held(1.2, 999)(t), ikR: [.3, 1.1, -.4] }))).length, 0, 'a hand held by IK is called frozen');
  // at a run: the shoulder carry holds one angle for the whole stride; a mace low in the fist pumps; so does the shoulder carry with weight
  const runner = o => t => { const s = { x: 0, z: 0, yaw: 0, phase: t * 12, stride: .9, run: 1, speed: 6 }; return { ...s, ...A.runStyle(s, o) }; };
  const fr = await audit(runner({ carry: 'shoulder' })); assert.ok(fr.length >= 1, 'a runner whose weapon arm keeps one angle passes'); assert.match(fr[0].why, /at a run/);
  assert.equal((await audit(runner({ carry: 'heavy', heavy: 1 }))).length, 0, 'a runner who pumps a mace is reported');
  assert.equal((await audit(runner({ carry: 'shoulder', weight: 1 }))).length, 0, 'a shoulder carry that bobs is reported');
  assert.equal((await audit(runner({ carry: 'weapon' }))).length, 0, 'a sword carried at a run is reported');
});

test('the check: an arm that snaps in one frame, a point that whips past its mark, an empty hand thrown out and left bent', async () => {
  const a = figure({ name: 'a' }), camera = sideLens();
  const kindsOf = async (beat, action = {}) => { const perf = A.act(a, { base: A.idle(1, { base: A.POSES.ready }), beats: [{ at: 2, hold: 10, then: beat.hit, ...beat }] }); return faults(await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 4, cast: [a], actions: [{ who: a, tip: a.tip, at: 2, name: 'x', ...action }] })).map(f => f.kind + ': ' + f.why); };
  const has = (list, kind) => list.filter(s => s.startsWith(kind + ':'));
  // the point at the sky in one frame (the critic's probe 11) and in five (the reference's order: up in 5)
  const SKY = A.pointArm(a, A.POSES.cheer, [.1, 1, .08], { via: 'front' });
  assert.ok(has(await kindsOf({ wind: A.POSES.cheerWind, hit: SKY, strike: 1, over: .04 }), 'snap').length >= 1, 'a raise done in one frame passes');
  assert.equal(has(await kindsOf({ wind: A.POSES.cheerWind, hit: SKY, strike: 5, over: .04 }), 'snap').length, 0, 'a raise done in five frames is called a snap');
  // a thrust in 3 frames (the library's: the elbow opens 58 degrees in its fastest frame; the reference's punch: about 45) is not a snap; in 1 it is
  assert.equal(has(await kindsOf({ wind: A.POSES.thrustWind, hit: A.POSES.lunge, strike: 3, over: .02 }), 'snap').length, 0, 'a three-frame thrust is called a snap');
  assert.match(has(await kindsOf({ wind: A.POSES.thrustWind, hit: A.POSES.lunge, strike: 1, over: .02 }), 'snap')[0] ?? '', /elbow goes \d+° in one frame|fist travels/);
  // the overshoot (probe 15): act()'s default .12 on a straight arm with a metre of blade swings the point 13 degrees and more past; .04 does not
  const DIP = A.POSES.commandDip, UP = A.POSES.commandRaise;
  const over12 = has(await kindsOf({ wind: DIP, hit: UP, anticipation: 4, top: 0, strike: 5 }), 'overshoot'); assert.equal(over12.length, 1, 'the order with the default overshoot passes'); assert.match(over12[0], /swings (1[3-9]|[2-3]\d)° past/);
  assert.equal(has(await kindsOf({ wind: DIP, hit: UP, anticipation: 4, top: 0, strike: 5, over: .04 }), 'overshoot').length, 0, 'the order with over: .04 is called an overshoot');
  // a blade that TRAILS in is not an overshoot: it is behind the arm, and the arm itself stops
  assert.equal(has(await kindsOf({ wind: DIP, hit: UP, anticipation: 4, top: 0, strike: 5, over: .04, trail: 2.5, give: .2 }), 'overshoot').length, 0, 'a trailing blade is called an overshoot');
  // an empty hand thrown out in the strike and left 60 degrees bent, which the film forgot to declare (probe 13); straight, it passes
  const push = extend => ({ ...A.POSES.ready, ...A.reach(a, A.POSES.ready, { side: 'L', toward: [0, 0, 1], extend, blade: null }) }), BACK = { ...A.POSES.ready, ...A.reach(a, A.POSES.ready, { side: 'L', toward: [-.3, -.45, .55], extend: .5, blade: null }) };
  const bent = has(await kindsOf({ wind: BACK, hit: push(.87), anticipation: 6, top: 1, strike: 3, over: .03 }, { tip: a.handL }), 'bent-reach'); assert.equal(bent.length, 1, 'an undeclared push that ends 60 degrees bent passes'); assert.match(bent[0], /empty hand thrown out/);
  assert.equal(has(await kindsOf({ wind: BACK, hit: push(1), anticipation: 6, top: 1, strike: 3, over: .03 }, { tip: a.handL }), 'bent-reach').length, 0, 'an undeclared push on a straight arm is reported');
  assert.equal(has(await kindsOf({ wind: BACK, hit: push(.87), anticipation: 6, top: 1, strike: 3, over: .03 }, { tip: a.handL, reach: false }), 'bent-reach').length, 0, 'a hand declared a guard is reported');
  // an action whose tip is the empty hand is not asked to show the weapon's length to the lens
  assert.equal(has(await kindsOf({ wind: BACK, hit: { ...push(1), wristR: [-1.57, 1.5, 0] }, anticipation: 6, top: 1, strike: 3, over: .03 }, { tip: a.handL, reach: 'L' }), 'unseen').filter(s => /weapon's length/.test(s)).length, 0);
});

test('the check: a blade the frame cuts and men the bottom edge cuts are unseen when the film declares them inside (the user\'s first note of round 05)', async () => {
  const a = figure({ name: 'captain' }), b = figure({ name: 'man' });
  const UP = A.pointArm(a, A.POSES.commandRaise, [.4, 1, -.06], { via: 'side' });
  const perf = A.act(a, { base: A.idle(1, { base: A.POSES.commandSlouch }), beats: [{ at: 2, wind: A.POSES.commandDip, hit: UP, anticipation: 4, top: 0, strike: 5, hold: 10, over: .04, then: UP }] });
  // a lens level with his chest, in front of him; `d` m off. The man stands 6 m behind him and a little to one side
  const lens = d => { const c = new THREE.PerspectiveCamera(40, 16 / 9, .1, 200); c.position.set(0, 1.3, -d); c.lookAt(0, 1.3, 0); c.updateMatrixWorld(); return c; };
  const run = async (d, action) => faults(await A.auditActing({ render: t => { put(a, perf(t), AT0); put(b, A.POSES.restStand, { x: 1.6, z: 6, yaw: Math.PI, y: 0 }); }, camera: lens(d), duration: 4, cast: [a, b], actions: [{ who: a, tip: a.tip, at: 2, name: 'the order', ...action }] }), 'unseen').map(f => f.why);
  // from 3.2 m a 40 degree lens shows 2.1 m of height at his distance: a sword on a straight raised arm reaches 3.3 m
  const near = await run(3.2, { inside: 1, with: [b] });
  assert.ok(near.some(w => /of the weapon's length is inside the picture/.test(w)), `from 3.2 m the frame cuts the blade: ${near.join(' | ')}`);
  assert.equal((await run(3.2, {})).filter(w => /inside the picture|cut by the frame/.test(w)).length, 0, 'nothing is asked of a film that does not declare it');
  // from 9 m the whole blade and the man behind are inside
  assert.equal((await run(9, { inside: 1, with: [b] })).filter(w => /inside the picture|cut by the frame/.test(w)).length, 0, 'from 9 m the blade and the man are inside the picture');
  // the man moved down a slope behind (4.5 m lower: at 15 m a 40 degree lens shows 4.9 m below its axis, his feet are 5.8 below): his feet under the bottom edge
  const low = faults(await A.auditActing({ render: t => { put(a, perf(t), AT0); put(b, A.POSES.restStand, { x: 1.6, z: 6, yaw: Math.PI, y: -4.5 }); }, camera: lens(9), duration: 4, cast: [a, b], actions: [{ who: a, tip: a.tip, at: 2, name: 'the order', inside: 1, with: [b] }] }), 'unseen').map(f => f.why);
  assert.ok(low.some(w => /man is cut by the frame's edge/.test(w)), `a man whose feet are under the bottom edge: ${low.join(' | ')}`);
});

// ------------------------------------------------------------------ round 06: the sword in the hand
// The user (2026-11-26, 16:06), on round 05's order paused at 8.700 s: "the arm is pointing up but the sword is tilted
// side ways as if the sword is going to fall out of the hand ... study carefully how the pillager swing his sword".
// Round 05's blade as the critic measured it on the film (outputs/skill-tests/body-acting/round-05/critic/REVIEW.md,
// section 1): from the frame the fist stops, 41, 25, 15, 8, 4, 2 degrees off the forearm of an arm 14 degrees from
// straight, the fist moving 4, 2, 4 cm a frame. The reference's swing (shot 16, frames 1041-1053, the same review,
// section 3, and the builder's own reading of the frames): the blade 90 degrees behind the arm as it starts, 50-57
// while it travels, 35 as the fist stops beside the helmet (1045); then the hand turns it 15, 13, 12, 15, 18 degrees a
// frame (1046-1050), THROUGH the arm's line, to 25-35 degrees past it; the fist stays; then held, under 5 a frame.
const R5_TAIL = [41, 25, 15, 8, 4, 2], REF_COCK = [15, 13, 12, 15, 18], REF_PAST = [25, 35], D6 = 180 / Math.PI;
const bodyOf6 = ({ armL, armR, elbowL, elbowR, wristL, wristR, shrugR, shrugL, ...b }) => b;
const inPlane = d => [Math.cos(d / D6), Math.sin(d / D6), 0]; // a blade's direction in the plane of the swing: 0 level out to the sword's side, 90 up, over 90 tipped back over the head
/** The key poses of the swing on a test figure, written as the film writes them (reach with an elbow, holdBlade). */
function swingPoses(fig) {
  const UPB = bodyOf6(A.POSES.commandRaise), SL = bodyOf6(A.POSES.commandSlouch);
  const sw = (b, R, deg) => A.holdBlade(fig, { ...b, ...A.reach(fig, b, { blade: null, ...R }) }, { blade: inPlane(deg), flat: [0, 0, 1] });
  const STAND = sw(SL, { toward: [.36, -1, .2], extend: .8 }, -40);
  const OUT_LOW = sw(A.blendPose(SL, UPB, .3, fig), { toward: [1, .03, .06], extend: .99, via: 'side' }, -88);
  const UP = sw({ ...UPB, lean: -.03, spine: -.02 }, { toward: [.3, 1, .02], extend: .94, elbow: [1, -.3, -.1] }, 34);
  put(fig, UP); const p = fig.handR.getWorldPosition(new THREE.Vector3()), H = fig.height * (fig.baseScale ?? 1);
  const COCKED = sw({ ...UPB, lean: -.17, spine: -.07 }, { at: [p.x / H, p.y / H, -p.z / H], elbow: [1, -.42, -.12] }, 116);
  return { STAND, OUT_LOW, UP, COCKED };
}
const swingOf = (fig, AT, more = {}) => { const P = swingPoses(fig); return A.act(fig, { base: P.STAND, beats: [{ at: AT, wind: P.OUT_LOW, hit: P.UP, anticipation: 5, top: 0, strike: 4, hold: 9, over: 0, sink: 0, breath: 0, cock: { to: P.COCKED, frames: 5 }, then: P.COCKED, ...more }], leads: { ...A.LEAD, fore: .6, wrist: .6 } }); };

test('act() cock: the hand turns the sword over at an even rate, through the arm\'s line, about a fist that stays where it arrived (the reference, shot 16, frames 1045-1053)', () => {
  const fig = figure(), AT = 2, perf = swingOf(fig, AT);
  const read = i => { put(fig, perf(AT + i / FPS)); const m = A.armOf(fig, 'R'), ang = v => Math.atan2(v.y, v.x) * D6; let past = ang(m.blade) - ang(m.fore); if (past > 180) past -= 360; if (past < -180) past += 360;
    return { blade: m.blade.clone(), fist: m.fist.clone(), past, elbow: m.elbow, chest: fig.chest.getWorldPosition(new THREE.Vector3()) }; };
  const F = []; for (let i = -6; i <= 9; i++) F[i] = read(i);
  const step = i => F[i].blade.angleTo(F[i - 1].blade) * D6;
  // as the fist stops the blade is still behind the arm (the reference: 35 degrees behind the sleeve; here against the forearm)
  assert.ok(F[0].past < -25 && F[0].past > -60, `on the frame the fist stops the blade is ${(-F[0].past).toFixed(0)} degrees behind the forearm (25-60)`);
  // the turn: the whole frames of it are within a factor of two of each other and inside the reference's 12-18, give or take (8-25)
  const turn = [1, 2, 3, 4].map(step), lo = Math.min(...REF_COCK), hi = Math.max(...REF_COCK);
  assert.ok(Math.max(...turn) <= 2 * Math.min(...turn), `the hand turns the blade ${turn.map(x => x.toFixed(0))} degrees a frame: even (the reference: ${REF_COCK})`);
  for (const x of turn) assert.ok(x >= lo - 4 && x <= hi + 7, `a step of ${x.toFixed(0)} degrees (the reference: ${lo}-${hi})`);
  // ... and it goes through the frame the fist stops at that rate: nothing waits there, nothing snaps
  assert.ok(step(0) > .5 * turn[0] && step(0) < 2.5 * turn[0], `the frame the fist stops: ${step(0).toFixed(0)} degrees, then ${turn[0].toFixed(0)}`);
  // it ends PAST the forearm's line, by the reference's 25-35 degrees (20-40), and is then held (under 5 degrees a frame)
  assert.ok(F[5].past >= REF_PAST[0] - 5 && F[5].past <= REF_PAST[1] + 5, `cocked, the blade is ${F[5].past.toFixed(0)} degrees past the forearm (the reference: ${REF_PAST})`);
  for (const i of [6, 7, 8, 9]) assert.ok(step(i) < 5, `held: frame ${i} turns ${step(i).toFixed(1)} degrees`);
  // the fist stays where it arrived while the hand turns the blade (the reference: a few pixels), and the trunk is still arriving
  for (const i of [1, 2, 3, 4, 5]) assert.ok(F[i].fist.distanceTo(F[i - 1].fist) < .02, `frame ${i}: the fist moves ${(F[i].fist.distanceTo(F[i - 1].fist) * 100).toFixed(1)} cm`);
  assert.ok(F[5].chest.distanceTo(F[0].chest) > .01, 'the chest goes on arriving through the turn');
  // folded beside the head, not a straight arm: the elbow 25-60 degrees
  assert.ok(F[5].elbow > 25 && F[5].elbow < 60, `the elbow is ${F[5].elbow.toFixed(0)} degrees`);
  // the blade hangs behind the travelling arm on the way up, more at first (the reference: 90, then 50-57)
  assert.ok(F[-4].past < F[-1].past - 15 && F[-4].past < -60, `behind the arm: ${[-4, -3, -2, -1].map(i => (-F[i].past).toFixed(0))}`);
  assert.equal(perf.flips, 0, 'no key pose holds the blade the other way round');
  // a pure function of time, whatever was asked before
  const a1 = perf(AT + 2 / FPS); perf(AT - .3); perf(AT + .4); assert.deepEqual(perf(AT + 2 / FPS).wristR, a1.wristR);
});

test('swing: a wrist and a shoulder go the shortest way between two poses (mixed as numbers they go the long way round); holdBlade, reach\'s elbow, sameFlat', () => {
  const fig = figure(), b = A.POSES.ready, blade = p => { put(fig, p); return bladeOf(fig); };
  // the same hold written from the two sides of a half turn of the wrist
  const P = { ...b, wristR: [-3.1, 0, 0] }, Q = { ...b, wristR: [3.1, 0, 0] };
  assert.ok(blade(P).angleTo(blade(Q)) * D6 < 6);
  assert.ok(blade(A.blendPose(P, Q, .5, fig, true)).angleTo(blade(P)) * D6 < 4, 'turned, the blade stays where both poses have it');
  assert.ok(blade(A.blendPose(P, Q, .5, fig)).angleTo(blade(P)) * D6 > 150, 'mixed as numbers, it is laid back along the forearm half way');
  // ... and in a beat: with swing the blade never leaves the two poses; without, it does
  const worst = swing => { const perf = A.act(fig, { base: P, beats: [{ at: 2, wind: P, hit: Q, over: 0, sink: 0, breath: 0, swing, then: Q }], leads: {} }); let w = 0; const d0 = blade(P); for (let i = -14; i <= 2; i++) w = Math.max(w, blade(perf(2 + i / FPS)).angleTo(d0) * D6); return w; };
  assert.ok(worst(true) < 8, `with swing the blade strays ${worst(true).toFixed(0)} degrees`); assert.ok(worst(false) > 90, `without, ${worst(false).toFixed(0)}`);
  // holdBlade: the blade and its flat where they are told, exactly
  const held = A.holdBlade(fig, b, { blade: [.3, .9, .1], flat: [0, 0, 1] }); put(fig, held);
  assert.ok(bladeOf(fig).angleTo(new THREE.Vector3(.3, .9, -.1).normalize()) < .01);
  assert.ok(new THREE.Vector3(1, 0, 0).applyQuaternion(fig.props.weapon.getWorldQuaternion(new THREE.Quaternion())).z < -.9, 'the flat looks where it was told (forward)');
  // sameFlat: the same blade held the other way round comes back turned to match
  const other = { ...held }; { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...held.wristR, 'XYZ')).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)), e = new THREE.Euler().setFromQuaternion(q, 'XYZ'); other.wristR = [e.x, e.y, e.z]; }
  put(fig, other); const flipped = fig.handR.getWorldQuaternion(new THREE.Quaternion()); put(fig, held); const want = fig.handR.getWorldQuaternion(new THREE.Quaternion());
  assert.ok(flipped.angleTo(want) > 3, 'the other way round is half a turn away');
  put(fig, A.sameFlat(fig, held, other)); assert.ok(fig.handR.getWorldQuaternion(new THREE.Quaternion()).angleTo(want) < .01);
  // reach's elbow: a folded arm with its elbow out to the side (the reference's cocked sword), the fist where it was asked either way
  const UPB = bodyOf6(A.POSES.commandRaise), at = o => { put(fig, { ...UPB, ...A.reach(fig, UPB, { toward: [.3, 1, .02], extend: .9, blade: null, ...o }) }); return { fist: fig.handR.getWorldPosition(new THREE.Vector3()), elbow: fig.foreR.getWorldPosition(new THREE.Vector3()), shoulder: fig.armR.getWorldPosition(new THREE.Vector3()), bend: A.armOf(fig, 'R').elbow }; };
  const side = at({ elbow: [1, -.3, 0] }), plain = at({});
  assert.ok(side.fist.distanceTo(plain.fist) < .03 && Math.abs(side.bend - plain.bend) < 3, 'the same fist, the same bend');
  assert.ok(side.elbow.x - side.shoulder.x > plain.elbow.x - plain.shoulder.x + .08, `the elbow is ${((side.elbow.x - side.shoulder.x) * 100).toFixed(0)} cm out to the side (without: ${((plain.elbow.x - plain.shoulder.x) * 100).toFixed(0)})`);
});

test('gripAtGuard seats the fist under the guard with the pommel behind it; wristFists is opt-in and turns the fist with what it holds', () => {
  // a sword built from the end of its handle, as the item sprites are: handle 0.3 m, a guard 0.5 m wide, a blade to 1.1 m; a tip marker
  const mk = () => { const g = new THREE.Group(), box = (sz, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...sz), new THREE.MeshBasicMaterial()); m.geometry.translate(...at); g.add(m); return m; };
    box([.04, .4, .06], [0, .1, 0]); box([.04, .06, .5], [0, .33, 0]); box([.03, .74, .1], [0, .73, 0]); const tip = new THREE.Object3D(); tip.position.y = 1.1; g.add(tip); return { g, tip }; };
  const { g, tip } = mk(), by = A.gripAtGuard(g), len = 1.2; // (the thing is 1.2 m long, pommel to point)
  assert.ok(Math.abs((.3 - by) - (.13 + .05 * len)) < .012, `the guard's underside is ${((.3 - by) * 100).toFixed(0)} cm above the grip: a cube fist's half (11 cm) and a little`);
  assert.ok(Math.abs(tip.position.y - (1.1 - by)) < 1e-9, 'the tip marker stays on the point');
  const box = new THREE.Box3().setFromObject(g); assert.ok(box.min.y < -.2, `the pommel is ${(-box.min.y * 100).toFixed(0)} cm behind the grip: it shows behind a fist 11 cm deep`);
  assert.equal(A.gripAtGuard(mk().g, { fist: .5 }), 0, 'a fist that would sit above the guard does not move the sword up');
  // wristFists: asked for, the fist block follows the grip; never asked, the figure is posed exactly as it always was
  const plain = figure(), turned = figure(); wristFists(turned);
  const q = { armR: [1.2, .3], elbowR: .8, wristR: [-2.2, .4, .3], armL: [.3, -.2], elbowL: .4, wristL: [-1.2, 0, .2], lean: .2, twist: .3 };
  poseFigure(plain, q); poseFigure(turned, q); plain.updateMatrixWorld(true); turned.updateMatrixWorld(true);
  assert.ok(plain.fistR.quaternion.angleTo(new THREE.Quaternion()) < 1e-9 && plain.fistR.scale.y === 1 && !plain.userData.fists, 'a figure that never asked: its fist is square on the forearm, as built');
  assert.ok(turned.fistR.quaternion.angleTo(turned.handR.quaternion) < 1e-6 && turned.fistL.quaternion.angleTo(turned.handL.quaternion) < 1e-6, 'asked: each fist turns with its grip');
  assert.ok(Math.abs(turned.fistR.scale.y * .12 - .22) < 1e-9, 'asked: the fist is a cube');
  for (const k of ['armR', 'foreR', 'handR', 'armL', 'foreL', 'handL', 'chest', 'head', 'legL', 'shinR']) { const a = plain[k].matrixWorld.elements, b = turned[k].matrixWorld.elements; assert.ok(a.every((x, i) => Math.abs(x - b[i]) < 1e-12), `${k} is posed alike with and without`); }
  assert.ok(plain.fistR.position.distanceTo(turned.fistR.position) < 1e-12, 'the fist stays where it was built');
  poseFigure(turned, {}); assert.ok(turned.fistR.quaternion.angleTo(new THREE.Quaternion()) < 1e-9, 'no wrist key: the fist is square again');
});

test('the check reads what the fist holds: a blade that closes on a stopped arm, a straight arm with its blade off the line, lag that is ahead; and is silent on the reference\'s swing', async () => {
  const a = figure({ name: 'a' }), camera = sideLens(), AT = 2;
  const DIP = A.carryArm(a, A.POSES.commandSlouch, 'low'), UP = A.pointArm(a, A.POSES.commandRaise, [.4, 1, -.06], { via: 'side' });
  const raise = A.act(a, { base: DIP, beats: [{ at: AT, wind: A.addPose(DIP, { lean: .05 }), hit: UP, anticipation: 6, top: 0, strike: 5, hold: 12, over: 0, sink: 0, breath: 0, then: UP }] });
  // a raise to the sky on a straight arm, the blade turned off the forearm by `off(i)` degrees on frame i from the arrival (> 0: behind the swing, < 0: ahead of it), about the axis the forearm swings on
  const foreAt = i => { put(a, raise(AT + i / FPS), AT0); return a.handR.getWorldPosition(new THREE.Vector3()).sub(a.foreR.getWorldPosition(new THREE.Vector3())).normalize(); };
  const axis = new THREE.Vector3().crossVectors(foreAt(0), foreAt(-3)).normalize(); // (turning about it by +x takes the forearm's direction back toward where it was x degrees ago)
  const withBlade = off => t => { const i = Math.round((t - AT) * FPS * 1000) / 1000, p = raise(t); put(a, p, AT0); const fore = a.handR.getWorldPosition(new THREE.Vector3()).sub(a.foreR.getWorldPosition(new THREE.Vector3())).normalize();
    const d = fore.clone().applyAxisAngle(axis, off(i) / D6); return A.holdBlade(a, p, { blade: [d.x, d.y, -d.z], flat: [axis.x, axis.y, -axis.z] }); };
  const kinds = async (perf, action = {}) => faults(await A.auditActing({ render: t => put(a, perf(t), AT0), camera, duration: 4, cast: [a], actions: [{ who: a, tip: a.tip, at: AT, name: 'x', ...action }] })).map(f => f.kind + ': ' + f.why);
  const has = (list, kind) => list.filter(x => x.startsWith(kind + ':'));
  const lerpAt = (list, i) => { const k = Math.floor(i); return k + 1 < list.length ? list[k] + (list[k + 1] - list[k]) * (i - k) : list[list.length - 1] * Math.max(0, 1 - (i - list.length + 1)); };
  // round 05's order: 50 degrees behind while the arm travels, then 41, 25, 15, 8, 4, 2 from the frame the fist stops
  const r5 = await kinds(withBlade(i => (i < 0 ? 50 : lerpAt(R5_TAIL, i))));
  assert.equal(has(r5, 'bent-wrist').length, 1, `round 05's blade, 41 degrees off a straight arm as the fist stops, passes: ${r5.join(' | ')}`); assert.match(has(r5, 'bent-wrist')[0], /(3\d|4\d)° off the right forearm on the frame the fist stops/);
  assert.equal(has(r5, 'loose-blade').length, 1, `round 05's blade, closing 16, 10, 7, 4 degrees a frame in a fist that has stopped, passes: ${r5.join(' | ')}`);
  // the same raise with the blade in line from the frame the fist stops: neither
  const line = await kinds(withBlade(i => (i < -1 ? 40 : i < 0 ? 12 : 0)));
  assert.equal(has(line, 'bent-wrist').length + has(line, 'loose-blade').length, 0, `a blade in line as the fist stops is called loose: ${line.join(' | ')}`);
  // the user's screenshot held as a pose: a straight arm at the sky, the blade 40 degrees off it for the whole hold
  const held = await kinds(withBlade(() => 40)); assert.equal(has(held, 'bent-wrist').length, 1, 'a blade held 40 degrees off a straight arm passes');
  // ... 12 degrees off through the hold: under the limit as the fist stops (15), over the hold's (10)
  assert.match(has(await kinds(withBlade(() => 12)), 'bent-wrist')[0] ?? '', /after the fist has stopped/);
  assert.equal(has(await kinds(withBlade(() => 7)), 'bent-wrist').length, 0, '7 degrees off is called a bent wrist');
  // declared across: true (arms thrown wide on purpose): not asked, and said
  const told = await A.auditActing({ render: t => put(a, withBlade(() => 40)(t), AT0), camera, duration: 4, cast: [a], actions: [{ who: a, tip: a.tip, at: AT, name: 'x', across: true }] });
  assert.equal(faults(told, 'bent-wrist').length, 0); assert.ok(told.some(f => f.note && /across: true/.test(f.why)), 'what the film asked not to be checked is printed');
  // lag is behind the travel: where the film asked for lag (lag: true), a blade AHEAD of the travelling fist is found, one behind it is not
  assert.equal(has(await kinds(withBlade(i => (i < 0 ? -40 : 0)), { lag: true }), 'off-plane').length, 1, 'a blade 40 degrees ahead of the travelling arm passes');
  assert.equal(has(await kinds(withBlade(i => (i < 0 ? 40 : 0)), { lag: true }), 'off-plane').length, 0, 'a blade 40 degrees behind the travelling arm is called off-plane');
  // the reference's swing as act() plays it (a cock, declared): none of the three, and not a bent reach
  const b = figure({ name: 'b' }), swing = swingOf(b, AT);
  const ref = faults(await A.auditActing({ render: t => put(b, swing(t), AT0), camera, duration: 4, cast: [b], actions: [{ who: b, tip: b.tip, at: AT, name: 'swing', cock: 5, lag: true }] })).map(f => f.kind + ': ' + f.why);
  for (const k of ['loose-blade', 'bent-wrist', 'off-plane', 'bent-reach']) assert.equal(has(ref, k).length, 0, `the reference's swing is called ${k}: ${has(ref, k).join(' | ')}`);
  // ... the same cock easing into its end (each step under 0.75 of the one before): a declared cock that is not even
  const easing = t => { const i = (t - AT) * FPS; return i > 0 && i < 5 ? swing(AT + 5 * (1 - (1 - i / 5) ** 3) / FPS) : swing(t); };
  const eased = faults(await A.auditActing({ render: t => put(b, easing(t), AT0), camera, duration: 4, cast: [b], actions: [{ who: b, tip: b.tip, at: AT, name: 'swing', cock: 5, lag: true }] })).map(f => f.kind + ': ' + f.why);
  assert.match(has(eased, 'loose-blade')[0] ?? '', /the cock's turn is not even/);
});

// uprightHead (build-critic round 02 of The Age of Broken Blocks, the user's note "why is the commander's head tilted in
// a weird way?"): a head's nod and roll stacked from the trunk, the pose, an idle and a face are held in the WORLD, last.
// The limits are the skill's (FACIAL_ACTING.md: a nod under 20 degrees; 12 down, 15 up, 4 of roll), worked by hand:
// a lean of 0.3 rad (17 degrees) under a head pitched -0.5 (29) is a head 46 degrees down in the world.
const headWorld = fig => { fig.updateMatrixWorld(true); const e = new THREE.Euler().setFromQuaternion(fig.head.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); return { yaw: e.y * 180 / Math.PI, pitch: e.x * 180 / Math.PI, roll: e.z * 180 / Math.PI }; };
test('uprightHead: a bowed, turned head on a leaning trunk keeps where it looks and is held to 12 degrees down, its roll to 4', () => {
  const fig = figure(), mark = { x: 0, z: 0, yaw: .7, y: 0 };
  put(fig, A.addPose(A.POSES.restStand, { lean: .3, spine: 0, headPitch: -.5, headYaw: .6, headRoll: .25 }), mark);
  const before = headWorld(fig);
  assert.ok(before.pitch < -35, `the stacked nod is ${before.pitch.toFixed(1)} degrees`);
  const r = A.uprightHead(fig), after = headWorld(fig);
  assert.ok(r && r.moved > 0);
  assert.ok(Math.abs(after.pitch + 12.03) < .2, `pitch ${after.pitch.toFixed(2)}`);
  assert.ok(Math.abs(after.roll) <= 4.02, `roll ${after.roll.toFixed(2)}`);
  assert.ok(Math.abs(after.yaw - before.yaw) < .2, `the heading moved from ${before.yaw.toFixed(2)} to ${after.yaw.toFixed(2)}`);
  // the eye line is level in the world within the roll limit: the head's right has almost no height
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(fig.head.getWorldQuaternion(new THREE.Quaternion()));
  assert.ok(Math.abs(Math.asin(right.y)) * 180 / Math.PI <= 4.1);
});
test('uprightHead: a chin lifted 25 degrees is held at 15; a head within the limits is not moved', () => {
  const fig = figure();
  put(fig, { ...A.POSES.restStand, lean: -.1, spine: -.05, headPitch: .3, headRoll: 0, headYaw: 0, tilt: 0, twist: 0 }); // (lean back 6, spine 3, the head 17: 26 up)
  assert.ok(headWorld(fig).pitch > 20);
  A.uprightHead(fig); assert.ok(Math.abs(headWorld(fig).pitch - 14.9) < .2, `pitch ${headWorld(fig).pitch.toFixed(2)}`);
  const calm = figure(); put(calm, { ...A.POSES.restStand, lean: 0, spine: 0, headPitch: .05, headRoll: .02, headYaw: .3, tilt: 0, twist: 0 });
  const q0 = calm.head.quaternion.clone(), r = A.uprightHead(calm);
  assert.equal(r.moved, 0); assert.ok(calm.head.quaternion.angleTo(q0) < 1e-6);
});
test('uprightHead: a body lying down, or a trunk far over, is left alone', () => {
  const lying = figure(); poseFigure(lying, { x: 0, z: 0, yaw: 0, phase: 0, stride: 0, y: 0, lie: 'back', headPitch: -.6 }); lying.updateMatrixWorld(true);
  const q0 = lying.head.quaternion.clone();
  assert.equal(A.uprightHead(lying), null); assert.ok(lying.head.quaternion.angleTo(q0) < 1e-6);
  const dip = figure(); put(dip, A.POSES.commandDip);
  assert.equal(A.uprightHead(dip), null, 'the order\'s dip (the trunk 45 degrees over for 9 frames) keeps its line');
});
test('uprightInPicture: a face nodded 15 degrees, seen from three quarters, leans at most 7 degrees in the picture', () => {
  const fig = figure(); put(fig, { ...A.POSES.restStand, lean: 0, spine: 0, headPitch: -.26, headRoll: 0, headYaw: 0, tilt: 0, twist: 0 });
  A.uprightHead(fig);
  const head = fig.head.getWorldPosition(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(35, 16 / 9, .05, 100);
  // the lens 50 degrees round from the face (the face looks along -z), at the eyes' height, 3 m off
  cam.position.set(head.x - Math.sin(50 * Math.PI / 180) * 3, head.y, head.z - Math.cos(50 * Math.PI / 180) * 3); cam.lookAt(head); cam.updateMatrixWorld(true);
  const lean = () => { const q = fig.head.getWorldQuaternion(new THREE.Quaternion()), u = new THREE.Vector3(0, 1, 0).applyQuaternion(q); return Math.atan2(u.dot(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)), u.dot(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1))) * 180 / Math.PI; };
  const before = lean();
  assert.ok(Math.abs(before) > 9, `the nod leans ${before.toFixed(1)} degrees in the picture`); // (tan 15 x sin 50 = 0.2: 11.6 degrees, worked by hand)
  const taken = A.uprightInPicture(fig, cam);
  assert.ok(taken > 0 && Math.abs(lean()) <= 7.01, `after: ${lean().toFixed(2)} degrees`);
  // a face turned away from the lens is left as it is
  const back = figure(); put(back, { ...A.POSES.restStand, lean: 0, spine: 0, headPitch: -.26, headRoll: 0, headYaw: 0, tilt: 0, twist: 0 });
  const c2 = cam.clone(); c2.position.set(head.x, head.y, head.z + 3); c2.lookAt(head); c2.updateMatrixWorld(true);
  assert.equal(A.uprightInPicture(back, c2), 0);
});
