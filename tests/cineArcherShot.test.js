// The archer's shot (src/cinema/cineArcherShot.js; film/guides/CAMERA_SHOTS.md section 17). What a viewer would see is
// measured on a posed figure and through three.js's own camera; the expected numbers are the reference's (shot 35 of
// outputs/references/pillager-invasion, measured in outputs/skill-tests/camera-shots/round-02/REFERENCE-02.md: 10
// frames at full draw, the release on the 11th, the cut 5 frames after it, 52-53 frames 12 to 18 times slower with the
// arrow in the picture on every one, the archer 62% of the picture's height in a third of it), a bow's physics
// (ARCHERY.md: 50-60 m/s, a real arc) or arithmetic written out here.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { attachBowWithStrings } from '../src/cinema/cineBow.js';
import { archerShotTimes, arrowFlight, drawAndLoose, archerShot, archerYaw, makeArrow, createArrowTrail } from '../src/cinema/cineArcherShot.js';
import { timeRamp, inPicture, judgeArrow, LETTERBOX } from '../src/cinema/cineCamera.js';

const F = 1 / 30, DEG = Math.PI / 180, VISIBLE = 1 - 2 * LETTERBOX;
const figure = name => makeFigure({
  name, scale: 1,
  leg: { size: [.25, .8, .25], faces: { all: '#555555' } },
  torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } },
  head: { size: [.5, .5, .5], faces: { all: '#888888' } },
});
const at = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new T.Vector3()); };
const bend = (a, b, c) => 180 - Math.acos(Math.max(-1, Math.min(1, a.clone().sub(b).normalize().dot(c.clone().sub(b).normalize())))) / DEG;
function lens(c) { const cam = new T.PerspectiveCamera(c.fov, 16 / 9, .05, 500); cam.position.copy(c.pos); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return cam; }
/** A point in the visible picture of a shot camera, by three's own projection: [across 0..1, down 0..1] or null when out. */
const seen = (c, p) => { const q = p.clone().project(lens(c)); return q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= VISIBLE ? [(q.x + 1) / 2, (1 - q.y / VISIBLE) / 2] : null; };

/** An archer at the origin and a target `dist` metres off along (dx, dz), the whole sequence made by one call. */
function scene(dist = 18, dx = 1, dz = 0, o = {}) {
  const archer = figure('archer'), target = figure('target'), rig = attachBowWithStrings(archer);
  const to = [dx * dist, 0, dz * dist], base = { x: 0, z: 0, yaw: archerYaw([0, 0, 0], to), twist: .3, headYaw: .9 };
  poseFigure(target, { x: to[0], z: to[2], yaw: Math.atan2(dx, dz) }); target.updateMatrixWorld(true);
  const seq = archerShot({ archer, rig, pose: q => poseFigure(archer, q), base, target, at: 10, ...o });
  return { archer, target, rig, seq, base };
}

describe('archerShotTimes: the sequence as film times', () => {
  it('holds the full draw 10 frames, releases on the 11th and cuts 5 frames after, as the reference does', () => {
    const t = archerShotTimes({ at: 10, distance: 18 });
    assert.equal(Math.round((t.release - t.anchor) * 30), 10); assert.equal(Math.round((t.cut - t.release) * 30), 5);
    assert.ok(t.drawAt > t.at && Math.round((t.anchor - t.drawAt) * 30) >= 12 && Math.round((t.anchor - t.drawAt) * 30) <= 18, 'the pull is on screen: 0.4-0.6 s (ARCHERY.md)');
    assert.equal(t.slowFrames, 53); assert.equal(Math.round((t.slowEnd - t.cut) * 30), 53);
    assert.deepEqual(t.shots.map(s => s.id), ['draw', 'loose', 'hit']);
    for (const s of t.shots) assert.ok(Math.abs(s.at * 30 - Math.round(s.at * 30)) < 1e-6, 'every cut is on a whole frame');
    assert.ok(t.hit > t.wideAt && t.hit - t.cutToHit >= 2 * F - 1e-9 && t.hit - t.cutToHit < 3 * F, 'the cut to the target is 2 frames before the arrow arrives: on the action');
  });
  it('its clock goes back to the release at the cut, runs 12 to 18 times slower for the 53 frames, and the arrow lands on the hit time', () => {
    const t = archerShotTimes({ at: 10, distance: 18, speed: 55 }), w = timeRamp(t.keys);
    assert.ok(Math.abs(w(t.cut) - t.release) < 1e-9, 'the first frame of the wide is the release again');
    for (let i = 0; i < 53; i++) { const r = 1 / w.rate(t.cut + i * F); assert.ok(r >= 12 - 1e-6 && r <= 18 + 1e-6, `frame ${i}: ${r.toFixed(1)} times slower`); }
    // by hand: 18 m at 55 m/s is 0.327 s of flight; the scene has run exactly that long when the film reaches `hit`
    assert.ok(Math.abs(t.flight - 18 / 55) < 1e-9); assert.ok(Math.abs(w(t.hit) - (t.release + 18 / 55)) < 1e-6, `${w(t.hit) - t.release}`);
    assert.ok(Math.abs(w.rate(t.hit + .2) - 1) < 1e-9, 'full speed from the arrival on');
  });
  it('a short flight (episode 2: 7 m) keeps a slow motion of 30 frames or more and the arrow in the air for the wide', () => {
    const t = archerShotTimes({ at: 0, distance: 7 }), w = timeRamp(t.keys);
    assert.ok(t.slowFrames >= 30 && t.slowFrames < 53, `${t.slowFrames} slow frames`);
    assert.ok(w(t.wideAt) - t.release < .9 * t.flight, 'when the lens has pulled out the arrow has still a tenth of its way to go');
    assert.ok(Math.abs(w(t.hit) - (t.release + 7 / 55)) < 1e-6);
  });
});

describe('arrowFlight: a real arc that lands on its cue', () => {
  it('leaves from the string, lands on the target at the time given, under gravity', () => {
    const fl = arrowFlight({ from: [0, 1.5, 0], to: [18, 1.2, 3], release: 4, time: .33 });
    assert.ok(fl.at(4).pos.distanceTo(new T.Vector3(0, 1.5, 0)) < 1e-9); assert.ok(fl.at(4.33).pos.distanceTo(new T.Vector3(18, 1.2, 3)) < 1e-9);
    assert.ok(fl.speed > 50 && fl.speed < 60, `a bow's speed: ${fl.speed.toFixed(1)} m/s`);
    // halfway it is above the straight line by g t^2 / 8 = 9.8 * 0.33^2 / 8 = 0.133 m
    assert.ok(Math.abs(fl.at(4.165).pos.y - (1.35 + 9.8 * .33 * .33 / 8)) < 1e-6);
    assert.ok(fl.at(4.01).dir.y > 0 && fl.at(4.32).dir.y < 0, 'nose up on the rise, down coming in');
    assert.ok(!fl.at(3.9).on && fl.at(4.1).on && fl.at(4.4).done);
  });
  it('with a speed instead, the low arc is solved and the time follows', () => {
    const fl = arrowFlight({ from: [0, 1.5, 0], to: [30, 1.5, 0], speed: 55 });
    assert.ok(Math.abs(fl.time - 30 / 55) < .01 && Math.abs(fl.speed - 55) < 1e-6); assert.ok(fl.at(fl.time).pos.distanceTo(new T.Vector3(30, 1.5, 0)) < 1e-6);
  });
});

describe('drawAndLoose: the body and the bow', () => {
  const archer = figure('archer'), rig = attachBowWithStrings(archer), target = new T.Vector3(18, 1.3, 0);
  const base = { x: 0, z: 0, yaw: archerYaw([0, 0, 0], target), twist: .3, headYaw: .9 };
  const shot = drawAndLoose(archer, { rig, pose: q => poseFigure(archer, q), base, target, release: 5, time: 18 / 55 });
  it('at full draw the bow arm is straight along the arrow and the string hand is at the chin, its elbow folded and level', () => {
    shot.at(5 - F);
    const bowArm = bend(at(archer.armL), at(archer.foreL), at(archer.handL)), stringArm = bend(at(archer.armR), at(archer.foreR), at(archer.handR));
    assert.ok(bowArm < 15, `the bow arm is bent ${bowArm.toFixed(0)} degrees at the elbow (straight: under 15; the round's first try was 94)`);
    assert.ok(stringArm > 40 && stringArm > bowArm + 30, `the string arm is folded ${stringArm.toFixed(0)} degrees (this short-armed test figure: 49; the cast figure of the test film: 92)`);
    assert.ok(at(archer.handR).distanceTo(at(archer.head)) < .45, 'the string hand by the chin');
    assert.ok(Math.abs(at(archer.foreR).y - at(archer.handR).y) < .12, 'its elbow level with the arrow, not dropped');
    const line = at(archer.handL).sub(at(archer.handR)).normalize(); assert.ok(Math.acos(line.dot(target.clone().sub(at(archer.handR)).normalize())) / DEG < 6, 'hand to hand points at the target');
  });
  it('the arrow is on the string until the release, then in the air at a bow\'s speed, and lands in the target', () => {
    const a = shot.arrow, mid = () => a.position.clone();
    shot.at(5 - 3 * F); const held = mid(); assert.ok(a.visible && held.distanceTo(at(archer.handR)) < a.userData.length / 2 + .12, 'its tail in the fingers of the string hand');
    assert.ok(held.distanceTo(at(archer.handR).lerp(at(archer.handL), .5)) < .3, 'between the hands');
    shot.at(5 + F); const one = mid(); shot.at(5 + 2 * F); const two = mid();
    assert.ok(one.distanceTo(held) > 1.2 && one.distanceTo(held) < 2.3, `one frame after the release it is ${one.distanceTo(held).toFixed(2)} m from the string (it left on the release frame: 55 m/s for a 30th of a second is 1.8 m)`);
    const v = two.distanceTo(one) * 30; assert.ok(v > 45 && v < 62, `${v.toFixed(1)} m/s in the frame after the release`);
    assert.ok(Math.abs(shot.flight.hit - (5 + 18 / 55)) < 1e-9);
    const end = shot.flight.at(shot.flight.hit), point = end.pos.clone().addScaledVector(end.dir, a.userData.length / 2);
    assert.ok(point.distanceTo(target) < .15, `its point is ${point.distanceTo(target).toFixed(2)} m from the mark: a hand's breadth inside it`);
  });
  it('at full speed the arrow leaves a streak as long as it went in the frame; in slow motion it leaves none', () => {
    shot.at(5 + F, 1); assert.ok(shot.streak.visible, 'the frame after the release');
    assert.ok(shot.streak.scale.z > 1.4 && shot.streak.scale.z < 2.0, `a streak ${shot.streak.scale.z.toFixed(2)} m long (55 m/s for a 30th of a second: 1.8)`);
    const tail = shot.arrow.position.clone().addScaledVector(shot.flight.at(5 + F).dir, -shot.arrow.userData.length / 2);
    assert.ok(shot.streak.position.distanceTo(tail) < shot.streak.scale.z / 2 + .01, 'behind the arrow, from its tail back');
    shot.at(5 + F, 1 / 15); assert.ok(!shot.streak.visible, 'the reference\'s slow-motion arrow is sharp in every frame');
    shot.at(5 - F, 1); assert.ok(!shot.streak.visible, 'and nothing before the release');
  });
  it('the string is drawn to the string hand through the pull and straight after the release', () => {
    shot.at(5 - 4 * F); assert.ok(rig.drawn.every(s => s.visible) && !rig.staticStr.visible);
    shot.at(5 + 2 * F); assert.ok(rig.drawn.every(s => !s.visible) && rig.staticStr.visible);
    assert.ok(shot.at(5 - 4 * F).drawn > .95 && shot.at(shot.times.draw + .02).drawn < .2, 'the pull is on the clock it was given');
  });
  it('the trail is sparks left where the arrow has been, gone a tenth of a scene-second later', () => {
    const sc = new T.Scene(), trail = createArrowTrail(sc), fl = shot.flight;
    assert.equal(trail.update(fl, 5 - .01), 0);
    const n = trail.update(fl, 5 + .1); assert.ok(n >= 6 && n <= 16, `${n} sparks behind an arrow 0.1 s out (the reference: 6-9 in its slow motion)`);
    const shown = trail.pool.filter(m => m.visible), ahead = fl.at(5 + .1).pos;
    for (const m of shown) assert.ok(m.position.distanceTo(fl.from) < ahead.distanceTo(fl.from) + .3, 'every spark is behind the arrow');
    assert.equal(trail.update(fl, fl.hit + .2), 0, 'gone after the arrival');
  });
});

describe('archerShot: the whole sequence from an archer, a target and a start time', () => {
  for (const [name, dx, dz] of [['along +x', 1, 0], ['along -z', 0, -1], ['on a diagonal', -.6, .8]]) {
    it(`a shot ${name}: the close-up, the slow wide, the pull-out and the arrival show what they are for`, () => {
      const { archer, target, seq } = scene(18, dx, dz), TM = seq.times, cam = id => seq.shots.find(s => s.id === id).cam;
      const pose = t => { seq.direct(seq.clock(t)); archer.updateMatrixWorld(true); };
      // 1. the lens goes in while he pulls: he grows 1.5 times or more from the first frame to the full draw, and both hands and the eye are in the picture there
      pose(TM.at); const s0 = inPicture(cam('draw')(TM.at), archer).size; pose(TM.anchor + F); const c1 = cam('draw')(TM.anchor + F), s1 = inPicture(c1, archer).size;
      assert.ok(s1 / s0 >= 1.5, `the archer goes from ${s0.toFixed(2)} to ${s1.toFixed(2)} of the picture's height while he pulls`);
      for (const [what, p] of [['the bow hand', at(archer.handL)], ['the string hand', at(archer.handR)], ['the head', at(archer.head).add(new T.Vector3(0, .25, 0))]]) assert.ok(seen(c1, p), `${what} is in the close-up at full draw`);
      const bowX = seen(c1, at(archer.handL))[0], strX = seen(c1, at(archer.handR))[0];
      assert.ok(Math.abs(bowX - strX) > .3 && Math.abs(bowX - strX) < .55, `the drawn arrow is ${Math.round(Math.abs(bowX - strX) * 100)}% of the picture's width (the reference: 44%)`);
      // the creep through the hold: 15% a second
      pose(TM.release - F); const s2 = inPicture(cam('draw')(TM.release - F), archer).size, creep = (s2 / s1 - 1) / (TM.release - F - TM.anchor - F);
      assert.ok(creep > .08 && creep < .25, `the lens creeps in ${(creep * 100).toFixed(0)}% a second at full draw (the reference: 15-20%)`);
      // 2. the slow wide: the archer about 62% of the height in the outer third, growing; the arrow in the picture on every frame, ending past the middle
      const loose = cam('loose'); pose(TM.cut + F);
      const m0 = inPicture(loose(TM.cut + F), archer); assert.ok(Math.abs(m0.size - .62) < .06, `the archer is ${(m0.size * 100).toFixed(0)}% of the height (the reference: 63%)`);
      assert.ok(Math.abs(m0.head.x - .5) > .15 && Math.abs(m0.head.x - .5) < .4, `his head is ${(m0.head.x * 100).toFixed(0)}% across (the reference: 23%: a third in from the edge)`);
      pose(TM.slowEnd - F); const m1 = inPicture(loose(TM.slowEnd - F), archer); assert.ok(m1.size / m0.size > 1.05 && m1.size / m0.size < 1.25, `he grows ${(m1.size / m0.size).toFixed(2)} times through it (the reference: 63% to 72%: 1.14)`);
      for (let i = 0; i < TM.slowFrames; i++) { const t = TM.cut + (i + .01) * F; assert.ok(seen(loose(t), seq.flight.at(seq.clock(t)).pos), `the arrow is in the picture on slow frame ${i}`); }
      const endX = seen(loose(TM.slowEnd - F), seq.flight.at(seq.clock(TM.slowEnd - F)).pos)[0], headX = m1.head.x;
      assert.ok(Math.abs(endX - headX) > .25, `by the end the arrow is ${Math.round(Math.abs(endX - headX) * 100)}% of the width from his head (the reference: 37-45%)`);
      assert.ok(endX > .12 && endX < .88, 'with picture still open ahead of it');
      // focus goes from the archer to the arrow
      const f0 = loose(TM.cut + 2 * F).lens.focus, f1 = loose(TM.slowEnd - F).lens.focus, toArcher = loose(TM.cut + 2 * F).pos.distanceTo(at(archer.head)), toArrow = loose(TM.slowEnd - F).pos.distanceTo(seq.flight.at(seq.clock(TM.slowEnd - F)).pos);
      assert.ok(Math.abs(f0 - toArcher) < .6 && Math.abs(f1 - toArrow) < .2, `focus ${f0.toFixed(1)} m on the archer (${toArcher.toFixed(1)}), then ${f1.toFixed(1)} m on the arrow (${toArrow.toFixed(1)})`);
      // 3. the pull-out: archer, arrow and target all in one picture
      const tw = TM.wideAt + F; pose(tw); const cw = loose(tw);
      assert.ok(seen(cw, at(archer.head)) && seen(cw, at(target.head)) && seen(cw, seq.flight.at(seq.clock(tw)).pos), 'the wide holds the archer, the arrow and what it is going to');
      assert.ok(cw.fov > loose(TM.cut + F).fov + 10, 'a wider lens than the slow motion\'s');
      const ax = seen(cw, at(archer.head))[0], tx = seen(cw, at(target.head))[0], rx = seen(cw, seq.flight.at(seq.clock(tw)).pos)[0];
      assert.ok((rx - ax) * (tx - ax) > 0 && Math.abs(rx - ax) < Math.abs(tx - ax), 'the arrow is between them, on its way');
      // 4. the arrival: the target in the picture as the arrow lands, at full speed; the same side of the line in every shot
      const ch = cam('hit')(TM.hit); assert.ok(seen(ch, seq.aim), 'the mark is in the picture when the arrow arrives');
      assert.ok(inPicture(ch, target).size > .8, 'and the one struck is the subject of the shot');
      assert.ok(ch.pos.clone().sub(at(target)).dot(new T.Vector3(dx, 0, dz).normalize()) < -.5, 'filmed from the archer\'s side of him: the arrow comes in across the picture, not at the lens');
      assert.ok(inPicture(ch, target).facing > .3, 'and his face is to the lens');
      const before = seq.flight.at(seq.clock(TM.hit - F)).pos, there = seq.flight.at(seq.clock(TM.hit)).pos; assert.ok(before.distanceTo(there) > 1.2, `full speed on the last frame: ${before.distanceTo(there).toFixed(2)} m in it`);
      const sideOf = c => Math.sign(new T.Vector3().crossVectors(new T.Vector3(dx, 0, dz), c.pos.clone().sub(at(archer))).y);
      assert.ok(sideOf(c1) === sideOf(loose(TM.cut + F)) && sideOf(c1) === sideOf(cw) && sideOf(c1) === sideOf(ch), 'all four lenses are on one side of the line of fire: the arrow never changes screen direction');
    });
  }
  it('the scene holds on the arrival for the hit-stop and is not caught up; the impact is the arrival', () => {
    const { seq } = scene(), TM = seq.times;
    assert.ok(Math.abs(seq.clock(TM.hit + 2 * F) - seq.clock(TM.hit)) < 1e-9, 'held 3 frames');
    assert.ok(Math.abs((seq.clock(TM.hit + 13 * F) - seq.clock(TM.hit)) - 10 * F) < 1e-6, 'then on at full speed, 3 frames behind');
    assert.ok(Math.abs(seq.impact.t - TM.hit) < 1e-9 && seq.impact.weight >= 3 && seq.impact.by === 'archer' && seq.impact.to === 'target');
    assert.ok(new T.Vector3(...seq.impact.at).distanceTo(seq.aim) < 1e-6);
  });
  it('what it hands the check passes the check, and fails it when the lens loses the arrow', () => {
    const { archer, target, seq } = scene(), frames = [];
    const kindOf = { draw: 'archerDraw', loose: 'arrowSlow', hit: 'free' };
    const draw = lose => { frames.length = 0; for (const s of seq.shots) for (let i = 0; i < s.frames; i++) { const t = s.at + (i + .001) * F; seq.direct(seq.clock(t)); const c = s.cam(t), p = seq.arrows[0].pos(t); frames.push({ t, shot: s.id, kind: kindOf[s.id], i, n: s.frames, arrow: p ? !!seen(lose && s.id === 'loose' ? { ...c, look: c.look.clone().add(new T.Vector3(0, 30, 0)) } : c, p) : null, target: !!seen(c, seq.aim), rate: seq.arrows[0].rate(t) }); } return judgeArrow(seq.arrows[0], frames).map(q => q.kind); };
    assert.deepEqual(draw(false), []);
    assert.ok(draw(true).includes('arrow-out'));
    assert.equal(seq.shots[0].kind, 'archerDraw'); assert.ok(target && archer);
  });
  it('makeArrow: its nose is its -z end', () => { const a = makeArrow({ length: 1 }); let min = 0; a.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); min = Math.min(min, o.position.z + o.geometry.boundingBox.min.z); } }); assert.ok(min <= -.45 && min >= -.56); });
});
