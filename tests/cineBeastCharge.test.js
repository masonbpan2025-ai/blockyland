// A beast's charge into men (src/cinema/cineBeastCharge.js; film/guides/ARMY_RUSH_BATTLE.md, "Beasts that charge").
// Expected values:
//   - the head's angles and the 0.3 s of the swing are the game's (src/hoglinModel.js, src/netherMobAI.js): at rest
//     50 degrees down, in the attack 20 degrees up;
//   - the user's rule for what throws a man (2026-11-27, cineSwordFight.whatBlowDoes): a blade never does; a kick, a
//     bash, a shove, a tackle do, one to two body heights. A beast's tusks are a tackle;
//   - the reference (film/references/skill-tests/ARMY_RUSH_BATTLE/PILLAGER_RUSH_NOTES.md sections 5 and 7): a thrown
//     man is off his feet on the contact frame, turning in the air for 6 frames or more, on the ground and still after.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import { TUSK, tuskToss, applyTusk, tuskTime, tossNumbers, beastToss, shoulderBowl, laneGaps, LANE_ROOM } from '../src/cinema/cineBeastCharge.js';

const F = 1 / 30, D2R = Math.PI / 180;
const figure = () => makeFigure({ name: 'man', scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#999999' } },
  arm: { size: [.23, .75, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });

test('the tusk attack uses the game\'s own angles: 50 degrees down at rest, 20 degrees up in the attack', () => {
  assert.ok(Math.abs(TUSK.rest - 50 * D2R) < 1e-6 && Math.abs(TUSK.attack + 20 * D2R) < 1e-6 && TUSK.time === .3);
});

test('the head dips, swings up to the attack angle on the frame of the toss, holds, and comes back', () => {
  const k = tuskToss({ at: 10 });
  assert.equal(k(9), 0); assert.equal(k(10 - 9 * F), 0);
  assert.ok(k(10 - 4 * F) < -.15, 'it dips before the swing (the wind-up)');
  assert.ok(Math.abs(k(10) - 1) < 1e-9, 'at the attack angle on the frame of the toss');
  assert.ok(k(10 - F) < .75, 'and not before: the swing takes its three frames');
  assert.equal(k(10 + 2 * F), 1); assert.ok(k(10 + 8 * F) > 0 && k(10 + 8 * F) < 1); assert.equal(k(10 + 13 * F), 0);
  // the swing from the dip to the attack angle is quicker than the game's whole 0.3 s (a film reads it in 3 frames)
  assert.ok(k.to - k.from > .3 && k.at - (k.from + 5 * F) <= 3 * F + 1e-9);
  const beast = { head: { rotation: { x: TUSK.rest } } };
  applyTusk(beast, k(10)); assert.ok(Math.abs(beast.head.rotation.x - TUSK.attack) < 1e-9, 'the head is at the game\'s attack angle');
});

test('tuskTime finds the frame a man is under the tusks, and how far aside of its way he is', () => {
  // a beast running along -x at 8 m/s through the origin at t = 5; a man at (-12, 0.4): its right is -z, so he is on its left
  const pathAt = t => ({ x: -8 * (t - 5), z: 0, yaw: Math.PI / 2 }), r = tuskTime(pathAt, [-12, .4], { reach: 1.5, from: 4, to: 8 });
  assert.ok(Math.abs(r.t - (5 + (12 - 1.5) / 8)) < .01, `t ${r.t}`);   // (its middle is 1.5 m short of him then: 10.5 m at 8 m/s)
  assert.ok(Math.abs(r.miss + .4) < 1e-6, `aside ${r.miss}`);
  assert.ok(Math.abs(r.ahead) < .05);
});

test('a tossed man flies one to two of his heights, higher and further the faster the beast; a slow beast tosses nobody', () => {
  const man = figure(), H = man.height * (man.baseScale ?? 1);
  const slow = tossNumbers(man, { speed: 4 }), fast = tossNumbers(man, { speed: 12 });
  for (const n of [slow, fast]) assert.ok(n.dist >= H - .01 && n.dist <= 2 * H + .01, `thrown ${n.dist} m, his height ${H.toFixed(2)} m`);
  assert.ok(fast.dist > slow.dist && fast.apex > slow.apex && fast.air > slow.air);
  assert.ok(slow.air >= 8, 'in the air 8 frames or more');
  assert.equal(tossNumbers(man, { speed: 2 }), null);
  assert.throws(() => beastToss(man, { at: 1, from: [0, 0], dir: [-1, 0], speed: 2 }), /tosses nobody/);
});

test('the man the tusks throw leaves the ground on the contact frame, lands where the numbers say, and stays down', () => {
  const man = figure(), P = A.posesFor(man), r0 = A.resolve(man, { x: 0, z: 0, yaw: 0, y: 3 }, P.ready);
  const toss = beastToss(man, { at: 2, from: [0, 0], dir: [-1, 0], speed: 9, ground: 3, yaw: 0, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: 3, ...r0.q } }), N = toss.numbers;
  const hipsAt = t => { const q = toss(t); poseFigure(man, q); man.updateMatrixWorld(true); return man.hips.getWorldPosition(new (man.hips.position.constructor)()); };
  const before = hipsAt(2).y, mid = hipsAt(2 + N.air * F / 2), down = hipsAt(toss.land + .6), later = hipsAt(toss.land + 3);
  assert.ok(mid.y > before + .25, `at the top of his arc his hips are ${(mid.y - before).toFixed(2)} m higher than when he stood`);
  assert.ok(Math.abs(toss.land - (2 + N.air * F)) < 1e-6, 'he lands when his arc ends');
  assert.ok(down.y < 3 + .5, `he lies on the ground (hips ${(down.y - 3).toFixed(2)} m up)`);
  assert.ok(down.x < -N.dist + .8 && down.x > -N.dist - N.slide - 1.2, `thrown ${(-down.x).toFixed(2)} m along the beast's way (the numbers: ${N.dist} m and a slide of ${N.slide})`);
  assert.ok(Math.hypot(down.x - later.x, down.z - later.z) < .05, 'and stays there');
  assert.ok((toss.events ?? []).some(e => e.kind === 'land'), 'the landing is an event (dust, a sound)');
});

test('a man the shoulder catches goes down aside of the beast\'s way, on the side he stood', () => {
  const man = figure(), P = A.posesFor(man), r0 = A.resolve(man, { x: 0, z: 0, yaw: 0, y: 0 }, P.ready);
  for (const side of [1, -1]) { const b = shoulderBowl(man, { at: 1, from: [0, 0], way: [-1, 0], side, ground: 0, yaw: 0, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: 0, ...r0.q } });
    // (the beast runs along -x: its right is -z)
    assert.ok(b.spot[0] < -.8 && Math.sign(b.spot[1]) === -side, `side ${side}: he lies at ${b.spot.map(x => x.toFixed(2))}`); }
});

test('laneGaps measures the room between a beast and the people beside its way', () => {
  // a beast 1.4 m wide and 3 m long running west (-x) along z = 0 at 8 m/s: yaw of a figure that faces -x is +90 degrees
  const pathAt = t => ({ x: 20 - 8 * t, z: 0, yaw: Math.PI / 2 }), o = { half: [.7, 1.5], from: 0, to: 4 };
  // a man 1.5 m north of its line (z = -1.5: on the right of a beast that runs west): 1.5 - 0.7 - 0.35 = 0.45 m of room
  const [beside] = laneGaps(pathAt, [{ name: 'beside', at: () => [4, -1.5] }], o);
  assert.ok(Math.abs(beside.gap - .45) < .02, `0.45 m of room: ${beside.gap.toFixed(3)}`); assert.equal(beside.side, 1); assert.ok(Math.abs(beside.t - 2) < .2);
  // round 01's C1: 0.8 m from the hoglin's line: he was inside its flank
  const [inside] = laneGaps(pathAt, [{ name: 'in the flank', at: () => [4, .8] }], o);
  assert.ok(inside.gap < 0, `a man 0.8 m from the line of a beast 0.7 m wide is in it: ${inside.gap.toFixed(3)}`); assert.equal(inside.side, -1);
  assert.ok(inside.gap < LANE_ROOM && beside.gap > LANE_ROOM, 'the film asks for LANE_ROOM beside a beast');
  // the victim counts only until he is hit; a man who has left the lane does not count after he leaves
  const victim = laneGaps(pathAt, [{ name: 'victim', at: () => [4, 0], to: 1.6 }], o)[0];
  assert.ok(victim.gap > 1 && victim.t <= 1.6 + 1e-9, 'the man on its line is ahead of it until the frame he is hit');
  const gone = laneGaps(pathAt, [{ name: 'gone', at: t => (t < 1 ? [4, .2] : null) }], o)[0];
  assert.ok(gone.gap > 5, 'a man who is not there is not measured');
  // a body lying (r = 0.9) needs more room than a man standing
  const lying = laneGaps(pathAt, [{ name: 'lying', at: () => [4, -1.5], r: .9 }], o)[0];
  assert.ok(lying.gap < 0, 'a fallen man 1.5 m from the line is under the hooves');
  // worst first
  const both = laneGaps(pathAt, [{ name: 'a', at: () => [4, -3] }, { name: 'b', at: () => [4, -1] }], o);
  assert.deepEqual(both.map(b => b.name), ['b', 'a']);
});
