import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { standItem } from '../../../skillTests/armActingMoves.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as CAST from '../cast.js';
import { makeSets, QW, RW, RP, QP, fordGround, inWater } from './clip17/sets.js';
import { makeWater } from './clip17/water.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip17/timeline.js';
import { MIX, makeSound } from './clip17/sound.js';
import { makeQinRider, seatSize, dayHorse, fidgetOf } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 17 (II.4b, the Yellow River, 636 BC), the speed process, 2026-12-19. Every moment is its skill's: the host's ride east is HORSE_RIDING S9 (R.wedge and R.troopKeys: Caspian at the point, Hugh and Qin's riders behind him, the hoofs' dust, a gallop and
// not a parade), the column through the ford is CROWD S10-S12 (fourteen riders in two files wading in a metre of water over the gravel, each hoof that comes down in it throwing the game's drop-blue drops: clip17/water.js), Hugh reining in beside Caspian is
// HORSE S13 (a halt from a canter in two strides), his bowed head is ARM G20 (the head goes down on "my lord" and stays down), the take and the held-up emerald are ARM G6-G7 (G.pickUp from the belt pouch, the fist held up in front), the throw is the HERO,
// ARM G12 (G.throwOver mounted, the reins in the left fist; from the side, the front, and a lens that follows it), the emerald's flight is G.flight with a glint on its arc, the splash and its rings are the water kit's. Hugh's leave and Caspian's oath are FACE S3
// (the over-the-shoulder single and the moved face). Nobody makes an arm move the story does not name: the riders' hands are on their reins, Hugh's too, Caspian's right arm moves only for the take, the hold and the throw. Every head is levelled by holdHead.
// Hand-made (INVENTIONS see INVENTIONS.md): Caspian's belt pouch; the emerald (the game's item, stood up as clip 12's bucket) and its glint; the ford's half steps and the water kit (hoof splashes, the emerald's splash and rings); Qin's host reused from qinHost.js.
const sets = await makeSets();
const { stage, F } = sets;
const { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Pq = (x, h, z) => V(...QP(x, F + h, z)), Pr = (x, h, z) => V(...RP(x, F + h, z));      // (a point of Qin's place / of the river's, own coordinates, the height over the ground F)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the cast, the horses and their mounts
const NQ = 14;
const [caspian, hugh] = await Promise.all([['caspianExile', 'caspian'], ['hugh', 'hugh']].map(([id, name]) => K.makeFigure(id, { name })));
const qins = await Promise.all(Array.from({ length: NQ }, (_, i) => makeQinRider('qin' + i)));
for (const f of [caspian, hugh]) { K.robeWalking(f); wristFists(f); }
hugh.legL.position.x = -.125; hugh.legR.position.x = .125;   // (his hips are .19 m apart, narrower than the seat plan’s .25: no horse seats him; his legs stand 3 cm wider each side, as clip 8 did)
const RID = [caspian, hugh, ...qins];                                              // item 0 Caspian, 1 Hugh, 2.. Qin's riders
const SIZE = Math.min(seatSize(caspian), seatSize(hugh), seatSize(qins[0]));
const HOR = RID.map((f, i) => {
  const qi = i - 2, coat = i === 0 ? 'creamy' : i === 1 ? 'brown' : qi % 7 === 2 ? 'creamy' : qi % 7 === 5 ? 'brown' : null;
  const h = coat ? R.createRideHorse({ name: 'h' + i, coat, armour: false, size: SIZE }) : CAST.qinHorse({ name: 'qinHorse' + i, size: SIZE });
  dayHorse(h); scene.add(h); return h;
});
const story = { id: 'broken-blocks-4-clip17', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The Yellow River', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.show + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const cast = [...RID];
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
let NOW = 0;
const MNT = RID.map((f, i) => R.createMount(HOR[i], f, q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, NOW, rest); }));
const flat = () => F;
const [RX, RZ] = RW(0, 0);
const gR = (wx, wz) => fordGround(wx - RX, wz - RZ);                                // (the ford's ground under a hoof, in the world's coordinates)

// ================================================================== the wedge east (HORSE S9): Caspian at the point, Hugh and seven of Qin's riders behind him, at a gallop over Qin's flat badlands
const VG = R.sharedSpeed([SIZE], 'gallop', .08), T_W0 = -2, T_W1 = 8.0, X0 = -152, ZL = 22;   // (the lower end of the gallop band: the host crosses Qin’s flat field, x -126 to -40, in the 7.2 s)
const LEADK = [[T_W0, ...QW(X0, ZL)], [T_W1, ...QW(X0 + VG * (T_W1 - T_W0), ZL)]];
const SLOTS = R.wedge(10, { horses: Array(10).fill(SIZE), gap: 1.04, depth: 1.41, seed: 4 });
const TK = R.troopKeys(LEADK, SLOTS, { groundAt: flat, size: SIZE });
const ITEM_OF = [0, 2, 1, 3, 4, 5, 6, 7, 8, 9];                                     // (slot -> item: Caspian at the point, a Qin rider, Hugh at his left hand ...)
const WEDGE = SLOTS.map((sl, i) => ({ it: ITEM_OF[i], path: R.ridePath(i ? TK[i] : LEADK, { horse: HOR[ITEM_OF[i]], groundAt: flat, phase: sl.phase ?? .17 * i, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09, yaw0: -PI / 2 }) }));
const LEAD = WEDGE[0].path;
const dustRide = A.createDustInstanced(scene, { color: 0xd2ad84, max: 1100, life: .8, opacity: .38 });
for (const w of WEDGE) for (const e of R.dustEvents(w.path, { from: 0, to: 7.4, amount: .85 })) dustRide.burst({ ...e, size: e.size * .5, low: e.low * .55, strength: e.strength * .7 }, Math.max(2, Math.round(e.n * .6)));
console.info('clip17 wedge', JSON.stringify({ size: SIZE, gallop: +VG.toFixed(2), lead: LEAD.sample(3).v?.toFixed?.(2), slots: SLOTS.length }));

// ================================================================== the column in the ford (CROWD S10-S12): fourteen riders at a wade, two files, hoof splashes where a hoof comes down in the water
const VW = R.gaitSpeed('walk', SIZE) * 1.05, XA = -60, XB = 62;
const water = makeWater({ scene, surfaceY: F - .1 });
const COL = qins.map((f, j) => {
  const it = 2 + j, e = E.ENTRY0 + j * E.ENTRY_GAP, z = (j % 2 ? 1.3 : -1.3) + ((j * 3) % 5 - 2) * .06;
  const path = R.ridePath([[e - (-25 - XA) / VW, ...RW(XA, z)], [e + (XB + 25) / VW, ...RW(XB, z)]], { horse: HOR[it], groundAt: gR, phase: (.37 * j) % 1, tempo: .96 + .08 * ((j * 5) % 7) / 6, yaw0: -PI / 2 });
  for (const ft of path.footfalls(path.t0 + 1.3, path.t1 - 1.3)) { const ox = ft.p[0] - RX, oz = ft.p[2] - RZ; if (inWater(ox, oz)) water.burst(ft.t, ft.p[0], ft.p[2], { n: 6, up: [1.0, 2.4], out: [.25, 1.0], r: [.03, .055], life: .75 }); }
  return { it, path };
});

// ================================================================== Caspian and Hugh arrive at the near bank (a gallop pulled up in a few strides: HORSE S13) and stand
const decel = (x1, z0, z1, t0, v = 9.5, L = 1.9) => { const s = tt => v * (tt - tt * tt / (2 * L)), D = s(L), x0 = x1 - D;                       // (a gallop of 9.5 m/s eased to a halt in 1.9 s; the keys of its route)
  return [[t0 - 3, ...RW(x0 - v * 3, z0 - .6 * 0)], [t0, ...RW(x0, z0)], ...[.6, 1.2].map(u => [t0 + u, ...RW(x0 + s(u), z0 + (z1 - z0) * s(u) / D)]), [t0 + L, ...RW(x1, z1), { stop: true }]]; };
const CASK = decel(-28.4, 5.2, 7.4, E.CASPIAN_STOP - 1.9), HUGK = decel(-28.4, 3.0, 5.0, E.HUGH_STOP - 1.9);
const pathC = R.ridePath(CASK, { horse: HOR[0], groundAt: gR, phase: .2, yaw0: -PI / 2 }), pathH = R.ridePath(HUGK, { horse: HOR[1], groundAt: gR, phase: .55, yaw0: -PI / 2, tempo: .97 });
const dustBank = A.createDustInstanced(scene, { color: 0xd9c79a, max: 500, life: .8, opacity: .38 });
for (const p of [pathC, pathH]) for (const e of R.dustEvents(p, { from: p.t0 + 1.0, to: p.t1, amount: .8 })) dustBank.burst({ ...e, size: e.size * .5, low: e.low * .55, strength: e.strength * .7 }, Math.max(2, Math.round(e.n * .6)));
const fidC = fidgetOf(71), fidH = fidgetOf(83);

// ================================================================== Caspian's arm moves (ARM G6-G7 and G12) and the things: the pouch, the emerald, its glint
const PC = G.perform(caspian);
const pouch = new T.Group();
{ const body = new T.Mesh(new T.BoxGeometry(.17, .2, .1), new T.MeshStandardMaterial({ color: 0x5a3a22, roughness: .95 })), flap = new T.Mesh(new T.BoxGeometry(.18, .07, .11), new T.MeshStandardMaterial({ color: 0x45291a, roughness: .95 }));
  flap.position.y = .09; pouch.add(body, flap); pouch.position.set(.3, .02, 0); caspian.hips.add(pouch); }     // (INVENTIONS I-41: the pouch at his right hip)
const HOLD = [.08, -.2, .78];                                                           // the emerald held up before him, for Hugh to see (arm shares, chest frame)
const LAND = Pr(-6, -.1, 9.5);
const mPick = PC.add(E.PICK, G.pickUp(caspian, { side: 'R', at: pouch, carry: HOLD, lean: .03, tempo: 1 }));
const mThrow = PC.add(E.THROW, G.throwOver(caspian, { side: 'R', at: LAND, from: { arm: HOLD }, tempo: 1 }));
console.info('clip17 marks', JSON.stringify({ grab: +mPick.grab.toFixed(2), carried: +mPick.carried.toFixed(2), release: +mThrow.release.toFixed(2), planned: +E.RELEASE.toFixed(2) }));
if (Math.abs(mThrow.release - E.RELEASE) > .06) console.warn(`clip17: the release is at ${mThrow.release.toFixed(2)} s, planned ${E.RELEASE.toFixed(2)}`);
const emG = await createMinecraftSword(null, 'emerald', { length: 1, depth: .05, metalness: 0, roughness: .6 });
const emMesh = emG.children[0]; standItem(emMesh.geometry, .3); emMesh.removeFromParent();
const emerald = new T.Group(); emerald.add(emMesh); emerald.visible = false; scene.add(emerald);
const _qy = new T.Quaternion(), _qz = new T.Quaternion(), _uy = V(0, 1, 0), _uz = V(0, 0, 1);
const setEm = (pos, yaw, roll) => { emerald.position.copy(pos); emerald.quaternion.setFromAxisAngle(_uy, yaw).multiply(_qz.setFromAxisAngle(_uz, roll)); };
const glintTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 12); rad.addColorStop(0, 'rgba(235,255,240,.95)'); rad.addColorStop(1, 'rgba(120,230,160,0)'); g.fillStyle = rad; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(190,255,210,.8)'; g.fillRect(31, 4, 2, 56); g.fillRect(4, 31, 56, 2); const t = new T.CanvasTexture(c); return t; })();
const glint = new T.Sprite(new T.SpriteMaterial({ map: glintTex, transparent: true, depthWrite: false, opacity: .9 })); glint.visible = false; glint.renderOrder = 6; scene.add(glint);
let flight = null;
const GL = [E.PICK + 1.5, E.RELEASE + .35, E.RELEASE + .85, E.RELEASE + 1.4];             // when it catches the sun: held up, and three times along its arc
const glintAt = t => { let k = 0; for (const a of GL) { const u = (t - a) / .16; if (u > 0 && u < 1) k = Math.max(k, Math.sin(PI * u)); } return k; };
const _p = V(0, 0, 0);
function things(t) {
  let on = false;
  if (t >= mPick.grab && t < mThrow.release) { caspian.updateMatrixWorld(true); caspian.handR.getWorldPosition(_p); _p.y -= .03; setEm(_p, PI / 4, .3 * Math.sin(t * 2)); on = true; }
  else if (flight && t >= mThrow.release && t < E.SPLASH + .02) { flight.at(t - mThrow.release, _p); setEm(_p, PI / 4, 11 * (t - mThrow.release)); on = true; }
  emerald.visible = on;
  const g = on ? glintAt(t) : 0; glint.visible = g > .02; if (g > .02) { glint.position.copy(_p).add(V(0, .03, 0)); glint.scale.setScalar(.2 + .7 * g); }
}
// the splash: a crown of drops and the rings, where it lands (the game's drop blue, never white)
water.burst(E.SPLASH, LAND.x, LAND.z, { n: 34, up: [1.6, 3.4], out: [.2, 1.0], r: [.02, .038], life: 1.1 });          // (a thrown stone's splash: small sharp drops, a thin crown and a few high ones)
water.burst(E.SPLASH + .03, LAND.x, LAND.z, { n: 14, up: [3.2, 4.8], out: [0, .3], r: [.018, .03], life: 1.2 });
water.ring(E.SPLASH, LAND.x, LAND.z, { size: 4.2, life: 2.6, count: 3 });

// ================================================================== the bodies
const bowOf = t => smooth(E.BOW0, E.BOW1, t) * (1 - smooth(E.RISE0, E.RISE1, t));
const lookC = t => (t >= E.CASPIAN_STOP - .3 && t < E.RELEASE - .8 ? headOf(hugh) : null);
function ride(t) {
  for (let i = 0; i < RID.length; i++) { const w = WEDGE.find(x => x.it === i); HOR[i].visible = RID[i].visible = !!w; if (w) MNT[i].ride(w.path.at(clamp(t, w.path.t0, w.path.t1 - 1e-3)), { path: w.path, hands: i === 0 ? 'left' : 'reins' }); }
}
function river(t) {
  for (const c of COL) { const p = c.path, vis = t >= p.t0; HOR[c.it].visible = RID[c.it].visible = vis; if (vis) MNT[c.it].ride(p.at(clamp(t, p.t0, p.t1 - 1e-3)), { path: p, hands: 'reins' }); }
  // Hugh: the halt, then he stands, his head bowed on "my lord" and raised on "witness"
  { const p = pathH, vis = t >= p.t0; HOR[1].visible = hugh.visible = vis; if (vis) { let st = p.at(clamp(t, p.t0, p.t1 - 1e-3)), ex = {}; if (t >= p.t1 - .05) { const f = fidH(st, t); st = f.st; ex = f.extra; }
    const bow = bowOf(t); MNT[1].ride(st, { path: p, hands: 'reins', extra: { ...ex, headPitch: -.62 * bow, lean: (ex.lean ?? 0) + .07 * bow, ...(t >= E.HUGH_STOP - .6 ? { look: headOf(caspian), lookAmt: .55 * (1 - bow * .5) } : {}) } }); } }
  // Caspian: the halt, then the take, the hold and the throw with the right arm, the reins in his left fist
  { const p = pathC, vis = t >= p.t0; HOR[0].visible = caspian.visible = vis; if (vis) { let st = p.at(clamp(t, p.t0, p.t1 - 1e-3)), ex = {}; if (t >= p.t1 - .05) { const f = fidC(st, t); st = f.st; ex = f.extra; }
    const lk = lookC(t); if (lk) { ex.look = lk; ex.lookAmt = .5; }
    HOR[0].pose(st); const q0 = MNT[0].keys(st, { hands: 'left', path: p, extra: ex }); const q = PC.pose(t, { x: q0.x, z: q0.z, yaw: q0.yaw }, q0); MNT[0].put(q); } }
}
const EX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const keyed = list => t => { let a = list[0][1]; for (const [t0, e, ramp] of list) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const k in e) o[k] = a[k] + (e[k] - a[k]) * u; return o; } a = e; } return a; };
const hughFace = keyed([[0, EX({ eyeOpen: .95 }), .1], [E.HUGH_STOP, EX({ eyeOpen: .95, browTilt: -.12, browY: .04 }), .5], [E.BOW0, EX({ eyeOpen: .88, browTilt: -.38, browY: .08, tears: .1 }), .6],
  [E.OATH + 2.4, EX({ eyeOpen: 1.04, browTilt: -.5, browY: -.1, tears: .35 }), .9], [E.RISE1, EX({ eyeOpen: 1.04, browTilt: -.4, browY: -.12, smile: .1, tears: .5 }), .9], [END, EX({ eyeOpen: 1.0, browTilt: -.25, smile: .22, happy: .12, tears: .35 }), 1.4]]);
const caspianFace = keyed([[0, EX({ eyeOpen: .97, browY: .06 }), .1], [E.LEAVE + 1.0, EX({ eyeOpen: .96, browTilt: -.22, browY: .05 }), .8], [E.LEAVE + 5.4, EX({ eyeOpen: 1.0, browTilt: -.32, browY: .02 }), .6],
  [E.PICK + .7, EX({ eyeOpen: .96, browY: .14 }), .5], [E.OATH, EX({ eyeOpen: .98, browY: .16 }), .4], [E.OATH + 7, EX({ eyeOpen: 1.0, browY: .08, browTilt: -.1, smile: .06 }), 1.0], [END, EX({ eyeOpen: 1.0, smile: .1, happy: .05 }), 1.0]]);
const calm = EX({ eyeOpen: .98 });
function sceneAt(t, site) {
  NOW = t;
  if (site === 'ride') ride(t); else river(t);
  for (const f of RID) if (f.visible) { f.userData.faceOverride = f === hugh ? hughFace(t) : f === caspian ? caspianFace(t) : calm; }
  for (const f of RID) if (f.visible) { if (f === hugh && bowOf(t) > .02) K.holdHead(f.head, { pitch: [-.8, .3] }); else K.holdHead(f.head); }
  dustRide.update(t); dustBank.update(t); water.update(t); things(t);
  for (const f of RID) if (f.visible) f.updateMatrixWorld(true);
}
{ const t = mThrow.release; sceneAt(t, 'river'); caspian.updateMatrixWorld(true); const REL0 = caspian.handR.getWorldPosition(V(0, 0, 0)).add(V(0, -.03, 0)); flight = G.flight(REL0, LAND, { time: E.SPLASH - t }); }
const directors = { ride: t => sceneAt(t, 'ride'), river: t => sceneAt(t, 'river') };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), (typeof list === 'function' ? list(t) : list).map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const leadAt = t => LEAD.at(clamp(t, LEAD.t0, LEAD.t1 - 1e-3));
const colNear = (lo, hi, n = 3) => t => COL.filter(c => { const x = c.path.at(clamp(t, c.path.t0, c.path.t1 - 1e-3)).x - RX; return x > lo && x < hi; }).slice(0, n).map(c => RID[c.it]);
const CAMS = {
  wedgeA: few((t, k) => { const s = leadAt(t); return { pos: V(s.x + 8.5 - 3.0 * k, F + 1.2, s.z - 5.4), look: V(s.x - 1, F + 1.6, s.z + .3), fov: 42 }; }, [caspian, hugh]),
  wedgeB: few((t, k) => { const s = leadAt(t); return { pos: V(s.x - 3.5 - 2 * k, F + 1.9, s.z - 8.4), look: V(s.x - 3.5, F + 1.6, s.z + .5), fov: 46 }; }, [caspian, hugh]),
  river: (() => { const c = fixed(Pr(-39, 11.5, 24), Pr(-8, .5, 0), 42, .004, S.river); return (t, k) => Camera.deepLens(c(t, k), Pr(-14, 0, 2), 9); })(),
  ford: few(fixed(Pr(-19, .95, 9.5), Pr(-6.5, 1.1, 0), 38, .004, S.ford), colNear(-17, -1, 3)),
  bank: few(fixed(Pr(-22.5, 2.3, 10.8), Pr(-33, 2.65, 5.4), 36, .004, S.bank), [caspian, hugh]),
  over: few((t, k) => { const h = headOf(hugh); return { pos: Pr(-26.5, 0, 10.2).setY(h.y + .35), look: h.clone().add(V(0, -.05, 0)), fov: 24 - 1.5 * k }; }, [hugh]),
  show: few((t, k) => { const h = headOf(caspian); return { pos: Pr(-24.8, 0, 10.0).setY(h.y - .1), look: h.clone().add(V(0, -.5, 0)), fov: 28 }; }, [caspian]),
  throwS: few((t, k) => { const h = headOf(caspian); return { pos: Pr(-27.0, 0, 13.8).setY(h.y), look: h.clone().add(V(0, -.35, 0)), fov: 32 }; }, [caspian]),
  throwF: few((t, k) => { const h = headOf(caspian); return { pos: Pr(-21.0, 0, 5.6).setY(h.y + .1), look: h.clone().add(V(0, -.3, 0)), fov: 28 }; }, [caspian]),
  flight: (t, k) => { const u = clamp(t - mThrow.release, 0, flight.time); flight.at(u, _p); const e = _p.clone(); return Camera.fewSharp({ pos: e.clone().add(V(-3.6, .7, 5.8)), look: e, fov: 26 }, [e], { behind: 6 }); },
  splash: fixed(Pr(-14.5, 1.6, 13.3), Pr(-6.2, .8, 9.5), 30, .004, S.splash),
  hugh: few((t, k) => { const h = headOf(hugh); return { pos: Pr(-25.2, 0, 8.3).setY(h.y + .15), look: h.clone(), fov: 22 - 2 * k }; }, [hugh]),
  end: few(fixed(Pr(-36, 2.8, 14), Pr(-22, 2.2, 3.5), 40, .004, S.end), [caspian, hugh]),
};
const CLOSE = ['over', 'show', 'throwS', 'throwF', 'hugh', 'bank', 'end'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = CLOSE.includes(shot.name) ? (shot.name === 'bank' || shot.name === 'end' ? 1.2 : 1.6) : 0; return c; } }));

// ---- the light: cinematic-look's natural, a late afternoon sun low from the south-east
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { wedgeA: [caspian, hugh], wedgeB: [], river: [], ford: [], bank: [caspian, hugh], over: [hugh], show: [caspian, hugh], throwS: [caspian], throwF: [caspian], flight: [], splash: [], hugh: [hugh], end: [caspian, hugh] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .92 } })));

// ---- the caption (rule 16: the place on first sight; top left, text with a shadow and a dark edge, the episode's style as clip07.js; no box)
const CAPTIONS = [[E.CAP1, E.CAP1 + 3.2, 'the Yellow River  \u00b7  636 BC', '黄河  \u00b7  公元前六三六年']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#fff0cc'; ink.shadowColor = 'rgba(0,0,0,.95)'; ink.shadowBlur = 14;
    ink.font = SER(26); ink.lineJoin = 'round'; ink.strokeStyle = 'rgba(24,8,0,.7)'; ink.lineWidth = 6; ink.strokeText(en, 56, 90); ink.fillText(en, 56, 90); ink.fillText(en, 56, 90);
    ink.font = CJK(24); ink.strokeText(zh, 56, 124); ink.fillText(zh, 56, 124); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 417, ...MIX, ...opts });
await director.mount({ shots: litShots, light: s => sets.light(s), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, stage, sets, caspian, hugh, RID, HOR, WEDGE, COL, pathC, pathH, water, CAMS, marks: { mPick, mThrow } } });
