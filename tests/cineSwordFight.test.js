// Sword fights (src/cinema/cineSwordFight.js, film/guides/SWORD_FIGHT.md): what a viewer who pauses the film would
// measure on a blow. The expected numbers are the references', read frame by frame at 30 fps
// (outputs/skill-tests/sword-fight/round-01/REFERENCE.md), and the user's two notes of 2026-11-26:
//   a thrust (fight reference 10:07.2): wind-up 3 frames, strike 3, held 8-10; the arm straight and the blade on the
//     forearm's line (0-5 degrees) from the contact to the end of the hold
//   a cut (fight reference 6:49.8): strike 3, the blade going on to the far side for 4 more frames, then held 12
//   a great blow pressed on a shield (pillager trailer shot 19, frames 1184-1205): up 4, held 5, down 3, pressed 10
//   a man cut down (6:49.8): on the ground 1.5 m away 8 frames after the blow; the ground breaks on the landing frame
//   "when the soldier thrust out his sword, the sword is straight out but the elbow is still bent"
//   "the arm is pointing up but the sword is tilted side ways as if the sword is going to fall out of the hand"
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import * as S from '../src/cinema/cineSwordFight.js';
import { SWINGS } from '../src/cinema/brokenBattle.js';
import { createMoves } from '../src/cinema/skillTests/swordFightMoves.js';
import { SWORD_FIGHT_STORY as story, T as AT } from '../src/cinema/skillTests/swordFightStory.js';

const FPS = 30, F = 1 / FPS, V = () => new THREE.Vector3();
const figure = (o = {}) => {
  const { leg = .75, torso = .75, arm = .75, wide = .5, scale = 1, hand = 'R', shield = false } = o;
  const f = makeFigure({ name: o.name ?? 'fig', scale,
    leg: { size: [.24, leg, .24], gap: wide / 2 - .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [wide, torso, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, arm, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  // a blade one metre long in the sword hand; `tip` is its point
  const blade = new THREE.Group(), tip = new THREE.Object3D(); tip.position.y = 1; blade.add(tip); f['hand' + hand].add(blade);
  const steel = new THREE.Mesh(new THREE.BoxGeometry(.03, .86, .08), new THREE.MeshBasicMaterial()); steel.position.y = .57; blade.add(steel);
  f.props.weapon = blade; f.props.tip = tip; f.userData.legLen = leg;
  if (shield) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(.62, .06, .94), new THREE.MeshBasicMaterial())); g.children[0].position.y = -.155; f.handL.add(g); f.props.shield = g; }
  return f;
};
const put = (fig, pose, mark = { x: 0, z: 0, yaw: 0, y: 0 }) => { const r = A.resolve(fig, mark, pose); poseFigure(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); return r; };
const tipAt = fig => fig.props.tip.getWorldPosition(V());
const bladeDir = (fig, side) => new THREE.Vector3(0, 1, 0).applyQuaternion(fig['hand' + side].getWorldQuaternion(new THREE.Quaternion()));
const BUILDS = [{ name: 'plain' }, { name: 'tall and broad', leg: .86, arm: .84, torso: .8, wide: .66, scale: 1.12 }, { name: 'left-handed', hand: 'L' }];

test('every blow of a kit lands on a straight arm with the blade on the forearm\'s line, whatever the body and the hand', () => {
  for (const b of BUILDS) {
    const fig = figure(b), kit = S.swordKit(fig, { hand: b.hand ?? 'R' });
    for (const name of ['thrust', 'cut', 'rise']) {
      const blow = kit.blows[name]; put(fig, blow.hit); const m = A.armOf(fig, kit.hand);
      // the references' arms at a contact: 0-15 degrees of bend, the blade within 5 of the forearm (REFERENCE.md rules 3 and 8)
      assert.ok(m.elbow < 15, `${b.name}: the ${name} lands on an elbow bent ${m.elbow.toFixed(0)} degrees`);
      assert.ok(m.line < 5, `${b.name}: at the ${name}'s contact the blade is ${m.line.toFixed(0)} degrees off the forearm`);
      // ... and the wind-up before it is folded or drawn back, not the same arm
      put(fig, blow.wind); const w = A.armOf(fig, kit.hand), back = tipAt(fig); put(fig, blow.hit);
      assert.ok(tipAt(fig).distanceTo(back) > .8, `${b.name}: the ${name}'s point travels ${tipAt(fig).distanceTo(back).toFixed(2)} m from wind-up to contact`);
      if (name !== 'rise') assert.ok(w.elbow > 60, `${b.name}: the ${name}'s wind-up is folded only ${w.elbow.toFixed(0)} degrees`);
    }
    // a cut does not stop on the body: its blade ends on the far side on a long arm (fight reference 6:49.6 +11 to +14)
    for (const name of ['cut', 'rise']) { put(fig, kit.blows[name].through); const m = A.armOf(fig, kit.hand); assert.ok(m.elbow < 25 && m.line < 5, `${b.name}: after the ${name} the arm is bent ${m.elbow.toFixed(0)}, the blade ${m.line.toFixed(0)} off it`); }
    // the two-handed blow pressed on a guard: both arms at full stretch, the weapon within 15 degrees of them (pillager shot 19, frames 1196-1203)
    put(fig, kit.blows.overhead.hit); const o = A.armOf(fig, kit.hand); assert.ok(o.elbow < 20 && o.line < 15, `${b.name}: the overhead blow lands on an elbow of ${o.elbow.toFixed(0)}, the blade ${o.line.toFixed(0)} off the forearm`);
    // a guard is folded and its blade is not on the arm's line: the two states of an elbow
    put(fig, kit.guard); assert.ok(A.armOf(fig, kit.hand).elbow > 50, `${b.name}: the guard's elbow is ${A.armOf(fig, kit.hand).elbow.toFixed(0)}`);
  }
});

test('a thrust plays the reference\'s frames (wind-up 3 or more, strike 3, held 8-10) and its blade stays on the arm through the hold', () => {
  const fig = figure(), kit = S.swordKit(fig), AT0 = 1;
  const perf = S.keepBlade(fig, S.phrase(fig, S.blowKeys(kit.blows.thrust, 30, { from: kit.guard })), S.bladeSpans(S.blowKeys(kit.blows.thrust, 30, { from: kit.guard })));
  const m = S.measureBlow({ render: t => put(fig, perf(t)), at: AT0, by: fig, kind: 'thrust' });
  assert.ok(m.strike >= 2 && m.strike <= 4, `the strike takes ${m.strike} frames`);
  assert.ok(m.wind >= 3, `${m.wind} frames of wind-up`);
  assert.ok(m.hold >= 7 && m.hold <= 11, `held ${m.hold} frames`);
  for (let f = 0; f <= 8; f++) { put(fig, perf(AT0 + f * F)); const a = A.armOf(fig, 'R'); assert.ok(a.elbow < 15 && a.line < 10, `frame +${f}: elbow ${a.elbow.toFixed(0)}, blade ${a.line.toFixed(0)} off the forearm`); }
});

test('a cut goes through: the point travels on past the contact for 4 frames, then the pose is held', () => {
  const fig = figure(), kit = S.swordKit(fig), keys = S.blowKeys(kit.blows.cut, 30, { from: kit.guard });
  const perf = S.keepBlade(fig, S.phrase(fig, keys), S.bladeSpans(keys)), P = [];
  for (let f = -1; f <= 14; f++) { put(fig, perf(1 + f * F)); P.push(tipAt(fig)); }
  const v = P.map((p, i) => (i ? p.distanceTo(P[i - 1]) : 0));
  assert.ok(P[1].distanceTo(P[5]) > .8, `the point travels ${P[1].distanceTo(P[5]).toFixed(2)} m in the 4 frames after the contact`);
  for (let i = 7; i <= 12; i++) assert.ok(v[i] < .08, `frame +${i - 1} after the contact the point still moves ${(v[i] * 100).toFixed(0)} cm`); // (held 8 frames here; the fight reference holds 12)
});

test('through a strike the blade keeps to the plane of its swing (keepBlade); the wrist\'s own angles blended do not', () => {
  const fig = figure(), kit = S.swordKit(fig), keys = S.blowKeys(kit.blows.cut, 30, { from: kit.guard }), plain = S.phrase(fig, keys, { leads: {} }), kept = S.keepBlade(fig, plain, S.bladeSpans(keys));
  const off = perf => { const D = []; for (let f = -3; f <= 0; f += .25) { put(fig, perf(1 + f * F)); D.push(bladeDir(fig, 'R')); } const n = V().crossVectors(D[0], D.at(-1)).normalize(); return Math.max(...D.map(d => Math.abs(90 - d.angleTo(n) * 180 / Math.PI))); };
  assert.ok(off(kept) < 3, `kept: the blade leaves the plane of its swing by ${off(kept).toFixed(1)} degrees`);
  assert.ok(off(plain) > off(kept) + 5, `the wrist's angles blended leave it by ${off(plain).toFixed(1)} degrees, kept ${off(kept).toFixed(1)}: keepBlade changes nothing here`);
});

test('a bind holds two blades on one point, crossed in the plane of the fight, on folded arms', () => {
  const a = figure({ name: 'a' }), b = figure({ name: 'b', hand: 'L', scale: 1.05 }), KA = S.swordKit(a), KB = S.swordKit(b, { hand: 'L' });
  const marks = [{ x: -1.1, z: 0, yaw: -Math.PI / 2, y: 0 }, { x: 1.1, z: 0, yaw: Math.PI / 2, y: 0 }], point = [0, 1.72, .25];
  const r = S.bindPoses(a, b, { point, marks, poses: [KA.P.ready, KB.P.ready], along: [.6, .6] });
  const lines = [[a, r.a, 'R'], [b, r.b, 'L']].map(([fig, pose, side], i) => { put(fig, pose, marks[i]); return { o: fig['hand' + side].getWorldPosition(V()), d: bladeDir(fig, side), elbow: A.armOf(fig, side).elbow }; });
  const P = new THREE.Vector3(...point);
  for (const [i, l] of lines.entries()) {
    const to = P.clone().sub(l.o), along = to.dot(l.d), offLine = to.addScaledVector(l.d, -along).length();
    assert.ok(offLine < .035, `blade ${i}: the point is ${(offLine * 100).toFixed(1)} cm off its line`);       // (the two lie 4 cm apart, flat against flat)
    assert.ok(along > .45 && along < .75, `blade ${i}: the cross is ${along.toFixed(2)} m from the fist`);     // on the blade, past its middle
    assert.ok(l.elbow > 25 && l.elbow < 120, `blade ${i}: the arm under the bind is bent ${l.elbow.toFixed(0)} degrees`); // folded, as a bind is: not a straight reach
    const up = Math.asin(l.d.y) * 180 / Math.PI; assert.ok(up > 40 && up < 70, `blade ${i} stands ${up.toFixed(0)} degrees above level`);
  }
  assert.ok(lines[0].d.x > .3 && lines[1].d.x < -.3, 'seen from the side the two blades lean toward each other: an X');
  assert.ok(r.miss < .06, `the solver's own measure: ${(r.miss * 100).toFixed(1)} cm between the lines`);
});

test('footwork: a fighter whose mark travels walks on his feet: a planted sole does not move, and one foot is always down', () => {
  const fig = figure(), kit = S.swordKit(fig);
  const mark = S.markPath([{ f: 0, x: 0, z: 0, yaw: -Math.PI / 2 }, { f: 30, x: 1.5, z: .3, yaw: -Math.PI / 2 }, { f: 45, x: 1.5, z: .3, yaw: -1.1 }]);
  const walk = S.footwork(fig, () => kit.guard, mark, { from: 0, to: 1.6 });
  let last = null, slid = 0;
  for (let t = 0; t <= 1.6; t += F) {
    put(fig, walk(t), { y: 0 }); const now = ['L', 'R'].map(k => A.soleOf(fig, k));
    if (last) slid = Math.max(slid, Math.min(...now.map((p, i) => Math.hypot(p.x - last[i].x, p.z - last[i].z)))); // the slower sole: a slide moves both
    last = now;
  }
  assert.ok(slid < .005, `on some frame both soles moved: the slower one ${(slid * 100).toFixed(1)} cm`);
  assert.ok(walk.steps.length >= 3, `${walk.steps.length} steps to cover 1.5 m`);
  // and the body arrived: the hips are over the mark at the end
  put(fig, walk(1.6), { y: 0 }); assert.ok(Math.hypot(fig.position.x - 1.5, fig.position.z - .3) < .2, 'the body is not at the end of its path');
  // blending two stances without it slides the soles (what the tool is for)
  const drift = S.markPath([{ f: 0, x: 0, z: 0, yaw: 0 }, { f: 30, x: 1.5, z: 0, yaw: 0 }]); let plain = 0, was = null;
  for (let t = 0; t <= 1; t += F) { put(fig, kit.guard, { ...drift(t), y: 0 }); const now = ['L', 'R'].map(k => A.soleOf(fig, k)); if (was) plain = Math.max(plain, Math.min(...now.map((q, i) => q.distanceTo(was[i])))); was = now; }
  assert.ok(plain > .03, 'without footwork a moving mark drags both soles over the ground');
});

test('a lunge\'s front foot is down by the frame the point arrives', () => {
  const fig = figure(), kit = S.swordKit(fig), keys = S.blowKeys(kit.blows.thrust, 30, { from: kit.guard });
  const perf = S.footwork(fig, S.phrase(fig, keys), () => ({ x: 0, z: 0, yaw: 0 }), { from: 0, to: 2 });
  const lunge = perf.steps.filter(s => s.dist > .3 && s.to > 1 - 4 * F && s.to <= 1 + 1.5 * F); assert.ok(lunge.length >= 1, `no long step lands with the blow: ${JSON.stringify(perf.steps.map(s => [s.foot, +(s.to - 1).toFixed(2), +s.dist.toFixed(2)]))}`);
  // ... and through the hold both feet stay where they are (the back foot was set in the wind-up)
  const at = t => { put(fig, perf(t), { y: 0 }); return ['L', 'R'].map(k => A.soleOf(fig, k)); }, a = at(1 + F), b = at(1 + 8 * F);
  assert.ok(a.every((p, i) => Math.hypot(p.x - b[i].x, p.z - b[i].z) < .005), `a foot travels in the hold: ${JSON.stringify(perf.steps.map(s => [s.foot, +((s.from - 1) * 30).toFixed(0), +((s.to - 1) * 30).toFixed(0), +s.dist.toFixed(2)]))}`);
});

test('fitStrike: a blow of the older tables lands on a straight arm with the blade on its line, where the table put the fist', () => {
  const fig = figure();
  for (const name of ['thrust', 'chop', 'slash']) {
    const typed = SWINGS[name], fit = S.fitStrike(fig, typed);
    put(fig, typed.hit); const was = A.armOf(fig, 'R'), fist0 = was.fist.clone();
    put(fig, fit.hit); const now = A.armOf(fig, 'R');
    assert.ok(now.elbow < 12 && now.line < 5, `${name}: fitted, the elbow is ${now.elbow.toFixed(0)} and the blade ${now.line.toFixed(0)} off the forearm`);
    assert.ok(was.line > 25, `${name}: as typed the blade was ${was.line.toFixed(0)} degrees off the forearm (nothing to fit?)`); // (the tables type no wrist: each film wrote its own beside them)
    assert.ok(now.fist.distanceTo(fist0) < .16, `${name}: the fist moved ${now.fist.distanceTo(fist0).toFixed(2)} m from where the table had it`);
    assert.deepEqual(fit.wind, typed.wind, 'the wind-up is the table\'s'); assert.equal(fit.a, typed.a);
  }
});

test('a man cut down is thrown on a low arc, is on the ground within 10 frames, and stays where he slid to', () => {
  const fig = figure(), fall = S.knockdown(fig, { at: 1, from: [0, 0], dir: [1, 0], dist: 2.2, apex: .45, slide: .6, ground: 0, yaw: Math.PI / 2 });
  const at = t => { put(fig, fall(t), { y: 0 }); return fig.position.clone(); };
  assert.ok(at(1 + 8 * F).x >= 1.5, `8 frames after the blow he is ${at(1 + 8 * F).x.toFixed(2)} m away (the reference: 1.5 m)`);
  let top = 0; for (let f = 0; f <= 10; f++) top = Math.max(top, at(1 + f * F).y); assert.ok(top > .2 && top < .8, `the arc is ${top.toFixed(2)} m high`);
  assert.ok(Math.abs(fall.land - (1 + 10 * F)) < 1e-6, 'he lands 10 frames after the blow');
  const rest = at(fall.rest + .1); assert.ok(Math.abs(rest.x - 2.8) < .05, `he lies ${rest.x.toFixed(2)} m from where he was struck`);
  for (let t = fall.rest; t < fall.rest + 2; t += .1) { const p = at(t); assert.ok(p.distanceTo(rest) < .03 && fig.userData.gait.lie === 'back', 'he does not stay down'); }
  // the ground breaks on the landing frame: the first event is the landing, at the place he comes down
  assert.equal(fall.events[0].kind, 'land'); assert.ok(Math.abs(fall.events[0].t - fall.land) < 1e-6 && Math.abs(fall.events[0].at[0] - 2.2) < .01);
  // one who gets up: on his feet 22 frames after he stops (lies 10, hands and knees in 6, up in 6: fight reference 10:03.2)
  const up = S.knockdown(fig, { at: 1, from: [0, 0], dir: [1, 0], ground: 0, yaw: Math.PI / 2, rise: {} });
  put(fig, up(up.land + 23 * F), { y: 0 }); assert.ok(!fig.userData.gait.lie && fig.head.getWorldPosition(V()).y > 1.3, 'he is not on his feet 23 frames after landing');
  put(fig, up(up.land + 8 * F), { y: 0 }); assert.equal(fig.userData.gait.lie, 'back', 'he does not lie for his 10 frames first');
});

test('auditBlows names a bent arm, a loose blade, a slow strike, a blow with no wind-up, a body that does not answer and a frozen fighter', () => {
  const fig = figure({ name: 'striker' }), foe = figure({ name: 'struck' }), kit = S.swordKit(fig), AT0 = 1;
  const st = S.standFor(fig, kit.blows.thrust, foe, { taking: A.POSES.ready, line: [0, -1] }); // (stood for the thrust: a typed 2.4 m left the point short and 17 cm to one side of his middle)
  const play = (keys, o = {}) => { const perf = S.keepBlade(fig, S.phrase(fig, keys), S.bladeSpans(keys)); return t => { put(fig, perf(t), { ...st.attacker, y: 0 }); put(foe, o.foe ? o.foe(t) : A.POSES.ready, { ...st.target, y: 0 }); }; };
  const kinds = (render, blow = {}) => S.auditBlows({ render, blows: [{ at: AT0, by: fig, to: foe, kind: 'thrust', name: 'a thrust', ...blow }] }).map(f => f.kind);
  const good = S.blowKeys(kit.blows.thrust, 30, { from: kit.guard }), reel = t => (t < AT0 ? A.POSES.ready : A.blendPose(A.POSES.ready, A.POSES.recoil, Math.min(1, (t - AT0) * FPS / 2)));
  assert.deepEqual(kinds(play(good, { foe: reel })), [], 'the kit\'s own thrust, answered, is clean');
  // the user's first note: "the sword is straight out but the elbow is still bent"
  const bent = { ...kit.blows.thrust, hit: { ...kit.blows.thrust.hit, elbowR: 1.05 } };
  assert.ok(kinds(play(S.blowKeys(bent, 30, { from: kit.guard }), { foe: reel })).includes('bent-arm'));
  // the user's second: "as if the sword is going to fall out of the hand" (the blade 30 degrees off a straight arm)
  const w = kit.blows.thrust.hit.wristR, loose = { ...kit.blows.thrust, hit: { ...kit.blows.thrust.hit, wristR: [w[0] + .52, w[1], w[2]] } };
  assert.ok(kinds(play(S.blowKeys(loose, 30, { from: kit.guard }), { foe: reel })).includes('loose-blade'));
  // a strike of 9 frames (every strike of the references: 3)
  assert.ok(kinds(play(S.blowKeys(kit.blows.thrust, 30, { from: kit.guard, frames: { strike: 9 } }), { foe: reel })).includes('slow-strike'));
  // a blow from nowhere: out of a guard that has not moved, straight to the hit (no wind-up at all)
  assert.ok(kinds(play([{ f: 0, pose: kit.guard }, { f: 28, pose: kit.guard, name: 'top' }, { f: 30, pose: kit.blows.thrust.hit, ease: 'in', name: 'hit' }, { f: 60, pose: kit.blows.thrust.hit }], { foe: reel })).includes('no-wind'));
  // the struck man stands as he stood
  assert.ok(kinds(play(good)).includes('no-answer'));
  // a fighter who holds one pose for half a second while the other fights
  const still = S.auditBlows({ render: t => { put(fig, kit.guard); put(foe, A.POSES.ready, { x: 0, z: -2.4, yaw: Math.PI, y: 0 }); }, fighters: [fig], from: 0, to: .5 });
  assert.ok(still.some(f => f.kind === 'still'), 'a fighter frozen for 15 frames is not named');
  const alive = A.idle(3, { base: kit.guard, alive: 1.5 });
  assert.equal(S.auditBlows({ render: t => put(fig, alive(t)), fighters: [fig], from: 0, to: 1.5 }).filter(f => f.kind === 'still').length, 0, 'a guard that breathes is named frozen');
});

// (Round 03, 2026-11-27. Until then this test held the film to round 02's fight: a thrust held in a man who fought on, a cut whose point was stood
//  on a board, a man thrown 2.2 m by a cut. The user rejected each of them; the test now holds the film to the user's rules and the references' counts.)
test('the skill test\'s own fight, played on plain figures: swings and not thrusts, cuts that meet with the middle of the blade, a blade that puts a man down where he stands, and nobody thrown by one', () => {
  const balin = figure({ name: 'balin', scale: 1.04, wide: .54, shield: true }), raider = figure({ name: 'raider', scale: 1.06, hand: 'L' }), GY = 3;
  const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
  const M = createMoves({ balin, raider }, { GY, pose }), cast = [balin, raider];
  const sceneAt = t => M.shots.findLast(s => t >= s.at)?.scene ?? M.shots[0].scene, render = t => { M.direct[sceneAt(t)](t); for (const a of cast) a.updateMatrixWorld(true); };
  const cuts = M.blows.filter(b => b.kind === 'cut'), thrusts = M.blows.filter(b => b.kind === 'thrust'), blade = [...cuts, ...thrusts];
  // every pair was stood by the kit, and every stand lands
  for (const [name, st] of Object.entries(M.marks.stands)) assert.ok(st.lands, `${name}: the stand does not land`);
  // "it is much more common to swing a sword ... rather than using thrust": one thrust at most, under 15% of the blade blows (the references: 6%), and never at a board
  assert.ok(thrusts.length <= 1 && thrusts.length / blade.length <= .15, `${thrusts.length} thrusts in ${blade.length} blade blows`);
  assert.ok(!thrusts.some(b => b.on === 'board'), 'no thrust at a board');
  // "... and hit a shield or enemy's sword blocking the swing": 40% of the swings or more meet a blade or the board (the references: 57-60%)
  const met = cuts.filter(b => b.on === 'blade' || b.on === 'board'); assert.ok(met.length / cuts.length >= .4, `${met.length} of ${cuts.length} swings meet a blade or the board`);
  // "the body movement of the sword fighters also lacks variety": six planes of cut, four kinds of parry, three kinds of dodge, a bash and a kick
  assert.ok(new Set(cuts.map(b => b.plane + (b.close ? ' close' : ''))).size >= 6, `planes: ${[...new Set(cuts.map(b => b.plane))].join(', ')}`);
  assert.ok(new Set(M.blows.map(b => b.parry).filter(Boolean)).size >= 4, `parries: ${[...new Set(M.blows.map(b => b.parry).filter(Boolean))].join(', ')}`);
  assert.ok(new Set(M.blows.map(b => b.dodge?.kind).filter(Boolean)).size >= 3, `dodges: ${[...new Set(M.blows.map(b => b.dodge?.kind).filter(Boolean))].join(', ')}`);
  assert.ok(M.blows.some(b => b.kind === 'bash') && M.blows.some(b => b.kind === 'kick'), 'a bash and a kick');
  // A CUT IS NOT A POINT: every cut that meets something meets it with the middle third of its blade, arrives edge-first after a sweep; none arrives point-on
  for (const b of cuts) { const m = S.measureCut({ render, at: b.at, by: b.by, to: b.to, on: b.on, stop: b.stop });
    if (b.on !== 'air') assert.ok(m.along >= .3 && m.along <= .7, `${b.name}: it meets at ${m.along} of the blade (the references: 0.25-0.7; a point is over 0.9)`);
    assert.ok(m.edge >= 60, `${b.name}: it arrives travelling ${m.edge} degrees off the blade's own length (a cut: 60-90)`);
    assert.ok(m.sweep >= 45 && m.sweep <= 180, `${b.name}: it sweeps ${m.sweep} degrees in the two frames before (the references: 45-150)`);
    if (b.on === 'body') assert.ok(m.through >= 90, `${b.name}: 4 frames later it has gone on ${m.through} degrees (90-180: a cut is not held in him)`); }
  // the sword rules of the audit, on every blow: none of their kinds
  const RULES = ['point-cut', 'held-in-body', 'thrust-share', 'thrust-on-board', 'blade-throw', 'fights-on', 'hero-unhurt', 'late-dodge', 'no-contact', 'through-guard'];
  const found = S.auditBlows({ render, blows: M.blows, fighters: cast, from: AT.duel, to: AT.end - F, swords: true });
  assert.deepEqual(found.filter(f => RULES.includes(f.kind) && !f.report).map(f => `${f.kind} ${f.who} ${f.name ?? f.at}`), []);
  // WHAT A BLOW DOES. Every blade that reaches a body: that man is never in the air, goes down within one body's height of where he stood, is flat 14 frames
  // after (herobrine-revenge 2:00.000-.567), and neither strikes nor parries again
  const inBody = blade.filter(b => b.on === 'body'); assert.equal(inBody.length, 1, 'one blade reaches a body in this fight');
  for (const b of inBody) { const H = b.to.height * (b.to.baseScale ?? 1); render(b.at); const p0 = b.to.hips.getWorldPosition(V()); let air = 0, far = 0, flat = null;
    for (let n = 1; n <= 45; n++) { render(b.at + b.stop + n * F); if (b.to.userData.airborne) air++; const p = b.to.hips.getWorldPosition(V()); far = Math.max(far, Math.hypot(p.x - p0.x, p.z - p0.z)); if (flat === null && b.to.head.getWorldPosition(V()).y - GY < .25 * H) flat = n; }
    assert.equal(air, 0, `${b.name}: he is in the air for ${air} frames ("it doesn't make sense that a sword hit a person and still knock the person fly away")`);
    assert.ok(far < H, `${b.name}: his hips travel ${(far / H).toFixed(2)} of his height`); assert.ok(flat !== null && flat <= 16, `${b.name}: his head is down on frame ${flat}`);
    assert.ok(!M.blows.some(o => o.at > b.at && (o.by === b.to || (o.to === b.to && o.on !== 'air'))), `${b.name}: he does not fight on`); }
  // who is thrown, and by what: only the kick; 1-2 of his height (herobrine-revenge 2:19: about 2), in the air within 6 frames of the contact
  const kick = M.blows.find(b => b.kind === 'kick'), Hk = kick.to.height * (kick.to.baseScale ?? 1); render(kick.at); const k0 = kick.to.hips.getWorldPosition(V()); let airK = 0, firstAir = null;
  for (let n = 1; n <= 30; n++) { render(kick.at + n * F); if (kick.to.userData.airborne) { airK++; firstAir ??= n; } }
  const kFar = Math.hypot(kick.to.hips.getWorldPosition(V()).x - k0.x, kick.to.hips.getWorldPosition(V()).z - k0.z);
  assert.ok(airK >= 4 && firstAir <= 2, `the kick throws him: in the air ${airK} frames, from frame ${firstAir}`); assert.ok(kFar > Hk && kFar < 2.2 * Hk, `... ${(kFar / Hk).toFixed(2)} of his height`);
  for (const b of M.blows.filter(o => o !== kick)) { let air = 0; for (let n = 1; n <= 12; n++) { render(b.at + b.stop + n * F); if (b.to?.userData.airborne) air++; } assert.equal(air, 0, `${b.name} (${b.kind} on ${b.on}): nobody in the air after it`); }
  // the heavy blow on the board: its bearer on his back where he stood within 8 frames, never in the air, under one body's height away; he was not cut, and he gets up
  const heavy = M.blows.find(b => b.on === 'board' && b.weight >= 3), Hb = balin.height * balin.baseScale; render(heavy.at); const b0 = balin.hips.getWorldPosition(V()); let downAt = null, bFar = 0;
  for (let n = 1; n <= 20; n++) { render(heavy.at + n * F); const p = balin.hips.getWorldPosition(V()); bFar = Math.max(bFar, Math.hypot(p.x - b0.x, p.z - b0.z)); if (downAt === null && balin.head.getWorldPosition(V()).y - GY < .3 * Hb) downAt = n; }
  assert.ok(downAt !== null && downAt <= 8, `knocked over on his guard: his head is down on frame ${downAt} (herobrine-revenge 2:03.967-2:04.200: 7)`); assert.ok(bFar < Hb, `... ${(bFar / Hb).toFixed(2)} of his height from where he stood`);
  render(M.times.T_UP + 2 * F); assert.ok(balin.head.getWorldPosition(V()).y - GY > .6 * Hb, 'and he is on his feet again');
  // no frozen frame on any contact; the blow that decides in slow motion: 15 film frames at a fifth of the speed
  assert.equal(M.stop.stops.length, 0); assert.ok(Math.abs(M.warp.rate(M.times.T_CUT + 6 * F) - 1 / 5) < 1e-9); assert.ok(Math.abs((M.times.T_SLOW[1] - M.times.T_SLOW[0]) - 15 * F) < 1e-9);
  // feet: nobody is slid about (the worst frame of two moving soles is a body driven by a blow or passing a man: under 30 cm)
  const last = new Map(); let slid = 0;
  for (let t = AT.duel; t < story.duration; t += F) { render(t); const sc = sceneAt(t);
    for (const fig of cast) { const now = ['L', 'R'].map(k => A.soleOf(fig, k)), was = last.get(fig), off = fig.userData.airborne || fig.rotation.x !== 0 || fig.rotation.z !== 0; last.set(fig, { now, sc, off });
      if (!was || was.sc !== sc || off || was.off) continue;
      if (t > M.times.T_TK - 6 * F && t < M.times.T_LAND + 20 * F) continue; // (cineActing.leap's own take-off crouch and rise)
      slid = Math.max(slid, Math.min(...now.map((p, i) => Math.hypot(p.x - was.now[i].x, p.z - was.now[i].z)))); } }
  assert.ok(slid < .3, `both soles of a standing fighter moved in one frame: the slower one ${(slid * 100).toFixed(1)} cm`);
});

test('createBattle takes fitted swings by option, and is what it was without them', async () => {
  const { createBattle } = await import('../src/cinema/brokenBattle.js');
  const fig = figure(), blows = [{ t: 1, by: 'a', to: 'b', move: 'thrust', res: 'hit' }, { t: 2, by: 'a', to: 'b', move: 'chop', res: 'parry' }];
  const plain = createBattle(blows), fitted = createBattle(blows, { swings: S.fitSwings(fig, SWINGS) });
  for (const [t, name] of [[1, 'thrust'], [2, 'chop']]) {
    // opted in: at the contact the arm is straight and the blade is on it
    put(fig, fitted.state('a', t).pose); const m = A.armOf(fig, 'R'); assert.ok(m.elbow < 12 && m.line < 5, `${name}: elbow ${m.elbow.toFixed(0)}, blade ${m.line.toFixed(0)} off the forearm`);
    // not opted in: the table's own pose, key for key
    assert.deepEqual(plain.state('a', t).pose, { ...SWINGS[name].hit, headYaw: plain.state('a', t).pose.headYaw });
    assert.equal(plain.state('a', t).pose.wristR, undefined, 'the table types no wrist');
  }
  assert.deepEqual(fitted.impacts.map(i => i.weight), plain.impacts.map(i => i.weight));
});

// ------------------------------------------------------------------ round 02: a blow meets what it is for
// The one review of this skill (outputs/skill-tests/sword-fight/round-01/critic/REVIEW.md) measured, on a film whose
// check said "clean": a sword 45-74 cm through a shield for a whole press, a thrust 39-60 cm short, a bash that never
// touched and was answered a frame early, a cut 83 cm short. Every expected number below is geometry written here.
/** How far a world point is inside a box of a part's own frame (m; under 0: outside by that much): the test's own arithmetic. */
const inBox = (part, p, half, cy) => { const q = part.worldToLocal(p.clone()), k = part.getWorldScale(V()).x, d = [Math.abs(q.x) - half[0], Math.abs(q.y - cy) - half[1], Math.abs(q.z) - half[2]];
  return (d.every(x => x <= 0) ? -Math.max(...d) : -Math.hypot(...d.map(x => Math.max(x, 0)))) * k; };
const CORE = [['chest', [.2, .3, .1], .35], ['hips', [.2, .3, .1], 0], ['head', [.2, .28, .2], .3]]; // a figure's core: each box 5 cm inside what is drawn
const inBody = (fig, p, parts = ['chest', 'hips']) => Math.max(...CORE.filter(([n]) => parts.includes(n)).map(([n, half, cy]) => inBox(fig[n], p, half, cy)));

test('contact: how far a blade is short of a body or a board, or how far inside it, worked by hand', () => {
  const O = () => new THREE.Object3D(), far = () => { const o = O(); o.position.set(50, 0, 0); return o; };
  // a blade one metre long lying along +x at a height of 0.3, from the origin to x = 1
  const blade = O(); blade.rotation.z = -Math.PI / 2; blade.position.set(0, .3, 0); const tip = O(); tip.position.y = 1; blade.add(tip);
  const chest = O(), shield = O(); shield.rotation.z = -Math.PI / 2; // (a board's outer face looks down its own -y: turned so it looks back along -x, at the blade)
  const attacker = { props: { weapon: blade, tip } }, target = { chest, hips: far(), head: far(), handL: far(), handR: far(), props: { shield } };
  const at = (cx, sx, bz = 0) => { chest.position.set(cx, 0, 0); shield.position.set(sx, .3, 0); blade.position.z = bz; for (const o of [blade, chest, shield, target.hips, target.head, target.handL, target.handR]) o.updateMatrixWorld(true); };
  // a chest's core is 0.4 wide, 0.6 high from 0.05 above its joint and 0.2 deep. Its joint at x = 1.5: the near face is at 1.3, the point at 1.0: 30 cm short
  at(1.5, 50); let c = S.contact(attacker, target);
  assert.ok(Math.abs(c.depth + .30) < .005 && c.part === 'chest' && c.u === 1, `30 cm short of a chest reads ${(c.depth * 100).toFixed(1)} cm at ${c.u} along, ${c.part}`);
  // its joint at 1.14: the near face at 0.94: the point is 6 cm inside (the other faces are 10, 25 and 34 cm from it)
  at(1.14, 50); c = S.contact(attacker, target); assert.ok(Math.abs(c.depth - .06) < .005, `6 cm inside a chest reads ${(c.depth * 100).toFixed(1)}`);
  // a board 0.62 by 0.94 whose outer face is 0.185 from its grip: the grip at x = 2: the face at 1.815: the point is 81.5 cm short of it
  at(50, 2); c = S.contact(attacker, target, { on: 'board' }); assert.ok(Math.abs(c.depth + .815) < .005, `81.5 cm short of a board reads ${(c.depth * 100).toFixed(1)}`);
  // the grip at 1.135: the face at 0.95: the point is 5 cm past it, inside its outline
  at(50, 1.135); c = S.contact(attacker, target, { on: 'board' }); assert.ok(Math.abs(c.depth - .05) < .005 && c.over, `5 cm through a board reads ${(c.depth * 100).toFixed(1)}`);
  // the same board with the blade 0.6 to one side: its edge is at 0.47, so the blade passes 13 cm beside it: not through it, however far past its plane
  at(50, 1.135, .6); c = S.contact(attacker, target, { on: 'board' }); assert.ok(!c.over && Math.abs(c.depth + .13) < .006, `a blade 13 cm beside a board reads ${(c.depth * 100).toFixed(1)}${c.over ? ', over it' : ''}`);
});

test('standFor stands a pair so the blade meets what the blow is for: 5 cm into a body, 1.5 cm into a board\'s face, a bash on him, a void 20 cm short', () => {
  for (const b of BUILDS) {
    const a = figure({ ...b, shield: true }), foe = figure({ name: 'foe', scale: 1.06, shield: true }), kit = S.swordKit(a, { hand: b.hand ?? 'R', shield: (b.hand ?? 'R') === 'R' }), kf = S.swordKit(foe, { shield: true });
    const stood = st => { put(a, st.blow, { ...st.attacker, y: 0 }); put(foe, st.taking, { ...st.target, y: 0 }); };
    const blade = u => a.props.weapon.localToWorld(new THREE.Vector3(0, a.props.tip.position.y * u, 0));
    // a thrust at a man on guard: stood where the point is 5 cm inside the core of his chest or hips (measured here), and nearer than 3 m
    let st = S.standFor(a, kit.blows.thrust, foe, { taking: kf.guard, mark: { x: 1, z: 2 } }); stood({ ...st, blow: kit.blows.thrust.hit, taking: kf.guard });
    assert.ok(st.lands && Math.abs(inBody(foe, tipAt(a)) - .05) < .006 && st.apart > 1.5 && st.apart < 3, `${b.name}: a thrust stood for 5 cm is ${(inBody(foe, tipAt(a)) * 100).toFixed(1)} cm inside him, the marks ${st.apart.toFixed(2)} m apart`);
    // ... and the man who is struck was not moved: he stands on the mark he was given
    assert.ok(Math.abs(st.target.x - 1) < 1e-9 && Math.abs(st.target.z - 2) < 1e-9, `${b.name}: the target was moved`);
    // the same thrust voided: 20 cm of air between the point and him
    st = S.standFor(a, kit.blows.thrust, foe, { taking: kf.guard, bite: -.2 }); stood({ ...st, blow: kit.blows.thrust.hit, taking: kf.guard });
    assert.ok(Math.abs(inBody(foe, tipAt(a)) + .2) < .006, `${b.name}: a thrust stood 20 cm short is ${(-inBody(foe, tipAt(a)) * 100).toFixed(1)} cm short`);
    // onto a braced board: no part of the blade more than 1.5 cm past its outer face (the face is 0.185 from the grip), and some part of it there
    st = S.standFor(a, kit.blows.thrust, foe, { taking: kf.takes.braced, on: 'board' }); stood({ ...st, blow: kit.blows.thrust.hit, taking: kf.takes.braced });
    let past = -Infinity; for (let u = .22; u <= 1.001; u += .02) { const q = foe.props.shield.worldToLocal(blade(u)); if (Math.abs(q.x) <= .31 && Math.abs(q.z) <= .47) past = Math.max(past, (q.y + .185) * 1.06); }
    assert.ok(st.lands && Math.abs(past - .015) < .004, `${b.name}: a thrust stood on a board is ${(past * 100).toFixed(1)} cm past its outer face`);
    // a bash (a right-hander's board): the board's face is on him: the nearest of its points within a centimetre of his chest, hips, head or a hand
    if ((b.hand ?? 'R') === 'R') {
      st = S.standFor(a, kit.blows.bash, foe, { taking: kf.guard, with: 'board' }); stood({ ...st, blow: kit.blows.bash.hit, taking: kf.guard });
      let near = Infinity; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const p = a.props.shield.localToWorld(new THREE.Vector3(.31 * (i / 5 - 1), -.185, .47 * (j / 5 - 1)));
        near = Math.min(near, -inBody(foe, p, ['chest', 'hips', 'head']), ...['L', 'R'].map(k => foe['hand' + k].getWorldPosition(V()).distanceTo(p) - .12)); }
      assert.ok(st.lands && Math.abs(near) < .012, `${b.name}: a bash stood on him leaves the board ${(near * 100).toFixed(1)} cm from him`);
    }
  }
});

test('keepOn: a board pushed back 0.35 m is followed by the blade, 1.5 cm into its face on every frame of the press', () => {
  const a = figure({ name: 'striker' }), foe = figure({ name: 'bearer', shield: true }), kit = S.swordKit(a), kf = S.swordKit(foe, { shield: true });
  const keys = S.blowKeys(kit.blows.thrust, 30, { from: kit.guard, hold: 9, press: 0 }), blow = S.keepBlade(a, S.phrase(a, keys), S.bladeSpans(keys));
  const taking = t => A.blendPose(kf.takes.braced, kf.takes.crushed, .3 * Math.min(1, Math.max(0, (t - 1) * FPS / 9))), mark = t => ({ x: .35 * Math.min(1, Math.max(0, (t - 1) * FPS / 9)), z: 0 });
  const track = S.keepOn(a, blow, foe, { taking, mark, from: 1, to: 1 + 9 * F, on: 'board' });
  assert.equal(track.length, 10); assert.ok(track.every(k => k.lands), 'the blade left the board');
  // he who strikes has come on with it: between 0.25 and 0.45 m (the board went 0.35 and the man behind it gave)
  const came = track.at(-1).x - track[0].x; assert.ok(came > .25 && came < .45, `through the press the striker's mark travelled ${came.toFixed(2)} m`);
  for (const k of track) { put(a, blow(k.t), { x: k.x, z: k.z, yaw: k.yaw, y: 0 }); put(foe, taking(k.t), { ...mark(k.t), yaw: S.facing(k.x - mark(k.t).x, k.z - mark(k.t).z), y: 0 });
    let past = -Infinity; for (let u = .22; u <= 1.001; u += .02) { const q = foe.props.shield.worldToLocal(a.props.weapon.localToWorld(new THREE.Vector3(0, u, 0))); if (Math.abs(q.x) <= .31 && Math.abs(q.z) <= .47) past = Math.max(past, q.y + .185); }
    assert.ok(Math.abs(past - .015) < .004, `${Math.round((k.t - 1) * FPS)} frames into the press the blade is ${(past * 100).toFixed(1)} cm past the board's face`); }
});

test('auditBlows names a blow that stops in the air, a blade through a board and a man who answers before he is struck', () => {
  const fig = figure({ name: 'striker' }), foe = figure({ name: 'struck' }), bearer = figure({ name: 'bearer', shield: true }), kit = S.swordKit(fig), kf = S.swordKit(foe), kb = S.swordKit(bearer, { shield: true }), AT0 = 1;
  const keys = S.blowKeys(kit.blows.thrust, 30, { from: kit.guard, hold: 8, press: 0 }), perf = S.keepBlade(fig, S.phrase(fig, keys), S.bladeSpans(keys));
  const three = list => list.filter(x => ['no-contact', 'through-guard', 'early-answer'].includes(x.kind));
  // --- a thrust at a man on guard, who throws his head back and his arms out when it reaches him (his trunk stays on the point)
  const st = S.standFor(fig, perf(AT0), foe, { taking: kf.guard });
  const hit = A.addPose(kf.guard, { headPitch: .6, armL: [.9, -.6], armR: [.9, .6] }), reel = (from, to = hit) => t => (t <= from ? kf.guard : A.blendPose(kf.guard, to, Math.min(1, (t - from) * FPS / 2)));
  const scene = (dx, foePose) => t => { put(fig, perf(t), { ...st.attacker, y: 0 }); put(foe, foePose(t), { ...st.target, x: st.target.x + dx, y: 0 }); };
  const ask = (render, blow) => three(S.auditBlows({ render, blows: [{ at: AT0, by: fig, to: foe, kind: 'thrust', name: 'a thrust', hold: 8, ...blow }] }));
  assert.deepEqual(ask(scene(0, reel(AT0))).map(x => x.kind), [], 'a thrust stood 5 cm into him and answered on the contact frame');
  // the same pair with him 40 cm further off (round 01's thrust: 39-60 cm): 40 cm less the 5 it had bitten is 35 cm of air
  let found = ask(scene(.4, reel(AT0)));
  assert.ok(found.length === 1 && found[0].kind === 'no-contact' && Math.abs(found[0].value - .35) < .03, `a thrust 35 cm short: ${JSON.stringify(found.map(x => [x.kind, x.value]))}`);
  // ... 4 cm short is a touch (the limit is 5): he is 9 cm further off than a bite of 5
  assert.deepEqual(ask(scene(.09, reel(AT0))).map(x => x.kind), []);
  // a thrust that is voided is declared unfelt, and is not asked to land
  assert.deepEqual(ask(scene(.4, reel(AT0)), { unfelt: true }).map(x => x.kind), []);
  // he bends back three frames before it reaches him (round 01's bash: his chest 14 cm gone a frame early). The pose library's recoil bends a trunk back
  // 0.42 rad at the hips and 0.22 more at the spine: a head 0.8 m above the hips goes back about 0.8 x sin(0.64) = 0.48 m against them, and all of it
  // between three frames and one frame before the contact (the blend takes two frames)
  found = ask(scene(0, reel(AT0 - 3 * F, A.POSES.recoil)), { hold: 0 });
  assert.ok(found.some(x => x.kind === 'early-answer' && x.value > .35 && x.value < .65), `a man who recoils 3 frames early: ${JSON.stringify(found.map(x => [x.kind, x.value]))}`);
  assert.ok(!ask(scene(0, reel(AT0, A.POSES.recoil)), { hold: 0 }).some(x => x.kind === 'early-answer'), 'a man who recoils on the contact frame is named early');
  // --- the same thrust onto a braced board, declared a press of 6 frames
  const sb = S.standFor(fig, perf(AT0), bearer, { taking: kb.takes.braced, on: 'board' });
  const press = dx => t => { put(fig, perf(t), { ...sb.attacker, y: 0 }); put(bearer, kb.takes.braced, { ...sb.target, x: sb.target.x + dx, y: 0 }); };
  const askB = dx => three(S.auditBlows({ render: press(dx), blows: [{ at: AT0, by: fig, to: bearer, kind: 'press', name: 'a blow on a board', hold: 6 }] }));
  assert.deepEqual(askB(0).map(x => x.kind), [], 'a blade stood 1.5 cm into a board\'s face');
  // the bearer 30 cm nearer (round 01's cut on the board: 45-74 cm): 30 cm and the 1.5 it had is 31.5 cm through
  found = askB(-.3); assert.ok(found.length === 1 && found[0].kind === 'through-guard' && Math.abs(found[0].value - .315) < .03, `a blade 31.5 cm through a board: ${JSON.stringify(found.map(x => [x.kind, x.value]))}`);
  // the bearer 30 cm further (round 01's great blow: 15 cm short): 30 cm less 1.5 is 28.5 cm of air
  found = askB(.3); assert.ok(found.length === 1 && found[0].kind === 'no-contact' && Math.abs(found[0].value - .285) < .03, `a blade 28.5 cm short of a board: ${JSON.stringify(found.map(x => [x.kind, x.value]))}`);
});

test('a struck man has a take for each kind of blow, and none of them is a held backbend', () => {
  const fig = figure(), kit = S.swordKit(fig), bend = pose => { put(fig, pose); const up = fig.head.getWorldPosition(V()).sub(fig.hips.getWorldPosition(V())); return { deg: Math.atan2(Math.hypot(up.x, up.z), up.y) * 180 / Math.PI, fwd: -up.z }; };
  // (the review: one pose, bent back 32-33 degrees, answered a cut, a bash and a thrust; the reference bends 20 for a thrust)
  const t = bend(kit.takes.thrust), b = bend(kit.takes.bash), c = bend(kit.takes.cut), v0 = bend(kit.takes.voided);
  assert.ok(t.fwd > 0 && t.deg > 10 && t.deg < 30, `taking a thrust he is folded ${t.deg.toFixed(0)} degrees ${t.fwd > 0 ? 'forward' : 'back'} (over the point: 20)`);
  assert.ok(b.deg < 15, `bashed, his trunk is ${b.deg.toFixed(0)} degrees off upright (upright: the head goes back, the feet carry him)`);
  assert.ok(c.fwd > 0 && c.deg < 40, `cut, he is turned and down: ${c.deg.toFixed(0)} degrees ${c.fwd > 0 ? 'forward' : 'back'}`);
  assert.ok(v0.fwd > 0, 'voiding a thrust he hollows: the trunk forward over hips that go back');
  // the three are three shapes: the fists are in different places (over 25 cm apart, one pose from another)
  const fists = ['thrust', 'bash', 'cut'].map(k => { put(fig, kit.takes[k]); return fig.handR.getWorldPosition(V()); });
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(fists[i].distanceTo(fists[j]) > .25, `two takes hold the sword hand within ${(fists[i].distanceTo(fists[j]) * 100).toFixed(0)} cm of each other`);
});
