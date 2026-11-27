// The fight as a scene (src/cinema/cineMelee.js, film/guides/FIGHT_SCENES.md): what a viewer would see or name in a
// fight of many. Expected values are worked by hand here or come from the references read at 30 fps
// (outputs/skill-tests/fight-scenes/round-01/REFERENCE.md):
//   an axe's head is what lands, the haft across the way the head travels (PI 39.80-40.17); the arm straight
//   a blow meets what it is for: 5 cm into a body, 1.5 cm past a board's face (SWORD_FIGHT.md rule 4)
//   a man who is thrown down stays down (FR 9:30-11:00: 10 of 10); a hit-stop in one fight freezes nobody else
//   three men come at one from three sides, each seen coming before the last is down (FR 10:07.2-10:09.4)
//   two fights seen together are never in one pose (PI 36.67: 10-12 frames of an exchange apart)
//   what a body breaks stays broken (FIGHT_SCENES.md, "Solid things")
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import * as S from '../src/cinema/cineSwordFight.js';
import * as M from '../src/cinema/cineMelee.js';

const F = 1 / 30, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), GY = 0;
const figure = ({ name = 'fig', hand = 'R', shield = false, axe = false, scale = 1 } = {}) => {
  const f = makeFigure({ name, scale,
    leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, .75, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  const blade = new THREE.Group(), tip = new THREE.Object3D(); tip.position.y = 1; blade.add(tip); f['hand' + hand].add(blade);
  f.props.weapon = blade; f.props.tip = tip;
  if (axe) M.markAxe(f, 1.1);
  if (shield) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(.62, .06, .94), new THREE.MeshBasicMaterial())); g.children[0].position.y = -.155; f['hand' + (hand === 'L' ? 'R' : 'L')].add(g); f.props.shield = g; }
  return f;
};
const pose = (fig, w, t, q = {}) => poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) });
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const put = (fig, p, mark) => { play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, 0, { keepIn: true }); fig.updateMatrixWorld(true); };
const deg = r => r * 180 / Math.PI;
const duo = (o = {}) => { const a = figure({ name: 'qi', shield: true, ...o.a }), b = figure({ name: 'raider', hand: 'L', ...o.b }); return { a, b, ka: S.swordKit(a, { hand: 'R', shield: !!a.props.shield }), kb: b.props.weapon.userData.axe ? M.axeKit(b, { hand: 'L' }) : S.swordKit(b, { hand: 'L', shield: !!b.props.shield }) }; };
const pairOf = (d, script, o = {}) => M.createPair(d.a, d.b, { name: 'p', kits: [d.ka, d.kb], t0: 0, to: 8, start: { a: { x: -1.2, z: 0 }, b: { x: 1.2, z: 0 } }, ground: GY, play, script, ...o });
const renderOf = pr => t => { pr.draw(t); pr.a.updateMatrixWorld(true); pr.b.updateMatrixWorld(true); };

test('an axe lands on a straight arm, edge first: the haft 40 degrees off the arm, the edge forward and down, for either hand', () => {
  for (const hand of ['R', 'L']) {
    const f = figure({ hand, axe: true }), kit = M.axeKit(f, { hand });
    for (const name of ['chop', 'hew']) {
      const b = kit.blows[name];
      put(f, b.wind, { x: 0, z: 0, yaw: 0 }); assert.ok(A.armOf(f, hand).elbow > 60, `${hand} ${name}: the wind-up is on a folded arm (${A.armOf(f, hand).elbow.toFixed(0)})`);
      put(f, b.hit, { x: 0, z: 0, yaw: 0 }); assert.ok(A.armOf(f, hand).elbow < 15, `${hand} ${name}: the arm is straight at the contact (${A.armOf(f, hand).elbow.toFixed(0)})`);
      const q = f.props.weapon.getWorldQuaternion(new THREE.Quaternion()), haft = V(0, 1, 0).applyQuaternion(q), edge = V(0, 0, 1).applyQuaternion(q);
      // a figure at yaw 0 faces -z; the chop's haft is written [0, .5, .87] (30 degrees above level, forward) and its edge is then square to it: [0, -.87, .5] (down and forward)
      if (name === 'chop') { assert.ok(Math.abs(haft.y - .5) < .03 && Math.abs(haft.z + .87) < .03, `${hand} chop: the haft points forward and 30 degrees up (${haft.toArray().map(x => x.toFixed(2))})`); assert.ok(Math.abs(edge.y + .87) < .03 && Math.abs(edge.z + .5) < .03, `${hand} chop: the edge faces down and forward (${edge.toArray().map(x => x.toFixed(2))})`); }
      else { assert.ok(Math.abs(haft.y) < .1, 'a hew is level'); assert.ok(edge.z < -.4 && Math.abs(edge.y) < .1, `${hand} hew: the edge faces forward, level (${edge.toArray().map(x => x.toFixed(2))})`); assert.ok(edge.x * (hand === 'R' ? 1 : -1) < -.7, `${hand} hew: and across, toward the other side of the body`); }
      // the arm of the chop is written [0, -.2, 1]: 11.3 degrees below level; the haft 30 above: 41 degrees between them
      if (name === 'chop') { const m = A.armOf(f, hand), fore = m.fist.clone().sub(m.shoulder).normalize(); assert.ok(Math.abs(deg(fore.angleTo(haft)) - 41.3) < 4, `the haft is ${deg(fore.angleTo(haft)).toFixed(0)} degrees off the arm (41)`); }
    }
  }
});

test('an axe is the right way round in either hand: the edge down and away from the holder in the guard, forward at the top of the raise, never up and back at his own head', () => {
  // The user's frame (2026-11-27, another test): the handle in the fist, the head the far end, but turned about the haft so the edge faced up and back at the holder's face.
  // A figure at yaw 0 faces -z. In the prop's own frame the haft is +Y and the edge +Z (markAxe: userData.edge, a unit vector).
  for (const hand of ['R', 'L']) {
    const f = figure({ hand, axe: true }), kit = M.axeKit(f, { hand }), w = f.props.weapon;
    assert.deepEqual(w.userData.edge, [0, 0, 1], 'the prop says which way its edge faces');
    const way = () => { f.updateMatrixWorld(true); const q = w.getWorldQuaternion(new THREE.Quaternion()), edge = V(0, 0, 1).applyQuaternion(q), head = f.props.head.getWorldPosition(V()), own = f.head.getWorldPosition(V()); own.y += .25; return { edge, self: edge.dot(own.sub(head).normalize()), haft: V(0, 1, 0).applyQuaternion(q) }; };
    for (const name of ['guard', 'low']) { put(f, kit[name], { x: 0, z: 0, yaw: 0 }); const r = way();
      assert.ok(r.edge.y < -.5, `${hand} ${name}: the edge looks down (${r.edge.toArray().map(x => x.toFixed(2))})`); assert.ok(r.self < .3, `${hand} ${name}: and not at his own head (${r.self.toFixed(2)})`); assert.ok(r.haft.z < -.5, `${hand} ${name}: the head is the far end, forward of the fist (${r.haft.toArray().map(x => x.toFixed(2))})`); }
    for (const [name, p] of [['high', kit.high], ['upright', kit.upright], ['the chop\'s wind-up', kit.blows.chop.wind], ['the hew\'s wind-up', kit.blows.hew.wind]]) { put(f, p, { x: 0, z: 0, yaw: 0 }); const r = way();
      assert.ok(!(r.edge.y > .3 && r.edge.z > .3), `${hand} ${name}: the edge is not up and back (${r.edge.toArray().map(x => x.toFixed(2))})`); assert.ok(r.self < .5, `${hand} ${name}: the edge does not look at his own head (${r.self.toFixed(2)})`); }
    put(f, kit.blows.chop.wind, { x: 0, z: 0, yaw: 0 }); assert.ok(way().edge.z < -.3, `${hand}: at the top of a chop the edge looks forward, at what it will strike`);
  }
});

test('headContact, bladeGap and handContact measure what a hand calculation gives', () => {
  // a chest as one box 0.4 x 0.6 x 0.2 centred at (0, 1, 0); an edge that is one point
  const chest = new THREE.Object3D(); chest.position.set(0, 1, 0); chest.updateMatrixWorld(true);
  const target = { userData: { body: [{ name: 'chest', part: chest, half: [.2, .3, .1], cy: 0 }] }, props: {} };
  const axe = at => { const w = new THREE.Group(); w.position.set(...at); w.userData.edgeLine = [[0, 0, 0], [0, 0, 0]]; w.updateMatrixWorld(true); const tip = new THREE.Object3D(); w.add(tip); return { props: { weapon: w, tip } }; };
  assert.ok(Math.abs(M.headContact(axe([0, 1, -.07]), target).depth - .03) < 1e-6, '3 cm inside the front face');
  assert.ok(Math.abs(M.headContact(axe([0, 1, -.25]), target).depth + .15) < 1e-6, '15 cm short of it');
  assert.ok(Math.abs(M.headContact(axe([.5, 1.5, 0]), target).depth + Math.hypot(.3, .2)) < 1e-6, 'off a corner: the distance to the corner');
  // a board 0.6 x 0.9 whose outer face is 0.2 m along the grip's -Y
  const sh = new THREE.Group(); sh.userData.board = { half: [.3, .45], face: -.2 }; sh.updateMatrixWorld(true); target.props.shield = sh;
  assert.ok(Math.abs(M.headContact(axe([0, -.18, 0]), target, { on: 'board' }).depth - .02) < 1e-6, '2 cm past the face, inside the outline');
  assert.ok(Math.abs(M.headContact(axe([.4, -.2, 0]), target, { on: 'board' }).depth + .1) < 1e-6, '10 cm beside the board');
  // two blades of one metre: one up the y axis from the origin, one along +z through (0.04, 0.5, 0): 4 cm apart, half way up each
  const sword = (at, rot) => { const w = new THREE.Group(); w.position.set(...at); w.rotation.set(...rot); const tip = new THREE.Object3D(); tip.position.y = 1; w.add(tip); w.updateMatrixWorld(true); return { props: { weapon: w, tip } }; };
  const g = M.bladeGap(sword([0, 0, 0], [0, 0, 0]), sword([.04, .5, -.5], [Math.PI / 2, 0, 0]));
  assert.ok(Math.abs(g.gap - .04) < 1e-6 && Math.abs(g.ua - .5) < 1e-6 && Math.abs(g.ub - .5) < 1e-6, `gap ${g.gap}, at ${g.ua} and ${g.ub}`);
  // a fist (a ball of 10 cm) 4 cm in front of the chest's front face: 6 cm into it
  const hand = new THREE.Object3D(); hand.position.set(0, 1, -.14); hand.updateMatrixWorld(true);
  assert.ok(Math.abs(M.handContact({ handL: hand }, target, 'L').depth - .06) < 1e-6);
});

test('stand() puts a pair where the blow bites what was asked, in a few dozen poses: a blade, an axe, a board, a hand', () => {
  const d = duo({ b: { axe: true } }), sw = duo();
  const place = (fig, p, mark) => put(fig, p, mark);
  const cases = [
    ['a thrust into him', sw.a, sw.ka.blows.thrust, sw.b, sw.kb.guard, { tool: 'blade' }, .05, () => S.contact(sw.a, sw.b, { parts: M.BODY_PARTS, hands: false }).depth],
    ['a cut onto his board', sw.b, { ...sw.kb.blows.cut, through: null }, sw.a, sw.ka.takes.braced, { tool: 'blade', on: 'board' }, .015, () => S.contact(sw.b, sw.a, { on: 'board' }).depth],
    ['an axe into him', d.b, d.kb.blows.chop, d.a, d.ka.guard, { tool: 'head' }, .05, () => M.headContact(d.b, d.a, { parts: M.BODY_PARTS }).depth],
    ['an axe onto a board turned up to it', d.b, d.kb.aimed('chop', [0, .5, 1], [0, .5, .87]), d.a, S.aimBoard(d.a, d.ka.takes.high, { normal: [0, .7, .7], up: [0, .7, -.7] }), { tool: 'head', on: 'board' }, .015, () => M.headContact(d.b, d.a, { on: 'board' }).depth],
    ['a bash', sw.a, sw.ka.blows.bash, sw.b, sw.kb.guard, { tool: 'board', aim: false }, 0, () => S.contact(sw.a, sw.b, { with: 'board' }).depth],
  ];
  for (const [name, att, blow, tgt, taking, o, want, measure] of cases) {
    const st = M.stand(att, blow, tgt, taking, { ...o, place, mark: { x: 2, z: 1 }, line: [1, 0] });
    assert.ok(st.lands, `${name}: it lands`);
    assert.ok(st.poses < 70, `${name}: found in ${st.poses} poses (cineSwordFight.standFor: over a thousand)`);
    put(att, blow.hit ?? blow, st.attacker); put(tgt, taking, st.target);
    assert.ok(Math.abs(measure() - want) < .004, `${name}: ${(measure() * 100).toFixed(1)} cm (asked ${want * 100})`);
    assert.ok(Math.abs(st.target.x - 2) < 1e-9 && Math.abs(st.target.z - 1) < 1e-9, 'the one who stays is on his mark');
  }
  // a blow that passes over him lands at no distance: the stand says so
  const high = M.stand(sw.a, sw.ka.aimed('cut', [0, 3, 1]), sw.b, sw.kb.guard, { place, mark: { x: 0, z: 0 } });
  assert.equal(high.lands, false);
});

test('a pair as an object: its contacts land as played, each man has a named state, and it knows its next contact', () => {
  const d = duo({ b: { axe: true } });
  const pr = pairOf(d, [
    { f: 40, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10 },
    { f: 75, by: 'a', blow: 'bash', take: 'stagger' },
    { f: 92, by: 'a', blow: 'thrust', take: 'fold', hold: 10 },
    { f: 170, by: 'b', blow: 'hew', take: 'stagger' },
    { f: 215, by: 'a', blow: 'cut', take: 'down', stop: 2 * F },
  ]);
  assert.deepEqual(pr.problems, []);
  // what a paused frame may show (SWORD_FIGHT.md rule 4): 0-3 cm past a board's face, a board's face on him (within 2 cm), 1-8 cm into a body
  const render = renderOf(pr), may = [[0, .03], [-.02, .02], [.01, .08], [.01, .08], [.01, .08]];
  pr.contacts.forEach((c, i) => assert.ok(c.depth >= may[i][0] && c.depth <= may[i][1], `${c.name}: ${(c.depth * 100).toFixed(1)} cm as played (may be ${may[i].map(x => x * 100).join(' to ')})`));
  // the thrust is in him on every frame of its hold (0-9 cm), and the axe is on the board through its press (within the 5 cm either way a viewer would not name: the audit's own limit; the pair follows the hold at four of its frames, not every one)
  for (let n = 0; n <= 10; n++) { render((92 + n) * F); const c = S.contact(d.a, d.b, { parts: M.BODY_PARTS, hands: false }).depth; assert.ok(c > 0 && c < .09, `the thrust, ${n} frames into its hold: ${(c * 100).toFixed(1)} cm`); }
  for (let n = 0; n <= 10; n += 2) { render((40 + n) * F); const c = M.headContact(d.b, d.a, { on: 'board' }); assert.ok(c.depth > -.05 && c.depth < .05, `the axe on the board, ${n} frames in: ${(c.depth * 100).toFixed(1)} cm`); }
  // states, by the frames of the script: the thrust's wind-up begins 8 frames before its contact (wind 4, top 1, strike 3: BLOW_FRAMES), its strike 3 before
  assert.equal(pr.state('a', 86 * F), 'winding'); assert.equal(pr.state('a', 90 * F), 'striking'); assert.equal(pr.state('a', 97 * F), 'holding');
  // the man run through is staggered from the contact for the hold (10) and the fold's 44 frames: until frame 146
  assert.equal(pr.state('b', 93 * F), 'staggered'); assert.equal(pr.state('b', 140 * F), 'staggered'); assert.equal(pr.state('b', 150 * F), 'standing');
  assert.equal(pr.free('b', 140 * F), false); assert.equal(pr.free('b', 150 * F), true);
  assert.equal(pr.next(3).f, 92); assert.equal(pr.next(93 * F).f, 170); assert.equal(pr.next(7.5), null);
  // the man cut down is down for good: half a second, a second and three seconds later his head is under 0.6 m
  for (const t of [215 * F + .5, 215 * F + 1, 215 * F + 3]) { assert.equal(pr.state('b', t), 'down'); render(t); assert.ok(d.b.head.getWorldPosition(V()).y < .6, `down at ${t.toFixed(2)} s`); }
  // ... and he was thrown the way the blow went (+x), about 2.2 m and a slide
  assert.ok(pr.where(8).b.x - pr.where(215 * F).b.x > 2.2);
});

test('a hit-stop on one pair freezes nobody else: each pair has its own clock', () => {
  const d1 = duo(), d2 = duo();
  const p1 = pairOf(d1, [{ f: 30, by: 'a', blow: 'cut', take: 'stagger', stop: 3 * F }]);
  const p2 = M.createPair(d2.a, d2.b, { name: 'q', kits: [d2.ka, d2.kb], t0: 0, to: 8, start: { a: { x: 6, z: 0 }, b: { x: 8.4, z: 0 } }, ground: GY, play, script: [{ f: 34, by: 'b', blow: 'cut', take: 'stagger' }] });
  // three frames of stop from 1.0 s: at 1.0 + 2 frames the first pair's time is still 1.0; the second pair's runs on
  assert.ok(Math.abs(p1.clock(1 + 2 * F) - 1) < 1e-9); assert.ok(Math.abs(p2.clock(1 + 2 * F) - (1 + 2 * F)) < 1e-9);
  const hand = (pr, fig, t) => { renderOf(pr)(t); return fig.handL.getWorldPosition(V()); };
  assert.ok(hand(p1, d1.a, 1).distanceTo(hand(p1, d1.a, 1 + 2 * F)) < 1e-6, 'the first pair holds the contact frame');
  assert.ok(hand(p2, d2.b, 1).distanceTo(hand(p2, d2.b, 1 + 2 * F)) > .1, 'the second pair is inside its own strike, moving');
});

test('a fighter is handed from one opponent to the next where and when the first leaves him; otherwise the melee says so', () => {
  const d = duo(), c = figure({ name: 'third', hand: 'L' }), kc = S.swordKit(c, { hand: 'L' });
  const first = pairOf(d, [{ f: 40, by: 'a', blow: 'cut', take: 'down' }]);
  const l = M.leave(first, d.a);
  // his cut lands on frame 40, is held 8 (BLOW_FRAMES.cut) and he is free 6 frames after a man is down: frame 54
  assert.equal(l.f, 54);
  const second = (t0, at) => M.createPair(d.a, c, { name: 'second', kits: [d.ka, kc], t0, to: 8, start: { a: at, b: { x: at.x - 2.3, z: at.z + .4 } }, ground: GY, play, script: [{ f: 30, by: 'b', blow: 'thrust', take: 'void' }] });
  const ok = M.createMelee({ pairs: [first, second(l.t, { x: l.x, z: l.z })] });
  assert.deepEqual(ok.problems, []);
  assert.equal(ok.owner(d.a, l.t - F), first); assert.equal(ok.owner(d.a, l.t + F).name, 'second');
  assert.equal(ok.state(d.b, 7), 'down'); assert.equal(ok.downs.length, 1);
  const early = M.createMelee({ pairs: [first, second(43 * F, { x: l.x, z: l.z })] });
  assert.ok(early.problems.some(p => /while he is holding/.test(p)), early.problems.join(' | '));
  const far = M.createMelee({ pairs: [first, second(l.t, { x: l.x + 1, z: l.z })] });
  assert.ok(far.problems.some(p => /1\.00 m from where/.test(p)), far.problems.join(' | '));
  // the fallen man cannot be handed on
  const risen = M.createMelee({ pairs: [first, M.createPair(d.b, c, { name: 'again', kits: [d.kb, kc], t0: 5, to: 8, start: { a: { x: 6, z: 0 }, b: { x: 8.3, z: 0 } }, ground: GY, play, script: [] })] });
  assert.ok(risen.problems.some(p => /is down from 1\.33 s and is handed to again/.test(p)), risen.problems.join(' | '));
});

test('one against three: they come from three sides, each is in the frame before the last is down, each is ended, the one in the middle is never moved by a cut', () => {
  const hero = figure({ name: 'hero', shield: true }), foes = ['one', 'two', 'three'].map((n, i) => figure({ name: n, hand: i ? 'R' : 'L' }));
  const kits = { hero: S.swordKit(hero, { hand: 'R', shield: true }), foes: foes.map((f, i) => S.swordKit(f, { hand: i ? 'R' : 'L' })) };
  const route = keys => t => { const [a, b] = [keys[0], keys.at(-1)], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, yaw: 0, phase: 0, stride: k < 1 ? .5 : 0 }; };
  const g = M.gauntlet(hero, foes, { kits, t0: 0, to: 8, at: { x: 0, z: 0 }, play, route, ground: GY, entries: [
    { foe: 0, from: [7, 0], arrive: 20, script: [{ f: 40, by: 'hero', blow: 'cut', take: 'down' }] },
    { foe: 1, from: [-6, -3], arrive: 76, script: [{ f: 14, by: 'foe', blow: 'thrust', take: 'void' }, { f: 44, by: 'hero', blow: 'bash', take: 'down', throw: { dist: 1.5 } }] },
    { foe: 2, from: [0, 7], arrive: 136, script: [{ f: 44, by: 'hero', blow: 'thrust', take: 'down', hold: 10, throw: { dist: 1 } }] },
  ] });
  assert.deepEqual(g.problems, []);
  const melee = M.createMelee({ pairs: g.pairs, loose: g.loose, gait: pose });
  assert.deepEqual(melee.problems, []);
  assert.equal(g.pairs.length, 3); assert.equal(melee.downs.length, 3);
  // three sides: the ways they come from are over 80 degrees apart, seen from where he stands
  const dirs = g.pairs.map(p => { const w = p.where(p.t0); return Math.atan2(w.b.z - w.a.z, w.b.x - w.a.x); }); // (where each stands when his fight begins, seen from the man in the middle)
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { let a = Math.abs(dirs[i] - dirs[j]); a = Math.min(a, 2 * Math.PI - a); assert.ok(deg(a) > 80); }
  // nobody waits: the second is already running when the first is struck, the third when the second is struck
  const struck = melee.contacts.filter(c => c.take === 'down').map(c => c.t);
  assert.ok(g.loose[1].start < struck[0] && g.loose[2].start < struck[1], `runs start ${g.loose.map(l => l.start.toFixed(2))}, men struck at ${struck.map(t => t.toFixed(2))}`);
  // ... and each runs in from where he was said to come from: 4 m and more of ground covered at a run
  g.loose.forEach((l, i) => { const a = l.walk(l.start), b = l.walk(l.arrive); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 3.5, `foe ${i + 1} runs ${Math.hypot(a.x - b.x, a.z - b.z).toFixed(1)} m`); });
  // the hero is one man in one place through every handover (under 15 cm between what one pair leaves and the next takes)
  for (let i = 1; i < 3; i++) { const t = g.pairs[i].t0, a = g.pairs[i - 1].where(t).a, b = g.pairs[i].where(t).a; assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < .15); }
  for (const f of foes) assert.equal(melee.state(f, 7.9), 'down');
});

test('a baked pair is the pair: the same matrices, read back; copies at their own frames; two in one pose are named', () => {
  const d = duo();
  const loop = M.createPair(d.a, d.b, { name: 'loop', kits: [d.ka, d.kb], t0: 0, to: 120 * F, start: { a: { x: -1.2, z: 0 }, b: { x: 1.2, z: 0 } }, ground: GY, play, script: [{ f: 30, by: 'a', blow: 'thrust', take: 'void' }, { f: 70, by: 'b', blow: 'cut', take: 'stagger', push: .5 }, { f: 118, home: true, over: 20 }] });
  const bake = M.bakePair(loop, { from: 0, to: 120 * F });
  assert.equal(bake.n, 120); assert.ok(bake.names.includes('hips') && bake.names.includes('foreR') && bake.names.includes('handL'));
  const W = 1 + bake.names.length, m = new THREE.Matrix4();
  for (const i of [0, 30, 71, 119]) { renderOf(loop)(i * F); const j = bake.names.indexOf('foreR'); m.fromArray(bake.a, (i * W + 1 + j) * 16); for (let k = 0; k < 16; k++) assert.ok(Math.abs(m.elements[k] - d.a.foreR.matrixWorld.elements[k]) < 1e-5, `frame ${i}, forearm, element ${k}`); }
  // a loop ends where it began: both back on their marks (within 5 cm)
  assert.ok(Math.hypot(bake.marks[119][0] + 1.2, bake.marks[119][1]) < .05 && Math.hypot(bake.marks[119][2] - 1.2, bake.marks[119][3]) < .05);
  const drawn = {}, crowd = k => ({ draw(list) { drawn[k] = list.map(e => new THREE.Vector3().setFromMatrixPosition(e.root)); } });
  const slots = [{ bake, at: [10, 5], yaw: 0, phase: 0, a: 'qi', b: 'raider' }, { bake, at: [20, 5], yaw: Math.PI / 2, phase: 40, a: 'qi', b: 'raider' }, { bake, at: [30, 5], yaw: 0, phase: 2, a: 'qi', b: 'raider', from: 2 }];
  const back = M.createBackdrop({ slots, crowds: { qi: crowd('qi'), raider: crowd('raider') } });
  back.draw(1); assert.equal(drawn.qi.length, 2, 'the third pair is not there yet');
  // the first copy's Qi man at 1 s (frame 30 of the loop) is where the pair's was, moved 10 m along x and 5 along z
  renderOf(loop)(1); assert.ok(Math.abs(drawn.qi[0].x - (d.a.position.x + 10)) < 1e-4 && Math.abs(drawn.qi[0].z - (d.a.position.z + 5)) < 1e-4);
  assert.equal(back.frameOf(slots[1], 1), 70); assert.equal(back.frameOf(slots[0], 5), 30, 'frame 150 of a loop of 120');
  const f1 = back.figures(1).filter(f => f.slot === 1); // turned a quarter turn: what was along x is along -z
  assert.ok(Math.abs(f1[0].x - (20 + bake.marks[70][1])) < 1e-6 && Math.abs(f1[0].z - (5 - bake.marks[70][0])) < 1e-6);
  const found = M.auditMelee({ render: () => {}, backdrop: back, from: 0, to: 4 });
  assert.deepEqual(found.map(f => [f.kind, f.who, f.value]), [['same-pose', 'background pairs 1 and 3', 2]], 'two frames apart is one pose; forty is not');
});

test('what a body breaks is broken on that frame and stays broken: a fence', () => {
  const pieces = M.fencePieces({ from: [0, -4], to: [0, 4], ground: 3 });
  assert.equal(pieces.length, 9 + 16, '9 posts a metre apart and two rails between each two');
  const fence = M.createBreakable(null, { pieces, breakAt: 2, hit: [0, 3.8, 0], dir: [1, 0], radius: 1.3, ground: 3, seed: 4 });
  assert.equal(fence.solid(1.99).length, 25); assert.equal(fence.broken(1.99), false);
  const thrown = fence.pieces.map((r, i) => (r.thrown ? i : -1)).filter(i => i >= 0);
  assert.ok(thrown.length >= 5 && thrown.length <= 9, `${thrown.length} pieces within 1.3 m of where he went through`);
  assert.equal(fence.solid(2).length, 25 - thrown.length, 'they stand no more from the frame it breaks');
  for (const i of thrown) {
    const r = fence.pieces[i], dt = 1 / 60, t = 2 + r.tl / 2, y = k => fence.at(i, t + k * dt).pos[1];
    assert.ok(Math.abs(y(1) - 2 * y(0) + y(-1) + 9.8 * dt * dt) < 1e-6, 'in the air it falls as things fall (9.8 m/s2)');
    assert.ok(fence.at(i, 2 + r.tl / 2).pos[0] > r.at.x, 'thrown the way the body went');
    const lie = fence.at(i, 2 + r.tl + .5), later = fence.at(i, 60);
    assert.ok(lie.lying && Math.abs(lie.pos[1] - (3 + Math.min(...r.p.size) / 2 + .01)) < 1e-6, 'it lies on the ground on its long side');
    assert.deepEqual(lie.pos, later.pos, 'and is where it lay a minute later');
  }
  const stand = fence.pieces.findIndex(r => !r.thrown); assert.deepEqual(fence.at(stand, 60).pos, fence.pieces[stand].at.toArray(), 'the rest of the fence never moves');
  assert.deepEqual(fence.events.map(e => e.t), [2]);
});

test('auditMelee names what a viewer would: an axe that pokes, a blow in the air, an idle fighter, a man inside a man, a man who is up again, a dead relay', () => {
  const kinds = f => [...new Set(f.map(x => x.kind))].sort();
  const clean = (() => { const d = duo({ b: { axe: true } }), pr = pairOf(d, [{ f: 40, by: 'b', blow: 'chop', take: 'stagger' }, { f: 92, by: 'a', blow: 'thrust', take: 'void' }, { f: 142, by: 'b', blow: 'hew', take: 'stagger' }]); return M.auditMelee({ render: renderOf(pr), melee: M.createMelee({ pairs: [pr] }), from: 0, to: 6 }); })();
  assert.deepEqual(kinds(clean).filter(k => ['poke', 'no-contact', 'idle', 'waiting', 'overlap', 'risen', 'dead-relay', 'handover', 'bent-arm'].includes(k)), [], clean.map(f => f.why).join(' | '));
  { // an axe swung like a sword's cut: the haft on the arm's line, toward the man
    const d = duo({ b: { axe: true } }); d.kb.blows.chop = { ...d.kb.blows.chop, hit: S.armed(d.b, d.kb.blows.chop.hit, { side: 'L', toward: [0, -.05, 1], extend: 1, blade: 'arm', flat: [1, 0, 0] }), through: null };
    const pr = pairOf(d, [{ f: 40, by: 'b', blow: 'chop', take: 'stagger', tool: 'blade' }]), f = M.auditMelee({ render: renderOf(pr), melee: M.createMelee({ pairs: [pr] }), from: 0, to: 3 });
    assert.ok(f.some(x => x.kind === 'poke' && x.value < 20), f.map(x => x.why).join(' | '));
  }
  assert.ok(!clean.some(x => x.kind === 'back-first'), clean.filter(x => x.kind === 'back-first').map(f => f.why).join(' | '));
  { // an axe the wrong way round in the hand: the same chop written with the head turned half round its haft (the broad face to the other side), so the back of the head arrives first
    const d = duo({ b: { axe: true } }), c = d.kb.blows.chop;
    d.kb.blows.chop = { ...c, hit: S.armed(d.b, c.hit, { side: 'L', toward: [0, -.2, 1], extend: 1, blade: [0, .5, .87], flat: [1, 0, 0] }), through: null };
    put(d.b, d.kb.blows.chop.hit, { x: 0, z: 0, yaw: 0 }); assert.ok(V(0, 0, 1).applyQuaternion(d.b.props.weapon.getWorldQuaternion(new THREE.Quaternion())).y > .5, 'the mutant is what it says: at the contact its edge looks up, away from what it strikes');
    const pr = pairOf(d, [{ f: 40, by: 'b', blow: 'chop', take: 'stagger' }]), f = M.auditMelee({ render: renderOf(pr), melee: M.createMelee({ pairs: [pr] }), from: 0, to: 3 });
    assert.ok(f.some(x => x.kind === 'back-first' && x.value < 0), 'a chop that lands back first is named: ' + f.map(x => x.kind + ' ' + x.why).join(' | '));
  }
  { // a chop declared to land that is stood 30 cm short
    const d = duo({ b: { axe: true } }), pr = pairOf(d, [{ f: 40, by: 'b', blow: 'chop', take: 'stagger', bite: -.3 }]), f = M.auditMelee({ render: renderOf(pr), melee: M.createMelee({ pairs: [pr] }), from: 0, to: 3 });
    const nc = f.find(x => x.kind === 'no-contact'); assert.ok(nc && Math.abs(nc.value - .3) < .03, f.map(x => x.why).join(' | '));
  }
  { // fighters who wait in a pose between two blows 3 s apart
    const d = duo(), pr = pairOf(d, [{ f: 30, by: 'a', blow: 'thrust', take: 'void' }, { f: 150, by: 'a', blow: 'thrust', take: 'void' }], { idle: false, breath: 0, rests: { a: d.ka.low, b: d.kb.low } });
    const f = M.auditMelee({ render: renderOf(pr), melee: M.createMelee({ pairs: [pr] }), from: 0, to: 6 });
    assert.ok(f.filter(x => x.kind === 'idle').length >= 1, 'a frozen fighter is named');
    // ... and the fight itself: 120 frames (4 s) between its two contacts, where the references have something every 1.2-1.8 s
    assert.deepEqual(f.filter(x => x.kind === 'waiting').map(x => x.value), [120]);
  }
  { // two fights laid on one spot
    const d1 = duo(), d2 = duo(), p1 = pairOf(d1, [{ f: 60, by: 'a', blow: 'thrust', take: 'void' }]);
    const p2 = M.createPair(d2.a, d2.b, { name: 'q', kits: [d2.ka, d2.kb], t0: 0, to: 8, start: { a: { x: -1.0, z: .2 }, b: { x: 1.4, z: 2.5 } }, ground: GY, play, script: [] });
    const melee = M.createMelee({ pairs: [p1, p2] }), f = M.auditMelee({ render: t => { melee.draw(t); for (const g of melee.fighters) g.updateMatrixWorld(true); }, melee, from: 0, to: 1 });
    assert.ok(f.some(x => x.kind === 'overlap' && x.value < .5), f.map(x => x.why).join(' | '));
  }
  { // a man thrown down at 1.33 s who is in another fight at 5 s
    const d = duo(), c = figure({ name: 'third', hand: 'L' }), kc = S.swordKit(c, { hand: 'L' });
    const first = pairOf(d, [{ f: 40, by: 'a', blow: 'cut', take: 'down' }]), again = M.createPair(d.b, c, { name: 'again', kits: [d.kb, kc], t0: 5, to: 8, start: { a: { x: 6, z: 0 }, b: { x: 8.3, z: 0 } }, ground: GY, play, script: [] });
    const melee = M.createMelee({ pairs: [first, again] }), f = M.auditMelee({ render: t => { melee.draw(t); for (const g of melee.fighters) g.updateMatrixWorld(true); }, melee, from: 0, to: 6 });
    assert.ok(f.some(x => x.kind === 'risen' && x.who === 'raider' && x.at >= 5), f.map(x => x.why).join(' | ')); assert.ok(f.some(x => x.kind === 'handover'));
  }
  { // a relay to a fight whose next blow is over a second away, and one to a fight 8 frames from its contact
    const d1 = duo(), d2 = duo(), p1 = pairOf(d1, [{ f: 30, by: 'a', blow: 'cut', take: 'stagger' }]);
    const p2 = M.createPair(d2.a, d2.b, { name: 'q', kits: [d2.ka, d2.kb], t0: 0, to: 8, start: { a: { x: 6, z: 0 }, b: { x: 8.4, z: 0 } }, ground: GY, play, script: [{ f: 40, by: 'b', blow: 'cut', take: 'stagger' }, { f: 120, by: 'a', blow: 'cut', take: 'stagger' }] });
    const melee = M.createMelee({ pairs: [p1, p2] }), render = t => { melee.draw(t); for (const g of melee.fighters) g.updateMatrixWorld(true); };
    const good = M.relay(melee, [{ at: 32 * F, from: 'p', to: 'q', by: 'cut' }]), dead = M.relay(melee, [{ at: 70 * F, from: 'p', to: 'q', by: 'cut' }]);
    assert.deepEqual([good[0].since, good[0].until, good[0].ok], [2, 8, true]); assert.deepEqual([dead[0].until, dead[0].ok], [50, false]);
    assert.deepEqual(kinds(M.auditMelee({ render, melee, relays: good, from: 0, to: 0 })).filter(k => k === 'dead-relay'), []);
    // ... named for the 50 frames to its next contact (the limit: 15), not only for hands that are not moving
    assert.deepEqual(M.auditMelee({ render, melee, relays: dead, from: 0, to: 0 }).filter(x => x.kind === 'dead-relay').map(x => x.value), [50]);
  }
});

test('the skill test\'s own fights, played on plain figures: every contact lands, nobody is handed on wrongly, every relay lands on action, and the audit names nothing', async () => {
  const { createFightScenes } = await import('../src/cinema/skillTests/fightScenesMoves.js');
  const { FIGHT_SCENES_STORY: story, T: AT } = await import('../src/cinema/skillTests/fightScenesStory.js');
  const G = 3, pose3 = (fig, w, t, q = {}) => poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? G, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) });
  const cast = { qc: figure({ name: 'captain', shield: true }), qs: figure({ name: 'swordsman' }), rl: figure({ name: 'lefty', hand: 'L' }), rr: figure({ name: 'raider2' }), r5: figure({ name: 'raider3' }),
    ra: figure({ name: 'axeman', hand: 'L', axe: true }), rs: figure({ name: 'shieldman', shield: true }), tq: figure({ name: 'qi soldier', shield: true }), tr: figure({ name: 'raider with an axe', hand: 'L', axe: true }) };
  const MV = createFightScenes(cast, { GY: G, pose: pose3 });
  assert.deepEqual(MV.problems, []);
  // the story's acts are the film's: five labels that do not overlap, 37.6 s
  assert.equal(story.labels.length, 5); assert.ok(Math.abs(story.duration - AT.end) < 1e-9);
  // what a paused frame may show of each declared contact (SWORD_FIGHT.md rule 4), heroes and background alike
  const all = [...MV.melee.contacts, ...MV.pairs.east.contacts, ...MV.pairs.loopA.contacts, ...MV.pairs.loopB.contacts];
  assert.ok(all.length >= 40, `${all.length} declared blows`);
  for (const c of all) {
    const [lo, hi] = c.take === 'parry' ? [-.05, .01] : c.take === 'void' ? [-.24, -.16] : c.on === 'board' ? [0, .03] : c.tool === 'board' || c.tool === 'hand' ? [-.015, .02] : [.01, .08];
    assert.ok(c.depth >= lo && c.depth <= hi, `${c.name} at ${c.t.toFixed(2)} s: ${(c.depth * 100).toFixed(1)} cm (may be ${lo * 100} to ${hi * 100})`);
  }
  // nobody who is thrown down fights again: five of the full figures are down by the end (three in Act II, the axe man through the fence, the shield man), each for good
  assert.equal(MV.melee.downs.length, 5); for (const d of MV.melee.downs) assert.equal(MV.melee.state(d.who, story.duration - .1), 'down');
  for (const r of MV.relays) assert.ok(r.until !== null && r.until <= 15 + (r.by === 'whip' ? 6 : 0), `the relay at ${r.at.toFixed(2)} s (${r.by}) lands ${r.until} frames before the next contact`);
  // the fights behind: ten copies and more in every act, no two copies of a loop within 18 frames of each other
  const back = MV.backdrop({});
  for (const t of [1, 12, 18, 25, 33]) assert.ok(back.figures(t).length >= 16, `${back.figures(t).length} copies fighting at ${t} s`);
  const puppets = [cast.tq, cast.tr];
  const render = t => { MV.direct(t); for (const p of puppets) p.visible = t < AT.three; if (t < AT.three) MV.pairs.east.draw(t); for (const f of [...MV.heroes, ...puppets]) if (f.visible !== false) f.updateMatrixWorld(true); };
  const found = M.auditMelee({ render, melee: MV.melee, backdrop: back, relays: MV.relays, from: 0, to: story.duration - F, limits: { samePose: 18 } });
  assert.deepEqual(found.map(f => `${f.kind}: ${f.why}`), []);
});
