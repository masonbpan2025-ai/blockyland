// Two armies rushing into each other (src/cinema/cineArmyBattle.js, film/guides/ARMY_RUSH_BATTLE.md). What a viewer
// would see, worked by hand on small battles: a unit keeps its ranks and its ragged front, runners step at the
// reference's 10-11 frames a step, two men who meet stand 2 m apart and trade blows, the last blow puts one of them down
// where he stands (only a heavy blow on the board or a kick throws him), nobody who is down gets up, an arrow ends in a
// man or in the ground, and the check names each fault a viewer would name, each found on a mutant and not on the
// battle as played. The expected values come from the reference (outputs/references/fight-reference, read at 30 fps in
// outputs/skill-tests/army-rush-battle/round-02/REFERENCE.md) and from the user's rules (AGENTS.md "Fight scenes").
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as AB from '../src/cinema/cineArmyBattle.js';

const F = 1 / 30;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} is not within ${tol} of ${b}`);

describe('a unit', () => {
  it('lays its ranks behind its front, the front rank cut into knots that run ahead', () => {
    // facing east: a man's "right" is south (+z), "back" is west (-x)
    const u = AB.makeUnit({ id: 'q', side: 'q', rows: 3, cols: 12, anchor: [0, 0], facing: [1, 0], spacing: 1.3, rowGap: 1.5, jitter: 0, seed: 4 });
    assert.equal(u.slots.length, 36);
    const row = r => u.slots.filter(s => s.row === r);
    // the front rank: 12 men from -7.15 m to +7.15 m (11 gaps of 1.3 m, centred)
    near(Math.min(...row(0).map(s => s.right)), -7.15, 1e-9, 'the front rank\'s left end');
    near(Math.max(...row(0).map(s => s.right)), 7.15, 1e-9, 'its right end');
    for (const s of row(2)) near(s.back, 3, 1e-9, 'the third rank is 2 gaps of 1.5 m behind');
    // knots: runs of 4-6 men; those given a lead are 2-5 m ahead (FR 9:44.5)
    const leads = row(0).map(s => s.ahead);
    assert.ok(leads.some(a => a >= 2), 'some knot runs 2 m or more ahead');
    assert.ok(Math.max(...leads) <= 5.6, 'no knot more than 5 m ahead (and 0.6 of a man\'s own)');
  });
});

describe('a route', () => {
  it('covers each leg exactly, at its speed in the middle, standing before and after', () => {
    const keys = [[0, 0, 0], [10, 30, 0], [20, 30, 40]];
    near(AB.routeAt(keys, 10).x, 30, 1e-6, 'at the corner');
    // eased over 0.8 s from standing and into the corner (where the legs meet at their mean, 3.5 m/s): the first leg
    // loses 1.2 m to the start (a smoothstep from 0 to 3 averages 1.5 m/s) and gains 0.2 m into the corner, so its
    // middle runs at 3 x 30 / 29.0; the second loses 0.2 m out of the corner (3.5 to 4) and 1.6 m to the stop: 4 x 40 / 38.2
    near(AB.routeAt(keys, 5).speed, 3 * 30 / 29.0, .005, 'the first leg\'s middle: 30 m in 10 s, eased');
    near(AB.routeAt(keys, 15).speed, 4 * 40 / 38.2, .005, 'the second leg\'s middle: 40 m in 10 s, eased');
    near(AB.routeAt(keys, 20).z, 40, 1e-6, 'the end');
    assert.equal(AB.routeAt(keys, -1).speed, 0); assert.equal(AB.routeAt(keys, 25).speed, 0);
    // it starts from standing: the speed at the first key is 0 and rises over the ease
    assert.ok(AB.routeAt(keys, .1).speed < 1, 'a unit does not start in one frame');
  });
});

describe('a runner\'s step', () => {
  it('takes 10-11 frames at a run and covers the ground the feet cover', () => {
    const v = 5.5, framesPerStep = 30 / AB.cadence(v);
    assert.ok(framesPerStep >= 10 && framesPerStep <= 11, `a step in ${framesPerStep.toFixed(1)} frames (FR 9:49.4-9:50.0: 10-11)`);
    near(AB.strideOf(0), 0, 0, 'standing'); near(AB.strideOf(1.6), .45, 1e-9, 'a walk'); near(AB.strideOf(5.2), 1, 1e-9, 'a full run');
  });
});

/** Two men 9 m apart, each his own unit, who walk at each other and meet. */
function duel(o = {}) {
  const a = AB.makeUnit({ id: 'a', side: 'a', rows: 1, cols: 1, anchor: [-4.5, 0], facing: [1, 0], jitter: 0, seed: o.seedA ?? 11, knots: { share: 0, size: [4, 6], ahead: [2, 5] } });
  const b = AB.makeUnit({ id: 'b', side: 'b', rows: 1, cols: 1, anchor: [4.5, 0], facing: [-1, 0], jitter: 0, seed: o.seedB ?? 12, knots: { share: 0, size: [4, 6], ahead: [2, 5] } });
  return AB.createBattle({ units: [a, b], from: 0, to: o.to ?? 12, plans: { a: { route: [[0, -4.5, 0], [3, -1.5, 0]], engage: [0, 99], ...(o.planA ?? {}) }, b: { route: [[0, 4.5, 0], [3, 1.5, 0]], engage: [0, 99], ...(o.planB ?? {}) } }, scripted: o.scripted ?? [] });
}

describe('two men who meet', () => {
  it('stand 2 m apart, trade blows 18-35 frames apart, and the last puts one down where he stands, for good', () => {
    const b = duel(), p = b.pairs[0];
    assert.equal(b.pairs.length, 1, 'one fight');
    const t1 = p.blows[0].t, A = b.where('a:0', t1), B = b.where('b:0', t1);
    near(Math.hypot(B.x - A.x, B.z - A.z), 2, .12, 'apart on the first contact (FR 10:07.3: about 2 m)');
    for (let k = 1; k < p.blows.length; k++) { const gap = (p.blows[k].t - p.blows[k - 1].t) * 30; assert.ok(gap >= 18 - 1e-6 && gap <= 35 + 1e-6, `${gap.toFixed(1)} frames between two blows (FR: 18-35)`); }
    const d = b.downs[0]; assert.ok(d, 'the fight ends with a man down');
    const last = p.blows.at(-1);
    assert.equal(b.men[last.to].id, d.id, 'the man the last blow was for');
    near(d.t, last.t + F, 1e-6, 'he answers on the frame after the contact');
    const s = b.state(d.id, d.t + 30 * F); assert.equal(s.dead, 1, 'down a second later'); assert.equal(s.attack, 0); assert.equal(s.guard, 0);
    if (d.cause === 'blade') { const w0 = b.where(d.id, d.t), w1 = b.where(d.id, 11); near(Math.hypot(w1.x - w0.x, w1.z - w0.z), 0, .02, 'a blade puts him down where he stands: the body does not travel'); }
    assert.deepEqual(AB.auditArmy(b, { step: 1 }), [], 'the check finds nothing in it');
  });
  it('a scripted fight plays exactly its blows, and a blade in the body is a fall, a heavy blow on the board a throw', () => {
    for (const [on, thrown] of [['body', false], ['heavy', true], ['kick', true]]) {
      const b = duel({ scripted: [{ a: 'a:0', b: 'b:0', from: 0, blows: [{ t: 3.0, by: 'b', on: 'board' }, { t: 3.8, by: 'a', on: 'blade' }, { t: 4.6, by: 'a', on }] }] });
      assert.deepEqual(b.pairs[0].blows.map(x => +x.t.toFixed(3)), [3, 3.8, 4.6]);
      const d = b.downs.find(x => x.id === 'b:0'); assert.ok(d, `${on}: b is down`);
      const w0 = b.where('b:0', 4.6), w1 = b.where('b:0', 6), moved = Math.hypot(w1.x - w0.x, w1.z - w0.z);
      if (thrown) assert.ok(moved > .9 * 1.9 * .6 && moved < 2.2 * 1.9 * .6 + .01, `${on}: thrown ${moved.toFixed(2)} m (1-2 body heights, the cast's man 1.9 m, at 0.6)`);
      else near(moved, 0, .02, `${on}: down where he stands`);
      // only a heavy blow on the board or a kick throws: the check does not name either
      assert.equal(AB.auditArmy(b).filter(f => f.kind === 'blade-throw').length, 0);
    }
  });
});

describe('the ranks', () => {
  it('a running line keeps nobody in step and nobody inside another man', () => {
    const u = AB.makeUnit({ id: 'q', side: 'q', rows: 4, cols: 10, anchor: [0, 0], facing: [1, 0], seed: 9 });
    const b = AB.createBattle({ units: [u], from: 0, to: 8, plans: { q: { route: [[0, 0, 0], [8, 40, 0]], charge: [0, 8] } } });
    const f = AB.auditArmy(b, { step: 1 });
    assert.deepEqual(f.filter(x => x.kind === 'in-step' || x.kind === 'overlap' || x.kind === 'slide'), []);
    // running at 5 m/s, a man's phase goes on half a turn a step: 10-11 frames a step
    const s0 = b.state('q:5', 4), s1 = b.state('q:5', 5), steps = (s1.phase - s0.phase) / Math.PI;
    assert.ok(steps > 2.5 && steps < 3.3, `${steps.toFixed(2)} steps in a second at ${s0.speed.toFixed(1)} m/s`);
  });
});

describe('horses', () => {
  it("two troops that ride through each other keep every horse's body out of every other's, the riderless ones too", () => {
    // a horse is a capsule: 2.6 m long, 1.2 m across with its rider's knees; two never nearer than their half-widths (0.6 + 0.6 m)
    const body = { length: 2.6, width: 1.2 };
    const q = AB.makeUnit({ id: 'q', side: 'qi', kind: 'horse', rows: 2, cols: 6, anchor: [-40, 0], facing: [1, 0], spacing: 3, rowGap: 4.4, seed: 5, body });
    const r = AB.makeUnit({ id: 'r', side: 'rd', kind: 'horse', rows: 2, cols: 6, anchor: [40, 0], facing: [-1, 0], spacing: 3, rowGap: 4.4, seed: 9, body });
    const b = AB.createBattle({ units: [q, r], from: 0, to: 9, plans: { q: { route: [[0, -40, 0], [6, 40, 0]], pass: true, engage: [0, 99], foes: ['r'] }, r: { route: [[0, 40, 0], [6, -40, 0]], pass: true, engage: [0, 99], foes: ['q'] } } });
    let least = Infinity;
    for (let t = 0; t <= 9; t += 1 / 30) { const H = b.men.map(m => b.horseOf(m.idx, t)); for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const c = AB.capsules(H[i].x, H[i].z, H[i].yaw, body, H[j].x, H[j].z, H[j].yaw, body); least = Math.min(least, c.d); } }
    assert.ok(least >= 1.2 - .05, `the nearest two horses' middle lines came ${least.toFixed(2)} m apart (their half-widths: 1.2 m)`);
  });
  it('capsules: side by side, nose to tail, crossed', () => {
    const h = { length: 2.6, width: 1 };   // a middle line of 1.6 m (the length less the width)
    near(AB.capsules(0, 0, 0, h, 1.5, 0, 0, h).d, 1.5, 1e-9, 'side by side 1.5 m apart');
    near(AB.capsules(0, 0, 0, h, 0, 4, 0, h).d, 4 - 1.6, 1e-9, 'one behind the other: 4 m between middles, 0.8 + 0.8 m of middle line');
    near(AB.capsules(0, 0, 0, h, 0, 0, Math.PI / 2, h).d, 0, 1e-9, 'crossed at their middles');
  });
});

describe('men on foot who see a charge coming (plan.react) and riders who cut (plan.swing)', () => {
  // A block of foot facing east, 3 ranks of 7 men 1.8 m apart (the files at z -5.4 .. 5.4), its front at x 0; one rider at a
  // gallop (14 m/s, about the riding kit's gallop at size 1.42) comes west along z 0 from x 60. HORSE_RIDING.md act VIII: the
  // boards come up about 2 s before the riders pass; the men in the lane brace, the men either side step off it, the ranks
  // behind turn and run at 4.5-5.5 m/s.
  const foot = () => AB.makeUnit({ id: 'f', side: 'chu', rows: 3, cols: 7, spacing: 1.8, rowGap: 1.9, anchor: [0, 0], facing: [1, 0], jitter: 0, seed: 7, knots: { share: 0, size: [4, 6], ahead: [0, 0] } });
  const horse = () => AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [60, 0], facing: [-1, 0], jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
  const play = ({ react = true, swing = false, rider = true } = {}) => AB.createBattle({ units: rider ? [foot(), horse()] : [foot()], from: 0, to: 7, plans: {
    f: { route: [[0, 0, 0]], ...(react ? { react: { to: ['h'], brace: [0], step: 1.4, flee: { at: 1, speed: 5, run: 2 } } } : {}) },
    ...(rider ? { h: { route: [[0, 60, 0], [1, 59.5, 0], [5.5, -3, 0], [7, -24, 0]], pass: true, engage: [0, 99], strikes: ['f'], ...(swing ? { swing: true } : {}) } } : {}) } });
  const lateral = s => Math.abs(s.z);
  it('the man in the lane has his board up well before the horse reaches him; beside it they step off; behind they run', () => {
    const b = play(), men = b.men.filter(m => m.unit === 'f'), arrive = m => { for (let t = 0; t < 7; t += F) { const h = b.horseOf(b.men.find(q => q.unit === 'h').idx, t), s = b.where(m.idx, 0); if (h.x <= s.x + 1.2) return t; } return 7; };
    const lane = men.filter(m => m.row === 0 && Math.abs(b.where(m.idx, 0).z) < 1);
    assert.equal(lane.length, 1, 'one man of the front rank stands on the horse\'s line');
    const m0 = lane[0], ta = arrive(m0);
    assert.ok(b.state(m0.idx, ta - 1.0).guard > .9, `his board is up 1 s before the horse reaches him (guard ${b.state(m0.idx, ta - 1.0).guard.toFixed(2)})`);
    assert.ok(b.state(m0.idx, ta - 1.0).lean > .15, 'and he leans into it');
    assert.equal(b.state(m0.idx, 1).guard, 0, 'but not before he can see it coming (at 1 s the horse is 3 s off)');
    // beside the lane (1.8 m off it, the next file): stepped off by 1-1.8 m before the horse passes
    for (const m of men.filter(q => q.row === 0 && Math.abs(Math.abs(b.where(q.idx, 0).z) - 1.8) < .1)) {
      const ta2 = arrive(m), d = lateral(b.state(m.idx, ta2)) - lateral(b.state(m.idx, 0));
      assert.ok(d >= 1.0 && d <= 1.9, `${m.id} stepped ${d.toFixed(2)} m off the lane`);
    }
    // the ranks behind, in the lane: running at 4.5-5.5 m/s by the time it reaches them
    for (const m of men.filter(q => q.row > 0 && Math.abs(b.where(q.idx, 0).z) < 1)) {
      if (b.state(m.idx, 7).dead > 0 && b.downs.find(d => d.idx === m.idx).t < arrive(m)) continue;
      const sp = Math.max(...[0, .1, .2].map(k => b.state(m.idx, arrive(m) - .3 + k).speed));
      assert.ok(sp >= 4.3 && sp <= 5.7, `${m.id} runs at ${sp.toFixed(2)} m/s as the horse comes`);
    }
  });
  it('a battle without react, or without a horse, gives every man the state it always had', () => {
    const a = play({ react: false }), c = play({ rider: false });
    for (const m of c.men) for (const t of [0, 2, 4, 6]) { assert.equal(c.state(m.idx, t).guard, 0); assert.equal(c.state(m.idx, t).speed, 0); }
    for (const m of a.men.filter(q => q.unit === 'f')) assert.equal(a.state(m.idx, 3).react, undefined, 'no react key without the plan');
  });
  it('a rider with swing winds his cut up over his shoulder, strikes in 3 frames and goes on through behind', () => {
    const b = play({ swing: true }), r = b.men.find(m => m.unit === 'h'), blow = b.blowsBy(r.idx).find(q => q.mounted);
    assert.ok(blow, 'he struck a man in passing');
    const at = f => AB.copyPose(b.state(r.idx, blow.t + f * F), { i: r.idx, t: blow.t + f * F });
    assert.ok(at(-3).armR > 2.5 && at(-3).elbowR > 1.4, 'wound up over the shoulder, the elbow cocked, 3 frames before');
    assert.ok(at(0).armR < 1.2 && at(0).elbowR < .2, 'the arm down and straight at the contact');
    assert.ok(at(-12).armR < 1 && Math.abs(at(-12).armR - .9) < .05, 'the carry 12 frames before');
    assert.ok(Math.abs(at(26).armR - .9) < .05, 'back to the carry after');
    const plain = play({ react: true, swing: false }), rp = plain.men.find(m => m.unit === 'h');
    assert.equal(plain.state(rp.idx, blow.t).cut, undefined, 'no cut without swing');
    // and goes on THROUGH (critic 2's mutant: a cut stopped at the contact is a tap): 5 frames on the arm is well below where it met the man
    assert.ok(at(0).armR - at(5).armR >= .5 && at(5).armR < .5, `on through behind: armR ${at(0).armR.toFixed(2)} at the contact, ${at(5).armR.toFixed(2)} 5 frames on`);
  });
  // (round 05: critic 2 broke the engine 19 ways and six got through these tests; each is a test now)
  const horseOf = b => b.men.find(m => m.unit === 'h'), bearing = (b, m, h, t) => { const s = b.where(m.idx, t), w = b.horseOf(h.idx, t); return Math.atan2(-(w.x - s.x), -(w.z - s.z)); };
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
  it('a man who runs runs AWAY from the horse, his board down; a man who braces faces it', () => {
    const b = play(), h = horseOf(b), hv = [-1, 0];   // (the horse rides west)
    const runners = b.men.filter(m => (m.reacts ?? []).some(r => r.kind === 'flee'));
    assert.ok(runners.length >= 2, 'some men run');
    for (const m of runners) { const r = m.reacts.find(q => q.kind === 'flee'), t = r.go + .5, s0 = b.where(m.idx, t - .1), s1 = b.where(m.idx, t + .1), vx = s1.x - s0.x, vz = s1.z - s0.z, n = Math.hypot(vx, vz) || 1;
      const ang = Math.acos((vx * hv[0] + vz * hv[1]) / n) * 180 / Math.PI;
      assert.ok(ang < 50, `${m.id} runs ${ang.toFixed(0)} degrees off the horse's own way (away from it, not at it)`);
      assert.ok(b.state(m.idx, r.go + .4).guard < .3, `${m.id} has lowered his board 0.4 s after he turns to run (guard ${b.state(m.idx, r.go + .4).guard.toFixed(2)})`); }
    const braced = b.men.filter(m => (m.reacts ?? []).some(r => r.kind === 'brace'));
    assert.ok(braced.length >= 1, 'a man braces');
    for (const m of braced) { let ta = 7; for (let t = 0; t < 7; t += F) { const w = b.horseOf(h.idx, t), s = b.where(m.idx, 0); if (w.x <= s.x + 1.2) { ta = t; break; } }
      const yaw = b.state(m.idx, ta - 1).yaw, off = Math.abs(wrapA(yaw - bearing(b, m, h, ta - 1))) * 180 / Math.PI;
      assert.ok(off < 30, `${m.id} faces the horse 1 s before it reaches him (${off.toFixed(0)} degrees off its bearing)`); }
  });
  it('a man who braces turns to face a horse that comes at him from the side of his rank', () => {
    // the horse comes from the north-east, 45 degrees off the way the rank faces (east): the man in its lane turns his board to it
    const b = AB.createBattle({ units: [foot(), horse()], from: 0, to: 7, plans: {
      f: { route: [[0, 0, 0]], react: { to: ['h'], brace: [0, 1, 2] } }, h: { route: [[0, 42, -42], [1, 41.6, -41.6], [5.2, -2, 2], [7, -16, 16]], pass: true } } });
    const h = horseOf(b), m = b.men.find(q => q.unit === 'f' && q.row === 0 && Math.abs(b.where(q.idx, 0).z) < .1), r = (m.reacts ?? []).find(q => q.kind === 'brace');
    assert.ok(r, 'the man on the horse\'s line braces');
    let ta = 7; for (let t = 0; t < 7; t += F) { const w = b.horseOf(h.idx, t), s = b.where(m.idx, t); if (Math.hypot(w.x - s.x, w.z - s.z) < 2) { ta = t; break; } }
    const off = Math.abs(wrapA(b.state(m.idx, ta - .8).yaw - bearing(b, m, h, ta - .8))) * 180 / Math.PI;
    assert.ok(off < 30, `0.8 s before the horse reaches him he faces it (${off.toFixed(0)} degrees off its bearing; his rank faces 45 degrees away)`);
  });
  it("nobody reacts to his own side's horses", () => {
    const own = AB.createBattle({ units: [foot(), AB.makeUnit({ id: 'h', side: 'chu', kind: 'horse', rows: 1, cols: 1, anchor: [60, 0], facing: [-1, 0], jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } })], from: 0, to: 7, plans: {
      f: { route: [[0, 0, 0]], react: { to: ['h'], brace: [0] } }, h: { route: [[0, 60, 0], [1, 59.5, 0], [5.5, -3, 0], [7, -24, 0]], pass: true } } });
    assert.equal(own.men.filter(m => m.reacts?.length).length, 0, 'a friendly troop riding through: no man braces, steps off or runs');
  });
  it('a cut at a man on the rider\'s left goes out to the left', () => {
    const f = AB.saddleCut(0, -1), g = AB.saddleCut(0, 1);
    assert.ok(f.armRz < 0 && g.armRz > 0, `at the contact the arm is out to the man's side: left ${f.armRz.toFixed(2)}, right ${g.armRz.toFixed(2)}`);
  });
});

describe('a room round a close fight', () => {
  it('opens before the pair meet: nobody else starts a fight inside it', () => {
    const qi = AB.makeUnit({ id: 'qi', side: 'qi', rows: 4, cols: 12, anchor: [-30, 0], facing: [1, 0], seed: 3 });
    const rd = AB.makeUnit({ id: 'rd', side: 'rd', rows: 4, cols: 12, anchor: [30, 0], facing: [-1, 0], seed: 7 });
    const sc = { a: 'qi:5', b: 'rd:5', from: 6, room: 6, blows: [{ t: 9, by: 'b', on: 'board' }, { t: 9.8, by: 'a', on: 'body' }] };
    const b = AB.createBattle({ units: [qi, rd], from: 0, to: 12, scripted: [sc], plans: { qi: { route: [[0, -30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99], melee: 7 }, rd: { route: [[0, 30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99], melee: 7 } } });
    // the room is open from 1 s before the pair make for each other (5 s) to 1.2 s after their last blow (11 s)
    const late = b.pairs.filter(p => p.from > 5.5 && p.from < 11 && ![p.a, p.b].includes(b.byId('qi:5').idx) && ![p.a, p.b].includes(b.byId('rd:5').idx));
    for (const p of late) { const w = [b.where(p.a, p.from), b.where(p.b, p.from)], m = [(w[0].x + w[1].x) / 2, (w[0].z + w[1].z) / 2], A = b.where('qi:5', p.from), B = b.where('rd:5', p.from), c = [(A.x + B.x) / 2, (A.z + B.z) / 2];
      for (const x of w) assert.ok(Math.hypot(x.x - c[0], x.z - c[1]) >= 6 - .5 - .3, `a fight begun at ${p.from.toFixed(2)} s with a man ${Math.hypot(x.x - c[0], x.z - c[1]).toFixed(2)} m from the room's middle`); void m; }
  });
});

describe('a throw', () => {
  it('a man thrown leaves the ground on the frame of the blow that throws him, not before', () => {
    // two lines that clash and break into a melee: kicks and heavy blows on boards throw men (FIGHT_SCENES.md), and blows of
    // neighbours are moved a frame apart; before the blow that throws him, a man goes only as far as his feet carry him
    // (each frame's move at most his speed x 1/30 s: what is over that is a body flying before it was struck)
    const qi = AB.makeUnit({ id: 'qi', side: 'qi', rows: 4, cols: 14, anchor: [-30, 0], facing: [1, 0], seed: 3 });
    const rd = AB.makeUnit({ id: 'rd', side: 'rd', rows: 4, cols: 14, anchor: [30, 0], facing: [-1, 0], seed: 7 });
    const b = AB.createBattle({ units: [qi, rd], from: 0, to: 16, plans: { qi: { route: [[0, -30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99], melee: 8 }, rd: { route: [[0, 30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99], melee: 8 } } });
    const { X, Z, SPD } = b.record, N = b.N, thrown = b.downs.filter(d => d.thrown && !d.rider);
    assert.ok(thrown.length >= 5, `men thrown in the clash: ${thrown.length}`);
    for (const d of thrown) { const f1 = Math.round(d.t * 30); let over = 0;
      for (let f = Math.max(1, f1 - 8); f < f1; f++) { const o = f * N + d.idx, q = (f - 1) * N + d.idx; over += Math.max(0, Math.hypot(X[o] - X[q], Z[o] - Z[q]) - SPD[o] / 30); }
      assert.ok(over < .1, `${d.id} (${d.cause} at ${d.t.toFixed(2)} s) went ${over.toFixed(2)} m further than his feet in the 8 frames before`); }
  });
});

describe('a volley', () => {
  it('an arrow ends IN a man (he goes down on its frame) or standing in the ground', () => {
    const arch = AB.makeUnit({ id: 'ar', side: 'q', rows: 1, cols: 6, anchor: [0, 0], facing: [1, 0], jitter: 0, seed: 3 });
    const foe = AB.makeUnit({ id: 'f', side: 'r', rows: 2, cols: 8, anchor: [30, 0], facing: [-1, 0], jitter: 0, seed: 5 });
    const b = AB.createBattle({ units: [arch, foe], from: 0, to: 4, plans: { ar: { hold: true, volleys: [{ t: .5, at: 'f', hit: .5, flight: .7, ripple: [.2, .5] }] }, f: { route: [[0, 30, 0], [4, 26, 0]] } } });
    assert.equal(b.arrows.length, 6, 'every archer looses');
    const rel = b.arrows.map(a => a.t0).sort((p, q) => p - q);
    // the ripple: from 0.2 s after the order (0.5 s) over the span a rank of six needs at 2.2 frames an archer, 6 x 2.2 / 30 = 0.44 s (more than the 0.3 s asked): 0.7 to 1.14 s; nobody on another's frame
    for (const t of rel) assert.ok(t >= .7 - 1e-9 && t <= 1.14 + 1e-9, `loosed at ${t.toFixed(3)} s: 0.2 s after the order and within the rank's span`);
    const frames = rel.map(t => Math.round(t * 30)); assert.equal(new Set(frames).size, frames.length, 'no two archers loose on one frame (FR 10:12.30-10:12.37)');
    for (const a of b.arrows) {
      const end = AB.arrowAt(a, a.hitAt + .5, { battle: b });
      assert.ok(end.stuck, 'it has arrived and stays');
      if (a.into === 'body' && !a.late) { const d = b.downs.find(x => x.id === a.who); assert.ok(d && Math.abs(d.t - a.hitAt) < F + 1e-6, 'the man it is in goes down on its frame'); }
      if (a.into === 'body' && a.late) { const d = b.downs.find(x => x.id === a.who); assert.ok(d && d.t < a.hitAt, 'an arrow that comes after he is down is in him where he lies'); }
      else near(end.p[1], 0, .4, 'an arrow in the ground stands with its point in the snow');
    }
    // in flight it climbs and falls on a real arc (gravity): its height at the middle is above the straight line
    const a = b.arrows[0], mid = AB.arrowAt(a, a.t0 + a.T / 2), lineY = (a.from[1] + a.to[1]) / 2;
    near(mid.p[1] - lineY, 9.8 * a.T * a.T / 8, 1e-6, 'the arc\'s rise at its middle: g T^2 / 8');
  });
});

describe('fronts and the lens', () => {
  it('the gap between two charging fronts closes and the first contact is where they meet', () => {
    const qi = AB.makeUnit({ id: 'qi', side: 'qi', rows: 3, cols: 10, anchor: [-30, 0], facing: [1, 0], seed: 3 });
    const rd = AB.makeUnit({ id: 'rd', side: 'rd', rows: 3, cols: 10, anchor: [30, 0], facing: [-1, 0], seed: 7 });
    const b = AB.createBattle({ units: [qi, rd], from: 0, to: 12, plans: { qi: { route: [[0, -30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99] }, rd: { route: [[0, 30, 0], [6, 0, 0]], charge: [0, 6], engage: [0, 99] } } });
    const g0 = AB.gapBetween(b, 'qi', 'rd', 0), g3 = AB.gapBetween(b, 'qi', 'rd', 3);
    assert.ok(g0.gap > 50 && g0.gap < 60, `60 m between the anchors, less the knots: ${g0.gap.toFixed(1)}`);
    assert.ok(g3.gap < g0.gap - 20, 'it closes');
    // the anchors meet at 6 s; knots 2-5 m ahead come within reach (6 m) about a second before, and the first blow lands 0.25 s + (gap - 2 m) / 2.4 m/s + 8-16 frames after they pair: between 5 and 8 s
    const c = AB.firstContact(b, 'qi', 'rd'); assert.ok(c && c.t > 5 && c.t < 8, `first contact at ${c?.t.toFixed(2)} s`);
    assert.ok(Math.abs(c.at[0]) < 6, 'near the middle of the field');
    // the aerial: the gap fills between an eighth and a quarter of the frame's width (FR 9:53.17-9:55.87) from 30 m up at 40 degrees, when it is 14-28 m
    const dist = 30 / Math.sin(40 * Math.PI / 180);
    near(AB.shareOfWidth(20, dist, 44), 20 / (2 * dist * Math.tan(22 * Math.PI / 180) * 16 / 9), 1e-12, 'share of the width');
  });
});

describe('the check names each fault, on a mutant', () => {
  const played = () => duel({ scripted: [{ a: 'a:0', b: 'b:0', from: 0, blows: [{ t: 3.0, by: 'b', on: 'board' }, { t: 3.8, by: 'a', on: 'body' }] }], to: 8 });
  const kinds = f => [...new Set(f.map(x => x.kind))].sort();
  it('nothing on the battle as played', () => { assert.deepEqual(AB.auditArmy(played()), []); });
  it('risen: a body that moves once it has come to rest', () => {
    const b = played(), i = b.byId('b:0').idx; for (let f = Math.round(5.5 * 30); f < b.NF; f++) b.record.X[f * b.N + i] += 1.2;
    assert.deepEqual(kinds(AB.auditArmy(b)), ['risen']);
  });
  it('fights-on: a blow struck after a blade put him down', () => {
    const b = played(); b.blowsBy('b:0').push({ t: 5, by: b.byId('b:0').idx, to: b.byId('a:0').idx, on: 'board', pair: 0 });
    assert.ok(kinds(AB.auditArmy(b)).includes('fights-on'));
  });
  it('blade-throw: a body carried off by a blade', () => {
    const b = played(), i = b.byId('b:0').idx; for (let f = Math.round(3.85 * 30); f < b.NF; f++) b.record.X[f * b.N + i] += Math.min(1, (f / 30 - 3.85) * 3) * 1.5;
    assert.ok(kinds(AB.auditArmy(b)).includes('blade-throw'));
  });
  it('slide: a man who moves on still feet', () => {
    const b = played(), i = b.byId('a:0').idx; for (let f = 0; f < 60; f++) b.record.PH[f * b.N + i] = b.record.PH[i];
    assert.ok(kinds(AB.auditArmy(b)).includes('slide'));
  });
  it('overlap: two men in one place', () => {
    const b = played(), i = b.byId('a:0').idx, j = b.byId('b:0').idx; for (let f = 0; f < 20; f++) { b.record.X[f * b.N + j] = b.record.X[f * b.N + i] + .2; b.record.Z[f * b.N + j] = b.record.Z[f * b.N + i]; }
    assert.ok(kinds(AB.auditArmy(b)).includes('overlap'));
  });
  it('waiting: two men in a fight with 2 s between blows', () => {
    const b = duel({ scripted: [{ a: 'a:0', b: 'b:0', from: 0, blows: [{ t: 3.0, by: 'b', on: 'board' }, { t: 5.0, by: 'a', on: 'body' }] }], to: 8 });
    assert.deepEqual(kinds(AB.auditArmy(b)), ['waiting']);
  });
  it('arrow-air: an arrow that ends in neither a man nor the ground', () => {
    const b = played(); b.arrows.push({ by: 'a:0', t0: 1, T: .7, hitAt: 1.7, from: [0, 1.5, 0], to: [10, 3, 0], into: 'air' });
    assert.deepEqual(kinds(AB.auditArmy(b)), ['arrow-air']);
  });
  it('same-pose and in-step: neighbours at one moment of one blow; a rank that runs in step', () => {
    // two pairs side by side, 2 m apart, scripted to strike on the same frames
    const u = (id, side, x, z, f) => AB.makeUnit({ id, side, rows: 1, cols: 1, anchor: [x, z], facing: f, jitter: 0, seed: id.length * 7 + x, knots: { share: 0, size: [4, 6], ahead: [2, 5] } });
    const units = [u('a', 'q', -1, 0, [1, 0]), u('b', 'r', 1, 0, [-1, 0]), u('c', 'q', -1, 2, [1, 0]), u('d', 'r', 1, 2, [-1, 0])];
    const same = [{ t: 2, by: 'a', on: 'board' }, { t: 2.9, by: 'a', on: 'body' }];
    const b = AB.createBattle({ units, from: 0, to: 4, plans: { a: { engage: [0, 9] }, b: { engage: [0, 9] }, c: { engage: [0, 9] }, d: { engage: [0, 9] } }, scripted: [{ a: 'a:0', b: 'b:0', from: 0, blows: same }, { a: 'c:0', b: 'd:0', from: 0, blows: same }] });
    assert.ok(kinds(AB.auditArmy(b)).includes('same-pose'), 'two neighbours struck on the same frames');
    const r = AB.makeUnit({ id: 'q', side: 'q', rows: 4, cols: 10, anchor: [0, 0], facing: [1, 0], seed: 9 });
    const run = AB.createBattle({ units: [r], from: 0, to: 6, plans: { q: { route: [[0, 0, 0], [6, 30, 0]] } } });
    for (let f = 0; f < run.NF; f++) for (let i = 1; i < run.N; i++) run.record.PH[f * run.N + i] = run.record.PH[f * run.N];
    assert.ok(kinds(AB.auditArmy(run)).includes('in-step'), 'every man on the first man\'s step');
  });
  it('gap: a clash front with nobody fighting along it', () => {
    const qi = AB.makeUnit({ id: 'qi', side: 'qi', rows: 2, cols: 12, anchor: [-20, 0], facing: [1, 0], seed: 3 });
    const rd = AB.makeUnit({ id: 'rd', side: 'rd', rows: 2, cols: 12, anchor: [20, 0], facing: [-1, 0], seed: 7 });
    // they never may engage: from 8 s to 10 s nobody fights along a 16 m front
    const b = AB.createBattle({ units: [qi, rd], from: 0, to: 10, plans: { qi: { route: [[0, -20, 0], [5, -3, 0]], engage: [99, 99] }, rd: { route: [[0, 20, 0], [5, 3, 0]], engage: [99, 99] } } });
    assert.ok(kinds(AB.auditArmy(b, { clashes: [{ a: 'qi', b: 'rd', from: 8, to: 10 }] })).includes('gap'));
  });
});

describe('men beside an attack answer it, each his own way (startle)', () => {
  // The user, 2026-11-28, on magic-vfx at 0:11: "after getting attacked ... the other soldier's facial expression are too calm. Make
  // different soldier show related but not exactly the same facial expression, some fear, some angry, etc, and make different soldiers
  // have different reactions in body, some dodge, so lift up shield, etc." A block of 3 ranks of 7 standing men 1.8 m apart; a blast at
  // 1 s, 2 m before the middle of its front (reach 6 m). Facial acting's start: a face changes in 4-8 frames; body acting: an answer
  // starts within the beat after what it answers (a tenth of a second here, 3 frames at 30 fps) and settles.
  const block = () => AB.makeUnit({ id: 'f', side: 'qi', rows: 3, cols: 7, spacing: 1.8, rowGap: 1.9, anchor: [0, 0], facing: [1, 0], jitter: 0, seed: 7, knots: { share: 0, size: [4, 6], ahead: [0, 0] } });
  const blast = { t: 1, at: [2, 0], r: 6, kind: 'blast' };
  const play = (startle, units = [block()]) => AB.createBattle({ units, from: 0, to: 5, plans: { f: { route: [[0, 0, 0]] } }, ...(startle ? { startle } : {}) });
  const reach = b => b.men.filter(m => { const w = b.where(m.idx, 1); return Math.hypot(w.x - 2, w.z) <= 6; });
  it('every man within reach answers it within the beat after it, then settles; nobody beyond it does', () => {
    const b = play({ events: [blast] }), inR = reach(b);
    assert.ok(inR.length >= 8, `${inR.length} men within 6 m of the blast`);
    for (const m of inR) {
      const first = [1, 1.1, 1.2, 1.3, 1.4].map(t => b.state(m.idx, t)).find(s => s.startle && s.startle.k > .3);
      assert.ok(first, `${m.id} answers the blast within 0.4 s`);
      assert.ok(b.state(m.idx, 1 + F).startle === null || b.state(m.idx, 1 + F).startle.k < .3, `${m.id} does not answer before he can have seen it`);
      assert.equal(b.state(m.idx, 4.5).startle, null, `${m.id} has settled 3.5 s later`);
      assert.ok(STARTLE_OK(b.state(m.idx, 1.5)), `${m.id} shows it: a face that is not calm and a body that moves`);
    }
    for (const m of b.men.filter(q => !inR.includes(q))) assert.equal(b.state(m.idx, 1.5).startle, null, `${m.id} beyond the reach stays as he was`);
  });
  const STARTLE_OK = s => ['fear', 'shock', 'angry', 'grim'].includes(s.expr) && ((s.guard ?? 0) > .3 || (s.crouch ?? 0) > .3 || Math.abs(s.lean ?? 0) > .12 || Math.abs(s.headYaw ?? 0) > .3);
  it('no two neighbours answer alike: the nearest neighbour differs in face and in body, and nobody within 2.6 m has both', () => {
    const b = play({ events: [blast] }), inR = reach(b), at = m => b.state(m.idx, 1.6), faces = new Set(), bodies = new Set();
    for (const m of inR) {
      const s = at(m), w = b.where(m.idx, 1); faces.add(s.startle.face); bodies.add(s.startle.body);
      const others = inR.filter(o => o !== m).map(o => ({ o, d: Math.hypot(b.where(o.idx, 1).x - w.x, b.where(o.idx, 1).z - w.z) })).sort((a, c) => a.d - c.d);
      const nn = others[0]; if (nn.d < 1.85) { const q = at(nn.o); assert.ok(q.startle.face !== s.startle.face || q.startle.body !== s.startle.body, `${m.id} and ${nn.o.id} answer alike`); }
      for (const { o, d } of others) if (d < 2.6) { const q = at(o); assert.ok(!(q.startle.face === s.startle.face && q.startle.body === s.startle.body), `${m.id} and ${o.id}, ${d.toFixed(1)} m apart, answer alike (${s.startle.face}, ${s.startle.body})`); }
    }
    assert.ok(faces.size >= 3 && bodies.size >= 4, `the block shows ${faces.size} faces and ${bodies.size} bodies (fear, shock, anger, grim; a board up, a duck, a flinch, a step back, a look)`);
  });
  it('a man who has no board does not put one up; with nothing happening nobody is startled', () => {
    const b = play({ events: [blast], boards: () => false });
    for (const m of reach(b)) assert.notEqual(b.state(m.idx, 1.6).startle.body, 'board', `${m.id} has no board to put up`);
    const qi = block(), foe = AB.makeUnit({ id: 'e', side: 'chu', rows: 1, cols: 1, spacing: 1.8, anchor: [8, 30], facing: [-1, 0], jitter: 0, seed: 2, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
    const b2 = AB.createBattle({ units: [qi, foe], from: 0, to: 5, plans: { f: { route: [[0, 0, 0]] }, e: { route: [[0, 8, 30]] } }, scripted: [], startle: { events: [] } });
    assert.ok(b2.men.every(m => b2.state(m.idx, 2).startle === null), 'with nothing happening, nobody is startled');
  });
  it('a battle without startle gives every man the state it always had', () => {
    const a = play(null), b = play({ events: [] });
    for (const m of a.men) for (const t of [0, 1.5, 3]) { const s = a.state(m.idx, t); assert.equal(s.startle, undefined); assert.equal(s.expr, undefined); const q = b.state(m.idx, t); assert.equal(q.x, s.x); assert.equal(q.guard, s.guard); }
  });
});

describe('a man struck shows it on his face, the man who strikes shows the effort (startle.hurt)', () => {
  // The user, 2026-11-28, on army-rush-battle: "this raider got shot by an arrow and still his facial expression is very calm. Doesn't make
  // sense". A rider at a gallop (14 m/s) through a line of foot, striking at it: every man he puts down wears pain from the frame of the
  // hit until he lies still; the rider wears the battle cry while he cuts; without hurt the faces are what they always were.
  const foot = () => AB.makeUnit({ id: 'f', side: 'chu', rows: 1, cols: 7, spacing: 1.8, anchor: [0, 0], facing: [1, 0], jitter: 0, seed: 7, knots: { share: 0, size: [4, 6], ahead: [0, 0] } });
  const horse = () => AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [40, 0], facing: [-1, 0], jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
  const play = startle => AB.createBattle({ units: [foot(), horse()], from: 0, to: 6, plans: { f: { route: [[0, 0, 0]] }, h: { route: [[0, 40, .9], [.5, 39.6, .9], [3.8, -6, .9], [6, -30, .9]], pass: true, engage: [0, 99], strikes: ['f'], swing: true } }, ...(startle ? { startle } : {}) });
  it('every man he puts down wears pain from the frame of the hit until he lies still, then the dead face', () => {
    const b = play({ events: [] }), downs = b.downs.filter(d => d.unit === 'f');
    assert.ok(downs.length >= 1, `the rider puts ${downs.length} man down`);
    for (const d of downs) {
      assert.notEqual(b.state(d.idx, d.t - 2 * F).expr, 'pain', `${d.id} is not in pain before he is struck`);
      assert.equal(b.state(d.idx, d.t + F).expr, 'pain', `${d.id} wears pain the frame after the hit`);
      assert.equal(b.state(d.idx, d.t + 4).expr, 'dead', `${d.id} lies still with the dead face`);
    }
  });
  it('the rider wears the battle cry as he cuts; without hurt nobody has a face set', () => {
    const b = play({ events: [] }), h = b.men.find(m => m.unit === 'h'), blow = b.blows.find(q => q.by === h.id || q.from === h.id || q.a === h.idx) ?? b.downs.find(d => d.unit === 'f');
    assert.ok(blow, 'the rider strikes');
    assert.equal(b.state(h.idx, blow.t).expr, 'fierce', 'at his blow the rider wears the battle cry');
    const c = play(null); for (const m of c.men) for (const t of [1, 3, 5]) assert.equal(c.state(m.idx, t).expr, undefined);
    const o = play({ events: [], hurt: false }), d = o.downs.find(q => q.unit === 'f'); if (d) assert.notEqual(o.state(d.idx, d.t + F).expr, 'pain', 'hurt: false leaves the struck man\'s face alone');
  });
});
