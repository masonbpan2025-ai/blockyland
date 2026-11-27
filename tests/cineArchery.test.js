// The archery skill's tools (src/cinema/cineArchery.js; film/guides/ARCHERY.md). What a viewer would see on a paused
// frame is measured on a posed figure; the expected numbers are the references' (outputs/skill-tests/archery/round-01/
// REFERENCE.md: horse-archery 7.53-8.43 s: the bow up and drawn in 8-9 frames, held 10, the arrow one length out on
// the release frame, the bow arm straight, the string hand under the eye beside the jaw; pillager-invasion f1667-1668:
// the string hand back in 2 frames; fight-reference 10:13.1: a struck man rocks back 10 degrees), a bow's physics
// (45-60 m/s, a real arc: written out by hand below) or the body's own geometry. Nothing is taken from the code.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as AR from '../src/cinema/cineArchery.js';
import { archerShot, archerShotTimes } from '../src/cinema/cineArcherShot.js';

const F = 1 / 30, DEG = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
/** A figure with the cast's proportions (the cast kit's person(): legs, torso and arms 0.75, a head 0.5 x 0.625 x 0.5). */
const figure = (name, tall = 1) => makeFigure({
  name, scale: tall,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const P = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new T.Vector3()); };
const elbow = (fig, k) => { const S = P(fig['arm' + k]), E = P(fig['fore' + k]), W = P(fig['hand' + k]); return E.clone().sub(S).angleTo(W.clone().sub(E)) / DEG; };
const sideOn = (hand, to) => (hand === 'L' ? Math.atan2(to.z, -to.x) : Math.atan2(-to.z, to.x));
/** An archer at the origin, side-on to a target `dist` metres off along +x (or walking, hips facing `yaw`). */
function archerAt({ hand = 'L', dist = 20, yaw = null, tall = 1, fault = null, height = 1.3 } = {}) {
  const fig = figure('archer', tall), world = new T.Group(), target = V(dist, height, 0);
  const pose = q => poseFigure(fig, { y: 0, phase: 0, stride: 0, ...q });
  const archer = AR.createArcher(fig, { hand, pose, root: world, fault });
  const body = { x: 0, z: 0, yaw: yaw ?? sideOn(hand, target) };
  return { fig, world, target, archer, body, hand, D: hand === 'L' ? 'R' : 'L' };
}
const fullDraw = (S, aim = null) => { const a = aim ?? S.target.clone().sub(V(0, S.target.y, 0)).normalize(); const st = S.archer.apply(S.body, { aim: a, look: S.target, raise: 1, draw: 1, arrow: 'string', mesh: (S.mesh ??= (() => { const m = AR.makeWarArrow(); S.world.add(m); return m; })()) }); S.fig.updateMatrixWorld(true); S.world.updateMatrixWorld(true); return st; };

describe('the bow: built to be drawn', () => {
  it('at rest the string is one straight run from tip to tip, a hand behind the grip', () => {
    const bow = AR.makeBow(), U = bow.userData.set(null), [top, bot] = U.tips;
    // the nock point lies on the line between the tips, and both tips stand `brace` (0.18 m) behind the grip
    assert.ok(Math.abs(top.z - .18) < .005 && Math.abs(bot.z - .18) < .005, `tips ${top.z.toFixed(3)}, ${bot.z.toFixed(3)} behind the grip`);
    assert.ok(Math.abs(U.nock.z - top.z) < .005 && Math.abs(U.nock.x) < 1e-6, 'the nock is on the straight string');
    assert.ok(Math.abs(U.runs[0] + U.runs[1] - (top.y - bot.y)) < .002, 'two runs, one line');
    assert.ok(top.y - bot.y > 1.2 && top.y - bot.y < 1.6, `a bow about 1.5 m: tips ${(top.y - bot.y).toFixed(2)} m apart`); // the reference's is 2.2-2.4 heads tall: 1.4-1.5 m at this scale
  });
  it('drawn, the limbs bend, the tips come in and back, and both runs end at the fingers', () => {
    const bow = AR.makeBow(), rest = bow.userData.set(null), t0 = rest.tips[0].clone(), bend0 = rest.bend, len0 = rest.runs[0] + rest.runs[1];
    const nock = V(0, .135, .18 + .6), U = bow.userData.set(nock);
    // (the reference's bow is rigid and its string stretches; a string that kept its length would curl limbs this short to a half circle: ours
    //  bend visibly and no further than a bow does)
    assert.ok(U.bend > bend0 + 10 * DEG && U.bend < bend0 + 30 * DEG, `the limbs turn ${((U.bend - bend0) / DEG).toFixed(0)} degrees more than at rest (10-30)`);
    assert.ok(U.tips[0].y < t0.y - .03 && U.tips[0].z > t0.z + .05, 'the upper tip comes down and back');
    for (const i of [0, 1]) assert.ok(Math.abs(U.tips[i].distanceTo(nock) - U.runs[i]) < 1e-3, 'each run is as long as its tip is from the fingers');
    const len = U.runs[0] + U.runs[1];
    assert.ok(len >= len0 - 1e-3 && len < len0 * 1.3, `the string is ${len0.toFixed(3)} m at rest and ${len.toFixed(3)} drawn (it stretches less than a third)`);
    assert.ok(U.runs[0] > .5 && U.runs[1] > .5, 'two runs, a V');
  });
});

describe('one shot as beats (the reference: horse-archery 7.53-8.43 s)', () => {
  it('holds 10 frames at the full draw and raises and draws in 8-12', () => {
    const tm = AR.shotTimes(2);
    assert.equal(Math.round((tm.release - tm.anchor) / F), 10);          // 8.033-8.333 s: 10 frames; pillager f1657-1666: 10
    const up = Math.round((tm.anchor - tm.raise) / F);
    assert.ok(up >= 8 && up <= 12, `bow up and drawn in ${up} frames (the reference: 8-9)`);
    assert.ok(tm.take < tm.grasp && tm.grasp < tm.nock && tm.nock < tm.nocked && tm.nocked <= tm.raise && tm.raise < tm.draw && tm.draw < tm.raised && tm.raised < tm.anchor, 'take, grasp, nock, set, raise, draw (begun before the raise ends), anchor: in that order');
  });
  it('lets go half a frame before a frame: the next frame shows the arrow about one length out', () => {
    const r = AR.releaseAt(2.0); assert.ok(Math.abs(r - (2.0 - F / 2)) < 1e-9);
    // half a frame at a war bow's 52 m/s: 52 / 60 = 0.87 m; the reference's arrow (about 1 m) is one length out on its release frame
    assert.ok(Math.abs(52 * (2.0 - r) - .867) < .01);
  });
});

describe('the archer at the full draw, on any body', () => {
  for (const hand of ['L', 'R']) it(`${hand === 'L' ? 'right' : 'left'}-handed: the bow arm straight, the string hand beside the jaw, the elbow behind it`, () => {
    const S = archerAt({ hand }), st = fullDraw(S), { fig, D } = S;
    assert.ok(elbow(fig, hand) < 12, `bow arm ${elbow(fig, hand).toFixed(1)} degrees (straight: the reference's, and BODY_ACTING's 10-15)`);
    const q = fig.head.worldToLocal(P(fig['hand' + D]));
    assert.ok(Math.abs(q.x) < .25 + .11 + .08 && Math.abs(q.x) > .25, `the fist is beside the head (${q.x.toFixed(2)} m from its middle), not in it`);
    assert.ok(q.y > .05 && q.y < .34, `at the jaw, under the eye (${q.y.toFixed(2)} m up a head of 0.625)`);
    assert.ok(-q.z < .25 + .04, `not ahead of the face (${(-q.z).toFixed(2)} m forward of the head's middle; the face is at 0.25)`);
    assert.ok((hand === 'L' ? q.x : -q.x) > 0, 'on the string side of the face');
    const fold = elbow(fig, D), E = P(fig['fore' + D]), W = P(fig['hand' + D]), aim = V(1, 0, 0);
    assert.ok(fold > 55, `the drawing arm is folded ${fold.toFixed(0)} degrees`);
    assert.ok(W.clone().sub(E).dot(aim) > .12, 'its elbow is behind the hand, along the arrow');
    assert.ok(W.y - E.y < .22, `and no lower than the hand by more than a fist (${((W.y - E.y) * 100).toFixed(0)} cm)`);
    assert.ok(Math.abs(st.twist) < .5 && Math.abs(st.headYaw) > 1.1, 'side-on: the chest across the line, the head turned onto the target');
  });
  it('the string runs from the tips to the fingers and the arrow from the fingers over the bow fist', () => {
    const S = archerAt(), st = fullDraw(S), { fig, archer, mesh } = S, U = archer.bow.userData;
    const nock = archer.bow.localToWorld(U.nock.clone()), fingers = P(fig.handR), tail = mesh.localToWorld(V(0, 0, mesh.userData.length / 2));
    assert.ok(nock.distanceTo(fingers) < .13, `the string's corner is in the fist (${(nock.distanceTo(fingers) * 100).toFixed(0)} cm from its middle; the fist is 22 cm)`);
    assert.ok(tail.distanceTo(nock) < .02, 'the arrow\'s tail is on the string\'s corner');
    const dir = V(0, 0, -1).applyQuaternion(mesh.quaternion), fist = P(fig.handL), rel = fist.clone().sub(tail), off = rel.clone().addScaledVector(dir, -rel.dot(dir));
    assert.ok(off.length() > .09 && off.length() < .2, `the shaft lies on top of the bow fist (${(off.length() * 100).toFixed(0)} cm from its middle: the fist's half is 11)`);
    assert.ok(off.dot(V(0, 1, 0).applyQuaternion(archer.bow.getWorldQuaternion(new T.Quaternion()))) < 0, 'above it, on the bow\'s upper side');
    assert.ok(dir.angleTo(V(1, 0, 0)) < 2 * DEG, 'the arrow points where it is aimed');
    const up = V(0, 1, 0).applyQuaternion(archer.bow.getWorldQuaternion(new T.Quaternion()));
    assert.ok(up.angleTo(V(0, 1, 0)) > 8 * DEG && up.angleTo(V(0, 1, 0)) < 30 * DEG, `the bow is upright with a cant (${(up.angleTo(V(0, 1, 0)) / DEG).toFixed(0)} degrees; never along the forearm)`);
    assert.ok(st.drawLength > .6 && st.drawLength < 1.0, `a draw of ${st.drawLength.toFixed(2)} m`);
    assert.ok(U.bend > U.bend0 + .15, 'the limbs are bent');
  });
  it('on hips that face another way (walking toward the target, a rider): the same shot', () => {
    for (const hand of ['L', 'R']) {
      const S = archerAt({ hand, yaw: -Math.PI / 2 }); S.body.phase = 1.1; S.body.stride = .5;   // the hips face the target and walk at it
      const st = fullDraw(S), { fig, mesh } = S, dir = V(0, 0, -1).applyQuaternion(mesh.quaternion);
      assert.ok(elbow(fig, hand) < 15, `${hand}: bow arm ${elbow(fig, hand).toFixed(1)} degrees over walking legs`);
      assert.ok(dir.angleTo(V(1, 0, 0)) < 3 * DEG, `${hand}: the arrow still points at the target (${(dir.angleTo(V(1, 0, 0)) / DEG).toFixed(1)} degrees off)`);
      assert.ok(Math.abs(st.twist) > .9, 'the waist turns the chest to the shot');
      assert.ok(st.drawLength > .5, `${hand}: a draw of ${st.drawLength.toFixed(2)} m`);
    }
  });
  it('steady over the stride: the aim does not swing with the walking shoulders', () => {
    const S = archerAt({ yaw: -Math.PI / 2 }); let lo = 9, hi = -9;
    for (let ph = 0; ph < 6.3; ph += .4) { S.body.phase = ph; S.body.stride = .55; fullDraw(S); const d = V(0, 0, -1).applyQuaternion(S.mesh.quaternion); const a = Math.atan2(d.z, d.x); lo = Math.min(lo, a); hi = Math.max(hi, a); }
    assert.ok((hi - lo) / DEG < 2, `the arrow's bearing moves ${((hi - lo) / DEG).toFixed(2)} degrees through a stride`);
  });
  it('aimed high for a volley: the whole draw tips up with the arrow', () => {
    const S = archerAt(), aim = V(Math.cos(30 * DEG), Math.sin(30 * DEG), 0); fullDraw(S, aim);
    const dir = V(0, 0, -1).applyQuaternion(S.mesh.quaternion);
    assert.ok(Math.abs(Math.asin(dir.y) / DEG - 30) < 2, `the arrow is ${(Math.asin(dir.y) / DEG).toFixed(1)} degrees up`);
    assert.ok(elbow(S.fig, 'L') < 15 && P(S.fig.handL).y > P(S.fig.handR).y + .2, 'the bow arm is straight and the bow hand is above the string hand');
  });
});

describe('the release and the follow-through', () => {
  const run = () => { const S = archerAt(), rel = AR.releaseAt(2.0), seq = S.archer.shots([{ release: rel, target: S.target, speed: 52 }]), at = t => { const st = seq.at(t, S.body); S.fig.updateMatrixWorld(true); S.world.updateMatrixWorld(true); return st; }; return { S, rel, seq, at, sh: seq.list[0] }; };
  it('the arrow is on the string to the last frame and one length out on the next', () => {
    const { S, at, sh } = run(), tail = () => sh.mesh.localToWorld(V(0, 0, sh.mesh.userData.length / 2)), nock = () => S.archer.bow.localToWorld(S.archer.bow.userData.nock.clone());
    for (let n = 14; n >= 1; n--) { at(2.0 - n * F); assert.ok(sh.mesh.visible && tail().distanceTo(nock()) < .03, `${n} frames before the release the arrow is on the string`); }
    const on = tail(); at(2.0);
    const out = tail().distanceTo(on);
    assert.ok(out > .6 && out < 1.4, `on the release frame it is ${out.toFixed(2)} m out (the reference: one length, about 1 m)`);
    at(2.0 + F); assert.ok(tail().distanceTo(on) > 2.2, 'and a frame later more than two lengths');
  });
  it('the string and the limbs are forward on the release frame; the string hand flies back in 2-3 frames; the bow arm stays', () => {
    const { S, at } = run(), U = S.archer.bow.userData;
    at(2.0 - F); const drawn = U.nock.z, bent = U.bend, hand = P(S.fig.handR), bow = P(S.fig.handL);
    at(2.0); assert.ok(U.nock.z < drawn - .4 && U.bend < bent - .15, 'the string is back at the bow and the limbs have straightened, in one frame');
    at(2.0 + 2 * F); const back = hand.x - P(S.fig.handR).x; // (the arrow flies along +x: back is -x)
    assert.ok(back > .12 && back < .45, `the string hand has gone ${(back * 100).toFixed(0)} cm back past the ear in 3 frames (pillager f1668: gone from the face in 2)`);
    for (const n of [2, 5, 8, 11]) { at(2.0 + n * F); assert.ok(P(S.fig.handL).distanceTo(bow) < .12, `the bow hand is where it was ${n} frames after`); assert.ok(elbow(S.fig, 'L') < 15); }
  });
  it('the bow tips forward in the hand on the release and comes back', () => {
    const { S, at } = run(), up = () => V(0, 1, 0).applyQuaternion(S.archer.bow.getWorldQuaternion(new T.Quaternion()));
    at(2.0 - F); const u0 = up(); at(2.0 + F); const tip = up().angleTo(u0) / DEG; at(2.0 + 11 * F); const later = up().angleTo(u0) / DEG;
    assert.ok(tip > 8 && tip < 30, `tipped ${tip.toFixed(0)} degrees 2 frames after (the reference: about 20)`);
    assert.ok(up().x > u0.x, 'toward the target'); assert.ok(later < tip, 'and coming back');
  });
});

describe('the flight: a real arc', () => {
  it('an aimed shot: 20 m at 52 m/s takes 0.385 s and lands on its mark, nose along its path', () => {
    const fl = AR.flightArc({ from: [0, 1.6, 0], to: [20, 1.3, 0], release: 1, speed: 52 });
    assert.ok(Math.abs(fl.time - 20 / 52) < .01, `${fl.time.toFixed(3)} s`);            // distance / speed: 0.3846 s
    assert.ok(fl.at(1 + fl.time).pos.distanceTo(V(20, 1.3, 0)) < .01);
    const mid = fl.at(1 + fl.time / 2); assert.ok(Math.abs(mid.dir.angleTo(mid.vel.clone().normalize())) < 1e-6);
    assert.ok(fl.at(1 + fl.time / 2).pos.y > 1.45 - .02, 'it does not sag below the straight line by more than its drop');
  });
  it('a volley: 70 m at 45 m/s leaves 9.9 degrees up and is 1.58 s in the air', () => {
    // level ground: sin(2 th) = g R / v^2 = 9.8 * 70 / 2025 = 0.3388 -> th = 9.90 degrees; time = R / (v cos th) = 70 / 44.33 = 1.579 s; apex = (v sin th)^2 / 2g = 3.05 m
    const fl = AR.flightArc({ from: [0, 0, 0], to: [70, 0, 0], speed: 45 });
    assert.ok(Math.abs(fl.elevation / DEG - 9.9) < .05, `${(fl.elevation / DEG).toFixed(2)} degrees`);
    assert.ok(Math.abs(fl.time - 1.579) < .005, `${fl.time.toFixed(3)} s`);
    assert.ok(Math.abs(fl.apex - 3.05) < .05, `apex ${fl.apex.toFixed(2)} m`);
    const top = fl.at(fl.time / 2); assert.ok(Math.abs(top.dir.y) < .01, 'level at the top'); assert.ok(fl.at(fl.time * .9).dir.y < -.1, 'nose down coming in');
  });
  it('the high arc of the same shot is the other answer: 80.1 degrees', () => {
    const fl = AR.flightArc({ from: [0, 0, 0], to: [70, 0, 0], speed: 45, arc: 'high' });
    assert.ok(Math.abs(fl.elevation / DEG - 80.1) < .1);                               // 90 - 9.90
  });
});

describe('a rank on an order', () => {
  it('everyone looses 0.2-0.5 s after it, spread over the third of a second, at a draw of his own', () => {
    const ord = AR.rankOrder(12, { order: 10, seed: 3 }), frames = ord.map(o => Math.ceil(o.release * 30 - 1e-6));
    for (const o of ord) assert.ok(o.release >= 10 + .2 - F && o.release <= 10 + .5 + F, `release ${(o.release - 10).toFixed(3)} s after the order`);
    const most = Math.max(...frames.map(f => frames.filter(g => g === f).length));
    assert.ok(most <= 4, `at most a third on one frame (${most})`);
    assert.ok(Math.max(...frames) - Math.min(...frames) >= 6, 'spread over 6 frames or more (the reference: three releases inside 6 frames, none together)');
    assert.ok(new Set(ord.map(o => o.beats.hold)).size >= 5, 'their holds differ: they reached the full draw at different moments');
  });
  it('three archers get three different frames (the reference: 10:12.30, 10:12.37, 10:12.40-10:12.50)', () => {
    const fr = AR.rankOrder(3, { order: 0, seed: 1 }).map(o => Math.ceil(o.release * 30 - 1e-6));
    assert.equal(new Set(fr).size, 3);
  });
});

describe('what is struck', () => {
  it('a soldier rocks back about 10 degrees, already on the hit frame, and is back in under half a second', () => {
    const hits = [{ t: 1, dir: [1, 0], w: 1 }], at = u => AR.stagger(hits, 1 + u, { mass: 1, facing: Math.PI / 2 }); // he faces -x: struck from the front
    assert.ok(at(0).lean < -.02, 'the chest is going back on the frame of the hit');
    const peak = Math.min(...[0, 1, 2, 3, 4].map(n => at(n * F).lean));
    assert.ok(-peak / DEG > 7 && -peak / DEG < 14, `rocks back ${(-peak / DEG).toFixed(1)} degrees (the reference: 10)`);
    assert.ok([0, 1, 2].some(n => Math.abs(at(n * F).lean - peak) < 1e-9), 'the most of it within 2 frames');
    assert.ok(Math.abs(at(14 * F).lean) < .2 * -peak, 'come back in 14 frames');
    assert.equal(AR.stagger(hits, .9, { mass: 1 }).lean, 0);                          // nothing before the hit
  });
  it('a heavy body rocks as much less as it is heavier, and each hit leaves it a little further along the arrow\'s way', () => {
    const hits = [{ t: 1, dir: [1, 0], w: 1 }], light = AR.stagger(hits, 1 + F, { mass: 1, facing: Math.PI / 2 }), heavy = AR.stagger(hits, 1 + F, { mass: 3, facing: Math.PI / 2 });
    assert.ok(Math.abs(heavy.lean / light.lean - 1 / 3) < .01);
    const later = AR.stagger(hits, 3, { mass: 1, facing: Math.PI / 2 });
    assert.ok(later.push[0] > .05 && later.push[0] < .1 && Math.abs(later.lean) < 1e-3, 'pushed 5-10 cm along the arrow, for good; upright again');
    assert.ok(AR.stagger(hits, 1 + F, { mass: 1, facing: -Math.PI / 2 }).lean > 0, 'struck from behind, it pitches forward');
  });
  it('a big target keeps coming, slower with every arrow, and stops when it falls', () => {
    const hits = [1, 2, 3, 4, 5, 6].map(t => ({ t, w: 1 })), wa = AR.woundedAdvance({ from: [0, 0], to: [-40, 0], speed: 1.8, start: 0, hits, mass: 3, slow: .33, kneelAt: 7, fallAt: 7 });
    // each arrow takes slow / mass = 11% of its first pace: after three it walks at 67%, after six at 34%
    assert.ok(Math.abs(wa.at(.5).speed - 1.8) < 1e-6);
    assert.ok(Math.abs(wa.at(3.5).speed / 1.8 - .67) < .01, `after three: ${(wa.at(3.5).speed / 1.8).toFixed(2)} of its pace`);
    assert.ok(Math.abs(wa.at(6.5).speed / 1.8 - .34) < .01);
    let last = 0; for (let t = 0; t < 9; t += .05) { const x = -wa.at(t).x; assert.ok(x >= last - .12, `it does not go back more than a stall (${x.toFixed(2)} after ${last.toFixed(2)} at ${t.toFixed(2)} s)`); last = Math.max(last, x); }
    assert.equal(wa.at(6.5).wounds, 6); assert.ok(wa.at(8).speed === 0 && wa.at(8).fall === 1 && wa.at(8).down, 'down, and staying down');
    assert.ok(Math.abs(wa.at(8.5).x - wa.at(7.2).x) < 1e-6, 'it lies where it fell');
  });
  it('to its knees (fallForward): the soles stay on the ground on the way down and the shins lie on it, not in it', () => {
    // a leg 0.75 m long bent in the middle, 0.24 m thick: on both knees the knee joints are half a shin's thickness (0.12 m) over the ground
    for (const tall of [1, 1.33]) { const fig = figure('giant', tall), sole = k => { fig.updateMatrixWorld(true); return fig['shin' + k].localToWorld(V(0, -fig.legLen * (1 - fig.legJoint), 0)).y; }, knee = k => P(fig['shin' + k]).y;
      for (let kn = 0; kn <= 1.001; kn += .1) { const ff = AR.fallForward(kn, 0, fig); poseFigure(fig, { x: 0, z: 0, yaw: 0, y: 0, phase: 0, stride: 0, legL: ff.legL, legR: ff.legR, kneeL: ff.kneeL, kneeR: ff.kneeR, crouch: ff.crouch });
        for (const k of ['L', 'R']) assert.ok(sole(k) > -.012, `kneel ${kn.toFixed(1)}, a figure of ${tall}: the ${k} sole is ${(sole(k) * 100).toFixed(1)} cm from the ground`); }
      for (const k of ['L', 'R']) { assert.ok(Math.abs(knee(k) - .12 * tall) < .03, `on its knees the ${k} knee joint is ${(knee(k) * 100).toFixed(1)} cm up (half a shin's thickness: ${12 * tall})`); assert.ok(Math.abs(sole(k) - knee(k)) < .04, 'and the shin lies level'); }
      assert.ok(P(fig.hips).y < .75 * tall - .25 * tall, 'the hips have come down a third of a leg or more'); }
  });
  it('an arrow stays in what it struck and goes with it', () => {
    const S = archerAt({ dist: 15 }), board = new T.Object3D(); S.world.add(board);
    const boardAt = s => { board.position.set(15 + (s > 3 ? .5 * (s - 3) : 0), 1.3, 0); board.rotation.y = s > 3 ? .4 * (s - 3) : 0; board.updateMatrixWorld(true); };
    const seq = S.archer.shots([{ release: AR.releaseAt(2), target: s => (boardAt(s), board.getWorldPosition(new T.Vector3())), stick: { part: board, poseAt: boardAt }, speed: 52, bodyAt: () => S.body }]);
    AR.solveShots([seq]); const sh = seq.list[0];
    boardAt(sh.flight.hit + .5); seq.at(sh.flight.hit + .5, S.body); const local = board.worldToLocal(sh.mesh.getWorldPosition(new T.Vector3()));
    assert.ok(sh.mesh.visible && local.length() < .6, 'it is in the board half a second after');
    for (const s of [3.5, 5, 9]) { boardAt(s); seq.at(s, S.body); assert.ok(sh.mesh.visible, `still there at ${s} s`); assert.ok(board.worldToLocal(sh.mesh.getWorldPosition(new T.Vector3())).distanceTo(local) < 1e-6, 'at the same place in the board, which has moved and turned'); }
    board.visible = false; boardAt(9); seq.at(9, S.body); assert.equal(sh.mesh.visible, false);   // a board that is not in the scene carries no arrow in the air
  });
});

describe('the audit names what a viewer would name', () => {
  const audit = async fault => {
    const S = archerAt({ fault }), dummy = figure('target'); dummy.visible = true;
    // (answers-early: the struck man starts back two frames before the arrow is there)
    const soon = fault === 'answers-early' ? 2 * F : 0;
    const hits = [], tgt = s => { const st = AR.stagger(fault === 'deaf' ? [] : hits, s + soon, { mass: 1, facing: Math.PI / 2 }); poseFigure(dummy, { x: 20.3 + st.push[0], z: 0, yaw: Math.PI / 2, y: 0, lean: st.lean, headPitch: st.headPitch }); dummy.updateMatrixWorld(true); };
    const seq = S.archer.shots([{ release: AR.releaseAt(2), speed: 52, target: s => (tgt(s), dummy.chest.localToWorld(V(0, .3, -.16))), stick: { ...AR.bodyBox(dummy, 'chest'), poseAt: tgt, sink: .1 }, bodyAt: () => S.body, onSolved: sh => hits.push({ t: sh.flight.hit, dir: [1, 0], w: 1 }) }]);
    AR.solveShots([seq]);
    const render = t => { tgt(t); seq.at(t, S.body); S.fig.updateMatrixWorld(true); S.world.updateMatrixWorld(true); };
    return (await AR.auditArchery({ render, shots: [{ who: 'archer', archer: S.archer, shot: seq.list[0], target: { fig: dummy, name: 'the target' } }] })).map(f => f.kind);
  };
  it('a good shot is clean', async () => assert.deepEqual(await audit(null), []));
  for (const [fault, kind] of [['bent-arm', 'bent-bow-arm'], ['short-draw', 'no-anchor'], ['no-follow', 'no-follow-through'], ['string-off', 'slack-string'], ['off-string', 'off-string'], ['off-hand', 'off-hand'], ['early', 'early-arrow'], ['never', 'never-leaves'], ['slow', 'slow-arrow'], ['vanish', 'vanished-arrow'], ['deaf', 'no-answer'], ['short', 'not-in-target'], ['answers-early', 'answers-early']])
    it(`${fault}: ${kind}`, async () => { const kinds = await audit(fault); assert.ok(kinds.includes(kind), `found: ${kinds.join(', ') || 'nothing'}`); });
  it('a rank in one pose: in-unison', async () => {
    const rank = [0, 1, 2, 3, 4].map(i => { const S = archerAt(); S.body.z = i * 1.5; const seq = S.archer.shots([{ release: AR.releaseAt(2), speed: 52, target: [20, 1.3, i * 1.5], bodyAt: () => S.body }]); AR.solveShots([seq]); return { S, seq }; });
    const render = t => { for (const { S, seq } of rank) { seq.at(t, S.body); S.fig.updateMatrixWorld(true); S.world.updateMatrixWorld(true); } };
    const kinds = (await AR.auditArchery({ render, shots: rank.map(({ S, seq }, i) => ({ who: `a${i}`, archer: S.archer, shot: seq.list[0] })), ranks: [rank.map((_, i) => `a${i}`)] })).map(f => f.kind);
    assert.ok(kinds.includes('in-unison'), `found: ${kinds.join(', ') || 'nothing'}`);
  });
});

// Round 01's one review (outputs/skill-tests/archery/round-01/critic/REVIEW.md, B3 and section 4, item 3): arrows said to be in boards hung under
// a rim, stopped 6 cm short in the air or ended 9 cm past the face of a 6 cm board. Its rule, taken as given: a board's arrow ends 2-5 cm past the
// face, never nearer its back than 1 cm, 5 cm or more inside the outline, within 40 degrees of square; a body's 6-14 cm in.
describe('an arrow is IN what it hit', () => {
  const BOARD = { min: [-.31, -.185, -.47], max: [.31, -.125, .47] };                  // a held board 0.62 x 0.94 m, 6 cm thick, its outer face 0.185 m ahead of the grip (the shield's own frame: -Y out, Z along its height)
  /** An archer 15 m from a board that faces him; `knock`: what the board does from the hit on (it answers the hit), `mark`: where on its face he aims, `turn`: how far it is turned from him. */
  function atBoard({ mark = [.1, .12], knock = 0, turn = 0 } = {}) {
    const S = archerAt({ dist: 15 }), board = new T.Object3D(); S.world.add(board); let hitT = Infinity;
    const boardAt = s => { const k = s >= hitT ? knock : 0; board.position.set(15 + .2 * k, 1.3 - .06 * k, .1 * k); board.rotation.set(Math.PI / 2 + .25 * k, 0, 0); board.rotateOnWorldAxis(V(0, 1, 0), Math.PI / 2 + turn); board.updateMatrixWorld(true); }; // its -Y (the face) toward the archer at -x
    const seq = S.archer.shots([{ release: AR.releaseAt(2), speed: 52, target: s => (boardAt(s), board.localToWorld(V(mark[0], -.185, mark[1]))), stick: { part: board, poseAt: boardAt, box: BOARD, sink: .035 }, bodyAt: () => S.body, onSolved: sh => { hitT = sh.flight.hit; } }]);
    AR.solveShots([seq]); const sh = seq.list[0];
    const seatAt = s => { boardAt(s); seq.at(s, S.body); S.world.updateMatrixWorld(true); return AR.arrowSeat(sh); };
    return { S, board, seq, sh, seatAt, boardAt };
  }
  it('a board: the point ends 2-5 cm past its face, inside its outline, and not out of its back', () => {
    const { sh, seatAt } = atBoard(), seat = seatAt(sh.flight.hit + .5);
    assert.ok(seat.depth > .02 && seat.depth < .05, `${(seat.depth * 100).toFixed(1)} cm past the face`);
    assert.ok(seat.depth < seat.thickness - .01 + 1e-6 && Math.abs(seat.thickness - .06) < 1e-6, 'a centimetre of board behind the point');
    assert.ok(seat.inside >= .05 - 1e-6, `${(seat.inside * 100).toFixed(1)} cm inside the outline`);
    assert.ok(seat.off < 15, `${seat.off.toFixed(0)} degrees from square (it was shot square at it)`);
  });
  it('a board that is knocked back and tipped by the hit: the arrow is in it where it now is (round 01: it was left in the air where the flight ended)', () => {
    const { sh, seatAt } = atBoard({ knock: 1 });
    for (const u of [0, 1 / 30, .3, 2]) { const seat = seatAt(sh.flight.hit + u); assert.ok(seat.depth > .02 && seat.depth < .05 && seat.inside >= .05 - 1e-6, `${u.toFixed(2)} s after the hit: ${(seat.depth * 100).toFixed(1)} cm in, ${(seat.inside * 100).toFixed(1)} cm inside the outline`); }
  });
  it('a mark beyond the board\'s end: the arrow is moved 5 cm inside the outline, never left hanging under the rim', () => {
    const { sh, seatAt } = atBoard({ mark: [.02, .53] }), seat = seatAt(sh.flight.hit + .5);   // 6 cm beyond the end of a board 0.47 m from its middle
    assert.ok(Math.abs(seat.inside - .05) < .005, `${(seat.inside * 100).toFixed(1)} cm inside`); assert.ok(sh.stuck.moved > .1, 'and says how far it was moved');
    assert.ok(seat.depth > .02 && seat.depth < .05);
  });
  it('a board turned 60 degrees from the archer: the arrow stands within 40 degrees of square, it does not lie along the board', () => {
    const { sh, seatAt } = atBoard({ turn: 60 * DEG }), seat = seatAt(sh.flight.hit + .5);
    assert.ok(seat.off <= 40.5, `${seat.off.toFixed(1)} degrees from square`); assert.ok(sh.stuck.turned > 15 * DEG, 'and says it was turned');
    assert.ok(seat.depth > .02 && seat.depth < .05, 'still 2-5 cm in, measured square to the face');
  });
  it('a chest (bodyBox): 6-14 cm in, through the breastplate\'s front', () => {
    const S = archerAt({ dist: 15 }), man = figure('struck'), manAt = s => { poseFigure(man, { x: 15.2, z: 0, yaw: Math.PI / 2, y: 0, lean: s > 2.3 ? -.2 : 0 }); man.updateMatrixWorld(true); };
    const part = AR.bodyBox(man, 'chest', { armour: .035 });
    assert.deepEqual(part.box.min.map(x => +x.toFixed(3)), [-.25, 0, -.185]);          // a torso 0.5 wide and 0.3 deep, the chest bone at its waist; 3.5 cm of plate on its front (-Z)
    const seq = S.archer.shots([{ release: AR.releaseAt(2), speed: 52, target: s => (manAt(s), man.chest.localToWorld(V(.05, .3, -.2))), stick: { ...part, poseAt: manAt, sink: .1 }, bodyAt: () => S.body }]);
    AR.solveShots([seq]); const sh = seq.list[0]; manAt(3); seq.at(3, S.body); S.world.updateMatrixWorld(true);
    const seat = AR.arrowSeat(sh); assert.ok(seat.depth > .06 && seat.depth < .14, `${(seat.depth * 100).toFixed(1)} cm in`); assert.equal(seat.face, 'z');
  });
  it('it quivers about its point, which is held', () => {
    const { sh, seq, S, boardAt, board } = atBoard(), tipIn = s => { boardAt(s); seq.at(s, S.body); S.world.updateMatrixWorld(true); const L = sh.mesh.userData.length; return [board.worldToLocal(sh.mesh.localToWorld(V(0, 0, -L / 2))), board.worldToLocal(sh.mesh.localToWorld(V(0, 0, L / 2)))]; };
    const rest = tipIn(sh.flight.hit + 1); let tipMoves = 0, tailMoves = 0;
    for (let n = 0; n < 8; n++) { const [tip, tail] = tipIn(sh.flight.hit + n / 30 + .004); tipMoves = Math.max(tipMoves, tip.distanceTo(rest[0])); tailMoves = Math.max(tailMoves, tail.distanceTo(rest[1])); }
    assert.ok(tipMoves < .002, `the point moves ${(tipMoves * 1000).toFixed(1)} mm`); assert.ok(tailMoves > .015, `while the vanes shake ${(tailMoves * 100).toFixed(1)} cm`);
  });
  it('the arrival is seen: a streak lies behind the arrow on the arrival frame and the next, and is gone after', () => {
    const { sh, seq, S, boardAt } = atBoard(), hitF = Math.ceil(sh.flight.hit * 30 - 1e-6) / 30, at = s => { boardAt(s); seq.at(s, S.body); S.world.updateMatrixWorld(true); };
    at(hitF); assert.ok(sh.streak.visible && sh.streak.scale.z > .5, 'on the arrival frame');
    const tail = sh.mesh.localToWorld(V(0, 0, sh.mesh.userData.length / 2)); assert.ok(sh.streak.position.x < tail.x, 'behind the arrow, the way it came');
    at(hitF + 3 * F); assert.equal(sh.streak.visible, false);
  });
  it('in the ground it stands (round 01: off a low arc it lay 7-12 degrees from flat and read as an arrow on the grass)', () => {
    const S = archerAt({ dist: 60 }), seq = S.archer.shots([{ release: AR.releaseAt(2), speed: 45, target: [60, 0, 0], bodyAt: () => S.body }]);
    AR.solveShots([seq]); const sh = seq.list[0]; seq.at(sh.flight.hit + 1, S.body); S.world.updateMatrixWorld(true);
    const dir = V(0, 0, -1).applyQuaternion(sh.mesh.quaternion), down = Math.asin(-dir.y) / DEG, L = sh.mesh.userData.length, tip = sh.mesh.localToWorld(V(0, 0, -L / 2));
    assert.ok(sh.flight.at(sh.flight.hit).dir.y > -Math.sin(15 * DEG), 'it came in under 15 degrees');
    assert.ok(down > 25 && down < 50, `it stands ${down.toFixed(0)} degrees from the ground`); assert.ok(tip.y < 0 && tip.y > -.2, 'its point in the ground');
  });
});

describe('a rank seen before the order (rankOrder\'s since)', () => {
  // the review, M2 and item 6: twelve archers stood in one pose for a second and then went through the cycle as two blocks of six; wanted: no
  // phase with more than five of the twelve at 0.17, 0.77 and 1.37 s into the shot, nobody at rest, everyone at the full draw on the order
  const since = 11.533, order = 14.0, ord = AR.rankOrder(12, { order, seed: 5, since }), tms = ord.map(o => AR.shotTimes(o.release, o.beats));
  const phase = (tm, s) => (s < tm.take ? 'rest' : s < tm.grasp ? 'take' : s < tm.nocked ? 'nock' : s < tm.raise ? 'set' : s < tm.draw ? 'raise' : s < tm.anchor ? 'draw' : s < tm.release ? 'hold' : 'loosed');
  const count = s => { const n = {}; for (const tm of tms) { const p = phase(tm, s); n[p] = (n[p] ?? 0) + 1; } return n; };
  it('no more than five of twelve are in one phase while they wait, and nobody stands at rest', () => {
    for (const s of [11.7, 12.3, 12.9]) { const n = count(s); assert.ok(Math.max(...Object.values(n)) <= 5, `at ${s} s: ${JSON.stringify(n)}`); assert.equal(n.rest ?? 0, 0, `nobody at rest at ${s} s`); }
    assert.equal(count(since + 10 * F).rest ?? 0, 0, 'ten frames in, everyone has begun');
    assert.ok((count(since + F).hold ?? 0) >= 2, 'some are at the full draw on the first frame');
  });
  it('everyone is at the full draw when the order comes, and looses as without it', () => {
    assert.equal(count(order).hold, 12);
    const plain = AR.rankOrder(12, { order, seed: 5 }); assert.deepEqual(ord.map(o => o.release), plain.map(o => o.release));
    for (const tm of tms) assert.ok(tm.take < tm.nocked && tm.nocked <= tm.raise && tm.anchor < tm.release, 'every shot still runs take, nock, raise, hold, loose in order');
  });
});

describe('a rank costs little to draw', () => {
  // the review, M3: thirteen archers were 364 bow and quiver meshes and 33 arrows 198, each box with a material of its own; asked: the quiver one, the arrow one with a shared material
  const meshes = o => { const out = []; o.traverse(m => { if (m.isMesh) out.push(m); }); return out; };
  it('a bow is two meshes, a quiver one, an arrow one; arrows share a geometry and a material', () => {
    const A1 = archerAt(), A2 = archerAt();
    assert.ok(meshes(A1.archer.bow).length <= 2, `${meshes(A1.archer.bow).length} meshes a bow`); assert.equal(meshes(A1.archer.quiver).length, 1);
    const a = AR.makeWarArrow(), b = AR.makeWarArrow(); assert.equal(meshes(a).length, 1);
    assert.equal(meshes(a)[0].material, meshes(b)[0].material); assert.equal(meshes(a)[0].geometry, meshes(b)[0].geometry);
    assert.equal(meshes(A1.archer.quiver)[0].material, meshes(A2.archer.quiver)[0].material);
    assert.notEqual(meshes(A1.archer.bow)[0].geometry, meshes(A2.archer.bow)[0].geometry, 'each bow bends on its own');
  });
  it('the one mesh of a bow still bends: drawn, its upper tip is lower and further back than at rest', () => {
    const bow = AR.makeBow(), wood = meshes(bow)[0], top = () => { wood.geometry.computeBoundingBox(); return wood.geometry.boundingBox.max.clone(); };
    bow.userData.set(null); const rest = top(); bow.userData.set(V(0, .135, .78)); const drawn = top();
    assert.ok(drawn.y < rest.y - .02 && drawn.z > rest.z + .04, `top of the wood ${rest.y.toFixed(2)} -> ${drawn.y.toFixed(2)} up, ${rest.z.toFixed(2)} -> ${drawn.z.toFixed(2)} back`);
  });
});

describe('inside the camera skill\'s archer\'s shot (cineArcherShot.archerShot, its `shooter` option)', () => {
  it('the sequence keeps its times, and its archer has a straight bow arm with the arrow on the string until the release', () => {
    const S = archerAt({ dist: 18 }), target = figure('target');
    poseFigure(target, { x: 18.2, z: 0, yaw: Math.PI / 2, y: 0 }); target.updateMatrixWorld(true);
    const TM = archerShotTimes({ at: 1, distance: 18, speed: 55 });
    const seq = archerShot({ archer: S.fig, base: { x: 0, z: 0 }, target, times: TM, shooter: S.archer.shooter({ body: () => S.body }) });
    assert.deepEqual(seq.times, TM);
    assert.equal(seq.shots.length, 3);
    const sh = seq.loose.shots.list[0], tail = () => sh.mesh.localToWorld(V(0, 0, sh.mesh.userData.length / 2)), nock = () => S.archer.bow.localToWorld(S.archer.bow.userData.nock.clone());
    seq.directAt(TM.release - F); S.fig.updateMatrixWorld(true); S.world.updateMatrixWorld(true);
    assert.ok(elbow(S.fig, 'L') < 12, `bow arm ${elbow(S.fig, 'L').toFixed(1)} degrees inside the sequence (cineBow.solveBow folded this arm on a figure of the cast's size)`);
    assert.ok(tail().distanceTo(nock()) < .03, 'nocked on the frame before the release');
    const on = tail(); seq.directAt(TM.release); S.world.updateMatrixWorld(true);
    assert.ok(tail().distanceTo(on) > .5, `out on the release frame (${tail().distanceTo(on).toFixed(2)} m from where it was nocked)`);
    // in the slow motion the arrow is in the air, between the bow and the target, every frame
    for (let t = TM.cut + F; t < TM.slowEnd; t += 6 * F) { seq.directAt(t); const p = sh.mesh.getWorldPosition(new T.Vector3()); assert.ok(sh.mesh.visible && p.x > .3 && p.x < 17, `in the air at ${t.toFixed(2)} s (x ${p.x.toFixed(1)})`); }
    seq.directAt(TM.hit + 10 * F); assert.ok(sh.mesh.visible && sh.mesh.getWorldPosition(new T.Vector3()).x > 17, 'and it stays where it arrived');
    assert.ok(Math.abs(seq.flight.hit - (TM.release + TM.flight)) < 1e-6, 'it lands on the sequence\'s cue');
  });
});
