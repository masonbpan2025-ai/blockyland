import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import * as AB from '../../../cineArmyBattle.js';
import * as SF from '../../../cineFigureSurface.js';
import { createModelArmy } from '../../../cineArmy.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import * as DR from '../../../cineDrum.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as C from '../../../brokenCastGemini4.js';
import { wristFists } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as CAST from '../cast.js';
import { CAST as CASTX, buildEntry } from '../castIndex.js';
import * as E2 from '../../episode-2/cast.js';
import { gameItems, tuskerAxeArm } from '../../episode-1/brokenDressGemini4.js';
import { makeCairnhold, ST, W2, F, SUN, DAY } from './cairnhold.js';
import { buildTemplates, createHosts } from './redwater/hosts.js';
import { OX, OZ } from './redwater/field.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, DRUMS } from './clip26/timeline.js';
import { MIX, makeSound } from './clip26/sound.js';
import { seatSize, dayHorse, fidgetOf } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 26 (IV.1d, outside Cairnhold, 632 BC), the speed process, 2026-12-20, on the shared Cairnhold module (cairnhold.js: the road and the plain, levelled to x 130: everything of this clip stands inside it). Every moment is its skill's: Chu's corps at its drums with the host marching up
// behind it is DRUM S5 (three drummers at three drums, each his own strike list, the host soft: CROWD's marching copies, redwater/hosts.js); the point backward is ARM G3 (G.point, one arm, Caspian's trunk and head turned after it); Tusker's jaw
// dropping is FACE S3 (the director's expression pass under his lip-sync); the flash of the promise is a hand-made torchlit room under the plain (INVENTIONS I-55); Jin marching back is CROWD S10-S12 (marchCrane: the column as copies, the crane from
// high off the road down to the three at its head, walked by cineGait.route); Zoltan's laugh is FACE S4's joy from the saddle of a dark bay; Chu at the double is DRUM S7-S8 (the beat doubled on the cut). Arms at rest unless the story names the move:
// Tusker's axe is carried upright as on his cast page (hefted, which the story names, by a lift of his arm), Caspian's one arm points, the riders' hands are on the reins. Every head is levelled by holdHead.
const sets = await makeCairnhold({ bath: false });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...ST(x, F + h, z));                        // a point of Cairnhold, own coordinates, the height h over the ground
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const EAST = -PI / 2, WEST = PI / 2;
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                   // (yaw 0 faces the north -z, the east is -PI/2, the west +PI/2)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const [OFX] = W2(0, 0);
const ownX = wx => wx - OFX;

// ---- the light: the plain at midday (clip 12's north-east sun), and a dark torchlit room for the flash
K.SCENE_LIGHT.e4CairnRoad = { focus: ST(105, 4, 0), fogNear: 160, fogFar: 460, horizon: 0xd8ecf8, shadow: 80 };
const ROOM_AT = [150, -40, 0];                                         // (the feast's room: under the plain, its own box: x, height over the ground, z)
K.SCENE_LIGHT.e4CairnFeast = { focus: ST(ROOM_AT[0], F + ROOM_AT[1] + 1, ROOM_AT[2]), fogNear: 40, fogFar: 140, horizon: 0x0a0e16, shadow: 12 };
const FEAST = { ...DAY, sunI: .1, sunColor: 0x303850, hemiSky: 0x3a4a72, hemiGround: 0x1a1410, hemiI: .5, top: 0x0a1224, glow: 0x101826, fog: 0x0a0e16, exposure: 1.1 };
let SITE = null;
function setLight(s) { const want = s === 'feast' ? 'feast' : 'road'; if (want === SITE) return; SITE = want; K.applyLight(stage, want === 'feast' ? FEAST : DAY, want === 'feast' ? 'e4CairnFeast' : 'e4CairnRoad'); }

// ================================================================== the cast
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const mk = (id, name) => K.makeFigure(id, { name });
const [caspian, tusker, hugh, xavier, zoltan, cyrus, caspianEx] = await Promise.all([mk('caspian', 'caspian'), mk('tusker', 'tusker'), mk('hugh', 'hugh'), mk('xavier', 'xavier'), mk('zoltan', 'zoltan'), mk('cyrus', 'cyrus'), mk('caspianExile', 'caspianEx')]);
for (const f of [caspian, hugh, caspianEx, cyrus]) K.robeWalking(f);
for (const k of ['sword', 'weapon']) if (caspian.props[k]) caspian.props[k].visible = false;       // (his sword is not in the story)
for (const k of ['sword', 'weapon', 'shield', 'board']) if (zoltan.props[k]) zoltan.props[k].visible = false;   // (his hands are on the reins)
cyrus.props.staff?.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.emissive && m.emissiveIntensity > 0) m.emissiveIntensity *= .3; });
for (const f of [caspian, caspianEx]) wristFists(f);
const chuMan = async (k, name) => { const { figure } = await buildEntry({ ...CASTX.find(e => e.id === 'chuSwordsman0'), make: () => strip(C.bogBoatman(k), KIT_PROPS) }); figure.name = name; return figure; };
const DRUMMER = await Promise.all([8, 12, 13].map((k, i) => chuMan(k, 'drum' + i)));
const SIZE = seatSize(zoltan);
const zHorse = CAST.jinWarhorse({ name: 'zoltanHorse', size: SIZE }); dayHorse(zHorse); scene.add(zHorse);   // (the episode keeps no black horses: a dark bay, brown in this light)
const cast = [caspian, tusker, hugh, xavier, zoltan, cyrus, caspianEx, ...DRUMMER];
const story = { id: 'broken-blocks-4-clip26', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Backward', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.march + 2.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
let NOW = 0;
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const world = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };

// ================================================================== the road: marks (own coordinates)
const TUSK0 = [81.5, -1.0], CASP0 = [80.9, 1.2], HUGH0 = [79.4, 2.8], XAV0 = [79.0, -2.6];
const YC = -.9, YT = EAST, YH = EAST + .25, YX = EAST - .1;
const idle = { tusker: live(131, A.addPose(REST, { lean: .03 }), .04), caspian: live(132, REST, .035), hugh: live(133, REST, .04), xavier: live(134, REST, .035), zoltan: live(135, REST, .04) };
// Tusker-Khan's golden axe is carried upright as his cast page shows it (the arm of tuskerAxeArm, the hand left free of the wrist: the pole then stays upright); the heft is a lift of that arm
const HEFTK = [[0, 0], [E.HEFT, 0], [E.HEFT + .55, 2.8], [E.POINT + 1.3, 2.4], [E.WHAT - .1, 2.2], [E.WHAT + .12, -2.6], [E.WHAT + .45, 1.2], [E.WHAT + 1.2, .2], [END, 0]];
const raiseAt = t => { for (let i = 1; i < HEFTK.length; i++) if (t < HEFTK[i][0]) return lerp(HEFTK[i - 1][1], HEFTK[i][1], smooth(HEFTK[i - 1][0], HEFTK[i][0], t)); return 0; };
const noWrist = q => { const { wristR: _a, freeR: _b, ikR: _c, ...rest } = q; return rest; };
const PC = G.perform(caspian);
const POINT_AT = P(36, 2.0, .4);
const holdFr = Math.round((S.what2 + 2.4 - E.POINT - 1.1) * FPS);
const mPoint = PC.add(E.POINT, G.point(caspian, { side: 'L', at: POINT_AT, hold: holdFr, turn: .55, lean: .03, tempo: 1 }));
console.info('clip26 point', JSON.stringify({ out: +mPoint.out?.toFixed?.(2), back: +mPoint.back?.toFixed?.(2), end: +mPoint.end?.toFixed?.(2) }));

// the walkers of the march (CROWD S12): Caspian, Hugh and Xavier abreast, Tusker on their far side, at 1.5 m/s; the route starts a second before the shot so they are walking when it opens
const WALK = 1.5, TW0 = S.march - 1.0, XM = 82.0;
const wk = (f, z, dx) => route([[TW0, ...W2(XM + dx, z), { yaw: WEST }], [END + 1, ...W2(XM + dx - WALK * (END + 1 - TW0), z)]], { leg: f, accel: .6 });
const WR = { caspian: wk(caspian, 0, 0), hugh: wk(hugh, 1.8, .3), xavier: wk(xavier, -1.8, .25), tusker: wk(tusker, -3.6, .9) };
const MARCHBASE = { caspian: live(141, REST, .03), hugh: live(142, REST, .03), xavier: live(143, REST, .03), tusker: live(144, REST, .03) };
function roadBodies(t) {
  const marching = t >= S.march;
  for (const [f, mark, yaw, base] of [[hugh, HUGH0, YH, idle.hugh], [xavier, XAV0, YX, idle.xavier]]) {
    if (marching) { const r = WR[f.name](t); act(f, { x: r.x, z: r.z, yaw: r.yaw, phase: r.phase, stride: r.stride, run: r.run, y: F }, t, { ...MARCHBASE[f.name](t), y: F }); }
    else act(f, world(mark[0], mark[1], yaw), t, { ...base(t), y: F });
  }
  if (marching) {
    const r = WR.caspian(t); act(caspian, { x: r.x, z: r.z, yaw: r.yaw, phase: r.phase, stride: r.stride, run: r.run, y: F }, t, { ...MARCHBASE.caspian(t), y: F });
    const rt = WR.tusker(t), q = noWrist(A.resolve(tusker, { x: rt.x, z: rt.z, yaw: rt.yaw, y: F }, { ...MARCHBASE.tusker(t), ...tuskerAxeArm(0), y: F }).q);
    act(tusker, { x: rt.x, z: rt.z, yaw: rt.yaw, phase: rt.phase, stride: rt.stride, run: rt.run, y: F }, t, q);
  } else {
    const w = world(CASP0[0], CASP0[1], YC); act(caspian, w, t, PC.pose(t, w, { ...idle.caspian(t), y: F }));
    const wt = world(TUSK0[0], TUSK0[1], YT), q = noWrist(A.resolve(tusker, wt, { ...idle.tusker(t), ...tuskerAxeArm(raiseAt(t)), y: F }).q);
    act(tusker, wt, t, q);
  }
}

// ================================================================== Chu's corps at its drums (DRUM S5, S7-S8): three drummers, each his own list; they face west, the host marches up behind them
const DRUM_X = 92, DRUM_Z = [-10.4, -8.6, -6.8];
const DRUM = DRUM_Z.map((z, i) => { const d = DR.makeDrum({ name: `drum${i}`, radius: .42, height: .5, head: .84, shell: '#3e5a36', hoop: '#22301e', stud: '#b89a4a', seed: 3 + i }); const [wx, wz] = W2(DRUM_X, z); d.position.set(wx, F, wz); d.rotation.y = PI / 2; scene.add(d); return d; });
for (const f of DRUMMER) strip(f, ['sword', 'shield', 'board']);
scene.updateMatrixWorld(true);
const PLAYERS = DRUMMER.map((f, i) => DR.drummer(f, { drum: DRUM[i], strikes: DRUMS[i].strikes, seed: 11 + 5 * i, lift: [1.08, 1, .96][i], y: F }));
function drumsAct(t) { DRUMMER.forEach((f, i) => { const { r, q } = PLAYERS[i].pose(t); act(f, { ...r, phase: 0, stride: 0, y: F }, t, { ...q, y: F }); DR.drumAnswer(DRUM[i], DRUMS[i].strikes, t); }); }

// ================================================================== the hosts: Chu's (redwater/hosts.js's copies, moss-green with Chu's teal board) and Jin's column (the same way, jinWarden's kind), marching copies (CROWD S10-S12)
const TPL = await buildTemplates();
const hosts = createHosts(scene, TPL, { chu: 240, sorrel: 3 });
E2.setShieldGripGap(.17);
const jinT = []; for (const k of [0, 1]) { const f = C.jinWarden(k); await gameItems(f); E2.realmShield(f, CAST.JIN_BOARD); SF.surfaceFigure(f, { skin: f.userData.kit?.skin, floor: false }); f.userData.carryArms = false; f.userData.kitName = f.name; f.name = 'template'; f.visible = false; jinT.push(f); }
const jin = SF.createSurfacedArmy(scene, createModelArmy, { n: 80, figures: jinT.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['grim'], weapon: 'axe' });
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
const CHU_UNIT = AB.makeUnit({ id: 'chuCol', side: 'chu', rows: 12, cols: 6, anchor: [0, 0], facing: [0, 1], spacing: 1.35, rowGap: 1.65, jitter: .12, seed: 71, knots: noKnots });
const JIN_UNIT = AB.makeUnit({ id: 'jinCol', side: 'ally', rows: 14, cols: 3, anchor: [0, 0], facing: [0, 1], spacing: 1.3, rowGap: 1.7, jitter: .1, seed: 61, knots: noKnots });
const CHU_ZC = -1.0, CHU_X0 = 340, JIN_X0 = 260;
const CHU_ROAD = Camera.pathOf([W2(CHU_X0, CHU_ZC), W2(30, CHU_ZC)]), CHU_ROAD_A = Camera.pathOf([W2(CHU_X0, -7.0), W2(30, -7.0)]),   // (A: the first shot's lane, right behind the corps; B: the road's)
   JIN_ROAD = Camera.pathOf([W2(JIN_X0, 0), W2(46, 0), W2(-30, 0)]);
const HCHU = t => (t < S.heft ? 100.5 - 1.4 * t : t < S.double ? 112 - 1.4 * (t - S.laugh1) : 96 - 3.4 * (t - S.double));      // Chu's front rank (own x), where each of its shots needs it: behind the corps, passing Zoltan, then at the double past the corps
const showM = (ms, on) => { for (const m of ms) m.visible = on; };
function crowds(t, name) {
  const chuOn = ['chu', 'laugh1', 'laugh2', 'double'].includes(name), jinOn = name === 'march';
  if (chuOn) { const sp = t < S.double ? 1.4 : 3.4; hosts.draw({ chuFoot: Camera.marching(t < S.heft ? CHU_ROAD_A : CHU_ROAD, CHU_UNIT, CHU_X0 - HCHU(t), t, { y: F, speed: sp, t0: 0 }).map(e => ({ ...e, x: e.x - OX, z: e.z - OZ, expr: 'grim' })) }); } else hosts.hideAll();
  if (jinOn) { const head = ownX(WR.caspian(t).x) + 9; jin.army.draw(Camera.marching(JIN_ROAD, JIN_UNIT, JIN_X0 - head, t, { y: F, speed: WALK, t0: 0 }).map(e => ({ ...e, expr: 'grim' }))); showM(jin.meshes, true); } else { jin.army.hide(); showM(jin.meshes, false); }
}
// the dust of the host at the double: a few skids a tenth of a second along its length
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 1200, life: 1.1, opacity: .3 });
for (let t = S.double - .2; t < END; t += .09) for (const k of [0, 1, 2]) {
  const h = HCHU(Math.max(t, S.double)), x = h + 3 + 7 * k + 2 * Math.sin(t * 9 + k), z = CHU_ZC + (k - 1) * 2.2 + 1.4 * Math.sin(t * 5 + k * 2), [wx, wz] = W2(x, z);
  dust.burst({ t, kind: 'skid', at: [wx, F, wz], dir: [1, 0], strength: .55, n: 5, low: .3, back: 0, size: .5 }, 5);
}
for (let t = S.march; t < S.laugh1; t += .35) for (const k of [0, 1]) { const x = XM - WALK * (t - TW0) + 12 + 14 * k, [wx, wz] = W2(x, (k - .5) * 2.4); dust.burst({ t, kind: 'skid', at: [wx, F, wz], dir: [1, 0], strength: .16, n: 3, low: .2, back: 0, size: .35 }, 3); }

// ================================================================== Zoltan on his dark bay (FACE S4): standing, his hands on the reins; he laughs till his shoulders shake
const ZP = [104, 9.5], ZY = WEST + .35;
const zMount = R.createMount(zHorse, zoltan, q => { const { x, z, yaw, ...rest } = q; act(zoltan, { x, z, yaw }, NOW, rest); });
const [zwx, zwz] = W2(...ZP), zSt0 = R.standState(SIZE, { x: zwx, z: zwz, yaw: ZY, G: F }), zFid = fidgetOf(77);
function zoltanAt(t) {
  const f = zFid(zSt0, t), k = smooth(S.laugh1 - .2, S.laugh1 + .5, t), sh = Math.sin(t * 17) * k;
  zMount.ride(f.st, { hands: 'reins', extra: { ...f.extra, lean: -.1 * k, spine: -.07 * k + .02 * sh, headPitch: -.42 * k + .08 * Math.sin(t * 8.5) * k, shrugL: .05 * k * (.5 + .5 * sh), shrugR: .05 * k * (.5 - .5 * sh) } });
  zoltan.updateMatrixWorld(true);
}

// ================================================================== the room of the flash: the king across the table (clip 14's feast), a hand-made room under the plain (I-55)
const [RX, RZ] = W2(ROOM_AT[0], ROOM_AT[2]), RY = F + ROOM_AT[1];
const ROOM = new T.Group(); ROOM.name = 'the feast room (I-55)'; scene.add(ROOM);
const mat = (c, r = .9) => new T.MeshStandardMaterial({ color: c, roughness: r });
const rbox = (sx, sy, sz, x, y, z, m, sh = true) => { const b = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); b.position.set(RX + x, RY + y, RZ + z); b.castShadow = b.receiveShadow = sh; ROOM.add(b); return b; };
rbox(7.0, 3.8, 6.4, 0, 1.9, 0, new T.MeshStandardMaterial({ color: 0x2a1e14, roughness: .95, side: T.BackSide }), false);
rbox(7.0, .2, 6.4, 0, -.1, 0, mat(0x5a3c22));
rbox(.9, .05, 2.8, 0, .88, 0, mat(0x5e4126, .85));
for (const dz of [-1.2, 1.2]) for (const dx of [-.35, .35]) rbox(.08, .84, .08, dx, .42, dz, mat(0x4a3420));
for (const sx of [-1, 1]) rbox(.9, .1, 2.8, sx * 1.55, .45, 0, mat(0x7a5a38));
for (const sx of [-1, 1]) rbox(.11, .13, .11, sx * .1, .975, .1 * sx, mat(0x9c6a4a, .8));
const lamps = [[-2.9, -2.6], [2.9, -2.6], [-2.9, 2.6], [2.9, 2.6]].map(([x, z]) => { rbox(.07, 1.5, .07, x, .75, z, mat(0x4a3420)); const fl = rbox(.16, .22, .16, x, 1.62, z, new T.MeshBasicMaterial({ color: 0xffa040 }), false); const l = new T.PointLight(0xff9a48, 0, 14, 1.3); l.position.set(RX + x, RY + 1.9, RZ + z); ROOM.add(l); return l; });
const SEATH = RY + .62, YCE = EAST, YCY = WEST;
const idleEx = live(151, A.addPose(REST, { lean: .03, headPitch: .02 }), .035), idleCy = live(152, A.addPose(REST, { lean: -.02 }), .03);
function feastAt(t) {
  lamps.forEach((l, i) => { l.intensity = 9 * (1 + .1 * Math.sin(t * 9.1 + i * 1.7)); });
  act(caspianEx, { x: RX - 1.5, z: RZ, yaw: YCE, y: RY }, t, { ...idleEx(t), sit: true, seat: SEATH, y: RY });
  act(cyrus, { x: RX + 1.5, z: RZ, yaw: YCY, y: RY }, t, { ...idleCy(t), sit: true, seat: SEATH, y: RY });
}

// ================================================================== faces
const DX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const exprOf = KEYS => t => { let a = KEYS[0][1]; for (const [t0, e, ramp] of KEYS) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const key in e) o[key] = a[key] + (e[key] - a[key]) * u; return o; } a = e; } return a; };
const GRIN = DX({ eyeOpen: 1.05, smile: 1.7, happy: 1.0, mouthOpen: .7, teeth: 1, browY: -.5 }), STERN = DX({ eyeOpen: .88, browTilt: .35, smile: .15 }), GAPE = DX({ eyeOpen: 1.6, browY: -1.4, mouthOpen: 1, round: .7, smile: -.3, teeth: .2 });
const FUME = DX({ eyeOpen: 1.1, browTilt: .75, browY: .1, mouthOpen: .45, smile: -.5, teeth: .4 }), SULK = DX({ eyeOpen: .8, browTilt: .6, smile: -.5, mouthOpen: .05 });
const DISB = DX({ eyeOpen: 1.45, browY: -1.0, browTilt: -.1, mouthOpen: .3, round: .3, smile: -.4 }), RESPECT = DX({ eyeOpen: .85, browY: -.1, browTilt: -.15, smile: .12, mouthOpen: 0 });
const tuskExpr = exprOf([[0, STERN, .1], [S.heft, GRIN, .3], [E.POINT + 1.0, DX({ eyeOpen: .95, smile: .5, happy: .3, browTilt: .1 }), .5], [E.WHAT - .22, GAPE, .12], [E.WHAT + 1.9, FUME, .5], [S.ret1, SULK, .4], [26.7, DISB, .3], [28.5, RESPECT, .9], [S.march - .5, SULK, .6], [END, SULK, .1]]);
const JOYZ = DX({ eyeOpen: .5, smile: 1.7, happy: 1.0, browY: -.4, mouthOpen: .7, teeth: 1 });
const zoExpr = t => { const e = exprOf([[0, DX({ eyeOpen: .9, smile: .5, browTilt: .3 }), .1], [S.laugh1 - .1, JOYZ, .25], [END, JOYZ, .1]])(t), w = smooth(S.laugh1, S.laugh1 + .4, t); return { ...e, mouthOpen: e.mouthOpen + w * .3 * Math.sin(t * 17) }; };
const DREX = [DX({ eyeOpen: .9, browTilt: .3 }), DX({ eyeOpen: .82, browTilt: .45, smile: -.1 }), DX({ eyeOpen: .95, browTilt: .2, browY: .1 })];
const faceActors = { caspian, hugh, xavier, caspianEx, cyrus };
const AHEAD = () => P(150, 1.7, -.5), BACK = () => P(40, 1.8, .4);
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'resolve', hugh: 'calm', xavier: 'calm', caspianEx: 'calm', cyrus: 'calm' },
  beats: [
    { who: 'caspian', t: .2, emotion: 'resolve', amount: .35, look: AHEAD },
    { who: 'caspian', t: E.POINT - .2, emotion: 'calm', amount: .5, look: BACK },
    { who: 'caspian', t: S.what2, emotion: 'calm', amount: .5, look: () => headOf(tusker) },
    { who: 'caspian', t: S.ret3 + 1.0, emotion: 'resolve', amount: .45, look: () => headOf(tusker) },
    { who: 'caspian', t: S.march, emotion: 'calm', amount: .4, look: BACK },
    { who: 'hugh', t: S.heft, emotion: 'doubt', amount: .3, look: AHEAD },
    { who: 'hugh', t: S.ret2, emotion: 'calm', amount: .4, look: () => headOf(caspian) },
    { who: 'hugh', t: 29.2, emotion: 'resolve', amount: .35, look: () => headOf(caspian) },
    { who: 'xavier', t: S.heft, emotion: 'resolve', amount: .3, look: AHEAD },
    { who: 'xavier', t: S.ret2, emotion: 'calm', amount: .4, look: () => headOf(caspian) },
  ],
  lines: [{ ...LINES[1], emotion: 'resolve', amount: .5, after: 'calm' }] });
const ONF = { road: ['caspian', 'hugh', 'xavier'], feast: ['caspianEx', 'cyrus'] };
function applyFaces(t, site) {
  const on = ONF[site]; for (const n of on) faceActors[n].updateMatrixWorld(true);
  const cheat = { toward: stage.camera.position, by: .35 };
  face.apply(t, on, { headShare: .4, cheat }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .4, eyesOnly: true, cheat });
  if (site === 'road' && faceActors.hugh.head) faceActors.hugh.head.rotation.x -= .3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 29.75) / .9)));   // Hugh's quiet nod, in the pause after "bullies"
}

// ================================================================== the scenes
const shotAt = t => { let n = SHOTS[0].name; for (const s of SHOTS) if (t >= s.at - 1e-6) n = s.name; return n; };
const MAIN = [caspian, tusker, hugh, xavier];
const SHOW = { chu: [...DRUMMER, ...DRUM], double: [...DRUMMER, ...DRUM], march: MAIN, laugh1: [zoltan, zHorse], laugh2: [zoltan, zHorse], flash: [caspianEx, cyrus, ROOM] };
const every = new Set([...MAIN, zoltan, zHorse, ...DRUMMER, ...DRUM, caspianEx, cyrus, ROOM]);
const directors = Object.fromEntries(['road', 'feast'].map(site => [site, t => {
  NOW = t; dust.update(t); const name = shotAt(t);
  for (const o of every) o.visible = false; for (const o of SHOW[name] ?? MAIN) o.visible = true;
  if (site === 'feast') { feastAt(t); crowds(t, 'flash'); }
  else {
    crowds(t, name);
    if (MAIN.includes(caspian) && (SHOW[name] ?? MAIN).includes(caspian)) roadBodies(t);
    if ((SHOW[name] ?? []).includes(DRUMMER[0])) drumsAct(t);
    if ((SHOW[name] ?? []).includes(zoltan)) zoltanAt(t);
  }
  tusker.userData.faceOverride = tuskExpr(t) && { ...tuskExpr(t), mouthOpen: tuskExpr(t).mouthOpen + (t >= S.march ? .12 * (.5 + .5 * Math.sin(t * 7)) : 0) };
  zoltan.userData.faceOverride = zoExpr(t);
  DRUMMER.forEach((f, i) => { f.userData.faceOverride = DREX[i]; });
  applyFaces(t, site);
  for (const f of [tusker, zoltan, ...DRUMMER]) if (f.visible) K.holdHead(f.head, f === tusker ? { pitch: [-.3, .6] } : undefined);
  for (const o of every) if (o.visible && o.isObject3D) o.updateMatrixWorld(true);
}]));

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = {}) => (t, k) => Camera.fewSharp(cam(t, k), (typeof list === 'function' ? list(t) : list).map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), { behind: 6, ...o });
const cRoute = t => WR.caspian(Math.max(t, TW0));
const high = Camera.flight([{ t: S.march, pos: [...P(104, 27, -46).toArray()], look: [...P(84, 3, 0).toArray()], fov: 36 }, { t: S.march + 1.8, pos: [...P(100, 25, -42).toArray()], look: [...P(80, 3, 0).toArray()], fov: 36 }, { t: S.march + 3.6, pos: [...P(96, 23, -38).toArray()], look: [...P(75, 3, 0).toArray()], fov: 36 }]);
const closeM = t => { const r = cRoute(t), s = t - S.march; return { pos: V(r.x - 5.4 + .3 * s, F + 1.55 + .02 * s, r.z + .9), look: V(r.x, F + 1.62, r.z - 1.1), fov: 44, roll: 0 }; };
const crane = Camera.craneInto(high, closeM, { from: S.march + 1.9, to: S.march + 4.4 });
const march = t => { const c = crane(t), few3 = Camera.fewLens(c, headOf(caspian), { behind: 8.5, min: .12 }), k = smooth(S.march + 1.9, S.march + 3.2, t);
  return { ...c, lens: { fstop: +Math.exp(lerp(Math.log(9), Math.log(few3.lens.fstop), k)).toFixed(2), focus: few3.lens.focus } }; };
const CAMS = {
  chu: few(fixed(P(85.4, 1.2, -13.6), P(93.4, 1.5, -8.2), 42, .008, S.chu), () => DRUMMER, { behind: 3 }),
  heft: few(fixed(P(87.2, 1.7, 3.6), P(81.3, 1.5, -.1), 34, .006, S.heft), [tusker, caspian]),
  point: few(fixed(P(85.6, 1.7, 5.6), P(80.8, 1.55, .2), 36, .004, S.point), [tusker, caspian]),
  what1: few(fixed(P(85.4, 1.7, -2.7), P(81.5, 1.72, -1.0), 24, .005, S.what1), [tusker]),
  what2: few(fixed(P(84.6, 1.6, 4.9), P(81.2, 1.5, .1), 32, .004, S.what2), [tusker, caspian]),
  ret1: few(fixed(P(86.0, 1.65, -.2), P(80.9, 1.62, 1.2), 24, .004, S.ret1), [caspian]),
  flash: few(fixed(P(ROOM_AT[0] - 2.4, ROOM_AT[1] + 1.7, ROOM_AT[2] + 2.3), P(ROOM_AT[0] + 1.3, ROOM_AT[1] + 1.55, ROOM_AT[2] - .05), 26, .01, S.flash), [cyrus], { behind: 2 }),
  ret2: few(fixed(P(85.8, 1.65, -.2), P(80.9, 1.66, 1.2), 17, .004, S.ret2), [caspian]),     // Caspian's face, front three-quarters, tight, Tusker's axe out of the frame (the lead, 2026-12-20: the lens behind Tusker put his back over Caspian)
  ret3: few(fixed(P(85.0, 1.8, -3.0), P(81.5, 1.78, -1.0), 24, .004, S.ret3), [tusker]),                 // the listener: Tusker's disbelief turning to grudging respect
  ret4: few((t, k) => (t < CUTH ? fixed(P(83.4, 1.7, 3.6), P(79.4, 1.7, 2.8), 26, .004, S.ret4) : fixed(P(86.5, 1.65, .9), P(80.9, 1.66, 1.2), 17, .006, CUTH))(t, k), t => [t < CUTH ? hugh : caspian]),   // Hugh's quiet nod in the pause, then Caspian's order
  march,
  laugh1: few((t, k) => { const h = headOf(zoltan); return { pos: P(ZP[0] - 3.9, 3.6, ZP[1] + 3.4), look: h.clone().add(V(0, -.15, 0)), fov: 24 }; }, [zoltan]),
  laugh2: few((t, k) => { const h = headOf(zoltan); return { pos: P(ZP[0] - 5.6, 2.9, ZP[1] + 6.4), look: h.clone().add(V(.9, -.5, -1.4)), fov: 32 }; }, [zoltan], { behind: 8 }),
  double: few(fixed(P(83.6, 1.5, -9.9), P(94.0, 1.3, -5.0), 48, .006, S.double), () => DRUMMER, { behind: 3 }),
};
const CLOSE = ['chu', 'what1', 'ret1', 'ret2', 'ret3', 'ret4', 'laugh1', 'laugh2', 'flash', 'double'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = CLOSE.includes(shot.name) ? 4 : ['heft', 'point', 'what2', 'laugh2'].includes(shot.name) ? 2 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const CUTH = 30.8;       // (ret4: Hugh's nod in the pause after "bullies", then the cut back to Caspian for "Turn the army")
const SUBJ = { chu: DRUMMER, heft: [tusker, caspian], point: [tusker, caspian], what1: [tusker], what2: [tusker, caspian], ret1: [caspian], flash: [cyrus], ret2: [caspian], ret3: [tusker], ret4: [hugh], march: MAIN, laugh1: [zoltan], laugh2: [zoltan], double: DRUMMER };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: sh.name === 'flash' ? 1.1 : .96 } })));
function overlay() {}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 426, ...MIX, ...opts });
await director.mount({ shots: litShots, light: s => setLight(s), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, stage, sets, caspian, tusker, hugh, xavier, zoltan, WR, CAMS, face, hosts, jin, marks: { mPoint } } });
