// The Hammer and Anvil's close fights (src/cinema/skillTests/hammerAnvilDuels.js: armyRushBattleDuels.js with the annotated story's times; a copy of tests/armyRushBattleDuels.test.js for it): the sword-fight test's own acts played
// on five pairs placed on the field. On box figures, no browser. What a viewer would see: every blow meets what it is aimed at with the middle
// of its blade (the sword-fight guide's limits: a cut meets with 0.3-0.7 of its blade, 0-3 cm into a board's face, 0-8 cm into a body, at a
// blade on the parry), each man faces the man he fights, and no man of another pair stands in a fight shot's lens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as A from '../src/cinema/cineActing.js';
import { poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import { boxFigure, itemWeapon, shieldBoard } from '../film/scripts/acting-strip-lib.mjs';
import { DUELS, DUEL_SHOTS, createDuels } from '../src/cinema/skillTests/hammerAnvilDuels.js';
import { CUT } from '../src/cinema/skillTests/hammerAnvilStory.js';

const GY = 3, F = 1 / 30;
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
const figs = {};
for (const D of DUELS) {
  // (the sword-fight test's own study figures, film/guides/tests/SWORD_FIGHT/study.mjs: the port must keep the contacts the test makes with them)
  const q = boxFigure({ name: D.id + 'q', tall: 1.04, wide: .54 }); itemWeapon(q, 'R', 'iron_sword', { length: 1.05, depth: .06 }); shieldBoard(q);
  const r = boxFigure({ name: D.id + 'r', tall: 1.06 }); itemWeapon(r, 'L', 'golden_sword', { length: 1.05, depth: .06 });
  for (const f of [q, r]) { A.gripAtGuard?.(f.props.weapon); wristFists(f); }
  figs[D.id] = { q, r };
}
const DU = createDuels(figs, { GY, pose });

test('every blow of the close fights meets with the middle of its blade, as deep as the sword-fight guide allows', () => {
  const landed = DU.blows.filter(b => (b.kind === 'cut' || b.kind === 'thrust') && b.on !== 'air');
  assert.ok(landed.length >= 12, `blows that meet something: ${landed.length}`);
  for (const b of landed) {
    const name = `${b.duel} ${b.name}`;
    assert.ok(b.along >= .3 && b.along <= (b.kind === 'thrust' ? .75 : .7), `${name}: meets at ${b.along} of its blade`);
    const [lo, hi] = b.on === 'body' ? [0, .09] : b.on === 'board' ? [0, .04] : [-.03, .06];
    assert.ok(b.depth >= lo && b.depth <= hi, `${name}: ${(b.depth * 100).toFixed(1)} cm on the ${b.on}`);
  }
  // a blade in a body is the finisher only: nobody in these fights is cut and fights on
  const body = landed.filter(b => b.on === 'body');
  assert.equal(body.length, 1, `blades in a body: ${body.map(b => b.name).join(', ')}`);
});

test('each man faces the man he fights at every blow, on the field where the film puts the pair', () => {
  for (const b of DU.blows) {
    const p = DU.pairs[b.duel]; p.scene(b.at); p.q.updateMatrixWorld(true); p.r.updateMatrixWorld(true);
    const a = p.q.getWorldPosition(new T.Vector3()), c = p.r.getWorldPosition(new T.Vector3());
    for (const [f, me, other] of [[p.q, a, c], [p.r, c, a]]) {
      const fwd = new T.Vector3(0, 0, -1).applyQuaternion(f.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(), to = other.clone().sub(me).setY(0).normalize();
      assert.ok(fwd.dot(to) > .8, `${b.duel} ${b.name}: ${f.name} faces ${(Math.acos(Math.min(1, fwd.dot(to))) * 180 / Math.PI).toFixed(0)} degrees off the other`);
    }
    const mid = a.clone().add(c).multiplyScalar(.5);
    assert.ok(Math.hypot(mid.x - p.D.at[0], mid.z - p.D.at[1]) < 4, `${b.duel} fights ${Math.hypot(mid.x - p.D.at[0], mid.z - p.D.at[1]).toFixed(1)} m from its place`);
  }
});

test('no man of another pair stands within 2.5 m of a fight shot\'s lens', () => {
  const ends = Object.fromEntries(CUT.map((c, i) => [c.id, [c.at, CUT[i + 1]?.at ?? CUT.end]]));
  for (const [sid, [pid, cname, turn]] of Object.entries(DUEL_SHOTS)) {
    const [a, b] = ends[sid], cam = DU.camOf(pid, cname, turn);
    for (let t = a + F / 2; t < b; t += 2 * F) {
      const c = cam(t);
      for (const D of DUELS) { if (D.id === pid) continue; for (const h of DU.heads(D.id, t)) { const d = Math.hypot(h.x - c.pos.x, h.z - c.pos.z); assert.ok(d >= 2.5, `${sid} at ${t.toFixed(2)}: ${D.id}'s man ${d.toFixed(2)} m from the lens`); } }
    }
  }
});

// (round 09, Opus B2, Gemini B2) The scene's sun: low, 12 degrees east of due south (hammerAnvilFilm.js SUN.dir [.19, .38, .90]: the plan's D1). Round 08's lenses looked into it
// and every raider was a dark backlit block. A viewer sees the fighters lit from the lens's side when the lens looks within 75 degrees of the way the light travels.
const SUN_TRAVEL = (() => { const d = [-.19, -.90], n = Math.hypot(...d); return [d[0] / n, d[1] / n]; })();
test('every fight shot is lit from the lens\'s side: no lens looks into the low sun', () => {
  const ends = Object.fromEntries(CUT.map((c, i) => [c.id, [c.at, CUT[i + 1]?.at ?? CUT.end]]));
  for (const [sid, [pid, cname, turn]] of Object.entries(DUEL_SHOTS)) {
    const [a, b] = ends[sid], cam = DU.camOf(pid, cname, turn);
    for (let t = a + F / 2; t < b; t += 2 * F) { const c = cam(t), fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, n = Math.hypot(fx, fz) || 1, cs = (fx * SUN_TRAVEL[0] + fz * SUN_TRAVEL[1]) / n;
      assert.ok(cs > Math.cos(75 * Math.PI / 180), `${sid} at ${t.toFixed(2)}: the lens looks ${(Math.acos(cs) * 180 / Math.PI).toFixed(0)} degrees off the sun's light, into it`); }
  }
});

test('no man of another pair stands on the outline of the pair a fight shot is on (round 08\'s two-headed man)', () => {
  const ends = Object.fromEntries(CUT.map((c, i) => [c.id, [c.at, CUT[i + 1]?.at ?? CUT.end]]));
  // a man's outline in the picture: 0.36 m each side of him, his feet to 1.95 m up; a man of another pair a third or more of whose outline is on the near man's, at 60% of his size or more (as near as he is, give or take), reads as one body (round 08, 30.63); a man
  // far behind and small is a man behind him
  const outline = (c, ax, p) => { const r = ax.right, pts = [[-.36, 0], [.36, 0], [-.36, 1.95], [.36, 1.95]].map(([s, y]) => { const d = new T.Vector3(p.x + r.x * s - c.pos.x, GY + y - c.pos.y, p.z + r.z * s - c.pos.z), z = d.dot(ax.fwd), th = Math.tan(c.fov * Math.PI / 360); return z > .05 ? [d.dot(ax.right) / (z * th * 16 / 9), d.dot(ax.up) / (z * th), z] : null; });
    if (pts.some(q => !q)) return null; return [Math.min(...pts.map(q => q[0])), Math.max(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[1])), pts[0][2]]; };
  const axes = c => { const fwd = c.look.clone().sub(c.pos).normalize(), right = new T.Vector3().crossVectors(fwd, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(right, fwd); return { fwd, right, up }; };
  for (const [sid, [pid, cname, turn, solo]] of Object.entries(DUEL_SHOTS)) {
    if (solo === 'solo') continue;   // (a shot that draws its own pair alone: nobody else is in its picture)
    const [a, b] = ends[sid], cam = DU.camOf(pid, cname, turn);
    for (let t = a + F / 2; t < b; t += 2 * F) {
      const c = cam(t), ax = axes(c), mine = DU.heads(pid, t).map(h => outline(c, ax, h)).filter(Boolean);
      for (const D of DUELS) { if (D.id === pid) continue; for (const h of DU.heads(D.id, t)) { const o = outline(c, ax, h); if (!o || o[1] < -1 || o[0] > 1) continue;
        for (const m of mine) { const w = Math.min(m[1], o[1]) - Math.max(m[0], o[0]), ht = Math.min(m[3], o[3]) - Math.max(m[2], o[2]); assert.ok(!(w > .3 * (o[1] - o[0]) && ht > .05 && (o[3] - o[2]) > .6 * (m[3] - m[2])), `${sid} at ${t.toFixed(2)}: ${D.id}'s man stands on the outline of ${pid}'s (${(w / (o[1] - o[0]) * 100).toFixed(0)}% of him behind the near man; a third or more reads as one body with two heads; ${(w * 50).toFixed(0)}% of the picture's width over him)`); } } }
    }
  }
});
