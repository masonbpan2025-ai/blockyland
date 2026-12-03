// The two acts that show the sword-fight rework's basics in the foundation skill tests (2026-11-27):
//   src/cinema/skillTests/bodyActingBasics.js   Act VII of the body-acting test
//   src/cinema/skillTests/cameraShotsFight.js   the fight act of the camera-shots test
// What a viewer who pauses those films would measure, on plain box figures (no browser). The expected numbers are the
// user's rules of 2026-11-27 and a critic's frame-by-frame reading of two reference fights
// (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md), not anything read off the code under test:
//   a cut meets with the middle third of its blade (0.3-0.7 from the fist), the point beyond what it meets (6.2 F0);
//   a thrust meets with its point; a dodge starts on or after... never before the first frame of the strike it avoids
//   (1.3); a man a blade reaches goes down where he stands, no frame in the air, within one body height (1.2); a struck
//   body does not move before the contact frame; on steel there is no frozen frame, and the blow that decides is shown
//   for about 15 frames at a fifth (the camera guide's fight table); a battle shot is 1.5-2.5 s, a fight shot 0.3-0.8 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import * as S from '../src/cinema/cineSwordFight.js';
import { FIGHT_PACE } from '../src/cinema/cineCamera.js';
import { createBasics } from '../src/cinema/skillTests/bodyActingBasics.js';
import { createFight } from '../src/cinema/skillTests/cameraShotsFight.js';
import { BODY_ACTING_STORY, T as BT } from '../src/cinema/skillTests/bodyActingStory.js';
import { CAMERA_SHOTS_STORY, T as CT } from '../src/cinema/skillTests/cameraShotsStory.js';
import { boxFigure, blade, shieldBoard } from '../film/scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30, V = () => new THREE.Vector3();
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
const armed = (o, length) => { const f = boxFigure(o); blade(f, 'R', length); wristFists(f); return f; };
const fist = f => f.props.weapon.getWorldPosition(V()), tip = f => f.props.tip.getWorldPosition(V());
const middle = f => [f.head.localToWorld(V().set(0, .25, 0)), f.chest.getWorldPosition(V()), f.hips.getWorldPosition(V())];
const segDist = (p, a, b) => { const ab = b.clone().sub(a), k = Math.min(1, Math.max(0, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, k).distanceTo(p); };

// ------------------------------------------------------------------ Act VII of the body-acting test
const hero = armed({ name: 'hero', tall: 1.03 }, 1.0), heavy = armed({ name: 'heavy', tall: 1.2, wide: .68 }, 1.1), men = [0, 1, 2].map(i => armed({ name: `man${i}`, tall: [1, .97, .99][i] }, 1.0));
const B = createBasics({ hero, heavy, men }, { GY, pose, at: BT.basics });
const HS = hero.height * (hero.baseScale ?? 1), all = [hero, heavy, ...men];
const body = t => { B.direct(t); for (const f of all) f.updateMatrixWorld(true); B.set.updateMatrixWorld(true); };
/** Where a vertical cane at [x, z] crosses the hero's blade, as a share of its length from the fist, and how far the blade's line passes from it (m). */
const crossing = ([cx, cz]) => { const a = fist(hero), b = tip(hero), d = b.clone().sub(a), dh2 = d.x * d.x + d.z * d.z, k = ((cx - a.x) * d.x + (cz - a.z) * d.z) / dh2, p = a.clone().addScaledVector(d, k); return { k, miss: Math.hypot(p.x - cx, p.z - cz), y: p.y - GY }; };

test('Act VII: a thrust meets the cane with its point and is held; a cut meets it with the middle of the blade, the point beyond', () => {
  const tm = B.times, cane = B.marks.cane;
  for (const n of [2, 6]) { body(tm.T_POINT + n * F); const p = tip(hero); assert.ok(Math.hypot(p.x - cane[0], p.z - cane[1]) < .09, `the point is on the cane ${n} frames after it arrives (${Math.hypot(p.x - cane[0], p.z - cane[1]).toFixed(3)} m from its middle)`); }
  body(tm.T_CUT); const c = crossing(cane);
  assert.ok(c.k >= .3 && c.k <= .7, `the cane crosses the cut's blade at ${c.k.toFixed(2)} of its length (the middle third: 0.3-0.7)`);
  assert.ok(c.miss < .05, `the blade is on the cane on the contact frame (${(c.miss * 100).toFixed(1)} cm off)`);
  assert.ok((1 - c.k) * A.heldLength(hero) > .3, 'the point is more than 30 cm past the cane');
  // it goes on through: 4 frames of the scene later (the contact is shown at a fifth: 13 film frames) the blade has turned on by more than 60 degrees
  const d0 = tip(hero).sub(fist(hero)).normalize(); body(tm.T_CUT + 13 * F); const d1 = tip(hero).sub(fist(hero)).normalize();
  assert.ok(d0.angleTo(d1) * 180 / Math.PI > 60, `the cut goes on through (${(d0.angleTo(d1) * 180 / Math.PI).toFixed(0)} degrees on)`);
});

test('Act VII: the cane is cut and stays cut: its top is on the ground afterwards', () => {
  const canes = B.props.filter(p => p.kind === 'cane'), fallen = canes.filter(p => p.fall);
  assert.equal(fallen.length, 5, 'one length for the single cut and four for the run of cuts');
  body(BT.basics + .1); for (const p of fallen) assert.ok(p.group.position.y - GY > .5, 'every length stands before it is cut');
  body(B.times.end - .1); for (const p of fallen) assert.ok(p.group.position.y - GY < .12, `a cut length lies on the ground at the end (${(p.group.position.y - GY).toFixed(2)} m up)`);
  const at = fallen.map(p => p.group.position); for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) assert.ok(at[i].distanceTo(at[j]) > .15, 'no two lengths lie in one place');
});

test('Act VII: four cuts in four planes, 4-16 frames apart, each on the cane by the middle third of the blade', () => {
  const tm = B.times, gaps = tm.T_CUTS.slice(1).map((t, i) => Math.round((t - tm.T_CUTS[i]) * 30));
  assert.equal(tm.T_CUTS.length, 4); for (const g of gaps) assert.ok(g >= 4 && g <= 16, `contacts ${g} frames apart (the references: 4-16)`);
  assert.equal(new Set(B.parts.cuts.map(c => c.plane)).size, 4, 'four different planes');
  for (const t of tm.T_CUTS) { body(t); const c = crossing(B.marks.cane2); assert.ok(c.k >= .3 && c.k <= .7 && c.miss < .06, `at ${t.toFixed(2)} s the cane crosses the blade at ${c.k.toFixed(2)}, ${(c.miss * 100).toFixed(1)} cm off its line`); }
});

test('Act VII: no dodge starts before the first frame of the strike it avoids, and the mace never reaches him', () => {
  const tm = B.times;
  for (const [name, tc] of [['lean', tm.T_BLOWS[0]], ['turn', tm.T_BLOWS[1]], ['step', tm.T_BLOWS[2]], ['duck', tm.T_BACK]]) {
    body(tc - 3 * F); const still = middle(hero); body(tc - 4 * F); const before = middle(hero);
    assert.ok(still.every((p, i) => p.distanceTo(before[i]) < .03), `${name}: he has not begun 3 frames before the contact (the strike's first frame)`);
    let near = Infinity; for (let n = -6; n <= 6; n++) { body(tc + n * F); for (const p of middle(hero)) near = Math.min(near, segDist(p, fist(heavy).lerp(tip(heavy), .45), tip(heavy))); }
    assert.ok(near > .4, `${name}: the mace comes no nearer than ${(near * 100).toFixed(0)} cm to the middle of his head, chest or hips (a head is 25 cm from its middle to its side)`);
    body(tc); const moved = middle(hero).map((p, i) => p.distanceTo(still[i]));
    assert.ok(Math.max(...moved) > .2 * HS * .5, `${name}: by the contact frame he is out of the way (${(Math.max(...moved) / HS).toFixed(2)} of his height)`);
  }
});

test('Act VII: the kick stands on a foot that is on the ground, and the kicked man does not move before the sole is on him', () => {
  const tk = B.times.T_KICK;
  for (let n = -3; n <= 6; n++) { body(tk + n * F); const y = A.soleOf(hero, 'R').y - GY; assert.ok(Math.abs(y) < .02, `frame ${n}: the standing sole is ${(y * 100).toFixed(1)} cm from the ground`); }
  body(tk); const sole = A.soleOf(hero, 'L'), hip = heavy.hips.getWorldPosition(V());
  assert.ok(sole.y - GY > .35 * HS && Math.hypot(sole.x - hip.x, sole.z - hip.z) < .45, 'the kicking sole is on his belly on the contact frame');
  body(tk - F); const a = middle(heavy); body(tk); const b = middle(heavy); body(tk + 3 * F); const c = middle(heavy);
  assert.ok(a.every((p, i) => p.distanceTo(b[i]) < .02), 'the kicked man is still on the contact frame');
  assert.ok(c.some((p, i) => p.distanceTo(b[i]) > .1), 'three frames after it he has answered');
});

test('Act VII: a man a blade reaches goes down where he stands; the thrown one is the older way, and is badged BEFORE', () => {
  const tm = B.times, down = (fig, tc, mark) => { let air = 0, far = 0, low = Infinity; for (let n = 1; n <= 40; n++) { body(tc + n * F); const h = fig.hips.getWorldPosition(V()); far = Math.max(far, Math.hypot(h.x - mark.x, h.z - mark.z)); if (A.lowestOf(fig) - GY > .1) air++; low = Math.min(low, A.lowestOf(fig) - GY); } return { air, far: far / HS, low }; };
  for (const [name, fig, tc, mark] of [['folded', men[1], tm.T_FOLD, B.marks.V1], ['over backwards', men[2], tm.T_KNEES, B.marks.V2]]) {
    const d = down(fig, tc, mark);
    assert.equal(d.air, 0, `${name}: no frame of it is in the air`); assert.ok(d.far < 1, `${name}: his hips travel ${d.far.toFixed(2)} of a body's height (under one)`); assert.ok(d.low > -.03, `${name}: nothing of him goes more than 3 cm under the ground (${(d.low * 100).toFixed(1)})`);
    body(tc - F); const a = middle(fig); body(tc); assert.ok(middle(fig).every((p, i) => p.distanceTo(a[i]) < .02), `${name}: nothing of him moves before the blade is on him`);
    body(tc + 40 * F); assert.ok(fig.head.getWorldPosition(V()).y - GY < .3 * HS, `${name}: he is down`);
    assert.ok(fig.props.weapon.parent === B.set && fig.props.weapon.getWorldPosition(V()).y - GY < .15, `${name}: what he held is out of his hand and on the ground`);
  }
  assert.ok(down(men[0], tm.T_THROWN, B.marks.V0).far > .5, 'the man of the "before" shot is thrown more than half a body height');
  const label = BODY_ACTING_STORY.labels.find(l => l.kind === 'before' && l.from > BT.basics);
  assert.ok(label && label.from >= tm.CUT.thrown && label.to <= tm.CUT.fold, 'the thrown body is under a BEFORE caption for its whole shot, and no other shot of the act is');
  B.away(); for (const f of men) assert.ok(f.props.weapon.parent !== B.set, 'outside the act every sword is back in its hand');
});

test('the body-acting film keeps its older times: Act VII starts where Act VI ended and T.end has not moved', () => {
  assert.equal(BT.end, 36.1); assert.equal(BT.basics, 36.1); assert.ok(Math.abs(BODY_ACTING_STORY.duration - B.times.end) < 1e-9);
  assert.equal(B.shots[0].at, 36.1); for (const s of B.shots) assert.equal(s.scene, 'basics');
});

// ------------------------------------------------------------------ the fight act of the camera-shots test
const wren = armed({ name: 'wren', tall: .96, skirt: 0 }, 1.3), tobb = armed({ name: 'tobb' }, 1.0); shieldBoard(tobb);
const X = createFight({ a: wren, b: tobb }, { GY, pose, at: CT.fight });
const both = t => { X.direct(t); wren.updateMatrixWorld(true); tobb.updateMatrixWorld(true); };
const shot = id => X.shots.find(s => s.id === id), lenOf = id => { const i = X.shots.findIndex(s => s.id === id); return (X.shots[i + 1]?.at ?? X.times.end) - X.shots[i].at; };

test('the fight act: every cut of the exchange meets with the middle of its blade, edge first; the sword audits are clean', () => {
  const render = s => { X.exchange(s, 0); wren.updateMatrixWorld(true); tobb.updateMatrixWorld(true); }, blows = X.blows.map(b => ({ ...b, at: b.f * F }));
  for (const [name, st] of Object.entries(X.stands)) assert.ok(st.lands, `the pair is stood for: ${name}`);
  for (const b of blows) { const m = S.measureCut({ render, at: b.at, by: b.by, to: b.to, on: b.on });
    assert.ok(m.along >= .3 && m.along <= .7, `${b.name}: meets at ${m.along.toFixed(2)} of the blade (0.3-0.7)`); assert.ok(m.edge >= 60, `${b.name}: arrives ${m.edge.toFixed(0)} degrees off its own length (edge first: 60-90)`); }
  assert.deepEqual(S.auditBlows({ render, blows, fighters: [wren, tobb], swords: true }).filter(o => !o.report).map(o => `${o.kind}: ${o.name}`), []);
  assert.deepEqual(S.auditSwords({ render, blows }).filter(o => !o.report).map(o => `${o.kind}: ${o.name}`), []);
  assert.ok(blows.filter(b => b.on !== 'body').length >= 3, 'most of its cuts meet a blade or a board, as the references do');
  X.away();
});

test('the fight act: the battle stretch freezes the bodies 2 frames on each contact; the fight stretch never freezes on steel', () => {
  const tm = X.times, hands = () => [wren.handR.getWorldPosition(V()), tobb.handR.getWorldPosition(V()), wren.hips.getWorldPosition(V()), tobb.hips.getWorldPosition(V())];
  const frozen = (t, n) => { both(t); const a = hands(); both(t + n * F); return hands().every((p, i) => p.distanceTo(a[i]) < 1e-4); };
  for (const t of tm.battle) { assert.ok(frozen(t, 1), `battle pace: frozen one frame after the contact at ${t.toFixed(2)} s`); assert.ok(!frozen(t + 2 * F, 2), 'and moving again after two'); }
  for (const t of tm.fight.slice(0, 3)) assert.ok(!frozen(t, 1), `fight pace: no frozen frame after the contact at ${t.toFixed(2)} s (steel on steel, steel on a board)`);
});

test('the fight act: the blow that decides is shown at about a fifth for 15 frames, and only that blow', () => {
  const tm = X.times, t4 = tm.fight[3];
  const scene = X.sceneAt(t4 + 16 * F) - X.sceneAt(t4 + 1 * F);
  assert.ok(scene > 2.5 * F && scene < 4.5 * F, `15 film frames after the contact show ${(scene / F).toFixed(1)} frames of the exchange (a fifth: 3)`);
  for (const t of tm.fight.slice(0, 3)) assert.ok(Math.abs(X.sceneAt(t + 6 * F) - X.sceneAt(t) - 6 * F) < 1e-6, 'the other three contacts play at full speed');
  assert.ok(Math.abs(X.sceneAt(tm.battle[3] + 20 * F) - X.sceneAt(tm.battle[3] + 10 * F) - 10 * F) < 1e-6, 'the battle stretch has no slow motion');
});

test('the fight act: the battle shots are 1.5-2.5 s, the fight shots at the fight pace; one exchange is shown both ways', () => {
  for (const id of ['battle1', 'battle2']) assert.ok(lenOf(id) >= 1.5 - 1e-9 && lenOf(id) <= 2.5, `${id} is ${lenOf(id).toFixed(2)} s`);
  const lens = ['fight1', 'fight2', 'fight3', 'fight4', 'fight5'].map(lenOf).sort((a, b) => a - b), median = lens[2];
  assert.ok(median >= FIGHT_PACE.median[0] && median <= FIGHT_PACE.median[1], `the fight shots' median is ${median.toFixed(2)} s (0.3-0.8)`);
  assert.ok(lens[0] >= FIGHT_PACE.min && lens.at(-1) <= FIGHT_PACE.hold, `from ${lens[0].toFixed(2)} to ${lens.at(-1).toFixed(2)} s`);
  // the same exchange: at each contact the two stretches show the same bodies
  both(X.times.battle[2]); const a = [wren.handR.getWorldPosition(V()), tobb.handL.getWorldPosition(V())]; both(X.times.fight[2]); const b = [wren.handR.getWorldPosition(V()), tobb.handL.getWorldPosition(V())];
  assert.ok(a.every((p, i) => p.distanceTo(b[i]) < .01), 'the blow on the board is the same blow in both');
});

test('the fight act: the whip is smeared on its own frames only, and the two-shot has its own lens only under twoSharp', () => {
  const w = shot('whip2'), tm = X.times;
  assert.ok(tm.whip.to - tm.whip.from > 4 * F && tm.whip.to - tm.whip.from < 9 * F, `the whip is ${Math.round((tm.whip.to - tm.whip.from) * 30)} frames (a fight's: 5-8)`);
  assert.ok(w.smear(tm.whip.from + 2 * F) > 0, 'smeared in the middle of the whip');
  assert.equal(w.smear(tm.whip.blow), 0, 'the frame the blow lands on is not smeared'); assert.equal(w.smear(tm.whip.to + 4 * F), 0, 'nor a frame after the whip has settled');
  for (const s of X.shots) if (s.id !== 'whip2') assert.equal(s.smear, undefined, `${s.id} asks for no smear`);
  both(tm.AT.two1 + .5); assert.equal(shot('two1').cam(tm.AT.two1 + .5, .4).lens, undefined, 'the first two-shot leaves the lens to the look');
  both(tm.AT.two2 + .5); const c = shot('two2').cam(tm.AT.two2 + .5, .4);
  assert.ok(c.lens && c.lens.fstop >= 2 && c.lens.focus, 'the second carries its own lens');
  const z = [wren, tobb].map(f => f.head.getWorldPosition(V()).sub(c.pos).dot(c.look.clone().sub(c.pos).normalize())), zf = c.lens.focus.clone().sub(c.pos).dot(c.look.clone().sub(c.pos).normalize());
  assert.ok(zf > Math.min(...z) && zf < Math.max(...z), 'focused between the two heads'); assert.ok(Math.abs(z[0] - z[1]) > .5, `the two heads are ${Math.abs(z[0] - z[1]).toFixed(2)} m apart in depth: a three-quarter two-shot`);
});

test('the camera-shots film keeps its older times: the fight act starts where shot 16 ended, and its "before" stretches are badged', () => {
  assert.ok(Math.abs(CT.fight - CT.end) < 1e-9 && Math.abs(X.shots[0].at - CT.end) < 1e-9); assert.ok(Math.abs(CT.finish - X.times.end) < 1e-9, 'the fight act ends at T.finish');
  assert.ok(CAMERA_SHOTS_STORY.duration >= X.times.end - 1e-9, 'the film is at least as long as the fight act (since round 04 the attack act follows it: tests/cameraShotsAttack.test.js)');
  const labels = CAMERA_SHOTS_STORY.labels.filter(l => l.from >= CT.fight && l.from < CT.finish), kinds = labels.map(l => l.kind);
  assert.deepEqual(kinds, ['before', 'after', 'after', 'before', 'after', 'before', 'before', 'after']);
  for (const l of labels.filter(l => l.kind === 'before')) { const ids = X.shots.filter(s => s.at >= l.from - .05 && s.at < l.to).map(s => s.name); assert.ok(ids.length && ids.every(n => n.startsWith('Before')), `the caption "${l.text.slice(0, 30)}" is over "before" shots only`); }
});
