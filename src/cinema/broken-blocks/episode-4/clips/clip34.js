import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import { circlet } from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as DR from '../../../cineDrum.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { strip, KIT_PROPS } from './copperHall.js';
import { bannerGroup } from './redwater/props.js';
import { makeEarthWorld, makeEnvoy, makeTray, makeRedBow, bowQuat, lateLook, groundY, EM, EW, F } from './earthmound.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip34/timeline.js';
import { MIX, makeSound } from './clip34/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 34 (V.1b, Earthmound, 632 BC: the red bow raised, "Hail the Leader of all Lords", the great drum), the speed process, 2026-12-20, on earthmound.js, from clip 33's last marks. Caspian rises from his knee, turns to the host and raises the
// red bow on a straight arm into the golden sun (BODY S7, the lens CAM S4 `hero` from below); below him Xavier beats his sword on his board and the thunder of swords on boards rolls from man to man round the plaza, no two together (episode 2
// clip 26 `sh`: the sword kit, the blade's middle on the board's face; the copies far and soft); the realms' cheer; Hugh steps up to the great war-drum and strikes it once for each oath (DRUM S14: cineDrum.drummer, the mallet in his fist);
// at the first stroke the lords bow their heads, hands together (ARM G20, cineGesture.pray's keys, no two together), at the last they draw and lift their swords to the sky (BODY S7: S.armed, blade up) and hold.
const sets = await makeEarthWorld();
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...EM(x, F + h, z));
const [OX, OZ] = EW(0, 0);
const gy = (x, z) => groundY(x - OX, z - OZ);
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const lerp = (a, b, u) => a + (b - a) * u;
const hsh = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 1.3) * 43758.5453; return x - Math.floor(x); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;
const W = (x, z) => EW(x, z);
const wp = (t, x, z, o) => [t, ...W(x, z), ...(o ? [o] : [])];

// ================================================================== the cast
const mk = async (id, name) => strip(await K.makeFigure(id, { name }), KIT_PROPS);
const sword = async f => { const sw = await createMinecraftSword(f.handR, 'iron_sword', { hand: 'R' }); f.props ??= {}; f.props.sword = sw; return sw; };
const kitted = async (id, name) => { const f = await mk(id, name); await sword(f); f.props.shield = createMinecraftShield(f.handL); return f; };
const LORD_ID = [['magnus', 'magnus'], ['qiPrince0', 'qi'], ['lucian', 'lucian'], ['corin', 'corin'], ['milo', 'milo'], ['westmarchDuke', 'west'], ['cairnholdDuke', 'cairn']];
const [magnus, qi, lucian, corin, milo, west, cairn] = await Promise.all(LORD_ID.map(([id, n]) => mk(id, n)));
const [ilian, caspian, hugh] = await Promise.all([['emperorIlian', 'ilian'], ['caspian', 'caspian'], ['hugh', 'hugh']].map(([id, n]) => mk(id, n)));
const servant = strip(await makeEnvoy('servant'), KIT_PROPS);
circlet(qi, { colour: '#e0b040', gem: null, seed: 211 });
const LORD = { magnus, qi, lucian, corin, milo, west, cairn };
for (const n of Object.keys(LORD)) await sword(LORD[n]);                               // drawn at the last stroke (hidden till then)
const xavier = await kitted('xavier', 'xavier');
const NEAR_ID = ['jinRider0', 'qiSwordsman0', 'sorrelSoldier0', 'jinRider0'];
const near = []; for (let i = 0; i < NEAR_ID.length; i++) near.push(await kitted(NEAR_ID[i], 'sol' + i));
// the host's copies (far, soft): the guards of clip 33 and flank men on the upper plaza
const GUARD_IDS = ['qiSwordsman0', 'sorrelSoldier0'];
const COPY_AT = [];
for (const side of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) COPY_AT.push([side * (10.5 + 2.4 * c + .4 * (r % 2)), 17.0 + 2.3 * r + .15 * ((c * 3) % 2), NORTH]);
for (const side of [-1, 1]) for (let c = 0; c < 4; c++) COPY_AT.push([side * (13 + 2.5 * c), -3.4 + .5 * (c % 2), SOUTH]);
const copies = []; for (let i = 0; i < COPY_AT.length; i++) copies.push(await kitted(GUARD_IDS[i % 2], 'copy' + i));
for (const f of [caspian, ilian, qi, lucian, west, cairn, servant, magnus]) K.robeWalking(f);
const BEATERS = [xavier, ...near, ...copies];
const cast = [magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian, servant, hugh, ...BEATERS];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip34', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Earthmound', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.hero + 2.4, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== props: the red bow (the archery kit's), the tray, banners, the great drum
const bow = makeRedBow(); scene.add(bow);
const TRAY = await makeTray(stage); scene.add(TRAY.group);
const banners = [];
for (const [x, z, a, b] of [[-7.5, 9.0, 0x9a2a22, 0xd8b040], [7.5, 9.0, 0x9a2a22, 0xd8b040], [-13, 1.0, 0x2a5a9a, 0xe0d8c0], [14, 6.5, 0x7a2a6a, 0xe0d8c0], [-20, 12.0, 0x2a7a4a, 0xe0d8c0], [19, 8.5, 0xc08a2a, 0xf0ead0], [-8.5, 29.5, 0x9a2a22, 0xd8b040], [8.5, 29.5, 0x9a2a22, 0xd8b040], [-22, 28, 0x2a5a9a, 0xe0d8c0], [22, 28, 0x2a7a4a, 0xe0d8c0]]) {
  const b2 = bannerGroup(a, b, 1); b2.userData.cloth = b2.children[3]; b2.position.set(...EM(x, groundY(x, z) + .8, z)); b2.rotation.y = .3 * Math.sin(x * 3.1 + z); scene.add(b2); banners.push(b2);
}
const DRUM_AT = [-10.8, 5.0], [DWX, DWZ] = W(...DRUM_AT);
const drum = DR.makeDrum({ name: 'great war-drum', radius: .8, height: .74, head: 1.02, sides: 16, tilt: .12, seed: 34 });
drum.position.set(DWX, gy(DWX, DWZ), DWZ); drum.rotation.y = 0; scene.add(drum); drum.updateWorldMatrix(true, true);

const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR']) delete q[k]; return q; };
const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: w.y }, { ...q, y: w.y }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: w.y }, t, { ...r.q, y: w.y }); };
const mixKey = (a, b, w) => (a === undefined ? b : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? v, w)) : lerp(a, b, w));

// ================================================================== the swords on the boards (episode 2's clip 26 `sh`, frSeat/boardFace/frStrike: the blade's middle on the board's face)
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const boxOf = o => { o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), b = new T.Box3(); o.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); }); return b; };
function frSeat(f) {
  const sw = f.props.sword; sw.quaternion.identity(); sw.userData.restQ = new T.Quaternion();
  if (f.props.tip) return;
  const tip = new T.Object3D(); tip.name = 'tip'; tip.position.y = boxOf(sw).max.y; sw.add(tip); f.props.weapon = sw; f.props.tip = tip;
}
function boardFace(f) { const sh = f.props.shield, bb = boxOf(sh), c = bb.getCenter(V3()), q = sh.getWorldQuaternion(new T.Quaternion()), ex = V3(1, 0, 0).applyQuaternion(q), rt = V3(1, 0, 0).applyQuaternion(f.getWorldQuaternion(new T.Quaternion()));
  return { face: sh.localToWorld(V3(c.x, bb.min.y, c.z)), n: V3(0, -1, 0).applyQuaternion(q), rb: ex.multiplyScalar(Math.sign(ex.dot(rt)) || 1), up: V3(0, 0, -1).applyQuaternion(q), size: bb.getSize(V3()) }; }
const bladeMid = f => f.props.weapon.localToWorld(V3(0, f.props.tip.position.y * .6, 0));
const boardIn = (f, base, extend) => SW.aimBoard(f, { ...base, ...A.reach(f, base, { side: 'L', toward: [-.12, -.45, .7], extend, blade: null }) }, { normal: [0, .1, 1] });
function frStrike(f, braced) {
  const O = { x: 0, z: 0, yaw: 0, y: 0 }, show = q => { const r = A.resolve(f, O, { ...q, ...O, twoHand: 0 }); f.poseFn(f, { ...r, ...r.q, keepIn: true }); f.updateMatrixWorld(true); }, mkv = v => [v.x, v.y, -v.z];
  let best = null;
  for (const [extL, lean] of [[.54, 0], [.48, 0], [.48, .06], [.42, .06], [.42, .12], [.38, .12]]) {
    const body = boardIn(f, { ...braced, lean: (braced.lean ?? 0) + lean }, extL); show(body);
    const B = boardFace(f), m = B.face.clone().addScaledVector(B.n, .012).addScaledVector(B.rb, B.size.x * .12).addScaledVector(B.up, B.size.z * .08);
    const d = B.rb.clone().negate().addScaledVector(B.up, -.3).normalize(), flat = d.clone().cross(B.n).normalize(), sho = f.armR.getWorldPosition(V3()), Lr = A.armLength(f);
    const Pp = m.clone().addScaledVector(d, -bladeMid(f).distanceTo(f.props.weapon.getWorldPosition(V3())));
    let pose = body, miss = 9;
    for (let i = 0; i < 4 && miss > .005; i++) { const v = Pp.clone().sub(sho); pose = SW.armed(f, body, { toward: mkv(v), extend: Math.min(1, v.length() / Lr), blade: mkv(d), flat: mkv(flat) }); show(pose); const e = m.clone().sub(bladeMid(f)); miss = e.length(); Pp.add(e); }
    if (!best || miss < best.miss) best = { pose, miss, lean, extL };
    if (miss < .015) break;
  }
  return best;
}
const beatKit = BEATERS.map((f, k) => {
  frSeat(f);
  const kit = SW.swordKit(f, { hand: 'R', shield: true }), braced0 = kit.takes.braced, braced = boardIn(f, braced0, .54);
  const high = SW.armed(f, braced, { toward: [.55, .62, -.15], extend: .58, blade: [.1, .8, -.6], flat: [1, 0, 0] });
  const strike = frStrike(f, braced);
  return { f, k, braced, high, onBoard: strike.pose, miss: strike.miss };
});
// where each stands: Xavier and four of the front below the steps (full figures), the copies on the lower terrace and the flanks
const NEAR_AT = [[-.9, 15.6, 0], [-3.4, 15.9, .1], [1.6, 15.5, -.1], [3.7, 15.9, -.12], [-2.2, 17.5, .05]];
const SPOT = BEATERS.map((f, i) => (i < 5 ? NEAR_AT[i] : COPY_AT[i - 5]));
const SPOT_W = SPOT.map(([x, z, yaw]) => { const [wx, wz] = W(x, z); return { x: wx, z: wz, yaw: yaw ?? NORTH, y: gy(wx, wz) }; });
// the strikes of each man: Xavier first, the blows roll outward from him, every man's own period; no two together (the offsets are theirs)
const XAV_W = SPOT_W[0];
const beatList = SPOT_W.map((p, i) => {
  const out = [], d = Math.hypot(p.x - XAV_W.x, p.z - XAV_W.z), t0 = i === 0 ? E.BEAT0 : E.BEAT0 + .25 + d * .075 + .35 * hsh(i, 3), per = .64 + .16 * hsh(i, 5), tEnd = E.BEAT1 - 1.3 * hsh(i, 7);
  for (let t = t0, n = 0; t < tEnd; n++) { out.push(t); t += per * (.88 + .24 * hsh(i, 20 + n)); }
  return out;
});
const beatAct = beatKit.map((m, i) => A.act(m.f, { base: A.idle(140 + i, { base: m.braced, kinds: ['glance'], energy: .3 }), beats: beatList[i].map(b => ({ name: 'on the board', at: b, wind: m.high, hit: m.onBoard, anticipation: 7, top: 1, strike: 2, hold: 2, settle: 5, over: 0, then: m.high })) }));
function poseBeaters(t) { beatKit.forEach((m, i) => { const p = SPOT_W[i], r = A.resolve(m.f, p, beatAct[i](t)); act(m.f, { x: r.x, z: r.z, yaw: r.yaw, phase: 0, stride: 0, y: p.y }, t, { ...r.q, y: p.y }); }); }

// ================================================================== the lords: they turn to the host, pray, then lift their swords
const SLOT = { magnus: [-8.0, 3.0], qi: [-5.8, 3.0], lucian: [-3.6, 3.0], corin: [-1.95, 3.55], milo: [2.0, 3.0], west: [4.2, 3.0], cairn: [6.4, 3.0] };
const OFF_P = { magnus: .15, qi: .5, lucian: 0, corin: .3, milo: .62, west: .1, cairn: .4 };      // the bow of each head, his own moment after the first stroke
const OFF_U = { magnus: .2, qi: 0, lucian: .42, corin: .1, milo: .3, west: .52, cairn: .16 };      // the blade of each, after the last
const TURN_AT = { magnus: .2, qi: .5, lucian: .3, corin: .7, milo: .4, west: .6, cairn: .9 };
const LROUTE = {}; for (const n of Object.keys(LORD)) { const [sx, sz] = SLOT[n]; LROUTE[n] = route([wp(-1, sx, sz, { yaw: NORTH }), wp(TURN_AT[n], sx, sz, { yaw: NORTH }), wp(TURN_AT[n] + .9, sx, sz, { yaw: SOUTH }), wp(END + 30, sx, sz, { yaw: SOUTH })], { leg: LORD[n], accel: .3, turnTime: .5 }); }
const lordIdle = { magnus: live(611, A.addPose(REST, { lean: .0 }), .03), qi: live(612, REST, .045, ['glance', 'adjust']), lucian: live(613, REST, .04), corin: live(614, REST, .03), milo: live(615, REST, .03), west: live(616, REST, .035), cairn: live(617, A.addPose(REST, { lean: .04, spine: .03 }), .05, ['glance', 'adjust']) };
// ARM G20: cineGesture.pray's own keys (hands pressed flat before the breastbone, the head bows after they meet); here the right hand holds the prayer until the last stroke, the left parts and goes home
function prayHeld(fig, { hold, bow: bw = .3, up }) {
  const D = G.armDims(fig), MEET = 13, HEADUP = MEET + 8 + hold, PART = HEADUP + 7, hand = { palm: 'in', fingers: [0, 1, .12] }, r = D.fist + .004;
  const arm = side => {
    const d = side === 'L' ? 1.5 : 0, tgt = { spot: 'sternum', side, off: [r, .02, .1], gap: 0 }, pole = [.8, -.6, .12];
    const k = [{ f: 0, rest: true }, { f: MEET + d, ...tgt, elbow: pole, hand, ease: 'inout', via: [.16, -.52, .56], drag: .5 }, { f: MEET + 6 + d, ...tgt, off: [r, .045, .09], elbow: pole, hand, ease: 'soft', bow: 0, drag: 0 }, { f: PART + d, ...tgt, off: [r, .045, .09], elbow: pole, hand, drag: 0 }];
    if (side === 'L') k.push({ f: PART + 7 + d, arm: [.1, -.5, .52], elbow: 'down', ease: 'soft', bow: 0 }, { f: PART + 29 + d, rest: true, ease: 'inout', bow: .04, poleLead: 2 }); else k.push({ f: PART + 18, world: up, ease: 'inout', hand: { palm: 'fwd' } }, { f: PART + 2400, world: up, hand: { palm: 'fwd' } });
    return k;
  };
  const down = { headPitch: -bw, spine: .08, lean: .03, shrugL: -.02, shrugR: -.02 };
  const body = [{ f: 0, v: {} }, { f: MEET, v: { headPitch: -.06, spine: .02 }, ease: 'inout' }, { f: MEET + 8, v: down, ease: 'inout' }, { f: HEADUP - 7, v: down }, { f: HEADUP, v: { headPitch: -.1, spine: .0, lean: -.03 }, ease: 'inout' }, { f: PART + 40, v: { headPitch: -.2, lean: -.05, spine: -.04 }, ease: 'inout' }];
  return { R: arm('R'), L: arm('L'), body, marks: { met: MEET + 1.5, parted: PART + 7 }, frames: PART + 2400 };
}
const PL = {}; for (const n of Object.keys(LORD)) PL[n] = G.perform(LORD[n]);
const UPW = {}; for (const n of Object.keys(LORD)) { const f = LORD[n], [sx, sz] = SLOT[n], [wx, wz] = W(sx, sz), y = gy(wx, wz); act(f, { x: wx, z: wz, yaw: SOUTH, y }, 0, { ...REST, y }); f.updateMatrixWorld(true); UPW[n] = f.armR.getWorldPosition(V(0, 0, 0)).add(V(-.04, A.armLength(f) * .98, .1)); }
for (const n of Object.keys(LORD)) { const Tp = E.STROKES[0] + OFF_P[n], Tu = E.STROKES[4] + OFF_U[n]; PL[n].add(Tp, prayHeld(LORD[n], { hold: Math.round((Tu - Tp) * FPS) - 28, bow: .26 + .08 * hsh(n.length, 4), up: UPW[n] })); }
// the sword at the sky (BODY S7, ep3 clip 23's upOf): the arm straight up, the blade up the arm's line
const UPK = {}; Object.keys(LORD).forEach((n, i) => { const f = LORD[n]; frSeat(f); const s = SW.armed(f, A.POSES.restStand, { toward: [.06 + .03 * (i % 3), 1, .1 + .03 * (i % 2)], extend: .98, blade: [0, 1, 0], side: 'R' }); UPK[n] = Object.fromEntries(['armR', 'elbowR', 'wristR'].filter(k => s[k] !== undefined).map(k => [k, s[k]])); });
function poseLord(n, t) {
  const f = LORD[n], w = LROUTE[n](t), y = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
  const q = PL[n].pose(t, ww, { ...lordIdle[n](t), y }), Tu = E.STROKES[4] + OFF_U[n], up = smooth(Tu, Tu + .7, t);
  const wv = smooth(Tu + .1, Tu + .6, t); if (wv > 0 && UPK[n].wristR) q.wristR = mixKey(q.wristR, UPK[n].wristR, wv);        // the blade up the arm's line (the wrist of S.armed's straight-up arm)
  const sw = f.props.sword; sw.visible = t >= Tu - .05; sw.scale.setScalar(.35 + .65 * smooth(Tu - .05, Tu + .35, t));
  act(f, ww, t, q); f.updateMatrixWorld(true);
}

// ================================================================== Ilian, the servant, Caspian
const IL = { x: W(.1, 8.55)[0], z: W(.1, 8.55)[1] }, SV = { x: W(-.95, 8.1)[0], z: W(-.95, 8.1)[1] };
const SV_YAW = Math.atan2(-(.1 + .95), -(8.55 - 8.1));
const idle = { ilian: live(618, REST, .03), caspian: live(619, REST, .03), servant: live(620, REST, .025), hugh: live(621, REST, .03) };
function poseServant(t) {
  const y = gy(SV.x, SV.z), ww = { x: SV.x, z: SV.z, yaw: SV_YAW, y }, base = noArms(idle.servant(t));
  servant.updateMatrixWorld(true); const h = K.trayBefore(servant, TRAY, { drop: .385, fwd: .5 }); TRAY.update(t); act(servant, ww, t, { ...base, ...h.ik, y });
}
const pI = G.perform(ilian);
function poseIlian(t) { const y = gy(IL.x, IL.z), ww = { x: IL.x, z: IL.z, yaw: SOUTH, y }; act(ilian, ww, t, pI.pose(t, ww, { ...idle.ilian(t), y })); ilian.updateMatrixWorld(true); }
const CX = W(.2, 10.35);
const CAS = route([wp(-1, .2, 10.35, { yaw: NORTH }), wp(E.TURN, .2, 10.35, { yaw: NORTH }), wp(E.TURNED, .2, 10.35, { yaw: SOUTH }), wp(END + 30, .2, 10.35, { yaw: SOUTH })], { leg: caspian, accel: .3, turnTime: .6 });
const UPRIGHT = { lean: -.24, spine: -.1, twist: 0, tilt: 0, headPitch: .3, headYaw: 0, headRoll: 0, armL: [-.95, .12], elbowL: -.6, armR: [-.55, .2], elbowR: -1.1, wristR: [1.9, 0, 0] };
const KNEEL = A.addPose(A.posesFor(caspian).kneelBeside, UPRIGHT);
const kneelK = t => 1 - smooth(E.KNEEL0, E.STAND, t);
const pC = G.perform(caspian);
// BODY S7: the arm straight up, the fist where it stops; his shoulder read where he stands facing the host
let UPP = null;
{ const y = gy(CX[0], CX[1]); act(caspian, { x: CX[0], z: CX[1], yaw: SOUTH, y }, 0, { ...REST, y }); caspian.updateMatrixWorld(true); UPP = caspian.armR.getWorldPosition(V(0, 0, 0)).add(V(-.05, A.armLength(caspian) * 1.1, .1)); }
const HAND = { palm: 'fwd' };
const RF = Math.round(E.RAISE * FPS);
pC.add(0, { R: [{ f: 0, arm: CARRY }, { f: RF - 2, arm: CARRY }], frames: RF - 1, marks: {} });
pC.add(E.RAISE, { R: [{ f: 0, arm: CARRY }, { f: 16, world: UPP, ease: 'inout', hand: HAND }, { f: 2400, world: UPP, hand: HAND }],
  body: [{ f: -6, v: {} }, { f: 10, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: 0 }, ease: 'inout' }, { f: 2400, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: 0 } }], marks: {}, frames: 2400 });
function poseCaspian(t) {
  const w = CAS(t), y = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }, k = kneelK(t);
  const handL = smooth(E.RAISE - .15, E.RAISE + .35, t);                         // the left hand lets the bow go as the right goes up
  const fin = q => {
    if (handL < 1 && q.armR) {
      const m = { armL: [q.armR[0], -q.armR[1]], elbowL: q.elbowR, wristL: q.wristR && [q.wristR[0], -(q.wristR[1] ?? 0), -(q.wristR[2] ?? 0)] };
      for (const kk of ['armL', 'elbowL', 'wristL']) if (m[kk] !== undefined) q[kk] = mixKey(m[kk], REST[kk] ?? q[kk], handL);
    }
    return q;
  };
  if (k <= .002) { act(caspian, ww, t, fin(pC.pose(t, ww, { ...idle.caspian(t), y }))); caspian.updateMatrixWorld(true); return; }
  const base = A.blendPose(REST, KNEEL, k * .95, caspian), q = fin(pC.pose(t, ww, { ...base, y }));
  actR(caspian, { ...ww, phase: 0, stride: 0 }, t, q); caspian.updateMatrixWorld(true);
}
// the bow: across both hands while he rises and turns; the right fist takes it up, its curve broadside to the lens, the arm and the bow in one line
const UP = V(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion();
const gripOf = f => f.handR.localToWorld(V(0, -.12, .06)), gripL = f => f.handL.localToWorld(V(0, -.12, .06));
function bowAt(t) {
  const hr = gripOf(caspian), hl = gripL(caspian), across = hr.clone().sub(hl).setY(0); if (across.lengthSq() < 1e-4) across.set(1, 0, 0);
  const posA = hr.clone().lerp(hl, .5).add(V(0, .05, 0)), qA = bowQuat(across, UP, _q1.clone());
  const cam = stage.camera.position, toCam = cam.clone().sub(hr).setY(0).normalize(), posU = hr.clone().add(V(0, .12, 0)), qU = bowQuat(V(.03, 1, 0), toCam.clone().cross(UP), _q2.clone());
  const w = smooth(E.RAISE + .1, E.RAISE + .6, t);
  bow.position.copy(posA).lerp(posU, w); bow.quaternion.copy(qA).slerp(qU, w); bow.updateMatrixWorld(true);
}

// ================================================================== Hugh at the great drum: DRUM S14, the mallet in his fist, one stroke for each oath
const STROKES = E.STROKES.map(t => ({ t, hand: 'R', power: 1.2, bpm: 38 }));
const drumStrikes = DR.humanize(STROKES, { seed: 7, spread: .002 });
const dr = DR.drummer(hugh, { drum, strikes: drumStrikes, hands: 'R', mallet: true, lift: 1.5, seed: 34 });
const MK = dr.mark;
const HS = W(-10.9, 9.7), HW = route([[-1, HS[0], HS[1], { yaw: NORTH }], [E.WALK, HS[0], HS[1], { yaw: NORTH }], [E.ARRIVE - .8, MK.x, MK.z, { yaw: MK.yaw }], [END + 30, MK.x, MK.z, { yaw: MK.yaw }]], { leg: hugh, accel: .3, turnTime: .4 });
const STANCE_D = { ...DR.DRUM_STANCE };
function poseHugh(t) {
  hugh.visible = t >= E.WALK - .1;
  const y = MK.y ?? gy(MK.x, MK.z);
  if (t < E.ARRIVE - .5) { const w = HW(t), yy = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: yy }; act(hugh, ww, t, { ...idle.hugh(t), y: yy }); }
  else if (t < E.ARRIVE) { const k = smooth(E.ARRIVE - .5, E.ARRIVE, t); actR(hugh, { x: MK.x, z: MK.z, yaw: MK.yaw, y }, t, { ...A.blendPose(REST, STANCE_D, k, hugh), y }); }
  else dr.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, q));
  hugh.updateMatrixWorld(true);
}

// ================================================================== the faces
const WARM = { lidU: .05, lidL: .05, browY: .22, smile: .4, smirk: 0, mouthW: 1.4, headPitch: -.02 };
const PROUD = { lidU: -.02, lidL: .02, browY: .36, browTilt: -2, smile: .35, mouthW: 1.3, headPitch: .0 };
const faceActors = { magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian, servant, hugh, xavier, sol0: near[0], sol1: near[1], sol2: near[2], sol3: near[3] };
const SOUTHP = () => P(.2, 6.2, 24);
const hail = E.HAIL, hailEnd = E.HAIL + 5.9;
const DRUMP = () => P(-10.8, 7.6, 5.9);
const BEATS = [
  ['magnus', 0, 'resolve', .6, SOUTHP], ['qi', 0, 'calm', .5, SOUTHP], ['lucian', 0, 'calm', .5, SOUTHP], ['corin', 0, 'calm', .4, SOUTHP], ['milo', 0, 'resolve', .5, SOUTHP], ['west', 0, 'calm', .4, SOUTHP], ['cairn', 0, 'calm', .5, SOUTHP],
  ['magnus', S.hugh, 'resolve', .7, DRUMP], ['qi', S.hugh, 'resolve', .6, DRUMP], ['lucian', S.hugh, 'resolve', .6, DRUMP], ['milo', S.hugh, 'resolve', .7, DRUMP], ['west', S.hugh, 'resolve', .6, DRUMP], ['cairn', S.hugh, 'resolve', .8, DRUMP],
  ['magnus', S.up - .1, 'resolve', 1, () => P(0, 12, 4)], ['qi', S.up - .1, 'joy', .6, () => P(0, 12, 4)], ['lucian', S.up - .1, 'resolve', 1, () => P(0, 12, 4)], ['corin', S.up - .1, 'resolve', .8, () => P(0, 12, 4)], ['milo', S.up - .1, 'resolve', 1, () => P(0, 12, 4)], ['west', S.up - .1, 'shout', .4, () => P(0, 12, 4)], ['cairn', S.up - .1, 'joy', .7, () => P(0, 12, 4)],
  ['ilian', 0, WARM, .8, () => headOf(caspian)], ['servant', 0, 'calm', .5, () => headOf(caspian)],
  ['caspian', 0, 'calm', .6, () => headOf(ilian)], ['caspian', E.TURNED - .2, 'resolve', .7, () => P(.2, 9.5, 24)], ['caspian', E.RAISE + .4, PROUD, .9, () => bow.getWorldPosition(V(0, 0, 0))],
  ['hugh', 0, 'resolve', .6, DRUMP],
  ['xavier', 0, 'resolve', .7, () => headOf(caspian)], ['xavier', hail, 'shout', .8, () => headOf(caspian)], ['xavier', hailEnd, 'resolve', .7, () => headOf(caspian)],
  ...[0, 1, 2, 3].flatMap(i => [['sol' + i, 0, 'resolve', .6, () => headOf(caspian)], ['sol' + i, hail + .1 * i, 'shout', .7 + .1 * (i % 2), () => headOf(caspian)], ['sol' + i, hailEnd + .1 * i, 'resolve', .6, () => headOf(caspian)]]),
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { magnus: 'resolve', qi: 'calm', lucian: 'calm', corin: 'calm', milo: 'calm', west: 'calm', cairn: 'calm', ilian: 'calm', caspian: 'calm', servant: 'calm', hugh: 'calm', xavier: 'resolve', sol0: 'resolve', sol1: 'resolve', sol2: 'resolve', sol3: 'resolve' }, beats: BEATS, lines: [] });
const FACE_NAMES = Object.keys(faceActors);
function applyFaces(t) {
  for (const n of FACE_NAMES) faceActors[n].updateMatrixWorld(true);
  face.apply(t, FACE_NAMES, { headShare: .22 });
  for (const n of FACE_NAMES) K.holdHead(faceActors[n].head);
  face.apply(t, FACE_NAMES, { headShare: .22, eyesOnly: true });
}
function sceneAt(t) {
  poseBeaters(t); for (const n of Object.keys(LORD)) poseLord(n, t);
  poseServant(t); poseIlian(t); poseCaspian(t); poseHugh(t); bowAt(t);
  banners.forEach((b, i) => { const c2 = b.userData.cloth; if (c2) c2.rotation.y = .12 * Math.sin(t * 1.3 + i) + .05 * Math.sin(t * 2.9 + i * 2); });
  for (const f of cast) f.updateMatrixWorld(true);
  applyFaces(t); for (const g of copies) K.holdHead(g.head);
  TRAY.group.updateMatrixWorld(true);
}
const directors = { em: t => sceneAt(t) };
sceneAt(0);

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const bowPt = () => bow.getWorldPosition(V(0, 0, 0)), drumPt = () => dr.drum.getWorldPosition(V(0, 0, 0)).add(V(0, 1.0, 0));
const CAMS = {
  rise: few((t, k) => ({ pos: P(2.7, 7.55, 7.9), look: P(.15, lerp(7.4, 7.95, smooth(E.KNEEL0, E.STAND, t)), 10.3), fov: 30 }), [caspian, bowPt], { behind: 6, share: .3, soft: .4 }),
  hero: few(fixed(P(1.4, 5.4, 13.6), P(.2, 8.3, 10.35), 46, .004, S.hero), [caspian, bowPt], { behind: 8, share: .3, soft: .4 }),
  xav: few(fixed(P(-4.6, 8.3, 9.6), P(-1.2, 5.2, 15.6), 30, .004, S.xav), [xavier, near[1], near[2]], { behind: 8, share: .4, soft: .5 }),
  wide: few(fixed(P(-17, 8.4, 13.0), P(-1.0, 6.4, 14.0), 40, .004, S.wide), [caspian, xavier, near[1], near[2]], { behind: 10, share: .4, soft: .6 }),
  roar: few(fixed(P(-3.0, 6.9, 11.6), P(.4, 5.0, 16.2), 26, .004, S.roar), [xavier, near[2], near[3]], { behind: 8, share: .4, soft: .5 }),
  hero2: few(fixed(P(-1.6, 5.0, 15.0), P(.2, 8.2, 10.35), 46, .004, S.hero2), [caspian, bowPt], { behind: 8, share: .3, soft: .4 }),
  hugh: few(fixed(P(-15.2, 7.7, 8.6), P(-11.0, 7.2, 6.8), 34, .004, S.hugh), [hugh], { behind: 14, share: .5, soft: .2 }),
  lordsA: few(fixed(P(10.5, 7.9, 8.4), P(.5, 7.5, 3.0), 34, .004, S.lordsA), [cairn, west, milo, corin], { behind: 10, share: .5, soft: .5 }),
  hugh2: few(fixed(P(-15.4, 7.3, 4.4), P(-10.8, 7.5, 5.6), 28, .004, S.hugh2), [hugh], { behind: 14, share: .5, soft: .2 }),
  up: few(fixed(P(11.5, 7.0, 6.2), P(-2.0, 8.2, 3.0), 36, .004, S.up), [cairn, west, milo, corin], { behind: 10, share: .5, soft: .5 }),
  end: few(fixed(P(-4.5, 6.2, 7.4), P(-2.5, 9.0, 3.0), 46, .003, S.end), [qi, lucian, corin, milo], { behind: 10, share: .5, soft: .5 }),
};
const FILL = { rise: 2.1, hero: 1.6, xav: 1.8, wide: 1.4, roar: 1.8, hero2: 1.6, hugh: 2.0, lordsA: 1.8, hugh2: 2.0, up: 1.8, end: 1.6 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = FILL[shot.name] ?? 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { rise: [caspian], hero: [caspian], xav: [xavier, near[1], near[2]], wide: [caspian, xavier], roar: [xavier, near[2], near[3]], hero2: [caspian], hugh: [hugh], lordsA: [cairn, west, milo, corin], hugh2: [hugh], up: [cairn, west, milo, corin], end: [qi, lucian, corin, milo] };
const SUN_OF = { rise: [.45, .5, -.75], hero: [-.35, .5, .75], xav: [-.5, .5, -.6], wide: [-.6, .45, -.45], roar: [-.4, .5, -.6], hero2: [.3, .5, .75], hugh: [-.5, .5, -.6], lordsA: [.7, .45, .5], hugh2: [-.8, .45, .1], up: [.7, .45, .5], end: [-.35, .45, .8] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: lateLook(SUN_OF[sh.name] ?? sets.SUN, { subject: SUBJ[sh.name], sources: [], close: true, exposure: 1.04 }) })));
const overlay = () => {};

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 434, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, caspian, ilian, hugh, xavier, near, copies, LORD, bow, drum, dr, UPP, beatKit, beatList, CAMS, UPK, PL, SPOT_W } });
