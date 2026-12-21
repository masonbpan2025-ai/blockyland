// Arm gestures (src/cinema/cineGesture.js, film/guides/BODY_ACTING.md "Arm gestures"): what a viewer would measure on
// a figure that waves, points, drinks, throws, punches, prays or lays a hand on a shoulder. Each number is one a paused
// frame shows: a hand ON the thing it holds, an arm straight on the line to what it points at, a cup that stays level,
// nothing inside the body that owns it, a pose left alone when no gesture plays.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import * as G from '../src/cinema/cineGesture.js';

const FPS = 30, V = (x, y, z) => new THREE.Vector3(x, y, z);
const figure = ({ name = 'fig', scale = 1, wide = .5 } = {}) => {
  const f = makeFigure({ name, scale,
    leg: { size: [.24, .75, .24], gap: wide / 2 - .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [wide, .75, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, .75, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  wristFists(f); return f;
};
const HERE = { x: 0, z: 0, yaw: 0, y: 0 };
/** Pose the performer's figure for time t (s), as a film does: the gestures on a base pose, then the rig. */
const at = (P, t, mark = HERE, base = {}) => { const q = P.pose(t, mark, { ...base }); poseFigure(P.fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y: mark.y ?? 0, ...q, stride: 0 }); P.fig.updateMatrixWorld(true); return q; };
const pos = o => o.getWorldPosition(V(0, 0, 0));
const deg = r => r * 180 / Math.PI;
/** Every frame of a gesture added at 1 s: fn(t, frame). */
const frames = (g, fn, pad = 4) => { for (let f = -pad; f <= g.frames + pad; f++) fn(1 + f / FPS, f); };

test('a point at a far thing: the arm is straight, on the line from the shoulder to the thing', () => {
  const fig = figure(), P = G.perform(fig), thing = V(1.2, 1.9, -6);
  const m = P.add(1, G.point(fig, { side: 'R', at: thing }));
  // on the frame the arm is out, and through the hold after it (a held point that settles to a bent elbow is the
  // "one bent angle held for seconds" of BODY_ACTING.md: it settled to 27 degrees before this test)
  for (let t = m.out; t <= m.back; t += 2 / FPS) {
    at(P, t);
    const S = pos(fig.armR), E = pos(fig.foreR), H = pos(fig.handR), bend = deg(E.clone().sub(S).angleTo(H.clone().sub(E))), off = deg(H.clone().sub(S).angleTo(thing.clone().sub(S)));
    assert.ok(bend < 18, `the elbow is bent ${bend.toFixed(1)} degrees at ${t.toFixed(2)} s of a held point`);
    assert.ok(off < 3, `the arm is ${off.toFixed(1)} degrees off the line to the thing at ${t.toFixed(2)} s`);
  }
});

test('a point at a near thing: the arm is bent, and the FOREARM lies on the line to the thing', () => {
  const fig = figure(), P = G.perform(fig), thing = V(.3, 1.0, -.75);
  const m = P.add(1, G.point(fig, { side: 'R', at: thing, extend: .72 }));
  at(P, m.out + 2 / FPS);
  const S = pos(fig.armR), E = pos(fig.foreR), H = pos(fig.handR);
  const bend = deg(E.clone().sub(S).normalize().angleTo(H.clone().sub(E).normalize()));
  assert.ok(bend > 25 && bend < 110, `a near thing is pointed at on a bent arm (the elbow is bent ${bend.toFixed(1)} degrees)`);
  const off = deg(H.clone().sub(E).normalize().angleTo(thing.clone().sub(E).normalize()));
  assert.ok(off < 6, `the forearm is ${off.toFixed(1)} degrees off the line to the thing (an elbow hung off the line reads as pointing somewhere else)`);
});

test('a hand laid on a shoulder stays on it wherever the shoulder goes', () => {
  const a = figure({ name: 'a', scale: 1.08 }), b = figure({ name: 'b', scale: .94 }), P = G.perform(a);
  // b faces -z at the origin, its left shoulder at x = -0.4; a stands behind that shoulder, turned to it
  const mark = { x: -.95, z: .35, yaw: -.5, y: 0 }, m = P.add(1, G.handOn(a, { side: 'R', of: b, spotSide: 'L', hold: 40, pats: 0 }));
  let most = 0;
  for (let t = m.on; t <= m.off - 2 / FPS; t += 1 / FPS) {
    // the other one shifts and sinks under the hand as the seconds pass
    poseFigure(b, { x: .03 * Math.sin(t * 5), z: .02 * Math.cos(t * 4), yaw: 0, y: 0, crouch: .03 + .03 * Math.sin(t * 3), stride: 0 }); b.updateMatrixWorld(true);
    at(P, t, mark);
    most = Math.max(most, pos(a.handR).distanceTo(G.spot(b, 'shoulder', { side: 'L', by: a })));
    assert.ok((P.last.R?.short ?? 0) < .015, `the hand is ${(P.last.R.short * 100).toFixed(1)} cm short of the shoulder at ${t.toFixed(2)} s`);
  }
  assert.ok(most < .02, `the hand is up to ${(most * 100).toFixed(1)} cm from the shoulder during the hold`);
});

test('a cup stays level from the table to the mouth, and the fist does not turn on it', () => {
  const fig = figure(), P = G.perform(fig), cup = new THREE.Object3D(), table = { position: V(.25, 1.1, -.55), quaternion: new THREE.Quaternion() };
  const g = G.drink(fig, { side: 'R', cup: table.position }), m = P.add(1, g), up = V(0, 1, 0);
  let tipped = 0;
  const axes = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
  for (let t = m.lifted; t <= m.lowered; t += 1 / FPS) {
    at(P, t); const held = G.cupPose(cup, fig, 'R', g, t, table);
    assert.ok(held, `the cup is in the hand at ${t.toFixed(2)} s`);
    assert.ok(pos(fig.handR).distanceTo(cup.position) < 1e-6, 'the cup is where the hand is');
    const tilt = deg(up.clone().applyQuaternion(cup.quaternion).angleTo(up));
    if (t <= m.mouth) assert.ok(tilt < 1, `the cup is tipped ${tilt.toFixed(1)} degrees on the way up (${t.toFixed(2)} s): it would spill`);
    tipped = Math.max(tipped, tilt);
    // the fist against the cup: square with it on every frame, whatever the arm does behind it (the fist is a cube:
    // which of its faces is on the cup is not seen, a fist askew on it is). wristFists: the fist is what the wrist turns
    const rel = cup.quaternion.clone().invert().multiply(fig.fistR.getWorldQuaternion(new THREE.Quaternion()));
    for (const a of axes) { const v = a.clone().applyQuaternion(rel), askew = deg(Math.acos(Math.min(1, Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)))));
      assert.ok(askew < 4, `the fist is ${askew.toFixed(1)} degrees askew on the cup at ${t.toFixed(2)} s`); }
  }
  assert.ok(tipped > 30, `the cup is tipped to drink (${tipped.toFixed(0)} degrees at most)`);
  at(P, m.end + .2); assert.equal(G.cupPose(cup, fig, 'R', g, m.end + .2, table), false, 'the cup is the table\'s again');
  assert.ok(cup.position.distanceTo(table.position) < 1e-9);
});

test('no gesture puts an arm into the body that owns it', () => {
  const far = V(.8, 1.7, -6), low = V(.25, 1.05, -.6);
  const recipes = {
    wave: f => G.wave(f, { side: 'R' }), 'wave over the head': f => G.wave(f, { side: 'L', high: 1.6 }), point: f => G.point(f, { side: 'R', at: far, jab: true }),
    'point near': f => G.point(f, { side: 'L', at: V(-.3, 1.0, -.7), extend: .72 }), shade: f => G.shade(f, { side: 'R', at: far }), 'shade left': f => G.shade(f, { side: 'L', at: far }),
    'pick up': f => G.pickUp(f, { side: 'R', at: low }), drink: f => G.drink(f, { side: 'R', cup: low }), wipe: f => G.wipe(f, { side: 'L' }),
    throw: f => G.throwOver(f, { side: 'R', at: far }), toss: f => G.toss(f, { side: 'R', at: V(0, 1.2, -3) }), catch: f => G.catchIt(f, { at: V(0, 1.15, -.4) }),
    punch: f => G.punch(f, { side: 'R', at: V(.1, 1.35, -.78), jab: true }), pray: f => G.pray(f, {}), cower: f => G.cower(f, {}), cheer: f => G.cheer(f, { side: 'R' }), 'cheer left': f => G.cheer(f, { side: 'L' }),
  };
  for (const scale of [.94, 1.08]) for (const [name, make] of Object.entries(recipes)) {
    const fig = figure({ scale, wide: scale > 1 ? .56 : .5 }), P = G.perform(fig), g = make(fig);
    P.add(1, g); let worst = null;
    frames(g, t => { at(P, t); for (const h of G.armThrough(fig)) if (!worst || h.depth > worst.depth) worst = { ...h, t }; });
    assert.equal(worst, null, worst && `${name} (a figure ${scale} tall): the ${worst.side} arm is ${(worst.depth * 100).toFixed(1)} cm inside its own ${worst.part} at ${worst.t.toFixed(2)} s`);
  }
});

// The user, 2026-12-08, of a wave over the head: "some arms are too detached from the body". The rig hangs an arm
// from a pivot half its width outside the trunk: turned out or carried up by shrug and lift, its root end left the
// trunk (9.5 cm of air in that wave, 21 in the raised fist). perform() gives the figure shoulder caps
// (ironFigure.js shoulderCaps), and no recipe lifts a shoulder so far that the arm reads long.
test('a raised arm stays on its shoulder: no gesture leaves air between an arm and the trunk', () => {
  const far = V(.8, 1.7, -6), low = V(.25, 1.05, -.6);
  const recipes = {
    wave: f => G.wave(f, { side: 'R' }), 'wave over the head': f => G.wave(f, { side: 'L', high: 1.6 }), 'point to the side': f => G.point(f, { side: 'R', at: V(6, 1.7, -.5) }),
    shade: f => G.shade(f, { side: 'R', at: far }), 'pick up': f => G.pickUp(f, { side: 'R', at: low }), drink: f => G.drink(f, { side: 'R', cup: low }),
    throw: f => G.throwOver(f, { side: 'R', at: far }), toss: f => G.toss(f, { side: 'R', at: V(0, 1.2, -3) }), punch: f => G.punch(f, { side: 'R', at: V(.1, 1.35, -.78), jab: true }),
    pray: f => G.pray(f, {}), cower: f => G.cower(f, {}), cheer: f => G.cheer(f, { side: 'R' }), 'cheer left': f => G.cheer(f, { side: 'L' }),
  };
  let bareMost = 0;
  for (const scale of [.94, 1.08]) for (const [name, make] of Object.entries(recipes)) {
    const fig = figure({ scale, wide: scale > 1 ? .56 : .5 }), P = G.perform(fig), g = make(fig), w = fig.spec.arm.size[0];
    P.add(1, g);
    frames(g, t => {
      at(P, t); const gap = G.shoulderGap(fig), bare = G.shoulderGap(fig, { caps: false });
      for (const k of ['L', 'R']) {
        assert.ok(gap[k] < .01, `${name} (a figure ${scale} tall): the ${k} arm's root is ${(gap[k] * 100).toFixed(1)} cm off the trunk at ${t.toFixed(2)} s`);
        assert.ok(fig.userData.caps[k].len < w * 1.05, `${name}: the ${k} shoulder is carried ${(fig.userData.caps[k].len * 100).toFixed(0)} cm out of the trunk at ${t.toFixed(2)} s (the arm reads long)`);
        bareMost = Math.max(bareMost, bare[k]);
      }
    });
  }
  assert.ok(bareMost > .05, `without the caps the same gestures leave ${(bareMost * 100).toFixed(1)} cm of air (the measure sees what the user saw)`);
});

test('a shoulder cap is nothing on an arm that hangs or swings in a walk, and a figure that does not ask has none', () => {
  const fig = figure(), plain = figure();
  G.perform(fig);
  assert.equal(plain.userData.caps, undefined, 'a figure nothing performed on is as it was built');
  assert.equal(plain.armR.children.filter(c => c.isMesh && !c.isSkinnedMesh).length, 0);
  for (let i = 0; i < 24; i++) {
    poseFigure(fig, { x: 0, z: 0, yaw: 0, y: 0, stride: i < 12 ? 0 : .62, phase: i * Math.PI / 6, run: i >= 18 ? 1 : 0 });
    for (const k of ['L', 'R']) assert.equal(fig.userData.caps[k].mesh.visible, false, `the ${k} cap shows on a figure that ${i < 12 ? 'stands' : i < 18 ? 'walks' : 'runs'} (phase ${i})`);
  }
  // an arm out to the side: the cap is half the arm's width, the arm's root end lies on the trunk's side
  poseFigure(fig, { x: 0, z: 0, yaw: 0, y: 0, armR: [0, Math.PI / 2], elbowR: 0 }); fig.updateMatrixWorld(true);
  assert.ok(Math.abs(fig.userData.caps.R.len - fig.spec.arm.size[0] / 2) < 1e-6 && fig.userData.caps.R.mesh.visible, 'level out to the side, the cap is half a width');
  assert.ok(G.shoulderGap(fig).R < 1e-6 && Math.abs(G.shoulderGap(fig, { caps: false }).R - fig.spec.arm.size[0] / 2) < 1e-3, 'and it closes the half-width of air the bare arm leaves');
  assert.equal(fig.userData.caps.L.mesh.visible, false, 'the arm that hangs has none');
});

test('a pose is left as it was when no gesture plays, and an arm takes one gesture at a time', () => {
  const fig = figure(), P = G.perform(fig), base = { armR: [.07, .09], elbowR: .3, headYaw: .2, twist: -.04 };
  const g = G.wave(fig, { side: 'R' }); P.add(1, g);
  // (the trunk and the head come home a little after the arm: 45 frames past the arm's last key is past every recipe's)
  for (const t of [.2, 1 + (g.frames + 45) / FPS]) assert.deepEqual(P.pose(t, HERE, { ...base }), base, `the pose at ${t.toFixed(2)} s is the base pose`);
  const q = P.pose(1 + g.frames / 2 / FPS, HERE, { ...base });
  assert.ok(Array.isArray(q.ikR), 'during the wave the right arm is solved onto the rig\'s own arm IK');
  assert.equal(q.ikL, undefined, 'and the left arm is left to the pose');
  assert.throws(() => P.add(1.2, G.point(fig, { side: 'R', at: V(0, 1.5, -4) })), /begins before/);
  P.add(1.2, G.point(fig, { side: 'L', at: V(0, 1.5, -4) }));   // the other arm is free
});

test('the fast moves are fast and the slow ones arrive slowly', () => {
  // a punch: the fist is on the thing on the `hit` frame, and covers more ground in the last frame before it than in any other
  const fig = figure(), P = G.perform(fig), bag = V(.1, 1.35, -.78), m = P.add(1, G.punch(fig, { side: 'R', at: bag }));
  const fist = t => { at(P, t); return pos(fig.handR); };
  assert.ok(fist(m.hit).distanceTo(bag) < .03, `the fist is ${(fist(m.hit).distanceTo(bag) * 100).toFixed(1)} cm from the bag on the hit frame`);
  const step = t => fist(t).distanceTo(fist(t - 1 / FPS));
  let top = 0, when = 0; for (let t = m.guard; t <= m.hit + 1e-6; t += 1 / FPS) { const s = step(t); if (s > top) { top = s; when = t; } }
  assert.ok(Math.abs(when - m.hit) < 1.5 / FPS, 'the fist is fastest as it lands');
  assert.ok(top < .6, `the fist moves ${top.toFixed(2)} m in its fastest frame: more than 0.6 m reads as a jump, not a blow`);
  // a reach: fastest in the middle, slow onto the thing (under a third of its top speed in the last frame)
  const fig2 = figure(), P2 = G.perform(fig2), thing = V(.25, 1.05, -.6), m2 = P2.add(1, G.pickUp(fig2, { side: 'R', at: thing }));
  const hand = t => { at(P2, t); return pos(fig2.handR); };
  const sp = []; for (let t = 1 + 1 / FPS; t <= m2.on + 1e-6; t += 1 / FPS) sp.push(hand(t).distanceTo(hand(t - 1 / FPS)));
  assert.ok(sp[sp.length - 1] < Math.max(...sp) / 3, `the hand arrives at ${(sp[sp.length - 1] / Math.max(...sp) * 100).toFixed(0)}% of its top speed`);
  assert.ok(hand(m2.grab).distanceTo(thing) < .02, 'and is on the thing when it takes it');
});

test('hands in prayer meet in front of the breastbone; hands over the head in fear are beside it', () => {
  const fig = figure(), P = G.perform(fig), m = P.add(1, G.pray(fig, { hold: 30 }));
  at(P, m.bowed + 4 / FPS);
  const R = pos(fig.handR), L = pos(fig.handL), mid = fig.chest.worldToLocal(R.clone().lerp(L, .5)), D = G.armDims(fig);
  assert.ok(Math.abs(R.distanceTo(L) - 2 * D.fist * D.s) < .05, `the fists are ${(R.distanceTo(L) * 100).toFixed(0)} cm apart: side by side, touching`);
  assert.ok(Math.abs(mid.x) < .05 && mid.z < -.15, 'in front of the middle of the chest');
  const fig2 = figure(), P2 = G.perform(fig2), m2 = P2.add(1, G.cower(fig2, {}));
  at(P2, m2.covered + 3 / FPS);
  for (const side of ['L', 'R']) {
    const h = fig2.head.worldToLocal(pos(fig2['hand' + side]));
    assert.ok(h.y > .3 && Math.abs(h.x) > .25 && Math.abs(h.x) < .5 && (side === 'R' ? h.x > 0 : h.x < 0), `the ${side} hand is beside the head, above the jaw (${h.toArray().map(x => x.toFixed(2))})`);
  }
});

test('a thrown thing leaves the hand, rises and lands on its mark', () => {
  const from = V(0, 1.2, 0), to = V(4, 1.5, 0), fl = G.flight(from, to, { time: .5 });
  assert.ok(fl.at(0).distanceTo(from) < 1e-9 && fl.at(.5).distanceTo(to) < 1e-9 && fl.at(2).distanceTo(to) < 1e-9);
  const mid = fl.at(.25), chord = (from.y + to.y) / 2;
  assert.ok(Math.abs(mid.y - chord - 9.8 * .5 * .5 / 8) < 1e-6, `it is ${(mid.y - chord).toFixed(3)} m above the straight line half way: g t^2 / 8`);
  assert.throws(() => G.spot(figure(), 'elbow'), /no spot/);
});
