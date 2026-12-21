// The game's ender dragon rigged for films (src/cinema/cineDragon.js; film/guides/ARMY_RUSH_BATTLE.md, "A dragon").
// What a viewer can see, held as numbers:
//   - a foot that is planted does not slide (the horse-riding skill's first rule, kept for the dragon);
//   - the body's sizes are the game's own (src/mobs.js spawnEnderDragon: a body of 1.6 x 1.6 x 4.27 m);
//   - a flying dragon points along its way, noses up as it climbs and banks into its turns;
//   - its wings beat (the tips above and below the shoulders in turn), and fold when it stands;
//   - its breath goes from its mouth to where it is aimed and lies on the ground there, and is gone when it stops;
//   - a thing thrown follows a thrown thing's arc (hand calculations in the tests) and stays where it lands.
// The reference the stride and the flight are held to is film/references/skill-tests/ARMY_RUSH_BATTLE/
// PILLAGER_RUSH_NOTES.md section 7 (the dragon strides behind the front rank, legs stepping, not sliding).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFilmDragon, flight, stride, strideFeet, mixState, breathPuffs, flung, DRAGON, yawOf, hideAlbedo, BREATH, TUCK } from '../src/cinema/cineDragon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

test('the body is the game\'s: 1.6 x 1.6 x 4.27 m at size 1, scaled by size', () => {
  const d = createFilmDragon({ size: 1 }); d.pose({ x: 0, y: 0, z: 0, yaw: 0, air: 1 });
  const box = new THREE.Box3().setFromObject(d.parts.body), s = box.getSize(V());
  assert.ok(Math.abs(s.x - 1.6) < .01 && Math.abs(s.y - 1.6) < .01 && Math.abs(s.z - 4.27) < .01, `body ${s.x.toFixed(2)} x ${s.y.toFixed(2)} x ${s.z.toFixed(2)}`);
  const big = createFilmDragon({ size: 1.5 }); big.pose({ x: 0, y: 0, z: 0, yaw: 0, air: 1 });
  const s2 = new THREE.Box3().setFromObject(big.parts.body).getSize(V());
  assert.ok(Math.abs(s2.z - 4.27 * 1.5) < .02, 'the body scales with size');
});

test('it faces -z at yaw 0, as every film figure does: the head is ahead of the tail', () => {
  const d = createFilmDragon({ size: 1.4 }); d.pose({ x: 0, y: 0, z: 0, yaw: 0, air: 1 });
  const head = d.head.getWorldPosition(V()), tail = d.tail[4].getWorldPosition(V());
  assert.ok(head.z < -3 && tail.z > 3, `head z ${head.z.toFixed(2)}, tail z ${tail.z.toFixed(2)}`);
  d.pose({ x: 0, y: 0, z: 0, yaw: Math.PI / 2, air: 1 });   // (yaw +90 degrees: a film figure then faces -x)
  assert.ok(d.head.getWorldPosition(V()).x < -3, 'turned to -x at yaw pi/2');
});

test('a planted foot stays where it is planted, through a walk and through a run', () => {
  for (const speed of [1.5, 5.8]) {
    const go = stride([[0, 0, 0], [10, -speed * 10, 0]], { size: 1.4, ground: 3 }), d = createFilmDragon({ size: 1.4 });
    const last = [null, null, null, null]; let worst = 0, stances = 0, swings = 0;
    for (let f = 30; f < 270; f++) {
      const st = go(f / 30); d.pose(st);
      st.feet.forEach((p, i) => { if (st.planted[i]) { if (last[i]) worst = Math.max(worst, Math.hypot(p[0] - last[i][0], p[2] - last[i][2])); last[i] = p; stances++; assert.ok(Math.abs(p[1] - 3) < 1e-6, 'a planted foot is on the ground'); } else { last[i] = null; swings++; } });
      // the rig reaches its feet: each sole is where the stride put it (within 6 cm: the legs are long enough)
      st.feet.forEach((p, i) => { if (!st.planted[i]) return; const s = d.soleWorld(i); assert.ok(Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]) < .06, `at ${speed} m/s, frame ${f}, foot ${i}: the sole is ${Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]).toFixed(3)} m from its place`); });
    }
    assert.ok(worst < 1e-6, `at ${speed} m/s a planted foot slid ${worst.toFixed(4)} m`);
    assert.ok(stances > 200 && swings > 100, 'feet both stand and swing');
  }
});

test('a swinging foot leaves the ground and lands ahead of where it left', () => {
  const path = s => ({ x: -s, z: 0, yaw: yawOf(-1, 0) }); let up = 0;
  const a = strideFeet(path, 0, { L: 5, size: 1.4 }), places = [];
  for (let s = 0; s < 10; s += .05) { const f = strideFeet(path, s, { L: 5, size: 1.4 })[0]; if (!f.planted) up = Math.max(up, f.p[1]); else if (!places.length || Math.abs(places.at(-1) - f.p[0]) > .1) places.push(f.p[0]); }
  assert.ok(up > .3, `the foot lifts ${up.toFixed(2)} m`);
  assert.ok(places.length >= 2 && Math.abs((places[0] - places[1]) - 5) < 1e-6, 'each place is one stride further on its way');
  assert.equal(a.length, 4);
});

test('a flying dragon points along its way, noses up in a climb and banks into a turn', () => {
  const level = flight([[0, 0, 20, 0], [4, -60, 20, 0]], { size: 1.4 }), s = level(2);
  assert.ok(Math.abs(s.yaw - yawOf(-1, 0)) < .01, 'yaw along its way');
  assert.ok(Math.abs(s.speed - 15) < .5, `it covers its keys: ${s.speed.toFixed(1)} m/s`);
  assert.ok(Math.abs(s.roll) < .05 && Math.abs(s.pitch) < .05, 'level and unbanked on a straight, level path');
  const climb = flight([[0, 0, 10, 0], [4, -40, 30, 0]], { size: 1.4 })(2);
  assert.ok(climb.pitch > .15, `nose up in a climb: ${climb.pitch.toFixed(2)}`);
  // a turn to its right (from flying -x round toward -z... seen from above, clockwise): banked right (roll > 0)
  const turn = flight([[0, 30, 20, 0], [2, 0, 20, -8], [4, -22, 20, -30], [6, -30, 20, -60]], { size: 1.4 })(3);
  assert.ok(turn.roll > .1, `banked into a right turn: roll ${turn.roll.toFixed(2)}`);
});

test('the wings beat in flight and are folded on the ground', () => {
  const d = createFilmDragon({ size: 1.4 }), go = flight([[0, 0, 20, 0], [6, -80, 20, 0]], { size: 1.4 });
  const tipY = () => { const w = d.wings[0]; return w.tip.localToWorld(V(DRAGON.wing.bone, 0, 0)).y - w.sh.getWorldPosition(V()).y; };
  let hi = -9, lo = 9, flips = 0, prev = 0;
  for (let f = 0; f < 150; f++) { const st = go(f / 30); d.pose(st); const y = tipY(); hi = Math.max(hi, y); lo = Math.min(lo, y); const sgn = Math.sign(st.flap - .12); if (sgn && prev && sgn !== prev) flips++; if (sgn) prev = sgn; }
  assert.ok(hi > 2 && lo < -1, `the tips go above and below the shoulders: ${lo.toFixed(1)} to ${hi.toFixed(1)} m`);
  assert.ok(flips >= 8 && flips <= 16, `between 0.8 and 1.6 beats a second: ${flips} half-beats in 5 s`);
  const st = stride([[0, 0, 0], [5, -10, 0]], { size: 1.4 })(2); d.pose(st);
  const left = d.wings[0].tip.localToWorld(V(DRAGON.wing.bone, 0, 0)), sh = d.wings[0].sh.getWorldPosition(V());
  assert.ok(Math.hypot(left.x - sh.x, left.z - sh.z) < DRAGON.wing.bone * 1.4 * 1.1, 'folded: the wing tip is within a bone\'s length of the shoulder, seen from above');
  assert.equal(st.fold, 1);
});

test('a take-off goes from the stride to the flight without a jump', () => {
  const walk = stride([[0, 0, 0], [4, -20, 0]], { size: 1.4 }), fly = flight([[2, -10, 1.4 * DRAGON.stand, 0], [5, -50, 16, 0]], { size: 1.4 });
  let prev = null, worst = 0;
  for (let f = 60; f <= 105; f++) { const t = f / 30, st = mixState(walk(t), fly(t), (t - 2) / 1.2), y = st.y + st.up; if (prev !== null) worst = Math.max(worst, Math.abs(y - prev)); prev = y; }
  assert.ok(worst < .5, `the body moves ${worst.toFixed(2)} m a frame at most through the take-off`);
  assert.equal(mixState(walk(2), fly(2), 0).air, 0); assert.equal(mixState(walk(3.2), fly(3.2), 1).air, 1);
});

test('the breath leaves the mouth, reaches where it is aimed, lies there, and stops', () => {
  const from = () => [0, 12, 0], to = () => [-18, 0, 0], st = { from, to, t0: 1, t1: 2, seed: 3 };
  assert.equal(breathPuffs(st, .9).puffs.length, 0);
  const early = breathPuffs(st, 1.1).puffs; assert.ok(early.length > 5, 'puffs from the first frames');
  for (const p of early) assert.ok(p.p[1] > 4, 'a tenth of a second after it starts, nothing has reached the ground');   // (21.6 m at 30 m/s takes 0.72 s)
  const full = breathPuffs(st, 1.9);
  const near = full.puffs.filter(p => Math.hypot(p.p[0] - 0, p.p[1] - 12, p.p[2]) < 3).length, far = full.puffs.filter(p => p.p[1] < 2.5 && Math.hypot(p.p[0] + 18, p.p[2]) < 9).length;
  assert.ok(near > 3 && far > 10, `it is a stream from the mouth (${near} puffs there) to the ground (${far} there)`);
  assert.ok(full.ground.length > 0 && full.ground.every(g => Math.hypot(g.p[0] + 18, g.p[2]) < 1e-6), 'it scorches the ground where it was aimed');
  assert.equal(breathPuffs(st, 5).puffs.length, 0, 'three seconds after it stops there is no breath in the air');
  assert.ok(breathPuffs(st, 5).ground.length > 0, 'the scorched ground stays');
});

test('a thrown thing flies a thrown thing\'s arc and stays where it lands', () => {
  // by hand: thrown from 4 m up at 6 m/s along -x and 7 m/s up, over ground at 1: it tops out 7*7/(2*9.8) = 2.5 m above
  // where it left; it lands when 4 + 7t - 4.9t^2 = 1: t = (7 + sqrt(49 + 58.8)) / 9.8 = 1.774 s, 10.64 m on
  const fn = flung({ from: [0, 4, 0], vel: [-6, 7, 0], at: 10, ground: 1, slide: 0 });
  assert.equal(fn(9.9), null);
  assert.ok(Math.abs(fn.apex - 2.5) < .01, `apex ${fn.apex}`);
  assert.ok(Math.abs(fn.land - 11.774) < .005, `lands at ${fn.land}`);
  assert.ok(Math.abs(fn.spot[0] + 10.64) < .02 && fn.spot[1] === 1, `at ${fn.spot}`);
  const top = fn(10 + 7 / 9.8); assert.ok(top.air && Math.abs(top.p[1] - 6.5) < .01, 'at the top of its arc');
  const after = fn(13), later = fn(20); assert.ok(!after.air && after.p[1] === 1 && Math.abs(after.p[0] - later.p[0]) < 1e-9, 'it lies where it landed');
});

test('the hide has a floor: the game\'s dark sheet is read as a hide, not as a black cut-out', () => {
  // the game's sheet: the hide about 35/255 in sRGB (1.7% in linear light), the grey bones about 150/255 (31%)
  const lin = c => (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)), hide = hideAlbedo(lin(35 / 255)), bone = hideAlbedo(lin(150 / 255));
// (round 02 of the alliance-rush test: at 9% it read as black boxes in shade and against the sun, and its bones, three times lighter, as white sticks)
  assert.ok(hide > .13 && hide < .17, `the hide reflects ${(hide * 100).toFixed(1)}% (13-17%: read in shade and against the sun)`);
  assert.ok(bone > hide * 1.8 && bone < .36, `the bones stay lighter than the hide, and are not white sticks: ${(bone * 100).toFixed(1)}%`);
  assert.equal(hideAlbedo(0), 0, 'the sheet\'s empty pixels stay empty');
  assert.ok(hideAlbedo(lin(40 / 255)) > hideAlbedo(lin(30 / 255)), 'the scales\' own light and dark stay in order');
});

test('in flight the legs are tucked: the feet trail behind the hips and hang little', () => {
  // (round 01 of the alliance-rush test flew with all four legs hanging straight down, a standing figure in the sky: the tuck turned the thighs the wrong way)
  const d = createFilmDragon({ size: 1 }), go = flight([[0, 0, 20, 0], [6, -80, 20, 0]], { size: 1 });
  for (const t of [1, 2.3, 3.7]) { d.pose(go(t)); d.updateMatrixWorld(true);
    d.legs.forEach((L, i) => { const hip = L.hip.getWorldPosition(V()), sole = d.soleWorld(i), len = L.D.a + L.D.b + L.D.sole, behind = sole.z - hip.z, drop = hip.y - sole.y;   // (it flies toward -x at this yaw; "behind" is along its own tail: measured below in its own frame)
      const back = V(0, 0, -1).transformDirection(d.body.matrixWorld), trail = sole.clone().sub(hip).dot(back);
      assert.ok(trail > .5 * len, `leg ${i} at ${t} s: the foot trails ${trail.toFixed(2)} m behind its hip (over half of a ${len.toFixed(2)} m leg)`);
      assert.ok(drop < .6 * len, `leg ${i} at ${t} s: the foot hangs ${drop.toFixed(2)} m under its hip (under 0.6 of the leg; hanging straight it is ${len.toFixed(2)})`);
      void behind; }); }
  // on the ground nothing is tucked: the soles are on it
  const st = stride([[0, 0, 0], [5, -10, 0]], { size: 1 })(2); d.pose(st); for (let i = 0; i < 4; i++) assert.ok(d.soleWorld(i).y < 1.2, 'a walking dragon stands on its feet');
  assert.ok(TUCK.fore[0] > 0 && TUCK.hind[0] > 0, 'the thighs fold back (the game\'s own flight pose: positive about x)');
});

test('the breath is bright and washes nothing: no colour over 1, a narrow stream, a low cloud', () => {
  // (round 01: a "hot" colour of 1.6 on unlit cubes whitened every frame the breath filled, and 1.9 m cubes buried the men it fell on)
  for (const k of ['hot', 'mid', 'cool']) for (const c of BREATH[k]) assert.ok(c <= 1 && c >= 0, `BREATH.${k} stays inside 0-1 (a cube brighter than 1 is white on the screen): ${BREATH[k]}`);
  assert.ok(Math.max(...BREATH.hot) >= .95, 'and its hottest colour is still at full brightness in one channel');
  assert.ok(BREATH.size[1] <= 1.1 && BREATH.cloud[1] <= 1.1, 'no cube over 1.1 m');
  const from = () => [0, 12, 0], to = () => [-18, 0, 0], st = { from, to, t0: 1, t1: 2, seed: 3 }, dist = Math.hypot(18, 12);
  for (const t of [1.3, 1.6, 1.9, 2.3, 2.7]) for (const p of breathPuffs(st, t).puffs) {
    assert.ok(p.size <= 1.1, `a cube of ${p.size.toFixed(2)} m at ${t} s`);
    for (const c of p.c) assert.ok(c <= 1);
    if (p.cloud) assert.ok(p.p[1] + p.size / 2 < 1.8, `the cloud stays under a standing man's head: its top at ${(p.p[1] + p.size / 2).toFixed(2)} m`);
    else { // the stream: how far a puff is from the line from the mouth to the ground, against how far along it is
      const u = Math.max(0, Math.min(1, ((p.p[0] - 0) * -18 + (p.p[1] - 12) * -12) / (dist * dist))), on = [0 + -18 * u, 12 + -12 * u, 0], off = Math.hypot(p.p[0] - on[0], p.p[1] - on[1], p.p[2] - on[2]);
      assert.ok(off < .08 * dist * u + .01, `a narrow stream: ${off.toFixed(2)} m off its line ${(u * dist).toFixed(1)} m out`); } }
});
