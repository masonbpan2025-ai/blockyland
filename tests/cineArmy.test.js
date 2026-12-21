// Armies for films (src/cinema/cineArmy.js): formations keep their ranks, soldiers advance and halt on their keys,
// the front ranks fight and the dead stay where they fell, a rout turns the unit, and arrows fly on real arcs.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { formation, soldierAt, advanceKeys, ballistic, swing, createArmy, expressionOf, contactTimes } from '../src/cinema/cineArmy.js';

describe('formation', () => {
  it('lays rows behind the front, facing the given way', () => {
    // facing east (yaw -π/2: forward is +x), so later rows stand further west
    const s = formation({ rows: 3, cols: 4, front: [10, 0], yaw: -Math.PI / 2, spacing: 1, rowGap: 2, jitter: 0 });
    assert.equal(s.length, 12);
    const front = s.filter(q => q.row === 0), back = s.filter(q => q.row === 2);
    for (const q of front) assert.ok(Math.abs(q.x - 10) < 1e-9);
    for (const q of back) assert.ok(Math.abs(q.x - 6) < 1e-9);
  });
});

describe('soldierAt', () => {
  const [slot] = formation({ rows: 1, cols: 1, front: [0, 0], yaw: -Math.PI / 2, jitter: 0 });
  const plan = { yaw: -Math.PI / 2, advance: advanceKeys([[0, 0], [10, 30], [20, 30]]), fight: [12, 18] };
  it('advances on its keys and halts', () => {
    assert.ok(Math.abs(soldierAt(slot, 5, plan).x - 15) < 1e-9);  // 3 m/s for 10 s
    assert.ok(Math.abs(soldierAt(slot, 11, plan).x - 30) < .3);   // halted (a small fighting step at most)
    assert.ok(soldierAt(slot, 5, plan).stride > .5, 'a march is stepping');
  });
  it('the front rank swings only while the fight lasts', () => {
    assert.equal(soldierAt(slot, 11, plan).attack, 0);
    assert.ok(soldierAt(slot, 15, plan).attack > 0);
  });
  it('a man who dies falls there and stays down', () => {
    const p = { ...plan, die: () => 13 };
    const at = soldierAt(slot, 13, p), later = soldierAt(slot, 19, p);
    assert.equal(later.dead, 1);
    assert.ok(Math.abs(later.x - at.x) < 1e-9 && Math.abs(later.z - at.z) < 1e-9, 'the body does not move after death');
  });
  it('a rout turns the unit round and runs it back the way it came', () => {
    const p = { ...plan, rout: { at: 16, speed: 5 } };
    const s = soldierAt(slot, 19, p);
    assert.ok(s.x < 30 - 5, `ran back from the line: x ${s.x}`);
  });
});

describe('ballistic', () => {
  it('starts and ends where it should, highest in the middle', () => {
    assert.deepEqual(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, 0).pos, [0, 0, 0]);
    assert.deepEqual(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, 2).pos, [20, 0, 0]);
    assert.equal(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, 1).pos[1], 5);
    assert.equal(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, 3), null);
  });
  it('points along its flight: up on the rise, down on the fall', () => {
    assert.ok(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, .2).dir[1] > 0);
    assert.ok(ballistic([0, 0, 0], [20, 0, 0], 0, 2, 5, 1.8).dir[1] < 0);
  });
});

describe('swing', () => {
  it('winds up slowly and strikes fast', () => {
    // the wind-up takes 55% of the blow, the strike 13%
    assert.ok(swing(.5) < -2);
    assert.ok(swing(.68) > 1.3);
    assert.equal(swing(0), 0);
  });
});

describe('faces', () => {
  it('every soldier drawn has eyes, brows and a mouth', () => {
    const army = createArmy(new T.Scene(), { n: 5, kind: 'foot', weapon: 'spear', shield: true });
    army.draw([0, 1, 2].map(i => ({ x: i, y: 0, z: 0, yaw: 0 })));
    for (const k of ['eyeL', 'eyeR', 'pupL', 'pupR', 'browL', 'browR', 'mouth']) assert.equal(army.parts[k].count, 3, k);
  });
  it('the face follows the moment: fierce in the fight, afraid in the rout, shut in death', () => {
    const [slot] = formation({ rows: 1, cols: 1, front: [0, 0], yaw: 0, jitter: 0 });
    const plan = { yaw: 0, advance: advanceKeys([[0, 0], [10, 0]]), fight: [2, 8], die: () => 6, rout: { at: 5, speed: 5 } };
    const calm = [0, .25, .5, .75, 1, 1.25, 1.5, 1.75].map(t => soldierAt(slot, t, plan)).find(f => !f.brandish);
    assert.equal(expressionOf(calm), 'stern');
    assert.equal(expressionOf(soldierAt(slot, 3, plan)), 'fierce');
    assert.equal(expressionOf(soldierAt(slot, 5.5, plan)), 'fear');
    assert.equal(expressionOf(soldierAt(slot, 9, plan)), 'dead');
  });
});

describe('waiting in the ranks', () => {
  it('a man waiting is never a statue: he looks about, and within a few seconds shakes his weapon and yells', () => {
    const [slot] = formation({ rows: 1, cols: 1, front: [0, 0], yaw: 0, jitter: 0 });
    const plan = { yaw: 0, advance: () => 0 };
    const frames = Array.from({ length: 40 }, (_, k) => soldierAt(slot, k * .1, plan));
    assert.ok(Math.max(...frames.map(f => f.yaw)) - Math.min(...frames.map(f => f.yaw)) > .05, 'he turns his head and body');
    const yelling = frames.find(f => f.brandish > .5);
    assert.ok(yelling, 'he brandishes within 4 s');
    assert.equal(expressionOf(yelling), 'fierce');
  });
});

describe('the losing side gives way', () => {
  it('a man breaks where the enemy reaches him, throws his weapon down and runs the other way', () => {
    // a winner marching east at 2 m/s from x 0 meets a man standing at x 10 at t = 5 (hand calculation)
    const [loser] = formation({ rows: 1, cols: 1, front: [10, 0], yaw: Math.PI / 2, jitter: 0 });
    const [winner] = formation({ rows: 1, cols: 1, front: [0, 0], yaw: -Math.PI / 2, jitter: 0 });
    const wPlan = { yaw: -Math.PI / 2, advance: t => 2 * t };
    const lPlan = { yaw: Math.PI / 2, advance: () => 0, rout: { at: 100, yaw: -Math.PI / 2, speed: 5 } };
    const at = contactTimes([loser], lPlan, [winner], wPlan, 0, 20, .7)[0];
    assert.ok(Math.abs(at - 4.7) < .11, `met at ${at}`); // 10 - 0.7 m away at 2 m/s
    lPlan.breakAt = () => at;
    const f = soldierAt(loser, at + 2, lPlan);
    assert.ok(f.routing && f.drop && f.drop.u === 1, 'weapon down');
    assert.ok(Math.abs(f.drop.x - 10) < 1e-9, 'the weapon lies where he broke');
    assert.ok(f.x > 13, `ran east, away from the winner: x ${f.x}`);
    assert.equal(expressionOf(f), 'fear');
  });
});

describe('a copy keeps its look while it is drawn (the user, 2026-11-28, magic-vfx at 0:45: "this person suddenly changed outfit")', () => {
  // An army of two templates drew a copy by its place in the list (i % 2): when one man before him left the list (he died, or a lens's
  // cull took him), every copy after him changed template from one frame to the next, in view. By the man's own id it cannot.
  it('a man keeps his template and his horse its coat when a man before them leaves the list', async () => {
    const { templateOf } = await import('../src/cinema/cineFigureSurface.js'), { coatOf } = await import('../src/cinema/cineArmy.js');
    const men = Array.from({ length: 12 }, (_, i) => ({ key: `ei1:${i}` })), less = men.filter((_, i) => i !== 3);
    for (const pick of [templateOf, coatOf]) {
      for (const m of less) assert.equal(pick(m, less.indexOf(m), 2), pick(m, men.indexOf(m), 2), `${m.key} keeps his look when ei1:3 leaves`);
      const kinds = new Set(men.map((m, i) => pick(m, i, 2))); assert.equal(kinds.size, 2, 'the men are spread over both looks');
      // and by place alone (no key) it is what it always was
      assert.equal(pick({}, 5, 2), 1); assert.equal(pick({}, 4, 3), 1);
    }
    assert.equal(templateOf({ key: 'x', template: 1 }, 0, 2), 1, 'a template asked for is the one drawn');
  });
});

// lensCull (src/cinema/cineCrowd.js): draws cut only from what is not in the frame, never a man the lens sees
import { lensCull } from '../src/cinema/cineCrowd.js';
describe('lensCull', () => {
  const crowdAt = (points, castShadow = false) => {
    const m = new T.InstancedMesh(new T.BoxGeometry(.5, 1.8, .3), new T.MeshBasicMaterial(), points.length);
    points.forEach((p, i) => m.setMatrixAt(i, new T.Matrix4().makeTranslation(...p))); m.count = points.length; m.castShadow = castShadow; return m;
  };
  const lens = () => { const c = new T.PerspectiveCamera(40, 16 / 9, .1, 500); c.position.set(0, 1.6, 0); c.lookAt(0, 1.6, -10); c.updateMatrixWorld(); return c; };
  it('hides, for one render, a mesh none of whose copies is in the lens, and shows it again after', () => {
    const scene = new T.Scene(), cam = lens(), seen = crowdAt([[40, 1, 30], [0, 1, -20]]), behind = crowdAt([[0, 1, 20], [3, 1, 25]]), empty = crowdAt([[0, 1, -5]]);
    empty.count = 0; scene.add(seen, behind, empty); scene.updateMatrixWorld();
    const h = lensCull(scene, [seen, behind, empty]);
    scene.onBeforeRender(null, scene, cam, null);
    assert.equal(seen.visible, true, 'one of its copies is in the frame: drawn');
    assert.equal(behind.visible, false, 'all its copies behind the lens: not drawn this render');
    assert.equal(empty.visible, true, 'a mesh with no copies is left as it is');
    scene.onAfterRender(null, scene, cam);
    assert.equal(behind.visible, true, 'shown again after the render: the film\'s own state is untouched');
    h.remove(); assert.equal(typeof scene.onBeforeRender, 'function');
  });
  it('keeps a shadow-casting mesh whose copies stand just outside the frame', () => {
    const scene = new T.Scene(), cam = lens(), near = crowdAt([[-9, 1, -10]], true), plain = crowdAt([[-9, 1, -10]]); scene.add(near, plain); scene.updateMatrixWorld();
    lensCull(scene, [near, plain], { radius: 1.5, shadow: 6 }); scene.onBeforeRender(null, scene, cam, null);
    assert.equal(plain.visible, false); assert.equal(near.visible, true);
  });
});
