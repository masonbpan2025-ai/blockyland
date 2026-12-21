import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, snapZoom, truck } from '../../../cineShots.js';
import { s3Lens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as EC from '../../episode-2/cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { flashPockets } from '../pockets.js';
import { makeSets } from './clip30/sets.js';
import { THRONE_X, THRONE_Z, markAt, sprawl } from './clip26/hall.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip30/timeline.js';
import { MIX, makeSound } from './clip30/sound.js';
import { raiseWarRoom, raiseBellPost, makeItem, makeCake, makePumpkin, TOWER } from './clip30/warRoom.js';
import { makeRoofs } from './clip30/roofs.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 30 (row 26 of PLAN.md, VI.1b), the speed process, 2026-12-17. The war room of excess: the Gilded Throne Hall (clip26/hall.js) dressed by clip30/warRoom.js. ARM G7 (Yorick's tenth cake set down on the tower), ARM G6 (a soldier lifts the watch-bell off its post, the
// 9-frame FLASH under `ep3-excess-yo`), ARM G11 (Slythe tosses the dispatches into the fire; the FLASH of Westmarch's roofs burning under `ep3-excess-sl`), Kaelen in the pumpkin: CAMERA S11 (the snap zoom onto him), BODY S4's run slowed as CAMERA-A S22 slows a face
// (the HERO: the slow-motion charge), ARM G14 (Haldor's poke with the golden carrot), BODY S17 (the fall: A.collapse), FACIAL S4 `joy` on Haldor.
const sets = await makeSets();
const { stage, scene, at, DAIS, F, WM } = sets;
const { PI, hypot, min, max, sin, exp } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const PW = (x, y, z) => V(...WM(x, y, z));
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const W = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };
const HX0 = W(0, 0).x, hallX = wx => wx - HX0;

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const [haldor, yorick, slythe, kaelen, gb] = await Promise.all([mk('haldor', 'haldor'), mk('yorick', 'yorick'), mk('slythe', 'slythe'), mk('kaelen', 'kaelen'), mk('qiSwordsman0', 'gb')]);
const cast = [haldor, yorick, slythe, kaelen, gb];
for (const f of cast) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip30', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The War Room of Excess', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.charge + 3.0, duration: END, fps: FPS, lines: LINES, labels: [{ from: .3, to: 3.3, text: 'The war room  ·  军机重地' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(300 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));

// ================================================================== the room and the three places
const room = await raiseWarRoom({ scene, at, F });
const GB = stage.groundAt(W(60, 24).x, W(60, 24).z), post = await raiseBellPost({ scene, at, gy: GB, x: 60, z: 24 });
const roofs = makeRoofs({ stage, scene, at: WM });
const IGN = i => S.flashVil - 4 + .25 * i;
const BYSHOT = { flashBell: 'watchBell', flashVil: 'westmarchRoofs' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });

// ================================================================== standing places (the hall's frame; the floor 6, the dais top 8; the sand's ground GB)
const SP = (x, z, yaw, y = F) => ({ x, z, yaw, y });
const SPOTS = { yorick: SP(3.4, 35.3, -3 * PI / 4), slythe: SP(14.0, 20.7, .857), gb: SP(59.2, 24.0, EAST, GB) };
const stills = new Map();
const byName = actors;
const stillOf = name => { if (!stills.has(name)) { const s = SPOTS[name], w = W(s.x, s.z); stills.set(name, { s, rt: route([[0, w.x, w.z, { yaw: s.yaw }], [END + 30, w.x, w.z, { yaw: s.yaw }]], { leg: byName[name] }) }); } return stills.get(name); };
function stand(fig, name, t) { const { s } = stillOf(name), w = W(s.x, s.z), r = A.resolve(fig, { x: w.x, z: w.z, yaw: s.yaw, y: s.y }, idle[name](t)), q = PF[name].pose(t, r, r.q); fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: s.y }, t, { ...q, y: s.y }); }

// ================================================================== Haldor on the throne (clip 3's sprawl); ARM G14: the golden carrot's poke
const SEATM = markAt(at, THRONE_X, THRONE_Z, WEST), SPR = sprawl(haldor);
const CARROTAT = P(15.5, DAIS + .86 + .1, 30.9), K1 = { x: 13.9, z: 31.9 }, KC = W(K1.x, K1.z), CHEST = P(K1.x + .2, DAIS + 1.25, K1.z);
const carrot = await makeItem('golden_carrot', .6), carrotRig = new T.Group(); carrotRig.add(carrot); carrot.position.set(0, .05, 0); carrotRig.visible = false; scene.add(carrotRig);
const pickM = PF.haldor.add(E.CARROT, G.pickUp(haldor, { side: 'R', at: CARROTAT, lean: .05, tempo: 1.4 }));
G.hold(PF.haldor, pickM.end + .05, 'R', { arm: CARRY });
const pointG = G.point(haldor, { side: 'R', at: CHEST, hold: 14, extend: .8, lean: .06 }); pointG.R[0] = { f: 0, arm: CARRY };
const pokeM = PF.haldor.add(E.POKE, pointG);
const T_HIT = pokeM.out + .04;
const restQ = new T.Quaternion();
function haldorAct(t) {
  const q = PF.haldor.pose(t, SEATM, { ...idle.haldor(t), ...SPR, y: DAIS });
  haldor.visible = true; act(haldor, SEATM, t, q);
}
function carrotAt(t) {
  carrotRig.visible = true; haldor.updateMatrixWorld(true);
  if (t >= pickM.grab) { haldor.handR.getWorldPosition(carrotRig.position); G.cupFrame(haldor, 'R', clamp((t - (pokeM.out - .35)) / .3) * 1.15 * (t < pokeM.end + .1 ? 1 : 0), carrotRig.quaternion); }
  else { carrotRig.position.copy(CARROTAT); carrotRig.quaternion.copy(restQ); }
}

// ================================================================== Yorick: ARM G7, the tenth cake carried in and set down on the tower
const TOP = P(TOWER.x, room.towerTop + .06, TOWER.z);
const tenth = await makeCake(room.cakeTex); tenth.visible = false; scene.add(tenth);
G.hold(PF.yorick, .1, 'R', { arm: CARRY });
const cakeM = PF.yorick.add(E.CAKE, G.putDown(yorick, { side: 'R', at: TOP, from: { arm: CARRY }, lean: .1, tempo: 1.3 }));
function yorickAct(t) {
  stand(yorick, 'yorick', t); tenth.visible = true; yorick.updateMatrixWorld(true);
  if (t < cakeM.down) { yorick.handR.getWorldPosition(tenth.position); tenth.position.y += .1; tenth.rotation.set(0, 0, 0); } else { tenth.position.copy(TOP); tenth.rotation.set(0, .5, 0); }
}

// ================================================================== Slythe at the hearth: ARM G11, the dispatches tossed into the fire (a stack of the game's paper)
const FIREPT = P(room.fireAtHall[0], room.fireAtHall[1], room.fireAtHall[2]);
const papers = new T.Group(); papers.visible = false; scene.add(papers);
for (let i = 0; i < 4; i++) { const p = await makeItem('paper', .34); p.position.set((i - 1.5) * .07, .0, (i % 2 - .5) * .05); p.rotation.y = (i - 1.5) * .25; papers.add(p); }
G.hold(PF.slythe, .1, 'R', { arm: CARRY });
const tossM = PF.slythe.add(E.TOSS, G.toss(slythe, { side: 'R', at: FIREPT, from: { arm: CARRY }, tempo: 1.1 }));
let relPos = null;
function slytheAct(t) {
  stand(slythe, 'slythe', t); papers.visible = true; slythe.updateMatrixWorld(true);
  if (t < tossM.release) { slythe.handR.getWorldPosition(papers.position); papers.position.y += .06; papers.rotation.set(0, 0, 0); return; }
  if (!relPos) { const keep = t; stand(slythe, 'slythe', tossM.release); slythe.updateMatrixWorld(true); relPos = slythe.handR.getWorldPosition(V()); stand(slythe, 'slythe', keep); }
  const fl = G.flight(relPos, FIREPT, { time: .5 }), u = t - tossM.release;
  if (u > fl.time + .05) papers.visible = false; else { papers.visible = true; fl.at(u, papers.position); papers.rotation.set(u * 9, u * 5, u * 7); }
}
const bumpAt = t => { const u = t - (tossM.release + .5); return u < 0 ? 0 : exp(-u * 2.2); };

// ================================================================== the soldier at the watch-bell's post: ARM G6 (the bell taken off its hook, the 9-frame flash)
const BELLP = P(...post.bellAt);
const gbPick = PF.gb.add(S.flashBell - .2, G.pickUp(gb, { side: 'R', at: BELLP, lean: .06, tempo: .6 }));
function gbAct(t) {
  stand(gb, 'gb', t); gb.updateMatrixWorld(true);
  if (t >= gbPick.grab) { gb.handR.getWorldPosition(post.bell.position); post.bell.position.y += .02; } else post.bell.position.set(...at(...post.bellAt));
  post.bell.position.y = post.bell.position.y - .0;
}

// ================================================================== Kaelen in the pumpkin: the slow-motion charge (BODY S4's run, slowed), the poke, the fall (BODY S17)
const K0 = W(-2.0, 31.9), K1w = KC, RUN_D = hypot(K1w.x - K0.x, K1w.z - K0.z) / 6.2, K_SLOW = RUN_D / 6.0, K_T0 = E.RUN + .5;
const rtK = route([[0, K0.x, K0.z, { yaw: EAST }], [.5, K0.x, K0.z, { yaw: EAST }], [.5 + RUN_D, K1w.x, K1w.z, { yaw: EAST }], [RUN_D + 80, K1w.x, K1w.z, { yaw: EAST }]], { leg: kaelen, turnTime: .5 });
const tauOf = t => .5 + max(0, t - K_T0) * K_SLOW;
const yRamp = hx => hx <= 9.5 ? F : hx >= 12 ? DAIS : F + (DAIS - F) * (hx - 9.5) / 2.5;
const PKA = A.posesFor(kaelen);
const FALL = A.collapse(kaelen, { at: T_HIT, kind: 'back', from: PKA.restStand, mark: { x: K1w.x, z: K1w.z, yaw: EAST, y: DAIS }, dir: [-1, 0], ground: DAIS });
kaelen.updateMatrixWorld(true);
const hb = new T.Box3().setFromObject(kaelen.head), hs = hb.getSize(V(0, 0, 0)), hc = kaelen.head.worldToLocal(hb.getCenter(V(0, 0, 0)));
const pump = await makePumpkin(hs); pump.visible = false; scene.add(pump);
let pumpFloor = null;
function pumpAt(t) {
  pump.visible = true;
  if (t >= FALL.flat + .05) { if (!pumpFloor) { const keep = t; kaelenAct(FALL.flat + .05); pumpFloor = headOf(kaelen); kaelenAct(keep); } pump.position.set(pumpFloor.x - .75, DAIS + pump.userData.size * .48, pumpFloor.z + .5); pump.rotation.set(0, .6, 0); return; }
  kaelen.head.updateMatrixWorld(true); kaelen.head.localToWorld(pump.position.copy(hc)); kaelen.head.getWorldQuaternion(pump.quaternion);
}
function kaelenAct(t) {
  kaelen.visible = true;
  if (t >= T_HIT) { const q = FALL(t), { x, z, yaw, ...rest } = q; act(kaelen, { x, z, yaw }, t, rest); return; }
  const g = rtK(tauOf(t)), moving = (g.stride ?? 0) > .01, hx = hallX(g.x), y = yRamp(hx);
  if (moving) { const q = A.runStyle(g, {}); act(kaelen, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q, y }); }
  else { const r = A.resolve(kaelen, { x: g.x, z: g.z, yaw: g.yaw, y }, idle.kaelen(t)); act(kaelen, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...r.q, y }); }
}
/** Kaelen's x in the hall at film time t (for the lens that travels with him) */
const kaelenX = t => hallX(rtK(tauOf(t)).x);

// ================================================================== bodies
const VIS = { wide: ['haldor', 'yorick', 'slythe'], table: ['haldor', 'yorick'], yo1: ['yorick'], flashBell: ['gb'], yo3: ['haldor', 'yorick'], yo4: ['haldor', 'yorick'], lounge: ['haldor'], sl1: ['slythe'], flashVil: [], sl2: ['slythe'], sl3: ['slythe', 'haldor'], bored: ['haldor'],
  ka1: ['kaelen', 'haldor'], charge: ['kaelen', 'haldor'], poke: ['kaelen', 'haldor'], fall: ['kaelen', 'haldor'], ka2: ['kaelen', 'haldor'], joy: ['haldor'], ka3: ['kaelen', 'haldor'], end: ['haldor', 'yorick', 'slythe', 'kaelen'] };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; carrotRig.visible = false; papers.visible = false; tenth.visible = false; pump.visible = false;
  for (const name of vis) {
    if (name === 'haldor') { haldorAct(t); continue; }
    if (name === 'yorick') { yorickAct(t); continue; }
    if (name === 'slythe') { slytheAct(t); continue; }
    if (name === 'gb') { gbAct(t); continue; }
    if (name === 'kaelen') { kaelenAct(t); continue; }
  }
  if (vis.has('haldor')) carrotAt(t);
  if (vis.has('kaelen') || nm === 'end') pumpAt(t);
  if (nm === 'end' || vis.has('yorick')) tenth.visible = true;
  room.flame.userData.update(t, 1); room.flame.scale.setScalar(1 + .7 * bumpAt(t)); room.glow.intensity = 2.2 * (.88 + .12 * sin(t * 11)) * (1 + .8 * bumpAt(t));
  roofs.roofsAt(t, IGN, nm === 'flashVil');
}

// ================================================================== faces (FACIAL_ACTING S4 `joy` on Haldor; each face its own)
const toH = () => headOf(haldor), toS = () => headOf(slythe);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', yorick: 'smile', slythe: 'calm', kaelen: 'resolve', gb: 'calm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'smile', amount: .55, look: () => P(5, F + 1.4, 35), snap: true }, { who: 'yorick', t: 0, emotion: 'smile', amount: .8, look: toH, snap: true }, { who: 'slythe', t: 0, emotion: 'smile', amount: .4, look: toH, snap: true },
    { who: 'kaelen', t: 0, emotion: 'resolve', amount: .8, look: toH, snap: true }, { who: 'gb', t: 0, emotion: 'calm', amount: .4, snap: true },
    { who: 'haldor', t: S.yo3, emotion: 'joy', amount: .6 }, { who: 'haldor', t: S.lounge, emotion: 'smile', amount: .8 }, { who: 'haldor', t: S.sl1, emotion: 'smile', amount: .5, look: () => P(13.5, F + 1.5, 20.5) },
    { who: 'slythe', t: E.TOSS - .5, emotion: 'smile', amount: .5, look: () => P(13.5, F + 1.5, 20.5) }, { who: 'slythe', t: E.TOSS + .5, emotion: 'smile', amount: .55, look: toH },
    { who: 'haldor', t: S.bored, emotion: 'doubt', amount: .35 }, { who: 'haldor', t: E.CARROT + 1.2, emotion: 'smile', amount: .7 }, { who: 'haldor', t: S.poke, emotion: 'smile', amount: .9, look: () => CHEST },
    { who: 'haldor', t: S.fall, emotion: 'joy', amount: .9, look: () => P(12.5, DAIS + .3, 31.9) }, { who: 'haldor', t: S.joy, emotion: 'joy', amount: 1 }, { who: 'haldor', t: S.ka3, emotion: 'joy', amount: .9 }, { who: 'haldor', t: S.end, emotion: 'smile', amount: .7 },
  ],
  lines: LINES.map(l => ({ ...l, to: l.to ?? 'haldor', emotion: l.emotion ?? (l.who === 'kaelen' ? 'shout' : 'smile'), amount: l.who === 'kaelen' ? .9 : .85, after: l.after ?? (l.who === 'kaelen' ? 'joy' : 'smile') })) });
const FACES = { wide: [], table: ['yorick'], yo1: ['yorick'], flashBell: ['gb'], yo3: ['haldor', 'yorick'], yo4: ['yorick', 'haldor'], lounge: ['haldor'], sl1: ['slythe'], flashVil: [], sl2: ['slythe'], sl3: ['slythe', 'haldor'], bored: ['haldor'], ka1: ['kaelen'], charge: ['kaelen'], poke: ['haldor', 'kaelen'], fall: ['haldor', 'kaelen'], ka2: ['kaelen', 'haldor'], joy: ['haldor'], ka3: ['kaelen', 'haldor'], end: ['haldor'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { goldport: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light('e2Hall'); } };

// ================================================================== the lenses (the hall's own frame)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: k[4] ?? 0 })));
const HAL = (fov, from, rate = .004) => fixed(P(10.8, DAIS + 1.55, 30.9), P(15.45, DAIS + 1.45, 31.4), fov, rate, from);
const chargeKeys = []; for (let i = 0; i <= 7; i++) { const t = S.charge + i * 1.0, kx = kaelenX(t), cx = min(kx + 3.6, 8.4), cy = yRamp(cx) + 1.25;
  chargeKeys.push([t, [cx, cy, 27.2], [kx - .2, yRamp(kx) + 1.2, 31.9], 38 - 1.5 * i, -4]); }
const YEYE = P(3.4, F + 1.62, 35.3), HEYE = P(15.45, DAIS + 1.3, 31.4);      // (Yorick's and Haldor's heads, for FACIAL S3's lenses)
const CAMS = {
  wide: truck(fixed(P(-10.0, F + 3.2, 33.0), P(9.0, F + 1.5, 31.5), 56, 0, S.wide), { from: S.wide, up: .45, along: .2, pan: 0 }),      // CAM S3 `crowd`: from above the heads, a crane that keeps looking at the same faces: the war room, the table, Haldor beyond
  table: truck(fixed(P(11.5, F + 1.8, 41.0), P(5.2, F + 1.2, 36.9), 44, 0, S.table), { from: S.table, across: .25 }),      // CAM S2 `line`: a dolly of .65 m/s along the line of dishes, as the test's along the line of men                                       // the table, the cloth, the food, the tower
  yo1: fixed(P(7.4, F + 1.75, 32.4), P(3.7, F + 1.55, 35.4), 32, .004, S.yo1),                                           // ARM G7: Yorick and the tenth cake
  flashBell: fixed(P(58.3, GB + 1.8, 21.9), P(60.0, GB + 1.5, 24.0), 32, .004, S.flashBell),                              // CAMERA S12 / ARM G6: the bell lifted off its post
  yo3: s3Lens('speaks', YEYE, HEYE, { from: S.yo3, yaw: -3 * PI / 4 }),                                         // over Haldor's shoulder: Yorick and the tower, the whole of it
  yo4: s3Lens('reply', YEYE, HEYE, { from: S.yo4, yaw: -3 * PI / 4 }),      // (FACIAL S3a then S3c: over the listener's shoulder onto the one who speaks, 32 then 28 degrees off the line, fov 27, the push)
  lounge: HAL(30, S.lounge),
  sl1: fixed(P(9.8, F + 1.7, 23.6), P(14.0, F + 1.6, 20.6), 32, .004, S.sl1),                                            // ARM G11: Slythe at the hearth
  flashVil: fixed(PW(26, 6.4, 5), PW(-18, 9.5, -4), 40, .004, S.flashVil),                                               // CAMERA S12: Westmarch's roofs (clip 9's lens)
  sl2: fixed(P(10.6, F + 1.4, 23.0), P(13.4, F + 1.3, 20.0), 30, .004, S.sl2),
  sl3: fixed(P(11.0, F + 1.0, 24.5), P(12.5, F + 1.0, 19.6), 36, .004, S.sl3),
  bored: HAL(34, S.bored),
  ka1: snapZoom(fixed(P(4.0, F + 1.5, 32.3), P(-2.0, F + 1.5, 31.9), 40, .004, S.ka1), { at: E.SNAP, by: .45, frames: 2 }),   // CAMERA S11: the snap onto Kaelen in the pumpkin
  charge: fl(chargeKeys),                                                                                               // CAMERA-A S22: the lens goes with him, low and tilted, slow
  poke: fixed(P(12.6, DAIS + 1.4, 37.5), P(14.6, DAIS + 1.2, 31.9), 36, .004, S.poke),                                  // ARM G14: the poke, side-on
  fall: fixed(P(12.6, DAIS + 1.4, 37.5), P(13.4, DAIS + .8, 31.9), 40, .004, S.fall),                                    // BODY S17: the fall
  ka2: pushIn(() => ({ pos: P(10.7, DAIS + 1.05, 29.3), look: P(12.6, DAIS + .3, 31.7), fov: 40, roll: 0 }), { from: S.ka2, rate: .015 }),      // BODY S17's lens after the fall: side-on, low, 3.4 m, the whole man on the ground in the picture
  joy: HAL(22, S.joy, .006),                                                                                            // FACIAL S4 `joy`
  ka3: pushIn(() => ({ pos: P(10.7, DAIS + 1.05, 34.1), look: P(12.6, DAIS + .3, 31.7), fov: 40, roll: 0 }), { from: S.ka3, rate: .015 }),      // (the same lens from his other side)
  end: truck(fixed(P(-6.0, F + 2.6, 30.4), P(12.0, F + 1.6, 32.0), 46, 0, S.end), { from: S.end, up: .35, along: .2, pan: 0 }),      // CAM S3 `crowd`: the crane that keeps looking at the same place: the room, the pumpkin on the dais, the cake tower
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor], table: [yorick], yo1: [yorick], flashBell: [gb], yo3: [yorick], yo4: [yorick], lounge: [haldor], sl1: [slythe], flashVil: [], sl2: [slythe], sl3: [slythe], bored: [haldor], ka1: [kaelen], charge: [kaelen], poke: [haldor, kaelen], fall: [kaelen], ka2: [kaelen], joy: [haldor], ka3: [kaelen], end: [haldor] };
const CLOSE = ['yo1', 'lounge', 'sl1', 'sl2', 'sl3', 'bored', 'ka1', 'charge', 'poke', 'fall', 'ka2', 'joy', 'ka3', 'flashBell', 'flashVil'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } : { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: [...sets.lightSources, room.hearthSource], close: CLOSE.includes(sh.name), exposure: 1.05 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 3030, ...MIX, ...opts });
console.log('clip30', JSON.stringify({ F, DAIS, GB, runD: +RUN_D.toFixed(2), slow: +K_SLOW.toFixed(2), hit: +T_HIT.toFixed(2), flat: +FALL.flat.toFixed(2), cake: +cakeM.down.toFixed(2), toss: +tossM.release.toFixed(2), pick: +pickM.grab.toFixed(2), bell: +gbPick.grab.toFixed(2) }), 'windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light('e2Hall'), sets.forgetLight), directors, soundtrack, wavBase64 });
if (window.__scenery) window.__scenery.placeOfShot = () => 'qi';
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, gb, bodiesAt, headOf, room, post, pump, FALL, rtK, tauOf, kaelenX, carrotRig, papers, tenth } });
