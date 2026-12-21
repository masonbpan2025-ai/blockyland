// War drums played like drums (src/cinema/cineDrum.js, film/guides/DRUMMING.md): the stick lands on the drum's sound
// (beatTimes, two strikes a beat, right then left), the strike is a fast whip and the lift slow, the stick bounces off
// the skin, and a stick in a drummer's fist points ahead of him onto the drum at the strike, never back into his body.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { drumStroke, drumPose, makeDrumStick, STROKE } from '../src/cinema/cineDrum.js';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';

for (const bpm of [90, 120, 170]) {
  test(`at ${bpm} bpm each stick lands on its sound: right on the beat, left half a beat later`, () => {
    const beat = 60 / bpm;
    for (let n = 1; n < 6; n++) {
      const tR = n * beat, tL = n * beat + beat / 2;
      assert.ok(drumStroke(tR, bpm, 'R').contact && drumStroke(tL, bpm, 'L').contact, `strike ${n}`);
      assert.ok(Math.abs(drumStroke(tR, bpm, 'R').arm - STROKE.hit) < 1e-9, 'the right arm at its lowest on the beat');
      assert.ok(!drumStroke(tR + beat * .25, bpm, 'R').contact, 'and not between strikes');
    }
  });
}

test('the strike is a whip (fast down, slow up), and the stick bounces off the skin', () => {
  const bpm = 120, beat = .5;
  // the fall from the top of the lift to the head takes 0.3 of the stroke, the climb back 0.7
  assert.ok(1 - STROKE.lift <= .32);
  // just after contact the arm is already coming up (the rebound), just before it was coming down fast
  const at = dt => drumStroke(beat * 3 + dt, bpm, 'R').arm;
  assert.ok(at(.03) > at(0) + .05, 'rebound');
  const vDown = (at(-.005) - at(-.025)) / .02, vUp = (at(.2) - at(.18)) / .02;
  assert.ok(Math.abs(vDown) > 2 * Math.abs(vUp), `down ${vDown.toFixed(1)} rad/s, up ${vUp.toFixed(1)} rad/s`);
  // the elbow cocks on the lift and opens into the strike
  assert.ok(drumStroke(beat * 3 + beat * .65, bpm, 'R').elbow > 1.2 && drumStroke(beat * 3, bpm, 'R').elbow < .3);
});

test('the stick is in the fist and lands ahead of the drummer, below his hands, at the strike', () => {
  const f = makeFigure({ name: 'drummer', scale: 1, leg: { size: [.25, .8, .25], faces: { all: '#555555' } }, torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
    arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } }, head: { size: [.5, .5, .5], faces: { all: '#888888' } } });
  const stick = makeDrumStick(f.handR);
  const p = drumPose(0, 120);
  poseFigure(f, { yaw: 0, armR: [p.armR, 0, 0], elbowR: p.elbowR });
  f.updateMatrixWorld(true);
  const hand = f.handR.getWorldPosition(new THREE.Vector3()), chest = f.chest.getWorldPosition(new THREE.Vector3());
  const butt = stick.localToWorld(new THREE.Vector3(0, 0, 0)), tip = stick.localToWorld(stick.userData.tip.clone());
  assert.ok(butt.distanceTo(hand) < .12, `gripped: the grip ${butt.distanceTo(hand).toFixed(2)} m from the fist`);
  assert.ok(tip.z < hand.z - .15, `the tip ahead of the fist (front is -z): tip ${tip.z.toFixed(2)}, hand ${hand.z.toFixed(2)}`);
  assert.ok(tip.z < chest.z - .4, 'well ahead of his chest, over the drum');
  assert.ok(tip.y < hand.y, 'coming down onto the head');
});

// ------------------------------------------------------------------ round 01 of the drumming skill test (2026-12-09)
// The drummer of drummer(): one list of strikes is the picture's and the sound's, the stroke is a cineGesture.js
// gesture on a rigged figure, and auditDrumming names what a viewer would. Each test below fails when the behaviour
// it names is broken (the mutations at the end are the proof for the check itself).
import { beatTimes, drumBeats, humanize, timingSpread, makeDrum, makeMallet, drumHead, drumAnswer, drummer, standAt, drumPoseAt, playDrums, auditDrumming, drumFace, makeDrumCover, coverPull, pullCover, DRUM_LIMITS } from '../src/cinema/cineDrum.js';
import * as G from '../src/cinema/cineGesture.js';

const rig = (name, scale = 1) => makeFigure({ name, scale, leg: { size: [.25, .75, .25], faces: { all: '#555555' } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.22, .75, .22], shoulderY: .6, faces: { all: '#777777' } }, head: { size: [.5, .625, .5], faces: { all: '#888888' } } });
const drumAt = (x = 3, z = 2, yaw = .4, o = {}) => { const d = makeDrum(o); d.position.set(x, 0, z); d.rotation.y = yaw; d.updateMatrixWorld(true); return d; };
const V3 = () => new THREE.Vector3();
const tipOver = (d, hand) => { d.fig.updateMatrixWorld(true); const H = drumHead(d.drum), tip = d.sticks[hand].localToWorld(d.sticks[hand].userData.tip.clone()), rel = tip.sub(H.C), h = rel.dot(H.n); return { h, rad: rel.addScaledVector(H.n, -h).length(), radius: H.radius }; };
const kinds = found => [...new Set(found.map(f => f.kind))].sort();

test('a beat is two strikes, right then left; a section of drumBeats is beatTimes; a doubling halves the gap at the order', () => {
  assert.deepEqual(beatTimes(0, 1.01, 120).map(t => +t.toFixed(3)), [0, .25, .5, .75, 1]);
  const march = drumBeats({ from: 2, to: 4, bpm: 90 });
  assert.deepEqual(march.map(s => +s.t.toFixed(4)), beatTimes(2, 4, 90, 2).map(t => +t.toFixed(4)));
  assert.deepEqual(march.slice(0, 4).map(s => s.hand), ['R', 'L', 'R', 'L']);
  const both = drumBeats([{ from: 0, to: 2, bpm: 90 }, { from: 2, to: 4, bpm: 180 }]), gaps = both.slice(1).map((s, i) => +(s.t - both[i].t).toFixed(4));
  assert.ok(gaps.slice(0, 5).every(g => g === +(30 / 90).toFixed(4)) && gaps.slice(-5).every(g => g === +(30 / 180).toFixed(4)), `gaps ${gaps}`);
  assert.equal(both.find(s => s.t >= 2).t, 2, 'the doubled beat starts on the order');
  assert.deepEqual(drumBeats({ from: 0, to: 2, bpm: 60, hands: 'R' }).map(s => [s.t, s.hand]), [[0, 'R'], [1, 'R']], 'one mallet: one strike a beat');
});

for (const bpm of [90, 120, 180]) {
  test(`a drummer at ${bpm} bpm: every stick is on the skin on its sound, off it before and after, and in the fist`, () => {
    const fig = rig('d' + bpm), strikes = drumBeats({ from: 1, to: 3.5, bpm }), d = drummer(fig, { drum: drumAt(), strikes, seed: 3 });
    for (const s of strikes) {
      d.play(s.t); const on = tipOver(d, s.hand);
      assert.ok(Math.abs(on.h) < .012 && on.rad < on.radius, `the ${s.hand} tip ${(on.h * 100).toFixed(1)} cm off the skin at ${s.t.toFixed(3)} s`);
      d.play(s.t - 2 / 30); assert.ok(tipOver(d, s.hand).h > .05, `the ${s.hand} tip is still coming down 2 frames before ${s.t.toFixed(3)} s`);
      d.play(s.t + 4 / 30); assert.ok(tipOver(d, s.hand).h > .04, `the ${s.hand} tip has left the skin 4 frames after ${s.t.toFixed(3)} s`);
    }
    for (let t = .5; t < 4; t += 1 / 30) {                    // the fist is on the shaft on every frame
      d.play(t); fig.updateMatrixWorld(true);
      for (const h of ['R', 'L']) { const st = d.sticks[h], a = st.localToWorld(st.userData.butt.clone()), b = st.localToWorld(st.userData.tip.clone()), p = fig['hand' + h].getWorldPosition(V3()); assert.ok(new THREE.Line3(a, b).closestPointToPoint(p, true, V3()).distanceTo(p) < .02, `the ${h} stick has left the fist at ${t.toFixed(2)} s`); }
    }
    assert.deepEqual(auditDrumming({ drummers: [d] }), [], 'and the check has nothing to name');
  });
}

test('the stroke is a whip: a slow lift, a fall in the last third, the elbow and the wrist doing it, the body on the beat', () => {
  const fig = rig('whip'), strikes = drumBeats({ from: 1, to: 4, bpm: 120 }), d = drummer(fig, { drum: drumAt(), strikes, seed: 5 });
  const a = strikes[4], b = strikes[6], N = 60, hs = [], elbows = [], wrists = [], heads = [];                       // one cycle of the right stick
  for (let j = 0; j <= N; j++) {
    d.play(a.t + (b.t - a.t) * j / N); hs.push(tipOver(d, 'R').h);
    const sh = fig.armR.getWorldPosition(V3()), el = fig.foreR.getWorldPosition(V3()), ha = fig.handR.getWorldPosition(V3()), tip = d.sticks.R.localToWorld(d.sticks.R.userData.tip.clone());
    const fore = ha.clone().sub(el), st = tip.sub(ha);     // the wrist: the stick's slope less the forearm's (cocked up, then down past the arm's line)
    elbows.push(sh.sub(el).angleTo(fore)); wrists.push(Math.asin(st.y / st.length()) - Math.asin(fore.y / fore.length())); heads.push(fig.head.getWorldPosition(V3()).y);
  }
  const top = hs.indexOf(Math.max(...hs)) / N;
  assert.ok(top > .6 && top < .85, `the top of the lift is at ${top.toFixed(2)} of the cycle (the guide: 0.7)`);
  assert.ok(Math.max(...hs) > .35, `a full stroke at a march lifts the tip ${Math.max(...hs).toFixed(2)} m`);
  const fall = hs[N - 3] - hs[N], climb = Math.max(...hs) / (top * N) * 3;
  assert.ok(fall > 2.5 * climb, `the tip falls ${fall.toFixed(2)} m in the last 3 samples, climbs ${climb.toFixed(2)} m in 3 on the lift`);
  assert.ok(hs[8] > .04 && hs[8] < .3, `the rebound: ${hs[8].toFixed(2)} m off the skin 2 frames after the strike`);
  const range = xs => Math.max(...xs) - Math.min(...xs);
  assert.ok(range(elbows) > .35 && range(wrists) > .7, `the elbow works ${range(elbows).toFixed(2)} rad and the wrist ${range(wrists).toFixed(2)}`);
  assert.ok(wrists[0] < -.2 && Math.max(...wrists) > .15, `the wrist is cocked up at the top (${Math.max(...wrists).toFixed(2)}) and snapped down on the skin (${wrists[0].toFixed(2)})`);
  assert.ok(range(heads) > .02 && heads[0] < Math.max(...heads) - .015, `the body plays: the head is ${range(heads).toFixed(3)} m lower on the strike`);
});

test('fresh drummers are milliseconds apart, never copies; tired ones are late, weak and ragged (the fade)', () => {
  const base = drumBeats({ from: 0, to: 3, bpm: 150 }), corps = u => [11, 12, 13, 14].map(seed => humanize(base, { seed, tired: u }));
  const fresh = timingSpread(corps(0)), flat = timingSpread(corps(.5)), spent = timingSpread(corps(1));
  assert.ok(fresh.max < .012 && fresh.mean > .001, `fresh: ${fresh.mean.toFixed(4)} s apart on average, ${fresh.max.toFixed(4)} at most`);
  assert.ok(flat.mean > 2 * fresh.mean && spent.mean > 1.5 * flat.mean && spent.mean > .03, `the spread grows: ${fresh.mean.toFixed(3)}, ${flat.mean.toFixed(3)}, ${spent.mean.toFixed(3)} s`);
  const tired = corps(1).flat(), mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
  assert.ok(tired.every(s => s.t >= s.of - .006), 'a tired stroke is late, never early');
  assert.ok(mean(tired.map(s => s.power)) < .75 && corps(1).some(l => l.length < base.length), 'weaker, and strokes are dropped');
  assert.ok(corps(1).every(l => l[0].of === base[0].t), 'the first stroke of a drum is never the one dropped');
  // a tired arm lifts less
  const lift = u => { const d = drummer(rig('t' + u), { drum: drumAt(), strikes: base, seed: 3, tired: u }); let top = 0; for (let t = 1; t < 2; t += 1 / 60) { d.play(t); top = Math.max(top, tipOver(d, 'R').h); } return top; };
  assert.ok(lift(1) < .75 * lift(0), `the tip's top: ${lift(0).toFixed(2)} m fresh, ${lift(1).toFixed(2)} m spent`);
});

test('a great drum that leans to its drummer, beaten with one mallet: on the skin on every sound', () => {
  const fig = rig('lord', 1.1), drum = drumAt(0, 0, -1.1, { radius: .78, height: .8, head: 1.12, tilt: .5 }), strikes = drumBeats({ from: 1, to: 5, bpm: 80, hands: 'R', power: 1.25 });
  const d = drummer(fig, { drum, strikes, hands: 'R', mallet: true, lift: 1.5 });
  for (const s of strikes) { d.play(s.t); const on = tipOver(d, 'R'); assert.ok(Math.abs(on.h) < .012 && on.rad < on.radius, `${(on.h * 100).toFixed(1)} cm off at ${s.t}`); }
  assert.deepEqual(auditDrumming({ drummers: [d] }), []);
  assert.ok(!d.sticks.L && d.sticks.R.name === 'mallet');
});

test('the mark at a drum is found from the reach, for a small and a tall drummer', () => {
  for (const scale of [.9, 1.15]) {
    const fig = rig('s' + scale, scale), drum = drumAt(5, -3, 2.2, { head: .86 * scale }), strikes = drumBeats({ from: 1, to: 2, bpm: 120 }), d = drummer(fig, { drum, strikes });
    const dx = d.mark.x - 5, dz = d.mark.z + 3;
    assert.ok(Math.abs(Math.atan2(dx, dz) - 2.2) < 1e-6 && Math.hypot(dx, dz) > .5 && Math.hypot(dx, dz) < 1.6, `he stands ${Math.hypot(dx, dz).toFixed(2)} m from it, on its +Z side`);
    for (const s of strikes) { d.play(s.t); assert.ok((d.P.last[s.hand]?.short ?? 0) < .005, 'the fist reaches its place'); assert.ok(Math.abs(tipOver(d, s.hand).h) < .012); }
  }
});

test('the sound is placed at the strikes themselves, louder for a harder stroke', () => {
  const calls = [], E = { warDrum: (t, o) => calls.push([t, o.gain, o.pitch]), fieldDrum: () => assert.fail('a war drum was asked for') };
  const strikes = humanize(drumBeats({ from: 0, to: 2, bpm: 120, accent: 4 }), { seed: 4 });
  assert.deepEqual(playDrums(E, strikes, { gain: .5 }), strikes.map(s => s.t));
  assert.deepEqual(calls.map(c => c[0]), strikes.map(s => s.t), 'one drum sound a strike, at its own time');
  assert.ok(calls[0][1] > calls[1][1] * 1.2, 'the accent is louder');
  const weak = []; playDrums({ warDrum: (t, o) => weak.push(o) }, [{ t: 0, hand: 'R', power: .4 }], { gain: .5 });
  assert.ok(weak[0].gain < .5 * .3 && weak[0].pitch < .98, 'a tired stroke is quiet and a little flat');
});

test('a crowd copy plays a list of strikes with the same arm as a steady beat', () => {
  const strikes = drumBeats({ from: 0, to: 6, bpm: 120 });
  for (const t of [2.0, 2.1, 2.3, 2.45, 3.2]) { const a = drumPose(t, 120), b = drumPoseAt(t, strikes); assert.ok(Math.abs(a.armR - b.armR) < 1e-6 && Math.abs(a.armL - b.armL) < 1e-6 && Math.abs(a.elbowR - b.elbowR) < 1e-6, `at ${t}`); }
});

test('a cover lies on the drum, comes away in the hand, and ends on the ground', () => {
  const drum = drumAt(0, 0, 0), cover = makeDrumCover(drum), hand = new THREE.Object3D(), land = new THREE.Vector3(2.2, 0, .6);
  const pull = coverPull(cover, drum, { hand, grab: 1, free: 1.3, land }), H = drumHead(drum);
  hand.position.copy(pull.grip); hand.updateMatrixWorld(true); pull.pose(.5); cover.updateMatrixWorld(true);
  assert.ok(cover.position.distanceTo(H.C) < 1e-6 && cover.userData.cover.grip.getWorldPosition(V3()).distanceTo(pull.grip) < 1e-6, 'on the drum, its rim where the hand will take it');
  hand.position.set(1.0, 1.5, .9); hand.updateMatrixWorld(true); pull.pose(1.2); cover.updateMatrixWorld(true);
  assert.ok(cover.userData.cover.grip.getWorldPosition(V3()).distanceTo(hand.position) < 1e-6, 'its rim is in the hand while it is pulled');
  assert.ok(cover.userData.cover.flaps[0].rotation.x < -.3, 'its panels fly out');
  pull.pose(pull.marks.down + .5);
  assert.ok(Math.hypot(cover.position.x - land.x, cover.position.z - land.z) < 1e-6 && cover.position.y < .1, 'on the ground where it was thrown');
  const g = pullCover(rig('p'), { at: pull.grip });
  assert.ok(g.marks.on < g.marks.grab && g.marks.grab < g.marks.free && g.R.some(k => k.world === pull.grip), 'the arm goes to the rim, closes, tears it away');
});

test('a drummer\'s face: set while he plays, a shout on an accent, pain when he is spent', () => {
  const strikes = drumBeats({ from: 1, to: 3, bpm: 120, accent: 8, accentBy: .3 });
  const fresh = drumFace('d', strikes), spent = drumFace('d', strikes, { tired: () => 1 });
  assert.ok(fresh.every((b, i) => !i || b.t >= fresh[i - 1].t) && fresh[0].emotion === 'resolve' && fresh.some(b => b.emotion === 'shout'));
  assert.ok(spent[0].emotion === 'pain' && !spent.some(b => b.emotion === 'shout') && spent.at(-1).emotion === 'groggy');
});

// The check itself: each fault the guide names, put into a drummer on purpose, is named by its own kind.
test('auditDrumming names each fault: late sticks, sticks out of the fist, a shoulder swing, no whip, a dead stick, a tip through the skin, copies', () => {
  const strikes = drumBeats({ from: 1, to: 3, bpm: 120 });
  const audit = (fault, o = {}) => auditDrumming({ drummers: [drummer(rig('m'), { drum: drumAt(), strikes, seed: 3, fault, ...o })] });
  assert.deepEqual(kinds(audit({})), [], 'a clean drummer: nothing');
  assert.ok(kinds(audit({ late: .15 })).includes('off-sound'), 'sticks that land 0.15 s after the sound');
  assert.deepEqual(kinds(audit({ float: true })).filter(k => k === 'floating-stick'), ['floating-stick'], 'sticks beside the hands');
  const sw = kinds(audit({ shoulder: true })); assert.ok(sw.includes('shoulder-swing') && sw.includes('off-sound'), `arms swung from the shoulder: ${sw}`);
  assert.ok(kinds(audit({ even: true })).includes('no-whip'), 'a stick that comes down as slowly as it goes up');
  assert.ok(kinds(audit({ dead: true })).includes('no-rebound'), 'a stick that stays on the skin');
  assert.ok(kinds(audit({ deep: true })).includes("through-skin"), "a tip under the skin");
  // a stick that lands only 2 frames late is caught too (the limit is the tip 3 cm off the skin on the sound's frame)
  assert.ok(kinds(audit({ late: 2 / 30 })).includes('off-sound'));
  const drum2 = drumAt(6, 2), a = drummer(rig('a'), { drum: drumAt(), strikes, seed: 3 }), b = drummer(rig('b'), { drum: drum2, strikes, seed: 4 });
  assert.deepEqual(kinds(auditDrumming({ drummers: [a, b] })), ['in-step'], 'two drummers given the same list strike as copies');
  const c = drummer(rig('c'), { drum: drumAt(), strikes: humanize(strikes, { seed: 21 }), seed: 3 }), e = drummer(rig('e'), { drum: drum2, strikes: humanize(strikes, { seed: 22 }), seed: 4 });
  assert.deepEqual(auditDrumming({ drummers: [c, e] }), [], 'each with his own list: nothing');
  assert.ok(DRUM_LIMITS.onSkin <= .03 && DRUM_LIMITS.together >= .001);
});

// ---------------------------------------------------------------------------------------------------------------------
// The skill's test film (film/guides/tests/DRUMMING/STORY.md), its whole performance on box figures, as study.mjs plays
// it. What is asked for is the story's, not the code's: a march doubled on an order; three drums that go strong, flatter,
// ragged; a cloth torn off a great drum that touches nobody; every drummer filmed from the front; cuts on a strike.
const { moves: film } = await import('../film/guides/tests/DRUMMING/study.mjs');
const { AT: FILM_AT, BEATS: FILM_BEATS } = await import('../src/cinema/skillTests/drummingStory.js');

test('the test film: nothing to name in its drumming, and its "before" stretch is named', () => {
  assert.deepEqual(film.check().map(f => `${f.kind} ${f.who} ${f.t.toFixed(2)}`), []);
  const before = kinds(film.check({ before: true }));
  for (const k of ['off-sound', 'floating-stick', 'shoulder-swing']) assert.ok(before.includes(k), `the "before" shows ${k}: ${before}`);
});

test('the test film: the beat doubles on the order, and the three drums go strong, flatter, ragged, then answer as one', () => {
  const within = sec => film.lists.map(l => l.filter(s => s.t >= sec.from - .05 && s.t < sec.to + .3));
  const gaps = sec => { const l = within(sec)[0]; return l.slice(1).map((s, i) => s.t - l[i].t); }, median = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  assert.ok(Math.abs(median(gaps(FILM_BEATS.march)) / median(gaps(FILM_BEATS.double)) - 2) < .08, 'twice the strokes after the order');
  assert.ok(film.lists.every(l => l.some(s => Math.abs(s.t - FILM_AT.double) < .015)), 'the doubled beat starts on the cut, for every drummer');
  const mean = sec => { const all = within(sec).flat(); return all.reduce((a, s) => a + s.power, 0) / all.length; };
  const [s1, s2, s3, s4] = [FILM_BEATS.first, FILM_BEATS.second, FILM_BEATS.third, FILM_BEATS.answer].map(sec => timingSpread(within(sec)).mean);
  assert.ok(s1 < .015 && s4 < .015, `the first drum and the answer are heard as one stroke: ${s1}, ${s4}`);
  assert.ok(s2 > 2 * s1 && s3 > 1.3 * s2 && s3 > .04, `the second spreads, the third is ragged: ${s1} ${s2} ${s3}`);
  assert.ok(mean(FILM_BEATS.first) > 1.3 * mean(FILM_BEATS.second) && mean(FILM_BEATS.second) > 1.3 * mean(FILM_BEATS.third), 'each drum weaker than the one before');
  const count = sec => within(sec).reduce((a, l) => a + l.length, 0);
  assert.ok(count(FILM_BEATS.third) < 4 * within(FILM_BEATS.first)[0].length + 4 * (FILM_BEATS.third.to - FILM_BEATS.first.to + FILM_BEATS.first.from - FILM_BEATS.third.from) * 5, 'strokes are dropped in the third');
});

test('the test film: the cloth torn off the great drum touches no drum and no drummer beside it', () => {
  const m = film.pull.marks, p = new THREE.Vector3(); let into = 0, flown = 0;
  for (let t = m.grab; t <= m.down + .2; t += 1 / 30) {
    film.all(t); film.cover.updateMatrixWorld(true);
    film.cover.traverse(o => {
      const pos = o.geometry?.attributes?.position; if (!pos) return;
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        for (const [k, d] of film.drums.entries()) {
          const h = drumHead(d), r = Math.hypot(p.x - h.C.x, p.z - h.C.z), b = film.marks.corps[k];
          if (r < h.radius + .05 && p.y < h.C.y + .03) into++;
          if (Math.hypot(p.x - b.x, p.z - b.z) < .4 && p.y < 3 + 2.1) into++;
        }
      }
    });
    flown++;
  }
  assert.ok(flown > 15 && into === 0, `${into} points of the cloth inside a drum or a drummer`);
  film.all(m.down + .3); film.cover.updateMatrixWorld(true);
  const lies = new THREE.Box3().setFromObject(film.cover);
  assert.ok(lies.max.y < 3 + .5 && lies.max.z < -.9, 'it lies on the ground in front of the row');
});

test('the test film: every drummer is filmed from the front, and a cut inside a stretch of drumming falls on a strike', () => {
  // the beat: every drum's strikes, those of one stroke (milliseconds apart) as one time
  const beat = []; for (const x of [...film.lists.flat(), ...film.lordStrikes, ...film.beforeStrikes].sort((a, b) => a.t - b.t)) if (!beat.length || x.t - beat.at(-1) > .04) beat.push(x.t);
  let on = 0;
  for (const [i, s] of film.shots.entries()) {
    const cam = s.cam(s.at + .1), c = cam.pos;
    for (const p of film.players) assert.ok(c.z < p.mark.z - .5, `shot ${i + 1} is in front of ${p.name}`);
    if (!i) continue;
    // the drumming goes on through the cut when the stroke after the last one before it comes at that beat's own spacing
    const b = beat.filter(t => t < s.at - .02), last = b.at(-1), gap = last - b.at(-2);
    if (b.length > 1 && s.at - last <= 1.3 * gap && beat.some(t => t > last + .02 && t <= last + 1.3 * gap)) { on++; assert.ok(beat.some(t => Math.abs(t - s.at) <= .02), `the cut at ${s.at.toFixed(2)} s is on a strike`); }
  }
  assert.ok(on >= 8, `${on} cuts inside drumming were read`);
});

test('the skin gives under a blow and stays above its hoop: a drum head never goes dark on the frame of a strike', () => {
  for (const o of [{}, { radius: .8, height: .74, head: 1.02, sides: 16 }]) {
    const drum = makeDrum(o), d = drum.userData.drum;
    const hoops = d.body.children.filter(m => m.geometry?.parameters?.openEnded === false && m.geometry.parameters.radiusTop > d.radius + .03);
    const hoopTop = Math.max(...hoops.map(m => m.position.y + m.geometry.parameters.height / 2)), skinTop = () => d.skin.position.y + d.skin.geometry.parameters.height / 2;
    assert.ok(hoops.length >= 1 && hoopTop < 0, 'the hoop\'s top face is under the skin at rest');
    for (const power of [.4, 1, 1.3, 1.45, 3]) {
      let low = 9, gave = 0;
      for (let dt = 0; dt < .4; dt += 1 / 240) { drumAnswer(drum, [{ t: 1, hand: 'R', power }], 1 + dt); low = Math.min(low, skinTop()); gave = Math.max(gave, -skinTop()); }
      assert.ok(low > hoopTop + .002, `at power ${power} the skin sinks to ${low.toFixed(4)}, the hoop's face is at ${hoopTop.toFixed(4)}`);
      assert.ok(gave > .003, 'and it does give');
    }
    drumAnswer(drum, [{ t: 1, hand: 'R', power: 1 }], 3); assert.ok(Math.abs(skinTop()) < 1e-9, 'at rest again');
  }
});

// A drum whose skin is above the drummer's hips (a colossal drum of a set, 1.06 m for a 2.1 m figure): from the ground the
// mallet stops short of the skin; a step under him (`y`) brings the skin to his hips. Off by default: he stands on the
// drum's own ground. (Clip 13 of episode 2, 2026-12-12: 29 of 29 strokes were `off-sound` by 6-7 cm.)
test('a drummer on a step (`y`) at a tall great drum: his mark is on the step, found from the reach at that height, and the stick is on the skin on its sound', () => {
  const tall = { radius: .95, height: .9, head: 1.06, sides: 16, tilt: .14 }, strikes = [.2, 1.05, 1.9].map(t => ({ t, hand: 'R', power: 1.4, bpm: 70 }));
  const drum0 = drumAt(3, 2, .4, tall), ground = drummer(rig('ground'), { drum: drum0, strikes, hands: 'R', mallet: true, lift: 1.5 });
  assert.equal(ground.mark.y, 0, 'without `y` he stands on the drum\'s own ground');
  const drum1 = drumAt(3, 2, .4, tall), up = drummer(rig('step'), { drum: drum1, strikes, hands: 'R', mallet: true, lift: 1.5, y: .2 });
  assert.equal(up.mark.y, .2, 'with `y` his mark is at that height');
  const off = d => auditDrumming({ drummers: [d] }).filter(f => f.kind === 'off-sound').length;
  assert.equal(off(up), 0, 'on the step every stroke is on the skin on its sound');
  assert.ok(off(ground) >= off(up), 'and never worse than from the ground');
});
