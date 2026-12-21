import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, framedShot, shotKind } from '../../../cineShots.js';
import { s1Lens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import * as EC from '../../episode-2/cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip02/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip08/timeline.js';
import { MARK as YM, QI_DAWN, CHARGE, CLANG, standOnBuckle, clangLens, makeSparks } from './yanBattle/flashes.js';   // (re-pointed to the new Yan battle, 2026-12-18: clips 3, 5 and 7's marks by name)
import { MIX, makeSound } from './clip08/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 8 (row 7 of PLAN.md, I.5: the Fifteen-Mile Border Gift), the speed process, 2026-12-15, on clip 2's terrain at its flat western valley (local x 22-44, z -62..-140 is one level, y 4). The column walks north: Haldor on his white horse, Aaron at his stirrup (CROWD S10-S12 marchCrane:
// the lens comes down from high), the horse is stopped and Haldor swings down (HORSE S13 off: getOff, calm), points on a bent arm at the stone (ARM G4: point extend .7) over `ha-valley-mi`; Aaron kneels (cineActing POSES.kneelBeside) under `ep3-aaron-awe` with three 9-frame FLASHes
// (Qi on the ridge: clip 3's line of riders; the charge: clip 5's gallop at the lens; the axe on the buckle: clip 7's blow, standCut on the hips); Haldor's hand on his shoulder (ARM G17: handOn) raises him; he mounts (HORSE S1: getOn, calm); Aaron's big wave (ARM G2) and Haldor's small
// answer, looking back (G1); the column's cheer (BODY S3: G.cheer, no two together). Every move over the ground is walked or ridden; arms at rest unless the story names them. This is a draft: the lenses and the timings are the first, nothing is scouted.
const TER = { x: [125, 137], z: [-70, -39] }, RAMP = { x: [104, 124], z: [-56, -20], y0: 4, y1: 19 };                  // clip 5's terrace and stair: the ridge, the stair and the yard are all in this one world, far from the valley (PLAN 4.4: a flash of another place builds that place too)
const sets = await makeSets({ xMax: 156, zMin: -140, ridge: true, terrace: TER, ramp: RAMP });
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const NORTH = 0, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapPi = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const gAt = (x, z) => stage.groundAt(x, z);
const GY = (() => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) a += gAt(OX + 32 + dx, OZ - 80 + dz); return a / 5; })();    // the valley's level (4)
const gW = () => GY;
const W = (x, z) => ({ x: x + OX, z: z + OZ });
const F = 1 / FPS, frameAt = t => Math.round(t * FPS) / FPS;
const headingOf = (dx, dz) => atan2(-dx, -dz);
const dirOf = yaw => { const fx = -sin(yaw), fz = -cos(yaw); return { fx, fz, lx: fz, lz: -fx }; };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const [haldor, aaron, y1, y2, chief, bors, bear1, bear2, cav0, cav1, cav2, cav3] = await Promise.all([mk('haldorArmour', 'haldor'), mk('aaronBarefoot', 'aaron'), mk('yanScout1', 'y1'), mk('yanScout1', 'y2'), mk('raiderChief', 'chief'), mk('bors', 'bors'), mk('qiCavalry0', 'bear1'), mk('qiCavalry0', 'bear2'),
  ...[0, 1, 2, 3].map(i => mk('qiCavalry0', 'cav' + i))]);
const caps = [cav0, cav1, cav2, cav3];
for (const f of [aaron, y1, y2]) for (const k of ['bow', 'sword', 'weapon', 'spear', 'shield', 'arrow']) if (f.props?.[k]) f.props[k].visible = false;       // (nobody draws a weapon in the valley)
for (const f of [haldor, bors, ...caps]) { const w = f.props.sword ?? f.props.weapon; if (w) { f.props.weapon = w; f.props.tip ??= tipOf(w, .98); w.visible = false; } }        // (Haldor's sword is drawn for the flash of the buckle only)
chief.props.weapon = chief.props.axe; chief.props.tip = tipOf(chief.props.axe, .9);
const horseOf = { bors: EC.warhorse({ name: 'hbors', coat: 'chestnut' }), bear1: EC.warhorse({ name: 'hbear1', coat: 'brown' }), bear2: EC.warhorse({ name: 'hbear2', coat: 'white' }), haldor: EC.warhorse({ name: 'hhaldor', coat: 'white' }), cav0: EC.warhorse({ name: 'hcav0', coat: 'chestnut' }), cav1: EC.warhorse({ name: 'hcav1', coat: 'white' }), cav2: EC.warhorse({ name: 'hcav2', coat: 'chestnut' }), cav3: EC.warhorse({ name: 'hcav3', coat: 'white' }) };
const allHorses = Object.values(horseOf); for (const h of allHorses) scene.add(h);
const rid = { haldor, bors, bear1, bear2, cav0, cav1, cav2, cav3 };
// (re-pointed 2026-12-18) three of Qi's foot with their boards before Haldor in flash A, as the new clip 3's heroLow has them
const QIF = await Promise.all([0, 1, 2].map(i => mk('qiSwordsman0', 'qf' + i)));
for (const f of QIF) EC.realmShield(f, { plankColor: '#2a62c4', plankDark: '#1c4590', trimColor: '#e4b838', rimEdgeColor: '#8a6a1a', handleColor: '#3a2212' });
const cast = [haldor, aaron, y1, y2, chief, bors, bear1, bear2, ...caps, ...QIF];
const story = { id: 'broken-blocks-3-clip08', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Fifteen-Mile Border Gift', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.KNEEL + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const KEEP = ['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'look', 'lookAmt', 'shrugL', 'shrugR', 'liftL', 'liftR'];
const keysOfPose = q => Object.fromEntries(KEEP.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const poser = fig => q => { const { x, z, yaw, y, phase, stride, run, back, ...rest } = q; act(fig, { x, z, yaw, y: y ?? GY, phase: phase ?? 0, stride: stride ?? 0, run, back }, tNow, rest); };

// ================================================================== the stone: a weathered pillar of the game's stone blocks, three high, a cap block, moss on the north side, snow on top
const STONE = { x: 26.2, z: -85.4 }, SW_ = W(STONE.x, STONE.z), STONE_TOP = V(SW_.x, GY + 2.45, SW_.z);
{ const g = new T.Group(); g.name = 'border stone'; g.position.set(SW_.x, GY, SW_.z); scene.add(g);
  const box = (sz, p, c, r = .95) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshStandardMaterial({ color: c, roughness: r })); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const greys = [0x8d9094, 0x7c7f83, 0x9a9da0, 0x6f7276];
  for (let i = 0; i < 3; i++) for (const [dx, dz] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) box([.5, .98, .5], [dx, .5 + i, dz], greys[(i * 3 + (dx > 0) + 2 * (dz > 0)) % 4]);   // (the game's blocks: three courses, four to a course)
  box([.92, .5, .92], [0, 3.22, 0], 0x7a7d80); box([.96, .08, .96], [0, 3.51, 0], 0xf2f6fa, .9);                                                            // the cap and its snow
  for (const [dx, dy, dz, s] of [[-.5, .4, -.14, .3], [-.5, 1.3, .2, .24], [.1, .7, -.5, .3], [-.3, 2.2, -.5, .26], [-.5, 2.7, -.1, .22]]) box([s * .35, s, s], [dx, dy, dz], 0x62805a);   // moss
  box([.7, .12, .7], [0, .06, 0], 0xf4f8fb, .9); }

// ================================================================== the column: the lead horse, Aaron at his stirrup, and the riders behind them; one schedule of stops and starts
const AX = 32.0, Z0 = -69.5, ZSTOP = -79.4, BACK = 4.5;
// B-15 (2026-12-19, the user: "Haldor's foot is completely in the snow block"): the drift he mounts from lay at the stirrup's spot, which is also where getOff lands him, so he came down inside it.
// Now the riderless horse walks SHIFT m on behind the lens (`face`, 31.4-34.2 s: the lens on Aaron has its back to the horse), and the drift lies at the stirrup where the horse then stands: he lands on bare snow, and walks up onto the drift only to mount.
// (2.6 m: at 1.0 m the horse stood in the `shoulder` lens, which is beside where it stood; at 2.6 m it is out of that lens and the drift is 0.5 m clear of where Haldor stands at Aaron's shoulder.
// Not before `face`: `kneelA`'s lens is 2.6 m ahead of where the horse stood, and a horse moved on stands in it)
const SHIFT = 2.6, T_SHIFT = [E.SHIFT, E.SHIFT + 2.8];
const standAt = z => R.ridePath([[0, AX + OX, z + OZ, { stop: true }], [END + 10, AX + OX, z + OZ, { stop: true }]], { horse: horseOf.haldor, groundAt: gW, yaw0: NORTH });
const standPath = standAt(ZSTOP), standPath2 = standAt(ZSTOP - SHIFT);
const OFF = R.getOff(horseOf.haldor, haldor, standPath, { at: E.OFF, groundAt: gW });
const STEP = .45;                                                                                // (a warhorse of 1.68 is too tall to climb from the flat: he steps up onto a drift of snow at the stirrup, `getOn { step }`)
const ON = R.getOn(horseOf.haldor, haldor, standPath2, { at: E.MOUNT, groundAt: gW, step: STEP });
const TM3 = +(ON.seated + .25).toFixed(2), VMARCH = 1.7;
// the drift (B-15): 0.8 m across, 0.6 m along the horse, a little out from the stirrup's spot (it was 1.0 by 0.9 m, out under the horse's barrel); its top is where getOn's boots stand
// (its top is getOn's step, 0.45 m: the foot points stand 0.0-0.06 m over the ground on foot and 0.05 m over the step in getOn)
const DH = STEP, DRIFT = (() => { const yaw = standPath2.at(E.MOUNT).yaw, d = dirOf(yaw), out = .12; return { yaw, ...d, w: .8, d: .6, out, cx: ON.spot[0] + d.lx * out, cz: ON.spot[1] + d.lz * out, top: GY + DH }; })();
const drift = new T.Mesh(new T.BoxGeometry(DRIFT.w, DH, DRIFT.d), new T.MeshStandardMaterial({ color: 0xf2f6fa, roughness: .95 })); drift.position.set(DRIFT.cx, GY + DH / 2, DRIFT.cz); drift.rotation.y = DRIFT.yaw; drift.castShadow = drift.receiveShadow = true; drift.name = 'drift'; scene.add(drift);
const insideDrift = (x, z) => { const dx = x - DRIFT.cx, dz = z - DRIFT.cz, u = dx * DRIFT.lx + dz * DRIFT.lz, v = dx * DRIFT.fx + dz * DRIFT.fz; return min(DRIFT.w / 2 - Math.abs(u), DRIFT.d / 2 - Math.abs(v)); };
// the step up onto it (B-15), in the 1.1 s before getOn: no film had climbed a step yet (HORSE_RIDING.md), so his legs are solved to planted feet with cineRide's own leg solve (legKeys and bodyKeys, copied: not exported).
// He walks to a mark 0.35 m out from the drift's outer edge, facing it; his near foot goes up onto it; his hips rise over it on that leg; the far foot follows; the near foot steps on to its mark; getOn's first frame.
const T_UP = E.MOUNT - 1.1;
const via = (a, m, b, u) => { const c = m.clone().multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(.5)); return a.clone().multiplyScalar((1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u); };
function legSolve(hip, ankle, polePoint, inv, a, b) {
  const v = ankle.clone().sub(hip).applyQuaternion(inv), d = clamp(v.length(), Math.abs(a - b) + .02, (a + b) * .995), dir = v.clone().normalize();
  const along = (a * a + d * d - b * b) / (2 * d), rad = Math.sqrt(Math.max(0, a * a - along * along));
  const pole = polePoint.clone().sub(hip).applyQuaternion(inv), perp = pole.addScaledVector(dir, -pole.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, 0, -1); perp.normalize();
  const knee = dir.clone().multiplyScalar(along).addScaledVector(perp, rad), d1 = knee.clone().divideScalar(a);
  const beta = Math.asin(clamp(d1.x, -1, 1)), alpha = Math.atan2(-d1.z, -d1.y);
  const d2 = dir.clone().multiplyScalar(d).sub(knee).divideScalar(b).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(alpha, 0, beta, 'XYZ')).invert());
  return { leg: alpha, legz: beta, knee: Math.atan2(d2.z, -d2.y), shin: Math.asin(clamp(d2.x, -1, 1)) };
}
const SU = (() => {
  const s = haldor.baseScale ?? 1, Lg = haldor.legLen * s, a = Lg * (haldor.legJoint ?? .5), gx = Math.abs(haldor.legL.position.x) * s, lift = (haldor.legLen + (haldor.spec?.hipLift ?? 0)) * s, G1 = GY + STEP;
  const yaw0 = ON.yaw, r0 = V(cos(yaw0), 0, -sin(yaw0)), spot = V(ON.spot[0], 0, ON.spot[1]), outV = V(DRIFT.lx, 0, DRIFT.lz), edge = DRIFT.out + DRIFT.w / 2;
  const P1 = spot.clone().addScaledVector(outV, edge + .35), yawE = headingOf(-outV.x, -outV.z), rE = V(cos(yawE), 0, -sin(yawE));
  const y0 = GY + lift - .99 * Lg, y1 = G1 + .055 * s;
  const aLs = P1.clone().addScaledVector(rE, -gx).setY(y0), aRs = P1.clone().addScaledVector(rE, gx).setY(y0), aL1 = aLs.clone().addScaledVector(outV, -.55).setY(y1);
  const aLe = spot.clone().addScaledVector(r0, -gx).setY(y1), aRe = spot.clone().addScaledVector(r0, gx).setY(y1);
  const Hs = P1.clone().setY(GY + lift), H1 = Hs.clone().addScaledVector(outV, -.08).setY(Hs.y - .02), He = spot.clone().setY(G1 + Lg), Hm = aL1.clone().lerp(He, .3).setY(G1 + Lg - .03);
  const over = (p, q, h) => p.clone().lerp(q, .5).setY(Math.max(p.y, q.y) + h);
  return { s, Lg, a, b: Lg - a, gx, lift, yaw0, yawE, P1, aLs, aRs, aL1, aLe, aRe, Hs, H1, Hm, He, mL1: over(aLs, aL1, .16), mLe: over(aL1, aLe, .07), mR: over(aRs, aRe, .2) };
})();
function stepUp(t) {
  const u = clamp((t - T_UP) / (E.MOUNT - T_UP)), k = (a, b) => sm(a, b, u);
  const yaw = SU.yawE + wrapPi(SU.yaw0 - SU.yawE) * k(.55, 1);
  const H = u < .3 ? SU.Hs.clone().lerp(SU.H1, k(0, .3)) : u < .75 ? SU.H1.clone().lerp(SU.Hm, k(.3, .75)) : SU.Hm.clone().lerp(SU.He, k(.75, 1));
  const aL = u < .05 ? SU.aLs : u < .32 ? via(SU.aLs, SU.mL1, SU.aL1, k(.05, .32)) : u < .78 ? SU.aL1 : via(SU.aL1, SU.mLe, SU.aLe, k(.78, .98));
  const aR = u < .4 ? SU.aRs : via(SU.aRs, SU.mR, SU.aRe, k(.4, .78));
  const q0 = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), inv = q0.clone().invert(), rx = V(1, 0, 0).applyQuaternion(q0), fw = V(0, 0, -1).applyQuaternion(q0);
  const lean = .14 * sin(PI * clamp((u - .1) / .7)), q = { x: H.x, y: H.y - SU.lift, z: H.z, yaw, lean, spine: .05 * lean / .14, headPitch: .1 * lean };
  [['L', -1, aL], ['R', 1, aR]].forEach(([kk, sd, an]) => { const hip = H.clone().addScaledVector(rx, sd * SU.gx), r = legSolve(hip, an, hip.clone().addScaledVector(fw, 1).add(V(0, .2, 0)), inv, SU.a, SU.b); q['leg' + kk] = r.leg; q['leg' + kk + 'z'] = r.legz; q['knee' + kk] = r.knee; q['_shin' + kk] = r.shin; });
  return q;
}
const keysFor = (dx, back) => { const x = AX + dx + OX, z = k => k + back + OZ, zEnd = ZSTOP - VMARCH * (END + 3 - TM3 - 1.9);
  return [[0, x, z(Z0)], [1.8, x, z(Z0 - 2.9)], [3.6, x, z(Z0 - 5.9)], [5.2, x, z(ZSTOP + 1.4)], [E.STOP, x, z(ZSTOP), { stop: true }], [TM3, x, z(ZSTOP), { stop: true }], [TM3 + 1.9, x, z(ZSTOP - 2.4)], [END + 3, x, z(zEnd)]]; };
const keysH = (() => { const k = keysFor(0, 0), x = AX + OX, z = v => v + OZ; return [...k.slice(0, 5), [T_SHIFT[0], x, z(ZSTOP), { stop: true }], [T_SHIFT[1], x, z(ZSTOP - SHIFT), { stop: true }], [TM3, x, z(ZSTOP - SHIFT), { stop: true }], [TM3 + 1.9, x, z(ZSTOP - SHIFT - 2.4)], [END + 3, x, k[7][2] - .6]]; })();   // (B-15: the horse's walk on; on the march the column closes up from 7.1 m to 5.1 m behind him)
const paths = { haldor: R.ridePath(keysH, { horse: horseOf.haldor, groundAt: gW, yaw0: NORTH, phase: .3 }) };
const COL = [[-1.15, BACK], [1.25, BACK + .4], [-1.1, 2 * BACK + .2], [1.3, 2 * BACK + .7]];
caps.forEach((c, i) => { paths['cav' + i] = R.ridePath(keysFor(...COL[i]), { horse: horseOf['cav' + i], groundAt: gW, yaw0: NORTH, phase: .15 + .2 * i }); });
const mountOf = {}; for (const k of ['haldor', 'bors', 'bear1', 'bear2', 'cav0', 'cav1', 'cav2', 'cav3']) mountOf[k] = R.createMount(horseOf[k], rid[k], q => { const { x, z, yaw, ...rest } = q; act(rid[k], { x, z, yaw }, tNow, rest); });
const pathH = paths.haldor;
// where Haldor stands when he has landed (the last frame of the dismount)
const tLand = frameAt(OFF.stand + .1);                                                    // (getOff goes on returning the standing pose after it: he is his own from here)
const qLand = (() => { const o = OFF(tLand); return { x: o.x, z: o.z, yaw: o.yaw }; })();
const H0 = { x: qLand.x - .6, z: qLand.z, yaw: qLand.yaw };                                           // he walks a step out from the horse's shoulder (his arm was against its near foreleg: check-film-solids, 0 cm) and stands there
const tW0 = tLand + F, tW1 = tW0 + 1.1;
const walkOut = route([[0, qLand.x, qLand.z, { yaw: qLand.yaw }], [tW0, qLand.x, qLand.z, { yaw: qLand.yaw }], [tW1, H0.x, H0.z, { yaw: qLand.yaw }], [END + 5, H0.x, H0.z, { yaw: qLand.yaw }]], { leg: haldor });
const A0 = W(29.0, -80.4);
const AK = (() => { const dx = A0.x - H0.x, dz = A0.z - H0.z, n = hypot(dx, dz); return { x: H0.x + dx / n * 1.25, z: H0.z + dz / n * 1.25 }; })();     // Aaron kneels a stride from Haldor, on the side he stands
const AS = W(27.9, -83.5);                                                                                                                              // and walks to the stone and waves from there
const yawToStone = headingOf(SW_.x - H0.x, SW_.z - H0.z), yawHA = headingOf(AK.x - H0.x, AK.z - H0.z), yawAH = headingOf(H0.x - AK.x, H0.z - AK.z);
const stepIn = S.smile + .5;
const routeA = route([[0, W(29.0, -69.9).x, W(29.0, -69.9).z, { yaw: NORTH }], [1.8, W(29.0, -72.8).x, W(29.0, -72.8).z, { yaw: NORTH }], [3.6, W(29.0, -75.9).x, W(29.0, -75.9).z, { yaw: NORTH }], [5.4, W(29.0, -79.2).x, W(29.0, -79.2).z, { yaw: NORTH }],
  [6.8, A0.x, A0.z, { yaw: NORTH }], [8.6, A0.x, A0.z, { yaw: headingOf(H0.x - A0.x, H0.z - A0.z) }], [stepIn, A0.x, A0.z, { yaw: headingOf(H0.x - A0.x, H0.z - A0.z) }], [stepIn + 1.2, AK.x, AK.z, { yaw: yawAH }], [S.remount + .2, AK.x, AK.z, { yaw: yawAH }],
  [S.remount + 2.4, AS.x, AS.z, { yaw: headingOf(AX + OX - AS.x, -86 + OZ - AS.z) }], [END + 5, AS.x, AS.z, { yaw: headingOf(AX + OX - AS.x, -86 + OZ - AS.z) }]], { leg: aaron });
/* round 3: Haldor's arm (0.8 m) cannot reach Aaron's far shoulder from straight in front (1.25 m), and the hand stopped short, inside Aaron's head. While the lens is on Aaron's face he steps to Aaron's left, 1.0 m off his head (the helmets are 0.45 m each: closer, they meet) and reaches the 0.7 m across to the shoulder; from there he walks to the stirrup */
const FA = (() => { const dx = H0.x - AK.x, dz = H0.z - AK.z, n = hypot(dx, dz) || 1; return { x: dx / n, z: dz / n }; })(), LA = { x: FA.z, z: -FA.x };   // (FA: Aaron towards Haldor; LA: Aaron's left as he faces him)
const HS = { x: AK.x + FA.x * .25 + LA.x * 1.25, z: AK.z + FA.z * .25 + LA.z * 1.25 }, yawHS = headingOf(AK.x + LA.x * .3 - HS.x, AK.z + LA.z * .3 - HS.z);
const routeH = route([[0, H0.x, H0.z, { yaw: yawHA }], [S.shoulder - 1.9, H0.x, H0.z, { yaw: yawHA }], [S.shoulder - .9, HS.x, HS.z, { yaw: yawHS }], [E.MOUNT - 2.1, HS.x, HS.z, { yaw: yawHS }], [T_UP, SU.P1.x, SU.P1.z, { yaw: SU.yawE }], [END + 5, SU.P1.x, SU.P1.z, { yaw: SU.yawE }]], { leg: haldor });
const yawStand = t => { const a = H0.yaw + wrapPi(yawToStone - H0.yaw) * sm(E.OFF + 1.8, S.point + .15, t); return a + wrapPi(yawHA - a) * sm(S.smile + 1.2, S.smile + 2.2, t); };

// ================================================================== the gestures (cineGesture: each performer's own track)
const Ph = G.perform(haldor), Pa = G.perform(aaron), Py1 = G.perform(y1), Py2 = G.perform(y2), Pc = caps.map(c => G.perform(c));
const E_POINT = S.point + .25;
Ph.add(E_POINT, G.point(haldor, { side: 'L', at: STONE_TOP, extend: .7, hold: 72, lean: .04 }));                                              // ARM G4: the bent-arm point
const mHand = (() => { const marks = Ph.add(E.HAND, G.handOn(haldor, { side: 'R', of: aaron, spotSide: 'L', hold: 44, pats: 2, lean: .1 })); return marks; })();   // ARM G17
Ph.add(E.ANSWER, G.wave(haldor, { side: 'R', to: V(AS.x, GY + 1.8, AS.z), swings: 2, high: .3, size: .55 }));                                    // ARM G1: the small answer
Ph.add(E.CHEER + .15, G.cheer(haldor, { side: 'R', pumps: 3, hold: 14 }));
Pa.add(E.WAVE, G.wave(aaron, { side: 'R', to: V(AX + OX, GY + 2.0, -92 + OZ), swings: 3, high: 1.6, size: 1.15, tempo: 1.2 }));                   // ARM G2: the big wave from far off
Pa.add(E.CHEER + .35, G.cheer(aaron, { side: 'R', pumps: 3, hold: 14 }));
Py1.add(E.CHEER + .55, G.cheer(y1, { side: 'R', pumps: 3, hold: 14 })); Py2.add(E.CHEER + .8, G.cheer(y2, { side: 'R', pumps: 3, hold: 14 }));       // BODY S3: no two together
[0, .21, .43, .64].forEach((d, i) => Pc[i].add(E.CHEER + d, G.cheer(caps[i], { side: 'R', pumps: 3, hold: 14 })));
const T_RISE = (mHand.pat2 ?? E.HAND + 1.6) + .3;
const KNEEL = A.addPose(A.POSES.kneelBeside, { lean: -.2, spine: -.07 });   // (round 3: the kneel sat up a little: bowed to the full .3 his head was 6-17 cm inside Haldor's helmet)
const mixP = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));
const idleOf = { haldor: live(31), aaron: live(32), y1: live(33), y2: live(34) };

/** one figure on foot, standing at a mark, posed through its performer */
function stand(fig, Pf, mark, base, t) {
  const r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y: GY }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q;
  fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GY }, t, { ...q, y: GY });
}
const walkStyle = g => A.runStyle(g, {});

// ================================================================== the flashes (9 frames each). PLAN 4.4: a flash copies the shot that made the thing, staged in that clip's own place with that clip's own calls: Qi on the ridge is clip 3's `hero` on the crest at dawn
// (clip 3's SEATS, its lens heroLow, the sun and the PING on the buckle), the charge is clip 5's `slope` on the stair (its tracks, its lens), the axe on the buckle is clip 7's `clang` in the yard (its standCut on the hips, its orbit). The three places are in this world, 100 m from the valley.
const gSm = (x, z) => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]]) a += gAt(x + dx, z + dz); return a / 9; };
const LV = gAt(OX + 131, OZ - 50), gR = (wx, wz) => { const lx = wx - OX; return lx >= 125 ? LV : lx >= 104 ? 4 + (LV - 4) * (lx - 104) / 21 : gSm(wx, wz); };      // (clip 5's gW: the terrace's level, the stair's)
const LPf = (x, dy, z) => { const w = W(x, z); return V(w.x, gR(w.x, w.z) + dy, w.z); };
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = { haldor: upOf(haldor, 0), bors: upOf(bors, 1), cav0: upOf(cav0, 2), cav1: upOf(cav1, 3), cav2: upOf(cav2, 4), bear1: upOf(bear1, 5), bear2: upOf(bear2, 6) };   // (round 2: the two bearers hold their banners upright in the fist, as a sword is held: the scout's GRIP at flashA)
{ const banner = (hand, cloth, trim) => { const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; g.position.y = -.25; hand.add(g);     // clip 3's banners: Qi's azure and the Emperor's crimson
    const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
    part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.58, 0], 0xd8b040); part([.06, .06, .96], [0, 3.38, 0], 0x6b4a2a); part([.03, 1.5, .9], [0, 2.6, 0], cloth); part([.035, .34, .9], [0, 2.7, 0], trim); };
  for (const f of [bear1, bear2]) for (const k of ['sword', 'weapon', 'spear', 'shield']) if (f.props?.[k]) f.props[k].visible = false;
  banner(bear1.handR, 0x1e5fbf, 0xd8b040); banner(bear2.handR, 0xb02020, 0xd8b040); }
// ---- A (re-pointed 2026-12-18): the new clip 3's heroLow and its PING: Qi's host halted on the open snow before Yan's south gate at dawn, Haldor mounted before
// his centre facing the gate, the azure and the crimson banners at his sides, three of Qi's foot with their boards before him; the lens low in front, looking up
const SEATSQ = { haldor: QI_DAWN.seats.haldor, bors: QI_DAWN.seats.bors, bear1: QI_DAWN.seats.bearA, bear2: QI_DAWN.seats.bearB, cav0: QI_DAWN.seats.cav };
const still = (k, [x, z]) => { const a = W(x, z); return R.ridePath([[0, a.x, a.z, { stop: true }], [END + 10, a.x, a.z, { stop: true }]], { horse: horseOf[k], groundAt: gSm, yaw0: QI_DAWN.yaw }); };
const crest3 = Object.fromEntries(Object.entries(SEATSQ).map(([k, v]) => [k, still(k, v)]));
const t3of = t => YM.PING - .1 + (t - S.flashA);
const heroLow = t3 => { const st = crest3.haldor.at(t3), g = gAt(st.x, st.z); return QI_DAWN.lens(st, g, gAt, max(0, t3 - (YM.PING - .1))); };
const FOOT_IDLE = QIF.map((f, i) => A.idle(70 + i, { base: A.blendPose(REST, A.posesFor(f).shieldBrace ?? REST, .6, f), kinds: ['glance'], energy: .4 }));
const spriteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.25, 'rgba(255,214,140,.7)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const mkSprite = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); s.frustumCulled = false; scene.add(s); s.visible = false; return s; };
const sunS = mkSprite(), pingS = mkSprite();
let buckleObj = null; haldor.traverse(o => { if (!buckleObj && o.name === 'gold buckle') buckleObj = o; });
const glint = t3 => { sunS.visible = false;   // (no sun over a crest: the new clip 3's dawn is the light itself)
  const d = t3 - YM.PING, f = d < -.05 ? 0 : d < .12 ? sm(-.05, .12, d) : Math.exp(-(d - .12) / .35); pingS.visible = f > .01 && !!buckleObj; if (buckleObj) { haldor.updateMatrixWorld(true); pingS.position.copy(buckleObj.getWorldPosition(V(0, 0, 0))); } pingS.scale.setScalar(1.7 * f + .1); pingS.material.opacity = min(1, f); };
// ---- B (re-pointed 2026-12-18): the new clip 5's hammerCharge: Qi's riders at a gallop over the flat snow before the gate, straight at a lens on the ground
const CH_KEYS = ['haldor', 'bors', 'cav0', 'cav1', 'cav2'];
const charge = Object.fromEntries(CH_KEYS.map((k, i) => [k, R.ridePath(CHARGE.keys(i).map(([t, x, z]) => { const a = W(x, z); return [t, a.x, a.z]; }), { horse: horseOf[k], groundAt: gSm, yaw0: NORTH, phase: .17 * i })]));
const t5of = t => CHARGE.warm + (t - S.flashB);
// ---- C (re-pointed 2026-12-18): the new clip 7's clang at MARKS.buckle: the Chief's level cut laid across Haldor's gold buckle (I-1), the CLANG's sparks, the rebound
const HM7 = W(...CLANG.mark);
const BK = standOnBuckle(chief, haldor, { mark: HM7, line: [1, 0], ground: GY, at: 0 }), stC = BK.st, cutB = BK.cut;
const SPARKS = makeSparks(scene);
let LENS_C = null;
const sparkAt = u => SPARKS.at(u, V(...stC.point), LENS_C ? LENS_C.pos.clone().sub(V(...stC.point)) : null);
const flashAt = (name, t) => {
  if (name === 'A') { glint(t3of(t)); QIF.forEach((f, i) => { const m = W(...QI_DAWN.foot[i]); stand(f, null, { x: m.x, z: m.z, yaw: QI_DAWN.yaw }, FOOT_IDLE[i](t), t); }); for (const k of Object.keys(SEATSQ)) { const st = crest3[k].at(t3of(t)); horseOf[k].pose(st); horseOf[k].visible = true; mountOf[k].ride(st, { hands: k === 'bear1' || k === 'bear2' ? 'left' : 'reins', path: crest3[k], extra: { ...keysOfPose(REST), lean: -.05, ...(UPS[k] ?? {}) } }); } }
  else if (name === 'B') { for (const k of Object.keys(charge)) { const t5 = t5of(t), st = charge[k].at(t5); horseOf[k].pose(st); horseOf[k].visible = true; mountOf[k].ride(st, { hands: 'reins', path: charge[k], extra: { ...keysOfPose(REST), lean: -.05, ...(UPS[k] ?? {}) } }); } }
  else { const t7 = YM.BUCKLE - .1 + (t - S.flashC), u = t7 - YM.BUCKLE; haldor.props.weapon.visible = true; sparkAt(u);
    const back = sm(.04, .2, u); stand(chief, null, stC.attacker, A.blendPose(cutB.hit, BK.rebound, back, chief), t); stand(haldor, null, stC.target, A.addPose(BK.KH.high, { hips: [0, -.02, .07 * sm(0, .08, u)], lean: .08 * sm(0, .08, u) }), t); }
};
LENS_C = clangLens({ chief, haldor, line: [1, 0], pose: t => flashAt('C', t), times: [S.flashC, S.flashC + .1, S.flashC + .14, S.flashC + .2, S.flashC + .28], buckle: BK.buckle.mesh ?? haldor.chest });   // (clip 7's fixed clang, round 02: CAMERA S18)
console.log('clip8 clang lens', JSON.stringify({ da: LENS_C.da, worst: LENS_C.worst }));

// ================================================================== bodies
const VIS = { crane: 'hayc', off: 'hayc', point: 'hay', listen: 'ay', smile: 'hy', kneelA: 'hay', flashA: 'A', kneelB: 'hay', flashB: 'B', kneelC: 'ay', flashC: 'C', kneelD: 'hayc', face: 'ay', shoulder: 'hay', remount: 'hayc', wave: 'ahyc', answer: 'hc', cheerA: 'hc', cheerB: 'ay' };
const seatedKeys = (t, extra = {}) => ({ ...keysOfPose(idleOf.haldor(t)), lean: -.05, ...extra });
function haldorAt(t) {
  const hh = horseOf.haldor; hh.visible = true;
  if (t < E.OFF) { const st = pathH.at(t); hh.pose(st); mountOf.haldor.ride(st, { hands: 'reins', path: pathH, extra: seatedKeys(t) }); return; }
  const q = t < tLand ? OFF(t) : null; if (q) { hh.pose(OFF.horse(pathH.at(t), t)); poser(haldor)(q); OFF.finish(q); return; }
  if (t < E.MOUNT) { hh.pose(pathH.at(t));
    if (t >= tW0 && t < tW1) { const g = walkOut(t); act(haldor, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: GY }, t, { ...walkStyle(g), y: GY }); }
    else if (t < S.shoulder - 1.9) stand(haldor, Ph, { x: t < tW0 ? qLand.x : H0.x, z: t < tW0 ? qLand.z : H0.z, yaw: yawStand(t) }, idleOf.haldor(t), t);
    else if (t < E.MOUNT - 1.7) { const g = routeH(t); if ((g.stride ?? 0) > .01) act(haldor, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: GY }, t, { ...walkStyle(g), y: GY }); else stand(haldor, Ph, { x: g.x, z: g.z, yaw: g.yaw }, idleOf.haldor(t), t); }
    else if (t >= T_UP) { const q = stepUp(t); poser(haldor)(q); haldor.shinL.rotation.z = q._shinL; haldor.shinR.rotation.z = q._shinR; }      // (B-15: the step up onto the drift)
    else { const g = routeH(t); if ((g.stride ?? 0) > .01) act(haldor, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: GY }, t, { ...walkStyle(g), y: GY }); else stand(haldor, Ph, { x: g.x, z: g.z, yaw: g.yaw }, idleOf.haldor(t), t); }
    return; }
  const o = t < ON.seated + .02 ? ON(t) : null; if (o) { hh.pose(ON.horse(pathH.at(t), t)); poser(haldor)(o); ON.finish(o); return; }
  const st = pathH.at(t); hh.pose(st);
  let k = mountOf.haldor.keys(st, { hands: 'left', path: pathH, extra: seatedKeys(t) }); try { k = { x: k.x, z: k.z, yaw: k.yaw, ...Ph.pose(t, { x: k.x, z: k.z, yaw: k.yaw }, k) }; } catch (e) { console.error('haldor gesture', e); }      // (the performer's keys are the pose only: the seat's own x, z and yaw stay)
  mountOf.haldor.put(k);
  if (['wave', 'answer', 'cheerA'].includes(shotAt(t).name)) for (const s_ of hh.stirrups ?? []) s_.visible = false;      // (the lens is within 5 m of his flank: the stirrup plate lies in the barding's plane and flickers; hidden here only)
}
function aaronAt(t) {
  const g = routeA(t), moving = (g.stride ?? 0) > .01;
  if (moving && !(t > E.KNEEL - .3 && t < T_RISE + 1.6)) { act(aaron, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: GY }, t, { ...walkStyle(g), y: GY }); return; }
  const u = sm(E.KNEEL, E.KNEEL + .9, t) * (1 - sm(T_RISE, T_RISE + 1.0, t)), base = mixP(idleOf.aaron(t), KNEEL, u, aaron);
  stand(aaron, Pa, { x: g.x, z: g.z, yaw: g.yaw }, base, t);
}
const YANS = [[y1, Py1, W(24.8, -81.6), idleOf.y1], [y2, Py2, W(25.0, -87.8), idleOf.y2]];
function riders(t) { caps.forEach((c, i) => { const k = 'cav' + i, st = paths[k].at(t); horseOf[k].pose(st); horseOf[k].visible = true;
  let q = mountOf[k].keys(st, { hands: 'left', path: paths[k], extra: { ...keysOfPose(REST), lean: -.04 } }); try { q = { x: q.x, z: q.z, yaw: q.yaw, ...Pc[i].pose(t, { x: q.x, z: q.z, yaw: q.yaw }, q) }; } catch (e) { console.error('rider gesture', k, e); } mountOf[k].put(q); }); }
function bodiesAt(t) {
  tNow = t; const nm = shotAt(t).name, v = VIS[nm] ?? '';
  for (const h of allHorses) h.visible = false; SPARKS.group.visible = false; sunS.visible = false; pingS.visible = false;
  for (const f of cast) f.visible = false; haldor.props.weapon.visible = false;
  if (nm === 'flashA') { flashAt('A', t); return; } if (nm === 'flashB') { flashAt('B', t); return; } if (nm === 'flashC') { flashAt('C', t); return; }
  if (v.includes('a')) aaronAt(t);                                                         // (his shoulder is what Haldor's hand finds: he is posed first)
  if (v.includes('h')) haldorAt(t);
  if (v.includes('y')) YANS.forEach(([f, Pf, m, idle], i) => stand(f, Pf, { x: m.x, z: m.z, yaw: headingOf(AX + OX - m.x, -80 + OZ - m.z) }, idle(t), t));
  if (v.includes('c')) riders(t);
  sets.flurryAt(99); sets.burstAt(99); sets.dustAt(99);
}

// ================================================================== faces
const actors = { haldor, aaron, y1, y2, chief };
const toA = () => headOf(aaron), toH = () => headOf(haldor), toStone = () => STONE_TOP.clone().setY(GY + 2.0);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', aaron: 'calm', y1: 'calm', y2: 'calm', chief: 'fury' },
  beats: [{ who: 'haldor', t: 0, emotion: 'smile', amount: .5, look: () => P(32, 6, -100), snap: true }, { who: 'aaron', t: 0, emotion: 'calm', amount: 1, look: () => P(32, 6, -100), snap: true },
    { who: 'haldor', t: E.OFF + 1.5, emotion: 'smile', amount: .9, look: toA }, { who: 'aaron', t: E.OFF + 1.0, emotion: 'calm', amount: 1, look: toH },
    { who: 'haldor', t: E_POINT, emotion: 'smile', amount: 1, look: toStone }, { who: 'aaron', t: E_POINT + .4, emotion: 'surprise', amount: .6, look: toStone },
    { who: 'haldor', t: S.listen, emotion: 'smile', amount: 1, look: toA }, { who: 'aaron', t: S.listen, emotion: 'surprise', amount: .8, look: toH },
    { who: 'aaron', t: S.smile + 1.0, emotion: 'surprise', amount: 1, look: toH },
    { who: 'aaron', t: E.KNEEL - .1, emotion: 'alarm', amount: .7, look: toH }, { who: 'aaron', t: E.AWE + 4.4, emotion: 'pain', amount: .6, look: toH }, { who: 'aaron', t: E.AWE + 7.1, emotion: 'resolve', amount: 1, look: toH },
    { who: 'haldor', t: E.AWE + 4.0, emotion: 'smile', amount: 1, look: toA }, { who: 'haldor', t: S.shoulder, emotion: 'smile', amount: .9, look: toA }, { who: 'aaron', t: S.shoulder + 1.0, emotion: 'smile', amount: .8, look: toH },
    { who: 'haldor', t: S.remount, emotion: 'smile', amount: 1, look: () => P(32, 6, -100) }, { who: 'aaron', t: S.wave - .2, emotion: 'smile', amount: 1, look: () => P(32, 7, -92) },
    { who: 'haldor', t: S.answer, emotion: 'smile', amount: 1, look: () => V(AS.x, GY + 1.8, AS.z) },
    { who: 'haldor', t: E.CHEER, emotion: 'shout', amount: .5 }, { who: 'aaron', t: E.CHEER + .3, emotion: 'shout', amount: .5 }, { who: 'y1', t: E.CHEER + .5, emotion: 'shout', amount: .5 }, { who: 'y2', t: E.CHEER + .75, emotion: 'shout', amount: .5 },
    { who: 'chief', t: S.flashC, emotion: 'fury', amount: 1, snap: true }],
  lines: LINES.map(l => ({ ...l, to: l.who === 'haldor' ? 'aaron' : 'haldor', emotion: l.who === 'haldor' ? 'smile' : 'surprise', amount: 1, after: l.who === 'haldor' ? 'smile' : 'resolve' })) });
const FACES = { crane: ['haldor', 'aaron'], off: ['haldor', 'aaron'], point: ['haldor', 'aaron'], listen: ['aaron', 'y1'], smile: ['haldor'], kneelA: ['haldor', 'aaron'], kneelB: ['haldor', 'aaron'], kneelC: ['haldor', 'aaron'], kneelD: ['haldor', 'aaron'], face: ['aaron'], shoulder: ['haldor', 'aaron'],
  remount: ['haldor'], wave: ['aaron'], answer: ['haldor'], cheerA: ['haldor'], cheerB: ['aaron', 'y1', 'y2'], flashC: ['chief', 'haldor'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { valley: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); } };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const unit = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z, n = hypot(dx, dz) || 1; return { x: dx / n, z: dz / n }; };
const side = (u) => ({ x: -u.z, z: u.x });
const uHA = unit(H0, AK), sHA = side(uHA), uAH = unit(A0, H0), sAH = side(uAH);                                                    // Haldor to Aaron, and to the left of that line
const hs = pathH.at(E.STOP), hm = pathH.at(E.MOUNT), HD = dirOf(yawToStone), headH = V(H0.x, GY + 1.75, H0.z), headA = V(A0.x, GY + 1.7, A0.z), midK = { x: (H0.x + AK.x) / 2, z: (H0.z + AK.z) / 2 };
const flight = Camera.flight([{ t: 0, pos: P(44, GY + 19, -96).toArray(), look: P(31, GY + 1, -72).toArray(), fov: 36, roll: 0 }, { t: 2.6, pos: P(42, GY + 15.5, -94).toArray(), look: P(31.2, GY + 1.2, -74.6).toArray(), fov: 35, roll: 0 }, { t: 5.2, pos: P(40, GY + 11, -92).toArray(), look: P(31.4, GY + 1.5, -76.4).toArray(), fov: 35, roll: 0 }]);
const closeC = t => { const st = pathH.at(min(t, E.STOP)); return { pos: V(st.x - 2.4, GY + 1.55, st.z - 6.2), look: V(st.x - .3, GY + 1.85, st.z), fov: 38, roll: 0 }; };
const CAMS = {
  crane: Camera.craneInto(flight, closeC, { from: 1.4, to: 5.6 }),
  off: fixed(V(hs.x - 6.0, GY + 1.0, hs.z + 3.4), V(hs.x - .9, GY + 1.3, hs.z - .2), 36, .01, S.off),   // (round 2, HORSE S13 `off`: the near side, 7 m out and 2.7 m ahead, a three-quarter medium; the first lens was behind the horse's quarters)
  point: fixed(V(H0.x - 1.2, GY + 1.7, H0.z + 4.2), V(H0.x - 1.6, GY + 1.8, H0.z - 3.0), 38, .01, S.point),                // over his shoulder, the arm leading the eye to the stone
  listen: fixed(V(A0.x + uAH.x * 2.0 + sAH.x * .5, GY + 1.6, A0.z + uAH.z * 2.0 + sAH.z * .5), V(A0.x, GY + 1.7, A0.z), 28, .008, S.listen),
  smile: fixed(V(H0.x + uHA.x * 1.9 - sHA.x * .5, GY + 1.75, H0.z + uHA.z * 1.9 - sHA.z * .5), V(H0.x, GY + 1.72, H0.z), 28, .008, S.smile),
  kneelA: pushIn(() => ({ pos: V(midK.x + sHA.x * 4.0, GY + 1.0, midK.z + sHA.z * 4.0), look: V(midK.x, GY + 1.05, midK.z), fov: 34 }), { from: S.kneelA, rate: .04 }),      // lens of CAM S1 `watch`: the profile two-shot of the one who kneels beside the one who stands, a slow push (a fixed lens: the framedShot twoShot turned the kneeler's back to the lens)
  kneelB: pushIn(framedShot({ pose: bodiesAt, subject: aaron, keys: [{ t: S.kneelB + .3, size: 2.1, height: 'chest', side: 'frontLeft', tilt: 6, fov: 32, x: .1 }] }), { from: S.kneelB, rate: .15 }),      // CAM S12 `flashC`: the close-up between flashes, size 2.1 from the chest, frontLeft, 6 degrees, a push
  kneelC: pushIn(framedShot({ pose: bodiesAt, subject: aaron, keys: [{ t: S.kneelC + .3, size: 1.4, height: 'chest', side: 'frontRight', tilt: -7, fov: 34, x: .1 }] }), { from: S.kneelC, rate: .15 }),      // CAM S12 `flashD`: the next close-up, size 1.4, frontRight, -7 degrees
  kneelD: pushIn(() => ({ pos: V(midK.x - sHA.x * 5.4, GY + 1.4, midK.z - sHA.z * 5.4), look: V(midK.x, GY + 1.0, midK.z), fov: 36 }), { from: S.kneelD, rate: .02 }),      // lens of CAM S1 `watch` again, from the other side and farther off: the two of them, one kneeling
  face: fixed(V(AK.x - uHA.x * 1.8 + sHA.x * .5, GY + 1.35, AK.z - uHA.z * 1.8 + sHA.z * .5), V(AK.x, GY + 1.33, AK.z), 30, .01, S.face),
  shoulder: fixed(V(AK.x + FA.x * 3.2 + LA.x * .9, GY + 1.4, AK.z + FA.z * 3.2 + LA.z * .9), V(AK.x + FA.x * .1 + LA.x * .6, GY + 1.2, AK.z + FA.z * .1 + LA.z * .6), 34, .01, S.shoulder),   // (round 3: from Haldor's side and Aaron's right: Aaron, and Haldor stepping in at his left front, his hand on the shoulder)   // (skill pass D: 1 m further out, the hand on the shoulder in the frame as G17)
  remount: t => { const k = sm(E.MOUNT + .8, E.MOUNT + 2.4, t); return { pos: V(hm.x - 6.6, GY + 1.3 + .4 * k, hm.z + 3.4), look: V(hm.x - .4, GY + 1.4 + 1.25 * k, hm.z - .2), fov: 38 + 3 * k }; },   // (B-15: on the horse where it stands for the mount, SHIFT m on)
  wave: fixed(V(AS.x + 3.4, GY + 1.7, AS.z - 3.0), V(AS.x, GY + 1.85, AS.z), 34, .006, S.wave),   // (round 2, ARM G2 from the front: the waver faces the lens at 4.5 m; the first lens was beside the riders with a head in front)
  answer: t => { const st = pathH.at(max(t, S.answer)); return { pos: V(st.x + 5.2, GY + 2.3, st.z - 1.2), look: V(st.x - .2, GY + 2.4, st.z - .2), fov: 38 }; },   // (round 2: from ahead and a little aside, high enough to clear the horse: ARM G1)
  cheerA: t => { const st = pathH.at(max(t, S.cheerA)); return { pos: V(st.x + 2.6, GY + 1.5, st.z - 6.0), look: V(st.x - .4, GY + 2.2, st.z + 1.5), fov: 42 }; },
  cheerB: fixed(V(AS.x + 4.0, GY + 1.55, AS.z - 5.0), V(AS.x - 2.0, GY + 1.75, AS.z - 1.5), 44, .008, S.cheerB),
  flashA: t => heroLow(t3of(t)),
  flashB: fixed(LPf(CHARGE.lens.pos[0], CHARGE.lens.pos[1], CHARGE.lens.pos[2]), LPf(CHARGE.lens.look[0], CHARGE.lens.look[1], CHARGE.lens.look[2]), CHARGE.lens.fov, 0, S.flashB),   // (re-pointed: the new clip 5's hammerCharge, the lens on the ground)
  flashC: fixed(LENS_C.pos, LENS_C.look, LENS_C.fov, .03, S.flashC),   // (re-pointed: the new clip 7's clang as its round 02 fixed it: CAMERA S18's lens, the buckle, the axe's edge on it and the sparks in open air)
};
const NEAR = { flashA: .4, listen: .3, smile: .3, kneelB: .3, kneelC: .3, face: .3, flashC: .3 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { crane: [haldor], off: [haldor], point: [haldor], listen: [aaron], smile: [haldor], kneelA: [aaron], flashA: [haldor], kneelB: [aaron], flashB: [haldor, bors], kneelC: [aaron], flashC: [chief, haldor], kneelD: [aaron], face: [aaron], shoulder: [haldor, aaron], remount: [haldor], wave: [aaron], answer: [haldor], cheerA: [haldor], cheerB: [aaron] };
const CLOSE = ['listen', 'smile', 'kneelA', 'kneelB', 'kneelC', 'face', 'shoulder', 'off', 'point', 'remount', 'wave', 'answer', 'flashC', 'cheerB'];
const DAWN = { dir: [.82, .27, .36], color: '#ffe2bc', intensity: 2.0, shadow: .9, soft: .05 };                                 // the flashes' own light: clip 3's, 5's and 7's dawn
const DAY = { dir: [-.55, .62, .3], color: '#fff1d6', intensity: 2.3, shadow: .9, soft: .05 };                                     // LOOK N1: a plain clear day on the snow
const EXPO = { flashA: .5, flashB: .85, flashC: .8 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sh.name.startsWith('flash') ? DAWN : DAY, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? .8 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 808, ...MIX, ...opts });
console.log('clip08', JSON.stringify({ H0, AK, A0, AS, TM3, seated: ON.seated, off: [OFF.at, OFF.land, OFF.stand], hand: mHand }));
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() { for (const h of allHorses) h.visible = true; } });
Object.assign(window.pilot, { solidsAllow: [{ a: 'hhaldor', b: 'haldor', from: 7.9, to: 10.0, why: 'getOff\u2019s own end pose: the reins in his near hand at the withers, then he steps out' }, { a: 'chief', b: 'haldor', from: 27.2, to: 27.9, why: 'flash C is clip 7\u2019s axe-on-the-buckle blow again: haft and guard arm meet at the hip' }, { a: 'hhaldor', b: 'haldor', from: 39.1, to: 41.7, why: 'mounting: he walks to the stirrup and his boot is at the stirrup, by the near foreleg' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, aaron, chief, horses: allHorses, bodiesAt, paths, OFF, ON, H0, AK, A0, AS, TM3, mHand, stC, STONE_TOP, drift, DRIFT },
  // (B-15) the probe: every sole in the drift (m deep), Haldor's soles and the horse's hooves against it, the marks
  probe: () => { const r2 = v => +(+v).toFixed(3), D = new T.Box3().setFromObject(drift), bb = b => b && [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map(r2);
    const sole = (f, s) => { let best = null; f['leg' + s]?.traverse(o => { if (!o.isMesh || !o.visible) return; const b = new T.Box3().setFromObject(o); if (!best || b.min.y < best.min.y) best = b; }); return best; };
    const depth = b => { if (!b) return null; const x = min(b.max.x, D.max.x) - max(b.min.x, D.min.x), y = min(b.max.y, D.max.y) - max(b.min.y, D.min.y), z = min(b.max.z, D.max.z) - max(b.min.z, D.min.z); return x > 0 && y > 0 && z > 0 ? r2(min(x, y, z)) : 0; };
    const out = { t: tNow, shot: shotAt(tNow).name, drift: bb(D), GY: r2(GY), hits: [] };
    const foot = (f, k) => f['shin' + k]?.localToWorld(V(0, -(f.legLen ?? .75) * (1 - (f.legJoint ?? .5)), -.02));
    for (const f of cast) { if (!f.visible) continue; for (const k of ['L', 'R']) { const p = foot(f, k); if (!p) continue; const ins = insideDrift(p.x, p.z); if (ins > -.1 && p.y < DRIFT.top + .1) out.hits.push([f.name, k, r2(ins), r2(p.y - DRIFT.top)]); } }
    for (const k of ['L', 'R']) { const p = foot(haldor, k); out['h' + k] = p && [r2(p.x), r2(p.y), r2(p.z), r2(insideDrift(p.x, p.z))]; }
    const st = pathH.at(tNow); out.hoofIn = st.hooves.map(h => depth(new T.Box3(V(h.p[0] - .09, h.p[1], h.p[2] - .09), V(h.p[0] + .09, h.p[1] + .3, h.p[2] + .09)))); out.hooves = st.hooves.map(h => [r2(h.p[0]), r2(h.p[2])]); out.horse = [r2(st.x), r2(st.z)];
    out.marks = { P1: [r2(SU.P1.x), r2(SU.P1.z)], top: r2(DRIFT.top), spot: ON.spot.map(r2), land: [r2(qLand.x), r2(qLand.z)], H0: [r2(H0.x), r2(H0.z)], HS: [r2(HS.x), r2(HS.z)], AK: [r2(AK.x), r2(AK.z)] }; return out; } });
