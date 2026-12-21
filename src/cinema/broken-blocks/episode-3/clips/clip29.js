import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, truck, travelCam } from '../../../cineShots.js';
import { s3Lens } from './skillLens.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { standItem } from '../../../skillTests/armActingMoves.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as EC from '../../episode-2/cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip26/sets.js';
import { THRONE_X, THRONE_Z, markAt, sprawl } from './clip26/hall.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip29/timeline.js';
import { MIX, makeSound } from './clip29/sound.js';
import { GATE_X, GATE_Z, GROUND, PACE, gateLens, gateRoutes } from './clip28/gateOut.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 29 (row 25 of PLAN.md, VI.1a), the speed process, 2026-12-17. Goldport's Gilded Throne Hall (clip26/hall.js) and its front gate (clip28/gateOut.js): one world, the gate 150 m west of the throne.
// ARM G3 (Haldor points the three to the door), BODY S1 (the guards at the gate, idle), the crowd of five walked out between guards (cineGait routes, feet planted), BODY S11 (a guard takes Slythe by the forearm), ARM G8-G10 (the bowl sipped,
// the spit, the back of the hand across the mouth, the bowl flung down), FACIAL S3b (the minister's blank face held), a 9-frame FLASH (CAMERA S12) of the gate and the three walking back in (the same staging, `dir: 'in'`).
K.SCENE_LIGHT.e3Gate = { place: 'qi', focus: [GATE_X, 5, GATE_Z], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 26 };
const sets = await makeSets();
const { stage, scene, at, DAIS, F } = sets;
const { PI, hypot, min, max, sin } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const W = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, yorick, slythe, kaelen, g0, g1, gg0, gg1] = await all([mk('haldor', 'haldor'), mk('yorick', 'yorick'), mk('slythe', 'slythe'), mk('kaelen', 'kaelen'), mk('qiSwordsman0', 'g0'), mk('qiSwordsman0', 'g1'), mk('qiSwordsman0', 'gg0'), mk('qiSwordsman0', 'gg1')]);
const n0 = await copy('qiNoble0', () => EC.qiNoble(0), 'n0');
const cast = [haldor, yorick, slythe, kaelen, g0, g1, gg0, gg1, n0];
for (const f of cast) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip29', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Without the Ballast Stone', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.cave1 + 1.0, duration: END, fps: FPS, lines: LINES, labels: [{ from: S.blank + .3, to: S.blank + 3.0, text: 'An honest minister  ·  忠直的大臣' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(290 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// ================================================================== standing places (the hall's own frame: x east, z south; the floor 6, the dais 8; the gate's ground 4)
const SP = (x, z, yaw, y = F) => ({ x, z, yaw, y });
const SPOTS = { g0: SP(8.8, 27.9, EAST), yorick: SP(8.8, 30.0, EAST), slythe: SP(8.8, 31.9, EAST), kaelen: SP(8.8, 33.8, EAST), g1: SP(8.8, 35.9, EAST), n0: SP(9.4, 31.8, EAST),
  gg0: SP(GATE_X + 1.6, GATE_Z - 2.6, WEST, GROUND), gg1: SP(GATE_X + 1.6, GATE_Z + 2.6, WEST, GROUND) };
const byName = actors;
const stills = new Map();
const stillOf = name => { if (!stills.has(name)) { const s = SPOTS[name], w = W(s.x, s.z); stills.set(name, { s, rt: route([[0, w.x, w.z, { yaw: s.yaw }], [END + 30, w.x, w.z, { yaw: s.yaw }]], { leg: byName[name] }) }); } return stills.get(name); };
function figAt(fig, rt, Pf, base, t, y) {
  const g = rt(t), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}), q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y }, { ...q, y }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q2, y }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); }
}
/** A walk through hall-frame points { x, z, yaw, wait, turn }: PACE m/s, feet planted (cineGait route); -> { rt, tEnd }. */
function walkTo(fig, t0, pts, speed = PACE) {
  let t = t0, p = pts[0]; const w0 = W(p.x, p.z), keys = [[0, w0.x, w0.z, { yaw: p.yaw }], [t0, w0.x, w0.z, { yaw: p.yaw }]];
  for (const q of pts.slice(1)) { t += hypot(q.x - p.x, q.z - p.z) / speed + (q.wait ?? 0) + (q.turn ?? 0); const w = W(q.x, q.z); keys.push([t, w.x, w.z, { yaw: q.yaw ?? p.yaw }]); p = { ...q, yaw: q.yaw ?? p.yaw }; }
  const wl = W(p.x, p.z); keys.push([t + 80, wl.x, wl.z, { yaw: p.yaw }]);
  return { rt: route(keys, { leg: fig, turnTime: .7 }), tEnd: t };
}

// ================================================================== the hall: the five turn to the door and walk it (the guards flank the three)
const HALLW = {};
for (const n of ['g0', 'yorick', 'slythe', 'kaelen', 'g1']) { const s = SPOTS[n]; HALLW[n] = walkTo(byName[n], E.GO, [{ x: s.x, z: s.z, yaw: EAST }, { x: s.x, z: s.z, yaw: WEST, turn: .8 }, { x: s.x - 5.2, z: s.z + (n === 'g0' ? .5 : n === 'g1' ? -.5 : 0), yaw: WEST }]).rt; }

// ================================================================== the gate: the three walked out between guards; Slythe lingers in the mouth; a guard takes his forearm (BODY S11)
const tOut = E.GATE - 2.2, XSTART = dx => GATE_X + dx + PACE * 2.2, XEND = GATE_X - 5.2;
const GZ = { yorick: GATE_Z + .9, slythe: GATE_Z - .7, kaelen: GATE_Z + 2.2, g0: GATE_Z - 1.6, g1: GATE_Z + 3.0 }, DX = { yorick: 0, slythe: .9, kaelen: -.1, g0: 1.9, g1: 1.8 };
const OUT = {}, STOPX = GATE_X - .4;
for (const n of ['yorick', 'kaelen', 'g1']) OUT[n] = walkTo(byName[n], tOut, [{ x: XSTART(DX[n]), z: GZ[n], yaw: WEST }, { x: XEND - (n === 'kaelen' ? .5 : n === 'g1' ? .4 : 0), z: GZ[n], yaw: WEST }]).rt;
const slW = walkTo(slythe, tOut, [{ x: XSTART(DX.slythe), z: GZ.slythe, yaw: WEST }, { x: STOPX, z: GZ.slythe, yaw: WEST }, { x: STOPX, z: GZ.slythe, yaw: EAST, turn: .4 }]);   // he stops in the mouth and turns to look back at the hall
const T_LOOK = slW.tEnd, T_GRAB = Math.max(T_LOOK + .9, S.grab + .3);
const slOut = walkTo(slythe, tOut, [{ x: XSTART(DX.slythe), z: GZ.slythe, yaw: WEST }, { x: STOPX, z: GZ.slythe, yaw: WEST }, { x: STOPX, z: GZ.slythe, yaw: EAST, turn: .4 }, { x: STOPX, z: GZ.slythe, yaw: EAST, wait: T_GRAB + 1.1 - T_LOOK }, { x: STOPX, z: GZ.slythe, yaw: WEST, turn: .6 }, { x: XEND + .5, z: GZ.slythe, yaw: WEST }]);
OUT.slythe = slOut.rt;
OUT.g0 = walkTo(g0, tOut, [{ x: XSTART(DX.g0), z: GZ.g0, yaw: WEST }, { x: STOPX + .15, z: GZ.g0, yaw: WEST }, { x: STOPX + .15, z: GZ.g0, yaw: WEST, wait: T_GRAB + 1.1 - (tOut + (XSTART(DX.g0) - STOPX - .15) / PACE) }, { x: XEND + .5, z: GZ.g0, yaw: WEST }]).rt;
// BODY S11: the guard's left hand closes on Slythe's left forearm (the grab only), held while he tugs, let go as they walk on
const forearm = () => { slythe.updateMatrixWorld(true); return slythe.handL.getWorldPosition(V()).add(V(0, .1, 0)); };
const grabKeys = [{ f: 0, rest: true }, { f: 10, world: forearm, off: [0, .05, 0], ease: 'inout', bow: .1, hand: { palm: 'down' } }, { f: 14, world: forearm, ease: 'land', bow: 0, hand: { palm: 'down' }, drag: 0 }, { f: 56, world: forearm, hand: { palm: 'down' }, drag: 0 }, { f: 62, world: forearm, off: [0, .04, 0], ease: 'soft', bow: 0 }, { f: 76, rest: true, ease: 'inout', bow: .1, poleLead: 2 }];
const grabBody = [{ f: -4, v: {} }, { f: 9, v: { lean: .08, twist: -.12, look: forearm, lookAmt: .5 }, ease: 'inout' }, { f: 56, v: { lean: .08, twist: -.12, look: forearm, lookAmt: .3 } }, { f: 72, v: {}, ease: 'inout' }];
const grabM = PF.g0.add(T_GRAB - 14 / FPS, { L: grabKeys, body: grabBody, marks: { on: 14, end: 76 }, frames: 76 });
const IN = gateRoutes({ at, legs: { yorick, slythe, kaelen, g0, g1 }, tMid: E.FLASHIN + .15, dir: 'in' });

// ================================================================== Haldor on the throne (clip 3's sprawl), ARM G3 the point, G8-G9 the bowl sipped, the spit, G10 the wiped mouth and the bowl flung down
const SEATM = markAt(at, THRONE_X, THRONE_Z, WEST), SPR = sprawl(haldor);
const CUPAT = P(15.5, DAIS + .86 + .12, 30.95), DOORPT = P(-17.5, F + 1.7, 32);
const bowl = new T.Group(); bowl.name = 'soup';
{ const g = await createMinecraftSword(null, 'beetroot_soup', { length: 1, depth: .05, metalness: 0, roughness: .9 }), mesh = g.children[0]; standItem(mesh.geometry, .5); mesh.removeFromParent(); bowl.add(mesh); }
bowl.position.set(0, .12, 0);
const bowlRig = new T.Group(); bowlRig.add(bowl); bowlRig.visible = false; scene.add(bowlRig);
const pointM = PF.haldor.add(E.POINT, G.point(haldor, { side: 'R', at: DOORPT, hold: 30, lean: .04 }));
const drinkG = G.drink(haldor, { side: 'R', cup: CUPAT, tip: .55, sip: 8, pause: 6, tempo: 1.2 });
const drinkM = PF.haldor.add(E.SIP, drinkG);
const spitM = PF.haldor.add(E.SPIT, { body: [{ f: -3, v: {} }, { f: 3, v: { headPitch: .34, lean: .16, spine: .1 }, ease: 'inout' }, { f: 14, v: { headPitch: .34, lean: .16, spine: .1 } }, { f: 28, v: {}, ease: 'inout' }], marks: { end: 28 }, frames: 28 });
const wipeM = PF.haldor.add(E.WIPE, G.wipe(haldor, { side: 'L', tempo: 1.1 }));
const pickM = PF.haldor.add(E.PICK, G.pickUp(haldor, { side: 'R', at: CUPAT, lean: .05, tempo: 1.5 }));
G.hold(PF.haldor, pickM.end + .05, 'R', { arm: CARRY });
const tossM = PF.haldor.add(E.TOSS, G.putDown(haldor, { side: 'R', at: CUPAT, from: { arm: CARRY }, lean: .06, tempo: 2.6 }));
function haldorAct(t) {
  const q = PF.haldor.pose(t, SEATM, { ...idle.haldor(t), ...SPR, y: DAIS });
  haldor.visible = true; act(haldor, SEATM, t, q);
}
const restQ = new T.Quaternion();
function bowlAt(t) {
  bowlRig.visible = true; haldor.updateMatrixWorld(true);
  if (t >= pickM.grab && t < tossM.down) { haldor.handR.getWorldPosition(bowlRig.position); G.cupFrame(haldor, 'R', 0, bowlRig.quaternion); return; }
  G.cupPose(bowlRig, haldor, 'R', t >= E.SIP - .1 && t < drinkM.end + .1 ? drinkG : null, t, { position: CUPAT, quaternion: restQ });
}
// the spit: seven drops of soup thrown from his mouth (hand-made, INVENTIONS I-34)
const drops = []; { const mat = new T.MeshStandardMaterial({ color: 0xa8323f, roughness: .5 }); for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.BoxGeometry(.04, .04, .04), mat); m.visible = false; scene.add(m); drops.push(m); } }
function dropsAt(t) {
  const dt = t - (E.SPIT + .14); for (const m of drops) m.visible = false;
  if (dt < 0 || dt > .8) return;
  haldor.updateMatrixWorld(true); const m0 = G.spot(haldor, 'mouth', { by: haldor }, V());
  drops.forEach((m, i) => { const a = (i - 3) * .18, sp = .9 + (i % 3) * .35; m.position.set(m0.x - sp * dt, m0.y - .06 + .35 * dt - 4.9 * dt * dt, m0.z + sin(a * 3) * .25 * dt * 3); m.visible = true; });
}

// ================================================================== bodies
const VIS = { wide: ['haldor', 'g0', 'yorick', 'slythe', 'kaelen', 'g1'], point: ['haldor', 'g0', 'yorick', 'slythe', 'kaelen', 'g1'], walk: ['g0', 'yorick', 'slythe', 'kaelen', 'g1'],
  gateIdle: ['gg0', 'gg1'], gate: ['gg0', 'gg1', 'g0', 'yorick', 'slythe', 'kaelen', 'g1'], grab: ['gg0', 'gg1', 'g0', 'yorick', 'slythe', 'kaelen', 'g1'], sip: ['haldor'], spit: ['haldor'], wipe: ['haldor'], joke: ['haldor'], blank: ['n0'],
  cave1: ['haldor'], cave2: ['haldor'], flashIn: ['gg0', 'gg1', 'g0', 'yorick', 'slythe', 'kaelen', 'g1'], cave3: ['haldor'], end: ['haldor', 'n0'] };
const GATESHOT = new Set(['gateIdle', 'gate', 'grab', 'flashIn']);
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; bowlRig.visible = false; for (const m of drops) m.visible = false;
  for (const name of vis) {
    if (name === 'haldor') { haldorAct(t); continue; }
    const f = byName[name];
    if (nm === 'flashIn' && IN[name]) { figAt(f, IN[name], PF[name], idle[name](t), t, GROUND); continue; }
    if (GATESHOT.has(nm) && OUT[name]) { figAt(f, OUT[name], PF[name], idle[name](t), t, GROUND); continue; }
    if (HALLW[name] && ['wide', 'point', 'walk'].includes(nm)) { figAt(f, HALLW[name], PF[name], idle[name](t), t, F); continue; }
    const { s, rt } = stillOf(name); figAt(f, rt, PF[name], idle[name](t), t, s.y);
  }
  if (vis.has('haldor')) { bowlAt(t); dropsAt(t); }
}

// ================================================================== faces (FACIAL_ACTING S3b: the listener held, the minister's blank face; each face its own)
const toH = () => headOf(haldor), toS = () => headOf(slythe), toDoor = () => DOORPT;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', yorick: 'grief', slythe: 'doubt', kaelen: 'fear', g0: 'calm', g1: 'calm', gg0: 'calm', gg1: 'calm', n0: 'calm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'resolve', amount: .75, look: toDoor, snap: true }, { who: 'yorick', t: 0, emotion: 'grief', amount: .55, look: toH, snap: true }, { who: 'slythe', t: 0, emotion: 'doubt', amount: .6, look: toH, snap: true }, { who: 'kaelen', t: 0, emotion: 'fear', amount: .5, look: toH, snap: true },
    { who: 'g0', t: 0, emotion: 'calm', amount: .4, snap: true }, { who: 'g1', t: 0, emotion: 'calm', amount: .4, snap: true }, { who: 'gg0', t: 0, emotion: 'calm', amount: .35, snap: true }, { who: 'gg1', t: 0, emotion: 'calm', amount: .35, snap: true },
    { who: 'slythe', t: T_LOOK, emotion: 'doubt', amount: .8, look: toH }, { who: 'slythe', t: T_GRAB, emotion: 'fear', amount: .7, look: toH }, { who: 'g0', t: T_GRAB - .4, emotion: 'resolve', amount: .6, look: toS },
    { who: 'haldor', t: S.sip, emotion: 'calm', amount: .6, snap: true }, { who: 'haldor', t: E.SPIT, emotion: 'pain', amount: .85 }, { who: 'haldor', t: S.wipe, emotion: 'contempt', amount: .6 },
    { who: 'haldor', t: S.joke, emotion: 'smile', amount: .9, snap: true }, { who: 'n0', t: S.joke, emotion: 'calm', amount: .15, look: toH, snap: true }, { who: 'n0', t: S.blank, emotion: 'neutral', amount: 0, look: toH, blink: true },
    { who: 'haldor', t: S.blank, emotion: 'notice', amount: .55, look: () => V(...at(9.4, F + 1.62, 31.8)) }, { who: 'haldor', t: E.PICK, emotion: 'grief', amount: .6 },
    { who: 'haldor', t: S.cave3, emotion: 'resolve', amount: .9 }, { who: 'haldor', t: S.end, emotion: 'grief', amount: .7 }, { who: 'n0', t: S.end, emotion: 'neutral', amount: 0, blink: true },
  ],
  lines: LINES.map(l => ({ ...l, to: l.to ?? 'n0', emotion: l.emotion ?? 'grief', amount: .8, after: l.after ?? 'resolve' })) });
const FACES = { wide: [], point: ['haldor'], walk: [], gateIdle: ['gg0', 'gg1'], gate: ['yorick', 'slythe', 'kaelen', 'g0', 'g1'], grab: ['slythe', 'g0'], sip: ['haldor'], spit: ['haldor'], wipe: ['haldor'], joke: ['haldor'], blank: ['n0'], cave1: ['haldor'], cave2: ['haldor'], flashIn: ['yorick', 'slythe', 'kaelen'], cave3: ['haldor'], end: ['haldor', 'n0'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { goldport: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(GATESHOT.has(shotAt(t).name) ? 'e3Gate' : 'e2Hall'); } };

// ================================================================== the lenses (the hall's own frame)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: 0 })));
const GO = gateLens('out'), GI = gateLens('in'), D1 = DAIS + 1;
const HEAD3 = (() => { bodiesAt(S.cave2 + 1.0); haldor.updateMatrixWorld(true); return eyePoint(haldor, V(0, 0, 0)); })(), MINEYE = P(9.4, F + 1.62, 31.8);      // (Haldor's eyes as the throne holds them; the minister's place, for FACIAL S3's lenses)
const CAMS = {
  wide: fl([[S.wide, [-6.0, F + 2.3, 34.2], [11.0, F + 1.7, 31.4], 42], [S.wide + 3.4, [-2.8, F + 2.2, 33.6], [11.5, F + 1.7, 31.4], 40]]),
  point: fixed(P(18.2, DAIS + 2.6, 28.4), P(1.3, F + 1.0, 38.4), 50, .003, S.point),      // (sweep B-15, 2026-12-20: from the dais corner behind and north of him, wide: Haldor and his arm at the left of the picture, the three in the middle, the far door at the right; four tries straight behind him had his head filling the picture or the wall in front of the lens)
  walk: travelCam(HALLW.kaelen, { side: 1, dist: 0, height: 1.45, ground: F, lookUp: 1.45, ahead: 6.0, gain: 0, aim: 1, fov: 56, from: S.walk }),      // CAM S7 `travel`: the lens goes backwards ahead of the five abreast at their pace, all five heads (and faces) in the frame
  gateIdle: fixed(P(...GO.pos), P(...GO.look), GO.fov, .004, S.gateIdle),                                              // BODY S1: the two guards at the gate, idle
  gate: fixed(P(...GO.pos), P(...GO.look), GO.fov, .004, S.gate),
  grab: fixed(P(GATE_X + 5.4, GROUND + 1.6, GATE_Z + 2.0), P(GATE_X - .3, GROUND + 1.4, GATE_Z - .9), 34, .005, S.grab),      // (sweep B-15, 2026-12-20: the old lens stood inside the gate's wall and showed 2 s of blank stone; this one is on the hall side of the gate mouth and holds Slythe's face, turned back to the hall, and the guard's hand on his forearm)                       // BODY S11: the forearm taken, Slythe's face to the lens
  sip: fixed(P(10.8, DAIS + 1.55, 30.9), P(15.45, DAIS + 1.45, 31.4), 28, .004, S.sip),
  spit: fixed(P(10.8, DAIS + 1.55, 30.9), P(15.45, DAIS + 1.5, 31.4), 22, .004, S.spit),
  wipe: fixed(P(10.8, DAIS + 1.55, 30.9), P(15.45, DAIS + 1.45, 31.4), 26, .004, S.wipe),
  joke: fixed(P(11.0, DAIS + 1.6, 30.6), P(15.45, DAIS + 1.5, 31.5), 26, .004, S.joke),                            // the joke: Haldor's smile close (the minister has his own lens, `blank`)
  blank: fixed(P(14.0, DAIS + 1.5, 30.6), P(9.4, F + 1.62, 31.8), 20, .003, S.blank),                                  // FACIAL S3b: the listener held, the blank face
  cave1: fixed(P(10.6, DAIS + 1.55, 30.7), P(15.45, DAIS + 1.4, 31.4), 26, .005, S.cave1),
  cave2: s3Lens('speaks', HEAD3, MINEYE, { from: S.cave2, yaw: WEST }),      // FACIAL S3a: Haldor speaks, seen over the listener's shoulder: 32 degrees off the line, fov 27, the push
  flashIn: fixed(P(...GI.pos), P(...GI.look), GI.fov, .004, S.flashIn),                                                // CAMERA S12: the gate again, the three walking back in
  cave3: s3Lens('reply', HEAD3, MINEYE, { from: S.cave3, yaw: WEST, rate: .05 }),      // FACIAL S3c: the firm reply in close-up, 28 degrees off, fov 27, roll -2.3, the push
  end: truck(fixed(P(3.4, F + 2.3, 37.6), P(13.0, DAIS + 1.0, 31.0), 44, 0, S.end), { from: S.end, up: .3, along: .2, pan: 0 }),      // CAM S3 `crowd`: the crane that keeps looking at the same place: the throne, the minister's face
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor], point: [haldor], walk: [yorick], gateIdle: [gg0, gg1], gate: [yorick, slythe], grab: [slythe, g0], sip: [haldor], spit: [haldor], wipe: [haldor], joke: [haldor], blank: [n0], cave1: [haldor], cave2: [haldor], flashIn: [yorick, slythe, kaelen], cave3: [haldor], end: [haldor, n0] };
const CLOSE = ['point', 'grab', 'sip', 'spit', 'wipe', 'joke', 'blank', 'cave1', 'cave2', 'cave3', 'flashIn'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: 1.05 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2929, ...MIX, ...opts });
console.log('clip29', JSON.stringify({ F, DAIS, tLook: +T_LOOK.toFixed(2), tGrab: +T_GRAB.toFixed(2), slEnd: +slOut.tEnd.toFixed(2), pick: +pickM.grab.toFixed(2), toss: +tossM.down.toFixed(2) }));
await director.mount({ shots: litShots, light: () => {}, directors, soundtrack, wavBase64 });
if (window.__scenery) window.__scenery.placeOfShot = () => 'qi';   // (episode 1's SCENE_LIGHT has a 'hall' scene at the citadel: the clip is all Goldport's)
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, g0, g1, gg0, gg1, n0, bodiesAt, headOf, bowlRig, drinkM, pickM, tossM, grabM, OUT, IN } });
