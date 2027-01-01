import '../../../cineCanvas.js';
import * as T from 'three';
import { carriedBanner } from './banner.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, truck, travelCam } from '../../../cineShots.js';
import { s3Lens, pairLens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { texBox, blockTex, blockMaterial } from '../../../claudeStage.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle } from '../../episode-1/clips/clip16/gate.js';
import * as K from './common.js';
import { createSuncrownHost } from './suncrownHost.js';
import { makeBowKit } from './bowKit.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { flashPockets, raiseHouses, raiseReedford } from '../pockets.js';
import { createHeronBoats, TOP as HTOP, WATER as HWATER } from './heronBoats.js';
import { placeAt3, bluffStepTop } from '../sets.js';
import { bluffClimb } from './stairs.js';
import { boatAt, seatIn, SEATS as SEATS20, ROWER, DECK as BDECK, FLEET as FLEET20, HERO as HERO20 } from './clip20/rout.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip22/timeline.js';
import { E as E2T } from './clip02/timeline.js';
import { MARK as YM, QI_DAWN, makeQiFoot, footIdles } from './yanBattle/flashes.js';   // (re-pointed to the new Yan battle, 2026-12-18: the new clip 3's heroLow and E.PING, by name)
import { MIX, makeSound } from './clip22/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 22 (row 18 of PLAN.md, IV.1a: The Grand Assembly, R42), the speed process, 2026-12-15, at Suncrown Bluff (clip22/sets.js, built into clip 2's world so its flashes stand where they happened). See clip22/timeline.js for the plan. Every move over the ground is ridden (cineRide: the lords' horses, getOff for the dismount:
// HORSE S13) or walked (route + runStyle: the climb, the Envoy with the tray, I-10); arms at rest unless the story names them (the Envoy's two hands on the tray, Tusker's and George's upright axe and staff carried as the cast page carries them). The lords' line is FACE S5 (each face its own),
// Haldor with Galen and Bors on the altar FACE S6; the flashes (9 frames each) copy the calls of clip 2 (the gate bursting), clip 3 (Qi on the ridge; as clip 8 stages it), episode 2 (Kestrel; a stand-in: Corin's blade out behind Haldor) and, until clips 12 and 16 are built, two STAND-INS (the houses rising, Chu rowing away).
// This is a draft: the lenses, the guards (twelve, not thousands) and the timings are the first.
const sets = await makeSets({ also: st => { gateLampBlocks(st); raiseReedford(st); }, places: ['reedford'] });      // (clip 24's opt-in: Reedford's own land for `flashC`, the Heron)
const { stage, scene, ST, groundS, OXs, OZs } = sets;
const { PI, sin, cos, min, max, hypot, atan2, abs } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, y, z));                                                 // Suncrown's own coordinates
const W = (x, z) => ({ x: x + OXs, z: z + OZs });
const YA = (x, y, z) => V(...sets.at(x, y, z)), YW = (x, z) => ({ x: x + sets.OX, z: z + sets.OZ });   // Yan's, for the flashes of clips 2 and 3
const KA = (x, y, z) => V(...sets.atK(x, y, z)), KW = (x, z) => ({ x: x + sets.OXk, z: z + sets.OZk });   // Kestrel's
const NORTH = 0, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerpA = (a, b, k) => a + (((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * k;
const F = 1 / FPS, frameAt = t => Math.round(t * FPS) / FPS;
const headingOf = (dx, dz) => atan2(-dx, -dz);
const PY = sets.PLAZA_Y, ALT = PY + 2;                                                      // the plaza's floor and the altar's top
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const gSmooth = (wx, wz) => { const lx = wx - OXs, lz = wz - OZs, g = gA(wx, wz); if (lz < 14.6 || lz > 33.6) return g; const w = clamp((5.8 - Math.abs(lx)) / 1.6); return g * (1 - w) + (6 + clamp((33 - lz) / 18) * 8) * w; };      // (the steps climb 8 m over 18: a walker rises on the slope, not up each riser; blended in over the last 1.6 m to the side)
const GY = gA(...Object.values(W(0, 36)));

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker, envoy, hA, cvA, cvB, vil, viraF] = await all([['haldor', 'haldor'], ['galen', 'galen'], ['bors', 'bors'], ['lucian', 'lucian'], ['corin', 'corin'], ['aaron', 'aaron'], ['westmarchDuke', 'duke'], ['sorin', 'sorin'], ['george', 'george'], ['tusker', 'tusker'], ['royalEnvoy', 'envoy'],
  ['haldorArmour', 'hA'], ['qiCavalry0', 'cvA'], ['qiCavalry0', 'cvB'], ['westmarchVillager0', 'vil'], ['vira', 'vira']].map(([id, n]) => mk(id, n)));
// the retreat's rowers (B-30, 2026-12-22): a Chu man at the oars of each of the four boats the lens sees, and of the five fleet boats nearest the levee: clip 20's own seats and strokes
const ROWM = await all(Array.from({ length: 9 }, (_, k) => ['chuSwordsman0', 'rowC' + k]).map(([id, n]) => mk(id, n)));
// (round 4, 2026-12-22: every boat the lens sees carries a rower and seated men: 12 more Chu men, set on clip 20's SEATS)
const RIDM = await all(Array.from({ length: 12 }, (_, k) => mk('chuSwordsman0', 'rideC' + k)));
for (const f of RIDM) for (const key of Object.keys(f.props ?? {})) if (f.props[key]) f.props[key].visible = false;
for (const f of ROWM) for (const key of Object.keys(f.props ?? {})) if (f.props[key]) f.props[key].visible = false;
const GUARD_IDS = ['qiSwordsman0', 'luShield0', 'yanScout1', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'];
const guards = await all(Array.from({ length: 12 }, (_, i) => mk(GUARD_IDS[i % 6], 'g' + i)));
for (const f of guards) for (const k of ['sword', 'weapon', 'spear', 'bow', 'axe']) if (f.props?.[k]) f.props[k].visible = false;      // (an amphitheatre of shields: the swords at their sides went into their shins, the scout's grips-through)
for (const f of [cvA, cvB]) for (const k of ['sword', 'weapon', 'spear', 'shield']) if (f.props?.[k]) f.props[k].visible = false;
for (const f of [haldor, galen, bors, lucian, corin, aaron, duke, sorin, envoy]) for (const k of ['sword', 'weapon', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']) if (f.props?.[k]) f.props[k].visible = false;     // (peace at the Assembly; the bows, swords and crops hung into the stone: the scout's HELD. George's staff and Tusker's axe stay)
if (envoy.props?.decree) envoy.props.decree.visible = false;       // (both his hands are on the tray: the decree card in his right hand went 4.7 cm into his forearm, the grips check)
for (const f of [hA]) for (const k of ['sword', 'weapon']) if (f.props?.[k]) f.props[k].visible = false;
{ const ax = tusker.props?.axe ?? tusker.props?.weapon ?? tusker.props?.sword; if (ax) { ax.userData.hold = 'upright'; ax.visible = true; } }      // (Tusker's axe carried upright, as a spear is: guideline 10)
const horseOf = { george: R.createRideHorse({ name: 'hgeorge', coat: 'white', size: 1.68 }), lucian: R.createRideHorse({ name: 'hlucian', coat: 'chestnut', size: 1.6 }), corin: R.createRideHorse({ name: 'hcorin', coat: 'chestnut', size: 1.6 }), aaron: R.createRideHorse({ name: 'haaron', coat: 'white', size: 1.6 }),
  hA: EC.warhorse({ name: 'hhA', coat: 'white' }), bors: EC.warhorse({ name: 'hbors', coat: 'chestnut' }), cvA: EC.warhorse({ name: 'hcvA', coat: 'chestnut' }), cvB: EC.warhorse({ name: 'hcvB', coat: 'chestnut' }) };
for (const h of Object.values(horseOf)) { scene.add(h); h.visible = false; }
const rid = { george, lucian, corin, aaron, hA, bors, cvA, cvB };
const QIF = await makeQiFoot(mk, EC.realmShield);   // (re-pointed 2026-12-18: three of Qi's foot with their boards for flashQ)
const cast = [haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker, envoy, hA, cvA, cvB, vil, viraF, ...ROWM, ...RIDM, ...guards, ...QIF];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const LABEL = (from, to, en, zh) => ({ from, to, text: `${en}  ·  ${zh}` });
const story = { id: 'broken-blocks-3-clip22', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Grand Assembly', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.line + 1.5, duration: END, fps: FPS, lines: LINES,
  labels: [LABEL(.3, 2.8, 'Suncrown Bluff', '葵丘'), LABEL(3.3, 4.8, 'George of Jin', '晋国乔治'), LABEL(4.9, 6.3, 'Tusker-Khan of Jin', '晋国獠牙汗'), LABEL(6.4, 7.7, 'Duke Lucian of Luvale', '鲁庄公'), LABEL(7.8, 9.0, 'Corin of Luvale', '曹刿'),
    LABEL(9.1, 10.4, 'Lord Aaron of Yan', '燕庄公'), LABEL(10.5, 11.9, 'The Duke of Westmarch', '卫国公'), LABEL(12.0, 13.4, 'Sorin of Sorrel', '宋襄公'), LABEL(28.2, 30.2, 'The Royal Envoy', '周室使臣')] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR']) delete q[k]; return q; };
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const keysOfPose = q => Object.fromEntries(['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'look', 'lookAmt', 'shrugL', 'shrugR', 'liftL', 'liftR'].filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const poser = fig => q => { const { x, z, yaw, y, phase, stride, run, back, ...rest } = q; act(fig, { x, z, yaw, y: y ?? gA(x, z), phase: phase ?? 0, stride: stride ?? 0, run, back }, tNow, rest); };
/** the figure standing at a mark (world x, z, yaw; y from the ground there unless the mark gives it) */
function stand(fig, mark, base, t) { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base); fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...r.q, y }); }
/** the figure walking (runStyle's arms) on the steps' smoothed ground; `carry`: arm keys of a thing carried upright (the cast page's hold) */
function walk(fig, g, t, base, carry = {}) { const y = gSmooth(g.x, g.z); fig.visible = true; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...upper(base), ...A.runStyle(g, {}), ...carry, y }); }
const UPR = h => ({ ['arm' + h]: [.42, .1, 0], ['elbow' + h]: 1.25 });                       // an axe or a staff upright at the hip, the forearm up (the cast page's hold)
const handOfProp = (f, ks) => { const p = ks.map(k => f.props?.[k]).find(Boolean); return p && p.parent === f.handL ? 'L' : 'R'; };
const mixP = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));

// ================================================================== the lords: horses at the foot, the dismount, the climb to the line
const FOOT_Z = 36.0, START_Z = 42.4, LINE_Z = 8.6;
// ---- B-28 (2026-12-22): everyone who climbs the bluff's steps walks them foot by foot (stairs.js, tested in node against the tread boxes: no leg part more than 2 cm in a block), never slid on a ramp
const TOP = z => bluffStepTop(z);
const ZEND = LINE_Z + .3;
/** plan the climb of walker L from a standing place (world x0, place zS) at tS, to stand at the line by about tEnd: gait L.G, the lateral x(z) by L.xAt */
function planClimb(L, { x0, zS, tS, tEnd, lane, xl }) {
  const base = { O: [x0, zS + OZs], zStart: zS, zEnd: ZEND, top: TOP, t0: tS };
  const n = bluffClimb(L.fig, { ...base, step: .2 }).steps.length, step = clamp((tEnd - tS) / n, .16, .2);
  L.G = bluffClimb(L.fig, { ...base, step, swing: step + .04 }); L.step = step; L.climbEnd = L.G.to;
  L.xAt = z => z > 33 ? x0 : z > 29 ? lerp(x0, lane, (33 - z) / 4) : z > 11.4 ? lane : lerp(lane, xl, clamp((11.4 - z) / 2.8));
}
/** the climbing walker: the gait's legs and hips, x from the lane's line, facing north; carry = the arm keys of a held staff or axe */
function climbAt(L, f, t, base, carry = {}, yaw = NORTH) {
  const p = L.G.at(t), x = L.xAt(p.z - OZs); f.visible = true;
  const q = { ...upper(base), lean: (base.lean ?? 0) + p.lean, legL: p.legL, legR: p.legR, kneeL: p.kneeL, kneeR: p.kneeR, legLz: p.legLz, legRz: p.legRz, ...carry, y: p.y };
  act(f, { x, z: p.z, yaw, phase: 0, stride: 0, y: p.y }, t, q);
}
const LORDS = [
  { n: 'george', fig: george, hx: 4.5, off: E.OFF_G, lane: 2.7, line: 6.0, arr: 19.7, delay: .2 }, { n: 'lucian', fig: lucian, hx: -1.5, off: E.OFF_L, lane: -1.9, line: -4.2, arr: 18.2, delay: .2 },
  { n: 'corin', fig: corin, hx: -4.5, off: E.OFF_C, lane: -3.0, line: -6.0, arr: 18.0, delay: .2 }, { n: 'aaron', fig: aaron, hx: 1.5, off: E.OFF_A, lane: -.8, line: -2.4, arr: 18.5, delay: .2 }];
const mountOf = {};
for (const k of Object.keys(rid)) mountOf[k] = R.createMount(horseOf[k], rid[k], q => { const { x, z, yaw, ...rest } = q; act(rid[k], { x, z, yaw }, tNow, rest); });
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(90 + i, REST, f.name === 'tusker' ? .015 : .03)]));
for (const L of LORDS) {
  const a = W(L.hx, START_Z), b = W(L.hx, FOOT_Z);
  L.path = R.ridePath([[0, a.x, a.z], [E.ARRIVE, b.x, b.z, { stop: true }], [END + 10, b.x, b.z, { stop: true }]], { horse: horseOf[L.n], groundAt: gA, yaw0: NORTH, phase: .2 });
  L.OFF = R.getOff(horseOf[L.n], L.fig, L.path, { at: L.off, groundAt: gA, wide: true });
  L.tLand = frameAt(L.OFF.stand + .1);
  const o = L.OFF(L.tLand), q0 = { x: o.x, z: o.z, yaw: o.yaw };
  const lane = W(L.lane, 0).x, tS = L.tLand + L.delay, xl = W(L.line, 0).x;
  const pts = [[q0.x, q0.z], [q0.x, W(0, 32.0).z], [lane, W(0, 29.0).z], [lane, W(0, 15.6).z], [lane, W(0, 11.4).z], [xl, W(0, LINE_Z).z]];
  const lens = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = lens.reduce((x, y) => x + y, 0);
  const keys = [[0, q0.x, q0.z, { yaw: q0.yaw }], [tS, q0.x, q0.z, { yaw: q0.yaw }]]; let cum = 0;
  pts.slice(1).forEach((p, i) => { cum += lens[i]; keys.push([+(tS + (L.arr - tS) * cum / tot).toFixed(3), p[0], p[1], { yaw: i >= pts.length - 2 ? NORTH : headingOf(p[0] - pts[i][0], p[1] - pts[i][1]) }]); });
  keys.push([END + 30, xl, pts.at(-1)[1], { yaw: NORTH }]);
  L.walk = route(keys, { leg: L.fig, turnTime: .5 }); L.q0 = q0; L.tot = tot;
  planClimb(L, { x0: q0.x, zS: q0.z - OZs, tS, tEnd: L.arr, lane, xl }); L.tS = tS;
}
const seated = (t, k) => ({ ...keysOfPose(idle[rid[k].name](t)), lean: -.05 });
function lordAt(L, t) {
  const hh = horseOf[L.n], f = L.fig;
  if (t < L.off) { const st = L.path.at(t); hh.pose(st); mountOf[L.n].ride(st, { hands: 'reins', path: L.path, extra: seated(t, L.n) }); hh.visible = true; return; }
  const q = t < L.tLand ? L.OFF(t) : null; if (q) { hh.pose(L.OFF.horse(L.path.at(t), t)); hh.visible = true; poser(f)(L.n === 'george' ? { ...q, ...UPR(handOfProp(george, ['staff', 'weapon', 'sword'])) } : q); L.OFF.finish(q); return; }
  hh.pose(L.path.at(t)); hh.visible = true;
  const hold = L.n === 'george' ? UPR(handOfProp(george, ['staff', 'weapon', 'sword'])) : {};
  if (t < L.tS - .25) { stand(f, { x: L.q0.x, z: L.q0.z, yaw: L.q0.yaw }, L.n === 'george' ? A.addPose(idle[f.name](t), hold) : idle[f.name](t), t); return; }
  climbAt(L, f, t, idle[f.name](t), hold, lerpA(L.q0.yaw, NORTH, sm(L.tS - .25, L.tS + .35, t)));
}
// Duke Lucian... the Duke of Westmarch, Sorin and Tusker are already at the foot when the riders come in: they walk with the column
const FOLK = [
  { n: 'duke', fig: duke, from: [-8.2, 33.6], lane: .5, line: 2.4, start: 7.6, arr: 19.0 }, { n: 'sorin', fig: sorin, from: [11.6, 33.6], lane: 1.5, line: 4.2, start: 8.0, arr: 19.3 },
  { n: 'tusker', fig: tusker, from: [9.6, 34.2], lane: 3.4, line: 8.3, start: 7.4, arr: 20.1 }];      // (starts 1.5-3.2 s earlier than before: the lateral walk to the lane, then the climb foot by foot; the lane x of Tusker 3.9 -> 3.4: his foot was over the steps' edge)
for (const L of FOLK) {
  const a = W(...L.from), lane = W(L.lane, 0).x, xl = W(L.line, 0).x, y0 = headingOf(lane - a.x, 0), tLat = L.start + abs(lane - a.x) / 2.4, tS = tLat + .5;
  L.walk = route([[0, a.x, a.z, { yaw: y0 }], [L.start, a.x, a.z, { yaw: y0 }], [+tLat.toFixed(3), lane, a.z, { yaw: y0 }], [+tS.toFixed(3), lane, a.z, { yaw: NORTH }], [END + 30, lane, a.z, { yaw: NORTH }]], { leg: L.fig, turnTime: .5 }); L.a = a; L.y0 = y0;
  planClimb(L, { x0: lane, zS: a.z - OZs, tS, tEnd: L.arr, lane, xl }); L.tS = tS;
}
const tuskerHold = UPR(handOfProp(tusker, ['axe', 'weapon', 'staff'])), georgeHold = UPR(handOfProp(george, ['staff', 'weapon', 'sword']));
function folkAt(L, t) { const f = L.fig, hold = L.n === 'tusker' ? tuskerHold : {};
  if (t >= L.tS - .1) { climbAt(L, f, t, idle[f.name](t), hold); return; }
  const g = L.walk(t);
  if ((g.stride ?? 0) > .01) walk(f, g, t, idle[f.name](t), hold); else stand(f, { x: g.x, z: g.z, yaw: g.yaw }, L.n === 'tusker' ? A.addPose(idle[f.name](t), hold) : idle[f.name](t), t); }

// ---- the line (FACE S5: every face its own) and the altar (FACE S6)
const LINE_X = { corin: -6.0, lucian: -4.2, aaron: -2.4, duke: 2.4, sorin: 4.2, george: 6.0, tusker: 8.3 };
const ALTAR = { haldor: [0, .2], galen: [-1.5, .3], bors: [1.5, .3] };
const altarMark = n => { const w = W(...ALTAR[n]); return { x: w.x, z: w.z, yaw: SOUTH, y: ALT }; };
const POSE = {};
for (const L of LORDS) POSE[L.n] = (f, t) => lordAt(L, t);
for (const L of FOLK) POSE[L.n] = (f, t) => folkAt(L, t);
// Aaron leans toward Lucian (his head turned to him) while the fanfare fades and he speaks; Lucian watches the altar and smiles
POSE.aaron = (f, t) => { lordAt(LORDS[3], t); if (t >= S.aaronA - .6 && t < S.lucEnd) { const k = sm(S.aaronA - .6, S.aaronA + .2, t) * (1 - sm(S.luc2 - .3, S.luc2 + .3, t)); if (k > .01) stand(f, { x: W(LINE_X.aaron, 0).x, z: W(0, LINE_Z).z, yaw: NORTH }, A.addPose(idle.aaron(t), { headYaw: .5 * k, tilt: -.05 * k, lean: .02 * k }), t); } };
for (const n of ['haldor', 'galen', 'bors']) POSE[n] = (f, t) => stand(f, altarMark(n), idle[n](t), t);
// ---- the lords at the horns (sweep B-18, 2026-12-20): each in his own time and way, only in the fanfare shot (25.5-28): FACIAL_ACTING's turn of the head, BODY_ACTING's bow (a lean from the hips, the head going down with it), a whisper to the neighbour (head and tilt toward him)
// headYaw + is toward west (the left of a man facing north); at = seconds after the horns' first blast; a bow is held ~1 s
const REACT = {
  corin:  { at: .25, yaw: -.75, hold: 1.5, bow: 0, pitch: .08 },      // looks east along the line, chin up, toward the horns' side
  lucian: { at: .75, yaw: .0, hold: 1.4, bow: .32 },                   // bows his head and shoulders to the Emperor's horns
  aaron:  { at: .45, yaw: -.8, hold: 1.7, bow: 0, pitch: .06 },        // turns toward the sound, then (his own beat) is surprised
  duke:   { at: 1.0, yaw: -.9, hold: 1.2, bow: 0, lean: .04, tilt: .05 },   // a whisper to Sorin: head and shoulder toward him
  sorin:  { at: 1.15, yaw: .95, hold: 1.2, bow: 0 },                   // listens, then glances back at the Duke
  george: { at: .35, yaw: 0, hold: 1.5, bow: .3 },                     // bows with a grin, a beat before the rest
  tusker: { at: .6, yaw: -1.0, hold: 1.6, bow: 0, pitch: .12 } };      // turns his face away, chin up: he is not impressed
const reactAt = (n, t) => { const r = REACT[n]; if (!r) return {}; const a = E.FANFARE + r.at, k = sm(a, a + .35, t) * (1 - sm(a + r.hold, a + r.hold + .45, t)); if (k < .002) return {};
  return { headYaw: r.yaw * k, headPitch: ((r.pitch ?? 0) - (r.bow ? .18 : 0)) * k, lean: ((r.lean ?? 0) + r.bow) * k, spine: r.bow * .5 * k, tilt: (r.tilt ?? 0) * k }; };
for (const n of Object.keys(REACT)) { const base = idle[n]; idle[n] = t => { const r = reactAt(n, t); return r.headYaw === undefined ? base(t) : A.addPose(base(t), r); }; }

// ---- the guards' ring (CROWD S1 standArc, short): twelve on the middle terrace, facing in
const RING_R = 14.4, RING_A = Array.from({ length: 12 }, (_, i) => ([-135, -90, -45, 0][Math.floor(i / 3)] + [-9, 0, 9][i % 3]) * PI / 180);      // (on the plaza's rim, three to a gap between the pillars)
const ringMark = i => { const a = RING_A[i], x = cos(a) * RING_R, z = sin(a) * RING_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z) }; };
guards.forEach((g, i) => { POSE[g.name] = (f, t) => stand(f, ringMark(i), idle[f.name](t), t); });

// ---- the Envoy climbs the central steps with the tray (I-10: both hands on its handles, walked)
const EA = W(0, 26.5), EG = bluffClimb(envoy, { O: [EA.x, EA.z], zStart: 26.5, zEnd: 13.0, top: TOP, t0: E.ENVOY, step: .22, swing: .26, lean: .1 });      // (B-28: the Envoy climbs foot by foot, the tray before him)
const ENV = t => { const p = EG.at(t); return { x: p.x, z: p.z, yaw: NORTH, stride: 0, phase: 0, gait: p, ground: p.y }; };
const TRAY = sets.tray; const TRAY_CARRY = { drop: .385, fwd: .5 };
const kit = makeBowKit({ scene, TRAY });      // (B-29, 2026-12-22: the dragon bow lies across the tray's corners on a crimson cloth, the item card gone; bowKit.js)
// (sweep B-15, 2026-12-20: the ramp y put his front foot 0.3-0.5 m into a stair block at 29.8 and 31.0; he now stands on the real tread under him, looking .4 m ahead, the rise eased over .3 s as he steps up)
POSE.envoy = (f, t) => { const g = ENV(t), p = g.gait, base = noArms(upper(idle.envoy(t))), y = p.y;
  const q = { ...base, lean: (base.lean ?? 0) + p.lean, legL: p.legL, legR: p.legR, kneeL: p.kneeL, kneeR: p.kneeR, legLz: p.legLz, legRz: p.legRz }, w = { x: g.x, z: g.z, yaw: g.yaw, phase: 0, stride: 0, y };
  f.visible = true; act(f, w, t, { ...q, y }); const h = K.trayBefore(f, TRAY, TRAY_CARRY); TRAY.update(t); act(f, w, t, { ...q, ...h.ik, y }); };

// ================================================================== the flashes (9 frames each: PLAN 4.4)
const spriteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.25, 'rgba(255,214,140,.7)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
const mkSprite = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); s.frustumCulled = false; scene.add(s); s.visible = false; return s; };
const sunS = mkSprite(), pingS = mkSprite();
// ---- G: clip 2's gate, third blow: the leaves fling in, the splinters, the dust, the snow; the ram at the oak
// (2026-12-24: clip 2's own lamps at the gate, clip02/lamps.js: the passage's lantern, one of the gate's and the yard's brazier light the leaves and the ram; the ram's own light is left out, its frame is hidden outside the flash)
const LAMPS = hangGateLamps(sets, E2T.BLOWS, { people: ['crown', 'outerE', 'brazier'] });
const t2of = t => E2T.BLOWS[2] - .1 + (t - S.flashG);
function flashG(t) { const t2 = t2of(t);
  sets.gate.userData.leaves[0].rotation.y = leafAngle(t2, E2T.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(t2, E2T.BLOWS, 1);
  sets.ram.frame.position.copy(YA(GATE.x, 4, RAM_HIT)); sets.ram.trunk.position.z = 0; sets.burstAt(t2); sets.dustAt(t2); sets.flurryAt(t2); LAMPS.at(t2); }
// ---- Q (re-pointed 2026-12-18): the new clip 3's heroLow and its PING: Qi's host halted on the open snow before Yan's south gate at dawn, Haldor mounted before his
// centre facing the gate, the azure and the crimson banners at his sides, three of Qi's foot with their boards before him (yanBattle/flashes.js QI_DAWN, as clip 8's flashA)
const gSm9 = (x, z) => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]]) a += gA(x + dx, z + dz); return a / 9; };
const SEATSQ = { hA: QI_DAWN.seats.haldor, bors: QI_DAWN.seats.bors, cvA: QI_DAWN.seats.bearA, cvB: QI_DAWN.seats.bearB };   // (re-pointed 2026-12-18: Haldor before Qi's centre on the open snow, the bearers at his sides)
const still = (k, [x, z]) => { const a = YW(x, z); return R.ridePath([[0, a.x, a.z, { stop: true }], [END + 10, a.x, a.z, { stop: true }]], { horse: horseOf[k], groundAt: gSm9, yaw0: QI_DAWN.yaw }); };
const crest3 = Object.fromEntries(Object.entries(SEATSQ).map(([k, v]) => [k, still(k, v)]));
const t3of = t => YM.PING - .1 + (t - S.flashQ);
const FOOT_IDLE = footIdles(QIF, REST);
{ const banner = (hand, cloth, trim) => carriedBanner(hand, cloth, trim);      // (the shared banner.js: bar and cloth beside the pole, B-27)
  banner(cvA.handR, 0x1e5fbf, 0xd8b040); banner(cvB.handR, 0xb02020, 0xd8b040); }
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = { hA: upOf(hA, 0), bors: upOf(bors, 1), cvA: upOf(cvA, 2), cvB: upOf(cvB, 3) };      // (the bearers hold their banners upright in the fist, as clip 8's: the scout's GRIP)
let buckleObj = null; hA.traverse(o => { if (!buckleObj && o.name === 'gold buckle') buckleObj = o; });
const glint = t3 => { sunS.visible = false;   // (no sun over a crest: the new clip 3's dawn is the light itself)
  const d = t3 - YM.PING, f = d < -.05 ? 0 : d < .12 ? sm(-.05, .12, d) : Math.exp(-(d - .12) / .35); pingS.visible = f > .01 && !!buckleObj; if (buckleObj) { hA.updateMatrixWorld(true); pingS.position.copy(buckleObj.getWorldPosition(V(0, 0, 0))); } pingS.scale.setScalar(1.7 * f + .1); pingS.material.opacity = min(1, f); };
const heroLow = t3 => { const st = crest3.hA.at(t3), g = gA(st.x, st.z); return QI_DAWN.lens(st, g, gA, max(0, t3 - (YM.PING - .1))); };   // (the new clip 3's heroLow: low in front of him, looking up)
function flashQ(t) { const t3 = t3of(t); QIF.forEach((f, i) => { const m = YW(...QI_DAWN.foot[i]); stand(f, { x: m.x, z: m.z, yaw: QI_DAWN.yaw }, FOOT_IDLE[i](t), t); }); for (const k of Object.keys(SEATSQ)) { const st = crest3[k].at(t3); horseOf[k].pose(st); horseOf[k].visible = true;
  mountOf[k].ride(st, { hands: k === 'cvA' || k === 'cvB' ? 'left' : 'reins', path: crest3[k], extra: { ...keysOfPose(REST), lean: -.05, ...(UPS[k] ?? {}) } }); } glint(t3); }   // (the PING after the riders are posed: it sits on this frame's buckle)
// ---- K: Kestrel's peace altar (episode 2's: its platform and altar): Corin's blade out behind Haldor (a stand-in for episode 2's clip 19 `blade`, staged from its description)
const KP = { hx: -.4, hz: 3.0 };
function flashK(t) { const sw = corin.props?.sword ?? corin.props?.weapon; if (sw) sw.visible = true;        // (the blade is the flash: seen)
  const y = gA(KW(KP.hx, KP.hz).x, KW(KP.hx, KP.hz).z), h = KW(KP.hx, KP.hz), c = KW(KP.hx + .05, KP.hz - .95);
  stand(hA, { x: h.x, z: h.z, yaw: SOUTH, y }, idle.hA(t), t);
  stand(corin, { x: c.x, z: c.z, yaw: SOUTH, y }, A.addPose(idle.corin(t), UPR('R')), t); }
const armOf = s_ => Object.fromEntries(['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL'].filter(n => s_[n] !== undefined).map(n => [n, s_[n]]));
// ---- H: the houses rising (pockets.js: Stonehill's hill built in this world, clip 12's four houses and its `walls` lens, the houses stand part built, no block rising in the 9 frames: B-17)
const houses = await raiseHouses(scene);
const [OXh, , OZh] = placeAt3('stonehill', [0, 0, 0]), SHP = (x, y, z) => V(...placeAt3('stonehill', [x, y, z])), GH = gA(OXh + 6.5, OZh - 6.5);
const HK = [[.22, .55], [.42, .8], [.1, .45], [.32, .68]];
function flashH(t) { houses.forEach((h, i) => h.set(HK[i][0], 0))      /* B-17 (2026-12-20): the houses stand as they are; no block rises but the one in the mason's hand */;
  stand(vil, { x: OXh + 5.0, z: OZh - 9.0, yaw: WEST }, idle.vil(t), t); }
// ---- C: Chu rowing away (re-pointed 2026-12-20 to the new clip 20's `row`: the long boats of clip 13 pushing off from the Heron's shallows and rowing east toward Fenwall, oars going, a Chu man aboard the lead boat; the Heron is Reedford's own, built into this world)
const [OXr, , OZr] = placeAt3('reedford', [0, 0, 0]);
const HB = createHeronBoats(scene, [OXr, OZr]);
const ROWU = 1.25;      // (seconds since the push at the cut: they are turned about and under way, as clip 20's `row` holds them)
const ROWSIT = A.addPose(REST, { hips: [0, -.03, .42], headPitch: .1 });
const VIRA_AT = { x: -1.75, z: -.45, yaw: Math.atan2(.75, -.66) };      // (clip 20's mark for Vira in the lead boat, in the boat's frame: she faces the spit and the bank she has left)
const FLG = HB.far.at(-1).g;
const RIDE_SEATS = [[0, 0], [1, 2], [1, 3], [2, 0], [2, 2], [3, 0], [3, 3]];      // [hero boat, SEATS index]: Vira's boat (0) has her and the rower, the other three two each
const CROUCH = A.addPose(REST, { lean: .17, spine: .1, headPitch: .16, hips: [0, -.02, .46] });
// the five fleet boats the levee lens sees at the middle of the flash: inside its cone (the lead boat's bearing +-38 deg), nearest first (round 4, 2026-12-22: chosen by distance alone they were boats behind the lens, and the four seen at the left stood empty)
const NEAR5 = (() => { const tm = 24.9 + ROWU + .55, b0 = boatAt(0, tm), a0 = Math.atan2(b0.z + 5.2, b0.x + 2 - 78.6); return Array.from({ length: FLEET20.length - HERO20 }, (_, k) => k + HERO20).map(i => { const b = boatAt(i, tm), d = Math.hypot(b.x - 78.6, b.z + 5.2); let da = Math.atan2(b.z + 5.2, b.x - 78.6) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); return { i, d, in: Math.abs(da) < .66 && d < 52 }; }).filter(o => o.in).sort((p, q) => p.d - q.d).slice(0, 5).map(o => o.i); })();
/** a rower at his oars in boat st (frame of the group g): the hero boats' fists go to the oar grips, the fleet's to the oars' reach */
function rowerIn(f, g, st, mark, t, B_ = null) { const [x, z, yaw] = mark, face = -Math.sin(yaw), k = st.rowing ? Math.sin(st.ph) * face : 0, y = mark[3] ?? BDECK;
  const body = A.addPose(ROWSIT, { lean: .07 + .1 * k, spine: .03 * k, headPitch: -.08 - .16 * k });      // (2026-12-22: the back no longer bends the head out of the picture: lean .07-.17 and the head lifts as he leans to the catch) f.visible = true; if (f.parent !== g) g.add(f);
  const w = { phase: 0, stride: 0, x, z, yaw, y }; act(f, w, t, { ...body, y });
  if (B_ && st.up < .5) { f.updateMatrixWorld(true); g.updateMatrixWorld(true); const ht = f.height ?? 2.125, out = { ...body }, right = face > 0 ? B_.bm.leftOar : B_.bm.rightOar, left = right === B_.bm.leftOar ? B_.bm.rightOar : B_.bm.leftOar;
    for (const [side, oar] of [['L', left], ['R', right]]) { const p = f.worldToLocal(oar.userData.grip.getWorldPosition(new T.Vector3())); Object.assign(out, A.reach(f, out, { side, at: [p.x / ht, p.y / ht, -p.z / ht], blade: null })); }
    act(f, w, t, { ...out, y }); }
  else if (!B_) { const wv = st.rowing ? Math.sin(st.ph) : 0, up = st.up > .5; act(f, w, t, { ...body, armR: up ? .6 : .95 - .3 * wv, armL: up ? .6 : .95 - .3 * wv, elbowR: up ? .8 : .45 + .4 * Math.max(0, wv), elbowL: up ? .8 : .45 + .4 * Math.max(0, wv), y }); } }
function flashC(t) { HB.hide(); const u = ROWU + (t - S.flashC); HB.rowing(u); const tt = 24.9 + u; FLG.updateMatrixWorld(true);
  HB.boats.forEach((B_, i) => { const st = boatAt(i, tt); rowerIn(ROWM[i], B_.g, st, i === 0 ? [-.95, 0, -PI / 2, .3] : ROWER, t); });
  NEAR5.forEach((bi, k) => { const st = boatAt(bi, tt), p = seatIn(st, ROWER); rowerIn(ROWM[4 + k], FLG, st, [p.x, p.z, p.yaw, p.y], t); });
  const sit = (f, g, x, z, yaw, y, j) => { f.visible = true; if (f.parent !== g) g.add(f); act(f, { x, z, yaw, y }, t, { ...CROUCH, headYaw: .35 * Math.sin(t * .5 + j * 2.1), headPitch: .1 - .15 * ((j * 7) % 3 === 0), y }); };
  RIDE_SEATS.forEach(([bi, si], j) => { const [x, z, yaw] = SEATS20[si]; sit(RIDM[j], HB.boats[bi].g, x, z, yaw, BDECK, j); });
  NEAR5.forEach((bi, k) => { const st = boatAt(bi, tt), [si] = [[1, 3, 0, 2, 4][k]], p = seatIn(st, SEATS20[si]); sit(RIDM[7 + k], FLG, p.x, p.z, p.yaw, p.y, 7 + k); });
  const B0 = HB.boats[0].g; viraF.visible = true; if (viraF.parent !== B0) B0.add(viraF); act(viraF, { x: VIRA_AT.x, z: VIRA_AT.z, yaw: VIRA_AT.yaw, y: BDECK }, t, { ...idle.vira(t), y: BDECK }); }
const rowCam = t => { const p = HB.rowAt(0, ROWU + (t - S.flashC)); return { pos: HB.RG(78.6, HTOP + 1.7, -5.2), look: HB.RG(p.x + 2, HWATER + 1.3, p.z - 1), fov: 40, roll: 0 }; };      // (clip 20's `row` lens: from the levee, looking at the lead boat as it pulls away)
POSE.hA = () => {}; POSE.cvA = () => {}; POSE.cvB = () => {}; POSE.vil = () => {}; POSE.vira = () => {}; for (const f of [...ROWM, ...RIDM]) POSE[f.name] = () => {};

// ================================================================== which figures are in which shot
const LORDS_ALL = ['george', 'tusker', 'lucian', 'corin', 'aaron', 'duke', 'sorin'], TRIO = ['haldor', 'galen', 'bors'], RINGG = guards.map(g => g.name);
const VIS = { banners: [], foot: ['george', 'lucian', 'corin', 'aaron', 'duke', 'sorin', 'tusker'], offClose: ['george', 'lucian', 'corin', 'aaron', 'tusker', 'duke', 'sorin'], climb: LORDS_ALL, ring: RINGG, line: LORDS_ALL, altar: TRIO, fanfare: [...LORDS_ALL, ...TRIO],
  envoy: ['envoy'], aaronA: ['aaron', 'lucian', 'corin', 'duke'], aaronB: ['aaron', 'lucian'], luc0: ['lucian', 'aaron'], luc1: ['lucian'], luc2: ['lucian', 'aaron', 'corin', ...TRIO], luc3: ['lucian', 'aaron'], luc4: ['lucian', 'aaron', 'duke'], lucEnd: [...LORDS_ALL, ...TRIO],
  flashG: [], flashK: [], flashQ: [], flashH: [], flashC: [] };
const HORSES = { foot: ['george', 'lucian', 'corin', 'aaron'], offClose: ['george', 'lucian', 'corin', 'aaron'], climb: ['george', 'lucian', 'corin', 'aaron'] };
function bodiesAt(t) {
  tNow = t; const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []); { const sw = corin.props?.sword ?? corin.props?.weapon; if (sw && nm !== 'flashK') sw.visible = false; }
  for (const f of cast) f.visible = false; for (const h of Object.values(horseOf)) h.visible = false; TRAY.group.visible = false; sunS.visible = false; pingS.visible = false; HB.hide();
  sets.bannersAt(t);
  if (nm === 'flashG') { flashG(t); return; } if (nm === 'flashQ') { flashQ(t); return; } if (nm === 'flashK') { flashK(t); return; } if (nm === 'flashH') { flashH(t); return; } if (nm === 'flashC') { flashC(t); return; }
  for (const n of vis) { const f = byName[n]; if (f) POSE[n]?.(f, t); }
  const showH = new Set(HORSES[nm] ?? []); for (const L of LORDS) { if (!showH.has(L.n)) horseOf[L.n].visible = false; }
}

// ================================================================== the faces
const actors = { lucian, aaron, george, tusker, corin, duke, sorin, envoy, haldor, galen, bors };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { lucian: 'smile', aaron: 'calm', george: 'smile', tusker: 'contempt', corin: 'resolve', duke: 'calm', sorin: 'notice', envoy: 'calm', haldor: 'resolve', galen: 'calm', bors: 'resolve' },
  beats: [{ who: 'george', t: E.OFF_G + .5, emotion: 'joy', amount: .7 }, { who: 'lucian', t: S.offClose + .4, emotion: 'smile', amount: .9 }, { who: 'corin', t: S.offClose + 1.2, emotion: 'resolve', amount: .8 },
    { who: 'aaron', t: S.line + .1, emotion: 'surprise', amount: .6 }, { who: 'duke', t: S.line + .4, emotion: 'joy', amount: .7 }, { who: 'sorin', t: S.line + .8, emotion: 'notice', amount: .8 }, { who: 'tusker', t: S.line + 1.2, emotion: 'contempt', amount: .6 },
    { who: 'haldor', t: S.altar + .2, emotion: 'resolve', amount: 1 }, { who: 'galen', t: S.altar + .2, emotion: 'calm', amount: 1 }, { who: 'bors', t: S.altar + .2, emotion: 'resolve', amount: .7 },
    { who: 'aaron', t: E.FANFARE + 1.5, emotion: 'surprise', amount: .8 }, { who: 'lucian', t: S.aaronA + 5.0, emotion: 'smile', amount: .9 },
    { who: 'aaron', t: S.aaronA + 8.0, emotion: 'surprise', amount: 1 }, { who: 'aaron', t: S.aaronB + .4, emotion: 'joy', amount: .5 }, { who: 'lucian', t: S.luc2, emotion: 'smile', amount: 1 }],
  lines: LINES.map(l => ({ ...l, to: l.to ?? (l.who === 'aaron' ? 'lucian' : 'haldor'), emotion: l.emotion ?? (l.who === 'aaron' ? 'surprise' : 'smile'), amount: .7, after: l.after ?? (l.who === 'aaron' ? 'joy' : 'smile') })) });
const FACES = { foot: ['george', 'tusker', 'lucian'], offClose: ['lucian', 'corin', 'aaron'], climb: ['george', 'lucian', 'corin'], ring: [], line: ['corin', 'lucian', 'aaron', 'duke', 'sorin', 'george', 'tusker'], altar: TRIO, fanfare: [], envoy: ['envoy'],
  aaronA: ['aaron', 'lucian', 'corin', 'duke'], aaronB: ['aaron'], luc0: ['lucian', 'aaron'], luc1: ['lucian'], luc2: ['lucian', 'aaron', 'haldor'], luc3: ['lucian'], luc4: ['lucian', 'aaron', 'duke'], lucEnd: ['lucian', 'haldor', 'galen', 'bors'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
// the six realms' hosts round the bluff (B-32, 2026-12-21: suncrownHost.js, one module for clips 1 and 22-25: the same army stands there all day)
const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });
const directors = { suncrown: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light(); kit.onTray(); kit.bow.update(t); host.at(t, {}); } };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const gZ = (x, z) => groundS(x, z);
const flight = Camera.flight([{ t: S.climb, pos: P(11, 26, 49).toArray(), look: P(0, 8, 27).toArray(), fov: 40, roll: 0 }, { t: S.climb + 3.4, pos: P(9, 19, 44).toArray(), look: P(0, 7, 25).toArray(), fov: 38, roll: 0 }, { t: S.climb + 7.0, pos: P(7, 14, 40).toArray(), look: P(0, 9, 19).toArray(), fov: 38, roll: 0 }]);
const stepY = z => 6 + clamp((33 - z) / 18) * 8;      // (the steps as the ramp the walkers climb: the lens on the stepped ground jerked once a stair, the scout's JITTER)
const closeC = t => { const k = clamp((t - S.climb) / 7), lz = lerp(31, 13.5, k); return { pos: P(-.4, stepY(lz + 5.5) + 2.0, lz + 5.5), look: P(0, stepY(lz) + 1.4, lz), fov: 40, roll: 0 }; };
const ringCam = t => { const k = sm(S.ring, S.ring + 3.0, t), a = lerp(-52, 10, k) * PI / 180, gx = cos(a) * RING_R, gz = sin(a) * RING_R; return { pos: P(-cos(a) * 6, PY + 3.4, -sin(a) * 6), look: P(gx, PY + 1.3, gz), fov: 40, roll: 0 }; };      // (from over the altar's far side, turning with the arc)
const lineCam = t => { const k = sm(S.line + .2, S.line + 3.3, t), x = lerp(-5.6, 7.8, k); return { pos: P(x, PY + 1.5, 4.8), look: P(x + .3, PY + 1.65, LINE_Z), fov: 46, roll: 0 }; };      // (FACE S5: a chest-height dolly along the line)
const CAMS = {
  banners: fixed(P(-1.2, PY + 1.0, -2.4), P(-5.0, PY + 4.4, -11.6), 44, .01, S.banners),
  foot: fixed(P(.2, gZ(0, 29) + 1.25, 28.6), P(0, gZ(0, 36) + 1.5, 36.0), 46, .006, S.foot),
  offClose: fixed(P(2.6, gZ(0, 29) + 1.6, 28.0), P(-.4, gZ(0, 36) + 1.8, 36.0), 46, .006, S.offClose),
  climb: Camera.craneInto(flight, closeC, { from: S.climb + 1.2, to: S.climb + 5.8 }),
  ring: t => Camera.fewLens(ringCam(t), RING_R + 5, { behind: 10, min: 6 }), line: lineCam,      // (focused on the ring itself, stopped down: focused between two of its guards, the lens turned past them and the whole shot went soft)
  altar: fixed(P(-1.0, ALT + 1.55, 4.6), P(-.75, ALT + 1.6, 0), 27, .006, S.altar),
  fanfare: truck(fixed(P(9.0, PY + 2.6, 4.0), P(1.0, PY + 1.55, LINE_Z), 46, 0, S.fanfare), { from: S.fanfare, up: .12, along: .15, pan: 0 }),      // (B-18, 2026-12-20: the lens now stands east of the altar at the line's height and holds Corin to George, so the lords' reactions to the horns are seen; was CAM S3 `crowd`: from above the heads, a crane of .45 m/s that keeps looking at the same place)
  envoy: (() => { const tc = travelCam(t => ENV(t), { side: -1, dist: 3.7, height: 1.05, ground: 0, lookUp: 1.1, ahead: -.3, gain: .15, aim: 0, fov: 44, from: S.envoy }); return t => { const c = tc(t), y = ENV(t).ground; c.pos.y += y; c.look.y += y; return c; }; })(),      // (CAM S7 `travel`: beside the walker, level, square to his way, gaining a little; the lens rides the steps' height with him)
  aaronA: t => { const k = clamp((t - S.aaronA) / 8.5); return { pos: P(-5.3 - .06 * k, PY + 1.55, LINE_Z - 1.9 - .3 * (1 - k)), look: P(-2.5, PY + 1.54, LINE_Z), fov: 30 }; },      // (FACIAL_ACTING S3a's over-the-shoulder, from the front of the line: from behind Lucian, 1.4 m, his back filled the picture and Aaron was cut off at the edge; here Lucian's face is foreground left, Aaron's face is the subject)
  aaronB: fixed(P(-3.9, PY + 1.7, 4.4), P(-2.4, PY + 1.7, LINE_Z), 26, .004, S.aaronB),
  luc0: s3Lens('reply', P(LINE_X.lucian, PY + 1.62, LINE_Z), P(LINE_X.aaron, PY + 1.62, LINE_Z), { from: S.luc0, yaw: NORTH }),      // (FACIAL S3c: Lucian's firm answer, over Aaron's shoulder: 28 degrees off the line, fov 27, roll, the push)
  luc1: s3Lens('smile', P(LINE_X.lucian, PY + 1.62, LINE_Z), P(LINE_X.aaron, PY + 1.62, LINE_Z), { from: S.luc1, yaw: NORTH }),      // (FACIAL S3d: the cut-in of a smile: the other side, roll the other way)
  luc2: pairLens(P(LINE_X.lucian, PY, LINE_Z), P(LINE_X.aaron, PY, LINE_Z), { from: S.luc2, len: 1.9, side: -1, floor: PY, eyeY: 1.66 }),      // (FACIAL S6 `pairCam`: the two side by side, the lens off at the eyes, the altar behind them)
  luc3: s3Lens('smile', P(LINE_X.lucian, PY + 1.62, LINE_Z), P(LINE_X.aaron, PY + 1.62, LINE_Z), { from: S.luc3, yaw: NORTH, rate: .045 }),      // (FACIAL S3d again, a little more push)
  luc4: pairLens(P(LINE_X.lucian, PY, LINE_Z), P(LINE_X.aaron, PY, LINE_Z), { from: S.luc4, len: 3.2, side: -1, floor: PY, off: 3.2, eyeY: 1.5, push: .35 }),      // (FACIAL S3e `III: the two of them`: the cheated two-shot, 3.2 m off at the chest-eyes, fov 30, a push of .35 m)
  lucEnd: truck(fixed(P(0, PY + 4.6, 17.5), P(0, PY + 2.8, 1.5), 48, 0, S.lucEnd), { from: S.lucEnd, up: .45, along: .2, pan: 0 }),      // (CAM S3 `crowd`: the whole court from above, the crane that keeps looking at the same faces)
  flashG: fixed(YA(96.5, 5.4, -64.6), YA(96.5, 5.1, -59.9), 46, 0, S.flashG),
  flashK: fixed(KA(-4.4, 12.2, 5.4), KA(-.6, 11.4, 2.5), 36, 0, S.flashK),      // (from the west: Corin's sword hand is the far one from the east, and his blade stood behind the Hegemon)
  flashQ: t => heroLow(t3of(t)),
  flashH: fixed(SHP(13, GH + 4.6, 4.0), SHP(-1.5, GH + 1.6, -7.2), 46, .004, S.flashH),         // (clip 12's `walls`)
  flashC: rowCam,
};
const NEAR = {};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { banners: [], foot: [george], offClose: [lucian, corin], climb: [george], ring: [guards[2], guards[5]], line: [lucian, aaron], altar: [haldor], fanfare: [], envoy: [envoy], aaronA: [aaron, lucian], aaronB: [aaron], luc0: [lucian], luc1: [lucian], luc2: [lucian], luc3: [lucian], luc4: [lucian], lucEnd: [haldor],
  flashG: [], flashK: [hA, corin], flashQ: [hA], flashH: [vil], flashC: [viraF] };
const CLOSE = ['offClose', 'line', 'altar', 'envoy', 'aaronA', 'aaronB', 'luc0', 'luc1', 'luc2', 'luc3', 'luc4', 'flashK', 'flashH'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };            // LOOK: a golden late afternoon, the sun low over the river behind the lens
const DAWN = { dir: [.82, .27, .36], color: '#ffe2bc', intensity: 2.0, shadow: .9, soft: .05 };               // the flash of the ridge: clip 3's dawn
const COLD = { dir: [.82, .2, .36], color: '#c4d0e6', intensity: 1.2, shadow: .7, soft: .1 };                 // the flash of the gate: clip 2's blizzard
const DAYK = { dir: [-.55, .62, .3], color: '#fff1d6', intensity: 2.0, shadow: .9, soft: .05 };
const EXPO = { banners: 1.1, ring: 1.15, climb: 1.1, foot: 1.45, offClose: 1.45, flashG: 2.4 };      // (2026-12-24: in the new film look the riders' shots (3-9 s) and clip 2's gate flash (42.0 s) came out nearly black: lifted; the flash was 3.2 without a lamp there, and is 2.4 by clip 2's lamps: as bright as clip 2's own burst)
// the flashes are pockets (pockets.js, places.js): each in its place's own light and sky, shown only in its 9 frames
const BYSHOT = { flashG: 'gate', flashQ: 'ridge', flashK: 'kestrel', flashH: 'houses', flashC: 'heron' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
FP.hold('gate', sets.gate, sets.ram.frame, LAMPS.fire); FP.hold('houses', ...houses.map(h => h.group)); FP.hold('heron', ...HB.boats.map(b => b.g), ...HB.far.map(b => b.g));
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), ...(EXPO[sh.name] ? { exposure: EXPO[sh.name] } : {}), subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } : { name: 'natural', time: 'day', sun: SUN_GOLD, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));
console.log('clip22 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2200, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light(site, t), sets.forgetLight), directors, soundtrack, wavBase64, reset() { for (const h of Object.values(horseOf)) h.visible = false; } });
Object.assign(window.pilot, { solidsAllow: [...LORDS.map(L => ({ a: 'h' + L.n, b: L.n, from: L.off - .2, to: L.tLand + 1.6, why: 'getOff’s own end pose: the reins in his near hand at the withers, then he steps out' }))], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, lucian, aaron, george, envoy, horses: horseOf, LORDS, FOLK, bodiesAt, TRAY, ENV, ringMark, altarMark, LAMPS, litShots } });
