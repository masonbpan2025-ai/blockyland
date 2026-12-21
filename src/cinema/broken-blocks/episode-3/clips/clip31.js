import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, truck, travelCam } from '../../../cineShots.js';
import { s4Lens } from './skillLens.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { flashPockets } from '../pockets.js';
import { makeSets, OPEN, LEAF_X, HINGE_N, HINGE_S } from './clip31/sets.js';
import { THRONE_X, THRONE_Z, markAt, sprawl } from './clip26/hall.js';
import { E, END, FPS, FRAMES, FLY, LINES, S, SHOTS, TA, TW, WALK } from './clip31/timeline.js';
import { MIX, makeSound } from './clip31/sound.js';
import { raiseWarRoom, makeItem, makeCake, makePumpkin, TOWER } from './clip30/warRoom.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 31 (row 27 of PLAN.md, VI.1c), the speed process, 2026-12-17. The war room's door, straight on from clip 30's room (clip30/warRoom.js): ARM G11 (Haldor tosses the palace key, Slythe catches it in two hands: G.toss, G.flight, G.catchIt),
// Slythe's glide down the hall to the door (a walk, feet planted: cineGait), BODY S11 (his straight arm on Bors's chest, a gentle shove: G.point on the chest while Bors steps back, `back: true`), the big oak door swinging shut (the game's door
// textures, clip31/sets.js), the 9-frame FLASH of the brick wall across a doorway (clip 1's, by the pocket adapter), FACIAL S6 (Bors's horror), FACIAL S2 (Slythe's cold smile). It ends on the shut door; clip 32 opens two years later.
const sets = await makeSets();
const { stage, scene, at, DAIS, F, CORR, G0 } = sets;
const { PI, hypot, min, max, sin } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const CP = (x, y, z) => V(...CORR(x, y, z));
const WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const W = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };
const HX0 = W(0, 0).x, hallX = wx => wx - HX0;

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const [haldor, yorick, slythe, kaelen, bors] = await Promise.all([mk('haldor', 'haldor'), mk('yorick', 'yorick'), mk('slythe', 'slythe'), mk('kaelen', 'kaelen'), mk('bors', 'bors')]);
const cast = [haldor, yorick, slythe, kaelen, bors];
for (const f of cast) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
const [dgN, dgS] = await Promise.all([mk('qiSwordsman0', 'dgN'), mk('qiSwordsman0', 'dgS')]);      // the two door guards who push the leaves shut (sweep B-17, 2026-12-20: nobody's hand was on the door)
for (const f of [dgN, dgS]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
cast.push(dgN, dgS);
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip31', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The War Room\u2019s Door', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.shove + .8, duration: END, fps: FPS, lines: LINES, labels: [{ from: .3, to: 3.3, text: 'The war room  ·  军机重地' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(310 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
let tNow = 0;
function figAt(fig, rt, Pf, base, t, y) {
  const g = rt(t), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}), q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y }, { ...q, y }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q2, y }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); }
}

// ================================================================== the room as clip 30 left it, and the door
const room = await raiseWarRoom({ scene, at, F });
const TOP = P(TOWER.x, room.towerTop + .06, TOWER.z);
const tenth = await makeCake(room.cakeTex); tenth.position.copy(TOP); tenth.rotation.set(0, .5, 0); scene.add(tenth);
const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashB: 'doorway' } });
FP.hold('doorway', sets.bricks);
const T_CL0 = E.SHUT - 1.6;      // (B-17 sweep, 2026-12-20: 1.0 s -> 1.6 s, so two door guards can walk with the leaves and push them shut)
const doorAngle = t => t <= T_CL0 ? OPEN : t >= E.SHUT ? 0 : OPEN * (1 - ((t - T_CL0) / (E.SHUT - T_CL0)) ** 2);   // (the leaves gather speed and meet: the thud)

// ================================================================== Haldor on the throne (clip 3's sprawl); ARM G11: the palace key tossed (the game's trial key)
const SEATM = markAt(at, THRONE_X, THRONE_Z, WEST), SPR = sprawl(haldor);
const S0 = W(WALK.x0, 32.5), CATCH = P(WALK.x0 + .55, F + 1.2, 32.5);
const keyRig = await makeItem('trial_key', .42); keyRig.visible = false; scene.add(keyRig);
G.hold(PF.haldor, .1, 'R', { arm: CARRY });
const tossM = PF.haldor.add(E.TOSS, G.toss(haldor, { side: 'R', at: CATCH, from: { arm: CARRY }, tempo: 1 }));
function haldorAct(t) {
  const q = PF.haldor.pose(t, SEATM, { ...idle.haldor(t), ...SPR, y: DAIS });
  haldor.visible = true; act(haldor, SEATM, t, q);
}
let relPos = null, flightK = null;
const releasePos = () => { if (!relPos) { const keep = tNow; haldorAct(tossM.release); haldor.updateMatrixWorld(true); relPos = haldor.handR.getWorldPosition(V(0, 0, 0)); haldorAct(keep); } return relPos; };
const flightOf = () => flightK ??= G.flight(releasePos(), CATCH, { time: FLY });
const caughtM = PF.slythe.add(E.CAUGHT - 9 / FPS, G.catchIt(slythe, { at: CATCH, from: () => flightOf().at(FLY * .5), arrive: 9, keep: 10, rest: true }));
function keyAt(t) {
  if (t < tossM.release) { if (!haldor.visible) { keyRig.visible = false; return; } haldor.updateMatrixWorld(true); haldor.handR.getWorldPosition(keyRig.position); keyRig.position.y += .1; keyRig.rotation.set(0, 0, 0); keyRig.visible = true; return; }
  if (t < E.CAUGHT) { const u = t - tossM.release; flightOf().at(u, keyRig.position); keyRig.rotation.set(0, u * 8, u * 6); keyRig.visible = true; return; }
  if (!slythe.visible) { keyRig.visible = false; return; }
  slythe.updateMatrixWorld(true); slythe.handR.getWorldPosition(keyRig.position); keyRig.position.y += .06; keyRig.rotation.set(0, 0, 0); keyRig.visible = true;
}

// ================================================================== the standing places; Kaelen keeps his pumpkin on (clip 30's)
const SP = (x, z, yaw, y = F) => ({ x, z, yaw, y });
const SPOTS = { yorick: SP(WALK.x0 - 1.3, 29.4, EAST), kaelen: SP(WALK.x0 - 2.2, 27.0, EAST) };
const stills = new Map();
const stillOf = name => { if (!stills.has(name)) { const s = SPOTS[name], w = W(s.x, s.z); stills.set(name, { s, rt: route([[0, w.x, w.z, { yaw: s.yaw }], [END + 30, w.x, w.z, { yaw: s.yaw }]], { leg: actors[name] }) }); } return stills.get(name); };
function stand(fig, name, t) { const { s } = stillOf(name), w = W(s.x, s.z), r = A.resolve(fig, { x: w.x, z: w.z, yaw: s.yaw, y: s.y }, idle[name](t)), q = PF[name].pose(t, r, r.q); fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: s.y }, t, { ...q, y: s.y }); }
kaelen.updateMatrixWorld(true);
const hb = new T.Box3().setFromObject(kaelen.head), hs = hb.getSize(V(0, 0, 0)), hc = kaelen.head.worldToLocal(hb.getCenter(V(0, 0, 0)));
const pump = await makePumpkin(hs); pump.visible = false; scene.add(pump);
function pumpAt() { pump.visible = true; kaelen.head.updateMatrixWorld(true); kaelen.head.localToWorld(pump.position.copy(hc)); kaelen.head.getWorldQuaternion(pump.quaternion); }

// ================================================================== Slythe's glide to the door, the shove, the step back; Bors at the doorway (walks: feet planted, `back: true` for the step back)
const XA1 = -15.45, XA2 = -17.5, XA3 = -15.05, ZD = 32.5;
const SLY = x => W(x, ZD);
const SLY_RT = route([[0, S0.x, S0.z, { yaw: EAST }], [TW, S0.x, S0.z, { yaw: EAST }], [TA, SLY(XA1).x, SLY(XA1).z], [TA + .2, SLY(XA1).x, SLY(XA1).z], [TA + 1.7, SLY(XA2).x, SLY(XA2).z], [TA + 1.8, SLY(XA2).x, SLY(XA2).z, { back: true }],
  [TA + 3.3, SLY(XA3).x, SLY(XA3).z], [TA + 3.9, SLY(XA3).x, SLY(XA3).z, { yaw: EAST }], [END + 30, SLY(XA3).x, SLY(XA3).z, { yaw: EAST }]], { leg: slythe, turnTime: .7 });
const BX0 = -17.5, BX1 = -16.45, BX2 = -18.5;
const BRT = route([[0, SLY(BX0).x, SLY(BX0).z, { yaw: EAST }], [TA - 1.3, SLY(BX0).x, SLY(BX0).z, { yaw: EAST }], [TA - .1, SLY(BX1).x, SLY(BX1).z], [TA + .2, SLY(BX1).x, SLY(BX1).z, { yaw: EAST }], [TA + .3, SLY(BX1).x, SLY(BX1).z, { back: true }],
  [TA + 1.7, SLY(BX2).x, SLY(BX2).z], [END + 30, SLY(BX2).x, SLY(BX2).z, { yaw: EAST }]], { leg: bors, turnTime: .5 });
// ---- the door guards: each stands behind a leaf's outer face (.5 m off it), the right arm straight on the leaf at 1.2 m from the hinge, and walks with it as it swings shut (a route sampled along the leaf's own swing: feet planted by the route)
const GUARD = (leaf, dir, hz, yawSign) => {
  const hinge = W(LEAF_X, hz), keys = [], t0 = T_CL0 - .55, pts = [];
  for (let t = T_CL0 - .55; t <= E.SHUT + .45 + 1e-6; t += .15) { const a = doorAngle(Math.max(T_CL0, Math.min(E.SHUT, t))), ang = dir === 1 ? a : -a;      // (the leaf's rotation.y)
    const lx = .125, lz = dir * 1.2, px = hinge.x + lx * Math.cos(ang) + lz * Math.sin(ang), pz = hinge.z - lx * Math.sin(ang) + lz * Math.cos(ang);
    const nx = Math.cos(ang), nz = -Math.sin(ang);      // the face's normal (local +x)
    pts.push([t, px + .55 * nx, pz + .55 * nz, px, pz, Math.atan2(nx, nz)]); }
  pts.forEach((p, i) => keys.push([p[0], p[1], p[2], i === 0 || i === pts.length - 1 ? { yaw: p[5] } : {}]));
  keys.unshift([0, pts[0][1], pts[0][2], { yaw: pts[0][5] }]); keys.push([END + 30, pts.at(-1)[1], pts.at(-1)[2], { yaw: pts.at(-1)[5] }]);
  return { rt: route(keys, { leg: leaf, turnTime: .4 }), hinge, dir, t0 };
};
const guardN = GUARD(dgN, 1, HINGE_N), guardS = GUARD(dgS, -1, HINGE_S);
const leafPt = (g, leafGroup) => () => { const a = doorAngle(tNow); leafGroup.rotation.y = g.dir === 1 ? a : -a; leafGroup.updateMatrixWorld(true); return leafGroup.localToWorld(V(.125, 1.3, g.dir * 1.2)); };
const PFG = { dgN: G.perform(dgN), dgS: G.perform(dgS) };
PFG.dgN.add(T_CL0 - .6, G.point(dgN, { side: 'R', at: leafPt(guardN, sets.north), hold: 76, extend: .997, lean: .05 }));
PFG.dgS.add(T_CL0 - .6, G.point(dgS, { side: 'R', at: leafPt(guardS, sets.south), hold: 76, extend: .997, lean: .05 }));
const guardAct = (fig, g, name, t) => figAt(fig, g.rt, PFG[name], idle[name]?.(t) ?? REST, t, F);
const chestAt = () => { const g = BRT(tNow); return V(g.x + .12, F + 1.34, g.z); };
const OUT = 10, HOLD = 44, T_ARM = TA - .25;
const pointM = PF.slythe.add(T_ARM, G.point(slythe, { side: 'R', at: chestAt, hold: HOLD, extend: .997, lean: .06 }));
const slytheAct = t => figAt(slythe, SLY_RT, PF.slythe, idle.slythe(t), t, F);
const borsAct = t => figAt(bors, BRT, PF.bors, idle.bors(t), t, F);

// ================================================================== bodies
const VIS = { wide: ['haldor', 'yorick', 'slythe', 'kaelen'], hal1: ['haldor'], toss: ['haldor', 'yorick', 'slythe', 'kaelen'], catch: ['slythe'], hal2: ['haldor'], glide: ['slythe'], door0: ['bors'], glide2: ['slythe', 'bors'], shove: ['slythe', 'bors'], bors: ['bors', 'slythe'],
  shut: ['slythe', 'bors', 'dgN', 'dgS'], flashB: [], end: ['slythe', 'dgN', 'dgS'] };
function bodiesAt(t) {
  tNow = t;
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; pump.visible = false; keyRig.visible = false;
  sets.setDoors(doorAngle(t));
  if (vis.has('haldor')) haldorAct(t);
  if (vis.has('yorick')) stand(yorick, 'yorick', t);
  if (vis.has('kaelen')) { stand(kaelen, 'kaelen', t); pumpAt(); }
  if (vis.has('bors')) borsAct(t);
  if (vis.has('slythe')) slytheAct(t);
  if (vis.has('dgN')) guardAct(dgN, guardN, 'dgN', t);
  if (vis.has('dgS')) guardAct(dgS, guardS, 'dgS', t);
  if (nm !== 'flashB') keyAt(t);
  room.flame.userData.update(t, 1); room.glow.intensity = 2.2 * (.88 + .12 * sin(t * 11));
}

// ================================================================== faces (FACIAL S6 on Bors, S2 on Slythe, Haldor's roar; each face its own)
const toH = () => headOf(haldor), toS = () => headOf(slythe), toB = () => headOf(bors);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'joy', yorick: 'smile', slythe: 'smile', kaelen: 'smile', bors: 'calm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'joy', amount: .6, look: () => P(7, F + 1.4, 32.5), snap: true }, { who: 'yorick', t: 0, emotion: 'smile', amount: .8, look: toH, snap: true }, { who: 'slythe', t: 0, emotion: 'smile', amount: .35, look: toH, snap: true },
    { who: 'kaelen', t: 0, emotion: 'smile', amount: .6, look: toH, snap: true }, { who: 'bors', t: 0, emotion: 'calm', amount: .5, look: () => P(-8, F + 1.7, 32.5), snap: true },
    { who: 'haldor', t: S.hal1, emotion: 'joy', amount: 1 }, { who: 'haldor', t: E.TOSS - .3, emotion: 'smile', amount: .9, look: () => CATCH }, { who: 'haldor', t: E.CAUGHT + .2, emotion: 'joy', amount: .9, look: () => P(8.6, F + 1.6, 32.5) },
    { who: 'haldor', t: S.hal2, emotion: 'smile', amount: .9, look: () => P(-4, F + 1.5, 32.5) },
    { who: 'slythe', t: E.TOSS - .4, emotion: 'smile', amount: .45, look: () => P(14.6, DAIS + 1.3, 31.9) }, { who: 'slythe', t: E.CAUGHT - .3, emotion: 'smile', amount: .5, look: () => CATCH }, { who: 'slythe', t: E.CAUGHT + .6, emotion: 'smile', amount: .55, look: () => P(-4, F + 1.6, 32.5) },
    { who: 'slythe', t: TA - 1.2, emotion: 'smile', amount: .5, look: toB }, { who: 'slythe', t: TA + 1.9, emotion: 'smile', amount: .35, look: toB }, { who: 'slythe', t: E.SHUT + .4, emotion: 'contempt', amount: .3, look: () => P(-4, F + 1.6, 32.5) },
    { who: 'bors', t: S.door0, emotion: 'surprise', amount: 1, look: toH }, { who: 'bors', t: S.door0 + .9, emotion: 'alarm', amount: 1, look: () => P(-4, F + 1.6, 32.5) }, { who: 'bors', t: S.door0 + 1.7, emotion: 'fear', amount: 1, look: toS },
    { who: 'bors', t: TA + .3, emotion: 'alarm', amount: .95, look: toS }, { who: 'bors', t: TA + 1.9, emotion: 'fear', amount: 1, look: toS },
  ],
  lines: LINES.map(l => l.who === 'bors' ? { ...l, to: 'slythe', emotion: 'alarm', amount: .85, after: 'fear' } : l.who === 'slythe' ? { ...l, to: 'bors', emotion: 'smile', amount: .5, after: 'smile' } : { ...l, to: 'slythe', emotion: 'joy', amount: .9, after: 'smile' }) });
const FACES = { wide: ['haldor', 'yorick'], hal1: ['haldor'], toss: ['haldor', 'slythe'], catch: ['slythe'], hal2: ['haldor'], glide: ['slythe'], door0: ['bors'], glide2: ['slythe', 'bors'], shove: ['bors', 'slythe'], bors: ['bors', 'slythe'], shut: ['bors', 'slythe'], flashB: [], end: ['slythe'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { goldport: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light('e2Hall'); } };

// ================================================================== the lenses (the hall's own frame)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: k[4] ?? 0 })));
const HAL = (fov, from, rate = .004) => fixed(P(10.8, DAIS + 1.55, 30.9), P(15.45, DAIS + 1.45, 31.4), fov, rate, from);
const xs = t => hallX(SLY_RT(t).x), xb = t => hallX(BRT(t).x);
const track = (t0, len, step, f) => { const ks = []; for (let t = t0; t <= t0 + len + 1e-6; t += step) ks.push(f(t)); return fl(ks); };
const HEAD2 = (() => { bodiesAt(S.hal2 + 1.0); haldor.updateMatrixWorld(true); return eyePoint(haldor, V(0, 0, 0)); })();      // (Haldor's head as the throne's sprawl holds it: the lens is aimed at it, not at a guessed point)
const CAMS = {
  wide: truck(fixed(P(-15.5, F + 2.3, 32.5), P(12.0, F + 1.8, 32.2), 50, 0, S.wide), { from: S.wide, up: .45, along: .2, pan: 0 }),      // CAM S3 `crowd`: from the doorway, from above the heads, a crane of .45 m/s that keeps looking at the same faces down the hall
  hal1: HAL(30, S.hal1),
  toss: fixed(P(8.0, F + 2.2, 40.5), P(11.0, F + 2.3, 32.2), 38, .004, S.toss),                                                                       // ARM G11: the toss and the catch, from high in the north (the dais's gold flank is out of the way)
  catch: fixed(P(11.6, DAIS + .5, 34.6), P(9.0, F + 1.3, 32.5), 34, .004, S.catch),                                                                    // the two hands on the key, the cold smile (FACIAL S2)
  hal2: s4Lens(HEAD2, WEST, { from: S.hal2, len: 4.2 }),      // FACIAL S4 `the catalogue`: head-on to the face, 2.6 m, fov 26, the slow arc and the push, one face the whole picture
  glide: travelCam(SLY_RT, { side: 1, dist: .7, height: .3, ground: F, lookUp: 1.4, ahead: 6.5, gain: -1.5, aim: 1, fov: 40, tilt: 0, from: S.glide }),      // CAM S8 `inside`: ahead of the walker on the ground, he closes on the lens (the test's 5 degrees of tilt left out: a calm walk)
  door0: fixed(P(-12.4, F + 1.7, 33.6), P(-17.4, F + 1.75, 32.5), 28, .004, S.door0),                                                                  // FACIAL S6: Bors in the doorway
  glide2: travelCam(SLY_RT, { side: 1, dist: 4.4, height: .8, ground: F, lookUp: 1.4, ahead: -1.8, gain: .12, aim: 0, lookAhead: 3.5, fov: 40, from: S.glide2 }),      // CAM S7 `travel` (besideRun): beside the walker, level, gaining a little; turned toward the door ahead, where Bors steps in
  shove: track(S.shove, 1.6, .4, t => { const m = (xs(t) + xb(t)) / 2; return [t, [m, F + 1.35, 30.3], [m, F + 1.2, 32.5], 58]; }),                  // BODY S11: the straight arm, three-quarters
  bors: track(S.bors, 1.3, .3, t => [t, [xb(t) + 2.2, F + 1.85, 29.9], [xb(t), F + 1.7, 32.5], 28]),                                                    // Bors's face as he is eased back
  shut: fixed(P(-9.5, F + 2.2, 35.0), P(-17.0, F + 2.0, 32.5), 56, .004, S.shut),                                                                      // the leaves swing shut
  flashB: fixed(CP(-2.05, G0 + 1.45, -1.5), CP(-4.75, G0 + 1.25, -1.5), 62, .01, S.flashB),                                                            // clip 1's doorway, bricked
  end: truck(fixed(P(-9.2, F + 1.6, 33.6), P(-15.6, F + 1.9, 32.5), 38, 0, S.end), { from: S.end, up: .3, along: .15, pan: 0 }),      // CAM S3 `crowd`: the crane that keeps looking at the same place: the shut door
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor], hal1: [haldor], toss: [slythe, haldor], catch: [slythe], hal2: [haldor], glide: [slythe], door0: [bors], glide2: [slythe, bors], shove: [slythe, bors], bors: [bors], shut: [slythe], flashB: [], end: [slythe] };
const CLOSE = ['hal1', 'catch', 'hal2', 'glide', 'door0', 'shove', 'bors', 'end', 'flashB'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flashB' ? { ...FP.look(sh.name), subject: SUBJ[sh.name], close: true } : { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: [...sets.lightSources, room.hearthSource], close: CLOSE.includes(sh.name), exposure: 1.05 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 3131, ...MIX, ...opts });
console.log('clip31', JSON.stringify({ F, DAIS, TA: +TA.toFixed(2), TW: +TW.toFixed(2), release: +tossM.release.toFixed(2), caught: +E.CAUGHT.toFixed(2), arm: +pointM.out.toFixed(2), armBack: +pointM.back.toFixed(2), shut: +E.SHUT.toFixed(2) }), 'windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light('e2Hall'), sets.forgetLight), directors, soundtrack, wavBase64 });
if (window.__scenery) window.__scenery.placeOfShot = () => 'qi';
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, bors, bodiesAt, headOf, room, pump, SLY_RT, BRT, keyRig, chestAt, relPos: releasePos, tossM, caughtM, pointM } });
