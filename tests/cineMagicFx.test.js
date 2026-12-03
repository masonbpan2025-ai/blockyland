// The magic kit (src/cinema/cineMagicFx.js; film/guides/MAGIC_VFX.md). Expected values are the reference's, measured
// frame by frame on the trailer (outputs/skill-tests/magic-vfx/round-02/REFERENCE.md: PI 1500-1540, the fire's colours;
// PI 1005-1029, the glowing shot; PI 1380-1415, the staff) or worked by hand below; nothing is taken from the code.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as M from '../src/cinema/cineMagicFx.js';

const F = 1 / 30;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not within ${tol} of ${b}`);

describe('fire, by the reference\'s frames (PI 1500-1540)', () => {
  it('is white for its first frames, saturated yellow from 5 to 11, orange from 12-14', () => {
    assert.deepEqual(M.fireColour(0), [252, 252, 212]);                               // PI 1500-1501: 252, 252, 212
    assert.deepEqual(M.fireColour(1).map(Math.round), [253, 253, 212]);               // halfway to frame 2's 253, 253, 211 (rounded up)
    assert.deepEqual(M.fireColour(6).map(Math.round), [253, 238, 93]);                // halfway between frame 5 (252, 251, 101) and 7 (253, 225, 85)
    for (let f = 5; f <= 11; f++) { const c = M.fireColour(f); assert.ok(c[0] > 245 && c[1] > 200 && c[2] < 105, `frame ${f}: ${c}`); }
    const o = M.fireColour(14); assert.ok(o[0] > 230 && o[1] < 160 && o[2] < 90, `frame 14 is orange: ${o}`);   // PI 1514: 240, 149, 78
  });
  it('names its stages on the frames the reference shows them', () => {
    const at = f => M.fireStage(f);
    assert.equal(at(-1), 'before'); assert.equal(at(0), 'flash'); assert.equal(at(3), 'flash'); assert.equal(at(4), 'billow'); assert.equal(at(9), 'cap');
    assert.equal(at(12), 'orange'); assert.equal(at(15), 'smoke'); assert.equal(at(22), 'column'); assert.equal(at(60), 'column'); assert.equal(at(80), 'gone');
  });
  it('lights what is near it for frames 1-8 and then hardly at all (PI 1501-1509: +7-10%, gone by 9)', () => {
    near(M.blastLight(0), .4, 1e-9); assert.equal(M.blastLight(1), 1); assert.equal(M.blastLight(5), 1);
    near(M.blastLight(7), .56, 1e-9, 'halfway from 1 to 0.12');                       // mix(1, .12, (7 - 5) / 4)
    near(M.blastLight(9), .12, 1e-9); assert.equal(M.blastLight(-1), 0); assert.equal(M.blastLight(80), 0);
  });
  it('comes out of the film\'s finish as the reference\'s colours (exposure, ACES, sRGB, inverted)', () => {
    for (const c of [[252, 252, 212], [254, 248, 85], [253, 225, 85], [250, 167, 80], [58, 60, 70], [254, 92, 166], [227, 57, 242], [255, 180, 231]]) {
      const back = M.finishOf(M.linearFor(c)); for (let k = 0; k < 3; k++) near(back[k], c[k], 1, `${c} channel ${k}`);
    }
  });
});

describe('what a blast does to men (FR 10:04.1: thrown as a body; nobody beyond its reach)', () => {
  const blast = { at: [0, 0, 0], size: 1 };
  it('throws a man inside 2.6 m away from it, higher and further the nearer he was', () => {
    const r = M.blastThrow(blast, { x: 1, z: 0 });
    assert.equal(r.kind, 'thrown'); assert.deepEqual(r.dir, [1, 0]);
    const k = 1 - 1 / 2.6;                                                             // 0.6154 of the way from the edge to the centre
    near(r.dist, 1.6 + 2.6 * k, 1e-9); near(r.apex, .35 + .75 * k, 1e-9); assert.equal(r.air, 12);   // round(8 + 6 * 0.6154) = 12 frames in the air
    const far = M.blastThrow(blast, { x: 0, z: 2.4 }); assert.ok(far.dist < r.dist && far.apex < r.apex);
  });
  it('knocks a man down at its edge (2.6-4.2 m) and leaves one beyond it alone', () => {
    const r = M.blastThrow(blast, { x: 0, z: -3.5 }); assert.equal(r.kind, 'knocked'); assert.deepEqual(r.dir, [0, -1]);
    near(r.dist, .4 + .8 * (1 - .9 / 1.6), 1e-9);
    assert.equal(M.blastThrow(blast, { x: 4.3, z: 0 }), null);
    assert.equal(M.blastThrow({ at: [0, 0, 0], size: .5 }, { x: 1.5, z: 0 }).kind, 'knocked', 'a small blast reaches half as far');
  });
  it('puts a crowd man down along the arc and leaves him lying (cineArmy state)', () => {
    const f0 = { x: 1, z: 0, yaw: 0, dead: 0 }, b = { t: 10, at: [0, 0, 0], size: 1 };
    assert.deepEqual(M.blastOnCrowd(f0, { x: 1, z: 0, seed: .5 }, [b], 9.9), f0);
    const end = M.blastOnCrowd(f0, { x: 1, z: 0, seed: .5 }, [b], 10 + 13 * F);
    assert.equal(end.dead, 1); near(end.x, 1 + 3.2, 1e-6); near(end.lift, 0, 1e-9);
  });
});

describe('the glowing shot, the staff, the bolt', () => {
  it('lights the eyes 3 frames before the release, a streak for 3 frames, sparks for 18 (PI 1008-1029)', () => {
    const b = M.arrowBeats(10);
    near(b.eyes, 10 - 3 * F, 1e-9); near(b.aim, 10 - 16 * F, 1e-9); near(b.streak, 10 + 3 * F, 1e-9); near(b.sparks, 10 + 18 * F, 1e-9);
  });
  it('turns the body twice in 24 frames, once by the 12th', () => {
    near(M.twirlTurn(24 * F), 4 * Math.PI, 1e-9); near(M.twirlTurn(12 * F), 2 * Math.PI, 1e-9); assert.equal(M.twirlTurn(0), 0);
  });
  it('bursts in thin rays that reach their length in 3 frames, each a different length on every frame (PI 1408-1414)', () => {
    assert.deepEqual(M.burstRays(-1), []);
    const f0 = M.burstRays(0, { n: 72 }), f4 = M.burstRays(4, { n: 72 }), f5 = M.burstRays(5, { n: 72 });
    assert.equal(f0.length, 72); assert.ok(Math.max(...f0) <= .35 + 1e-9, 'a third of its reach on the first frame');
    assert.ok(Math.max(...f4) > .9, 'at full reach by frame 3');
    assert.ok(f4.filter((r, i) => Math.abs(r - f5[i]) > .01).length >= 65, 'nearly every ray changes from one frame to the next');
  });
  it('strikes from the sky to the point it is given, the same channel for the same seed', () => {
    const a = M.boltPath([3, 44, -2], [0, 4, 0], { seed: 5 }), b = M.boltPath([3, 44, -2], [0, 4, 0], { seed: 5 }), c = M.boltPath([3, 44, -2], [0, 4, 0], { seed: 6 });
    assert.deepEqual(a.main[0], [3, 44, -2]); assert.deepEqual(a.main.at(-1), [0, 4, 0]); assert.deepEqual(a, b); assert.notDeepEqual(a.main, c.main);
    for (const p of a.main) assert.ok(p[1] <= 44.3 && p[1] >= 3.7);
    assert.equal(a.branches.length, 3);
  });
  it('flashes twice: its first stroke full, dark between, a second stroke, then nothing after 9 frames', () => {
    assert.equal(M.boltLight(0), 1); assert.equal(M.boltLight(1), 1); near(M.boltLight(2), .15, 1e-9); assert.equal(M.boltLight(3), .75); assert.equal(M.boltLight(10), 0);
  });
});

describe('the path of a thrown fire (fireFlight): what the kit draws it on, and what a lens that travels with it reads', () => {
  // thrown from (-20, 2, 0) to land at the origin at t = 10 after 0.9 s, on the default lob of 3 m, size 1: it lands 0.6 of its size above the ground.
  // Half way (t = 9.55): x = -10; y = (2 + 0.6) / 2 + 4 x 3 x 0.5 x 0.5 = 1.3 + 3 = 4.3
  const spec = { t: 10, at: [0, 0, 0], from: [-20, 2, 0], flight: .9, arc: 3, size: 1 };
  it('leaves the hand at t - flight, is highest half way, lands at t', () => {
    assert.deepEqual(M.fireFlight(spec, 9.1).map(x => +x.toFixed(6)), [-20, 2, 0]);
    const mid = M.fireFlight(spec, 9.55); near(mid[0], -10, 1e-9); near(mid[1], 4.3, 1e-9); near(mid[2], 0, 1e-9);
    assert.deepEqual(M.fireFlight(spec, 10).map(x => +x.toFixed(6)), [0, .6, 0]);
    assert.deepEqual(M.fireFlight(spec, 8).map(x => +x.toFixed(6)), [-20, 2, 0], 'before it is thrown it is in the hand');
    assert.deepEqual(M.fireFlight(spec, 11).map(x => +x.toFixed(6)), [0, .6, 0], 'after it lands it is where it landed');
  });
  it('a fire drawn bigger (show) lands that much higher, and the defaults of the kit are used for what a spec leaves out', () => {
    near(M.fireFlight({ ...spec, show: 1.5 }, 10)[1], .9, 1e-9);
    const fx = M.createMagicFx(new T.Scene(), { ground: () => 0 }), e = fx.fire({ t: 10, at: [0, 0, 0], from: [-20, 2, 0] });   // flight 0.9, arc 3, size 1
    near(M.fireFlight(e, 9.55)[1], 4.3, 1e-9);
  });
});

describe('the kit draws everything in a handful of meshes and lights it from a fixed pool', () => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 16 / 9, .1, 500); cam.position.set(10, 3, 10); cam.lookAt(0, 2, 0); cam.updateMatrixWorld();
  const fx = M.createMagicFx(scene, { ground: () => 0 });
  const fire = fx.fire({ t: 10, at: [0, 0, 0], from: [-20, 2, 0], flight: .9 });
  it('declares a fire\'s light to the shots it falls in, and only those', () => {
    assert.ok(fx.sourcesIn(9.2, 9.5).includes(fire.source), 'in flight');
    assert.ok(fx.sourcesIn(10.1, 10.4).includes(fire.source), 'the blast');
    assert.equal(fx.sourcesIn(12, 13).length, 0, 'gone a second and a half after');
  });
  it('is drawn by at most its budget of draw calls with the pool of four lights, the brightest on the blast', () => {
    fx.update(10 + 2 * F, cam);
    assert.ok(fx.draws() <= M.FX_BUDGET.draws, `${fx.draws()} draws`);
    assert.equal(fx.lights.length, 4);
    near(Math.max(...fx.lights.map(l => l.intensity)), 45, 1e-6, 'frame 2: the full light of a blast of size 1 (45 cd)');
    fx.update(5, cam); assert.ok(fx.lights.every(l => l.intensity === 0), 'nothing lit before it is thrown');
  });
});

describe('for a lens close to an effect: ball, cast and flash are opt-in, and an effect that asks for none is drawn as it was', () => {
  const cam = new T.PerspectiveCamera(40, 16 / 9, .1, 500); cam.position.set(4, 2, 4); cam.lookAt(0, 1, 0); cam.updateMatrixWorld();
  /** One effect alone, drawn at time t: its glow instances as [size, alpha] in the order drawn, and the strongest pooled light. */
  const drawn = (make, t) => { const fx = M.createMagicFx(new T.Scene(), { ground: () => 0 }); make(fx); fx.update(t, cam);
    const g = fx.layers.glow.geometry, n = g.instanceCount, size = g.attributes.iSize.array, col = g.attributes.iCol.array;
    return { glow: Array.from({ length: n }, (_, i) => [size[i], col[i * 4 + 3]]), light: Math.max(...fx.lights.map(l => l.intensity)) }; };
  it('a bolt: cast scales its light (45 cd on its first stroke: 22.5 at a half); flash scales its two flash discs and nothing else', () => {
    const bolt = o => fx => fx.bolt({ t: 5, at: [0, 0, 0], ...o }), t = 5 + .5 * F;
    const plain = drawn(bolt({}), t), one = drawn(bolt({ flash: 1, cast: 1 }), t), soft = drawn(bolt({ flash: .3, cast: .5 }), t);
    assert.deepEqual(one, plain, 'flash: 1 and cast: 1 are what a bolt draws when it asks for nothing');
    near(plain.light, 45, 1e-6); near(soft.light, 22.5, 1e-6);
    assert.equal(soft.glow.length, plain.glow.length, 'the same instances are drawn');
    const changed = plain.glow.map((p, i) => [p, soft.glow[i]]).filter(([p, q]) => p[0] !== q[0] || p[1] !== q[1]);
    assert.equal(changed.length, 2, 'two instances differ: the flash\u2019s two discs');
    for (const [p, q] of changed) { assert.equal(q[0], p[0], 'at the same size'); near(q[1], p[1] * .3, 1e-6, 'three tenths as strong'); }
  });
  it('a fire in flight: ball is its drawn size (half: its glow and its core half as wide); cast scales its light (12 cd in flight, 45 at the blast)', () => {
    const fire = o => fx => fx.fire({ t: 10, at: [0, 0, 0], from: [-12, 2, 0], flight: .9, size: 1, ...o });
    const plain = drawn(fire({}), 9.6), small = drawn(fire({ ball: .5, cast: .3 }), 9.6);
    near(plain.light, 12, 1e-6); near(small.light, 3.6, 1e-6);
    assert.equal(small.glow.length, plain.glow.length);
    plain.glow.forEach((p, i) => { near(small.glow[i][0], p[0] * .5, 1e-6, 'half the size'); assert.equal(small.glow[i][1], p[1], 'as bright'); });
    // it still flies the same path and goes off where it did: ball is how it is drawn, not where it is
    const spec = { t: 10, at: [0, 0, 0], from: [-12, 2, 0], flight: .9, size: 1 };
    assert.deepEqual(M.fireFlight({ ...spec, ball: .5 }, 9.6), M.fireFlight(spec, 9.6));
    // the blast: as big as ever (ball is the flight's), its light at three tenths: 45 x 0.3 = 13.5 cd on frame 2
    const blast = drawn(fire({}), 10 + 2 * F), blastSmall = drawn(fire({ ball: .5, cast: .3 }), 10 + 2 * F);
    near(blast.light, 45, 1e-6); near(blastSmall.light, 13.5, 1e-6); assert.deepEqual(blastSmall.glow, blast.glow, 'the blast is drawn the same');
    assert.deepEqual(drawn(fire({ show: 1.35 }), 9.6).glow.map(g => +(g[0] / 1.35).toFixed(6)), plain.glow.map(g => +g[0].toFixed(6)), 'without ball the flight is drawn at size x show, as before');
  });
});

describe('auditMagicFx: each kind of fault, proved by a mutant', () => {
  const mk = () => {
    const scene = new T.Scene(), fx = M.createMagicFx(scene, { ground: () => 0 });
    const fire = fx.fire({ id: 'fire', t: 10, at: [0, 0, 0], size: 1 }); fire.near = [{ id: 'a', d: 1.2 }]; fire.throws = [{ id: 'a', d: 1.2, kind: 'thrown' }];
    const arrows = fx.arrows({ id: 'arrows', shots: [{ release: 5, flight: { release: 5, hit: 6, at: () => ({ pos: new T.Vector3() }) }, target: 'a board', seat: { depth: .035, inside: true } }] });
    const shots = [{ name: 'the fire', at: 9.5, end: 12, look: { sources: [fire.source] } }, { name: 'the arrows', at: 4.5, end: 6.5, look: { sources: [arrows.source] } }];
    return { fx, fire, arrows, shots };
  };
  const kinds = r => r.map(f => f.kind).sort();
  it('finds nothing in a clean battle', () => { const { fx, shots } = mk(); assert.deepEqual(M.auditMagicFx({ effects: fx.effects, shots, frames: [{ t: 10, kitDraws: 5, frameDraws: 600 }] }), []); });
  it('no-source: a shot the fire falls in that does not declare it', () => { const { fx, shots } = mk(); shots[0].look.sources = []; assert.deepEqual(kinds(M.auditMagicFx({ effects: fx.effects, shots })), ['no-source']); });
  it('edge-without-source: an edge of light asked for with nothing to make it', () => { const { fx, shots } = mk(); shots.push({ name: 'a face', at: 20, end: 21, look: { edge: true, sources: [] } }); assert.deepEqual(kinds(M.auditMagicFx({ effects: fx.effects, shots })), ['edge-without-source']); });
  it('arrow-not-in: an arrow standing out of its board, or not seated at all', () => {
    const a = mk(); a.arrows.shots[0].seat = { depth: .32, inside: true }; assert.deepEqual(kinds(M.auditMagicFx({ effects: a.fx.effects, shots: a.shots })), ['arrow-not-in']);
    const b = mk(); b.arrows.shots[0].seat = null; assert.deepEqual(kinds(M.auditMagicFx({ effects: b.fx.effects, shots: b.shots })), ['arrow-not-in']);
    const c = mk(); c.arrows.shots[0].seat = { depth: .05, inside: false }; assert.deepEqual(kinds(M.auditMagicFx({ effects: c.fx.effects, shots: c.shots })), ['arrow-not-in']);
  });
  it('blast-throws-nobody: a man 1.2 m from it who stays where he was', () => { const { fx, fire, shots } = mk(); fire.throws = []; assert.deepEqual(kinds(M.auditMagicFx({ effects: fx.effects, shots })), ['blast-throws-nobody']); });
  it('thrown-out-of-reach: a man thrown from 6 m (its reach is 4.2)', () => { const { fx, fire, shots } = mk(); fire.throws.push({ id: 'b', d: 6, kind: 'thrown' }); assert.deepEqual(kinds(M.auditMagicFx({ effects: fx.effects, shots })), ['thrown-out-of-reach']); });
  it('fire-not-white and fire-not-yellow: an orange flash, a pale billow', () => {
    const a = mk(); a.fire.ramp = [[0, [240, 149, 78]], [40, [150, 96, 70]]]; assert.ok(kinds(M.auditMagicFx({ effects: a.fx.effects, shots: a.shots })).includes('fire-not-white'));
    const b = mk(); b.fire.colours = { 0: [252, 252, 214], 1: [253, 253, 212], 2: [252, 252, 200], 5: [251, 248, 194] }; assert.deepEqual(kinds(M.auditMagicFx({ effects: b.fx.effects, shots: b.shots })), ['fire-not-yellow']);
  });
  it('redraws-scene and over-budget: an effect that draws the scene again, a frame over 700', () => {
    const { fx, fire, shots } = mk(); fire.redraws = 1;
    assert.deepEqual(kinds(M.auditMagicFx({ effects: fx.effects, shots, frames: [{ t: 10, kitDraws: 9, frameDraws: 820 }] })), ['over-budget', 'over-budget', 'redraws-scene']);
  });
});
