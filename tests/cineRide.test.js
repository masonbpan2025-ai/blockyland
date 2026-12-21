// The riding skill's tools (src/cinema/cineRide.js; film/guides/HORSE_RIDING.md). What a viewer would see on a paused
// frame is measured on the posed horse and rider. The expected numbers are the reference's (outputs/skill-tests/
// horse-riding/round-01/REFERENCE.md: horse-archery 77.60-78.57 s, read frame by frame: a gallop stride of 12 frames,
// the two hinds 1-2 frames apart, then the two fores, 4 frames with no hoof down, nose up 5-8 degrees in the hind
// stance and down 10-15 at the end of the fore stance, 15-20 cm higher in the air; 17.2-17.9 s: a turn leaning 30
// degrees; 24.0-25.0 s: a rear of 55-60 degrees held 14 frames or more; 4.6-6.0 s: a walking hoof that stays on its
// spot), a horse's own gaits (four even beats; diagonal pairs; three beats: any riding manual) or arithmetic written
// out here (a stride is as long as the speed times its time). Nothing is taken from the code under test.
// Every test runs at two sizes of horse: round 01's 1.12 and the user's "about 50% bigger", 1.68 (2026-11-27). A horse
// k times as big (k = 1.68 / 1.12 = 1.5) takes each gait in the same frames a stride (the reference's) and covers k times
// the ground a stride, so its speeds, its strides and its own lengths are k times round 01's; what is the rider's (his
// seat over the saddle, his hands, his lean) does not change.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import * as R from '../src/cinema/cineRide.js';

const F = 1 / 30, DEG = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
/** A figure with the cast's proportions (the cast kit's person(): legs, torso and arms 0.75, a head 0.5 x 0.625 x 0.5). */
const figure = (name, tall = 1) => makeFigure({
  name, scale: tall,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const W = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(new T.Vector3()); };
/** The two sizes, with k worked by hand (1.68 / 1.12 = 1.5); fall: the frames in the air from that saddle (worked below). */
const SIZES = [{ size: 1.12, k: 1, fall: [14, 22] }, { size: 1.68, k: 1.5, fall: [18, 28] }];
let SIZE = 1.12, K = 1;
/** A straight run east at one speed, long enough for whole strides. */
const run = (v, o = {}) => R.ridePath([[0, 0, 0], [6, v * 6, 0]], { size: SIZE, ...o });
const path = (keys, o = {}) => R.ridePath(keys, { size: SIZE, ...o });
const frames = (a, b) => Array.from({ length: Math.round((b - a) * 30) + 1 }, (_, i) => a + i * F);
/** The frames on which each hoof comes down between two times, read off the states a film would be given. */
function landings(path, a, b) {
  const out = [[], [], [], []]; let was = null;
  for (const t of frames(a, b)) { const now = path.at(t).hooves.map(h => h.planted); if (was) now.forEach((p, i) => { if (p && !was[i]) out[i].push(Math.round(t * 30)); }); was = now; }
  return out;
}
function mounted(o = {}) {
  const horse = R.createRideHorse({ name: 'horse', coat: 'brown', size: SIZE }), rider = figure('rider');
  const mount = R.createMount(horse, rider, q => poseFigure(rider, { phase: 0, stride: 0, ...q }));
  return { horse, rider, mount, at: (path, t, opt = {}) => { mount.ride(path.at(t), { path, ...o, ...opt }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true); } };
}

for (const { size, k, fall: FALL } of SIZES) describe(`a horse of size ${size}`, () => {
  const before = () => { SIZE = size; K = k; };
  before(); // (describe bodies run at once; it() bodies later: each it below sets the size again)
  const it_ = (name, fn) => it(name, async () => { SIZE = size; K = k; return fn(); });
describe('gaits: the footfalls are a real gait at every speed', () => {
  it_('walks in four even beats, left hind, left fore, right hind, right fore, never fewer than two hooves down', () => {
    const p = run(1.7 * K), s = R.strideTable(p, 2);
    // a walk at 1.7 m/s takes about a second a stride: 1.0-1.1 s, 30-33 frames; 1.7 m/s x 1.05 s = 1.8 m
    assert.ok(s.frames >= 29 && s.frames <= 33, `a stride of ${s.frames} frames`);
    assert.ok(Math.abs(s.travel - 1.7 * K * s.period) < .03 * K && s.travel > 1.6 * K && s.travel < 1.95 * K, `${s.travel.toFixed(2)} m a stride`);
    for (const [leg, want] of [['LH', 0], ['LF', .25], ['RH', .5], ['RF', .75]]) assert.ok(Math.abs(s.land[leg] - want) < .03, `${leg} lands at ${s.land[leg]} of the stride, a walk's is ${want}`);
    for (let f = 0; f < s.frames; f++) assert.ok(R.LEGS.reduce((n, k) => n + s.down[k][f], 0) >= 2, `frame ${f}: fewer than two hooves down`);
    assert.equal(s.air, 0);
  });
  it_('trots on diagonal pairs with a moment in the air after each', () => {
    const s = R.strideTable(run(3.8 * K), 2);
    assert.ok(s.frames >= 19 && s.frames <= 22, `a stride of ${s.frames} frames`);               // 0.66-0.7 s
    assert.ok(Math.abs(s.land.LH - s.land.RF) < .02 && Math.abs(s.land.RH - s.land.LF) < .02, 'the diagonal legs land together');
    assert.ok(Math.abs(Math.abs(s.land.RH - s.land.LH) - .5) < .03, 'the two diagonals are half a stride apart');
    assert.ok(s.air >= 2 && s.air <= 6, `${s.air} frames in the air`);
    const air = s.down.LF.map((_, f) => R.LEGS.every(k => !s.down[k][f])), runs = air.filter((a, f) => a && !air[(f + s.frames - 1) % s.frames]).length;
    assert.equal(runs, 2, 'two moments in the air a stride');
  });
  it_('canters in three beats: a hind, the other hind with the fore across from it, the leading fore, then the air', () => {
    const s = R.strideTable(run(6.5 * K), 2);
    assert.ok(s.frames >= 14 && s.frames <= 16, `a stride of ${s.frames} frames`);               // 0.5 s
    assert.ok(Math.abs(s.land.RH - s.land.LF) < .02, 'the second beat is two legs together');
    assert.ok(s.land.LH < s.land.RH && s.land.RH < s.land.RF, 'three beats in order');
    assert.ok(s.air >= 1 && s.air <= 4, `${s.air} frames in the air`);
  });
  it_("gallops as the reference's horse does: 12 frames a stride, the hinds, then the fores, then the air", () => {
    const p = run(11.5 * K), s = R.strideTable(p, 2);
    assert.equal(s.frames, 12);                                                                   // reference: frame 6 to frame 18
    assert.ok(Math.abs(s.travel - 11.5 * K * .4) < .12 * K, `${s.travel.toFixed(2)} m a stride: 11.5 m/s x k x 0.40 s = 4.6 m x k`);
    assert.ok(s.land.LH < s.land.RH && s.land.RH < s.land.LF && s.land.LF < s.land.RF, `the order of the footfalls ${JSON.stringify(s.land)}`);
    // the legs of a pair are 1-2 frames apart (never together: that is a hop, the fault this skill was written for)
    for (const [a, b] of [['LH', 'RH'], ['LF', 'RF']]) { const d = (s.land[b] - s.land[a]) * 12; assert.ok(d >= .9 && d <= 2.1, `${a} and ${b} land ${d.toFixed(1)} frames apart`); }
    assert.ok(s.air >= 3 && s.air <= 4, `${s.air} frames with no hoof down (the reference: 4)`);
    // each hoof is on the ground 3-5 frames (the reference: hinds 3-4, fores 4-5)
    for (const k of R.LEGS) { const n = s.down[k].reduce((x, y) => x + y, 0); assert.ok(n >= 3 && n <= 5, `${k} is down ${n} frames`); }
  });
  it_('changes gait inside two strides when the speed changes, and never lands a pair together on the way', () => {
    const p = path([[0, 0, 0], [2, 7.6 * K, 0], [2.7, 11.2 * K, 0], [5, 26.2 * K, 0], [5.7, 32 * K, 0], [8, 58.5 * K, 0]]);       // 3.8, 6.5, 11.5 m/s, times k
    assert.equal(p.at(1.5).gait.name, 'trot'); assert.equal(p.at(4).gait.name, 'canter'); assert.equal(p.at(7.5).gait.name, 'gallop');
    const L = landings(p, .5, 7.8);
    for (const [a, b] of [[0, 1], [2, 3]]) for (const f of L[a]) assert.ok(!L[b].includes(f), `the ${a ? 'hind' : 'fore'} legs land together on frame ${f}`);
  });
});

describe('hooves: planted while they bear weight', () => {
  for (const [name, v] of [['walk', 1.7], ['trot', 3.8], ['canter', 6.5], ['gallop', 11.5]]) it_(`a ${name}'s hoof stays on its spot until it lifts, on the drawn horse`, () => {
    const p = run(v * K), { horse, at } = mounted(); let prev = null, worst = 0, high = 0, low = 0, seen = 0;
    for (const t of frames(1, 3)) {
      at(p, t); const soles = horse.soles();
      soles.forEach((s, i) => { low = Math.min(low, s.p.y); if (!s.planted) return; seen++; high = Math.max(high, s.p.y); if (prev?.[i].planted) worst = Math.max(worst, Math.hypot(s.p.x - prev[i].p.x, s.p.z - prev[i].p.z)); });
      prev = soles;
    }
    assert.ok(seen > 20);
    assert.ok(worst < .01, `a hoof on the ground moved ${(worst * 100).toFixed(1)} cm in one frame`);         // the reference's walk: the hoof stays on its spot
    assert.ok(high < .01, `a hoof that bears weight is ${(high * 100).toFixed(1)} cm over the ground`);
    assert.ok(low > -.01, `a hoof is ${(-low * 100).toFixed(1)} cm under the ground`);
  });
  it_('a carried hoof clears the ground, higher the faster the gait, and folds under the belly at the gallop', () => {
    const clear = v => { const p = run(v * K), { horse, at } = mounted(); let top = 0; for (const t of frames(1, 2.2)) { at(p, t); for (const s of horse.soles()) if (!s.planted) top = Math.max(top, s.p.y); } return top; };
    const w = clear(1.7), g = clear(11.5);
    assert.ok(w > .08 * K && w < .22 * K, `a walking hoof is carried ${w.toFixed(2)} m up (the reference: 0.1-0.15)`);
    // (the reference's gallop, frames 5 and 14-17: carried legs are folded and gathered under the belly. This horse's belly is 0.8 m up: half-way to it)
    assert.ok(g > .4 * K, `a galloping hoof is carried ${g.toFixed(2)} m up`);
  });
});

describe('the body is carried by the legs', () => {
  it_('at the gallop the nose comes up as the hinds land and goes down as the fores leave; the body is highest in the air', () => {
    const p = run(11.5 * K); let up = 0, down = 0, air = [], ground = [];
    for (const t of frames(2, 3.2)) { const s = p.at(t), deg = s.pitch / DEG, h = (s.Hf + s.Hh) / 2; up = Math.max(up, deg); down = Math.min(down, deg); (s.hooves.some(x => x.planted) ? ground : air).push(h); }
    assert.ok(up >= 2 && up <= 9, `nose up ${up.toFixed(1)} degrees (the reference: 5-8)`);
    assert.ok(down <= -4 && down >= -16, `nose down ${(-down).toFixed(1)} degrees (the reference: 10-15)`);
    const rise = Math.max(...air) - Math.min(...ground);
    assert.ok(rise >= .1 * K && rise <= .3 * K, `the body is ${rise.toFixed(2)} m higher in the air than at its lowest on the ground (the reference: 0.15-0.2)`);
  });
  it_('neither end of the body moves 12 cm in one frame at any gait (the reference: 15-20 cm of rise over the 4 frames in the air)', () => {
    for (const v of [1.7, 3.8, 6.5, 11.5]) { const p = run(v * K); let prev = null; for (const t of frames(1, 3)) { const s = p.at(t); if (prev) for (const k of ['Hf', 'Hh']) assert.ok(Math.abs(s[k] - prev[k]) < .12 * K, `${k} moves ${(Math.abs(s[k] - prev[k]) * 100).toFixed(0)} cm in a frame at ${v} m/s`); prev = s; } }
  });
  it_('a walking back hardly rises: under 5 cm', () => {
    const p = run(1.7 * K), hs = frames(1, 3).map(t => { const s = p.at(t); return (s.Hf + s.Hh) / 2; });
    assert.ok(Math.max(...hs) - Math.min(...hs) < .05 * K);
  });
});

describe('starts, stops, turns, a rear', () => {
  it_('leans into a turn at speed about 30 degrees, the inside shoulder lower than the outside', () => {
    // a circle of 12 m radius at 10.5 m/s: v^2 / (g r) = 0.94, atan = 43 degrees: more than a horse leans; the reference leans 30
    const keys = Array.from({ length: 9 }, (_, i) => { const a = i * .875 * .3; return [i * .3, 12 * K * Math.sin(a), 12 * K - 12 * K * Math.cos(a)]; });   // (k times the radius at k times the speed: the same lean)
    const p = path(keys), s = p.at(1.2), { horse, at } = mounted();
    assert.ok(Math.abs(s.roll) / DEG >= 25 && Math.abs(s.roll) / DEG <= 31, `leans ${(Math.abs(s.roll) / DEG).toFixed(0)} degrees`);
    at(p, 1.2);
    // the path curves toward +z; heading east at the start, +z is the horse's right: the right legs are the inside ones
    const yL = W(horse.limbs[0].g).y, yR = W(horse.limbs[1].g).y;
    assert.ok(yR < yL - .08 * K, `the inside shoulder is ${((yL - yR) * 100).toFixed(0)} cm lower`);
    let worst = 0, prev = null; for (const t of frames(.6, 2)) { at(p, t); const so = horse.soles(); if (prev) so.forEach((x, i) => { if (x.planted && prev[i].planted) worst = Math.max(worst, x.p.distanceTo(prev[i].p)); }); prev = so; }
    assert.ok(worst < .02, `a planted hoof moved ${(worst * 100).toFixed(1)} cm in a frame in the turn`);
  });
  it_('a hard stop sits back on hinds that slide, and ends standing on four hooves', () => {
    const p = path([[0, 0, 0], [1, 11.5 * K, 0], [1.9, 18 * K, 0, { stop: true }], [3, 18 * K, 0]], { skids: [[1.2, 1.9]] });
    const mid = p.at(1.6), end = p.at(2.8), stand = R.standState(SIZE).Hh;
    assert.ok(mid.hooves[2].planted && mid.hooves[3].planted && mid.hooves[2].slide && mid.hooves[3].slide, 'both hinds are down and sliding');
    assert.ok(mid.Hh < stand - .08 * K, `the croup is ${((stand - mid.Hh) * 100).toFixed(0)} cm under its standing height`);
    assert.ok(mid.pitch > 0, 'the forehand is up');
    assert.ok(end.v < .05 && end.hooves.every(h => h.planted), 'it stands');
  });
  it_('a start gathers before it moves: the croup sinks in the frames before the first stride', () => {
    const p = path([[0, 0, 0, { stop: true }], [.5, 0, 0], [2, 12 * K, 0]]);
    // three frames before the first stride (it moves off at 0.5 s) the horse has not moved and is not yet speeding up, and its croup is already down
    assert.ok(p.at(.4).v < .05 && Math.abs(p.at(.4).acc) < .5, 'it stands still at 0.4 s');
    assert.ok(p.at(.1).Hh > p.at(.4).Hh + .02 * K, `the croup is ${((p.at(.1).Hh - p.at(.4).Hh) * 100).toFixed(1)} cm lower three frames before it moves than at rest`);
  });
  it_('rears 50-60 degrees, holds it, and comes down onto the same hooves', () => {
    const p = path([[0, 0, 0, { stop: true }], [3, 0, 0]], { rears: [{ at: .5, up: 9, hold: 16, down: 7 }] }), { horse, at } = mounted();
    const held = frames(.5 + 9 * F, .5 + 25 * F).map(t => p.at(t).pitch / DEG);
    assert.ok(Math.min(...held) >= 50 && Math.max(...held) <= 60, `held at ${Math.min(...held).toFixed(0)}-${Math.max(...held).toFixed(0)} degrees for 16 frames (the reference: 55-60, 14 frames or more)`);
    at(p, .2); const before = horse.soles().map(s => s.p.clone());
    at(p, 1.0); const up = horse.soles();
    assert.ok(up[0].p.y > .8 * K && up[1].p.y > .8 * K, `the fore hooves are ${up[0].p.y.toFixed(2)} m up`);
    assert.ok(up[2].p.distanceTo(before[2]) < .02 && up[3].p.distanceTo(before[3]) < .02, 'the hind hooves have not moved');
    at(p, 2.2); const after = horse.soles();
    for (let i = 0; i < 4; i++) assert.ok(after[i].p.distanceTo(before[i]) < .03, `${R.LEGS[i]} is back where it stood`);
  });
});

describe('the rider', () => {
  it_('sits the saddle at the walk, the canter and the gallop: hips within 5 cm of it, over its middle', () => {
    for (const v of [1.7, 6.5, 11.5]) { const p = run(v * K), { horse, rider, at } = mounted();
      for (const t of frames(1, 2.2)) { at(p, t); const d = W(rider.hips).sub(horse.seatWorld()), up = V(0, 1, 0).applyQuaternion(horse.body.getWorldQuaternion(new T.Quaternion())), high = d.dot(up) - .1, off = d.clone().addScaledVector(up, -d.dot(up)).length();
        assert.ok(Math.abs(high) < .05, `hips ${(high * 100).toFixed(0)} cm from the saddle at ${v} m/s`); assert.ok(off < .05, `hips ${(off * 100).toFixed(0)} cm off the saddle's middle`); } }
  });
  it_('rises to the trot once a stride, 4-9 cm, and sits again', () => {
    const p = run(3.8 * K), { horse, rider, at } = mounted(), gaps = frames(1, 1 + 40 * F).map(t => { at(p, t); return W(rider.hips).y - horse.seatWorld().y - .1; });
    const range = Math.max(...gaps) - Math.min(...gaps); assert.ok(range > .04 && range < .09, `rises ${(range * 100).toFixed(0)} cm`);
    assert.ok(Math.min(...gaps) > -.02, 'never under the saddle');
    const tops = gaps.filter((g, i) => i > 0 && i < gaps.length - 1 && g > gaps[i - 1] && g >= gaps[i + 1] && g > Math.max(...gaps) - .01).length;
    assert.equal(tops, 2, 'two rises in two strides (40 frames)');
  });
  it_('has the legs round the barrel, not in it: no shin more than 4 cm into the barrel, and the feet in the stirrups', () => {
    for (const v of [0.01, 1.7, 11.5]) { const p = run(v * K), { horse, rider, at } = mounted(); at(p, 2);
      // a shin is 0.24 thick: its middle line keeps 0.12 - 0.04 (a boot pressed on the horse's side) from the barrel's box, in metres
      const barrel = horse.solids()[0], low = .375, sc = horse.scale.x, box = new T.Box3(V(...barrel.min).multiplyScalar(sc), V(...barrel.max).multiplyScalar(sc));
      for (const k2 of ['L', 'R']) for (let i = 0; i <= 8; i++) { const q = barrel.part.worldToLocal(rider['shin' + k2].localToWorld(V(0, -low * i / 8, 0))).multiplyScalar(sc), d = box.containsPoint(q) ? -1 : box.distanceToPoint(q);
        assert.ok(d >= .07, `${k2} shin, ${i}/8 down: ${(d * 100).toFixed(1)} cm from the barrel at ${v} m/s`); }
      for (const [i, k2] of [[0, 'L'], [1, 'R']]) assert.ok(rider['shin' + k2].localToWorld(V(0, -low, 0)).distanceTo(W(horse.stirrups[i])) < .12, `the ${k2} foot is at its stirrup`);
    }
  });
  it_('holds a rein in each fist, and each rein runs from the bit to that fist', () => {
    const p = run(6.5 * K), { horse, rider, at } = mounted(); at(p, 2);
    const ends = horse.userData.reinEnds;
    assert.ok(ends[0].distanceTo(W(rider.handL)) < .03 && ends[1].distanceTo(W(rider.handR)) < .03, 'the reins end in the fists');
    for (const [i, rein] of horse.reins.entries()) { const a = rein.localToWorld(V(0, 0, -.5)), b = rein.localToWorld(V(0, 0, .5)), bit = horse.bitWorld(i);
      assert.ok(Math.min(a.distanceTo(bit), b.distanceTo(bit)) < .02, 'a rein starts at its bit ring'); assert.ok(Math.min(a.distanceTo(ends[i]), b.distanceTo(ends[i])) < .02, 'and ends where the fist is'); }
    // the fists are low in front of the belly: under the chest, ahead of the hips
    const hip = W(rider.hips), fist = W(rider.handL); assert.ok(fist.y < W(rider.chest).y + .2 && fist.x > hip.x + .2, 'fists ahead of the hips, low');
  });
  it_('leans forward at the gallop and back in a stop (the reference: 10-20 degrees forward at the gallop)', () => {
    const g = R.seatRider(...(() => { const { horse, rider, at } = mounted(), p = run(11.5 * K); at(p, 2); return [horse, rider, p.at(2)]; })()).lean / DEG;
    assert.ok(g >= 10 && g <= 22, `${g.toFixed(0)} degrees forward at the gallop`);
    const p = path([[0, 0, 0], [1, 11.5 * K, 0], [1.9, 18 * K, 0, { stop: true }], [3, 18 * K, 0]], { skids: [[1.2, 1.9]] }), { horse, rider, at } = mounted(); at(p, 1.5);
    assert.ok(R.seatRider(horse, rider, p.at(1.5)).lean < -.1, 'back in the stop');
  });
  it_('standing in the stirrups to aim, the chest moves under 60% of what the saddle moves, and the hips never go into the horse', () => {
    const p = run(11.5 * K), { horse, rider, at } = mounted({ steady: 1, hands: 'none' }), c = [], s = [], gap = [];
    for (const t of frames(2, 2.4)) { at(p, t); c.push(W(rider.chest).y); s.push(horse.seatWorld().y); gap.push(W(rider.hips).y - horse.seatWorld().y - .1); }
    const range = a => Math.max(...a) - Math.min(...a);
    assert.ok(range(s) > .1 * K, 'the saddle moves over 10 cm (times k) in a gallop stride');
    assert.ok(range(c) < .6 * range(s), `the chest moves ${(range(c) * 100).toFixed(0)} cm, the saddle ${(range(s) * 100).toFixed(0)} cm (the reference: his head 5% of the frame, the horse's neck 10-15%)`);
    assert.ok(Math.min(...gap) > -.02 && Math.max(...gap) < .2, `hips ${(Math.min(...gap) * 100).toFixed(0)} to ${(Math.max(...gap) * 100).toFixed(0)} cm over the saddle`);
  });
});

describe('from the saddle, and a troop', () => {
  it_('an arrow leaves at the horse\'s speed plus its own', () => {
    const st = run(11.5 * K).at(2), from = [st.x, 2, st.z];
    assert.ok(Math.abs(R.looseSpeed(st, from, [st.x + 30, 1, st.z]) - (52 + 11.5 * K)) < .2, 'ahead: 52 + the horse');
    assert.ok(Math.abs(R.looseSpeed(st, from, [st.x - 30, 1, st.z]) - (52 - 11.5 * K)) < .2, 'behind: 52 - the horse');
    assert.ok(Math.abs(R.looseSpeed(st, from, [st.x, 1, st.z - 12]) - 52) < .2, 'square to the side: 52');
  });
  it_('the smooth moment of a gallop stride is in the air', () => {
    const p = run(11.5 * K); for (const near of [2, 2.13, 2.31]) { const t = R.smoothMoment(p, near); assert.ok(p.at(t).hooves.every(h => !h.planted), `no hoof is down at ${t.toFixed(3)} s`); assert.ok(Math.abs(t - near) <= .23); }
  });
  it_('knows a line through the horse\'s neck from one beside it', () => {
    const { horse, at } = mounted(), p = run(.01); at(p, 1);
    const neck = horse.solids()[1].part.localToWorld(V(0, 0, 0));                            // the middle of the model's neck box
    assert.ok(R.clearOfHorse(horse, neck.clone().add(V(0, 0, -1)), neck.clone().add(V(0, 0, 1))) < 0, 'through the neck');
    assert.ok(R.clearOfHorse(horse, neck.clone().add(V(1.5 * K, 0, -1)), neck.clone().add(V(1.5 * K, 0, 1))) > .5 * K, 'well to its side');   // (it faces -z: its side is x)
  });
  it_('a wedge of ten keeps 1-2 horse lengths, nobody abreast of a neighbour at the same moment of the stride', () => {
    const slots = R.wedge(10, { size: SIZE });   // (1.08 and 1.41 of its lengths: 2.6 and 3.4 m on round 01's horse, 2.41 m long)
    for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) { const d = Math.hypot(slots[i].right - slots[j].right, slots[i].back - slots[j].back); assert.ok(d > 1.9 * K, `slots ${i} and ${j} are ${d.toFixed(1)} m apart`);
      if (d < 4.5 * K) { const ph = Math.abs(((slots[i].phase - slots[j].phase + 1.5) % 1) - .5); assert.ok(ph > .15, `neighbours ${i} and ${j} are ${ph.toFixed(2)} of a stride apart`); } }
  });
  it_('a troop wheels as a body: the outside rider covers more ground than the inside one', () => {
    const lead = Array.from({ length: 11 }, (_, i) => { const a = i * .25; return [i * .5, 22 * Math.sin(a), 22 - 22 * Math.cos(a)]; });   // a circle of 22 m at 0.5 rad/s: 11 m/s, turning toward +z (the right)
    const [inside, outside] = R.troopKeys(lead, [{ right: 3, back: 3 }, { right: -3, back: 3 }], { size: SIZE }).map(kk => path(kk));
    const vi = inside.sample(3).v, vo = outside.sample(3).v;                                 // 11 m/s x 19 / 22 and x 25 / 22
    assert.ok(Math.abs(vi - 11 * 19 / 22) < .8 && Math.abs(vo - 11 * 25 / 22) < .8, `inside ${vi.toFixed(1)} m/s (9.5), outside ${vo.toFixed(1)} m/s (12.5)`);
  });
});

describe('the audit names what a viewer would name', () => {
  const kinds = found => [...new Set(found.map(f => f.kind))].sort();
  const audit = async (p, { horse, rider, at }, render, o = {}, from = 1, to = 2.5) => R.auditRide({ render: render ?? (t => at(p, t)), mounts: [{ name: 'm', horse, rider, hands: 'reins', ...o }], from, to });
  it_('says nothing about a clean ride at each gait', async () => {
    for (const v of [1.7, 3.8, 6.5, 11.5]) { const p = run(v * K), m = mounted(); assert.deepEqual(await audit(p, m), [], `${v} m/s`); }
  });
  it_('a hoof that slides while it bears weight', async () => {
    const p = run(6.5 * K), m = mounted(), found = await audit(p, m, t => { const st = p.at(t); for (const h of st.hooves) if (h.planted) h.p = [h.p[0] + (t - 1) * 1.5, h.p[1], h.p[2]]; m.horse.pose(st); });
    assert.ok(kinds(found).includes('hoof-slide'), kinds(found).join());
  });
  it_('a horse that floats, and one that is sunk in the ground', async () => {
    const p = run(1.7 * K);
    for (const [dy, kind] of [[.06, 'floats'], [-.05, 'sinks']]) { const m = mounted(), found = await audit(p, m, t => { const st = p.at(t); for (const h of st.hooves) h.p = [h.p[0], h.p[1] + dy, h.p[2]]; st.Hf += dy; st.Hh += dy; m.horse.pose(st); });
      assert.ok(kinds(found).includes(kind), `${kind}: ${kinds(found).join()}`); }
  });
  it_('a hop: the legs of a pair landing together (the fault of episode 2)', async () => {
    const p = run(11.5 * K, { fault: 'hop' }), m = mounted(), found = await audit(p, m, t => m.horse.pose(p.at(t)), { rider: null });
    assert.ok(kinds(found).includes('hop'), kinds(found).join());
  });
  it_('a gallop with no time in the air', async () => {
    const p = run(11.5 * K, { fault: 'no-air' }), m = mounted(), found = await audit(p, m, t => m.horse.pose(p.at(t)), { rider: null });
    assert.ok(kinds(found).includes('no-suspension'), kinds(found).join());
  });
  it_('a rider floating over the saddle, one sunk in the horse, and legs through the barrel', async () => {
    const p = run(6.5 * K);
    for (const [change, kind] of [[q => { q.y += .25; }, 'unseated'], [q => { q.y -= .12; }, 'unseated'], [q => { q.legLz = 0; q.legRz = 0; q._shinL = 0; q._shinR = 0; q.legL = .2; q.legR = .2; q.kneeL = .1; q.kneeR = .1; }, 'through-horse']]) {
      const m = mounted(), found = await audit(p, m, t => { const st = p.at(t); m.horse.pose(st); const q = m.mount.keys(st, { path: p }); change(q); m.mount.put(q); });
      assert.ok(kinds(found).includes(kind), `${kind}: ${kinds(found).join()}`); }
  });
  it_('hands off the reins with nothing in them, and a rein that ends in the air', async () => {
    const p = run(6.5 * K), m = mounted();
    const off = await audit(p, m, t => { const st = p.at(t); m.horse.pose(st); const q = m.mount.keys(st, { path: p }); delete q.ikL; delete q.ikR; q.armL = [2.6, -.4]; q.armR = [2.6, .4]; q.elbowL = 0; q.elbowR = 0; q._seat.reinEnds = [null, null]; m.mount.put(q); });
    assert.ok(kinds(off).includes('hands-off'), kinds(off).join());
    const loose = await audit(p, m, t => { m.at(p, t); m.horse.setTack({ reinEnds: [W(m.rider.handL).add(V(0, .3, 0)), W(m.rider.handR).add(V(0, .3, 0))] }); });
    assert.ok(kinds(loose).includes('loose-rein'), kinds(loose).join());
  });
  it_('two riders of a troop side by side in step, and not two a third of a stride apart', async () => {
    const a = mounted(), b = mounted();
    for (const [phase, want] of [[.52, true], [.85, false]]) {
      const pa = path([[0, 0, 0], [6, 69 * K, 0]], { phase: .5 }), pb = path([[0, 0, 2.6 * K], [6, 69 * K, 2.6 * K]], { phase });
      const found = await R.auditRide({ render: t => { a.at(pa, t); b.at(pb, t); }, mounts: [{ name: 'a', horse: a.horse, rider: a.rider }, { name: 'b', horse: b.horse, rider: b.rider }], troops: [['a', 'b']], from: 1, to: 3 });
      assert.equal(kinds(found).includes('in-step'), want, `phases 0.5 and ${phase}: ${kinds(found).join()}`); }
  });
  it_('a bow through the horse\'s neck, and an archer who bounces with the horse through the aim', async () => {
    const p = run(11.5 * K), m = mounted({ hands: 'none' });
    const bow = new T.Group(); bow.userData.tips = [V(0, .75, 0), V(0, -.75, 0)]; m.rider.props.bow = bow; m.horse.neck.add(bow); bow.position.set(0, .4, 0); bow.rotation.z = Math.PI / 2;
    const through = await audit(p, m, null, { hands: 'none', busy: () => ({ L: true, R: true }) });
    assert.ok(kinds(through).includes('bow-through-horse'), kinds(through).join());
    m.horse.neck.remove(bow); delete m.rider.props.bow;
    const bounce = await audit(p, m, null, { hands: 'none', busy: () => ({ L: true, R: true }), aims: [[1.2, 1.9]] });
    assert.ok(kinds(bounce).includes('bouncing-aim'), kinds(bounce).join());
    const still = mounted({ hands: 'none', steady: 1 }), ok = await audit(p, still, null, { hands: 'none', busy: () => ({ L: true, R: true }), aims: [[1.2, 1.9]] });
    assert.ok(!kinds(ok).includes('bouncing-aim'), kinds(ok).join());
  });
});

// A man who falls from a saddle is a body in the air: from hips about 1.5 m up he is on the ground in the time gravity
// takes (the square root of 2 x 1.3 m / 9.8 m/s2 = 0.52 s, a little more if the blow lifts him: 14-22 frames), he
// goes no higher than he sat, and he stays where he comes to rest. The reference's riders who are knocked off
// (horse-archery 36.0-36.97 s, 40.0-40.97 s) are on the ground inside one second and the horse is gone from under them.
describe('a rider who comes off his horse', () => {
  const G = 0, lowest = fig => Math.min(...[fig.chest, fig.hips, fig.head, fig.handL, fig.handR].map(o => W(o).y));
  function fallen(kind, side = 1) {
    const { horse, rider, mount } = mounted(), p = run(11.5 * K), at = 2, fall = R.unseat(horse, rider, p, { at, kind, side, groundAt: () => G });
    const pose = t => { horse.pose(p.at(t)); if (t < at) mount.ride(p.at(t), { path: p }); else { const q = fall(t); poseFigure(rider, { phase: 0, stride: 0, ...q }); R.finishFall(rider, q); } horse.updateMatrixWorld(true); rider.updateMatrixWorld(true); };
    return { horse, rider, p, at, fall, pose };
  }
  for (const kind of ['back', 'side']) {
    it_(`a fall ${kind === 'back' ? 'back over the croup' : 'off the side'} takes the time gravity takes, and never lifts him over where he sat`, () => {
      const f = fallen(kind); f.pose(f.at - F); const sat = W(f.rider.hips).y;
      const air = Math.round((f.fall.land - f.at) * 30); assert.ok(air >= FALL[0] && air <= FALL[1], `${air} frames in the air (${FALL.join('-')})`);
      let top = -Infinity; for (const t of frames(f.at, f.fall.land)) { f.pose(t); top = Math.max(top, W(f.rider.hips).y); }
      assert.ok(top - sat < .12, `his hips go ${((top - sat) * 100).toFixed(0)} cm over the saddle`);
    });
    it_(`after a fall ${kind} he lies: chest and hands on the ground, nothing under it, and he does not move again`, () => {
      const f = fallen(kind); f.pose(f.fall.rest + .1); const a = W(f.rider.chest).clone(), hands = [W(f.rider.handL).y, W(f.rider.handR).y];
      assert.ok(a.y - G < .45, `chest ${(a.y - G).toFixed(2)} m up`); assert.ok(Math.max(...hands) - G < .4, `a hand ${(Math.max(...hands) - G).toFixed(2)} m up`);
      assert.ok(lowest(f.rider) - G > -.08, `${(lowest(f.rider) - G).toFixed(2)} m: under the ground`);
      f.pose(f.fall.rest + 1.5); assert.ok(W(f.rider.chest).distanceTo(a) < .002, 'he moved after he came to rest');
      assert.equal(f.rider.userData.fallen.lying, true);
    });
  }
  it_('his horse has run on from under him by the time he lands: 5 m or more at a gallop of 11.5 m/s', () => {
    const f = fallen('back'); f.pose(f.fall.land); const d = Math.hypot(f.horse.position.x - W(f.rider.hips).x, f.horse.position.z - W(f.rider.hips).z);
    assert.ok(d > 5 * K, `${d.toFixed(1)} m`);       // 11.5 m/s x 0.52 s = 6 m, less what the blow leaves him of his own way
  });
  it_('a fall off the side leaves him beside the line the horse runs on, on that side, clear of its hooves', () => {
    for (const side of [1, -1]) { const f = fallen('side', side); f.pose(f.fall.rest + .1); const z = W(f.rider.hips).z;      // the run is east (+x): its right is +z
      assert.ok(z * side > .6 * K, `side ${side}: ${z.toFixed(2)} m off the line`); }
  });
  // (the reference, 13.30-13.97 s: head and shoulders go down and to one side in 6 frames and the arrow goes by where the head was)
  it_('ducking beside the neck takes his head out of where it was: its top is under the line an arrow at his head would have flown, and he is still in the saddle', () => {
    const { horse, rider, mount } = mounted(), p = run(11.5 * K), st = p.at(2);
    mount.ride(st, { path: p }); rider.updateMatrixWorld(true); const line = W(rider.head).y + .31;                        // an arrow at the middle of his head as he sits (a head is 0.625 high)
    mount.ride(st, { path: p, extra: R.duckKeys(1, -1) }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true);
    const top = W(rider.head).y + .32, seat = W(rider.hips).distanceTo(horse.seatWorld());
    assert.ok(line - top > .1, `the top of his head is ${((line - top) * 100).toFixed(0)} cm under the line of the arrow`);
    assert.ok(seat < .25, `hips ${(seat * 100).toFixed(0)} cm from the saddle`);
  });
});

describe('the audit, of riders who have come off', () => {
  const kinds = found => [...new Set(found.map(f => f.kind))].sort();
  function scene(kind = 'side') {
    const { horse, rider, mount } = mounted(), p = run(11.5 * K), at = 1.5, fall = R.unseat(horse, rider, p, { at, kind, side: 1 });
    const pose = (t, o = {}) => { const th = o.horseAt ? o.horseAt(t) : t; horse.pose(p.at(th)); if (t < at) mount.ride(p.at(t), { path: p }); else { const q = fall(t); poseFigure(rider, { phase: 0, stride: 0, ...q }); R.finishFall(rider, q); if (o.after) o.after(t, q); } horse.updateMatrixWorld(true); rider.updateMatrixWorld(true); };
    const audit = (o = {}) => R.auditRide({ render: t => pose(t, o), mounts: [{ name: 'his horse', horse, rider, riderUntil: at, hands: 'reins' }], fallen: [{ name: 'the rider', fig: rider, from: at, until: 4 }], from: 1, to: 3.5 });
    return { horse, rider, p, at, fall, pose, audit };
  }
  it_('says nothing of a rider who falls, lies, and whose horse runs on', async () => {
    for (const kind of ['back', 'side']) assert.deepEqual(kinds(await scene(kind).audit()), [], kind);
  });
  it_('a rider who is down and then stands again', async () => {
    const s = scene(), found = await s.audit({ after: t => { if (t > s.fall.rest + .5) { poseFigure(s.rider, { x: s.fall.spot[0], y: 0, z: s.fall.spot[2], yaw: 0, phase: 0, stride: 0 }); s.rider.userData.fallen = { at: s.at, land: s.fall.land, rest: s.fall.rest, lying: true }; } } });
    assert.ok(kinds(found).includes('up-again'), kinds(found).join());
  });
  it_('a riderless horse that stops in its tracks', async () => {
    const s = scene(), found = await s.audit({ horseAt: t => Math.min(t, s.at + .2) });
    assert.ok(kinds(found).includes('dead-stop'), kinds(found).join());
  });
  it_('a horse that gallops over a man on the ground, and not one that passes 2 m from him', async () => {
    for (const [dz, want] of [[0, true], [2, false]]) {
      const s = scene('back'), other = mounted(), spot = s.fall.spot, po = path([[0, spot[0] - 11.5 * K * 2.6, spot[2] + dz * K], [6, spot[0] + 11.5 * K * 3.4, spot[2] + dz * K]]);
      const found = await R.auditRide({ render: t => { s.pose(t); other.at(po, t); }, mounts: [{ name: 'his horse', horse: s.horse, rider: s.rider, riderUntil: s.at, hands: 'reins' }, { name: 'another', horse: other.horse, rider: other.rider, hands: 'reins' }], fallen: [{ name: 'the rider', fig: s.rider, from: s.at, until: 4 }], from: 1, to: 3.5 });
      assert.equal(kinds(found).includes('under-hooves'), want, `${dz} m off: ${kinds(found).join()}`); }
  });
});
});

// What follows the size by itself, with the numbers worked here: the game's model at size 1 has a barrel 0.625 wide and
// a leg box 0.73 long under a pivot 0.82 up (src/horseModel.js); the cast's rider has legs of 0.75 in two halves, 0.24
// thick, hips 0.25 apart. The gallop of the reference is 12 frames at 11.5 m/s on round 01's horse of 1.12.
describe('the size of a horse', () => {
  const box = o => new T.Box3().setFromObject(o);
  it('a horse half as big again gallops in the same 12 frames and covers half as much ground again a stride', () => {
    const p = R.ridePath([[0, 0, 0], [6, 17.25 * 6, 0]], { size: 1.68 }), s = R.strideTable(p, 2);   // 11.5 m/s x 1.5 = 17.25 m/s
    assert.equal(s.frames, 12);
    assert.ok(Math.abs(s.travel - 6.9) < .15, `${s.travel.toFixed(2)} m a stride: 17.25 m/s x 0.40 s = 6.9 m`);
    // at round 01's gallop speed the big horse canters: 11.5 m/s / 1.5 = 7.7 m/s on the reference's horse, between 5.6 and 8.2
    assert.equal(R.ridePath([[0, 0, 0], [6, 69, 0]], { size: 1.68 }).at(2).gait.name, 'canter');
  });
  it('a horse of 1.68 is 1.5 times as tall as one of 1.12, and its legs are as much longer', () => {
    const a = R.createRideHorse({ size: 1.12, tack: false }), b = R.createRideHorse({ size: 1.68, tack: false });
    const ha = box(a).max.y, hb = box(b).max.y; assert.ok(Math.abs(hb / ha - 1.5) < .02, `${hb.toFixed(2)} m against ${ha.toFixed(2)} m`);
    assert.ok(Math.abs(b.legLen * b.scale.x - 1.5 * a.legLen * a.scale.x) < .01, 'the legs');
  });
  it('horses of two sizes keep one speed only where their gallops overlap, and two too far apart in size cannot', () => {
    // a horse of 1.4 gallops from 9.4 x 1.25 to 14 x 1.25 m/s; one of 1.9 from 9.4 x 1.696 = 15.95 to 14 x 1.696 m/s: together 15.95 to 17.5
    const v = R.sharedSpeed([{ size: 1.4 }, { size: 1.9 }]); assert.ok(v > 15.9 && v < 17.55, `${v.toFixed(2)} m/s`);
    for (const size of [1.4, 1.9]) assert.equal(R.ridePath([[0, 0, 0], [6, v * 6, 0]], { size }).at(2).gait.name, 'gallop', `size ${size}`);
    assert.throws(() => R.sharedSpeed([{ size: .8 }, { size: 1.9 }]), /cannot gallop/);
  });
  it('a route of one size is refused by a horse of another; a route made with its horse takes its size', () => {
    const h = R.createRideHorse({ size: 1.4 });
    assert.throws(() => h.pose(R.ridePath([[0, 0, 0], [6, 30, 0]], { size: 1.12 }).at(1)), /size 1.4.*size 1.12/);
    const p = R.ridePath([[0, 0, 0], [6, 30, 0]], { horse: h }); assert.equal(p.size, 1.4); h.pose(p.at(1));
  });
  it('sizes a rider cannot ride are refused with the reason', () => {
    assert.throws(() => R.createRideHorse({ size: .6 }), /feet/);
    assert.throws(() => R.createRideHorse({ size: 2.3 }), /legs cannot reach round/);
  });
  it('on round 01 horse the shins hang straight down the barrel; on one half as big again they hang out over its edge, the saddle on a pad', () => {
    // 1.12: the barrel is 0.35 m from the middle; a thigh out from a hip 0.125 off the middle reaches 0.125 + 0.375 cos 8 cos 26 = 0.46: past its side
    const a = R.seatPlan(1.12); assert.equal(a.shinOut, 0); assert.equal(a.pad, 0);
    // 1.68: the barrel is 0.525 m from the middle and no thigh of 0.375 from 0.125 gets past it (0.5 at the most): the shin must hang out
    const b = R.seatPlan(1.68); assert.ok(b.pad > .05 && b.pad <= .25, `pad ${b.pad} m`); assert.ok(b.shinOut > 10 && b.shinOut <= 30, `shins out ${b.shinOut} degrees`);
    // and the shin (knee to ankle, 0.24 thick) keeps at least 0.12 - 0.04 from the barrel's top edge at (0.525, 0)
    const [kx, ky] = b.knee, [ax, ay] = b.ankle, ex = .525, ey = 0, dx = ax - kx, dy = ay - ky, u = Math.max(0, Math.min(1, ((ex - kx) * dx + (ey - ky) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(kx + u * dx - ex, ky + u * dy - ey); assert.ok(d >= .079, `the shin passes ${(d * 100).toFixed(1)} cm from the barrel's edge`);
    assert.ok(b.kneeBend > 45 && b.kneeBend < 100, `the knee bent ${b.kneeBend} degrees`);
  });
  it('the saddle stays the size of the rider: 0.68 x 1.12 = 0.76 m across on a horse of any size over 1.12', () => {
    for (const size of [1.12, 1.68, 1.9]) { const h = R.createRideHorse({ size }); let seat = null; h.traverse(o => { if (o.name === 'saddle-seat') seat = o; }); h.updateMatrixWorld(true);
      const w = box(seat).getSize(V(0, 0, 0)); assert.ok(Math.abs(Math.min(w.x, w.z) - .616) < .01 && Math.abs(Math.max(w.x, w.z) - .762) < .01, `size ${size}: ${w.x.toFixed(3)} x ${w.z.toFixed(3)}`); }
  });
  it('no white stripe on the head unless it is asked for; the white stockings of the marking stay', () => {
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    for (const [blaze, want] of [[false, false], [true, true]]) { const h = R.createRideHorse({ marking: 1, blaze }); const b = [], st = []; h.traverse(o => { if (o.name === 'blaze') b.push(o); if (o.name === 'stocking') st.push(o); });
      assert.equal(b.some(shown), want, `blaze: ${blaze}`); assert.equal(st.filter(shown).length, 4, 'four stockings'); }
  });
  it('two horses a passing lane apart pass with their riders\' feet clear of each other', () => {
    for (const [sa, sb] of [[1.12, 1.12], [1.9, 1.4], [1.68, 1.68]]) {
      const ha = R.createRideHorse({ size: sa }), hb = R.createRideHorse({ size: sb }), ra = figure('a'), rb = figure('b'), lane = R.passLane(ha, hb);
      const ma = R.createMount(ha, ra, q => poseFigure(ra, { phase: 0, stride: 0, ...q })), mb = R.createMount(hb, rb, q => poseFigure(rb, { phase: 0, stride: 0, ...q }));
      const pa = R.ridePath([[0, 0, 0], [4, 60, 0]], { horse: ha }), pb = R.ridePath([[0, 60, lane], [4, 0, lane]], { horse: hb });
      ma.ride(pa.at(2), { path: pa }); mb.ride(pb.at(2), { path: pb }); ra.updateMatrixWorld(true); rb.updateMatrixWorld(true);
      // a runs east with b on its right (+z): a's right foot and b's right foot (b runs west) face each other
      const fa = ra.shinR.localToWorld(V(0, -.375, 0)), fb = rb.shinR.localToWorld(V(0, -.375, 0));
      assert.ok(fb.z - fa.z > .25 + .1, `sizes ${sa} and ${sb}: feet ${(fb.z - fa.z).toFixed(2)} m apart across a lane of ${lane.toFixed(2)} m (two feet 0.25 wide and a hand between)`);
      assert.ok(lane >= .3125 * (sa + sb), 'the barrels clear');
    }
  });
  it('a troop of bigger horses is spaced in their lengths: 1.5 times as far apart on horses of 1.68 as on 1.12', () => {
    const a = R.wedge(10, { size: 1.12 }), b = R.wedge(10, { size: 1.68 });
    for (let i = 1; i < 10; i++) assert.ok(Math.abs(b[i].back - 1.5 * a[i].back) < 1e-6 && Math.abs(b[i].right - 1.5 * a[i].right) < 1e-6, `slot ${i}`);
  });
  it('a lens can find a mount\'s heights: the rider\'s head over the ground as the posed figure has it', () => {
    for (const size of [1.12, 1.68]) { const h = R.createRideHorse({ size }), r = figure('r'), m = R.createMount(h, r, q => poseFigure(r, { phase: 0, stride: 0, ...q })), p = R.ridePath([[0, 0, 0, { stop: true }], [3, 0, 0]], { horse: h, yaw0: R.headingOf(1, 0) });
      m.ride(p.at(1), { path: p }); r.updateMatrixWorld(true); const top = box(r.head).max.y, M = R.mountMeasure(h, r);
      assert.ok(Math.abs(M.head - top) < .12, `size ${size}: the measure says ${M.head.toFixed(2)} m, the head's top is ${top.toFixed(2)} m`);
      assert.ok(Math.abs(M.back - h.seatWorld().y) < .02, 'the saddle\'s top'); }
  });
});

// Getting on and off (the user, 2026-11-27: "add getting on and off the horse"). The trailer shows neither; a real
// mount takes about 2-3 s from the foot in the stirrup to seated. Worked here for the cast's rider (legs 0.75 m): his
// foot goes 0.7 m up into a stirrup let down for it; standing in it his hips are 0.7 + 0.055 + 0.98 x 0.75 = 1.49 m up;
// to swing a leg over he needs them 5 cm over the saddle's top; his arms lift him 0.6 m at most.
describe('getting on and off', () => {
  const box = o => new T.Box3().setFromObject(o);
  const scene = size => { const horse = R.createRideHorse({ size }), rider = figure('r'), stand = R.ridePath([[0, 0, 0, { stop: true }], [14, 0, 0]], { horse, yaw0: R.headingOf(1, 0) }); return { horse, rider, stand }; };
  const play = (s, fn, from, to, each) => { for (let t = from; t <= to + 1e-6; t += F) { const q = fn(t); if (!q) continue; poseFigure(s.rider, { phase: 0, stride: 0, ...q }); fn.finish(q); s.horse.updateMatrixWorld(true); s.rider.updateMatrixWorld(true); each(t, q); } };
  it('climbs a horse of 1.4 with his arms lifting him about half a metre, and cannot climb one of 1.68 without a step of about half a metre', () => {
    const a = scene(1.4), p = R.mountPlan(a.horse, a.rider), top = a.horse.measure.back + .05;
    assert.ok(Math.abs(p.standIn - 1.49) < .01, `standing in the stirrup his hips are ${p.standIn.toFixed(2)} m up`);
    assert.ok(Math.abs(p.lift - (top - 1.49)) < .01 && p.lift > .4 && p.lift < .6, `his arms lift him ${p.lift.toFixed(2)} m`);
    const b = scene(1.68); assert.throws(() => R.mountPlan(b.horse, b.rider), /needs a step of 0\.4\d m/);
    assert.doesNotThrow(() => R.mountPlan(b.horse, b.rider, { step: .5 }));
  });
  for (const size of [1.12, 1.4]) it(`gets onto a horse of ${size}: hands on the saddle, nothing through the horse, no jump, 2-3 s from the stirrup to the saddle, and seated at the end`, () => {
    const s = scene(size), on = R.getOn(s.horse, s.rider, s.stand, { at: 1 }), barrel = s.horse.solids()[0];
    const secs = on.seated - on.foot; assert.ok(secs >= 1.6 && secs <= 3, `${secs.toFixed(2)} s from the foot in the stirrup to seated`);
    let prev = null, worstHand = 0, worstIn = 0, worstJump = 0;
    play(s, on, 1, on.seated - F, (t, q) => {
      for (const k of ['L', 'R']) { const h = q._onoff.holds[k]; if (h) worstHand = Math.max(worstHand, s.rider['hand' + k].localToWorld(V(0, -.054, 0)).distanceTo(h)); }
      for (const o of [s.rider.hips, s.rider.chest, s.rider.shinL, s.rider.shinR]) { const l = barrel.part.worldToLocal(W(o)), b3 = new T.Box3(V(...barrel.min), V(...barrel.max)); if (b3.containsPoint(l)) worstIn = Math.max(worstIn, Math.min(l.x - b3.min.x, b3.max.x - l.x, l.y - b3.min.y, b3.max.y - l.y) * s.horse.scale.x); }
      const H = W(s.rider.hips); if (prev) worstJump = Math.max(worstJump, H.distanceTo(prev)); prev = H;
    });
    assert.ok(worstHand < .12, `a hand ${(worstHand * 100).toFixed(0)} cm from what it holds`);
    assert.ok(worstIn < .04, `${(worstIn * 100).toFixed(0)} cm of him inside the horse`);
    assert.ok(worstJump < .2, `his hips move ${(worstJump * 100).toFixed(0)} cm in a frame`);
    // the frame after he is seated, the riding seat takes over from where the climb left him
    const st = s.stand.at(on.seated), q = R.seatRider(s.horse, s.rider, st, { hands: 'reins' }); assert.ok(q._seat.hipsW.distanceTo(prev) < .06, `${(q._seat.hipsW.distanceTo(prev) * 100).toFixed(0)} cm from the seat at the last frame`);
  });
  it('gets off a horse of 1.9: down its side, a drop of about 0.6-0.8 m in gravity\'s time, onto his feet on the ground, never through the horse', () => {
    const s = scene(1.9), off = R.getOff(s.horse, s.rider, s.stand, { at: 1 }), barrel = s.horse.solids()[0];
    assert.ok(off.drop > .55 && off.drop < .8, `a drop of ${off.drop.toFixed(2)} m`);
    let worstIn = 0, lowest = Infinity;
    play(s, off, 1, off.stand + .5, (t, q) => {
      for (const o of [s.rider.hips, s.rider.chest, s.rider.shinL, s.rider.shinR]) { const l = barrel.part.worldToLocal(W(o)), b3 = new T.Box3(V(...barrel.min), V(...barrel.max)); if (b3.containsPoint(l)) worstIn = Math.max(worstIn, Math.min(l.x - b3.min.x, b3.max.x - l.x, l.y - b3.min.y, b3.max.y - l.y) * s.horse.scale.x); }
      if (t > off.land + .1) lowest = Math.min(lowest, ...['shinL', 'shinR'].map(k => s.rider[k].localToWorld(V(0, -.375, 0)).y));   // (his ankles: a sole is 0.055 under one)
    });
    assert.ok(worstIn < .04, `${(worstIn * 100).toFixed(0)} cm of him inside the horse`);
    assert.ok(Math.abs(lowest - .055) < .05, `his ankles are ${(lowest * 100).toFixed(0)} cm over the ground once he has landed (0.055 for a foot on it)`);
    const fall = off.land - (off.at + off.frames.slide * F); assert.ok(Math.abs(fall - Math.sqrt(2 * off.drop / 9.8)) < .02, `the drop takes ${fall.toFixed(2)} s`);
  });
  it('the audit names a hand in the air and hips that jump to the saddle in one frame, and says nothing of a clean mount', async () => {
    const s = scene(1.4), on = R.getOn(s.horse, s.rider, s.stand, { at: 1 }), kinds = f => [...new Set(f.map(x => x.kind))].sort();
    const run = change => R.auditRide({ render: t => { const q = on(t); if (q) { change(q, t); poseFigure(s.rider, { phase: 0, stride: 0, ...q }); on.finish(q); } else { s.horse.pose(s.stand.at(t)); const k = R.seatRider(s.horse, s.rider, s.stand.at(t), { hands: 'reins' }); poseFigure(s.rider, { phase: 0, stride: 0, ...k }); R.finishSeat(s.horse, s.rider, k); } }, mounts: [{ name: 'm', horse: s.horse, rider: s.rider, hands: 'reins' }], from: 1, to: on.seated + .3 });
    assert.deepEqual(kinds(await run(() => {})), []);
    assert.ok(kinds(await run((q, t) => { if (t > on.foot) q.ikR = [q.ikR[0], q.ikR[1] + .6, q.ikR[2]]; })).includes('hand-in-air'));
    assert.ok(kinds(await run((q, t) => { if (Math.abs(t - (on.foot + 4 * F)) < F / 2) q.y += .6; })).includes('hips-jump'));
  });
});

// In a hurry (the user, 2026-11-27, about 17:45: "Have a fast hop on and off the horse version to represent the way
// soldiers do it at war time"). Worked here for the cast's rider (legs 0.75 m). Standing on nearly straight legs his
// hips are 0.055 + 0.97 x 0.75 = 0.7825 m up; to swing a leg over they must be 5 cm over the saddle's top. A fit
// soldier's spring from a run lifts his hips 0.55 m (a standing jump of 0.45-0.5 m and a little from the run): he leaves
// the ground at sqrt(2 x 9.8 x 0.55) = 3.283 m/s. His arms can carry at most 60% of his weight up the saddle, so his rise
// slows by at least 40% of gravity: the highest it reaches is 0.55 / 0.4 = 1.375 m. A rise r then takes 2r / 3.283 s
// (it slows evenly from 3.283 m/s to nothing). Getting off, his soles fall free at most 1.5 m.
describe('getting on and off in a hurry', () => {
  const STAND = .055 + .97 * .75, U0 = Math.sqrt(2 * 9.8 * .55);
  const standing = horse => R.ridePath([[0, 0, 0, { stop: true }], [3.35, 0, 0], [4.6, 6, 0], [6, 20, 0]], { horse, yaw0: R.headingOf(1, 0) });
  const walking = horse => { const v = R.gaitSpeed('walk', horse.size) * .9; return R.ridePath([[0, 0, 0], [8, v * 8, 0]], { horse, yaw0: R.headingOf(1, 0) }); };
  const pullingUp = horse => R.ridePath([[0, -30, 0], [1.2, -10, 0], [2.4, 0, 0], [3.4, 4, 0], [5, 6, 0, { stop: true }], [8, 6, 0]], { horse, yaw0: R.headingOf(1, 0) });
  const inside = (s, o) => { const barrel = s.horse.solids()[0], l = barrel.part.worldToLocal(W(o)), b3 = new T.Box3(V(...barrel.min), V(...barrel.max)); return b3.containsPoint(l) ? Math.min(l.x - b3.min.x, b3.max.x - l.x, l.y - b3.min.y, b3.max.y - l.y) * s.horse.scale.x : 0; };
  const play = (s, fn, from, to, each) => { for (let t = from; t <= to + 1e-6; t += F) { const q = fn(t); if (!q) continue; poseFigure(s.rider, { phase: 0, stride: 0, ...q }); fn.finish(q); s.horse.updateMatrixWorld(true); s.rider.updateMatrixWorld(true); each(t, q); } };
  it('vaults onto a horse of 1.4 with his arms carrying about 55% of him, and onto one of 1.45 that the calm mount cannot climb; not onto one of 1.68 without a step of about 0.4 m', () => {
    const a = R.createRideHorse({ size: 1.4 }), p = R.quickPlan(a, figure('r')), rise = a.measure.back + .05 - STAND;
    assert.ok(Math.abs(p.rise - rise) < .005 && rise > 1.1 && rise < 1.375, `his hips rise ${p.rise.toFixed(2)} m (worked: ${rise.toFixed(2)})`);
    const share = 1 - U0 * U0 / (2 * rise) / 9.8; assert.ok(Math.abs(p.share - share) < .01 && share > .4 && share < .6, `his arms carry ${(p.share * 100).toFixed(0)}% (worked: ${(share * 100).toFixed(0)}%)`);
    assert.ok(Math.abs(p.climb - 2 * rise / U0) < .01, `${p.climb.toFixed(2)} s from the ground to the top (worked: ${(2 * rise / U0).toFixed(2)})`);
    const b = R.createRideHorse({ size: 1.45 }); assert.throws(() => R.mountPlan(b, figure('r')), /needs a step/); assert.doesNotThrow(() => R.quickPlan(b, figure('r')));
    const c = R.createRideHorse({ size: 1.68 }), need = c.measure.back + .05 - STAND - .55 / .4;
    assert.ok(need > .35 && need < .5, `worked: a step of ${need.toFixed(2)} m`);
    assert.throws(() => R.quickPlan(c, figure('r')), new RegExp(`needs a step of ${need.toFixed(2)} m`));
    assert.doesNotThrow(() => R.quickPlan(c, figure('r'), { step: need + .01 }));
  });
  for (const [size, how] of [[1.12, 'standing'], [1.4, 'standing'], [1.4, 'walking']]) it(`vaults onto a horse of ${size} ${how}: hands on the saddle, feet still while they bear him, gravity's rise, nothing through the horse, seated in about half the calm mount's time`, () => {
    const horse = R.createRideHorse({ size }), rider = figure('r'), path = how === 'walking' ? walking(horse) : standing(horse), s = { horse, rider };
    const on = R.getOn(horse, rider, path, { at: 2, quick: true }), rise = horse.measure.back + .05 - STAND, want = 19 / 30 + 2 * rise / U0;   // (frames: 1 to plant, 3 crouch, 3 push, 9 over, 3 seat)
    assert.ok(Math.abs((on.seated - on.at) - want) < .05, `${(on.seated - on.at).toFixed(2)} s from his hands on the saddle to seated (worked: ${want.toFixed(2)})`);
    if (how === 'standing') { const h2 = R.createRideHorse({ size }), calm = R.getOn(h2, figure('c'), standing(h2), { at: 2 }); assert.ok(on.seated - on.at < .6 * (calm.seated - calm.arrive), `quick ${(on.seated - on.at).toFixed(2)} s against calm ${(calm.seated - calm.arrive).toFixed(2)} s`); }
    let prev = null, worstHand = 0, worstIn = 0, worstJump = 0, worstFoot = 0; const air = [];
    play(s, on, on.from, on.seated - F, (t, q) => {
      for (const k of ['L', 'R']) { const h = q._onoff.holds[k]; if (h) worstHand = Math.max(worstHand, rider['hand' + k].localToWorld(V(0, -.054, 0)).distanceTo(h)); }
      q._onoff.feet.forEach((f, i) => { if (f.planted) worstFoot = Math.max(worstFoot, rider[i ? 'shinR' : 'shinL'].localToWorld(V(0, -.375, 0)).distanceTo(f.p)); });
      for (const o of [rider.hips, rider.chest, rider.shinL, rider.shinR]) worstIn = Math.max(worstIn, inside(s, o));
      const H = W(rider.hips); if (prev) worstJump = Math.max(worstJump, H.distanceTo(prev)); prev = H;
      if (q._onoff.air) air.push(H.y);
    });
    assert.ok(worstHand < .12, `a hand ${(worstHand * 100).toFixed(0)} cm from what it holds`);
    assert.ok(worstFoot < .05, `a foot that bears him ${(worstFoot * 100).toFixed(0)} cm from its spot`);
    assert.ok(worstIn < .04, `${(worstIn * 100).toFixed(0)} cm of him inside the horse`);
    assert.ok(worstJump < .25, `his hips move ${(worstJump * 100).toFixed(0)} cm in a frame`);
    // through the air his hips slow as gravity less his arms make them: the same rate every frame, U0^2 / 2r
    const decel = U0 * U0 / (2 * rise); assert.ok(air.length > 10, `${air.length} frames in the air`);
    for (let i = 2; i < air.length; i++) { const a = (air[i] - 2 * air[i - 1] + air[i - 2]) * 900; assert.ok(Math.abs(a + decel) < .2 * decel, `frame ${i} of the rise: ${a.toFixed(1)} m/s2 (worked: ${(-decel).toFixed(1)})`); }
    const st = path.at(on.seated), q = R.seatRider(horse, rider, st, { hands: 'reins' }); assert.ok(q._seat.hipsW.distanceTo(prev) < .06, `${(q._seat.hipsW.distanceTo(prev) * 100).toFixed(0)} cm from the seat at the last frame`);
  });
  it('will not spring beside a trotting horse: his feet would be down while it carries him a metre', () => {
    const horse = R.createRideHorse({ size: 1.4 }), v = R.gaitSpeed('trot', 1.4), path = R.ridePath([[0, 0, 0], [8, v * 8, 0]], { horse, yaw0: R.headingOf(1, 0) });
    assert.ok(v * 6 / 30 > .6, `worked: ${(v * .2).toFixed(2)} m in the 6 frames his feet are down`);
    assert.throws(() => R.getOn(horse, figure('r'), path, { at: 2, quick: true }), /as he springs/);
  });
  for (const size of [1.4, 1.68, 1.9]) it(`gets off a horse of ${size} that is pulling up: over the croup, ${size > 1.6 ? 'down its side on his near hand, then ' : ''}a drop in gravity's time, his knees giving, and away running`, () => {
    const horse = R.createRideHorse({ size }), rider = figure('r'), path = pullingUp(horse), s = { horse, rider }, off = R.getOff(horse, rider, path, { at: 2.6, quick: true });
    const top = horse.measure.back + .05, slide = Math.max(0, top - (STAND + 1.5));
    assert.ok(Math.abs(off.slide - slide) < .01, `he slides ${off.slide.toFixed(2)} m on his hand (worked: ${slide.toFixed(2)})`);
    // (he lets go where the horse carries the saddle then: pulling up, its quarters are lower than when it stands; read off the posed horse)
    if (size === 1.4) { horse.pose(off.horse(path.at(off.release), off.release)); const fall = horse.seatWorld().y + .05 - (.055 + .95 * .75), v = Math.sqrt(.45 * .45 + 2 * 9.8 * fall); assert.ok(Math.abs(off.landSpeed - v) < .05, `he lands at ${off.landSpeed.toFixed(2)} m/s (worked: ${v.toFixed(2)}, from his push up of 0.45 m/s and a fall of ${fall.toFixed(2)} m)`); }
    assert.ok(off.land - off.at < 1.4, `${(off.land - off.at).toFixed(2)} s from the first move to his feet on the ground`);
    let worstIn = 0, worstFoot = 0, landY = null, lowest = Infinity, H0 = null, H1 = null;
    play(s, off, off.at, off.land + 1.2, (t, q) => {
      for (const o of [rider.hips, rider.chest, rider.shinL, rider.shinR]) worstIn = Math.max(worstIn, inside(s, o));
      q._onoff.feet.forEach((f, i) => { if (f.planted) worstFoot = Math.max(worstFoot, rider[i ? 'shinR' : 'shinL'].localToWorld(V(0, -.375, 0)).distanceTo(f.p)); });
      const H = W(rider.hips); if (t >= off.land && landY === null) landY = H.y; if (landY !== null && t < off.land + 6 * F) lowest = Math.min(lowest, H.y);
      if (Math.abs(t - (off.land + .8)) < F / 2) H0 = H; if (Math.abs(t - (off.land + 1)) < F / 2) H1 = H;
    });
    assert.ok(worstIn < .04, `${(worstIn * 100).toFixed(0)} cm of him inside the horse`);
    assert.ok(worstFoot < .05, `a foot that bears him ${(worstFoot * 100).toFixed(0)} cm from its spot`);
    assert.ok(landY - lowest > .08, `his knees give ${((landY - lowest) * 100).toFixed(0)} cm`);
    const run = Math.hypot(H1.x - H0.x, H1.z - H0.z) / .2; assert.ok(run > 3.5 && run < 7.2, `a second after he lands he runs at ${run.toFixed(1)} m/s`);
  });
  it('armed, his sword hand never takes the saddle and stays out of the horse, held up before his shoulder', () => {
    const horse = R.createRideHorse({ size: 1.68 }), rider = figure('r'), path = pullingUp(horse), s = { horse, rider }, off = R.getOff(horse, rider, path, { at: 2.6, quick: true, armed: true });
    let held = 0, worst = 0, lowest = Infinity;
    play(s, off, off.at, off.land + .6, (t, q) => { if (q._onoff.holds.R) held++; const h = rider.handR.getWorldPosition(V()), sh = rider.armR.getWorldPosition(V()); worst = Math.max(worst, inside({ horse }, rider.handR)); if (t > off.at + .15 && t < off.land) lowest = Math.min(lowest, h.y - sh.y); });
    assert.equal(held, 0, 'frames with his sword hand on the saddle');
    assert.ok(worst < .01, `his sword hand ${(worst * 100).toFixed(0)} cm inside the horse`);
    assert.ok(lowest > -.35, `his sword fist ${(-lowest * 100).toFixed(0)} cm under his shoulder at its lowest: carried up, not hanging`);
  });
  it('will not let him go from a galloping horse: he would land faster than a man runs', () => {
    const horse = R.createRideHorse({ size: 1.68 }), v = R.gaitSpeed('gallop', 1.68), path = R.ridePath([[0, 0, 0], [8, v * 8, 0]], { horse, yaw0: R.headingOf(1, 0) });
    assert.throws(() => R.getOff(horse, figure('r'), path, { at: 2, quick: true }), /would land at/);
  });
  it('the audit says nothing of a clean quick mount and dismount, and names a rise with no gravity, a foot that slides and a landing that does not give', async () => {
    const kinds = f => [...new Set(f.map(x => x.kind))].sort();
    const mk = (kind, change) => { const horse = R.createRideHorse({ size: 1.4 }), rider = figure('r'), path = kind === 'on' ? standing(horse) : pullingUp(horse), fn = kind === 'on' ? R.getOn(horse, rider, path, { at: 2, quick: true }) : R.getOff(horse, rider, path, { at: 2.6, quick: true });
      return R.auditRide({ render: t => { const q = fn(t); if (q) { change(q, t, fn); poseFigure(rider, { phase: 0, stride: 0, ...q }); fn.finish(q); } else { const st = path.at(t); horse.pose(st); const k = R.seatRider(horse, rider, st, { hands: 'reins' }); poseFigure(rider, { phase: 0, stride: 0, ...k }); R.finishSeat(horse, rider, k); } }, mounts: [{ name: 'm', horse, rider, hands: 'reins' }], from: kind === 'on' ? fn.from : 2.5, to: kind === 'on' ? fn.seated + .3 : fn.land + .8 }); };
    assert.deepEqual(kinds(await mk('on', () => {})), []);
    assert.deepEqual(kinds(await mk('off', () => {})), []);
    // the rise drawn at an even speed (it never slows): his hips float up (his hips are 0.75 m over the figure's root)
    assert.ok(kinds(await mk('on', (q, t, fn) => { if (t > fn.take && t < fn.top) q.y = fn.plan.take + fn.plan.rise * (t - fn.take) / (fn.top - fn.take) - .75; })).includes('no-gravity'));
    // a planted foot moved 10 cm while he crouches
    assert.ok(kinds(await mk('on', (q, t, fn) => { if (t > fn.plant && t < fn.take) q._onoff.feet[0].p = q._onoff.feet[0].p.clone().add(V(.1, 0, 0)); })).includes('foot-slide'));
    // he lands and his hips stop dead where they touch: no give
    assert.ok(kinds(await mk('off', (q, t, fn) => { if (t >= fn.land && t < fn.land + .3) q.y = .055 + .95 * .75 - .75; })).includes('stiff-landing'));
  });
});

// Other mounts (createRideBeast; the user, 2026-11-28, of episode 1's dire-wolf riders: "why this guy keeps looking at
// this angle while riding a fast running wolf? This doesn't look natural"). The expected measures are the game's models
// read off vanilla (WolfEntityModel: legs 8 px from a pivot 8 px up, the back's top 13 px up; the pig of src/mobs.js
// spawnPig: legs 0.35 m, the back's top 0.8 m), the horse kit's own limits (RIDE_LIMITS: a planted hoof on its spot and
// on the ground) and arithmetic written here: a mount whose legs are as long as a horse's takes that horse's gaits.
describe('the game\'s wolf and pig as mounts', () => {
  const ridden = (kind, size, v, o = {}) => { const beast = R.createRideBeast({ kind, size }), rider = figure('rider'), path = R.ridePath([[0, 0, 0], [6, v * 6, 0]], { horse: beast }), mount = R.createMount(beast, rider, q => poseFigure(rider, { phase: 0, stride: 0, ...q }));
    return { beast, rider, path, at: t => { mount.ride(path.at(t), { path, ...o }); beast.updateMatrixWorld(true); rider.updateMatrixWorld(true); } }; };
  it('is the game\'s model at its size: the wolf\'s back 13 px up and its legs 8 px long, the pig\'s back 0.8 m up and its legs 0.35 m', () => {
    for (const [kind, size, back, leg] of [['wolf', 1, 13 / 16, 8 / 16], ['wolf', 2.4, 2.4 * 13 / 16, 2.4 * 8 / 16], ['pig', 1.5, 1.5 * .8, 1.5 * .35]]) {
      const b = R.createRideBeast({ kind, size, saddle: false });
      assert.ok(Math.abs(b.measure.barrelTop - back) < .01, `${kind} ${size}: back ${b.measure.barrelTop.toFixed(3)} m, the game's ${back.toFixed(3)}`);
      assert.ok(Math.abs(b.legLen * size - leg) < .01, `${kind} ${size}: legs ${(b.legLen * size).toFixed(3)} m, the game's ${leg.toFixed(3)}`);
    }
  });
  it('keeps the gaits of a horse whose legs are as long: a wolf of 2.4 (legs 1.2 m) gallops at 13 m/s, where a horse of 1.2 / 0.8225 does', () => {
    const b = R.createRideBeast({ kind: 'wolf', size: 2.4 }), k = 2.4 * .5 / .8225;
    assert.ok(Math.abs(b.size - k) < 1e-6, `its gait size ${b.size.toFixed(3)}, the horse's ${k.toFixed(3)}`);
    assert.equal(R.ridePath([[0, 0, 0], [6, 78, 0]], { horse: b }).at(3).gait.name, 'gallop');
    assert.equal(R.ridePath([[0, 0, 0], [6, 6, 0]], { horse: b }).at(3).gait.name, 'walk');
  });
  it('plants every paw on its spot on the ground while it bears weight, at a gallop and a trot', () => {
    for (const [kind, size, v] of [['wolf', 2.4, 13], ['wolf', 2.2, 5], ['pig', 1.5, 2.4]]) {
      const { beast, path, at } = ridden(kind, size, v); let last = null;
      for (const t of frames(1, 2.5)) { at(t); const soles = beast.soles();
        soles.forEach((s, i) => { if (!s.planted) return; assert.ok(Math.abs(s.p.y) < R.RIDE_LIMITS.float, `${kind} ${s.leg} ${(s.p.y * 100).toFixed(1)} cm off the ground`);
          if (last?.[i].planted) assert.ok(Math.hypot(s.p.x - last[i].p.x, s.p.z - last[i].p.z) < R.RIDE_LIMITS.slide, `${kind} ${s.leg} slides`); });
        last = soles.map(s => ({ planted: s.planted, p: s.p.clone() })); }
      assert.ok(path.at(2).gait.name === (v > 10 ? 'gallop' : kind === 'pig' ? 'trot' : 'trot'), `${kind} at ${v} m/s: ${path.at(2).gait.name}`);
    }
  });
  it('seats its rider as a horse does: hips on its back over the middle, the shins outside the barrel, the head level in the world', () => {
    for (const [kind, size, v] of [['wolf', 2.4, 13], ['pig', 1.5, 2.4]]) {
      const { beast, rider, at } = ridden(kind, size, v), barrel = beast.solids()[0], box = new T.Box3(V(...barrel.min), V(...barrel.max));
      for (const t of frames(1.5, 2.3)) { at(t);
        const d = W(rider.hips).sub(beast.seatWorld()), up = V(0, 1, 0).applyQuaternion(beast.body.getWorldQuaternion(new T.Quaternion())), off = d.clone().addScaledVector(up, -d.dot(up)).length();
        assert.ok(Math.abs(d.dot(up) - .1) < .05 && off < .05, `${kind}: hips ${(d.dot(up) * 100).toFixed(0)} cm over its back, ${(off * 100).toFixed(0)} cm off its middle`);
        for (const k2 of ['L', 'R']) for (let i = 0; i <= 8; i++) assert.ok(!box.containsPoint(barrel.part.worldToLocal(rider['shin' + k2].localToWorld(V(0, -.375 * i / 8, 0)))), `${kind}: the ${k2} shin is in the barrel`);
        // the head's roll in the world: its left-right axis level within 8 degrees (BARS.md of episode 1: heads)
        const across = V(1, 0, 0).applyQuaternion(rider.head.getWorldQuaternion(new T.Quaternion()));
        assert.ok(Math.abs(Math.asin(across.y)) < 8 * DEG, `${kind}: the head rolled ${(Math.asin(across.y) / DEG).toFixed(1)} degrees`); }
    }
  });
  it('the riding audit finds nothing wrong with a wolf ridden at a gallop on reins tied to its collar, or a pig at a trot', async () => {
    for (const [kind, size, v, hands] of [['wolf', 2.4, 13, 'reins'], ['pig', 1.5, 2.4, 'none']]) {
      const { beast, rider, at } = ridden(kind, size, v, { hands });
      const found = await R.auditRide({ render: t => at(t), mounts: [{ name: kind, horse: beast, rider, hands }], from: 1, to: 3 });
      assert.deepEqual(found.map(f => `${f.kind}: ${f.text}`), []);
    }
  });
});

// The game's ravager, hoglin and frog (the user, 2026-12-03, of episode 1's cast page: "Ravager can't walk or turn head";
// the story: "All of them are the game's: the pig, wolves, ravagers, giant frogs, hoglins"), built as vanilla builds
// them (the user, 2026-12-03: their real textures, "parity to the wiki"). The expected measures are vanilla's models,
// read off the client's RavagerModel and HoglinModel and written here in texels: the ravager's body top 36 texels up
// (its body box, 16 deep, turned upright on a pivot 23 up), its legs 37 long from pivots 37 up; the hoglin's body top 24
// up (a box 14 tall on a pivot 17 up), its fore legs 14 long from pivots 14 up; the frog 0.5 wide (the wiki's 0.5 by
// 0.5). A frog hops (the game's src/quadrupedMotion.js HOPPING_QUADRUPEDS).
describe('the game\'s ravager, hoglin and frog', () => {
  const ridden = (kind, size, v, o = {}) => { const beast = R.createRideBeast({ kind, size }), rider = figure('rider'), path = R.ridePath([[0, 0, 0], [6, v * 6, 0]], { horse: beast }), mount = R.createMount(beast, rider, q => poseFigure(rider, { phase: 0, stride: 0, ...q }));
    return { beast, rider, path, at: t => { mount.ride(path.at(t), { path, ...o }); beast.updateMatrixWorld(true); rider.updateMatrixWorld(true); } }; };
  it('is vanilla\'s model at its size: the ravager\'s back 36 texels up on legs of 37, the hoglin\'s 24 up on fore legs of 14', () => {
    const px = 1 / 16;
    for (const [kind, size, back, leg] of [['ravager', 1, 36 * px, 37 * px], ['ravager', 1.2, 36 * px * 1.2, 37 * px * 1.2], ['hoglin', 1, 24 * px, 14 * px], ['hoglin', 1.25, 24 * px * 1.25, 14 * px * 1.25]]) {
      const b = R.createRideBeast({ kind, size });
      assert.equal(b.userData.gameMob.kind, kind);
      assert.ok(Math.abs(b.measure.barrelTop - back) < .01, `${kind} ${size}: back ${b.measure.barrelTop.toFixed(3)} m, the game's ${back.toFixed(3)}`);
      assert.ok(Math.abs(b.legLen * size - leg) < .01, `${kind} ${size}: legs ${(b.legLen * size).toFixed(3)} m, the game's ${leg.toFixed(3)}`);
      // standing, every sole is on the ground and nothing of it is under it
      b.updateMatrixWorld(true); const box = new T.Box3().setFromObject(b);
      for (const s of b.soles()) assert.ok(Math.abs(s.p.y) < .01, `${kind}: a sole ${(s.p.y * 100).toFixed(1)} cm off the ground`);
      assert.ok(box.min.y > -.02, `${kind}: ${(-box.min.y * 100).toFixed(1)} cm of it under the ground`);
    }
  });
  it('walks from a route: every leg planted on its spot while it bears weight, and the walk is a walk', () => {
    for (const [kind, v] of [['ravager', 2], ['hoglin', 1.6]]) {
      const b = R.createRideBeast({ kind }), path = R.ridePath([[0, 0, 0], [6, v * 6, 0]], { horse: b }); let last = null, moved = 0;
      const q0 = b.limbs.map(L => L.g.quaternion.clone());
      for (const t of frames(1, 2.5)) { b.pose(path.at(t)); b.updateMatrixWorld(true); const soles = b.soles();
        soles.forEach((s, i) => { if (!s.planted) return; assert.ok(Math.abs(s.p.y) < R.RIDE_LIMITS.float, `${kind} ${s.leg} ${(s.p.y * 100).toFixed(1)} cm off the ground`);
          if (last?.[i].planted) assert.ok(Math.hypot(s.p.x - last[i].p.x, s.p.z - last[i].p.z) < R.RIDE_LIMITS.slide, `${kind} ${s.leg} slides`); });
        b.limbs.forEach((L, i) => { moved = Math.max(moved, 2 * Math.acos(Math.min(1, Math.abs(L.g.quaternion.dot(q0[i]))))); });
        last = soles.map(s => ({ planted: s.planted, p: s.p.clone() })); }
      assert.equal(path.at(2).gait.name, 'walk', `${kind} at ${v} m/s`);
      assert.ok(moved > 10 * DEG, `${kind}: its legs turn ${(moved / DEG).toFixed(1)} degrees as it walks`);
    }
  });
  it('turns and nods its head from the state, as every mount does', () => {
    for (const kind of ['ravager', 'hoglin', 'frog']) {
      const b = R.createRideBeast({ kind }), st = R.ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: b }).at(.5);
      b.pose({ ...st, headYaw: 0, headDown: .56 }); const q0 = b.head.quaternion.clone();
      b.pose({ ...st, headYaw: .8, headDown: .56 }); const turned = 2 * Math.acos(Math.min(1, Math.abs(b.head.quaternion.dot(q0))));
      b.pose({ ...st, headYaw: 0, headDown: 1 }); const nodded = 2 * Math.acos(Math.min(1, Math.abs(b.head.quaternion.dot(q0))));
      assert.ok(turned > 25 * DEG && nodded > 10 * DEG, `${kind}: turned ${(turned / DEG).toFixed(0)}, nodded ${(nodded / DEG).toFixed(0)} degrees`);
    }
  });
  it('seats a rider on the ravager\'s and the hoglin\'s broad backs in the game\'s riding pose: hips on the back, legs forward over it and out of it', () => {
    for (const [kind, v] of [['ravager', 2], ['hoglin', 1.6]]) {
      const { beast, rider, at } = ridden(kind, null, v, { hands: 'none' }), barrel = beast.solids()[0], box = new T.Box3(V(...barrel.min), V(...barrel.max));
      for (const t of frames(1.5, 2.3)) { at(t);
        const d = W(rider.hips).sub(beast.seatWorld()), up = V(0, 1, 0).applyQuaternion(beast.body.getWorldQuaternion(new T.Quaternion())), off = d.clone().addScaledVector(up, -d.dot(up)).length();
        assert.ok(Math.abs(d.dot(up) - .1) < .05 && off < .05, `${kind}: hips ${(d.dot(up) * 100).toFixed(0)} cm over its back, ${(off * 100).toFixed(0)} cm off its middle`);
        for (const k2 of ['L', 'R']) {
          for (let i = 0; i <= 8; i++) assert.ok(!box.containsPoint(barrel.part.worldToLocal(rider['shin' + k2].localToWorld(V(0, -.375 * i / 8, 0)))), `${kind}: the ${k2} shin is in the barrel`);
          // the legs lie forward: the ankle ahead of the hip by most of the leg's length
          const fwd = V(0, 0, -1).applyQuaternion(beast.body.getWorldQuaternion(new T.Quaternion())), ahead = rider['shin' + k2].localToWorld(V(0, -.375, 0)).sub(W(rider.hips)).dot(fwd);
          assert.ok(ahead > .5, `${kind}: the ${k2} foot is ${(ahead * 100).toFixed(0)} cm ahead of the hips`);
        } }
    }
  });
  it('the riding audit finds nothing wrong with Tusker\'s hoglin ridden at a trot, or a ravager at a walk', async () => {
    for (const [kind, v] of [['hoglin', 3.2], ['ravager', 2]]) {
      const { beast, rider, at } = ridden(kind, null, v, { hands: 'none' });
      const found = await R.auditRide({ render: t => at(t), mounts: [{ name: kind, horse: beast, rider, hands: 'none' }], from: 1, to: 3 });
      assert.deepEqual(found.map(f => `${f.kind}: ${f.text}`), []);
    }
  });
  it('the frog sits on its legs and hops along its route: a crouch, an arc, a landing, never sliding on the ground', () => {
    const fr = R.createRideBeast({ kind: 'frog' }), path = R.ridePath([[0, 0, 0, { stop: true }], [6, 0, -10, { stop: true }]], { horse: fr });
    fr.updateMatrixWorld(true); const box = new T.Box3().setFromObject(fr);
    assert.ok(Math.abs(box.min.y) < .01, `sitting, its lowest point is ${(box.min.y * 100).toFixed(1)} cm off the ground`);
    assert.ok(Math.abs(fr.measure.width - .5 * 2.4) < .25 * 2.4, `its width ${fr.measure.width.toFixed(2)} m, the game's 0.5 times 2.4`);
    const seen = new Set(); let last = null, high = 0;
    for (const t of frames(0, 6)) { const st = path.at(t), h = st.hop; fr.pose(st); seen.add(h.phase); high = Math.max(high, h.y);
      // on the ground it does not move; in the air it is never under the ground
      if (last && h.phase !== 'air' && last.phase !== 'air') assert.ok(Math.hypot(h.x - last.x, h.z - last.z) < 1e-6, `it slides on the ground at ${t.toFixed(2)} s`);
      assert.ok(h.y >= 0); last = h; }
    assert.deepEqual([...seen].sort(), ['air', 'crouch', 'land', 'sit']);
    assert.ok(high > .3 && high < 1.5, `its hops are ${high.toFixed(2)} m high`);
    // it ends within a hop of where the route ends
    const end = path.at(6).hop; assert.ok(Math.hypot(end.x, end.z + 10) < fr.hop.len * .5, `it stops ${Math.hypot(end.x, end.z + 10).toFixed(2)} m from the route's end`);
  });
});

// The cast page's checks (src/cinema/castChecks.js), each one of the user's complaints about episode 1's cast page
// (2026-12-03): "Qin soldier doesn't have hair", "Ravager can't walk or turn head".
describe('the cast page\'s checks', () => {
  it('finds a beast that is not the game\'s, cannot walk or cannot turn its head, and nothing on the game\'s beasts', async () => {
    const K = await import('../src/cinema/castChecks.js');
    // a stand-in: four box legs under a box body, as the kit's beasts were, with no route and no pose
    const stand = new T.Group(); stand.legs = [0, 1, 2, 3].map(i => { const l = new T.Mesh(new T.BoxGeometry(.3, 1, .3)); l.position.set(i % 2 ? .4 : -.4, .5, i < 2 ? .6 : -.6); stand.add(l); return l; });
    assert.deepEqual(K.beastFindings({ id: 'stand-in' }, stand).map(f => f.kind).sort(), ['beast-head', 'beast-model', 'beast-walk']);
    for (const kind of ['wolf', 'pig', 'ravager', 'hoglin', 'frog']) assert.deepEqual(K.beastFindings({ id: kind }, R.createRideBeast({ kind })), [], kind);
    assert.deepEqual(K.beastFindings({ id: 'horse' }, R.createRideHorse({ size: 1.68 })), []);
    // a game beast whose legs are held still on its walk is found
    const stiff = R.createRideBeast({ kind: 'hoglin' }), pose = stiff.pose.bind(stiff);
    stiff.pose = st => { pose(st); stiff.limbs.forEach(L => { L.g.rotation.set(0, 0, 0); L.low?.rotation.set(0, 0, 0); }); };
    // (its legs, held straight down from where the walk put their tops, also reach into the ground: castChecks.js groundReach)
    assert.deepEqual(K.beastFindings({ id: 'stiff' }, stiff).map(f => f.kind).sort(), ['beast-ground', 'beast-walk']);
  });
  it('finds a person with a bare head and no hair, unless something covers the head or the entry says why', async () => {
    const K = await import('../src/cinema/castChecks.js');
    const bare = figure('bare');
    assert.deepEqual(K.hairFindings({ id: 'bare' }, bare).map(f => f.kind), ['hair']);
    assert.deepEqual(K.hairFindings({ id: 'bare', bald: 'the game\'s pillagers have no hair' }, bare), []);
    const helmeted = figure('helmeted'), helm = new T.Mesh(new T.BoxGeometry(.56, .2, .56)); helm.position.y = .58; helmeted.head.add(helm);
    assert.deepEqual(K.hairFindings({ id: 'helmeted' }, helmeted), []);
    // a cap over a third of the top does not cover the head
    const capped = figure('capped'), cap = new T.Mesh(new T.BoxGeometry(.2, .1, .2)); cap.position.y = .6; capped.head.add(cap);
    assert.deepEqual(K.hairFindings({ id: 'capped' }, capped).map(f => f.kind), ['hair']);
    const haired = figure('haired'); haired.userData.kit = { hair: '#2e221c' };
    assert.deepEqual(K.hairFindings({ id: 'haired' }, haired), []);
  });
});

// The ground under a beast (the lead's review of episode 1's cast page, 2026-12-03: the giant frog hopped with its feet
// 23 cm under the ground; film/README.md guideline 2: nothing passes through anything solid). castChecks.js groundReach measures every
// vertex drawn, standing, turning the head and over 3 s of the walk (the frog: a whole hop); more than 5 mm under is a
// finding.
describe('a beast stays on the ground', () => {
  it('the giant frog\'s hop (crouch, push, flight, landing) never goes under the ground, and stands on it', async () => {
    const { groundReach } = await import('../src/cinema/castChecks.js');
    const g = groundReach(R.createRideBeast({ kind: 'frog' }));
    assert.ok(g.lowest > -.0005, `the frog reaches ${(-g.lowest * 1000).toFixed(1)} mm under the ground ${g.at} (${g.part})`);
    assert.ok(g.lowest < .0005, `the frog never touches the ground (${(g.lowest * 1000).toFixed(1)} mm over it at its lowest)`);
  });
  it('the check names a beast set 5 cm into the ground', async () => {
    const { beastFindings } = await import('../src/cinema/castChecks.js');
    const frog = R.createRideBeast({ kind: 'frog' }), pose = frog.pose;
    frog.pose = st => { pose(st); frog.position.y -= .05; frog.updateMatrixWorld(true); };
    const f = beastFindings({ id: 'frog' }, frog).filter(x => x.kind === 'beast-ground');
    assert.equal(f.length, 1);
    assert.match(f[0].text, /goes 50 mm under the ground/);
  });
});
