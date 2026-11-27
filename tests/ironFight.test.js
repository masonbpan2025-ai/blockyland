// The fight with the Saiyans in Room 309: The Iron Door (src/cinema/ironFight.js), checked as staging: every blow is
// thrown from within reach, the four never pass through one another between blows, and the fight ends where the
// film's next beat takes over (the heroes at the crash point, the Saiyans back above the town).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ironFight, HEIGHT, BUMP_S, V, O, N, R } from '../src/cinema/ironFight.js';

const AT = { vineHome: [38.4, 53], oxHome: [41.8, 53.2], napHome: [38, 60.6, 2.4], radHome: [43.8, 61, 2.8], bump: [41, 52.2], napBlast: [44.5, 58.4, 3.0] };
// the free-standing iron door in the battle square (ironSets.js ironDoor at [40, 56]: 2.4 m wide and 3.4 m tall, with
// its frame 2.9 m by 3.75 m, 0.4 m deep). It must come through the fight whole: nobody and nothing goes through it.
const DOOR = { x0: 38.55, x1: 41.45, z0: 55.8, z1: 56.2, top: 3.75 };
const BODY = .45; // half a fighter's width
const F = ironFight(AT);
const centre = (n, s) => { const p = F.pose(n, s); return [p.x, p.h + HEIGHT[n] * .5, p.z]; };
const NAMES = [V, O, N, R];

describe('the fight with the Saiyans', () => {
  it('throws every blow from within reach of the one it is aimed at', () => {
    for (const m of F.fight.moves.filter(m => m.def)) {
      const a = centre(m.by, m.t), b = centre(m.to, m.t), up = Math.abs(a[1] - b[1]);
      // the blow lands at arm's (or leg's) length on the body's front: the striker steps in for it, by up to a long
      // lunge; stepping back to land it means the two were placed inside each other's reach (they would bump)
      const step = F.fight.lungeOf(m);
      assert.ok(step > -.05 && step < 1.25, `${m.by}'s ${m.move} at ${m.t} s needs a step of ${step.toFixed(2)} m`);
      assert.ok(up < 1.8, `${m.by}'s ${m.move} at ${m.t} s is ${up.toFixed(2)} m above or below its target`);
    }
  });

  it('never has two fighters inside each other between blows', () => {
    const blows = F.fight.moves.map(m => m.t);
    for (let s = 0; s <= BUMP_S + 1; s += .02) {
      if (blows.some(t => Math.abs(s - t) < .3)) continue;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const a = centre(NAMES[i], s), b = centre(NAMES[j], s), d = Math.hypot(a[0] - b[0], (a[1] - b[1]) * .6, a[2] - b[2]);
        assert.ok(d > .7, `${NAMES[i]} and ${NAMES[j]} are ${d.toFixed(2)} m apart at ${s.toFixed(2)} s`);
      }
    }
  });

  it('ends with the heroes beside the crash point and the Saiyans back above the town', () => {
    const end = BUMP_S + 1.5, [bx, bz] = AT.bump;
    const v = F.pose(V, end), o = F.pose(O, end), n = F.pose(N, end), r = F.pose(R, end);
    assert.ok(Math.hypot(v.x - (bx - 1.15), v.z - (bz - .65)) < .05 && v.h === 0);
    assert.ok(Math.hypot(o.x - (bx + 1.15), o.z - (bz + .65)) < .05 && o.h === 0);
    assert.deepEqual([n.x, n.z, n.h], AT.napBlast, 'Nappa ends where he fires his blast from');
    assert.deepEqual([r.x, r.z, r.h], AT.radHome);
  });

  it('sends nobody through the iron door', () => {
    for (let s = 0; s <= BUMP_S + 2; s += .02) for (const n of NAMES) {
      const p = F.pose(n, s), dx = Math.max(DOOR.x0 - p.x, 0, p.x - DOOR.x1), dz = Math.max(DOOR.z0 - p.z, 0, p.z - DOOR.z1);
      assert.ok(Math.hypot(dx, dz) >= BODY || p.h >= DOOR.top, `${n} goes through the iron door at ${s.toFixed(2)} s`);
    }
  });

  it('gives Nappa a clear line for his blast, past the door', () => {
    // from his hand (two metres above where he hovers) to the heroes at the crash point, a metre up
    const [ax, az, ah] = AT.napBlast, a = [ax, ah + 2, az], b = [AT.bump[0], 1, AT.bump[1]];
    for (let k = 0; k <= 1; k += .01) {
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k;
      const inside = x > DOOR.x0 - .3 && x < DOOR.x1 + .3 && z > DOOR.z0 - .3 && z < DOOR.z1 + .3 && y < DOOR.top;
      assert.ok(!inside, `the blast passes through the door at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    }
  });

  it('cuts every half second to two seconds while the blows fly, as the reference fight does', async () => {
    const shots = (await import('../src/cinema/ironFight.js')).fightShots(F, 0, () => 0, { fixed: () => () => ({}), move: () => () => ({}) }, AT.bump).map(s => s[0]);
    const lengths = shots.slice(1).map((t, i) => t - shots[i]).concat(BUMP_S + 1 - shots.at(-1));
    assert.ok(lengths.every(l => l >= .3 && l <= 2.2), lengths.map(l => l.toFixed(2)).join(' '));
  });
});
