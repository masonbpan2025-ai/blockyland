// Two armies rushing into each other (src/cinema/cineArmyBattle.js, film/guides/ARMY_RUSH_BATTLE.md). What a viewer
// would see, worked by hand on small battles: a unit keeps its ranks and its ragged front, runners step at the
// reference's 10-11 frames a step, two men who meet stand 2 m apart and trade blows, the last blow puts one of them down
// where he stands (only a heavy blow on the board or a kick throws him), nobody who is down gets up, an arrow ends in a
// man or in the ground, and the check names each fault a viewer would name, each found on a mutant and not on the
// battle as played. The expected values come from the reference (outputs/references/fight-reference, read at 30 fps in
// outputs/skill-tests/army-rush-battle/round-02/REFERENCE.md) and from the user's rules (film/guides/SWORD_FIGHT.md,
// "The user's review of 2026-11-27"; film/README.md guideline 12).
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

describe('an arrow that strikes a rider (arrowUnseats, off unless asked for)', () => {
  const F = 1 / 30;
  const play = (opt, route = [[0, 60, 0], [6, 0, 0]]) => {
    const arch = AB.makeUnit({ id: 'ar', side: 'lu', rows: 1, cols: 8, anchor: [-6, 0], facing: [1, 0], spacing: 1, jitter: 0, seed: 4, weapon: 'bow' });
    const h = AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 3, anchor: [route[0][1], route[0][2]], facing: [-1, 0], spacing: 3, jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
    return AB.createBattle({ units: [arch, h], from: 0, to: 8, ...opt, plans: { ar: { hold: true, volleys: [{ t: 1.5, at: 'h', hit: 1, flight: .7, ripple: [.1, .3] }] }, h: { route } } });
  };
  it('off: rider and horse go down together where they are, as before', () => {
    const b = play({}), ds = b.downs.filter(d => d.unit === 'h');
    assert.ok(ds.length > 0, 'a rider is struck');
    for (const d of ds) { assert.equal(d.cause, 'arrow'); assert.equal(b.horseOf(d.id, d.t + 2).ridden, true, 'no horse runs on alone');
      const ar = b.arrows.find(a => a.id === d.arrow); assert.equal(ar.to[1], 1.3); }
  });
  it('on: he leaves the saddle on the hit, comes down ahead of where he was struck, and his horse runs on', () => {
    const b = play({ arrowUnseats: true }), ds = b.downs.filter(d => d.unit === 'h');
    assert.ok(ds.length > 0, 'a rider is struck');
    for (const d of ds) {
      assert.equal(d.cause, 'unseat'); assert.equal(d.shot, true); assert.equal(d.rider, true); assert.equal(d.by, null);
      const ar = b.arrows.find(a => a.id === d.arrow); assert.ok(ar && ar.who === d.id, 'the fall names its arrow'); assert.equal(ar.to[1], 2.1, 'the arrow ends at his chest in the saddle');
      assert.ok(d.t >= ar.hitAt - 1e-6 && d.t - ar.hitAt <= F + 1e-6, 'he goes on the frame of the hit');
      const lie = b.state(d.idx, d.t + 2), on = b.horseOf(d.id, d.t + 2), on2 = b.horseOf(d.id, d.t + 2.5);
      assert.equal(on.ridden, false, 'the horse is riderless');
      assert.ok(Math.hypot(lie.x - d.from[0], lie.z - d.from[1]) <= 2.2 + 1e-3, 'he lies within 2.2 m of where he was struck');
      assert.ok(lie.x < d.from[0] - 1.5, 'at a gallop he is carried on: he lies ahead (west) of where he was struck');
      assert.ok(on.x < lie.x - 6, 'two seconds on, the horse is well past him');
      assert.ok(Math.hypot(on2.x - on.x, on2.z - on.z) > 1, 'and still running');
      assert.deepEqual([b.state(d.idx, d.t + 3).x, b.state(d.idx, d.t + 3).z], [lie.x, lie.z], 'he does not get up');
    }
    assert.equal(AB.auditArmy(b).filter(f => f.kind === 'blade-throw').length, 0, 'a rider shot from the saddle is not an arrow that threw a body');
  });
  it("'stands': the riderless horse pulls up and stands where it stops", () => {
    const b = play({ arrowUnseats: 'stands' }), ds = b.downs.filter(d => d.unit === 'h');
    assert.ok(ds.length > 0, 'a rider is struck');
    for (const d of ds) { assert.equal(d.cause, 'unseat'); assert.equal(d.shot, true);
      const h3 = b.horseOf(d.id, d.t + 3), h5 = b.horseOf(d.id, d.t + 5), v = 60 / 6;
      assert.equal(h3.ridden, false); assert.ok(h3.speed < .05, 'three seconds on it stands');
      assert.ok(Math.hypot(h5.x - h3.x, h5.z - h3.z) < .01, 'and stays');
      assert.ok(d.from[0] - h3.x > 4 && d.from[0] - h3.x < v * v / 12 + 6, 'it pulled up from a gallop in a few lengths, not on the spot'); }
  });
  it("plan.bolt: the riderless horse pulls up, wheels on its hinds to the way it is told and runs a few lengths, then stands", () => {
    const route = [[0, 30, 0], [6, 0, 0]], arch = AB.makeUnit({ id: 'ar', side: 'lu', rows: 1, cols: 8, anchor: [-6, 0], facing: [1, 0], spacing: 1, jitter: 0, seed: 4, weapon: 'bow' });
    const h = AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [30, 0], facing: [-1, 0], jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
    const mk = bolt => AB.createBattle({ units: [arch, h], from: 0, to: 12, arrowUnseats: 'stands', plans: { ar: { hold: true, volleys: [{ t: 1.5, at: 'h', hit: 1, flight: .7, ripple: [.1, .3] }] }, h: { route, ...(bolt ? { bolt } : {}) } } });
    const off = mk(null), on = mk({ dir: [1, 0], after: .4, turn: 2.4, speed: 3.4, run: 2.4 }), d = on.downs.find(q => q.unit === 'h'), d0 = off.downs.find(q => q.unit === 'h');
    assert.ok(d && d.shot && d0, 'the rider is shot from the saddle');
    const stop = off.horseOf(d0.id, 11), end = on.horseOf(d.id, 11);
    assert.ok(end.x - stop.x > 5, 'it ends some lengths back the way it came (' + (end.x - stop.x).toFixed(1) + ' m east of where it would have stood)');
    assert.ok(Math.abs(AB.dirOf(end.yaw)[0] - 1) < .05 && end.speed < .05, 'facing the way it ran, and standing');
    let worst = 0; for (let t = d.t; t < 11; t += 1 / 30) { const a = on.horseOf(d.id, t), b = on.horseOf(d.id, t + 1 / 30); worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)))); }
    assert.ok(worst <= 2.4 / 30 + 1e-6, 'it wheels, it does not flip round (at most ' + (worst * 30).toFixed(2) + ' rad/s)');
    let steps = true; for (let t = d.t + .5; t < d.t + 2; t += 1 / 30) { const a = on.horseOf(d.id, t), b = on.horseOf(d.id, t + 1 / 30); if (Math.abs(b.yaw - a.yaw) > .01 && !(b.phase > a.phase)) steps = false; } assert.ok(steps, 'its feet step round as it wheels');
  });
  it('a man on foot whose way goes through a riderless horse walks round it', () => {
    const arch = AB.makeUnit({ id: 'ar', side: 'lu', rows: 1, cols: 8, anchor: [-6, 0], facing: [1, 0], spacing: 1, jitter: 0, seed: 4, weapon: 'bow' });
    const h = AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [12, 0], facing: [-1, 0], jitter: 0, seed: 3, knots: { share: 0, size: [1, 1], ahead: [0, 0] } });
    const w = AB.makeUnit({ id: 'w', side: 'lu', rows: 1, cols: 3, anchor: [12, 9], facing: [0, -1], spacing: .9, jitter: 0, seed: 8 });   // three men who walk north straight through where the horse stands
    const b = AB.createBattle({ units: [arch, h, w], from: 0, to: 12, arrowUnseats: 'stands', plans: { ar: { hold: true, volleys: [{ t: .5, at: 'h', hit: 1, flight: .7, ripple: [.1, .3] }] }, h: { route: [[0, 12, 0], [12, 12, 0]] }, w: { route: [[0, 12, 9], [3, 12, 9], [10, 12, -9]] } } });
    const d = b.downs.find(q => q.unit === 'h'); assert.ok(d && d.shot, 'the rider is shot from the saddle');
    let nearest = 9; for (let t = d.t + .2; t <= 12; t += 1 / 30) { const hs = b.horseOf(d.id, t); for (const m of b.men.filter(q => q.unit === 'w')) { const s = b.state(m.idx, t); nearest = Math.min(nearest, Math.hypot(s.x - hs.x, s.z - hs.z)); } }
    assert.ok(nearest >= .98 / 2 + .55 - .02, 'nobody comes nearer the horse than its half-width, his own and 0.3 m (nearest ' + nearest.toFixed(2) + ' m)');
    for (const m of b.men.filter(q => q.unit === 'w')) assert.ok(b.state(m.idx, 12).z < -6, 'and each still gets where he was going');
  });
  it('on, off a horse that stands: he comes down beside it, not through its neck', () => {
    const b = play({ arrowUnseats: true }, [[0, 12, 0], [8, 12, 0]]), ds = b.downs.filter(d => d.unit === 'h');
    assert.ok(ds.length > 0, 'a rider is struck');
    for (const d of ds) { const lie = b.state(d.idx, d.t + 2);
      assert.ok(Math.abs(lie.z - d.from[1]) > 1.2, 'he lies to one side of where the horse stood');
      assert.ok(Math.abs(lie.x - d.from[0]) < .3, 'not ahead of it'); }
  });
});

// Longspoon's opt-in options (2026-12-12; clip12/battle.js): each off unless asked for, so every battle above plays as it did.
describe('the bogged horse and the spent host (stray, spare, rout.speed, volley.only, unhorse, dismounts; all opt-in)', () => {
  const one = { share: 0, size: [1, 1], ahead: [0, 0] };
  const rider = (id, x, z, o = {}) => AB.makeUnit({ id, side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [x, z], facing: [-1, 0], jitter: 0, seed: 3, knots: one, body: { length: 3.4, width: 1.5 }, ...o });
  it('stray: one man of a standing rank goes his own way off his place, and faces the way he is told', () => {
    const u = AB.makeUnit({ id: 'c', side: 'qi', kind: 'horse', rows: 1, cols: 3, anchor: [0, 0], facing: [-1, 0], spacing: 3, jitter: 0, seed: 5, knots: one });
    const b = AB.createBattle({ units: [u], from: 0, to: 10, plans: { c: { route: [[0, 0, 0], [10, 0, 0]], stray: (m, t) => (m.i === 1 ? [4 * Math.min(1, Math.max(0, (t - 1) / 4)), 0, [1, 0]] : null) } } });
    const a = b.state('c:1', 9), o = b.state('c:0', 9), p = b.state('c:2', 9);
    near(a.x, 4, .15, 'he is 4 m east of his place'); near(o.x, 0, .05, 'his neighbour has not moved'); near(p.x, 0, .05, 'nor the other');
    near(Math.abs(AB.dirOf(a.yaw)[0] - 1), 0, .05, 'he faces east, the way his stray says');
    assert.ok(b.state('c:1', 3).speed > .7 && b.state('c:1', 3).speed < 1.4, 'he went at the pace of the stray (1 m/s), not in a jump');
  });
  it('spare: a fight ends on the board and both men live; without it one of them goes down', () => {
    const mk = spare => { const a = AB.makeUnit({ id: 'a', side: 'lu', rows: 1, cols: 6, anchor: [-3, 0], facing: [1, 0], jitter: 0, seed: 2, knots: one }), q = AB.makeUnit({ id: 'q', side: 'qi', rows: 1, cols: 6, anchor: [3, 0], facing: [-1, 0], jitter: 0, seed: 9, knots: one });
      return AB.createBattle({ units: [a, q], from: 0, to: 14, plans: { a: { route: [[0, -3, 0], [3, -1.2, 0], [14, -1.2, 0]], engage: [0, 14], ...(spare ? { spare } : {}) }, q: { route: [[0, 3, 0], [3, 1.2, 0], [14, 1.2, 0]], engage: [0, 14] } } }); };
    const hard = mk(0), soft = mk(1), part = mk(t => (t < 7 ? 1 : 0));
    assert.ok(hard.downs.length >= 4, 'as ever: men go down (' + hard.downs.length + ')');
    assert.equal(soft.downs.length, 0, 'every fight spared: nobody goes down');
    assert.ok(soft.blows.length > hard.blows.length && soft.blows.every(x => x.on === 'board' || x.on === 'blade'), 'and they go on trading blows on board and blade');
    assert.ok(part.downs.length > 0 && part.downs.every(d => d.t > 7), 'spared until 7 s, then to the end: the first man down is after 7 s');
  });
  it('rout.speed as a function: a horse labours where it is told to and gallops beyond', () => {
    const b = AB.createBattle({ units: [rider('h', 0, 0)], from: 0, to: 12, plans: { h: { route: [[0, 0, 0], [12, 0, 0]], accel: 7.5, rout: { at: 1, to: [200, 0], speed: x => (x < 10 ? 3 : 15) } } } });
    let slow = 0, fast = 0; for (let t = 2; t <= 12; t += .1) { const s = b.state('h:0', t); if (s.x < 9) slow = Math.max(slow, s.speed); else if (s.x > 30) fast = Math.max(fast, s.speed); }
    assert.ok(slow > 2 && slow < 3.6, 'in the first 10 m about 3 m/s (' + slow.toFixed(1) + ')'); assert.ok(fast > 13, 'beyond, a gallop (' + fast.toFixed(1) + ')');
  });
  it('volley.only: the arrows go at the men named and nobody else', () => {
    const arch = AB.makeUnit({ id: 'ar', side: 'lu', rows: 1, cols: 6, anchor: [-10, 0], facing: [1, 0], spacing: 1, jitter: 0, seed: 4, weapon: 'bow' }), q = AB.makeUnit({ id: 'q', side: 'qi', rows: 1, cols: 8, anchor: [8, 0], facing: [-1, 0], jitter: 0, seed: 6, knots: one });
    const b = AB.createBattle({ units: [arch, q], from: 0, to: 5, plans: { ar: { hold: true, volleys: [{ t: .5, at: 'q', hit: 1, flight: .7, ripple: [.1, .3], only: ['q:6', 'q:7'] }] }, q: { route: [[0, 8, 0], [5, 8, 0]] } } });
    assert.deepEqual([...new Set(b.downs.map(d => d.id))].sort(), ['q:6', 'q:7'], 'the two named are down and only they');
    assert.equal(b.arrows.length, 6, 'all six archers shot');
  });
  it('unhorse: men on foot who run past a mounted enemy cut him out of the saddle, and his horse stands', () => {
    const w = AB.makeUnit({ id: 'w', side: 'lu', rows: 1, cols: 4, anchor: [-12, 2.4], facing: [1, 0], spacing: 1.1, jitter: 0, seed: 8, knots: one });
    const plan = share => ({ w: { route: [[0, -12, 2.4], [6, 20, 2.4]], unhorse: { units: ['h'], share, during: [0, 6] } }, h: { route: [[0, 1, 0], [6, 1, 0]] } });
    const b = AB.createBattle({ units: [w, rider('h', 1, 0)], from: 0, to: 6, plans: plan(1) }), d = b.downs.find(q => q.unit === 'h');
    assert.ok(d, 'the rider is down'); assert.equal(d.cause, 'unseat'); assert.equal(d.cut, true); assert.equal(d.rider, true); assert.equal(b.men[d.by].unit, 'w');
    const blow = b.blows.find(x => x.atRider); assert.ok(blow && Math.abs(blow.t + 1 / 30 - d.t) < 1e-6, 'a blow in passing, a frame before he comes off');
    const lie = b.state('h:0', d.t + 2), by = b.state(d.by, d.t); assert.ok(Math.sign(lie.z - 0) === -Math.sign(by.z - 0), 'he falls on the side away from the blow');
    const h = b.horseOf('h:0', d.t + 2); assert.equal(h.ridden, false); assert.ok(h.speed < .05 && Math.hypot(h.x - 1, h.z) < .6, 'the horse stands where it stood');
    assert.equal(AB.createBattle({ units: [w, rider('h', 1, 0)], from: 0, to: 6, plans: plan(0) }).downs.length, 0, 'a share of 0: they pass without a blow');
    for (const m of b.men.filter(q => q.unit === 'w')) assert.ok(b.state(m.idx, 6).x > 14, 'and the men on foot ran on');
  });
  it('dismounts: a rider gets down, his horse stands riderless, and he goes on as a man on foot who fights', () => {
    const w = AB.makeUnit({ id: 'w', side: 'lu', rows: 1, cols: 3, anchor: [-10, 0], facing: [1, 0], spacing: 1, jitter: 0, seed: 8, knots: one });
    const mk = (dismounts = []) => AB.createBattle({ units: [w, rider('h', 1, 0)], from: 0, to: 14, dismounts, plans: { w: { route: [[0, -10, 0], [14, -10, 0]], engage: [0, 14], foes: ['h'], strength: 1 }, h: { route: [[0, 1, 0], [14, 1, 0]] } } });
    const b = mk([{ id: 'h:0', t: 1, side: 1, route: [[1.8, 1, -1.37], [6, -7.6, -.5], [14, -7.6, -.5]], plan: { engage: [5, 14], foes: ['w'], reach: 3 } }]);
    assert.equal(b.state('h:0', .9).afoot, null, 'before: in the saddle'); assert.equal(b.horseOf('h:0', .9).ridden, true);
    const s1 = b.state('h:0', 1.4), s2 = b.state('h:0', 1.9);
    assert.ok(s1.afoot && s1.afoot.k > 0 && s1.afoot.k < 1, 'getting down takes 0.8 s'); assert.equal(s2.afoot.k, 1);
    assert.equal(s2.down, null, 'he is not thrown: no fall'); assert.equal(s2.unseated.kind, 'dismount');
    near(Math.hypot(s2.x - 1, s2.z), 1.37, .05, 'he stands clear of the horse\'s side (half its width and 0.62 m)');
    const h = b.horseOf('h:0', 9); assert.equal(h.ridden, false); assert.ok(h.speed < .05 && Math.hypot(h.x - 1, h.z) < .05, 'the horse stands where he left it');
    let top = 0; for (let t = 2; t < 5.5; t += .1) top = Math.max(top, b.state('h:0', t).speed); assert.ok(top > 1.2 && top < 3.2, 'he walks to the fight at a man\'s pace (' + top.toFixed(1) + ' m/s)');
    assert.ok(b.pairs.some(p => b.men[p.a].unit !== b.men[p.b].unit && [p.a, p.b].includes(b.byId('h:0').idx)), 'and fights a man on foot as a man on foot');
    assert.deepEqual(AB.auditArmy(b, { from: 0, to: 14 }).filter(x => x.kind === 'slide' || x.kind === 'overlap'), [], 'no slide and no overlap in it');
    assert.equal(mk().pairs.length, 0, 'without the dismount nothing meets: a rider does not fight on foot');
  });
  it('startle: an event can say which answers fit it, and a board raised to a volley is raised deeper', () => {
    const u = AB.makeUnit({ id: 'q', side: 'qi', rows: 2, cols: 8, anchor: [0, 0], facing: [-1, 0], jitter: 0, seed: 6, knots: one });
    const b = AB.createBattle({ units: [u], from: 0, to: 4, plans: { q: { route: [[0, 0, 0], [4, 0, 0]] } }, startle: { events: [{ t: 1, at: [0, 0], r: 12, kind: 'drum', bodies: ['look', 'back'], faces: ['fear', 'shock'] }] } });
    const ans = b.men.map(m => b.state(m.idx, 1.6).startle).filter(Boolean);
    assert.equal(ans.length, 16, 'everyone answers'); assert.ok(ans.every(a => ['look', 'back'].includes(a.body) && ['fear', 'shock'].includes(a.face)), 'only with the answers the event allows');
    assert.ok(new Set(ans.map(a => a.body + a.face)).size >= 3, 'and still not all alike');
    const flat = AB.startlePose({ body: 'board', kind: 'blast', k: 1, dir: [1, 0], side: 1, strength: .5 }, 0), up = AB.startlePose({ body: 'board', kind: 'volley', k: 1, dir: [1, 0], side: 1, strength: .5 }, 0);
    assert.ok(up.crouch > flat.crouch + .1 && up.headPitch > flat.headPitch + .1 && up.guard === 1, 'under a volley: lower, the head down, the board up');
  });
  it('faceBelow: a horse that backs slowly keeps its head the way its place faces; without it, it swings round to the way it goes', () => {
    const mk = o => AB.createBattle({ units: [rider('h', 0, 0)], from: 0, to: 6, plans: { h: { route: [[0, 0, 0], [1, 0, 0], [5, 4, 0]], face: [-1, 0], ...o } } });   // (it goes east at 1 m/s, its place faces west)
    const off = mk({}), on = mk({ faceBelow: 2.5 }), west = b => AB.dirOf(b.state('h:0', 3.5).yaw)[0];
    assert.ok(off.state('h:0', 3.5).speed > .7, 'it is going at about 1 m/s'); assert.ok(west(off) > .5, 'without it, it has swung round to face east');
    assert.ok(west(on) < -.95, 'with it, it still faces west as it backs'); assert.ok(Math.abs(on.state('h:0', 5.5).x - off.state('h:0', 5.5).x) < .05, 'and goes where it went without it');
  });
  it('solid: men on foot go round a ridden horse that stands (and a drum), and are kept out of it; a galloping horse is not solid', () => {
    const play = (solid, v = 0) => { const h = rider('h', 12, 0, { body: { length: 3.4, width: 1.5 } }), drum = AB.makeUnit({ id: 'd', side: 'lu', kind: 'horse', rows: 1, cols: 1, anchor: [12, -5], facing: [1, 0], jitter: 0, seed: 9, knots: one, body: { length: 1.3, width: 1.3 } });
      const w = AB.makeUnit({ id: 'w', side: 'lu', rows: 1, cols: 3, anchor: [12, 9], facing: [0, -1], spacing: .9, jitter: 0, seed: 8, knots: one });   // three men who walk north straight through the horse and the drum
      const hr = v ? [[0, 40, 0], [4, 40 - 4 * v, 0]] : [[0, 12, 0], [12, 12, 0]];
      return AB.createBattle({ units: [h, drum, w], from: 0, to: 12, solid, plans: { h: { route: hr }, w: { route: [[0, 12, 9], [2, 12, 9], [10, 12, -10]] } } }); };
    const nearest = (b, id) => { let n = 9; for (let t = 0; t <= 12; t += 1 / 30) { const q = b.state(id, t); if (Math.abs(q.speed) > 4) continue; const [fx, fz] = AB.dirOf(q.yaw), body = b.byId(id).u.body;
      for (const m of b.men.filter(o => o.unit === 'w')) { const s = b.state(m.idx, t), dx = s.x - q.x, dz = s.z - q.z, a = Math.abs(dx * fx + dz * fz) - body.length / 2, c = Math.abs(-dx * fz + dz * fx) - body.width / 2; n = Math.min(n, Math.hypot(Math.max(0, a), Math.max(0, c)) - (a < 0 && c < 0 ? Math.min(-a, -c) : 0)); } } return n; };
    const off = play(null), on = play(3);
    assert.ok(nearest(off, 'h:0') < .1, 'without it a man walks into the standing horse (nearest ' + nearest(off, 'h:0').toFixed(2) + ' m from its body)');
    assert.ok(nearest(on, 'h:0') >= .5, 'with it nobody comes within his half-width and 0.25 m of its body (nearest ' + nearest(on, 'h:0').toFixed(2) + ' m)');
    assert.ok(nearest(on, 'd:0') >= .5, 'nor of the drum (nearest ' + nearest(on, 'd:0').toFixed(2) + ' m)');
    for (const m of on.men.filter(q => q.unit === 'w')) assert.ok(on.state(m.idx, 12).z < -7, 'and each still gets where he was going');
    const fast = play(3, 14); assert.equal(fast.state('h:0', 1.5).speed > 3, true, 'the galloping horse is not slowed');
    for (const m of fast.men.filter(q => q.unit === 'w')) assert.deepEqual([+fast.state(m.idx, 1.5).x.toFixed(3), +fast.state(m.idx, 1.5).z.toFixed(3)], [+play(null, 14).state(m.idx, 1.5).x.toFixed(3), +play(null, 14).state(m.idx, 1.5).z.toFixed(3)]);
  });
  it('solid: a man running at two standing horses side by side, at the gap between them, never stands in it (inside one of them)', () => {
    const man = AB.makeUnit({ id: 'f', side: 'qi', rows: 1, cols: 1, anchor: [-12, 0], facing: [1, 0], jitter: 0, seed: 5, knots: one });
    const play = solid => AB.createBattle({ units: [rider('a', 0, -1), rider('b', 0, 1), man], from: 0, to: 8, solid, plans: { a: { route: [[0, 0, -1]] }, b: { route: [[0, 0, 1]] }, f: { route: [[0, -12, 0], [5, 13, 0]] } } });   // (2 m apart: 0.5 m between their bodies)
    const inside = b => { let n = 0; for (let t = 0; t <= 8; t += 1 / 30) { const s = b.state('f:0', t); for (const id of ['a:0', 'b:0']) { const q = b.state(id, t); if (Math.abs(s.x - q.x) < 1.7 + .15 && Math.abs(s.z - q.z) < .75 + .25) n++; } } return n; };
    const on = play(3); let near = 9; for (let t = 0; t <= 8; t += 1 / 30) { const s = on.state('f:0', t); near = Math.min(near, Math.hypot(s.x + 1.9, s.z)); }
    assert.ok(near < 1.2, 'he comes up to the gap (' + near.toFixed(2) + ' m from its mouth)');
    assert.equal(inside(on), 0, 'with it his figure is never inside either of them');
  });
  it('plan.throwIn: a horse riding through a line of men throws down every man its body runs into, out to his side; without it the braced men beside its middle stand inside it', () => {
    const line = () => AB.makeUnit({ id: 'f', side: 'lu', rows: 1, cols: 9, anchor: [0, 0], facing: [1, 0], spacing: .98, jitter: 0, seed: 5, knots: one });
    const play = throwIn => AB.createBattle({ units: [rider('h', 12, 0), line()], from: 0, to: 5, plans: { f: { route: [[0, 0, 0]], react: { to: ['h'], brace: [0] } }, h: { route: [[0, 12, 0], [3.6, -6, 0]], engage: [0, 99], strikes: ['f'], strikeEvery: .5, ...(throwIn ? { throwIn: true } : {}) } } });
    const inside = b => { let n = 0; for (let t = 0; t <= 5; t += 1 / 30) { const q = b.state('h:0', t), [fx, fz] = AB.dirOf(q.yaw); for (const m of b.men.filter(o => o.unit === 'f')) { const s = b.state(m.idx, t); if (s.down && t >= s.down.t) continue; const dx = s.x - q.x, dz = s.z - q.z; if (Math.abs(dx * fx + dz * fz) < 1.7 + .15 && Math.abs(-dx * fz + dz * fx) < .75 + .25) n++; } } return n; };
    const off = play(false), on = play(true);
    assert.ok(inside(off) > 0, 'without it men stand inside the horse as it passes');
    assert.equal(inside(on), 0, 'with it nobody stands inside it');
    const downs = on.downs.filter(d => d.unit === 'f'); assert.ok(downs.length >= 2 && downs.length <= 4, 'the men in its path go down (' + downs.length + ')');
    for (const d of downs.filter(d => d.cause === 'horse' && d.dist < 2)) assert.ok(Math.abs(d.dir[1]) > .9, 'a man its chest throws goes out to his side');
    for (const m of on.men.filter(o => o.unit === 'f')) if (Math.abs(on.state(m.idx, 0).z) > 1.6) assert.ok(!on.downs.some(d => d.id === m.id), 'the men beside its path stay up');
  });
  it('react anySide + scatter: a man steps aside from his own galloping rider coming up behind him; without anySide he does not answer his own side', () => {
    const man = () => AB.makeUnit({ id: 'f', side: 'qi', rows: 1, cols: 1, anchor: [0, 0], facing: [1, 0], jitter: 0, seed: 5, knots: one });
    const own = () => AB.makeUnit({ id: 'h', side: 'qi', kind: 'horse', rows: 1, cols: 1, anchor: [-40, 0], facing: [1, 0], jitter: 0, seed: 3, knots: one, body: { length: 3.4, width: 1.5 } });
    const play = react => AB.createBattle({ units: [man(), own()], from: 0, to: 7, plans: { f: { route: [[0, 0, 0], [7, 35, 0]], react }, h: { route: [[0, -40, 0], [7, 58, 0]] } } });   // (he runs east at 5 m/s; his rider gallops after him at 14)
    const off = play({ to: ['h'] }); assert.ok(!off.byId('f:0').reacts?.length, 'without anySide his own horse is not one he answers');
    const on = play({ to: ['h'], anySide: true, scatter: true, over: 5, see: 2.2, lane: 1.6, side: 3.2, step: 2 }), r = on.byId('f:0').reacts ?? [];
    assert.ok(r.length && r.every(x => x.kind === 'scatter'), 'with them he steps aside (' + r.map(x => x.kind) + ')');
    let at = null; for (let t = 0; t <= 7; t += 1 / 30) { const s = on.state('f:0', t), q = on.state('h:0', t); if (q.x >= s.x) { at = Math.abs(s.z - q.z); break; } }
    assert.ok(at !== null && at > 1.3, 'and is out of its lane as it passes him (' + at?.toFixed(2) + ' m off its line)');
  });
});
