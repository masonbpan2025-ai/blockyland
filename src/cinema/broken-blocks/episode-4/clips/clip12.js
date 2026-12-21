import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { standItem } from '../../../skillTests/armActingMoves.js';
import * as AR from '../../../cineArchery.js';
import { lowestBody } from '../../../skillTests/bodyGround.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip12/timeline.js';
import { MIX, makeSound } from './clip12/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 12 (II.2d, Cairnhold's bathhouse, 637 BC), the speed process, 2026-12-19; round 02 the same day (the lead's first look: five fixes). Every moment is its skill's: Caspian's sensing the eyes at the window is facial-acting's S1 (the eyes find it,
// then the head), the duke's giggle and his shock are S4 (joy, then the jolt of brows, eyes and mouth, then the squeal with the eyes squeezed), the washing is body-acting's G8 lift with empty cupped hands (G.drink to the water's surface), the bucket
// lifted from the pool's edge is G6 (pickUp), the throw is G12-G13 (throwOver: the wind-up, the release, the follow-through) shown from the side, the front and from behind, the water's burst on the duke's face is the game's drop colour as many
// small drops on the film's clock with a sheet and a wet face, and the lens snaps in on his face as camera-shots' S11 does. He stands bare to the waist on the pool's bed (I-31); the shutter and the gate's leaves are hand-made swinging
// boards of the game's textures (I-24, I-25); the window is lifted a block and the duke stands on a barrel of the game's (I-30); the bucket is the game's own item. Every arm not named by the story hangs at rest. Every head is levelled by holdHead.
const sets = await makeSets();
const { stage, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                 // (yaw 0 faces -z; the east is -PI/2, the south PI)

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [caspian, duke] = await Promise.all([['caspianExile', 'caspian'], ['cairnholdDuke', 'duke']].map(([id, name]) => K.makeFigure(id, { name })));
for (const f of [caspian, duke]) { K.robeWalking(f); wristFists(f); }
const cast = [caspian, duke];
const story = { id: 'broken-blocks-4-clip12', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The bucket', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.duke + .8, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (Cairnhold's own coordinates: the bathhouse x 12..20, z 5..13; the pool x 14..19, z 7..12, its water at the floor's level, its bed a metre down; the window x 16..17 in the south wall z 13, its sill 2 m up)
const BED = F - 1;                                              // the pool's bed: he stands on it, waist-deep
const C0 = [15.2, 9.0], EDGE = [15.6, 11.7];                    // where he washes; the pool's south edge, by the bucket
const WIN = P(16.5, F + 2.5, 13.4);                             // the window, where his eyes go
const DUKE_AT = [16.5, 14.5], DUKE_FAR = [16.5, 15.8], DUKE_OFF = [16.5, 16.4];   // on the barrel at the shutter; where he waits before it opens; where he staggers to
const GRIP0 = P(15.45, F + .4, 12.35), BUCKET0 = P(15.45, F + .21, 12.35);   // the bucket's handle (the fist's point) and its middle, standing on the floor's strip south of the pool
const SCOOP = P(15.6, F - .12, 8.5);                            // the water in front of his right hand
const CARRY = [.02, -.5, .5];
const yawWin = yawToward(DUKE_AT[0] - C0[0], DUKE_AT[1] - C0[1]);
const oz = W2(0, 0)[1], dukeY = z => F + 1 - smooth(15.0, 15.45, z - oz);   // (the barrel's top is a metre up and reaches local z 15)

// ================================================================== the duke's body first (the burst needs where his face is when the water comes)
const idleD = live(121, A.addPose(REST, { lean: .08, headPitch: .02 }), .04), idleC = live(122, A.addPose(REST, { lean: .02, headPitch: .03 }), .04);
const dukeRoute = route([[0, ...W2(...DUKE_FAR), { yaw: 0 }], [E.OPEN1 + .1, ...W2(...DUKE_FAR)], [E.OPEN1 + 1.1, ...W2(...DUKE_AT)], [END, ...W2(...DUKE_AT)]], { leg: duke });
const T_FALL = E.RECOIL + .32, FALL_S = .85;   // (he turns from the water and reels for a third of a second, then goes over backward off the barrel in .85 s: cineArchery's fallBackward, as the archery test's)
function dukeAct(t) {
  const w = dukeRoute(Math.max(t, 0)), b = idleD(t), u = t - E.LINE, giggle = u > 0 && u < 6.7 ? Math.sin(u * 17) * .03 * (.5 + .5 * Math.sin(u * 3.1)) : 0;
  const jerk = smooth(E.HIT, E.HIT + .07, t) * (1 - smooth(E.HIT + .1, E.HIT + .45, t)), rec = smooth(E.RECOIL, E.RECOIL + .3, t), k = clamp((t - T_FALL) / FALL_S);
  const base = { x: w.x, z: w.z, yaw: w.yaw + 1.0 * rec, phase: w.phase ?? 0, stride: w.stride ?? 0 }, y0 = dukeY(w.z);
  if (k <= 0) { act(duke, { ...base, y: y0 }, t, { ...b, lean: (b.lean ?? 0) + giggle - .3 * jerk - .3 * rec, spine: (b.spine ?? 0) + giggle * .5 - .1 * rec, tilt: (b.tilt ?? 0) + giggle * .6, headPitch: (b.headPitch ?? 0) - .1 * jerk, y: y0 }); return; }
  const { yLift, down, ...keys } = AR.fallBackward(k, duke), e = smooth(0, 1, k), yy = F + 1 - smooth(.1, .85, k) * 1, mark = { ...base, x: base.x + Math.cos(0) * .7 * e, z: base.z + .55 * e };
  const q = { ...keys, ...(keys.lie ? { headPitch: Math.min(keys.headPitch ?? 0, 0) } : {}), y: yy + yLift, freeR: true };
  act(duke, mark, t, q);
  duke.updateMatrixWorld(true); const under = yy - lowestBody(duke, { headSink: 'rig' }).y + (yy > F + .02 ? 0 : 0);
  if (yy <= F + .02 && lowestBody(duke, { headSink: 'rig' }).y < F - .012) act(duke, mark, t, { ...q, y: yy + yLift + (F - lowestBody(duke, { headSink: 'rig' }).y) - .005 });
}
dukeAct(E.HIT - .02);
const HEAD_HIT = headOf(duke), FACE = HEAD_HIT.clone().add(V(0, -.02, -.13));   // where the water meets him: the face's front (he looks north)

// ================================================================== Caspian: bare to the waist, the washing, the wading and the arm moves (the marks come back in seconds)
const wadeRoute = route([[0, ...W2(...C0), { yaw: yawWin }], [E.WADE0, ...W2(...C0)], [E.WADE1, ...W2(...EDGE)]], { leg: caspian });
const walkRoute = route([[S.walk, ...W2(33, .6), { yaw: -PI / 2 }], [END, ...W2(50.2, .6)]], { leg: caspian });
const PC = G.perform(caspian);
const washG = () => G.drink(caspian, { side: 'R', cup: SCOOP, sip: 5, pause: 2, tempo: .66 });      // (ARM G8's lift, the hand empty and cupped: from the water up to the face and back)
const mW1 = PC.add(E.WASH0, washG()), mW2 = PC.add(E.WASH1, washG());
const mPick = PC.add(E.PICK, G.pickUp(caspian, { side: 'R', at: GRIP0, carry: CARRY, lean: .05, tempo: 1 }));
const mThrow = PC.add(E.THROW, G.throwOver(caspian, { side: 'R', at: FACE, from: { arm: CARRY }, tempo: 1 }));
for (const [name, got, want, tol] of [['bucket grab', mPick.grab - E.PICK, 20 / 30, .06], ['release', mThrow.release - E.THROW, 17 / 30, .06], ['release vs plan', mThrow.release, E.RELEASE, .06]]) if (Math.abs(got - want) > tol) console.warn(`clip12: ${name} at ${got.toFixed(2)} s, planned ${want.toFixed(2)}`);
const turnYaw = t => yawWin * smooth(E.TURN0, E.TURN1, t);          // (the body turns from the north, through the east, to the window: 0 .. yawWin, which is negative)
function caspianAct(t) {
  if (t >= S.walk) {
    const w = walkRoute(t), b = idleC(t);
    act(caspian, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, { ...b, lean: (b.lean ?? 0) + .03, y: F }); return;
  }
  const w = wadeRoute(Math.max(t, 0)), b = idleC(t);
  const world = { x: w.x, z: w.z, yaw: t < E.TURN1 ? turnYaw(t) : w.yaw, phase: w.phase, stride: w.stride, y: BED };
  act(caspian, world, t, PC.pose(t, world, { ...b, y: BED }));
}
// ---- the coat off for the bath (I-31): the torso, arms and shoulders in the cast figure's skin (#c08c6a, the colour of its fists) with the fused ribs the duke has heard of, one solid plate; the coat's own materials back for the street
const SKIN = new T.MeshStandardMaterial({ color: 0xc08c6a, roughness: .85 });
const RIBS = (() => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = '#c08c6a'; g.fillRect(0, 0, 32, 48);
  g.fillStyle = '#b07a5c'; g.fillRect(6, 5, 20, 21); g.fillStyle = '#cf9c7a'; g.fillRect(6, 5, 20, 1); g.fillRect(6, 5, 1, 21); g.fillStyle = '#9a6a4e'; g.fillRect(25, 5, 1, 21); g.fillRect(6, 25, 20, 1); g.fillRect(15, 5, 2, 21);
  g.fillStyle = '#a77458'; g.fillRect(10, 30, 12, 2); g.fillRect(12, 36, 8, 2);
  const tex = new T.CanvasTexture(cv); tex.magFilter = tex.minFilter = T.NearestFilter; tex.colorSpace = T.SRGBColorSpace; return new T.MeshStandardMaterial({ map: tex, roughness: .85 }); })();
const BARE = { on: null, parts: [] }, HEAD_PARTS = new Set(); caspian.head.traverse(o => HEAD_PARTS.add(o));   // (the head hangs under the torso's group: it keeps its own hood and face)
for (const [part, mat] of [[caspian.torso, RIBS], [caspian.armL, SKIN], [caspian.foreL, SKIN], [caspian.armR, SKIN], [caspian.foreR, SKIN]]) part?.traverse(o => { if (o.isMesh && !HEAD_PARTS.has(o) && !BARE.parts.some(p => p[0] === o)) BARE.parts.push([o, o.material, mat]); });
function bare(on) { if (BARE.on === on) return; BARE.on = on; for (const [o, m0, m1] of BARE.parts) o.material = on ? (Array.isArray(m0) ? m0.map(() => m1) : m1) : m0; }

// ================================================================== the things: the bucket (the game's own item), the water's slug, the sprays, drips and the wet face
const bucketG = await createMinecraftSword(null, 'water_bucket', { length: 1, depth: .05, metalness: 0, roughness: .9 });
const bMesh = bucketG.children[0]; standItem(bMesh.geometry, .44); bMesh.removeFromParent();
const bucket = new T.Group(); bucket.add(bMesh); stage.scene.add(bucket);
const _qr = new T.Quaternion(), _qa = V(0, 0, 1), _uy = V(0, 1, 0);
const setBucket = (pos, roll = 0, turn = 0) => { bucket.position.copy(pos); bucket.quaternion.setFromAxisAngle(_uy, -PI / 2 - PI / 2 * turn).multiply(_qr.setFromAxisAngle(_qa, roll)); };   // (turn: its face swings from the west to the north, to the lens in the room)
const WET = new T.MeshBasicMaterial({ color: 0x4f9fdc, transparent: true, opacity: .95, depthWrite: false });   // the game's drop's blue (src/waterSplashes.js 0xa9dfff), deeper so it never blooms white; unlit
const slug = new T.Mesh(new T.SphereGeometry(1, 12, 8), WET.clone()); slug.visible = false; stage.scene.add(slug);
const sheet = new T.Mesh(new T.SphereGeometry(1, 12, 8), WET.clone()); sheet.visible = false; stage.scene.add(sheet);
// the wet face: a thin glossy skin of water on the duke's head, from the hit
const [HW, HH, HD] = duke.spec?.head?.size ?? [.5, .5, .5];
const wetFace = new T.Mesh(new T.BoxGeometry(HW + .012, HH + .012, HD + .012), new T.MeshStandardMaterial({ color: 0x5a7890, transparent: true, opacity: 0, roughness: .06, metalness: .1, depthWrite: false })); wetFace.position.set(0, HH / 2, 0); wetFace.renderOrder = 5; duke.head.add(wetFace);
// the drops: one pool of instanced spheres, each with its own start, velocity and life (gravity 9.8); culled under their floor
const DROPS = [], MAXD = 900, dropMesh = new T.InstancedMesh(new T.BoxGeometry(1.6, 1.6, 1.6), WET, MAXD); dropMesh.frustumCulled = false; dropMesh.count = 0; stage.scene.add(dropMesh);
let sd = 7;
const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, between = (a, b) => a + (b - a) * rnd();
const spray = (t0, o, n, { out = [0, 2], up = [0, 2], back = [0, 0], r = [.006, .014], floor = F, life = 1.4, dir = V(0, 0, 0), spread = .05 } = {}) => {
  for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, s = between(...out); DROPS.push({ t0: t0 + rnd() * .04, x: o.x + (rnd() - .5) * spread * 2, y: o.y + (rnd() - .5) * spread * 2, z: o.z + (rnd() - .5) * spread * 2,
    vx: Math.cos(a) * s + dir.x, vy: between(...up) + dir.y, vz: Math.sin(a) * s * .5 - between(...back) + dir.z, r: between(...r), floor, life }); }
};
// the washing: a slosh where the hand goes into the water, and drips off it as it is lifted
for (const m of [mW1, mW2]) {
  caspianAct(m.grab); caspian.updateMatrixWorld(true); spray(m.grab, caspian.handR.getWorldPosition(V(0, 0, 0)), 26, { out: [.1, .7], up: [.8, 2.0], r: [.005, .011], floor: F - .02, life: .9, spread: .06 });
  for (let t = m.mouth - .1; t < m.mouth + 1.0; t += .07) { caspianAct(t); caspian.updateMatrixWorld(true); spray(t, caspian.handR.getWorldPosition(V(0, 0, 0)), 1, { out: [0, .15], up: [-.2, .1], r: [.008, .014], floor: F - .02, life: 1.2, spread: .05 }); }
}
let REL0 = null, flightS = null, flightB = null;
{ const t = mThrow.release; caspianAct(t); caspian.updateMatrixWorld(true); REL0 = caspian.handR.getWorldPosition(V(0, 0, 0)).add(V(0, -.1, 0));
  const SILL = P(16.55, F + 2.12, 13.2); flightS = G.flight(REL0, FACE, { time: E.HIT - t }); flightB = G.flight(REL0, SILL, { time: E.HIT - .06 - t }); }
// the burst on his face: many small drops back into the room and out to the sides, a few bigger ones, and later the drips off his chin
spray(E.HIT, FACE, 240, { out: [.3, 3.2], up: [-.2, 3.0], back: [-.2, .6], r: [.005, .01], floor: F + 1, life: 1.3, spread: .09 });
spray(E.HIT, FACE, 50, { out: [.2, 1.6], up: [0, 1.8], back: [-.2, .4], r: [.011, .017], floor: F + 1, life: 1.0, spread: .08 });
for (let t = E.HIT + .25; t < E.HIT + 2.3; t += .1) { dukeAct(t); const h = headOf(duke).add(V((rnd() - .5) * .16, -.18, -.1)); spray(t, h, 1, { out: [0, .12], up: [-.1, 0], r: [.01, .016], floor: F, life: 1.4, spread: .02 }); }
const _m = new T.Matrix4(), _p = V(0, 0, 0), _s = V(0, 0, 0), _qi = new T.Quaternion(), UP = V(0, 1, 0);
const tSill = E.HIT - .06;
function things(t) {
  if (t < mPick.grab) setBucket(BUCKET0);
  else if (t < mThrow.release) { caspian.handR.getWorldPosition(_p); _p.y -= .19; setBucket(_p.clone()); }
  else if (t < tSill) { flightB.at(t - mThrow.release, _p); setBucket(_p.clone(), -1.6 * smooth(mThrow.release, tSill, t), smooth(mThrow.release, tSill - .1, t)); }
  else { const u = t - tSill; flightB.at(flightB.time, _p); _p.x += .15 * u; _p.z -= .7 * u; _p.y -= 4.9 * u * u; setBucket(_p.clone(), -1.6 - 1.5 * u, 1); }   // (it strikes the sill and drops back into the room, under the lens)
  bucket.visible = t < tSill + .9 && _p.y > F - .3;
  // the slug: the water out of the bucket, ahead of it, to his face
  slug.visible = t > mThrow.release + .02 && t < E.HIT;
  if (slug.visible) { const u = t - mThrow.release; flightS.at(u, _p); const k = smooth(0, .2, u), v = flightS.velocity(u, _s).normalize(); slug.position.copy(_p); slug.quaternion.setFromUnitVectors(UP, v); slug.scale.set(.06 + .07 * k, .14 + .12 * k, .06 + .07 * k); }
  const a = t - E.HIT; sheet.visible = a > 0 && a < .45;
  if (sheet.visible) { const k = a / .45; sheet.position.copy(HEAD_HIT).add(V(0, 0, -.1)); sheet.scale.set(.08 + .08 * k, .09 + .09 * k, .03); sheet.material.opacity = .45 * (1 - k); }
  wetFace.material.opacity = .3 * smooth(E.HIT, E.HIT + .12, t);
  let n = 0;
  for (const d of DROPS) {
    const u = t - d.t0; if (u < 0 || u > d.life) continue; const y = d.y + d.vy * u - 4.9 * u * u; if (y < d.floor) continue;
    dropMesh.setMatrixAt(n++, _m.compose(_p.set(d.x + d.vx * u, y, d.z + d.vz * u), _qi.identity(), _s.set(d.r, d.r * 1.25, d.r)));
  }
  dropMesh.count = Math.min(n, MAXD); dropMesh.instanceMatrix.needsUpdate = true;
}
const shutterK = t => (t < E.OPEN0 ? 1 : t < E.SHUT0 ? 1 - smooth(E.OPEN0, E.OPEN1, t) : smooth(E.SHUT0, E.SHUT1, t));
const gateK = t => smooth(E.SLAM0, E.SLAM1, t), kick = t => (t > E.SLAM1 ? Math.sin((t - E.SLAM1) * 26) * Math.exp(-(t - E.SLAM1) * 11) * .1 : 0);

// ================================================================== faces (S1: the eyes first, then the head; S4: his joy, the jolt, then the squeal with the eyes squeezed shut)
const SQUEAL = { lidU: .9, lidL: .4, browY: .55, browTilt: -12, mouthOpen: 1.0, mouthW: 1.9, smile: -.45, teeth: 1, headPitch: .12 };
EMOTIONS.squeal = SQUEAL;
const faceActors = { caspian, duke };
const ahead = () => P(52, F + 1.5, .6);
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', duke: 'neutral' },
  beats: [
    { who: 'caspian', t: .2, emotion: 'calm', amount: .55, look: () => P(15.0, F - .1, 8.2) }, { who: 'caspian', t: S.wash + .5, emotion: 'smile', amount: .4, look: () => P(14.0, F + .2, 9.0) },
    { who: 'caspian', t: E.SENSE - .2, emotion: 'calm', amount: .5, look: () => P(14.0, F + .2, 9.0) },
    { who: 'caspian', t: E.SENSE, emotion: 'notice', amount: .85, look: () => WIN }, { who: 'caspian', t: E.TURN1, emotion: 'doubt', amount: .6, look: () => WIN },
    { who: 'caspian', t: E.PICK - .6, emotion: 'contempt', amount: .45, look: () => FACE }, { who: 'caspian', t: E.PICK + .6, emotion: 'resolve', amount: .8, look: () => FACE },
    { who: 'caspian', t: E.RELEASE + .3, emotion: 'resolve', amount: 1, look: () => FACE }, { who: 'caspian', t: S.after + .15, emotion: 'smile', amount: .7, look: () => P(19.0, F + .8, 12.4) },
    { who: 'caspian', t: S.after + 1.6, emotion: 'smile', amount: .55, look: () => P(19.0, F + .8, 12.4) },
    { who: 'caspian', t: S.walk, emotion: 'resolve', amount: .5, look: ahead },
    { who: 'duke', t: E.OPEN1 + .1, emotion: 'joy', amount: .5, look: () => P(15.2, F + .65, 9.0) }, { who: 'duke', t: E.LINE - .1, emotion: 'joy', amount: 1.3, look: () => P(15.2, F + .65, 9.0) },
    { who: 'duke', t: E.LINE + 5.2, emotion: 'joy', amount: 1, look: () => P(15.2, F + .65, 9.0) },
    { who: 'duke', t: E.HIT - .15, emotion: 'alarm', amount: 1.3, look: () => P(16.2, F + 1.4, 12.4) },                      // the jolt: brows up, eyes wide, the mouth opening, at the hit
    { who: 'duke', t: E.HIT + .12, emotion: 'squeal', amount: 1, tempo: 2.6, look: () => P(16.2, F + 1.4, 12.4) },                      // then the squeal, the eyes squeezed shut, the mouth wide
    { who: 'duke', t: E.HIT + 1.0, emotion: 'fear', amount: 1.2, tempo: 1.6, look: () => P(16.5, F + 2.5, 13.4) },
  ],
  lines: [{ ...LINES[0], emotion: 'joy', amount: .9, after: 'joy' }] });
const ON = { bath: ['caspian'], wash: ['caspian'], sense: ['caspian'], peek: [], react: ['caspian'], throwS: ['caspian'], throwF: ['caspian'], throwB: ['caspian'], duke: [], shut: [], after: ['caspian'], walk: ['caspian'], gate: ['caspian'] };
let applyFaces = function applyFaces0(t, name = SHOTS.find(s => t >= s.at && t < s.at + s.frames / FPS)?.name ?? 'bath') {
  const on = ON[name]; for (const n of on) faceActors[n].updateMatrixWorld(true);
  const cheat = { toward: stage.camera.position, by: .35 };
  face.apply(t, on, { headShare: .4, cheat }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .4, eyesOnly: true, cheat }); return on;
}
function bathScene(t) {
  bare(true); dukeAct(t); caspianAct(t); things(t); sets.setShutter(shutterK(t)); caspian.updateMatrixWorld(true); duke.updateMatrixWorld(true);
}
// the duke's face: the director's own expression pass draws it (the pose route of faceScript never reached his picture): keys of the director's vocabulary (browY negative lifts the brows), blended
const DX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, ...o });
const DKEYS = [[0, DX({ smile: .5, happy: .3 }), .3], [E.LINE - .1, DX({ smile: 1.0, happy: .8, browY: -.3, eyeOpen: .9, mouthOpen: .15 }), .4], [E.HIT - .06, DX({ smile: .9, happy: .7, eyeOpen: .9, gazeY: -.2 }), .05],
  [E.HIT, DX({ eyeOpen: 1.55, browY: -1.9, mouthOpen: .55, smile: -.2, gazeY: 0 }), .06], [E.HIT + .3, DX({ eyeOpen: .04, browY: .8, browTilt: -.6, mouthOpen: 1.0, smile: -.4, teeth: .6, round: .2 }), .08], [E.HIT + 1.05, DX({ eyeOpen: 1.5, browY: -1.4, mouthOpen: .6, smile: -.6, teeth: .2 }), .12], [E.RECOIL + .25, DX({ eyeOpen: .04, browY: .8, browTilt: -.6, mouthOpen: 1.0, smile: -.4, teeth: .6, round: .2 }), .12]];
function dukeExpr(t) {
  let a = DKEYS[0][1];
  for (let k = 0; k < DKEYS.length; k++) { const [t0, e, ramp] = DKEYS[k]; if (t < t0) { const u = smooth(t0 - ramp, t0, t); const o = {}; for (const key in e) o[key] = a[key] + (e[key] - a[key]) * u; return o; } a = e; }
  return a;
}
let curT = 0;
const directors = {
  bath: t => { curT = t; bathScene(t); applyFaces(t); if (duke.visible) { K.holdHead(duke.head); duke.userData.faceOverride = dukeExpr(t); } },
  walk: t => { bare(false); caspianAct(t); sets.setGate(0); applyFaces(t, 'walk'); },
  gate: t => { bare(false); caspianAct(t); sets.setGate(gateK(t), kick(t)); applyFaces(t, 'gate'); },
};

// ================================================================== the lenses (camera-shots: fixed lenses that push in, a few sharp; S11's snap zoom on the soaked face)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const chest = () => P(15.3, F - .05, 9.3);
const walkAt = t => walkRoute(Math.max(t, S.walk));   // (world coordinates)
const CAMS = {
  bath: few(fixed(P(18.2, F + 1.5, 7.0), P(15.3, F + .1, 9.2), 40, .006, 0), [caspian]),                              // wide from the north-east corner: the pool, the skylight, the window far behind
  wash: few(fixed(P(17.0, F + .95, 7.3), P(15.3, F + .45, 9.0), 34, .008, S.wash), [caspian]),                       // closer: the cupped hands, the face, the drips
  sense: few(fixed(P(14.8, F + .95, 12.5), P(15.2, F + .6, 9.0), 25, .008, S.sense), [caspian]),                    // FACE S1: his face, from the window's wall: the eyes go past the lens, up, to the window
  peek: few(fixed(P(16.0, F + 1.5, 11.2), P(16.5, F + 2.45, 14.3), 26, .01, S.peek), [duke]),                        // FACE S4: the duke on his barrel in the window's frame, from a low angle inside
  react: few(fixed(P(13.3, F + 1.0, 12.9), P(15.55, F + .55, 11.9), 44, .008, S.react), [caspian]),                 // ARM G6: the bucket lifted at the edge, his head whole
  throwS: few(fixed(P(13.35, F + 1.05, 11.8), P(15.6, F + .8, 11.8), 50, 0, S.throwS), [caspian]),                  // ARM G12-G13 from the side: the wind-up to the release
  throwF: few(fixed(P(14.2, F + 1.0, 12.75), P(15.7, F + .75, 11.6), 46, 0, S.throwF), [caspian]),                  // from the front: the follow-through, the bucket coming
  throwB: few(fixed(P(15.0, F + 1.1, 9.4), P(16.3, F + 2.0, 13.4), 40, 0, S.throwB), [caspian]),                    // from behind him: the bucket's arc up to the window
  duke: few((t, k) => ({ pos: P(16.1, F + 2.4, 12.55), look: headOf(duke).add(V(0, .1, 0)).lerp(P(16.5, F + 2.55, 14.3), 1 - smooth(E.HIT + 1.1, E.HIT + 1.9, t)), fov: 34 - 11 * smooth(E.HIT - .05, E.HIT + .13, t) + 2 * smooth(E.HIT + .13, E.HIT + 1.4, t) + 6 * smooth(E.HIT + 1.1, E.HIT + 1.9, t) }), [duke]),   // CAM S11: the snap zoom onto the soaked face, held, then the stagger
  shut: few((t, k) => ({ pos: P(11.4, F + 1.7, 17.2), look: P(16.5, F + 1.85, 14.7).lerp(headOf(duke), .25), fov: 46 }), [duke]),                       // outside, low and close: he reels back off the barrel and falls, the shutter bangs shut above him
  after: few(fixed(P(19.0, F + .95, 12.6), P(15.6, F + .6, 11.7), 28, .008, S.after), [caspian]),                   // his wry face
  walk: few((t, k) => { const w = walkAt(t), z = W2(0, 3.0)[1]; return { pos: V(w.x + 2.4, F + 1.45, z), look: V(w.x - .6, F + 1.3, w.z), fov: 38 }; }, [caspian]),   // the street: he strides toward the gate, the lens tracking ahead of him
  gate: few(fixed(P(52.0, F + 1.5, 5.5), P(46.4, F + 1.4, 1.0), 40, .004, S.gate), [caspian]),                       // outside the gate: he comes through and the oak doors slam behind him
};
const CLOSE = ['wash', 'sense', 'peek', 'duke', 'shut', 'after', 'react', 'throwF'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = CLOSE.includes(shot.name) && shot.scene === 'bath' ? 4 : 0; return c; } }));

// ---- the light: cinematic-look's natural by day (N6 in the bathhouse, N1 in the street)
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { bath: [caspian], wash: [caspian], sense: [caspian], peek: [duke], react: [caspian], throwS: [caspian], throwF: [caspian], throwB: [caspian], duke: [duke], shut: [duke], after: [caspian], walk: [caspian], gate: [caspian] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));

// ---- the captions on first sight (rule 16: the place, then the duke; top left, one at a time, 2.6 s each), the episode's style as clip07.js: text with a shadow, no box
const CAPTIONS = [[E.CAP1, E.CAP1 + 2.6, 'Cairnhold  \u00b7  637 BC', '曹国  \u00b7  公元前六三七年'], [E.CAP2, E.CAP2 + 2.6, 'The Duke of Cairnhold', '曹共公']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.9)'; ink.shadowBlur = 9;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 412, ...MIX, ...opts });
await director.mount({ shots: litShots, light: site => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, sets, caspian, duke, bucket, slug, FACE, HEAD_HIT, marks: { mPick, mThrow, mW1, mW2 }, CAMS } });
