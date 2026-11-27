// Fight choreography as data (src/cinema/cineFight.js): blows land with a lunge and a knockback, blocks come up before
// the blow, dodged blows make no impact, heavy blows freeze the fight for a moment and it catches up after.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { path, mirror, mixPose, createFight } from '../src/cinema/cineFight.js';

const STANCE = { armL: [1.3, -.3], armR: [1.1, .3], elbowL: 1.9, elbowR: 1.9 };
// two fighters standing 2 m apart on the x axis: A at x 0 facing +x, B at x 2
const duel = (moves) => createFight({
  fighters: {
    A: { path: path([[0, 0, 0, 0]]), stance: STANCE, height: 2, foe: 'B' },
    B: { path: path([[0, 2, 0, 0]]), stance: STANCE, height: 2, foe: 'A' },
  },
  moves,
});

describe('paths', () => {
  it('pass through every key and hold beyond the ends', () => {
    const p = path([[0, 0, 0, 0], [1, 10, 2, 0, 'lin'], [2, 10, 2, 5]]);
    assert.deepEqual(p(-1), [0, 0, 0]);
    assert.deepEqual(p(.5), [5, 1, 0]); // halfway along a straight leg
    assert.deepEqual(p(1), [10, 2, 0]);
    assert.deepEqual(p(9), [10, 2, 5]);
  });
});

describe('poses', () => {
  it('mirror a right-hand blow into a left-hand one', () => {
    const m = mirror({ armR: [1.6, .1], elbowR: .2, twist: -.5, legRz: 1 });
    assert.deepEqual(m, { armL: [1.6, -.1], elbowL: .2, twist: .5, legLz: -1 });
  });
  it('mix halfway between two poses', () => {
    assert.deepEqual(mixPose({ lean: 0, armR: [0, 0] }, { lean: 1, armR: [2, 1] }, .5), { lean: .5, armR: [1, .5] });
  });
});

describe('a blow', () => {
  it('carries the attacker into it and knocks the one hit away from it', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'cross' }]);
    assert.equal(f.pose('A', 0).x, 0);
    assert.ok(f.pose('A', 1.02).x > .3, 'A lunges towards B');
    const after = f.pose('B', 1.15).x;
    assert.ok(after > 2.5, `B is knocked back, to ${after}`);
    assert.ok(Math.abs(f.pose('B', 3).x - 2) < .01, 'and recovers to their mark');
    assert.equal(f.pose('B', 1.1).face[0], 0, 'B faces A');
  });

  it('meets a block that is up before it lands', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'jab', react: 'block' }]);
    const before = f.pose('B', .97).pose, still = f.pose('B', .5).pose;
    assert.ok(before.elbowL > still.elbowL, 'the guard is raised before the blow');
    assert.equal(f.impacts.length, 1);
    assert.ok(f.impacts[0].block);
  });

  it('that is dodged makes no impact, and the dodger steps aside', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'hook', react: 'dodge' }]);
    assert.equal(f.impacts.length, 0);
    assert.ok(Math.abs(f.pose('B', 1).z) > .8, 'B is out of the line of the blow');
    assert.equal(f.whooshes.length, 1, 'the miss still whooshes');
  });

  it('lands at the height of what struck', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'jab' }, { t: 2, by: 'A', to: 'B', move: 'kick' }]);
    const [punch, kick] = f.impacts;
    assert.ok(punch.at[1] > kick.at[1], 'a punch lands higher than a kick');
    assert.ok(punch.at[0] > 0 && punch.at[0] < 2, 'between the two fighters');
    assert.ok(kick.shake > punch.shake, 'a kick is heavier than a jab');
  });
});

describe('hit-stop', () => {
  it('freezes the fighters on a heavy blow, then catches up so the fight stays on time', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'upper' }]);
    assert.ok(f.moves[0].stop > 0);
    assert.equal(f.warp(1.02), 1);
    assert.equal(f.warp(1.05), 1);
    assert.equal(f.warp(2), 2);
    const a = f.pose('A', 1.01), b = f.pose('A', 1.06);
    assert.deepEqual(a.pose, b.pose, 'nothing moves during the freeze');
  });
  it('is not used for a light blow', () => {
    assert.equal(duel([{ t: 1, by: 'A', to: 'B', move: 'jab' }]).warp(1.05), 1.05);
  });
});

describe('layering', () => {
  it('a blow moves only the joints it names: the stance keeps the rest', () => {
    const f = createFight({
      fighters: { A: { path: path([[0, 0, 0, 0]]), stance: { ...STANCE, crouch: .2 }, height: 2, foe: 'B' }, B: { path: path([[0, 2, 0, 0]]), stance: STANCE, height: 2, foe: 'A' } },
      moves: [{ t: 1, by: 'A', to: 'B', move: 'jab' }],
    });
    assert.equal(f.pose('A', 1).pose.crouch, .2, 'still crouched while jabbing');
    assert.ok(f.pose('A', 1).pose.armR[0] > 1.5, 'the jabbing arm is out');
    assert.deepEqual(f.pose('A', 3).pose, { ...STANCE, crouch: .2 }, 'and back to the stance after');
  });

  it('a clash held as a bind keeps both fists out, shaking, for the hold', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'clash', react: 'meet', hold: .8 }, { t: 1, by: 'B', to: 'A', move: 'clash', react: 'meet', hold: .8 }]);
    for (const t of [1.2, 1.5, 1.75]) assert.ok(f.pose('A', t).pose.armR[0] > 1.5, `fist out at ${t}`);
    const xs = [1.3, 1.31, 1.32, 1.33].map(t => f.pose('A', t).x);
    assert.ok(Math.max(...xs) - Math.min(...xs) > .005, 'the bind shakes');
    assert.ok(f.pose('A', 2.6).pose.armR[0] < 1.3, 'and lets go after');
  });

  it('a blast with no attacker throws a fighter away from where it comes from', () => {
    const f = duel([{ t: 1, to: 'B', react: 'hit', from: [0, 0] }]);
    assert.ok(f.pose('B', 1.15).x > 2.5);
    assert.equal(f.impacts.length, 0, 'the blast itself is the film\'s impact, not a blow');
  });
});

describe('the body delivers the blow', () => {
  // the reference (outputs/references/fight-reference, 10:08 and 11:08.4): at contact the striking shoulder leads, the
  // body nearly side-on, the other arm pulled back, the legs in a long stride
  const shoulders = p => (p.turn ?? 0) + (p.twist ?? 0);
  it('a right cross swings the body round more than eighty degrees, right shoulder through at contact', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'cross' }]);
    const d = f.moves[0].def, windAt = 1 - d.s - .001;
    const wound = f.pose('A', windAt).pose, landed = f.pose('A', 1).pose;
    assert.ok(shoulders(wound) < 0, 'wound up with the right shoulder back');
    assert.ok(shoulders(landed) > .3, 'the right shoulder driven through, past square');
    assert.ok(Math.abs(shoulders(landed) - landed.armR[1]) < .25, 'the arm angles out by as much as the body turned, so the fist meets the target');
    assert.ok(shoulders(landed) - shoulders(wound) > 80 * Math.PI / 180, `the body swings ${((shoulders(landed) - shoulders(wound)) * 180 / Math.PI).toFixed(0)} degrees`);
    assert.ok(landed.armL[0] < 0, 'the other arm pulled back behind the body');
    assert.ok(landed.legL > .3 && landed.legR < -.3 && landed.crouch === 0, 'the legs split into a stride');
  });
  it('a left jab turns the other way', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'jab', side: 'L' }]);
    assert.ok(shoulders(f.pose('A', 1).pose) < 0, 'the left shoulder leads');
  });
  it("lands the fist on the body: the striker steps in until an arm's length meets the target's front", () => {
    // A and B are 2 m tall and 2 m apart: an arm reaches 0.62 × 2 = 1.24 m, a body's front is 0.16 × 2 = 0.32 m from
    // its centre, so the centres must be 1.56 m apart at contact: A steps in 0.44 m
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'cross' }]);
    assert.ok(Math.abs(f.pose('A', 1).x - .44) < .03, `A at ${f.pose('A', 1).x}`);
  });
  it('a right side kick turns the right hip to lead and drives the leg out sideways', () => {
    const k = duel([{ t: 1, by: 'A', to: 'B', move: 'kick' }]).pose('A', 1).pose;
    assert.ok(k.turn > 1 && k.legRz > 1.2, `turn ${k.turn}, leg out ${k.legRz}`);
  });
  it('a blow spins the one hit away from it', () => {
    const f = duel([{ t: 1, by: 'A', to: 'B', move: 'cross' }]);
    assert.ok(Math.abs(f.pose('B', 1.1).pose.turn) > .3);
  });
});
