// The attack act of the camera-shots skill test (src/cinema/skillTests/cameraShotsAttack.js; film/guides/CAMERA_SHOTS.md
// section 21, "an attack among many: at most five in focus, the camera shows the effect"), on plain box figures, no
// browser. What a viewer who pauses the film would measure. The expected numbers are not read off the code under test:
//   the user's rule (2026-11-30): "limit the number of people that are in focus to no more than 5", each with a
//     reaction that goes with the scene; slow motion and focus on a few to show the effect;
//   Tricky Trials read at 30 frames a second (the guide's two tables: 61 frames almost still on ONE face, then back to
//     speed and a landing at full speed; a lens that travels with what is thrown);
//   the magic kit's reach, as film/guides/MAGIC_VFX.md states it (per unit of size: thrown inside 2.6 m, knocked down
//     inside 4.2 m, nobody beyond; a bolt is size 0.6; a bolt's strokes are frames 0-1 and 3-4);
//   a thin lens (a 24 mm frame, 1080 lines): the blur of a point off the plane of focus;
//   FACIAL_ACTING.md: two faces never change on one frame; a jolt's mouth leads its beat by 0.13 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import * as A from '../src/cinema/cineActing.js';
import { createAttack, readable, blurAt, fstopFor } from '../src/cinema/skillTests/cameraShotsAttack.js';
import { toScreen } from '../src/cinema/cineCamera.js';
import { fireFlight } from '../src/cinema/cineMagicFx.js';
import { CAMERA_SHOTS_STORY, T as CT, ATTACK_FRAMES } from '../src/cinema/skillTests/cameraShotsStory.js';
import { boxFigure, blade, shieldBoard } from '../film/scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const box = (size, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial()); m.position.set(...at); return m; };
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
// the film's cast as plain figures: the same proportions, the same things in the same hands
const witch = boxFigure({ name: 'witch', tall: 1.06, skirt: .62 }); { const g = new THREE.Group(); g.add(box([.055, 2.05, .055], [0, 2.05 / 2 - .62, 0])); const cr = box([.1, .2, .05], [.12, 2.05 - .62 + .13, 0]); g.add(cr); g.userData.crystal = cr; witch.handR.add(g); witch.props.staff = g; }
const thrower = boxFigure({ name: 'thrower', tall: 1.01, skirt: .5 }); { const m = box([.14, .14, .14], [0, -.02, 0]); thrower.handR.add(m); thrower.props.ember = m; }
const archers = [0, 1, 2, 3, 4].map(i => { const f = boxFigure({ name: `archer${i}`, tall: [1, .97, 1.03, .99, 1][i], skirt: 0 }); const g = new THREE.Group(); g.add(box([.05, 1.5, .06], [0, 0, 0])); g.rotation.x = Math.PI / 2; f.handL.add(g); f.props.bow = g; return f; });
const shields = [0, 1, 2, 3, 4].map(i => { const f = boxFigure({ name: `qi${i}`, tall: [1.01, .98, 1.02, 1, .99][i], skirt: 0 }); blade(f, 'R', 1.0); wristFists(f); shieldBoard(f); return f; });
const everyone = [witch, thrower, ...archers, ...shields];
const X = createAttack({ witch, thrower, archers, shields }, { GY, pose, at: CT.attack }), TM = X.times, AT = TM.AT;
const endOf = id => { const k = Object.keys(ATTACK_FRAMES); return AT[k[k.indexOf(id) + 1]] ?? AT.end; };
/** The film's frame at film time t: only the figures its shot shows are posed, as the film's director does. */
const frame = t => { for (const a of everyone) a.visible = false; X.direct(t); for (const a of everyone) a.updateMatrixWorld(true); X.set.updateMatrixWorld(true); };
/** The scene at its own time s, in one of the act's shots (no lens). */
const scene = (id, s) => { for (const a of everyone) a.visible = false; X.bodies(id, s); for (const a of everyone) a.updateMatrixWorld(true); X.set.updateMatrixWorld(true); };
const inFlash = t => TM.flash.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
const framesOf = id => { const out = [], n = Math.round((endOf(id) - AT[id]) / F); for (let i = 0; i < n; i++) out.push(AT[id] + i * F + 1e-7); return out; };   // (a hair inside each frame: a frame belongs to the shot it starts in)
const parts = f => [f.head.getWorldPosition(V()), f.hips.getWorldPosition(V()), f.handL.getWorldPosition(V()), f.handR.getWorldPosition(V())];
const moved = (a, b) => Math.max(...a.map((p, i) => p.distanceTo(b[i])));
const distTo = (f, [x, , z]) => Math.hypot(f.position.x - x, f.position.z - z);
const BOLT_AT = [TM.P[0], GY, TM.P[1]], FIRE_AT = [TM.BL[0], GY, TM.BL[1]];

test('the lens: a point off the plane of focus is blurred as a thin lens blurs it, and fstopFor is its inverse', () => {
  // a 24 mm frame of 1080 lines; field of view 40 degrees: focal length 12 / tan 20 = 32.97 mm. At f/2 the aperture's radius is 8.24 mm.
  // Focused at 3 m, a point at 6 m: 8.24 x 32.97 x (1/3000 - 1/6000) = 0.0453 mm on the frame = 2.04 lines.
  const f = 12 / Math.tan(20 * Math.PI / 180), expected = (f / 2 / 2) * f * (1 / 3000 - 1 / 6000) / 24 * 1080;
  assert.ok(Math.abs(expected - 2.04) < .01);
  assert.ok(Math.abs(blurAt(40, 2, 3, 6) - expected) < 1e-6, `blurAt gives ${blurAt(40, 2, 3, 6)}`);
  assert.equal(blurAt(40, 2, 3, 3), 0, 'nothing on the plane of focus is blurred');
  assert.ok(Math.abs(blurAt(40, fstopFor(40, 3, 6, 9), 3, 6) - 9) < 1e-6, 'the f-number asked for a blur of 9 lines gives it');
  assert.ok(blurAt(40, 1, 3, 6) > 1.99 * blurAt(40, 2, 3, 6), 'a stop wider, twice the blur');
});

test('readable(): a figure is read when it is in the picture, big enough and sharp; not when it is soft, small or outside', () => {
  const men = [0, 1, 2, 3].map(i => boxFigure({ name: `m${i}`, skirt: 0 }));
  const put = (f, x, z) => { f.visible = true; poseFigure(f, { x, z, yaw: 0, y: 0 }); f.updateMatrixWorld(true); };
  put(men[0], 0, -3); put(men[1], .8, -12); put(men[2], 30, -3); put(men[3], 0, -45);   // 3 m off; 12 m off; far outside the frame; 45 m off
  const cam = { pos: V(0, 1.7, 0), look: V(0, 1.7, -3), fov: 40, lens: { fstop: .5, focus: V(0, 1.7, -3) } };
  assert.deepEqual(readable(cam, men).map(r => r.name), ['m0'], 'only the man on the plane of focus');
  // stopped down, the man 12 m off is sharp too (his head is 0.5 m / (2 x 12 x tan 20) x 1080 = 62 lines wide: big enough); the one 45 m off is 16 lines: too small
  assert.deepEqual(readable({ ...cam, lens: { fstop: 16, focus: V(0, 1.7, -3) } }, men).map(r => r.name), ['m0', 'm1']);
  men[0].visible = false; assert.deepEqual(readable(cam, men).map(r => r.name), [], 'a figure that is not shown is not read');
});

test('the attack act: never more than five figures a viewer can read, on any frame of any shot (the user\'s rule)', () => {
  for (const id of Object.keys(ATTACK_FRAMES)) for (const t of framesOf(id)) {
    if (inFlash(t)) continue;                             // (the burst's own white frames: nobody is read in them)
    frame(t); const r = X.focus(t);
    assert.ok(r.length <= 5, `${id} at ${t.toFixed(3)} s: ${r.length} in focus (${r.map(q => q.name).join(', ')})`);
  }
});

test('the casters are alone in their shots, and the slow motion has ONE face: nobody else can be read in it', () => {
  for (const [id, who] of [['staff', 'witch'], ['throw', 'thrower'], ['slow', 'qi0'], ['land', 'qi0']]) for (const t of framesOf(id)) {
    frame(t); const r = X.focus(t).map(q => q.name);
    assert.ok(r.every(n => n === who), `${id} at ${t.toFixed(3)} s: ${r.join(', ')} can be read (only ${who} should be)`);
    if (id === 'slow') assert.deepEqual(r, [who], `the slow motion at ${t.toFixed(3)} s: his face is sharp and in the picture`);
  }
  // ... though four more are in the picture behind him, soft (they are there: the shot is among many)
  frame(AT.slow + 20 * F); const c = X.camAt(AT.slow + 20 * F);
  const behind = shields.slice(1).filter(f => { const q = toScreen(c, f.head.getWorldPosition(V())); return q.z > 0 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1; });
  assert.ok(behind.length >= 2, `${behind.length} of the other shield men are in the slow motion's picture`);
});

test('who a blast throws is the kit\'s reach: thrown inside it, down where they stood at its edge, on their feet beyond', () => {
  // the bolt (size 0.6): thrown inside 2.6 x 0.6 = 1.56 m, knocked down inside 4.2 x 0.6 = 2.52 m; the fire (size 1): 2.6 and 4.2 m
  for (const [id, men, at, s0, thrownR, downR] of [['strike', archers, BOLT_AT, TM.TB, 1.56, 2.52], ['slow', shields, FIRE_AT, TM.TFs, 2.6, 4.2]]) {
    scene(id, s0 - F); const d = men.map(f => distTo(f, at)), stood = men.map(f => f.head.getWorldPosition(V()).y - GY);
    assert.ok(d.some(x => x < thrownR) && d.some(x => x >= thrownR && x < downR), `${id}: some are inside the thrown reach and some at its edge (${d.map(x => x.toFixed(2))})`);
    let air = men.map(() => 0), low = men.map(() => Infinity);
    let sunk = 0;
    for (let n = 1; n <= 40; n++) { scene(id, s0 + n * F); men.forEach((f, i) => { const y = A.lowestOf(f) - GY; if (y > .1) air[i]++; sunk = Math.min(sunk, y); low[i] = Math.min(low[i], f.head.getWorldPosition(V()).y - GY); }); }
    assert.ok(sunk > -.06, `${id}: nobody's legs go more than 6 cm under the ground (${(sunk * 100).toFixed(0)} cm)`);
    men.forEach((f, i) => {
      if (d[i] < thrownR) assert.ok(air[i] >= 4, `${f.name}, ${d[i].toFixed(2)} m from it, is thrown: ${air[i]} frames off the ground`);
      else if (d[i] < downR) { assert.equal(air[i], 0, `${f.name}, ${d[i].toFixed(2)} m from it, is not thrown: he goes down where he stood`); assert.ok(low[i] < .45 * stood[i], `${f.name} is down (his head ${low[i].toFixed(2)} m up)`); }
      else { assert.equal(air[i], 0, `${f.name}, ${d[i].toFixed(2)} m from it (beyond its reach), keeps his feet on the ground`); assert.ok(low[i] > .35 * stood[i], `${f.name} is not knocked down`); }
    });
  }
});

test('nobody moves before the effect reaches him, everybody has answered three frames after, and no two answer alike', () => {
  for (const [id, men, s0] of [['strike', archers, TM.TB], ['slow', shields, TM.TFs]]) {
    scene(id, s0 - F); const a = men.map(parts); scene(id, s0); const b = men.map(parts); scene(id, s0 + 3 * F); const c = men.map(parts);
    men.forEach((f, i) => { assert.ok(moved(a[i], b[i]) < .06, `${f.name} has not begun on the frame it lands (${(moved(a[i], b[i]) * 100).toFixed(1)} cm: his own idle or his look after the fire)`); assert.ok(moved(b[i], c[i]) > .1, `${f.name} has answered 3 frames after (${(moved(b[i], c[i]) * 100).toFixed(1)} cm)`); });
    // six frames after: each body's own shape (its head and hands about its hips, its hips' height): no two within a hand's width of each other
    scene(id, s0 + 6 * F); const shape = men.map(f => { const [head, hips, l, r] = parts(f), q = f.getWorldQuaternion(new THREE.Quaternion()).invert(); return [head.sub(hips).applyQuaternion(q), l.sub(hips).applyQuaternion(q), r.sub(hips).applyQuaternion(q), V(0, hips.y - GY, 0)]; });
    for (let i = 0; i < men.length; i++) for (let j = i + 1; j < men.length; j++) assert.ok(moved(shape[i], shape[j]) > .15, `${men[i].name} and ${men[j].name} are in one shape 6 frames after (${moved(shape[i], shape[j]).toFixed(2)} m apart at most)`);
  }
});

test('what a thrown man holds leaves his hand and lies on the ground; outside the act it is back in his hand', () => {
  const held = [[archers[0], 'bow'], [archers[1], 'bow'], [shields[0], 'weapon'], [shields[0], 'shield'], [shields[1], 'weapon'], [shields[2], 'shield']];
  frame(AT.strike + F); for (const f of archers) assert.notEqual(f.props.bow.parent, X.set, 'before the bolt every bow is in its hand');
  frame(AT.land - 2 * F); assert.equal(shields[0].props.weapon.parent, X.set, 'in the slow motion his sword has left his hand ...'); assert.ok(shields[0].props.weapon.getWorldPosition(V()).y - GY > .3, '... and is still in the air');
  frame(AT.end - F);
  for (const [f, k] of held) { const p = f.props[k]; assert.equal(p.parent, X.set, `${f.name}'s ${k} has left his hand`); assert.ok(p.getWorldPosition(V()).y - GY < (k === 'shield' ? .3 : .2), `${f.name}'s ${k} lies on the ground (${(p.getWorldPosition(V()).y - GY).toFixed(2)} m up; a board's grip is a hand's width above its face, which is down)`);
    if (k === 'shield') assert.ok(Math.abs(new THREE.Vector3(0, 1, 0).applyQuaternion(p.getWorldQuaternion(new THREE.Quaternion())).y) > .95, `${f.name}'s board lies flat, not on its edge`); }
  X.away(); for (const [f, k] of held) assert.notEqual(f.props[k].parent, X.set, `outside the act ${f.name}'s ${k} is back in his hand`);
});

test('the slow motion: 56 film frames almost still, the leader in the air and coming at the lens through all of it; then back to speed, and he lands at full speed', () => {
  const c = X.clock, shown = (c(AT.slow + 56 * F) - c(AT.slow)) / F;
  assert.ok(shown > 2.8 && shown < 6.3, `56 film frames show ${shown.toFixed(1)} frames of the scene (a ninth to a twentieth: Tricky Trials' 61 frames are almost still)`);
  const hero = shields[0]; let last = Infinity;
  for (const t of framesOf('slow')) { frame(t); const cam = X.camAt(t), d = hero.head.getWorldPosition(V()).distanceTo(cam.pos);
    if (t < AT.slow + 56 * F) assert.ok(A.lowestOf(hero) - GY > .1, `at ${t.toFixed(3)} s he is in the air`);
    assert.ok(d < last + 1e-6, `at ${t.toFixed(3)} s he is nearer the lens than a frame before (${d.toFixed(2)} m)`); last = d;
    assert.ok(Math.abs(cam.roll) * 180 / Math.PI >= 20 && Math.abs(cam.roll) * 180 / Math.PI <= 35, 'the lens is tilted 20-35 degrees');
    if (t < AT.slow + 56 * F) assert.ok(cam.pos.y - GY < .95, 'and low (under a standing man’s belt) until it rushes in on his face'); }
  assert.ok(Math.abs((c(AT.land + 10 * F) - c(AT.land)) / F - 10) < 1e-6, 'the landing shot plays at full speed');
  assert.ok(TM.LAND_F >= AT.land && TM.LAND_F < AT.land + 4 * F, `he lands ${((TM.LAND_F - AT.land) / F).toFixed(1)} frames into the landing shot`);
  frame(AT.end - F); assert.ok(hero.hips.getWorldPosition(V()).y - GY < .5, 'and stays down');
  // the smear is asked for on the frames the lens rushes in, and on no frame of the slow motion before them
  const sh = X.shots.find(s => s.id === 'slow');
  assert.ok(sh.smear(AT.land - 3 * F) > 0, 'the push-in back to speed is smeared'); assert.equal(sh.smear(AT.slow + 30 * F), 0, 'the slow motion itself is sharp');
});

test('the one face of the slow motion stays in the picture: his whole head inside the visible frame on every frame before the rush-in', () => {
  // (the camera check's face-out, read on the bundle: 11 frames with his face out of the top. A 16:9 frame under the film's letterbox shows 0.894 of its half-height: its own expected number, not the module's)
  const hero = shields[0], [, hh] = hero.spec?.head?.size ?? [.5, .625], VIS = 1 - 57 / 540;   // (bars of 57 of 1080 lines above and below)
  for (const t of framesOf('slow')) { if (t >= TM.SLOW.face[1]) break; frame(t); const c = X.camAt(t);
    for (const y of [0, hh]) { const q = toScreen(c, hero.head.localToWorld(V(0, y, 0))); assert.ok(Math.abs(q.x) < 1 && Math.abs(q.y) < VIS, `at ${t.toFixed(3)} s his head's ${y ? 'top' : 'chin'} is at ${q.x.toFixed(2)}, ${q.y.toFixed(2)} of the picture`); } }
});

test('the strike: the lens looks up over their heads at the bolt, its first stroke shown at a quarter speed, and comes down with it; the second is a flash', () => {
  const pitch = t => { const c = X.camAt(t); return Math.asin(c.look.clone().sub(c.pos).normalize().y) * 180 / Math.PI; };
  assert.ok(pitch(TM.FS - 6 * F) > 15, `before the stroke the lens looks ${pitch(TM.FS - 6 * F).toFixed(0)} degrees up`);
  assert.ok(pitch(TM.FS + 11 * F) < 10, `11 frames after it the lens is down among them (${pitch(TM.FS + 11 * F).toFixed(0)} degrees)`);
  assert.ok(pitch(AT.throw - 6 * F) < -5, 'at the end it looks down at the struck ground');
  // the kit's first stroke is scene frames 0-1: at a quarter it is on screen 8 film frames, and the lens is still up at the sky for the first 5 of them
  assert.ok(Math.abs((X.clock(TM.FS + 8 * F) - X.clock(TM.FS)) / F - 2) < .02, `8 film frames from the stroke show ${((X.clock(TM.FS + 8 * F) - X.clock(TM.FS)) / F).toFixed(2)} frames of the scene (2: its first stroke)`);
  assert.ok(pitch(TM.FS + 4 * F) > 20, 'the lens is still up at the bolt 4 frames into its first stroke');
  // its second stroke (scene frames 3-4) is back at speed: a flash of 2-3 film frames, not a white screen
  const second = (X.clock.film(TM.TB + 5 * F) - X.clock.film(TM.TB + 3 * F)) / F; assert.ok(second < 3.5, `the second stroke is ${second.toFixed(1)} film frames`);
  assert.ok(Math.abs((X.clock(AT.strike + 20 * F) - X.clock(AT.strike)) / F - 20) < 1e-6, 'before it the shot plays at full speed');
  assert.ok(Math.abs((X.clock(AT.throw) - X.clock(AT.throw - 20 * F)) / F - 20) < 1e-6, 'and after it, when they are thrown');
  // the blast clears the picture: on the shot's last frames nobody standing can be read
  frame(AT.throw - 4 * F); assert.ok(X.focus(AT.throw - 4 * F).every(q => archers.find(f => f.name === q.name).head.getWorldPosition(V()).y - GY < .8), 'the lens holds on ground with nobody standing on it');
});

test('the follow shot: the lens travels with the fireball at its speed, and the fire stays in the picture until it goes off', () => {
  const fire = X.effects.fireFx, at = s => V(...fireFlight(fire, s));
  for (const t of framesOf('follow')) { if (t >= TM.TF) break;
    const s = X.clock(t), c = X.camAt(t), q = toScreen(c, at(s)), d = at(s).distanceTo(c.pos);
    assert.ok(q.z > 0 && Math.abs(q.x) < .9 && Math.abs(q.y) < .9, `at ${t.toFixed(3)} s the fire is in the picture (${q.x.toFixed(2)}, ${q.y.toFixed(2)})`);
    assert.ok(d > 2.2 && d < 4.2, `at ${t.toFixed(3)} s the lens is ${d.toFixed(2)} m from the fire (beside it)`); }
  const t0 = AT.follow + 4 * F, t1 = TM.TF - 4 * F, lens = X.camAt(t1).pos.clone().sub(X.camAt(t0).pos), ball = at(X.clock(t1)).sub(at(X.clock(t0)));
  assert.ok(Math.abs(Math.hypot(lens.x, lens.z) / Math.hypot(ball.x, ball.z) - 1) < .1, 'the lens covers the ground the fire covers');
});

test('the faces: every man the bolt reaches has his own beat after it, no two on one frame, the struck man in pain, and no jolt shows before the stroke', () => {
  const JOLT = new Set(['notice', 'surprise', 'alarm', 'fear']), after = X.faceBeats.filter(b => !b.snap && b.t > TM.FS - 1e-6 && b.t < AT.throw);
  for (const f of archers) assert.equal(after.filter(b => b.who === f.name).length, 1, `${f.name} has one beat after the stroke`);
  for (const b of after) { assert.ok(b.t - TM.FS <= 15 * F, `${b.who}'s face answers within half a second of film`); if (JOLT.has(b.emotion)) assert.ok(b.t - TM.FS >= 4 * F - 1e-6, `${b.who}'s ${b.emotion} (its mouth leads by 4 frames) is not before the stroke`); }
  const all = X.faceBeats.filter(b => !b.snap).sort((a, b) => a.t - b.t);
  for (let i = 1; i < all.length; i++) if (all[i].who !== all[i - 1].who) assert.ok(all[i].t - all[i - 1].t >= F - 1e-6, `${all[i - 1].who} and ${all[i].who} change on one frame (${all[i].t.toFixed(3)} s)`);
  scene('strike', TM.TB - F); const nearest = [...archers].sort((a, b) => distTo(a, BOLT_AT) - distTo(b, BOLT_AT))[0];
  assert.equal(after.find(b => b.who === nearest.name).emotion, 'pain', 'the man nearest the bolt is the struck man: pain');
  assert.ok(new Set(after.map(b => b.emotion)).size >= 3, 'the others each their own: at least three different feelings among the five');
  // the leader: shock in the slow motion from its first frame, pain within 4 frames of his landing
  const hero = X.faceBeats.filter(b => b.who === shields[0].name);
  assert.ok(hero.some(b => b.snap && Math.abs(b.t - AT.slow) < 1e-6 && b.emotion === 'alarm'), 'his shock is there on the slow motion\'s first frame');
  assert.ok(hero.some(b => b.emotion === 'pain' && b.t >= TM.LAND_F && b.t - TM.LAND_F <= 4 * F), 'the landing hurts');
  for (const b of X.faceBeats) assert.ok(b.who in X.faceCast, `${b.who} has an acting face`);
});

test('the camera-shots film keeps its older times: the attack act starts where the fight act ended and ends the film', () => {
  assert.ok(Math.abs(CT.attack - CT.finish) < 1e-9 && Math.abs(X.shots[0].at - CT.finish) < 1e-9); assert.ok(Math.abs(CAMERA_SHOTS_STORY.duration - AT.end) < 1e-9 && Math.abs(CT.close - AT.end) < 1e-9);
  for (const s of X.shots) { assert.equal(s.scene, 'attack'); assert.ok(s.cam(s.at + F, 0).lens?.fstop > 0, `${s.id} carries its own lens`); }
  const labels = CAMERA_SHOTS_STORY.labels.filter(l => l.from >= CT.attack);
  assert.equal(labels.length, 2, 'a caption for each of its two scenes'); assert.ok(labels[0].from >= AT.staff && labels[0].to <= AT.throw && labels[1].from >= AT.throw && labels[1].to <= AT.end, 'each over its own scene only');
  for (const l of labels) assert.equal(l.kind, undefined, 'no BEFORE or AFTER badge: nothing in the act is a comparison');
  // every effect's light is declared to the look of each shot it falls in (MAGIC_VFX.md: an effect is a source)
  const { staffFx, boltFx, fireFx } = X.effects, src = id => X.shots.find(s => s.id === id).lookMore.sources;
  assert.ok(src('staff').includes(staffFx.source) && src('strike').includes(boltFx.source) && src('follow').includes(fireFx.source) && src('slow').includes(fireFx.source));
});
