// A held thing keeps still in its holder's hand (film/guides/CHARACTER_DESIGN.md, "Steady in the hand"). The user on
// Broken Blocks episode 3, clip 23 at 0:39, 2026-12-21: "this soldier's sword flickers and changed positions quickly. We
// saw this issue before" (B-30). The rig's last guard (ironFigure.js keepHeldClear) turned a blade that lay in its
// holder by the first of eight fixed turns that cleared it, another one from frame to frame: 24 degrees in a 30th of a
// second on a guard who only breathed. The finder is cineJitter.js heldJitter on what cineHeld.js heldTracker reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { heldTracker, auditHeld } from '../src/cinema/cineHeld.js';
import { heldJitter } from '../src/cinema/cineJitter.js';

class Ctx { getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return this.getImageData(0, 0, w, h); } measureText() { return { width: 1 }; } }
class Canvas { toDataURL() { return ''; } constructor() { this.width = 300; this.height = 150; this.style = {}; } getContext() { return this._c ??= new Proxy(new Ctx(), { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); } }
const before = globalThis.document;
globalThis.document = { createElement: () => new Canvas(), createElementNS: () => new Canvas() };
test.after(() => { globalThis.document = before; });
const { makeFigure, poseFigure, part } = await import('../src/cinema/ironFigure.js');
const { holderVolumes, propDepth, keepBladeClear, groundDepth } = await import('../src/cinema/cineBodies.js');

const { blendPose, addPose, mirrorPose, POSES } = await import('../src/cinema/cineActing.js');

const DEG = 180 / Math.PI, FPS = 30;
/** A soldier with a 0.9 m blade straight out of his right fist. */
function soldier() {
  const f = makeFigure({ name: 'soldier', leg: { size: [.24, .75, .24], faces: { all: '#444444' } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#555555' } },
    arm: { size: [.22, .75, .22], faces: { all: '#666666' } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } } });
  const sword = new T.Group(); f.handR.add(sword); part(sword, [.08, .9, .02], [0, .5, 0], '#c8ccd0'); f.props = { sword }; return f;
}
// the guard of clip 23, on this figure: the sword arm up across the body, the blade against the head; he breathes, his
// arm sways 1.7 degrees either way (at most 0.15 degrees a frame) and his head turns 3.4 (0.2 a frame)
const guardAt = t => ({ x: 0, z: 0, yaw: 0, armR: [1.6 + .03 * Math.sin(t * 2.6), -.6, -.1], elbowR: .3, wristR: [.3, 0, 0], headYaw: .06 * Math.sin(t * 1.7), breathe: t });
const depth = f => { f.updateMatrixWorld(true); return propDepth(holderVolumes(f), f.props.sword, 'R', { margin: 0 }); };
const angle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.clone().normalize().dot(b.clone().normalize())))) * DEG;

test('a blade that lies against its holder keeps still in his hand as he breathes, and stays out of him', () => {
  const f = soldier(), sword = f.props.sword; let step = 0, inside = 0, posed = 0, last = null;
  for (let n = 0; n < 6 * FPS; n++) {
    poseFigure(f, { ...guardAt(n / FPS), keepIn: true }); posed = Math.max(posed, depth(f));
    poseFigure(f, guardAt(n / FPS)); inside = Math.max(inside, depth(f));
    if (last) step = Math.max(step, angle(last, sword.quaternion)); last = sword.quaternion.clone();
  }
  assert.ok(posed > .03, `the pose alone puts it ${(posed * 100).toFixed(1)} cm in: there is something to guard against`);
  assert.ok(step < 1, `it turns ${step.toFixed(1)} degrees in the hand in one frame; nothing in the pose turns half a degree`);
  assert.ok(inside <= .02, `it lies ${(inside * 100).toFixed(1)} cm in his body`);
});

test('the guard sets in from nothing: a blade brought slowly into the head and on is never moved in a jump', () => {
  const f = soldier(), sword = f.props.sword; let last = null, step = 0, most = 0; const rest = sword.quaternion.clone();
  // the wrist brings the blade in by 60 degrees over 10 s, 0.2 degrees a frame
  for (let n = 0; n <= 10 * FPS; n++) {
    poseFigure(f, { ...guardAt(0), wristR: [.3, 0, -.5 + 1.05 * n / (10 * FPS)] });
    if (last) step = Math.max(step, angle(last, sword.quaternion)); last = sword.quaternion.clone(); most = Math.max(most, angle(rest, sword.quaternion));
  }
  assert.ok(most > 5, 'the guard turned it on the way');
  assert.ok(step < 6, `${step.toFixed(1)} degrees in one frame; the finder calls 6 a jump (the old guard: 17, 24 and 38)`);
});

test('a frame is the same whichever frame was drawn before it (a seek, a split render, playing)', () => {
  const played = soldier(), sought = soldier(), N = 90, want = [];
  for (let n = 0; n < N; n++) { poseFigure(played, guardAt(n / FPS)); want.push(played.props.sword.quaternion.toArray()); }
  for (let i = 0; i < N; i++) {
    const n = (i * 37 + 11) % N; // (37 and 90 share no factor: every frame once, far apart)
    if (i % 3 === 0) poseFigure(sought, { ...guardAt(1), keepIn: true });
    if (i % 5 === 0) poseFigure(sought, { x: 0, z: 0, yaw: 0 });
    poseFigure(sought, guardAt(n / FPS)); assert.deepEqual(sought.props.sword.quaternion.toArray(), want[n], `frame ${n}`);
  }
});

test('keepIn leaves a thing where the pose has it, never on a turn an earlier frame gave it; a rotation the film sets stays', () => {
  const f = soldier(), sword = f.props.sword, rest = sword.quaternion.clone();
  poseFigure(f, guardAt(0)); assert.ok(angle(rest, sword.quaternion) > 1, 'the guard turned it');
  poseFigure(f, { ...guardAt(0), keepIn: true }); assert.ok(angle(rest, sword.quaternion) < 1e-3);
  poseFigure(f, guardAt(0)); const own = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), .4); sword.quaternion.copy(own);
  poseFigure(f, { ...guardAt(0), keepIn: true }); assert.ok(angle(own, sword.quaternion) < 1e-3);
});

test('a thing clear of the body is not touched', () => {
  const f = soldier(), rest = f.props.sword.quaternion.clone();
  poseFigure(f, { x: 0, z: 0, yaw: 0, armR: [1.5, .5], elbowR: 0, wristR: [-1.5, 0, 0] });
  assert.equal(depth(f), 0); assert.ok(angle(rest, f.props.sword.quaternion) < 1e-3);
});

// ------------------------------------------------------------------ the finder
const still = { x: 0, z: 0, yaw: 0, armR: [.6, .5], elbowR: .4, wristR: [-1.2, 0, 0], keepIn: true };
/** What the finder says of a film of n frames: pose(f, i) poses frame i. shots: the frames that cut. */
function judge(n, pose, { cuts = [], ...o } = {}) {
  const f = soldier(), read = heldTracker();
  for (let i = 0; i < n; i++) { pose(f, i); f.updateMatrixWorld(true); read.add(i, cuts.filter(c => i >= c).length, [f]); }
  return heldJitter({ fps: FPS, things: read.things(), shots: Array.from({ length: cuts.length + 1 }, (_, i) => ({ name: `s${i}` })), ...o });
}
const turned = (f, a) => f.props.sword.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), a);

// a kneeling man's blade and the ground (cineBodies.js keepBladeClear, called by a film after it has posed its figures):
// a meadow with a terrace step, one block lower beyond z = -2; he is down on his knees, his fist 0.2 m over the grass
const ground = (x, y, z) => y < (z < -2 ? -1 : 0), LEN = .95, KNEEL = { x: 0, z: -1.3, y: -.55, armR: [.3, 0, .1], elbowR: .1, keepIn: true };
const buried = p => { let d = 0; p.updateWorldMatrix(true, true); for (let k = .3; k <= 1; k += .05) { const v = p.localToWorld(new T.Vector3(0, LEN * k, 0)); d = Math.max(d, groundDepth(v.x, v.y, v.z, ground)); } return d; };

test('a blade that dips into the ground is lifted out of it without a jump, over a terrace too', () => {
  let step = 0, deep = 0, left = 0;
  for (const yaw of [0, .8, 1.6, 2.4, 3.2, 4, 4.8, 5.6]) { const f = soldier(), p = f.props.sword, rest = p.quaternion.clone(); let last = null;
    for (let n = 0; n <= 12 * FPS; n++) { const u = n / (12 * FPS); // the wrist sinks, 0.3 degrees a frame, until the blade points steeply down
      p.quaternion.copy(rest); poseFigure(f, { ...KNEEL, yaw, x: .1 * u, wristR: [-1.2 - 1.9 * u, 0, 0] }); f.updateMatrixWorld(true); deep = Math.max(deep, buried(p));
      keepBladeClear(f, p, LEN, ground); left = Math.max(left, buried(p));
      if (last) step = Math.max(step, angle(last, p.quaternion)); last = p.quaternion.clone(); } }
  assert.ok(deep > .1, `the pose alone puts it ${(deep * 100).toFixed(0)} cm in the ground`);
  assert.ok(step < 6, `${step.toFixed(1)} degrees in one frame`);
  assert.ok(left < .03, `it still lies ${(left * 100).toFixed(1)} cm in the ground`);
});

test('the blade guard called again on a man not posed again gives the same blade, not a second turn', () => {
  const f = soldier(), p = f.props.sword; poseFigure(f, { ...KNEEL, yaw: 0, wristR: [-2.6, 0, 0] });
  const own = p.quaternion.clone(); keepBladeClear(f, p, LEN, ground); const once = p.quaternion.clone(); assert.ok(angle(own, once) > 3, 'it was turned');
  for (let i = 0; i < 5; i++) keepBladeClear(f, p, LEN, ground);
  assert.ok(angle(once, p.quaternion) < 1e-3);
});

// the carry hands over to a pose's own wrist (ironFigure.js carryHeld, cineActing.js blendPose): clip 14's guards raised their boards by 130 degrees in one frame
const boardMan = over => { const f = soldier(), b = new T.Group(); b.userData.hold = 'shield'; f.handL.add(b); part(b, [.6, .06, .9], [0, -.15, 0], '#7a5a34'); f.props.shield = b; if (over) f.userData.handOver = true; return f; };
const inWorld = o => { o.updateWorldMatrix(true, false); return o.getWorldQuaternion(new T.Quaternion()).normalize(); };
const swing = (f, from, to, n, put = q => q) => { let last = null, step = 0; for (let i = 0; i <= n; i++) { const u = i / n; poseFigure(f, put(blendPose(from, to, u * u * (3 - 2 * u), f))); const q = inWorld(f.props.shield); if (last) step = Math.max(step, angle(last, q)); last = q; } return step; };

test('a board raised from the side is handed over across the blend, both ways, on a figure that asks for it', () => {
  const mk = (rest, up) => [rest, up, swing(boardMan(true), rest, up, 9), swing(boardMan(true), up, rest, 9), swing(boardMan(false), rest, up, 9)];
  for (const a of ['restStand', 'heroStand', 'ready']) for (const b of ['shieldHigh', 'shieldBrace', 'shieldCrush']) {
    const [, , raise, lower, before] = mk(POSES[a], POSES[b]);
    assert.ok(before > 60, `${a} > ${b}: all at once it is ${before.toFixed(0)} degrees`);
    assert.ok(raise < 45 && lower < 45, `${a} > ${b}: ${raise.toFixed(0)} up, ${lower.toFixed(0)} down in one of 9 frames; an even half-turn is 20`);
  }
});

test('the hand-over ends where each pose has the board, and a pose with its own wrist, or none, is as it was', () => {
  for (const q of [POSES.restStand, POSES.shieldHigh, blendPose(POSES.shieldBrace, POSES.shieldHigh, .4)]) { const a = boardMan(true), b = boardMan(false); poseFigure(a, q); poseFigure(b, q); assert.ok(angle(inWorld(a.props.shield), inWorld(b.props.shield)) < 1e-3); }
  for (const [k, end] of [[.001, POSES.restStand], [.999, POSES.shieldHigh]]) { const a = boardMan(true), b = boardMan(true); poseFigure(a, blendPose(POSES.restStand, POSES.shieldHigh, k, a)); poseFigure(b, end); assert.ok(angle(inWorld(a.props.shield), inWorld(b.props.shield)) < 1.5); }
});

test('without the switch a part of a blend holds the board as it always has, by the wrist alone', () => {
  const q = blendPose(POSES.ready, POSES.shieldBrace, .6), a = boardMan(false), b = boardMan(false); assert.equal(q.wristL.length, 4); poseFigure(a, q); poseFigure(b, { ...q, wristL: q.wristL.slice(0, 3) });
  assert.ok(angle(inWorld(a.props.shield), inWorld(b.props.shield)) < 1e-6);
  assert.deepEqual(blendPose(POSES.shieldBrace, POSES.shieldHigh, .5).wristL.length, 3); assert.equal(blendPose(q, POSES.shieldHigh, 1).wristL.length, 3);
  assert.ok(Math.abs(blendPose(q, POSES.shieldHigh, .5).wristL[3] - .8) < 1e-9); assert.ok(Math.abs(mirrorPose(q).wristR[3] - .6) < 1e-9); assert.ok(Math.abs(addPose(q, { wristL: [.1, 0, 0] }).wristL[3] - .6) < 1e-9);
});

test('the finder: a sword turned 17 degrees on one frame is a jump; the same turn over half a second is not', () => {
  const [hit, ...more] = judge(40, (f, i) => { poseFigure(f, still); turned(f, i >= 20 ? .3 : 0); }); // (0.3 rad = 17.2 degrees)
  assert.equal(more.length, 0); assert.equal(hit.who, 'soldier'); assert.equal(hit.name, 'sword'); assert.equal(hit.hand, 'R'); assert.equal(hit.from, +(20 / 30).toFixed(3));
  assert.ok(Math.abs(hit.turn - 17.2) < .1, String(hit.turn));
  assert.deepEqual(judge(40, (f, i) => { poseFigure(f, still); turned(f, .3 * Math.min(1, Math.max(0, (i - 12) / 15))); }), []);
});

test('the finder: a flicker, there and back, is one finding with its jumps counted', () => {
  const found = judge(40, (f, i) => { poseFigure(f, still); turned(f, [15, 18, 22].includes(i) ? .3 : 0); });
  assert.equal(found.length, 1); assert.ok(found[0].jumps >= 3); assert.ok(found[0].kinds.includes('reverse'));
});

test('the finder: a blow of three frames, stopped dead, with its recoil, is not a jump', () => {
  // the arm from over the shoulder to level in 3 frames (its speed 25%, 50%, 25%), held, then 6 degrees back over 3
  const blow = i => i < 12 ? 2.6 : i < 15 ? [2.6 - .35, 2.6 - 1.05, 1.2][i - 12] : i < 18 ? 1.2 : 1.2 + .1 * Math.min(1, (i - 17) / 3);
  const swing = (f, i) => poseFigure(f, { ...still, armR: [blow(i), .3], elbowR: .2 });
  const f = soldier(), tip = i => { swing(f, i); f.updateMatrixWorld(true); return f.props.sword.localToWorld(new T.Vector3(0, .95, 0)); };
  assert.ok(tip(12).distanceTo(tip(13)) * FPS > 15, 'the tip goes over 15 m/s: a real blow');
  assert.deepEqual(judge(40, swing), []);
});

test('the finder: a thing let go, one that changes hands, a cut and a wrist that takes over from the grip are not jumps', () => {
  const drop = judge(40, (f, i) => { poseFigure(f, still); if (i === 20) { f.parent ?? new T.Group().add(f); f.parent.attach(f.props.sword); f.props.sword.rotation.set(1, 1, 0); } });
  const swap = judge(40, (f, i) => { poseFigure(f, still); if (i === 20) { f.handL.add(f.props.sword); f.props.sword.rotation.set(1, 0, 0); } });
  const cut = judge(40, (f, i) => { poseFigure(f, still); turned(f, i >= 20 ? 1 : 0); }, { cuts: [20] });
  const wrist = judge(40, (f, i) => { poseFigure(f, { ...still, wristR: [i >= 20 ? -.2 : -1.2, 0, 0] }); turned(f, i >= 20 ? -1 : 0); }); // (the hand turns 1 rad on and the sword 1 rad back)
  assert.deepEqual({ drop, swap, cut, wrist }, { drop: [], swap: [], cut: [], wrist: [] });
});

test('the finder: a jump the film allows is left out, and the grips check reports the rest', async () => {
  const pose = (f, i) => { poseFigure(f, still); turned(f, i >= 20 ? .3 : 0); };
  assert.deepEqual(judge(40, pose, { allow: [{ who: 'soldier', from: .6, to: .7, why: 'a spell' }] }), []);
  const f = soldier(), found = await auditHeld({ render: t => pose(f, Math.round(t * FPS)), cast: [f], duration: 39 / FPS, fps: FPS, fist: false });
  assert.deepEqual(found.filter(x => x.kind === 'jumps').map(x => [x.who, x.prop, x.n]), [['soldier', 'sword', 1]]);
});
