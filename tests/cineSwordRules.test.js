// What swords do (src/cinema/cineSwordFight.js, round 03; film/guides/SWORD_FIGHT.md "What a blow does" and "A cut is
// not a point"). The expected behaviour is the user's, word for word, 2026-11-27:
//   "it make sense if a strong hit on the shield with weapon knock the person fly away ..., but it doesn't make sense
//    that a sword hit a person and still knock the person fly away. There is too many thrust in sword fight ... If a
//    thrust actually hit a person, the person should be down instead of keep fighting. Using a thrust to hit a shield
//    also doesn't make sense. In a sword fight it is much more common to swing a sword and hit a shield or enemy's
//    sword blocking the swing, rather than using thrust."  "For a regular soldier, this person should be down and not
//    fighting any more. Fighting can only continue if the figure is a hero in the story"
// and the numbers are a critic's reading of two reference fights at 30 fps (outputs/skill-tests/sword-fight/round-03/
// critic/REFERENCE-STUDY.md section 6.2 F0, eleven cuts on native frames; REVIEW.md sections 2.1 and 2.2):
//   a cut meets with the middle third of its blade (0.25-0.7), the point 0.3-0.6 of a blade beyond; it arrives edge-first
//   after a sweep of 45-150 degrees in the two frames before; on a body it goes on 90-180 degrees
//   49 swings to 3 thrusts (6%); 0 of 6 men a blade reached were in the air; 4 of 4 regulars went down where they stood
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import * as S from '../src/cinema/cineSwordFight.js';

const FPS = 30, F = 1 / FPS, V = () => new THREE.Vector3();
const figure = (o = {}) => {
  const { leg = .75, torso = .75, arm = .75, wide = .5, scale = 1, hand = 'R', shield = false } = o;
  const f = makeFigure({ name: o.name ?? 'fig', scale,
    leg: { size: [.24, leg, .24], gap: wide / 2 - .125, faces: { all: '#888888' }, foot: { size: [.25, .12, .4], faces: { all: '#444444' } } }, torso: { size: [wide, torso, .3], waist: .3, faces: { all: '#999999' } },
    arm: { size: [.23, arm, .23], faces: { all: '#aaaaaa' }, hand: { size: [.22, .12, .22], faces: { all: '#aaaaaa' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#bbbbbb' } } });
  const blade = new THREE.Group(), tip = new THREE.Object3D(); tip.position.y = 1; blade.add(tip); f['hand' + hand].add(blade);
  const steel = new THREE.Mesh(new THREE.BoxGeometry(.03, .86, .08), new THREE.MeshBasicMaterial()); steel.position.y = .57; blade.add(steel);
  f.props.weapon = blade; f.props.tip = tip; f.userData.legLen = leg;
  if (shield) { const sh = new THREE.Group(), other = hand === 'R' ? 'L' : 'R'; sh.add(new THREE.Mesh(new THREE.BoxGeometry(.62, .05, .94), new THREE.MeshBasicMaterial())); sh.children[0].position.y = -.16; f['hand' + other].add(sh); f.props.shield = sh; }
  return f;
};
const show = (fig, pose, mark) => { const r = A.resolve(fig, { y: 0, ...mark }, pose); poseFigure(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); return r; };
const bladeOf = fig => { const w = fig.props.weapon; return [w.localToWorld(V()), w.localToWorld(V().set(0, fig.props.tip.position.y, 0))]; };
/** A blow of `kit` played as a phrase of key poses, its contact on frame 30 (1 s), the blade kept to its plane; the fighter stands on `mark`. */
const played = (fig, blow, mark, { from, then = from, stopped = false, hold = 6, settle = 6 } = {}) => {
  const keys = S.blowKeys(blow, 30, { from, then, stopped, hold, press: 0, frames: { settle } }), ph = S.keepBlade(fig, S.phrase(fig, keys, { leads: A.SWING_LEAD }), S.bladeSpans(keys));
  return t => show(fig, ph(t), mark);
};

test('what a blow does, by the user\'s rules: a blade in a soldier\'s body puts him down; only a heavy blow on a board, a kick, a bash or a shove throws; a thrust is never made at a board', () => {
  const down = S.whatBlowDoes({ kind: 'cut', on: 'body' });
  assert.equal(down.take, 'collapse'); assert.equal(down.thrown, false); assert.equal(down.fightsOn, false); assert.deepEqual(down.kinds, ['fold', 'knees', 'side', 'topple', 'back']);
  assert.deepEqual(S.whatBlowDoes({ kind: 'thrust', on: 'body' }), down, '"If a thrust actually hit a person, the person should be down instead of keep fighting"');
  assert.deepEqual(S.whatBlowDoes({ kind: 'cut', on: 'body', weight: 3 }), down, 'however heavy the cut: "it doesn\'t make sense that a sword hit a person and still knock the person fly away"');
  const hero = S.whatBlowDoes({ kind: 'cut', on: 'body', hero: true });
  assert.equal(hero.take, 'wounded'); assert.equal(hero.fightsOn, true); assert.equal(hero.thrown, false); assert.equal(hero.hurt, 20, 'shown hurt 20 frames first (herobrine-vs-steve 1:10.600-1:11.167)');
  assert.equal(S.whatBlowDoes({ kind: 'cut', on: 'board', weight: 2 }).thrown, false); assert.deepEqual(S.whatBlowDoes({ kind: 'cut', on: 'board', weight: 2 }).drive, [.3, .5]);
  const heavy = S.whatBlowDoes({ kind: 'cut', on: 'board', weight: 3 });
  assert.equal(heavy.thrown, true, '"a strong hit on the shield with weapon knock the person fly away": allowed'); assert.equal(heavy.take, 'guard'); assert.deepEqual(heavy.far, [1, 2]);
  assert.equal(S.whatBlowDoes({ kind: 'cut', on: 'blade', weight: 3 }).thrown, false); assert.equal(S.whatBlowDoes({ kind: 'cut', on: 'blade' }).take, 'parried');
  for (const kind of ['kick', 'bash', 'shove', 'tackle']) assert.equal(S.whatBlowDoes({ kind, on: 'body' }).thrown, true, kind);
  assert.throws(() => S.whatBlowDoes({ kind: 'thrust', on: 'board' }), /never made at a board/);
});

test('goDown and throwDown ask the rule first: a blade never throws, a parried cut puts nobody down, a hero is not put down', () => {
  const fig = figure(), o = { at: 1, from: A.POSES.ready, mark: { x: 0, z: 0, yaw: 0 } };
  const fall = S.goDown(fig, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'knees', ...o }); assert.equal(fall.kind, 'knees');
  assert.throws(() => S.goDown(fig, { kind: 'cut', on: 'blade' }, o), /does not put a man down/);
  assert.throws(() => S.goDown(fig, { kind: 'cut', on: 'body' }, { ...o, kind: 'guard' }), /not a way of going down/);
  assert.throws(() => S.goDown(fig, { kind: 'cut', on: 'body' }, { ...o, hero: true }), /does not put a man down/);
  assert.throws(() => S.throwDown(fig, { kind: 'cut', on: 'body', weight: 3 }, { at: 1, from: [0, 0], dir: [1, 0] }), /never throws/);
  assert.throws(() => S.throwDown(fig, { kind: 'cut', on: 'board', weight: 2 }, { at: 1, from: [0, 0], dir: [1, 0] }), /never throws/);
  // a kick throws: 1-2 of his height, in the air 6 frames after the contact (herobrine-revenge 2:19.267-.567)
  const H = fig.height, thrown = S.throwDown(fig, { kind: 'kick', on: 'body', weight: 3 }, { at: 1, from: [0, 0], dir: [1, 0], dist: 9 });
  assert.ok(thrown.spot[0] <= 2 * H + .7 && thrown.spot[0] >= H, `a kick throws him ${(thrown.spot[0] / H).toFixed(2)} of his height (asked 9 m: held to 1-2 heights and the slide)`);
  assert.equal(Math.round((thrown.land - 1) * FPS), 6);
  assert.equal(thrown(1 + 3 * F).airborne, true);
});

test('cuts by direction: seven planes of the kit, each stood on a body by the MIDDLE of its blade, the edge 5 cm in and the point beyond him', () => {
  const a = figure({ name: 'a' }), b = figure({ name: 'b' }), kit = S.swordKit(a), kb = S.swordKit(b);
  assert.deepEqual(Object.keys(kit.cuts), ['overhead', 'diagonal', 'diagonalBack', 'level', 'backhand', 'low', 'rising']);
  for (const [plane, parts] of [['diagonal', ['head', 'chest']], ['diagonalBack', ['head', 'chest']], ['level', ['chest']], ['backhand', ['chest']], ['rising', ['chest', 'hips']]]) {
    const cut = kit.cuts[plane], st = S.standCut(a, cut, b, { on: 'body', parts, taking: kb.guard });
    assert.ok(st.lands, `${plane}: lands`); assert.ok(Math.abs(st.depth - .05) < .012, `${plane}: the edge is ${(st.depth * 100).toFixed(1)} cm into his ${st.part} (asked: 5)`);
    assert.ok(st.along >= .3 && st.along <= .7, `${plane}: it meets at ${st.along} of the blade (the references: 0.25-0.7)`);
    // as he stands there: the whole blade measured, not only its middle third: no part of it is deep in him, and its point is outside him, beyond
    show(a, cut.hit, st.attacker); show(b, kb.guard, st.target); const whole = S.contact(a, b, { hands: false }), [g, tip] = bladeOf(a);
    assert.ok(whole.depth < .09, `${plane}: the deepest part of the blade is ${(whole.depth * 100).toFixed(1)} cm in him (a point stood in a man is 30 cm and more)`);
    assert.ok(S.contact(a, b, { hands: false, from: .96, upto: 1 }).depth < 0, `${plane}: the point is not in him`);
    const mid = g.clone().lerp(tip, st.along), away = V().copy(b.position).sub(a.position).setY(0).normalize();
    assert.ok(tip.clone().sub(mid).dot(away) > .15, `${plane}: the point is ${(tip.clone().sub(mid).dot(away)).toFixed(2)} m beyond where the blade meets him`);
    assert.ok(Math.abs(st.attacker.turn) < .7 && Math.abs(st.target.turn) < .7, 'each still faces the other, near enough');
  }
  // the old way, for contrast: standFor brings the POINT in: right for a thrust (along over 0.9), and the picture of a thrust when it is given a cut
  const th = S.standFor(a, kit.blows.thrust, b, { taking: kb.guard }); show(a, kit.blows.thrust.hit, { ...th.attacker }); show(b, kb.guard, { ...th.target });
  assert.ok(S.contact(a, b, { hands: false }).along > .9, 'a thrust meets with its point');
  const old = S.standFor(a, kit.blows.cut, b, { taking: kb.guard }); show(a, kit.blows.cut.hit, { ...old.attacker }); show(b, kb.guard, { ...old.target });
  assert.ok(S.contact(a, b, { hands: false }).along > .8, `the older kit's cut meets at ${S.contact(a, b, { hands: false }).along} of its blade: point-first (what the user rejected)`);
});

test('a parry by kind: his blade is put on the point where the cut\'s middle is, lying as the kind says', () => {
  const a = figure({ name: 'a', hand: 'L' }), b = figure({ name: 'b' }), ka = S.swordKit(a, { hand: 'L' });
  const up = v => v.y, lies = { high: d => Math.abs(up(d)) < .35, hanging: d => up(d) < -.7, low: d => Math.abs(up(d)) < .45, upright: d => up(d) > .8, rising: d => up(d) > .45 && up(d) < .9 };
  for (const [plane, parry, o] of [['diagonal', 'upright', {}], ['level', 'low', { tall: .5 }], ['backhand', 'hanging', { tall: .6 }], ['overhead', 'high', { tall: .9, step: .3 }], ['diagonal', 'rising', { tall: .7 }]]) {
    const cut = ka.cut(plane, o), st = S.standCut(a, cut, b, { on: 'blade', parry, line: [-1, 0], ...(parry === 'high' ? { parryAlong: .32 } : {}) });
    assert.ok(st.lands, `${plane} on a ${parry} parry: lands (his blade ${(st.taking.miss * 100).toFixed(1)} cm from the point)`);
    assert.ok(st.taking.miss < .03, `${parry}: his blade passes ${(st.taking.miss * 100).toFixed(1)} cm from where the cut's middle is`);
    show(a, cut.hit, st.attacker); show(b, st.taking, st.target);
    const c = S.contact(a, b, { on: 'blade' }); assert.ok(c.depth > -.02, `${parry}: the blades are ${((.035 - c.depth) * 100).toFixed(1)} cm apart where they cross`);
    assert.ok(c.along >= .3 && c.along <= .7, `${parry}: the cut is met at ${c.along} of its blade (the middle third)`);
    assert.ok(c.other > .15 && c.other < .95, `${parry}: on his blade at ${c.other}, between the guard and the point`);
    assert.ok(lies[parry](S.heldDir(b, 'R')), `${parry}: his blade lies as the kind says (up ${S.heldDir(b, 'R').y.toFixed(2)})`);
  }
  assert.throws(() => S.parryPose(b, 'umbrella', { point: [0, 1, 0], mark: { x: 0, z: 0, yaw: 0 } }), /no parry/);
});

test('a cut on a board is LAID ACROSS it: every part of the blade over the board is on its face, the middle over its middle, the point past its edge (never a point at a board)', () => {
  const a = figure({ name: 'a', hand: 'L' }), b = figure({ name: 'b', shield: true }), ka = S.swordKit(a, { hand: 'L' }), kb = S.swordKit(b, { shield: true });
  for (const [name, cut, taking] of [['a diagonal', ka.cut('diagonal', { close: true, tall: .64, across: 3 }), kb.takes.braced], ['a sweep', ka.cut('level', { close: true, tall: .3, level: 'deep', across: 3 }), kb.out.boardLow]]) {
    const st = S.standCut(a, cut, b, { on: 'board', taking, line: [-1, 0] }); assert.ok(st.lands && st.laid, `${name}: laid on the board`);
    show(a, cut.hit, st.attacker); show(b, taking, st.target);
    const sh = b.props.shield, B = S.boardOf(sh), w = a.props.weapon, past = [], off = [];
    for (let u = .22; u <= 1.001; u += .06) { const q = sh.worldToLocal(w.localToWorld(V().set(0, u, 0))); if (Math.abs(q.x) <= B.half[0] && Math.abs(q.z) <= B.half[1]) past.push(q.y - B.face); else off.push(u); }
    assert.ok(past.length >= 5, `${name}: ${past.length} of 14 points of the blade are over the board`);
    assert.ok(Math.max(...past) < .04 && Math.min(...past) > -.03, `${name}: the blade is between ${(Math.min(...past) * 100).toFixed(1)} and ${(Math.max(...past) * 100).toFixed(1)} cm past the board's face along the whole of it (a point at a board is 20 cm through)`);
    assert.ok(st.along <= .7 && st.along >= .3, `${name}: it lies on it at ${st.along} of the blade`);
    const mid = sh.worldToLocal(w.localToWorld(V().set(0, .5, 0))); assert.ok(Math.abs(mid.x) < .1, `${name}: the middle of the blade is ${(mid.x * 100).toFixed(0)} cm from the middle of the board, across it`);
  }
  // a board turned up to a blow from above: the roof the blade comes down along
  assert.ok(new THREE.Vector3(0, -1, 0).applyQuaternion((show(b, kb.out.boardUp, { x: 0, z: 0, yaw: 0 }), b.props.shield.getWorldQuaternion(new THREE.Quaternion()))).y > .8, 'boardUp: the face looks up');
});

test('measureCut on a cut as it is played: the middle of the blade, edge-first, after a sweep, and on through; a thrust is the other column', () => {
  const a = figure({ name: 'a' }), b = figure({ name: 'b' }), ka = S.swordKit(a), kb = S.swordKit(b);
  const cut = ka.cuts.level, st = S.standCut(a, cut, b, { on: 'body', parts: ['chest'], taking: kb.guard }), go = played(a, cut, st.attacker, { from: ka.guard, then: cut.through });
  const render = t => { go(t); show(b, kb.guard, st.target); }, m = S.measureCut({ render, at: 1, by: a, to: b, on: 'body' });
  assert.ok(m.along >= .3 && m.along <= .7, `along ${m.along}`); assert.ok(m.edge >= 60, `edge ${m.edge} (a cut: 60-90)`); assert.ok(m.sweep >= 45 && m.sweep <= 150, `sweep ${m.sweep} (the references: 45-150)`); assert.ok(m.through >= 90, `through ${m.through} (90-180)`);
  const th = S.standFor(a, ka.blows.thrust, b, { taking: kb.guard }), lunge = played(a, ka.blows.thrust, th.attacker, { from: ka.guard });
  const p = S.measureCut({ render: t => { lunge(t); show(b, kb.guard, th.target); }, at: 1, by: a, to: b, on: 'body' });
  assert.ok(p.along > .9, `a thrust meets at ${p.along} of the blade`); assert.ok(p.edge < 40 && p.edge < m.edge - 30, `and travels ${p.edge} degrees off its own length (the cut: ${m.edge}): along it, as the body sinks into the lunge`); assert.ok(p.sweep < 20 && p.through < 20, 'it does not sweep, and it is held');
});

test('the audit of what swords do: each kind is found on a blow made wrong on purpose, and a blow made right is clean', () => {
  const a = figure({ name: 'attacker' }), b = figure({ name: 'struck' }), ka = S.swordKit(a), kb = S.swordKit(b), still = (st, pose = kb.guard) => () => show(b, pose, st.target);
  const kinds = (o) => S.auditSwords(o).filter(f => !f.report).map(f => f.kind).sort(), reports = o => S.auditSwords(o).filter(f => f.report).map(f => f.kind).sort();
  // right: a level cut stood by its middle, through the body, and the man goes down where he stands
  const cut = ka.cuts.level, st = S.standCut(a, cut, b, { on: 'body', parts: ['chest'], taking: kb.guard }), go = played(a, cut, st.attacker, { from: ka.guard, then: cut.through });
  const fall = S.goDown(b, { kind: 'cut', on: 'body' }, { kind: 'knees', at: 1, from: kb.guard, mark: st.target });
  const downs = t => { go(t); const p = t <= 1 ? { ...kb.guard } : fall(t); show(b, p, t <= 1 ? st.target : {}); };
  const good = { at: 1, by: a, to: b, kind: 'cut', on: 'body', name: 'a level cut' };
  assert.deepEqual(kinds({ render: downs, blows: [good] }), [], 'a cut made right, and a man who goes down where he stands');
  // point-cut: the older kit's cut, its point stood in him (standFor)
  { const old = S.standFor(a, ka.blows.cut, b, { taking: kb.guard }), oldGo = played(a, ka.blows.cut, old.attacker, { from: ka.guard });
    assert.ok(kinds({ render: t => { oldGo(t); still(old)(); }, blows: [{ ...good, name: 'the old cut' }] }).includes('point-cut'), 'point-cut: the older cut meets with its point'); }
  // held-in-body: the same good cut, stopped in him (no far side)
  { const held = played(a, cut, st.attacker, { from: ka.guard, stopped: true, hold: 12 }); assert.ok(kinds({ render: t => { held(t); still(st)(); }, blows: [good] }).includes('held-in-body'), 'held-in-body'); }
  // blade-throw: the struck man is thrown through the air (the older knockdown)
  { const thrown = S.knockdown(b, { at: 1, from: [st.target.x, st.target.z], dir: [1, 0], ground: 0, yaw: st.target.yaw });
    assert.ok(kinds({ render: t => { go(t); if (t <= 1) still(st)(); else { const p = thrown(t), r = show(b, p, {}); b.userData.airborne = !!p.airborne; } }, blows: [good] }).includes('blade-throw'), 'blade-throw'); }
  // fights-on: he strikes again after the blade reached him; not found on a hero who is shown hurt; hero-unhurt when he is not
  { const again = { at: 2.5, by: b, to: a, kind: 'cut', on: 'air', name: 'his answer' }; b.userData.airborne = false;
    assert.ok(kinds({ render: downs, blows: [good, again] }).includes('fights-on'), 'fights-on');
    assert.ok(!kinds({ render: downs, blows: [{ ...good, hero: true, hurt: 20 }, again] }).includes('fights-on'), 'a hero may fight on');
    assert.ok(kinds({ render: downs, blows: [{ ...good, hero: true, hurt: 6 }, again] }).includes('hero-unhurt'), 'hero-unhurt'); }
  // thrust-on-board; thrust-share (2 thrusts in 4 blade blows: 50%; the limit 15%)
  assert.ok(kinds({ render: downs, blows: [{ at: 1, by: a, to: b, kind: 'thrust', on: 'board', name: 'a thrust at his board' }] }).includes('thrust-on-board'), 'thrust-on-board');
  { const air = n => ({ at: 1 + n * .01, by: a, to: b, kind: 'cut', on: 'air', old: true }), t2 = n => ({ at: 1 + n * .01, by: a, to: b, kind: 'thrust', on: 'air' });
    assert.ok(kinds({ render: downs, blows: [air(0), air(1), t2(2), t2(3)] }).includes('thrust-share'), 'thrust-share at 50%');
    assert.ok(!kinds({ render: downs, blows: [...[0, 1, 2, 3, 4, 5, 6].map(air), t2(8)] }).includes('thrust-share'), '1 thrust in 8 is 12.5%: allowed'); }
  // late-dodge: he moves only after the blade is there; a dodge of cineActing's, started with the strike, is not late
  { const dg = A.dodge(b, { kind: 'lean', base: kb.guard }), at = f => { let x = dg.keys[0], y = dg.keys[0]; if (f <= dg.keys[0].f) x = y = dg.keys[0]; else if (f >= dg.keys.at(-1).f) x = y = dg.keys.at(-1); else for (let i = 1; i < dg.keys.length; i++) if (f < dg.keys[i].f) { x = dg.keys[i - 1]; y = dg.keys[i]; break; } const k = x === y ? 0 : (f - x.f) / (y.f - x.f); return A.blendPose(x.pose, y.pose, k, b); };
    const dodged = late => t => { go(t); show(b, at((t - 1) * FPS - late), st.target); }, blow = { at: 1, by: a, to: b, kind: 'cut', on: 'air', dodge: { who: b }, name: 'a cut he leans out of' };
    assert.ok(!kinds({ render: dodged(0), blows: [blow] }).includes('late-dodge'), 'on time'); assert.ok(kinds({ render: dodged(4), blows: [blow] }).includes('late-dodge'), 'late-dodge: 4 frames late'); }
  // the four that only report: every swing in the air (blade-share), blows 25 frames apart (slow-exchange), six with no dodge (no-dodge), the same cut twice in 2 s (same-shape)
  { const air = (n, gap) => ({ at: 1 + n * gap, by: a, to: b, kind: 'cut', on: 'air', name: 'cut ' + n }), twice = t => go(1 + ((t - 1) % 1 + 1) % 1 > .5 ? t - Math.round(t - 1) : t - Math.floor(t - 1));
    const r = reports({ render: t => { go(t > 1.5 ? t - Math.round(t - 1) : t); still(st)(); }, blows: [0, 1, 2, 3, 4, 5].map(n => air(n, 25 / 30)) });
    for (const k of ['blade-share', 'no-dodge', 'slow-exchange']) assert.ok(r.includes(k), `${k} is reported (${r.join(', ')})`);
    assert.ok(reports({ render: t => { go(t > 1.5 ? t - 1 : t); still(st)(); }, blows: [air(0, 1), air(1, 1)] }).includes('same-shape'), 'same-shape is reported'); void twice;
    assert.equal(S.auditSwords({ render: t => { go(t); still(st)(); }, blows: [air(0, 1)] }).filter(f => !f.report).length, 0, 'and none of the four makes a film unclean'); }
});

test('auditBlows asks the sword rules only on request: an older film\'s audit is what it was', () => {
  const a = figure({ name: 'a' }), b = figure({ name: 'b' }), ka = S.swordKit(a), kb = S.swordKit(b);
  const old = S.standFor(a, ka.blows.cut, b, { taking: kb.guard }), go = played(a, ka.blows.cut, old.attacker, { from: ka.guard, then: ka.guard, hold: 8, settle: 8 });
  const render = t => { go(t); show(b, t > 1 ? kb.takes.cut : kb.guard, old.target); }, blows = [{ at: 1, by: a, to: b, kind: 'cut', name: 'the older cut' }];
  const before = S.auditBlows({ render, blows }).map(f => f.kind), withRules = S.auditBlows({ render, blows, swords: true }).map(f => f.kind);
  assert.ok(!before.includes('point-cut') && !before.includes('fights-on'), 'without swords: true none of the new kinds is asked');
  assert.ok(withRules.includes('point-cut'), 'with it, the older cut is named for what it is');
  assert.deepEqual(withRules.slice(0, before.length), before, 'and the older findings come first, unchanged');
});
