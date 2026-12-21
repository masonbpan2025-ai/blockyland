import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import * as DR from '../../../../cineDrum.js';
import * as Camera from '../../../../cineCrowdShots.js';
import * as AB from '../../../../cineArmyBattle.js';
import { route } from '../../../../cineGait.js';
import { pushIn, truck } from '../../../../cineShots.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { createSurfacedArmy } from '../../../../cineFigureSurface.js';
import { poseFigure } from '../../../../ironFigure.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';
import { SQ, LU, HALL } from './sets.js';
import * as TL from './timeline.js';

// Clip 22, round B-28 (2026-12-14): Galen's plan seen, five cutaways under his lines, each a skill test's scene with the test's own calls (SKILL_CALLS rule 2: the names changed, not the calls). Built once here and
// shared: clip 23 calls it with its own times and only the drill and the column ({ times, only }).
//   drill  DRUMMING S5 (drummingMoves.js:23-27 the corps' row and drums, :37-38 the strikes humanized, :50 DR.drummer, :113 the lens: truck from -7.1 m, across -.3, pan .4), the host behind a block of Qi's
//          citizen-soldiers on the march (CROWD S10: CS.marching over AB.makeUnit, crowdShotsFilm.js:259-262, 6 men abreast here, clip 11's three plain templates of the Qi swordsman)
//   gate   ARM_ACTING G1 (armActingMoves.js:83-87: the wave, three swings, and its small answer; the lens :236, mirrored to the sun's side) and G7 (:111-114: give and take at a meeting point between two
//          standing 1.5 m apart, the thing in one hand then the other's; the lens :240, 4 m off the pair at chest height); the envoy walks up the highway (cineGait route) to a step short of the captain
//   hall   FACIAL_ACTING S6 (facialActingFilm.js:110-113 the emperor and the chancellor at his shoulder, :216-221 their bearing (the lean and spine only: arms at rest, README guideline 17), :306-308 the
//          pair's lens at the eyes' height pushing in 0.3 m, fov 30; 2.9 m off here, not 2.45, so Ilian's laurel stays in), in East-Hollow's wooden hall
//   march  CROWD S10 marchCrane, its high drift (crowdShotsFilm.js:348: CS.flight, three keys 1.4 s apart, high and off the road ahead of the column looking back down it), clip 11's column on Luvale's highway;
//          an azure banner and the Emperor's crimson standard in the column
//   wall   ARM_ACTING G21 (armActingMoves.js:182: three fists raised, R at +.3, R at +.5 held 12, L at +.66 held 9; the lens :245, low and 5.7 m off), behind the merlons on the gate's top between Luvale's towers
const { PI, sin, max, min } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const F_ = 1 / TL.FPS;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop'];
const bare = f => { for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && (o.parent === f.handR || o.parent === f.handL)) o.visible = false; return f; };
const ALL = ['drill', 'gate', 'hall', 'march', 'wall'];

export async function makeSeen({ sets, scene, copy, act, headOf, handOf, live, REST, times = { S: TL.S, E: TL.E, drillBeat: TL.drillBeat }, only = ALL }) {
  const { S, E, drillBeat } = times, want = g => only.includes(g);
  const { dW, luAt, eastAt } = sets;
  const LW = (x, z) => { const [wx, , wz] = luAt(x, 0, z); return { x: wx, z: wz }; };
  const none = () => Promise.resolve([]), one = (g, f) => (want(g) ? f() : Promise.resolve(null));
  // ================================================================== the people
  const [dd, envoy, cap, grd, ilian, herald, wl] = await Promise.all([
    want('drill') ? Promise.all([0, 1, 2, 3].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'drummer' + k))) : none(),
    one('gate', () => copy('qiNoble0', () => EC.qiNoble(0), 'envoy')), one('gate', () => copy('luSwordsman0', () => EC.luSwordsman(4), 'gateCaptain')),
    want('gate') ? Promise.all([0, 1].map(k => copy('luShield0', () => EC.luShield(k), 'gateGuard' + k))) : none(),
    one('hall', () => K.makeFigure('emperorIlian', { name: 'ilian' })), one('hall', () => K.makeFigure('herald', { name: 'herald' })),
    want('wall') ? Promise.all([1, 2, 3].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'wallMan' + k))) : none(),
  ]);
  const people = [...dd, envoy, cap, ...grd, ilian, herald, ...wl].filter(Boolean);
  people.forEach(bare);

  // ================================================================== the drill (DRUMMING S5)
  const SEEDS = [11, 23, 37, 53];
  const players = dd.map((fig, i) => DR.drummer(fig, { drum: sets.drums[i], strikes: drillBeat(i), seed: SEEDS[i], lift: [1.05, 1, .95, 1.08][i] }));
  const drAct = (fig, r, tt, q) => act(fig, { phase: 0, stride: 0, ...r }, tt, q);

  // ================================================================== the crowds: clip 11's plain templates (clip11.js:214-243), shields only, the bearers' banners upright in the fist
  const plainFor = (cached = new Map()) => mt => { if (!mt?.isMeshStandardMaterial || mt.transparent || mt.alphaTest || (mt.emissiveMap && !mt.userData.surfaceFloor)) return mt;
    if (!cached.has(mt)) { const mat = mt.clone(); mat.normalMap = null; mat.roughnessMap = null; if (mt.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(mt, mat); } return cached.get(mt); };
  const plain = (root, make = plainFor()) => { root.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return root; };
  const CARRY_B = [.5, .9, .13];
  const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
    b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
  const qiArmy = async (makers, n, { keep = [], prep = null, shadow = true } = {}) => {
    const templates = await Promise.all(makers), make = plainFor();
    for (const template of templates) {
      for (const k of HANDS_OFF) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
      plain(template, make);
      for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
      { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
      { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
      poseFigure(template, {}); prep?.(template);
    }
    const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['grim'] });
    for (const mesh of meshes) { mesh.frustumCulled = false; if (!shadow || mesh.geometry?.type === 'PlaneGeometry') mesh.userData.casts = false; }
    return { army: a, templates, meshes };
  };
  const crowds = want('drill') || want('march');
  const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
  const HOSTS = crowds ? [
    await qiArmy([0, 1, 3].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'tplQi' + k)), 110, { keep: ['shield'] }),
    await qiArmy([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplQiBearer')], 10, { keep: ['shield', 'banner'], prep: uprightFor(CARRY_B), shadow: false }),
    await qiArmy([withBanner('qiSwordsman0', () => EC.qiSwordsman(1), 'tplQiStandard', { crimson: true })], 4, { keep: ['shield', 'banner'], prep: uprightFor(CARRY_B), shadow: false }),
  ] : [];
  const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };                          // crowdShotsFilm.js:161
  // ---- the drill's block: 8 ranks of 6 marching across behind the drums, 8.5 m behind the row (row-local x, rightward from the lens); its head at local x 8 halfway through the shot
  const DPATH = Camera.pathOf(Array.from({ length: 41 }, (_, i) => { const p = dW(-40 + 2 * i, 8.5); return [p[0], p[2]]; }));
  const DRILL_U = AB.makeUnit({ id: 'qiDrill', side: 'ally', rows: 8, cols: 6, anchor: [0, 0], facing: [1, 0], spacing: 1.25, rowGap: 1.6, jitter: .1, seed: 63, knots: noKnots });
  const DMID = (S.dril ?? 0) + (times.drillMid ?? 1.4);
  const drillHead = t => 40 + 8 + 1.5 * (t - DMID);
  // ---- the relief column on Luvale's highway (clip11.js:249-256): 26 ranks of 4 marching west to the gate; an azure banner in each sixth rank, the Emperor's crimson standard in the second
  const ROAD = Camera.pathOf(Array.from({ length: 116 }, (_, i) => { const p = luAt(200 - 2 * i, 0, 0); return [p[0], p[2]]; }));
  const COL = AB.makeUnit({ id: 'qiRelief', side: 'ally', rows: 26, cols: 4, anchor: [0, 0], facing: [-1, 0], spacing: 1.25, rowGap: 1.6, jitter: .1, seed: 61, knots: noKnots });
  const headX = t => 62 - 1.5 * (t - (E.COL_MID ?? 0));
  const rcOf = (key, cols) => { const n = +key.split(':')[1]; return [Math.floor(n / cols), n % cols]; };
  const isStd = key => { const [r, c] = rcOf(key, 4); return r === 1 && c === 2; };
  const isBearer = key => { const [r, c] = rcOf(key, 4); return !isStd(key) && r % 6 === 1 && c === (r % 12 === 1 ? 1 : 2); };
  const isBearerD = key => { const [r, c] = rcOf(key, 6); return r === 1 && (c === 1 || c === 4); };
  function crowdAt(group, t) {
    if (!HOSTS.length) return;
    let foot = [], bear = [], std = [];
    if (group === 'drill') { const all = Camera.marching(DPATH, DRILL_U, drillHead(t), t, { y: SQ, speed: 1.5, t0: -4 }).map(f => ({ ...f, y: SQ, expr: 'grim' })); foot = all.filter(f => !isBearerD(f.key)); bear = all.filter(f => isBearerD(f.key)); }
    else if (group === 'march') { const all = Camera.marching(ROAD, COL, 200 - headX(t), t, { y: LU, speed: 1.5, t0: -4 }).map(f => ({ ...f, y: LU, expr: 'grim' })); foot = all.filter(f => !isBearer(f.key) && !isStd(f.key)); bear = all.filter(f => isBearer(f.key)); std = all.filter(f => isStd(f.key)); }
    const up = (f, j) => ({ ...f, armR: CARRY_B[0] + .028 * sin(t * 1.3 + j), elbowR: CARRY_B[1], armRz: CARRY_B[2] });
    [foot, bear.map(up), std.map(up)].forEach((list, k) => { HOSTS[k].army.draw(list); for (const mh of HOSTS[k].meshes) { mh.visible = list.length > 0; mh.castShadow = list.length > 0 && mh.userData.casts !== false; } });
  }
  const colMark = new T.Object3D(); scene.add(colMark);

  // ================================================================== the gate (ARM_ACTING G1 and G7)
  let gateAt = () => {}, mGive = null, mTake = null, mWave = null, mAns = null;
  if (want('gate')) {
    const CAPT = LW(-13.2, .4), CAP_YAW = -PI / 2 - .25;                              // Luvale's gate captain, outside the gate, facing east (cheated to the sun's side, the lenses' side)
    const GRD = [LW(-15.6, -2.3), LW(-15.6, 3.3)];                                    // two guards in the gateway, at rest
    const ENV0 = LW(-7.4, .6), ENV1 = LW(-11.7, .5), ENV_YAW = PI / 2 + .3;          // the envoy: up the highway from the east, to a step short of the captain
    const wE = route([[0, ENV0.x, ENV0.z, { yaw: PI / 2 }], [E.WALK0, ENV0.x, ENV0.z, { yaw: PI / 2 }], [E.ARRIVE, ENV1.x, ENV1.z], [E.ARRIVE + .4, ENV1.x, ENV1.z, { yaw: ENV_YAW }], [999, ENV1.x, ENV1.z, { yaw: ENV_YAW }]], { leg: envoy });
    const pE = G.perform(envoy), pC = G.perform(cap);
    const CARRY = [.02, -.5, .5];
    // (B-33, rule 0b, 2026-12-15: the gift is no longer in his fist from the first frame. It is tucked in his belt at his left hip, a thing stowed on the body (as the sheaths are), and his left hand
    //  takes it out with G.pickUp (ARM_ACTING G6, armActingMoves.js:116) as he comes up to the captain, carries it and gives it (G7's give, as before). INVENTIONS I22-7)
    const hipAt = () => G.spot(envoy, 'belt', { side: 'L' });
    const gPk = G.pickUp(envoy, { side: 'L', at: hipAt, carry: CARRY, lean: .03, reach: 10, wait: 3 });
    const mPk = pE.add(E.GIVE - gPk.marks.carried * F_, gPk);
    const eyesAt = (p, h = 1.78) => V(p.x, LU + h, p.z);
    mWave = pC.add(E.WAVE, G.wave(cap, { side: 'R', to: eyesAt(LW(-8.6, .6)), swings: 3 }));
    mAns = pE.add(E.ANSWER, G.wave(envoy, { side: 'R', to: eyesAt(CAPT), swings: 2, high: 0 }));
    const MEET = V((CAPT.x + ENV1.x) / 2, LU + 1.26, (CAPT.z + ENV1.z) / 2 + .1);
    mGive = pE.add(E.GIVE, G.give(envoy, { side: 'L', to: MEET, turn: .2, lean: .03, look: () => G.spot(cap, 'nose', { by: envoy }), lookAmt: .6, from: { arm: CARRY } }));
    mTake = pC.add(mGive.taken - 16 * F_, G.take(cap, { side: 'R', at: MEET, off: [-.15, 0, .03], turn: -.2, lean: .03, carry: CARRY }));
    const idleOf = { envoy: live(91, REST, .015), cap: live(92, REST, .015), g0: live(93, REST, .01), g1: live(94, REST, .01) };
    const LIFT = V(0, .07, 0);                                                          // (the ingot stands out of the top of the fist, not hidden in it)
    gateAt = t => {
      const w = wE(t), wC = { x: CAPT.x, z: CAPT.z, yaw: CAP_YAW };
      act(envoy, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: LU }, t, pE.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idleOf.envoy(t), y: LU }));
      act(cap, { ...wC, y: LU }, t, pC.pose(t, wC, { ...idleOf.cap(t), y: LU }));
      GRD.forEach((g, i) => act(grd[i], { x: g.x, z: g.z, yaw: -PI / 2, y: LU }, t, { ...idleOf['g' + i](t), y: LU }));
      // the gift: in his left fist, then the captain's right (the bread's way, armActingMoves.js:202-204: from one hand to the other over 4 frames at `taken`)
      const k = sm(mGive.taken - 1 * F_, mGive.taken + 3 * F_, t), g = sets.gift; g.visible = true;
      const a0 = ((envoy.rotation.y + PI) % PI + PI) % PI - PI / 2;                       // (at his hip it lies along his side; in the fist it stands square, as before: turned over 6 frames from the grab)
      if (t < mPk.grab) { g.position.copy(hipAt()).add(LIFT); g.rotation.set(0, a0, 0); return; }
      g.position.copy(handOf(envoy, 'L')).lerp(handOf(cap, 'R'), k).add(LIFT); g.rotation.set(0, a0 * (1 - sm(mPk.grab, mPk.grab + 6 * F_, t)), 0);
    };
  }

  // ================================================================== the hall (FACIAL_ACTING S6)
  const ILP = { x: 67.9, z: -36.4, yaw: PI + .14 }, HEP = { x: 68.85, z: -36.6, yaw: PI - .62 }, FH = HALL.floor;
  let hallAt = () => {};
  if (want('hall')) {
    const toW = p => { const [x, , z] = eastAt(p.x, 0, p.z); return { x, z, yaw: p.yaw }; };
    const wIl = toW(ILP), wHe = toW(HEP);
    const BEAR = { ilian: A.addPose(REST, { lean: -.05, spine: -.04 }), herald: A.addPose(REST, { lean: .07, spine: .05 }) };   // facialActingFilm.js:220-221, the body's share
    const idleH = { ilian: live(95, BEAR.ilian, .01), herald: live(96, BEAR.herald, .012) };
    hallAt = t => { act(ilian, { ...wIl, y: FH }, t, { ...idleH.ilian(t), y: FH }); act(herald, { ...wHe, y: FH }, t, { ...idleH.herald(t), y: FH }); };
  }

  // ================================================================== the rescued wall (ARM_ACTING G21): behind the merlons (the outer half of the gate's top, x -16..-15, a merlon every other metre)
  let wallAt = () => {}, mCheer = [];
  if (want('wall')) {
    const WM = [[-16.45, 1.4, -.06], [-16.5, 2.7, 0], [-16.45, 4.0, .06]].map(([x, z, dy]) => ({ ...LW(x, z), yaw: -PI / 2 + dy }));
    const pW = wl.map(f => G.perform(f));
    // (the test's three, left to right from its lens: bram R at +.3, ilsa R at +.5 held 12, tam L at +.66 held 9; here wl[2] is bram's place, wl[1] ilsa's, wl[0] tam's)
    mCheer = [pW[0].add(E.CHEER + .36, G.cheer(wl[0], { side: 'L', hold: 9 })), pW[1].add(E.CHEER + .2, G.cheer(wl[1], { side: 'R', hold: 12 })), pW[2].add(E.CHEER, G.cheer(wl[2], { side: 'R' }))];
    const idleW = wl.map((f, i) => live(97 + i, REST, .02));
    wallAt = t => { wl.forEach((f, i) => act(f, { ...WM[i], y: 13 }, t, pW[i].pose(t, WM[i], { ...idleW[i](t), y: 13 }))); };
  }

  // ================================================================== everyone, each frame (each where his own place puts him: the lens of one place never sees another)
  function all(t, group) {
    for (const p of players) p.play(t, drAct);
    gateAt(t); hallAt(t); wallAt(t);
    crowdAt(group, t);
    const [cx, , cz] = luAt(headX(t), LU + 1, 0); colMark.position.set(cx, LU + 1, cz);
    for (const f of people) f.updateMatrixWorld(true);
  }

  // ================================================================== the lenses
  const c = (pos, look, fov) => () => ({ pos: V(...pos), look: V(...look), fov, roll: 0 });
  const dP = (x, y, z) => { const p = dW(x, z); return [p[0], SQ + y, p[2]]; };
  const lP = (x, y, z) => luAt(x, y, z), hP = (x, y, z) => eastAt(x, y, z);
  const heads = fs => fs.map(headOf);
  const cams = {}, subj = {}, faces = {};
  if (want('drill')) {
    // drill: drummingMoves.js:113, the corps before the host (row-local, turned onto the square)
    const drillCam = truck(c(dP(.9, 1.15, -7.1), dP(.1, 1.6, 1), 42), { from: S.dril, across: -.3, pan: .4 });
    cams.dril = (t, k) => Camera.fewSharp(drillCam(t, k), heads(dd), { behind: 6 }); subj.dril = dd; faces.dril = dd.map(f => f.name);
  }
  if (want('gate')) {
    // wave: armActingMoves.js:236 (from 8.4 m beyond the answerer and 4.4 m to the side, fov 24, a slow push), mirrored to the sun's side
    // (B-34 parity: the waver was small; fov 24 -> 19 brings him up, the test's lens otherwise)
    const waveCam = pushIn(c(lP(-4.8, LU + 1.75, 4.8), lP(-12.7, LU + 1.2, .25), 19), { from: S.wave, rate: .015, arc: -.6 });
    // gift: armActingMoves.js:240 (4 m off the pair's middle at chest height, fov 32)
    // (B-34 parity: the captain's face was turned away; the lens swings 35 degrees round the meeting point toward the envoy's side, so the receiver's face and the handover face the lens as in G7)
    const swing = (cam, deg) => (t, k) => { const o = cam(t, k), off = o.pos.clone().sub(o.look), r = new T.Vector3().crossVectors(off.clone().negate().setY(0).normalize(), new T.Vector3(0, 1, 0)), h = Math.hypot(off.x, off.z), a = deg * Math.PI / 180;
      const fw = new T.Vector3(off.x, 0, off.z).normalize(); return { ...o, pos: o.look.clone().add(fw.multiplyScalar(h * Math.cos(a))).addScaledVector(r, h * Math.sin(a)).setY(o.pos.y) }; };
    const giftCam = swing(pushIn(c(lP(-12.75, LU + 1.38, 4.45), lP(-12.45, LU + 1.3, .45), 32), { from: S.gift, rate: .025, arc: 1 }), 35);
    cams.wave = (t, k) => Camera.fewSharp(waveCam(t, k), [headOf(cap), headOf(envoy)], { behind: 3 });
    cams.gift = (t, k) => Camera.fewSharp(giftCam(t, k), [headOf(cap), headOf(envoy), sets.gift.position.clone()], { behind: 3 });
    subj.wave = subj.gift = [cap, envoy]; faces.wave = faces.gift = ['gateCaptain', 'envoy', 'gateGuard0', 'gateGuard1'];
  }
  if (want('hall')) {
    // emp: facialActingFilm.js:306-308, the pair's two-shot (2.9 m off, pushing in 0.3 m)
    const cx = (ILP.x + HEP.x) / 2, cz = max(ILP.z, HEP.z), EMP_LEN = 2.4;   // (B-33: emp is no longer before hr1; its push is over its own 2.4 s)
    const empCam = t => { const k = min(1, max(0, (t - S.emp) / EMP_LEN)); return { pos: V(...hP(cx + .04 * k, FH + 1.76, cz + 2.9 - .3 * k)), look: V(...hP(cx, FH + 1.79, cz - .15)), fov: 30, roll: 0 }; };
    cams.emp = t => Camera.fewSharp(empCam(t), [headOf(ilian), headOf(herald)], { behind: 2 }); subj.emp = [ilian, herald]; faces.emp = ['ilian', 'herald'];
  }
  if (want('march')) {
    // col: crowdShotsFilm.js:348, the crane's high drift (the test's road along +z turned onto the highway going west: ahead of the column, 26 m up, 44 m off the road on the sun's side)
    const H0 = headX(S.col);
    const colFly = Camera.flight([
      { t: S.col, pos: lP(H0 - 50, LU + 26, 44), look: lP(H0 + 30, LU + 5, -3), fov: 34, roll: 0 },
      { t: S.col + 1.4, pos: lP(H0 - 43, LU + 24.5, 39), look: lP(H0 + 24, LU + 4.5, -2), fov: 34, roll: 0 },
      { t: S.col + 2.8, pos: lP(H0 - 36, LU + 22.5, 33), look: lP(H0 + 17, LU + 4, -1), fov: 34, roll: 0 }]);
    cams.col = t => { const f = colFly(t), pos = f.pos.isVector3 ? f.pos : V(...f.pos), look = f.look.isVector3 ? f.look : V(...f.look); return Camera.deepLens({ ...f, pos, look }, pos.distanceTo(look), 9); };
    subj.col = [colMark]; faces.col = [];
  }
  if (want('wall')) {
    // wall: armActingMoves.js:245, low before the three and looking up (their line turned to face the highway), 5.7 m off
    const wallCam = pushIn(c(lP(-10.75, 13.9, 3.15), lP(-16.35, 14.7, 2.7), 38), { from: S.wall, rate: .025, arc: -1 });
    cams.wall = (t, k) => Camera.fewSharp(wallCam(t, k), heads(wl), { behind: 4 }); subj.wall = wl; faces.wall = wl.map(f => f.name);
  }
  // ================================================================== faces (faceScript beats: the drummers set, the captain's welcome and the envoy's smile, the emperor's chin up and the wary counsellor, the wall's joy)
  const toCap = () => headOf(cap), toEnv = () => headOf(envoy), toIl = () => headOf(ilian), toGift = () => sets.gift.position.clone();
  const beats = [
    ...dd.map((f, i) => ({ who: f.name, t: 0, emotion: 'resolve', amount: .55 + .05 * i })),
    ...(want('gate') ? [
      { who: 'gateCaptain', t: 0, emotion: 'calm', amount: .5, look: toEnv }, { who: 'gateCaptain', t: E.WAVE + .1, emotion: 'smile', amount: .6, look: toEnv }, { who: 'gateCaptain', t: mGive.out - .2, emotion: 'joy', amount: .45, look: toGift },
      { who: 'gateCaptain', t: mGive.taken + .3, emotion: 'smile', amount: .65, look: toEnv },
      { who: 'envoy', t: 0, emotion: 'calm', amount: .5, look: toCap }, { who: 'envoy', t: E.ANSWER, emotion: 'smile', amount: .6, look: toCap }, { who: 'envoy', t: mGive.taken + .2, emotion: 'smile', amount: .7, look: toCap },
      { who: 'gateGuard0', t: 0, emotion: 'calm', amount: .4, look: toEnv }, { who: 'gateGuard1', t: 0, emotion: 'listening', amount: .4, look: toEnv }] : []),
    ...(want('hall') ? [{ who: 'ilian', t: 0, emotion: 'resolve', amount: .35 }, { who: 'ilian', t: S.emp + .9, emotion: 'resolve', amount: .5 },
      { who: 'herald', t: 0, emotion: 'doubt', amount: .45, look: toIl }, { who: 'herald', t: S.emp + 1.2, emotion: 'doubt', amount: .6, look: toIl }] : []),
    ...wl.map(f => ({ who: f.name, t: 0, emotion: 'joy', amount: .5 })),
    ...wl.map((f, i) => ({ who: f.name, t: mCheer[i].up - .15, emotion: 'shout', amount: .75 + .08 * i, blink: false })),
  ];
  const actors = Object.fromEntries(people.map(f => [f.name, f]));
  const near = { dril: .3, wave: .3, gift: .3, emp: .2, col: .5, wall: .3 };
  return { people, actors, beats, faces, cams, subj, all, players, marks: { mWave, mAns, mGive, mTake, mCheer }, near, kit: { headX, drillHead, dP, lP, heads, dd, colMark, LU } };
}
