import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn } from '../../../cineShots.js';
import * as FS from '../../../cineFigureSurface.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as AB from '../../../cineArmyBattle.js';
import * as IF from '../../../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { createMoves } from '../../../skillTests/swordFightMoves.js';
import { T as AT } from '../../../skillTests/swordFightStory.js';
import * as C from '../../../brokenCastGemini4.js';
import * as E2 from '../../episode-2/cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeField } from './redwater/field.js';
import { buildTemplates, createHosts } from './redwater/hosts.js';
import * as RB from './redwater/battle.js';
import * as WD from './redwater/waders.js';
import { bannerGroup, CHU_BANNER } from './redwater/props.js';
import { DRUMS, E, END, FPS, FRAMES, LINES, OFF, S, SHOTS, rwOf, sOf } from './clip05/timeline.js';
import { MIX, makeSound } from './clip05/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 5 (I.2c, the Redwater), the full order, 2026-12-19. The battle is the shared module's (redwater/battle.js battle(): cineArmyBattle played once from
// the order, the alliance-rush test's plan turned to the Redwater): its copies are drawn as the test draws them (battle.list -> copyPose); the film's second
// is the battle's (s = t: clip 4's last frame is the order, rw 210). The BOOM is the drumming kit's stroke (clip 4's drummers, its doubled beat running on);
// the charge is CROWD S4-S6 and the alliance-rush test's stream (full figures on their own copies' tracks, cineGait routes, runStyle); the meeting is one
// wide (CAMERA_SHOTS §20); the pair and Milo's fight are the sword-fight test's own acts V and III (swordFightMoves.createMoves, placed on the field as
// armyRushBattleDuels.js places them, filmed by the test's own lenses); the rout is ARMY S24's view over the mass and S25's three at the lens.
const field = await makeField({ clear: [[8, 40, 9, 19]] });
const { stage, scene, at, W2, OX, OZ, standY, G0 } = field;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const lerp = (a, b, k) => a + (b - a) * k;
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                       // (a figure at yaw 0 faces -z, north)
const GY = G0, BANK = G0, F = 1 / FPS;
const B = RB.battle();

// ================================================================== the cast (cast.html's figures; the few in the hosts are their kinds with their own faces)
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const entryOf = id => CAST.find(e => e.id === id);
async function build(id, name, make = null) { const { figure } = await buildEntry(make ? { ...entryOf(id), make } : entryOf(id)); figure.name = name; return figure; }
const chuMan = (k, name) => build('chuSwordsman0', name, () => strip(C.bogBoatman(k), KIT_PROPS));
const sorMan = (k, name) => build('sorrelSoldier0', name, () => E2.sorrelSoldier(k));
const STEEL = { metalness: .26, roughness: .62 };
/** The sword-fight kit's sword (the test's `arm`): the game's iron sword in a fist, gripped at its guard, a tip for the kit; the old one off. */
async function armFor(f, hand) {
  for (const k of ['sword', 'weapon']) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } }
  f.props.weapon = await createMinecraftSword(f['hand' + hand], 'iron_sword', { length: 1, depth: .06, hand, ...STEEL });
  const tip = new T.Object3D(); tip.position.y = 1; f.props.weapon.add(tip); f.props.tip = tip; A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); f.userData.hand = hand; return f;
}
/** The kit's board (the test's `board`): the game's shield in the left fist at the sword kit's size, in Sorrel's colours. */
function boardFor(f) {
  strip(f, ['shield']); const R_ = E2.SORREL;
  f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, handleColor: '#3a2212', plankColor: R_.rust, plankDark: R_.deep, trimColor: R_.cream, rimEdgeColor: '#5a4a3a' }); f.props.shield.userData.face = .185; return f;
}
const [sorin, milo, zoltan, horse] = await Promise.all([build('sorinDuke', 'sorin'), build('milo', 'milo'), build('zoltan', 'zoltan'), build('chuWarhorse', 'zoltanHorse')]);
const bearer = await chuMan(5, 'bearer'); strip(bearer, ['sword']);
const captain = await chuMan(6, 'captain'); strip(captain, ['sword', 'shield', 'board']);          // (clip 4's captain: his sword drawn in his left hand, as the test's raider fights)
const DRUMMER = await Promise.all([8, 12, 13, 14].map((k, i) => chuMan(k, `drum${i}`)));
for (const f of DRUMMER) strip(f, ['sword', 'shield', 'board']);
const CH = await Promise.all([1, 2, 3].map((k, i) => chuMan(k, `ch${i}`)));                         // (clip 3-4's three at the column's head, in the charge)
const c1 = await chuMan(4, 'c1'); strip(c1, ['shield', 'board']);                                    // (the pair's Chu man: his sword in his left hand, no board, as the test's raider)
const SR = await Promise.all([0, 1, 2].map((k, i) => sorMan(k, `sr${i}`)));                          // (three of Sorrel's: in the charge from the grass, and the three at the lens)
const sp = await sorMan(3, 'sp');                                                                    // (the pair's Sorrel man)
if (!sp.props.shield) boardFor(sp);
await armFor(milo, 'R'); boardFor(milo); await armFor(captain, 'L'); await armFor(sp, 'R'); await armFor(c1, 'L');
/** F-01 (round 02): a board's trim and rim as the sword test's dull STEEL, so nothing on a board reaches the bloom (the game shield's trim is metalness .62, roughness .36). */
function dullBoard(f) { let k = 0; f?.props?.shield?.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m && m.metalness > .2) { m.metalness = STEEL.metalness; m.roughness = Math.max(m.roughness, STEEL.roughness); m.needsUpdate = true; k++; } }); return k; }
horse.visible = true; scene.add(horse);
(() => { const out = []; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (!m?.color) continue; let lum = .3 * m.color.r + .59 * m.color.g + .11 * m.color.b;
  const im = m.map?.image; if (im?.width) { try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let a = 0, k = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { a += (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255; k++; } if (k) lum *= a / k; } catch { lum = -1; } }
  const lin = x => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = Math.min(24, Math.max(1, .06 / Math.max(lin(lum), 1e-4)));
  if (lum >= 0 && lum < .2) { if (m.map) { m.color.setRGB(1.12 * f * m.color.r, f * m.color.g, .86 * f * m.color.b); if (m.emissive) m.emissive.multiplyScalar(Math.min(f, 8)); } else m.color.setRGB(.05, .038, .03); m.needsUpdate = true; out.push(+lum.toFixed(3)); } } });
  console.info('clip05 horse lifted', JSON.stringify(out)); })();   // (round 02, F-04: never solid black)   // (round 02, F-04: never solid black)
(() => { let n = 0; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = 4.2; n++; } }); if (!n) FS.floorMaterials(horse, { level: .3 }); })();
const cast = [sorin, milo, zoltan, bearer, captain, ...DRUMMER, ...CH, c1, ...SR, sp];
console.info('clip05 boards dulled', cast.reduce((k, f) => k + dullBoard(f), 0));
const story = { id: 'broken-blocks-4-clip05', subsEndAtCut: false, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · The Redwater', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.bash + .25, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .32, 0)); };
const show = (f, on) => { f.visible = on; };
const Mk = (xz, yaw, y) => { const [wx, wz] = W2(xz[0], xz[1]); return { x: wx, z: wz, yaw, y }; };
function turnBlade(fig, side, want, k) {
  if (k <= 0) return; const w = fig.props?.weapon ?? fig.props?.sword, hand = fig['hand' + side]; if (!w || !hand) return;
  fig.updateMatrixWorld(true); let o = w; while (o && o !== hand) o = o.parent; if (!o) return;
  const have = V(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion())).normalize(), to = want().normalize();
  const hw = hand.getWorldQuaternion(new T.Quaternion()), target = new T.Quaternion().setFromUnitVectors(have, to).multiply(hw);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(hw.slerp(target, Math.min(1, k)))); hand.updateMatrixWorld(true);
}
const local = w => ({ x: w.x - OX, z: w.z - OZ });

// ================================================================== the marks (clip 4's: the knoll, Zoltan, the bearer, the drums)
const { KNOLL } = field, TOP = KNOLL.top;
const SO = [-48.4, -55.7], FORD = [-4, 0];
const FW = (() => { const dx = FORD[0] - SO[0], dz = FORD[1] - SO[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })(), RT = [-FW[1], FW[0]];
const YAW_S = yawToward(...FW);
const off = (p, r, f) => [p[0] + RT[0] * r + FW[0] * f, p[1] + RT[1] * r + FW[1] * f];
const MI = off(SO, 1.25, .25);
const ZO = [9.2, 19.6], YAW_Z = .35, ZF = [-Math.sin(YAW_Z), -Math.cos(YAW_Z)], ZR = [-ZF[1], ZF[0]];
const BE = [ZO[0] + ZR[0] * 1.7 - ZF[0] * 1.9, ZO[1] + ZR[1] * 1.7 - ZF[1] * 1.9];
const DRUM_AT = [14.6, 17.2, 19.8, 22.4].map(x => [x, 16.4]);
/** The knoll's ground, eased (a full figure running down its blocks: the steps are 2.5 m, he is never seen close on them). */
const knollY = (x, z) => GY + clamp(4 - (Math.hypot(x - KNOLL.x, z - KNOLL.z) - 3) / 2.5, 0, 4);

// ================================================================== Sorin on his knoll, the book shut in his right fist (the cast page's carry); he stays (clip 6 is his)
const idleS = live(31, A.addPose(REST, { lean: .02, headPitch: .04 }), .04);
function sorinAct(t) { const w = Mk(SO, YAW_S, TOP); act(sorin, w, t, { ...idleS(t), y: TOP }); }

// ================================================================== Zoltan on his horse on the far bank, his sword still up (clip 4's end); the bearer and the banner
const zPath = R.ridePath([[-9, ...W2(ZO[0] - ZF[0] * 5, ZO[1] - ZF[1] * 5)], [-3, ...W2(...ZO), { stop: true }], [END + 3, ...W2(...ZO), { stop: true }]], { groundAt: (x, z) => standY(x - OX, z - OZ), horse, yaw0: YAW_Z });
let tNow = 0, SKY = null;
const SKY_BODY = { liftR: .05, shrugR: .06, spine: -.04, lean: -.03, headPitch: .1 };
const skyPose = q => { SKY ??= A.reach(zoltan, q, { side: 'R', toward: [.1, 1, .12], extend: 1, blade: null, via: 'side' }); return A.addPose({ ...q, ...SKY }, SKY_BODY); };
const mount = R.createMount(horse, zoltan, q => { const { x, z, yaw, ...rest } = q; act(zoltan, { x, z, yaw }, tNow, skyPose(rest)); });
function zoltanAct(t) {
  tNow = t; mount.ride(zPath.at(t), { path: zPath, hands: 'left', extra: { armR: [.12, .24], elbowR: .3 } });
  turnBlade(zoltan, 'R', () => zoltan.handR.getWorldPosition(V()).sub(zoltan.foreR.getWorldPosition(V())), 1);
}
const BANNER = bannerGroup(CHU_BANNER.cloth, CHU_BANNER.trim); scene.add(BANNER);
const pb = G.perform(bearer), BFW = V(ZF[0], 0, ZF[1]), BRT = V(ZR[0], 0, ZR[1]);
const POLE_FIST = () => { const [x, , z] = at(BE[0], 0, BE[1]); return V(x, BANK + .98, z).addScaledVector(BRT, .3).addScaledVector(BFW, .24); };
G.hold(pb, 0, 'R', { world: POLE_FIST, elbow: 'down' });
const idleB = live(81, REST, .04);
function bearerAct(t) {
  const w = Mk(BE, YAW_Z, BANK), q = pb.pose(t, w, { ...idleB(t), y: BANK }); act(bearer, w, t, q);
  const p = handOf(bearer, 'R'); BANNER.position.set(p.x, p.y - .3, p.z); BANNER.rotation.set(0, YAW_Z + .03 * Math.sin(t * .2), 0);
  const c = BANNER.userData.cloth; if (c) c.rotation.y = .12 * Math.sin(t * 1.3) + .05 * Math.sin(t * 2.9);
}

// ================================================================== the drums (clip 4's four at their drums, playing on: the doubled beat, the BOOM)
const DRUM = DRUM_AT.map(([x, z], i) => { const d = DR.makeDrum({ name: `drum${i}`, radius: .42, height: .5, head: .84, shell: '#3e5a36', hoop: '#22301e', stud: '#b89a4a', seed: 3 + i }); d.position.set(...at(x, BANK, z)); d.rotation.y = 0; scene.add(d); return d; });
scene.updateMatrixWorld(true);
const PLAYERS = DRUMMER.map((f, i) => DR.drummer(f, { drum: DRUM[i], strikes: DRUMS[i].strikes, seed: 11 + 5 * i, lift: [1.08, 1, .96, 1.04][i], y: BANK }));
function drumsAct(t) { DRUMMER.forEach((f, i) => { const { r, q } = PLAYERS[i].pose(t); act(f, { ...r, phase: 0, stride: 0, y: BANK }, t, { ...q, y: BANK }); DR.drumAnswer(DRUM[i], DRUMS[i].strikes, t); }); }

// ================================================================== runners on their own copies' tracks (cineGait routes through the battle's record: feet planted)
const SOR_U = RB.UNITS.find(u => u.side === 'sor'), CHU1 = RB.UNITS.find(u => u.id === 'chuInf1');
const idAt = (u, row, col) => u.slots.find(s => s.row === row && s.col === col).id;
const CH_IDS = [2, 3, 4].map(c => idAt(CHU1, 0, c));                                     // (the column's first rank, files 2-4: their places in the line, chuInf1's front)
const G_IDS = [17, 16, 15].map(c => idAt(SOR_U, 0, c));                                  // (Sorrel's front rank, west of its middle: from the grass)
const R_IDS = ['sorInf:12', 'sorInf:59', 'sorInf:70'];                                   // (three who live and run together, picked on the round 02 break: clip05/pick.mjs)
function trackRoute(fig, id, t0, t1) { const keys = []; for (let u = t0 - .6; u <= t1 + .6 + 1e-6; u += .2) { const p = B.where(id, sOf(u)); keys.push([+u.toFixed(3), ...W2(p.x, p.z)]); } return route(keys, { leg: fig }); }
const WHO = A.groupRun(4, 61);
function runAt(fig, go, t, who, extra = null, carry = 'shield') {
  const w = go(t), rs = A.runStyle(w, { carry: carry === 'pump' ? 'pump' : 'shield', who, weight: 1 }), Bp = A.posesFor(fig).shieldBrace;
  let q = carry === 'pump' ? { ...rs, keepIn: true } : { ...rs, keepIn: true, armL: Bp.armL, elbowL: Bp.elbowL, wristL: Bp.wristL, twist: (rs.twist ?? 0) - Math.sin(w.phase ?? 0) * (w.stride ?? 0) * (.18 + .12 * clamp(w.run ?? 0)) };
  if (extra) q = { ...q, ...extra(q, w) };
  act(fig, { ...w, y: GY }, t, { ...q, y: GY }); return w;
}
const CH_GO = CH.map((f, i) => trackRoute(f, CH_IDS[i], S.stream, S.meet));
const SR_G = SR.map((f, i) => trackRoute(f, G_IDS[i], S.grass, S.stream));
// the three (round 02, G F-01): each his own lane, 1.7 m apart across the way they go and staggered in depth, about the mean of their three copies
// (smoothed over 0.6 s): in `give` two steps back facing Chu (cineGait's `back` legs), then at the break turning to run; in `three` at the lens
const meanOf = ids => u => { let x = 0, z = 0; for (const id of ids) { const p = B.where(id, sOf(u)); x += p.x / ids.length; z += p.z / ids.length; } return [x, z]; };
const R_MEAN = meanOf(R_IDS), R_SM = u => { const a = R_MEAN(u - .3), b = R_MEAN(u), c = R_MEAN(u + .3); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
const LANE = [[-1.7, 0], [0, .9], [1.7, .45]];   // ([across, behind] in m)
const GIVE_V = .7;   // (m/s: giving ground before the break, eased out as they run)
const giveOff = u => (u < S.give ? 0 : -GIVE_V * (Math.min(u, E.ROUT) - S.give) * (1 - smooth(E.ROUT, S.rout, u)));
function laneAt(i, u) {
  const c = R_SM(u), a = R_SM(u - .4), b = R_SM(u + .4), L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = smooth(E.ROUT + .2, E.ROUT + 1.2, u) * clamp(L / .8);
  let hx = (b[0] - a[0]) / (L || 1) * k, hz = -(1 - k) + (b[1] - a[1]) / (L || 1) * k; const H = Math.hypot(hx, hz) || 1; hx /= H; hz /= H;   // (the way back, north, before the break)
  const [ac, be] = LANE[i]; return [c[0] - hz * ac - hx * be, c[1] + hx * ac - hz * be + giveOff(u)];
}
const laneXZ = u => LANE.map((_, i) => laneAt(i, u));
function laneRoute(fig, i, t0, t1, backing) { const keys = []; for (let u = t0 - .6; u <= t1 + .6 + 1e-6; u += .2) { const p = laneAt(i, u); keys.push([+u.toFixed(3), ...W2(...p), ...(backing && u < E.ROUT - .1 ? [{ back: true }] : [])]); } return route(keys, { leg: fig }); }
const SR_V = SR.map((f, i) => laneRoute(f, i, S.give, S.rout, true));
const SR_R = SR.map((f, i) => laneRoute(f, i, S.three, S.past, false));
let GUARD_UP = null;   // (the sword test's own guard with the board: P2.MV.kits.KA.guard, once P2 is made)
// swords up at the run (STORY: "runs at Sorrel's little line, swords up"): BODY S7's raised arm, the blade on the forearm's line, pointing up
const UP = new Map();
const swordUp = f => (q => { if (!UP.has(f)) UP.set(f, A.reach(f, q, { side: 'R', toward: [.1, 1, .12], extend: .92, blade: null, via: 'side' })); return { ...UP.get(f), liftR: .04 }; });
const bladeUp = f => turnBlade(f, 'R', () => f.handR.getWorldPosition(V()).sub(f.foreR.getWorldPosition(V())), 1);
const LOOKER = 2;
function chargeAct(t) {
  const on = t >= S.stream && t < S.meet; CH.forEach(f => show(f, on));
  if (on) CH.forEach((f, i) => { runAt(f, CH_GO[i], t, WHO[i], swordUp(f)); bladeUp(f); });
  const g = t >= S.grass && t < S.stream, v = t >= S.give && t < S.rout, r = t >= S.three && t < S.past; SR.forEach(f => show(f, g || v || r));
  // the grass three run in with their swords up (F-03: the stream's swordUp, BODY S7)
  if (g) SR.forEach((f, i) => { runAt(f, SR_G[i], t, WHO[i], swordUp(f)); bladeUp(f); });
  // giving ground in guard (the sword test's own guard, Balin's with the board), then the turn and the run, arms pumping, the board loose
  if (v) SR.forEach((f, i) => { if (t < E.ROUT + .12 * i) { const w = SR_V[i](t); act(f, { ...w, y: GY }, t, { ...(GUARD_UP ??= upper(P2.MV.kits.KA.guard)), keepIn: true, y: GY }); } else runAt(f, SR_V[i], t, WHO[i + 1], null, 'pump'); });
  // the three at the lens (S-01): in flight, arms pumping, the boards swung loose (no brace); one looks back over his shoulder
  if (r) SR.forEach((f, i) => runAt(f, SR_R[i], t, WHO[i + 1], i === LOOKER ? (q => { const k = smooth(E.LINE + .35, E.LINE + .75, t) * (1 - smooth(E.LINE + 1.45, E.LINE + 1.85, t)); return { twist: (q.twist ?? 0) + .42 * k, headYaw: (q.headYaw ?? 0) + 1.15 * k, headPitch: (q.headPitch ?? 0) + .05 * k }; }) : null, 'pump'));
}

// ================================================================== the fights: the sword-fight test's own acts (swordFightMoves.createMoves), placed on the field as
// armyRushBattleDuels.js places them: each pair solved at the test's origin, then turned (th) and set down (at); the test's +x (its Balin's way) is world
// south-south-west, so Sorrel's man stands north and cuts south, and every lens of the test (on its +z side) stands west-north-west looking east-south-east,
// with the overcast's light from behind it
const TH = -110 * PI / 180;
function placePair(balin, raider, atLocal, step) {
  const [AX, AZ] = W2(...atLocal), c = Math.cos(TH), s = Math.sin(TH); let placed = false;
  const pose = (fig, w, t, k) => { if (!placed) return act(fig, { ...w, y: GY }, t, k);
    return act(fig, { ...w, x: AX + w.x * c + w.z * s, z: AZ - w.x * s + w.z * c, yaw: (w.yaw ?? 0) + TH, y: GY }, t, k); };
  const MV = createMoves({ balin, raider }, { GY, pose, ...(step ? { act5Step: true } : {}) });
  placed = true;
  const toW = (x, z) => [AX + x * c + z * s, AZ - x * s + z * c], vW = p => { const [x, z] = toW(p.x, p.z); return V(x, p.y, z); };
  const camOf = name => (tau, k) => { const cc = MV.cams[name](tau, k); if (!cc?.pos) return cc; const o = { ...cc, pos: vW(cc.pos), look: vW(cc.look) }; delete o.lens; return o; };
  const marks = tau => { const a = MV.marks.whereA(tau), b = MV.marks.whereB(tau); return [toW(a.x, a.z), toW(b.x, b.z)]; };
  return { MV, toW, vW, camOf, marks, at: [AX, AZ] };
}
const P1 = placePair(sp, c1, [3, -61.2], true);            // the pair: act II's exchange, then act V (the Chu man's cut at the head ducked; the cut across his chest; down where he stands)
const P2 = placePair(milo, captain, [-10, -61.2], false);  // Milo and the captain: act III (the cut across the board, leant out of, the bash)
const tau1A = t => t - OFF.P1A, tau1 = t => t - OFF.P1, tau2 = t => (t < S.bash ? t - OFF.MILO : t - OFF.MILO2);   // (each the test's film time; act III jumps the sweep at the cut to `bash`)
const f3 = n => AT.shield + n * F, GUARD_AT = f3(100);
// Milo down from the knoll and the captain in Chu's ranks, each to his first mark of act III (feet planted on routes). Round 02 (G F-03): the captain runs in
// Chu's block on the track of the man he stands among (clip 4's place, chuInf0's east end; that copy is never drawn: he is him) and walks behind the front to
// his fight; Milo joins Sorrel's west flank and goes along behind its front. After the bash both stand in the test's own live guards, facing (Milo fights
// on); at the break Milo goes with the rout, west-north-west toward the knoll, and the captain walks on with Chu's line
const [MA, MB] = P2.marks(AT.shield), [GA, GB] = P2.marks(GUARD_AT);   // (world [x, z]; round 02, B-1: they were put through local() as objects, NaN: Milo's route ran to NaN after its 5.6 key and he blinked out in `meet`)
const faceTo = (a, b) => yawToward(b[0] - a[0], b[1] - a[1]);
const miloRun = route([[-1, ...W2(...MI), { yaw: YAW_S }], [1.0, ...W2(...MI)], [5.4, ...W2(-28, -66)], [8.6, ...W2(-14.5, -64.6)], [10.5, ...MA, { yaw: faceTo(MA, MB) }], [END + 1, ...MA]], { leg: milo });
const MILO_OFF = route([[E.ROUT + .3, ...GA], [E.ROUT + 3.3, ...W2(-24, -68)], [E.ROUT + 6.6, ...W2(-39, -74.5)], [E.ROUT + 10, ...W2(-52, -80)]], { leg: milo });
const CA = [2.2, -23.0];
const CAPT_ID = (() => { let best = null, d0 = 1e9; for (const m of RB.CHU_MEN) { if (m.unit !== 'chuInf0') continue; const p = B.where(m.idx, sOf(0)), d = Math.hypot(p.x - CA[0], p.z - CA[1]); if (d < d0) { d0 = d; best = m.id; } } return best; })();
const captRun = route([[-1, ...W2(...CA), { yaw: 0 }], ...Array.from({ length: 37 }, (_, i) => { const u = E.BOOM + .2 * i, p = B.where(CAPT_ID, sOf(u)); return [+u.toFixed(3), ...W2(p.x, p.z)]; }), [10.6, ...MB, { yaw: faceTo(MB, MA) }], [END + 1, ...MB]], { leg: captain });
const CAPT_ON = route([[E.ROUT + 1, ...GB], [END + 1, GB[0] - .15 * (END + 1 - E.ROUT - 1), GB[1] - RB.CHU_ON * (END + 1 - E.ROUT - 1)]], { leg: captain });   // (with Chu's line walking on through)
const KITS = P2.MV.kits, liveG = (kit, seed, hand) => A.idle(seed, { base: kit.guard, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: hand });
const guardA = liveG(KITS.KA, 5, 'R'), guardB = liveG(KITS.KB, 9, 'L');
function milosAct(t) {
  milo.props.shield.visible = true;
  if (t < S.board) {
    for (const [f, go] of [[milo, miloRun], [captain, captRun]]) { const w = go(t), lx = w.x - OX, lz = w.z - OZ, y = f === milo ? knollY(lx, lz) : GY;
      const rs = A.runStyle(w, { carry: f === milo ? 'shield' : 'pump', who: WHO[3], weight: 1 }); act(f, { ...w, y }, t, { ...rs, keepIn: true, y }); }
    return;
  }
  if (t < E.GUARD) { P2.MV.direct.shield(P2.MV.warp.film(tau2(t))); return; }
  for (const [f, g, me, him, until, off] of [[milo, guardA, GA, GB, E.ROUT + .3, MILO_OFF], [captain, guardB, GB, GA, E.ROUT + 1, CAPT_ON]]) {
    if (t < until) { const p = g(t), r = A.resolve(f, { x: me[0], z: me[1], yaw: faceTo(me, him), y: GY }, p); act(f, r, t, r.q); continue; }
    const w = off(t), rs = A.runStyle(w, { carry: f === milo ? 'shield' : 'pump', who: WHO[3], weight: 1 }); act(f, { ...w, y: GY }, t, { ...rs, keepIn: true, y: GY });
  }
}
// the pair: in its own shots, and after them the Chu man lies where he went down (the Sorrel man's copy fights on); his sword out of his hand, then flat on the grass
const LET = P1.MV.drops[0], LET_F = LET ? P1.MV.warp.film(LET.at) : 0, TWIN = new T.Group(); TWIN.name = 'dropped sword'; TWIN.visible = false; scene.add(TWIN);
{ const tw = await createMinecraftSword(TWIN, 'iron_sword', { length: 1.0, depth: .06, hand: 'L', ...STEEL }); A.gripAtGuard?.(tw); }
let DROP_PATH = null;
function pairAct(t) {
  const liveA = t >= S.clashB && t < S.duck, live1 = t >= S.duck && t < S.board, lies = t >= S.board;
  show(sp, liveA || live1); show(c1, liveA || live1 || lies); sp.props.shield && (sp.props.shield.visible = true);   // (round 01: every swordsman with his board, the free arm carrying it through the test's swing)
  if (liveA) { TWIN.visible = false; c1.props.weapon.visible = true; P1.MV.direct.duel(tau1A(t)); return; }
  if (!live1 && !lies) { TWIN.visible = false; return; }
  const tau = Math.min(tau1(t), AT.end - F), D1 = u => P1.MV.direct.down(u); D1(tau);   // (round 02, S-04: the test's own clock, its finisher in slow motion)
  if (!DROP_PATH && LET) { D1(LET_F); c1.updateMatrixWorld(true); const w = c1.props.weapon;
    DROP_PATH = A.dropPath({ from: { pos: w.getWorldPosition(V()), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: LET_F, ground: GY, dir: P1.vW(V(LET.dir[0], 0, LET.dir[1])).sub(P1.vW(V(0, 0, 0))).toArray().filter((_, i) => i !== 1), frames: 8, far: .45 }); D1(tau); }
  const dp = DROP_PATH && tau >= LET_F ? DROP_PATH(tau) : null; TWIN.visible = !!dp; c1.props.weapon.visible = !dp; if (dp) { TWIN.position.copy(dp.pos); TWIN.quaternion.copy(dp.quat); }
  if (dp && tau >= LET_F + 9 * F) {   // (the lead's point 6: a dropped sword lies flat, never on its point: the blade level along its fall, the flat up)
    const d = V(0, 1, 0).applyQuaternion(dp.quat).setY(0); if (d.lengthSq() < 1e-4) d.set(1, 0, 0); d.normalize(); const x = V().crossVectors(d, V(0, 1, 0)).normalize(), z = V().crossVectors(x, d).normalize();
    TWIN.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z)); TWIN.position.y = GY + .035; }
}

// ================================================================== the hosts' copies: the battle's (battle.list -> copyPose), Chu's waiting host and its tail on the far bank
const TPL = await buildTemplates();
console.info('clip05 boards dulled (hosts)', [...TPL.chuFoot, ...TPL.sorFoot].reduce((k, f) => k + dullBoard(f), 0));
const hosts = createHosts(scene, TPL, { chu: 700, sorrel: 99 });
const HEAVY = new Map(B.downs.filter(d => d.thrown && !d.rider).map(d => [d.id, d]));   // (a heavy blow throws a man in the kit; here he goes down where he stands: the brief's rule)
const LAST = { chu: 0, sor: 0 };
const UNIT_IDS = RB.UNITS.map(u => u.id);
function battleCopies(t) {
  const s = sOf(t), out = { chu: [], sor: [] };
  for (const id of UNIT_IDS) for (const st0 of B.list(id, s)) {
    let st = st0; const h = HEAVY.get(st.id); if (h && s >= h.t) st = { ...st, x: h.from[0], z: h.from[1], lift: 0 };
    const e = { ...AB.copyPose(st, { i: st.idx, t: s }), key: st.id }; e.y = standY(e.x, e.z);
    const run = (st.speed ?? 0) > 2.2, rout = st.side === 'sor' && s > E.ROUT && run;
    if (st.dead > 0) e.expr = 'pain';
    else if (st.side === 'chu') { e.expr = (st.attack ?? 0) > 0 || run ? 'angry' : 'grim'; if (run && s < E.MEET + .3) e.brandish = .72; }
    else e.expr = rout ? 'shock' : (st.attack ?? 0) > 0 || run ? 'angry' : 'grim';
    out[st.side].push(e);
  }
  return out;
}
// the copies a full figure stands in for, and those he would stand in or that stand between him and the lens, each set for a whole shot (or a stretch):
// nobody vanishes on screen; a copy left out is left out from a cut to a cut
const SHOT_HIDE = {}; let BUSY = false;
function hideNear(name, from, to, figXZ, { r = 1.5, lens = null, corridor = 1.1, near = 3.4, chuR = 0, ids = [] } = {}) {
  const set = new Set(ids);
  for (let u = from; u <= to + 1e-6; u += 2 * F) {
    const figs = figXZ(u), c = lens ? local(lens(u).pos) : null, all = battleCopies(u);
    for (const e of all.chu.concat(all.sor)) {
      const rr = chuR && RB.CHU_MEN.length && e.key.startsWith('chu') ? Math.max(r, chuR) : r;   // (round 02, F-08: Chu's men kept off the three's heels)
      if (figs.some(p => (e.x - p[0]) ** 2 + (e.z - p[1]) ** 2 < rr * rr)) { set.add(e.key); continue; }
      if (c && (e.x - c.x) ** 2 + (e.z - c.z) ** 2 < near * near) { set.add(e.key); continue; }   // (round 01: nobody filling the frame beside the lens)
      if (c) for (const p of figs) { const dx = p[0] - c.x, dz = p[1] - c.z, L2 = dx * dx + dz * dz, k = clamp(((e.x - c.x) * dx + (e.z - c.z) * dz) / (L2 || 1)), qx = c.x + dx * k - e.x, qz = c.z + dz * k - e.z; if (k < 1 && qx * qx + qz * qz < corridor * corridor) { set.add(e.key); break; } }
    }
  }
  console.info('clip05 left out', name, set.size); return set;
}
const loc = (x, z) => [x - OX, z - OZ];
const trackXZ = ids => u => ids.map(id => { const p = B.where(id, sOf(u)); return [p.x, p.z]; });
const pairXZ = (pr, tf) => u => pr.marks(tf(u)).map(([x, z]) => loc(x, z));
const ALWAYS = new Set([CAPT_ID]);   // (the copy the captain is: never drawn in this clip)
// Milo and the captain where they are (their routes, the act's marks, their guards), for the copies they would stand in
const miloXZ = u => { if (u < S.board) return [loc(...xzOf(miloRun(u))), loc(...xzOf(captRun(u)))]; if (u < E.GUARD) return pairXZ(P2, tau2)(u);
  return [loc(...(u < E.ROUT + .3 ? GA : xzOf(MILO_OFF(u)))), loc(...(u < E.ROUT + 1 ? GB : xzOf(CAPT_ON(u))))]; };
const xzOf = w => [w.x, w.z];
let MILO_SET = null, P1_SET = null;
function hiddenAt(t) {
  const H = [ALWAYS];
  if (t >= S.board) H.push(MILO_SET ??= hideNear('milo', S.board, END, miloXZ, { r: 1.3 }));
  if (t >= S.clashB) H.push(P1_SET ??= hideNear('pair', S.clashB, END, pairXZ(P1, u => (u < S.duck ? tau1A(u) : Math.min(tau1(u), AT.end - F))), { r: 1.8 }));
  const name = shotAt(t); if (LENS_HIDE[name] && (SHOT_HIDE[name] || !BUSY)) { if (!SHOT_HIDE[name]) { BUSY = true; try { SHOT_HIDE[name] = LENS_HIDE[name](); } finally { BUSY = false; } } H.push(SHOT_HIDE[name]); }
  return id => H.some(h => h.has(id));
}
function crowds(t) {
  const rw = rwOf(t), hid = hiddenAt(t), all = battleCopies(t);
  const chu = all.chu.filter(e => !hid(e.key)).concat(RB.chuTail(rw), RB.chuReserve(rw).map(e => ({ ...e, expr: 'grim' })));
  const sor = all.sor.filter(e => !hid(e.key));
  hosts.draw({ chuFoot: chu, sorFoot: sor }); LAST.chu = chu.length; LAST.sor = sor.length;
}
function pose(name, t) { sorinAct(t); zoltanAct(t); bearerAct(t); drumsAct(t); chargeAct(t); milosAct(t); pairAct(t); crowds(t);
  show(milo, !(t >= S.three && t < S.past)); }   // (round 02 probe: Milo, running off on the rout's line, was 2-3 m from the three's lens; he is out of that one shot, set last so no act turns him back on)

// ================================================================== faces (FACIAL_ACTING: the soldiers grim, A's GRIM; fury and the shout in the charge and the fights;
// fear and flight on Sorrel's runners, each his own; the fights' beats are the sword-fight test's own, each on its pair's clock)
const actors = { sorin, milo, zoltan, bearer, captain, c1, sp, ...Object.fromEntries([...DRUMMER, ...CH, ...SR].map(f => [f.name, f])) };
const chuN = () => P(-4, GY + 1.6, -62), sorN = () => P(-4, GY + 1.6, -58), back = () => P(-4, GY + 1.6, -30);
const testBeats = (pr, off, list, A_, B_) => list.map(b => ({ ...b, t: b.t + off, who: b.who === 'balin' ? A_ : b.who === 'raider' ? B_ : b.who, ...(b.look === 'balin' ? { look: () => headOf(actors[A_]) } : b.look === 'raider' ? { look: () => headOf(actors[B_]) } : b.look === undefined ? {} : { look: null }) }));
const M2 = P2.MV.times, M1 = P1.MV.times;
const SHIELD_BEATS = [
  { t: AT.shield, who: 'balin', emotion: 'fury', look: 'raider', snap: true }, { t: AT.shield, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
  { t: M2.T_BLOCK - .15, who: 'raider', emotion: 'shout', blink: false }, { t: M2.T_BLOCK, who: 'balin', emotion: 'pain', blink: false }, { t: M2.T_BLOCK + .2, who: 'balin', emotion: 'fury', blink: false },
  { t: M2.T_LEAN - .15, who: 'balin', emotion: 'shout', blink: false }, { t: M2.T_LEAN - .05, who: 'raider', emotion: 'alarm', blink: false },
];
const BASH_BEATS = [   // (after the cut to `bash`: on its own clock, OFF.MILO2)
  { t: f3(82), who: 'balin', emotion: 'fury', blink: false }, { t: f3(82), who: 'raider', emotion: 'fury', blink: false },
  { t: M2.T_BASH - .12, who: 'balin', emotion: 'shout', blink: false }, { t: M2.T_BASH, who: 'raider', emotion: 'alarm', blink: false }, { t: M2.T_BASH + .5, who: 'raider', emotion: 'fury', blink: false }, { t: M2.T_BASH + .7, who: 'balin', emotion: 'resolve' },
];
const DUEL_BEATS = [   // (act II's exchange: steel on steel, each blow a shout, each catch a strain)
  { t: AT.duel + 97 * F, who: 'balin', emotion: 'fury', look: 'raider', snap: true }, { t: AT.duel + 97 * F, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
  { t: AT.duel + 96 * F, who: 'raider', emotion: 'shout', blink: false }, { t: AT.duel + 104 * F, who: 'balin', emotion: 'shout', blink: false }, { t: AT.duel + 108 * F, who: 'raider', emotion: 'fury', blink: false },
  { t: AT.duel + 129 * F, who: 'balin', emotion: 'shout', blink: false }, { t: AT.duel + 133 * F, who: 'raider', emotion: 'pain', amount: .7, blink: false }, { t: AT.duel + 138 * F, who: 'balin', emotion: 'fury', blink: false },
];
const DOWN_BEATS = [
  { t: AT.down + 40 * F, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.down + 40 * F, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
  { t: M1.T_DUCK - .2, who: 'raider', emotion: 'shout', blink: false },
  { t: M1.T_DUCK - .1, who: 'balin', emotion: 'alarm', blink: false }, { t: M1.T_CUT - .15, who: 'balin', emotion: 'shout', blink: false }, { t: M1.T_CUT, who: 'raider', emotion: 'pain', amount: 1, snap: true, look: null, blink: false }, { t: M1.T_CUT + .3, who: 'raider', emotion: 'pain', amount: 1, look: null, blink: false },
  { t: M1.T_CUT + 1.1, who: 'balin', emotion: 'resolve' },
];
// the drummers: DRUM S3's shout on the accent, here the BOOM (all four, full); A's GRIM between
const drumBeatsFace = DRUMMER.flatMap((f, i) => [...DR.drumFace(f.name, DRUMS[i].strikes, { base: WD.GRIM, look: () => P(-4, 5.5, -40) }).map(b => ({ ...b, amount: b.emotion === 'shout' ? .7 : .8 })),
  { who: f.name, t: E.BOOM - .07, emotion: 'shout', amount: 1, blink: false }, { who: f.name, t: E.BOOM + .45, emotion: WD.GRIM, amount: .85 }]);
// Sorrel's three (S-01): FACIAL_ACTING's own fear and alarm, each his own: giving ground alarmed, then afraid at the break; in flight one with his mouth wide
// on the cry, one with his teeth set in panic, one looking back over his shoulder; the line a frightened shout
const SR_FACE = [
  { give: 'alarm', run: 'fear', amt: 1, line: 'fear' },
  { give: 'fear', run: 'alarm', amt: .9, line: 'surprise' },
  { give: 'alarm', run: 'fear', amt: .8, line: 'alarm' },
];
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { sorin: 'calm', milo: 'fury', zoltan: 'fury', bearer: WD.GRIM, captain: 'fury', c1: WD.GRIM, sp: 'fury',
    ...Object.fromEntries([...DRUMMER, ...CH].map(f => [f.name, WD.GRIM])), ...Object.fromEntries(SR.map(f => [f.name, 'fury'])) },
  beats: [
    { who: 'sorin', t: .2, emotion: 'calm', amount: .55, look: chuN }, { who: 'sorin', t: E.ROUT + 1, emotion: 'doubt', amount: .45, look: sorN },
    { who: 'sorin', t: S.past + .2, emotion: 'surprise', amount: .9, blink: false, look: () => { const m = pastMass(S.past + 2.1); m.y = headOf(sorin).y + .1; return m; } },
    { who: 'sorin', t: S.past + 1.7, emotion: 'fear', amount: .85, blink: false },   // (the lead, clip 5 approval: dismay as his army runs past: brows up, eyes wide, the mouth a little open)
    { who: 'milo', t: .3, emotion: 'fury', amount: .8, look: chuN, blink: false }, { who: 'milo', t: E.ROUT + .2, emotion: 'alarm', amount: .8, look: null }, { who: 'milo', t: E.ROUT + 1.2, emotion: 'fear', amount: .55, look: null },
    { who: 'zoltan', t: E.BOOM - .1, emotion: 'shout', amount: .95, blink: false, look: back }, { who: 'zoltan', t: E.BOOM + .9, emotion: 'fury', amount: .7, look: back },
    { who: 'bearer', t: .1, emotion: WD.GRIM, amount: .8, look: back },
    { who: 'captain', t: .2, emotion: 'fury', amount: .6, look: sorN }, { who: 'captain', t: E.ROUT + 1, emotion: WD.GRIM, amount: .85, look: sorN },
    ...CH.flatMap((f, i) => [{ who: f.name, t: S.stream - .2 + .1 * i, emotion: i === 1 ? 'shout' : 'fury', amount: .85, blink: false, look: sorN }, { who: f.name, t: S.stream + .45 + .15 * i, emotion: i === 1 ? 'fury' : 'shout', amount: .9, blink: false, look: sorN }]),
    ...SR.flatMap((f, i) => [{ who: f.name, t: S.grass - .2 + .12 * i, emotion: ['shout', 'fury', 'shout'][i], amount: 1, blink: false, look: chuN }, { who: f.name, t: S.grass + .5 + .1 * i, emotion: ['fury', 'shout', 'fury'][i], amount: .95, blink: false, look: chuN },
      { who: f.name, t: S.give - .1, emotion: SR_FACE[i].give, amount: SR_FACE[i].amt, blink: false, look: back },
      { who: f.name, t: E.ROUT + .1 * i, emotion: SR_FACE[i].run, amount: SR_FACE[i].amt, blink: false, look: null },
      { who: f.name, t: S.three - .1, emotion: SR_FACE[i].run, amount: SR_FACE[i].amt, blink: false, look: null },
      { who: f.name, t: E.LINE + [0, .55, 1.05][i], emotion: SR_FACE[i].line, amount: 1, blink: false, look: i === LOOKER ? () => P(5, GY + 1.6, -62) : null },
      { who: f.name, t: E.LINE + 1.9 + .2 * i, emotion: SR_FACE[i].run, amount: .95, look: null }]),
    ...testBeats(P2, OFF.MILO, SHIELD_BEATS, 'milo', 'captain'), ...testBeats(P2, OFF.MILO2, BASH_BEATS, 'milo', 'captain'),
    ...testBeats(P1, OFF.P1A, DUEL_BEATS, 'sp', 'c1'), ...testBeats(P1, OFF.P1, DOWN_BEATS, 'sp', 'c1'),
    ...drumBeatsFace,
  ],
  lines: [{ ...LINES[0], emotion: 'fear', amount: 1, after: 'fear' }] });
const NAMES = Object.keys(actors);
function applyFaces(t) {
  const on = NAMES.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  const fallen = t >= E.CUT + 2 * F;   // (a struck man's head goes with his body as the kit makes it)
  for (const n of on) if (actors[n].head && !(n === 'c1' && fallen)) K.holdHead(actors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { redwater: t => { pose('x', t); applyFaces(t); } };

// ================================================================== the lenses (each shot its test's: frameFor, the test's own cams, fewSharp, deepLens)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const v3 = p => (p.isVector3 ? p.clone() : V(...p));
function posedLens(t0, t, make) { directors.redwater(t0); scene.updateMatrixWorld(true); const L = make(); directors.redwater(t); return L; }
const frameLog = (name, fr) => console.info('clip05 lens', name, JSON.stringify({ pos: v3(fr.pos).toArray().map(v => +v.toFixed(2)), fov: +fr.fov.toFixed(1) }));
let BOOM_CAM = null, CUT_INFO = null, SLOW_CAM = null, BLOCK_CAM = null, GIVE_CAM = null, PAST_CAM = null;
// a lens that holds every point in the frame (round 02, S-05: frameFor framed the lead drummer and let Zoltan's head and sword out of the top): from
// the bearing az (0: north of them looking south; drummers face north), at fov, as near as the points allow with a margin
function fitLens(pts, az, fov, { lift = 0, pad = 1.1, aspect = 16 / 9 } = {}) {
  const c = pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length), dir = V(Math.sin(az), 0, -Math.cos(az)), side = V(-dir.z, 0, dir.x), tv = Math.tan(fov * PI / 360) * .89, th = Math.tan(fov * PI / 360) * aspect;
  let d = 2; for (const p of pts) { const q = p.clone().sub(c), x = Math.abs(q.dot(side)), y = Math.abs(q.y), z = q.dot(dir); d = Math.max(d, z + pad * x / th, z + pad * y / tv); }
  const pos = c.clone().addScaledVector(dir, d); pos.y = c.y + lift; return { pos, look: c.clone(), fov };
}
const bladeTip = f => { f.updateMatrixWorld(true); const w = f.props?.weapon ?? f.props?.sword; return w ? w.localToWorld(V(0, f.props?.tip?.position.y ?? 1.0, 0)) : headOf(f).add(V(0, 1, 0)); };
const frontOf = f => { f.updateMatrixWorld(true); return V(0, 0, -1).applyQuaternion(f.head.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(); };
// DRUM S6 + S8 (S-05): the lead drummer and the next skin from the front, Zoltan and his raised sword behind them in the frame: the order and the corps together
function boomCam(t) {
  return posedLens(E.BOOM - .1, t, () => { const fr = fitLens([...DRUM.map(d => DR.drumHead(d).C.clone()), ...DRUMMER.map(headOf), headOf(zoltan), bladeTip(zoltan)], 22 * PI / 180, 36, { lift: .3, pad: 1.08 }); frameLog('boom', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .02, S.boom), DRUMMER, { behind: 5, soft: 2.5 }); });
}
const mid = ids => u => { let x = 0, z = 0; for (const id of ids) { const p = B.where(id, sOf(u)); x += p.x / ids.length; z += p.z / ids.length; } return [x, z]; };
const G_MID = mid(G_IDS), CH_MID = mid(CH_IDS);
// CROWD S5-S6, from the grass: ahead of three of Sorrel's front rank, on the grass, backing slower than they come
const grassLens = t => { const [x0, z0] = G_MID(S.grass), [x, z] = G_MID(t), u = t - S.grass; return { pos: P(x0 - .4, GY + .45, z0 + 8.2 + 4.2 * u), look: P(x, GY + 1.25, z), fov: 32 }; };
// ALLY-A chuRun: beside Chu's front at the run, ahead and to their left (west), looking back; the lens slower than they, so they come on and pass
const streamLens = t => { const [x0, z0] = CH_MID(S.stream), [x, z] = CH_MID(t), u = t - S.stream; const lx = x0 - 3.9, lz = z0 - 5.0 - 5.0 * u;   /* (round 02: the shot is 1.9 s: the lens backs at 5 m/s, so they gain on it and do not pass it) */ return { pos: P(lx, standY(lx, lz) + .78, lz), look: P(x + .3, GY + 1.3, z - .4), fov: 40, roll: -.04 }; };
// ALLY-B meet (S-03, allianceRushActsB.js III): at knee height on one of the battle's front pairs, travelling half a metre; cut 11 frames before they touch
const MEET_S = sOf(E.MEET);
const MEET_PAIR = (() => { let best = null, sc = 1e9; for (const p of B.pairs) { if (p.from < MEET_S - .05 || p.from > MEET_S + .7) continue; const a = B.where(p.a, p.from), b = B.where(p.b, p.from), x = (a.x + b.x) / 2; if (x < -9 || x > -3.5) continue;
  const d = Math.abs(x + 6.5) + 2 * (p.from - MEET_S); if (d < sc) { sc = d; best = { a: p.a, b: p.b, at: [x, (a.z + b.z) / 2], from: p.from }; } } return best ?? { a: 0, b: 1, at: [-6.5, -60.2], from: MEET_S }; })();
const meetHeads = () => [MEET_PAIR.a, MEET_PAIR.b].map(i => { const p = B.where(i, sOf(SHOT_T)); return V(p.x + OX, standY(p.x, p.z) + 1.72, p.z + OZ); });
const meetLens = t => { const k = clamp((t - S.meet) / 1.53), [cx, cz] = MEET_PAIR.at; return { pos: P(cx - 6.4 + .5 * k, GY + lerp(.42, .6, k), cz - 1.4 + .3 * k), look: P(cx + .3, GY + lerp(1.05, 1.2, k), cz), fov: lerp(47, 44, k), roll: lerp(-.05, 0, k) }; };
let SHOT_T = 0;
// the pair's cut and fall (S-04, the lead's point 1): from the struck man's FRONT, his face and the blade's middle on his chest on the hit frame; the same side
// eases out over the test's slow motion to hold him as he lands where he stood, the winner over him
function cutInfo() {
  return posedLens(E.CUT, SHOT_T, () => { const C0 = c1.hips.getWorldPosition(V()).add(V(0, .45, 0)), fw = frontOf(c1), Sh = sp.hips.getWorldPosition(V()).add(V(0, .5, 0)), bm = sp.props.weapon.localToWorld(V(0, .5, 0));
    const wv = sp.props.weapon.getWorldPosition(V()).sub(sp.props.shield.getWorldPosition(V())).setY(0);   /* (round 02 look: from his board side the board hid the blade on the chest: the lens on the sword side) */
    let best = null, near = null; for (const a of [28, -28, 38, -38, 50, -50, 62, -62]) { const dir = fw.clone().applyAxisAngle(V(0, 1, 0), a * PI / 180), pos = C0.clone().addScaledVector(dir, 3.4); pos.y = GY + 1.35;
      const q = new T.Line3(pos, C0).closestPointToPoint(Sh, true, V()), clear = q.distanceTo(Sh); if (!best || clear > best.clear + .05) best = { a, dir, pos, clear }; if (!near && clear > .55 && pos.clone().sub(Sh).setY(0).dot(wv) > 0) near = { a, dir, pos, clear }; }
    best = near ?? best;
    const look = C0.clone().lerp(bm, .3); look.y = GY + 1.28; console.info('clip05 cut lens', best.a, +best.clear.toFixed(2)); frameLog('cut', { pos: best.pos, fov: 38 }); return { ...best, look }; });
}
const cutLens = t => { CUT_INFO ??= cutInfo(); const u = t - S.cut; return { pos: CUT_INFO.pos.clone().lerp(CUT_INFO.look, .03 * u), look: CUT_INFO.look.clone(), fov: 38, roll: .02 }; };
function slowCam() {
  CUT_INFO ??= cutInfo();
  return posedLens(E.FALL + .2, SHOT_T, () => { const lie = c1.hips.getWorldPosition(V()), M = lie.clone().lerp(headOf(sp), .35); M.y = GY + .7; const ax = lie.clone().sub(sp.hips.getWorldPosition(V())).setY(0).normalize(), sd = V(-ax.z, 0, ax.x); if (sd.dot(CUT_INFO.dir) < 0) sd.negate();
    const pos = M.clone().addScaledVector(sd.addScaledVector(CUT_INFO.dir, .35).normalize(), 5.8); pos.y = GY + 1.55;   /* (round 02 look: at 4.6 m the winner's board filled the frame's right) */
    frameLog('slow', { pos, fov: 40 }); return t => { const k = smooth(S.slow + .1, S.slow + 1.2, t); return { pos: CUT_INFO.pos.clone().lerp(pos, k), look: CUT_INFO.look.clone().lerp(M, k), fov: lerp(38, 40, k), roll: .02 * (1 - k) }; }; });
}
// CAMERA_SHOTS S18 board3 (S-02, armyRushBattleFilm.js boardFrame): from the board on the frame the cut lands, before its face and 41 degrees off it toward the
// blade's point, 4.8 m out and 0.65 m over it, looking 0.35 m toward the striker; a slow push with an arc of 3 degrees
function blockCam() {
  return posedLens(E.BLOCK, SHOT_T, () => { const sh = milo.props.shield, fo = sh.userData.face ?? .185, b = sh.localToWorld(V(0, -fo, 0)), n = sh.localToWorld(V(0, -fo - 1, 0)).sub(b).setY(0).normalize();
    const w = captain.props.weapon, hilt = w.localToWorld(V(0, 0, 0)), tip = w.localToWorld(V(0, captain.props.tip.position.y, 0)), bd = tip.clone().sub(hilt).setY(0).normalize(), side = V(-n.z, 0, n.x), s = Math.sign(bd.dot(side)) || 1;
    const toward = captain.hips.getWorldPosition(V()).sub(b).setY(0).normalize(); if (toward.dot(n) < 0) n.negate();
    const dir = n.clone().multiplyScalar(Math.cos(.72)).addScaledVector(side, s * Math.sin(.72)), D = 4.8, H = b.y + .65; frameLog('block', { pos: b.clone().addScaledVector(dir, D), fov: 40 });
    return t => { const k = Math.max(0, t - S.block), d = D - .06 * k, dd = dir.clone().applyAxisAngle(V(0, 1, 0), 3 * PI / 180 * k / .66 * s); return { pos: V(b.x + dd.x * d, H, b.z + dd.z * d), look: V(b.x + toward.x * .35, b.y + .42, b.z + toward.z * .35), fov: 40, roll: 0 }; }; });
}
// CROWD S7 overTheMass (S-06): over Chu's backs and the pressed line, moving every frame; the mass is all of Sorrel's (a fixed set: no jump)
const lineMass = t => { const s = sOf(t); let x = 0, z = 0; for (const m of RB.SOR_MEN) { const p = B.where(m.idx, s); x += p.x; z += p.z; } const n = RB.SOR_MEN.length; return { x: x / n + OX, z: z / n + OZ, dir: [0, -1] }; };
const overLine = Camera.overTheMass(lineMass, { at: S.borne, len: S.give - S.borne, back: [15, 11], up: [11, 8.5], side: [-7, 5], ahead: [3, 6], lookY: [1, 1.2], fov: 46, roll: [3, -2], ground: GY });
// CAMERA_SHOTS §21's few (S-06): the three giving ground, three-quarter from the side the press comes from, then turning to run
function giveCam(t) {
  return posedLens(S.give + .35, t, () => { const fr = fitLens([...SR.map(f => headOf(f).add(V(0, .6, 0))), ...SR.map(f => f.hips.getWorldPosition(V()).setY(GY))], 200 * PI / 180, 38, { lift: .2, pad: 1.18 }); frameLog('give', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .02, S.give), SR, { behind: 2.2 }); });
}
// ARMY S25: ahead of the three on their lanes, backing slower than they run, looking back at them
const threeMid = u => { const L = laneXZ(u); return [(L[0][0] + L[1][0] + L[2][0]) / 3, (L[0][1] + L[1][1] + L[2][1]) / 3]; };
const threeLens = t => { const u = t - S.three, [x, z] = threeMid(t), [x1, z1] = threeMid(t + .3), dx = x1 - x, dz = z1 - z, L = Math.hypot(dx, dz) || 1, d = 7.8 - .8 * u;
  return { pos: P(x + dx / L * d, GY + 1.2, z + dz / L * d), look: P(x, GY + 1.35, z), fov: 40 }; };
// ARMY S24 (G F-14): over the rout from above and behind it, on a smooth centre (a fixed set: Sorrel's men on their feet at the three's shot, wherever they
// are; the way they go from it to the rout's goal), at ARMY S24's own height and distance (armyRushBattleMoves.js: back [27, 9], up [21, 17])
const ROUT_SET = RB.SOR_MEN.filter(m => !B.downs.some(d => d.id === m.id && d.t < sOf(S.three))).map(m => m.idx);
const routMass = t => { const s = sOf(t); let x = 0, z = 0; for (const i of ROUT_SET) { const p = B.where(i, s); x += p.x; z += p.z; } x /= ROUT_SET.length; z /= ROUT_SET.length;
  const gx = -70 - x, gz = -82 - z, L = Math.hypot(gx, gz) || 1; return { x: x + OX, z: z + OZ, dir: [gx / L, gz / L] }; };
const overRout = Camera.overTheMass(routMass, { at: S.rout, len: S.three - S.rout, back: [27, 9], up: [21, 17], side: [-10, -5], ahead: [8, 12], lookY: [1, 1.2], fov: 46, roll: [5, -3], ground: GY });
// past (S-07): CAMERA_SHOTS frameFor on Sorin with the runners in the frame, and a push: Sorin and his book read by the end, the rout running past behind him
const pastMass = u => { const m = routMass(u); return V(m.x, GY + 1.4, m.z); };
function pastCam(t) {
  return posedLens(S.past + 2.0, t, () => { const H = headOf(sorin), M = pastMass(S.past + 2.1), u = M.clone().sub(H).setY(0).normalize(), rt = V(-u.z, 0, u.x);
    const pos = H.clone().addScaledVector(u, -6.5).addScaledVector(rt, 2.4); pos.y = H.y + 1.6;
    const look = H.clone().setY(H.y - 1.0).lerp(M, .35); const fr = { pos, look, fov: 42 }; frameLog('past', fr);
    return few(pushIn(() => ({ pos: v3(fr.pos), look: v3(fr.look), fov: fr.fov }), { from: S.past, rate: .035, arc: 3 }), [sorin], { behind: 25 }); });
}
const CAMS = {
  boom: (t, k) => { BOOM_CAM ??= boomCam(t); return BOOM_CAM(t, k); },
  // CROWD S4: from high west of the field, both lines closing over the north bank's flat (no head read)
  high: t => { const k = clamp((t - S.high) / 1.6); return Camera.deepLens({ pos: P(-60 + 3 * k, GY + 24 - 1.5 * k, -61), look: P(-6, GY + 1, -58), fov: 50 }, 58, 11); },
  grass: few(grassLens, SR, { behind: .8 }),
  stream: few(streamLens, CH, { behind: 1.5 }),
  meet: (t, k) => { SHOT_T = t; return Camera.fewSharp(meetLens(t, k), meetHeads(), { behind: 4 }); },
  clashB: few((t, k) => P1.camOf('clashB')(tau1A(t), k), [sp, c1], { behind: 3 }),
  apart: few((t, k) => P1.camOf('apart')(tau1A(t), k), [sp, c1], { behind: 3 }),
  bind: few((t, k) => P1.camOf('bind')(tau1A(t), k), [sp, c1], { behind: 3 }),
  duck: few((t, k) => P1.camOf('duck5')(tau1(t), k), [sp, c1], { behind: 3 }),
  cut: few((t, k) => { SHOT_T = t; return cutLens(t, k); }, [sp, c1], { behind: 3 }),
  slow: few((t, k) => { SHOT_T = t; SLOW_CAM ??= slowCam(); return SLOW_CAM(t, k); }, [sp, c1], { behind: 3 }),
  board: few((t, k) => P2.camOf('board')(tau2(t), k), [milo, captain], { behind: 3.5 }),
  block: few((t, k) => { SHOT_T = t; BLOCK_CAM ??= blockCam(); return BLOCK_CAM(t, k); }, [milo, captain], { behind: 3.5 }),
  lean: few((t, k) => P2.camOf('lean')(tau2(t), k), [milo, captain], { behind: 3.5 }),
  bash: few((t, k) => P2.camOf('bash')(tau2(t), k), [milo, captain], { behind: 3.5 }),
  borne: t => { const c = overLine(t), m = lineMass(t); return Camera.deepLens(c, V(m.x, GY + 1, m.z), 8); },
  give: (t, k) => { GIVE_CAM ??= giveCam(t); return GIVE_CAM(t, k); },
  rout: t => { const c = overRout(t), m = routMass(t); return Camera.deepLens(c, V(m.x + m.dir[0] * 10, GY + 1, m.z + m.dir[1] * 10), 7); },
  three: few(threeLens, SR, { behind: 2 }),
  past: (t, k) => { PAST_CAM ??= pastCam(t); return PAST_CAM(t, k); },
};
// the copies left out of a shot (no painted face sharp beside a full figure; nobody between the lens and the few): a set for the whole shot
const endOf = n => { const i = SHOTS.findIndex(s => s.name === n); return (SHOTS[i + 1]?.at ?? END) - F; };
const lensOf = n => u => CAMS[n](u);
const LENS_HIDE = {
  grass: () => hideNear('grass', S.grass, endOf('grass'), u => [...trackXZ(G_IDS)(u)], { r: 1.0, lens: grassLens, corridor: 1.2 }),
  stream: () => hideNear('stream', S.stream, endOf('stream'), u => [...trackXZ(CH_IDS)(u)], { r: 1.0, lens: streamLens, corridor: 1.3 }),
  meet: () => hideNear('meet', S.meet, endOf('meet'), u => [MEET_PAIR.a, MEET_PAIR.b].map(i => { const p = B.where(i, sOf(u)); return [p.x, p.z]; }), { r: 0, lens: meetLens, corridor: 1.2, near: 4.5 }),
  ...Object.fromEntries(['clashB', 'apart', 'bind'].map(n => [n, () => hideNear(n, S[n], endOf(n), pairXZ(P1, tau1A), { r: 2.0, lens: u => P1.camOf(n)(tau1A(u)), corridor: 1.3 })])),
  duck: () => hideNear('duck', S.duck, endOf('duck'), pairXZ(P1, tau1), { r: 2.0, lens: u => P1.camOf('duck5')(tau1(u)), corridor: 1.3 }),
  cut: () => hideNear('cut', S.cut, endOf('cut'), pairXZ(P1, tau1), { r: 2.0, lens: lensOf('cut'), corridor: 1.3 }),
  slow: () => hideNear('slow', S.slow, endOf('slow'), pairXZ(P1, u => Math.min(tau1(u), AT.end - F)), { r: 2.0, lens: lensOf('slow'), corridor: 1.3 }),
  board: () => hideNear('board', S.board, endOf('board'), pairXZ(P2, tau2), { r: 2.0, lens: u => P2.camOf('board')(tau2(u)), corridor: 1.3 }),
  block: () => hideNear('block', S.block, endOf('block'), pairXZ(P2, tau2), { r: 3.0, lens: lensOf('block'), corridor: 1.4 }),
  lean: () => hideNear('lean', S.lean, endOf('lean'), pairXZ(P2, tau2), { r: 3.0, lens: u => P2.camOf('lean')(tau2(u)), corridor: 1.4 }),
  bash: () => hideNear('bash', S.bash, endOf('bash'), u => miloXZ(u), { r: 2.2, lens: u => P2.camOf('bash')(tau2(u)), corridor: 1.3 }),
  give: () => hideNear('give', S.give, endOf('give'), laneXZ, { r: 1.3, lens: lensOf('give'), corridor: 1.4, near: 5.0, chuR: 2.2, ids: R_IDS }),
  three: () => hideNear('three', S.three, endOf('three'), laneXZ, { r: 1.3, lens: threeLens, corridor: 1.4, chuR: 6.5, ids: R_IDS }),
};
let SHOT_NOW = 'boom';
function shotAt(t) { let n = SHOTS[0].name; for (const s of SHOTS) if (t >= s.at - 1e-6) n = s.name; return n; }
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const NEAR = .2; if (stage.camera.near !== NEAR) { stage.camera.near = NEAR; stage.camera.updateProjectionMatrix(); } SHOT_NOW = shot.name; return CAMS[shot.name](t, k); } }));
const SUBJ = { boom: [DRUMMER[0], DRUMMER[1]], high: at(-6, GY + 1.6, -58), grass: SR, stream: CH, meet: at(MEET_PAIR.at[0], GY + 1.3, MEET_PAIR.at[1]), clashB: [sp, c1], apart: [sp, c1], bind: [sp, c1], duck: [sp, c1], cut: [c1, sp], slow: [c1, sp],
  board: [milo], block: [milo, captain], lean: [milo, captain], bash: [milo, captain], borne: at(-4, GY + 1.6, -62), give: SR, rout: at(-14, GY + 1.6, -66), three: SR, past: [sorin] };
const CLOSE = ['boom', 'board'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'overcast', subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } })));

// every copy's leaving-out decided before the first frame (round 02: a set made lazily inside a frame posed the figures at the lens's time for that frame)
BUSY = true; try { MILO_SET = hideNear('milo', S.board, END, miloXZ, { r: 1.3 }); P1_SET = hideNear('pair', S.clashB, END, pairXZ(P1, u => (u < S.duck ? tau1A(u) : Math.min(tau1(u), AT.end - F))), { r: 1.8 });
  for (const n of Object.keys(LENS_HIDE)) SHOT_HIDE[n] = LENS_HIDE[n](); } finally { BUSY = false; }
for (const f of cast) f.visible = true;
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 505, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => field.light(), directors, soundtrack, wavBase64, overlay: () => {}, reset() {} });
console.info('clip05 fall', JSON.stringify(P1.MV.events.filter(e => e.t > AT.down).map(e => [e.kind, +(P1.MV.warp.film(e.t) + OFF.P1).toFixed(3)])), 'times', JSON.stringify({ P1: P1.MV.times.T_CUT + OFF.P1, P2: P2.MV.times.T_BASH + OFF.MILO2, meetPair: MEET_PAIR, capt: CAPT_ID }));
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { pose, applyFaces, handOf, headOf, rwOf, counts: () => ({ ...LAST }), marks: () => ({ milo: P2.marks(AT.shield), guard: [GA, GB], p1: P1.marks(AT.down), ids: { CH_IDS, G_IDS, R_IDS } }),
    stage, field, sorin, milo, zoltan, horse, bearer, captain, c1, sp, CH, SR, DRUMMER, DRUM, PLAYERS, BANNER, P1, P2, B, RB, T } });
