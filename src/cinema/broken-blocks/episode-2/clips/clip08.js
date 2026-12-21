import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { twoSharp, pushIn, frameFor, shotKind, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import * as G from '../../../cineGesture.js';
import * as SF from '../../../cineSwordFight.js';
import { archerShot } from '../../../cineArcherShot.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { createLookRig } from '../../../cineLook.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip08/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS, S0 } from './clip08/timeline.js';
import { E as E7, TM, STOP, HOLD, S as S7, END as END7, J, haBackKeys, AFTER as AFTER7 } from './clip07/timeline.js';
import { MIX, makeSound } from './clip08/sound.js';
import { makeTransit } from './clip08/transit.js';
import { throneFlash } from './flashes/v2/throneFlash.js';   // (B-23, 2026-12-14: the crowning and Dryford, STORY I.8)
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 8 (I.7 the tea, and the dash), the speed process, 2026-12-10. It begins where clip 7 ends: Jura's road, Haldor lying with the arrow in his buckle, Bors over him, his horse grazing at his head (clip 7's
// paths, fall and arrow, run to its last frame: scene time S0). Every moment is its skill's: the graze is the game's (horseBehavior.js: head.rotation.x = .9 sin(min(1, grazeTime) pi / 2)); Galen's lowering of the bow is the
// archery kit's own `lower` (clip 7's archerShot); Haldor's rise from the ground is sword-fight's knockdown rise (knees, then feet); the vaults onto the horses are horse-riding S2's quickOn; the walks are cineGait's route
// (robeWalking for Galen's robe); Jasper holds his pot at the carry (cineGesture G.hold, as clip 4); the faces are facial-acting's (the strained wink of the lick: INVENTIONS I7-1's `wink` channel).
// Hand-made: the berry spit's red burst (dust: I8-3), the portcullis and the gate's lanterns (I8-2), the pot (I4-1).
const sets = await makeSets();
const { stage, scene, atL, atJ, atG } = sets;
const { PI, sin, cos, hypot, atan2, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2;
const GY = F, LEDGE = GY + J.SHELF;   // (round 02: Galen's shelf on the south wall, clip07/sets.js ambushPocket)
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a)));          // 0 before a, 1 after b, straight between (cineGait's `ramp` is a speed profile, not this)
const juraMid = x => 6 * sin(x / 30);

// ================================================================== the cast (cast.html's figures, made by the same calls)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [galen, jasper, haldor, bors, ...feet] = await Promise.all([
  ...['galen', 'jasper', 'haldor', 'bors'].map(id => K.makeFigure(id, { name: id })),
  ...[0].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `foot${k}`)),     // (2026-12-11, draws: one template for the column, as clip 12)
]);
K.robeWalking(galen);
const HANDS_OFF = ['sword', 'weapon', 'shield', 'mace', 'stick', 'staff', 'spear'];
for (const f of [jasper, haldor, bors, galen]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;
galen.props.bow?.removeFromParent();
for (const f of [haldor, bors, jasper]) f.userData.hold = null;
const berries = await createMinecraftSword(haldor.handR, 'sweet_berries', { length: .26 }); berries.rotation.x = PI; berries.visible = false;
 haldor.props.berries = berries;

// the berries' juice on his lips (INVENTIONS I7-2): three thin red pieces laid over the mouth of his face, hidden until the back of his hand has crossed it
const stain = new T.Group(); stain.visible = false;
{ const m = haldor.face.acting.mouthPoint(), px = haldor.face.acting.px, mat = new T.MeshBasicMaterial({ color: 0x9b1030 });
  for (const [w, h, dx, dy, dz] of [[3.2, 1.2, 0, 0, .006], [1.3, 1.0, 1.9, -.7, .007], [1.0, .9, -2.0, -.8, .008]]) { const b = new T.Mesh(new T.BoxGeometry(w * px, h * px, .003), mat); b.position.set(m.x + dx * px, m.y + dy * px, m.z - dz); stain.add(b); }
  haldor.face.group.add(stain); }

// (B-23: the two beats' own figures, the crown and the camp's things: clip08/transit.js; the column and the director's act are read when first drawn)
const TR = await makeTransit({ scene, sets, GY, haldor, galen, jasper, stain, berries, feet, act: (...a) => act(...a), infantry: () => infantry });
const cast = [galen, jasper, haldor, bors, ...TR.cast];
const story = { id: 'broken-blocks-2-clip08', subsEndAtCut: true, title: '莒', englishTitle: 'The Tea, and the Dash', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.tea1 + 1, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };


// ================================================================== the horses (S3: the game's horse at 1.68)
const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); scene.add(h); return h; };
const hJa = horse('hJasper', 'creamy'), hHa = horse('hHaldor', 'white'), hBo = horse('hBors', 'brown');
const keysAt = (at, pts, v, t0) => { let t = t0; return pts.map(([x, z], i) => { if (i) t += hypot(x - pts[i - 1][0], z - pts[i - 1][1]) / v; const [wx, , wz] = at(x, GY, z); return [t, wx, wz]; }); };
const trackOf = (beast, keys, yaw0, o = {}) => R.ridePath(keys, { horse: beast, groundAt: () => GY, yaw0, ...o });


const hGa = horse('hGalen', 'brown');
const SC = t => S0 + t;
const T_ONH = SC(S.vault) + .8, T_ONB = SC(S.bors) + .5, GO_H = T_ONH + 1.5, GO_B = T_ONB + 1.5;   // the scene times their hands reach the saddles; the horses move off                                          // scene time of film time t, in the shots on Jura's road (the scene runs on from clip 7's last frame)

// ---- Jura: Haldor south of the road's middle, Bors north and a length behind; the pair at the gallop, Haldor to be struck at HIT_X
const HIT_S = TM.release + TM.flight, { OFF_H, OFF_B, BACK } = J;                 // scene time of the arrival; the lanes (clip 7's timeline.js J)
const XH = s => E7.HIT_X + E7.V_PRE * (s - HIT_S);
const RX = []; for (let x = -94; x <= 95; x += 4) RX.push(x);
const juraKeys = (off, back, upto = 1e9) => RX.filter(x => x <= upto).map(x => { const xs = x - back, [wx, , wz] = atJ(xs, GY, juraMid(xs) + off); return [HIT_S + (x - E7.HIT_X) / E7.V_PRE, wx, wz]; });
// Haldor's horse to the arrival and a little past it (the unseat is read on this), then its own wandering; Bors's to the brake, the sliding stop, and a halt
const preKeys = juraKeys(OFF_H, 0, E7.HIT_X + 12);
const pHaPre = trackOf(hHa, preKeys, EAST);
const tBrake = HIT_S + .3, xBr = XH(tBrake) - BACK;
const stopKeys = [[tBrake + 1.45, ...atJ(xBr + 10.2, GY, juraMid(xBr + 10.2) + OFF_B).filter((_, i) => i !== 1), { stop: true }], [GO_B, ...atJ(xBr + 10.2, GY, juraMid(xBr + 10.2) + OFF_B).filter((_, i) => i !== 1), { stop: true }], [GO_B + 1.2, ...atJ(xBr + 10.2 + 2.5, GY, juraMid(xBr + 10.2 + 2.5) + OFF_B).filter((_, i) => i !== 1)], [GO_B + 2.4, ...atJ(xBr + 10.2 + 12, GY, juraMid(xBr + 10.2 + 12) + OFF_B).filter((_, i) => i !== 1)], [GO_B + 4.4, ...atJ(xBr + 10.2 + 45, GY, juraMid(xBr + 10.2 + 45) + OFF_B).filter((_, i) => i !== 1)]];
const pBo = trackOf(hBo, [...juraKeys(OFF_B, BACK, xBr + BACK - 1), [tBrake, ...atJ(xBr, GY, juraMid(xBr) + OFF_B).filter((_, i) => i !== 1)], ...stopKeys], EAST, { skids: [[tBrake + .55, tBrake + 1.45]] });

// ================================================================== the riders on them (createMount: seat, the reins in the left fist)
let tNow = 0;                                                     // (the scene's time: the film's until the archer's shot cuts to the slow motion)
const pH = G.perform(haldor);
const put = (f, P) => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, P ? P.pose(tNow, { x, z, yaw }, rest) : rest); };
const mHa = R.createMount(hHa, haldor, put(haldor, pH)), mBo = R.createMount(hBo, bors, put(bors, null));
// Haldor's pat on the buckle (handOn on his own belt), the stage death's hand to the mouth (wipe): each is cineGesture's, its marks read back
const patM = pH.add(E7.PAT, G.handOn(haldor, { side: 'R', of: haldor, spot: 'belt', hold: 34, pats: 2, lean: .02 }));
const T_TWIST = E7.HA + .3, T_UNTWIST = HIT_S + .2;
const sm = (a, b, t) => { const u = lin(t, a, b); return u * u * (3 - 2 * u); };
const twistOf = s => lin(s, T_TWIST, T_TWIST + .7) * (1 - sm(S7.draw, HIT_S - .1, s));   // (as clip 7, round 02 fix: he turns back to the road before the arrow; the fall is read from this seat)
const seatHa = s => ({ hands: 'left', extra: { twist: 1.05 * twistOf(s), headYaw: .35 * twistOf(s) } });
// the fall over the croup (S6: 'back' = a heavy blow from the front: he leaves the saddle on the hit, over the croup)
const fall = R.unseat(hHa, haldor, pHaPre, { at: HIT_S, kind: 'back', groundAt: () => GY, seat: seatHa(HIT_S) });
const REST_S = fall.rest;                                         // he lies from here (scene time)
const lyingAt = fall.spot;
// Haldor's horse runs on, circles at the end of the road, trots back and walks the last of it to stand at his head (to graze there)
const X0 = E7.HIT_X, laneZ = (x, off) => atJ(x, GY, juraMid(x) + off).filter((_, i) => i !== 1);
// (as clip 7, round 02 fix: the stand found from his head as he lies, the muzzle on his left cheek, the way back shared: clip07/timeline.js haBackKeys)
const HEADBOX = (() => { const q = fall(REST_S + .5); act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, REST_S + .5, pH.pose(REST_S + .5, { x: q.x, z: q.z, yaw: q.yaw }, q)); R.finishFall(haldor, q); haldor.updateMatrixWorld(true); return new T.Box3().setFromObject(haldor.head); })();
const CHEEK = [HEADBOX.min.x + .32, HEADBOX.min.z + .06];
// the stand for a horse that stops facing `yaw` with its muzzle on CHEEK; the path is made once, its stop's heading read, and the stand found again for that heading
const hfFor = yaw => { const f = [-sin(yaw), -cos(yaw)], r = [cos(yaw), -sin(yaw)]; return [CHEEK[0] - 2.08 * f[0] - .25 * r[0], CHEEK[1] - 2.08 * f[1] - .25 * r[1]]; };   // (the muzzle's low corner 2.08 m ahead of the horse and .25 m right, neck and skull as the graze sets them: R/probes/lick.js)
const mkHa = hf => trackOf(hHa, [...preKeys.filter(k => k[0] <= HIT_S + 1.0), ...haBackKeys({ HIT_S, X0, laneZ, HF: hf, OFF_H }), ...GO_KEYS(hf)], EAST);
let HF_YAW = EAST, HF = hfFor(EAST), pHa = mkHa(HF); for (let i = 0; i < 2; i++) { HF_YAW = pHa.at(HIT_S + 18.5).yaw; HF = hfFor(HF_YAW); pHa = mkHa(HF); }   // (and it moves off the way it stands: M14)
function GO_KEYS(HF) { const f = [-sin(HF_YAW), -cos(HF_YAW)]; return [[GO_H, ...HF, { stop: true }], [GO_H + .9, HF[0] + .7 * f[0], HF[1] + .7 * f[1]], [GO_H + 1.8, HF[0] + 2.2, HF[1] + .3], [GO_H + 2.7, HF[0] + 4.4, HF[1] + .72],   /* (round 02: it moves off the way it faces and bears right to its lane. Its first step was half a metre to its side: the horse stood facing east and was facing south on the next frame, 21.77-21.83 s) */ [GO_H + 4.0, HF[0] + 9.0, HF[1] + .9], [GO_H + 6.0, HF[0] + 35, HF[1] + .9]]; }
const tGraze = HIT_S + 17.6;
const LICK = s => .366 - .045 * (.5 + .5 * cos(max(0, s - tGraze - .9) * 7.5));   // (as clip 7: the muzzle on his cheek, lifting 6 cm and back: the lick)
const dust = A.createDustInstanced(scene, { color: 0xb5663a, max: 900, life: .9, size: 2.4 });
for (const [p, from, to] of [[pHa, HIT_S + 1, HIT_S + 6], [pBo, tBrake - 6, tBrake + 1.5], [pHa, preKeys[0][0], HIT_S]]) for (const e of R.dustEvents(p, { from, to, amount: 1 })) dust.burst({ ...e, color: 0xb5663a });
for (const e of fall.events ?? []) dust.burst({ ...e, color: 0xb5663a });

// ---- Bors: off the stopped horse in a hurry (quickOff: slides down its side and runs on, straight at Haldor) and the stop at his side
const tStopped = tBrake + 1.55;
const over = { x: lyingAt[0] - .45, z: lyingAt[2] + 1.9 };   // (as clip 7, round 02 fix: clear of his hand)
const mkOff = yaw => R.getOff(hBo, bors, pBo, { at: tStopped, groundAt: () => GY, quick: true, run: { speed: 5.6, yaw } });
const off = (() => { const o = mkOff(WEST), [sx, sz] = o.spot; return mkOff(atan2(-(over.x - sx), -(over.z - sz))); })();
const T_RUN = off.land;                                                                  // scene time his feet reach the ground
const T_BARR = (() => { let best = off.free, bd = 1e9; for (let t = off.free; t < off.free + 8; t += .01) { const p = off.track(t); const d = hypot(p.x - over.x, p.z - over.z); if (d < bd) { bd = d; best = t; } } return best; })();  // scene time he is closest to Haldor's side; he brakes over the half second before it
const stand = off.track(T_BARR), BRAKE = .5, TB0 = T_BARR - BRAKE / 2, TK = TB0 + BRAKE;
// Bors kneels at his side (as clip 7, round 02 fix: body-acting's kneelBeside on his mark, breathing) and gets up when Haldor sits up
const B_YAW = atan2(-(lyingAt[0] - .75 - stand.x), -(lyingAt[2] - stand.z));
const KNEEL = A.resolve(bors, { x: stand.x, z: stand.z, yaw: B_YAW, y: GY }, A.POSES.kneelBeside), STANDQ = A.resolve(bors, { x: stand.x, z: stand.z, yaw: B_YAW, y: GY }, A.POSES.restStand);
const TKN = TK + .6, KN_D = .5;
const borsKneel = (s, up = 0) => { const k = sm(TKN, TKN + KN_D, s) * (1 - up), q = A.blendPose(STANDQ.q, KNEEL.q, k, bors), b = .014 * k;
  return { w: { x: STANDQ.x + (KNEEL.x - STANDQ.x) * k, z: STANDQ.z + (KNEEL.z - STANDQ.z) * k, yaw: B_YAW }, q: { ...q, y: GY, lean: (q.lean ?? 0) + b * sin(s * 1.9), spine: (q.spine ?? 0) + b * .7 * sin(s * 1.3 + 1) } }; };
const wipeM = pH.add(HIT_S + 5.25, G.wipe(haldor, { side: 'R' }));
const BERRIES = [REST_S, wipeM.off ?? HIT_S + 7];


// ================================================================== Galen: the stance and the archer's shot (clip 7's, built the same way, to its last frame)
const kit = AR.createArcher(galen, { hand: 'L', root: scene, cheek: .045, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(galen, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
const bowOf = kit.bow;
const CARRY = [.02, -.5, .5];
const pG = G.perform(galen); G.hold(pG, 0, 'L', { arm: CARRY });
const AIMXZ = atJ(E7.HIT_X, GY, juraMid(E7.HIT_X) + OFF_H);
const sideOn = (from, to) => atan2(to[1] - from.z, -(to[0] - from.x));
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const [gx, , gz] = atJ(J.GX, LEDGE, juraMid(J.GX) + 6 + J.GD), GM = { x: gx, z: gz };   // (his mark at the shelf's lip, as clip 7)
const gBody = (() => { const Rz = A.resolve(galen, { x: GM.x, z: GM.z, yaw: sideOn(GM, [AIMXZ[0], AIMXZ[2]]), y: LEDGE }, STANCE); return s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: LEDGE, lean: .012 * sin(s * 1.7), tilt: .012 * sin(s * 1.3), spine: -.012 * sin(s * 2.3) }); })();

// ================================================================== Haldor gets up, walks to his horse and vaults on; Bors runs to his and vaults (S2: quickOn)
const SW = SC(S.bolt) - .8, T_SIT = SC(E.SIT), T_STAND = T_SIT + 11 / FPS;              // from SW the lying body is the knockdown's (the same place, the same way); it rises at T_SIT
const qLie = fall(REST_S + 2);
const KD_LIE = Math.round((T_SIT - (SW + 1 / FPS)) * FPS);
const kd = SF.knockdown(haldor, { at: SW, from: [qLie.x, qLie.z], dir: [1, 0], dist: .001, apex: 0, slide: .001, ground: GY, yaw: qLie.yaw, air: 1, lie: KD_LIE, rise: { knees: 5, feet: 6, into: A.POSES.restStand }, fps: FPS });
// the horses stand 1.68 m at the withers: his legs (0.77 m) cannot spring to the saddle from the ground (quickPlan asks a step of 0.36 m or more): each man vaults from a mounting block, a low box of red clay beside his horse (INVENTIONS I8-4)
const STEP = .5, stepMat = new T.MeshStandardMaterial({ color: 0x9a5236, roughness: .92 });
// (round 02 fix, Gemini C8-01: the box is 0.62 m wide and 0.22 m out from his line: the horse's near hooves stood in the 1 m box)
const stepBox = (a, b) => { const d = V(b.x - a.x, 0, b.z - a.z), L = d.length() || 1, out = V(-d.z, 0, d.x).divideScalar(L), m = new T.Mesh(new T.BoxGeometry(L + 1.6, STEP, .62), stepMat); m.position.set((a.x + b.x) / 2 + out.x * .22, GY + STEP / 2, (a.z + b.z) / 2 + out.z * .22); m.rotation.y = atan2(-d.z, d.x); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
const onH = R.quickOn(hHa, haldor, pHa, { at: T_ONH, from: T_ONH - .8, step: STEP, back: .4, groundAt: () => GY });
const sH = onH.spot(onH.from), walkH = route([[T_STAND, kd.spot[0], kd.spot[1], { yaw: WEST }], [onH.from, sH.x, sH.z]], { leg: haldor });
const onB = R.quickOn(hBo, bors, pBo, { at: T_ONB, from: T_ONB - .8, step: STEP, back: .4, groundAt: () => GY });
const boxH = stepBox(onH.spot(onH.from), onH.spot(onH.at)), boxB = stepBox(onB.spot(onB.from), onB.spot(onB.at));
const upH = s => STEP * lin(s, onH.from - .8, onH.from - .2), upB = s => STEP * lin(s, onB.from - .35, onB.from - .05);   // (he steps up onto the block as he comes to it)
const sB = onB.spot(onB.from), D_RUN = hypot(sB.x - stand.x, sB.z - stand.z), T_BRUN = onB.from - D_RUN / 5.2 - .3;
const T_BUP = T_SIT + .15, BUP_D = .45;                                                   // (round 02 fix) he gets up off his knee as Haldor sits up, turns to his horse (stepped) and runs
const runB = route([[T_BRUN - .45, STANDQ.x, STANDQ.z, { yaw: B_YAW }], [T_BRUN, STANDQ.x, STANDQ.z, { yaw: atan2(-(sB.x - STANDQ.x), -(sB.z - STANDQ.z)) }], [onB.from, sB.x, sB.z]], { leg: bors, turnTime: .45 });   // (from where he stood up: the motion check found a 10 cm jump between the two)
if (T_BUP + BUP_D > T_BRUN - .45) console.warn('[clip 8] Bors rises after his turn begins', T_BUP + BUP_D, T_BRUN - .45);
const pinFrom = new T.Matrix4();                                                           // the arrow in the buckle, as clip 7 leaves it (set below)

// the lowest point of the body's boxes (the head, the trunk, the arms, the legs): the lie's own, as A.lowestOf is the legs'
const _cv = new T.Vector3();
/** The lowest point of one of the rig's part boxes (the same boxes the scout's SUNK reads: cineInto.js parts()), from its eight corners. */
const lowOf = (o, mn, mx) => { let y = Infinity; if (!o?.isObject3D) return y; for (let i = 0; i < 8; i++) { _cv.set(i & 1 ? mx[0] : mn[0], i & 2 ? mx[1] : mn[1], i & 4 ? mx[2] : mn[2]).applyMatrix4(o.matrixWorld); if (_cv.y < y) y = _cv.y; } return y; };
/** { head, trunk }: the lowest of his head, and of the rest of his body's boxes (trunk, arms, legs), as he lies. */
const lowestBody = f => {
  f.updateMatrixWorld(true); const sp = f.spec, To = sp.torso, L = sp.leg, Ar = sp.arm, w = To.size[0] / 2, d = To.size[2] / 2, waist = To.size[1] * (To.waist ?? .35);
  const lw = L.size[0] / 2, ld = L.size[2] / 2, up = L.size[1] * (L.joint ?? .5), aw = Ar.size[0] / 2, ad = Ar.size[2] / 2, aup = Ar.size[1] * (Ar.joint ?? .5);
  let trunk = Math.min(lowOf(f.torso, [-w, 0, -d], [w, waist, d]), lowOf(f.chest, [-w, 0, -d], [w, To.size[1] - waist, d]));
  for (const k of ['L', 'R']) trunk = Math.min(trunk, lowOf(f['leg' + k], [-lw, -up, -ld], [lw, 0, ld]), lowOf(f['shin' + k], [-lw, -(L.size[1] - up), -ld], [lw, 0, ld]), lowOf(f['arm' + k], [-aw, -aup, -ad], [aw, 0, ad]), lowOf(f['fore' + k], [-aw, -(Ar.size[1] - aup), -ad], [aw, 0, ad]));
  const g = f.skull?.geometry; if (g && !g.boundingBox) g?.computeBoundingBox();
  return { head: g ? lowOf(f.skull, g.boundingBox.min.toArray(), g.boundingBox.max.toArray()) : Infinity, trunk };
};
/** How far to lift a lying body: its trunk and limbs onto the ground, but a head the rig's lie sinks 10 cm may keep 6 cm of that (cineInto.js lets a head half of what it is deeper than the trunk). */
const liftOf = f => { const { head, trunk } = lowestBody(f); return Math.max(0, GY - trunk, GY - head - .06); };
// ---- Jura at a scene time s
function haldorAt(s) {
  tNow = s; hHa.visible = haldor.visible = true;
  berries.visible = s >= REST_S - .1 && s < BERRIES[1] + .3; stain.visible = s >= wipeM.on + .1;
  if (s < HIT_S) { hHa.pose(pHaPre.at(s)); mHa.ride(pHaPre.at(s), { path: pHaPre, ...seatHa(s) }); return; }
  hHa.pose(pHa.at(s));
  if (s < SW) { const q = fall(s); if (q) { act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, s, pH.pose(s, { x: q.x, z: q.z, yaw: q.yaw }, q)); R.finishFall(haldor, q); } }
  else if (s < T_STAND) { const q = kd(s); act(haldor, { x: q.x, z: q.z, yaw: q.yaw, y: q.y }, s, q); const under = liftOf(haldor); if (under > .01) { const y = q.y + under; act(haldor, { x: q.x, z: q.z, yaw: q.yaw, y }, s, { ...q, y }); } }   // (grounded, as BODY_ACTING's `grounded` (bodyActingBasics.js:38): the lowest of his body parts, his head as he lies, on the ground and not 11 cm in it: the sweep's SUNK at 0:17.0)
  else if (s < onH.from) { const w = walkH(s), base = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY }; act(haldor, { ...base, y: GY + upH(s) }, s, pH.pose(s, base, { ...A.POSES.restStand, y: GY + upH(s) })); }
  else if (s < onH.seated) { const q = onH(s); hHa.pose(onH.horse(pHa.at(s), s)); act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, s, q); onH.finish(q); }
  else mHa.ride(pHa.at(s), { path: pHa, hands: 'reins' });
  const g = max(0, (s - tGraze) / 1.0), up = 1 - sm(T_SIT - .25, T_SIT + .35, s); if (g > 0 && up > 0) { const e = sin(min(1, g) * PI / 2) * up; hHa.neck.rotation.x += (.91 + LICK(s)) * e; hHa.skull.rotation.x -= .8 * e; }   // (the lick, as clip 7's last shot; its head comes up as he sits up: he is in its way)
}
function borsAt(s) {
  tNow = s; hBo.visible = bors.visible = true;
  if (s < tStopped) { hBo.pose(pBo.at(s)); mBo.ride(pBo.at(s), { path: pBo, hands: 'reins' }); return; }
  if (s < TB0 + BRAKE) { const x = Math.max(0, s - TB0), m = s < TB0 ? s : TB0 + x - x * x / (2 * BRAKE), q = off(m); hBo.pose(m < off.land + .3 ? off.horse(pBo.at(s), m) : pBo.at(s)); act(bors, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }
  hBo.pose(pBo.at(s));
  if (s < T_BRUN - .45) { const k = borsKneel(s, sm(T_BUP, T_BUP + BUP_D, s)); act(bors, k.w, s, k.q); }   // (on one knee at his side; up as Haldor sits up)
  else if (s < onB.from) { const w = runB(s); act(bors, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY + upB(s) }, s, { ...(s < T_BRUN ? A.POSES.restStand : {}), y: GY + upB(s) }); }
  else if (s < onB.seated) { const q = onB(s); hBo.pose(onB.horse(pBo.at(s), s)); act(bors, { x: q.x, z: q.z, yaw: q.yaw }, s, q); onB.finish(q); }
  else mBo.ride(pBo.at(s), { path: pBo, hands: 'reins' });
}
// ---- the archer's shot, built as clip 7 built it (the arrow's aim is the buckle's front); then the arrow's place in the buckle is read at clip 7's last frame and kept
haldorAt(HIT_S); haldor.updateMatrixWorld(true);   // (at the arrival: the buckle where the arrow lands, as clip 7 aims it)
const plate = haldor.props.buckle.getObjectByName('gold buckle'), AIM = plate.localToWorld(V(0, 0, -.02));
const SEQ = archerShot({ archer: galen, base: { x: GM.x, z: GM.z }, target: haldor, aim: AIM, times: TM, side: 1,   // (clip 7's own call: the arrow it left in the buckle)
  shooter: kit.shooter({ body: gBody, stick: { ...AR.bodyBox(haldor, 'hips', { armour: .07 }), poseAt: s => haldorAt(s), sink: .06 }, sink: .08, clear: .3 }) });
SEQ.loose.shots.solveAll();
scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
{ haldorAt(S0); borsAt(S0); SEQ.directAt(END7); haldor.updateMatrixWorld(true); plate.updateMatrixWorld(true); SEQ.arrow.updateMatrixWorld(true); pinFrom.copy(plate.matrixWorld).invert().multiply(SEQ.arrow.matrixWorld); }
const T_DROP = T_SIT + .2; let ARROW_DROP = null;
function pinArrow(s = 0) {
  if (s >= T_DROP) { if (!ARROW_DROP) { const sv = s; haldorAt(T_DROP); pinArrow(0); ARROW_DROP = A.dropPath({ from: { pos: SEQ.arrow.position.clone(), quat: SEQ.arrow.quaternion.clone() }, at: T_DROP, ground: GY, dir: [0, 1], frames: 9, far: .45, fps: FPS }); haldorAt(sv); }
    const p = ARROW_DROP(s); if (p) { SEQ.arrow.position.copy(p.pos); SEQ.arrow.quaternion.copy(p.quat); } SEQ.arrow.visible = s < onH.from; SEQ.arrow.updateMatrixWorld(true); return; }   // (it falls out to the clay as he sits up, and lies there)
  haldor.updateMatrixWorld(true); plate.updateMatrixWorld(true); const m = plate.matrixWorld.clone().multiply(pinFrom); m.decompose(SEQ.arrow.position, SEQ.arrow.quaternion, SEQ.arrow.scale); SEQ.arrow.visible = true; SEQ.arrow.updateMatrixWorld(true); }

// ---- the berries' spit (INVENTIONS I8-3): the game's dust, red, from his mouth as he is on his knees
const spit = A.createDustInstanced(scene, { color: 0x9b1030, max: 200, life: .55, size: .5 });
{ haldorAt(T_SIT + .3); haldor.updateMatrixWorld(true); const m = haldor.face.acting.mouthPoint(), p = haldor.face.group.localToWorld(V(m.x, m.y, m.z)), fw = V(0, 0, -1).applyQuaternion(haldor.head.getWorldQuaternion(new T.Quaternion()));
  spit.burst({ t: T_SIT + .3, kind: 'land', at: [p.x, p.y, p.z], dir: [fw.x, fw.z], strength: .9, n: 14, low: .4, back: .1, size: .22, color: 0x9b1030 }); }

// ================================================================== Luvale at the golden hour: the column halted on the road, Jasper by the fire with his pot, Galen trotting in
const infantry = (() => {
  const cached = new Map();
  for (const template of feet) {
    for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k]) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {});
  }
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 48, figures: feet.map(t => () => t), weapon: null });
  for (const mesh of meshes) mesh.frustumCulled = false;
  const unit = makeUnit({ id: 'luFoot', side: 'ally', rows: 12, cols: 4, anchor: [0, 0], facing: [1, 0], spacing: 1.2, rowGap: 1.45, jitter: .1, seed: 73 });
  return { army, unit };
})();
const [rx0, , rz0] = atL(-60, GY, 0), [rx1, , rz1] = atL(200, GY, 0), ROAD = Camera.pathOf([[rx0, rz0], [rx1, rz1]]);
// (the skills fix, 2026-12-14: the halted host is CROWD_SHOTS' `standing` (cineCrowdShots.js:228, as skillTests/crowdShotsFilm.js:193 stands its foot): each man his own arm, weight and slow look about.
// It was `marching` at speed 0, every man in one frozen stance. The column stands on the road from x 33 back to x 17, facing east, as before)
const HALT_AT = (([x, , z]) => [x, z])(atL(33, GY, 0));
const halted = t => infantry.army.draw(Camera.standing(infantry.unit, t, { y: GY, at: HALT_AT, facing: [1, 0] }).map((f, i) => ({ ...f, template: i % feet.length })));
const JAS = [36.6, 4.7], [jx, , jz] = atL(JAS[0], GY, JAS[1]);
// (the skills fix: Jasper is turned to Galen as he speaks to him (to a point 1.5 m south of Galen's stand), so FACIAL_ACTING S3's over-the-shoulder lens has his face: he stood facing south, a profile from there)
const JYAW = (([gx, , gz]) => atan2(-(gx - jx), -(gz - jz)))(atL(32.6, GY, 6.3));
const pJ = G.perform(jasper); G.hold(pJ, 0, 'R', { arm: CARRY }); G.hold(pJ, 0, 'L', { arm: CARRY });
const stillKeys = (p, x, z) => [[0, ...atL(x, GY, z).filter((_, i) => i !== 1), { stop: true }], [END + 40, ...atL(x, GY, z).filter((_, i) => i !== 1)]];
const pJaH = trackOf(hJa, stillKeys(null, 46.0, 4.6), WEST);
const gaKeys = keysAt(atL, [[21.5, 4.8], [32.6, 4.8]], 4.2, S.ride - .6); gaKeys[gaKeys.length - 1].push({ stop: true }); gaKeys.push([END + 40, gaKeys.at(-1)[1], gaKeys.at(-1)[2]]);
const pGaH = trackOf(hGa, gaKeys, EAST);
const mGa = R.createMount(hGa, galen, put(galen, null));
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
function campAt(t) {
  infantry.army.draw([]); halted(t);
  tNow = t; galen.visible = jasper.visible = hJa.visible = hGa.visible = true; bowOf.visible = false;
  hGa.pose(pGaH.at(t)); mGa.ride(pGaH.at(t), { path: pGaH, hands: 'reins' });
  hJa.pose(pJaH.at(t));
  const base = { x: jx, z: jz, yaw: JYAW, y: GY }; act(jasper, base, t, pJ.pose(t, base, { y: GY }));
  const pot = sets.pot; pot.visible = true; pot.position.copy(handOf(jasper, 'R').lerp(handOf(jasper, 'L'), .5)); pot.position.y += .02; pot.quaternion.setFromAxisAngle(V(0, 1, 0), jasper.rotation.y);
  sets.camp.update(t, { whistle: t >= E.WHISTLE, potAt: pot.position.clone().add(V(0, .3, 0)) });
}
// ================================================================== Jura at film time t (shots lick, ledge, bolt, vault, bors)
function juraAt(name, t) {
  infantry.army.draw([]); sets.pot.visible = false; hJa.visible = hGa.visible = jasper.visible = false;
  const s = SC(t); haldorAt(s); borsAt(s); pinArrow(s); boxH.visible = boxB.visible = s >= SW;
  galen.visible = name === 'ledge'; bowOf.visible = galen.visible; if (name === 'ledge') ledgeGalen(t);
  dust.update(s); spit.update(s);
}
// (B-08, the user, 2026-12-12: "why does Galen fire arrow again here? It doesn't make sense. He should just look, observe and leave". It replayed clip 7's release in slow motion: the bow at the full draw,
// the arrow hanging off the string before the rock.) He stands at his mark turned to the road, the bow lowered in his hand as the archery kit carries it; he looks down at Haldor lying still (the face: he
// takes him for dead); then he turns on the spot and walks off east along the shelf (cineGait's route, robeWalk for his robe). No arm moves: the story names none.
const G_LOOK = atan2(-(lyingAt[0] - GM.x), -(lyingAt[2] - GM.z)), [awx, , awz] = atJ(J.GX + 5.4, LEDGE, juraMid(J.GX + 5.4) + 6 + 2.7), G_AWAY = atan2(-(awx - GM.x), -(awz - GM.z));
const rAway = route([[S.ledge - 2, GM.x, GM.z, { yaw: G_LOOK }], [E.TURN, GM.x, GM.z, { yaw: G_AWAY }], [E.GO, GM.x, GM.z], [E.GO + 4.2, awx, awz]], { leg: galen, turnTime: .8 });
function ledgeGalen(t) { tNow = t; const w = rAway(t), base = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: LEDGE }; kit.carry({ ...pG.pose(t, base, { y: LEDGE }), ...base }, { tilt: +(new URLSearchParams(location.search).get('carryTilt') ?? .3) }); }
// ================================================================== the gallop by night, on Luvale's highway (the game's land), and Goldport's gate by night (film time t)
// Two lanes 2.4 m apart (the horse kit's passLane for two of 1.68 is 1.78 m), Bors 2 m behind: no horse is in another's place at any frame (debug.gap measures it).
const VN = E7.V_RACE, LANE = 2.4, BACKM = 3.0;
const laneKeys = (at, x0, t0, zc, off, back) => { const k = []; for (let x = x0 - 40; x <= x0 + 200; x += 8) { const [wx, , wz] = at(x - back, GY, zc + off); k.push([t0 + (x - x0) / VN, wx, wz]); } return k; };
const lanesOf = (at, x0, t0, zc) => [trackOf(hHa, laneKeys(at, x0, t0, zc, -LANE / 2, 0), EAST), trackOf(hBo, laneKeys(at, x0, t0, zc, LANE / 2, BACKM), EAST)];
const GAL = lanesOf(atL, 62, S.gallop, 0.2), GAT = lanesOf(atG, -214, S.gate, 32.5);                 // (the highway east of the camp; the sand road to the gate: its portcullis open as they come, at S.gate + 3)
const mHaN = R.createMount(hHa, haldor, put(haldor, null)), mBoN = R.createMount(hBo, bors, put(bors, null));
const sand = A.createDustInstanced(scene, { color: 0x6a6048, max: 900, life: .8, size: .55, opacity: .5 });
for (const [pair, from, to, c] of [[GAL, S.gallop - .5, S.gate, 0x5c5440], [GAT, S.gate - .5, END, 0x7d735c]]) for (const p of pair) for (const e of R.dustEvents(p, { from, to, amount: 1 })) sand.burst({ ...e, color: c });
const gapAt = t => { const [a, b] = t < S.gate ? GAL : GAT, p = a.at(t), q = b.at(t); return hypot(p.x - q.x, p.z - q.z); };
function nightAt(name, t) {
  infantry.army.draw([]); sets.pot.visible = false; hJa.visible = hGa.visible = jasper.visible = galen.visible = bowOf.visible = false;
  tNow = t; hHa.visible = haldor.visible = hBo.visible = bors.visible = true; berries.visible = false; stain.visible = true;
  const [pH_, pB_] = name === 'gallop' ? GAL : GAT;
  hHa.pose(pH_.at(t)); mHaN.ride(pH_.at(t), { path: pH_, hands: 'reins' }); hBo.pose(pB_.at(t)); mBoN.ride(pB_.at(t), { path: pB_, hands: 'reins' });
  SEQ.arrow.visible = false; sand.update(t);   // (round 02 fix: the arrow fell out on Jura's road; II.1 has the dent only)
  const u = lin(t, E.GRIND, E.GRIND + 2.6); sets.grate.position.copy(sets.grate.userData.base).y += 5 * u;
}
const NIGHT = new Set(['gallop', 'gate']), CAMP = new Set(['ride', 'tea1', 'tea2', 'thr', 'tea2B']);
// (B-23) the crowning and Dryford: the shots before them hide their figures (TR.hide); in them, the figures of the gorge, the camp and the night are hidden here
function transitAt(name, t) { tNow = t; sets.pot.visible = false; SEQ.arrow.visible = false; bowOf.visible = false; boxH.visible = boxB.visible = false; hHa.visible = hBo.visible = hJa.visible = hGa.visible = bors.visible = berries.visible = false;
  if (TR.hall(name)) galen.visible = jasper.visible = false; else haldor.visible = false;
  TR.pose(name, t); }
function pose(name, t) { sets.grate.position.copy(sets.grate.userData.base); if (TR.has(name)) { transitAt(name, t); return; } TR.hide(); if (NIGHT.has(name)) nightAt(name, t); else if (CAMP.has(name)) { haldor.visible = bors.visible = hHa.visible = hBo.visible = false; SEQ.arrow.visible = false; campAt(t); if (name === 'thr') TR.crownAt(t); } else juraAt(name, t); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// ---- "...an EMPTY THRONE that's already ours?": CAMERA_SHOTS S12's flash (9 frames) of the crown at rest on the throne's cushion, in this world's own hall (clip 9's dressHall
// with clip 3's throne: the place goldportThrone, places.js) and the crowning's own crown, which lies there until the pick-up (transit.js crownAt). The montage's close,
// from the north-west and above (clip 6's flash is the throne whole from the south-west). The pocket kit's windows, light, sky and look (clips/flashes/v2/throneFlash.js)
const TF = throneFlash({ scene, at: atG, shots: SHOTS, byShot: { thr: 'throne' }, lens: { thr: 'close' }, fps: FPS, raise: false, crown: TR.debug.crown, sources: sets.hall.sources, light: (site, t) => sets.light(site, t, 'hall') });
sets.sky(TF.pk.sky());
console.info('pocket windows', JSON.stringify(TF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(TF.problems));

// ================================================================== faces (facial-acting: the strained wink of the lick, resolve, smug calm, the glee)
const actors = { galen, jasper, haldor, bors, ...TR.actors };
const toGalen = () => headOf(galen), toBors = () => headOf(bors), toHaldor = () => headOf(haldor), toJasper = () => headOf(jasper);
const STRAIN = { lidU: .25, wink: 1, browAsym: .5, browY: -.2, mouthW: 1.2, mouthOpen: 0, smile: -.15, blush: .25 };   // (one eye squeezed shut, the mouth held tight: he fights not to flinch; INVENTIONS I7-1's wink channel)
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { galen: 'calm', jasper: 'joy', haldor: STRAIN, bors: 'doubt', noble0: 'calm', haldorA: 'shout' },
  beats: [
    { who: 'bors', t: .2, emotion: 'doubt', amount: .8, look: toHaldor },
    { who: 'galen', t: S.ledge - .1, emotion: 'notice', amount: .6, look: () => V(lyingAt[0], GY + .4, lyingAt[2]) },           // he watches the body: nothing moves
    { who: 'galen', t: S.ledge + 1.0, emotion: 'contempt', amount: .45, look: () => V(lyingAt[0], GY + .4, lyingAt[2]) },      // he takes him for dead: the cold, settled face of a thing done
    { who: 'galen', t: E.TURN + .1, emotion: 'calm', amount: .4, look: () => V(awx, LEDGE + 1.5, awz) },
    { who: 'galen', t: S.ride, emotion: 'calm', amount: .4, look: toJasper },
    { who: 'jasper', t: S.ride + 1.5, emotion: 'joy', amount: .35, look: toGalen },
    { who: 'galen', t: S.tea2 + 1.5, emotion: 'contempt', amount: .35, look: toJasper },
    { who: 'haldor', t: S.bolt, emotion: STRAIN, look: toBors },
    { who: 'haldor', t: E.SIT - .1, emotion: 'shout', amount: .7, look: toBors },
    { who: 'bors', t: E.SIT, emotion: 'surprise', amount: .8, look: toHaldor },
    { who: 'bors', t: E.SIT + 1.5, emotion: 'resolve', amount: .6, look: toHaldor },
    { who: 'haldor', t: S.vault + .2, emotion: 'joy', amount: .5, look: toBors },   // (round 02 fix: at .8 its lids half shut through the vault)
    { who: 'bors', t: S.vault + 1.5, emotion: 'resolve', amount: .5, look: () => V(...atJ(E7.HIT_X + 45, GY + 1.5, juraMid(E7.HIT_X + 45))) },   // (down the road ahead, to Goldport. It was Jura's x 30: ahead of the old place of the ambush, behind the new one)
    { who: 'haldor', t: S.gallop, emotion: 'joy', amount: .8, look: () => V(...atG(-160, GY + 2, 32.5)) },
    { who: 'bors', t: S.gallop, emotion: 'resolve', amount: .7, look: () => V(...atG(-160, GY + 2, 32.5)) },
    ...TR.beats,   // (B-23)
  ],
  lines: [{ ...LINES[0], to: 'galen', emotion: 'joy', amount: .5, after: 'calm' }, { ...LINES[1], to: 'bors', emotion: 'joy', amount: .9, after: 'joy' },
    { ...LINES[2], to: 'haldor', emotion: 'resolve', amount: .5, after: 'calm' }, { ...LINES[3], emotion: 'joy', amount: .9, after: 'joy' },          // (B-23: no-crown2, ha-crown)
    { ...LINES[4], emotion: 'joy', amount: .8, after: 'resolve' }, { ...LINES[5], emotion: 'fear', amount: 1.5, after: 'fear' }] });    // (B-23: ha-dryford2 a mocking grin to the shout of "CHARGE!" (transit.js's beats); ja-flee2 terror, his eyes on the riders, not on Galen)
const FACES = { lick: ['haldor', 'bors'], ledge: ['galen'], ride: ['galen', 'jasper'], tea1: ['jasper', 'galen'], tea2: ['jasper', 'galen'], thr: [], tea2B: ['jasper', 'galen'], bolt: ['haldor', 'bors'], vault: ['haldor', 'bors'], bors: ['bors'], gallop: ['haldor', 'bors'], gate: ['haldor', 'bors'], ...TR.faces };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
// (the pocket kit: TF.pk.sync(t) first, every frame)
const directors = { keep: t => { TF.pk.sync(t); const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (camera-shots: travel lenses keep their place in the riders' frame; fixed lenses where the shot is a place)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const heading = (p, t) => { const y = p.at(t).yaw ?? 0; return [-sin(y), -cos(y)]; };
const rideCam = (p, [da, ds, dy], [la, ly], fov) => t => { const st = p.at(t), [hx, hz] = heading(p, t), rx = -hz, rz = hx; return { pos: V(st.x + hx * da + rx * ds, GY + dy, st.z + hz * da + rz * ds), look: V(st.x + hx * la, GY + ly, st.z + hz * la), fov }; };
const fixed = (pos, look, fov) => () => ({ pos: V(...pos), look: V(...look), fov });
const lyingHead = () => { haldorAt(REST_S + .5); haldor.updateMatrixWorld(true); return haldor.head.getWorldPosition(V()); };
let HEAD0 = null; const head0 = () => (HEAD0 ??= lyingHead());
// ---- (the skills fix, 2026-12-14; AUDIT.md group B, clip 8): the riding lenses are the horse-riding test's own (skillTests/horseRidingMoves.js:483-562), by its numbers, in the measures of the mount they frame (ms(m) =
// R.mountMeasure, line 56); travelCam through the test's `beside` (line 486); FACIAL_ACTING S3's coverage of Jasper's line (skillTests/facialActingFilm.js:283-288)
const fovFor = (height, dist) => 2 * Math.atan(height / 2 / dist) * 180 / PI;   // horseRidingMoves.js:60
const MGA = R.mountMeasure(hGa, galen), MHA8 = R.mountMeasure(hHa, haldor), MBO8 = R.mountMeasure(hBo, bors);
const beside = (subjectAt, from, o) => travelCam(subjectAt, { ground: GY, from, gain: 0, ...o });
// ride: HORSE S4's `trot` lens (line 506) beside Galen as he trots in, on his right (the wheat), pushed in 3 % a second so it moves when he halts; the halted host a soft band beyond him (fewSharp, CROWD A3)
// (travelCam reads his way from his motion: once he halts it has none. The lens travels with him until .45 s before his halt, and holds there; the push goes on)
const T_GA_HALT = gaKeys.at(-2)[0] - .45, RIDE_TRAVEL = beside(t => pGaH.at(t), S.ride, { side: 1, dist: 2.3 * MGA.head, height: .4 * MGA.head, lookUp: .53 * MGA.head, fov: 33, ahead: .33 * MGA.length });
const RIDE_CAM = pushIn((t, k) => RIDE_TRAVEL(min(t, T_GA_HALT), k), { from: S.ride, rate: .03 });
// tea1: S3 "she speaks" (line 283): over the listener's shoulder onto the speaker, fov 27, a creep in. As clip 7's `ask` (the same pair, one in the saddle and one on the ground): behind Galen's head and off his right
// shoulder, on the side Jasper is turned to; looking at Jasper's eyes
const GH8 = (() => { campAt(S.tea1 + .5); return { g: headOf(galen), j: headOf(jasper) }; })();
const TEA1_CAM = (() => { const { g, j } = GH8, dx = j.x - g.x, dz = j.z - g.z, n = hypot(dx, dz) || 1, d = [dx / n, dz / n], r = [-d[1], d[0]];
  return pushIn(() => ({ pos: V(g.x - d[0] * 1.4 + r[0] * 1.1, g.y + .05, g.z - d[1] * 1.4 + r[1] * 1.1), look: V(j.x, j.y - .04, j.z), fov: 27, roll: 0 }), { from: S.tea1, rate: .05 }); })();   // (1.4 m behind his head and 1.1 m off it: at .75 / .45 the lens stood in his hat, at .8 his horse's head and neck stood across the frame; as S3's "he listens" (line 285), the near head just out of the frame)
// tea2: S3 "she is sure" (line 287): closer on the speaker, by frameFor's close-up from his front-left (the same side of the two as tea1), level, pushed in 8 % a second
const TEA2_CAM = (() => { campAt(S.tea2 + .5); const q = frameFor(jasper, { ...shotKind('closeUp'), size: 1.6, side: 'frontLeft', tilt: 0, fov: 27 }) /* (the close-up's 2.1 had his head alone; at 1.6 the pot in his arms is in it) */; return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: 0 }), { from: S.tea2, rate: .08 }); })();
// bors: HORSE S2's `hurry2` (line 562): from the near (left) side, 6.8 m off the horse's line, 1.3 m on from where it stands as he is seated, at .48 of the rider's head; it pans to the horse as it moves off; the fov
// holds 1.3 rider's heads at 6.8 m. The lens stands in the north wall's bay (clip07/sets.js BAY)
const BORS_CAM = (() => { const Hq = MBO8, y0 = pBo.at(onB.seated).yaw ?? 0, d = [-sin(y0), -cos(y0)], L = [d[1], -d[0]], up = .48 * Hq.head;
  return t => { const s = SC(t), xs = pBo.at(min(s, onB.seated + .1)), x = pBo.at(s), k = sm(onB.seated + .1, onB.seated + 1.2, s), lx = xs.x - .2 * d[0] + k * (x.x + .5 * d[0] - (xs.x - .2 * d[0])), lz = xs.z - .2 * d[1] + k * (x.z + .5 * d[1] - (xs.z - .2 * d[1]));
    return { pos: V(xs.x + 1.3 * d[0] + 6.8 * L[0], GY + up + .05, xs.z + 1.3 * d[1] + 6.8 * L[1]), look: V(lx + .4 * L[0], GY + up, lz + .4 * L[1]), fov: fovFor(Hq.head * 1.3, 6.8), roll: 0 }; }; })();
// gallop: S4's `gallop` lens (line 508), beside them on the highway; gate: S5's `ahead4` (line 530): ahead of the pair and low, closing .37 lengths a second, looking back along them: it goes in under the rising grate
// ahead of them (at 29.6 s, the grate 4 m up) and they come through the gateway at it
const GAL_CAM = beside(t => { const a = GAL[0].at(t), b = GAL[1].at(t); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; }, S.gallop, { side: 1, dist: 2.6 * MHA8.head, height: .37 * MHA8.head, lookUp: .53 * MHA8.head, fov: 33, ahead: .5 * MHA8.length });
const PAIR8 = t => { const a = GAT[0].at(t), b = GAT[1].at(t); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; }, Lb8 = MHA8.length;
const GATE_CAM = t => { const s = PAIR8(t), a0 = PAIR8(t - .25), a1 = PAIR8(t + .25), n = hypot(a1.x - a0.x, a1.z - a0.z) || 1, hx = (a1.x - a0.x) / n, hz = (a1.z - a0.z) / n, rx = -hz, rz = hx, k = t - S.gate, a = (3.94 - .37 * k) * Lb8;
  return { pos: V(s.x + hx * a + rx * .54 * Lb8, GY + .33 * MHA8.top, s.z + hz * a + rz * .54 * Lb8), look: V(s.x - hx * 1.04 * Lb8, GY + .52 * MHA8.head, s.z - hz * 1.04 * Lb8), fov: 44, roll: 0 }; };
const CAMS = {
  // (round 02 fix, M12: the lick close, from his north side as clip 7's graze but nearer: his strained face and the muzzle on his cheek)
  lick: pushIn(() => { const c = HCEN(); return { pos: V(c.x + .9, GY + 1.6, c.z - .8), look: V(c.x - .1, GY + .42, c.z), fov: 34 }; }, { from: 0, rate: .05 }),   // (round 02: from his north-east and above, on clip 7's last lens's side: his face, and the horse's muzzle down on it from beyond; Bors out of it to the south)   // (from his north-east: Bors, kneeling south-east of him, stays out of the close-up; the scout found his body in it and his head above it)   // (from the north and a little east, low: his face in profile and the horse's muzzle coming in from the west onto his mouth)   // (from his feet along him: the horse stands north of his head, Bors south, the face and the horse's lowering head between them)
  ledge: pushIn(fixed(atJ(J.GX - 3.6, GY + 2.9, juraMid(J.GX - 3.6) + 2.6), atJ(J.GX + .35, LEDGE + 1.25, juraMid(J.GX + .35) + 6 + J.GD), 34), { from: S.ledge, rate: .04 }),   // (from over the road, below his eyes: a three-quarter front of him as he looks down the road past the lens; he goes off along the shelf, away)
  ride: RIDE_CAM, tea1: TEA1_CAM, tea2: TEA2_CAM, thr: TF.cams.thr, tea2B: TEA2_CAM,   // (the skills fix: they were three still lenses typed in Luvale's coordinates, the first at f/8)
  bolt: pushIn(() => { const h = head0(); return { pos: V(h.x + 3.0, GY + 1.7, h.z - 3.2), look: V(h.x + .4, GY + 1.3, h.z + .4), fov: 52 }; }, { from: S.bolt, rate: .04 }),
  // (round 02 fix, M13: HORSE_RIDING S2's `hurry` lens: from the horse's near side, three-quarter, wide enough for the run-in, the spring and the leg over the croup, panning as it moves off.
  // The lens stood ahead of the horse's head, which hid the vault)
  vault: t => { const p = onH.spot(onH.from), hs = pHa.at(SC(t)), k = sm(onH.seated - .2, onH.seated + 1.6, SC(t)); return { pos: V(HF[0] + 2.6, GY + 1.15, HF[1] - 6.6), look: V(p.x + (hs.x + 1.2 - p.x) * k, GY + 1.25, p.z + (hs.z - p.z) * k * .5), fov: 42 }; },   // (round 02: 2.4 m further north. It stood on Bors's way to his horse: his face filled the shot's first frames and his back the next)
  bors: BORS_CAM, gallop: GAL_CAM, gate: GATE_CAM,
  ...TR.cams,   // (B-23: clip08/transit.js)   // (the skills fix: his back from 7 m behind; a lens typed behind the pair; a still wide of the gate with the riders tiny in it)
};
const HCEN = () => V((HEADBOX.min.x + HEADBOX.max.x) / 2, (HEADBOX.min.y + HEADBOX.max.y) / 2, (HEADBOX.min.z + HEADBOX.max.z) / 2);
const SUBJ = { lick: [haldor], ledge: [galen], ride: [galen, jasper], tea1: [jasper], tea2: [jasper], thr: null, tea2B: [jasper], bolt: [haldor, bors], vault: [haldor], bors: [bors], gallop: [haldor, bors], gate: [haldor, bors], ...TR.subj };
const SHARP = { bolt: [haldor, bors], gallop: [haldor, bors], gate: [haldor, bors], ...TR.sharp };
const FEW8 = { ride: () => [headOf(galen), headOf(jasper)] };   // (five or fewer sharp: the two, the halted host a soft band 3 m and more behind Galen)
const OWN = new Set(['lick', 'ledge', 'bolt', 'vault', 'tea1', 'tea2', 'tea2B', 'bors', ...TR.own]);   // (no f/8 on these: the look rig focuses on the face)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const c = CAMS[shot.name](t, k); if (FEW8[shot.name]) return Camera.fewSharp(c, FEW8[shot.name](), { behind: 3 });
  const o = SHARP[shot.name] ? twoSharp(() => c, ...SHARP[shot.name])(t, k) : c; return o.lens || OWN.has(shot.name) ? o : deep(o); } }));
const look = sh => sh.name === 'thr' ? TF.look('thr') : NIGHT.has(sh.name) ? sets.night.look({ subject: SUBJ[sh.name], close: sh.name === 'gallop' }) : { name: 'natural', subject: SUBJ[sh.name], sources: TR.hall(sh.name) ? sets.hall.sources : [] };   // (B-23 fix: the hall lit by its own braziers)
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: look(sh) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 808, ...MIX, ...opts });
// (B-24's glare, the episode's rule: no white wash over a shot, ep1 clip 8, 2026-12-11): the two shots that look west over the camp into the evening sky take their own exposure and bloom
K.glareGuard(stage, { camp: { exposure: 0.85, bloom: { threshold: 3 } }, rout: { exposure: 0.85, bloom: { threshold: 3 } }, crash: { exposure: 0.85, bloom: { threshold: 3 } } });
await director.mount({ shots: litShots, light: TF.pk.light((site, t) => sets.light(site, t, shotAt(t).name)), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [
  { a: 'haldor', b: 'hHaldor', from: T_STAND - S0, to: onH.seated - S0 + .5, why: 'he rises at his horse\'s flank and vaults onto it' },
  { a: 'bors', b: 'hBors', from: onB.from - S0 - .7, to: onB.seated - S0 + .5, why: 'he runs to his horse and vaults onto it' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { TR: TR.debug, J, GM, LEDGE, HF, HEADBOX, KNEEL, T_BUP, T_DROP, boxH, kit, stage, gapAt, sets, galen, jasper, haldor, bors, hHa, hBo, hJa, hGa, SEQ, S0, SC, kd, onH, onB, T_SIT, T_STAND, T_ONH, T_ONB, T_BRUN, GO_H, GO_B, lyingAt, haldorAt, borsAt, head0, stand, pHa, pBo, REST_S, poseAt: t => directors.keep(t) } });
